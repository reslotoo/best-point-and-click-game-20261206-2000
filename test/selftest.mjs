// test/selftest.mjs — headless logic self-test (no browser, no DOM):
// full winning playthrough, the late ending, wrong-use refusals, NPC memory
// and the deterministic shot staging. Run: node test/selftest.mjs
import { createState, tickClock, currentObjective, clockText, addItem, itemBlurb } from '../game/src/state.js';
import {
  clickHotspot, useItemOn, stampParcel, askHint, advanceDialogue, clickInventory,
} from '../game/src/world.js';
import { darnoLines, darnoHint } from '../game/src/dialogue.js';
import { playFullChain, stageShot, feedCat, takeKey, openCupboard, lightLamp } from '../game/src/shots.js';

let pass = 0;
let fail = 0;
function check(name, cond, extra = '') {
  if (cond) { pass += 1; console.log(`ok   ${name}`); }
  else { fail += 1; console.log(`FAIL ${name} ${extra}`); }
}

// ---- 1. Fresh state: inventory holds exactly two objects. ----
{
  const s = createState();
  check('fresh inventory = lunchbox + punch', s.inventory.join(',') === 'lunchbox,punch', s.inventory.join(','));
  check('fresh beat = intro', s.beat === 0);
  check('clock starts at 12:00', clockText(s) === '12:00', clockText(s));
  check('objective mentions parcel', currentObjective(s).includes('parcel'));
}

// ---- 2. Full winning playthrough, step by step. ----
{
  const s = createState();
  let ev = useItemOn(s, 'lunchbox', 'cat');
  check('lunchbox on cat opens it, fish out', s.inventory.includes('fish'), s.inventory.join(','));
  ev = useItemOn(s, 'fish', 'cat');
  check('fish feeds cat, beat=catFed', s.beat === 1 && s.flags.catFed, `beat=${s.beat}`);
  ev = clickHotspot(s, 'bench');
  check('bench gives brass key', s.inventory.includes('brassKey') && s.beat === 2, `beat=${s.beat}`);
  ev = clickHotspot(s, 'cupboard');
  check('key unlocks cupboard, parcel+matches', s.inventory.includes('parcel') && s.inventory.includes('matches') && s.beat === 3);
  check('key consumed', !s.inventory.includes('brassKey'));
  ev = clickHotspot(s, 'lampPost');
  check('matches light lantern, code seen, matches kept', s.flags.lampLit && s.flags.codeSeen && s.beat === 4 && s.inventory.includes('matches') && !s.inventory.includes('lamp'));
  ev = stampParcel(s);
  check('stamp marks parcel BAGASI B', s.inventory.includes('stampedParcel') && s.beat === 5, s.inventory.join(','));
  tickClock(s, 300); // 5 minutes pass
  ev = useItemOn(s, 'stampedParcel', 'darno');
  check('delivery ends game good, 3 stars at 7:00 left', s.ended && s.ending === 'good' && s.stars === 3, `ending=${s.ending} stars=${s.stars} left=${s.secondsLeft}`);
  check('dialogue opens on delivery', s.dialogue !== null && s.dialogue.lines.length === 4);
  check('first-try delivery line differs from corrected line', s.dialogue.lines[3].includes('first time'));
}

// ---- 3. Late ending: clock hits zero. ----
{
  const s = createState();
  const late = tickClock(s, 720);
  check('timeout ends game late', late === 'late' && s.ended && s.ending === 'late' && s.stars === 0);
  const ev = clickHotspot(s, 'bench');
  check('clicks after end do nothing', ev === 'none');
}

// ---- 4. Wrong uses refuse with story lines, never a dead end. ----
{
  const s = createState();
  useItemOn(s, 'fish', 'cupboard');
  check('fish on cupboard refused, cat still hungry', !s.flags.catFed && s.message.includes('fish'));
  useItemOn(s, 'punch', 'cat');
  check('punch on cat refused', s.message.includes('stamp'));
  clickHotspot(s, 'cupboard');
  check('cupboard locked without key', !s.flags.cupboardOpen && s.message.includes('Locked'));
  clickHotspot(s, 'lampPost');
  check('lamp needs matches', !s.flags.lampLit && s.message.includes('matches'));
  useItemOn(s, 'lunchbox', 'darno');
  check('wrong gift: Darno refuses lunch, flags it', s.flags.wrongGift && s.dialogue !== null);
  advanceDialogue(s);
  check('dialogue advances and closes', s.dialogue === null);
}

