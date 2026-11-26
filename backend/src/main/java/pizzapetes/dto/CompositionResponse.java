package pizzapetes.dto;

import java.math.BigDecimal;
import java.util.List;

public record CompositionResponse(Long pizzaId, String pizzaNom, String imageUrl,
                                  Long tailleId, String tailleNom,
                                  Long pateId, String pateNom,
                                  List<GarnitureLigneDto> garnitures,
                                  int quantite, BigDecimal prixUnitaire, BigDecimal total) {}
