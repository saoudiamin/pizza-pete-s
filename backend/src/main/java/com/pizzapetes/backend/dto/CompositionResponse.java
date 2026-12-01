package com.pizzapetes.backend.dto;

import java.math.BigDecimal;
import java.util.List;

public record CompositionResponse(
        Long pizzaId,
        String pizzaName,
        String imageUrl,
        Long sizeId,
        String sizeName,
        Long doughId,
        String doughName,
        List<ToppingLineDto> toppings,
        int quantity,
        BigDecimal unitPrice,
        BigDecimal total
) {}