package com.pizzapetes.backend.controllers;

import com.pizzapetes.backend.dto.OrderItemResponse;
import com.pizzapetes.backend.dto.OrderResponse;
import com.pizzapetes.backend.dto.OrderStatusResponse;
import com.pizzapetes.backend.entities.CartItem;
import com.pizzapetes.backend.entities.OrderStatus;
import com.pizzapetes.backend.entities.User;
import com.pizzapetes.backend.services.OrderService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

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
    public OrderStatusResponse getStatus(@PathVariable String code) {
        return orderService.getOrderStatus(code);
    }

    @GetMapping("/{code}/items")
    public List<OrderItemResponse> getItems(@PathVariable String code) {
        return orderService.getOrderItems(code);
    }

    @PatchMapping("/{code}/favorite")
    public OrderResponse toggleFavorite(@PathVariable String code) {
        return orderService.toggleFavorite(code);
    }

    @PostMapping("/{code}/reorder")
    public List<CartItem> reorder(@PathVariable String code) {
        return orderService.reorder(code);
    }

    @GetMapping("/cart")
    public List<CartItem> getCart() {
        return orderService.getCart();
    }

    @DeleteMapping("/cart")
    public void clearCart() {
        orderService.clearCart();
    }

    @DeleteMapping("/cart/{id}")
    public void removeCartItem(@PathVariable Long id) {
        orderService.removeCartItem(id);
    }
}