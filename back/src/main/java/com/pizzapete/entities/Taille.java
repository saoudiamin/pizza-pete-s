package com.pizzapete.entities;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "taille")
public class Taille {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idTaille;

    @Column(nullable = false, length = 50)
    private String nom;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal supplement = BigDecimal.ZERO;

    public Taille() {}

    public Long getIdTaille() { return idTaille; }
    public void setIdTaille(Long idTaille) { this.idTaille = idTaille; }
    public String getNom() { return nom; }
    public void setNom(String nom) { this.nom = nom; }
    public BigDecimal getSupplement() { return supplement; }
    public void setSupplement(BigDecimal supplement) { this.supplement = supplement; }
}
