package com.pizzapetes.backend.dto;

import java.math.BigDecimal;
import java.util.List;

public record PizzaDetailsDto(
        Long id,
        String name,
        String description,
        BigDecimal basePrice,
        String imageUrl,
        boolean available,
        List<ToppingDto> defaultToppings,
        List<SizeDto> sizes,
        List<DoughDto> doughs,
        List<ToppingDto> availableToppings
) {}