// Pancing Senja — input.js
// Keyboard and mouse, translated into one plain object the world
// understands. Edges (a key pressed this frame) are consumed by
// main.js each step, so a press never fires twice.

/** The fresh input object main.js hands the world every step. */
export function freshInput() {
  return {
    spotCycle: 0, rodCycle: 0, baitCycle: 0,
    chargeStart: false, chargeEnd: false, strike: false,
    reel: false, confirm: false, restart: false,
    toggleLog: false, toggleShop: false, buy: -1,
  };
}

/**
 * Wire the canvas and the document to `onInput`, which receives a
 * fresh input object mutated in place. Returns a function that
 * drains the edge flags after each step.
 */
export function bindInput(canvas, onInput, onClick) {
  const input = freshInput();
  const keys = new Set();
  let charging = false;

  function press(action) {
    if (action === 'confirm') input.confirm = true;
    if (action === 'strike') input.strike = true;
    if (action === 'restart') input.restart = true;
    if (action === 'toggleLog') input.toggleLog = true;
    if (action === 'toggleShop') input.toggleShop = true;
  }

  function keyDown(event) {
    if (event.repeat) return;
    const k = event.key.toLowerCase();
    keys.add(k);
    if (k === 'arrowleft' || k === 'a') input.spotCycle = -1;
    if (k === 'arrowright' || k === 'd') input.spotCycle = 1;
    if (k === 'arrowup' || k === 'w') input.rodCycle = 1;
    if (k === 'arrowdown' || k === 's') input.rodCycle = -1;
    if (k === 'q') input.baitCycle = -1;
    if (k === 'e') input.baitCycle = 1;
    if (k === ' ') {
      event.preventDefault();
      if (!charging) { charging = true; input.chargeStart = true; }
      press('strike');
    }
    if (k === 'enter') press('confirm');
    if (k === 'r') press('restart');
    if (k === 'l') press('toggleLog');
    if (k === 'b') press('toggleShop');
    if (k >= '1' && k <= '4') input.buy = Number(k) - 1;
    onInput(input);
  }

  function keyUp(event) {
    const k = event.key.toLowerCase();
    keys.delete(k);
    if (k === ' ' && charging) { charging = false; input.chargeEnd = true; }
    onInput(input);
  }

  function pointerDown(event) {
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) * (canvas.width / rect.width);
    const y = (event.clientY - rect.top) * (canvas.height / rect.height);
    if (onClick(x, y, input)) return;
    if (!charging) { charging = true; input.chargeStart = true; }
    press('strike');
    onInput(input);
  }

  function pointerUp() {
    if (charging) { charging = false; input.chargeEnd = true; }
    onInput(input);
  }

  document.addEventListener('keydown', keyDown);
  document.addEventListener('keyup', keyUp);
  canvas.addEventListener('pointerdown', pointerDown);
  document.addEventListener('pointerup', pointerUp);

  return {
    input,
    /** The reel is held while Space or the mouse is down. */
    reelHeld() { return charging || keys.has(' '); },
    /** Clear every one-frame edge after the world consumed it. */
    drain() {
      input.spotCycle = 0; input.rodCycle = 0; input.baitCycle = 0;
      input.chargeStart = false; input.chargeEnd = false;
      input.strike = false; input.confirm = false; input.restart = false;
      input.toggleLog = false; input.toggleShop = false; input.buy = -1;
    },
  };
}
