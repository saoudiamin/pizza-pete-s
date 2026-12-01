package com.pizzapetes.backend.dto;

import java.math.BigDecimal;

public record PizzaListDto(
        Long id,
        String name,
        String description,
        BigDecimal basePrice,
        String imageUrl,
        boolean available
) {}