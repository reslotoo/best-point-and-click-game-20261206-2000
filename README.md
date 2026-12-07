[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/reslotoo/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/reslotoo/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

# STASIUN SENJA — The Last Parcel

A complete, original point-and-click mystery that plays offline in a desktop
browser from static files. Rani, keeper of a small-town station at dusk, has
twelve minutes to get Bu Lastri's parcel onto the last train, KA Senja 07 —
before it leaves without it.

## How to play

Open `game/index.html` in desktop Chrome (or `node serve.ts`, then
http://localhost:8080). Click hotspots to look, talk and use things; click an
inventory item, then click the world to use it on something. `H` asks Pak
Darno for a hint, `R` restarts, `Esc` puts an item away.

## The puzzle chain (story-driven, no blind combining)

1. The station cat guards the bench — and the lunchbox holds a fried fish.
2. Under the cat: a brass key for the lost-and-found cupboard.
3. Inside the cupboard: the parcel, and a box of matches.
4. The platform lantern is dead (kerosene tank full, wick trimmed) — light it
   to read the chalk: **BAGASI B**, the parcel's compartment.
5. Stamp the parcel **SENJA EXPRESS · BAGASI B** with the parcel stamp —
   the stamp refuses until the compartment letter is known, so the chalk
   information is necessary, not decoration.
6. Hand it to Pak Darno at the train door before the clock hits zero. Hand
   him an unmarked parcel and he explains the rule — try it twice and he
   remembers telling you.

## Systems

- **12-minute departure countdown** with 2 outcomes (delivered, rated 1–3
  stars by time left / too late) and a short epilogue. The clock pauses
  during dialogue and while the window has no focus, so reading never
  punishes the player.
- **An NPC who remembers**: Pak Darno's dialogue and hints change at every
  story beat (7 states) — and he remembers a player-specific mistake: an
  unmarked handoff attempt is recalled when tried again.
- **Objective journal** ("Catatan Rani") and contextual hints (counted).
- **Synthesized sound** (WebAudio, no audio files): clicks, unlocks, the
  train whistle on delivery.
- **Deterministic screenshots**: `?shot=cover|puzzle|ending|title` replays
  the real rules forward from a fresh state — every screenshot is a real
  render of the game's own code.

## Layout

- `game/index.html` — the page; `game/src/main.js` — loop + screens
- `game/src/config.js` — constants; `game/src/state.js` — state + clock
- `game/src/world.js` — puzzle logic; `game/src/dialogue.js` — NPC lines
- `game/src/paint.js` — all art, drawn in code; `game/src/input.js` — pointer/keyboard
- `game/src/audio.js` — synthesized sound; `game/src/shots.js` — screenshot staging
- `main.ts` — hands the game in (Node 22, stdlib only); `test/selftest.mjs` — 52 logic checks

## Self-test

`node test/selftest.mjs` — 52/52 pass: full winning playthrough, late
ending, wrong-use refusals, the chalk gate (no stamp before the compartment
letter is read), Darno remembering an unmarked handoff, NPC memory per beat,
deterministic shot staging.

SPDX-License-Identifier: MIT
