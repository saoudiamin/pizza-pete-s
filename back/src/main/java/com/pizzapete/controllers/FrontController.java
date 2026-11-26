package com.pizzapete.controllers;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class FrontController {

    // Toute page React (/, /login, /panier...) renvoie index.html : aucune liste à maintenir.
    // Les fichiers (avec un point : .js, .css, .jpg) et l'API (/api/...) ne sont pas concernés.
    @GetMapping({"/", "/{path:[^\\.]*}"})
    public String index() {
        return "forward:/index.html";
    }
}
