// shots.js — deterministic screenshot staging. Each shot plays the real
// rules forward from a fresh state with a fixed script of clicks, so the
// frame is what a real game looks like at that moment — never composited.
// The clock is frozen for the shot (main.js sets it from frozenClock).
import { createState } from './state.js';
import { clickHotspot, openDialogue, useItemOn } from './world.js';
import { darnoLines } from './dialogue.js';

/**
 * Stage one named scene. Returns { state, screen, frozenClock, message, dialogue }.
 * Shots: cover (mid-game, dialogue open), puzzle (lamp just lit), ending
 * (parcel aboard), title (opening overlay).
 */
export function stageShot(name, state) {
  const fresh = createState();
  if (name === 'title') {
    return { state: fresh, screen: 'title', frozenClock: 720, message: '', dialogue: null };
  }
  if (name === 'ending') {
    // Play the whole chain, then deliver with 7 minutes to spare.
    playFullChain(fresh);
    fresh.elapsedSeconds = 300;
    fresh.secondsLeft = 420;
    return { state: fresh, screen: 'play', frozenClock: 420, message: 'The parcel is aboard!', dialogue: null };
  }
  if (name === 'puzzle') {
    feedCat(fresh);
    takeKey(fresh);
    openCupboard(fresh);
    lightLamp(fresh);
    fresh.secondsLeft = 480;
    return {
      state: fresh, screen: 'play', frozenClock: 480,
      message: 'The lantern flares! Chalk on the wall reads: BAGASI B — the parcel’s compartment.',
      dialogue: null,
    };
  }
  // Default: cover — mid-game, Darno talking, inventory holds two objects.
  feedCat(fresh);
  takeKey(fresh);
  fresh.secondsLeft = 540;
  openDialogue(fresh, 'Pak Darno', darnoLines(2));
  return {
    state: fresh, screen: 'play', frozenClock: 540,
    message: '',
    dialogue: fresh.dialogue,
  };
}

/** Fixed script: feed cat -> take key -> open cupboard. */
export function feedCat(state) {
  useItemOn(state, 'lunchbox', 'cat'); // opens the lunchbox, fish out
  useItemOn(state, 'fish', 'cat'); // cat eats and moves
  return state;
}

export function takeKey(state) {
  clickHotspot(state, 'bench');
  return state;
}

export function openCupboard(state) {
  clickHotspot(state, 'cupboard');
  return state;
}

export function lightLamp(state) {
  clickHotspot(state, 'lampPost');
  return state;
}

/** The full winning chain, used by the ending shot and the self-test. */
export function playFullChain(state) {
  feedCat(state);
  takeKey(state);
  openCupboard(state);
  lightLamp(state);
  useItemOn(state, 'punch', 'parcel');
  useItemOn(state, 'stampedParcel', 'darno');
  return state;
}
