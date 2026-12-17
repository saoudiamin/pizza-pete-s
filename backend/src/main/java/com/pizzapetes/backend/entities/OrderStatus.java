package com.pizzapetes.backend.entities;

public enum OrderStatus {
    PENDING,
    PREPARING,
    READY_FOR_PICKUP,
    DELIVERED,
    CANCELLED,
    IN_CART
}