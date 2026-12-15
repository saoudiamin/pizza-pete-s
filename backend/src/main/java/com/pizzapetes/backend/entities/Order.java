package com.pizzapetes.backend.entities;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.*;

@Entity
@Table(name = "orders")
@Getter
@Setter
@Data
@NoArgsConstructor
@AllArgsConstructor
@ToString(exclude = "items")
public class Order {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "order_code", unique = true, nullable = false)
    private String orderCode;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private OrderStatus status = OrderStatus.PENDING;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt = LocalDateTime.now();

    private boolean favorite = false;

    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<OrderItem> items = new ArrayList<>();

    public java.util.List<OrderItem> getItems() { return items; }
    public void setItems(java.util.List<OrderItem> items) { this.items = items; }

    @ManyToOne
    @JoinColumn(name = "user_id")
    private User user;

    private Double total = 0.0;
    private String pickupMode;
    private String customerName;
    private String customerPhone;
    private String notes;
    private Integer reorderCount = 0;

    // Tokens de Jackpot crédités pour cette commande (remis à 0 s'ils sont retirés après annulation)
    @Column(name = "jackpot_tokens_earned", nullable = false, columnDefinition = "integer not null default 0")
    private int jackpotTokensEarned = 0;
}