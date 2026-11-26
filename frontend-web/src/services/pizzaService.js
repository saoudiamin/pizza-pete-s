import { get } from './apiClient';

export const getMenu = () => get('/pizzas');
export const getPizza = (id) => get(`/pizzas/${id}`);
