package com.pizzapetes.backend.Repo;

import com.pizzapetes.backend.entities.JackpotTokenLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface JackpotTokenLogRepository extends JpaRepository<JackpotTokenLog, Long> {
    List<JackpotTokenLog> findTop50ByOrderByCreatedAtDesc();
}
