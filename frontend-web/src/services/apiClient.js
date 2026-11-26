import { API_URL } from '../config';

async function request(path, options) {
  let res;
  try {
    res = await fetch(`${API_URL}${path}`, options);
  } catch {
    throw new Error('Serveur injoignable. Vérifiez que Spring Boot est lancé.');
  }

  if (!res.ok) {
    let message = res.status === 404 ? 'Ressource introuvable.' : `Erreur serveur (${res.status}).`;
    if (res.status === 400) {
      try {
        const body = await res.json();
        if (body.message) message = body.message;
      } catch {
      }
    }
    throw new Error(message);
  }
  return res.json();
}

export const get = (path) => request(path);

export const post = (path, body) =>
  request(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
