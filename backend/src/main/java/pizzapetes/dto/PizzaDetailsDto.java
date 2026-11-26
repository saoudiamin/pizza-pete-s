package pizzapetes.dto;

import java.math.BigDecimal;
import java.util.List;
public record PizzaDetailsDto(Long id, String nom, String description,
                              BigDecimal prixBase, String imageUrl,
                              List<GarnitureDto> garnitures,
                              List<TailleDto> tailles,
                              List<PateDto> pates) {}
