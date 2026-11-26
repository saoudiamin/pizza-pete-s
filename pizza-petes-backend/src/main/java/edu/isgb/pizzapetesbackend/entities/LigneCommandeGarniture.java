package edu.isgb.pizzapetesbackend.entities;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;

@Entity
@Table(name = "ligne_commande_garnitures")
public class LigneCommandeGarniture {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String action; // "AJOUT" ou "RETRAIT"

    @JsonIgnore
    @ManyToOne
    @JoinColumn(name = "id_ligne_commande", nullable = false)
    private LigneCommande ligneCommande;

    @ManyToOne
    @JoinColumn(name = "id_garniture", nullable = false)
    private Garniture garniture;

    public String getAction() {
        return action;
    }

    public void setAction(String action) {
        this.action = action;
    }

    public Garniture getGarniture() {
        return garniture;
    }

    public void setGarniture(Garniture garniture) {
        this.garniture = garniture;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public LigneCommande getLigneCommande() {
        return ligneCommande;
    }

    public void setLigneCommande(LigneCommande ligneCommande) {
        this.ligneCommande = ligneCommande;
    }


}