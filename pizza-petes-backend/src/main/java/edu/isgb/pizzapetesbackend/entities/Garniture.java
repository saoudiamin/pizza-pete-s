package edu.isgb.pizzapetesbackend.entities;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "garnitures")
public class Garniture {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idGarniture;

    private String nom;
    private BigDecimal prix;
    private boolean disponible = true;

    public boolean isDisponible() {
        return disponible;
    }

    public void setDisponible(boolean disponible) {
        this.disponible = disponible;
    }

    public Long getIdGarniture() {
        return idGarniture;
    }

    public void setIdGarniture(Long idGarniture) {
        this.idGarniture = idGarniture;
    }

    public String getNom() {
        return nom;
    }

    public void setNom(String nom) {
        this.nom = nom;
    }

    public BigDecimal getPrix() {
        return prix;
    }

    public void setPrix(BigDecimal prix) {
        this.prix = prix;
    }


}