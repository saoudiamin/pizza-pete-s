package com.pizzapetes.backend.dto;

import java.math.BigDecimal;
import java.util.List;

public record PizzaAdminDto(
        Long id,
        String name,
        String description,
        BigDecimal basePrice,
        String imageUrl,
        boolean available,
        List<Long> toppingIds
) {}
