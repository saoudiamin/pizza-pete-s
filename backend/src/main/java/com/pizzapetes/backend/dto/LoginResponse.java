package com.pizzapetes.backend.dto;

public record LoginResponse(
        Long id,
        String token,
        String role,
        String email,
        String prenom,
        String nom,
        String telephone
) {}