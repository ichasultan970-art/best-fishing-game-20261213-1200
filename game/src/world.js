// Pancing Senja — world.js
// The whole game state and its rules: casting, waiting for a bite,
// striking, the fight on the line, the catch, the day log and the
// shop. It knows nothing about the canvas or the keyboard; main.js
// feeds it input and render.js draws what it holds.

import { BAITS, DAY_LENGTH, MAX_CAST_POWER, RODS, SPECIES, SPOTS, STEP, TIMES, WATER_Y } from './config.js';
import { mulberry32, pickWeighted, range } from './random.js';

export const PHASE_IDLE = 'idle';
export const PHASE_CHARGING = 'charging';
export const PHASE_FLYING = 'flying';
export const PHASE_WAITING = 'waiting';
export const PHASE_BITE = 'bite';
export const PHASE_FIGHT = 'fight';
export const PHASE_CAUGHT = 'caught';
export const PHASE_DAYOVER = 'dayover';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

export const EVENT_CAUGHT = 1;
export const EVENT_LOST = 2;
export const EVENT_OVER = 4;

const CAST_RANGE = 620; // pixels of water a full-power cast covers

/** A fish swimming under the water for looks, not for catching. */
function ambientFish(rng, index) {
  // Every species in the lake shows up, each looking like itself.
  const kinds = ['mujair', 'nila', 'betok', 'lele', 'gurame', 'toman'];
  return {
    x: range(rng, 300, 1220),
    y: range(rng, 480, 740),
    depth: range(rng, 0.4, 1),
    speed: range(rng, 12, 34) * (rng() < 0.5 ? -1 : 1),
    size: range(rng, 22, 52),
    kind: kinds[index % kinds.length],
    wobble: range(rng, 0, 6.28),
  };
}

export class World {
  constructor(seed = 1) {
    this.seed = seed;
    this.reset();
  }

  reset() {
    this.rng = mulberry32(this.seed);
    this.screen = SCREEN_TITLE;
    this.phase = PHASE_IDLE;
    this.timeIndex = 2; // the day opens at Senja, the golden hour
    this.dayClock = DAY_LENGTH;
    this.spotIndex = 0;
    this.rodIndex = 0;
    this.baitIndex = 0;
    this.baitCount = { cacing: Infinity, udang: 5, kilat: 0 };
    this.ownedRods = { bambu: true, fiber: false, karbon: false };
    this.coins = 0;
    this.catches = [];
    this.caughtTotal = 0;
    this.dayWorth = 0;
    this.castPower = 0;
    this.castTargetX = 0;
    this.bobber = { x: 0, y: 0, vx: 0, vy: 0, landed: false };
    this.waitTimer = 0;
    this.biteTimer = 0;
    this.biteDip = 0;
    this.fish = null;
    this.incomingFish = null; // the fish circling the bait, shown before it bites
    this.tension = 0;
    this.snapTimer = 0;
    this.distance = 0;
    this.surge = 0;
    this.surgeTimer = 0;
    this.message = '';
    this.messageTimer = 0;
    this.showLog = false;
    this.showShop = false;
    this.shopMessage = '';
    this.lastCatch = null;
    this.ambient = [];
    for (let i = 0; i < 7; i += 1) this.ambient.push(ambientFish(this.rng, i));
    this.elapsed = 0;
    this.staging = false; // true while shots.js stages a scene: the day clock holds
  }

  get spot() { return SPOTS[this.spotIndex]; }
  get rod() { return RODS[this.rodIndex]; }
  get bait() { return BAITS[this.baitIndex]; }
  get time() { return TIMES[this.timeIndex]; }
  get state() { return this; }

  say(text, seconds = 2.5) {
    this.message = text;
    this.messageTimer = seconds;
  }

  /** The day moves on: every 50 seconds the light changes. */
  advanceTime() {
    this.timeIndex = Math.max(0, Math.min(TIMES.length - 1, Math.floor((DAY_LENGTH - this.dayClock) / 50)));
  }

