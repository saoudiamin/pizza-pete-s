package com.pizzapetes.backend.entities;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

/** Journal de tous les mouvements de tokens : qui, combien, pourquoi, et le solde obtenu. */
@Entity
@Table(name = "jackpot_token_logs")
@Getter
@Setter
@NoArgsConstructor
public class JackpotTokenLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** Client dont le solde change. */
    @ManyToOne(optional = false)
    @JoinColumn(name = "user_id")
    private User user;

    /** Administrateur à l'origine du mouvement (ajouts à la caisse uniquement). */
    @ManyToOne
    @JoinColumn(name = "admin_id")
    private User admin;

    /** Variation : positive (ajout) ou négative (dépense, retrait). */
    @Column(nullable = false)
    private int delta;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TokenReason reason;

    /** Code de la commande concernée (gain ou annulation). */
    @Column(name = "order_code")
    private String orderCode;

    @Column(name = "balance_after", nullable = false)
    private int balanceAfter;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt = LocalDateTime.now();
}
