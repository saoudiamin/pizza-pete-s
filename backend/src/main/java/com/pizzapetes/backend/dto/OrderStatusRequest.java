package com.pizzapetes.backend.dto;

import com.pizzapetes.backend.entities.OrderStatus;
import jakarta.validation.constraints.NotNull;

public record OrderStatusRequest(@NotNull OrderStatus status) {}
