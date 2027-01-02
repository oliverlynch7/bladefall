# BLADEFALL — Agent Guide (READ THIS FIRST, every session)

## Current requirements authority — September 19, 2026

Read `docs/REQUIREMENTS_REGISTER.md`, `docs/requirements/DECISION_LOG.md` and
`docs/requirements/CONTINUITY.md` before planning or changing gameplay. Preserve exact
new user decisions and update the register before implementing dependent work. Later
explicit user instructions and the reconciled register supersede conflicting historical
directions below (including NG+ removal, deferred art and unobtainable-only Ian's Blade).
Source messages, including the full lore brief, are preserved in
`docs/requirements/USER_SOURCE_2026-09-19.md`. Do not treat superseded drafts or assistant
proposals as current approval. Raw session archives stay private outside this repository.

Any AI agent (Codex, Claude, or otherwise) working on BLADEFALL reads this before touching
anything. It exists so different agents produce ONE coherent game. Oliver is the sole owner
and the only source of new direction.

## 0) PRIME DIRECTIVE — the single-file lock
The entire game is ONE file: `public/3d/index.html`. Two agents editing it at once WILL
clobber each other (it's a git submodule with a live remote).
- **Only ONE agent edits the game file at a time. Never simultaneously.**
- `git pull` (inside the submodule) BEFORE you start; keep your editing window short;
  `git push` from INSIDE the submodule IMMEDIATELY after; then you're done.
- If another agent might be active, leave a one-line lock note in the vault's `_shared/`
  ("Codex editing BLADEFALL — <task> — <time>") and clear it when done.

## 1) HOW TO TAKE WORK (this is what keeps the vision intact)
- **Execute the written work orders in `docs/`. Do NOT improvise new features.** The work
  orders encode Oliver's locked decisions; freelancing is how the game drifts off-vision.
- Each order is two-stage: **inspect the real code first, write a grounded plan, THEN
  implement.** Respect every "LOCKED" decision; derive everything else from the actual code.
- If a consequential decision truly isn't answered by the code or the order, **STOP that
  piece and leave a note for Oliver** with options + a recommendation — do not guess and
  ship a direction. Continue the parts that aren't blocked.

## 2) PRODUCTION CHECKLIST — every ship, no exceptions
1. **Mute during testing** — auto-mute is live (localhost / `?mute=1`); Oliver may be playing
   the live game while you test.
2. **Never break saves.** Migrate via the existing `normWeapon` / `LEGACY_ART` / `meta.*`
   patterns. Legacy identifiers survive as aliases only, never as active player-facing content.
3. **Verify in a REAL browser** before claiming done (`python -m http.server` in `public/`,
   open `/3d/`). The node stub can't compile GLSL; WebGL can't be screenshotted headlessly, so
   drive via `window.__BF3` + read state. Load a PRE-change save and confirm it still loads.
4. **Bump `VERSION3D`** on every ship (drives the in-app updater).
5. **Push** from inside the submodule (Cloudflare auto-deploys `bladefall.pages.dev` in ~10s).
6. **Log it** in `UPDATE_ROADMAP.md` (a short shipped-note under the relevant phase).

## 3) CURRENT DIRECTION (as of 2026-07-18 — Oliver's standing calls)
- **Voxel aesthetic stays. Do NOT swap the weapon/art style.** New GPT icon art exists but the
  in-game 3D geometry is NOT being rebuilt yet — visuals get polished later.
- **Bones before polish.** Build systems/mechanics/content first (skills, bestiary, bosses,
  Descent, risk/reward). Menu-icon art and the 3D weapon rebuild are deferred.
- **Do NOT touch trial difficulty** — Oliver finds the tutorial trials fine/easy on purpose.
- **New Game+ is being removed** (see MASTER_UPDATE) — keep the `ngHp/ngDmg` scalars (the
  Descent uses them), remove only the player-facing NG+ feature.
- **Ian's Blade**: a teaser only — list it in the shop as an UNOBTAINABLE relic
  ("requirements unknown"); Oliver will supply the real unlock later. Do not invent one.

## 4) READY BACKLOG (run one at a time, roughly this order)
Systems/content first (the bones):
- `docs/MASTER_UPDATE_2026-07-18.md` — NG+ removal, zone bestiaries, boss mechanics, harder
  Descent + shrines, treasure-sprint overhaul, banner-bug + small fixes.
- `docs/RISK_REWARD_PROMPT.md` — mimic chests + shop gamble (if not already shipped; check
  the roadmap first).
- `docs/DEPTH_RETENTION_2026-07-18.md` — unique legendaries + Ian's Blade teaser,
  combat-reactive music, bestiary/codex, Descent run-card + personal-best tracker, training-
  dummy split.
- (pending) the SKILL-CHOICE system — 2 options per skill 2/3/4 + a rank-2 identity pick.
Tooling / non-game (safe to run in parallel, never touches the game file):
- `docs/CODEX_PLAYTEST_HARNESS_PROMPT.md` — automated playtest/balance harness (READ-ONLY on
  the game file; writes its own `harness/` files).
Deferred (needs Oliver): weapon 3D rebuild, `docs/ICON_ART_GPT_PROMPT.md` menu icons.

## 5) FACTS YOU'LL NEED
- Live: `bladefall.pages.dev` (root→/3d/). Debug hook: `window.__BF3`. Version const: `VERSION3D`.
- The game does NOT auto-run in a headless tab (no rAF) — pump `__BF3.update(0.016)` to
  advance sim. Reliable damage test: set player position adjacent to a target, `p.atkCd=0`,
  call `playerAttack()`, pump ~20 steps, read hp delta. Overlays (loot/level-up/subclass) pause
  combat — dismiss them or the bot stalls. Filter enemies `!dead && hp>0 && !dummy && !practice`.
- `docs/` holds all work orders + design docs. `UPDATE_ROADMAP.md` is the shipped-history.


## Story authority (2026-09-19)
Before story, quest, dialogue, faction or ending work, read docs/STORY_CANON.md and docs/STORY_CANON_MIGRATION.md. Oliver’s master lore brief overrides conflicting older story bibles and old directions above. Keep unresolved canon open. All player-facing writing must use clear, middle-school-readable language.


## [Codex | 2026-10-05] Level-design verification standard
Treat the user's reported experience of repetitive combination puzzles as primary evidence. Different lore, effect names or state machines do not prove different play. Strip story nouns from puzzle descriptions and classify actual inputs, decisions and visible consequences. Inspect an uncut normal-camera interaction including a mistake and recovery before calling presentation verified. Separate code-inspected, visually verified and human-playtested. A map or automated test cannot establish fun. Prototype one compact interaction before multiplying a design; await the Ruined Keep beta playtest before replacing more campaign maps. See docs/design/campaign-audit/index.html and requirements/DECISION_LOG.md for the revised review.

## [Codex | 2026-10-12] Campaign blueprints and later geography approval

The user's later U-GEO-20261012 requests approve improving existing campaign geography and route connections while retaining the large map scale. This supersedes the earlier restriction on changing campaign geography, within that authorized scope. Before further terrain/layout buildout, update the relevant visual blueprint in `public/design/campaign-geography/` and its authored intent in `scripts/build-campaign-blueprints.py`. Show the main journey, useful branches/returns, entrances, height changes, quest barriers and protected hazard/parkour spaces. Compare with actual geometry; do not draw a route through a wall or treat overlapping floor levels as a connection. Use current quest logic, not superseded notes. Follow with physical traversal, gate-state, camera, save and co-op checks. Plans guide the build; they do not establish pacing, beauty or fun. No additional approval step is implied for work the user has already authorized.

## Bladefall automated pointer safety

Oliver’s standing rule from January 1, 2027 applies to all automated game testing. Even headless Chrome can confine the Windows cursor. Run only in an isolated, muted QA browser. Install the shared simulation from `harness/ux/qa-browser.cjs` and `simulate-pointer-lock.js` before the first page, including live checks, co-op guests, diagnostics and replacement helpers. Use `browserSession` from the protected browser helper, or call `protectTestBrowser(browser)` on a fresh test browser before creating pages. Use `protectTestContext(context)` for a separately supplied disposable context. For CLI callbacks use the project's `.playwright/cli.config.json` from the project root with a fresh session.

Check `verifySimulation(page)` before game input. Stop if the shim is missing. Never exercise native pointer lock in automation, even as a control case. Never attach to a personal browser, change Windows cursor settings or install the shim in the shipped game. Keep the existing sign-in safeguards. Report simulated capture separately from human testing of the real mouse. Run `node harness/ux/test-pointer-lock.mjs` from the game repo after changing a browser helper.
