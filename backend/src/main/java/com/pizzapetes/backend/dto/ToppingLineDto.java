package com.pizzapetes.backend.dto;

import java.math.BigDecimal;

public record ToppingLineDto(
        Long id,
        String name,
        ToppingAction action,
        BigDecimal price
) {}