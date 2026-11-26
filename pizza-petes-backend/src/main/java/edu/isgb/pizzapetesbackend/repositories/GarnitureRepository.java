package edu.isgb.pizzapetesbackend.repositories;

import edu.isgb.pizzapetesbackend.entities.Garniture;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface GarnitureRepository extends JpaRepository<Garniture, Long> {
    List<Garniture> findByDisponibleTrue();
}