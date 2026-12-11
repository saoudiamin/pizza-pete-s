package com.pizzapetes.backend.services;

import com.pizzapetes.backend.Repo.CartItemRepository;
import com.pizzapetes.backend.Repo.OrderRepository;
import com.pizzapetes.backend.Repo.UserRepository;
import com.pizzapetes.backend.dto.OrderItemResponse;
import com.pizzapetes.backend.dto.OrderResponse;
import com.pizzapetes.backend.dto.OrderStatusResponse;
import com.pizzapetes.backend.entities.CartItem;
import com.pizzapetes.backend.entities.Order;
import com.pizzapetes.backend.entities.OrderItem;
import com.pizzapetes.backend.entities.OrderStatus;
import com.pizzapetes.backend.entities.Role;
import com.pizzapetes.backend.entities.User;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
public class OrderService {

    private final OrderRepository orderRepo;
    private final CartItemRepository cartRepo;
    private final UserRepository userRepo;
    private final TokenLedgerService ledger;

    public OrderService(OrderRepository orderRepo, CartItemRepository cartRepo,
                        UserRepository userRepo, TokenLedgerService ledger) {
        this.orderRepo = orderRepo;
        this.cartRepo = cartRepo;
        this.userRepo = userRepo;
        this.ledger = ledger;
    }

    public List<OrderResponse> getOrders(OrderStatus status, User currentUser) {
        List<Order> orders;

        if (currentUser != null && currentUser.getRole() != Role.ADMIN) {
            orders = (status == null)
                    ? orderRepo.findByUserIdAndStatusNotOrderByUpdatedAtDesc(currentUser.getId(), OrderStatus.IN_CART)
                    : orderRepo.findByUserIdAndStatusOrderByUpdatedAtDesc(currentUser.getId(), status);
        } else {
            orders = (status == null)
                    ? orderRepo.findByStatusNotOrderByUpdatedAtDesc(OrderStatus.IN_CART)
                    : orderRepo.findByStatus(status);
        }

        return orders.stream().map(this::toDto).toList();
    }

    public OrderStatusResponse getOrderStatus(String code, User current) {
        Order o = getOrder(code);
        requireAccess(o, current);
        return new OrderStatusResponse(o.getOrderCode(), o.getStatus(), o.getUpdatedAt());
    }

    public List<OrderItemResponse> getOrderItems(String code, User current) {
        Order o = getOrder(code);
        requireAccess(o, current);
        return toDto(o).items();
    }

    public OrderResponse toggleFavorite(String code, User current) {
        Order o = getOrder(code);
        requireAccess(o, current);
        o.setFavorite(!o.isFavorite());
        return toDto(orderRepo.save(o));
    }

    @Transactional
    public List<CartItem> reorder(String code, User current) {
        Order source = getOrder(code);
        requireAccess(source, current);

        int currentCount = (source.getReorderCount() != null) ? source.getReorderCount() : 0;
        source.setReorderCount(currentCount + 1);
        orderRepo.save(source);

        Long userId = (source.getUser() != null) ? source.getUser().getId() : 1L;
        User user = userRepo.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Utilisateur introuvable : " + userId));

        Order cart = orderRepo.findByUserIdAndStatus(userId, OrderStatus.IN_CART)
                .orElseGet(() -> {
                    Order newCart = new Order();
                    newCart.setOrderCode("CART-" + userId);
                    newCart.setStatus(OrderStatus.IN_CART);
                    newCart.setFavorite(false);
                    newCart.setUser(user);
                    newCart.setTotal(0.0);
                    newCart.setUpdatedAt(LocalDateTime.now());
                    return orderRepo.save(newCart);
                });

        if (cart.getItems() == null) {
            cart.setItems(new ArrayList<>());
        }

        List<CartItem> added = new ArrayList<>();
        for (OrderItem item : source.getItems()) {
            if (item.isAvailable() && item.getUnitPrice() > 0) {
                OrderItem copy = new OrderItem();
                copy.setProductName(item.getProductName());
                copy.setUnitPrice(item.getUnitPrice());
                copy.setQuantity(item.getQuantity());
                copy.setAvailable(true);
                copy.setOrder(cart);
                cart.getItems().add(copy);

                CartItem c = new CartItem();
                c.setProductName(item.getProductName());
                c.setUnitPrice(item.getUnitPrice());
                c.setQuantity(item.getQuantity());
                added.add(c);
            }
        }

        double total = cart.getItems().stream()
                .mapToDouble(i -> i.getUnitPrice() * i.getQuantity())
                .sum();
        cart.setTotal(total);
        cart.setUpdatedAt(LocalDateTime.now());
        orderRepo.save(cart);

        return added;
    }

    /**
     * Changement de statut. Un administrateur peut passer une commande à n'importe quel statut
     * (sauf panier) ; un client peut seulement annuler sa propre commande tant qu'elle est en attente.
     * L'annulation retire les tokens de Jackpot gagnés grâce à la commande.
     */
    @Transactional
    public OrderResponse changeStatus(String code, OrderStatus newStatus, User current) {
        Order order = getOrder(code);
        requireAccess(order, current);

        boolean admin = current.getRole() == Role.ADMIN;
        if (newStatus == OrderStatus.IN_CART) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Statut invalide");
        }
        if (order.getStatus() == OrderStatus.CANCELLED
                || order.getStatus() == OrderStatus.DELIVERED
                || order.getStatus() == OrderStatus.IN_CART) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Cette commande ne peut plus être modifiée");
        }
        if (!admin && !(newStatus == OrderStatus.CANCELLED && order.getStatus() == OrderStatus.PENDING)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                    "Vous pouvez seulement annuler une commande en attente");
        }

        order.setStatus(newStatus);
        order.setUpdatedAt(LocalDateTime.now());

        if (newStatus == OrderStatus.CANCELLED && order.getUser() != null) {
            User owner = userRepo.findByIdForUpdate(order.getUser().getId()).orElse(order.getUser());
            ledger.revokeOrderTokens(order, owner);
        }
        return toDto(orderRepo.save(order));
    }

    public List<CartItem> getCart() {
        return cartRepo.findAll();
    }

    public void clearCart() {
        cartRepo.deleteAll();
    }

    public void removeCartItem(Long id) {
        cartRepo.deleteById(id);
    }

    // Une commande n'est accessible qu'à son propriétaire ou à un administrateur
    private void requireAccess(Order order, User current) {
        boolean allowed = current != null
                && (current.getRole() == Role.ADMIN
                || (order.getUser() != null && order.getUser().getId().equals(current.getId())));
        if (!allowed) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Cette commande ne vous appartient pas");
        }
    }

    private Order getOrder(String code) {
        return orderRepo.findByOrderCodeIgnoreCase(code.trim())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Commande introuvable : " + code));
    }

    private OrderResponse toDto(Order o) {
        List<OrderItemResponse> items = o.getItems().stream()
                .map(i -> new OrderItemResponse(i.getId(), i.getProductName(), i.getUnitPrice(), i.getQuantity(), i.isAvailable()))
                .toList();
        double total = (o.getTotal() != null)
                ? o.getTotal()
                : items.stream().mapToDouble(i -> i.unitPrice() * i.quantity()).sum();
        return new OrderResponse(
                o.getId(),
                o.getOrderCode(),
                o.getStatus(),
                o.isFavorite(),
                o.getUpdatedAt(),
                total,
                items
        );
    }
}