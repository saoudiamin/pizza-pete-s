package edu.isgb.pizzapetesbackend.repositories;

import edu.isgb.pizzapetesbackend.entities.LigneCommandeGarniture;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface LigneCommandeGarnitureRepository extends JpaRepository<LigneCommandeGarniture, Long> {
}