package com.pizzapetes.backend.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;

public record JackpotSettingsDto(
        @DecimalMin("0.0") @DecimalMax("100.0") double winProbability
) {}
