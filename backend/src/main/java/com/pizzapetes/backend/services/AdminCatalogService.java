package com.pizzapetes.backend.services;

import com.pizzapetes.backend.Repo.DoughRepository;
import com.pizzapetes.backend.Repo.PizzaRepository;
import com.pizzapetes.backend.Repo.SizeRepository;
import com.pizzapetes.backend.Repo.ToppingRepository;
import com.pizzapetes.backend.dto.*;
import com.pizzapetes.backend.entities.Dough;
import com.pizzapetes.backend.entities.Pizza;
import com.pizzapetes.backend.entities.Size;
import com.pizzapetes.backend.entities.Topping;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.HashSet;
import java.util.List;
import java.util.Set;

/** Gestion du catalogue par l'administrateur : pizzas, tailles, pâtes et garnitures. */
@Service
@RequiredArgsConstructor
public class AdminCatalogService {

    private final PizzaRepository pizzaRepo;
    private final SizeRepository sizeRepo;
    private final DoughRepository doughRepo;
    private final ToppingRepository toppingRepo;

    // ===== Pizzas =====

    @Transactional(readOnly = true)
    public List<PizzaAdminDto> listPizzas() {
        return pizzaRepo.findByDeletedFalse().stream().map(this::toDto).toList();
    }

    @Transactional
    public PizzaAdminDto createPizza(PizzaAdminRequest req) {
        Pizza p = new Pizza();
        applyPizza(p, req);
        return toDto(saveOrConflict(() -> pizzaRepo.saveAndFlush(p), "Cette pizza existe déjà."));
    }

    @Transactional
    public PizzaAdminDto updatePizza(Long id, PizzaAdminRequest req) {
        Pizza p = pizzaRepo.findById(id).filter(x -> !x.isDeleted())
                .orElseThrow(() -> notFound("Pizza", id));
        applyPizza(p, req);
        return toDto(saveOrConflict(() -> pizzaRepo.saveAndFlush(p), "Cette pizza existe déjà."));
    }

    @Transactional
    public void deletePizza(Long id) {
        // Suppression douce : on retire la pizza du catalogue sans effacer la ligne
        Pizza p = pizzaRepo.findById(id).filter(x -> !x.isDeleted())
                .orElseThrow(() -> notFound("Pizza", id));
        p.setDeleted(true);
        p.setAvailable(false);
        pizzaRepo.save(p);
    }

