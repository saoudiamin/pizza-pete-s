import { request } from "./api.jsx";

// Pizzas disponibles du catalogue
export const getPizzas = () => request("/pizzas");
