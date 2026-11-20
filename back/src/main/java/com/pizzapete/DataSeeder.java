package com.pizzapete;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

// Compte administrateur de test (à retirer en production)
@Configuration
public class DataSeeder {

    @Bean
    CommandLineRunner seedAdmin(UserRepository repo, PasswordEncoder enc) {
        return args -> {
            if (repo.findByEmail("admin@pizzapetes.tn").isEmpty()) {
                User u = new User();
                u.setEmail("admin@pizzapetes.tn");
                u.setPassword(enc.encode("Admin123!"));
                u.setRole(Role.ADMIN);
                repo.save(u);
            }
        };
    }
}
