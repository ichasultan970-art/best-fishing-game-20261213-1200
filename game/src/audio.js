// Pancing Senja — audio.js
// All sound is synthesised with WebAudio: no files, no network.
// A plip when the bobber lands, a bright blip on the bite, a rising
// reel whirr while fighting, a little arpeggio when a fish lands.

export function makeAudio() {
  let ctx = null;
  function ensure() {
    if (!ctx) {
      try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone(freq, seconds, type = 'sine', gain = 0.08, when = 0) {
    const ac = ensure();
    if (!ac) return;
    const t0 = ac.currentTime + when;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(gain, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + seconds);
    osc.connect(g).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + seconds + 0.02);
  }
  return {
    plip() { tone(520, 0.12, 'sine', 0.07); tone(340, 0.1, 'sine', 0.05, 0.05); },
    bite() { tone(880, 0.09, 'square', 0.06); tone(1174, 0.12, 'square', 0.06, 0.09); },
    reelTick() { tone(190 + Math.random() * 60, 0.04, 'triangle', 0.03); },
    caught() {
      [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.18, 'triangle', 0.07, i * 0.09));
    },
    lost() { tone(220, 0.25, 'sawtooth', 0.05); tone(165, 0.3, 'sawtooth', 0.05, 0.15); },
    splash() { tone(300, 0.15, 'sine', 0.06); },
  };
}
