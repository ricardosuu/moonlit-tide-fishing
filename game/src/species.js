// The fish of Moonlit Tide: every species the three spots can offer.
// shape picks the silhouette the renderer draws; fight is how hard it pulls
// (surge = burst strength, stamina = how long it keeps fighting).
export const SPECIES = [
  { id: 'minnow', name: 'Silver Minnow', shape: 'slim', body: '#c8d8e8', fin: '#7fa8c8', belly: '#f2f7fb',
    minKg: 0.1, maxKg: 0.5, coinsPerKg: 14, rarity: 0.30, surge: 0.35, stamina: 0.7,
    spots: ['pier', 'reeds'], times: ['dawn', 'day', 'dusk', 'night'], note: 'Quick silver in the shallows.' },
  { id: 'perch', name: 'Amber Perch', shape: 'perch', body: '#e8a33d', fin: '#b96a1e', belly: '#f7d9a0',
    minKg: 0.4, maxKg: 1.6, coinsPerKg: 22, rarity: 0.22, surge: 0.55, stamina: 1.0,
    spots: ['pier', 'reeds'], times: ['dawn', 'day', 'dusk'], note: 'Stripes like late sunlight.' },
  { id: 'darter', name: 'Kelp Darter', shape: 'slim', body: '#4fae7a', fin: '#2c7a50', belly: '#cdeeda',
    minKg: 0.3, maxKg: 1.1, coinsPerKg: 26, rarity: 0.16, surge: 0.7, stamina: 0.9,
    spots: ['reeds'], times: ['day', 'dusk'], note: 'Darts between the reed stems.' },
  { id: 'trout', name: 'Mist Trout', shape: 'trout', body: '#8fb8c9', fin: '#527f96', belly: '#e8f2f5',
    minKg: 0.8, maxKg: 2.8, coinsPerKg: 34, rarity: 0.14, surge: 0.8, stamina: 1.25,
    spots: ['pier', 'reeds'], times: ['dawn', 'dusk'], note: 'Only rises while the mist sits low.' },
  { id: 'bass', name: 'Dusk Bass', shape: 'bass', body: '#5d7a52', fin: '#3c5534', belly: '#d8e4c4',
    minKg: 1.2, maxKg: 4.2, coinsPerKg: 38, rarity: 0.12, surge: 0.95, stamina: 1.45,
    spots: ['pier', 'reef'], times: ['dusk', 'night'], note: 'A heavy shoulder at last light.' },
  { id: 'snapper', name: 'Coral Snapper', shape: 'perch', body: '#e86a5e', fin: '#b23c34', belly: '#fbd9c8',
    minKg: 1.0, maxKg: 3.6, coinsPerKg: 46, rarity: 0.10, surge: 0.9, stamina: 1.35,
    spots: ['reef'], times: ['day', 'dusk'], note: 'Reef-red and stubborn.' },
  { id: 'catfish', name: 'Starbelly Catfish', shape: 'catfish', body: '#5a5f8a', fin: '#3c4066', belly: '#cfd4f2',
    minKg: 2.0, maxKg: 6.5, coinsPerKg: 42, rarity: 0.09, surge: 1.05, stamina: 1.8,
    spots: ['reeds', 'reef'], times: ['night'], note: 'Whiskers tasting the dark.' },
  { id: 'eel', name: 'Lantern Eel', shape: 'eel', body: '#3f8f7a', fin: '#256655', belly: '#bfe8d4',
    minKg: 0.9, maxKg: 3.0, coinsPerKg: 58, rarity: 0.07, surge: 1.1, stamina: 1.5,
    spots: ['reef', 'pier'], times: ['night'], note: 'Its tail glows like a harbour lamp.' },
  { id: 'ray', name: 'Velvet Ray', shape: 'ray', body: '#7a6aa8', fin: '#55477f', belly: '#ddd4f2',
    minKg: 3.0, maxKg: 8.5, coinsPerKg: 52, rarity: 0.05, surge: 1.2, stamina: 2.1,
    spots: ['reef'], times: ['dusk', 'night'], note: 'A slow wing over the sand.' },
  { id: 'tidefin', name: 'Golden Tidefin', shape: 'trout', body: '#f2c14e', fin: '#c78f1e', belly: '#fdeec0',
    minKg: 1.5, maxKg: 4.8, coinsPerKg: 120, rarity: 0.025, surge: 1.25, stamina: 1.7,
    spots: ['pier', 'reeds', 'reef'], times: ['dawn', 'dusk'], note: 'The tide itself, gilded. Rare.' },
  { id: 'puffer', name: 'Pebble Puffer', shape: 'puffer', body: '#a8b86a', fin: '#77873f', belly: '#eef2d0',
    minKg: 0.5, maxKg: 1.8, coinsPerKg: 30, rarity: 0.08, surge: 0.5, stamina: 0.8,
    spots: ['reeds', 'reef'], times: ['day'], note: 'Inflates when surprised. So do anglers.' },
  { id: 'koi', name: 'Moon Koi', shape: 'koi', body: '#f0ece2', fin: '#d8cdb4', belly: '#ffffff',
    minKg: 1.8, maxKg: 5.5, coinsPerKg: 90, rarity: 0.035, surge: 1.0, stamina: 1.6,
    spots: ['pier'], times: ['night'], note: 'Pale as the moon it follows.' },
];

export function speciesById(id) {
  return SPECIES.find((s) => s.id === id) || SPECIES[0];
}

// Pick who bites: spot and time filter the pool, lure luck lifts the rare ones,
// and a longer cast reaches deeper, heavier fish.
export function pickSpecies(rng, spotId, timeId, luck, depth01) {
  const pool = SPECIES.filter((s) => s.spots.includes(spotId) && s.times.includes(timeId));
  const list = pool.length ? pool : SPECIES;
  let total = 0;
  const weights = list.map((s) => {
    const rareBoost = s.rarity < 0.06 ? 1 + luck * 2.2 : 1;
    const depthBoost = 0.55 + depth01 * (s.maxKg / 4);
    const w = s.rarity * rareBoost * depthBoost;
    total += w;
    return w;
  });
  let roll = rng() * total;
  for (let i = 0; i < list.length; i++) {
    roll -= weights[i];
    if (roll <= 0) return list[i];
  }
  return list[list.length - 1];
}

export function rollWeight(rng, species, depth01) {
  const skew = Math.pow(rng(), 1.35 - depth01 * 0.45);
  const kg = species.minKg + (species.maxKg - species.minKg) * skew;
  return Math.round(kg * 10) / 10;
}

export function fishValue(species, kg) {
  return Math.max(2, Math.round(kg * species.coinsPerKg));
}
