package com.pizzapete.repositories;

import com.pizzapete.entities.Pizza;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PizzaRepository extends JpaRepository<Pizza, Long> {
    List<Pizza> findByDisponibleTrueOrderByIdPizzaAsc();
}
