package com.pizzapetes.backend.controllers;

import com.pizzapetes.backend.dto.AddTokensRequest;
import com.pizzapetes.backend.dto.JackpotSettingsDto;
import com.pizzapetes.backend.dto.JackpotUserDto;
import com.pizzapetes.backend.services.JackpotService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import com.pizzapetes.backend.dto.JackpotLogDto;
import com.pizzapetes.backend.entities.User;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/** Caisse du Jackpot (réservée au rôle ADMIN par SecurityConfig : /api/admin/**). */
@RestController
@RequestMapping("/api/admin/jackpot")
@RequiredArgsConstructor
public class AdminJackpotController {

    private final JackpotService jackpot;

    @GetMapping("/settings")
    public JackpotSettingsDto getSettings() { return jackpot.getSettingsDto(); }

    @PutMapping("/settings")
    public JackpotSettingsDto updateSettings(@Valid @RequestBody JackpotSettingsDto dto) {
        return jackpot.updateSettings(dto);
    }

    @GetMapping("/users")
    public List<JackpotUserDto> searchUsers(@RequestParam String query) {
        return jackpot.searchUsers(query);
    }

    @PostMapping("/tokens")
    public JackpotUserDto addTokens(@Valid @RequestBody AddTokensRequest req,
                                    @AuthenticationPrincipal User admin) {
        return jackpot.addTokens(req, admin);
    }

    @GetMapping("/log")
    public List<JackpotLogDto> getLog() { return jackpot.getLog(); }
}
