// dialogue.js — every line Pak Darno and Rani say, keyed by story beat.
// Darno REMEMBERS what Rani has done: his lines, and his hints, change at
// every beat. Hints cost nothing but are counted (they lower the star text).
import { BEATS } from './config.js';

/** Darno's greeting when Rani talks to him, by beat. */
export function darnoLines(beat) {
  switch (BEATS[beat]) {
    case 'intro':
      return [
        'Pak Darno: "Rani! Bu Lastri\u2019s parcel is still in the lost-and-found cupboard, and KA Senja 07 leaves in twelve minutes."',
        'Pak Darno: "The cupboard key? Gone walkabout again. That orange cat guards the bench like it owns the station."',
        'Rani: "Twelve minutes. I can do this. I HAVE done this before."',
      ];
    case 'catFed':
      return [
        'Pak Darno: "Ha! The cat finally moved. Something shiny on the bench, see it?"',
        'Rani: "A brass key. Of course it was under the cat."',
      ];
    case 'keyTaken':
      return [
        'Pak Darno: "A brass key. Everything brass in this station was fitted the same year it opened — cupboard included."',
        'Rani: "Then the cupboard is where this key belongs. Brass fits brass."',
      ];
    case 'cupboardOpen':
      return [
        'Pak Darno: "You found it! But the platform lantern is dead, and the far corner is pitch black. I filled its kerosene tank yesterday — it only needs a match."',
        'Rani: "Matches were in the cupboard too. Light the lantern, read the wall."',
      ];
    case 'lampLit':
      return [
        'Pak Darno: "BAGASI B — compartment B. Stamp the parcel with your stamp so the mail car takes it."',
      ];
    case 'parcelStamped':
      return [
        'Pak Darno: "Stamped and ready! Hand it here and I\u2019ll put it on the train myself."',
      ];
    case 'delivered':
      return [
        'Pak Darno: "Aboard! Bu Lastri gets her medicine tonight. You\u2019re a proper station keeper, Rani."',
        'Pak Darno: "Bu Lastri wrote that note herself, you know. She will be waiting at the other end."',
      ];
    default:
      return ['Pak Darno: "The train has gone, Rani. Tomorrow\u2019s train leaves at dawn."'];
  }
}

/** Contextual hint from Darno — one per beat, counted in state.hintsUsed. */
export function darnoHint(beat) {
  switch (BEATS[beat]) {
    case 'intro': return 'Hint — the cat has been staring at your lunchbox all morning. Cats trade for fish.';
    case 'catFed': return 'Hint — take the shiny thing the cat was sitting on.';
    case 'keyTaken': return 'Hint — the brass key fits the cupboard beside the notice board.';
    case 'cupboardOpen': return 'Hint — the lantern’s tank is full; it only needs a flame. The matches are yours now.';
    case 'lampLit': return 'Hint — stamp the parcel with your stamp, then bring it to me. Compartment B, the chalk said.';
    case 'parcelStamped': return 'Hint — I am standing by the train door. Hand me the parcel.';
    default: return 'Hint — nothing left to do but watch the sunset.';
  }
}

/** Rani's one-line reaction when she examines a hotspot. */
export function examineLine(hotspotId, state) {
  switch (hotspotId) {
    case 'bench': return state.flags.catFed
      ? 'The bench is warm where the cat slept. A key-shaped dent in the cushion.'
      : 'The station cat is asleep on the bench, curled exactly over something shiny.';
    case 'cat': return state.flags.catFed
      ? 'The cat is washing its paws, very pleased with itself.'
      : 'An orange tabby. It opens one eye at my lunchbox and purrs hopefully.';
    case 'cupboard': return state.flags.cupboardOpen
      ? 'The lost-and-found cupboard: umbrellas, one shoe, and now one less parcel.'
      : 'Locked. A brass plate reads LOST AND FOUND — the keyhole wears a tiny star crest.';
    case 'noticeBoard': return 'Timetables, a lost-dog poster, and a chalk note: "LAMP OUT — use matches. -D."';
    case 'booth': return state.flags.readNote
      ? 'My ticket booth. Bu Lastri used to bring me fried bananas here, every Sunday — she fed this whole station. Her tally on the booth wall says 214 meals; she counted every one. Her medicine rides tonight, or it rides never.'
      : 'My ticket booth. Stamps, tickets, and a radio that only plays dangdut. Bu Lastri used to bring me fried bananas here, every Sunday.';
    case 'lampPost': return state.flags.lampLit
      ? 'The lantern burns warm and steady. In its light the wall reads: BAGASI B.'
      : 'The platform lantern is cold and dark — kerosene tank full, wick trimmed, but no flame. The corner behind it is pitch black.';
    case 'darno': return 'Pak Darno, conductor of KA Senja 07 for thirty-one years. He never hurries — except today.';
    case 'train': return state.ended
      ? 'KA Senja 07, gone down the line with its lights on.'
      : 'KA Senja 07, hissing softly, ready to leave the moment the parcel is aboard.';
    case 'clock': return `The station clock says the train leaves in ${Math.ceil(state.secondsLeft / 60)} minutes. It never lies.`;
    default: return 'Just the station, breathing in the dusk.';
  }
}

/** Rani's line when an item is used on the wrong target. */
export function wrongUseLine(itemId, hotspotId) {
  if (itemId === 'fish' && hotspotId !== 'cat') return 'The fish is for the cat, not for that.';
  if (itemId === 'brassKey' && hotspotId !== 'cupboard') return 'The brass key only fits one lock in this station.';
  if (itemId === 'matches' && hotspotId !== 'lampPost') return 'I should save the matches for the lamp.';
  if (itemId === 'punch' && hotspotId !== 'parcel') return 'The stamp marks parcels, not scenery.';
  if (itemId === 'lunchbox') return 'My lunch. The cat wants the fish inside, not the box.';
  return 'That does not work here.';
}
