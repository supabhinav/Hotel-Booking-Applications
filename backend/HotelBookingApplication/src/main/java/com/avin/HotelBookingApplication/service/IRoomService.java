package com.avin.HotelBookingApplication.service;

import com.avin.HotelBookingApplication.response.RoomResponse;
import org.springframework.web.multipart.MultipartFile;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public interface IRoomService {
    RoomResponse addNewRoom(MultipartFile photo, String roomType, BigDecimal roomPrice);

    List<String> getAllRoomTypes();

    List<RoomResponse> getAllRooms();

    RoomResponse getRoomById(Long roomId);

    RoomResponse updateRoom(Long roomId, String roomType, BigDecimal roomPrice, MultipartFile photo);

    void deleteRoom(Long roomId);

    List<RoomResponse> getAvailableRooms(LocalDate checkInDate, LocalDate checkOutDate, String roomType);
}
