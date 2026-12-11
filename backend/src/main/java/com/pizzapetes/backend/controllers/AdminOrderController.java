package com.pizzapetes.backend.controllers;

import com.pizzapetes.backend.dto.OrderResponse;
import com.pizzapetes.backend.dto.OrderStatusRequest;
import com.pizzapetes.backend.entities.OrderStatus;
import com.pizzapetes.backend.entities.User;
import com.pizzapetes.backend.services.OrderService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

/** Changement du statut d'une commande par l'administrateur (/api/admin/** : rôle ADMIN). */
@RestController
@RequestMapping("/api/admin/orders")
@RequiredArgsConstructor
public class AdminOrderController {

    private final OrderService orderService;

    @PatchMapping("/{code}/status")
    public OrderResponse changeStatus(@PathVariable String code,
                                      @Valid @RequestBody OrderStatusRequest req,
                                      @AuthenticationPrincipal User admin) {
        OrderStatus status = req.status();
        return orderService.changeStatus(code, status, admin);
    }
}
