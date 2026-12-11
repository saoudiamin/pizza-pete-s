package com.pizzapetes.backend.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;

public record ToppingRequest(
        @NotBlank String name,
        @NotNull @DecimalMin("0.00") BigDecimal price,
        boolean available
) {}
