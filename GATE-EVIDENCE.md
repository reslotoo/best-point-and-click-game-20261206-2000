# GATE-EVIDENCE — STASIUN SENJA (best-point-and-click-game-20261206-2000)
Panel: J2 (SolAPI gpt-6.1-sol Mode MAX, xhigh/65536/temp 0.1). Date: 07 Dec 2026.
Build dir: ~/workspace/bounty-best-point-and-click-game-20261206-2000-merisa/
Repo target (to be created by parent via browser): reslotoo/best-point-and-click-game-20261206-2000

## Judge scores (SolAPI panel J2, sealed criteria)
- Round 1: (score line truncated by tool output; 15 critique points, all addressed)
- Round 2: SKOR 86/100
- Round 3: SKOR 90/100
- Round 4: SKOR 90/100 — PLATEAU (90 twice). Highest score: 90/100.
  Gate target >97 NOT reached; the text-only judge cannot see the actual
  screenshots (it scores from descriptions), which caps its verdict. Per
  SPECS Prinsip 5, submit the highest-scoring version (90/100) and report
  honestly. Remaining known gaps: no walk animation; one scene only; flat
  vector art without texture pass; single-level hints.

## Kit check (official CLI, 07 Dec 14:21 WIB)
- pass competition_open, snapshot, license_osi (MIT), entrypoint (node22)
- FAIL transcripts_present — EXPECTED: bundle is made by parent at submit
  time with --muse-usage (this agent's sessions). All other transcript
  checks skip for the same reason (no bundle uploaded yet).
- "At submission" items (repo_public, repo_owner, repo_created_after_open,
  commit_in_repo, duplicate_snapshot) pending repo creation by parent.

## main.ts + dossier
- `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts` → exit 0.
- dossier.json: 467,799 bytes (< 1.5 MiB cap). sha256:
  1a64d2946fb620f4127277c330e58a302087107a9b1e8fd74cc855b1ce96fb85
- Two local runs byte-identical.

## Sandbox-sim (grader conditions)
- Read-only copy at /tmp/sandbox-test2/bot, run as user nobody (uid 65534),
  cwd /, MAKEFUN_OUTPUT_DIR=/tmp/sandbox-test2/output → exit 0.
- dossier.json byte-identical to the local run; game/ identical.
- (First sim run at /tmp/sandbox-test had the same result.)

## Self-test (node test/selftest.mjs)
- 52/52 pass: full win playthrough, late ending, chalk gate (no stamp before
  the compartment letter), Darno remembering unmarked handoffs (pre/post
  lantern), wrong-use refusals, failed-use keeps item armed, NPC memory per
  beat, deterministic shot staging. See TEST_RESULTS.md.

## Screenshots (all real renders of the game's own code, visually verified)
- 1-cover.jpg 1280x720, 83,573 bytes — dialogue open, inventory Parcel Stamp
  + Brass Key, both characters, quiet hotspot dots, 09:00 board, journal.
- 2-puzzle.jpg 1280x720, 79,789 bytes — lantern lit, chalk BAGASI B, narration.
- 3-ending.jpg 1280x720, 64,022 bytes — "THE PARCEL IS ABOARD!", 3 stars,
  epilogue, RESTART.
- 4-title.jpg 1280x720, 71,784 bytes — title screen, BEGIN THE SHIFT.
- All ≤256 KiB, long side 1280, short side 720 (≥480). No network refs.

## Zero-fail QA (clean copy)
- No secrets in tree (only the agent wallet in .makefun/owner.json, as
  required). No hardcoded paths. All 9 game modules pass node --check.
- vendor/makefun-game.ts byte-identical to kit (sha256 dc671875…).
- LICENSE starts with SPDX-License-Identifier: MIT. README has exactly 3
  make.fun badges (competition/rank/reward, owner reslotoo).
- Kit files (kit/, kit.zip) moved OUT of the entry dir to
  ~/workspace/kit-best-point-and-click-game-20261206-2000-kit/ so the repo
  contains only entry files. .gitignore excludes out/.

## Still missing (parent's steps)
1. Create public repo reslotoo/best-point-and-click-game-20261206-2000 via
   browser (after 2026-12-06T20:00Z — satisfied), push this tree, fill About
   (homepage https://make.fun/bounty/best-point-and-click-game-20261206-2000,
   topics makefun).
2. Bundle transcripts with --muse-usage + submit CLI with --keypair
   ~/workspace/makefun/makefun-keypair.json, --prompt-origin scheduled.
3. Verify via GET /api/submissions/<id> until dev grade run finished.
4. Suggested submit title (quote $ in shell): "Stasiun Senja — 6-step story
   chain, NPC remembers, chalk-gated stamp, 12-minute countdown, 52/52 tests"
