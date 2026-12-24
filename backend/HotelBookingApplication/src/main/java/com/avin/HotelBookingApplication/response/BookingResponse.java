package com.avin.HotelBookingApplication.response;

import com.avin.HotelBookingApplication.model.BookedRoom;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class BookingResponse {
    private Long id;
    private LocalDate checkInDate;
    private LocalDate checkOutDate;
    private String guestName;
    private String guestEmail;
    private int numOfAdults;
    private int numOfChildren;
    private int totalNumOfGuests;
    private String bookingConfirmationCode;
    private long nights;
    private BigDecimal totalPrice;
    private RoomResponse room;

    public static BookingResponse from(BookedRoom b) {
        long nights = ChronoUnit.DAYS.between(b.getCheckInDate(), b.getCheckOutDate());
        BigDecimal price = b.getRoom().getRoomPrice();
        return new BookingResponse(
                b.getBookingId(), b.getCheckInDate(), b.getCheckOutDate(),
                b.getGuestFullName(), b.getGuestEmail(),
                b.getNumOfAdults(), b.getNumOfChildren(), b.getTotalNumOfGuest(),
                b.getBookingConfirmationCode(),
                nights,
                price == null ? null : price.multiply(BigDecimal.valueOf(nights)),
                new RoomResponse(b.getRoom().getId(), b.getRoom().getRoomType(), price));
    }
}
