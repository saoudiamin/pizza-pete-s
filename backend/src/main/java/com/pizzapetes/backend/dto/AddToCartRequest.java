package com.pizzapetes.backend.dto;

import java.util.List;

public record AddToCartRequest(
        Long userId,
        Long pizzaId,
        Long sizeId,
        Long doughId,
        int quantity,
        List<ToppingAction> toppings
) {
    public record ToppingAction(
            Long toppingId,
            String action // "ADD" or "REMOVE"
    ) {}
}