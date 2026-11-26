package pizzapetes.dto;

import java.math.BigDecimal;

public record GarnitureLigneDto(Long id, String nom, ActionGarniture action, BigDecimal prix) {}
