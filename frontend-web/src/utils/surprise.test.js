import test from 'node:test';
import assert from 'node:assert/strict';
import { pickSurprise } from './surprise.js';

const details = {
  id: 4,
  garnitures: [{ id: 2 }],
  tailles: [{ id: 1 }, { id: 2 }, { id: 3 }],
  pates: [{ id: 1, disponible: true }, { id: 4, disponible: false }],
};
const garnitures = [
  { id: 2, disponible: true },   // déjà dans la recette
  { id: 3, disponible: true },
  { id: 8, disponible: false },  // indisponible
  { id: 6, disponible: true },
];

test('choisit uniquement des éléments valides', () => {
  for (let i = 0; i < 200; i += 1) {
    const s = pickSurprise(details, garnitures);
    assert.equal(s.baseId, 4);
    assert.equal(s.pateId, 1);                       // seule pâte disponible
    assert.ok([1, 2, 3].includes(s.tailleId));
    assert.ok(s.toggled.every((id) => [3, 6].includes(id)));
    assert.equal(new Set(s.toggled).size, s.toggled.length); // pas de doublon
  }
});

test('résultat déterministe avec un générateur fixe', () => {
  const s = pickSurprise(details, garnitures, () => 0);
  assert.deepEqual(s, { baseId: 4, tailleId: 1, pateId: 1, toggled: [] });
});
