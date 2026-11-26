package com.pizzapete.entities;

import jakarta.persistence.*;

@Entity
@Table(name = "ligne_commande_garniture")
public class LigneCommandeGarniture {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 20)
    private String action;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_ligne_commande", nullable = false)
    private LigneCommande ligneCommande;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_garniture", nullable = false)
    private Garniture garniture;

    public LigneCommandeGarniture() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getAction() { return action; }
    public void setAction(String action) { this.action = action; }
    public LigneCommande getLigneCommande() { return ligneCommande; }
    public void setLigneCommande(LigneCommande ligneCommande) { this.ligneCommande = ligneCommande; }
    public Garniture getGarniture() { return garniture; }
    public void setGarniture(Garniture garniture) { this.garniture = garniture; }
}
