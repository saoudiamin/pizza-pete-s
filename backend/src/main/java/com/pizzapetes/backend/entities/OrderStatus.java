package com.pizzapetes.backend.entities;

public enum OrderStatus {
    PENDING,
    PREPARING,
    OUT_FOR_DELIVERY,
    DELIVERED,
    CANCELLED,
    IN_CART, // panier en cours (mazel ma t-validach)
}