  startDay() {
    this.screen = SCREEN_PLAY;
    this.phase = PHASE_IDLE;
    this.say('Pilih spot, lalu tahan SPASI untuk melempar!', 4);
  }

  cycleSpot(direction) {
    if (this.phase !== PHASE_IDLE) return;
    this.spotIndex = (this.spotIndex + direction + SPOTS.length) % SPOTS.length;
    this.say(`${this.spot.name} — ${this.spot.desc}`, 3);
  }

  cycleRod(direction) {
    if (this.phase !== PHASE_IDLE) return;
    const owned = RODS.map((r, i) => (this.ownedRods[r.id] ? i : -1)).filter((i) => i >= 0);
    const at = owned.indexOf(this.rodIndex);
    this.rodIndex = owned[(at + direction + owned.length) % owned.length];
    this.say(`Joran: ${this.rod.name}`, 2);
  }

  cycleBait(direction) {
    if (this.phase !== PHASE_IDLE) return;
    const have = BAITS.map((b, i) => (this.baitCount[b.id] > 0 ? i : -1)).filter((i) => i >= 0);
    if (have.length === 0) return;
    const at = have.indexOf(this.baitIndex);
    this.baitIndex = have[(at + direction + have.length) % have.length];
    this.say(`Umpan: ${this.bait.name}`, 2);
  }

  beginCharge() {
    if (this.phase !== PHASE_IDLE || this.screen !== SCREEN_PLAY) return;
    this.phase = PHASE_CHARGING;
    this.castPower = 0;
  }

  releaseCast() {
    if (this.phase !== PHASE_CHARGING) return;
    const power = this.castPower;
    const reach = (power / MAX_CAST_POWER) * this.rod.reach;
    const distPx = 180 + reach * (CAST_RANGE / 100);
    this.castTargetX = 300 + distPx;
    this.bobber = { x: 190, y: 380, vx: (this.castTargetX - 190) / 0.55, vy: -260, landed: false };
    this.phase = PHASE_FLYING;
    this.spotPower = power;
    // A cast outside the spot's band lands where no fish feed.
    this.castGood = power >= this.spot.minPower && power <= this.spot.maxPower;
    if (!this.castGood) {
      this.say(power < this.spot.minPower ? 'Lemparan terlalu pendek untuk spot ini.' : 'Lemparan terlalu jauh, melewati spot.', 3);
    }
  }

  /** Pick the fish that takes the bait, from this spot at this time. */
  chooseFish() {
    const timeId = this.time.id;
    const candidates = this.spot.fish.filter((id) => SPECIES[id].times.includes(timeId));
    const pool = candidates.length > 0 ? candidates : this.spot.fish;
    const bait = this.bait;
    const id = pickWeighted(this.rng, pool, (fishId) => (bait.likes.includes(fishId) ? 2 : 1) * (SPECIES[fishId].pull < 1 ? 1.5 : 1));
    const spec = SPECIES[id];
    const kg = range(this.rng, spec.minKg, spec.maxKg);
    return { id, spec, kg, value: Math.round(kg * spec.price), distance: 55 + this.rng() * 35 };
  }

  startBite() {
    // The fish that circled the bait is the one that bites.
    this.fish = this.incomingFish ?? this.chooseFish();
    this.incomingFish = null;
    this.phase = PHASE_BITE;
    this.biteTimer = this.fish.spec.patience;
    this.biteDip = 0;
  }

  strike() {
    if (this.phase !== PHASE_BITE) return false;
    this.phase = PHASE_FIGHT;
    this.distance = this.fish.distance;
    this.tension = 25;
    this.snapTimer = 0;
    this.surge = 0;
    this.surgeTimer = range(this.rng, 0.6, 1.6);
    this.say('STRIKE! Gulung dengan menahan SPASI, lepas saat tali merah!', 2);
    return true;
  }

