// Connexion, inscription et session. Les appels HTTP passent par api.jsx.
// Le backend reste maître de la validation : ces contrôles évitent seulement
// des appels inutiles et donnent un retour immédiat à l'utilisateur.

import { request, getToken, TOKEN_KEY, SESSION_KEY } from "./api.jsx";

/* Vérifications */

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

/* Appels API */

/**
 * POST /auth/login
 * Corps : { email, password }
 * Réponse 200 : { token, role, email, prenom, nom, telephone }
 * Erreur : 401 { message } (identifiants incorrects)
 */
export async function login(email, password) {
  const data = await request("/auth/login", {
    method: "POST",
    body: { email: email.trim().toLowerCase(), password },
  });
  return saveSession(data);
}

/**
 * POST /auth/register (route à créer côté Spring Boot : US création de compte)
 * Corps : { prenom, nom, telephone, email, password }
 */
export async function register(form) {
  const data = await request("/auth/register", {
    method: "POST",
    body: {
      prenom: form.prenom.trim(),
      nom: form.nom.trim(),
      telephone: normalizePhone(form.telephone),
      email: form.email.trim().toLowerCase(),
      password: form.password,
    },
  });
  return saveSession(data);
}

/* Session */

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
