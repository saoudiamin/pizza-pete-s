package com.pizzapetes.backend.controller;

import com.pizzapetes.backend.dtos.UtilisateurDTO;
import com.pizzapetes.backend.service.UtilisateurService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = "http://localhost:5173")
public class UtilisateurController {

    private final UtilisateurService utilisateurService;

    public UtilisateurController(UtilisateurService utilisateurService) {
        this.utilisateurService = utilisateurService;
    }

    // Consulter le profil
    @GetMapping("/{id}")
    public UtilisateurDTO consulterProfil(@PathVariable Long id) {
        return utilisateurService.consulterProfil(id);
    }

    // Modifier le profil
    @PutMapping("/{id}")
    public UtilisateurDTO modifierProfil(
            @PathVariable Long id,
            @RequestBody UtilisateurDTO dto) {

        return utilisateurService.modifierProfil(id, dto);
    }
}
