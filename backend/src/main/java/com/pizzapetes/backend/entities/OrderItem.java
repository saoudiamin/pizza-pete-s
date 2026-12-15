package com.pizzapetes.backend.entities;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.*;


@Entity
@Table(name = "order_items")
@Getter
@Data
@Setter
@NoArgsConstructor
@AllArgsConstructor
@ToString(exclude = "order") // bech toString() ma ta3melch boucle infinie m3a Order
public class OrderItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String productName;
    private int quantity;
    private double unitPrice;
    private boolean available = true;

    @ManyToOne
    @JoinColumn(name = "order_id")
    @JsonIgnore
    private Order order;
}