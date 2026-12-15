package com.pizzapetes.backend.entities;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

/** Historique des parties de Jackpot (une ligne par tour joué). */
@Entity
@Table(name = "jackpot_spins")
@Getter
@Setter
@NoArgsConstructor
public class JackpotSpin {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "user_id")
    private User user;

    /** Les trois symboles affichés, séparés par des virgules (ex. PIZZA,PIZZA,PIZZA). */
    @Column(nullable = false)
    private String symbols;

    @Column(nullable = false)
    private boolean won;

    /** Nom de la pizza offerte (renseigné seulement si la partie est gagnée). */
    @Column(name = "prize_pizza_name")
    private String prizePizzaName;

    @Column(name = "played_at", nullable = false)
    private LocalDateTime playedAt = LocalDateTime.now();
}
