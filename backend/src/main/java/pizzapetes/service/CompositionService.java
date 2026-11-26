package pizzapetes.service;

import pizzapetes.dto.*;
import pizzapetes.entity.*;
import pizzapetes.repository.*;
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

    private static final int QUANTITE_MAX = 20;

    private final PizzaRepository pizzaRepo;
    private final TailleRepository tailleRepo;
    private final PateRepository pateRepo;
    private final GarnitureRepository garnitureRepo;

    // PP-44 : valide la composition et calcule le prix de référence
    // prix unitaire = prixBase x coefficient + supplément pâte + garnitures ajoutées
    @Transactional(readOnly = true)
    public CompositionResponse valider(CompositionRequest req) {
        if (req.pizzaId() == null || req.tailleId() == null || req.pateId() == null) {
            throw erreur("La pizza, la taille et la pâte sont obligatoires");
        }
        if (req.quantite() < 1 || req.quantite() > QUANTITE_MAX) {
            throw erreur("La quantité doit être comprise entre 1 et " + QUANTITE_MAX);
        }

        Pizza pizza = pizzaRepo.findWithGarnituresByIdPizza(req.pizzaId())
                .filter(Pizza::isDisponible)
                .orElseThrow(() -> erreur("Pizza introuvable ou indisponible"));
        Taille taille = tailleRepo.findById(req.tailleId())
                .orElseThrow(() -> erreur("Taille introuvable"));
        Pate pate = pateRepo.findById(req.pateId())
                .filter(Pate::isDisponible)
                .orElseThrow(() -> erreur("Pâte introuvable ou indisponible"));

        Set<Long> recetteBase = pizza.getGarnitures().stream()
                .map(Garniture::getIdGarniture).collect(Collectors.toSet());

        BigDecimal prixUnitaire = pizza.getPrixBase().multiply(taille.getCoefficient())
                .add(pate.getSupplement());

        Set<Long> vues = new HashSet<>();
        List<GarnitureLigneDto> lignes = new ArrayList<>();
        for (GarnitureActionRequest a : Optional.ofNullable(req.garnitures()).orElse(List.of())) {
            if (a.garnitureId() == null || a.action() == null) {
                throw erreur("Garniture ou action manquante");
            }
            if (!vues.add(a.garnitureId())) {
                throw erreur("Une garniture ne peut être modifiée qu'une seule fois");
            }
            Garniture g = garnitureRepo.findById(a.garnitureId())
                    .orElseThrow(() -> erreur("Garniture introuvable (id=" + a.garnitureId() + ")"));
            boolean dansLaRecette = recetteBase.contains(g.getIdGarniture());

            if (a.action() == ActionGarniture.AJOUT) {
                if (dansLaRecette) throw erreur(g.getNom() + " fait déjà partie de la recette");
                if (!g.isDisponible()) throw erreur(g.getNom() + " est indisponible");
                prixUnitaire = prixUnitaire.add(g.getPrix());
                lignes.add(new GarnitureLigneDto(g.getIdGarniture(), g.getNom(), a.action(), g.getPrix()));
            } else {
                if (!dansLaRecette) throw erreur(g.getNom() + " ne fait pas partie de la recette");
                lignes.add(new GarnitureLigneDto(g.getIdGarniture(), g.getNom(), a.action(), BigDecimal.ZERO));
            }
        }

        prixUnitaire = prixUnitaire.setScale(2, RoundingMode.HALF_UP);
        BigDecimal total = prixUnitaire.multiply(BigDecimal.valueOf(req.quantite()));

        return new CompositionResponse(pizza.getIdPizza(), pizza.getNom(), pizza.getImageUrl(),
                taille.getIdTaille(), taille.getNom(), pate.getIdPate(), pate.getNom(),
                lignes, req.quantite(), prixUnitaire, total);
    }

    private ResponseStatusException erreur(String message) {
        return new ResponseStatusException(HttpStatus.BAD_REQUEST, message);
    }
}
