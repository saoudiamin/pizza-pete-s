const API_BASE_URL = "http://localhost:8080/api/cart";

export const cartService = {
  // PP-57 : Consulter le panier en cours
  getCart: async (userId) => {
    const response = await fetch(`${API_BASE_URL}/${userId}`);
    if (!response.ok) throw new Error("Erreur lors de la récupération du panier");
    return response.json();
  },

  // PP-45 : Ajouter une pizza au panier
  // Accepte soit addToCart(payload) soit addToCart(userId, itemPayload)
  addToCart: async (userIdOrPayload, maybePayload) => {
    const payload = maybePayload
      ? { userId: userIdOrPayload, ...maybePayload }
      : userIdOrPayload;

    const response = await fetch(`${API_BASE_URL}/add`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Erreur (${response.status}) : ${errorText}`);
    }
    return response.json();
  },

  // PP-51 : Modifier la quantité d'une ligne
  updateQuantity: async (userId, itemId, quantity) => {
    const response = await fetch(`${API_BASE_URL}/${userId}/items/${itemId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ quantity }),
    });
    if (!response.ok) throw new Error("Erreur lors de la mise à jour de la quantité");
    return response.json();
  },

  // PP-51 : Supprimer un article du panier
  removeItem: async (userId, itemId) => {
    const response = await fetch(`${API_BASE_URL}/${userId}/items/${itemId}`, {
      method: "DELETE",
    });
    if (!response.ok) throw new Error("Erreur lors de la suppression de l'article");
    return response.text();
  },

 
  // Valider la commande (Checkout)
  checkout: async (userId, checkoutData = {}) => {
    const response = await fetch(`${API_BASE_URL}/${userId}/checkout`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(checkoutData),
    });
    if (!response.ok) throw new Error("Erreur lors de la validation de la commande");
    return response.json();
  },
};

export default cartService;