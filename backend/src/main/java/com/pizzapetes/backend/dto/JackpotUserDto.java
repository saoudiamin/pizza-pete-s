package com.pizzapetes.backend.dto;

/** Client trouvé à la caisse du Jackpot. */
public record JackpotUserDto(Long id, String firstName, String lastName,
                             String email, String phone, int tokens) {}
