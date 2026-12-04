package com.pizzapetes.backend.controllers;

import com.pizzapetes.backend.dto.UserProfileDTO;
import com.pizzapetes.backend.services.UserService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = "http://localhost:5173")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/{id}")
    public UserProfileDTO consulterProfil(@PathVariable Long id) {
        return userService.consulterProfil(id);
    }

    @PutMapping("/{id}")
    public UserProfileDTO modifierProfil(
            @PathVariable Long id,
            @RequestBody UserProfileDTO dto) {
        return userService.modifierProfil(id, dto);
    }
}