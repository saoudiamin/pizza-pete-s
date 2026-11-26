
export const pickRandom = (list, rand = Math.random) =>
  list.length ? list[Math.floor(rand() * list.length)] : undefined;

export function pickSurprise(details, garnitures, rand = Math.random, maxExtras = 3) {
  const recette = new Set(details.garnitures.map((g) => g.id));
  const pool = garnitures.filter((g) => g.disponible && !recette.has(g.id));

  const toggled = [];
  const count = Math.min(pool.length, Math.floor(rand() * (maxExtras + 1)));
  for (let i = 0; i < count; i += 1) {
    const [extra] = pool.splice(Math.floor(rand() * pool.length), 1);
    toggled.push(extra.id);
  }

  return {
    baseId: details.id,
    tailleId: pickRandom(details.tailles, rand)?.id ?? null,
    pateId: pickRandom(details.pates.filter((p) => p.disponible), rand)?.id ?? null,
    toggled,
  };
}
