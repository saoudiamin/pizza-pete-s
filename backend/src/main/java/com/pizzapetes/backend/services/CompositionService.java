package com.pizzapetes.backend.services;

import com.pizzapetes.backend.Repo.*;
import com.pizzapetes.backend.dto.*;
import com.pizzapetes.backend.entities.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CompositionService {

    private static final int MAX_QUANTITY = 20;

    private final PizzaRepository pizzaRepo;
    private final SizeRepository sizeRepo;
    private final DoughRepository doughRepo;
    private final ToppingRepository toppingRepo;

    @Transactional(readOnly = true)
    public CompositionResponse validate(CompositionRequest req) {
        if (req.pizzaId() == null || req.sizeId() == null || req.doughId() == null) {
            throw badRequest("La pizza, la taille et la pâte sont obligatoires");
        }
        if (req.quantity() < 1 || req.quantity() > MAX_QUANTITY) {
            throw badRequest("La quantité doit être comprise entre 1 et " + MAX_QUANTITY);
        }

        Pizza pizza = pizzaRepo.findWithToppingsById(req.pizzaId())
                .filter(Pizza::isAvailable)
                .orElseThrow(() -> badRequest("Pizza introuvable ou indisponible"));
        Size size = sizeRepo.findById(req.sizeId())
                .orElseThrow(() -> badRequest("Taille introuvable"));
        Dough dough = doughRepo.findById(req.doughId())
                .filter(Dough::isAvailable)
                .orElseThrow(() -> badRequest("Pâte introuvable ou indisponible"));

        Set<Long> baseRecipe = pizza.getToppings().stream()
                .map(Topping::getId)
                .collect(Collectors.toSet());

        BigDecimal unitPrice = pizza.getBasePrice()
                .multiply(size.getCoefficient())
                .add(dough.getSupplement());

        Set<Long> seen = new HashSet<>();
        List<ToppingLineDto> lines = new ArrayList<>();

        for (ToppingActionRequest a : Optional.ofNullable(req.toppings()).orElse(List.of())) {
            if (a.toppingId() == null || a.action() == null) {
                throw badRequest("Garniture ou action manquante");
            }
            if (!seen.add(a.toppingId())) {
                throw badRequest("Une garniture ne peut être modifiée qu'une seule fois");
            }

            Topping t = toppingRepo.findById(a.toppingId())
                    .orElseThrow(() -> badRequest("Garniture introuvable (id=" + a.toppingId() + ")"));
            boolean inRecipe = baseRecipe.contains(t.getId());

            if (a.action() == ToppingAction.ADD) {
                if (inRecipe) throw badRequest(t.getName() + " fait déjà partie de la recette");
                if (!t.isAvailable()) throw badRequest(t.getName() + " est indisponible");
                unitPrice = unitPrice.add(t.getPrice());
                lines.add(new ToppingLineDto(t.getId(), t.getName(), a.action(), t.getPrice()));
            } else {
                if (!inRecipe) throw badRequest(t.getName() + " ne fait pas partie de la recette");
                lines.add(new ToppingLineDto(t.getId(), t.getName(), a.action(), BigDecimal.ZERO));
            }
        }

        unitPrice = unitPrice.setScale(2, RoundingMode.HALF_UP);
        BigDecimal total = unitPrice.multiply(BigDecimal.valueOf(req.quantity()));

        return new CompositionResponse(
                pizza.getId(), pizza.getName(), pizza.getImageUrl(),
                size.getId(), size.getName(),
                dough.getId(), dough.getName(),
                lines, req.quantity(), unitPrice, total
        );
    }

    private ResponseStatusException badRequest(String message) {
        return new ResponseStatusException(HttpStatus.BAD_REQUEST, message);
    }
}