// Pancing Senja — random.js
// A tiny seeded generator so the same seed always deals the same
// lake: the same fish in the same places, the same bites. The
// screenshots use it, and so does every fresh game.

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Pick one item of `list`, weighted by `weight(item)`. */
export function pickWeighted(rng, list, weight) {
  let total = 0;
  for (const item of list) total += weight(item);
  let roll = rng() * total;
  for (const item of list) {
    roll -= weight(item);
    if (roll <= 0) return item;
  }
  return list[list.length - 1];
}

/** A number in [min, max). */
export function range(rng, min, max) {
  return min + rng() * (max - min);
}
