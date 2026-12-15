package com.pizzapetes.backend.dto;

import com.pizzapetes.backend.entities.OrderStatus;
import java.time.LocalDateTime;
import java.util.List;

public record OrderResponse(
        Long id,
        String orderCode,
        OrderStatus status,
        boolean favorite,
        LocalDateTime updatedAt,
        Double total,
        List<OrderItemResponse> items
) {}