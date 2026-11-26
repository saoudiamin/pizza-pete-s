package com.pizzapete.controllers;

import com.pizzapete.dto.LoginRequest;
import com.pizzapete.dto.LoginResponse;
import com.pizzapete.dto.RegisterRequest;
import com.pizzapete.entities.Role;
import com.pizzapete.entities.Utilisateur;
import com.pizzapete.repositories.UtilisateurRepository;
import com.pizzapete.services.JwtService;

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
    private final UtilisateurRepository utilisateurs;
    private final PasswordEncoder passwordEncoder;

    public AuthController(
            AuthenticationManager authManager,
            JwtService jwtService,
            UtilisateurRepository utilisateurs,
            PasswordEncoder passwordEncoder) {
        this.authManager = authManager;
        this.jwtService = jwtService;
        this.utilisateurs = utilisateurs;
        this.passwordEncoder = passwordEncoder;
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest req) {
        try {
            Authentication auth = authManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                    req.email().trim().toLowerCase(Locale.ROOT), req.password()));
            Utilisateur user = (Utilisateur) auth.getPrincipal();
            return ResponseEntity.ok(creerReponse(user));
        } catch (AuthenticationException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(Map.of("message", "Email ou mot de passe incorrect"));
        }
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@Valid @RequestBody RegisterRequest req) {
        String email = req.email().trim().toLowerCase(Locale.ROOT);
        String telephone = req.telephone().trim();

        if (utilisateurs.existsByEmail(email)) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                .body(Map.of("message", "Cette adresse e-mail est déjà utilisée."));
        }
        if (utilisateurs.existsByTelephone(telephone)) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                .body(Map.of("message", "Ce numéro de téléphone est déjà utilisé."));
        }

        Utilisateur user = new Utilisateur();
        user.setNom(req.nom().trim());
        user.setPrenom(req.prenom().trim());
        user.setEmail(email);
        user.setTelephone(telephone);
        user.setPassword(passwordEncoder.encode(req.password()));
        user.setRole(Role.CLIENT);
        user.setActif(true);

        Utilisateur savedUser = utilisateurs.save(user);
        return ResponseEntity.status(HttpStatus.CREATED).body(creerReponse(savedUser));
    }

    private LoginResponse creerReponse(Utilisateur user) {
        return new LoginResponse(
            jwtService.generateToken(user),
            user.getRole().name(),
            user.getEmail(),
            user.getPrenom(),
            user.getNom(),
            user.getTelephone());
    }
}
