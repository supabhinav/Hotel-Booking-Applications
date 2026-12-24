package com.avin.HotelBookingApplication.repository;

import com.avin.HotelBookingApplication.model.BookedRoom;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface BookingRepository extends JpaRepository<BookedRoom, Long> {

    @EntityGraph(attributePaths = "room")
    List<BookedRoom> findAllByOrderByCheckInDateDesc();

    @EntityGraph(attributePaths = "room")
    Optional<BookedRoom> findByBookingConfirmationCode(String confirmationCode);

    @EntityGraph(attributePaths = "room")
    List<BookedRoom> findByGuestEmailIgnoreCaseOrderByCheckInDateDesc(String email);

    @EntityGraph(attributePaths = "room")
    Optional<BookedRoom> findWithRoomByBookingId(Long bookingId);

    boolean existsByBookingConfirmationCode(String confirmationCode);

    /**
     * True when the room already has a booking that overlaps [checkIn, checkOut).
     * Stays are half-open, so a guest can check in on the day the previous guest checks out.
     */
    @Query("""
            SELECT COUNT(b) > 0 FROM BookedRoom b
            WHERE b.room.id = :roomId
              AND b.checkInDate < :checkOut
              AND b.checkOutDate > :checkIn
            """)
    boolean existsOverlappingBooking(@Param("roomId") Long roomId,
                                     @Param("checkIn") LocalDate checkIn,
                                     @Param("checkOut") LocalDate checkOut);
}
