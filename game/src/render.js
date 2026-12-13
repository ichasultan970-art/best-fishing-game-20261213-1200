// Pancing Senja — render.js
// Everything the eye sees, drawn on one canvas: the dusk sky, the
// lake, the pier, the angler and rod, the line and the bobber, the
// fish under the water, and the interface, which stays out of the
// water. No images are loaded; every fish, wave and plank is drawn.

import { PIER_X, PIER_Y, SPECIES, VIEW, WATER_Y } from './config.js';
import { PHASE_BITE, PHASE_CAUGHT, PHASE_CHARGING, PHASE_DAYOVER, PHASE_FIGHT, PHASE_FLYING, PHASE_IDLE, PHASE_WAITING, SCREEN_OVER, SCREEN_TITLE } from './world.js';

export const SCREEN_TITLE_ID = 'title';
export const SCREEN_PLAY_ID = 'play';
export const SCREEN_OVER_ID = 'over';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** A fish that looks like its species: body, tail, stripes, whiskers. */
export function drawFish(ctx, spec, x, y, size, flip = 1, angle = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(flip, 1);
  const len = size;
  const h = size * 0.42;
  // Tail, shaped by species.
  ctx.fillStyle = spec.body;
  ctx.beginPath();
  if (spec.tail === 'fork') {
    ctx.moveTo(-len * 0.42, 0);
    ctx.lineTo(-len * 0.72, -h * 0.75);
    ctx.lineTo(-len * 0.6, 0);
    ctx.lineTo(-len * 0.72, h * 0.75);
  } else if (spec.tail === 'round') {
    ctx.moveTo(-len * 0.42, 0);
    ctx.arc(-len * 0.55, 0, h * 0.7, -Math.PI / 2, Math.PI / 2);
  } else {
    ctx.moveTo(-len * 0.42, 0);
    ctx.lineTo(-len * 0.75, -h * 0.9);
    ctx.lineTo(-len * 0.68, 0);
    ctx.lineTo(-len * 0.75, h * 0.9);
  }
  ctx.closePath();
  ctx.fill();
  // Body and pale belly.
  ctx.beginPath();
  ctx.ellipse(0, 0, len * 0.5, h * 0.55, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = spec.belly;
  ctx.beginPath();
  ctx.ellipse(len * 0.05, h * 0.22, len * 0.38, h * 0.26, 0, 0, Math.PI * 2);
  ctx.fill();
  // Stripes down the back.
  if (spec.stripes > 0) {
    ctx.strokeStyle = 'rgba(20,30,20,0.45)';
    ctx.lineWidth = Math.max(1.5, size * 0.05);
    for (let i = 0; i < spec.stripes; i += 1) {
      const sx = -len * 0.3 + i * (len * 0.6 / spec.stripes);
      ctx.beginPath();
      ctx.moveTo(sx, -h * 0.4);
      ctx.lineTo(sx + len * 0.05, h * 0.35);
      ctx.stroke();
    }
  }
  // Catfish whiskers.
  if (spec.whiskers) {
    ctx.strokeStyle = '#22222a';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(len * 0.45, -h * 0.1);
    ctx.quadraticCurveTo(len * 0.7, -h * 0.5, len * 0.85, -h * 0.2);
    ctx.moveTo(len * 0.45, h * 0.15);
    ctx.quadraticCurveTo(len * 0.7, h * 0.55, len * 0.85, h * 0.3);
    ctx.stroke();
  }
  // Eye.
  ctx.fillStyle = '#101018';
  ctx.beginPath();
  ctx.arc(len * 0.3, -h * 0.12, Math.max(2, size * 0.05), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawSky(ctx, world) {
  const t = world.time;
  const g = ctx.createLinearGradient(0, 0, 0, WATER_Y);
  g.addColorStop(0, t.skyTop);
  g.addColorStop(1, t.skyBot);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, WATER_Y);
  // Sun or moon.
  ctx.fillStyle = t.sun;
  ctx.beginPath();
  ctx.arc(1050, 120, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.beginPath();
  ctx.arc(1050, 120, 62, 0, Math.PI * 2);
  ctx.fill();
  // Slow clouds.
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  for (let i = 0; i < 4; i += 1) {
    const cx = ((i * 340 + world.elapsed * 6) % 1500) - 120;
    const cy = 60 + i * 42;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 90, 18, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 60, cy + 8, 60, 14, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Far shore: dark trees against the sunset.
  ctx.fillStyle = 'rgba(30,48,40,0.85)';
  ctx.beginPath();
  ctx.moveTo(0, WATER_Y);
  for (let x = 0; x <= VIEW.width; x += 40) {
    const h = 26 + Math.sin(x * 0.05) * 14 + Math.sin(x * 0.013) * 10;
    ctx.lineTo(x, WATER_Y - h);
  }
  ctx.lineTo(VIEW.width, WATER_Y);
  ctx.closePath();
  ctx.fill();
}

function drawWater(ctx, world) {
  const g = ctx.createLinearGradient(0, WATER_Y, 0, VIEW.height);
  g.addColorStop(0, '#2f6f8f');
  g.addColorStop(0.4, '#1d4e6b');
  g.addColorStop(1, '#0e2f45');
  ctx.fillStyle = g;
  ctx.fillRect(0, WATER_Y, VIEW.width, VIEW.height - WATER_Y);
  // Sun glitter on the water.
  ctx.fillStyle = 'rgba(255,207,92,0.35)';
  for (let i = 0; i < 14; i += 1) {
    const x = 980 + Math.sin(world.elapsed * 1.3 + i * 1.7) * 90 + (i % 5) * 12;
    const y = WATER_Y + 18 + i * 22;
    ctx.fillRect(x, y, 26 + (i % 3) * 14, 2.5);
  }
  // Rolling wave lines.
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 5; row += 1) {
    const y = WATER_Y + 34 + row * 62;
    ctx.beginPath();
    for (let x = 0; x <= VIEW.width; x += 16) {
      const yy = y + Math.sin(x * 0.02 + world.elapsed * 1.4 + row * 2.1) * 5;
      if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
}

function drawPier(ctx) {
  // Planks, posts and rope: the angler's footing.
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(0, PIER_Y, 260, 18);
  ctx.fillStyle = '#7d5738';
  for (let x = 0; x < 260; x += 32) ctx.fillRect(x, PIER_Y, 30, 18);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  for (let x = 0; x < 260; x += 32) {
    ctx.beginPath(); ctx.moveTo(x + 30, PIER_Y); ctx.lineTo(x + 30, PIER_Y + 18); ctx.stroke();
  }
  ctx.fillStyle = '#54371f';
  ctx.fillRect(30, PIER_Y + 18, 16, 90);
  ctx.fillRect(210, PIER_Y + 18, 16, 90);
  // A bucket and a tackle box on the pier.
  ctx.fillStyle = '#8a8f96';
  ctx.beginPath(); ctx.arc(52, PIER_Y - 12, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#b03a2e';
  roundRect(ctx, 84, PIER_Y - 22, 44, 22, 4); ctx.fill();
}

function drawAngler(ctx, world) {
  const x = PIER_X + 40;
  const y = PIER_Y;
  const rodAngle = world.phase === PHASE_CHARGING ? -0.9 - world.castPower / 220
    : world.phase === PHASE_FIGHT ? -0.35
    : world.phase === PHASE_BITE ? -0.12 : -0.55; // the bite drags the rod down
  // Legs, body, head, hat.
  ctx.strokeStyle = '#2c2620';
  ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(x - 4, y); ctx.lineTo(x - 8, y - 52); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 6, y); ctx.lineTo(x + 10, y - 52); ctx.stroke();
  ctx.fillStyle = '#3f6b4f';
  roundRect(ctx, x - 16, y - 104, 36, 56, 8); ctx.fill();
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath(); ctx.arc(x + 4, y - 118, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c98f2e';
  ctx.beginPath(); ctx.ellipse(x + 4, y - 128, 22, 7, 0, 0, Math.PI * 2); ctx.fill();
  // Rod from the hands.
  const hx = x + 16;
  const hy = y - 88;
  const tipX = hx + Math.cos(rodAngle) * 150;
  const tipY = hy + Math.sin(rodAngle) * 150;
  ctx.strokeStyle = '#5a3a22';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(tipX, tipY); ctx.stroke();
  ctx.strokeStyle = '#8a8f96';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(hx + 34, hy - 14, 7, 0, Math.PI * 2); ctx.stroke();
  return { tipX, tipY };
}

function drawLineAndBobber(ctx, world, tip) {
  const b = world.bobber;
  const phase = world.phase;
  if (phase === PHASE_IDLE || phase === PHASE_CHARGING || phase === PHASE_CAUGHT) return;
  ctx.strokeStyle = 'rgba(240,240,230,0.9)';
  ctx.lineWidth = phase === PHASE_FIGHT ? 3 : 2;
  ctx.beginPath();
  ctx.moveTo(tip.tipX, tip.tipY);
  if (phase === PHASE_FLYING) {
    ctx.lineTo(b.x, b.y);
  } else {
    // A biting fish pulls the line straight; it shivers while it fights.
    const sag = phase === PHASE_FIGHT ? 8
      : phase === PHASE_BITE ? 2 + Math.sin(world.elapsed * 22) * 1.5
      : 26 + Math.sin(world.elapsed * 2) * 4;
    const midX = (tip.tipX + b.x) / 2;
    const midY = Math.max(tip.tipY, b.y) + sag;
    ctx.quadraticCurveTo(midX, midY, b.x, b.y);
  }
  ctx.stroke();
  // The bobber: red top, white bottom, dipping when a fish bites.
  const dip = world.biteDip || 0;
  ctx.fillStyle = '#d23b2e';
  ctx.beginPath(); ctx.arc(b.x, b.y + dip, 12, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#f5f2e8';
  ctx.beginPath(); ctx.arc(b.x, b.y + dip, 12, 0, Math.PI); ctx.fill();
  ctx.fillStyle = '#222';
  ctx.fillRect(b.x - 1.5, b.y + dip - 20, 3, 10);
  // Ripples where the bobber sits.
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(b.x, WATER_Y + 8, 26 + Math.sin(world.elapsed * 3) * 6, 5, 0, 0, Math.PI * 2);
  ctx.stroke();
}

/** The fish circling the bait before it bites, and lunging at it on the bite. */
function drawInterestedFish(ctx, world) {
  const fish = world.phase === PHASE_BITE ? world.fish : world.incomingFish;
  if (!fish) return;
  if (world.phase !== PHASE_WAITING && world.phase !== PHASE_BITE) return;
  const b = world.bobber;
  const circling = Math.sin(world.elapsed * 1.8);
  const fx = b.x + circling * 26;
  const fy = world.phase === PHASE_BITE ? WATER_Y - 2 : WATER_Y + 42 + Math.sin(world.elapsed * 2.4) * 8;
  drawFish(ctx, fish.spec, fx, fy, 58, circling > 0 ? 1 : -1, world.phase === PHASE_BITE ? -0.2 : 0.08);
  if (world.phase === PHASE_BITE) {
    ctx.strokeStyle = 'rgba(255,255,255,0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(b.x, WATER_Y + 10, 40, 8, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawHookedFish(ctx, world) {
  if (world.phase !== PHASE_FIGHT || !world.fish) return;
  const b = world.bobber;
  // The fish thrashes at the end of the line, half out of the water.
  const jump = world.surge > 0 ? Math.abs(Math.sin(world.elapsed * 9)) * 34 : Math.abs(Math.sin(world.elapsed * 4)) * 10;
  const fx = b.x + Math.sin(world.elapsed * 5) * 14;
  const fy = WATER_Y - 6 - jump;
  drawFish(ctx, world.fish.spec, fx, fy, 74, world.surge > 0 ? -1 : 1, world.surge > 0 ? -0.35 : 0.15);
  // Splash rings.
  ctx.strokeStyle = 'rgba(255,255,255,0.7)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(b.x, WATER_Y + 10, 34 + jump * 0.4, 7, 0, 0, Math.PI * 2);
  ctx.stroke();
}

function drawAmbientFish(ctx, world) {
  for (const f of world.ambient) {
    const bob = Math.sin(f.wobble) * 6;
    // Each fish is drawn from its own species: body, stripes, whiskers.
    drawFish(ctx, SPECIES[f.kind], f.x, f.y + bob, f.size * f.depth, f.speed > 0 ? 1 : -1, 0);
  }
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(12,20,32,0.82)';
  roundRect(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.25)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

function drawHud(ctx, world) {
  // Top bar: day, clock, coins, catches. It sits above the water.
  panel(ctx, 12, 12, VIEW.width - 24, 52);
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 24px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('🎣 PANCING SENJA', 28, 46);
  ctx.fillStyle = '#fff';
  ctx.font = '20px sans-serif';
  const mins = Math.max(0, Math.ceil(world.dayClock));
  const mm = String(Math.floor(mins / 60)).padStart(1, '0');
  const ss = String(mins % 60).padStart(2, '0');
  ctx.fillText(`${world.time.name}  •  ${mm}:${ss}`, 330, 45);
  ctx.fillText(`🪙 ${world.coins} koin`, 560, 45);
  ctx.fillText(`🐟 Tangkapan: ${world.caughtTotal}`, 760, 45);
  ctx.fillText(`Spot: ${world.spot.name}`, 990, 45);
  // Gear strip, also above the water, under the top bar.
  ctx.fillStyle = '#fff';
  ctx.font = '17px sans-serif';
  ctx.fillText(`Joran: ${world.rod.name}  (W/S)    Umpan: ${world.bait.name} x${world.baitCount[world.bait.id] === Infinity ? '∞' : world.baitCount[world.bait.id]}  (Q/E)    Spot: ← →    Log [L]    Toko [B]`, 28, 92);
  // Spot band hint.
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.font = '15px sans-serif';
  ctx.fillText(`Kekuatan lemparan spot ini: ${world.spot.minPower}–${world.spot.maxPower}  •  ${world.spot.desc}`, 28, 116);
  // Clickable buttons: spot, log, shop.
  const buttons = [
    { x: 900, label: '◀ SPOT' }, { x: 996, label: 'SPOT ▶' },
    { x: 1092, label: '📒 LOG' }, { x: 1178, label: '🏪 TOKO' },
  ];
  for (const b of buttons) {
    ctx.fillStyle = 'rgba(12,20,32,0.82)';
    roundRect(ctx, b.x, 128, b.x === 900 || b.x === 996 ? 90 : 80, 34, 8);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = '#ffe9a8';
    ctx.font = 'bold 16px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(b.label, b.x + (b.x === 900 || b.x === 996 ? 45 : 40), 151);
    ctx.textAlign = 'left';
  }
  // Power meter while charging.
  if (world.phase === PHASE_CHARGING) {
    panel(ctx, 430, 150, 420, 74);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 19px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('KEKUATAN LEMPARAN — lepas SPASI untuk melempar', 640, 176);
    ctx.fillStyle = '#22303f';
    ctx.fillRect(450, 188, 380, 18);
    const p = world.castPower / 100;
    ctx.fillStyle = p < 0.5 ? '#58b368' : p < 0.8 ? '#e8b93c' : '#d23b2e';
    ctx.fillRect(450, 188, 380 * p, 18);
    // The spot's good band, drawn on the meter.
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.strokeRect(450 + 380 * (world.spot.minPower / 100), 186, 380 * ((world.spot.maxPower - world.spot.minPower) / 100), 22);
    ctx.textAlign = 'left';
  }
  // Tension bar while fighting.
  if (world.phase === PHASE_FIGHT) {
    panel(ctx, 430, 150, 420, 74);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 19px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(world.surge > 0 ? '⚠ IKAN MEMBERONTAK — LEPAS SPASI!' : 'Tahan SPASI untuk menggulung', 640, 176);
    ctx.fillStyle = '#22303f';
    ctx.fillRect(450, 188, 380, 18);
    const t = world.tension / 100;
    ctx.fillStyle = t < 0.6 ? '#58b368' : t < 0.85 ? '#e8b93c' : '#d23b2e';
    ctx.fillRect(450, 188, 380 * t, 18);
    ctx.fillStyle = '#fff';
    ctx.font = '16px sans-serif';
    ctx.fillText(`Jarak ikan: ${Math.max(0, Math.round(world.distance))} m  •  ${world.fish.spec.name} ${world.fish.kg.toFixed(1)} kg?`, 640, 222);
    ctx.textAlign = 'left';
  }
  // Bite banner.
  if (world.phase === PHASE_BITE) {
    ctx.fillStyle = world.biteTimer > 1 ? '#ffcf5c' : '#ff5c5c';
    ctx.font = 'bold 44px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('❗ STRIKE! TEKAN SPASI ❗', 640, 220);
    ctx.font = '20px sans-serif';
    ctx.fillStyle = '#fff';
    ctx.fillText(`Ikan menggigit... ${world.biteTimer.toFixed(1)} dtk lagi`, 640, 250);
    ctx.textAlign = 'left';
  }
  // Toast message.
  if (world.messageTimer > 0 && world.message) {
    ctx.fillStyle = 'rgba(12,20,32,0.85)';
    const w = ctx.measureText(world.message).width + 36;
    roundRect(ctx, (VIEW.width - w) / 2, 690, w, 40, 8);
    ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.font = '19px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(world.message, VIEW.width / 2, 717);
    ctx.textAlign = 'left';
  }
}

function drawLogPanel(ctx, world) {
  panel(ctx, 24, 130, 470, 250);
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText('📒 LOG HARI INI', 44, 162);
  ctx.fillStyle = '#fff';
  ctx.font = '17px sans-serif';
  if (world.catches.length === 0) {
    ctx.fillText('Belum ada tangkapan. Lempar pancingmu!', 44, 196);
  } else {
    let y = 196;
    for (const c of world.catches.slice(-7)) {
      ctx.fillText(`• ${c.name} ${c.kg.toFixed(1)} kg — ${c.value} koin (${c.spot}, ${c.time})`, 44, y);
      y += 24;
    }
  }
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 19px sans-serif';
  ctx.fillText(`Total hari ini: ${world.dayWorth} koin  •  ${world.caughtTotal} ikan`, 44, 358);
  ctx.fillStyle = '#ccc';
  ctx.font = '15px sans-serif';
  ctx.fillText('Tekan L lagi untuk menutup.', 44, 380 - 8);
}

function drawShopPanel(ctx, world) {
  panel(ctx, 24, 130, 470, 280);
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText('🏪 TOKO PANCING', 44, 162);
  ctx.fillStyle = '#fff';
  ctx.font = '17px sans-serif';
  const items = [
    { kind: 'rod', id: 'fiber', label: 'Joran Fiber — 120 koin' },
    { kind: 'rod', id: 'karbon', label: 'Joran Karbon — 300 koin' },
    { kind: 'bait', id: 'udang', label: 'Umpan Udang x5 — 25 koin' },
    { kind: 'bait', id: 'kilat', label: 'Umpan Kilat x5 — 60 koin' },
  ];
  let y = 196;
  items.forEach((item, i) => {
    const owned = item.kind === 'rod' && world.ownedRods[item.id];
    ctx.fillText(`${i + 1}. ${item.label}${owned ? '  ✓ dimiliki' : ''}`, 44, y);
    y += 26;
  });
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText(`Koinmu: ${world.coins}`, 44, y + 8);
  ctx.fillStyle = '#ccc';
  ctx.font = '15px sans-serif';
  ctx.fillText('Tekan 1–4 untuk membeli. Tekan B untuk menutup.', 44, y + 34);
  if (world.shopMessage) {
    ctx.fillStyle = '#fff';
    ctx.fillText(world.shopMessage, 44, y + 58);
  }
}

function drawCaughtCard(ctx, world) {
  const c = world.lastCatch;
  if (!c) return;
  panel(ctx, 400, 140, 480, 330);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText('🎉 TANGKAPAN!', 640, 186);
  drawFish(ctx, world.fish ? world.fish.spec : { body: '#6f7f8f', belly: '#c9d4d6', tail: 'fan', stripes: 6 }, 640, 270, 150, 1, -0.08);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText(`${c.name} — ${c.kg.toFixed(1)} kg`, 640, 360);
  ctx.font = '22px sans-serif';
  ctx.fillText(`+${c.value} koin  •  Tangkapan ke-${world.caughtTotal}`, 640, 392);
  ctx.font = '17px sans-serif';
  ctx.fillStyle = '#ccc';
  ctx.fillText('Tekan SPASI / klik untuk lanjut memancing', 640, 436);
  ctx.textAlign = 'left';
}

function drawTitle(ctx, world) {
  drawSky(ctx, world);
  drawWater(ctx, world);
  drawAmbientFish(ctx, world);
  drawPier(ctx);
  drawAngler(ctx, world);
  ctx.fillStyle = 'rgba(10,16,28,0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 84px sans-serif';
  ctx.fillText('PANCING SENJA', 640, 220);
  ctx.fillStyle = '#fff';
  ctx.font = '26px sans-serif';
  ctx.fillText('Memancing di danau saat senja — pilih spot, pilih umpan,', 640, 268);
  ctx.fillText('baca gigitan ikan, dan jaga tali tetap kencang tapi tak putus.', 640, 302);
  ctx.font = '20px sans-serif';
  ctx.fillStyle = '#dfe9f2';
  ctx.fillText('← → pilih spot   •   W/S ganti joran   •   Q/E ganti umpan', 640, 380);
  ctx.fillText('Tahan SPASI untuk melempar, lepas untuk melontar', 640, 412);
  ctx.fillText('Saat STRIKE, tekan SPASI — lalu gulung sambil menjaga tali', 640, 444);
  ctx.fillText('L = log harian   •   B = toko pancing', 640, 476);
  ctx.fillStyle = '#ffcf5c';
  ctx.font = 'bold 28px sans-serif';
  ctx.fillText('Tekan ENTER untuk mulai memancing', 640, 550);
  ctx.textAlign = 'left';
}

function drawDayOver(ctx, world) {
  drawSky(ctx, world);
  drawWater(ctx, world);
  ctx.fillStyle = 'rgba(10,16,28,0.6)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  panel(ctx, 340, 110, 600, 480);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 40px sans-serif';
  ctx.fillText('🌙 HARI SELESAI', 640, 168);
  ctx.fillStyle = '#fff';
  ctx.font = '22px sans-serif';
  ctx.fillText(`Kamu menangkap ${world.caughtTotal} ikan hari ini.`, 640, 210);
  let y = 252;
  if (world.catches.length === 0) {
    ctx.fillText('Tidak ada tangkapan. Besok coba spot lain!', 640, y);
  } else {
    for (const c of world.catches) {
      ctx.fillText(`${c.name} ${c.kg.toFixed(1)} kg — ${c.value} koin (${c.spot}, ${c.time})`, 640, y);
      y += 28;
      if (y > 500) break;
    }
  }
  ctx.fillStyle = '#ffcf5c';
  ctx.font = 'bold 28px sans-serif';
  ctx.fillText(`Hasil hari ini: ${world.dayWorth} koin`, 640, 536);
  ctx.fillStyle = '#dfe9f2';
  ctx.font = '20px sans-serif';
  ctx.fillText('Tekan R untuk memancing hari berikutnya', 640, 568);
  ctx.textAlign = 'left';
}

export function render(ctx, world) {
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  if (world.screen === SCREEN_TITLE) { drawTitle(ctx, world); return; }
  if (world.screen === SCREEN_OVER) { drawDayOver(ctx, world); return; }
  drawSky(ctx, world);
  drawWater(ctx, world);
  drawAmbientFish(ctx, world);
  drawPier(ctx);
  const tip = drawAngler(ctx, world);
  drawLineAndBobber(ctx, world, tip);
  drawInterestedFish(ctx, world);
  drawHookedFish(ctx, world);
  drawHud(ctx, world);
  if (world.showLog) drawLogPanel(ctx, world);
  if (world.showShop) drawShopPanel(ctx, world);
  if (world.phase === PHASE_CAUGHT) drawCaughtCard(ctx, world);
}
