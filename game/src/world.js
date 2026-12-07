// world.js — the puzzle logic: what happens when Rani clicks a hotspot,
// or uses an inventory item on one. Every puzzle is solved FROM THE STORY:
// the cat wants fish, the key fits the cupboard, the lamp needs matches,
// the parcel needs a stamp, the conductor needs the parcel. No blind
// combine-everything-with-everything.
import { CHALK_CODE } from './config.js';
import {
  addItem, advanceBeat, hasItem, itemBlurb, removeItem, starsFor,
} from './state.js';
import { darnoHint, darnoLines, examineLine, wrongUseLine } from './dialogue.js';

/** Start a dialogue (array of lines) with a speaker name. */
export function openDialogue(state, speaker, lines) {
  state.dialogue = { speaker, lines, index: 0 };
  return state;
}

/** Advance the open dialogue one line; returns true while lines remain. */
export function advanceDialogue(state) {
  if (!state.dialogue) return false;
  state.dialogue.index += 1;
  if (state.dialogue.index >= state.dialogue.lines.length) {
    state.dialogue = null;
    return false;
  }
  return true;
}

/** Talk to Pak Darno. His lines depend on the beat; flags.talkedToDarno set. */
export function talkToDarno(state) {
  state.flags.talkedToDarno = true;
  openDialogue(state, 'Pak Darno', darnoLines(state.beat));
  return state;
}

/** Ask Darno for a hint. Counts as a hint used. */
export function askHint(state) {
  state.hintsUsed += 1;
  state.message = darnoHint(state.beat);
  state.log.push(`Hint asked (${state.hintsUsed}).`);
  return state;
}

/**
 * Click a hotspot with no item armed. Returns an event string the main loop
 * uses for sound: 'talk' | 'pickup' | 'unlock' | 'light' | 'deliver' |
 * 'examine' | 'none'.
 */
export function clickHotspot(state, hotspotId) {
  if (state.ended) { state.message = 'The train has gone. Click RESTART to try again.'; return 'none'; }
  switch (hotspotId) {
    case 'darno':
      talkToDarno(state);
      return 'talk';
    case 'cat': {
      if (state.flags.catFed) { state.message = examineLine('cat', state); return 'examine'; }
      state.message = 'The cat will not move. It keeps staring at my lunchbox…';
      return 'examine';
    }
    case 'bench': {
      if (state.flags.catFed && !state.flags.keyTaken) {
        state.flags.keyTaken = true;
        addItem(state, 'brassKey');
        advanceBeat(state, 2, 'Took the brass key from under the cat’s cushion.');
        state.message = 'A brass key! It was under the cat all along.';
        return 'pickup';
      }
      state.message = examineLine('bench', state);
      return 'examine';
    }
    case 'cupboard': {
      if (state.flags.cupboardOpen) { state.message = examineLine('cupboard', state); return 'examine'; }
      if (hasItem(state, 'brassKey')) {
        state.flags.cupboardOpen = true;
        removeItem(state, 'brassKey');
        addItem(state, 'parcel');
        addItem(state, 'matches');
        advanceBeat(state, 3, 'Opened the cupboard: parcel and matches found.');
        state.message = 'Unlocked! Inside: Bu Lastri’s parcel — and a box of matches.';
        return 'unlock';
      }
      state.message = 'Locked tight. The keyhole wears a tiny star crest — some maker’s mark. The key that fits it must carry the same crest.';
      return 'examine';
    }
    case 'lampPost': {
      if (state.flags.lampLit) { state.message = examineLine('lampPost', state); return 'examine'; }
      if (hasItem(state, 'matches')) {
        state.flags.lampLit = true;
        state.flags.codeSeen = true;
        advanceBeat(state, 4, `Lit the lantern. Chalk on the wall reads: BAGASI ${CHALK_CODE}.`);
        state.message = `The lantern flares! Chalk on the wall reads: BAGASI ${CHALK_CODE} — the parcel's compartment.`;
        return 'light';
      }
      state.message = 'The lantern is dead. I need a flame — matches, somewhere.';
      return 'examine';
    }
    case 'train': {
      if (state.flags.parcelStamped) {
        state.message = 'The train is ready. Pak Darno is waiting by the door.';
        return 'examine';
      }
      state.message = examineLine('train', state);
      return 'examine';
    }
    case 'booth':
    case 'noticeBoard':
    case 'clock':
    default:
      state.message = examineLine(hotspotId, state);
      return 'examine';
  }
}

/**
 * Use an inventory item on a hotspot. Returns an event string for sound.
 * Wrong pairings give a story-flavoured refusal, never a dead end.
 */
export function useItemOn(state, itemId, hotspotId) {
  if (state.ended) return 'none';
  // NOTE: selectedItem is NOT cleared here — main.js keeps the item armed
  // after a failed attempt and clears it only on success.
  if (itemId === 'fish' && hotspotId === 'cat') {
    state.flags.catFed = true;
    removeItem(state, 'fish');
    advanceBeat(state, 1, 'Fed the cat the fried fish. It stretched and moved off the bench.');
    state.message = 'The cat eats, purrs, and hops off the bench. Something glints underneath!';
    return 'pickup';
  }
  if (itemId === 'lunchbox' && hotspotId === 'cat') {
    removeItem(state, 'lunchbox');
    addItem(state, 'fish');
    state.message = 'I open the lunchbox and lift out the fried fish. The cat sits up at once.';
    return 'pickup';
  }
  if (itemId === 'brassKey' && hotspotId === 'cupboard') return clickHotspot(state, 'cupboard');
  if (itemId === 'matches' && hotspotId === 'lampPost') return clickHotspot(state, 'lampPost');
  if (itemId === 'punch' && hotspotId === 'parcel') return stampParcel(state);
  if (itemId === 'parcel' && hotspotId === 'darno') return deliverParcel(state);
  if (itemId === 'stampedParcel' && hotspotId === 'darno') return deliverParcel(state);
  if (itemId === 'lunchbox' && hotspotId === 'darno') {
    state.flags.wrongGift = true;
    openDialogue(state, 'Pak Darno', ['Pak Darno: "That’s your lunch, Rani — keep it. The PARCEL is what the train needs!"']);
    return 'talk';
  }
  state.message = wrongUseLine(itemId, hotspotId);
  return 'examine';
}

