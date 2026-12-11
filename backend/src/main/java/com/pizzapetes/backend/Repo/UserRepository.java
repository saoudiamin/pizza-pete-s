package com.pizzapetes.backend.Repo;

import com.pizzapetes.backend.entities.User;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
    boolean existsByEmail(String email);
    boolean existsByPhone(String phone);

    // Recherche à la caisse du Jackpot : email ou téléphone (partiel)
    List<User> findTop10ByEmailContainingIgnoreCaseOrPhoneContaining(String email, String phone);

    // Verrou d'écriture : évite de dépenser deux fois le même token
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select u from User u where u.id = :id")
    Optional<User> findByIdForUpdate(@Param("id") Long id);
}
