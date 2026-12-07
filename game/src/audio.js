// audio.js — all sound is synthesized with WebAudio: no audio files, no
// network. A tiny blip per event, plus the train whistle on delivery.
let ctx = null;
let muted = false;

function ac() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

/** One short oscillator note. */
function note(freq, dur, type, gainValue, when = 0) {
  if (muted) return;
  const c = ac();
  if (!c) return;
  const t = c.currentTime + when;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  gain.gain.setValueAtTime(gainValue, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
  osc.connect(gain);
  gain.connect(c.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

/** Sound per game event (world.js return values). */
export function playEvent(event) {
  switch (event) {
    case 'talk': note(520, 0.12, 'sine', 0.08); note(660, 0.12, 'sine', 0.08, 0.1); break;
    case 'pickup': note(880, 0.1, 'triangle', 0.1); note(1174, 0.14, 'triangle', 0.1, 0.08); break;
    case 'unlock': note(392, 0.1, 'square', 0.05); note(523, 0.1, 'square', 0.05, 0.09); note(659, 0.16, 'square', 0.05, 0.18); break;
    case 'light': note(1046, 0.2, 'sine', 0.08); note(1568, 0.3, 'sine', 0.06, 0.12); break;
    case 'deliver':
      note(784, 0.35, 'sine', 0.1);
      note(1046, 0.35, 'sine', 0.1, 0.12);
      note(784, 0.35, 'sine', 0.1, 0.5); // train whistle, two blasts
      note(1046, 0.5, 'sine', 0.1, 0.62);
      break;
    case 'examine': note(330, 0.08, 'sine', 0.05); break;
    default: break;
  }
}

/** Soft tick when the clock drops under three minutes. */
export function playTick() {
  note(1200, 0.05, 'square', 0.03);
}
