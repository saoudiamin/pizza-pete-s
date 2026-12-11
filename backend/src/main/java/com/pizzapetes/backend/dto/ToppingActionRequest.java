package com.pizzapetes.backend.dto;

public record ToppingActionRequest(
        Long toppingId,
        ToppingAction action
) {}