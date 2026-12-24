package com.avin.HotelBookingApplication.request;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.time.LocalDate;

/** What a guest sends to book a room. The guest's email comes from their login, not from here. */
@Data
public class BookingRequest {
    @NotBlank(message = "Full name is required")
    @Size(max = 120)
    private String guestFullName;

    @NotNull(message = "Check-in date is required")
    @FutureOrPresent(message = "Check-in date cannot be in the past")
    private LocalDate checkInDate;

    @NotNull(message = "Check-out date is required")
    private LocalDate checkOutDate;

    @Min(value = 1, message = "At least one adult is required")
    @Max(value = 10)
    private int numOfAdults;

    @Min(value = 0, message = "Children cannot be negative")
    @Max(value = 10)
    private int numOfChildren;

    @AssertTrue(message = "Check-out date must be after check-in date")
    public boolean isDateRangeValid() {
        return checkInDate == null || checkOutDate == null || checkOutDate.isAfter(checkInDate);
    }
}
