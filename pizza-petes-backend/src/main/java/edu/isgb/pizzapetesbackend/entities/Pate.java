package edu.isgb.pizzapetesbackend.entities;
import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "pates")
public class Pate {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idPate;

    private String nom;
    private BigDecimal supplement;

    public Long getIdPate() {
        return idPate;
    }

    public void setIdPate(Long idPate) {
        this.idPate = idPate;
    }

    public String getNom() {
        return nom;
    }

    public void setNom(String nom) {
        this.nom = nom;
    }

    public BigDecimal getSupplement() {
        return supplement;
    }

    public void setSupplement(BigDecimal supplement) {
        this.supplement = supplement;
    }


}