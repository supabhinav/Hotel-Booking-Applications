package com.avin.HotelBookingApplication.security;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

/** Small helpers for reading the logged-in user. */
public final class CurrentUser {
    private CurrentUser() {
    }

    public static String email() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        return auth == null ? null : auth.getName();
    }

    public static boolean isAdmin() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        return auth != null && auth.getAuthorities().stream()
                .anyMatch(a -> "ROLE_ADMIN".equals(a.getAuthority()));
    }

    /** True when the logged-in user is an admin or owns a resource belonging to {@code ownerEmail}. */
    public static boolean isAdminOrOwner(String ownerEmail) {
        return isAdmin() || (ownerEmail != null && ownerEmail.equalsIgnoreCase(email()));
    }
}
