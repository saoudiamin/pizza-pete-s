package com.pizzapetes.backend.dto;

import java.util.List;

public record CompositionRequest(
        Long pizzaId,
        Long sizeId,
        Long doughId,
        List<ToppingActionRequest> toppings,
        int quantity
) {}