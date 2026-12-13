// Pancing Senja — shots.js
// The screenshot scenes behind ?shot=cast|strike|catch|log. Each one
// plays the real rules forward from a fresh world, steered by a
// simple autopilot (charge into the spot's band, strike on the bite,
// reel while the line is slack and ease off when the fish surges),
// so the frame is what a short game really looks like and the same
// seed always gives the same frame.

import { STEP } from './config.js';
import { EVENT_CAUGHT, EVENT_LOST, PHASE_BITE, PHASE_CAUGHT, PHASE_CHARGING, PHASE_FIGHT, PHASE_IDLE, PHASE_WAITING } from './world.js';
import { freshInput } from './input.js';

const LIMIT_SECONDS = 600;

/** The autopilot's move for this step, from the world as it stands. */
function autopilot(world) {
  const input = freshInput();
  if (world.phase === PHASE_IDLE) input.chargeStart = true;
  else if (world.phase === PHASE_CHARGING) {
    // Release inside the spot's good band, near its middle.
    const mid = (world.spot.minPower + world.spot.maxPower) / 2;
    if (world.castPower >= mid) input.chargeEnd = true;
  } else if (world.phase === PHASE_BITE) input.strike = true;
  else if (world.phase === PHASE_FIGHT) {
    input.reel = world.tension < 68 && world.surge === 0;
  } else if (world.phase === PHASE_CAUGHT) input.confirm = true;
  return input;
}

/** Step the world with the autopilot until `done(world)` or the limit. */
function playUntil(world, done) {
  for (let step = 0; step < LIMIT_SECONDS / STEP; step += 1) {
    const event = world.step(STEP, autopilot(world));
    if (event === EVENT_LOST) return false;
    if (done(world)) return true;
  }
  return false;
}

/**
 * Set `world` to the named scene and return the screen to draw.
 * Any other name is the cast scene.
 */
export function stageShot(name, world) {
  world.reset();
  world.startDay();
  world.staging = true; // hold the day clock; the day opens at Senja
  world.timeIndex = 2;
  if (name === 'cast') {
    world.spotIndex = 1; // Karang Tengah, mid-water
    playUntil(world, (w) => w.phase === PHASE_WAITING);
    return { screen: 'play' };
  }
  if (name === 'strike') {
    world.spotIndex = 2; // Lubuk Dalam, where the big fish feed
    world.timeIndex = 2; // Senja: the bite rate peaks
    playUntil(world, (w) => w.phase === PHASE_BITE);
    return { screen: 'play' };
  }
  if (name === 'catch') {
    world.spotIndex = 1; // Karang Tengah: ikan sedang yang berbobot
    playUntil(world, (w) => w.phase === PHASE_CAUGHT);
    return { screen: 'play' };
  }
  if (name === 'log') {
    world.spotIndex = 1;
    playUntil(world, (w) => w.caughtTotal >= 2 && w.phase === PHASE_IDLE);
    world.showLog = true;
    return { screen: 'play' };
  }
  playUntil(world, (w) => w.phase === PHASE_WAITING);
  return { screen: 'play' };
}
