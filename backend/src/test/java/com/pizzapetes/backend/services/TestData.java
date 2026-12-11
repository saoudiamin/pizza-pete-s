package com.pizzapetes.backend.services;

import com.pizzapetes.backend.entities.Order;
import com.pizzapetes.backend.entities.OrderItem;
import com.pizzapetes.backend.entities.OrderStatus;
import com.pizzapetes.backend.entities.Pizza;
import com.pizzapetes.backend.entities.Role;
import com.pizzapetes.backend.entities.User;

import java.math.BigDecimal;

/** Petits constructeurs d'objets pour les tests. */
final class TestData {

    private TestData() {}

    static User user(long id, Role role, int tokens) {
        User u = new User();
        u.setId(id);
        u.setEmail("user" + id + "@test.tn");
        u.setRole(role);
        u.setJackpotTokens(tokens);
        return u;
    }

    static Pizza pizza(long id, String name) {
        Pizza p = new Pizza();
        p.setId(id);
        p.setName(name);
        p.setBasePrice(new BigDecimal("12.00"));
        p.setAvailable(true);
        return p;
    }

    static OrderItem item(long id, double unitPrice, int quantity) {
        OrderItem i = new OrderItem();
        i.setId(id);
        i.setProductName("Article " + id);
        i.setUnitPrice(unitPrice);
        i.setQuantity(quantity);
        i.setAvailable(true);
        return i;
    }

    static Order order(String code, OrderStatus status, User owner) {
        Order o = new Order();
        o.setOrderCode(code);
        o.setStatus(status);
        o.setUser(owner);
        o.setTotal(0.0);
        return o;
    }
}
