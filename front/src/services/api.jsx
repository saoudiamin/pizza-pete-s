// Client HTTP unique : tous les appels à l'API Spring Boot passent par ici.
// Il ajoute le token JWT et transforme les erreurs en ApiError.

export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8080/api";
export const TOKEN_KEY = "pp_token";
export const SESSION_KEY = "pp_session";

export const getToken = () => localStorage.getItem(TOKEN_KEY);

export class ApiError extends Error {
  constructor(message, status = 0, fieldErrors = null) {
    super(message);
    this.status = status;
    this.fieldErrors = fieldErrors; // ex. { email: "Email déjà utilisé" }
  }
}

const DEFAULT_MESSAGES = {
  400: "Données invalides.",
  401: "Identifiants incorrects.",
  403: "Accès refusé.",
  409: "Ce compte existe déjà.",
};

// request("/pizzas")  ou  request("/auth/login", { method: "POST", body: {...} })
export async function request(path, { method = "GET", body } = {}) {
  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError("Impossible de joindre le serveur. Vérifiez votre connexion.");
  }

  // Token expiré ou invalide : on déconnecte et on revient à la page de connexion
  if (res.status === 401 && token) {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(SESSION_KEY);
    window.location.assign("/login");
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message =
      data.message ||
      DEFAULT_MESSAGES[res.status] ||
      (res.status >= 500 ? "Erreur du serveur. Réessayez plus tard." : "Une erreur est survenue.");
    throw new ApiError(message, res.status, data.errors || null);
  }
  return data;
}
