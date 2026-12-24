package com.avin.HotelBookingApplication.service;

import com.avin.HotelBookingApplication.exception.ResourceNotFoundException;
import com.avin.HotelBookingApplication.exception.RoleAlreadyExistException;
import com.avin.HotelBookingApplication.exception.UserAlreadyExistsException;
import com.avin.HotelBookingApplication.model.Role;
import com.avin.HotelBookingApplication.model.User;
import com.avin.HotelBookingApplication.repository.RoleRepository;
import com.avin.HotelBookingApplication.repository.UserRepository;
import com.avin.HotelBookingApplication.response.UserResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class RoleService implements IRoleService {
    private final RoleRepository roleRepository;
    private final UserRepository userRepository;

    @Override
    public List<Role> getRoles() {
        return roleRepository.findAll();
    }

    @Override
    @Transactional
    public Role createRole(Role theRole) {
        String name = theRole.getName().trim().toUpperCase();
        if (name.isEmpty()) {
            throw new IllegalArgumentException("Role name is required");
        }
        String roleName = name.startsWith("ROLE_") ? name : "ROLE_" + name;
        if (roleRepository.existsByName(roleName)) {
            throw new RoleAlreadyExistException(roleName + " already exists");
        }
        return roleRepository.save(new Role(roleName));
    }

    @Override
    @Transactional
    public void deleteRole(Long roleId) {
        Role role = findRole(roleId);
        role.removeAllUsersFromRole();
        roleRepository.delete(role);
    }

    @Override
    @Transactional
    public UserResponse removeUserFromRole(Long userId, Long roleId) {
        User user = findUser(userId);
        Role role = findRole(roleId);
        if (!user.getRoles().contains(role)) {
            throw new ResourceNotFoundException("User does not have the " + role.getName() + " role");
        }
        role.removeUserFromRole(user);
        return UserResponse.from(userRepository.save(user));
    }

    @Override
    @Transactional
    public UserResponse assignRoleToUser(Long userId, Long roleId) {
        User user = findUser(userId);
        Role role = findRole(roleId);
        if (user.getRoles().contains(role)) {
            throw new UserAlreadyExistsException(user.getEmail() + " already has the " + role.getName() + " role");
        }
        role.assignRoleToUser(user);
        return UserResponse.from(userRepository.save(user));
    }

    @Override
    @Transactional
    public Role removeAllUsersFromRole(Long roleId) {
        Role role = findRole(roleId);
        role.removeAllUsersFromRole();
        return roleRepository.save(role);
    }

    private Role findRole(Long roleId) {
        return roleRepository.findById(roleId).orElseThrow(() -> new ResourceNotFoundException("Role not found"));
    }

    private User findUser(Long userId) {
        return userRepository.findById(userId).orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }
}
