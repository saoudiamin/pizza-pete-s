package com.pizzapetes.backend.controllers;

import com.pizzapetes.backend.dto.AddToCartRequest;
import com.pizzapetes.backend.dto.CheckoutRequest;
import com.pizzapetes.backend.dto.OrderResponse;
import com.pizzapetes.backend.dto.UpdateCartItemRequest;
import com.pizzapetes.backend.services.CartService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/cart")
@CrossOrigin(origins = "*")
public class CartController {

    private final CartService cartService;

    public CartController(CartService cartService) {
        this.cartService = cartService;
    }

    @GetMapping("/{userId}")
    public OrderResponse getCart(@PathVariable Long userId) {
        return cartService.getCart(userId);
    }

    @PostMapping("/add")
    public OrderResponse addToCart(@RequestBody AddToCartRequest request) {
        return cartService.addPizzaToCart(request);
    }

    @PutMapping("/{userId}/items/{itemId}")
    public OrderResponse updateItemQuantity(@PathVariable Long userId,
                                            @PathVariable Long itemId,
                                            @RequestBody UpdateCartItemRequest request) {
        return cartService.updateItemQuantity(userId, itemId, request.quantity());
    }

    @DeleteMapping("/{userId}/items/{itemId}")
    public OrderResponse removeItem(@PathVariable Long userId, @PathVariable Long itemId) {
        return cartService.removeItem(userId, itemId);
    }

    @PostMapping("/{userId}/checkout")
    public OrderResponse checkout(@PathVariable Long userId,
                                  @RequestBody(required = false) CheckoutRequest request) {
        return cartService.checkout(userId, request);
    }
}