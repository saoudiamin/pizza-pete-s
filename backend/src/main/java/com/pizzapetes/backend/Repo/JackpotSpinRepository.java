package com.pizzapetes.backend.Repo;

import com.pizzapetes.backend.entities.JackpotSpin;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface JackpotSpinRepository extends JpaRepository<JackpotSpin, Long> {
    List<JackpotSpin> findTop10ByUserIdOrderByPlayedAtDesc(Long userId);
    List<JackpotSpin> findTop20ByOrderByPlayedAtDesc();
}
