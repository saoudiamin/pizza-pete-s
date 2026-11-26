package pizzapetes.dto;

import java.math.BigDecimal;
public record PateDto(Long id, String nom, String description,
                      BigDecimal supplement, boolean disponible) {}
