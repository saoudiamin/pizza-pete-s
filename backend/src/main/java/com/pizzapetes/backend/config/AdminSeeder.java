package com.pizzapetes.backend.config;

import com.pizzapetes.backend.Repo.UserRepository;
import com.pizzapetes.backend.entities.Role;
import com.pizzapetes.backend.entities.User;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/**
 * Crée le compte administrateur au démarrage s'il n'existe pas.
 * Le mot de passe vient de ADMIN_PASSWORD et doit être haché (BCrypt), donc il ne peut pas être dans data.sql.
 * Le catalogue (tailles, pâtes, garnitures, pizzas) est dans src/main/resources/data.sql.
 */
@Component
public class AdminSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(AdminSeeder.class);

    private final UserRepository users;
    private final PasswordEncoder encoder;

    @Value("${app.admin.email:admin@pizzapetes.tn}")
    private String adminEmail;

    @Value("${app.admin.password:}")
    private String adminPassword;

    public AdminSeeder(UserRepository users, PasswordEncoder encoder) {
        this.users = users;
        this.encoder = encoder;
    }

    @Override
    public void run(String... args) {
        String email = adminEmail.trim().toLowerCase();
        if (users.existsByEmail(email)) return;
        if (adminPassword == null || adminPassword.isBlank()) {
            log.warn("Compte admin non créé : définissez la variable d'environnement ADMIN_PASSWORD.");
            return;
        }
        User u = new User();
        u.setFirstName("Pizza Pete");
        u.setLastName("Admin");
        u.setEmail(email);
        u.setPassword(encoder.encode(adminPassword));
        u.setRole(Role.ADMIN);
        u.setActive(true);
        users.save(u);
        log.info("Compte administrateur créé : {}", email);
    }
}