  /** The fight: reel to close the distance, ease off when the fish surges. */
  stepFight(dt, reel) {
    const fish = this.fish;
    this.surgeTimer -= dt;
    if (this.surgeTimer <= 0) {
      this.surge = this.surge > 0 ? 0 : 1;
      this.surgeTimer = this.surge > 0 ? range(this.rng, 0.5, 1.3) : range(this.rng, 0.7, 1.8);
    }
    const pull = fish.spec.pull;
    if (reel) {
      // Reeling gains ground only while the fish is not surging away.
      this.distance -= (this.surge > 0 ? 3 : 13) * dt;
      this.tension += (this.surge > 0 ? 34 : 16) * pull * dt;
    } else {
      this.tension -= 32 * dt;
      this.distance += (this.surge > 0 ? 9 : 2.5) * pull * dt;
    }
    if (this.surge > 0) this.tension += 8 * pull * dt;
    this.tension = Math.max(0, Math.min(100, this.tension));
    if (this.tension >= 100) {
      this.snapTimer += dt;
      if (this.snapTimer > 0.7) return EVENT_LOST;
    } else {
      this.snapTimer = 0;
    }
    if (this.distance <= 0) return EVENT_CAUGHT;
    if (this.distance > 130) return EVENT_LOST; // the fish ran off with the line
    return 0;
  }

  landCatch() {
    const fish = this.fish;
    const entry = {
      species: fish.id, name: fish.spec.name, kg: fish.kg,
      value: fish.value, time: this.time.name, spot: this.spot.name,
    };
    this.catches.push(entry);
    this.lastCatch = entry;
    this.caughtTotal += 1;
    this.dayWorth += fish.value;
    this.coins += fish.value;
    this.phase = PHASE_CAUGHT;
    this.say(`${fish.spec.name} ${fish.kg.toFixed(1)} kg — +${fish.value} koin!`, 3);
  }

  loseFish(reason) {
    this.fish = null;
    this.phase = PHASE_IDLE;
    this.tension = 0;
    this.say(reason === 'snap' ? 'Tali putus! Ikan kabur...' : 'Ikan lepas...', 3);
  }

  buyStock(index) {
    const stock = shopItems()[index];
    if (!stock) return;
    if (stock.kind === 'rod') {
      const rod = RODS.find((r) => r.id === stock.id);
      if (this.ownedRods[rod.id]) { this.shopMessage = 'Joran itu sudah kamu miliki.'; return; }
      if (this.coins < rod.price) { this.shopMessage = 'Koin tidak cukup.'; return; }
      this.coins -= rod.price;
      this.ownedRods[rod.id] = true;
      this.shopMessage = `${rod.name} dibeli! Tekan R untuk memakai.`;
    } else {
      const bait = BAITS.find((b) => b.id === stock.id);
      if (this.coins < bait.price) { this.shopMessage = 'Koin tidak cukup.'; return; }
      this.coins -= bait.price;
      this.baitCount[bait.id] += 5;
      this.shopMessage = `${bait.name} x5 dibeli!`;
    }
  }

  continueAfterCatch() {
    if (this.phase !== PHASE_CAUGHT) return;
    this.phase = PHASE_IDLE;
    this.fish = null;
    this.tension = 0;
    if (this.dayClock <= 0) this.endDay();
  }

  endDay() {
    this.screen = SCREEN_OVER;
    this.phase = PHASE_DAYOVER;
  }

