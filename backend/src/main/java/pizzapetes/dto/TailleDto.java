package pizzapetes.dto;

import java.math.BigDecimal;
public record TailleDto(Long id, String nom, Integer diametreCm,
                        BigDecimal prix) {}
