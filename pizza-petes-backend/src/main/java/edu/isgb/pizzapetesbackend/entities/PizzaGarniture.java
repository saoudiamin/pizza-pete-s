package edu.isgb.pizzapetesbackend.entities;

import jakarta.persistence.*;

@Entity
@Table(name = "pizza_garnitures")
public class PizzaGarniture {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "id_pizza", nullable = false)
    private Pizza pizza;

    @ManyToOne
    @JoinColumn(name = "id_garniture", nullable = false)
    private Garniture garniture;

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

    public Pizza getPizza() {
        return pizza;
    }

    public void setPizza(Pizza pizza) {
        this.pizza = pizza;
    }


}