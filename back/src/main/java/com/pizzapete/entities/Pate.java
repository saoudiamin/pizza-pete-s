package com.pizzapete.entities;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "pate")
public class Pate {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idPate;

    @Column(nullable = false, length = 50)
    private String nom;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal supplement = BigDecimal.ZERO;

    public Pate() {}

    public Long getIdPate() { return idPate; }
    public void setIdPate(Long idPate) { this.idPate = idPate; }
    public String getNom() { return nom; }
    public void setNom(String nom) { this.nom = nom; }
    public BigDecimal getSupplement() { return supplement; }
    public void setSupplement(BigDecimal supplement) { this.supplement = supplement; }
}
