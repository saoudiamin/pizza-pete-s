package edu.isgb.pizzapetesbackend.repositories;

import edu.isgb.pizzapetesbackend.entities.Pate;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface PateRepository extends JpaRepository<Pate, Long> {
}