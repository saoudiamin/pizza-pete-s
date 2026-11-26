package pizzapetes.controller;

import pizzapetes.dto.CompositionRequest;
import pizzapetes.dto.CompositionResponse;
import pizzapetes.service.CompositionService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/compositions")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class CompositionController {

    private final CompositionService service;

    @PostMapping("/valider")   // PP-44
    public CompositionResponse valider(@RequestBody CompositionRequest request) {
        return service.valider(request);
    }
}
