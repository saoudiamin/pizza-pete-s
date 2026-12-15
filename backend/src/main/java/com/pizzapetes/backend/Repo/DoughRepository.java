package com.pizzapetes.backend.Repo;

import com.pizzapetes.backend.entities.Dough;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DoughRepository extends JpaRepository<Dough, Long> {
    List<Dough> findByAvailableTrue();
}