package com.pizzapete.entities;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "ligne_commande")
public class LigneCommande {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idLigneCommande;

    @Column(nullable = false)
    private int quantite = 1;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal prixUnitaire = BigDecimal.ZERO;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_commande", nullable = false)
    private Commande commande;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_pizza", nullable = false)
    private Pizza pizza;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_taille", nullable = false)
    private Taille taille;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_pate", nullable = false)
    private Pate pate;

    @OneToMany(mappedBy = "ligneCommande", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<LigneCommandeGarniture> garnitures = new ArrayList<>();

    public LigneCommande() {}

    public Long getIdLigneCommande() { return idLigneCommande; }
    public void setIdLigneCommande(Long idLigneCommande) { this.idLigneCommande = idLigneCommande; }
    public int getQuantite() { return quantite; }
    public void setQuantite(int quantite) { this.quantite = quantite; }
    public BigDecimal getPrixUnitaire() { return prixUnitaire; }
    public void setPrixUnitaire(BigDecimal prixUnitaire) { this.prixUnitaire = prixUnitaire; }
    public Commande getCommande() { return commande; }
    public void setCommande(Commande commande) { this.commande = commande; }
    public Pizza getPizza() { return pizza; }
    public void setPizza(Pizza pizza) { this.pizza = pizza; }
    public Taille getTaille() { return taille; }
    public void setTaille(Taille taille) { this.taille = taille; }
    public Pate getPate() { return pate; }
    public void setPate(Pate pate) { this.pate = pate; }
    public List<LigneCommandeGarniture> getGarnitures() { return garnitures; }
    public void setGarnitures(List<LigneCommandeGarniture> garnitures) { this.garnitures = garnitures; }
}
