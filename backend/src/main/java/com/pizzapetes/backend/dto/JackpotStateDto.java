package com.pizzapetes.backend.dto;

import java.util.List;

/** État du Jackpot pour le client connecté. */
public record JackpotStateDto(int tokens, List<JackpotSpinDto> history) {}
