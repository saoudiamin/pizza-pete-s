package com.pizzapete.entities;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "pizza")
public class Pizza {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idPizza;

    @Column(nullable = false, length = 100)
    private String nom;

    @Column(length = 1000)
    private String description;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal prixBase = BigDecimal.ZERO;

    @Column(nullable = false)
    private boolean disponible = true;

    @Column(length = 500)
    private String imageUrl;

    @OneToMany(mappedBy = "pizza", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<PizzaGarniture> garnitures = new ArrayList<>();

    public Pizza() {}

    public Long getIdPizza() { return idPizza; }
    public void setIdPizza(Long idPizza) { this.idPizza = idPizza; }
    public String getNom() { return nom; }
    public void setNom(String nom) { this.nom = nom; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public BigDecimal getPrixBase() { return prixBase; }
    public void setPrixBase(BigDecimal prixBase) { this.prixBase = prixBase; }
    public boolean isDisponible() { return disponible; }
    public void setDisponible(boolean disponible) { this.disponible = disponible; }
    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }
    public List<PizzaGarniture> getGarnitures() { return garnitures; }
    public void setGarnitures(List<PizzaGarniture> garnitures) { this.garnitures = garnitures; }
}
