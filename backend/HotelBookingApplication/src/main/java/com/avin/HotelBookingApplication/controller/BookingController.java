package com.avin.HotelBookingApplication.controller;

import com.avin.HotelBookingApplication.request.BookingRequest;
import com.avin.HotelBookingApplication.response.BookingResponse;
import com.avin.HotelBookingApplication.security.CurrentUser;
import com.avin.HotelBookingApplication.service.IBookingService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/** Every endpoint here needs a logged-in user; ownership is checked in the service. */
@RestController
@RequestMapping("/bookings")
@RequiredArgsConstructor
public class BookingController {
    private final IBookingService bookingService;

    @GetMapping("/all-bookings")
    @PreAuthorize("hasRole('ADMIN')")
    public List<BookingResponse> getAllBookings() {
        return bookingService.getAllBookings();
    }

    @PostMapping("/room/{roomId}/booking")
    public ResponseEntity<BookingResponse> saveBooking(@PathVariable Long roomId,
                                                       @Valid @RequestBody BookingRequest request) {
        BookingResponse booking = bookingService.saveBooking(roomId, request, CurrentUser.email());
        return ResponseEntity.status(HttpStatus.CREATED).body(booking);
    }

    @GetMapping("/confirmation/{confirmationCode}")
    public BookingResponse getBookingByConfirmationCode(@PathVariable String confirmationCode) {
        return bookingService.findByBookingConfirmationCode(confirmationCode);
    }

    @GetMapping("/user/{email}/bookings")
    public List<BookingResponse> getBookingsByUserEmail(@PathVariable String email) {
        return bookingService.getBookingsByUserEmail(email);
    }

    @DeleteMapping("/booking/{bookingId}/delete")
    public ResponseEntity<Void> cancelBooking(@PathVariable Long bookingId) {
        bookingService.cancelBooking(bookingId);
        return ResponseEntity.noContent().build();
    }
}
