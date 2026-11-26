import test from 'node:test';
import assert from 'node:assert/strict';
import { computeComposition, resolveSelection } from './composition.js';

const base = {
  id: 4, nom: 'Quatre Fromages', prixBase: 15.5,
  garnitures: [{ id: 2 }, { id: 9 }, { id: 10 }, { id: 11 }],
  tailles: [
    { id: 1, nom: 'Petite', prix: 12.4 },
    { id: 2, nom: 'Moyenne', prix: 15.5 },
    { id: 3, nom: 'Grande', prix: 21.7 },
  ],
  pates: [
    { id: 1, nom: 'Fine', supplement: 0, disponible: true },
    { id: 2, nom: 'Classique', supplement: 0, disponible: true },
    { id: 3, nom: 'Épaisse', supplement: 1.5, disponible: true },
    { id: 4, nom: 'Sans gluten', supplement: 3, disponible: false },
  ],
};
const garnitures = [
  { id: 2, nom: 'Mozzarella', prix: 1.5, disponible: true },
  { id: 9, nom: 'Gorgonzola', prix: 2, disponible: true },
  { id: 3, nom: 'Basilic', prix: 0.5, disponible: true },
  { id: 4, nom: 'Jambon', prix: 2, disponible: true },
  { id: 6, nom: 'Pepperoni', prix: 2.5, disponible: true },
];
const etat = (o = {}) => ({ tailleId: null, pateId: null, qty: 1, toggled: [], ...o });

test('par défaut : Moyenne + Classique, au prix de base', () => {
  const c = computeComposition(base, garnitures, etat());
  assert.equal(c.taille.nom, 'Moyenne');
  assert.equal(c.pate.nom, 'Classique');
  assert.equal(c.unitPrice, 15.5);
  assert.deepEqual(c.payload.garnitures, []);
});

test('taille + pâte + garnitures ajoutées', () => {
  const c = computeComposition(base, garnitures, etat({ tailleId: 3, pateId: 3, toggled: [4, 3, 6] }));
  assert.equal(c.unitPrice, 28.2); // 21.7 + 1.5 + 2 + 0.5 + 2.5
  assert.deepEqual(c.payload.garnitures.map((g) => g.action), ['AJOUT', 'AJOUT', 'AJOUT']);
});

test('retirer une garniture de la recette ne change pas le prix', () => {
  const c = computeComposition(base, garnitures, etat({ toggled: [9] }));
  assert.equal(c.unitPrice, 15.5);
  assert.deepEqual(c.payload.garnitures, [{ garnitureId: 9, action: 'RETRAIT' }]);
  assert.match(c.resume, /sans Gorgonzola/);
});

test('le total tient compte de la quantité', () => {
  assert.equal(computeComposition(base, garnitures, etat({ qty: 3 })).total, 46.5);
});

test('une pâte indisponible n\'est jamais choisie', () => {
  assert.equal(resolveSelection(base, { tailleId: null, pateId: 4 }).pate.nom, 'Classique');
});
