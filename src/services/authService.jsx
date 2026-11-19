// Couche d'appel à l'API Spring Boot + vérifications côté client.
// Le backend reste maître de la validation : ces contrôles évitent seulement
// des appels inutiles et donnent un retour immédiat à l'utilisateur.

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8080/api";
const SESSION_KEY = "pp_session";
const TOKEN_KEY = "pp_token";

/* ------------------------------------------------------------------ */
/* Vérifications                                                       */
/* ------------------------------------------------------------------ */

// Numéro tunisien : 8 chiffres, avec ou sans +216 / 00216 → "+216XXXXXXXX"
export function normalizePhone(raw) {
  let p = String(raw || "").replace(/[\s.-]/g, "");
  p = p.replace(/^(\+216|00216)/, "");
  return /^\d{8}$/.test(p) ? `+216${p}` : null;
}

export const isEmail = (v) => /^\S+@\S+\.\S+$/.test(String(v || "").trim());

export function validateRegister(f) {
  const e = {};
  if (!f.prenom.trim()) e.prenom = "Prénom requis.";
  if (!f.nom.trim()) e.nom = "Nom requis.";
  if (!normalizePhone(f.telephone)) e.telephone = "Numéro invalide (8 chiffres, ex. 22 123 456).";
  if (!isEmail(f.email)) e.email = "Email invalide.";
  if (f.password.length < 8) e.password = "8 caractères minimum.";
  else if (!/\d/.test(f.password) || !/[A-Za-z]/.test(f.password))
    e.password = "Utilisez des lettres et des chiffres.";
  if (f.confirm !== f.password) e.confirm = "Les mots de passe ne correspondent pas.";
  return e;
}

export function validateLogin({ identifier, password }) {
  if (!identifier.trim() || !password) return "Veuillez remplir tous les champs.";
  if (!isEmail(identifier) && !normalizePhone(identifier))
    return "Saisissez un email ou un numéro de téléphone valide.";
  return null;
}

/* ------------------------------------------------------------------ */
/* Client HTTP                                                         */
/* ------------------------------------------------------------------ */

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
  429: "Trop de tentatives. Réessayez dans quelques minutes.",
};

async function request(path, body) {
  const headers = { "Content-Type": "application/json" };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method: "POST",
      headers,
      body: JSON.stringify(body),
    });
  } catch {
    throw new ApiError("Impossible de joindre le serveur. Vérifiez votre connexion.");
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

/* ------------------------------------------------------------------ */
/* Appels API                                                          */
/* ------------------------------------------------------------------ */

/**
 * POST /auth/register — création du compte.
 * Corps : { prenom, nom, telephone, email, password }
 * Réponse 200 : { token, role, email, prenom, nom, telephone } (l'utilisateur est connecté)
 * Erreurs : 400 { message, errors? } · 409 { message } (email/téléphone déjà utilisé)
 */
export async function register(form) {
  const data = await request("/auth/register", {
    prenom: form.prenom.trim(),
    nom: form.nom.trim(),
    telephone: normalizePhone(form.telephone),
    email: form.email.trim().toLowerCase(),
    password: form.password,
  });
  return saveSession(data);
}

/**
 * POST /auth/login — connexion par email OU téléphone.
 * Corps : { identifier, password }
 * Réponse 200 : { token, role, email, prenom, nom, telephone }
 * Erreurs : 401 { message } (identifiants incorrects) · 429
 */
export async function login(identifier, password) {
  const id = identifier.trim();
  const data = await request("/auth/login", {
    identifier: isEmail(id) ? id.toLowerCase() : normalizePhone(id),
    password,
  });
  return saveSession(data);
}

/* ------------------------------------------------------------------ */
/* Session                                                             */
/* ------------------------------------------------------------------ */

function saveSession(data) {
  const user = {
    role: data.role,
    email: data.email,
    prenom: data.prenom || "",
    nom: data.nom || "",
    telephone: data.telephone || "",
  };
  localStorage.setItem(TOKEN_KEY, data.token);
  localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  return user;
}

export const getToken = () => localStorage.getItem(TOKEN_KEY);

export function getSession() {
  try {
    return getToken() ? JSON.parse(localStorage.getItem(SESSION_KEY)) : null;
  } catch {
    return null;
  }
}

export function logout() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(SESSION_KEY);
}
