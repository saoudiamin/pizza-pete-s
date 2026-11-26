package pizzapetes.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import pizzapetes.entity.Pizza;

import java.util.List;
import java.util.Optional;

public interface PizzaRepository extends JpaRepository<Pizza, Long> {
    List<Pizza> findByDisponibleTrue();

    @EntityGraph(attributePaths = "garnitures")
    Optional<Pizza> findWithGarnituresByIdPizza(Long idPizza);
}