package com.avin.HotelBookingApplication.repository;

import com.avin.HotelBookingApplication.model.Room;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface RoomRepository extends JpaRepository<Room, Long> {

    @Query("SELECT DISTINCT r.roomType FROM Room r ORDER BY r.roomType")
    List<String> findDistinctRoomTypes();

    /** Loads the room and locks its row until the transaction ends, so two bookings cannot race. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT r FROM Room r WHERE r.id = :id")
    Optional<Room> findByIdForUpdate(@Param("id") Long id);

    @Query("""
            SELECT r FROM Room r
            WHERE (:roomType IS NULL OR :roomType = '' OR r.roomType = :roomType)
              AND NOT EXISTS (
                SELECT 1 FROM BookedRoom b
                WHERE b.room = r
                  AND b.checkInDate < :checkOut
                  AND b.checkOutDate > :checkIn)
            ORDER BY r.roomPrice
            """)
    List<Room> findAvailableRooms(@Param("checkIn") LocalDate checkIn,
                                  @Param("checkOut") LocalDate checkOut,
                                  @Param("roomType") String roomType);
}
