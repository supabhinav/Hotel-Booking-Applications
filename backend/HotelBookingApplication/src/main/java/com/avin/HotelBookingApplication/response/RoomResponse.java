package com.avin.HotelBookingApplication.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

/** A room as guests see it. Bookings are left out so other guests' details are never exposed. */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class RoomResponse {
    private Long id;
    private String roomType;
    private BigDecimal roomPrice;
    /** Base64-encoded photo, or null when the room has none. */
    private String photo;

    public RoomResponse(Long id, String roomType, BigDecimal roomPrice) {
        this(id, roomType, roomPrice, null);
    }
}
