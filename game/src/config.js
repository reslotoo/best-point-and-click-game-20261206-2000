// config.js — every tunable constant for STASIUN SENJA, in one place.
// Canvas is fixed 1280x720 (the screenshot size); the game scales to fit.
export const VIEW = { width: 1280, height: 720 };

export const TIMER = {
  /** seconds on the clock when a run starts: the last train leaves at 0. */
  startSeconds: 12 * 60,
  /** seconds left when the "hurry" tint and faster music cue begin. */
  hurryAtSeconds: 180,
};

export const SCORE = {
  /** stars from time left at delivery: >=6 min 3 stars, >=3 min 2, else 1. */
  threeStarSeconds: 360,
  twoStarSeconds: 180,
};

/** Story beats, in order. The NPC, hints and journal all key off this. */
export const BEATS = [
  'intro',       // 0: parcel must reach the train; nothing found yet
  'catFed',      // 1: cat fed, brass key revealed on the bench
  'keyTaken',    // 2: brass key in hand
  'cupboardOpen',// 3: cupboard open, parcel + matches found
  'lampLit',     // 4: platform lamp lit, chalk code revealed
  'parcelStamped',// 5: parcel stamped SENJA EXPRESS
  'delivered',   // 6: parcel handed to Pak Darno — good ending
  'tooLate',     // 7: timer hit zero — late ending
];

export const ITEMS = {
  lunchbox: { id: 'lunchbox', name: 'Lunchbox', blurb: 'Rice, egg and a fried fish. Still warm.' },
  fish: { id: 'fish', name: 'Fried Fish', blurb: 'The cat has been eyeing this since dawn.' },
  punch: { id: 'punch', name: 'Parcel Stamp', blurb: 'A brass stamp: SENJA EXPRESS. Its compartment wheel is unset.' },
  brassKey: { id: 'brassKey', name: 'Brass Key', blurb: 'Small, warm — its bow is stamped with a tiny star crest.' },
  parcel: { id: 'parcel', name: "Bu Lastri's Parcel", blurb: 'Medicine and a knitted shawl, wrapped in brown paper. In shaky handwriting: "Untuk Bu Lastri — obatnya, sayang."' },
  matches: { id: 'matches', name: 'Matches', blurb: 'Three left. The heads are dry, thank goodness.' },
  stampedParcel: { id: 'stampedParcel', name: 'Stamped Parcel', blurb: 'SENJA EXPRESS · BAGASI B — cleared for the last train.' },
};

/** Hotspot ids and their canvas rectangles (x, y, w, h). */
export const HOTSPOTS = {
  bench: { id: 'bench', label: 'Wooden Bench', rect: [210, 470, 190, 90] },
  cat: { id: 'cat', label: 'Station Cat', rect: [275, 420, 90, 70] },
  cupboard: { id: 'cupboard', label: 'Lost-and-Found Cupboard', rect: [620, 300, 130, 180] },
  noticeBoard: { id: 'noticeBoard', label: 'Notice Board', rect: [790, 300, 120, 130] },
  booth: { id: 'booth', label: 'Ticket Booth', rect: [40, 300, 150, 180] },
  lampPost: { id: 'lampPost', label: 'Platform Lamp', rect: [520, 210, 60, 270] },
  darno: { id: 'darno', label: 'Pak Darno, Conductor', rect: [1060, 330, 90, 170] },
  train: { id: 'train', label: 'KA Senja 07', rect: [1000, 270, 280, 180] },
  clock: { id: 'clock', label: 'Station Clock', rect: [430, 180, 70, 70] },
};

/** The chalk code the lamp reveals — the parcel's compartment, BAGASI B. */
export const CHALK_CODE = 'B';
