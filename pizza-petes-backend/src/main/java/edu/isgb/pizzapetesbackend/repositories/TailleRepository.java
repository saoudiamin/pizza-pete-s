package edu.isgb.pizzapetesbackend.repositories;

import edu.isgb.pizzapetesbackend.entities.Taille;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface TailleRepository extends JpaRepository<Taille, Long> {
}