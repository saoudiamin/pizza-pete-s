package com.pizzapete;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class FrontController {

    // Renvoie index.html pour les pages React (évite l'erreur 404 au rafraîchissement)
    @GetMapping({"/", "/login", "/register"})
    public String index() {
        return "forward:/index.html";
    }
}
