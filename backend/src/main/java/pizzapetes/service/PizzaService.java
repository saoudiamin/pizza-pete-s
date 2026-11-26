package pizzapetes.service;

import pizzapetes.dto.*;
import pizzapetes.entity.*;
import pizzapetes.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.RoundingMode;
import java.util.Comparator;
import java.util.List;

@Service
@RequiredArgsConstructor
public class PizzaService {

    private final PizzaRepository pizzaRepo;
    private final TailleRepository tailleRepo;
    private final PateRepository pateRepo;

    // PP-31 : liste des pizzas disponibles
    @Transactional(readOnly = true)
    public List<PizzaListDto> getMenu() {
        return pizzaRepo.findByDisponibleTrue().stream()
                .map(p -> new PizzaListDto(p.getIdPizza(), p.getNom(),
                        p.getDescription(), p.getPrixBase(), p.getImageUrl()))
                .toList();
    }

    // PP-36 : détails d'une pizza
    @Transactional(readOnly = true)
    public PizzaDetailsDto getDetails(Long id) {
        Pizza p = pizzaRepo.findWithGarnituresByIdPizza(id)
                .filter(Pizza::isDisponible)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Pizza introuvable (id=" + id + ")"));

        List<GarnitureDto> garnitures = p.getGarnitures().stream()
                .sorted(Comparator.comparing(Garniture::getNom))
                .map(g -> new GarnitureDto(g.getIdGarniture(), g.getNom(),
                        g.getPrix(), g.isDisponible()))
                .toList();

        List<TailleDto> tailles = tailleRepo.findAll().stream()
                .sorted(Comparator.comparing(Taille::getCoefficient))
                .map(t -> new TailleDto(t.getIdTaille(), t.getNom(), t.getDiametreCm(),
                        p.getPrixBase().multiply(t.getCoefficient())
                                .setScale(2, RoundingMode.HALF_UP)))
                .toList();

        List<PateDto> pates = pateRepo.findAll().stream()
                .sorted(Comparator.comparing(Pate::getIdPate))
                .map(pa -> new PateDto(pa.getIdPate(), pa.getNom(), pa.getDescription(),
                        pa.getSupplement(), pa.isDisponible()))
                .toList();

        return new PizzaDetailsDto(p.getIdPizza(), p.getNom(), p.getDescription(),
                p.getPrixBase(), p.getImageUrl(), garnitures, tailles, pates);
    }
}