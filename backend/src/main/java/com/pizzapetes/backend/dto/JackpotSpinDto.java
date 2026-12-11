package com.pizzapetes.backend.dto;

import java.time.LocalDateTime;
import java.util.List;

public record JackpotSpinDto(
        List<String> symbols,
        boolean won,
        String prizePizzaName,
        LocalDateTime playedAt
) {}
