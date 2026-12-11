package com.pizzapetes.backend.services;

import com.pizzapetes.backend.Repo.CartItemRepository;
import com.pizzapetes.backend.Repo.OrderRepository;
import com.pizzapetes.backend.Repo.UserRepository;
import com.pizzapetes.backend.dto.OrderResponse;
import com.pizzapetes.backend.entities.Order;
import com.pizzapetes.backend.entities.OrderStatus;
import com.pizzapetes.backend.entities.Role;
import com.pizzapetes.backend.entities.User;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class OrderServiceTest {

    @Mock OrderRepository orderRepo;
    @Mock CartItemRepository cartRepo;
    @Mock UserRepository userRepo;
    @Mock TokenLedgerService ledger;

    OrderService service;

    User owner;
    User stranger;
    User admin;

    @BeforeEach
    void setUp() {
        service = new OrderService(orderRepo, cartRepo, userRepo, ledger);
        owner = TestData.user(1L, Role.CLIENT, 4);
        stranger = TestData.user(2L, Role.CLIENT, 0);
        admin = TestData.user(9L, Role.ADMIN, 0);
        when(userRepo.findByIdForUpdate(1L)).thenReturn(Optional.of(owner));
        when(orderRepo.save(any(Order.class))).thenAnswer(inv -> inv.getArgument(0));
    }

    private Order existing(OrderStatus status) {
        Order o = TestData.order("PP-1", status, owner);
        when(orderRepo.findByOrderCodeIgnoreCase("PP-1")).thenReturn(Optional.of(o));
        return o;
    }

    private int statusOf(ResponseStatusException e) {
        return e.getStatusCode().value();
    }

    // ----- Contrôle de propriétaire -----

    @Test
    void unClientNeLitPasLaCommandeDUnAutre() {
        existing(OrderStatus.PENDING);

        ResponseStatusException ex = assertThrows(ResponseStatusException.class,
                () -> service.getOrderStatus("PP-1", stranger));

        assertEquals(HttpStatus.FORBIDDEN.value(), statusOf(ex));
    }

    @Test
    void lProprietaireEtLAdminPeuventLireLaCommande() {
        existing(OrderStatus.PENDING);

        assertEquals("PP-1", service.getOrderStatus("PP-1", owner).orderCode());
        assertEquals("PP-1", service.getOrderStatus("PP-1", admin).orderCode());
    }

    @Test
    void unClientNeRecommandePasLaCommandeDUnAutre() {
        existing(OrderStatus.DELIVERED);

        ResponseStatusException ex = assertThrows(ResponseStatusException.class,
                () -> service.reorder("PP-1", stranger));

        assertEquals(HttpStatus.FORBIDDEN.value(), statusOf(ex));
    }

    // ----- Annulation et tokens -----

    @Test
    void leClientAnnuleSaCommandeEnAttente_lesTokensSontRetires() {
        Order order = existing(OrderStatus.PENDING);

        OrderResponse r = service.changeStatus("PP-1", OrderStatus.CANCELLED, owner);

        assertEquals(OrderStatus.CANCELLED, r.status());
        verify(ledger).revokeOrderTokens(order, owner);
    }

    @Test
    void leClientNAnnulePasUneCommandeDejaEnPreparation() {
        existing(OrderStatus.PREPARING);

        ResponseStatusException ex = assertThrows(ResponseStatusException.class,
                () -> service.changeStatus("PP-1", OrderStatus.CANCELLED, owner));

        assertEquals(HttpStatus.FORBIDDEN.value(), statusOf(ex));
        verify(ledger, never()).revokeOrderTokens(any(), any());
    }

    @Test
    void leClientNePeutPasChoisirUnAutreStatut() {
        existing(OrderStatus.PENDING);

        ResponseStatusException ex = assertThrows(ResponseStatusException.class,
                () -> service.changeStatus("PP-1", OrderStatus.DELIVERED, owner));

        assertEquals(HttpStatus.FORBIDDEN.value(), statusOf(ex));
    }

    @Test
    void uneCommandeLivreeNeChangePlus() {
        existing(OrderStatus.DELIVERED);

        ResponseStatusException ex = assertThrows(ResponseStatusException.class,
                () -> service.changeStatus("PP-1", OrderStatus.CANCELLED, admin));

        assertEquals(HttpStatus.CONFLICT.value(), statusOf(ex));
    }

    @Test
    void lAdminFaitAvancerLaCommande_sansToucherAuxTokens() {
        existing(OrderStatus.PENDING);

        OrderResponse r = service.changeStatus("PP-1", OrderStatus.PREPARING, admin);

        assertEquals(OrderStatus.PREPARING, r.status());
        verify(ledger, never()).revokeOrderTokens(any(), any());
    }

    @Test
    void lAdminAnnuleUneCommande_lesTokensDuClientSontRetires() {
        Order order = existing(OrderStatus.PREPARING);

        service.changeStatus("PP-1", OrderStatus.CANCELLED, admin);

        verify(ledger).revokeOrderTokens(order, owner);
    }
}
