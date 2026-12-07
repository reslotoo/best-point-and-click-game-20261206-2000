// main.js — game loop, screens (title / play / ending), click routing and
// the deterministic ?shot= staging used for screenshots. Boots straight
// into the playable scene (auto-start: the title is an overlay, not a gate).
import { VIEW } from './config.js';
import { advanceDialogue, askHint, clickHotspot, clickInventory, useItemOn } from './world.js';
import { createState, tickClock } from './state.js';
import { paintScene } from './paint.js';
import { playEvent, playTick } from './audio.js';
import {
  cursorFor, hintButtonAt, hotspotAt, inventorySlotAt, keyAction, restartButtonAt, verbFor,
} from './input.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

let state = createState();
let hover = { x: -1, y: -1, hotspot: null, slot: -1 };
let screen = 'title'; // 'title' | 'play'
let lastTick = performance.now();
let lastWholeSecond = state.secondsLeft;
let windowPaused = false; // the clock stops while the window has no focus
window.addEventListener('blur', () => { windowPaused = true; });
window.addEventListener('focus', () => { windowPaused = false; lastTick = performance.now(); });

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) {
  // Screenshot mode: stage a deterministic scene, freeze the clock.
  const staged = stageShot(shot, state);
  screen = staged.screen;
  state = staged.state;
  state.secondsLeft = staged.frozenClock;
  state.elapsedSeconds = 720 - staged.frozenClock;
  state.message = staged.message;
  state.dialogue = staged.dialogue;
}

function toCanvas(e) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((e.clientX - rect.left) / rect.width) * VIEW.width,
    y: ((e.clientY - rect.top) / rect.height) * VIEW.height,
  };
}

function updateHover(p) {
  hover = {
    x: p.x, y: p.y,
    hotspot: hotspotAt(p.x, p.y),
    slot: inventorySlotAt(state, p.x, p.y),
  };
  canvas.style.cursor = screen === 'play' ? cursorFor(state, p.x, p.y) : 'pointer';
}

canvas.addEventListener('pointermove', (e) => updateHover(toCanvas(e)));

canvas.addEventListener('click', (e) => {
  const p = toCanvas(e);
  if (screen === 'title') {
    screen = 'play';
    state.message = 'Twelve minutes. Find the parcel, stamp it, get it on the train.';
    playEvent('talk');
    return;
  }
  if (state.dialogue) {
    advanceDialogue(state);
    return;
  }
  if (state.ended) {
    if (restartButtonAt(p.x, p.y)) restart();
    return;
  }
  if (hintButtonAt(p.x, p.y)) {
    askHint(state);
    playEvent('talk');
    return;
  }
  const slot = inventorySlotAt(state, p.x, p.y);
  if (slot >= 0) {
    const itemId = state.inventory[slot];
    const ev = clickInventory(state, itemId);
    playEvent(ev);
    return;
  }
  const hot = hotspotAt(p.x, p.y);
  if (hot) {
    if (state.selectedItem) {
      // A failed use keeps the item armed; a successful one puts it away.
      const armed = state.selectedItem;
      const ev = useItemOn(state, armed, hot);
      state.selectedItem = ev === 'examine' ? armed : null;
      playEvent(ev);
    } else {
      const ev = clickHotspot(state, hot);
      playEvent(ev);
    }
  }
});

document.addEventListener('keydown', (e) => {
  const action = keyAction(e.key);
  if (!action) return;
  if (action === 'advance' && state.dialogue) advanceDialogue(state);
  if (action === 'cancel') state.selectedItem = null;
  if (action === 'hint' && screen === 'play' && !state.ended) { askHint(state); playEvent('talk'); }
  if (action === 'restart') restart();
});

function restart() {
  state = createState();
  screen = 'play';
  lastWholeSecond = state.secondsLeft;
  lastTick = performance.now();
}

function frame(now) {
  const dt = Math.min(0.1, (now - lastTick) / 1000);
  lastTick = now;
  if (screen === 'play' && !shot && !state.ended && !state.dialogue && !windowPaused && !document.hidden) {
    const late = tickClock(state, dt);
    if (late) playEvent('examine');
    const whole = Math.ceil(state.secondsLeft);
    if (whole !== lastWholeSecond) {
      lastWholeSecond = whole;
      if (state.secondsLeft <= 180 && state.secondsLeft > 0) playTick();
    }
  }
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  paintScene(ctx, state, hover);
  if (screen === 'title') paintTitle(ctx);
  // Cursor verb label.
  if (screen === 'play' && !state.dialogue && hover.hotspot) {
    const verb = verbFor(state, hover.x, hover.y);
    if (verb) {
      ctx.font = 'bold 13px Georgia, serif';
      const w = ctx.measureText(verb).width + 16;
      ctx.fillStyle = 'rgba(20, 18, 36, 0.9)';
      ctx.beginPath();
      ctx.roundRect(Math.min(hover.x + 14, VIEW.width - w - 8), hover.y + 14, w, 24, 6);
      ctx.fill();
      ctx.fillStyle = '#ffd94a';
      ctx.textAlign = 'left';
      ctx.fillText(verb, Math.min(hover.x + 22, VIEW.width - w), hover.y + 31);
    }
  }
  statusEl.textContent = state.ended
    ? (state.ending === 'good' ? 'Parcel delivered. The train can leave.' : 'The train has left without the parcel.')
    : `KA Senja 07 departs in ${Math.ceil(state.secondsLeft / 60)} minutes. ${state.message}`;
  requestAnimationFrame(frame);
}

function paintTitle(ctx) {
  ctx.fillStyle = 'rgba(16, 12, 32, 0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = '#ffd94a';
  ctx.font = 'bold 64px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('STASIUN SENJA', VIEW.width / 2, 250);
  ctx.fillStyle = '#fff';
  ctx.font = 'italic 24px Georgia, serif';
  ctx.fillText('The Last Parcel', VIEW.width / 2, 296);
  ctx.font = '17px Georgia, serif';
  ctx.fillText('A point-and-click mystery at a small-town station, at dusk.', VIEW.width / 2, 340);
  ctx.fillText('Bu Lastri’s parcel must catch KA Senja 07 — twelve minutes from now.', VIEW.width / 2, 368);
  ctx.fillStyle = '#ffd94a';
  ctx.beginPath();
  ctx.roundRect(VIEW.width / 2 - 130, 410, 260, 56, 10);
  ctx.fill();
  ctx.fillStyle = '#2e2a4a';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('▶  BEGIN THE SHIFT', VIEW.width / 2, 446);
  ctx.fillStyle = '#e8d9b0';
  ctx.font = '14px Georgia, serif';
  ctx.fillText('Click hotspots to look, talk and use things · H asks Pak Darno for a hint · R restarts', VIEW.width / 2, 510);
}

// Expose a tiny handle for the self-test harness and shot staging.
window.__stasiunSenja = { getState: () => state, restart };
requestAnimationFrame(frame);
