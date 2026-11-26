package com.pizzapete.entities;

import jakarta.persistence.*;

@Entity
@Table(name = "pizza_garniture")
public class PizzaGarniture {

    @EmbeddedId
    private PizzaGarnitureId id = new PizzaGarnitureId();

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @MapsId("idPizza")
    @JoinColumn(name = "id_pizza")
    private Pizza pizza;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @MapsId("idGarniture")
    @JoinColumn(name = "id_garniture")
    private Garniture garniture;

    public PizzaGarniture() {}

    public PizzaGarniture(Pizza pizza, Garniture garniture) {
        this.pizza = pizza;
        this.garniture = garniture;
    }

    public PizzaGarnitureId getId() { return id; }
    public void setId(PizzaGarnitureId id) { this.id = id; }
    public Pizza getPizza() { return pizza; }
    public void setPizza(Pizza pizza) { this.pizza = pizza; }
    public Garniture getGarniture() { return garniture; }
    public void setGarniture(Garniture garniture) { this.garniture = garniture; }
}
