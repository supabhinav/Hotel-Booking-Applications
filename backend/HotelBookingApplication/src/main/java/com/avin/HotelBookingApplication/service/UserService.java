package com.avin.HotelBookingApplication.service;

import com.avin.HotelBookingApplication.config.DataInitializer;
import com.avin.HotelBookingApplication.exception.UserAlreadyExistsException;
import com.avin.HotelBookingApplication.model.Role;
import com.avin.HotelBookingApplication.model.User;
import com.avin.HotelBookingApplication.repository.RoleRepository;
import com.avin.HotelBookingApplication.repository.UserRepository;
import com.avin.HotelBookingApplication.request.RegisterRequest;
import com.avin.HotelBookingApplication.response.UserResponse;
import com.avin.HotelBookingApplication.security.CurrentUser;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.List;

@Service
@RequiredArgsConstructor
public class UserService implements IUserService {
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final RoleRepository roleRepository;

    @Override
    @Transactional
    public UserResponse registerUser(RegisterRequest request) {
        String email = request.getEmail().trim().toLowerCase();
        if (userRepository.existsByEmail(email)) {
            throw new UserAlreadyExistsException("An account with " + email + " already exists");
        }
        Role userRole = roleRepository.findByName(DataInitializer.ROLE_USER)
                .orElseGet(() -> roleRepository.save(new Role(DataInitializer.ROLE_USER)));

        User user = new User();
        user.setFirstName(request.getFirstName().trim());
        user.setLastName(request.getLastName().trim());
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRoles(new HashSet<>(List.of(userRole)));
        return UserResponse.from(userRepository.save(user));
    }

    @Override
    @Transactional(readOnly = true)
    public List<UserResponse> getUsers() {
        return userRepository.findAll().stream().map(UserResponse::from).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public UserResponse getUser(String email) {
        requireSelfOrAdmin(email);
        return UserResponse.from(find(email));
    }

    @Override
    @Transactional
    public void deleteUser(String email) {
        requireSelfOrAdmin(email);
        User user = find(email);
        user.getRoles().clear();
        userRepository.delete(user);
    }

    private User find(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new UsernameNotFoundException("User not found"));
    }

    private void requireSelfOrAdmin(String email) {
        if (!CurrentUser.isAdminOrOwner(email)) {
            throw new AccessDeniedException("Not your account");
        }
    }
}
