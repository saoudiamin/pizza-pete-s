package com.pizzapetes.backend.controllers;

import com.pizzapetes.backend.dto.LoginRequest;
import com.pizzapetes.backend.dto.LoginResponse;
import com.pizzapetes.backend.dto.RegisterRequest;
import com.pizzapetes.backend.entities.Role;
import com.pizzapetes.backend.entities.User;
import com.pizzapetes.backend.Repo.UserRepository;
import com.pizzapetes.backend.services.JwtService;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Locale;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthenticationManager authManager;
    private final JwtService jwtService;
    private final UserRepository users;
    private final PasswordEncoder passwordEncoder;

    public AuthController(
            AuthenticationManager authManager,
            JwtService jwtService,
            UserRepository users,
            PasswordEncoder passwordEncoder) {
        this.authManager = authManager;
        this.jwtService = jwtService;
        this.users = users;
        this.passwordEncoder = passwordEncoder;
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest req) {
        try {
            Authentication auth = authManager.authenticate(
                    new UsernamePasswordAuthenticationToken(
                            req.email().trim().toLowerCase(Locale.ROOT), req.password()));
            User user = (User) auth.getPrincipal();
            return ResponseEntity.ok(creerReponse(user));
        } catch (AuthenticationException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Email ou mot de passe incorrect"));
        }
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@Valid @RequestBody RegisterRequest req) {
        String email = req.email().trim().toLowerCase(Locale.ROOT);
        String phone = req.telephone().trim();

        if (users.existsByEmail(email)) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("message", "Cette adresse e-mail est déjà utilisée."));
        }
        if (users.existsByPhone(phone)) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("message", "Ce numéro de téléphone est déjà utilisé."));
        }

        User user = new User();
        user.setLastName(req.nom().trim());
        user.setFirstName(req.prenom().trim());
        user.setEmail(email);
        user.setPhone(phone);
        user.setPassword(passwordEncoder.encode(req.password()));
        user.setRole(Role.CLIENT);
        user.setActive(true);

        User savedUser = users.save(user);
        return ResponseEntity.status(HttpStatus.CREATED).body(creerReponse(savedUser));
    }

    private LoginResponse creerReponse(User user) {
        return new LoginResponse(
                user.getId(),
                jwtService.generateToken(user),
                user.getRole().name(),
                user.getEmail(),
                user.getFirstName(),
                user.getLastName(),
                user.getPhone());
    }
}