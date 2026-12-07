// state.js — the whole game state: inventory, story beats, flags, timer.
// Pure logic, no DOM: the node self-test imports this file directly.
import { BEATS, ITEMS, TIMER } from './config.js';

/** A fresh run. Inventory always starts with exactly two objects. */
export function createState() {
  return {
    beat: 0, // index into BEATS
    secondsLeft: TIMER.startSeconds,
    elapsedSeconds: 0,
    inventory: ['lunchbox', 'punch'],
    selectedItem: null, // id of the inventory item armed for "use on"
    dialogue: null, // { speaker, lines[], index } or null
    message: '', // one-line narration shown above the inventory strip
    hintsUsed: 0,
    flags: {
      catFed: false,
      keyTaken: false,
      cupboardOpen: false,
      lampLit: false,
      codeSeen: false,
      parcelStamped: false,
      delivered: false,
      talkedToDarno: false,
      wrongGift: false,
      triedUnstamped: false, // Darno remembers an unmarked handoff attempt
      readNote: false, // Rani has read the parcel's handwritten note
    },
    log: ['The last train, KA Senja 07, leaves in 12 minutes.'],
    ended: false,
    ending: null, // 'good' | 'late'
    stars: 0,
  };
}

export function beatName(state) {
  return BEATS[state.beat];
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function addItem(state, id) {
  if (!hasItem(state, id)) state.inventory.push(id);
  return state;
}

export function removeItem(state, id) {
  state.inventory = state.inventory.filter((item) => item !== id);
  if (state.selectedItem === id) state.selectedItem = null;
  return state;
}

export function itemName(id) {
  return (ITEMS[id] && ITEMS[id].name) || id;
}

export function itemBlurb(id) {
  return (ITEMS[id] && ITEMS[id].blurb) || '';
}

/** Advance the story beat (never backwards) and journal it. */
export function advanceBeat(state, beat, journalLine) {
  if (beat > state.beat) state.beat = beat;
  if (journalLine) state.log.push(journalLine);
  return state;
}

/** Tick the departure clock. Returns 'late' once when it hits zero. */
export function tickClock(state, dtSeconds) {
  if (state.ended) return null;
  state.elapsedSeconds += dtSeconds;
  state.secondsLeft = Math.max(0, TIMER.startSeconds - state.elapsedSeconds);
  if (state.secondsLeft <= 0) {
    state.ended = true;
    state.ending = 'late';
    state.stars = 0;
    advanceBeat(state, 7, 'The train left without the parcel.');
    return 'late';
  }
  return null;
}

/** Format mm:ss for the departure board. */
export function clockText(state) {
  const s = Math.ceil(state.secondsLeft);
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

/** Stars for a delivery with `secondsLeft` still on the clock. */
export function starsFor(secondsLeft) {
  if (secondsLeft >= 360) return 3;
  if (secondsLeft >= 180) return 2;
  return 1;
}

/** Current objective line for the journal panel. */
export function currentObjective(state) {
  switch (state.beat) {
    case 0: return 'Find the parcel for Bu Lastri before the train leaves.';
    case 1: return 'The cat moved! Something glints on the bench.';
    case 2: return 'Unlock the lost-and-found cupboard with the brass key.';
    case 3: return 'Light the platform lamp — the dark corner hides something.';
    case 4: return 'The chalk says BAGASI B. Stamp the parcel and hand it over.';
    case 5: return 'Give the stamped parcel to Pak Darno at the train door.';
    case 6: return 'Parcel aboard. KA Senja 07 can leave now.';
    default: return 'The train has gone.';
  }
}
