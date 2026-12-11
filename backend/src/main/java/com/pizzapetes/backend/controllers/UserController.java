package com.pizzapetes.backend.controllers;

import com.pizzapetes.backend.dto.UserProfileDTO;
import com.pizzapetes.backend.entities.Role;
import com.pizzapetes.backend.entities.User;
import com.pizzapetes.backend.services.UserService;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = "http://localhost:5173")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    // Un client ne peut consulter ou modifier que son propre profil (un admin peut tout voir)
    private void requireSelf(Long id, User current) {
        boolean allowed = current != null
                && (current.getId().equals(id) || current.getRole() == Role.ADMIN);
        if (!allowed) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Ce profil ne vous appartient pas");
        }
    }

    @GetMapping("/{id}")
    public UserProfileDTO consulterProfil(@PathVariable Long id, @AuthenticationPrincipal User current) {
        requireSelf(id, current);
        return userService.consulterProfil(id);
    }

    @PutMapping("/{id}")
    public UserProfileDTO modifierProfil(
            @PathVariable Long id,
            @RequestBody UserProfileDTO dto,
            @AuthenticationPrincipal User current) {
        requireSelf(id, current);
        return userService.modifierProfil(id, dto);
    }
}