  step(dt, input) {
    this.elapsed += dt;
    if (this.messageTimer > 0) this.messageTimer -= dt;
    // Ambient fish always swim, on every screen.
    for (const f of this.ambient) {
      f.x += f.speed * dt;
      f.wobble += dt * 2;
      if (f.x < 260) { f.x = 260; f.speed = Math.abs(f.speed); }
      if (f.x > 1240) { f.x = 1240; f.speed = -Math.abs(f.speed); }
    }
    if (this.screen === SCREEN_TITLE) {
      if (input.confirm) this.startDay();
      return 0;
    }
    if (this.screen === SCREEN_OVER) {
      if (input.restart) this.reset(), this.startDay();
      return 0;
    }
    // The day clock runs while fishing, never while reading the log,
    // and never while a screenshot scene is being staged.
    if (!this.showLog && !this.showShop && !this.staging) {
      this.dayClock -= dt;
      this.advanceTime();
      if (this.dayClock <= 0) {
        this.dayClock = 0;
        if (this.phase === PHASE_IDLE || this.phase === PHASE_CAUGHT) { this.endDay(); return EVENT_OVER; }
      }
    }
    if (input.toggleLog) { this.showLog = !this.showLog; this.showShop = false; }
    if (input.toggleShop) { this.showShop = !this.showShop; this.showLog = false; }
    if (input.buy >= 0 && this.showShop) this.buyStock(input.buy);
    if (this.showLog || this.showShop) return 0;
    if (input.spotCycle !== 0) this.cycleSpot(input.spotCycle);
    if (input.rodCycle !== 0) this.cycleRod(input.rodCycle);
    if (input.baitCycle !== 0) this.cycleBait(input.baitCycle);

    if (this.phase === PHASE_IDLE) {
      if (input.chargeStart) this.beginCharge();
    } else if (this.phase === PHASE_CHARGING) {
      this.castPower = Math.min(MAX_CAST_POWER, this.castPower + dt * 65);
      if (input.chargeEnd) this.releaseCast();
    } else if (this.phase === PHASE_FLYING) {
      const b = this.bobber;
      b.vy += 900 * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      if (b.y >= WATER_Y + 6) {
        b.y = WATER_Y + 6;
        b.landed = true;
        this.phase = PHASE_WAITING;
        const base = range(this.rng, 7, 13);
        this.waitTimer = this.castGood ? base * this.bait.speed / (this.time.bite * this.bait.attract) : base * 3;
        // A good cast draws one fish to the bait; it circles below it.
        this.incomingFish = this.castGood ? this.chooseFish() : null;
      }
    } else if (this.phase === PHASE_WAITING) {
      this.waitTimer -= dt;
      this.biteDip = Math.max(0, Math.sin(this.elapsed * 2.2)) * 3;
      if (this.waitTimer <= 0) {
        if (this.castGood) this.startBite();
        else { this.phase = PHASE_IDLE; this.say('Tidak ada gigitan. Coba lempar ke tengah spot.', 3); }
      }
    } else if (this.phase === PHASE_BITE) {
      this.biteTimer -= dt;
      // The bobber is dragged almost under: the bite reads in the frame.
      this.biteDip = 10 + Math.sin(this.elapsed * 14) * 4;
      if (input.strike) this.strike();
      else if (this.biteTimer <= 0) {
        this.fish = null;
        this.phase = PHASE_IDLE;
        this.say('Telat! Ikan sudah pergi.', 3);
      }
    } else if (this.phase === PHASE_FIGHT) {
      const event = this.stepFight(dt, input.reel);
      if (event === EVENT_CAUGHT) { this.landCatch(); return EVENT_CAUGHT; }
      if (event === EVENT_LOST) {
        const reason = this.tension >= 100 ? 'snap' : 'run';
        this.loseFish(reason);
        return EVENT_LOST;
      }
    } else if (this.phase === PHASE_CAUGHT) {
      if (input.confirm) this.continueAfterCatch();
    }
    return 0;
  }
}

function shopItems() {
  // Kept beside the config so the shop list is one place to change.
  return [
    { kind: 'rod', id: 'fiber', label: 'Joran Fiber — 120 koin' },
    { kind: 'rod', id: 'karbon', label: 'Joran Karbon — 300 koin' },
    { kind: 'bait', id: 'udang', label: 'Umpan Udang x5 — 25 koin' },
    { kind: 'bait', id: 'kilat', label: 'Umpan Kilat x5 — 60 koin' },
  ];
}
