package pizzapetes.dto;

import java.util.List;

public record CompositionRequest(Long pizzaId, Long tailleId, Long pateId,
                                 int quantite, List<GarnitureActionRequest> garnitures) {}
