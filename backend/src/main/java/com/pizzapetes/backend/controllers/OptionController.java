package com.pizzapetes.backend.controllers;

import com.pizzapetes.backend.Repo.DoughRepository;
import com.pizzapetes.backend.Repo.SizeRepository;
import com.pizzapetes.backend.dto.DoughDto;
import com.pizzapetes.backend.dto.SizeDto;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/** Options publiques de personnalisation : tailles et pâtes disponibles. */
@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class OptionController {

    private final SizeRepository sizeRepo;
    private final DoughRepository doughRepo;

    @GetMapping("/sizes")
    public List<SizeDto> getSizes() {
        return sizeRepo.findAll().stream()
                .map(s -> new SizeDto(s.getId(), s.getName(), s.getCoefficient(), s.getDiameterCm()))
                .toList();
    }

    @GetMapping("/doughs")
    public List<DoughDto> getDoughs() {
        return doughRepo.findByAvailableTrue().stream()
                .map(d -> new DoughDto(d.getId(), d.getName(), d.getDescription(), d.getSupplement(), d.isAvailable()))
                .toList();
    }
}
