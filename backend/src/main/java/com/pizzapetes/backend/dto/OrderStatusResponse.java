package com.pizzapetes.backend.dto;

import com.pizzapetes.backend.entities.OrderStatus;
import java.time.LocalDateTime;

public record OrderStatusResponse(
        String orderCode,
        OrderStatus status,
        LocalDateTime updatedAt
) {}