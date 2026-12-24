package com.avin.HotelBookingApplication.config;

import com.avin.HotelBookingApplication.model.Role;
import com.avin.HotelBookingApplication.model.User;
import com.avin.HotelBookingApplication.repository.RoleRepository;
import com.avin.HotelBookingApplication.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.annotation.Order;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.List;

/**
 * Makes sure the ROLE_USER and ROLE_ADMIN roles exist, and creates an admin account
 * from ADMIN_EMAIL / ADMIN_PASSWORD when both are set and no such user exists yet.
 */
@Component
@Order(1)
@RequiredArgsConstructor
public class DataInitializer implements ApplicationRunner {
    public static final String ROLE_USER = "ROLE_USER";
    public static final String ROLE_ADMIN = "ROLE_ADMIN";
    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);

    private final RoleRepository roleRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.admin.email:}")
    private String adminEmail;

    @Value("${app.admin.password:}")
    private String adminPassword;

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        Role userRole = ensureRole(ROLE_USER);
        Role adminRole = ensureRole(ROLE_ADMIN);

        if (adminEmail.isBlank() || adminPassword.isBlank() || userRepository.existsByEmail(adminEmail)) {
            return;
        }
        User admin = new User();
        admin.setFirstName("Admin");
        admin.setLastName("User");
        admin.setEmail(adminEmail.trim().toLowerCase());
        admin.setPassword(passwordEncoder.encode(adminPassword));
        admin.setRoles(new HashSet<>(List.of(userRole, adminRole)));
        userRepository.save(admin);
        log.info("Created admin account {}", admin.getEmail());
    }

    private Role ensureRole(String name) {
        return roleRepository.findByName(name).orElseGet(() -> roleRepository.save(new Role(name)));
    }
}
