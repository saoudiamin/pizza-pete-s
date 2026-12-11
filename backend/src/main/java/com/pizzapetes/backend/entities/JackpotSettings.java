package com.pizzapetes.backend.entities;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/** Réglages du Jackpot : une seule ligne (id = 1). */
@Entity
@Table(name = "jackpot_settings")
@Getter
@Setter
@NoArgsConstructor
public class JackpotSettings {

    public static final long SINGLE_ID = 1L;

    @Id
    private Long id = SINGLE_ID;

    /** Probabilité de gain, en pourcentage (0 à 100), fixée par l'admin. */
    @Column(name = "win_probability", nullable = false)
    private double winProbability = 10.0;
}
