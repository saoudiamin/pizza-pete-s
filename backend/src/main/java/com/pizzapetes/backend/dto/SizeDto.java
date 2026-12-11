package com.pizzapetes.backend.dto;

import java.math.BigDecimal;

public record SizeDto(
        Long id,
        String name,
        BigDecimal coefficient,
        Integer diameterCm
) {}