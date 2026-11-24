package com.pizzapetes.backend.controllers;

import com.pizzapetes.backend.entities.CartItem;
import com.pizzapetes.backend.entities.Order;
import com.pizzapetes.backend.entities.OrderItem;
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
    public Order getOrderStatus(@PathVariable String orderCode) {
        return orderService.getByCode(orderCode);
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
}