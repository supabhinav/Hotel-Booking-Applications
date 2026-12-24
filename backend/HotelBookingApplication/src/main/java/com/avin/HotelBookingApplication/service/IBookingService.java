package com.avin.HotelBookingApplication.service;

import com.avin.HotelBookingApplication.request.BookingRequest;
import com.avin.HotelBookingApplication.response.BookingResponse;

import java.util.List;

public interface IBookingService {
    BookingResponse saveBooking(Long roomId, BookingRequest request, String guestEmail);

    void cancelBooking(Long bookingId);

    BookingResponse findByBookingConfirmationCode(String confirmationCode);

    List<BookingResponse> getAllBookings();

    List<BookingResponse> getBookingsByUserEmail(String email);
}
