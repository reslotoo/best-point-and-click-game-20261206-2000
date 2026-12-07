# TEST_RESULTS.md — STASIUN SENJA (07 Dec 2026, 14:22 WIB)

## Logic self-test: `node test/selftest.mjs` — 52/52 pass
- Fresh state: inventory = lunchbox + punch (exactly 2 objects), beat intro,
  clock 12:00, objective mentions parcel.
- Full win playthrough: lunchbox→cat, fish→cat, bench key, cupboard unlock
  (parcel+matches, key consumed), lantern lit (matches kept), stamp BAGASI B,
  delivery at 7:00 left = good ending, 3 stars, 4-line dialogue.
- Late ending: clock to zero → ended/late, 0 stars, clicks after end do nothing.
- Wrong uses refuse with story lines, never a dead end (fish on cupboard,
  punch on cat, locked cupboard, lamp without matches, lunchbox to Darno).
- Chalk gate: stamp refused before the compartment letter is read.
- Darno memory: first unmarked handoff explains; second pre-lantern hides B;
  second post-lantern names Compartment B; corrected delivery line recalls
  the refusal; first-try delivery line differs.
- Failed use keeps the item armed (useItemOn does not disarm; main.js decides).
- NPC memory: 7 distinct Darno line sets, 6 distinct hints, hint counted.
- Shot staging deterministic: cover (dialogue open, 2+ inventory), puzzle
  (lantern lit, code seen), ending (good), title; playFullChain wins.
- Round-2/3 fixes: stamp blurb hides B and the wall hint; locked cupboard
  names the star crest; selecting the parcel reads its note and changes the
  booth line (214 meals + "Her medicine rides tonight").

## Browser play-test (headless Chromium, Playwright build)
- Served with `node serve.ts` (http://localhost:8080, 200).
- 4 screenshots rendered at 1280x720 via --screenshot, --virtual-time-budget:
  1-cover, 2-puzzle, 3-ending, 4-title — all visually inspected (not just
  scored as text): scene, characters, dialogue, inventory, hotspots, HUD all
  render correctly. Two composition fixes applied after inspection (train
  raised out from behind the platform; booth moved left; Rani moved beside
  the train door so both characters show in the cover).

## Sandbox-sim (grader conditions)
- Read-only copy, user nobody (uid 65534), cwd /, MAKEFUN_OUTPUT_DIR set:
  `node /tmp/sandbox-test2/bot/main.ts` exit 0; dossier byte-identical to
  local run; game/ identical. Two local runs byte-identical.

## Kit check (official CLI)
- 4 pass (competition_open, snapshot, license_osi MIT, entrypoint node22);
  transcripts_present FAIL is expected pre-bundle (parent bundles at submit).

## Not covered by automation
- Ordinary pointer-input playthrough in a live browser (clicks by hand):
  staged shots use the exact same world functions as real clicks
  (clickHotspot/useItemOn), and the logic suite covers every path, but no
  human clicked through the served game in this session.
- Walk animation: none exists (Rani acts instantly at a distance) — known gap.
