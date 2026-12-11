// Appels du Jackpot : côté client (jouer) et côté caisse administrateur.

import { request } from "./api.jsx";

/* Client connecté */

// -> { tokens, history: [{ symbols, won, prizePizzaName, playedAt }] }
export const getJackpot = () => request("/jackpot/me");

// -> { symbols: ["PIZZA","TOMATO","CHEESE"], won, prizePizzaName, tokensLeft }
export const spin = () => request("/jackpot/spin", { method: "POST" });

/* Caisse administrateur */

export const getSettings = () => request("/admin/jackpot/settings");

export const saveSettings = (winProbability) =>
  request("/admin/jackpot/settings", { method: "PUT", body: { winProbability } });

export const searchUsers = (query) =>
  request(`/admin/jackpot/users?query=${encodeURIComponent(query)}`);

export const addTokens = (userId, amount) =>
  request("/admin/jackpot/tokens", { method: "POST", body: { userId, amount } });

// Journal des mouvements de tokens (50 derniers) :
// [{ createdAt, userEmail, delta, reason, orderCode, adminEmail, balanceAfter }]
export const getLog = () => request("/admin/jackpot/log");
