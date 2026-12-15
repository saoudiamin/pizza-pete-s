package com.pizzapetes.backend.controllers;

import com.pizzapetes.backend.dto.*;
import com.pizzapetes.backend.services.AdminCatalogService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/** Gestion du catalogue (réservée au rôle ADMIN par SecurityConfig : /api/admin/**). */
@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminCatalogController {

    private final AdminCatalogService catalog;

    // ----- Pizzas -----
    @GetMapping("/pizzas")
    public List<PizzaAdminDto> listPizzas() { return catalog.listPizzas(); }

    @PostMapping("/pizzas")
    @ResponseStatus(HttpStatus.CREATED)
    public PizzaAdminDto createPizza(@Valid @RequestBody PizzaAdminRequest req) { return catalog.createPizza(req); }

    @PutMapping("/pizzas/{id}")
    public PizzaAdminDto updatePizza(@PathVariable Long id, @Valid @RequestBody PizzaAdminRequest req) {
        return catalog.updatePizza(id, req);
    }

    @DeleteMapping("/pizzas/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deletePizza(@PathVariable Long id) { catalog.deletePizza(id); }

    // ----- Tailles -----
    @GetMapping("/sizes")
    public List<SizeDto> listSizes() { return catalog.listSizes(); }

    @PostMapping("/sizes")
    @ResponseStatus(HttpStatus.CREATED)
    public SizeDto createSize(@Valid @RequestBody SizeRequest req) { return catalog.createSize(req); }

    @PutMapping("/sizes/{id}")
    public SizeDto updateSize(@PathVariable Long id, @Valid @RequestBody SizeRequest req) {
        return catalog.updateSize(id, req);
    }

    @DeleteMapping("/sizes/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteSize(@PathVariable Long id) { catalog.deleteSize(id); }

    // ----- Pâtes -----
    @GetMapping("/doughs")
    public List<DoughDto> listDoughs() { return catalog.listDoughs(); }

    @PostMapping("/doughs")
    @ResponseStatus(HttpStatus.CREATED)
    public DoughDto createDough(@Valid @RequestBody DoughRequest req) { return catalog.createDough(req); }

    @PutMapping("/doughs/{id}")
    public DoughDto updateDough(@PathVariable Long id, @Valid @RequestBody DoughRequest req) {
        return catalog.updateDough(id, req);
    }

    @DeleteMapping("/doughs/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteDough(@PathVariable Long id) { catalog.deleteDough(id); }

    // ----- Garnitures -----
    @GetMapping("/toppings")
    public List<ToppingDto> listToppings() { return catalog.listToppings(); }

    @PostMapping("/toppings")
    @ResponseStatus(HttpStatus.CREATED)
    public ToppingDto createTopping(@Valid @RequestBody ToppingRequest req) { return catalog.createTopping(req); }

    @PutMapping("/toppings/{id}")
    public ToppingDto updateTopping(@PathVariable Long id, @Valid @RequestBody ToppingRequest req) {
        return catalog.updateTopping(id, req);
    }

    @DeleteMapping("/toppings/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteTopping(@PathVariable Long id) { catalog.deleteTopping(id); }
}
