package com.pizzapetes.backend.config;

import com.pizzapetes.backend.Repo.DoughRepository;
import com.pizzapetes.backend.Repo.PizzaRepository;
import com.pizzapetes.backend.Repo.SizeRepository;
import com.pizzapetes.backend.Repo.ToppingRepository;
import com.pizzapetes.backend.Repo.UserRepository;
import com.pizzapetes.backend.entities.Dough;
import com.pizzapetes.backend.entities.Pizza;
import com.pizzapetes.backend.entities.Role;
import com.pizzapetes.backend.entities.Size;
import com.pizzapetes.backend.entities.Topping;
import com.pizzapetes.backend.entities.User;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.HashSet;
import java.util.Map;
import java.util.Set;

/**
 * Données de départ, créées seulement si elles n'existent pas :
 * compte administrateur, tailles, pâtes, garnitures et pizzas du menu.
 */
@Component
public class DataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    private final UserRepository users;
    private final SizeRepository sizes;
    private final DoughRepository doughs;
    private final ToppingRepository toppings;
    private final PizzaRepository pizzas;
    private final PasswordEncoder encoder;

    @Value("${app.admin.email:admin@pizzapetes.tn}")
    private String adminEmail;

    @Value("${app.admin.password:}")
    private String adminPassword;

    public DataSeeder(UserRepository users, SizeRepository sizes, DoughRepository doughs,
                      ToppingRepository toppings, PizzaRepository pizzas, PasswordEncoder encoder) {
        this.users = users;
        this.sizes = sizes;
        this.doughs = doughs;
        this.toppings = toppings;
        this.pizzas = pizzas;
        this.encoder = encoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        seedAdmin();
        seedSizes();
        seedDoughs();
        Map<String, Topping> t = seedToppings();
        seedPizzas(t);
    }

    private void seedAdmin() {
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

    private void seedSizes() {
        if (sizes.count() > 0) return;
        sizes.save(size("Petite", "0.80", 25));
        sizes.save(size("Moyenne", "1.00", 30));
        sizes.save(size("Grande", "1.30", 35));
    }

    private void seedDoughs() {
        if (doughs.count() > 0) return;
        doughs.save(dough("Classique", "Pâte traditionnelle moelleuse", "0.00"));
        doughs.save(dough("Fine", "Pâte fine et croustillante", "0.00"));
        doughs.save(dough("Épaisse", "Pâte généreuse et moelleuse", "1.50"));
    }

    private Map<String, Topping> seedToppings() {
        if (toppings.count() == 0) {
            String[][] data = {
                    {"Sauce tomate", "0.50"}, {"Mozzarella", "1.50"}, {"Basilic", "0.50"},
                    {"Jambon", "2.00"}, {"Champignons", "1.50"}, {"Olives", "1.00"},
                    {"Thon", "2.50"}, {"Pepperoni", "2.50"}, {"Poivrons", "1.00"},
                    {"Oignons", "0.50"}, {"Merguez", "2.50"}, {"Gorgonzola", "2.00"},
                    {"Emmental", "1.50"}, {"Parmesan", "1.50"}
            };
            for (String[] d : data) {
                Topping t = new Topping();
                t.setName(d[0]);
                t.setPrice(new BigDecimal(d[1]));
                t.setAvailable(true);
                toppings.save(t);
            }
        }
        Map<String, Topping> byName = new HashMap<>();
        toppings.findAll().forEach(t -> byName.put(t.getName(), t));
        return byName;
    }

    private void seedPizzas(Map<String, Topping> t) {
        if (pizzas.count() > 0) return;
        pizzas.save(pizza("Margherita", "Sauce tomate, mozzarella et basilic frais.", "12.00",
                t, "Sauce tomate", "Mozzarella", "Basilic"));
        pizzas.save(pizza("Reine", "Sauce tomate, mozzarella, jambon et champignons.", "15.00",
                t, "Sauce tomate", "Mozzarella", "Jambon", "Champignons"));
        pizzas.save(pizza("Quatre Fromages", "Mozzarella, gorgonzola, emmental et parmesan.", "17.00",
                t, "Sauce tomate", "Mozzarella", "Gorgonzola", "Emmental", "Parmesan"));
        pizzas.save(pizza("Pepperoni", "Sauce tomate, mozzarella et pepperoni épicé.", "16.00",
                t, "Sauce tomate", "Mozzarella", "Pepperoni"));
        pizzas.save(pizza("Végétarienne", "Poivrons, champignons, olives et oignons.", "14.00",
                t, "Sauce tomate", "Mozzarella", "Poivrons", "Champignons", "Olives", "Oignons"));
        pizzas.save(pizza("Thon", "Sauce tomate, mozzarella, thon, olives et oignons.", "16.00",
                t, "Sauce tomate", "Mozzarella", "Thon", "Olives", "Oignons"));
        pizzas.save(pizza("Orientale", "Merguez, poivrons, oignons et mozzarella.", "17.00",
                t, "Sauce tomate", "Mozzarella", "Merguez", "Poivrons", "Oignons"));
    }

    private Size size(String name, String coefficient, int diameter) {
        Size s = new Size();
        s.setName(name);
        s.setCoefficient(new BigDecimal(coefficient));
        s.setDiameterCm(diameter);
        return s;
    }

    private Dough dough(String name, String description, String supplement) {
        Dough d = new Dough();
        d.setName(name);
        d.setDescription(description);
        d.setSupplement(new BigDecimal(supplement));
        d.setAvailable(true);
        return d;
    }

    private Pizza pizza(String name, String description, String price,
                        Map<String, Topping> all, String... toppingNames) {
        Pizza p = new Pizza();
        p.setName(name);
        p.setDescription(description);
        p.setBasePrice(new BigDecimal(price));
        p.setAvailable(true);
        Set<Topping> set = new HashSet<>();
        for (String n : toppingNames) {
            Topping t = all.get(n);
            if (t != null) set.add(t);
        }
        p.setToppings(set);
        return p;
    }
}
