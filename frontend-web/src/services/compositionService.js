import { get, post } from './apiClient';

export const getGarnitures = () => get('/garnitures');                                    // PP-42
export const validateComposition = (payload) => post('/compositions/valider', payload);   // PP-44
