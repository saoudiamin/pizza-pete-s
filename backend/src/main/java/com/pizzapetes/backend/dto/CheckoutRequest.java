package com.pizzapetes.backend.dto;

public record CheckoutRequest(
        String pickupMode,
        String customerName,
        String customerPhone,
        String notes
) {}