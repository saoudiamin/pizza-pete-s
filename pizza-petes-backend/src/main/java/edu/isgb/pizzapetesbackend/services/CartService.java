package edu.isgb.pizzapetesbackend.services;

import edu.isgb.pizzapetesbackend.dto.AddToCartRequest;
import edu.isgb.pizzapetesbackend.dto.CheckoutRequest;
import edu.isgb.pizzapetesbackend.entities.*;
import edu.isgb.pizzapetesbackend.entities.enums.StatutCommande;
import edu.isgb.pizzapetesbackend.exceptions.ResourceNotFoundException;
import edu.isgb.pizzapetesbackend.repositories.*;
import jakarta.transaction.Transactional;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Service
public class CartService {

    private final CommandeRepository commandeRepository;
    private final UtilisateurRepository utilisateurRepository;
    private final PizzaRepository pizzaRepository;
    private final TailleRepository tailleRepository;
    private final PateRepository pateRepository;
    private final GarnitureRepository garnitureRepository;

    public CartService(CommandeRepository commandeRepository,
                       UtilisateurRepository utilisateurRepository,
                       PizzaRepository pizzaRepository,
                       TailleRepository tailleRepository,
                       PateRepository pateRepository,
                       GarnitureRepository garnitureRepository) {
        this.commandeRepository = commandeRepository;
        this.utilisateurRepository = utilisateurRepository;
        this.pizzaRepository = pizzaRepository;
        this.tailleRepository = tailleRepository;
        this.pateRepository = pateRepository;
        this.garnitureRepository = garnitureRepository;
    }

    @Transactional
    public Commande getOrCreateCartByUserId(Long userId) {
        Utilisateur utilisateur = utilisateurRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur introuvable avec l'ID : " + userId));

        return commandeRepository.findByUtilisateurIdUtilisateurAndStatut(userId, StatutCommande.EN_PANIER)
                .orElseGet(() -> {
                    Commande panier = new Commande();
                    panier.setUtilisateur(utilisateur);
                    panier.setStatut(StatutCommande.EN_PANIER);
                    panier.setTotal(BigDecimal.ZERO);
                    return commandeRepository.save(panier);
                });
    }

    @Transactional
    public Commande addPizzaToCart(AddToCartRequest request) {
        if (request.getQuantity() <= 0) {
            throw new IllegalArgumentException("La quantité doit être supérieure à 0");
        }

        Commande panier = getOrCreateCartByUserId(request.getUserId());

        Pizza pizza = pizzaRepository.findById(request.getPizzaId())
                .orElseThrow(() -> new ResourceNotFoundException("Pizza introuvable avec l'ID : " + request.getPizzaId()));

        Taille taille = null;
        if (request.getTailleId() != null) {
            taille = tailleRepository.findById(request.getTailleId())
                    .orElseThrow(() -> new ResourceNotFoundException("Taille introuvable avec l'ID : " + request.getTailleId()));
        }

        Pate pate = null;
        if (request.getPateId() != null) {
            pate = pateRepository.findById(request.getPateId())
                    .orElseThrow(() -> new ResourceNotFoundException("Pâte introuvable avec l'ID : " + request.getPateId()));
        }

        LigneCommande ligne = new LigneCommande();
        ligne.setCommande(panier);
        ligne.setPizza(pizza);
        ligne.setTaille(taille);
        ligne.setPate(pate);
        ligne.setQuantite(request.getQuantity());

        BigDecimal prixUnitaire = pizza.getPrixBase();
        if (taille != null && taille.getSupplement() != null) {
            prixUnitaire = prixUnitaire.add(taille.getSupplement());
        }
        if (pate != null && pate.getSupplement() != null) {
            prixUnitaire = prixUnitaire.add(pate.getSupplement());
        }

        if (request.getGarnitures() != null) {
            for (AddToCartRequest.GarnitureActionRequest gReq : request.getGarnitures()) {
                Garniture garniture = garnitureRepository.findById(gReq.getGarnitureId())
                        .orElseThrow(() -> new ResourceNotFoundException("Garniture introuvable avec l'ID : " + gReq.getGarnitureId()));

                LigneCommandeGarniture lcg = new LigneCommandeGarniture();
                lcg.setLigneCommande(ligne);
                lcg.setGarniture(garniture);
                lcg.setAction(gReq.getAction() != null ? gReq.getAction() : "AJOUT");
                ligne.getGarnitures().add(lcg);

                if ("AJOUT".equalsIgnoreCase(lcg.getAction()) && garniture.getPrix() != null) {
                    prixUnitaire = prixUnitaire.add(garniture.getPrix());
                }
            }
        }

        ligne.setPrixUnitaire(prixUnitaire);
        panier.getLignes().add(ligne);

        recalculateCartTotal(panier);
        return commandeRepository.save(panier);
    }

    @Transactional
    public Commande updateItemQuantity(Long userId, Long itemId, int quantity) {
        if (quantity <= 0) {
            return removeItemFromCart(userId, itemId);
        }

        Commande panier = getOrCreateCartByUserId(userId);
        LigneCommande ligne = panier.getLignes().stream()
                .filter(l -> l.getIdLigneCommande().equals(itemId))
                .findFirst()
                .orElseThrow(() -> new ResourceNotFoundException("Ligne de commande introuvable avec l'ID : " + itemId));

        ligne.setQuantite(quantity);
        recalculateCartTotal(panier);
        return commandeRepository.save(panier);
    }

    @Transactional
    public Commande removeItemFromCart(Long userId, Long itemId) {
        Commande panier = getOrCreateCartByUserId(userId);
        boolean removed = panier.getLignes().removeIf(l -> l.getIdLigneCommande().equals(itemId));

        if (!removed) {
            throw new ResourceNotFoundException("Ligne de commande introuvable avec l'ID : " + itemId);
        }

        recalculateCartTotal(panier);
        return commandeRepository.save(panier);
    }

    @Transactional
    public Commande checkout(Long userId, CheckoutRequest request) {
        Commande panier = getOrCreateCartByUserId(userId);
        if (panier.getLignes().isEmpty()) {
            throw new IllegalStateException("Impossible de valider un panier vide");
        }

        if (request != null) {
            panier.setNomClient(request.getNomClient());
            panier.setTelephoneClient(request.getTelephoneClient());
            panier.setModeRecuperation(
                    request.getModeRecuperation() != null
                            ? request.getModeRecuperation()
                            : "RETRAIT_SUR_PLACE"
            );
            panier.setNotes(request.getNotes());
        }

        panier.setStatut(StatutCommande.EN_ATTENTE);
        panier.setDateCommande(LocalDateTime.now());
        return commandeRepository.save(panier);
    }

    private void recalculateCartTotal(Commande panier) {
        BigDecimal total = panier.getLignes().stream()
                .map(l -> l.getPrixUnitaire().multiply(BigDecimal.valueOf(l.getQuantite())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        panier.setTotal(total);
    }
}