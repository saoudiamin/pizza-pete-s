package com.pizzapete.entities;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;

import java.io.Serializable;
import java.util.Objects;

@Embeddable
public class PizzaGarnitureId implements Serializable {

    @Column(name = "id_pizza")
    private Long idPizza;

    @Column(name = "id_garniture")
    private Long idGarniture;

    public PizzaGarnitureId() {}

    public Long getIdPizza() { return idPizza; }
    public void setIdPizza(Long idPizza) { this.idPizza = idPizza; }
    public Long getIdGarniture() { return idGarniture; }
    public void setIdGarniture(Long idGarniture) { this.idGarniture = idGarniture; }

    @Override public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof PizzaGarnitureId that)) return false;
        return Objects.equals(idPizza, that.idPizza) && Objects.equals(idGarniture, that.idGarniture);
    }
    @Override public int hashCode() { return Objects.hash(idPizza, idGarniture); }
}
