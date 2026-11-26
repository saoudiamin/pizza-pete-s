export const DEFAULT_TAILLE = 'Moyenne';
export const DEFAULT_PATE = 'Classique';

const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;

export function resolveSelection(base, { tailleId, pateId }) {
  const taille =
    base.tailles.find((t) => t.id === tailleId) ??
    base.tailles.find((t) => t.nom === DEFAULT_TAILLE) ??
    base.tailles[0];

  const disponibles = base.pates.filter((p) => p.disponible);
  const pate =
    disponibles.find((p) => p.id === pateId) ??
    disponibles.find((p) => p.nom === DEFAULT_PATE) ??
    disponibles[0];

  return { taille, pate };
}

export function buildToppings(base, garnitures, toggled) {
  const recette = new Set(base.garnitures.map((g) => g.id));
  return garnitures.map((g) => {
    const inBase = recette.has(g.id);
    const modifiee = toggled.includes(g.id);
    return { ...g, inBase, active: inBase ? !modifiee : modifiee };
  });
}

export function computeComposition(base, garnitures, state) {
  const { taille, pate } = resolveSelection(base, state);
  const toppings = buildToppings(base, garnitures, state.toggled);

  const ajouts = toppings.filter((t) => !t.inBase && t.active);
  const retraits = toppings.filter((t) => t.inBase && !t.active);

  const unitPrice = round2(
    Number(taille.prix) + Number(pate.supplement) +
    ajouts.reduce((somme, t) => somme + Number(t.prix), 0)
  );

  const resume = [
    taille.nom,
    pate.nom,
    ...ajouts.map((t) => t.nom),
    ...(retraits.length ? [`sans ${retraits.map((t) => t.nom).join(', ')}`] : []),
  ].join(' · ');

  const payload = {
    pizzaId: base.id,
    tailleId: taille.id,
    pateId: pate.id,
    quantite: state.qty,
    garnitures: [
      ...ajouts.map((t) => ({ garnitureId: t.id, action: 'AJOUT' })),
      ...retraits.map((t) => ({ garnitureId: t.id, action: 'RETRAIT' })),
    ],
  };

  return { taille, pate, toppings, unitPrice, total: round2(unitPrice * state.qty), resume, payload };
}
