package pizzapetes.dto;

import java.math.BigDecimal;
public record GarnitureDto(Long id, String nom, BigDecimal prix,
                           boolean disponible) {}
