package com.pizzapete.services;

import com.pizzapete.entities.Utilisateur;
import com.pizzapete.repositories.UtilisateurRepository;

import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

@Service
public class CustomUserDetailsService implements UserDetailsService {

    private final UtilisateurRepository repo;

    public CustomUserDetailsService(UtilisateurRepository repo) {
        this.repo = repo;
    }

    @Override
    public UserDetails loadUserByUsername(String email) {
        return repo.findByEmail(email.toLowerCase())
            .orElseThrow(() -> new UsernameNotFoundException("Utilisateur introuvable"));
    }
}
