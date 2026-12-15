package com.pizzapetes.backend.controllers;

import com.pizzapetes.backend.dto.PizzaDetailsDto;
import com.pizzapetes.backend.dto.PizzaListDto;
import com.pizzapetes.backend.services.PizzaService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/pizzas")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class PizzaController {

    private final PizzaService pizzaService;

    @GetMapping
    public List<PizzaListDto> getAllPizzas() {
        return pizzaService.getAllAvailablePizzas();
    }

    @GetMapping("/{id}")
    public PizzaDetailsDto getPizzaById(@PathVariable Long id) {
        return pizzaService.getPizzaDetails(id);
    }
}