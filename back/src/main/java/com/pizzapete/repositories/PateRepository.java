package com.pizzapete.repositories;

import com.pizzapete.entities.Pate;

import org.springframework.data.jpa.repository.JpaRepository;

public interface PateRepository extends JpaRepository<Pate, Long> {
}
