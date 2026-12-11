package com.pizzapetes.backend.services;

import com.pizzapetes.backend.Repo.UserRepository;
import com.pizzapetes.backend.dto.UserProfileDTO;
import com.pizzapetes.backend.entities.User;
import org.springframework.stereotype.Service;

@Service
public class UserService {

    private final UserRepository userRepository;

    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public UserProfileDTO consulterProfil(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Utilisateur introuvable"));
        return toDTO(user);
    }

    public UserProfileDTO modifierProfil(Long id, UserProfileDTO dto) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Utilisateur introuvable"));

        if (dto.getNom() != null) user.setLastName(dto.getNom());
        if (dto.getPrenom() != null) user.setFirstName(dto.getPrenom());
        if (dto.getEmail() != null) user.setEmail(dto.getEmail());
        if (dto.getTelephone() != null) user.setPhone(dto.getTelephone());
        if (dto.getAdresse() != null) user.setAddress(dto.getAdresse());
        if (dto.getVille() != null) user.setCity(dto.getVille());
        if (dto.getAvatarUrl() != null) user.setAvatarUrl(dto.getAvatarUrl());

        return toDTO(userRepository.save(user));
    }

    private UserProfileDTO toDTO(User user) {
        return new UserProfileDTO(
                user.getLastName(),
                user.getFirstName(),
                user.getEmail(),
                user.getPhone(),
                user.getAddress(),
                user.getCity(),
                user.getAvatarUrl()
        );
    }
}