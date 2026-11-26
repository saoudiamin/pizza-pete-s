package com.pizzapete.controllers;

import com.pizzapete.dto.PizzaDto;
import com.pizzapete.repositories.PizzaRepository;

import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/pizzas")
public class PizzaController {

    private final PizzaRepository pizzaRepository;

    public PizzaController(PizzaRepository pizzaRepository) {
        this.pizzaRepository = pizzaRepository;
    }

    // Public : liste des pizzas disponibles (menu de l'accueil)
    @GetMapping
    @Transactional(readOnly = true)
    public List<PizzaDto> lister() {
        return pizzaRepository.findByDisponibleTrueOrderByIdPizzaAsc().stream()
            .map(PizzaDto::from)
            .toList();
    }
}
