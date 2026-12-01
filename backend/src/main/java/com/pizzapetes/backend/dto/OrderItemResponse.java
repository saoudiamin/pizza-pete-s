package com.pizzapetes.backend.dto;

public record OrderItemResponse(
        Long id,
        String productName,
        Double unitPrice,
        Integer quantity,
        boolean available
) {}