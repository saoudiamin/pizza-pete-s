package com.pizzapetes.backend.services;

import com.pizzapetes.backend.Repo.OrderRepository;
import com.pizzapetes.backend.Repo.UserRepository;
import com.pizzapetes.backend.dto.*;
import com.pizzapetes.backend.entities.Order;
import com.pizzapetes.backend.entities.OrderItem;
import com.pizzapetes.backend.entities.OrderStatus;
import com.pizzapetes.backend.entities.Pizza;
import com.pizzapetes.backend.entities.TokenReason;
import com.pizzapetes.backend.entities.User;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class CartService {

    private final OrderRepository orderRepo;
    private final UserRepository userRepo;
    private final CompositionService compositionService;
    private final TokenLedgerService ledger;

    @Transactional
    public OrderResponse getCart(Long userId) {
        return toDto(getOrCreateCart(userId));
    }

    @Transactional
    public OrderResponse addPizzaToCart(AddToCartRequest req) {
        List<ToppingActionRequest> actions = (req.toppings() == null)
                ? List.of()
                : req.toppings().stream()
                .map(t -> {
                    boolean isRemove = "REMOVE".equalsIgnoreCase(t.action())
                            || "RETRAIT".equalsIgnoreCase(t.action());
                    return new ToppingActionRequest(
                            t.toppingId(),
                            isRemove ? ToppingAction.REMOVE : ToppingAction.ADD
                    );
                })
                .toList();

        CompositionRequest compReq = new CompositionRequest(
                req.pizzaId(),
                req.sizeId(),
                req.doughId(),
                actions,
                req.quantity()
        );

        CompositionResponse comp = compositionService.validate(compReq);

        StringBuilder label = new StringBuilder(comp.pizzaName())
                .append(" - ").append(comp.sizeName())
                .append(" (").append(comp.doughName()).append(")");

        for (ToppingLineDto t : comp.toppings()) {
            label.append(t.action() == ToppingAction.ADD ? " + " : " - ")
                    .append(t.name());
        }

        Order cart = getOrCreateCart(req.userId());
        OrderItem item = new OrderItem();
        item.setOrder(cart);
        item.setProductName(label.toString());
        item.setUnitPrice(comp.unitPrice().doubleValue());
        item.setQuantity(comp.quantity());
        item.setAvailable(true);

        cart.getItems().add(item);
        recalculateTotal(cart);
        return toDto(orderRepo.save(cart));
    }

    @Transactional
    public OrderResponse updateItemQuantity(Long userId, Long itemId, int quantity) {
        if (quantity <= 0) {
            return removeItem(userId, itemId);
        }

        Order cart = getOrCreateCart(userId);
        OrderItem item = cart.getItems().stream()
                .filter(i -> i.getId().equals(itemId))
                .findFirst()
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Article introuvable : " + itemId));

        // Une pizza offerte par le Jackpot ne peut pas être multipliée
        if (item.getUnitPrice() <= 0 && quantity > 1) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Une pizza offerte est limitée à 1 exemplaire");
        }

        item.setQuantity(quantity);
        recalculateTotal(cart);
        return toDto(orderRepo.save(cart));
    }

    @Transactional
    public OrderResponse removeItem(Long userId, Long itemId) {
        Order cart = getOrCreateCart(userId);
        boolean removed = cart.getItems().removeIf(i -> i.getId().equals(itemId));
        if (!removed) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Article introuvable : " + itemId);
        }

        recalculateTotal(cart);
        return toDto(orderRepo.save(cart));
    }

    /** Ajoute au panier la pizza gagnée au Jackpot, à 0 DT. */
    @Transactional
    public OrderResponse addFreePizza(Long userId, Pizza pizza) {
        Order cart = getOrCreateCart(userId);
        OrderItem item = new OrderItem();
        item.setOrder(cart);
        item.setProductName(pizza.getName() + " - OFFERTE (Jackpot)");
        item.setUnitPrice(0.0);
        item.setQuantity(1);
        item.setAvailable(true);

        cart.getItems().add(item);
        recalculateTotal(cart);
        return toDto(orderRepo.save(cart));
    }

    @Transactional
    public OrderResponse checkout(Long userId, CheckoutRequest req) {
        Order cart = getOrCreateCart(userId);
        if (cart.getItems().isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Impossible de valider un panier vide");
        }

        if (req != null) {
            cart.setCustomerName(req.customerName());
            cart.setCustomerPhone(req.customerPhone());
            cart.setPickupMode(req.pickupMode() != null ? req.pickupMode() : "PICKUP");
            cart.setNotes(req.notes());
        }

        cart.setOrderCode("PP-" + UUID.randomUUID().toString().substring(0, 6).toUpperCase());
        cart.setStatus(OrderStatus.PENDING);
        cart.setUpdatedAt(LocalDateTime.now());
        recalculateTotal(cart);

        // Tokens de Jackpot gagnés grâce à cet achat (retirés si la commande est annulée)
        int earned = JackpotService.tokensForOrder(cart.getTotal());
        cart.setJackpotTokensEarned(earned);
        Order saved = orderRepo.save(cart);

        if (earned > 0) {
            User buyer = userRepo.findByIdForUpdate(userId).orElse(saved.getUser());
            ledger.apply(buyer, earned, TokenReason.ORDER_EARNED, saved.getOrderCode(), null);
        }

        return toDto(saved);
    }

    private Order getOrCreateCart(Long userId) {
        User user = userRepo.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Utilisateur introuvable : " + userId));

        return orderRepo.findByUserIdAndStatus(userId, OrderStatus.IN_CART)
                .orElseGet(() -> {
                    Order cart = new Order();
                    cart.setUser(user);
                    cart.setOrderCode("CART-" + userId);
                    cart.setStatus(OrderStatus.IN_CART);
                    cart.setTotal(0.0);
                    cart.setUpdatedAt(LocalDateTime.now());
                    return orderRepo.save(cart);
                });
    }

    private void recalculateTotal(Order cart) {
        double total = cart.getItems().stream()
                .filter(OrderItem::isAvailable)
                .mapToDouble(i -> i.getUnitPrice() * i.getQuantity())
                .sum();
        cart.setTotal(total);
    }

    private OrderResponse toDto(Order o) {
        List<OrderItemResponse> items = o.getItems().stream()
                .map(i -> new OrderItemResponse(i.getId(), i.getProductName(), i.getUnitPrice(), i.getQuantity(), i.isAvailable()))
                .toList();
        return new OrderResponse(o.getId(), o.getOrderCode(), o.getStatus(), o.isFavorite(), o.getUpdatedAt(), o.getTotal(), items);
    }
}