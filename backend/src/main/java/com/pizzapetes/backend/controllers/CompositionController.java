package com.pizzapetes.backend.controllers;

import com.pizzapetes.backend.dto.CompositionRequest;
import com.pizzapetes.backend.dto.CompositionResponse;
import com.pizzapetes.backend.services.CompositionService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/compositions")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class CompositionController {

    private final CompositionService compositionService;

    @PostMapping("/validate")
    public CompositionResponse validateComposition(@RequestBody CompositionRequest req) {
        return compositionService.validate(req);
    }
}