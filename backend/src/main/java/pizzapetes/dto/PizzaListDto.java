package pizzapetes.dto;

import java.math.BigDecimal;
public record PizzaListDto(Long id, String nom, String description,
                           BigDecimal prixBase, String imageUrl) {}
