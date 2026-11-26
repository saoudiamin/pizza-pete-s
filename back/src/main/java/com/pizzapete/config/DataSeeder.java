package com.pizzapete.config;

import com.pizzapete.entities.Garniture;
import com.pizzapete.entities.Pate;
import com.pizzapete.entities.Pizza;
import com.pizzapete.entities.PizzaGarniture;
import com.pizzapete.entities.Role;
import com.pizzapete.entities.Taille;
import com.pizzapete.entities.Utilisateur;
import com.pizzapete.repositories.GarnitureRepository;
import com.pizzapete.repositories.PateRepository;
import com.pizzapete.repositories.PizzaRepository;
import com.pizzapete.repositories.TailleRepository;
import com.pizzapete.repositories.UtilisateurRepository;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.Map;

// Données de départ, insérées seulement si elles n'existent pas encore :
// compte administrateur + catalogue (tailles, pâtes, garnitures, pizzas).
@Component
public class DataSeeder implements CommandLineRunner {

    private final PizzaRepository pizzas;
    private final TailleRepository tailles;
    private final PateRepository pates;
    private final GarnitureRepository garnitures;
    private final UtilisateurRepository utilisateurs;
    private final PasswordEncoder encoder;

    @Value("${app.admin.password}")
    private String adminPassword;

    public DataSeeder(PizzaRepository pizzas, TailleRepository tailles,
                      PateRepository pates, GarnitureRepository garnitures,
                      UtilisateurRepository utilisateurs, PasswordEncoder encoder) {
        this.pizzas = pizzas;
        this.tailles = tailles;
        this.pates = pates;
        this.garnitures = garnitures;
        this.utilisateurs = utilisateurs;
        this.encoder = encoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        creerAdmin();

        if (tailles.count() == 0) {
            tailles.save(taille("Petite", "0.00"));
            tailles.save(taille("Moyenne", "3.00"));
            tailles.save(taille("Grande", "6.00"));
        }
        if (pates.count() == 0) {
            pates.save(pate("Classique", "0.00"));
            pates.save(pate("Fine", "0.00"));
            pates.save(pate("Épaisse", "1.50"));
            pates.save(pate("Croûte fromagère", "3.00"));
        }

        Map<String, Garniture> g = new HashMap<>();
        if (garnitures.count() == 0) {
            String[][] liste = {
                {"Mozzarella", "2.00"}, {"Jambon", "3.00"}, {"Champignons", "2.00"},
                {"Olives", "1.50"}, {"Poivrons", "1.50"}, {"Oignons", "1.00"},
                {"Pepperoni", "3.50"}, {"Merguez", "3.50"}, {"Thon", "3.50"},
                {"Basilic", "1.00"}, {"Chèvre", "3.00"}, {"Parmesan", "2.50"},
                {"Gorgonzola", "3.00"}
            };
            for (String[] ligne : liste) {
                Garniture garniture = new Garniture();
                garniture.setNom(ligne[0]);
                garniture.setPrix(new BigDecimal(ligne[1]));
                g.put(ligne[0], garnitures.save(garniture));
            }
        } else {
            garnitures.findAll().forEach(x -> g.put(x.getNom(), x));
        }

        if (pizzas.count() > 0) return;

        creerPizza(g, "Margherita", "Sauce tomate, mozzarella et basilic frais.", "12.00",
            "Mozzarella", "Basilic");
        creerPizza(g, "Reine", "Jambon, champignons et mozzarella.", "15.50",
            "Jambon", "Champignons", "Mozzarella");
        creerPizza(g, "Quatre fromages", "Mozzarella, chèvre, gorgonzola et parmesan.", "17.00",
            "Mozzarella", "Chèvre", "Gorgonzola", "Parmesan");
        creerPizza(g, "Pepperoni", "Pepperoni, mozzarella et origan.", "16.00",
            "Pepperoni", "Mozzarella");
        creerPizza(g, "Végétarienne", "Poivrons, champignons, olives, oignons et mozzarella.", "14.50",
            "Poivrons", "Champignons", "Olives", "Oignons", "Mozzarella");
        creerPizza(g, "Orientale", "Merguez, poivrons, oignons et mozzarella.", "16.50",
            "Merguez", "Poivrons", "Oignons", "Mozzarella");
        creerPizza(g, "Thon", "Thon, olives, oignons et mozzarella.", "15.00",
            "Thon", "Olives", "Oignons", "Mozzarella");
    }

    private void creerAdmin() {
        if (utilisateurs.existsByEmail("admin@pizzapetes.tn")) return;
        Utilisateur u = new Utilisateur();
        u.setNom("Admin");
        u.setPrenom("Pizza Pete");
        u.setEmail("admin@pizzapetes.tn");
        u.setPassword(encoder.encode(adminPassword));
        u.setRole(Role.ADMIN);
        utilisateurs.save(u);
    }

    private void creerPizza(Map<String, Garniture> g, String nom, String description,
                            String prixBase, String... nomsGarnitures) {
        Pizza pizza = new Pizza();
        pizza.setNom(nom);
        pizza.setDescription(description);
        pizza.setPrixBase(new BigDecimal(prixBase));
        pizza.setDisponible(true);
        for (String n : nomsGarnitures) {
            pizza.getGarnitures().add(new PizzaGarniture(pizza, g.get(n)));
        }
        pizzas.save(pizza);
    }

    private Taille taille(String nom, String supplement) {
        Taille t = new Taille();
        t.setNom(nom);
        t.setSupplement(new BigDecimal(supplement));
        return t;
    }

    private Pate pate(String nom, String supplement) {
        Pate p = new Pate();
        p.setNom(nom);
        p.setSupplement(new BigDecimal(supplement));
        return p;
    }
}
