package edu.isgb.pizzapetesbackend.entities;



import jakarta.persistence.*;
import java.math.BigDecimal;

    @Entity
    @Table(name = "tailles")
    public class Taille {

        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long idTaille;

        private String nom;
        private BigDecimal supplement;

        public Long getIdTaille() {
            return idTaille;
        }

        public void setIdTaille(Long idTaille) {
            this.idTaille = idTaille;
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

