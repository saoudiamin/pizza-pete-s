package com.pizzapetes.backend.services;

import com.pizzapetes.backend.Repo.*;
import com.pizzapetes.backend.dto.*;
import com.pizzapetes.backend.entities.Pizza;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class PizzaService {

    private final PizzaRepository pizzaRepo;
    private final SizeRepository sizeRepo;
    private final DoughRepository doughRepo;
    private final ToppingRepository toppingRepo;

    public List<PizzaListDto> getAllAvailablePizzas() {
        return pizzaRepo.findByAvailableTrue().stream()
                .map(p -> new PizzaListDto(
                        p.getId(),
                        p.getName(),
                        p.getDescription(),
                        p.getBasePrice(),
                        p.getImageUrl(),
                        p.isAvailable()
                ))
                .toList();
    }

    public PizzaDetailsDto getPizzaDetails(Long id) {
        Pizza p = pizzaRepo.findWithToppingsById(id)
                .filter(Pizza::isAvailable)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Pizza introuvable : " + id));

        List<ToppingDto> defaultToppings = p.getToppings().stream()
                .map(t -> new ToppingDto(t.getId(), t.getName(), t.getPrice(), t.isAvailable()))
                .toList();

        List<SizeDto> sizes = sizeRepo.findAll().stream()
                .map(s -> new SizeDto(s.getId(), s.getName(), s.getCoefficient(), s.getDiameterCm()))
                .toList();

        List<DoughDto> doughs = doughRepo.findByAvailableTrue().stream()
                .map(d -> new DoughDto(d.getId(), d.getName(), d.getDescription(), d.getSupplement(), d.isAvailable()))
                .toList();

        List<ToppingDto> allToppings = toppingRepo.findByAvailableTrue().stream()
                .map(t -> new ToppingDto(t.getId(), t.getName(), t.getPrice(), t.isAvailable()))
                .toList();

        return new PizzaDetailsDto(
                p.getId(),
                p.getName(),
                p.getDescription(),
                p.getBasePrice(),
                p.getImageUrl(),
                p.isAvailable(),
                defaultToppings,
                sizes,
                doughs,
                allToppings
        );
    }

    public List<ToppingDto> getAllAvailableToppings() {
        return toppingRepo.findByAvailableTrue().stream()
                .map(t -> new ToppingDto(t.getId(), t.getName(), t.getPrice(), t.isAvailable()))
                .toList();
    }
}