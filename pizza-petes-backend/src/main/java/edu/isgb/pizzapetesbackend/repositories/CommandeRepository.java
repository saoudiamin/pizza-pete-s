package edu.isgb.pizzapetesbackend.repositories;

import edu.isgb.pizzapetesbackend.entities.Commande;
import edu.isgb.pizzapetesbackend.entities.enums.StatutCommande;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CommandeRepository extends JpaRepository<Commande, Long> {
    Optional<Commande> findByUtilisateurIdUtilisateurAndStatut(Long idUtilisateur, StatutCommande statut);
    List<Commande> findByUtilisateurIdUtilisateurAndStatutNot(Long idUtilisateur, StatutCommande statut);
}