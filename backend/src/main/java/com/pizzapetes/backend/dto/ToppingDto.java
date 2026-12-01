package com.pizzapetes.backend.dto;

import java.math.BigDecimal;

public record ToppingDto(
        Long id,
        String name,
        BigDecimal price,
        boolean available
) {}