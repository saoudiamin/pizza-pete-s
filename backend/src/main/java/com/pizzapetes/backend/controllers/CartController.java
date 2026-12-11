package com.pizzapetes.backend.controllers;

import com.pizzapetes.backend.dto.AddToCartRequest;
import com.pizzapetes.backend.dto.CheckoutRequest;
import com.pizzapetes.backend.dto.OrderResponse;
import com.pizzapetes.backend.dto.UpdateCartItemRequest;
import com.pizzapetes.backend.entities.Role;
import com.pizzapetes.backend.entities.User;
import com.pizzapetes.backend.services.CartService;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/cart")
public class CartController {

    private final CartService cartService;

    public CartController(CartService cartService) {
        this.cartService = cartService;
    }

    // Un client ne peut agir que sur son propre panier (un admin peut tout consulter).
    private void requireOwner(Long userId, User current) {
        boolean allowed = current != null
                && (current.getId().equals(userId) || current.getRole() == Role.ADMIN);
        if (!allowed) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Ce panier ne vous appartient pas");
        }
    }

    @GetMapping("/{userId}")
    public OrderResponse getCart(@PathVariable Long userId, @AuthenticationPrincipal User current) {
        requireOwner(userId, current);
        return cartService.getCart(userId);
    }

    @PostMapping("/add")
    public OrderResponse addToCart(@RequestBody AddToCartRequest request, @AuthenticationPrincipal User current) {
        requireOwner(request.userId(), current);
        return cartService.addPizzaToCart(request);
    }

    @PutMapping("/{userId}/items/{itemId}")
    public OrderResponse updateItemQuantity(@PathVariable Long userId,
                                            @PathVariable Long itemId,
                                            @RequestBody UpdateCartItemRequest request,
                                            @AuthenticationPrincipal User current) {
        requireOwner(userId, current);
        return cartService.updateItemQuantity(userId, itemId, request.quantity());
    }

    @DeleteMapping("/{userId}/items/{itemId}")
    public OrderResponse removeItem(@PathVariable Long userId,
                                    @PathVariable Long itemId,
                                    @AuthenticationPrincipal User current) {
        requireOwner(userId, current);
        return cartService.removeItem(userId, itemId);
    }

    @PostMapping("/{userId}/checkout")
    public OrderResponse checkout(@PathVariable Long userId,
                                  @RequestBody(required = false) CheckoutRequest request,
                                  @AuthenticationPrincipal User current) {
        requireOwner(userId, current);
        return cartService.checkout(userId, request);
    }
}
