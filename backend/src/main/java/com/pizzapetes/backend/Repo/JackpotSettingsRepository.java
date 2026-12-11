package com.pizzapetes.backend.Repo;

import com.pizzapetes.backend.entities.JackpotSettings;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface JackpotSettingsRepository extends JpaRepository<JackpotSettings, Long> {
}
