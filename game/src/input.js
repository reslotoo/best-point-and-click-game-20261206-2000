// input.js — mouse + keyboard: hover hit-testing, the cursor that answers
// back, and click routing (hotspot / inventory slot / hint / dialogue / restart).
import { HOTSPOTS } from './config.js';

/** Which hotspot (if any) contains canvas point (x, y)? */
export function hotspotAt(x, y) {
  for (const id of Object.keys(HOTSPOTS)) {
    const [hx, hy, hw, hh] = HOTSPOTS[id].rect;
    if (x >= hx && x <= hx + hw && y >= hy && y <= hy + hh) return id;
  }
  return null;
}

/** Which inventory slot (if any) contains canvas point (x, y)? */
export function inventorySlotAt(state, x, y) {
  if (y < 648 || y > 712) return -1;
  for (let i = 0; i < state.inventory.length; i += 1) {
    const sx = 300 + i * 92;
    if (x >= sx && x <= sx + 80) return i;
  }
  return -1;
}

export function hintButtonAt(x, y) {
  return x >= 1120 && x <= 1260 && y >= 656 && y <= 704;
}

export function restartButtonAt(x, y) {
  return x >= 550 && x <= 730 && y >= 500 && y <= 552;
}

/** Cursor label for a canvas point: what clicking here will do. */
export function cursorFor(state, x, y) {
  if (state.dialogue) return 'pointer';
  if (state.ended && restartButtonAt(x, y)) return 'pointer';
  if (hintButtonAt(x, y)) return 'pointer';
  const slot = inventorySlotAt(state, x, y);
  if (slot >= 0) return 'pointer';
  const hot = hotspotAt(x, y);
  if (!hot) return 'default';
  if (state.selectedItem) return 'pointer';
  const verbs = {
    bench: 'Look', cat: 'Talk', cupboard: 'Open', noticeBoard: 'Read',
    booth: 'Look', lampPost: 'Light', darno: 'Talk', train: 'Look', clock: 'Look',
  };
  return verbs[hot] || 'Look';
}

/** Verb text shown beside the cursor hotspot: target-specific, naming both
 * the held item and what it will do to this target. */
export function verbFor(state, x, y) {
  const hot = hotspotAt(x, y);
  if (!hot) return null;
  if (state.selectedItem) {
    const specific = {
      'fish|cat': 'Give fish to cat',
      'lunchbox|cat': 'Open lunchbox for cat',
      'brassKey|cupboard': 'Unlock cupboard with brass key',
      'matches|lampPost': 'Light lantern with matches',
      'parcel|darno': 'Give parcel to Darno',
      'stampedParcel|darno': 'Give stamped parcel to Darno',
      'lunchbox|darno': 'Offer lunch to Darno',
    };
    const key = `${state.selectedItem}|${hot}`;
    if (specific[key]) return specific[key];
    return `Use ${state.selectedItem} on ${HOTSPOTS[hot].label}`;
  }
  const verbs = {
    bench: 'Look at bench', cat: 'Pet the cat', cupboard: 'Open cupboard',
    noticeBoard: 'Read board', booth: 'Look at booth', lampPost: 'Light lantern',
    darno: 'Talk to Darno', train: 'Look at train', clock: 'Check the clock',
  };
  return verbs[hot] || 'Look';
}

/** Keyboard: H asks Darno, Esc cancels the armed item, R restarts, Space/Enter advances dialogue. */
export function keyAction(key) {
  const k = key.toLowerCase();
  if (k === 'h') return 'hint';
  if (k === 'escape') return 'cancel';
  if (k === 'r') return 'restart';
  if (k === ' ' || k === 'enter') return 'advance';
  return null;
}
