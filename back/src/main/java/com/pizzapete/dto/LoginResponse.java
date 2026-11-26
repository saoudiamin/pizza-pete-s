package com.pizzapete.dto;

public record LoginResponse(String token, String role, String email,
                            String prenom, String nom, String telephone) {}
