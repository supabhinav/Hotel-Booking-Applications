package com.avin.HotelBookingApplication.response;

import com.avin.HotelBookingApplication.model.Role;
import com.avin.HotelBookingApplication.model.User;

import java.util.List;

/** A user as the API shows it: never includes the password hash. */
public record UserResponse(Long id, String firstName, String lastName, String email, List<RoleView> roles) {

    public record RoleView(Long id, String name) {
    }

    public static UserResponse from(User user) {
        List<RoleView> roles = user.getRoles().stream()
                .map((Role r) -> new RoleView(r.getId(), r.getName()))
                .toList();
        return new UserResponse(user.getId(), user.getFirstName(), user.getLastName(), user.getEmail(), roles);
    }
}
