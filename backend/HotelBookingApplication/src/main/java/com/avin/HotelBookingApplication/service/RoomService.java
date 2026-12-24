package com.avin.HotelBookingApplication.service;

import com.avin.HotelBookingApplication.exception.InternalServerException;
import com.avin.HotelBookingApplication.exception.InvalidBookingRequestException;
import com.avin.HotelBookingApplication.exception.ResourceNotFoundException;
import com.avin.HotelBookingApplication.model.Room;
import com.avin.HotelBookingApplication.repository.RoomRepository;
import com.avin.HotelBookingApplication.response.RoomResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import javax.sql.rowset.serial.SerialBlob;
import java.io.IOException;
import java.math.BigDecimal;
import java.sql.Blob;
import java.sql.SQLException;
import java.time.LocalDate;
import java.util.Base64;
import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class RoomService implements IRoomService {
    private static final Set<String> ALLOWED_PHOTO_TYPES = Set.of("image/jpeg", "image/png", "image/webp");

    private final RoomRepository roomRepository;

    @Override
    @Transactional
    public RoomResponse addNewRoom(MultipartFile photo, String roomType, BigDecimal roomPrice) {
        Room room = new Room();
        room.setRoomType(requireType(roomType));
        room.setRoomPrice(requirePrice(roomPrice));
        if (photo != null && !photo.isEmpty()) {
            room.setPhoto(toBlob(photo));
        }
        return toResponse(roomRepository.save(room));
    }

    @Override
    public List<String> getAllRoomTypes() {
        return roomRepository.findDistinctRoomTypes();
    }

    @Override
    @Transactional(readOnly = true)
    public List<RoomResponse> getAllRooms() {
        return roomRepository.findAll().stream().map(this::toResponse).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public RoomResponse getRoomById(Long roomId) {
        return toResponse(findRoom(roomId));
    }

    @Override
    @Transactional
    public RoomResponse updateRoom(Long roomId, String roomType, BigDecimal roomPrice, MultipartFile photo) {
        Room room = findRoom(roomId);
        if (roomType != null && !roomType.isBlank()) room.setRoomType(requireType(roomType));
        if (roomPrice != null) room.setRoomPrice(requirePrice(roomPrice));
        if (photo != null && !photo.isEmpty()) room.setPhoto(toBlob(photo));
        return toResponse(roomRepository.save(room));
    }

    @Override
    @Transactional
    public void deleteRoom(Long roomId) {
        roomRepository.delete(findRoom(roomId));
    }

    @Override
    @Transactional(readOnly = true)
    public List<RoomResponse> getAvailableRooms(LocalDate checkIn, LocalDate checkOut, String roomType) {
        if (!checkOut.isAfter(checkIn)) {
            throw new InvalidBookingRequestException("Check-out date must be after check-in date");
        }
        return roomRepository.findAvailableRooms(checkIn, checkOut, roomType)
                .stream().map(this::toResponse).toList();
    }

    private Room findRoom(Long roomId) {
        return roomRepository.findById(roomId)
                .orElseThrow(() -> new ResourceNotFoundException("Room not found"));
    }

    private String requireType(String roomType) {
        if (roomType == null || roomType.isBlank()) {
            throw new IllegalArgumentException("Room type is required");
        }
        return roomType.trim();
    }

    private BigDecimal requirePrice(BigDecimal price) {
        if (price == null || price.signum() <= 0) {
            throw new IllegalArgumentException("Room price must be greater than zero");
        }
        return price;
    }

    private Blob toBlob(MultipartFile photo) {
        if (!ALLOWED_PHOTO_TYPES.contains(photo.getContentType())) {
            throw new IllegalArgumentException("Photo must be a JPEG, PNG or WebP image");
        }
        try {
            return new SerialBlob(photo.getBytes());
        } catch (IOException | SQLException e) {
            throw new InternalServerException("Could not read the uploaded photo");
        }
    }

    private RoomResponse toResponse(Room room) {
        String photo = null;
        Blob blob = room.getPhoto();
        if (blob != null) {
            try {
                photo = Base64.getEncoder().encodeToString(blob.getBytes(1, (int) blob.length()));
            } catch (SQLException e) {
                throw new InternalServerException("Could not load the room photo");
            }
        }
        return new RoomResponse(room.getId(), room.getRoomType(), room.getRoomPrice(), photo);
    }
}
