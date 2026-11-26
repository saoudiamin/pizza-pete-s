package edu.isgb.pizzapetesbackend.dto;

import java.util.List;

public class AddToCartRequest {
    private Long userId;
    private Long pizzaId;
    private Long tailleId;
    private Long pateId;
    private int quantity;
    private List<GarnitureActionRequest> garnitures;

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public Long getPizzaId() {
        return pizzaId;
    }

    public void setPizzaId(Long pizzaId) {
        this.pizzaId = pizzaId;
    }

    public Long getTailleId() {
        return tailleId;
    }

    public void setTailleId(Long tailleId) {
        this.tailleId = tailleId;
    }

    public Long getPateId() {
        return pateId;
    }

    public void setPateId(Long pateId) {
        this.pateId = pateId;
    }

    public int getQuantity() {
        return quantity;
    }

    public void setQuantity(int quantity) {
        this.quantity = quantity;
    }

    public List<GarnitureActionRequest> getGarnitures() {
        return garnitures;
    }

    public void setGarnitures(List<GarnitureActionRequest> garnitures) {
        this.garnitures = garnitures;
    }

    public static class GarnitureActionRequest {
        private Long garnitureId;
        private String action; // "AJOUT" ou "RETRAIT"

        public Long getGarnitureId() {
            return garnitureId;
        }

        public void setGarnitureId(Long garnitureId) {
            this.garnitureId = garnitureId;
        }

        public String getAction() {
            return action;
        }

        public void setAction(String action) {
            this.action = action;
        }
    }
}