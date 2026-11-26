package com.pizzapete.repositories;

import com.pizzapete.entities.Taille;

import org.springframework.data.jpa.repository.JpaRepository;

public interface TailleRepository extends JpaRepository<Taille, Long> {
}
