package com.pizzapetes.backend.services;

import com.pizzapetes.backend.Repo.OrderRepository;
import com.pizzapetes.backend.Repo.UserRepository;
import com.pizzapetes.backend.dto.OrderResponse;
import com.pizzapetes.backend.entities.Order;
import com.pizzapetes.backend.entities.OrderStatus;
import com.pizzapetes.backend.entities.Role;
import com.pizzapetes.backend.entities.TokenReason;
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
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.ArgumentMatchers.isNull;
import static org.mockito.ArgumentMatchers.same;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class CartServiceTest {

    @Mock OrderRepository orderRepo;
    @Mock UserRepository userRepo;
    @Mock CompositionService compositionService;
    @Mock TokenLedgerService ledger;

    CartService service;

    User client;
    Order cart;

    @BeforeEach
    void setUp() {
        service = new CartService(orderRepo, userRepo, compositionService, ledger);
        client = TestData.user(1L, Role.CLIENT, 0);
        cart = TestData.order("CART-1", OrderStatus.IN_CART, client);
        when(userRepo.findById(1L)).thenReturn(Optional.of(client));
        when(userRepo.findByIdForUpdate(1L)).thenReturn(Optional.of(client));
        when(orderRepo.findByUserIdAndStatus(1L, OrderStatus.IN_CART)).thenReturn(Optional.of(cart));
        when(orderRepo.save(any(Order.class))).thenAnswer(inv -> inv.getArgument(0));
    }

    // ----- Pizza offerte -----

    @Test
    void addFreePizza_ajouteUneLigneAZeroDt() {
        OrderResponse r = service.addFreePizza(1L, TestData.pizza(5L, "Reine"));

        assertEquals(1, r.items().size());
        assertEquals(0.0, r.items().get(0).unitPrice().doubleValue());
        assertTrue(r.items().get(0).productName().contains("OFFERTE"));
        assertEquals(0.0, r.total().doubleValue());
    }

    @Test
    void laPizzaOfferteNePeutPasEtreMultipliee() {
        cart.getItems().add(TestData.item(10L, 0.0, 1));

        ResponseStatusException ex = assertThrows(ResponseStatusException.class,
                () -> service.updateItemQuantity(1L, 10L, 2));

        assertEquals(HttpStatus.BAD_REQUEST.value(), ex.getStatusCode().value());
    }

    @Test
    void unArticlePayantPeutAvoirPlusieursExemplaires() {
        cart.getItems().add(TestData.item(11L, 12.0, 1));

        OrderResponse r = service.updateItemQuantity(1L, 11L, 2);

        assertEquals(24.0, r.total().doubleValue());
    }

    // ----- Tokens gagnés à l'achat -----

    @Test
    void checkout45Dt_creditedeuxTokens() {
        cart.getItems().add(TestData.item(12L, 45.0, 1));

        OrderResponse r = service.checkout(1L, null);

        assertEquals(OrderStatus.PENDING, r.status());
        assertEquals(2, cart.getJackpotTokensEarned());
        verify(ledger).apply(same(client), eq(2), eq(TokenReason.ORDER_EARNED), anyString(), isNull());
    }

    @Test
    void checkoutPetiteCommande_creditedUnToken() {
        cart.getItems().add(TestData.item(13L, 9.0, 1));

        service.checkout(1L, null);

        assertEquals(1, cart.getJackpotTokensEarned());
        verify(ledger).apply(same(client), eq(1), eq(TokenReason.ORDER_EARNED), anyString(), isNull());
    }

    @Test
    void checkoutDUnePizzaOfferteSeule_neDonneAucunToken() {
        cart.getItems().add(TestData.item(14L, 0.0, 1));

        service.checkout(1L, null);

        assertEquals(0, cart.getJackpotTokensEarned());
        verify(ledger, never()).apply(any(), eq(1), any(), any(), any());
    }
}
