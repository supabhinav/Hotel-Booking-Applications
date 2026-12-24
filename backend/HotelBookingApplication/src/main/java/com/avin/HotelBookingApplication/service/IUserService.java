package com.avin.HotelBookingApplication.service;

import com.avin.HotelBookingApplication.request.RegisterRequest;
import com.avin.HotelBookingApplication.response.UserResponse;

import java.util.List;

public interface IUserService {
    UserResponse registerUser(RegisterRequest request);

    List<UserResponse> getUsers();

    UserResponse getUser(String email);

    void deleteUser(String email);
}
