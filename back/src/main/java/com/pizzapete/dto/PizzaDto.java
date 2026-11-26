package com.pizzapete.dto;

import com.pizzapete.entities.Pizza;

import java.math.BigDecimal;
import java.util.List;

// Ce que l'API renvoie au front pour une pizza du catalogue
public record PizzaDto(Long id, String nom, String description, BigDecimal prixBase,
                       String imageUrl, List<String> garnitures) {

    public static PizzaDto from(Pizza p) {
        List<String> noms = p.getGarnitures().stream()
            .map(pg -> pg.getGarniture().getNom())
            .toList();
        return new PizzaDto(p.getIdPizza(), p.getNom(), p.getDescription(),
            p.getPrixBase(), p.getImageUrl(), noms);
    }
}
