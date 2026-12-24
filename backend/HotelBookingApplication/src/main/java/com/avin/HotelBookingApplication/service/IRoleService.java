package com.avin.HotelBookingApplication.service;

import com.avin.HotelBookingApplication.model.Role;
import com.avin.HotelBookingApplication.response.UserResponse;

import java.util.List;

public interface IRoleService {
    List<Role> getRoles();

    Role createRole(Role theRole);

    void deleteRole(Long id);

    UserResponse removeUserFromRole(Long userId, Long roleId);

    UserResponse assignRoleToUser(Long userId, Long roleId);

    Role removeAllUsersFromRole(Long roleId);
}
