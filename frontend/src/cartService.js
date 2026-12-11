import { getToken } from './services/api.jsx';

const API_URL = 'http://localhost:8080/api/cart';

async function request(url, options = {}) {
  const token = getToken();
  if (!token) {
    throw new Error('ctLoginFirst');
  }
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const res = await fetch(url, {
    ...options,
    headers,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || `Erreur ${res.status}`);
  }
  return res.json();
}

const CartService = {
  getCart: (userId) => request(`${API_URL}/${userId}`),

  addToCart: (payload) =>
    request(`${API_URL}/add`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateQuantity: (userId, itemId, quantity) =>
    request(`${API_URL}/${userId}/items/${itemId}`, {
      method: 'PUT',
      body: JSON.stringify({ quantity }),
    }),

  removeItem: (userId, itemId) =>
    request(`${API_URL}/${userId}/items/${itemId}`, {
      method: 'DELETE',
    }),

  checkout: (userId, payload) =>
    request(`${API_URL}/${userId}/checkout`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};

export default CartService;