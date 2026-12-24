package com.avin.HotelBookingApplication.service;

import com.avin.HotelBookingApplication.exception.InvalidBookingRequestException;
import com.avin.HotelBookingApplication.exception.ResourceNotFoundException;
import com.avin.HotelBookingApplication.model.BookedRoom;
import com.avin.HotelBookingApplication.model.Room;
import com.avin.HotelBookingApplication.repository.BookingRepository;
import com.avin.HotelBookingApplication.repository.RoomRepository;
import com.avin.HotelBookingApplication.request.BookingRequest;
import com.avin.HotelBookingApplication.response.BookingResponse;
import com.avin.HotelBookingApplication.security.CurrentUser;
import lombok.RequiredArgsConstructor;
import org.apache.commons.lang3.RandomStringUtils;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class BookingService implements IBookingService {
    private static final int MAX_NIGHTS = 30;

    private final BookingRepository bookingRepository;
    private final RoomRepository roomRepository;

    @Override
    @Transactional
    public BookingResponse saveBooking(Long roomId, BookingRequest request, String guestEmail) {
        LocalDate checkIn = request.getCheckInDate();
        LocalDate checkOut = request.getCheckOutDate();
        if (!checkOut.isAfter(checkIn)) {
            throw new InvalidBookingRequestException("Check-out date must be after check-in date");
        }
        if (checkIn.isBefore(LocalDate.now())) {
            throw new InvalidBookingRequestException("Check-in date cannot be in the past");
        }
        if (checkIn.plusDays(MAX_NIGHTS).isBefore(checkOut)) {
            throw new InvalidBookingRequestException("A stay can be at most " + MAX_NIGHTS + " nights");
        }

        // Lock the room row so a second request for the same room waits until this one commits.
        Room room = roomRepository.findByIdForUpdate(roomId)
                .orElseThrow(() -> new ResourceNotFoundException("Room not found"));

        if (bookingRepository.existsOverlappingBooking(roomId, checkIn, checkOut)) {
            throw new InvalidBookingRequestException("Sorry, this room is not available for the selected dates");
        }

        BookedRoom booking = new BookedRoom();
        booking.setGuestFullName(request.getGuestFullName().trim());
        booking.setGuestEmail(guestEmail);
        booking.setCheckInDate(checkIn);
        booking.setCheckOutDate(checkOut);
        booking.setNumOfAdults(request.getNumOfAdults());
        booking.setNumOfChildren(request.getNumOfChildren());
        booking.setBookingConfirmationCode(newConfirmationCode());
        room.addBooking(booking);

        return BookingResponse.from(bookingRepository.save(booking));
    }

    @Override
    @Transactional
    public void cancelBooking(Long bookingId) {
        BookedRoom booking = bookingRepository.findWithRoomByBookingId(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found"));
        if (!CurrentUser.isAdminOrOwner(booking.getGuestEmail())) {
            throw new AccessDeniedException("Not your booking");
        }
        if (!CurrentUser.isAdmin() && !booking.getCheckInDate().isAfter(LocalDate.now())) {
            throw new InvalidBookingRequestException("Bookings can only be cancelled before the check-in date");
        }
        booking.getRoom().getBookings().remove(booking);
        bookingRepository.delete(booking);
    }

    @Override
    @Transactional(readOnly = true)
    public BookingResponse findByBookingConfirmationCode(String confirmationCode) {
        BookedRoom booking = bookingRepository.findByBookingConfirmationCode(confirmationCode.trim())
                .orElseThrow(() -> new ResourceNotFoundException("No booking found with code " + confirmationCode));
        if (!CurrentUser.isAdminOrOwner(booking.getGuestEmail())) {
            // Same answer as "not found", so codes belonging to other guests cannot be probed.
            throw new ResourceNotFoundException("No booking found with code " + confirmationCode);
        }
        return BookingResponse.from(booking);
    }

    @Override
    @Transactional(readOnly = true)
    public List<BookingResponse> getAllBookings() {
        return bookingRepository.findAllByOrderByCheckInDateDesc().stream().map(BookingResponse::from).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<BookingResponse> getBookingsByUserEmail(String email) {
        if (!CurrentUser.isAdminOrOwner(email)) {
            throw new AccessDeniedException("Not your bookings");
        }
        return bookingRepository.findByGuestEmailIgnoreCaseOrderByCheckInDateDesc(email)
                .stream().map(BookingResponse::from).toList();
    }

    private String newConfirmationCode() {
        String code;
        do {
            code = RandomStringUtils.randomAlphanumeric(10).toUpperCase();
        } while (bookingRepository.existsByBookingConfirmationCode(code));
        return code;
    }
}
