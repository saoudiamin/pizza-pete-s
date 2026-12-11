// Appels de l'espace administrateur : catalogue (pizzas, tailles, pâtes, garnitures).
// Tous passent par api.jsx, qui ajoute le jeton JWT.

import { request } from "./api.jsx";

// kind : "pizzas" | "sizes" | "doughs" | "toppings"
export const listItems = (kind) => request(`/admin/${kind}`);

export const createItem = (kind, body) =>
  request(`/admin/${kind}`, { method: "POST", body });

export const updateItem = (kind, id, body) =>
  request(`/admin/${kind}/${id}`, { method: "PUT", body });

export const deleteItem = (kind, id) =>
  request(`/admin/${kind}/${id}`, { method: "DELETE" });
