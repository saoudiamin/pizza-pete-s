package com.pizzapetes.backend.dto;

import java.time.LocalDateTime;

/** Une ligne du journal des tokens, affichée dans la caisse admin. */
public record JackpotLogDto(
        LocalDateTime createdAt,
        String userEmail,
        int delta,
        String reason,
        String orderCode,
        String adminEmail,
        int balanceAfter
) {}
