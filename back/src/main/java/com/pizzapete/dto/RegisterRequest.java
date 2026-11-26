package com.pizzapete.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record RegisterRequest(
    @NotBlank
    @Size(max = 100)
    String nom,

    @NotBlank
    @Size(max = 100)
    String prenom,

    @NotBlank
    @Email
    @Size(max = 254)
    String email,

    @NotBlank
    @Pattern(regexp = "^[+]?[0-9 .()\\-]{8,20}$", message = "Numéro de téléphone invalide")
    String telephone,

    @NotBlank
    @Size(min = 8, max = 72, message = "Le mot de passe doit contenir au moins 8 caractères")
    String password
) {}