/** Use the parcel stamp on the parcel (inventory-to-inventory use).
 * The stamp needs the compartment letter from the chalk — the lamp's
 * information is NECESSARY, not decoration: stamping blind is refused. */
export function stampParcel(state) {
  if (!hasItem(state, 'parcel') || !hasItem(state, 'punch')) {
    state.message = 'I need the parcel and the parcel stamp together.';
    return 'examine';
  }
  if (!state.flags.codeSeen) {
    state.message = 'The stamp needs the compartment letter. Something on the station wall says which — the lantern corner is still dark.';
    return 'examine';
  }
  if (state.flags.parcelStamped) { state.message = 'Already stamped: SENJA EXPRESS · BAGASI B.'; return 'examine'; }
  state.flags.parcelStamped = true;
  removeItem(state, 'parcel');
  addItem(state, 'stampedParcel');
  advanceBeat(state, 5, 'Stamped the parcel SENJA EXPRESS · BAGASI B.');
  state.message = 'CHUNK! The parcel now reads SENJA EXPRESS · BAGASI B. The mail car will take it.';
  return 'unlock';
}

/** Hand the parcel to Pak Darno — the good ending. Darno REMEMBERS a
 * player-specific mistake: an unmarked handoff attempt is recalled
 * (not just the progress beat) when the player tries it again. */
export function deliverParcel(state) {
  if (state.ended) return 'none';
  if (!hasItem(state, 'stampedParcel')) {
    if (hasItem(state, 'parcel')) {
      if (!state.flags.triedUnstamped) {
        state.flags.triedUnstamped = true;
        openDialogue(state, 'Pak Darno', ['Pak Darno: "The mail car only takes marked parcels, Rani. The stamp is in your booth — and the wall by the lantern says which compartment."']);
      } else if (state.flags.codeSeen) {
        openDialogue(state, 'Pak Darno', ['Pak Darno: "Again with the unmarked parcel? I told you — stamp it first. Compartment B, the chalk said."']);
      } else {
        openDialogue(state, 'Pak Darno', ['Pak Darno: "Again? It still needs the correct compartment mark — and I will not guess it for you."']);
      }
      return 'talk';
    }
    openDialogue(state, 'Pak Darno', ['Pak Darno: "No parcel yet, Rani. It is in the lost-and-found cupboard."']);
    return 'talk';
  }
  removeItem(state, 'stampedParcel');
  state.flags.delivered = true;
  state.ended = true;
  state.ending = 'good';
  state.stars = starsFor(state.secondsLeft);
  advanceBeat(state, 6, `Delivered! Parcel aboard with ${Math.ceil(state.secondsLeft / 60)} minutes to spare.`);
  // Darno's departure line pays off the player's own history: corrected
  // after a refused handoff, or marked right the first time.
  const memoryLine = state.flags.triedUnstamped
    ? 'Pak Darno: "And you fixed it yourself after I turned you away once. That counts for more."'
    : 'Pak Darno: "Marked right the first time. You learn fast, Rani."';
  openDialogue(state, 'Pak Darno', [
    'Pak Darno: "Aboard! Bu Lastri gets her medicine tonight."',
    `Rani: "With ${Math.ceil(state.secondsLeft / 60)} minutes to spare, too."`,
    'Pak Darno: "That handwriting — I know it. Bu Lastri wrote it herself."',
    memoryLine,
  ]);
  return 'deliver';
}

/** Click an inventory item: select it (arm "use on"), or use it on itself.
 * Selecting shows the item's own description — reading the parcel's note
 * changes how Rani sees the booth afterwards (flags.readNote). */
export function clickInventory(state, itemId) {
  if (state.ended) return 'none';
  if (itemId === 'punch' && hasItem(state, 'parcel')) return stampParcel(state);
  if (itemId === 'parcel') state.flags.readNote = true;
  if (itemId === 'lunchbox' && !hasItem(state, 'fish')) {
    state.selectedItem = state.selectedItem === 'lunchbox' ? null : 'lunchbox';
    state.message = state.selectedItem
      ? 'Lunchbox armed — click something to use it on. (The cat looks hungry.)'
      : 'Lunchbox put away.';
    return 'examine';
  }
  state.selectedItem = state.selectedItem === itemId ? null : itemId;
  state.message = state.selectedItem
    ? itemBlurb(itemId)
    : `${itemName(itemId)} put away.`;
  return 'examine';
}

function itemName(id) {
  const names = {
    lunchbox: 'Lunchbox', fish: 'Fried Fish', punch: 'Parcel Stamp',
    brassKey: 'Brass Key', parcel: "Bu Lastri's Parcel", matches: 'Matches',
    stampedParcel: 'Stamped Parcel',
  };
  return names[id] || id;
}
