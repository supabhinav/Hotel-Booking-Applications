package com.avin.HotelBookingApplication.controller;

import com.avin.HotelBookingApplication.model.Role;
import com.avin.HotelBookingApplication.response.UserResponse;
import com.avin.HotelBookingApplication.service.IRoleService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/** Admin only (enforced in WebSecurityConfig). */
@RestController
@RequestMapping("/roles")
@RequiredArgsConstructor
public class RoleController {
    private final IRoleService roleService;

    @GetMapping("/all-roles")
    public List<Role> getAllRoles() {
        return roleService.getRoles();
    }

    @PostMapping("/create-new-role")
    public ResponseEntity<Role> createRole(@RequestBody Role theRole) {
        return ResponseEntity.status(HttpStatus.CREATED).body(roleService.createRole(theRole));
    }

    @DeleteMapping("/delete/{roleId}")
    public ResponseEntity<Void> deleteRole(@PathVariable Long roleId) {
        roleService.deleteRole(roleId);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/remove-all-users-from-role/{roleId}")
    public Role removeAllUsersFromRole(@PathVariable Long roleId) {
        return roleService.removeAllUsersFromRole(roleId);
    }

    @PostMapping("/remove-user-from-role")
    public UserResponse removeUserFromRole(@RequestParam Long userId, @RequestParam Long roleId) {
        return roleService.removeUserFromRole(userId, roleId);
    }

    @PostMapping("/assign-user-to-role")
    public UserResponse assignUserToRole(@RequestParam Long userId, @RequestParam Long roleId) {
        return roleService.assignRoleToUser(userId, roleId);
    }
}
