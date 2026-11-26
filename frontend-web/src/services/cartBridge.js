const KEY = 'pizzapetes_compositions';
const EVENT = 'pizzapetes:cart';

export function readCompositions() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) ?? [];
  } catch {
    return [];
  }
}

export function saveComposition(composition) {
  const list = readCompositions();
  list.push({ ...composition, localId: Date.now() });
  localStorage.setItem(KEY, JSON.stringify(list));
  window.dispatchEvent(new Event(EVENT));
}

export function getCartSummary() {
  const list = readCompositions();
  return {
    count: list.reduce((s, c) => s + Number(c.quantite), 0),
    total: list.reduce((s, c) => s + Number(c.total), 0),
  };
}

export function subscribeCart(callback) {
  window.addEventListener(EVENT, callback);
  window.addEventListener('storage', callback);
  return () => {
    window.removeEventListener(EVENT, callback);
    window.removeEventListener('storage', callback);
  };
}
