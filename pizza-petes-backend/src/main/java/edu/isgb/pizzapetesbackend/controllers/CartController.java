package edu.isgb.pizzapetesbackend.controllers;

import edu.isgb.pizzapetesbackend.dto.AddToCartRequest;
import edu.isgb.pizzapetesbackend.dto.CheckoutRequest;
import edu.isgb.pizzapetesbackend.dto.UpdateCartItemRequest;
import edu.isgb.pizzapetesbackend.entities.Commande;
import edu.isgb.pizzapetesbackend.services.CartService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/cart")
@CrossOrigin(origins = "http://localhost:5173")
public class CartController {

    private final CartService cartService;

    public CartController(CartService cartService) {
        this.cartService = cartService;
    }

    // Récupérer le panier actif d'un utilisateur
    @GetMapping("/{userId}")
    public ResponseEntity<Commande> getCart(@PathVariable Long userId) {
        return ResponseEntity.ok(cartService.getOrCreateCartByUserId(userId));
    }

    // Ajouter une pizza au panier
    @PostMapping("/add")
    public ResponseEntity<Commande> addToCart(@RequestBody AddToCartRequest request) {
        return ResponseEntity.ok(cartService.addPizzaToCart(request));
    }

    // Modifier la quantité d'une ligne du panier
    @PutMapping("/{userId}/items/{itemId}")
    public ResponseEntity<Commande> updateItemQuantity(
            @PathVariable Long userId,
            @PathVariable Long itemId,
            @RequestBody UpdateCartItemRequest request) {
        return ResponseEntity.ok(cartService.updateItemQuantity(userId, itemId, request.getQuantity()));
    }

    // Supprimer une ligne du panier
    @DeleteMapping("/{userId}/items/{itemId}")
    public ResponseEntity<Commande> removeItem(
            @PathVariable Long userId,
            @PathVariable Long itemId) {
        return ResponseEntity.ok(cartService.removeItemFromCart(userId, itemId));
    }

    // Valider la commande avec sauvegarde des infos client (nom, téléphone, notes)
    @PostMapping("/{userId}/checkout")
    public ResponseEntity<Commande> checkout(
            @PathVariable Long userId,
            @RequestBody(required = false) CheckoutRequest request) {
        Commande commande = cartService.checkout(userId, request);
        return ResponseEntity.ok(commande);
    }
}