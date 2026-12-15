package com.pizzapetes.backend.controllers;

import com.pizzapetes.backend.dto.ToppingDto;
import com.pizzapetes.backend.services.PizzaService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/toppings")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class ToppingController {

    private final PizzaService pizzaService;

    @GetMapping
    public List<ToppingDto> getAllToppings() {
        return pizzaService.getAllAvailableToppings();
    }
}