package pizzapetes.controller;

import pizzapetes.dto.GarnitureDto;
import pizzapetes.entity.Garniture;
import pizzapetes.repository.GarnitureRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.Comparator;
import java.util.List;

@RestController
@RequestMapping("/api/garnitures")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class GarnitureController {

    private final GarnitureRepository repository;

    @GetMapping   // PP-42 : garnitures proposées à l'ajout
    public List<GarnitureDto> getAll() {
        return repository.findAll().stream()
                .sorted(Comparator.comparing(Garniture::getNom))
                .map(g -> new GarnitureDto(g.getIdGarniture(), g.getNom(), g.getPrix(), g.isDisponible()))
                .toList();
    }
}
