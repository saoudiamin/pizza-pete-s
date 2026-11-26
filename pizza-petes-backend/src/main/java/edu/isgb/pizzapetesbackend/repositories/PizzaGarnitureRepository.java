package edu.isgb.pizzapetesbackend.repositories;

import edu.isgb.pizzapetesbackend.entities.PizzaGarniture;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PizzaGarnitureRepository extends JpaRepository<PizzaGarniture, Long> {
    List<PizzaGarniture> findByPizzaIdPizza(Long idPizza);
}