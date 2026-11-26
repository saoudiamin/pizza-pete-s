
package com.pizzapetes.backend.service;

import com.pizzapetes.backend.dtos.UtilisateurDTO;
import com.pizzapetes.backend.entity.Utilisateur;
import com.pizzapetes.backend.repository.UtilisateurRepository;

import org.springframework.stereotype.Service;

@Service
public class UtilisateurService {

    private final UtilisateurRepository utilisateurRepository;

    public UtilisateurService(UtilisateurRepository utilisateurRepository) {
        this.utilisateurRepository = utilisateurRepository;
    }

    // Consulter le profil
    public UtilisateurDTO consulterProfil(Long id) {

        Utilisateur utilisateur = utilisateurRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Utilisateur introuvable"));

        return convertirEnDTO(utilisateur);
    }

    // Modifier le profil
    public UtilisateurDTO modifierProfil(Long id, UtilisateurDTO dto) {

        Utilisateur utilisateur = utilisateurRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Utilisateur introuvable"));

        utilisateur.setNom(dto.getNom());
        utilisateur.setPrenom(dto.getPrenom());
        utilisateur.setEmail(dto.getEmail());
        utilisateur.setTelephone(dto.getTelephone());
        utilisateur.setAdresse(dto.getAdresse());
        utilisateur.setVille(dto.getVille());

        Utilisateur utilisateurModifie = utilisateurRepository.save(utilisateur);

        return convertirEnDTO(utilisateurModifie);
    }

    // Convertir Utilisateur en DTO
    private UtilisateurDTO convertirEnDTO(Utilisateur utilisateur) {

        return new UtilisateurDTO(
                utilisateur.getNom(),
                utilisateur.getPrenom(),
                utilisateur.getEmail(),
                utilisateur.getTelephone(),
                utilisateur.getAdresse(),
                utilisateur.getVille()
        );
    }
}
