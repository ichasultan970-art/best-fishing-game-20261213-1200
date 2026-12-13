// Pancing Senja — main.js
// The wiring: canvas, world, input, sound and the frame loop. It
// also reads ?shot=...&seed=... so the screenshots are staged from
// the real rules, and freezes the staged frame for the camera.

import { STEP, VIEW } from './config.js';
import { World } from './world.js';
import { bindInput } from './input.js';
import { makeAudio } from './audio.js';
import { render } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
canvas.width = VIEW.width;
canvas.height = VIEW.height;

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || '1');
const shotName = params.get('shot');
const world = new World(seed);
const audio = makeAudio();
let lastPhase = world.phase;
let lastScreen = world.screen;
let reelSoundTimer = 0;

function announce(text) {
  if (status) status.textContent = text;
}

/** Clickable buttons drawn in the HUD: spot, log and shop. */
function clickButton(x, y, input) {
  const hit = (rx, ry, rw, rh) => x >= rx && x <= rx + rw && y >= ry && y <= ry + rh;
  if (hit(900, 128, 90, 34)) { input.spotCycle = -1; return true; }
  if (hit(996, 128, 90, 34)) { input.spotCycle = 1; return true; }
  if (hit(1092, 128, 80, 34)) { input.toggleLog = true; return true; }
  if (hit(1178, 128, 80, 34)) { input.toggleShop = true; return true; }
  return false;
}

const bound = bindInput(canvas, () => {}, (x, y, input) => {
  if (world.screen === 'title') { input.confirm = true; return true; }
  if (world.screen === 'over') { input.restart = true; return true; }
  if (world.phase === 'caught') { input.confirm = true; return true; }
  if (clickButton(x, y, input)) return true;
  return false;
});

if (shotName) {
  // A staged screenshot: play the real rules to the scene, then
  // hold the frame still for the camera.
  const staged = stageShot(shotName, world);
  announce(`Pancing Senja — ${shotName}: ${world.spot.name}, ${world.caughtTotal} tangkapan, ${world.dayWorth} koin hari ini.`);
  render(ctx, world);
} else {
  let last = performance.now();
  let acc = 0;
  function frame(now) {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    acc += dt;
    while (acc >= STEP) {
      acc -= STEP;
      const input = bound.input;
      input.reel = bound.reelHeld();
      const event = world.step(STEP, input);
      bound.drain();
      if (event === 1) audio.caught();
      if (event === 2) audio.lost();
      if (world.phase === 'bite' && lastPhase !== 'bite') audio.bite();
      if (world.phase === 'waiting' && lastPhase === 'flying') audio.plip();
      if (world.phase === 'fight' && input.reel) {
        reelSoundTimer -= STEP;
        if (reelSoundTimer <= 0) { audio.reelTick(); reelSoundTimer = 0.12; }
      }
      lastPhase = world.phase;
      if (world.screen !== lastScreen) {
        lastScreen = world.screen;
        announce(world.screen === 'over'
          ? `Hari selesai. ${world.caughtTotal} tangkapan, ${world.dayWorth} koin.`
          : 'Pancing Senja dimulai.');
      }
    }
    render(ctx, world);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
