package com.pizzapetes.backend.dto;

import java.util.List;

/** Résultat d'un tour : symboles à afficher, gain éventuel et tokens restants. */
public record JackpotSpinResponse(
        List<String> symbols,
        boolean won,
        String prizePizzaName,
        int tokensLeft
) {}