// ---- 4b. The chalk gate: stamping needs the compartment letter. ----
{
  const s = createState();
  addItem(s, 'parcel');
  const ev = stampParcel(s);
  check('stamp refused before the chalk is read', ev === 'examine' && !s.flags.parcelStamped && s.message.includes('compartment'));
  // Darno remembers an unmarked handoff attempt — and reveals nothing
  // about B before the lantern is lit.
  useItemOn(s, 'parcel', 'darno');
  check('first unmarked handoff: Darno explains', s.flags.triedUnstamped && s.dialogue.lines[0].includes('marked parcels'));
  advanceDialogue(s);
  useItemOn(s, 'parcel', 'darno');
  check('second unmarked handoff pre-lantern hides B', s.dialogue.lines[0].includes('correct compartment mark') && !s.dialogue.lines[0].includes('Compartment B'));
  advanceDialogue(s);
}

// ---- 4c. A failed use keeps the item armed (main.js restores it). ----
{
  const s = createState();
  s.selectedItem = 'fish';
  const ev = useItemOn(s, 'fish', 'cupboard');
  check('failed use returns examine', ev === 'examine');
  check('useItemOn itself does not disarm (main.js decides)', s.selectedItem === 'fish');
}

// ---- 4d. Round-2 fixes: no early spoilers, crest logic, re-read payoff. ----
{
  // The stamp must not reveal the compartment before the chalk is read.
  check('stamp blurb hides the compartment letter', !itemBlurb('punch').includes('BAGASI B') && itemBlurb('punch').includes('unset') && !itemBlurb('punch').includes('station wall'));
  // After the lantern, the same repeat names B.
  const t = createState();
  feedCat(t); takeKey(t); openCupboard(t); lightLamp(t);
  useItemOn(t, 'parcel', 'darno');
  advanceDialogue(t);
  useItemOn(t, 'parcel', 'darno');
  check('repeat refusal post-lantern names B', t.dialogue.lines[0].includes('Compartment B'));
  advanceDialogue(t);
  // The cupboard's locked message names the crest.
  const u = createState();
  clickHotspot(u, 'cupboard');
  check('locked cupboard names the star crest', u.message.includes('star crest'));
  // Reading the parcel note changes the booth line.
  const v = createState();
  clickHotspot(v, 'booth');
  check('booth line before note is the plain memory', v.message.includes('fried bananas') && !v.message.includes('rides tonight'));
  addItem(v, 'parcel');
  clickInventory(v, 'parcel');
  check('selecting the parcel reads its note', v.flags.readNote && v.message.includes('Untuk Bu Lastri'));
  clickHotspot(v, 'booth');
  check('booth line after note connects kindness and urgency', v.message.includes('Her medicine rides tonight') && v.message.includes('214 meals'));
  // A corrected delivery is remembered at departure.
  const w = createState();
  feedCat(w); takeKey(w); openCupboard(w); lightLamp(w);
  useItemOn(w, 'parcel', 'darno'); // refused once, flag set
  advanceDialogue(w);
  stampParcel(w);
  useItemOn(w, 'stampedParcel', 'darno');
  check('corrected delivery line recalls the refusal', w.dialogue.lines[3].includes('turned you away once'));
}

// ---- 5. NPC memory: Darno's lines + hints change per beat. ----
{
  const seen = new Set();
  for (let b = 0; b <= 6; b += 1) {
    const lines = darnoLines(b).join(' ');
    check(`darno beat ${b} has lines`, lines.length > 20);
    seen.add(lines);
  }
  check('darno lines differ across beats', seen.size === 7, `distinct=${seen.size}`);
  check('hints differ per beat', new Set([0, 1, 2, 3, 4, 5].map(darnoHint)).size === 6);
  const s = createState();
  askHint(s);
  check('hint counted', s.hintsUsed === 1 && s.message.startsWith('Hint'));
}

// ---- 6. Shot staging is deterministic and complete. ----
{
  for (const name of ['cover', 'puzzle', 'ending', 'title']) {
    const staged = stageShot(name, createState());
    check(`shot ${name} stages`, staged.state && staged.screen && typeof staged.frozenClock === 'number');
  }
  const cover = stageShot('cover', createState());
  check('cover: dialogue open, 2+ inventory', cover.state.dialogue !== null && cover.state.inventory.length >= 2, cover.state.inventory.join(','));
  const puzzle = stageShot('puzzle', createState());
  check('puzzle: lamp lit, code seen', puzzle.state.flags.lampLit && puzzle.state.flags.codeSeen);
  const ending = stageShot('ending', createState());
  check('ending: good ending staged', ending.state.ended && ending.state.ending === 'good');
  const full = playFullChain(createState());
  check('playFullChain wins', full.ended && full.ending === 'good' && full.stars === 3);
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
