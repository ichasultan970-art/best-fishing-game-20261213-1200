// Pancing Senja — config.js
// Every number that tunes the game lives here: the lake, the day,
// the spots, the fish species, the rods, the baits and the fight.
// Nothing here draws or listens; it only names the rules.

export const VIEW = { width: 1280, height: 800 };
export const WATER_Y = 430; // the waterline across the canvas
export const PIER_X = 150; // where the angler stands, on the pier
export const PIER_Y = 400;

export const STEP = 1 / 60;
export const DAY_LENGTH = 150; // seconds of fishing before the day ends
export const MAX_CAST_POWER = 100;

// Times of day: each one changes the sky, the bite rate and which
// fish are out. The day walks Pagi -> Siang -> Senja -> Malam.
export const TIMES = [
  { id: 'pagi', name: 'Pagi', skyTop: '#7fb2e5', skyBot: '#f7d9a0', sun: '#fff3b0', bite: 0.8 },
  { id: 'siang', name: 'Siang', skyTop: '#3f8fd2', skyBot: '#bfe3f2', sun: '#fffbe0', bite: 0.7 },
  { id: 'senja', name: 'Senja', skyTop: '#5b4a8a', skyBot: '#f08a4b', sun: '#ffcf5c', bite: 1.0 },
  { id: 'malam', name: 'Malam', skyTop: '#101a33', skyBot: '#2c3a5e', sun: '#e8ecff', bite: 1.25 },
];

// Spots: where you cast from the pier. Depth picks the fish table,
// distance picks how far the cast must reach.
export const SPOTS = [
  { id: 'dangkal', name: 'Dermaga Dangkal', depth: 'dangkal', minPower: 15, maxPower: 55, fish: ['mujair', 'nila', 'betok'], desc: 'Air tenang dekat dermaga. Ikan kecil, gigitan cepat.' },
  { id: 'karang', name: 'Karang Tengah', depth: 'sedang', minPower: 45, maxPower: 85, fish: ['nila', 'lele', 'gurame'], desc: 'Di antara karang. Ikan sedang, tarikan kuat.' },
  { id: 'lubuk', name: 'Lubuk Dalam', depth: 'dalam', minPower: 70, maxPower: 100, fish: ['lele', 'gurame', 'toman'], desc: 'Lubuk gelap yang dalam. Ikan besar, jarang menggigit.' },
];

// Species: weight range (kg), value per kg (koin), fight style and
// the times they feed. A fish that looks like its species: body
// shape, tail, stripes and colour are drawn from these fields.
export const SPECIES = {
  mujair: { name: 'Mujair', minKg: 0.2, maxKg: 0.6, price: 12, body: '#8a9a5b', belly: '#d8e0b8', tail: 'fan', stripes: 0, pull: 0.5, patience: 5, times: ['pagi', 'siang', 'senja'] },
  nila: { name: 'Nila', minKg: 0.3, maxKg: 1.1, price: 18, body: '#6f7f8f', belly: '#c9d4d6', tail: 'fan', stripes: 6, pull: 0.7, patience: 6, times: ['pagi', 'senja', 'malam'] },
  betok: { name: 'Betok', minKg: 0.1, maxKg: 0.4, price: 10, body: '#a8763e', belly: '#e8c98f', tail: 'round', stripes: 2, pull: 0.4, patience: 4, times: ['pagi', 'siang'] },
  lele: { name: 'Lele', minKg: 0.8, maxKg: 2.8, price: 22, body: '#4a4a52', belly: '#9a9aa5', tail: 'round', stripes: 0, pull: 1.0, patience: 8, whiskers: true, times: ['senja', 'malam'] },
  gurame: { name: 'Gurame', minKg: 0.6, maxKg: 2.2, price: 30, body: '#b0893c', belly: '#e5c886', tail: 'fan', stripes: 3, pull: 0.9, patience: 7, times: ['siang', 'senja'] },
  toman: { name: 'Toman', minKg: 1.5, maxKg: 5.0, price: 45, body: '#3e5c3a', belly: '#c8d8a0', tail: 'fork', stripes: 8, pull: 1.5, patience: 10, times: ['senja', 'malam'] },
};

// Rods: how far a cast can reach and how much tension the line holds.
export const RODS = [
  { id: 'bambu', name: 'Joran Bambu', price: 0, reach: 60, strength: 55, desc: 'Joran awal. Lemparan pendek, tali mudah putus.' },
  { id: 'fiber', name: 'Joran Fiber', price: 120, reach: 85, strength: 80, desc: 'Lebih jauh dan lebih kuat dari bambu.' },
  { id: 'karbon', name: 'Joran Karbon', price: 300, reach: 100, strength: 100, desc: 'Joran terbaik. Lemparan penuh, tali nyaris tak putus.' },
];

// Baits: which species they attract and how fast the bite comes.
export const BAITS = [
  { id: 'cacing', name: 'Cacing', price: 0, attract: 1.0, speed: 1.0, likes: ['mujair', 'nila', 'betok', 'lele'] },
  { id: 'udang', name: 'Udang', price: 25, attract: 1.4, speed: 0.8, likes: ['nila', 'gurame', 'lele', 'toman'] },
  { id: 'kilat', name: 'Umpan Kilat', price: 60, attract: 1.8, speed: 0.6, likes: ['toman', 'gurame', 'lele'] },
];

export const SHOP_STOCK = [
  { kind: 'rod', id: 'fiber', label: 'Joran Fiber — 120 koin' },
  { kind: 'rod', id: 'karbon', label: 'Joran Karbon — 300 koin' },
  { kind: 'bait', id: 'udang', label: 'Umpan Udang x5 — 25 koin' },
  { kind: 'bait', id: 'kilat', label: 'Umpan Kilat x5 — 60 koin' },
];
