package com.pizzapete.entities;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "garniture")
public class Garniture {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idGarniture;

    @Column(nullable = false, length = 100)
    private String nom;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal prix = BigDecimal.ZERO;

    @Column(nullable = false)
    private boolean disponible = true;

    public Garniture() {}

    public Long getIdGarniture() { return idGarniture; }
    public void setIdGarniture(Long idGarniture) { this.idGarniture = idGarniture; }
    public String getNom() { return nom; }
    public void setNom(String nom) { this.nom = nom; }
    public BigDecimal getPrix() { return prix; }
    public void setPrix(BigDecimal prix) { this.prix = prix; }
    public boolean isDisponible() { return disponible; }
    public void setDisponible(boolean disponible) { this.disponible = disponible; }
}
