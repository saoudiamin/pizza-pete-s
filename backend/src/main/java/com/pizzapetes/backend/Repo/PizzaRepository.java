package com.pizzapetes.backend.Repo;

import com.pizzapetes.backend.entities.Pizza;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PizzaRepository extends JpaRepository<Pizza, Long> {
    List<Pizza> findByAvailableTrue();

    List<Pizza> findByDeletedFalse();

    @EntityGraph(attributePaths = "toppings")
    Optional<Pizza> findWithToppingsById(Long id);
}