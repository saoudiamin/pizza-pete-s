package com.pizzapete;

import jakarta.validation.constraints.NotBlank;

// "identifier" = champ envoyé par le front (email pour l'instant)
public record LoginRequest(
    @NotBlank String identifier,
    @NotBlank String password) {}
