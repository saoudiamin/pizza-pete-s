package com.pizzapetes.backend.services;

import com.pizzapetes.backend.entities.CartItem;
import com.pizzapetes.backend.entities.Order;
import com.pizzapetes.backend.entities.OrderItem;
import com.pizzapetes.backend.entities.OrderStatus;
import com.pizzapetes.backend.repositories.CartItemRepository;
import com.pizzapetes.backend.repositories.OrderRepository;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class OrderService {

    private final OrderRepository orderRepository;
    private final CartItemRepository cartItemRepository;

    public OrderService(OrderRepository orderRepository, CartItemRepository cartItemRepository) {
        this.orderRepository = orderRepository;
        this.cartItemRepository = cartItemRepository;
    }

    public List<Order> getAllOrders() {
        return orderRepository.findAll();
    }

    public Order getByCode(String orderCode) {
        if (orderCode == null) return null;
        return orderRepository.findByOrderCode(orderCode.trim().toUpperCase()).orElse(null);
    }

    // PP-102 : Récupérer les articles de la commande précédente
    public List<OrderItem> getOrderItems(String orderCode) {
        Order order = getByCode(orderCode);
        return order != null ? order.getItems() : List.of();
    }

    // PP-103 : Ajouter les articles valides au panier
    public List<CartItem> reorder(String orderCode) {
        List<OrderItem> items = getOrderItems(orderCode);
        List<CartItem> addedItems = new ArrayList<>();

        for (OrderItem item : items) {
            if (item.isAvailable() && item.getQuantity() > 0) {
                CartItem cartItem = new CartItem(
                        item.getProductName(),
                        item.getQuantity(),
                        item.getUnitPrice()
                );
                addedItems.add(cartItemRepository.save(cartItem));
            }
        }
        return addedItems;
    }

    public Order toggleFavorite(String orderCode) {
        Order order = getByCode(orderCode);
        if (order == null) return null;
        order.setFavorite(!order.isFavorite());
        return orderRepository.save(order);
    }
    public List<Order> getOrdersByStatus(OrderStatus status) {
        return orderRepository.findByStatus(status);
    }
    public void clearCart() {
        cartItemRepository.deleteAll();
    }

    public void removeCartItem(Long id) {
        cartItemRepository.deleteById(id);
    }

    public List<CartItem> getCart() {
        return cartItemRepository.findAll();
    }
}