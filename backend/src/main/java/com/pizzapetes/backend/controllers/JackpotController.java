package com.pizzapetes.backend.controllers;

import com.pizzapetes.backend.dto.JackpotSpinResponse;
import com.pizzapetes.backend.dto.JackpotStateDto;
import com.pizzapetes.backend.entities.User;
import com.pizzapetes.backend.services.JackpotService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** Jackpot côté client : toujours pour l'utilisateur connecté (identifié par son jeton JWT). */
@RestController
@RequestMapping("/api/jackpot")
@RequiredArgsConstructor
public class JackpotController {

    private final JackpotService jackpot;

    @GetMapping("/me")
    public JackpotStateDto me(@AuthenticationPrincipal User user) {
        return jackpot.getState(user.getId());
    }

    @PostMapping("/spin")
    public JackpotSpinResponse spin(@AuthenticationPrincipal User user) {
        return jackpot.spin(user.getId());
    }
}
