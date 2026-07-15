package com.sridhar.teams_backend.controller;

import com.sridhar.teams_backend.dto.response.UserResponse;
import com.sridhar.teams_backend.entity.Users;
import com.sridhar.teams_backend.repository.UserRepo;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users")
@CrossOrigin("http://localhost:5173")
public class UserController {

    private final UserRepo userRepo;

    public UserController(UserRepo userRepo) {
        this.userRepo = userRepo;
    }

    @GetMapping
    public ResponseEntity<List<UserResponse>> getAllUsers() {
        List<UserResponse> users = userRepo.findAll().stream()
                .map(this::mapToResponse)
                .toList();
        return ResponseEntity.ok(users);
    }

    private UserResponse mapToResponse(Users user) {
        UserResponse response = new UserResponse();
        response.setId(user.getId());
        response.setFirstName(user.getFirstName());
        response.setLastName(user.getLastName());
        response.setEmail(user.getEmail());
        response.setPhoneNumber(user.getPhoneNumber());
        response.setDepartment(user.getDepartment());
        response.setJobTitle(user.getJobTitle());
        response.setRole(user.getRole() == null ? null : user.getRole().getName());
        return response;
    }
}
