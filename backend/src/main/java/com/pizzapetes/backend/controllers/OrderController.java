package com.pizzapetes.backend.controllers;

import com.pizzapetes.backend.entities.CartItem;
import com.pizzapetes.backend.entities.Order;
import com.pizzapetes.backend.entities.OrderItem;
import com.pizzapetes.backend.entities.OrderStatus;
import com.pizzapetes.backend.services.OrderService;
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
    public List<Order> getAllOrders() {
        return orderService.getAllOrders();
    }

    @GetMapping("/{orderCode}/status")
    public List<Order> getAllOrders(@RequestParam(required = false) OrderStatus status) {
        if (status != null) {
            return orderService.getOrdersByStatus(status);
        }
        return orderService.getAllOrders();
    }

    // PP-102
    @GetMapping("/{orderCode}/items")
    public List<OrderItem> getOrderItems(@PathVariable String orderCode) {
        return orderService.getOrderItems(orderCode);
    }

    // PP-103
    @PostMapping("/{orderCode}/reorder")
    public List<CartItem> reorder(@PathVariable String orderCode) {
        return orderService.reorder(orderCode);
    }

    @PatchMapping("/{orderCode}/favorite")
    public Order toggleFavorite(@PathVariable String orderCode) {
        return orderService.toggleFavorite(orderCode);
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