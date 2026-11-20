package com.pizzapete;

public record LoginResponse(String token, String role, String email) {}
