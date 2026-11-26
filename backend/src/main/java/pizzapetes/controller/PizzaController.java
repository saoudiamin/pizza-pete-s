package pizzapetes.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import pizzapetes.dto.PizzaDetailsDto;
import pizzapetes.dto.PizzaListDto;
import pizzapetes.service.PizzaService;

import org.springframework.web.bind.annotation.*;

import java.util.Comparator;
import java.util.List;

import pizzapetes.dto.*;

@RestController
@RequestMapping("/api/pizzas")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class PizzaController {

    private final PizzaService service;

    @GetMapping            // PP-31
    public List<PizzaListDto> getMenu() {
        return service.getMenu();
    }

    @GetMapping("/{id}")   // PP-36
    public PizzaDetailsDto getDetails(@PathVariable Long id) {
        return service.getDetails(id);
    }
}
