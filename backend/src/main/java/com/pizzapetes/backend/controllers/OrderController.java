package com.pizzapetes.backend.controllers;

import com.pizzapetes.backend.dto.OrderItemResponse;
import com.pizzapetes.backend.dto.OrderResponse;
import com.pizzapetes.backend.dto.OrderStatusResponse;
import com.pizzapetes.backend.entities.CartItem;
import com.pizzapetes.backend.entities.OrderStatus;
import com.pizzapetes.backend.entities.Role;
import com.pizzapetes.backend.entities.User;
import com.pizzapetes.backend.services.OrderService;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
@CrossOrigin(origins = "*")
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @GetMapping
    public List<OrderResponse> getOrders(
            @RequestParam(required = false) OrderStatus status,
            @AuthenticationPrincipal User currentUser) {
        return orderService.getOrders(status, currentUser);
    }

    @GetMapping("/{code}/status")
    public OrderStatusResponse getStatus(@PathVariable String code, @AuthenticationPrincipal User currentUser) {
        return orderService.getOrderStatus(code, currentUser);
    }

    @GetMapping("/{code}/items")
    public List<OrderItemResponse> getItems(@PathVariable String code, @AuthenticationPrincipal User currentUser) {
        return orderService.getOrderItems(code, currentUser);
    }

    @PatchMapping("/{code}/favorite")
    public OrderResponse toggleFavorite(@PathVariable String code, @AuthenticationPrincipal User currentUser) {
        return orderService.toggleFavorite(code, currentUser);
    }

    @PostMapping("/{code}/reorder")
    public List<CartItem> reorder(@PathVariable String code, @AuthenticationPrincipal User currentUser) {
        return orderService.reorder(code, currentUser);
    }

    // Annulation par le client (commande en attente) ou par un administrateur
    @PatchMapping("/{code}/cancel")
    public OrderResponse cancel(@PathVariable String code, @AuthenticationPrincipal User currentUser) {
        return orderService.changeStatus(code, OrderStatus.CANCELLED, currentUser);
    }

    // Ancien panier global (table cart_items) : réservé à l'administrateur
    @GetMapping("/cart")
    public List<CartItem> getCart(@AuthenticationPrincipal User currentUser) {
        requireAdmin(currentUser);
        return orderService.getCart();
    }

    @DeleteMapping("/cart")
    public void clearCart(@AuthenticationPrincipal User currentUser) {
        requireAdmin(currentUser);
        orderService.clearCart();
    }

    @DeleteMapping("/cart/{id}")
    public void removeCartItem(@PathVariable Long id, @AuthenticationPrincipal User currentUser) {
        requireAdmin(currentUser);
        orderService.removeCartItem(id);
    }

    public record StatusRequest(OrderStatus status) {}

    // Changement de statut par l'administrateur (En attente, En preparation, Livree...)
    @PatchMapping("/{code}/status")
    public OrderResponse updateStatus(@PathVariable String code,
                                      @RequestBody StatusRequest body,
                                      @AuthenticationPrincipal User currentUser) {
        requireAdmin(currentUser);
        if (body == null || body.status() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Statut manquant");
        }
        return orderService.changeStatus(code, body.status(), currentUser);
    }
    private void requireAdmin(User user) {
        if (user == null || user.getRole() != Role.ADMIN) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Réservé à l'administrateur");
        }
    }
}