    private void applyPizza(Pizza p, PizzaAdminRequest req) {
        p.setName(req.name().trim());
        p.setDescription(blankToNull(req.description()));
        p.setBasePrice(req.basePrice());
        p.setImageUrl(blankToNull(req.imageUrl()));
        p.setAvailable(req.available());

        Set<Topping> toppings = new HashSet<>();
        if (req.toppingIds() != null) {
            for (Long tid : new HashSet<>(req.toppingIds())) {
                toppings.add(toppingRepo.findById(tid)
                        .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST,
                                "Garniture introuvable (id=" + tid + ")")));
            }
        }
        p.setToppings(toppings);
    }

    private PizzaAdminDto toDto(Pizza p) {
        List<Long> ids = p.getToppings().stream().map(Topping::getId).sorted().toList();
        return new PizzaAdminDto(p.getId(), p.getName(), p.getDescription(), p.getBasePrice(),
                p.getImageUrl(), p.isAvailable(), ids);
    }

    // ===== Tailles =====

    @Transactional(readOnly = true)
    public List<SizeDto> listSizes() {
        return sizeRepo.findAll().stream().map(this::toDto).toList();
    }

    @Transactional
    public SizeDto createSize(SizeRequest req) {
        Size s = new Size();
        applySize(s, req);
        return toDto(saveOrConflict(() -> sizeRepo.saveAndFlush(s), "Cette taille existe déjà."));
    }

    @Transactional
    public SizeDto updateSize(Long id, SizeRequest req) {
        Size s = sizeRepo.findById(id).orElseThrow(() -> notFound("Taille", id));
        applySize(s, req);
        return toDto(saveOrConflict(() -> sizeRepo.saveAndFlush(s), "Cette taille existe déjà."));
    }

    @Transactional
    public void deleteSize(Long id) {
        Size s = sizeRepo.findById(id).orElseThrow(() -> notFound("Taille", id));
        sizeRepo.delete(s);
    }

    private void applySize(Size s, SizeRequest req) {
        s.setName(req.name().trim());
        s.setCoefficient(req.coefficient());
        s.setDiameterCm(req.diameterCm());
    }

    private SizeDto toDto(Size s) {
        return new SizeDto(s.getId(), s.getName(), s.getCoefficient(), s.getDiameterCm());
    }

    // ===== Pâtes =====

    @Transactional(readOnly = true)
    public List<DoughDto> listDoughs() {
        return doughRepo.findAll().stream().map(this::toDto).toList();
    }

    @Transactional
    public DoughDto createDough(DoughRequest req) {
        Dough d = new Dough();
        applyDough(d, req);
        return toDto(saveOrConflict(() -> doughRepo.saveAndFlush(d), "Cette pâte existe déjà."));
    }

    @Transactional
    public DoughDto updateDough(Long id, DoughRequest req) {
        Dough d = doughRepo.findById(id).orElseThrow(() -> notFound("Pâte", id));
        applyDough(d, req);
        return toDto(saveOrConflict(() -> doughRepo.saveAndFlush(d), "Cette pâte existe déjà."));
    }

    @Transactional
    public void deleteDough(Long id) {
        Dough d = doughRepo.findById(id).orElseThrow(() -> notFound("Pâte", id));
        doughRepo.delete(d);
    }

    private void applyDough(Dough d, DoughRequest req) {
        d.setName(req.name().trim());
        d.setDescription(blankToNull(req.description()));
        d.setSupplement(req.supplement());
        d.setAvailable(req.available());
    }

    private DoughDto toDto(Dough d) {
        return new DoughDto(d.getId(), d.getName(), d.getDescription(), d.getSupplement(), d.isAvailable());
    }

    // ===== Garnitures =====

    @Transactional(readOnly = true)
    public List<ToppingDto> listToppings() {
        return toppingRepo.findAll().stream().map(this::toDto).toList();
    }

    @Transactional
    public ToppingDto createTopping(ToppingRequest req) {
        Topping t = new Topping();
        applyTopping(t, req);
        return toDto(saveOrConflict(() -> toppingRepo.saveAndFlush(t), "Cette garniture existe déjà."));
    }

    @Transactional
    public ToppingDto updateTopping(Long id, ToppingRequest req) {
        Topping t = toppingRepo.findById(id).orElseThrow(() -> notFound("Garniture", id));
        applyTopping(t, req);
        return toDto(saveOrConflict(() -> toppingRepo.saveAndFlush(t), "Cette garniture existe déjà."));
    }

    @Transactional
    public void deleteTopping(Long id) {
        Topping t = toppingRepo.findById(id).orElseThrow(() -> notFound("Garniture", id));
        // Retire d'abord la garniture des recettes qui l'utilisent
        for (Pizza p : pizzaRepo.findAll()) {
            if (p.getToppings().remove(t)) {
                pizzaRepo.save(p);
            }
        }
        toppingRepo.delete(t);
    }

    private void applyTopping(Topping t, ToppingRequest req) {
        t.setName(req.name().trim());
        t.setPrice(req.price());
        t.setAvailable(req.available());
    }

    private ToppingDto toDto(Topping t) {
        return new ToppingDto(t.getId(), t.getName(), t.getPrice(), t.isAvailable());
    }

    // ===== Utilitaires =====

    private <T> T saveOrConflict(java.util.function.Supplier<T> save, String conflictMessage) {
        try {
            return save.get();
        } catch (DataIntegrityViolationException e) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, conflictMessage);
        }
    }

    private ResponseStatusException notFound(String what, Long id) {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, what + " introuvable : " + id);
    }

    private String blankToNull(String s) {
        return (s == null || s.isBlank()) ? null : s.trim();
    }
}
