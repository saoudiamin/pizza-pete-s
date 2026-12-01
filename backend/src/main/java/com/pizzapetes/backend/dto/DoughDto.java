package com.pizzapetes.backend.dto;

import java.math.BigDecimal;

public record DoughDto(
        Long id,
        String name,
        String description,
        BigDecimal supplement,
        boolean available
) {}