# BLADEFALL — Master Update Roadmap

## [Codex | 2026-09-08] Outskirts authored-art pass (SHIPPED v1.958.0)

- [x] Applied the approved Waystation-icon visual direction throughout the Outskirts campaign, Black Woods, Thornwood, and the Brute arena using an original 85 KB Blender mesh kit for ochre paving, weathered masonry, timber structures, crops, bare trees, lanterns, and rubble.
- [x] Preserved the authored routes and collision data, including the required dash chasm; seeded comparison hashes match the original renderer in all four areas.
- [x] Kept the browser build practical with instanced spatial chunks, camera-distance culling, cached shadows, an automatic lower-cost quality path, and a voxel fallback when the kit cannot load.
- [x] Verified all eleven named Outskirts districts plus Black Woods, Thornwood, and the Brute arena in a muted real-browser build; the Waystation restores its original lighting and renderer state after returning from the zone.

## [Codex | 2026-07-18] Waystation destination art + prominent navigation cards (SHIPPED v1.122.0)

- [x] Integrated all 15 approved Waystation destination designs: eight main-route gates and seven side zones, with the corrected two-icon sheet used exclusively for The Outskirts and Hollow Pass.
- [x] Rebuilt the Waystone picker around large responsive destination cards and introduced one reusable prominent navigation-card system across title, difficulty, pause/character, and keeper interaction surfaces.
- [x] Kept Back, settings, audio sliders, leave actions, and other utility controls compact so primary navigation remains visually dominant.
- [x] Verified muted desktop and mobile browser flows, destination selection, NPC interaction, and true pause simulation/SFX freezing; existing saves and trial tuning remain untouched.

## [Codex | 2026-07-18] v1.122 menu/icon audit (SHIPPED v1.123.0)

- [x] Audited title, difficulty, Waystation destinations/keepers, pause, settings, and NPC interaction navigation in muted real-browser sessions at 1440×1000 and 390×844.
- [x] Confirmed all menu art loads, primary navigation remains prominent, compact utility controls remain usable, existing saves load, and pause still freezes simulation while suspending game audio.
- [x] Fixed the objective mobile difficulty-layout defect by centering the odd third card; desktop now uses a balanced three-column difficulty row.

## [Codex | 2026-07-18] Zone-specific Warden’s Shade variants (SHIPPED v1.124.0)

- [x] Reworked the shared Shade renderer into eight approved zone identities while preserving one coherent silhouette: Outskirts lantern, Hollow chained talisman, Keep standard, Frost rime crown, Ember molten cracks, Abyss void halo, Palace sun halo, and Castle crescent/wing spars.
- [x] Variants are presentation-only and derive from the active zone; Shade AI, collision, dialogue, quest state, saves, and trial behavior are unchanged.

## [Codex | 2026-07-18] Detailed NPC interaction portraits (SHIPPED v1.125.0)

- [x] Added the approved revised cast sheet directly as the shared portrait source for Warden’s Shade, Smith, Beastkeeper, Quartermaster, Keeper, and Drillmaster interaction menus.
- [x] Character conversations now open with a portrait-led identity header, clear role, and personality line; activity props retain their focused activity icons.
- [x] In-world NPCs remain the simplified voxel models, and all NPC services, prices, state, dialogue behavior, saves, and trials are unchanged.

## [Codex | 2026-07-18] Objective-driven quest tracker completion (SHIPPED v1.126.0)

- [x] Preserved the already-landed larger 14–18px objective/progress hierarchy and explicit portrait placement below the player HUD after auditing all target viewport geometry.
- [x] Normal-area completion now adds a clear “The way opens — take the portal” next objective, matching the explicit completion flow already used by trials and Abyssal Descent.
- [x] Completed trackers gain a stronger green border/header state, while the existing one-shot progress pulse remains stable and portrait pulses expand away from the safe-area edge.

Everything below is organized in a sensible **build order** (phases). Each phase is a
self-contained work session. Work top to bottom.

## How to use this
- Game is the single file `public/3d/index.html` (live at `/3d/`).
- After each phase: bump `VERSION3D`, `git push` (CD auto-deploys), and **verify in a
  browser** (`python -m http.server` in `public/`, open `/3d/`) before claiming done.
- **MUTE THE GAME when you open it to test** — Oliver is often playing the live game at the
  same time, and two audio streams sound terrible. **DO THIS FIRST, as a tiny standalone commit:
  make the game auto-mute when `location.hostname` is `localhost`/`127.0.0.1` (how every test
  build is served) AND honor a `?mute=1` URL param** — then every test instance is silent by
  default with zero remembering, while the live `bladefall.pages.dev` stays normal. Until that
  ships, manually set `meta.soundOn`/`meta.musicOn` false in the test tab. (This does NOT affect
  Claude Code's own completion/notification sounds — those stay on so Oliver hears task-done.)
- **Do not break saves** — fold removed content via the `normWeapon`/`LEGACY_ART` pattern.
- Two detailed feature specs already exist and slot into Phase 8: the **Weapon Identity
  Overhaul** and the **Loot-juice + Drop-rate + Mixed-encounters + NPC "press E"** work-orders.

## Phase 0 — Global decisions (apply everywhere)
- [x] **Main levels are STATIC/hand-authored, not procedurally generated**, so they can be
  iterated to mastery. The **only** procedural content is the purple-secret trial rooms.
  *(v1.42.0: SCAPE main levels now seed off stage+area only — layout identical every run;
  boss maze + purple-secret trials keep the per-run seed.)*
- [x] **Never destroy gear.** Equipping or buying anything moves the replaced item to the bag;
  items are only lost when explicitly sold. *(bagReplaced on equip + shop buy, since v1.34.)*
- [x] Spawners **never stop** spawning until a kill-quest's count is actually met.
  *(den loop runs while `!questDone`; the Frostfell early-stop is a placement bug fixed in Phase 1.)*

## Phase 1 — Critical bugs & completability (do first; these block play)  ✅ v1.43.0
- [x] **Hitless death** no longer forces a brand-new class trial from the beginning.
  *(wipeMode now KEEPS classUnlocked/trialsDone — permadeath wipes the run, not your earned classes.)*
- [x] **Title Screen is always available in the ESC pause menu**, in every mode. *(added a Title Screen button.)*
- [x] **Stage count bug** ("1/14"). *(banner now shows the area name + ZONE x/7, reflecting the real 7-zone world.)*
- [x] **Ruined Keep — Sealed Vault reachable.** *(the maze-era level was replaced by the hand-tuned Keep
  SCAPE; zonescape.js BFS-verifies the find-objective + portal are reachable with conservative jump reach.)*
- [x] **Frostfell — frostlings spawn until 16.** *(root cause: a den on the high mesa spawned mobs into the
  void — moved to ground; spawner rewritten to be quest-driven so it refills until the count is met. Verified
  all 6 zones reliably reach their kill counts.)*
- [x] **Frostfell — plateau climbable.** *(SCAPE glacier climb is a climbRun chain within jump reach; harness-verified.)*
- [x] **Collectibles sit ON TOP of their surface.** *(SCAPE fetch items use the surface top as y0; harness checks 0 buried.)*
- [x] **Audit ALL objectives for completability.** *(zonescape.js verifies portal + every fetch/find/kill-den/secret
  reachable, both areas × seeds, all 6 zones; complete.js verifies kill counts are reachable.)*

## Phase 2 — Camera, control & input feel (affects the whole game)  ✅ v1.44.0
- [x] **Mouse/camera control:** a menu no longer costs camera control. *(new `regrabCam()` re-captures the
  mouse the instant a menu closes — inside the closing click's gesture — wired into resumePlay, pause resume,
  Esc-unpause, and hub wsResume. Only Esc releases it.)*
- [x] **Hub over-the-shoulder camera:** *(back wall pushed z:300→420 with the floor extended to match, so the
  shoulder camera now stands on solid floor INSIDE the hub in front of the wall — verified geometrically. The
  translucent LATE pass still fades any wall between camera and hero.)*
- [x] **Wall/floor transparency — floor underfoot stays solid.** *(new `standingOn()` guard: a wall/obstacle the
  player is standing on is never added to the translucent pass, so the surface under you never goes see-through.)*
- [x] **Portal transitions:** *(new `#fadeveil` + `warpTo()`: portal touch fades to black, loads the next area at
  the dark midpoint, fades back in — verified the veil turns on and the area advances.)*

## Phase 3 — Combat feel & targeting  ✅ v1.45.0
- [x] **Auto-aim prioritizes the direction you're LOOKING.** *(new `aimTarget()` scores by angle-from-aim
  (camera in shoulder/fps, facing in overhead) first, distance second, and hard-deprioritizes enemies behind
  you — verified it faces a far front enemy over a closer side one.)*
- [x] **Auto-aim (ranged) requires clear LINE OF SIGHT.** *(aimTarget skips any ranged target with losBlocked.)*
- [x] **Weapon attachment fix:** *(bows/crossbows + magic staffs/wands/scepters + the scythe now rest UPRIGHT in
  the third-person hand — a `_upright` orientation instead of the uniform blade-down flip; swung blades keep the
  combat pose.)*
- [x] **Skill visuals differ from the main attack (all classes).** *(Mage Bolt = fat rune-orb w/ orbiting ring +
  cast ring + comet trail; Ranger Deadeye = bright golden lance + muzzle flash + trail; Warrior Cleave = a golden
  arc fan across the front; Reaper Reap already has its purple soul-arc. New `runeorb`/`lance` shapes + `trail` flag.)*
- [x] **Level-up choice feels like an invitation, not a countdown.** *(ARM_MS 800→340ms; removed the sweeping
  timer bar; cards now ease in (fade+rise, `arminvite`); an audio cue (`SFX.achieve`) fires the instant choices appear.)*
- [x] **SFX sourcing** — *ADAPTED (noted): kept the game's procedural WebAudio cues rather than embedding external
  audio files. Rationale: single-file game + phone performance + no binary-asset fetch/embed available in this env;
  the procedural engine already has tiered drop fanfares (v1.40) and level chimes. Revisit if Oliver wants real files.*

## Phase 4 — Gear, bag & forging systems  ✅ v1.46.0
- [x] **Never lose gear:** equip/buy moves the replaced piece to the bag (bagReplaced, since v1.34).
- [x] **Bag full prompt:** *(new `bagFullPrompt` — on a stash with a full bag, offers to sell your lowest-value
  item to make room, or leave the new one behind; wired into the weapon + armor loot popups.)*
- [x] **Bag organized by category** — *(openBag now groups by melee/ranged/magic weapon then armor slot, with
  headers, rarity-descending within each group.)*
- [x] **Armor carries over level-to-level** — *(already: snapOf includes gear, freshFromSnapshot restores it,
  identical to weapons — verified.)*
- [x] **Armor can be combined to raise rarity** — *(the forge is now category-based; two same-rarity armor pieces
  of the same slot fuse.)*
- [x] **Forging = slot machine** — *(forge reworked to CATEGORY matching: two same-rarity pieces of the same
  category (melee/ranged/magic weapon, or armor slot) → a RANDOM new piece of that category at the next rarity.
  New `forgeSpin()` shows a Vampire-Survivors-style reel that ratchets down and lands on the payout, with tick +
  payout sounds. Verified: 2 Rare melee weapons → a random Epic melee weapon in the bag.)*
- [x] **Gear comparison arrows:** *(▲ green / ▼ red on each changed stat in the weapon + armor loot popups.)*

## Phase 5 — UI / HUD overhaul (desktop-first)  ✅ v1.47.0
- [x] **Shop compare:** *(new `shopCompare()` — clicking a shop weapon opens a full side-by-side card: damage,
  range, attack speed, knockback, element, lifesteal vs your CURRENT weapon, each with a green/red arrow, then Buy.)*
- [x] **Use the desktop screen real estate:** *(desktop media query — cards widen to 600px, lists get taller
  (66vh), rows/stat text scale up; no more cramped little scrollers on a wide screen.)*
- [x] **Scroll position preserved on click** — *(showOverlayHTML now captures + restores the list's scrollTop
  across a re-render, so equipping/selling doesn't jump the list back to the top — verified.)*
- [x] **Main HUD redesigned** — *(HUD is now an elegant glass corner PANEL (max 320px, not a full-width stretch):
  identity row (level/weapon/gold/zone) on top, then HP/XP/class/path bars — fixes the overlap and reads clean on desktop.)*

## Phase 6 — Onboarding / tutorial  ✅ v1.48.0
- [x] **First-time tutorial** — *(new `showTutorial()` on the first starter trial: controls (move/jump/attack/
  dodge/skills/talk/pause) + the goal, with **Begin the trial** and **Skip tutorial & trial**. One-time via
  `meta.tutDone`. Verified.)*
- [x] **Tutorial continues into the hub** — *(new `hubTutorial()` fires once on first hub entry after a trial
  (`meta.hubTutDone`): explains the keepers (E to use), the healing/banking waystone, and the Gates. Verified
  it shows once and never again.)*

## Phase 7 — Levels & world (STATIC, hand-built) — SHIPPED v1.49.0
- [x] **Convert main levels to static/hand-authored** designs — every explorable zone now has its
  own hand-authored SCAPE grammar (`SCAPES[zone.id]`); procedural stays only for purple-secret trial
  rooms. All 8 zones verified solvable + clean (zonescape harness: portal + every quest target
  reachable, 160 clean frames per area/seed).
- [x] **Outskirts:** rebuilt as a green **plains/field** — theme `plains`, green sky+ground,
  hazard renamed "THE WILDS" with no lava under-glow; **bigger clearings** (up to 680×560), wider
  180-unit links, and **richer graphics** (tree trunks + canopies, ~46 grass tufts + wildflowers).
- [x] **Hollow Pass:** the **pillar climb is now the MAIN path** — 6 pillars carry you from the mesa
  front edge up to the summit + portal (no more dead-end). The **side-wall parkour purple-secret**
  is kept as the TEMPLATE (rift chain off the summit).
- [x] **Palace level:** new **Sunspire Palace** (zone `palace`, tier 7) — white-marble colonnade,
  garden terraces (gilded-relic fetch), throne dais; bright-marble lighting branch; Marble Colossus
  miniboss (stage 14).
- [x] **Final level — dark-fantasy CASTLE:** new **Castle Duskmoor** (zone `castle`, tier 8) —
  ascend 4 tower tiers via climb-runs to the top-tier throne room; lava hazard, apex lighting;
  final boss **The Void Tyrant** (stage 16 = last stage → clearing it triggers winGame + ending).
  World chain expanded 7→8 zones, STAGES 14→17; TIERBAND / THEMEMOBS / CASTER_EL / gate spacing /
  STORY (zone cards, boss lines, Shade lore) all extended for both new zones.

## Phase 8 — Big feature work-orders (already spec'd; implement here)
- [x] **Weapon Identity Overhaul** — SHIPPED **v1.41.0** (Appendix A): per-weapon charge/hybrid/seek/pull,
  off-class disables specials, spear removed+folded, Void Scythe shop-only after Reaper, harder Reaper trial.
  *(Note: forging slot-machine + armor-combine (Phase 4) and per-skill visuals (Phase 3) remain TODO.)*
- [x] **Loot-juice + Drop-rate + Mixed-encounters + NPC "press E" dialogue** — SHIPPED **v1.40.0** (Appendix B):
  rarity-tiered drop fanfare + colored beam/burst/toast, drop-rate lowered, mixed-composition dens, press-E hub dialogue.
  *(Note: Appendix B item 1 asks for FREE-TO-USE sourced SFX; current drop/level SFX are procedural — see Phase 3 SFX item, still TODO.)*

## Phase 9 — Progression Rework (replaces the roguelite pick-3) — SHIPPED v1.50.0
- [x] **Removed the roguelite pick-3 entirely.** `gainXp` no longer queues an upgrade menu; each level
  runs `autoLevelGrow` (+13 Max HP, ×1.045 power, ×1.018 atk speed, +move/lifesteal) folded from the old
  pool, so the build is *stronger* without the menu. Verified: farmed L1→L11, mode never left `play`.
- [x] **Level-up = instant flourish:** growth + heal (+20) + `SFX.levelup` + floating "LEVEL n" text +
  burst + brief hitch; milestone `storyToast` every 5 and on each rarity unlock. No menu, no delay.
- [x] **Level persistence:** softened the XP curve (`44+30·l+1.7·l²`, was `46+34·l+2·l²`) so leveling
  keeps moving past ~15; level banks via `snapOf` on zone-clear and shows in the hub Waystone header.
- [x] **Character level gates gear rarity:** `RARITY[*].req` = common 1 / uncommon 4 / rare 9 / epic 15 /
  legendary 22. `canWield`/`heroLevel` guards block equip (weapon/armor/trinket loot cards, bag, shop buy,
  shop compare) with a "🔒 Requires Level X" toast; locked rows dim + show the requirement. Verified in
  the live shop (epic locked at hero L6, rare too).
- [x] **Double jump = shop "Magic Socks"** (1200g, permanent per-save `meta.socks`, applied via
  `applyPerks` + `freshFromSnapshot`). Removed the level-8 auto-unlock and the pick-3 "Aerial". All zones
  remain single-jump-solvable (zonescape uses single-jump reach). Verified: buy flips flag, maxJumps→2,
  gold −1200, row shows OWNED.
- [x] **Rarity clarity:** colors already grey→green→blue→purple→gold; added a numeric **tier pip (1–5)** in
  the rarity color on every item surface (loot cards, bag, shop). Names unchanged. Verified pips render.
- [x] **Class skill leveling = the meaningful choice / RESPEC-able** — the subclass fork at rank 2 is the
  branch node (2 options, distinct kits), and the Class Trainer already offers a 300g **respec** that
  clears the path and re-opens the choice. Staged deliverable (choice-node + respec) is in.
  *Deferred (as roadmap permits): authoring a full per-rank 2–3 skill choice at ranks 4 & 7 — needs ~2–3×
  more skills per class.*
- Net stack: character level (auto stats + rarity gate) · class ranks (branching skill choices, respec-able)
  · gold/shop (socks, perks, gear, bag slots) · gear/loot (rarity-gated).

## Phase 10 — Batch-2 additions (bag, trinkets, menus, onboarding, visuals) — SHIPPED v1.51.0
- [x] **ESC closes any open menu.** The key handler now backs out of `menu` mode (clicks the overlay's
  Back/Rise/Resume) and stashes on a loot card, instead of only toggling the pause menu. Verified: Esc on
  the bag fires its back callback.
- [x] **Bag sort toggle** — `openBag` has a Sort button cycling **Type** (grouped, default) / **Rarity**
  (flat, rarity-desc) / **Recent** (newest first) via `_bagSort`. Verified button present + cycles.
- [x] **Amulets & rings — baggable + forgeable.** Trinkets now stash (offer card + bag rows) and are a
  forge category (`fuseGroups`/`forgeResult`/`forgeSpin` handle `kind:'t'`; two same-rarity rings →
  next-rarity trinket). Verified: rings show in bag, `fuseGroups` yields a `t:ring` group.
- [x] **Equipped trinkets VISIBLE on the character** — `drawHero3` renders an amulet (chain + gem at the
  collar) and a ring (band on the hand) in the item's rarity color. Verified: 90 render frames clean with
  both equipped.
- [x] **Buy more BAG SLOTS in the shop** — "Magic Pack" (+5 slots, `meta.bagSlots`, cost ×1.55 each). Cap
  is a live `let STASH_CAP` refreshed on load + purchase. Verified: buy → cap 30→35, gold −260.
- [x] **First-trial intro popup** — `showTutorial` now opens with a "Proving Chamber" where/why paragraph
  (sealed chamber beneath the keep; survive to earn the class) before the controls.
- [x] **Charge-glow anchor** — the charge orb (3rd-person `drawSwing3` + 1st-person `drawFPWeapon`) now
  rides the weapon's business end (blade/tip/head), offset by reach and raised for big/magic weapons,
  instead of sitting on the grip.

## Phase 11 — Depth & Endgame (from the latest playtest — the fun-ceiling raisers) — 5/6 SHIPPED v1.52.0
- [x] **Boss PHASES + signatures** — every boss now flips to **phase 2 at ≤50% HP** (faster, +10% dmg,
  specials on a shortened fuse via `*(e.phase>=2?0.55:1)`, an immediate signature on the flip, an "ENRAGED"
  + `storyToast` tell). The Colossus gained a **Seismic Pound** shockwave (arena mechanic you jump); the
  Tyrant gains a 5-orb void barrage in phase 2. Verified: brute flips 1→2 at <50%, render clean.
- [x] **Enemy ROLES** — ~22% of ground mobs spawn as **Shielder** (frontal block via a slowly-turning
  guard `shieldYaw`; flank it), **Healer** (heals nearby allies), **Exploder** (rushes, fuses, detonates a
  shockwave), **Flanker** (circles in from the side). Role beacon above the head + shield plate render.
  Verified: all four run 200 frames clean, no extra HP. (`saltMob` mixes still feed the dens.)
- [x] **Endgame "one more run" loop (Endless Descent)** — SHIPPED v1.61.0. Infinite escalating survival
  mode entered from the **Waystation's Abyssal Descent stone** (E) AND a **Title-screen button** (both show
  best). Each floor loads a boxed themed arena (rotates zone palettes via `STAGES[..].theme`, biasing darker
  deeper). Clear the floor's spawn wave → portal down (`warpTo`/`#fadeveil`). Scaling off the NG scalars:
  `ngHp x1.11^floor`, `ngDmg x1.06^floor` + a slow `zoneTier` climb (feeds the loot band too). Spawn
  count/rate ramp under a **hard concurrent cap (<=24)**; deeper floors add more elites. XP+gold scale with
  depth; loot cache every 3rd floor (rarity still level-gated). **Not permadeath** — death banks everything
  and returns to hub; deepest floor saved as `meta.endlessBest` (GLOBAL, per-slot). Verified in-browser:
  entry (stone+title), floor advance, F20 scaling (ngHp 7.3 / hp 246 / dmg 32), cap held (24/24), reward
  beat on F3, death banks gains + updates best, best survives reload, no console errors. **This is also the
  Phase 14 "Proving Grounds" — same feature, both items done.**
- [x] **Hitstop + kill crunch** — every kill now sets a brief `G.slowmo` freeze (boss 0.38 / elite 0.10 /
  trash 0.05, already scaling `dt`) + a gold death-pop particle spray. Verified: kill crunch fires in-loop.
- [x] **Shop north-star** — the shop shows a progress **bar** toward the next big-ticket goal
  (Magic Socks → Void Scythe → Magic Pack): "`gold / cost` to `<goal>`". Verified: 800/1200 = 66% bar.
- [x] **Off-screen threat arrows** — `drawThreatArrows` on the 2D HUD canvas draws rarity/threat-colored
  edge arrows pointing at nearby enemies that are off-screen or behind the camera (aiming cameras only).
  Verified: renders clean across all the role/boss frames.

## Phase 12 — Hub 2.0 (make the Waystation a place worth being, not a menu lobby) — SHIPPED v1.53.0
- [x] **The hub GROWS with your progress.** `drawWaystation` now mounts a **boss trophy** (a relic in the
  boss's colour, `ZONE_TROPHY`) on the west wall for each `meta.zoneDone` zone; **cleared gates burn
  permanently bright** (higher glow + green flame motes); and a **class-trainer figure appears** for every
  `meta.classUnlocked` class behind the Drillmaster. No mannequins. Verified with 3 cleared zones + 3 classes.
- [x] **World VISTA.** The north rampart is lowered to 66 so you see over it to distant zone silhouettes
  (canyon/peaks/volcano/abyss) with the **Apex throne looming** on the horizon, plus drifting ambient
  **embers**. Verified: renders clean over the low wall.
- [x] **Training arena.** New **Sparring Post** (E → `openTrainingArena`): spawn ×2 of any foe unlocked by
  your `zoneMax` (10 types at zoneMax 4), **stakes-free** (hub `hurtPlayer` never kills; practice foes give
  no XP/gold/loot), plus a **target range** (ranged dummies) and a **short parkour course**. Verified: spawns
  2 practice foes, lethal hit does not kill in the hub.
- [x] **A MIRROR** (E → `openMirror`): renders a **live portrait** of your character with equipped
  gear/cosmetics (via `heroPortrait` → `drawHero3`), plus a full equipped-loadout sheet — invaluable in
  first-person. Verified: portrait renders as a data-image.
- [x] **NPCs alive + reactive.** `npcReact` appends a progress-aware line (gold / class+rank / gates cleared
  / bag state) to each keeper's dialogue; idle life added — the **Smith hammers** (with sparks) and the
  **Drillmaster drills** a practice cut. (Code-verified; runs on the existing E-to-talk path.)
- [x] **Expensive cosmetic HUB upgrades in the shop.** A "🏰 The Waystation" shop section sells **Relit
  Braziers (2500g)**, **War Banners (4000g)**, **Repaired Ramparts (7000g)**, **Gild the Waystone (12000g)** —
  persistent (`meta.hubUpgrades`), each visibly transforming `drawWaystation`. Verified: buy → −2500g, decor
  appears.

## Phase 13 — Menus, HUD & visual fixes — SHIPPED v1.54.0
- [x] **Title + pause backgrounds redesigned.** `#overlay` is now an opaque **BLADEFALL-branded** backdrop
  (amber torch-glow above, void-violet below, deep vignette) — the live 3D scene / "bobbing wall" no longer
  shows through any title/pause/menu screen. Verified: overlay bg is the branded gradient.
- [x] **Pause menu clarity redesign.** Rebuilt with **icons + grouped sections** (Continue / Character /
  Settings / Leave) in a scannable 2-column `.pgrid`; the eye finds options without reading each line.
- [x] **Persistent quest tracker on the HUD.** Moved to the **top-right** (right-aligned, under the pause
  button) so it never overlaps the left HUD panel; stays visible the whole run. Verified: right side, no overlap.
- [x] **First-person arm distortion fix.** The FP weapon pitch is now **clamped to ±0.42** so the arm/weapon
  no longer skews at extreme look-up/down (the camera still pitches fully).
- [x] **Hollow Pass wall flicker fix.** The canyon strata bands were **coplanar** with the wall face
  (z-fighting); pulled them ~2u proud of the face so their planes never coincide. Verified: Hollow renders clean.

### Also shipped in v1.54.0 (Oliver's direct feedback on the screenshot)
- [x] **Menu top-cutoff fixed** — `#overlay` uses `align-items:flex-start` + `.card{margin:auto}`, so tall
  menus (the Shop) are vertically centered when they fit and fully scrollable-to-top when they don't. Verified.
- [x] **Fullscreen toggle** added to the pause Settings (`toggleFullscreen`, requestFullscreen/exit).
- [x] **Widescreen menus** — desktop cards widen to `min(1080px,94vw)` and lists become **multi-column grids**
  (`.achlist` auto-fill 340px cols; skill trees opt out via `.solo`); `.pgrid`/`.choices` also 2-col. Verified:
  1080px card + 2-col shop list at 1280px.
- [x] **Weapon visuals** — long hafts (scythe/greatsword/hammer) **cant out over the shoulder at rest** so they
  no longer clip the arm; **swing poses now trace their hitbox** (scythe = full horizontal reap right→left,
  sword = sweeping diagonal, thrust = forward lunge, slam/chop = overhead). Verified: renders clean.

## Phase 14 — Level depth & bestiary (MAJOR content bar — build zone-by-zone: ship one, judge, then the rest)

> **Progress — ZONES 1–3 of 7 rebuilt (batch 1). Awaiting Oliver's playtest feedback before batch 2.**
> **v1.56.0 — Outskirts + Ruined Keep rebuilt (like Hollow), + hard/varied purple secrets, + auto-bag.**
> - **Purple-secret philosophy (per Oliver):** every rebuilt zone hides its rift a *different* hard way.
>   New engine support: a rift can be `hidden:true` + gated by a `secretTrigger` rune (revealed only when
>   stepped on). **Hollow = parkour-earned** (ledge chain off the summit). **Outskirts = exploration-earned**
>   (a tree-screened hidden glade reached through a narrow gap off the far-west, no path/marker). **Keep =
>   interaction-earned** (a dim floor rune in a dead-end crypt; step on it and the sealed rift grinds open).
>   Verified: outskirts rift reachable + visible in the glade; keep rift stays hidden until the trigger fires.
> - **Outskirts** — six wandering clearings in a loose loop + spur (minutes to roam), richer trees/flowers,
>   knoll overlook. Plains bestiary: **Thornboar** (tusked charger, kill target — 12), **Sporeback** (slow
>   poison walker that BURSTS a spore cloud on death). Verified: thornboar den reaches 14/12.
> - **Ruined Keep** — larger twin baileys split by the chasm (high ramparts / low phasing causeway), corner
>   towers, statues, + the crypt. Undead bestiary: **Revenant** (fast lunger, kill target — 15), **Sentinel**
>   (animated armor that always BLOCKS from the front — flank it). Verified: revenant kill works, sentinel is a shielder.
> - **Auto-bag toggle** (side button, like Auto-sell): loot auto-stashes (falls back to sell if the bag is
>   full); mutually exclusive with Auto-sell. Verified: stashes on pickup.
> - **Next batch (2):** Frostfell, Emberdeep, The Abyss — same treatment (size + unique bestiary + a hard
>   varied secret each), plus theme-consistency passes and eventually the hub **Proving Grounds**.

> **Batch 1 detail — Hollow Pass (SHIPPED v1.55.0):**
> Rebuilt `SCAPES.hollow` into a multi-minute canyon JOURNEY: entry gorge (arch landmark) → north
> corridor → a **FORK** (low slot-canyon road *or* a high ledge road that rejoins = a loop) → the **Mesa**
> (bone-pile checkpoint, a cragspitter perched) → a chasm crossing → the expanded **pillar field** (bone
> hunt, galewisps diving) → the **Summit / Hollow Shrine** (portal, skull-arch landmark). ~2000u south→north,
> four checkpoints. Solvable-by-construction (climbRun) — zonescape verifies portal + every objective
> reachable, both areas × 3 seeds. Canyon stays one biome the whole way (already theme-consistent).
> **New canyon bestiary** (distinct silhouettes + behaviours, `dive` flag now propagated in spawnEnemy):
> **Dust Jackal** (fast pounce-hunter, the kill target — 18), **Cragspitter** (lobs arcing rocks, kill-priority),
> **Galewisp** (telegraphed dive-bomber). Core mobs reused sparingly (bones only). Verified in-browser:
> dustjackal den reaches 20/18, rocks arc, galewisp dives, all render clean.
> **Next:** await feel judgment, then apply the same treatment to one more zone (theme consistency matters
> most for Outskirts/others), and separately the hub **Proving Grounds** endless-grind mode.

- [ ] **Theme consistency per zone.** Every sub-area of a zone keeps ONE biome the whole way through —
  no breaks like Outskirts (plains) dropping into a lava dungeon. Fix the theme→color/hazard mapping so a
  zone reads coherently start to finish.
- [ ] **Levels much LARGER + more intricate.** Kill the "cross it in ~20 seconds" problem (most levels are
  one interesting layout copy-pasted). Each explorable area should take **at least a few minutes** to fully
  navigate and stay interesting throughout — branching paths, verticality, loops, landmarks, varied
  navigation. Real content, not repetition.
- [ ] **Per-zone unique bestiary.** Each zone gets its OWN set of unique monsters (distinct attack styles,
  abilities, HP, behavior). Only SOME core mobs are reused, **sparingly**, and only where they fit the
  zone's theme; vary which/when core mobs reappear.
- [x] **Hub "Proving Grounds" — endless escalating grind zone** — SHIPPED v1.61.0 **as Endless Descent**
  (see Phase 11 item above; built once, both items done). All criteria met: hub entry, super-strong mobs,
  spawn rate ramps under hard caps, HP+dmg scale so it's useful at any level, fresh players die fast while
  veterans get deep but are always eventually outscaled. Original notes kept below for reference.
  <!-- ORIGINAL SPEC: distinct from Phase 12's stakes-free
  practice arena; may be a second mode of it). From the hub, for grinding XP + gold without replaying
  low-spawn old missions. All mobs SUPER strong; **spawn rate ramps exponentially** over time (hard caps
  to prevent overcrowding/crashes); mob HP + damage scale up so it stays useful at ANY level. A fresh
  player dies fast; a geared veteran lasts much longer but is ALWAYS eventually outscaled and overwhelmed.
  Reward XP/gold scaled to survival time.

---
### Conventions recap (every phase)
Single file `public/3d/index.html` · bump `VERSION3D` · `git push` · verify in browser ·
never break saves · main levels static (purple-secret trials procedural).

---

## Appendix A — Weapon Identity Overhaul (the Phase 8 detail)

Stay data-driven: extend the existing `ARCHES` / `MELEE` / `proj` tables and reuse the
`isChargeWeapon` (tap = base, hold = charge) pattern as the shared charge mechanic.

**Global rule — off-class disables specials:** every charge/hybrid/seek/pull below works ONLY
for the weapon's own class family. Off-class users get the plain base attack only (no charge,
no throw, no seek, no pull), on top of the existing `OFFCLASS_MUL` penalty. Class families:
warrior = sword/axe/hammer/greatsword; ranger = bow/crossbow/knives/javelin; mage =
staffs/wands/scepters; reaper = void scythe.

**WARRIOR**
- Sword: UNCHANGED (clean baseline).
- Axe: hybrid — tap = melee arc swing; hold = charge and HURL the axe (heavy phys projectile,
  pierces, RETURNS to the player). Warrior's melee+ranged option.
- Hammer: convert slam to HOLD-TO-CHARGE — release = radial AoE shockwave (slam shape) with
  knockback + brief stun; longer hold = bigger radius/damage (capped).
- Greatsword: hold to charge a spinning cleave (wide arc, big damage, big windup).
- Spear: REMOVE from ARCHES/MELEE + shop/drop pools; fold saved spears into javelin/sword.

**RANGER**
- Longbow: UNCHANGED (baseline).
- Crossbow: keep the 3-arrow spread; ADD close-range damage bonus (more per-pellet the nearer
  the target, falloff with distance) — the up-close shotgun.
- Throwing Knives: hybrid — target in melee reach → fast STAB (thrust, bonus dmg); else the
  rapid double-throw. Light & fast.
- Javelin: hybrid — tap = melee STAB (thrust, short reach); hold = charge a heavy ranged throw
  (slow fire rate, heavy single-target, pierces, arcs). The heavy lancer.

**MAGE — three archetypes by art**
- STAFF (firestaff, plaguestaff): tap = small elemental shot; hold = charge a LARGER projectile
  (bigger size, damage scaled to charge). Slow, heavy, high burst.
- WAND (frostwand, stormrod): RAPID-FIRE — fast, small thin projectiles, low per-hit, NO charge.
  Sustained-DPS / kiting caster.
- SCEPTER (arcaneorb/Demon Eye, holyscepter): projectiles SEEK (home toward nearest enemy) and
  pierce; keep/boost status. NO charge. Tactical smart-missiles.
- Style every caster projectile to its element (fire=fireball, frost=shard, storm=bolt/spark,
  poison=glob, arcane=orb, holy=light, void=dark).

**REAPER**
- Void Scythe (voidscythe): swing PULLS nearby enemies inward (gravity yank) to cluster them,
  then reaps; kills RESTORE HP (harvest, on top of lifesteal).
- Availability: SHOP-PURCHASE ONLY, and only appears in the shop AFTER the Reaper is unlocked
  (remove from drop pools). On Reaper unlock (trial completed), show a pop-up/toast: "The Void
  Scythe is now available in the Shop."
- Reaper trial: make it SIGNIFICANTLY HARDER than the warrior/ranger/mage trials (currently
  trivial) — more/tougher enemies, a real fight.

## Appendix B — Loot juice + drop-rate + mixed encounters + NPC dialogue (Phase 8 detail)

**1) Rarity-scaled loot drop juice.** Today `rollDrop(e)` pushes items to `G.pickups` with a
`bob` and a uniform `SFX.pickup()` bell — a legendary drops like a common. Make rarity an
escalating EVENT across RARITY/RORDER tiers:
- Audio: rarity-tiered drop/pickup sounds (reuse tone()/noise()) — common = soft bell, each
  tier richer, legendary = a full triumphant fanfare. Obvious BY EAR which rarity dropped.
- Visual: on drop, a rarity-COLORED light beam/pillar (taller/brighter per tier) + a `burst()`;
  rare+ adds `G.shake`; legendary adds a bigger beam, a ring shockwave, sparkles, and a brief
  slow-mo if feasible. The grounded pickup stays rarity-glow-coded so you SEE it across the room.
- Announce rare+ with a rarity-colored `toast()` ("✦ LEGENDARY — Abyss Blade"); keep
  common/uncommon silent so the good ones stand out.

**2) Fewer, more meaningful drops.** Non-boss armor drop is `Math.random()<0.45` — carpets the
floor. Lower base drop frequency (try ~0.20, tune by feel) so each drop is earned. Do NOT change
hunt length or spawn counts. Bosses/elites keep boosted drops.

**3) Mixed-composition encounters.** When spawning groups (incl. spawner-nest dens), salt in 1–2
complementary enemy types (a ranged/kiter beside the melee mob, etc.) so no two fights feel
identical. Keep the kill-quest mob as the majority.

**4) Press E to talk to NPCs.** In-range NPC (hub especially) → show a floating "Press E" prompt
(on mobile, an on-screen INTERACT button that only appears in range). Pressing E / the button
opens the NPC's dialogue (reuse storycard/storyToast); each hub NPC explains who they are and
what they do, in BLADEFALL's grim/terse voice. Wire E into the existing key handling
(WASD/Space/J/K/L/Esc) with no conflicts.

## Phase 15 — Pets / Companions (SHIPPED v1.63.0)
- [x] **Pet / companion system** — a new hub NPC, the **Beastkeeper**, sells / buys-back / trains
  companions. **ONE active pet at a time**, equipped/swapped **only in the hub** (it's a hub NPC,
  so it can't change mid-run). Pets **carry across levels like gear** and persist per save-slot.
  - **Roster (6, started small):** Ember Pup + Stone Whelp (melee attacker, common), Pale Wisp
    (homing ranged attacker, uncommon), **Mending Sprite** (passive healer — Oliver's requested
    type, uncommon), Coin Sprite (loot-vacuum utility, rare), Grave Wraith (stronger ranged, rare).
    Each has a distinct voxel silhouette, rarity glow, a name + flavor line; price scales with strength.
  - **Balance — help, never carry:** attackers do chip damage on a slow cadence (~1.5–2.3s), homing
    bolts / melee darts, damage scaled mildly by player level and by a **capped** training curve
    (+5%/level, 5 levels). Healer trickles a few HP every ~3.4s. Utility pulls nearby drops. Pets deal
    **plain damage** (no elemental status, so no stack-spam exploit).
  - **UI:** name your pet (text input), toggle a floating rarity-colored name label on/off, train
    (diminishing gold sink `base*1.7^lvl`, capped), buy/sell/equip/stow — all at the Beastkeeper.
  - **Save:** new `meta.petOwned / petActive / petNames / petTrain / petLabel` behind the load/migrate
    path; **old saves (no pet fields) load clean** to empty-menagerie defaults.
  - **Hitless decision:** in Hitless the pet still **follows** (cosmetic — you earned it) but does
    **not** attack or heal, so the earned no-hit mode stays pure player skill.
  - **Perf:** enemy scans happen only on the pet's attack cadence, one pooled DOM label node, no
    per-frame allocation.
  - Verified in-browser: buy/equip (one-at-a-time)/sell/train/rename/label-toggle; attacker chip
    (~5 hits/10s) + healer trickle (+4/pulse); persistence round-trip + old-save load + Hitless gate
    (0 pet damage); no console errors. Live at `/3d/`.

## Phase 16 — Weapon / Damage / Element / Affinity / Status Overhaul (SHIPPED v1.64.0 + v1.65.0)
Shipped in two rollback-safe batches (structural first, then the status layer).

### Batch A — families + affinities + migrations (v1.64.0)
- [x] **Finalized weapon families** enforced in generation: Warrior=Sword/Greatsword/Battle Axe/Warhammer,
  Ranger=Throwing Knives/Longbow/Crossbow/Javelins, Mage=Staff/Wand/Spellblade, Reaper=Scythe.
  - **Daggers merged into Throwing Knives** (melee `dagger` arche retired; art `dagger` now = knives only).
  - **Saber retired** (→ sword) — not an active family.
  - **Scepters folded into Wand**: `arcaneorb`/`holyscepter` art→`wand` (unique names kept, e.g. "Demon Eye
    Scepter"); their homing moved to `proj.seek`.
  - **Spellblade formalized as a Mage family**: `flameblade`/`frostbrand`/`runeblade` art→`spellblade`
    (magic melee), removed from Warrior. Renders on the sword model fallback (no new art).
  - **Scythe stays Reaper-exclusive.**
- [x] **Damage type (physical/magic = `sch`) now cleanly separate from affinity (`el`)** in tooltips
  (Family · Class · Physical/Magic · affinity icon+name · status).
- [x] **6 affinities in locked opposition pairs**: Fire↔Frost, Poison↔Arcane, Holy↔Void. Removed the old
  Void flat-1.15 special case. **Storm retired → Arcane** (weapons + sparkling/galewisp enemies + canyon
  caster); survives only as a migration alias (`EL_ALIAS`).
- [x] **Save migration**: `LEGACY_ARCHE` saber→sword, dagger→knives; `LEGACY_ART` scepter/orb/rod→wand;
  `normWeapon` re-derives art/class/damage-type + normalizes affinity — old items migrate, never deleted.
  Verified: every legacy identifier resolves to a finalized family/affinity.

### Batch B — six-status stack system + Scythe specialization (v1.65.0)
- [x] **Unified per-enemy status meters** (float meters, integer stacks), adapting the old burn/slow:
  Fire→**Burn** (DoT, max=Ignite burst+splash), Frost→**Chill** (−10% move/stack, max freezes normals with
  a 3s freeze-immunity; bosses deep-slow+stagger, never full-freeze), Poison→**Venom** (DoT, ≥3 halves enemy
  healing), Arcane→**Rune Marks** (setup, consumed by designated attacks for mark-scaled burst),
  Holy→**Radiance** (max purifies + Exposed +25% Holy; on-kill heal mote with 1s cooldown), Void→**Corruption**
  (max primes → Reaper/charged-scythe/void attack Ruptures for burst + heal).
- [x] **Scythe specialization**: buildup normalized by attack speed × a 2.2 Scythe multiplier → Reaper is the
  best stack-applier without the highest direct damage (measured scythe ~5.5 buildup/s vs sword/wand ~2.5).
- [x] **Safeguards**: per-(enemy,status) 0.12s buildup cooldown stops persistent/rapid multi-hits from stacking
  every frame; bosses build at half rate; no infinite heal/CC loops. Pooled phone-readable stack pips on the
  existing HP-bar overlay; no per-frame allocation.
- [x] Verified in-browser: family generation, migrations, opposition pairs, all six payoffs, boss no-freeze,
  DoT ticks, statusless-enemy safety, no console errors.

**Deferred (future, clearly separated):** the full 6-affinity + Physical Scythe roster (Gravehook/Cinder
Reaper/Hoarfang/Pestilent Harvester/Runic Crescent/Dawn Reaper) is design-referenced only — not added this
pass (system supports them; only Scythe + Void Scythe ship today). Distinct per-Scythe silhouettes would be
a new-art task.

## Phase 17 — Zone Identity Overhaul: ALL remaining levels (SHIPPED v1.66.0 → v1.71.0)
Executed from `docs/ZONE_OVERHAUL_PROMPT.md` in six ship-per-batch deploys; every batch
BFS-verified in-browser (portal + every quest objective/den/fetch/find/secret/chest
reachable) before pushing, with regression sweeps of all prior zones each time.

- [x] **v1.66.0 — FROSTFELL** rebuilt to the Hollow Pass bar: Shorefall Camp (frozen dead
  Wardens) → the Frozen Lake **fork** (drifting floe-line vs the shore road, looped by a
  ridge island) → Icefall terraces → **THE CRYSTAL GALLERY** (enclosed ice-cave hall — banded
  walls, roof-slab light slits, glowing crystals, a pinned rime-caster; the Glacier Vault
  hides through a wall gap) → Frostwatch Summit: cairn + portal under a 3-band **aurora**.
  PLUS the new **boss-arena system** (`bossFinish` + `BOSS_ARENAS` dispatch; portals open on
  the boss's death) with all five late arenas: Sorcerer's Cracked Ring, Colossus's Crucible,
  King's Throne Ring, Marble Colossus's Rotunda, Tyrant's Summit of Duskmoor.
- [x] **v1.67.0 — EMBERDEEP**: caldera descent — Rim under a banded **magma-fall** (Magma Core
  rift hidden BEHIND the falls) → switchback causeways → **fork**: the Vent Gauntlet (three
  chambers breathing Emberfall fire) vs the Spire Climb (six basalt pillar-hops) → the Black
  Bridge past the **Collapsed Titan** → Ash Sanctum (altar find, monolith ring) → Furnace Gate.
- [x] **v1.68.0 — THE ABYSS**: floating shards — Last Shore → Shatter Field **fork** (phasing
  causeway vs the elevated **drift path** across three swaying islands) → the **INVERTED RUIN**
  (arch, hanging tower, chains into the void) → Anchor Spire (Rift Anchor find on its crown)
  → the King's Door. Five splinter satellites, each one brave jump off the route.
- [x] **v1.69.0 — SUNSPIRE PALACE**: ceremonial axis — Sun Court (gold-rimmed reflecting
  pools, twin colossi) → Processional colonnade with **god-ray light shafts** + hanging-garden
  planters → the one broken symmetry: intact West Gallery (chest) vs the **CORRUPTED EAST
  WING** (crumbling checkerboard over the fall; Sealed Reliquary + second chest at the dead
  end) → Grand Stair → Throne Antechamber.
- [x] **v1.70.0 — CASTLE DUSKMOOR**: the siege ascent — THE BREACH → Courtyard War → **fork**:
  the crenellated Rampart Run above vs the murder-hole road below → the **BROKEN TOWER**
  spiral (8 hanging steps, 390 up) → the Last Bridge (two swaying spans) → the Keep Door:
  throne, burning windows, the void banded across the sky.
- [x] **v1.71.0 — early arenas + polish + sweep**: Brute's Trampled Field, Marksman's
  Shooting Gallery, Warden's Yard (every boss now on a custom set-piece); Outskirts gains
  the Waystone **henge**/pond/fallen-log walk/scarecrow; Keep gains gargoyles/banners/chapel
  ruin/rubble; full-game sweep — **24 layouts, zero failures**, sides + trials intact.

All within perf budget (deco ≤ ~90/zone vs Hollow's bar; combat on y=0 per engine rules;
solvability by construction with JMPV/JMPH). Future (separated): side-zone interior identity
pass; unique boss-fight MECHANICS per arena (geometry shipped, behaviors unchanged).

## Phase 18 — Risk/Reward: Mimic Chests + Shop Gamble (SHIPPED v1.72.0 → v1.74.0)
Executed from `docs/RISK_REWARD_PROMPT.md` in three rollback-safe deploys.

- [x] **v1.72.0 — Charger restyle (mimic precondition).** The base charger was a squat
  brown-gold box with a bright top strip — nearly the chest's silhouette + palette. Rebuilt
  as a rust-red (#a84a2a) siege beetle: tucked abdomen + wedge thorax, dark carapace saddle,
  two-segment ram horn, twitching antennae, six skittering legs; the wind-up now REARS UP
  with a pulsing body-glow over the existing red ground telegraph. Chests own their look again.
- [x] **v1.73.0 — Mimic chests.** ~1 in 6 chests (MIMIC_RATE=0.17, one constant) are lying —
  decided AT SPAWN from the level's seeded rnd, so the same chest is the mimic across reloads
  of the same run (the seed is the save: no new fields; resolved mimics regenerate exactly as
  chests regenerate closed — existing behavior; bonus-vault chest exempt). Reach for it and it
  SNAPS into a chest-skull monster (lid agape on fangs, tongue, gold eyes, spider legs) with
  charger lunge AI at ~3.9x HP / ~1.8x damage vs the zone's own mobs — it can kill an unready
  player. The risk pays: TWO elite-band drops + 150+tier*50 gold (vs a chest's one band-0 roll
  + 70g). Fair-ish tell up close: the lid breathes, a rare shudder, the lock burns warmer.
  Verified: rate 0.166/6k, deterministic across attempts, hoard +533g/+2 drops at tier 7.
- [x] **v1.74.0 — Shop Gamble ("Fortune's Bag").** 480g a pull (~8x a common shop buy). Odds
  junk-heavy by design: 52/30/13/4.2/0.8 (EV ~280g of shop value — the house wins), with a
  real-but-thin tail vs the natural table. forgeSpin-style ratcheting reel reveal (triumph
  audio on rare+, a thud on junk, slowmo toast on epic+); gold up front; item to the BAG via
  the forge-payout pattern; above-level rarities sit locked (canWield gates equip, not owning).
  Verified through the real UI incl. a 40k-roll odds sim matching the table exactly.

Tuning knobs left for Oliver (single constants): MIMIC_RATE (0.17), mimic base stats
(ENEMY.mimic 70hp/16dmg), hoard formula (150+tier*50, 2x bandedRarity(1)), GAMBLE_COST (480),
GAMBLE_ODDS table.

## Phase 19 — Oliver's playtest feedback batch (SHIPPED v1.75.0 → v1.77.0)
- [x] **v1.75.0 — Hero always visible (the Hollow spawn bug, root-caused TWICE over):** the occlusion
  ray started at `G.cam`, the smoothed follow-point AT the hero — a near-zero-length ray — so deco
  (canyon strata bands etc.) never faded. Every camera now stores its TRUE eye (`G.eye`); the wall
  LATE pass + a new 3D `occRay` (XZ + height band) cast from it; crossing deco goes ghost; obstacle
  fade threshold 90→40; fps exempt by design. Proven by manual `render()` driving (the test pane
  throttles RAF): crossers === ghosted in shoulder/buried/overhead at the exact reported spot.
  PLUS: Abyssal Descent scales much faster (hp ×1.16^n, dmg ×1.10^n, NEW speed ×1+0.025n, waves
  8+3n, cap→28, denser elites, rewards ×1+0.14n); damage numbers 19px / CRIT 32px golden shout
  (crit threaded through sweeps, finishers, projectiles) / heals 22px ♥ + ring on pet heals, with a
  Settings toggle; overhead cam: left-click anywhere = attack, right-click = dodge.
- [x] **v1.76.0 — a real mirror + pets that look like themselves:** mirror goes phantom when orbited
  behind; from the front a true REFLECTION (double beyond smoked glass, reflection-first draw
  order); lingering talk-prompt hidden; clickable top-left "ESC — leave" chip; RENAME your character
  (18 chars, `meta.heroName` per-slot); stats+loadout as a pull-down. All six pets rebuilt to match
  their descriptions (pup with wagging tail + ember mouth, cairn-backed whelp, tapering flame wisp,
  winged sprite with its cross, fat grinning coin with winglets, hooded wraith with chain).
- [x] **v1.77.0 — the Waystation reborn:** a fortress QUARTER — plaza with waystone pool/lanterns/
  paths + five themed wings (Market Garden, Forge Yard, walled Sparring Arena, Menagerie Nook,
  Mirror Pavilion) + the Dark Grotto for the Abyss stone; 2000×1270 bounds. Arena confines practice
  mobs (post-movement clamp; 0 XP/gold/drops), dummies = bolted 400hp skeleton sponges that reset
  (dps checker). SECRET STASH behind the Menagerie crates: E → +1000g with rotating cheeky lines.
  New trial-chamber music: 'Silent Descent' (Mixkit Free License). Full 24-layout regression GREEN.

## Phase 20 — Full-game playtest work order (SHIPPED v1.79.0 → v1.86.0)
One session from `docs/MASTER_UPDATE_2026-07-18.md`, shipped batch by batch (each verified in a real browser, VERSION3D bumped, pushed, confirmed live).

- [x] **Batch 0 (verify-only):** mimic takes damage + pet follows into runs — both already correct (lazy-spawn), no change.
- [x] **Batch 1 — v1.79.0 — New Game+ removed:** stripped the dead NG+ plumbing (HUD suffix, beginRun writes, luck term, mentions); kept `ngHp`/`ngDmg` as the generic enemy scalars. Re-gated the celestial 'ascended' achievement from "Reach NG+3" to the Abyssal Descent (later re-tuned to Floor 12 in Batch 3). Old saves with `meta.ngPlus>0` load clean.
- [x] **Batch 2 — v1.82.0 — unique bestiary for zones 4-8:** 10 new mobs, 2 per zone, each a distinct silhouette + one readable behavior + a role. Frostfell: frostshell (ice shell blocks frontal hits until chill/shatter cracks it) + frostlobber (arcing Chill shards). Emberdeep: magmaskit (burning trail patches, new `G.trails`) + embertotem (stationary vent, periodic fire ring). The Abyss: blinkstalker (telegraphed teleport behind you) + voidtether (wards nearby allies until it dies). Sunspire Palace: marblestatue (heavy marble shielder) + sunpriest (radiance healer-caster). Castle Duskmoor: siegeknight (shield + telegraphed overhead crush) + royalarcanist (arcane volleys). Wired into THEMEMOBS + each zone's kill-quest retargeted to a signature mob.
- [x] **Batch 3 — v1.83.0 — Abyssal Descent much harder + spice:** floor 1 is now a real fight (target ~13, batch 2, 0.8s interval, spawns bias toward the player as you fall); kept the steep hp/dmg curves + added caster attack-speed scaling (capped so telegraphs stay readable). Elite chance scales with floor; every 7th floor is ALL-ELITE; every 6th is a mimic HOARD. Boon/bane SHRINES every 5th floor — choose 1 of 2 random pacts, each a boon WITH a bane; they stack, persist the rest of the descent, show as HUD chips, reset on death (7 data-driven pacts through central `eff*` multipliers). Ascended gate re-tuned to Floor 12.
- [x] **Batch 4 — v1.84.0 — boss signature mechanics:** Ember Colossus (Crucible) marching quake rings; Marble Colossus (Rotunda) sweeping radiant light beam with pillar line-of-sight cover; Frost Sorcerer (Cracked Ring) blinks between pillars; Abyss King / Void Tyrant summon capped shades at phase 2; Void Tyrant (Summit) telegraphed collapsing floor tiles. New shockwave `delay` + `G.beam` + `G.collapse` systems.
- [x] **Batch 5 — v1.85.0 — Treasure Sprint overhaul:** rebuilt from 9 flat stage-seeded hops into a 12-platform VERTICAL course — true randomization (runSeed ^ stageIndex ^ per-visit counter), a ground dash-gauntlet, an ascending spiral tower (with a vertical-bob mover you ride up), and a drop-down to the chest. Physics-derived dash-gaps (170-205u, jump + mid-air dash; air-dash confirmed not ground-gated), normal gaps <=140, never two dash-gaps in a row. Timer computed from course length (~20-21s). Checkpoints on the tower so a fall resets to the last shelf. Geometric solvability harness: 0 fails across 30+ seeds.
- [x] **Batch 6 — v1.86.0 — small fixes:** Endless stage banner shows "FLOOR n" instead of the fake "ZONE 12/8"; corpse culling (dead non-boss enemies are spliced each frame so they can't pile up over a long Descent); death-screen button label is contextual ("Choose your class" when a class-less death routes to class select, else "Return to Hub").

Deliberately deferred: the three early bosses (Brute/Marksman/Warden) already have distinct signatures (slam/cleave/aimed volleys), so no lighter-version pass was needed. A full human-input traversal of the Treasure Sprint tower wasn't auto-verified (a naive autopilot can't ride the vertical mover) — solvability is proven geometrically instead.

## [Codex | 2026-07-18] Menu navigation icon handoff (SHIPPED v1.95.0)

- [x] Continued from Claude's clean v1.94.0 checkpoint after its usage cutoff; no partial game-file edit or generated asset needed reconciliation.
- [x] Sliced the supplied 10-icon voxel sheet into transparent, caption-free 256px assets: Resume, Pause, Settings, Sound On/Off, Music, Fullscreen, Back, Title/Leave, and Character Sheet.
- [x] Wired the icons into the title menu, HUD pause control, pause menu, audio settings, character entry, fullscreen, leave actions, and recurring Back controls while retaining clear text labels and existing behavior.
- [x] Sound Effects switches between the on/off artwork at 0%; browser-tested at 1920px desktop and 390px mobile with no clipping or lost hit targets; inline JavaScript syntax and `git diff --check` pass.

## [Codex | 2026-07-18] True pause audio freeze (SHIPPED v1.96.0)

- [x] Pause now suspends the Web Audio context, freezing procedural combat sounds, sourced weapon swings, and looped effects at the same instant as simulation state.
- [x] Streamed music and active stings pause at their current playback positions; Resume restores them, while leaving for the Hub/title discards obsolete combat audio.
- [x] Audio-setting interactions remain silent while paused, including the edge case where the audio context is first created from the pause menu.
- [x] Real-browser verification: context transitioned `running → suspended → running`; `G.time` remained bit-for-bit unchanged across multiple paused seconds; inline JavaScript syntax and `git diff --check` pass.

## [Codex | 2026-07-18] Status-effect + rarity icon set (SHIPPED v1.97.0)

- [x] Identified the correct 11 downloaded files and preserved the unrelated five armor-piece downloads; removed their baked checkerboards and normalized each requested emblem to a transparent 256×256 PNG.
- [x] Added Burn, Chill, Venom, Rune Mark, Radiance, and Corruption icons to affinity/status descriptions and the in-world enemy status-stack renderer.
- [x] Added Common, Uncommon, Rare, Epic, and Legendary icons to the shared rarity badge helper, automatically covering item rows, pickup comparisons, gear details, and the test bench.
- [x] Real-browser verification confirmed the rarity emblem renders at menu scale and all six status images preload for the canvas overlay; inline JavaScript syntax and `git diff --check` pass.

## [Codex | 2026-07-18] Equipment-slot icon set (SHIPPED v1.98.0)

- [x] Mapped the five downloaded files in the supplied order to Helmet, Chestplate, Leggings, Amulet, and Ring; removed baked checkerboards and normalized them to transparent 256×256 PNGs.
- [x] Added one shared `slotIcon()` helper and wired it into the Gear screen, bag category headings, armor/trinket pickup comparisons, and mirror/loadout panel.
- [x] Expanded the Gear slot label column for a readable 34px emblem while keeping the existing item information and hit targets intact.
- [x] Real-browser verification passed at desktop and 390×844 mobile widths with all five icons visible, correctly ordered, and unclipped; inline JavaScript syntax and `git diff --check` pass.

## [Codex | 2026-07-18] Event + reward icon set (SHIPPED v1.99.0)

- [x] Mapped the ten-file 2:57 PM download batch in the supplied order; preserved the separate 3:01 PM batch; removed baked checkerboards and normalized all artwork to transparent 256×256 PNGs.
- [x] Added Treasure Chest, Mimic, Secret Rift, Boss Skull, Trophy, Quest Marker, Magic Socks, Bag Slots Pack, Level Up, and Achievement Badge icons through one shared `eventIcon()` helper.
- [x] Wired the set into chest/mimic/secret/quest/level/achievement notifications, the quest tracker, boss health display, Treasure Sprint timer, Victory and Achievements screens, HUD XP label, and Quartermaster upgrade rows.
- [x] Extended `toast()` with a safe optional icon node while retaining text-node rendering for all messages; real-browser HUD verification passed, all ten assets returned HTTP 200, and inline JavaScript syntax plus `git diff --check` pass.

## [Codex | 2026-07-18] Damage-type icon set (SHIPPED v1.100.0)

- [x] Mapped the preserved three-file 3:01 PM batch in the supplied order to Physical, Ranged, and Magic; removed baked checkerboards and normalized each to a transparent 256×256 PNG.
- [x] Added save-safe shared `damageTypeId()`, `damageTypeIcon()`, and `damageTypeHTML()` display helpers; combat calculations and stored weapon schemas are unchanged.
- [x] Damage presentation now consistently distinguishes magic weapons, ranged physical weapons, and melee physical weapons across bag rows, comparisons, pickup details, Gear, shop details, and mirror stats.
- [x] Real-browser verification passed with Rusty Sword → Physical, Longbow → Ranged, and Frost Wand → Magic; inline JavaScript syntax and `git diff --check` pass.

## [Codex | 2026-07-18] Soul Essence, key, and class emblems (SHIPPED v1.101.0)

- [x] Mapped the six-file 3:07 PM download batch to Soul Essence, Key, Warrior, Ranger, Mage, and Reaper; removed the baked checkerboards and normalized each to a transparent 256×256 PNG.
- [x] Replaced the HUD XP emblem with Soul Essence, added the current class emblem to the class-rank bar, and replaced Ancient Key text emoji in pickup, unlock, and rarity-unlock notifications.
- [x] Replaced the four class emoji identities throughout shared class presentation with the new voxel emblems, covering class selection, class tabs, save summaries, rank screens, trials, and Waystation displays.
- [x] Real-browser verification passed at 1440×900 and 390×844: all six assets returned HTTP 200, HUD icons stayed inside their labels, all four class tabs rendered without horizontal overflow, no browser errors occurred, and `git diff --check` passed.

## [Codex | 2026-07-18] Warrior + Ranger skill icon batch (SHIPPED v1.102.0)

- [x] Mapped the eight-file 3:11 PM download batch in supplied order to Cleave, Shockwave Stomp, Charge, Berserk, Deadeye, Volley, Tumble, and Hunter's Mark; removed baked checkerboards and normalized each to a transparent 256×256 PNG.
- [x] Replaced the eight legacy skill emojis across the class tree and combat skill buttons, retaining numeric cooldowns and lock states over the artwork.
- [x] Wired Volley, Piercing Shot/Deadeye, Tumble, and Hunter's Mark artwork into Ranger's current rank-choice engine and its live HUD; skill-choice cards now show the matching voxel emblem too.
- [x] Fixed class-unlock and class-switch toasts to pass the recently added class artwork as an icon rather than rendering its trusted HTML helper as literal text.
- [x] Real-browser verification passed at 1440×900 and 390×844: all eight assets returned HTTP 200, every Warrior icon and the matching active Ranger icons rendered in 50px combat buttons, class-tree icons stayed readable without horizontal overflow, no browser errors occurred, and `git diff --check` passed.

## [Codex | 2026-07-18] Mage + Reaper skill icon batch (SHIPPED v1.103.0)

- [x] Double-checked the twelve-file 3:24–3:25 PM download batch visually and mapped it in supplied order to Elemental Bolt, Nova, Blink, Arcane Tempest, Reap, Soul Cleave, Wraith Form, Void Pull, Soul Siphon, Gravebind, Shadow Step, and Death Vortex.
- [x] Removed baked checkerboards, normalized the art to transparent 256×256 PNGs, and honored the requested underscore filenames; the newer Wraith Form and Death Vortex files are the retained replacement versions.
- [x] Replaced all four live Mage skill emojis. Reap and Shadowstep use their exact matching art, while the current life-draining Soul Harvest uses Soul Siphon artwork because its implemented damage-and-heal behavior matches that concept.
- [x] Bundled Soul Cleave, Wraith Form, Void Pull, Gravebind, and Death Vortex for the planned expanded Reaper kit without incorrectly assigning them to unrelated current mechanics; in particular, Death Vortex remains distinct from pulling behavior.
- [x] Real-browser verification passed: all twelve PNGs returned HTTP 200, the seven live mappings resolved to their intended icon classes, the full contact sheet was visually checked, no browser errors occurred, and `git diff --check` passed.

## [Codex | 2026-07-18] Missing Warrior, Ranger, and Mage skill icons (SHIPPED v1.104.0)

- [x] Distinguished the requested twelve-image 3:32 PM class-skill batch from the separate ten-image 3:36 PM item/UI batch, then visually confirmed the supplied Warrior → Ranger → Mage ordering.
- [x] Removed baked checkerboards, normalized all twelve images to transparent 256×256 PNGs, and saved them under the exact requested underscore filenames.
- [x] Wired the four mechanically matching concepts into current skills: Iron Guard artwork on Guardian Bulwark, Snare Trap on Spike Trap, Camouflage on Smoke Bomb, and Rune Barrier on Wizard Barrier.
- [x] Bundled Shield Bash, Whirlwind, Execution, Quickshot, Rapid Fire, Elemental Beam, Gravity Well, and Elemental Overload for their planned class-kit skills without misassigning them to unrelated current abilities.
- [x] Real-browser verification passed: all twelve assets returned HTTP 200, the four live mappings resolved correctly, the normalized contact sheet was visually checked, no browser errors occurred, and `git diff --check` passed.

## [Codex | 2026-07-18] Item-action icon set (SHIPPED v1.105.0)

- [x] Visually confirmed the separate ten-image 3:36 PM batch in supplied order as Equip, Sell, Bag/Stash, Buy, Forge/Fuse, Fortune's Bag/Gamble, Respec, Compare, Auto-sell/Auto-bag, and Sort.
- [x] Removed baked checkerboards, normalized all ten icons to transparent 256×256 PNGs, and added a shared `actionIcon()` presentation helper.
- [x] Wired the action artwork into loot decisions, bag equip/sell/sort rows, hub bag and forge controls, forge actions, Fortune's Bag, class equip/respec, shop purchase and compare affordances, and combat auto-sell/auto-bag toggles.
- [x] Real-browser verification passed: every PNG returned HTTP 200, all ten CSS classes and UI references resolved, the normalized contact sheet was visually checked, no browser errors occurred, and `git diff --check` passed.

## [Codex | 2026-07-18] Canonical All Stats icon panel (SHIPPED v1.106.0)

- [x] Audited the newest download batch and found ten new stat images rather than eleven: the missing artwork was Magic Damage. Visually mapped the remaining files without shifting their canonical order.
- [x] Removed baked checkerboards and normalized Max HP, Damage/Power, Attack Speed, Move Speed, Critical Chance, Lifesteal, Defense, Dodge Cooldown, Skill Cooldown Reduction, and Gold Find to transparent 256×256 PNGs.
- [x] Reused Bladefall's existing Magic Damage emblem for the missing eleventh slot and added one shared `statIcon()` presentation helper for the full set.
- [x] Corrected All Stats to always render all eleven canonical rows in the supplied order, including zero-value Magic Damage and Skill Cooldown Reduction rows that were previously hidden.
- [x] Real-browser verification passed: all eleven displayed assets returned HTTP 200, every label/icon mapping resolved in canonical order, the completed panel was visually checked, no browser errors occurred, and `git diff --check` passed.

## [Codex | 2026-07-18] Weapon Compare icon replacement (SHIPPED v1.107.0)

- [x] Confirmed the newest 3:55 PM download as the improved comparison artwork: two weapon cards with explicit green upgrade and red downgrade arrows.
- [x] Removed the baked checkerboard, normalized the replacement to a transparent 256×256 PNG, and replaced only `action_compare.png`; all compare interactions and references remain unchanged.
- [x] Real-browser asset verification and `git diff --check` passed.

## [Codex | 2026-07-18] Hub bag equip synchronization fix (SHIPPED v1.108.0)

- [x] Fixed Pause → Bag equipment swaps at the Waystation updating only `meta.hero` while leaving the live `G.p` hub character on its previous weapon/gear.
- [x] Hub equips now copy the banked weapon and gear into the live player immediately, recompute armor/HP, persist normally, and remain correct after closing the bag or resuming play.
- [x] Verified the hub equip regression in a real browser and passed `git diff --check`.

## [Codex | 2026-07-18] Caster grip and equipped-weapon color fixes (SHIPPED v1.109.0)

- [x] Separated cosmetic edge-glow color from the weapon's base blade/material color, fixing neutral swords and axes incorrectly rendering as red on the live hub character while appearing correct in the Mirror.
- [x] Added dedicated held poses for staffs, legacy rods/scepters, wands, and orbs: long focuses stay upright ahead of a bent gripping arm, while compact focuses point outward instead of extending backward through the forearm.
- [x] Verified neutral melee color plus staff, scepter, and wand idle/attack poses in the real browser; `git diff --check` passed.

## [Codex | 2026-07-18] Mirror controls, live stats, and character naming (SHIPPED v1.110.0)

- [x] Release pointer lock immediately when entering the Mirror so the mouse is available for its controls without an extra click or Escape press.
- [x] Add a clear Mirror View dropdown with a dedicated All Live Stats & Loadout option covering the canonical eleven live stats and equipped gear.
- [x] Promote character renaming into a labeled Save Name control with Enter-key support and persistent save behavior.
- [x] Substitute the saved character name into player-specific story narration, with a lore-friendly fallback for unnamed saves.

## [Codex | 2026-07-18] Proximity-based Waystation title cards (SHIPPED v1.111.0)

- [x] Hide floating hub interactable title cards outside a 230-unit discovery radius instead of displaying every label across the Waystation at once.
- [x] Preserve the stronger highlighted state inside close interaction range and immediately hide stale highlights when the player walks away.

## [Codex | 2026-07-18] Camera snap-spike guard (SHIPPED v1.112.0)

- [x] Route desktop pointer-lock and mobile drag camera input through one finite, per-event angular guard so malformed or heavily coalesced deltas cannot abruptly whip the view.
- [x] Discard the first mouse delta after pointer-lock acquisition, which browsers can report from the stale pre-lock cursor position.
- [x] Preserve continuous fast turning and existing sensitivity settings without adding camera-follow latency.

## [Codex | 2026-07-18] Hub side-control cleanup and icon assignments (SHIPPED v1.113.0)

- [x] Hide Auto-sell and Auto-bag side controls while walking around the Waystation; restore both automatically in dungeon gameplay.
- [x] Define distinct, filename-ready icon assignments for all ten hub NPCs and activities without conflating Mirror, wardrobe, training, or descent concepts.

## [Codex | 2026-07-18] Pet Yard naming and Training Bestiary (SHIPPED v1.114.0)

- [x] Replace the unclear “Menagerie” name with the simpler “Pet Yard” in all player-facing Waystation text and current internal labels.
- [x] Expand the Sparring Post into Training & Bestiary: every zone-discovered regular enemy and boss has a separate Info action while spawning remains available.
- [x] Bestiary popups show a creature portrait emblem, base health/damage/speed, attack range, element, weakness, combat tell, and short lore entry.
- [x] Preserve stakes-free practice behavior, including no death penalty, XP, gold, or loot, and spawn bosses singly instead of in pairs.

## [Claude | 2026-07-18] Voxel-art Batch 2 — six base hub NPCs (SHIPPED v1.115.0)

- [x] Added shared `hubNpcModel(n,t)` helper — one distinct voxel model per approved NPC, no palette-swap reuse.
- [x] Quartermaster: gold diamond tabard, held ledger + gold key-ring, scroll backpack, white spiky hair (sharp/skeptical).
- [x] Keeper: white mask, layered purple/black robe + gold hem, shoulder mantle, scissors + draped cloth (elegant/eccentric).
- [x] Drillmaster: dark-red + gold cuirass, pauldrons, crossed arms, dark hair+beard, sheathed sword at the hip (stern).
- [x] Smith: now a real figure beside the forge — white hair+beard, orange scarf, leather apron, glowing ember gauntlet, hammer over the shoulder (warm/boisterous).
- [x] Beastkeeper: dreadlocks, gold circlet, fur mantle, tall golden crook, with a black panther at her side (glamorous/dangerous).
- [x] Warden's Shade base: mournful spectral knight-woman — tattered purple gown/cuirass, glowing visor, dissolving cloak fragments, silver sword point-down (replaces the old generic hooded box).
- No changes to AI, dialogue, quests, drops, IDs, or save schema. Parse-clean; drawWaystation + run/update pump verified error-free in-browser (WebGL screenshots time out headless).
- Next: Batch 3 pets, Batch 4 bosses, Batches 5-6 mobs. Shade zone variants (Batch 7) still pending art.

## [Claude | 2026-07-18] Voxel-art Batch 3 — six pets aligned to approved art (SHIPPED v1.116.0)

- [x] Ember Pup: charcoal body with glowing lava veins, TALL pointed ears (ember-lit), ember maw, gold collar-tag, flame tail (was floppy-eared plain pup).
- [x] Stone Whelp: layered plated stone back, small back horns, teal glowing eyes, gold collar-tag (eyes were warm/orange).
- [x] Pale Wisp: rebuilt as the hooded blue spirit-LANTERN it is in art + flavor ("lantern-light") — caged blue flame, finial, watching eyes, ghost-fire (was a generic flame taper).
- [x] Mending Sprite: now a green leaf-fairy — leaf cap, fairy ears, satchel + potion vial, a cupped healing spark (dropped the medical-cross reinterpretation).
- [x] Coin Sprite: rebuilt as a hooded coin-golem — blue eyes, coin-crescent staff, coin purse, orbiting coins (was a coin-with-a-face).
- [x] Grave Wraith: added the pale SKULL face + a swinging soul-censer + purple tendril wings (was a faceless hooded wisp with a chain).
- Palettes still driven by each pet's data body/accent; rarity aura + shadow + label logic untouched. No stat/AI/save changes. All six drawPet3 branches render error-free in-browser.

## [Claude | 2026-07-18] Voxel-art Batch 4 — eight bosses aligned to concept art (SHIPPED v1.117.0)

- [x] The Brute: red-iron plate, huge pauldrons, and the signature chiselled STONE SLAB greatsword over the shoulder.
- [x] The Fallen (type key 'warden'): now a tragic corrupted Bladeborn — black-and-gold plate, purple corruption fire off the sword shoulder, spiked gilt crown-helm, blade held point-DOWN.
- [x] Hollow Marksman (type key 'archer'): ornate GOLDEN recurve longbow, gilt breastplate/hood band, a full quiver sheaf.
- [x] Frost Sorcerer: wizard hat replaced with a jagged ICE-CRYSTAL crown; faceted crystal staff.
- [x] Ember Colossus + Marble Colossus split — they shared the 'colossus' key and rendered identically. Ember is now a basalt FURNACE SIEGE ENGINE (black rock, molten seams, furnace maw, shoulder smokestacks); Marble is a radiant white-and-gold PALACE GUARDIAN with column-shoulders, a glowing gold core, and a sunburst halo — never an ember recolor (branches on stage theme).
- [x] Abyss King: added long reaching clawed arms + a cloak dissolving into motes.
- [x] The Abyss King, Awakened (type key 'tyrant'): fully redesigned from the old eldritch tentacle-mass into the ASCENDED king — a black-hole void heart with an accretion ring, a radiant gold+void sun-crown, six floating blades orbiting, and purple lightning. Now visually related to the Abyss King and clearly surpasses every other boss.
- Hitboxes (r/h), AI, shot data, type keys, save/music compat all unchanged — visual only. hitFlash feedback preserved on the colossus split. All eight branches render error-free in-browser.

## [Claude | 2026-07-18] Voxel-art Batch 5 — core mobs aligned to concept art (SHIPPED v1.118.0)

- [x] Gave distinct `look` models to the seven core mobs that previously shared the generic recolored-brute / winged-blob fallback:
  - Grunt → helmeted footsoldier with sword + round wooden shield.
  - Emberling → flaming rock imp, fire-crowned head, dragging chain.
  - Frostling → low ice beast on all fours with crystal spines + glowing eyes + fangs.
  - Toxling → hunched swamp beast with a glowing poison belly-sac + mushroom back.
  - Shadeling → purple skeletal wraith, glowing ribs, reaching claws, tattering to nothing.
  - Sparkling → floating faceted arcane diamond with radiating crystal shards.
  - Flyer → fanged purple bat-demon with broad membrane wings.
- Bones, Slime, and the Treasure Goblin already had faithful distinct models (unchanged). Element/status/AI/stats/save untouched — visual only via a new `look` field. All ten core mobs render error-free in-browser.
- Note: the 21 zone-specific mobs (mob sheets 2-3) ALREADY have unique per-mob look models from the earlier bestiary work (jackal, spitter, boar, spore, sentinel, revenant, frostshell, lobber, skitter, totem, stalker, tether, priest, statue, knight, arcanist, mimic, wraith, caster, slimelet). Batch 6 will spot-check those against the concept sheets rather than rebuild.

## [Claude | 2026-07-18] Design Studio — in-game review turntable for every voxel model (SHIPPED v1.119.0)

- [x] New Pause → Character → "🎨 Design Studio": a turntable (reuses the Weapon Studio pedestal/camera) that spins any approved model on a plinth, with a grouped picker (Cast / Pets / Bosses / Mobs), Prev/Next, and a Spin toggle.
- [x] Covers all 50 in-world designs: 6 hub NPCs (incl. the Warden's Shade, whose body was factored into reusable `drawShadeModel`), 6 pets, 8 bosses (Ember + Marble Colossus shown separately via a temporary stage-theme override), and 31 mobs.
- [x] Per-group camera framing (pets close, bosses pulled back). No save/AI/balance impact — pure viewer. Exposed `openDesignStudio`/`designSet`/`DESIGNS` on `__BF3`. All 50 entries render error-free.

## [Claude | 2026-07-18] Folded Design Studio into the Weapon Studio QA page (SHIPPED v1.120.0)

- [x] Per Oliver: the standalone Design Studio button is gone; the Weapon Studio (Pause → Character → "🗡 Weapons & Designs") now has a category tab row — Weapons / Cast / Pets / Bosses / Mobs.
- [x] Weapons tab keeps the full weapon turntable (Swing/Auto/Spin). The four design tabs swap the same plinth to spin any NPC/pet/boss/mob model, with Prev/Next + Spin, reusing one QA surface.
- [x] Removed the dead buildDesignPanel/openDesignStudio-panel path; openDesignStudio is now a thin alias (opens the studio on a design category, used by __BF3 tooling). Verified all category switches render error-free.

## [Codex | 2026-07-19] v1.135.0 � desktop navigation, complete perks, and equipment/pet art
- Shipped wide desktop Pause layout (zero overlay scroll at 1600x900), centered Mirror stats, focused-input J/K/L protection, intentional NPC facing, and separate Main Levels / Trial Chambers Waystation navigation with player-facing Level numbering.
- Expanded permanent shop perks to all 11 live character stats, standardized ten ranks, added numerical rank-10 capstones and stat icons, enforced existing safety caps, and migrated/refunded legacy over-cap purchases.
- Integrated 31 approved weapon icons, 33 armor icons, and all 6 pet portraits into Bag/Shop/Forge/Pet Yard paths with legacy runtime-render fallbacks.
- Browser QA: WebGL compiled with the concurrent v1.134 lighting overhaul preserved; no console errors; name input, 11 perk rows, rank cap, +50% Arcana, legacy refund, asset HTTP responses, and pet natural dimensions verified.


## [Codex | 2026-07-19] v1.136.0 — Treasure Sprint modular parkour director
- Replaced the fixed dash/spiral/drop recipe with 11 authored section families, selecting 5–7 unique families per visit plus two treasure-tower finales.
- Added multi-band vertical routes, ascents/descents, recovery shelves, safe/fast forks, elevated spring chains, moving elevators, elevated crumbles, phasing platforms, checkpoints, and section-derived timers.
- Added recent-run opener avoidance and deterministic course telemetry (seed, family order, finale, peak, bands, budget).
- Real-browser muted QA: 20/20 samples had unique in-run families, 3+ elevation bands, 5–7 sections, and no consecutive repeated opener/finale pair; observed peak range 427–1351. Elevated pads, vertical mover carry, and phase on/off states verified in the active update loop. Console: 0 errors, 0 warnings.

## [Codex | 2026-07-19] v1.142.0 — selected-Warden title action
- Removed the direct Abyssal Descent shortcut from the title screen; the endless mode remains available from its in-world Waystation monument.
- Promoted ENTER THE ABYSS into the largest, animated primary title action.
- The primary action now identifies the selected save slot, Warden name, character level, and equipped class; corrected slot summaries to read the class from the selected mode save.
- Preserved and completed the queued gradient-sky/sun shader work already present in the game file.
- Real-browser muted QA covered populated/empty save summaries, title hierarchy, absent Descent shortcut, gameplay render, WebGL, and console health at 1600×900.

## [Codex | 2026-07-19] v1.145.0 — Hitless difficulty identity
- Renamed “Choose your risk” to “Choose Your Difficulty.”
- Replaced the reused Hitless trophy with a dedicated transparent 512px violet void-skull: horned obsidian crown, predatory fangs, third-eye rune, and purple energy fractures, deliberately more threatening than Hardcore.
- Added a restrained purple final-tier card treatment for Hitless while preserving locked/selected behavior.
- Real-browser muted QA at 1600×900: all three cards render, Hitless remains readable at UI scale, WebGL active, console 0 errors/warnings.

## [Codex | 2026-07-19] v1.146.0 — full-screen title reveal
- The entire opening title screen now responds to pointer/touch input; players no longer need to hit the prompt itself. Keyboard reveal remains supported.
- Replaced the bordered prompt pill with larger unboxed “CLICK ANYWHERE TO BEGIN” typography, using a warm text glow, breathing scale, and pulsing luminosity.
- Real-browser muted QA verified a pointer event in the upper corner reveals the menu, computed border/background are absent, WebGL remains active, and console reports no errors/warnings.

## [Codex | 2026-07-19] v1.147.0 — restrained torch lighting
- Reduced torch point-light energy to roughly one quarter of its previous peak and narrowed flicker amplitude, preventing stacked nearby torches from bleaching material colors.
- Shrunk additive flame halos from radius 22 to 10, reduced bloom opacity by 80%, and darkened emissive flame cores while preserving warm navigation readability.
- Real-browser muted QA in the 18-torch Waystation view verified local colors remain visible, flames still read clearly, WebGL stays active, and console reports no errors/warnings.

## [Codex | 2026-07-19] v1.148.0 — Pet Yard visual rebuild
- Replaced the generic item-row layout with a dedicated Pet Yard: large rarity-lit active-companion hero panel, full portrait, species/rarity identity, flavor text, role/stat badges, five-step training track, and grouped actions.
- Rebuilt owned and purchasable companions as spacious responsive cards with full unclipped names, readable combat roles and cadence, rarity accents, complete portraits, flavor, training progress, and aligned Equip/Sell/Buy controls.
- Centered incomplete collection rows, separated Name Tags/Back into a balanced footer, and confined overflow to the collection pane when needed.
- Real-browser muted QA at 1600×900 with all six pets owned and fully trained: 0 clipped names, balanced 3+2 collection, zero page scroll, all actions present, WebGL active, console 0 errors/warnings.

## [Codex | 2026-07-19] v1.149.0 - forward weapon carry poses
- Corrected the shared third-person hand transform so idle swords, daggers, axes, mauls, wands, orbs, staffs, rods, and scepters project their business end in front of the Warden instead of behind the body.
- Kept long casting implements on a readable forward/upward lean and preserved the established bow, scythe, first-person, and active attack-animation rigs.
- Real-browser muted QA covered sword, axe, greatblade, hammer, staff, rod/scepter-family, wand/orb-family, and bow states; all attack timers completed normally and player transforms remained finite.

## [Codex | 2026-07-19] v1.150.0 - Class Trainer respec skill trees
- Replaced the destructive one-click Respec flow with a dedicated full-screen RPG skill-tree builder featuring connected rank nodes, class-colored branches, selected alternatives, future-rank locks, innate roots, and capstone endpoints.
- Ranger now exposes all 16 rank 2-9 skill/passive options in one staged build screen; Warrior, Mage, and Reaper show both complete combat paths and every ability contained in each path.
- Respec choices are staged without changing saves or spending gold; one 300g charge applies only on final confirmation, while Back leaves the existing build untouched. Ranger's previously missing Respec entry now appears correctly.
- Muted real-browser QA at 1600x900 and 1366x768 verified no page scrolling, persistent footer actions, all four class trees, locked/selected states, free preview/back behavior, single-charge confirmation, and save-compatible class-state updates.

## [Codex | 2026-07-19] v1.151.0 - physical thrown-weapon handoff
- Charged javelins, battle axes, and scythes now visibly leave both third-person and first-person hands at release instead of remaining duplicated on the Warden.
- Returning axes and scythes stay absent until their matching projectile reaches the player; javelins ready a replacement after 0.36s so their thrown spear can remain visible in flight without blocking continued play.
- Added a dedicated full-length javelin projectile model (shaft, spearhead, and fletching) instead of reusing the small arrow mesh, and blocked ghost attacks during each empty-hand interval.
- Muted real-browser QA verified all three charge families, return-token synchronization, fixed javelin re-equip timing while its projectile remains airborne, first/third-person empty-hand rendering, and normal attack availability after recovery.

## [Codex | 2026-07-19] v1.152.0 - cinematic class rank-choice cards
- Rebuilt the rank-up skill/passive choice overlay as a wide, class-colored two-card comparison screen instead of two sparse text rows.
- Increased approved skill artwork from 30px inline marks to 112px illuminated emblems inside dedicated 132px portrait frames, with clearer names, roles, cooldowns, combat-bar slots, descriptions, and choice affordances.
- Added stronger hierarchy, class crest/rank framing, responsive hover depth, side-by-side desktop comparison, stacked compact layout below 820px, and J/K keyboard labels plus functional J/K selection.
- Muted real-browser QA at 1600x900 and 1366x768 verified skill and passive variants, exact icon sizing, two-card layout, zero overlay/page scrolling, and responsive fit.

## [Codex | 2026-07-19] v1.153.0 � Compact HUD + combat-earned mana
- Shipped the approved compact dark-fantasy HUD: prominent HP and mana bars, with character XP and class-rank XP balanced side-by-side in distinct cyan and violet/amber treatments.
- Added a save-safe 100-point mana system. Skill slots cost 20/30/40/50 mana; insufficient mana blocks use and is shown on the skill controls.
- Mana never regenerates from waiting. Ordinary weapon hits restore 4 mana and weapon kills restore an additional 12; skill/designated attacks and training targets cannot farm it.
- Verified in a real muted browser at 1600x900 and 1366x768, including skill spending, insufficient-mana blocking, hit/kill recovery, no idle regeneration, and old-save migration.

## [Codex | 2026-07-19] v1.154.0 - Hardcore difficulty identity
- Added a deep red background, border, glow, hover treatment, and title color to the Hardcore difficulty card while preserving Hitless as the more intense purple final tier.
- Verified the complete Normal / Hardcore / Hitless visual progression in a real muted browser at 1600x900.

## [Codex | 2026-07-19] v1.158.0 - Illustrated Wardrobe overhaul
- Rebuilt the Wardrobe as three spacious illustrated galleries for Capes, Trails, and Weapon Glows, with clear equipped, wear, remove, locked, and unlock-goal states.
- Generated, background-extracted, optimized, and integrated 14 distinct premium voxel cosmetic icons: five capes, five trails, and four weapon glows. Hitless Edge remains the visual apex with a white-violet skull-and-lightning treatment.
- Verified all assets load, equip/remove persists, locked rewards cannot be selected, and the complete menu needs no scrolling at 1600x900 or 1366x768 in a real muted browser.

## [Codex | 2026-07-19] v1.159.0 - Unified RPG menu design system
- Applied a forged Bladefall frame, semantic color themes, stronger typography and section hierarchy, ornamented controls, clearer selected/locked/disabled states, and consistent hover/focus feedback to every overlay menu.
- Preserved bespoke title, Mirror, and studio identities while normalizing Pause, Bag, Gear, Shop, Forge, Wardrobe, Achievements, Classes, Trainer, Quest Board, Pet Yard, Bestiary, Waystation, save/difficulty, Credits, and dialogs.
- Made Pause Resume a full-width primary action and confined long Shop and Waystation content to dedicated internal panes rather than scrolling the whole page.
- Verified representative menu families in a muted real browser at 1920x1080, 1600x900, and 1366x768 with no console errors or save/gameplay logic changes.

## [Codex | 2026-07-19] v1.160.0 - Illustrated class passive progression
- Generated and integrated 16 individual transparent voxel passive icons grounded in the real class definitions: two Warrior paths, ten Ranger innate/branch/capstone upgrades, two Mage paths, and two Reaper paths.
- Replaced generic passive diamonds and stars in rank-up choices and Drillmaster trees with readable, class-colored gameplay emblems; rank-10 legacy path upgrades intentionally retain the same learned path identity.
- Optimized all masters to 256px transparent PNGs (about 1.2 MB total) and verified every asset loads in its correct node at 1600x900 and 1366x768 with no console errors.

## [Codex | 2026-07-19] v1.161.0 - Bag equipment paper-doll
- Rebuilt Bag as a two-pane equipment screen: inventory on the left, current Warden and vertically aligned equipped slots on the right.
- Added a voxel paper-doll assembled from the actual equipped weapon, helmet, chestplate, and leggings art, plus correct weapon/armor/amulet/ring slot icons and names; Inspect Character opens the full 3D Mirror model.
- Removed bag item-name ellipsis and enabled clean multi-line wrapping. Verified six equipped slots, all art loads, a 74-item long-name stress test has zero clipped names, and 1600x900 / 1366x768 produce no console errors.

## [Codex | 2026-07-19] v1.162.0 - Companion stakes, presentation, and save safety
- Added vertically aware companion following, independent scalable pet HP, enemy/projectile damage against pets, and expedition-long pet defeat that clears only after returning to the Waystation. Each Pet Yard training rank now improves companion HP as well as its role stat.
- Shortened the thrown axe's outbound range and increased its flight speed so it visibly returns to the hand much faster.
- Added a polished right-edge Mirror control that independently hides or restores the character menu, leaving the full model unobstructed when desired.
- Made the sun world-relative with a slow orbit instead of pinning it to the camera, preserved all surviving trial gear on the transition into the Waystation, and replaced the Spore creature's mismatched sword-kill accent with a toxic collapse sound.
- Rewrote the opening setup in direct language: the Abyss King's corruption, the danger to humanity, Ian as the last fallen Bladeborn and humanity's former final hope, and the player's goal are now explicit.
- Generated and integrated twelve transparent illustrated skin emblems, used Knight as the global change-your-look icon, expanded the skin gallery, and refined the HUD's forged frame while preserving its side-by-side character/class progression and mana system.
- Verified transparent assets, skin layout, trial-gear banking, vertical pet catch-up, pet defeat persistence and hub revival, Mirror toggle behavior, syntax, and muted desktop presentation at 1600x900.

## [Codex | 2026-07-19] v1.166.0 - Achievement icon suite
- Generated and integrated 11 unique transparent voxel achievement emblems: First Blood, Boss Hunter, Veteran, Untouchable, Arsenal, Archmage, Deadeye, Slayer, Kingslayer, World's End, and Ascended.
- Rebuilt achievement cards around 76px artwork with locked grayscale treatment, compact lock badges, clearer typography, and responsive two-column presentation.
- QA: muted real Chromium at desktop viewport; verified 0/11 and 11/11 states, all image loads, menu scrolling, and zero console errors.


## [Codex | 2026-07-19] v1.167.0 - Organic mob loot economy
- Reduced ordinary enemy gear-drop chance from 16% to 5.3% and elite drop chance from guaranteed to 33%, including Abyssal Descent.
- Added a steeper organic rarity curve (~82.3% Common / 15.1% Uncommon / 2.4% Rare / 0.24% Epic in a 100k-roll baseline QA sample).
- Organic regular/elite kills are hard-capped at Epic and can never drop Legendary; bosses, chests, mimics, treasure goblins, and authored rewards retain their distinct reward tables.
- QA: muted real Chromium, v1.167.0 loaded, 100,000 organic rarity rolls produced zero Legendary results, zero console errors.


## [Codex | 2026-07-19] v1.169.0 - Per-skill mana balance
- Replaced slot-based 20/30/40/50 mana costs with individual 8-26 mana costs based on each ability's damage, cooldown, mobility, control, sustain, immunity, and encounter impact.
- Balanced every current Warrior, Ranger, Mage, and Reaper ability, all legacy alternate-path skills, and all eight Ranger v2 skill-tree choices.
- Added mana costs to skill-choice cards, class skill descriptions, combat tooltips, and both modern and legacy respec trees so tradeoffs are visible before committing a build.
- Reference principle: AQW-style cheap repeatable attacks, moderate control/sustain, premium major defenses and finishers, translated to Bladefall's 100-mana pool and regeneration model.
- QA: muted real Chromium; verified full cost matrix, Ranger tree labels, an actual Volley cast consuming exactly 11 mana and starting its 5s cooldown, and zero console errors.


## [Codex | 2026-07-19] v1.170.0 - Waystation label head clearance
- Raised every nearby Waystation NPC/station label above its visible head or prop silhouette instead of projecting from a low generic origin.
- Added prop-aware height anchors for boards, chests, mirrors, sparring posts, the Abyss monument, and the Beastkeeper; the Smith label now follows the Smith's actual offset position beside the anvil.
- Added extra screen-space clearance so labels do not visually cover faces, tools, or workstation art.
- QA: muted real Chromium at the Smith/Exchange cluster; verified label anchors and zero console errors.


## [Codex | 2026-07-19] v1.171.0 - Exact 10% mimic rule
- Set every eligible world chest to an exact 10% mimic chance; bonus sprint reward chests remain protected.
- QA: muted real Chromium verified 0.099 becomes a mimic, the 0.100 boundary does not, bonus chests never convert, and zero console errors.


## [Codex | 2026-07-20] v1.206.0 - Eight-zone navigation and combat-space pass
- Executed the locked level critique and design principles across all eight Main Levels and both campaign areas per zone: combat now lives on broad, stable, readable floors, while movers, phasing shards, crumbling runs, spirals, floes, aqueduct beams, and similar traversal tests are combat-free.
- Re-authored pacing around warmups, three escalating arena beats where appropriate, quiet traversal gaps, and protected pre-boss breathers. The only deliberate edge-combat set-pieces are Ruined Keep's widened Broken West Span and Castle Duskmoor's broad Last Bridge sanctuary.
- Strengthened golden-path readability and destinations: The Outskirts remains an open sunny meadow with a worn Sunward Trail, exactly three escalating dens, and a dramatically taller Old Waystone; The Abyss gained lit beacons, three large rimmed combat islands, and traversal-only drifting/anchor sequences.
- Expanded or clarified signature arenas and safe approaches throughout Hollow Pass, Ruined Keep, Frostfell, Emberdeep, The Sunspire Palace, and Castle Duskmoor without changing tutorial/class-trial difficulty or save data.
- QA: muted real Chromium generated and inspected all 16 campaign area variants. Every enemy is room-assigned, no traversal-hazard room retains enemies, required arena widths are generally 780-1140 units, and the browser reports zero console errors or warnings.

## [Codex | 2026-07-20] v1.207.0 - Outskirts macro-layout rebuild
- Replaced the preserved Outskirts room graph with a new 11-district branching valley: central Sunward Prairie, distant West Cornlands and Eastwood Orchard routes, a major Miller River crossing, North Bank combat commons, separate Riverside Hamlet and Windmill Rise skylines, the Dreaming Expanse, and a three-tier Old Waystone Crown.
- Increased the authored traversal network from 31 to 127 connected floor segments, roughly 3,400 units of lateral spread and 5,700 units of forward travel. Added a safe ford plus optional stepping-stone line, farm-loft and windmill climbs, an orchard canopy route, and the hidden Foxglove Copse.
- Kept exactly three escalating dens on broad safe floors. The river, orchard canopy, windmill climb, and side glade are traversal/exploration spaces without required combat.
- QA: muted real Chromium verified all 11 rooms, all 3 dens, 5 chests, 127 segments, no enemies in traversal-hazard districts, and zero console errors or warnings.

## [Codex | 2026-07-20] Plan A voxel-detail foundation + vertical slice - shipped v1.215.0

- Added semantic material registry, reusable instanced voxel assemblies, deterministic variation, three-distance LOD, and live geometry/draw-call metrics.
- Rebuilt shared torches, chests/mimics, and portals through the assembly pipeline.
- Upgraded the Knight, Rusty Sword, Coin Sprite, Quartermaster, Thornboar, Abyss Brute, and an Outskirts farmhouse as the first end-to-end production slice.
- Kept collision/gameplay/save structures unchanged; muted browser QA passed with no console errors.

## [Codex | 2026-07-20] Armor rarity icon families - shipped v1.216.0

- Added 25 transparent voxel equipment icons: helmet, chestplate, leggings, amulet, and ring across Common, Uncommon, Rare, Epic, and Legendary rarities.
- Established a consistent visual progression from plain gray steel through green, blue, and purple trim to elaborate gold Legendary equipment.
- Keyed equipment artwork only to slot and rarity, so stat affixes retain their gameplay identity without producing inconsistent item thumbnails.
- Wired the new artwork through the shared item-avatar resolver so inventory, equipped gear, loot, shops, comparisons, and reward displays use the same canonical icons.

## [Codex | 2026-07-20] Uncommon helmet progression revision - shipped v1.217.0

- Rebuilt the Uncommon helmet with substantially stronger green coverage, layered cheek guards, a raised green crown stripe, and an emerald centerpiece.
- Preserved the gray steel equipment family while creating a clearer visual step above Common and below the more elaborate blue Rare helmet.
- Added the game version to rarity-icon URLs so returning players receive replacement artwork immediately instead of a cached older icon.

## [Codex | 2026-07-20] Basic Attack and Dodge HUD icons - shipped v1.219.0

- Added transparent voxel HUD artwork for the universal Basic Attack and Dodge actions, matching the existing class-skill icon style.
- Replaced the weapon-dependent attack emoji and running-person dodge emoji in the desktop skill rail with the canonical new icons.
- Corrected the Dodge input label from SPACE to RMB to match right-click dodge controls; Space remains Jump.
- Versioned both icon requests so updated artwork bypasses stale browser caches.

## [Codex | 2026-07-20] Class-family Basic Attack icons - shipped v1.221.0

- Replaced the abstract universal Basic Attack emblem with four simple class-family variants: Warrior sword slash, Ranger arrow shot, Mage arcane bolt, and Reaper scythe sweep.
- Added an explicit `attackStyle` field to class definitions so future classes can inherit one of the four core HUD identities without new HUD branching logic.
- Updated the LMB slot live whenever the active class changes while preserving RMB Dodge as the universal right-side action.

## [Codex | 2026-07-20] Beastkeeper menu icon restoration - shipped v1.222.0

- Recovered the previously designed black-and-gold spiked collar and bone-paw Beastkeeper artwork from the downloaded hub-interactable icon batch.
- Removed its baked checkerboard background and exported a clean transparent 256x256 game asset.
- Replaced the generic pet-collar placeholder on the Beastkeeper hub action card and added the approved artwork prominently to the Pet Yard menu header.

## [Codex | 2026-07-20] Three core classes emblem - shipped v1.223.0

- Added a unified transparent voxel crest representing the three starting classes: Warrior sword, Ranger bow and arrow, and Mage staff with arcane orb.
- Replaced the placeholder artwork on both pause-menu Classes buttons and the Drillmaster hub interaction card.
- Added the emblem prominently to the Class Trainer menu header, with versioned URLs to prevent stale cached artwork.

## [Codex | 2026-07-20] Read-only class build showcase - shipped v1.226.0

- Rebuilt the pause-menu Classes viewer with a full two-choice progression tree inspired by, but visually distinct from, the Drillmaster respec screen.
- Highlighted every chosen skill and passive, dimmed the rejected alternative, marked pending choices, and grayed future-rank nodes for every class.
- Added complete Ranger rank 1-10 skill/passive visualization and equivalent discipline, skill-slot, passive, and capstone treatment for Warrior, Mage, and Reaper.
- Kept the entire viewer read-only: it contains no equip, respec, cost, stat-edit, or confirmation controls; build changes remain exclusive to the Drillmaster.

## [Codex | 2026-07-20] Pause-menu duplicate icon cleanup - shipped v1.242.0

- Preserved the approved pause-menu layout and large artwork.
- Hid only the redundant decorator icons above Gear, Settings, and Quit to Hub.
- Muted browser QA passed with all three duplicates hidden and zero console errors.

## [Codex | 2026-07-20] Pause icon restoration and sizing - shipped v1.244.0

- Restored the framed knight `character-sheet.png` Gear artwork from the approved pause-menu design.
- Standardized all eight pause-card artwork boxes to 88x88 desktop and 68x68 narrow-screen.
- Preserved the menu structure, cards, labels, spacing, and duplicate-icon cleanup.
- Muted browser QA confirmed all eight computed sizes and zero console errors.

## [Codex | 2026-07-20] World rebuild Phase 1: optional quests and Outskirts slice - shipped v1.245.0

- Added a save-safe multi-optional-quest foundation for Main Levels, including discovery, persistent progress, HUD tracking, one-time completion, and unique curated rewards.
- Authored two optional Outskirts adventures across existing districts: scattered caravan signals and lost watermill gearworks, with distinct routes, guardians, vertical objectives, and no main-path gating.
- Added the unique Caravaner's Compass (+11% move speed) and Millwright's Signet (+8% attack speed); full bags cannot silently destroy either reward.
- Wrote `docs/WORLD_REBUILD_PROGRAM_2026-07-20.md` as the authoritative zone-pair rollout for rebuilding all eight Main Levels and seven Trial Chambers without empty traversal or copy-paste padding.
- Muted browser QA verified discovery, HUD presentation, save persistence, completion cleanup, both rewards, all eleven named Outskirts districts, and zero console errors.

## [Codex | 2026-07-20] Outskirts + Thornwood world-quality pair pass - shipped v1.246.0

- Expanded the Outskirts journey with a telegraphed Thornboar stampede, repaired-watermill world state, river overlook, high-risk Foxglove shortcut, and corrected West Cornlands encounter footing.
- Rebuilt Black Woods activity density with an authored woodcutters refuge and loft, district-specific encounter compositions, a Moonwell vista, and a mastered canopy shortcut.
- Deepened Thornwood with the optional four-part Lost Hunters' Memories route, the unique rare Warding Thornheart Charm, named Briar Cantor and Last Snarekeeper elites, mire pressure, and a canopy-to-heart return line.
- Added explicit supports under two previously floating campaign objective markers and validated every active enemy, chest, and quest object across all three spaces against authored surfaces.
- Muted real-browser QA passed at 1920x1080, 1600x900, and 1366x768 with WebGL active, persistent one-time rewards, independent guardian/optional-quest completion, and zero console errors.

## [Codex | 2026-07-20] Hollow Pass + Sunken Wash world-quality pair pass - shipped v1.247.0

- Added two save-safe Hollow Pass optional routes: three lost survey beacons for the rare Surveyor's Eye (+9% Crit), and three Marksman field orders for the uncommon Windrunner Cord (-9% Dodge CD).
- Deepened Hollow's lower and upper expeditions with a readable rockfall traversal event, wind shelters, exposed mastered routes, the Rattlecrest elite, and corrected terrace footing for Watcher Rim and High Bone Shelf encounters.
- Expanded Sunken Wash with a Drowned Bell Shrine branch, a rooftop-to-sluice shortcut, three optional warning bells, the named Floodline Scavenger elite, and the rare Floodwarden Seal (+33% Gold Find).
- Kept the optional drowned-bell route independent from the required Flood Relics; completion persists once and cannot bypass chamber progression.
- Muted real-browser QA validated every enemy, chest, and objective against authored supports at 1920x1080, 1600x900, and 1366x768 with WebGL active and zero console errors.

## [Codex | 2026-07-20] Ruined Keep + Oubliette world-quality pair pass - shipped v1.248.0

- Added three save-safe exploration routes: fallen siege standards, discarded warden seals, and hidden witness testimonies.
- Added unique supported rewards: Siegebreaker Badge (+13% Damage), Warden's Key (-8% Skill CD), and Witness Chain (+39 Max HP).
- Deepened the Keep with a broken-parapet mastered shortcut, shaft recovery line, and named Gaol Captain elite.
- Deepened the Oubliette with testimony-cell exploration and the named Nameless Jailer encounter while preserving all required prisoner records.
- Muted WebGL QA validated zero unsupported placements, optional/required objective independence, and 1920x1080, 1600x900, and 1366x768 renders with zero console errors.


## [Codex | 2026-07-20] HUD player identity and action cooldown wheels - finalized in v1.250.0
- The top-left HUD now displays the chosen character name in larger white type, followed by a dot and the equipped class; unnamed characters safely fall back to `Player`.
- Basic Attack and Dodge now reuse the Skills 1-4 radial cooldown wheel and decimal countdown treatment, while preserving each action's existing gameplay cooldown.
- Browser QA passed muted at 1920x1080, 1600x900, and 1366x768: identity stayed inside the HUD, Attack and Dodge fractions visibly counted down, and the console reported zero errors.


## [Codex | 2026-07-20] Title Continue quick save switch - shipped v1.252.0
- Added dedicated left and right edge controls to Continue that cycle smoothly through occupied Warden slots and wrap at either end.
- The Continue subtitle updates immediately with slot, name, level, and class; center-clicking resumes the previewed save, including a save-safe automatic handoff when switching slots.
- Empty slots are skipped, single-save players see no unnecessary arrows, keyboard Left/Right is supported, and Load Character remains unchanged.
- Muted browser QA verified three-slot cycling, unchanged active storage during preview, cross-slot automatic continuation, 1920x1080 and 1366x768 geometry, and zero console errors.


## [Codex | 2026-07-20] Gameplay HUD restoration invariant - shipped v1.254.0
- Fixed the shared menu-to-game return path so active gameplay always restores the player HUD, progression bars, controls, pause button, skill bar, quest tracker, and live pet panel.
- Routed class skill/passive choices, the first-skill tutorial, pause resume, hub tutorial, and Waystation service returns through the same authoritative restoration path.
- Muted browser QA reproduced the Ranger rank-up choice flow and verified both tutorial and later passive returns restore every gameplay UI surface with zero console errors.


## [Codex | 2026-07-20] Class-trial equipment escrow - shipped v1.255.0
- Class trials now carry character level and permanent stat growth into the chamber while temporarily stripping all armor, amulets, and rings and issuing only the tested class's starter weapon.
- Existing equipped weapon and all five equipment slots are protected before the trial and restored exactly on completion with the newly earned class equipped.
- Genuine equipment found during the trial is preserved in the bag, even when the normal bag capacity has already been reached; first-ever class trials retain their normal starter-loadout behavior.
- Muted browser QA verified a full five-slot Warrior loadout through Ranger and Mage trials, retained level/stat gains, trial-loot preservation, first-save behavior, and zero console errors.


## [Codex | 2026-07-20] Hollow Pass area-2 opening crossing fix - shipped v1.256.0
- Removed the solid canyon-wall collision that sealed the intended west-road exit from the Dry Wash and replaced it with a clearly readable 220-unit gateway.
- Added three broad, level recovery shelves across the direct lava gap so one normal jump reaches a continuous safe crossing into Fossil Steps; no movement stats or global jump physics changed.
- Muted browser QA loaded Hollow Pass area 2, verified both authored routes geometrically, and physically crossed the new shelves from z -250 to z -594 with base movement, full health, and zero console errors.


## [Codex | 2026-07-20] Drillmaster loadout preservation - shipped v1.257.0
- Switching classes at the Drillmaster now banks the authoritative live Waystation hero before changing class, preventing the menu return path from restoring an older weapon or armor snapshot.
- Equipped weapon, helmet, chestplate, leggings, amulet, ring, and active pet remain unchanged; only the active class and its skill bar change.
- Muted browser QA switched a deliberately stale save snapshot through Ranger, Mage, Reaper, and Warrior, then returned to gameplay with the full live and saved loadouts identical, the HUD visible, and zero console errors.


## [Codex | 2026-07-20] Warhammer charge-scaled shockwave - shipped v1.258.0
- The Warhammer's charged quake now scales its visible and damaging AoE linearly with charge duration instead of giving short charges most of the full radius.
- Quick, half, and full charges use 84, 166, and 248-unit radii respectively; the prior 248-unit full-charge maximum is unchanged.
- Muted browser QA verified matching ring and hit boundaries at all three charge levels with zero console errors.


## [Codex | 2026-07-20] Q loot-mode cycle - shipped v1.259.0
- Added a gameplay-only Q shortcut that cycles Off -> Auto Sell -> Auto Bag -> Off while preserving the existing mutually exclusive saved settings and drop behavior.
- Added compact Q key badges beside both loot-mode HUD controls and retained clear active-state highlighting.
- Muted browser QA verified all three keyboard transitions, pause-menu isolation, persistence after reload, clean desktop layout, and zero console errors.


## [Codex | 2026-07-20] Mirror entry and rename UX - shipped v1.260.0
- The Mirror now opens at a rear three-quarter camera angle so the character's back remains primary while the face is visible in the reflection.
- Rebuilt Rename Character as a compact prompt with a top-left cancel control, full-width name field, 2-20 character guidance, and a full-width Save button that remains disabled until the trimmed name is valid.
- Saving by click or Enter now refreshes the Mirror character card and gameplay HUD immediately; cancel and Escape discard edits without leaving the Mirror.
- Muted browser QA verified camera composition, validation, click/keyboard save, cancel behavior, immediate name refresh, and zero console errors.


## [Codex | 2026-07-20] Slower character and class progression - shipped v1.261.0
- Replaced the extremely short character curve with a materially longer level-scaled XP curve and raised normal class-rank requirements by 2.5x.
- Preserved class-trial onboarding with trial-only class XP pacing that still reaches Rank 2 after the intended six enemies; trial difficulty and layout remain unchanged.
- Spread gear gates to Common 1, Uncommon 5, Rare 12, Epic 20, and Legendary 30 so powerful drops become future goals instead of immediate equipment.
- Existing levels and class ranks remain intact, partial character XP now survives snapshot reconstruction, and old stored thresholds migrate automatically to the new curve.
- Muted browser QA verified normal-versus-trial XP, the Rank-2 trial outcome, Level-3 snapshot migration, Epic Level-20 bag locking, and zero console errors.


## [Codex | 2026-07-20] Level-scaled training dummy health - shipped v1.262.0
- Training dummies now silently gain 35% of their 400 base HP per character level while retaining their nonlethal damage-checker behavior.
- Verified maxima are 400 HP at Level 1, 1,660 at Level 10, 3,060 at Level 20, and 4,460 at Level 30.
- Muted browser QA verified scaled spawning, full-health reset after depletion, no death or progression toast, and zero console errors.


## [Codex | 2026-07-20] HUD bag capacity readout - shipped v1.263.0
- Added a compact bag icon and live used / total slot count to the open space beneath the class portrait in the top-left gameplay HUD.
- The count refreshes with inventory and capacity changes, and gains a restrained red full-state treatment when every slot is occupied.


## [Codex | 2026-07-20] Emberdeep Chain Lift ascent fix - shipped v1.264.0
- Replaced the ambiguous four-slab opening climb with a grounded six-step basalt switchback leading clearly onto the Chain Lift plateau.
- Required hops are now only 97 units horizontally and 20 units vertically, with 116x100 recovery landings and ember guide posts; the optional moving-lift spectacle remains intact.


## [Codex | 2026-07-20] Equipped-skin HUD portrait - shipped v1.265.0
- The top-left HUD portrait now shows the player's equipped skin artwork instead of the current class icon, with Knight as a safe missing-art fallback.
- Skin changes refresh the portrait immediately while class identity remains visible in text beside it.


## [Codex | 2026-07-20] Waystation repeatable-activity annex - shipped v1.266.0
- Added a dedicated south annex behind the unobstructed Mirror Pavilion, expanding the hub with a wide connected hall for repeatable activities.
- Moved Abyssal Descent and Treasure Sprint onto paired violet/gold dais and removed them from the campaign portal concourse.
- Relocated every discovered exploration Trial Chamber into a scalable annex row; one chamber centers itself and up to all seven spread evenly without overlapping the eight Main Level gates.
- Muted browser QA verified the one- and seven-chamber layouts, annex connectivity, wide portal separation, 1600x900 and 1366x768 rendering, and zero console errors.


## [Codex | 2026-07-20] Stylist wardrobe action icon - shipped v1.267.0
- Generated and integrated a dedicated transparent voxel tailoring-scissors icon for the Stylist's Open Wardrobe action.
- The dark-steel, gold-filigree, and violet-gem treatment replaces the unrelated mage-class artwork while matching Bladefall's approved action-icon language.

## [Codex | 2026-07-20] Cinder Vents Forge plateau ascent - shipped v1.268.0
- Replaced the hidden, unreachable Forge-Routing Hall climb with a broad grounded basalt stair on the plateau's west face.
- The five approach landings remain outside the solid plateau wall; the final landing crosses onto the plateau only at its full 220-unit height.
- Muted browser QA verified every hop against base movement limits, all five Ember Shards, the completion portal at the Ash Altar, 1600x900 presentation, and zero console errors.

## [Claude | 2026-07-21] Multiplayer P1.1 — in-game lobby + presence co-op — shipped v1.284.0
- New "Multiplayer (BETA)" main-menu entry → lobby overlay (Host a game / Join with code). Builds on the proven mp-lab WebRTC/PeerJS layer, now inside the game.
- Host generates a 4-char room code; when the host enters any zone it broadcasts {zone,seed} so guests auto-load the SAME zone (static seeds = identical layout). Guests render as live voxel allies with a per-player id beacon, position interpolated ~14 Hz, host = star relay.
- HARD ISOLATION (all verified in a real browser): single-player NEVER loads PeerJS — confirmed peerLoaded:false on the title screen and even after opening the lobby; the script injects only on Host/Join click. All netcode lives in one `MP` object; update()/render()/enterZone() only touch it behind `if(MP.active)`. No save-schema change. Verified: v1.284.0 title has 0 console errors, mmMP button renders, lobby opens, Host lazy-loaded PeerJS and produced code KR2Z with signaling connected.
- SCOPE: presence only. Each client still runs its own local enemies/loot. NEXT: P1.2 host-authoritative shared enemies, P1.3 shared loot/quests/death-revive, P1.4 join/leave polish + lag smoothing + nametags.


## [Claude | 2026-07-21] Oliver batch fixes — shipped v1.285.0
- **Shop scroll-jump FIXED (the recurring one).** Root cause: the shop has THREE separate `.achlist` scroll boxes (weapons / perks / hub upgrades) but `showOverlayHTML` only saved & restored the FIRST one's scrollTop on re-render. Buying a perk or hub upgrade (2nd/3rd list) re-rendered and snapped that list to the top. Now every `.achlist` is preserved by index. Verified the preservation algorithm restores all lists by index (saved===restored).
- **Your Bag moved** from the SE court (x:200,z:322) to the WEST wall between the Quartermaster (z:-60) and the Smith (z:150) at x:-548,z:45 — both model + collision box moved.
- **Abyssal Descent damage ramps much harder.** Per-floor damage 1.10→1.135 base with an accelerating kicker past floor 10 (×1.065^(n-10)). Floor 10 ~3.1x (was 2.4x), Floor 20 ~21x (was ~6x) — deep floors now hit like a truck. HP curve unchanged.
- **Drillmaster banner insignia now double-sided.** The sword/staff/bow class marks render on BOTH banner faces (front z-6 and back z-10), readable from either side of the hall.


## [Claude | 2026-07-21] Scroll-preservation made GLOBAL (all menus) — shipped v1.286.0
- The v1.285.0 shop fix only preserved `.achlist` boxes. Other menus scroll on their OWN containers
  and still snapped to the top: `.buildscroll` (Drillmaster skill/respec — the one Oliver flagged),
  `.petgrid` (Beastkeeper), `.wardrobe-body` (Stylist), `.wslist`, `.menu-waystation`, `.msbody`.
- Fix generalized in `showOverlayHTML`: snapshot the scroll offset of EVERY descendant by document-
  order index before innerHTML, restore after. Same-menu re-renders reproduce identical node order so
  index maps back to the same box; setting scrollTop on a non-scroll node is a harmless no-op. This
  covers every current AND future menu — no per-class enumeration to keep in sync.
- Verified in-browser: a mixed .buildscroll + .petgrid menu preserved both scroll positions exactly
  across a re-render (buildscroll_preserved:true, petgrid_preserved:true); real game loads 0 errors.


## [Claude | 2026-07-21] Multiplayer P1.2 — shared enemies (host-authoritative) — shipped v1.287.0
- Enemies are now SHARED in co-op: same foes, same HP, they die together, and BOTH players earn XP/loot.
- Model: host is authoritative for enemy existence, HP, and death; each client still simulates enemy
  movement/attacks locally (so each player gets chased & hit via its own hurtPlayer — no divergence
  that matters). Enemy identity via a stable `mid` assigned in spawnEnemy (host & guest spawn in the
  same seeded order, so initial ids align; host-driven dynamic spawns get new ids the guest mirrors).
- Guest combat: hitEnemy RELAYS the hit to the host (shows a local number + own lifesteal) instead of
  reducing HP; the host applies it authoritatively and drives death. killEnemy is blocked on the guest
  except when applying a host-sanctioned kill (MP._authKill). Guest dynamic spawns (slime split, boss
  summon, mimic reveal, ward crystals) are suppressed and arrive via the host mirror.
- Rewards are INSTANCED: on a host kill event the guest kills that enemy locally and runs its OWN xp +
  loot roll + questKill — no loot contention, both players progress the quest in parallel.
- Netcode: the presence 'state' message now also carries `en` (compact live-enemy snapshot [mid,type,
  x,z,hp,maxHp], capped 60) and `ek` (recent kills, kept in a 1.5s window so a dropped packet is still
  caught). Guest reconciles by mid: overwrite HP, create host-only enemies, cull despawned after grace.
- SAFETY: single-player & the HOST are byte-for-byte unchanged (every guest path guards on
  MP.active&&!MP.isHost). Verified: v1.287.0 loads 0 console errors, PeerJS NOT loaded in single-player,
  and a loopback reconciliation test passed all assertions (HP overwrite, mirrored split, kill+XP, cull).
- NEXT: P1.3 shared world loot pickups + downed/revive; then shared hub (Phase 2) and PvP (Phase 3).


## [Claude | 2026-07-21] Multiplayer Phase 2 + P1.3 + Phase 3 — shipped v1.288.0
Three phases in one pass (all guarded by MP.active; single-player & host byte-for-byte unchanged):
- **Phase 2 — Shared Hub.** The Waystation is now a shared space: allies appear and walk it together.
  Hub uses a sentinel zone id (MP.HUB=-100); guests follow the host into the hub (openHub) and back into
  zones. Peer draw now keyed on the MP zone (works for hub + real zones). Connect-time zone guard fixed
  to allow the hub (hasZone()).
- **P1.3 — Downed / Revive / Joint-clear.** In co-op, dropping to 0 HP no longer kills you if an ally is
  still up — you go DOWN (locked out of move/attack/skill/dodge, drawn collapsed with a pulsing red
  distress beacon). An ally standing near for ~2.5s revives you to 50% HP; clearing the zone (openWay)
  lifts you too; bleed out after 60s -> hub. If EVERY player is down at once, the host calls a wipe for
  all. Revive is routed host<->guest (peer id <-> connection map). Presence packet carries a `dn` flag.
- **Phase 3 — PvP Duel (melee MVP).** New "Host PvP Duel" lobby button. The host's zone becomes an
  enemy-free arena (enemies cleared each frame); the same melee swing that hits foes also strikes rival
  players in front/in reach. Damage relayed host<->guest (0.6 PvP scalar + defense so duels last), a
  frag respawns you after 2s at a random arena spot, the host is the sole scorekeeper and broadcasts
  absolute scores; first to 5 downs wins. Co-op downed/wipe logic is disabled in PvP.
- VERIFIED: v1.288.0 loads 0 console errors; PeerJS NOT loaded in single-player even after opening the
  lobby; lobby shows Co-op / PvP / Join; loopback logic tests pass (down->revive->50%hp, die-when-alone,
  PvP host-scorekeeper to 5, 0.6 dmg scalar). Live 2-device tuning still recommended for feel.
- Multiplayer roadmap COMPLETE: P1.1 presence, P1.2 shared enemies, Phase 2 hub, P1.3 revive, Phase 3 PvP.


## [Claude | 2026-07-21] The Arena — save-protected loadout sandbox (Increment 1) — shipped v1.289.0
A custom-loadout battleground, solo-accessible from the hub (new "⚔️ The Arena" gate at x0,z720) and
the foundation for PvP. Increment 1 of a multi-part build.
- **SAVE PROTECTION (verified):** entering snapshots meta (classId, hero, classes, perks, gold, stash,
  run, bank, classUnlocked) and FREEZES persist() while inside (IN_ARENA); exiting restores everything.
  Verified in-browser: localStorage stays byte-identical through enter->exit, player builds correctly,
  0 console errors. You keep nothing you set and lose nothing from your campaign.
- **Loadout menu (openArenaSetup):** pick MAP, CLASS (all 4, sandbox-unlocked), LEVEL 1-60 (default 30),
  CLASS RANK 1-10 (default 10, skills auto-filled to a valid build), WEAPON (every archetype) + rarity,
  ARMOR rarity. Buttons: ⚖️ Fair Mode (standard loadout for everyone), 🎲 Randomize, ✨ Free Respec
  (arena gives temp gold so the Drillmaster respec is free). Re-openable in-arena via Pause.
- **3 MAPS:** Proving Ground (flat), The Gauntlet (parkour platforms/ledges), Cinder Pit (islands over a
  lava sea — falling burns you, respawn). Own sky/ground palette per map (ARENA_STAGE render hook).
- **No real death inside:** die() -> arenaRespawn (full HP at spawn); lava/hazard damage -> respawn.
  In co-op the arena flags MP.pvp. Pause menu gets "Arena Loadout" + "Leave Arena" (routes exitArena
  so the save is always restored).
- Debug hooks on __BF3: enterArena, exitArena, openArenaSetup, ARENA_LOADOUT, get inArena.
- NEXT increments: AI bots w/ difficulty settings (Oliver wants these improvable), MP arena sync so
  co-op/PvP share the arena, scoreboard+rounds, team modes (2v2), arena pickups/powerups.


## [Claude | 2026-07-21] Arena AI bots (Increment 2) — shipped v1.290.0
Player-like AI practice opponents for the Arena, with difficulty settings built to keep improving.
- **BOT_DIFF table** = the tuning knobs (Easy/Normal/Hard/Brutal): hp, dmg, move speed, attack cadence,
  reaction delay, dodge chance + cooldown, flee-when-low, weapon+rarity, colour. Easy to iterate.
- **botAI:** chase to weapon range, orbit-strafe, keep spacing, reactively DODGE the player's swings
  (chance/cooldown scale with difficulty), flee when low HP (except Brutal), telegraph→land melee hits
  via hurtPlayer. Bots ride the existing enemy pipeline so every weapon/skill damages them normally.
- **Rendering:** humanoid voxel fighter tinted by difficulty, sword arm swings on attack, HP bar.
- **Respawn, not death:** a defeated bot bursts, scores a KO (G.arenaScore.p, toast), and respawns after
  1.8s — endless sparring. Bots never truly die or drop loot/xp.
- **Setup UI:** Practice Bots — Count (0-4) slider + Easy/Normal/Hard/Brutal picker. Applying a loadout
  in-arena refreshes the bots. The PvP-duel enemy-clear now KEEPS bots.
- VERIFIED in-browser: 2 Hard bots spawn, move and approach the player (AI runs), a kill scores +1 and
  schedules respawn, exit is clean, 0 console errors. Debug hooks: __BF3.botInfo(), botKillFirst().
- NEXT: MP arena sync (share map + fair-mode + bots in co-op/PvP), scoreboard+rounds UI, team modes, pickups.


## [Claude | 2026-07-21] Arena Increments 3-6 (scoreboard, MP sync, teams, powerups) — shipped v1.291.0
The Arena feature set is now COMPLETE.
- **Increment 3 — Scoreboard + rounds:** a live top-centre HUD. Solo: KOs / target / Deaths. PvP: per-player
  frags (or team totals). Reaching the target (10 KOs solo / 5 frags PvP) wins the round and resets for a
  rematch. Verified: HUD shows/updates on KO, removed on exit; bots killed the player 5x in a 10s sim
  (full combat->death->respawn->score loop works).
- **Increment 4 — MP arena sync:** host entering The Arena broadcasts the map (+ Fair Mode standardized
  loadout) so guests auto-load the SAME arena (MP.ARENA sentinel zone, presence works). Late joiners land
  in it too (placeMsg). Fair Mode is now a persistent toggle standardizing level/rank/gear/stats (class
  stays your choice). Bots are solo-only (MP arena = player duel). PvP lobby hint now points to the Arena gate.
- **Increment 5 — Team modes (2v2):** host toggle; host assigns alternating teams and broadcasts the map;
  NO friendly fire between teammates (pvpMelee + takePvpDamage both check teams); team-coloured ally beacons
  (blue/red); team-total scoreboard. Verified via loopback: friendly fire blocks teammates, team scores tally.
- **Increment 6 — Powerups:** optional toggle; health / damage / speed orbs spawn around the arena (cap 5,
  ~5-9s cadence), float+bob, apply on pickup (heal 40%, +50% dmg/speed for 9s). Verified spawning + 0 errors.
- MULTIPLAYER + ARENA now fully complete: presence, shared enemies, shared hub, revive, PvP, arena sandbox,
  3 maps, custom/fair/random loadouts, free respec, AI bots (4 difficulties), scoreboard/rounds, 2v2, powerups.


## [Claude | 2026-07-21] Deeper SFX pass — curated pack wired in — shipped v1.292.0
Brought the ~50 curated CC0 sounds (from the SFX review page) into the game as real audio, replacing
generic procedural cues with per-weapon and per-mob character.
- Copied 50 curated mp3s into public/sfx/ (game now 105 sounds); registered all in FXDEF with RMS auto-level.
- **Per-mob aggro voices** on wake: MOBSND map routes each of 33 enemy types to a fitting voice (boar grunt,
  jackal bark, slime squelch, ghost moan, undead groan, goblin chitter, troll grunt, metal clank, stone
  impact, small-elemental, etc.); bosses keep their roars.
- **Per-mob death sounds:** die1-4 / hurt / shatter (frost & shell) / squelch / undead by type — replaces
  the single generic enemyDie.
- **Heavy-weapon melee IMPACTS** on landed hits: axe→chop, greatsword→metal, warhammer→blunt, scythe→slice
  (gated to heavy weapons so fast light weapons don't clutter; skips the old generic heavyhit when one plays).
- **Per-element magic cast layer** in SFX.magic (fire/ice/poison/arcane/void/holy → cast1-7), throttled 120ms
  so rapid wands don't stack. **Crossbow** gets its mechanical click. **Enemy attack telegraph** (atk1/2, or
  stomp for chargers/siege/statues) at wind-up start. **Mimic reveal** = chest thunk + roar. **Gamble** = coin shuffle.
- VERIFIED: all 18 sampled new files serve 200 at /sfx/, syntax OK, game loads 0 console errors.
- NEXT (Oliver's ask): flesh out the tutorial level.


## [Claude | 2026-07-21] Tutorial level fleshed out — just-in-time teaching — shipped v1.293.0
Replaced the front-loaded tip on the first class trial (the tutorial level) with SEQUENCED, contextual
teaching that introduces each core verb the moment it first matters (via the existing teachOnce primitive).
- `trialTeachTick(dt)` (runs only in the first-time trial, honors the Tutorials toggle):
  1) MOVE on gaining control, 2) ATTACK when the first foe closes in, 3) DODGE the first time an enemy
  winds up a blow near you (learn the danger safely — the Barnacle principle), 4) progress nudge on first
  kill, 5) PORTAL prompt when the way opens. Each fires once, non-blocking.
- Removed the redundant front-loaded tips[0] toast on the first-time path (JIT covers it); earned/replay
  trials keep their tip line.
- First real level: added first-loot and first-rarity teachOnce triggers on the first weapon drop card
  (compare ▲/▼ → equip/stash/sell; rarity colours + level lock).
- VERIFIED: syntax OK, new-game→char-create path intact, 0 console errors.
- NOTE: fires during an actual playthrough (needs char-create → class pick → trial to see live).


## [Claude | 2026-07-21] Deep tutorial pass — onboarding for a total newcomer — shipped v1.294.0
Taught every major system so a brand-new player learns the game seamlessly.
- **Opening cutscene (STORY.origin):** New Game now plays a straightforward, non-flowery setup BEFORE class
  select — the Abyss King's corruption, the Bladeborn, Ian the last Bladeborn falling years ago, the
  bloodline seemingly lost, and YOU as an ordinary town guardian stepping up because no one else will.
  Aligned STORY.intro so it no longer prematurely spoils the you-are-Bladeborn reveal. `originSeen` flag,
  plays once. Verified in-browser: fresh save → cutscene cycles → class select.
- **Per-interactable first-open explainers** via a new `menuTip(id,body)` primitive (queues a one-time
  banner that showOverlayHTML injects into the menu — guaranteed visible, shown once, honors the tutorial
  toggle): Quartermaster/Shop, Forge, Drillmaster (classes + respec), Pack/Bag, Beastkeeper, Postings,
  Mirror, Keeper/Wardrobe. Verified: opening the shop injects its banner.
- **Rank-up CHOICE teaching:** first time openClassChoice fires (rank 2, reached fast in the trial), a banner
  explains each rank gives a skill-or-passive choice, it's how you build your Warden, and any choice is
  re-pickable at the Drillmaster.
- **Skill teaching enriched:** openSkillTutorial now explains WHY (skills are your biggest tools — save for
  tough foes/crowds/escapes), the COST (cooldown + mana for casters), and PREFRAMES filling slots 1-4 as you rank.
- **First hub return** (hubTutorial) rewritten: what the Waystation is, the keepers + press E, the Waystone
  heals+banks, the Gates are zones, and the core loop (dive → clear → return → upgrade → dive deeper).
- VERIFIED: syntax OK, opening cutscene + menu-tip injection work in-browser, 0 console errors.


## [Claude | 2026-07-21] Hub layout rework — room to breathe — shipped v1.295.0
Reorganized the Waystation per Oliver's feedback so nothing feels cramped.
- **Trial Chambers (purple secrets) moved OUT of the floor row** — each discovered secret now sits RIGHT
  BESIDE its parent zone's portal (a small purple rift tucked forward-right in the same bay), so it clearly
  belongs to that level instead of floating in the annex.
- **Gate bays widened + wall CUTOUTS:** a short forward-jutting divider (solid wall + stone) between each
  pair of main portals, so every portal gets its own alcove in the rampart. Base gate span widened.
- **PvP/Arena portal redesigned:** was visually identical to the gold Treasure Sprint gate (shared prop).
  New dedicated `arenagate` prop — a menacing CRIMSON hardcore portal: iron-red riveted pillars, a
  blood-iron lintel, a bleached SKULL crest with eye sockets, a seething red core, rising embers, and
  threshold spikes. Now unmistakably different from the Sprint.
- **Annex split into THREE distinct plazas** (Abyss west, Treasure Sprint east, Arena deep-centre), each
  with its own platform + pillars, instead of cramped together.
- **SPACE PASS:** the whole hub is now ~45% wider and ~30% deeper (bounds ±660→±957, depth -450..850 →
  -585..1105). One programmatic pass scales every position; large floors + the perimeter walls stretch to
  enclose the bigger bowl while collision footprints keep their size. NPC bays spread out to fill it.
- VERIFIED in-browser: hub builds with 0 console errors, screenshot shows a roomier plaza, and a geometry
  probe confirms bounds scaled, 8 main gates span -812..812, arena prop='arenagate', annex plazas spread,
  and everything sits inside bounds. Debug: __BF3.hubInfo().


## [Claude | 2026-07-21] CRITICAL floor fixes (hub + arena) — shipped v1.296.0
- **Hub floor was broken by the v1.295 space pass:** the walkable floor uses G.segments, but the space pass
  scaled everything EXCEPT segments — so the scaled-out gates (±812) and annex (z:858+) sat off the plaza
  floor and you'd fall walking to them. Fix: the space pass now scales G.segments (position + extent) too.
- **Arena maps had NO floor** (G.segments was empty) → nothing to stand on → fall & die (the "Proving Ground
  is just lava", "Gauntlet spawns you on lava" reports). Fix: enterArena now pushes a solid 1560×1560 floor;
  lava map = that floor IS the lava surface (islands are plats above it); spawn drops onto safe ground/island.
- VERIFIED: floor probe returns solid ground (0) at hub spawn + both end gates + the arena gate, and at
  center/off-center on all three arena maps; 0 console errors.


## [Claude | 2026-07-21] Arena = separate room + NPC/door + bulletproof save-protection + bot fixes — shipped v1.297.0
- **The Arena is now a proper SEPARATE ROOM** (modeled on the Sparring Room). The hub portal teleports you
  straight in (no menu gate). Inside: an **⚔️ Arena Master NPC** (press E → loadout/map/bots menu) and a
  **🚪 exit door** (press E → back to the Waystation). A hazard-free ENTRANCE PLATFORM (south) is where you
  spawn and both NPCs live; bots spawn at the combat centre away from you. Interaction now works in G.arena
  (updateInteract extended); a small drawArenaProps renders the master podium + door.
- **Save-protection LEAK fixed:** enterArena refactored into enter (snapshot + freeze persist, never
  double-enters) + buildArenaRoom (rebuild for a new map/loadout). "Apply Loadout" now rebuilds the room so
  a new MAP takes effect. SAFETY NET: enterWaystation force-restores the campaign snapshot if we ever reach
  the hub while still flagged in-arena — so an arena loadout can NEVER leak into the campaign. Verified:
  campaign localStorage byte-identical through enter→exit.
- **Bot AI fixed:** (1) no longer flees off the map — when low or on lava it heads to a reachable safe island/
  centre and is clamped 70u inside bounds; (2) takes LAVA damage like the player and respawns on land
  (botRespawn, no player KO); (3) hops toward islands to escape lava; (4) at low HP it TURTLES — 45% damage
  reduction + slow self-heal (stands in for defensive/healing skills) instead of kiting forever.
- VERIFIED: enter lava arena w/ 2 hard bots, 3s sim — bots stay in the combat area, 0 console errors, save
  protected, clean exit.


## [Claude | 2026-07-21] Realistic mirror surface — shipped v1.298.0
The hub Mirror's surface read like a glowing portal (bright emissive glass bands). Reworked it to look like
a real silvered mirror.
- Removed the emissive GLOW (the cause of the "ton of light / portal" look). The glass is now a matte
  translucent SILVERED pane (subtle cool tint + top gradient + faint dark edge vignette + one very soft
  diagonal sheen) so you see the reflection THROUGH lightly-tinted glass, not a shining panel.
- The live reflection is more realistic: it tracks your horizontal position more strongly, rises when you
  jump, and MIRRORS your facing (mh.yaw = π − your yaw) so turning turns your reflection — true mirror behavior.
- VERIFIED: hub builds with 0 console errors. (Visual — review in the SE court by walking up to the Mirror.)


## [Claude | 2026-07-21] Hub polish batch (Oliver's list) — shipped v1.299.0
- **Floor now reaches the walls everywhere** — the space-passed hub left bare gaps at the perimeter (the
  floor is drawn per walkable segment, and only 3 rectangles existed). Added a big base floor segment that
  scales with the hub + widened HUB_STAGE's ground plane. Verified floor is solid at all walls/corners.
- **Secret (purple) portals show number pips** on the top bar — like the main gates' tier pips, scaled to
  the smaller trial-chamber frame, indicating which secret it is.
- **Void crystals moved to ring the Abyssal Descent portal** (were scattered around Sprint/PvP); kept
  together as its signature and scale with the annex.
- **XP-bar ruler ticks now layer ON TOP of the fill** (pseudo-element overlay) so segment marks stay
  visible as the bar fills past them.
- **Player name never truncates** (removed ellipsis). Restructured the HUD meta row: name alone on the left
  (full room), the CLASS badge moved to the right where armor% was, and armor% moved to sit after the
  location text ("THE WAYSTATION") — verified name overflow is no longer clipped.
- **Your Bag chest** now rotates to face the hub centre (gold clasp on the front toward the plaza).
- **Postings board** moved flush against the south-west wall, posters facing the room.
- **Hub-upgrade decor no longer floats:** the per-frame render was using UN-scaled coords after the space
  pass. Made the hub scale a shared global (HUB_SX/HUB_SZ) and scaled all upgrade decor; the order banners
  now hang FLUSH high on the west wall behind the shop/smith/bag.
- VERIFIED: hub builds with 0 console errors; screenshot confirms the floor reaches the walls and the HUD
  name has room. (Spatial placements — bag/postings/banners — worth a quick in-game look to fine-tune.)


## [Claude | 2026-07-21] Sparring-ring ropes re-coloured red/blue — shipped v1.300.0
The boxing-ring perimeter ropes had been drawn with alpha 0 (base colour transparent, only a faint emissive)
so they washed out and blended into the warm floor. Restored them to BOLD SOLID red/blue/red stacked ropes
(alpha 1 + a matching emissive glow), slightly thicker, so they read clearly against the floor. 0 console errors.


## [Claude | 2026-07-21] Annex flicker (z-fighting) fix + playtest camera hook — shipped v1.301.0
- **Flickering around the Abyss/Sprint/Arena portals FIXED.** Root cause = z-fighting: (a) my big base
  floor segment overlapped the old plaza/annex/court segments, so multiple coplanar floor slabs rendered
  on top of each other; and (b) the dark annex tint decals sat exactly on the floor. Fix: the base floor
  is now the ONLY slab that renders (redundant sub-segments flagged `nofloor`, kept for collision), and
  each activity plaza gets a SOLID themed floor pad in its portal's colour (Abyss violet / Sprint gold /
  Arena crimson) raised just above the base floor so nothing is coplanar. Verified: floor renders clean.
- **Playtest camera hook** `__BF3.look(x,z,yaw,pitch)` — teleports the hero to a vantage point, aims the
  overhead camera, and forces a render, so an automated harness (or a person in DevTools) can screenshot
  any spot for visual verification. Mirrors how Codex's Playwright harness drives the game via __BF3.
  Used it to confirm the bag sits on the west wall between shop & smith, banners hang behind them, and the
  floor is clean.


## [Claude | 2026-07-21] Required jump+dash chasm + mid-air-dash tutorial in the Outskirts — shipped v1.303.0
Taught the mid-air dash as a REQUIRED traversal in the first level, before the secret-hiding pass.
- Measured the real reach via the sim harness: **single jump ~164u, jump + mid-air dash ~235u**.
- Placed a **required ~195u dash chasm** on the Outskirts golden path — the exit portal now sits on a
  landing island across the ravine, just past the Old Waystone Crown (edited the LIVE EXPANDED_SCAPES.outskirts,
  not the dead legacy SCAPES one). A single jump falls ~31u short (impassible alone); a jump+dash clears it
  with ~40u margin (easily done, not tight). Missing just drops you back to safe ground.
- New **`openDashTutorial()`** popup fires once as you approach the edge — cleanly explains: run + JUMP, then
  at the top DASH (K / Shift / right-click) in your movement direction to fly across. Honors the tutorial toggle.
- VERIFIED in-harness: exit on the landing (solid), the gap is void, launch edge solid, single-jump<gap<dash,
  tutorial fires with heading "The Mid-Air Dash", 0 console errors.
- NEXT (deferred per Oliver): the creative secret-hiding pass (place trial-chamber secrets in hidden/hard,
  single-jump-reachable spots), starting with the too-open Outskirts & Ruined Keep.


## [Claude | 2026-07-21] Dash-chasm signpost + hidden-but-reachable secret placement — shipped v1.304-v1.305.0
- **Interactable signpost** at the Outskirts dash chasm (v1.304.0): press E to RE-OPEN the mid-air-dash
  tutorial anytime (if the auto-popup was dismissed or a refresher is wanted). Verified: prompt shows +
  interact reopens the lesson even after it was seen.
- **Secret placement pass** (v1.305.0): the three secrets that sat OPEN at ground level (Outskirts glade,
  Hollow Smuggler Cave, Keep Drainage) are now tucked on HIDDEN elevated ledges — behind the copse treeline
  (y74), on the cave's back shelf (y80), in the drainage corner (y86). Each is a single hop up (all < the
  ~105 single-jump apex) and standable — hidden/harder to grab but reachable WITHOUT the double-jump.
- Verified with the reachability scanner: all three reachable+standable (hopGap 74/34/86 ≤ 105), 0 errors.
  The remaining zone secrets (Abyss y440, Frostfell y210, Emberdeep y235, Palace y100) are already elevated
  on climbs and confirmed reachable earlier.

## v1.306.0 — required jump+dash gates across every zone + sneakier palace secret
- Added `dashGate(o)` inside `finishScape`: auto-inserts a REQUIRED ~195u void from the final breather platform's north edge to a landing island holding the exit portal. Single-jump reach (~164) falls short; jump+dash (~235) clears with ~40 margin; the double-jump (Magic Socks) is NEVER required. Keyed off the `{breather:true}` tag so it applies to every main level + area variant that ends on a breather; skips trials/sides and zones whose exit already sits past the gap.
- Verified live (all 8 zones, area 0): Outskirts keeps its hand-built henge chasm; Hollow/Keep/Frost/Ember/Abyss/Palace/Castle each got a clean 195-void gate with 0 platforms bridging it. Added a final breather pad to the Hollow canyon area-1 variant so it gates too.
- Sneakier secret: the Palace trial-rift (720,-1700,100) sat openly on the big terrace. Moved it to a hidden perch (1260,-1700) out over the void east of the terrace — 190u gap, dash-only, flanked by two marble spires that partly screen it. (Keep's rift already needs a 211u dash-up; Abyss is a pillar-top; Outskirts is the Foxglove stepping-stone perch — all left as-is.)
- No double-jump required anywhere; 0 console errors.

## v1.307.0 — dash gate on EVERY area variant (both areas of all 8 zones)
- Generalized `dashGate`: when a zone has no `{breather:true}` tag it now finds the final rest platform by locating the largest-footprint standable surface whose footprint contains the exit point, and gates off that. Result: all 16 main-level area variants (area 0 + area 1 of every zone) now carry a required ~195u jump+dash gap.
- Verified live (all 16): exactly 1 gate each, gap 195, 0 bridging platforms, launch height == landing height (pure horizontal — double-jump never required).
- Exempted the Outskirts area-0 (`dashGate:false`) so it keeps only its hand-built tutorial chasm + signpost instead of double-gating.
- `dashGate` now also skips `G.side` (trial/secret chambers keep their bespoke parkour), in addition to `G.trial`.

## v1.308.0 — class-system audit + dead legacy-subclass cleanup
- Double-checked the class system: all 4 classes (warrior/ranger/mage/reaper) are fully on the v2 CLASS2 rank-1-10 choice tree, and the chosen passives are wired into combat at 29 `c2Passive()` sites. Codex's conversion is COMPLETE and functional. Legacy `CLASSES[*].subs` data survives only for display fallback.
- Removed dead code: `cs.sub` is forced null on v2 migration and never reassigned (every class is in CLASS2, so the legacy `else`/`!c2def()` branches are unreachable). That made every `cm.sub==='berserker'/'sniper'/'assassin'/'guardian'/'wizard'/'harvester'/'sorcerer'/'executioner'` combat conditional permanently false. Removed all of them (effDamage, effSpeed, effLifesteal, stomp, tumble, cooldown, executioner-damage, guardian-mitigation) plus the now-orphaned `const cm=classMods()` locals — behavior-preserving (they never fired), their intent already replaced by v2 passive choices.
- Verified: parse OK, entered a zone with 18 enemies + 30 update ticks, no throw, 0 console errors.
- Left inert: the legacy subclass-choice overlay (`queueSubclass` is never set true in v2) and `CLASSES.subs` display data — dead but harmless; a fuller UI removal is deferred to avoid risk.

## v1.311.0 — Ian's Blade: the full Blade Shard questline (the emotional payoff, wired at last)
- `STORY.reveal` ("His name was Ian. He was your brother.") was written but never fired. Now it does. Built the full shard-hunt from the story bible (the lighter shop-buy Codex shipped becomes the shortcut/fallback).
- **5 Blade Shards** seeded in the 5 deepest trial chambers (keep→oubliette, frost→glaciervault, ember→magmacore, abyss→reapersgate, palace→reliquary). Finding a trial's rift grants its shard + a `storyToast` of its nameless trail fragment ("…the one before.", "…a name scratched out on the guard.", …, "…'—Ian.'"). Dup-guarded; non-shard trials ignored.
- Name stays **"??? 's Blade"** everywhere (shop, bag, compare) until reforged — `makeWeapon` routes the ians name through `iansBladeName()`.
- **Forge** in the Shop (shows once you hold any shard): reads the recovered fragments, and when all 5 + Level 100 + 250,000g are met, reforges the sword → fires the reveal cutscene → grants + equips the now-named Ian's Blade. The 1,000,000g post-Castle shop row is the shortcut and now also fires the reveal + reveals the name.
- Weapon itself (shipped v1.310): highest DPS in the game, Radiant Execution <25%, +30% vs bosses/elites, Soulfire holy splash (150u, recursion-guarded), Bladeborn's Grace (+15% lifesteal / +12% CDR / +8% speed), full power on all 4 classes (no off-class nerf).
- Verified live: name hidden→revealed, 5 shards granted from the right trials (dup-guarded, non-shard ignored), forge gates (Lv100/250k), reveal cutscene fires (mode=story, all 5 lines), blade equips as "Ian's Blade", normal weapons unaffected, 0 console errors. Exposed the questline fns on `__BF3` for future testing.

## v1.312–1.313.0 — systemic asset grounding + portal keep-clear (the "buried assets / hidden portals" bug class)
- **`propGroundAt(x,z)`** (new primitive): terrain top at a point (ground segments + plateau plats only, ignoring props), the reusable answer to "assets loading buried in the ground floor". Every natural-prop builder (icePine + all three `tree` helpers) now resolves its base through it and lifts trunk AND foliage together, so props rest ON a plateau instead of sinking inside it. Frostfell's frosted pines verified sitting on the y220 breather (were buried at y70–140); flat-ground trees unchanged.
- **`clearPortalArea(x,z)`** (new, called from `finishScape`): a portal can never hide INSIDE a collisionless prop — strips big props (canopies/boulders, h≥40) within 96u and prop trunks within ~67u of the exit, keeping small frame/rim decos and the landing plat. Verified: all 8 zone portals now have 0 occluding props.
- Convention going forward: any new world prop should base off `propGroundAt`; any new portal/exit/interactable should call `clearPortalArea`. This replaces the whack-a-mole per-asset fixes.

## v1.314.0 — new hitless + Ian's Blade icons
- Replaced `icons/difficulty-hitless.png` with Oliver's new crest art (gold/violet crested helm, lightning star) — resized 1254→256px, black background keyed to transparent.
- Added `icons/items/weapons/iansblade.png` (Oliver's golden voxel greatsword) — resized to 256px, checkerboard background keyed out — and mapped `iansblade:'iansblade'` in `itemStaticAv` so Ian's Blade shows its own art instead of the generic sword icon.
- Verified both load at 256×256 in-game; `itemAv(iansblade)` → `icons/items/weapons/iansblade.png`.

## v1.315.0 — The Drillmaster's Seal (field class-swap + respec) + save-persist fix
- **The Drillmaster's Seal** — a 20,000g purchase that unlocks in the Drillmaster's menu once you master all three of his disciplines (Warrior + Ranger + Mage all at rank 10). Owning it lets you **switch class and respec straight from the pause-menu Classes screen, anywhere, mid-run** — the game's usual "switch only at the yard, never mid-zone" rule no longer applies to you.
- **First-time congratulation**: the first time you open the Drillmaster after hitting the mastery milestone, he gives a one-time speech ("Nothing Left to Teach You") announcing the Seal is now his to sell, before returning to his menu (`sealCongrats`, `meta.masterSealSeen`).
- Pause → Classes now shows **Equip [class]** (for any unlocked class you're not currently playing) and **Respec** buttons when the Seal is owned; both reuse the existing `trainerEquipClass`/`openRespecTree` (class effects compute live from `meta.classId`, so switching mid-run is safe).
- **Save fix (caught in passing):** `iansShards`/`iansComplete` were never in `MODE_FIELDS`, so Ian's Blade shard progress wasn't persisting across reloads. Added those + `masterSeal`/`masterSealSeen` to `MODE_FIELDS` and `loadMode`.
- Verified live: milestone gating (nothing shows until mastered), one-time congrats, 20k buy deducts gold, pause-menu Equip switches class, Respec opens the tree, all hidden without the Seal. 0 console errors.

## v1.316.0 — auto step-up on low ledges (walk up small stairs, no jump)
- The player passed NO climbMax to resolveObstacles, so every obstacle — even a 40u step — was a wall you had to jump. Added a STEP-UP: while grounded and moving, any standable ledge within STEP_UP (50u) of your feet is mounted automatically (obstacles, stand-walls, live crumbles), using the collision footprint so it engages exactly where a step would otherwise block you. Taller climbs (climbRun steps are ~94) still require a jump, and jumping/falling never auto-steps.
- Verified live: player walks up a 40/80/120 staircase with no jump (y ascends smoothly), while a 200u wall still blocks; 0 console errors. STEP_UP is one constant, easy to tune.

## v1.317.0 — Outskirts buildings get real collision + secret moved behind a screening post
- **`vsolid(x,z,y0,w,h,d,c,{colH})`** — renders a deco box AND registers a matching collision column, so buildings/crates block the player instead of letting them phase through. Converted the Outskirts farmhouse, pond barn, the three village buildings, and the woodcutter blocks to `vsolid`.
- The tricky bit: several buildings have an intended climb ramp running up through their footprint (line 4020: "Collision stays on the original authored mass"), so naive collision would eject the climber. Fix is general: `resolveObstacles` now never pushes a player out of a `structure` column when they're standing on an elevated walkway (a `plat`/climb-step at their feet). Ground-level phase-through is still blocked. Verified: pushing into the farmhouse at ground level is blocked, and a climber on a step inside the footprint is not ejected.
- **Secret relocated** (per Oliver): the Outskirts rift moved from the Foxglove stump to the barn's BACK loft, hidden behind a stout timber post (`vsolid`, solid). You climb the barn, cross the roof, and round the post to find it. Verified: post blocks the straight center path, player routes around it onto the back ledge and collects the rift; the old Foxglove ledge keeps a chest.
- 0 console errors.

## v1.318.0 — Ruined Keep: building collision + risk/reward secret + survive-to-keep gating
- **Buildings collide**: the Keep siege-camp blocks + broken cart now use `vsolid` (no more phasing through).
- **Secret over the drop**: the Keep rift moved to a tiny ledge stranded past a solid wall, out over the lava/void. Reaching it needs a jump+dash over the wall (175u gap — single jump ~164 falls short into the void; jump+dash ~235 clears the 68u wall and lands it). The old drain-ledge keeps a chest.
- **Respawn on the ledge**: the secret pad is a checkpoint, so once you've reached it a fall drops you right back onto it — you must make the parkour jump BACK to the level to escape (verified: fall from the pad respawns on the pad).
- **Survive-to-keep gating (global, all secrets)**: touching a rift no longer unlocks it — it's now PROVISIONAL (`G.pendingSecret`). It only commits (unlocks the trial portal + grants any Blade Shard) in `nextArea()` — i.e. once you've cleared the level and reached the exit ALIVE. Since dying returns you to the hub, reaching the exit is proof you survived. Die after claiming and the rift slips away. Verified: touch sets pending not sideFound; nextArea commits.
- 0 console errors.

## v1.319.0 — auto-collision sweep (systemic "no more phasing through assets")
- **`autoSolidify()`** (run from finishScape): any chunky, ground-level, free-standing deco mass (building/crate/sarcophagus/block: y0≤12, w≥96, d≥70, h 46–300) that isn't already backed by an authored obstacle gets a matching solid column (`structure:true`, inset by the player radius so the block edge ≈ the visual edge). This is the general fix for "assets you can walk through" — it covers every zone at once, not one asset at a time.
- Verified across all 8 zones: solidified Frost (3 ice blocks) + Castle (10 entrance rubble blocks); Outskirts/Keep already hand-`vsolid`'d (skipped as covered); Ember/Abyss/Palace/Hollow have no free-standing building masses. No auto-col blocks any spawn, exit portal, or climb step (0 conflicts), and the `structure` walkway-guard keeps ramps/climbs that run over a mass from ejecting the player. 0 console errors.

## v1.320.0 — fully remappable key bindings (Settings → Key Bindings)
- Replaced the hardcoded `keymap` with a data-driven binding system: `KEYACTIONS` (14 player actions: move up/down/left/right, jump, attack, dodge, skills 1-4, interact, cycle-loot, toggle-auto), each holding up to 2 physical keys (e.code, so layout-independent). Stored in `meta.keybinds` (persists globally). Reverse lookup `keyAction(code)` drives the keydown/keyup dispatch.
- **Settings → ⌨️ Key Bindings** popup (both pause-menu variants): a row per action with its label + up to two clickable key-caps + a per-action reset (↺). Best-practice UX from research: click a cap → "Press…" listening state, capture the next key; **Esc cancels**; **binding a key that's used elsewhere unbinds it there** (no duplicates / swap-style); per-action **reset to default** and a global **Reset all to defaults**; Done. Menu/UI keys (Esc, Enter) stay fixed and can't be captured.
- Verified live: defaults correct, click→listen→capture rebinds and persists to the global save, conflict-swap works, resets work, and **gameplay input follows the new bindings** (rebound jump to G → Space stops jumping, G jumps, movement intact). 0 console errors.
- Sources for the UX approach: pcgamingwiki Remapping glossary, Rewired ControlMapper docs, gamedeveloper.com settings checklist.

## v1.323.0 — content: THE GAUNTLET (boss rush) + gamepad + accessibility
- **Gamepad support (v1.321):** pollGamepad(dt) each frame — standard mapping (left stick+D-pad move, A jump, X attack, B dodge, Y interact, LB/RB/LT/RT skills 1-4, Start pause, right stick look), auto-detected, Settings toggle.
- **Accessibility (v1.322):** Screen-shake On/Off + Reduce Motion (cuts particles ×0.4 and holds the camera steady) toggles in Settings; persist globally.
- **THE GAUNTLET (v1.323):** a new hub-gated Boss Rush mode. Fight all 7 bosses back-to-back on one life (brute→warden→archer→sorcerer→colossus→king→tyrant), full heal stolen between each, best clear time tracked. New hub gate beside the Arena. Modeled on the Endless framework (own arena builder, tick, win/die screens); the tyrant's death is guarded so it doesn't trip the campaign win. Verified live: full 7-boss clear → win screen + best saved, mid-run death → results, HP bar + banners per boss, 0 console errors.

## v1.325.0 — ease Frost ice-spire secret + deepen The Gauntlet
- **Frost spire secret eased:** the Glacier Vault rift was a near-frame-perfect ~230u jump onto a target 88u up off a moving floe. Brought the spire platform closer (~150–190u gap) and lower (~30–58u up) — still a committed moving-platform jump, but a fair one (verified: jump+dash with good margin).
- **The Gauntlet — depth:** a dedicated entry popup (`openGauntletGate`) with **Normal / Brutal** tiers (Brutal = +60% boss HP, +35% boss damage; separate best time), **per-boss split times** on the results screen (delta + cumulative), and a **first-clear reward** — a big gold cache + a new **Gauntlet Edge** glow cosmetic (color-gated on `meta.bossRushCleared`, no new art). Best times shown per tier on entry. Verified: Brutal scales boss HP, full clear records 7 splits + tiered best + first-clear cosmetic, 0 console errors.

## v1.376.0 - Monk and Stormcaller class icon art
- Replaced every Monk and Stormcaller placeholder class, skill, passive, innate, and capstone icon with game-ready voxel raster art. Monk Focus preserves the approved art from the Bladefall Icons ChatGPT session.
- Wired all 38 new assets across legacy class summaries, class-build trees, skill choices, and passive nodes.
- Fixed Pirate Gold Rush's pre-existing missing icon reference by reusing the approved treasure-chest artwork.
- Verified JavaScript syntax, asset paths, title boot, and local browser rendering.

## v1.377.0 - holy spellblade and affinity icon hook
- Lightbringer now renders as the intended holy magical spellblade instead of borrowing the battle-axe silhouette; combat values and balance are unchanged.
- Venom Edge, Shadow Edge, and Lightbringer now resolve to approved poison, void, and holy affinity icons in both inventory cards and the weapon studio.
- Verified every mapped affinity asset exists and the game script parses cleanly.

## v1.391.0-autopilot - final new-class icon families
- Added 76 transparent voxel assets for Beastmaster, Warlock, Skylancer, and Bladedancer: four class crests, 32 active-skill icons, and 40 innate/passive/capstone icons.
- Replaced all emoji and blank hooks for those four classes across class summaries, build trees, skill choices, passive nodes, and the HUD skill rail.
- Verified JavaScript syntax, all 76 alpha assets, every mapped file path, local title/gameplay boot, and a clean browser console.
## v1.392.0-autopilot - co-op boss-room transition sync
- Multiplayer zone packets now include the exact authored district (`area`), including the campaign boss-room sentinel `-1`.
- Guests already inside the same zone now rebuild when the host crosses a district or boss portal, while preserving their current hero state; late joiners also land in the host's current room instead of area 0.
- Verified with a simulated host/guest browser run: Outskirts area 0 -> boss room, matching boss/enemy scene state, host packet `area:-1`, active gameplay, and zero console errors.

## v1.393.0-autopilot - co-op special-mode scene sync
- Abyssal Descent, Treasure Sprint, and Boss Gauntlet now use explicit shared multiplayer scene identities, including correct late-join placement.
- Abyss and Gauntlet combat are host-authoritative: guests mirror live enemies/bosses, floor portals, and Gauntlet boss transitions instead of spawning divergent local encounters.
- Treasure Sprint transmits its generated course seed so every peer receives the identical route, section families, and parkour layout.
- Verified in isolated host/guest browser pages: four Abyss enemies visible as four guest mirrors; identical 47-node six-family Sprint course; Gauntlet bosses synchronized across indices 0 and 1; zero console errors.

## v1.394.0-autopilot - visible, combat-capable multiplayer pets
- Multiplayer presence now synchronizes each equipped pet's identity, position, facing, health, and death state; remote companions render beside their owners with smooth movement and an HP bar.
- In PvP, hostile pets are valid targets for player attacks, skills, projectiles, and opposing attacker pets. Pet damage is routed to the owning client, with team friendly fire still disabled.
- Verified in isolated host/guest browser pages with Ember Pup versus Stone Whelp: remote rendering/target discovery passed, pet attack packets landed, authoritative HP fell from 75 to 63, player-to-pet damage routed correctly, and zero console errors occurred.

## [Codex | 2026-09-09] Waystation Lantern Court — 1.959.0
Replaced the hub environment with an authored, instanced Blender kit: warm stone courtyard, copper roof service alcoves, lanterns, central Waystone and destination artwork portals. Original interactable coordinates, unlocks, saves and callbacks remain. Removed obstructive asset-pack scenery. Browser QA: all 24 core and hidden approaches reachable and clear; all station prompts checked; Quartermaster dialog and actual Outskirts gate transition work; low quality reports 60 FPS locally with shadows disabled. Kit GLB 277,528 bytes, base static environment 141,308 triangles. Physical mobile performance not measured.

## [Codex | 2026-09-09] Hollow Pass art — 1.960.0
Authored a 55,808-byte Blender basalt kit and spatially instanced renderer for Hollow Pass, Dry Wash, Sunken Wash and Marksman arena. Dark stone, worn caps, cliff seams, sparse thorns and teal wind follow the destination icon. Terrain heights and all four seeded collision hashes match the previous build. Full first-area static geometry: 314,420 triangles, with distance culling; low-quality local browser check 60 FPS, shadows off. All four renderers checked without errors and return to hub verified. No physical-phone performance measurement. Blender scene exports and a responsive full-size screenshot gallery are available at /3d/art-previews/.

## [Codex | 2026-09-10] Ruined Keep art — 1.961.0
Original Blender fortress kit: ashlar, ruined towers, an open curtain-wall arch, torn red banners, grilles, braziers and siege crates. Applies to Keep, Undercroft, Oubliette and Fallen boss court; four seeded collision hashes unchanged. Main static scene 160,972 triangles, kit 216,656 bytes; spatial instancing and cached shadows. Local low-quality browser check 60 FPS, shadows disabled; physical mobile performance unmeasured. Actual-scene Blender detail and overview added to /3d/art-previews/.

## [Codex | 2026-09-10]
Frostfell visual overhaul — v1.962.0-frost-crystal-labyrinth. Icon-inspired faceted ice, snow caps, crystal formations and icicle roofs across Frostfell, Rime Shelf, Frost Sorcerer and Glacier Vault. Instanced 50,300-byte Blender kit; main level 87,744 static triangles with spatial culling and camera cutaways. Existing collision hashes match across all four deterministic layouts. Browser high/low scenes and hub return checked, no runtime errors; local rAF measured 60 Hz (physical phone performance unmeasured). Added actual Blender scene previews and full-maze cutaway to /3d/art-previews/. Preview navigation now clears the death fade it bypasses when teleporting; normal gameplay death handling unchanged.
## [Codex | 2026-09-11]
Published a gallery-only preview update for Emberdeep, the Abyss, Sunspire Palace and Castle Duskmoor: eight Blender detail/overview images at /3d/art-previews/, explicitly labelled in development. The four gameplay art integrations remain local pending real-browser checks; this gallery commit does not deploy them or change the playable version. Static geometry tests pass across 15 area variants, plus phase-surface exclusion, camera cutaway restoration and vertical shadow tracking. Browser connection unavailable; no frame-rate or live gameplay verification claimed.
## [Codex | 2026-09-11] Final four campaign worlds - v1.964.0-final-worlds-art

Emberdeep (Basalt Furnace), Abyss (Shattered Orbit), Sunspire Palace (Gilded Colonnade), and Castle Duskmoor (Violet Crown) now use custom Blender model kits and instanced scenery across all 15 main/upper/side/boss variants. Original generated collision, routes, interactables and dynamic hazard renderers are retained. Four GLBs total 562,656 bytes; chunk culling, low-quality shadow disable, camera cutaway and altitude-following directional shadows limit the rendering cost. Preview controls no longer capture the pointer. The public art gallery includes detail and full first-area Blender renders for all four worlds.

Validation: real Chromium/WebGL via Playwright CLI on localhost rendered all 15 variants without runtime/shader errors; high/low checks passed and low quality reduced visible geometry with shadows off. Sampled movement, attacks and both cameras across four worlds; all 24 Waystation approaches remain clear/reachable/in range. A save generated by the previous v1.962.0 page resumed in v1.964.0 with gold, weapon and stage intact. Offline real-GLTF tests verified unchanged gameplay inputs across all 15 fixtures, phase surface exclusion, cutaway restoration, finite matrices and altitude-following shadows. Syntax and whitespace checks passed. These are smoke checks, not a complete campaign playthrough or a mobile FPS benchmark. Gallery PNG references checked. Published only to autopilot-merged; main unchanged.
## [Codex | 2026-09-11] Campaign camera polish - v1.965.0-campaign-camera-polish

Reviewed entry and interior views across all eight campaign worlds (including Black Woods). Fixed a reproducible Hollow Pass camera obstruction: at a walkable position near a tall cliff, the rock completely covered the hero and viewport. The renderer now cuts away only the cliff instances between eye and player, restores them after the camera moves, and keeps the standing surface and neighboring instances visible. Geometry, collisions and layouts are unchanged. Original instance matrices remain available for complete Blender exports.

Validation: before/after real-browser screenshots at the same position; all four Hollow variants render without errors in high/low quality; GLTF-backed checks cover occlusion, restoration, same-chunk neighbor visibility, standing surface and unchanged gameplay input. A pre-change v1.964 save preserves gold, weapon and stage, and all 24 hub approaches pass. Syntax and diff checks pass. No mobile FPS claim or full campaign-completion claim.

Oliver clarified the order: campaign graphics first, secondary portal modes when requested, then substantial campaign layout redesign. Recorded in docs/GRAPHICS_AND_LAYOUT_SEQUENCE_2026-09-11.md. The unfinished Endless Dungeon pass is saved locally on codex/endless-dungeon-art (5a5b424), not deployed. This ship contains only the campaign camera fix and sequencing note; autopilot-merged only.

## [Codex | 2026-09-12] Enemy art and animation — v1.966.0-enemy-art

Replaced the entire 40-type enemy roster plus the Marble Colossus appearance with 41 original low-poly Blender models, each with ten bones and Idle/Move/Windup/Attack/Hit/Death clips. Biome palettes and silhouettes match the new campaign environments. Maximum 848 triangles per appearance; 4.81 MB for all models, loaded on demand. Stable per-enemy skeletons, bounded corpse presentation and pooling, shared geometry, hit/fade feedback and preserved role/shield telegraphs. Gameplay timing, dimensions, progression and saves are unchanged.

Validated all models, all campaign biomes/bosses in real Chrome/WebGL at high/low quality, real hits/deaths and pool reuse, missing-asset fallback, previous-version save loading and the mobile viewer. Settled desktop samples reached 60 FPS; no claim of a phone hardware benchmark. Blender stills and interactive animation previews: /3d/art-previews/enemies/. Source and evidence: tools/art/ and docs/art-validation/. Deploy target: autopilot-merged only.


## [Codex | 2026-09-12] Secondary portal scenery — v1.967.0-secondary-worlds-art

Abyssal Descent, Gauntlet, all three Arena maps and Treasure Sprint now use custom instanced architecture aligned with the campaign icons; Endless Dungeon inherits every biome's authored scenery and dungeon camera cutaways. Added mode/floor/theme rebuild signatures, isolated Sprint from stale hub metadata, preserved phasing/moving platforms and kept the Cinder Pit molten. No gameplay geometry or balance changes: 34 seeded before/after fixtures match. Real WebGL theme/map rotations, high/low quality, prior-save load and hazard checks passed. Five Blender overviews added to /3d/art-previews/#secondary. Campaign layout redesign is next.


## [Codex | 2026-09-13] Campaign layout preview — 1.968.0-campaign-routes

Replaced the sixteen main exploration layouts with authored district graphs and rebuilt all eight boss arenas. Distinct world routes, connected branches, reward overlooks, separated encounter/rest spaces and conservative stairs replace the old layered topology/scatter passes. Recent scenery and enemy kits are retained; trials and secondary layouts remain unchanged. Added 24 phone-viewable Blender overviews and route maps at /3d/art-previews/layouts/.

Fixed campaign resume identity: exact world/area/quest state is now saved, legacy stage-only saves infer the campaign world, and completed-area exits reopen. Gear/gold compatibility verified. Actual movement traversed 284 directed routes; all 130 placed targets were reachable; all 24 areas passed browser rendering checks. Ten class-trial fixtures and 34 secondary-mode fixtures match before/after. Eight boss phase-two checks passed. See docs/CAMPAIGN_LAYOUTS_2026-09-13.md and docs/art-validation/campaign-*.json. Preview branch only; ready for Oliver's route and pacing playtest.


## [Codex | 2026-09-13]
Shipped 1.969.0-weapon-fits: equipped weapon models now bypass studio class filters; body/mesh fits and saved frames restore on every swap; live fitting and full slice imports preserve placement. Existing hero meshes, clips and weapon assets retained. Chrome: 42 equip cases across six bodies, saved-fit fixtures, pre-change save resume, multiplayer render probe. See docs/WEAPON_INTEGRATION_2026-09-13.md.


## [Codex | 2026-09-14]
Shipped 1.970.0-outskirts-adventure: rebuilt the Outskirts as a thirteen-district farming valley with an early lookout, two farm-nest objectives, optional caravan/mill loops and a gated Waystone finale. Curved routes, continuous meadows, farm clusters and instanced banks. Nest/save migration and real interactions verified; 36 directed Outskirts walks and all 15 targets pass. Other 23 campaign geometries/quests unchanged. Updated Blender overview in the campaign gallery.


## [Codex | 2026-09-14] Canyon identity — v1.971.0

Hollow Pass and Dry Wash now have bespoke canyon/rim and fossil-aqueduct layouts, warm sandstone scenery, repeatable local windbreaks and sheltered paths. Hollow Pass progresses through a hidden caravan charter and final beacon; completed legacy objectives migrate. Both maps pass real-browser objective/save checks, active-wind route walking, high/low rendering and new Blender gallery previews. Broader world identities are documented in docs/CAMPAIGN_IDENTITIES_2026-09-14.md; those remaining mechanics are planned, not shipped.


## [Codex | 2026-09-15] Combat fairness and floor stability — v1.972.0

Removed the duplicate instant spore death burst and added harmless warning periods to death/residue hazards. Added enemy contact and projectile preparations, committed charge/cleave aim, visible signature boundaries and the missing Colossus quake delay. Thorn patches are sparse and ecological; thorn and healing-pad square fills are replaced. Shared scenery builders clip overlapping coplanar floor/body regions. Real-browser damage timing, all eight boss preparations, 24 scene loads, old-save continuation, campaign walking and reachability passed. Details and scope limits: docs/COMBAT_FAIRNESS_2026-09-15.md.


## [Codex | 2026-09-15] Player combat art v1.973

Player effect pass: 128 skill profiles, 28 weapon attack archetypes and supported charge releases. Class motifs, native batched ribbons, projectile trails, open defensive wards, and corrected one-shot/repeated clip playback. Existing weapon fits and gameplay values preserved. Browser skill/weapon/refund/expiry/save checks passed; skill-4 phone gallery at /3d/art-previews/combat/. Existing rig clips retained; enemy/boss animation overhaul remains separate.


## [Codex | 2026-09-15] Enemy action synchronization v1.974

First enemy animation milestone: native models follow melee/projectile wind-up and active strike timers, replacing proximity/cooldown guesses. One-shot clips fit the action window; stuns pause playback. Existing damage, telegraphs and AI unchanged. Browser pose checks, 17 phase cases and combat fairness regression passed. Bespoke hostile effect compositions remain next.


## [Codex | 2026-09-15] v1.975.0-hostile-effects

Shipped eight boss effect directions and elemental enemy projectile/impact accents. Native shockwave fronts track actual radius and committed direction; all existing preparation timing remains intact. Shared ribbon limits remain 1,800/5,400 triangles (low/high), one draw. Collision, expiry, budget, boss fairness and previous-version save checks passed. Phone previews: /3d/art-previews/hostile/. Next: persistent ground fields and traps, followed by body reactions and attack poses.


## [Codex | 2026-09-16] v1.976.0-ground-effects

Replaced selected persistent trap, trail, collapse and beam effects with bounded native ribbons; beam edges now show the damaging cone. Fixed elevated fallback spike tips. Shared total rendering budget unchanged; overflow retains legacy warning visibility. Real-browser high/low, geometry, boss fairness and previous-version save checks passed. Next: body reactions and attack poses.


## [Codex | 2026-09-16] v1.977.0-body-motion

Added five enemy body-motion families for wind-up, strike/recovery and hit reactions on existing ten-bone rigs. Shared animation QA viewer supports all 41 appearances, original/revised clips, scrub, step, speed, skeleton overlay and mobile orbit controls. Roster binding, gameplay phase and pre-change save checks passed. No player clip or combat timing changes. Next: user QA of motion, then articulated rig upgrades.


## [Codex | 2026-09-16] v1.978.0-death-particles

Immediate red death flash and full-duration corpse fade, also visible in animation QA. Particles Off now gates ambient motes, loot bursts and native cosmetic projectile/impact accents. Essential attacks and danger warnings stay visible. Live death progression, cosmetic on/off and pre-change save checks passed.


## [Codex | 2026-09-16] v1.979.0-articulated-rigs

22 humanoid enemies now have elbow/knee joints, segmented limbs and forearm-bound equipment. 14 bones and +160 triangles per appearance. Added knee lift during movement and joint bends for attack phases, plus boss posture adjustments. Original assets remain available in animation QA via rig selector. Weights, sampled deformation, browser roster, gameplay phase and pre-change save tests pass. Death cues preserved. Next: user QA and attack choreography refinement.


## [Codex | 2026-09-17] v1.980.0-weapon-choreography

Marksman bow draw now uses bow/nock attachments and a deforming string. Brute and Fallen have separate weapon orientation with supporting hands constrained to handles during strike poses. Clips are baked once per source and shared with animation QA. Contact/alignment, rig deformation, roster browser, live asset routes and previous-save checks pass. Next: QA and remaining enemy-specific choreography.


## [Codex | 2026-09-19] v1.981.0 — Approved update queue

Implemented the approved companion/summon, save-resume, elemental projectile, paladin palette, skill-identity, mirror, NPC, class-equipment, trial-starter, weapon-palette, transparent-icon, loading, moving-attack, dash-echo, HUD and New Game+ updates. Existing player models and weapon fitting remain. Raise the Dead carries the actual slain non-boss enemy silhouette into allied combat. Golden Smite strikes from above. Twenty cleaned icons ship at 256px; orb rendering is bounded and instanced.

Verified in muted real-browser WebGL: pre-change save retention and paused autosave; all 16 starter families; class swap/inventory preservation and off-class bag blocking; raised goblin attacks and expiry; five NPCs; mirror/paladin screenshots; 128 effect-profile geometry coverage and visual spot checks; 24 leg animation tracks; dash appearance refresh; delayed loading with frozen simulation; NG+ preservation and reload. See docs/APPROVED_QUEUE_2026-09-17.md for evidence and limits, and tools/qa for repeatable checks.


## [Codex | 2026-09-20] Equipment foundations 1.982.0
Broad weapon families, intrinsic Pirate/Monk/Reaper rank-scaled weapons capped at rank 10, dagger tap/charge separation, old scythe migration, valid cheat/shop stock and collapsed bag sections. Pirate paired weapon rig. Browser equipment/save/UI checks and syntax passed. Full overhaul and damage scaling audit remain in progress; see docs/IMPLEMENTATION_EQUIPMENT_2026-09-20.md.


## [Codex | 2026-09-20] 1.983.0 class palettes and grips
Distinct colors for 16 existing classes, same-body/mirror equipment refresh, Pirate palm-local pistol/saber and off-hand motion, peer palette isolation/signature sync, readable weapon metals. Browser checks and mobile gallery: /3d/art-previews/classes/. See docs/CLASS_PALETTES_AND_GRIPS_2026-09-20.md for scope and remaining fit audit.


## [Codex | 2026-09-20] 1.984.0 campaign checkpoints
Normal campaign death/reload retries current half. Completed halves bank player/class XP, gold, equipment and local quest rewards together. Individual co-op checkpoints, shared retry/transition/completion events, legacy compatibility and safe spawn height. 24 route checkpoints and transaction/co-op browser checks passed; live WebRTC and future five-shard/dialogue systems remain pending. See docs/IMPLEMENTATION_CHECKPOINTS_2026-09-20.md.


## 2026-09-20 - 1.985.0 Holy gold and Pirate grip correction
Paladin ivory/light gold with restrained warm light. Pirate barrel and saber corrected to anatomical hand axes, handles centered inside fists, forward arm aim and non-accumulating procedural poses. Browser checked seven pose states and multi-angle screenshots. Full all-weapon/body visual audit remains open under VISUAL-REVIEW-03.


## [Codex | 2026-09-20] Anatomical weapon grips - v1.986
Measured handles and closed-fist attachment across all active body/weapon variants; two-handed javelin thrust/release and heavy supports; bow draw string; peer charge/throw visuals. 448 fit poses, 112 class hand checks, 84 final bow checks, three actual javelin throw cases passed. Phone previews: /3d/art-previews/weapons/. See docs/IMPLEMENTATION_WEAPON_GRIPS_2026-09-20.md.


## [Codex | 2026-09-20] Custom SFX production planning
Added /3d/audio-planning/ with 1,296 sound briefs, 128 class-skill signatures, 30 starter auditions, copyable ElevenLabs prompts/settings, local progress export/import, and full downloadable guide/catalog/coverage audit. No SFX generated/replaced and no gameplay changed. Source: docs/audio; user request AUDIO-SFX-01.


## [Codex | 2026-09-20] 1.987 story/journal foundation

Current-level journal (N or HUD), checkpointed notes/items/dialogue state, authored atomic story reducer and Thomas/Mara mobile dialogue preview. Validated reducer, 13 browser checks and 11 checkpoint regression checks. In-world NPC/world/co-op integration remains next; no full level overhaul claimed. SFX documents emailed at user request.


## [Codex | 2026-09-20] Early Voice Studio implementation

1.988.0 Voice Studio: private recording library, first12 Thomas/Mara lines, editable wording, take playback/retakes/approval, R2 persistence, recovery and backups; approved audio/text reaches dialogue preview. Existing game unchanged except version. Full in-world NPC integration remains next.


## [Codex | 2026-09-20] 1.989.0 — Hub conversations and voice batch

Five hub service NPCs now have one-time introductions, direct services after introduction, personal questions, optional victory news markers, saved interrupted lines, camera framing, progressive text, optional device speech and approved Voice Studio recordings. Fitted NPC faces and simple speech-linked mouth movement; hide local hero from dialogue framing.20 new recordable lines,32 total. Browser/state/API verification in docs/IMPLEMENTATION_HUB_DIALOGUE_2026-09-20.md. Shared campaign dialogue and Briar NPC placement remain next.


## [Codex | 2026-09-20] 1.990 Briar opening

Thomas/Mara live quest, physical supplies, restored unlimited healing pad, ordered mill crossing repair and village departure. Shared campaign dialogue authority, camera and per-player rewards with half-checkpoint rollback; same-body peer material fix. See docs/IMPLEMENTATION_BRIAR_LIVE_2026-09-20.md. Wider campaign expansion remains in progress.


## [Codex | 2026-09-20] Gus recording-ready optional quest

Continued approved DLG-03/04 and VO-PRIORITY-01: ten new stable Gus lines in the private Voice Studio (42 total), with performance notes. Separate rehearsal supports tool delivery, once-only BR-02 reward/shortcut, insult, sign-repair apology, final refusal, leave/resume and retry. No new user design decisions. All original Thomas/Mara/hub lines unchanged. Gus remains rehearsal-only: live placement, physical five-shard collection/banking and Rift Hall integration remain OPEN, alongside Black Woods, remaining regions/bosses and the broader requirements register. See IMPLEMENTATION_GUS_VOICE_2026-09-20.md.


## [Codex | 2026-09-20] Open studio and shard save foundation — 1.992

Voice Studio no longer requires a password, including catalog, drafts, upload, playback, edits and approvals. Exact-wording approval, immutable takes, backups, offline recovery, origin checks and conflict checks remain. Tested fresh-cookie browser access and all 42 lines. No production recordings modified by QA.

RIFT-01/03 and SAVE checkpoint work continued: stable five-slot IDs for eight approved regions, local pending collection, permanent half-completion banking, once-per-attempt 120-gold echoes (existing secret reward value), normalization and correct class mapping. New meta field is save-local and captured in existing checkpoints; pending IDs never autosave. Shared Gus reward now has a supported personal receipt path; unknown reward kinds are not marked claimed. This is groundwork, NOT completed placements/Hall: Gus remains rehearsal-only, no five-shard world placements enabled, existing one-secret portals retained until replacement routes are complete.

Validation: Node ledger, Gus branches and open Voice API tests passed. Browser studio passed 14 checks with generated local audio; shard checkpoint QA passed nine runtime checks; existing campaign checkpoint QA passed 11 checks including old save compatibility and trial class restoration. No real WebRTC session or physical microphone claimed. Next: complete Briar five-shard routes, live Gus workshop and Rift Hall, then Black Woods quests/boss and remaining campaign backlog.


## [Codex | 2026-09-20] Homefields exploration first iteration — 1.993

Implemented four connected landscape additions (West Farm Valley, Orchard Lookout, East Pastures, Bell Tower Ridge), orchard/ridge climbs, return loops, modest farm/tower geometry, six wing enemies in two groups, one limited healing pad, orchard chest, and a fixed optional bell sequence with environmental clue/journal, visible progress, reset feedback and once-only shared gold reward. Existing core remains for this iteration; latest user permits full replacement in future. No claim of five-times size or finished Homefields/campaign. Gus and five shard placements/Hall remain pending. No new NPC voice lines were finalized against this provisional geography.

Verification: Node story/Gus/authority/voice API and new puzzle tests pass. Real browser traversal covers 33 new route/climb/return waypoints; existing 51-point main traversal and 14 opening/save checks passed during this turn. Puzzle runtime confirmed clue, solved state, personal reward receipt and duplicate rejection. Movement QA stuns enemies, so combat balance is NOT verified; network authority unit tests are not a live WebRTC playtest. Initial return test walked into the underside of the orchard plateau; corrected route goes around its east edge. Initial clearance touched store collisions; narrowed cleanup to preserve the village core and reran opening tests. Screenshot: /3d/art-previews/briar-story/homefields-tower.png. More landscape detail, encounter design, central town reconstruction, additional puzzles and secrets remain OPEN.


## [Codex | 2026-09-20] Village reconstruction and granary — 1.994

Continued approved landscape-first MAP-01/GOV-02 work. Replaced central village scenery with four detailed timber homes, shared yard, household details and open routes. Added an enterable eastern granary with loft climb/chest, a separate locked rear store room and return route to eastern fields. New optional hanging-weight puzzle (1/2/4, target 5) has discoverable journal clue, numbered weights, visible total, reversible mistakes, latched door collision removal and once-only shared gold reward. No new spoken lines; all 42 recording lines unchanged. Five-shard placements, live Gus, Rift Hall, Black Woods/boss and rest of campaign remain OPEN. This is another playable iteration, not the completed region/art pass.

Validation: new reducer puzzle tests, existing story/bell/Gus/authority/voice API tests passed. Browser granary QA passed 17 movement waypoints plus closed-door block, correct opening, once-only reward; 33 exploration and 51 main-route waypoints passed. Controlled two-context co-op QA passed 17 checks including shared wrong total, door collision and rewards; not a real WebRTC session. Browser save checks confirmed provisional rewards do not autosave, reload recloses unfinished puzzle, completing half banks gate/reward receipts. Existing opening/save QA passed 14 checks. Initial loft landing gap and missing annex/eastern ground strips fixed before passing movement tests. Movement tests stun enemies; combat balance and device performance remain unverified. Screenshot gallery updated with village/granary images; earlier dialogue images retain old build labels.


## [Codex | 2026-09-20] Gus workshop — 1.995

Implemented Gus as a live optional Homefields NPC using existing detailed rigged citizen art, distinct work-clothes tint and belt hammer. Built a western timber workshop with climbable tool loft/window, workbench, damaged sign, and a back-door shortcut connecting to the orchard return route. Existing ten dialogue lines/voice IDs remain unchanged. Accepting the quest enables loft pickup; optional apology/sign repair restores his offer, cruelty closes it for the attempt without blocking main progress. Returning tools opens collision on both peers and grants each eligible party member BR-02 provisionally. Half completion banks it; retry discards it. Journal names the tool roll correctly. Existing rehearsal-only staging is lifted because checkpoint shard storage is now implemented; full five-shard placement and Rift Hall remain OPEN.

Validation: live browser workshop QA passed 17 movement waypoints and 10 checks including door obstruction, loft access, duplicate reward prevention, repair branch, rollback, checkpoint and reload. Existing exploration/main routes passed 33/51 waypoints; opening/save QA passed 14 checks. Controlled two-context co-op passed 20 checks including Gus shared door/individual rewards and duplicate snapshots; this is not a real WebRTC/device test. Gus reducer, story authority and voice API tests passed. Movement tests stun enemies; encounter balance remains unverified. Reviewed both new screenshots and added them to mobile gallery. Remaining: western combat/orchard refinement, BR-01 tutorial and complete five-shard/Rift Hall integration, Black Woods and boss, all other expanded regions.


## [Codex | 2026-09-20] Western farms and orchard — 1.996

Continued MAP-01/GOV-02: added optional supply-wagon recovery with a visible empty wagon and provision crates beside Mara after recovery; field completion requires no NPC return or enemy quota. Farm defenses create staggered lanes and existing caster replaces one of three grunts. Two independent thornboars occupy extended orchard ground. The existing climb now branches to a hand wheel that lowers a collidable timber walkway, reaching a fruit-picker lookout/cache and a return descent. A discovered note enters the journal. No new spoken lines, shard IDs, major lore or main-route dependencies. Rewards use existing shared once-only transactions and half-checkpoint banking.

Validated in actual browser: new farm/orchard QA passed 23 movement waypoints and 10 access/reward/rollback checks; existing exploration passed 33 waypoints. Caster activated, wound up and fired; boar activated, wound up and charged at ground height (behavior smoke test with invulnerable player, not difficulty tuning). Controlled two-context co-op passed 22 checks including shared bridge geometry and both-player discovery rewards; not a real WebRTC session. Finishing half and reloading preserved both reward receipts and bridge flag. Legacy/checkpoint suite passed 11 checks; Gus reducer and voice API tests passed. Fixed two outer ground recovery gaps found in traversal and a legacy tree intersection found in screenshots. Reviewed farm and orchard screenshots and added to gallery. Full regional art/encounter balance still needs iteration.

Next: BR-01 discovery/tutorial, remaining five-shard and Rift Hall integration, then Black Woods terrain/quests/boss and other regions. All campaign expansion remains partial; do not mark the region complete.


## [Codex | 2026-09-20] First physical Rift Shard — 1.997

Implemented BR-01 beside Mara's restored route, gated by her healing quest. E interaction validates local distance/height/alive/play state and collects for that player only. Detailed presentation uses shared low-poly octahedral crystal geometry, small orbiting facets and a thin ring, muted materials for banked echoes, carved base and pickup flourish. First-found notice is nonblocking, hides during menus/dialogue, and explains five matching shards/new fighting style and half banking. Journal derives saved/carried counts from personal ledger, with clear checkpoint/co-op rules; shared story snapshots cannot erase those counts. Gus reward uses the same introduction when it is the player's first shard. Particle-off respected. No recorded dialogue changed.

Browser validation: 10 discovery checks including real E key, height/distance rejection, intro visibility, journal counts, duplicate handling, saved echo, half bank/reload; no page/render errors. Phone notice fits 390x844 and intercepts no controls. Controlled two-context co-op passed 25 checks including guest-only physical pickup, unchanged host pickup availability and preservation through shared story snapshots. Nine shard checkpoint checks and 11 legacy/campaign checkpoint checks passed; ledger and voice API tests passed. Initial voxel fallback preview was replaced with true faceted mesh after review. Desktop and phone screenshots reviewed and published in gallery.

Still OPEN: BR-03/04/05 tied to expanded Black Woods, Rift Hall room/assembly/mentor interfaces, full five-shard class-access migration and revised mapping in the legacy access system. Do NOT claim Rift Hall is live. Legacy single-secret portals remain available until replacement content is complete. Current introduction intentionally does not point players to an absent Hall entrance; add location guidance when the room ships. Next prioritize Black Woods layout and its three authored shard routes so that Hall migration does not lock out existing class access.


## [Codex | 2026-09-20] Black Woods playable terrain and shards — 1.998
Rebuilt Briar half 2 with seven connected clearings, ground camp approach and elevated hunting platforms, safer recovery ground, finite mixed encounters and limited healing pads. Lewis introduces the required signal sabotage: ground crank or upper cable, then northern shelter. Five new recording-ready Lewis lines include context and acting notes. Required exit stays locked until signal completion. Added BR-03 loft, BR-04 animal-track sequence puzzle and BR-05 screened supply nook. Puzzle symbols are shape-based; clue enters journal. Shared conversation/world-state routing now supports both Briar halves; physical shards remain personal.
Validated: 11 upper route/puzzle/shard/rollback checks with actual traversal including loft return; 9 ground-route waypoints with crank, Lewis relocation and boss-entry bank/reload; 6 controlled two-context co-op checks for shared dialogue/signal/puzzle, personal shard and retry. This uses a controlled packet relay, not real WebRTC. Existing 14 opening and 11 campaign/legacy checkpoint checks passed. Story, shard and Voice API tests passed. Reviewed both gallery screenshots. Traversal tests freeze enemies, so they are not combat-balance approval.
Still OPEN: Beth rescue and hidden companion, Brute orchard arena, Rift Hall assembly/mentor/access migration, more scenery and encounter polish. Existing legacy secret access remains until replacement is ready. This is NOT completion of Briar or the wider campaign. Next implement Beth’s rescue around the now-established woods routes, then Brute/Rift Hall.


## [Codex | 2026-09-20] Beth rescue and secret companion — 1.999
Continued approved Black Woods optional Nobody Left Behind. Eastern boot-print trail, broken-beam climb with safe ground beneath, independent thornboars and rope lift. Host rejects release while rescue beasts live; releasing tree restores a walkable crossing and reunites Beth/brother at trail junction, no slow escort or return turn-in. Seven new stable recording-ready lines (Beth 4, brother 3), distinct fitted human NPC palettes. Existing lines unchanged.
New quest-only shepherd dog: articulated browser-native low-poly coat, muzzle, ears, paws, collar/tag, moving legs/head/jaw/tail and SVG icon; base 9 damage / 1.55 seconds with existing level/class scaling. Hidden in normal shop/selection until earned, cannot buy/sell; cheats/all-loadout arena remain explicit unlock bypasses. Shared reward recipients get provisional G.pendingCompanions, banked to petOwned at existing completed-half boundary; no companion menu access until bank. Not auto-equipped, does not replace chosen companion.
Validation: 11 rescue/reward/rollback checks and 17 movement waypoints including repaired return walk; completed-half reload retains companion. Nine controlled two-context co-op checks cover shared rescue geometry, host beast guard, both-player pending/banked reward and duplicate snapshot protection (not live WebRTC). Dog independently dealt damage in focused combat smoke test, and shop/equip/trade behavior passed. Story reducer/authority/Voice API passed, old-save/checkpoint suite 11 passed, Black Woods shard traversal 11 passed. Reviewed two screenshots; no page errors in art or traversal. Beasts frozen/killed by test harness for route/transaction checks, so combat difficulty and broader scenery polish are still not signed off.
Next: Brute orchard arena and its charge/stagger/finite-handler mechanics, then Rift Hall assembly/access migration. Briar and entire campaign remain partial. Raw user archive remains private outside repository.


## [Codex | 2026-09-20] 2.000 Brute orchard
Authored campaign orchard/barn arena, charge-cover stagger, jumpable slam, two finite handler waves, shared co-op state, completion gating, body clips and preview screenshots. Controller, traversal, co-op and save checks passed; see requirements/CONTINUITY for evidence and limits. Next: Rift Hall.


## [Codex | 2026-09-20] 2.001.0-rift-hall
Separate Rift Hall, personal five-saved-shard assembly, legacy class-access preservation, shared Keeper conversation, seven existing-class teachers and 36 new Voice Studio lines (90 total). Six reviewed previews. Browser solo/co-op, mentor/equipment, save/checkpoint and story/voice checks passed; limits and next region recorded in requirements continuity. Trial arena redesigns, co-op trial combat and Pyromancer remain pending.


## [Codex | 2026-09-20] 2.002 — Winding Cliffs
Expanded Hollow Pass part one: prisoner trail, split routes, bridge weights/brakes, Skip’s rope and uncommon javelin, two physical Ninja shards, seeded code chest, lookout approach choices, 13 new recording lines, shared world state and mobile previews. Lost Canyon/Marksman redesign next. See docs/IMPLEMENTATION_WINDING_CLIFFS_2026-09-20.md for verification and limits.


## [Codex | 2026-09-20] 2.003 — Lost Canyon
Expanded Hollow Pass part two with prison rescue routes, Ward/Ruth dialogue, alarm, cave loop, rail puzzle and HP-03/04. 16 new VO lines and five renderer previews. Marksman/HP-05 next. See docs/IMPLEMENTATION_LOST_CANYON_2026-09-20.md.


## [Codex | 2026-09-20] 2.004 — Hollow Marksman
New split canyon boss arena, reachable nests, locked shots, working cover, one glide/guard pair, safe landing and hidden HP-05. All five Hollow Pass shards available. Ruined Keep next. See docs/IMPLEMENTATION_MARKSMAN_2026-09-20.md.


## [Codex | 2026-09-20] Shipped 2.005 — Broken Walls
Ruined Keep part one: Grant/Felix, 30-second breach defense, alternate dungeon entry, workshop timing puzzle, rare dagger, tower/chamber Reaper shards. Ten new VO lines; 129 total. Verified traversal, controlled co-op and half checkpoints. The Dungeons and The Fallen remain next.


## [Codex | 2026-09-20] Shipped 2.006 — The Dungeons
Hidden prisoners, shared working lift, Walter/Sly dialogue, optional lower weights and drain maze, rare armor, remaining three Reaper shards. All five Keep shards available before boss. 16 new VO lines; 145 total. Traversal, controlled co-op, checkpoint and previous district regressions verified. The Fallen redesign remains next.


## [Codex | 2026-09-21] Shipped 2.007 — The Fallen
Compact pillar duel, locked thrust/feint/sweep and recoveries, shared boss state and exit, lore correction. Unified enemy-renderer imports prevent fallback overlap. Browser combat/traversal, co-op, checkpoint and renderer regression verified. 145 VO lines unchanged. Next Frostfell.

## [Codex | 2026-09-21] Snowbound Peaks implemented — 2.008

Frostfell part one now uses authored climbing routes, a sheltered bypass around the exposed lift-house crossing, a heater delivery to Heath, a repair that lowers the main crossing, a shape-based signal puzzle and a buried camp marker puzzle. FF-01 requires a narrow jumping route behind the shelter flag; FF-02 appears at the camp chest and remains a personal pickup. The winter cloak and collected shards become permanent at the cave boundary, not on discovery. The return winch lowers a stepped shortcut; it is labeled return steps rather than pretending to be a moving lift.

Heath is the only mountain NPC and has ten stable recording IDs. Voice Studio now has 155 lines. His blunt conversation branch rejoins the required quest; conversations resume and pause both co-op players. Clues are shown on discovery and kept in the Frostfell journal. No new Bladeborn, Sunspire or final-cut revelations. Ellis's freshly captured laboratory rescue belongs in the next part.

Validation: story transaction/voice graph tests, voice API regression, shared enemy module cache test, classic inline syntax; browser 50 walking/jumping waypoint checks and eight runtime progression assertions; four death/checkpoint assertions; seven two-context co-op assertions. Both clients receive repair/puzzle changes and the banked cloak, but physically collect their own shards. No captured browser errors. 390px dialogue has no horizontal overflow. Frost scenery is about 25,628 triangles total with spatial chunk culling; this is not a device performance benchmark. Combat difficulty was not balanced by these invulnerable route tests.

Five new browser screenshots are in the public campaign gallery (57 total). Private conversation archive updated outside Git: ../../decision-archive/2026-09-21-snowbound — 155 user messages, zero unparsed lines, valid references. Existing approvals remain authoritative; this batch does not complete the campaign or wider queue. Next: Deep Ice Caves terrain, Ellis's capture/rescue, Hugo, environmental machinery, remaining three Chronomancer shards, then the coordinated three-officer boss.

## [Codex | 2026-09-21] Deep Ice Caves implemented — 2.009

Frostfell part two now has a descending entrance, two laboratory approaches, a lower research pack, separate waterworks basins, an optional rescue route, a raised frozen-waterfall loop and narrow shard ledges. Defeat Ellis's guards, release him, recover and return his sealed notes, then complete the fill/freeze/drain crossing. His notes point to Emberdeep's arms supply. The firm dialogue route rejoins the required objective. No timed capture failure, underwater breathing, early Bladeborn reveal or final-cut spoiler.

Hugo's optional rescue requires securing the frame and recovering rope before lowering it. He walks to the dry junction. FF-03 is a shared NPC reward; FF-04 is a personal pickup behind the optional drain/fill/freeze cycle; FF-05 is a personal waterfall climbing reward. Wrong cycles safely reset, completed crossings stay open, and falling into the basins returns the player to dry controls. Four limited healing pads serve the longer routes. Ellis has ten new voice nodes and Hugo eight; stable IDs are in the public catalog, totaling 173 lines. The obsolete Rime Shelf HUD label is replaced with Deep Ice Caves.

Validation: story/authority/shard/voice API/cache regression tests passed; authored cave graph and all reward/puzzle gates passed. Browser tests passed 63 controller walking/jumping waypoints, 11 runtime progression assertions, four death/banking assertions and nine two-context co-op assertions through actual multiplayer handlers with a controlled packet relay. Both clients pause for dialogue and receive puzzle bridges/Hugo's reward; physical shards stay personal. Cave death rolls back cave discoveries, mountain shards remain, and boss entry banks all five Frostfell shards. No captured browser errors. Six new reviewed browser screenshots (63 gallery images); Hugo dialogue fits 390px. Cave scenery is 40,904 triangles with spatial chunk culling; this is not a device benchmark. Combat balance and real-network latency still require human playtesting.

Private conversation archive: ../../decision-archive/2026-09-21-ice-caves — 156 user messages, zero unparsed lines, valid source references. Existing approvals remain tracked. This batch completes the cave section, not the entire Frostfell redesign or wider queue. The legacy Frost Sorcerer remains playable temporarily; NEXT is the approved coordinated three-officer boss and high/low cavern arena, bringing the encounter into line with Ellis's recording-ready dialogue. Then Emberdeep's expanded forge campaign.

## [Codex | 2026-09-21] Frostfell officers implemented — 2.010

Replaced the main-campaign Frost Sorcerer with a caster, shield officer and spear officer in a cavern with two raised shelves, walkable ramps, eight tested jump landings and a high exit. One major attack at a time; locked ground circles, jumpable shield waves and bounded spear lanes match damage geometry. Survivors change priorities, with no reinforcements or surprise death burst. Custom shield/spear GLBs and upper-body animation tracks retain the existing low-poly kit. Three individual health bars plus shared health/remaining count; all three must fall before one boss credit, boss loot and exit. Other modes retain their existing encounters. Boss retries rebuild the trio and retain banked shards.

Validation: encounter scheduler and elevated pursuit tests, renderer import identity, Fallen and Voice API regressions passed. Browser: 84 controller ramp waypoints, eight shortcut landings, 12 combat/progression checks, seven controlled two-context co-op checks and five retry/death-order checks. Reviewed five browser previews, including staged attack warnings and a 390px phone view; corrected phone HUD overlap. Scenery has 9,416 triangles, spatially culled; shield/spear meshes have 674/682 triangles. These checks establish functionality, not human combat balance or device performance. Gallery now has 68 images. Voice catalog remains 173 lines.

Stereo Voice Studio hotfix cbb5237 was already deployed successfully (Cloudflare f42b0d72-4e34-4ad5-afef-87915131f9f1). Browser MediaRecorder/decode checks verified two-channel output, preserved stereo separation and centered mono. Existing takes and approvals were not changed. Private archive ../../decision-archive/2026-09-21-officers-stereo contains 159 user messages, zero unparsed lines, valid references.

Next: Emberdeep Iron Halls terrain, safe machinery shutdown, Flint/Jack dialogue and optional work; then Great Furnace, Colossus and the remaining campaign. The wider queue is not complete.

## [Codex | 2026-09-21] Iron Halls implemented — 2.011

Emberdeep part one is now an authored forge district: receiving yard, worker station, broad lower floor, raised stamping route, western stores, seized-work loft, jumping return ledges, control hall, casting room and service-cart crossing. Existing Emberdeep art is extended with instanced iron frames, workbenches, racks, pipes, lamps and supply crates. Three limited healing pads. Flint and Jack have aprons/tools and distinct existing character bases. Workers visibly walk into shelter after the station guards are cleared. Main progression is safe shelter, handle delivery/cart repair, then feed/pressure/hammer shutdown; wrong orders reset with a safe steam warning. Press warnings precede hits by 1.4 seconds; shutdown disables them. Optional routes never gate the main exit.

Flint's optional recovered blade blank grants a chosen fixed rare Forgeguard sword, javelin, wand or chest armor, plus shared ED-02. ED-01 is an individual pickup inside a casting mold that can only open after shutdown. Both and the equipment remain provisional until the next half. Seventeen stable voice IDs for Flint/Jack are recording-ready (190 catalog lines total); established text and takes were not rewritten. Seven new browser previews bring the gallery to 75. Jack's initial position caused conversation-camera obstruction under the upper approach; relocated him to the clear western side of the cart junction and reviewed the result.

Validation: story branches, safe order, delivery gates, four reward choices, voice graph, story/authority/shard tests, Voice API regression and shared renderer identity passed. Browser: 41 movement waypoints including the jumping return, nine quest/progression assertions, seven machinery damage/clock checks, nine controlled two-context co-op assertions, four death/banking checks. Shared dialogue pauses both worlds; cart and machinery synchronize; repeated snapshots cannot duplicate gear or shards; physical shard pickup remains individual. Main completion does not need the optional reward. No captured browser errors; full revealed dialogue fits 390px. Scenery totals 149,640 triangles with spatial culling (15,468 visible in one reviewed view); these are geometry counts, not measured device performance. Human difficulty/feel testing remains necessary.

Private archive ../../decision-archive/2026-09-21-iron-halls: 160 user messages, zero unparsed lines, valid source references. This completes Iron Halls, not the whole Emberdeep region. The current second half and boss still use their earlier implementation. Next: Great Furnace terrain, Pike/Martin, patrol diversion, evacuation/cooling routes, captive fire companion, remaining shard paths and confiscated Sunspire writings; then the large Colossus encounter. Preserve story reveal order and do not imply this entire queue is complete.

## [Codex | 2026-09-21] 2.012 combat and journal repair
Restore zero-delay boss activation and expiring Stopped Clock; fix elevated enemy steps. Update main/optional quest HUD from real content. Add length-timed journal clue panel and synchronized pickup feedback. Real browser combat checked in all 16 campaign halves and eight boss encounters; tracker, co-op, old-save and mobile checks passed. Great Furnace remains next.

## [Codex | 2026-09-22] 2.013 supplied soundtrack
40 original songs and placement notes preserved in Git; trimmed stereo Wayfarer hub loop. Per-half and per-boss scene routing, final phase music, dialogue ducking, current-scene unmute, and future ship/hydra/ending cue map. All 41 runtime tracks decode; native loop, routing, old-save and mobile listening-page checks passed.


## [Codex | 2026-09-22] 2.014 Great Furnace and Colossus
Expanded Emberdeep part two, Pike/Martin and 16 recording lines, rescue branches, restored lift, cooling puzzles, Cinder, ED-03/04/05 and Sunspire writings. Giant Colossus cooling-valve fight, raised horseshoe, warned attacks, finite repair crew, wider camera. Shared state, personal pickups, checkpoint and pre-change save checks passed. Details: docs/IMPLEMENTATION_GREAT_FURNACE_2026-09-22.md. Next Storm Coast; wider queue remains open.

## [Codex | 2026-09-22] 2.014.1 ship preview
Storm Coast sailing foundation and batched longboat model at /3d/ship-preview/. Seeded course, host authority, collision, role swap, repair, pause and browser controls verified. Isolated preview only: shore/real combat/network/checkpoint integration and Thunder Cliffs/hydra remain next. Existing saves and Voice Studio takes unchanged.

## [Codex | 2026-09-22] 2.015.0 Shipwreck Shore
First-half shore/quests/puzzles and campaign sailing integrated; 18 VO lines, co-op and checkpoint checks. Thunder Cliffs and hydra remain pending. See docs/IMPLEMENTATION_SHIPWRECK_SHORE_2026-09-22.md.


## [Codex | 2026-09-22] 2.016.0 Thunder Cliffs and chained hydra
Storm Coast second-half terrain, lift, Abe/Dash, cave/race/tide puzzles, three shards, sailcloth cape, and mercy hydra arena implemented. Browser routes/combat/co-op/checkpoint/save checks passed; 12 VO lines (236 total), 13 previews. See docs/IMPLEMENTATION_THUNDER_CLIFFS_2026-09-22.md. Next: Sunspire Palace. Full queue remains open.


## [Codex | 2026-09-23] 2.017.0 Palace Courtyard
Sunspire half one: courtyard/garden/balcony terrain, two defense routes, mirror puzzle, Grace/Victor, rooftop jumps, two Paladin shards and banked Refuge garden. 18 VO lines (254 total), 10 previews. Controller/combat/co-op/checkpoint/save/render QA passed. See docs/IMPLEMENTATION_PALACE_COURTYARD_2026-09-22.md. Next: Sky Library and Marble Colossus; full queue remains open.


## [Codex | 2026-09-23] Sky Library — 2.018.0
Sunspire half two: alternate access routes, Hugh/Simon, turning shelves, rift history, three archive defenses and remaining three Paladin shards. Fourteen new Voice Studio lines; browser route/combat/co-op/checkpoint/save checks passed. Boss/orb redesign next. See docs/IMPLEMENTATION_SKY_LIBRARY_2026-09-23.md.


## [Codex | 2026-09-23] Marble guardian and orb — 2.019.0
Custom Sunspire boss: rotating protective screens expose armor, clear heavy/sweep/falling-stone warnings, ground combat and raised paths. Post-boss orb reveals souls and route to Duskmoor without ending spoilers. Eight VO lines; browser combat/co-op/checkpoint/save and renderer checks passed. Castle expansion next.


## [Codex | 2026-09-23] Castle Gates — 2.020.0
Rebuilt Castle half one with disguise/guard reasoning or finite assault, Roland’s optional armor exchange, two Rift Shard routes, drain bridge, supply balconies, shared dialogue/rewards, temporary uniform and sixteen VO lines. Tests and limits: docs/IMPLEMENTATION_CASTLE_GATES_2026-09-23.md. Long Ascent/finale remain pending.

## [Codex | 2026-09-23] Long Ascent - 2.021.0
Castle second half: massive two-turn tower, Miles, optional worker rescue, service lift/vault, three Rift Shards, shared quest and individual pickup behavior, checkpoint banking. Nine VO lines; ten browser previews. Controller, combat, co-op, save and regression checks passed. Final King and ending next; full queue not complete.


## [Codex | 2026-09-23] Final King and restoration — 2.022.0
Campaign Castle finale: two boss phases, single Hollow Gate, Ian spirit and temporary cinematic Blade, shared Space/touch charge with retry/fifth-failure skip, restoration before once-only completion. Twelve VO lines. Evidence: docs/IMPLEMENTATION_FINAL_KING_2026-09-23.md. Broader queue and human balance QA remain open.


## [Codex | 2026-09-23] Return visits — implementation and verification
Version 2.023.0-return-visits. Smith: Tools for Tomorrow in Iron Halls after Emberdeep; cool box, release clamp, recover pattern. Quartermaster: Food for the Refuge in Broken Walls after Keep; use marked weights to lower supplies. Objects exist only for accepted requests. Recoveries bank on half completion, deliveries save immediately and pay once; tool rack/supply stacks show the result. Requests use shared conversation authority, services stay directly accessible. Hub news follows Keep/Emberdeep/restoration; introductions are save-local with old-save migration. 27 new stable voice IDs, 340 catalog lines, six browser previews (175 total). Existing recorded lines unchanged.
Validation: solo browser 14 checks; controlled two-page co-op relay 7 checks (not a live WebRTC session); actual UI/reload/new-save checks 7; all nine field objects reached by local controller movement, not a full level traversal; pre-change b6054ae save fixture retained progress and introductions. Pure quest graph/idempotency, story-state, authority, Voice API, Iron Halls, inline syntax and diff checks passed. Phone 390px has no horizontal overflow or page errors. Recovery rewards do not occupy bag slots. Corrected duplicate generic prop drawing and unintended emissive materials. Full campaign balance and human multiplayer playtesting remain open.
Next: remaining approved companion/dragon rewards and related side adventures; keep the broader register open. Dragon mounted-player attacks remain an unanswered optional design question; no dependent behavior implemented.


## [Codex | 2026-09-23] Sunspire nesting rescue — 2.024
Implemented Wings Above the Clouds: western terrace climb, lower supply branch, guarded winch, support-beam/net release puzzle, food/trust interaction and return crossing. Simon has four new optional lines; environmental notice permits discovery without him. No main objective or shard depends on rescue. Sunspire Dragon is a hidden quest-only ground companion, shared rescue reward provisional until Sky Library completion, no automatic equip or repeated reward. New articulated browser-native mesh has 4,163 triangles; static pieces merged within joints/materials. Short directional fire breath winds up, hits up to three nearby enemies once, respects height/walls and player scaling. Peer dragon model and breath pose data use existing multiplayer snapshots. Existing recorded text is unchanged. Voice catalog344; seven new gallery images,182 total. Interactive phone-friendly /3d/dragon-preview.html shows rest/walk/trapped/breath poses.

Evidence: pure rescue ordering/idempotency/optional independence and breath delay/cone/height/wall tests; 11 browser rescue/death/bank/equip/reload checks; 69 controller waypoints over four new routes; real handler pursuit/attack and independent dragon damage (12 player damage/118 enemy damage in focused fixture, not balance sign-off); ten controlled two-context multiplayer-handler checks including guest interaction, both rewards, duplicate safety and remote model. Pre-change 28b43c0 save retains companions, return ledger, class/gold and checkpoint clue. Existing library regression12 checks/41 waypoints and all shard routes pass; story reducer/authority/Voice API/inline syntax checks pass. No captured page errors. UI fits390px. Review gallery for staged browser views; model viewer is an isolated rig preview, not an in-game camera.

Explicitly unfinished: mount button, rider stance, limited flight, mounted combat choice and gate-bypass protections. COMP-03 remains open. Existing companion follow movement remains inherited; this is not a global companion navigation fix. Human combat balance, actual WebRTC latency and low-end device performance remain unverified. Next independent approved work: Beastkeeper tracking return adventure and Thomas keepsake; mounted behavior still needs the pending user preference. Do not silently infer its answer from a continuation request.


## [Codex | 2026-09-23] Home/tracks checkpoint
U180 implemented as 2.025.0-home-trails: optional Thomas keepsake and Beastkeeper rescue/care shelter. Fifteen new voice lines; original dialogue unchanged. Scope, evidence and limits in IMPLEMENTATION_HOME_TRAILS_2026-09-23.md. No new central canon; COMP-03 mount/flight remains open.


## [Codex | 2026-09-23] Party trials — 2.026
Implemented shared entry and completion for the seven existing earned class trials. Every participant requires personal Rift access and must gather in the Hall. Guest requests are host-validated; mentor dialogue, enemy progress and teaching sync under a dedicated session identity. Existing party HP scaling applies. Local equipment escrow, duplicate/stale message protection, completion receipts, abandonment, disconnect and existing hardcore wipe semantics are preserved. Starter tutorials remain solo.

Evidence: 34 two-context multiplayer handler checks, seven solo mentor/reward/loadout checks, nine Hall co-op checks, eleven return-adventure co-op checks, hardcore exit, pre-change save preservation, story/Rift/authority/Voice API tests and inline syntax passed. Three staged browser previews; gallery191. Voice Studio remains359 lines; no recorded text changed. Controlled relay is not an internet WebRTC soak test or combat balance certification. Trial arenas, Pyromancer kit, mounts/flight and remaining equipment/cape/trail audit remain open. Exact U181 archived with181 messages,zero parse errors and valid source references.


## [Codex | 2026-09-23] Cloth and motion cosmetics — 2.027
Implemented VISUAL-COSMETICS-01 cape/trail visual batch. Seven existing capes now use 117-vertex/192-triangle constrained cloth with animated shoulder/hip/leg clearance, garment clearance, woven texture, distinct emblems/hems and class-colored trim. Five trails use bounded actual-movement samples: soft dust, rising embers, frost stars, paired void ribbons and ghost wisps. Trails fade, clear on teleport/scene change, and obey particles-off. Existing cosmetic IDs, unlock rules and saves retained. Appearance now travels through peer presence; separate rigs, mirror and dash pose copies show their cape. Old voxel fallback retained. Standalone cosmetic-preview.html uses the same renderer on six original bodies, eight motions, phone controls, and never reads/writes saves.

Evidence: 48 body/motion checks, seven cape swaps, five trail checks and stop fade; all16 class palettes/capes in the live game mirror; peer packet/rig isolation, invalid IDs, particles-off, teleport and scene clear, cleanup, equipped cosmetic reload and pre-change campaign save all passed. 34 co-op trial regressions passed. Local old/new hub median frame time16.6/16.7ms, p9517.2/17.3ms (90 frames each); added384 rendered triangles in this view includes the reflected cape. Isolated cloth/trail update averaged0.10ms over300 calls. These are local measurements, not low-end hardware certification. Browser screenshots inspected across all body types, selected moving/casting/jump poses, all cape/trail designs. Gallery198; Voice Studio359 unchanged.

Limits: bounded cloth approximation, not full garment/weapon/environment collision. No claim of zero clipping in every weapon/skill pose; weapon fitting remains its own audit. Wider level z-fighting remains open, as do exact earned-trial scripts/Pyromancer and mounting/flight. This batch does not change combat difficulty or settle those designs. U182 archived:182 messages,zero parse errors,valid references in private cloth-motion-verified snapshot. U181 heading corrected for validator without changing its original text.

## [Codex | 2026-09-23] 2.028 weapon release / peer motion
Dagger throw identity, hand hide/recovery and release clip corrected. Charge serials advance for every accepted release. Teammates now receive grounded/velocity/cast pose data.64 fits/448 poses, charge/dagger/Pirate/javelin checks,11 peer-motion checks,34 party-trial checks and pre-change save regression passed. See docs/IMPLEMENTATION_WEAPON_MOTION_2026-09-23.md.

## [Codex | 2026-09-23] 2.029 crossbow
Icon-aligned wood/iron crossbow replaces longbow stand-in; anatomical two-hand aim/moving fire, string/recoil/bolt motion, seven element/neutral colors.300 triangles/three draw primitives. Mirror copies now follow thrown-weapon and bolt visibility.48 new/448 existing pose checks, lifecycle/peer/palette/save checks passed. Seven new weapon gallery screenshots.


## 2026-09-23 � 2.030 weapon presence (U186/U187)
Implemented family-specific blade/head growth while preserving hand/support zones and rear shafts. Greatsword ~2.10 normalized units, sword ~1.39, dagger ~0.69, spellblade ~1.57. Pirate saber/barrel and crossbow forward limbs increased modestly. No additional triangles or combat range/damage changes.
Unified six-element colors and legacy storm/lightning aliases. Fixed missing mirror recoloring, saturated/gold surfaces and textured staff-head coloring; natural grip colors remain. Signature materials now retain their ownership during transitional recoloring, fixing disposal on equipment swaps.
Validation: 64 asset/body fits across 448 poses; 96 protected geometry samples; Pirate seven-pose containment/forward aim; crossbow 48 pose checks; 23 imported models x six elements (138 checks) plus 23 aliases; crossbow disposal (3 geometries/3 materials), mirror visibility and peer support; pre-change save retained pets, rank, gold, hub introduction, return state, checkpoint and journal clue. Syntax and diff checks passed. New phone gallery has 15 current screenshots alongside 74 historical images. Screenshots are sampled poses, not a guarantee of zero clipping at every animation frame.
Remaining separate work: global level surface/z-fighting review; outstanding trial/Pyromancer and mount decisions remain outside this batch. Production receipt follows after deployment verification.


## 2.031 validation and scope
Shared fallback ground now splits partial segment overlaps before tiling. Keep roof crossbeams were emitted once per supporting post (two copies per beam); both the upper Keep and prison loops now emit each beam once. Frost mountain supports now deduplicate identical x/z/size/top bodies while retaining every collision obstacle.

Browser inspection covered 24 campaign scenes (two halves and boss per eight zones), with no page errors. Refined instance scan ignores unused capacity and zero-scale occlusion instances. Six duplicate Frost peak meshes and four duplicate Keep beams were found; corrected Frost and Keep part1 passed the full scan, and targeted prison recheck returned zero duplicates after its final correction. Stored JSON is the scan before the final two prison beam fixes, deliberately retained as evidence. Exact-transform scans do not detect every partial intersection.

Shared floor fixture:253 rendered instances in one draw call. Rectangle test verifies11100 units of union area, no positive-area overlap and sampled coverage. Pre-change save retained gold, rank, companions, return state, hub introduction, checkpoint and clue. Syntax/diff checks passed. No gameplay, collision, dialogue or progression changes.

Remaining: near/far moving-camera review of decorative intersections, transparent layers and boss effects. This batch is not a claim that every flicker across the game has been eliminated.


## [Codex | 2026-09-23] 2.032 adventure feedback (U189)
Journal now prioritizes the next main task and three recent current-half clues, with older clues, prior-half notes, optional tasks, items, shards and completed work in folded sections. Existing notes remain intact. Story objects remain inspectable before prerequisites; Briar roots, dressings and tools can be collected early. Collected objects use existing consumed flags; notices/toasts acknowledge actions and repeatable puzzle interactions. No-effect conversation loops now offer Leave conversation and preserve the cursor for reopening.

Added 16 story-related optional combat tasks, one per campaign half. Selected ordinary ground patrol slots replenish after 25 seconds when players are nearby but not standing on the spawn. Quest guards remain finite. Keep halves and the final ascent have finite quotas; other halves have one to three refill slots. Four suitable first-half areas receive named elites (Briar, Emberdeep, Storm Coast, castle approach). Existing elite renderer and behavior retained. Campaign player XP is 1.5x and class XP is 3x its prior rate; other modes retain their rates. Fixed quick-loot armor bypass of shared rarity levels1/5/12/20/30. These initial rates still need full campaign balance playtesting.

Validation:13 browser UI/progression checks,9 live patrol/reward/checkpoint checks,11 co-op story checks, combat/journal regression,16-half spawn audit, pure story/authority/journal/combat tests and syntax passed. Pre-change save retained rank, gold, pets, introductions, return progress, checkpoint and clue. Six face models rendered with optional faceDetail=1; gallery /3d/art-previews/faces/ provides comparison. Faces are a modest detail preview, not a global replacement or complete remodel. Static local server lacks voice-api/game, causing expected HTTP404 audio-catalog requests during mirror previews; no JavaScript exception was observed. Source archive189 messages,zero parse errors,valid references.

Voice catalog audited read-only:359 lines,48 speakers,10441 words,55491 characters,about75 minutes at140wpm,0 approvals,2 stored takes untouched. Concise ElevenLabs email sent to isaac2055@gmail.com (Gmail SENT1a0d0efec0035c50). No paid generation initiated. Full campaign pacing, dedicated miniboss mechanics, a full face redesign and remaining global moving-camera z-fighting review are still open; this batch does not claim completion of the entire production queue.


## [Codex | 2026-09-24] 2.033 — character voices and transparent effects
Default device speech now covers unrecorded hub/campaign/trial/finale dialogue through the shared presenter. Approved audio remains first; audio failure falls back once. Explicit speech-off preference and sound-effects mute/volume remain respected. Stable speaker hashing chooses English system voices, preferring recognized male/female voice names; mild delivery differences reflect character tone. Device APIs have no gender field and available voices vary. Delayed voice discovery, cancellation on exit/line change, errors, and an end watchdog keep subtitles and mouth state usable. No paid voices generated; no stored takes changed. Approved face detail is default; faceDetail=0 remains a comparison option.

Continuation: Hydra translucent jet and Rift Hall label planes no longer write depth, preventing their translucent fragments from hiding later transparent effects. Depth testing remains enabled. No combat or collision changes.

Validation:18 browser speech lifecycle checks (controlled voices),11 co-op story checks, pre-change save preservation including explicit speech-off, pure story/authority/Hydra/Rift Hall tests and syntax checks passed. Native browser exposes speech APIs but no named voices in this test context: acoustic quality and actual male/female availability are not certified.48 sampled near/far views across24 campaign scenes rendered without page/renderer errors; active Hydra blast and all8 Rift labels pass material assertions and screenshots. These are sampled views, not an exhaustive moving traversal or proof that all flicker is gone. SourceU191 recorded verbatim.

Next: broader route-by-route visual/combat playtesting and progression balance; dedicated miniboss mechanics and the unresolved earned-trial/Pyromancer/mount design work remain open. No claim that the whole production queue is complete.


## [Codex | 2026-09-24] 2.034 validation and remaining work
Campaign class XP per raw XP increases from 2.4 to 4; player XP remains 1.5. Actual per-award gainXp simulation reaches player levels 5/7/8/10/11/13/14/15 by campaign zone, first class ranks 5/7/8/9/10 then second class ranks 6/8/9 in the final three zones. This is a reward-budget projection, not a timed natural playthrough; dynamic waves, repeat farming and optional discoveries are excluded.
Verified combat in all 16 level halves; Furnace guards activate after their intended alarm. Two-client Bones resurrection/final death/duplicate packets and recreated elite XP pass. 900 patrol refills retain bounded body objects and death fades. All four named elite plates render at full HP, including phone viewport. Existing 2.033 save fixture retains progression, journal, intro state and explicit speech-off setting. Adventure feedback (13 checks), patrol runtime (9), story state/authority, syntax and diff checks pass.
Remaining: distinct elite/miniboss movesets and broader natural-route visual/playability audit. No claim that the whole approved queue is complete.


## [Codex | 2026-09-24] 2.035 implementation and validation
Four existing named campaign elites now use distinct host-owned encounters: Raid leader front sweep (.95s warning), Forge captain expanding jumpable pulse (1.2s), Shore raider three locked shot lanes (1.15s), Tower captain crossing lanes (1.25s). Each has a 1.15-1.5s recovery opening. Random base roles and their speed bonuses are removed from these named bodies. Health/reward budgets unchanged. Existing heavy knight, archer and royal spellcaster models/animation families match forge/shore/tower attacks; no new model files.
Shore raider moved from the narrow sloped wreck approach to the existing wide work beach (-180,-1100,y30), away from Otto and Rose. The initially tested upper wreck position was rejected after screenshots showed timber occlusion. Named spawn heights settle to their supported surface; warning marks follow nearby terrain. Solid props, walls and closed doors block hits. Warning shapes are independent of particles settings. One hit per player/pet per attack serial; dodge, vertical clearance, death, stun and pause remain respected. Guests use host phase snapshots and cannot receive a catch-up strike when they missed its warning.
Validation:22 pure phase/geometry/cover checks; four actual positioned elite encounters (warning, stun, damage, recovery);12 browser defense/lifecycle/chase checks;16 two-context co-op phase/replay/missed-warning checks; seven existing co-op kill/reward checks; corrected sixteen-half combat smoke test; previous save keeps gold, class rank, pets, return quests, hub intro, checkpoint, clue and explicit speech-off preference. Story authority, patrol/refill tests and syntax/diff checks pass. Screenshot review across four warning shapes plus phone view; /3d/art-previews/encounters/ has four decoded images with no390px overflow.
Evidence correction: the earlier half-combat harness used nextArea and silently remained at Castle Gates for its Long Ascent row because the story gate was incomplete. This batch explicitly loads and asserts each requested scene; the actual Long Ascent passes. Earlier progression budget scripts already used explicit scene loading, so their estimates are unaffected. These are targeted simulation/scene checks, not a full natural campaign playthrough or internet latency soak.
Remaining: broader natural-route puzzle/shortcut/quest playability and moving-camera visual audit. Trial/Pyromancer kit and mounted combat/flight decisions remain open. This batch does not complete the entire approved queue.

Final integration check: weapon knockback remains active and strong knockback interrupts a locked strike, preventing damage from the abandoned attack origin. Guest bodies face the shared aim during warnings/strikes. Defense suite now13 checks.


## [Codex | 2026-09-25] Co-op combat presentation — 2.036
Added visual-only relay for all 128 configured class skill identities and basic/charged weapon effects; persistent peer shields/guards; projectile spin and elevated/delayed shockwaves. Capture shots before collision removal. Scene checks and bounded duplicate suppression avoid replay across scenes. Browser two-context serialized host/guest relay: 8 checks passed (128 skills, 28 weapon effects, 15 projectile styles, poses/defenses, no damage replay, other-guest relay, dedupe, stale scene rejection). Existing co-op kill/reward regression: 7 passed. Pre-change save fixture preserved checkpoint/clue, pets, rank, gold, hub intro, return visits and disabled speech. This is controlled browser relay testing, not a two-device internet latency soak.


## [Codex | 2026-09-25] 2.037 validation
Three-second hold T teleports beside selected same-scene teammate; Y cycles. Hits, motion, release, lost target, menus and focus loss cancel, and hit cancellation requires release before retry. No safe floor / airborne target rejects arrival. Rising violet rings and cast pose replicate; completion serial snaps remote models. Gold main-task arrows across sixteen halves, cyan party arrows including downed friends; independently saved settings. Explicit quest targets follow progression and collected-item turn-ins, leaving optional secrets hidden.
Browser checks:43 channel/input/presence/initial-target assertions;61 later-state destinations and turn-ins;settings persist after reload;previous-save checkpoint/clue/rank/gold/pet/intro/voice-off regression passes;128-skill/28-weapon/15-projectile co-op relay regression passes. Reviewed local charge and objective-marker screenshot; inset edge markers away from right-side controls. Syntax checks pass. Keyboard fallback tested with absent/Unidentified code and uppercase keys; exact remote Mac failure not reproduced; Mac browser clarification pending. WebKit executable unavailable locally. No claim of native Mac or internet-latency verification.


## [Codex | 2026-09-25] 2.038 - Co-op saves and services
Host/Join saved-character picker with direct world entry; hub quests separated from services; Beastkeeper rescue unlock; capture-phase keyboard input, analog priority, focus reset and received-key diagnostic. Browser and pre-change save checks pass. Brave/Mac device confirmation remains outstanding. See docs/IMPLEMENTATION_PARTY_SAVES_2026-09-25.md.


## [Codex | 2026-09-26] 2.039 campaign guidance
Searchable journal with relevant/exact clue access; advancing puzzle/guard markers; coalesced puzzle notices; Iron Halls physical pressure/cable/hammer challenge. Save, co-op, route, timing and phone UI checks passed. Full results and remaining variety work: docs/IMPLEMENTATION_CAMPAIGN_GUIDANCE_2026-09-26.md.

## 2.040.0-character-creator — 2026-09-27

Larger responsive character creator, explicit naming, class explanations, actual equipped starter preview, full/face views, working eye colors and local iris synchronization. Existing character assets preserved. Browser creator/persistence/phone checks documented in docs/IMPLEMENTATION_CHARACTER_CREATOR_2026-09-27.md.

## 2.041.0-first-steps — 2026-09-27

New-player instructions use current controls, practice skip confirmation, concise next-step hub guidance, searchable Help directly from Pause, and explicit class upgrade review/confirmation. Browser and pre-change-save checks passed; see docs/IMPLEMENTATION_FIRST_STEPS_2026-09-27.md.

## [Codex | 2026-09-27] 2.042.0 — Illustrated opening
Five supplied originals, simple canonical opening, manual pacing and responsive layout. Hub intro corrected. Fresh New Game, desktop/phone navigation and prechange save regression passed; see docs/IMPLEMENTATION_OPENING_2026-09-27.md.

## [Codex | 2026-09-27] 2.043.0 — Briar adventure refinement
Specific western farm raider hunt, differentiated enemy roles and capped refills, store/orchard jumps, related puzzle clues, clearer pickup feedback. Browser movement/combat/UI, rewards/respawns and prior-save checks passed. Details: docs/IMPLEMENTATION_BRIAR_REFINEMENT_2026-09-27.md.

## [Codex | 2026-09-27] Remaining campaign refinement
2.044.0: all remaining 15 halves gain specific capped hunting groups, explicit soldier roles, height-aware refills and co-op identities. Expanded discovered-clue access and pickup explanations; real gaps on Keep bell/ Lost Canyon roof routes. Saves preserved. Evidence, baseline test limitations and remaining scope: docs/IMPLEMENTATION_CAMPAIGN_REFINEMENT_2026-09-27.md. Broader art/enemy/puzzle overhaul remains unfinished.

## [Codex | 2026-09-27] Puzzle variety and parkour
2.045.0: Ice Caves water-depth/freezing and pipe-routing puzzles; Sky Library linked gears/reset and single-jump shard crossing; two Long Ascent gaps with catch ledges. Existing completed puzzle flags preserved. Real-browser traversal, fall recovery, controlled co-op and pre-change save checks passed. Evidence and limitations: docs/IMPLEMENTATION_PUZZLE_PARKOUR_2026-09-27.md. Wider campaign overhaul remains ongoing.

## [Codex | 2026-09-27] Dungeon balance and drain parkour
2.046.0: replaced the duplicate optional lower weight-total puzzle with a visible two-pan balance beam; three raised drain stepping-stone stretches with safe water recovery. Main rescue unchanged, discovered clues migrated, old completed locks preserved. Browser routes, co-op, checkpoint and save checks passed. Scope and limits: docs/IMPLEMENTATION_DUNGEON_PUZZLES_2026-09-27.md. Campaign-wide puzzle work remains ongoing.

## [Codex | 2026-09-27] Sunspire light and rooftop continuation
2.047.0: courtyard mirrors relay one continuous reflected beam; wrong turns break downstream lighting. Optical feedback, discovered-clue migration and four rising optional roof jumps with recovery ledges. Existing solved flags, dialogue recordings and rewards preserved. Browser routes, co-op, recovery and save checks pass. Details: docs/IMPLEMENTATION_SUNSPIRE_RELAY_2026-09-27.md. Wider puzzle work remains ongoing.

## [Codex | 2026-09-27] Emberdeep cooling and parkour
2.048.0: Great Furnace guard-controlled water cooling, visible heat gauge, safe drain threshold, two main crossing gaps and six optional high-route stepping platforms. Clues and fall recovery updated; existing dialogue and solved progress preserved. Browser, controlled co-op, save and story checks pass. Scope/evidence: docs/IMPLEMENTATION_EMBERDEEP_COOLING_2026-09-27.md. Wider campaign overhaul remains ongoing.

## [Codex | 2026-09-27] Storm Coast traversal
2.049.0: cargo/beam feedback and inner hatch ramp, broken wreck decking, required upper-cliff and optional wind jumps with recovery, raised Hydra flank stepping routes. Story, boat crossing and mercy outcome preserved. Browser routes, combat, controlled co-op and pre-change save pass. Evidence/limits: docs/IMPLEMENTATION_STORM_TRAVERSAL_2026-09-27.md. Broader overhaul remains ongoing.

## [Codex | 2026-09-27] Duskmoor ascent continuation
2.050.0: second upper exposed flight/two new gaps, memorial stepping stones, bridge chain and vault bolt/target feedback, discovered clue updates. Browser single-jump paths/recovery, story, co-op and save tests pass. Scope/limits: docs/IMPLEMENTATION_DUSKMOOR_ASCENT_2026-09-27.md. Finale unchanged; broader campaign testing remains outstanding.


## [Codex | 2026-09-27] Campaign balance and co-op HP
2.051.0: regular-enemy damage grows after Briar (+10% per region, +3 points in part two); existing 1.6x/2.2x/2.8x co-op HP now reconciles late joins/departures while preserving health fraction, boss phase state and Hydra chains. No new boss damage or solo HP inflation. Browser curve, 20 join/leave cycles, host/guest health, 15-section combat and pre-change save checks pass. Scope and limits: docs/IMPLEMENTATION_CAMPAIGN_BALANCE_2026-09-27.md. Natural full-campaign balance playtesting remains outstanding.


## [Codex | 2026-09-27] Tutorial completion save fix
2.052.0: direct New Game previously entered creation with MODE=null, preventing character writes despite tutorial completion. Creation now initializes the Normal character store before name/trial; skipping first practice establishes a durable hero snapshot too. Real-browser UI reproduction on pre-change index confirms no character save; fixed completion and skip survive title/Continue and full reload, preserving name/class and separate slots. Existing pre-change campaign save fixture passes. Evidence: docs/qa/tutorial-save-2026-09-27.json; scripts/qa-tutorial-save.cjs. Completion test invokes the real trial-completion handler rather than replaying combat. Previously unwritten progress cannot be reconstructed after closing the tab.


## [Codex | 2026-09-27] Multiplayer in Esc menu
2.053.0: Multiplayer pause entry opens existing host/join save selection with contextual Back through picker/lobby to pause. Connected room shows code and Leave Room. New SVG party icon. Browser Esc navigation, host/join pickers, Back/Resume retaining campaign checkpoint, connected-room UI/leave, and pre-change save fixture pass. This pass tests UI routing, not an external PeerJS connection. Evidence: docs/qa/pause-multiplayer-2026-09-27.json; scripts/qa-pause-multiplayer.cjs. Includes 2.052 tutorial persistence fix.


## [Codex | 2026-09-27] Current-character multiplayer
2.054.0: Esc multiplayer automatically uses current SLOT/MODE for host/join, with no save picker; title entry retains picker. Existing connection flow and checkpoint behavior preserved. Browser UI tests intercept connection endpoints and confirm name, level 12 and slot reach both host/join without a picker; title picker remains. Existing-save fixture and syntax pass. Evidence: docs/qa/current-save-coop-2026-09-27.json; scripts/qa-current-save-coop.cjs. No external network handshake claimed. Supersedes pause picker expectations in the 2.053 QA script.


## [Codex | 2026-09-27] Character slot continuation
2.055.0: empty-slot Create now carries a consumed-once creation intent across slot reload and opens story/creator directly; same-slot creation launches immediately. Existing-slot Play uses continuation rather than stopping at title. Occupied slots protected from creation. Browser UI creates and saves second character without modifying original save, verifies intent removal and returning to first character; pre-change campaign save fixture and syntax pass. Evidence: docs/qa/character-slot-flow-2026-09-27.json; scripts/qa-character-slot-flow.cjs.


## [Codex | 2026-09-27] Save and multiplayer regression release
2.056.0: reproduced/fixed deleted-save resurrection and phantom occupied slots; generation guard plus stale-tab notice, legacy reset marker, checked deletion errors. Fixed async connection exception handling, failure Back context and missing-save intent validation. Broad browser suite passes including native PeerJS host/join, different character levels, reload/rejoin, disconnect, cross-slot Hardcore host, successful retry, PvP save protection, all-slot delete/recreate/stale-writer checks and prior tutorial/creation/save regressions. Exact evidence/limits: docs/SAVE_FLOW_AUDIT_2026-09-27.md and docs/qa/save-flow-audit-2026-09-27.json. Refresh both clients; friend-specific Mac/Brave/network environment not directly reproduced.


## [Codex | 2026-09-28] Briar combat roles — 2.057.0
Both Briar campaign halves now give ordinary human troops a committed narrow-lane lunge, slower frontal guard sweep, or locked ground hex. Shapes match hit tests; one hit per attack, recoveries, interruption, collision/height checks, and brief once-per-role hints. Raiders/guards/casters differ in size, proportions and palette using existing models. Patrol replacements inherit roles; finite quest troops stay finite. Co-op carries role/phase/appearance and wakes these troops near either player. Existing camps, quests, Brute, save IDs and balance multipliers preserved. No custom SFX or art redesign.
Validation: real-browser attacks in both halves, dodge/locked-aim/wall/height checks, 10/12-kill camp completion and capped replenishment, native PeerJS two-browser role/phase sync with separate level 13/7 characters, pre-change save, syntax and visual screenshot. Evidence: docs/qa/briar-combat-2026-09-28.json; scripts/qa-briar-combat-*.cjs. Probes isolate enemies and use enlarged player health; human playtest still needed for overall difficulty.


## [Codex | 2026-09-28] Journal/loot layout — 2.058.0
Journal notices move beside visible loot cards at widths >=1050px, with clearance for their entrance animation. Narrower screens defer the note and freeze reading time until loot clears. Browser bounding-box checks pass at 1440/1050/1024/700/390px; pre-change save fixture passes. No save schema changes. Evidence: docs/qa/notice-layout-2026-09-28.json.


## [Codex | 2026-09-28] Briar portal and solid props — 2.059.0
Removed legacy Thornwood secret portal/trigger from Homefields builder. Added final collision pass for 70 ground-level authored solid prop pieces, including crates, fences, posts and orchard trunks. Leaves/crops, terrain banks and overhead trim excluded; existing matching colliders reused. Actual movement probes confirm no phasing through four representative props (low obstacles can be stepped onto), isolated shape checks pass for all additions, granary traversal and old-save fixture pass. Existing orchard/store-window scripted route failures reproduced identically before this change; do not claim full traversal completion. Evidence: docs/qa/briar-solids-2026-09-28.json. Broader campaign collision audit remains outstanding.


## [Codex | 2026-09-28] Bag categories and companion previews — 2.060.0
Bag now has collapsed Weapons and Armor roots. Weapons groups Physical, Ranged and Magical using the existing combat family classification; Armor includes slot groups for rings and amulets. Expansion survives sorting and selling. Pulled portrait/mirror cameras back, gave bag portrait separate space from equipment cards, and connected real companion art to isolated preview actors. Normal world companion rendering restores on exit. Browser category/sell/sort checks, visual bag/mirror inspection, world return and pre-change save fixture passed; syntax/diff checks passed. Evidence: docs/qa/bag-categories-2026-09-28.json. No full pet roster visual audit.


## [Codex | 2026-09-28] Hub quest markers — 2.061.0
New and ready-to-turn-in hub return requests show a dedicated yellow exclamation above the NPC nameplate, visible within 650 world units rather than the ordinary 230. Independent of service-dialogue registration, so story-only givers are included. Accepted/completed requests clear the quest marker. Shops and other dialogue states unchanged. Browser available/accepted/ready/done marker transitions, yellow color, and pre-change save passed. Evidence: docs/qa/hub-quest-markers-2026-09-28.json.


## [Codex | 2026-09-28] First tutorial retry — 2.062.0
First starter-trial deaths offer Retry tutorial instead of class selection or bank-loss messaging. Respawns a fresh player state at the tutorial start, restores health/mana, grants 3 seconds protection, preserves class/name and trial progress. Restricted to beginner trials without an existing hero or unlocked class; later death flows unchanged. Real browser Warrior/Ranger/Mage death-and-button-retry checks and old-save fixture passed. Evidence: docs/qa/tutorial-retry-2026-09-28.json.


## [Codex | 2026-09-28] Tutorial bonus portal — 2.063.0
Removed shared-generator Treasure Sprint portal from beginner trials. Browser checks confirm no bonus portal and retained completion exit for Warrior/Ranger/Mage; hub Sprint remains available. Pre-change save fixture and syntax pass. Evidence: docs/qa/tutorial-portal-2026-09-28.json.


## [Codex | 2026-09-28] Guided onboarding and minimap — 2.064.0
New characters receive 18 short lessons after starting tutorial practice: four movement directions, held jump (>=0.3s), dodge, attack, interaction/bag/journal/pause keys, highlighted health/mana, quest goal, character level vs class rank, skills and minimap. Reading/waiting freezes simulation; action practice briefly resumes with protection. Skip lessons remains available. First unlocked skill follow-up waits for a real cooldown-producing cast and permits movement/aiming with protection. Six-kill exit reminder explains exploration. New local north-up circular map shows nearby ground/enemies/open exit, no secrets or distant objectives. Mouse capture disabled during guide to keep Continue usable. Browser full sequence, tap rejected/hold accepted, actual Skill 1 cast, six kill-event exit trigger, pre-change save and syntax checks passed. Evidence: docs/qa/guided-tutorial-2026-09-28.json. Physical touch/controller devices and full beginner combat playthrough remain for human testing.


## [Codex | 2026-09-28] Compact shard discovery — 2.065.0
First-shard explanation moved from centered 400px/18s card to right-side 280px card, expires after 6 wall-clock seconds. Short goal/save reminder and configured journal key; full journal help unchanged. Narrow screens use a short lower strip. Browser measured right-side card and expiry; old-save fixture and syntax passed. Evidence: docs/qa/shard-notice-2026-09-28.json.


## [Codex | 2026-09-28] Co-op nameplate spacing — 2.066.0
Removed duplicate in-view friend navigation caption; edge guidance retained. Peer class/level, name, wider HP bar and ping use separated DPR-scaled rows. Browser synthetic-peer rendering confirms one name position and visible half-health bar; old-save fixture and syntax passed. No networking changes. Evidence: docs/qa/party-nameplates-2026-09-28.json.


## [Codex | 2026-09-28] Heading-up minimap — 2.067.0
Map rotates with character facing using shortest-angle exponential smoothing; arrow stays upward and north marker rotates around rim. Terrain and markers share the same transform. Tutorial/accessibility wording updated. Browser canvas transform checks confirm forward enemies appear above player at four cardinal headings; old-save fixture and syntax passed. Evidence: docs/qa/heading-map-2026-09-28.json.


## [Codex | 2026-09-28] Organized menus — 2.068.0
Pause Records tile removed; records expand inside Achievements using shared records content. Pause Settings grouped into five accordions (controls/camera, graphics/appearance, audio/voices, accessibility/guidance, help/tutorial), retaining current section after setting toggles. Bag category icons use existing assets; all five gear slots remain present with zero counts when empty. Browser Records expansion/back, settings toggle retention and audio slider, ten bag groups/icons, screenshots and old-save fixture passed. Evidence: docs/qa/menu-organization-2026-09-28.json.


## [Codex | 2026-09-28] Hub entrances and eight-button pause — 2.069.0
Removed Postings. Sparring entrance now occupies (610,245), with its fallback pavilion and nearby dummy relocated consistently. Rift Hall moved to southwest activity row at (-610,710), clear of the Stylist sign, with matching collision pillars. Pause has Gear/Bag/Classes/Achievements above Settings/Multiplayer/Quit to Hub/Title Screen. Browser verified exact button order, both destination entries, clear entrance approaches, and pre-change save persistence; syntax passed. Class rank appearance variants remain pending. Evidence: docs/qa/hub-entrances-2026-09-28.json.


## [Codex | 2026-09-28] Prominent NPC services — 2.070.0
All five hub service NPCs now show larger gold-bordered main buttons with matching icons and explicit service labels, both on landing menus and dialogue shortcuts. Browser measured 73px service buttons versus 47px conversation options and verified both click routes for every NPC. Service access logic unchanged. Pre-change save and syntax checks passed. Evidence: docs/qa/npc-services-2026-09-28.json.


## [Codex | 2026-09-28] Moving combat and emotes — 2.071.0
Locomotion overlay now includes Root/Body/Hips with leg tracks so moving attack legs share their parent pose. Added M directional mouse wheel with Wave/Point/Cheer/Bow/Dance; click selection, keyboard 1–5/Tab/arrows/Enter, M/Esc cancel. Four-second procedural rig emotes cancel on movement/actions/damage/death; shared through validated co-op motion state with remote elapsed time. Existing class rigs use shared bone names. Browser verified M/click, all five packet-to-peer round trips, movement/damage/expiry cancellation, lower-body overlay parent coverage, visible wheel screenshot, and pre-change saves. Real two-person animation playtest and subjective animation polish remain to verify; no claim of exhaustive class-by-class visual QA. Evidence: docs/qa/emotes-2026-09-28.json.


## [Codex | 2026-09-28] Crystal Waystone — 2.072.0
Replaced the small hub centerpiece with a 197-unit tall faceted blue crystal, six floating satellite shards, tilted gold orbital rings, luminous facet seams, crown prongs, engraved base and drifting motes. Roughly 3,898 mesh triangles, no additional dynamic lights; reduced motion freezes decorative movement, low quality/particles-off hides motes. Ground footprint and E range preserved; center collider height matches larger landmark. Browser render inspected, geometry/settings validated, actual E travel menu opened, and pre-change save passed. Evidence: docs/qa/waystone-2026-09-28.json.


## [Codex | 2026-09-28] Isolated bag portrait — 2.073.0
Replaced main WebGL canvas capture, gl.finish and pixel readback/keying with a dedicated on-demand inventory scene. Cloned equipped character reset to Idle; separate companion clone staged at side/behind, smaller than hero. Scene contains only preview actors and lights, with cleanup on canvas removal. Drag uses pointer capture and frame-coalesced redraw instead of leaked window listeners. Wider equipment column and 56%-width portrait. Browser verified still frame count across idle interval, redraw on drag, separate scene content and pet placement; screenshot inspected; pre-change save and syntax passed. Evidence: docs/qa/bag-portrait-2026-09-28.json.

## [Codex | 2026-09-28] Solid walkable surfaces — 2.074.0
Fixed camera cutaway height convention and added shared 3D sightline intersection across campaign renderers and fallback renderer. Surfaces at or below player feet remain opaque, including jumping above them; intervening walls still cut away. Removed coplanar facade trim/base faces, overlapping roof slab ends, and overlapping same-height Briar/Black Woods platform regions without changing collision. Kept deep-art module cache versions consistent across palace/castle builders.
Validation: all 16 campaign parts passed support checks with no renderer errors; 57 actual Black Woods platform groups passed 12 camera/height combinations each; positive wall/FPS checks passed. Briar district exact duplicate triangles: zero; mimic terrace same-height cap overlaps: zero. Prechange save regression, inline syntax and diff checks passed. House/terrace screenshots reviewed. These checks address shared causes and reported areas, not a claim of exhaustive visual inspection of every asset in every level.


## [Codex | 2026-09-28] Class clarity, healing and PvP repair pass

2.075.0-clear-class-choices: reviewed 16 class trees, wired 23 missing passive effects, corrected descriptions and selected balance problems. Fractional/projectile lifesteal, Healing Light, shared PvP defenses and confirmed hit healing are repaired. Browser: 128 skill-handler smoke checks, 27 targeted assertions, old-save preservation passed. See docs/CLASS_AUDIT_2026-09-28.md and docs/qa/class-audit-2026-09-28.json. Exhaustive per-passive behavioral coverage and real remote PvP balance remain follow-up work; do not claim all matchups fully validated.

## [Codex | 2026-09-28] Rift Hall — 2.076.0
Portals now run counterclockwise from Briar at entrance-right, up right wall and down left. Shared frame coordinates drive art, collisions, interactions. Complete saved sets grant access immediately without Keeper assembly; hall entry persists restored sets. Keeper now explains automatic opening. Castle ending prerequisite retained. Existing Pyromancer trial remains unavailable (not implemented); frame stays in sequence. Browser verified eight coordinates, automatic access without conversation, castle prerequisite and pre-change save preservation.

## [Codex | 2026-09-28] Safe Unseen Strike — 2.077.0
Ninja basic Unseen rear blink validates map bounds, full footprint support, target-height support and body clearance, rejecting spike fields. Tries rear arc alternatives; no safe destination means strike without relocating. Successful blink snaps to support, clears velocity and updates lastSafe/warp serial. Browser checks: rear landing, edge rejection, void fallback, elevated platform, solid wall; pre-change save preserved.

## [Codex | 2026-09-28] Boss-free trials — 2.078.0
Trial stage generation strips inherited boss/miniboss template settings. Shared enemy spawn substitutes regular grunts for boss archetypes while G.trial is active. All 10 implemented tutorials/class trials browser-checked for no bosses, sufficient targets, and forced boss-spawn substitution. Campaign boss spawning and pre-change saves pass.

## [Codex | 2026-09-28] Hub tour and concise dialogue — 2.079.0
First-visit hub has skippable camera tour: overhead, Waystone, all 14 currently present services/activities and 8 campaign entrances, then Briar next step. 25 stops, back/next/select, replay in Help, saved completion/skip, reduced-motion support, movement pause with party networking active. Shortened 320 of 359 authored dialogue nodes: 10,452 to 4,991 words; retained short remaining lines. IDs, effects, conditions and transitions unchanged by automated comparison. Immediate full text/choices; shop landing service-first; selected non-state-changing lore questions optional. Current script no longer overwritten by outdated recorded takes. Desktop/390px browser tests, story/authority/prison/Gus/voice-api tests, pre-change save passed. Stat creation/player-level allocation remains next work; one point per level proposed, not yet implemented.

## [Codex | 2026-09-28] Controller setup — 2.080.0
Added Settings controller panel: Xbox/PlayStation auto/manual labels, persistent gameplay button swaps, reset bindings, deadzone, camera sensitivity/invert, swap sticks and manual axis indices, live input diagnostics. Controller drives visible menu focus/select/back; gameplay supports bag/journal/party teleport. Release controller-owned inputs on loss/disable/menu transitions; suppress held button edges across contexts. D-pad/menu confirm/back remain fixed. Browser simulated labels/rebinding/disconnect and pre-change save regression passed; setup screenshot inspected, syntax/diff checks passed. Physical controllers, specialized minigames/tutorial prompts and complete controller-only end-to-end flows still need testing; do not claim universal hardware or complete keyboard-free coverage. Standard API reference: https://developer.mozilla.org/en-US/docs/Web/API/Gamepad_API/Using_the_Gamepad_API

## [Codex | 2026-09-28] Pyromancer and character stats — 2.081.0
Implemented Pyromancer as Emberdeep's earned magic/ranged class: five shards open its Rift Hall trial, a dedicated mentor teaches it, eight skill alternatives and eight passive alternatives progress through rank 10. Warm class palette, Wizard model, fire staff, icons and shared combat effects are wired. Fixed modern Rift Hall trial-region routing. Boss-free trial and unlock flow verified.
Character creation now offers ten equal-budget points with class-biased dice rolls across Health, Attack, Defense, Speed and Mana. One additional point per player level, 20 per stat/100 total; Bag → Character Stats spends points, Drillmaster reassigns them freely. Starter foundations follow equipped class. Adjusted future automatic growth to leave room for allocation; existing saves retain earned raw stats and receive their level's unspent budget. No automatic new lifesteal. Snapshot/trial/class-switch persistence verified; campaign checkpoint rollback remains intentional.
Validation: 136 skill handlers, 11 boss-free trials, 18 Pyromancer effects checks, confirmed PvP reward and duplicate-receipt checks, 307 stat assertions, actual creation/spend/reload/class-swap flow, pre-change save regression, story/state/voice tests, JS syntax and diff checks. Desktop and 390px menus inspected. Physical multiplayer soak and natural campaign balance remain playtest work. This completes these two queued systems, not the entire historic backlog.

## [Codex | 2026-09-28] Tutorial pacing and Waystation presentation — 2.082.0
Replaced 18 lessons with one WASD movement lesson, jump, mouse/keyboard attack and dodge practice, and concise non-blocking information tips. Hostile AI remains frozen continuously during core practice; only core input waits pause the world. HUD callouts move near their highlighted target and draw an arrow. E continues informational pages, Q skips; bag/journal work normally. Mouse controls are recognized through game-surface overlays. Pointer aiming resumes during non-blocking tips. Starter trial XP is held below rank 2 until kill three, then grants the remaining class XP; repeat/high-rank characters retain progress. Inline skill selection keeps both choices visible with E confirm/Q cancel and an accidental-click guard. Shortened initial and skill-unlocked explanations.
Hub tour: 17 stops instead of 25, one spoiler-free campaign stop points to Briar Town. Explicit station front-facing cameras, brighter/distant fog, narrow-screen framing, E/Q tour navigation. Descent explains gold/XP/items; Endless Dungeons explains separate challenge mode. Sparring art/colliders/approach now align with adjacent shops. Removed duplicate Rift Hall generic stall and built one signed animated violet entrance. Removed redundant floating name/role tags; retained quest exclamations, raised interaction prompts and added orange service text. Richer station canopy colors, trim, distinct supply counter and training weapon rack/map table, Stylist fabrics, actual Shepherd/Cinder display pens, greener garden canopies/flowers and decorated activity arches. Shared companion models are reused and display resources disposed on leaving.
Verified: browser keyboard/mouse tutorial actions, no hostile movement during practice, informational game-time progression, E/Q, third-kill rank 2, inline choice cancel/confirm, visible front views, 390px framing, clear authored hub approaches, old-save currency/class/pets/clue/checkpoint preservation, 11 boss-free trials, 136 skill handlers, story state/authority, syntax and diff checks. Expected local voice API 404s only. No physical controller or internet party soak in this pass; combat balance remains playtest-driven. User owns SFX work.


## [Codex | 2026-09-28] Four-step creator and graphics recovery — 2.083.0
Character creation now presents Class, Face, Starting Stats, then Name in separate steps with persistent side preview, prominent orange Next/start, Back preserving edits, and blank name Nameless. Added saved mouth and eyebrow choices; preview reflects eyes/face immediately. Stats are mandatory to view but optional to change; existing allocation rules retained.
Reproduced old creator WebGL exhaustion after 25 eye changes (11 context-limit warnings, main context lost). Reuses one preview canvas and renderer per session and explicitly disposes/releases it on exit. Main graphics-context loss now stops simulation and rendering and presents reload recovery; loading no longer resumes combat after an arbitrary 12 seconds before world readiness. This fixes a reproduced failure consistent with the white-screen report, not proof of the user's exact intermittent cause.
Verified in browser: 25 eye changes without loss, canvas identity, Back/name retention, Nameless tutorial start, mouth/brow persistence across reload, stat creation/spend/reload/class swap, injected main context loss freezes HP and game time, pre-change campaign save retains pets/class/currency/clue/checkpoint. Desktop and 390px layouts inspected, short-screen Next remains visible; syntax and diff checks passed. Local voice API 404s expected. Physical device/remote co-op soak not performed.


## [Codex | 2026-09-28] Rank-earned class appearances — 2.084.0
Implemented 17 classes x default/rank-5/rank-10 (51 appearances, 34 new palettes/detail sets). Stylist Wardrobe owns Class appearances; removed remaining title/legacy-pause skin entry points. Preview locked looks, rotate model, equip only at required class rank; selected tier stored per class per save. Unlocks derive from current class rank, including rank-10-all cheat; no new combat modifiers and no changes to legacy saved stat-bearing skin state.
Catalog/design details: CLASS_APPEARANCES_2026-09-28.md. Distinct colors and modeled details include galaxy Mage halo/stars, Warrior crest/plates, Ranger feathers, Paladin gold sunbursts, Chronomancer animated clock/gears, Pyromancer ember vents/flames, Pirate compass chains and class-specific bone/horn/cloth ornaments. Bounded geometry (48–1,259 additional triangles for earned variants), no dynamic lights. Reduced motion freezes ornament animation. Local, peer, mirror and cloned bag appearance use equipped details; castle disguise suppresses them. Co-op packets validate and relay cosmetic tier.
Browser verified all 51 previews, zero context loss, all 17 selected tiers reload, rank4/5/10 gates, unchanged player stats, actual local application, validated peer packet round trip and rendered peer ornaments. Pre-change save preserved class/pets/currency/clue/checkpoint; desktop and 390px layouts inspected; JS syntax and diff checks passed. Fixed preview teardown ownership so an old modal observer cannot lose the new modal's WebGL context. Full per-class motion/cape clipping and real-network device performance remain playtest work; do not claim exhaustive animation clearance.


## [Codex | 2026-09-28] Default controls audit — 2.085.0
Defaults: Left Shift/right-click dodge; Tab/B bag; V auto-loot cycle; M remappable emotes. WASD/arrows, Space, left-click/J attack, 1–4 skills, E interact, F equip drop/R bag drop/Q sell drop, N journal, G ping, T teleport/Y friend selection, L auto-fight unchanged. Menu Tab still navigates focus; Escape and editor/browser function keys reserved. Recognized old defaults migrate only when destination keys are free; custom assignments are preserved and new actions take only free keys. Per-action reset transfers its default keys cleanly; lookup removes duplicate/reserved entries.
Added actual shared action routing for Bag, integrated emote rebinding, prevent gameplay toggles in menus and browser modifier shortcuts, removed J/K destructive loot-popup shortcuts, retain both keyboard/mouse held states until all released. Beginner help and tutorial hints updated; dynamic bag/journal/current-control labels respect rebinding.
Browser QA passed unique defaults, old-default migration, custom V/Tab preservation, per-action reset, actual Tab bag opening/Escape return, Tab focus, Shift/mouse combined hold/release and M emote/rebind. Pre-change campaign save preservation, JS syntax/diff checks passed. This audits gameplay defaults and scoped menu/tutorial inputs; physical controller testing remains separate.


## [Codex | 2026-09-28] 2.086.0 — Pyromancer icon import
Shipped all 19 corrected semi-pixelated icons (8 skills, 10 passives, class emblem); originals and mapping manifest preserved. Browser verified every icon, rank choice and skill bar variant, class tree, and pre-change save preservation. No gameplay changes.

## [Codex | 2026-09-29] 2.087.0 — Approved UI icon artwork
Imported 33 new subjects plus four refreshed destinations from the pinned Bladefall icons chat. Selected consistent alternate settings/emotes; archived 44 original images/sheets, source hashes and crop mapping. Exported 37 transparent 256px PNGs with even padding (1.96 MB combined runtime assets). Applied to travel and entry cards, journal/clues/tasks/shards, five settings groups, six voyage HUD cues, five emotes, stat allocation, class appearances, party teleport and three signature weapon portraits. Labels remain readable beside icons. Fixed duplicate empty nav-card ID that prevented Rift Hall travel handler binding.
Validation: inline/module syntax and diff checks; all 37 PNG alpha/dimension checks; Chrome real-game QA passed image decoding, travel menu, settings, emotes, signature weapons, stats, appearances, journal and six voyage HUD images. Previous-build save retained class/rank/choices/gold/name/pets. Destination layout visually reviewed. This was an artwork rollout, not a multiplayer gameplay retest.

## [Codex | 2026-09-29] 2.088.0 — Stylist face and name
Added Face & name above wardrobe cosmetics: 25 gold flat for any combination of eight eye colors, five mouth shapes, four eyebrow shapes and name. Live equipped-class preview defaults to face close-up, with full-body/rotate controls. Draft-only until Save changes; no charge on cancel/no-op/invalid data/insufficient funds, single charge on repeated stale clicks. Blank names become Nameless. Existing per-character appearance fields and name persist. Mirror shortcut routes to this paid hub service; removed the old free rename handler.
Validation: Chrome real-game QA passed pre-change save, draft isolation, cancel, no-op, 25g deduction, double-click protection, insufficient gold, blank name, all changed fields on save reload and actual preview render. Desktop visual inspected. Unit checks passed invalid styles, too-long names and exact-funds purchase; JS syntax/diff checks passed. QA scripts/qa-stylist.html uses the same isolated-origin/previous-index fixture setup as qa-ui-icons; never run against player-save origins. No mechanics or class power changes.

## [Codex | 2026-09-29] 2.089.0 — Face options, offsets and randomization
Added No eyebrows to creator/Stylist and save validation. Existing five mouths and eyebrow styles apply across all 17 classes/six base models. Wizard Face had sculpted eyebrow islands beneath the fitted brows: a cached derived geometry excludes only their 168 triangles (of 2620), preserving hair/beard and source asset. Shared fitted brows now own the selected style.
Added shared BFFaceOptions normalization/controls: left-right, lower-higher and tilt for eye pair and mouth; bounded to +/-5% head dimensions and +/-20 degrees. Randomize face changes color, mouth, brow and gentle offsets (+/-2.5%, +/-10 degrees); never name/class/stats. Reset position & tilt clears offsets. Existing saves default to zero; faceAdjust persists per character. Stylist keeps draft isolation and same 25g total charge.
Chrome QA: 425 rendered combinations (17x5x5), actual eyebrow mesh counts and selected mouth shapes, removal of native Wizard eyebrows, creator selection, Stylist none purchase/reload, offset persistence, actual eye/mouth position and quaternion change, randomization/free draft/reset, pre-change save retention. Screenshot confirmed no-eyebrow Wizard. Unit normalization/random bounds and Stylist purchase checks, JS syntax and diff checks passed. Not an exhaustive animation or multiplayer-face audit. Test scripts/qa-face-options.html uses prior index plus prior hero3d.js fixtures on isolated local origin; remove public fixtures after running.


## [Codex | 2026-09-29] 2.090.0 — Controller invert fix
The controller right-stick Y camera axis now uses an explicit invert branch. Missing controller settings migrate to inverted camera controls by default; existing false selections remain false. The setup checkbox reflects the effective default, and the controller script/version cache was bumped. Syntax and browser-simulated axis-sign checks passed.


## [Codex | 2026-09-29] 2.091.0 — Independent controller axis inversion
Added independent right-stick horizontal and vertical camera inversion toggles, migrated the legacy invert setting to vertical inversion, and preserved existing save behavior.


## [Codex | 2026-10-03] 2.092.0 — Pyromancer crash and emote repair
Reproduced the reported Pyromancer crash in Chrome: combat-art motif attempted points.length for the missing flame shape. Added fire outline plus safe fallback; the failure was independent of cheat progression. Preserved bow motion, replaced other emote arm rotations with shared two-bone hand-target solving and outward elbow hints, eased entry/exit, grounded dance without twisting legs. Skip weapon grip overlays for these gestures. Hide attached/native weapons during all emotes and restore original visibility before the next pose, including cancellation and peer rigs.
Validation: real Chrome on isolated localhost passed pre-change save fields, cheat unlock/rank10 basic and charged attacks, all eight skill choices through update/render/hero flush with target damage and shield state; 40 emote/class combinations across all six body rigs plus Pirate/Reaper, six time samples each, finite bones, hand-height checks, hidden/restored weapons, expiry, movement/attack/damage/jump cancellation, and co-op packet round-trip. Screenshot poses reviewed. No page exceptions in the regression; localhost voice API 404s remain expected. Physical two-device co-op and exhaustive mesh intersection clearance were not tested. Test: scripts/qa-pyromancer-emotes.cjs.


## [Codex | 2026-10-03] Class skills/passives audit — 2.093.0
Fixed failed-cast benefits, echo scaling/designation, persistent Mage weapon-element mutation, blocked-hit healing, duplicate PvP status countdowns, Paladin PvP fire spread, and summon multiplier mismatch. Clarified descriptions. Browser: all 136 skill options, 45 focused assertions, prior-version save preservation and existing healing/PvP regressions passed. See docs/CLASS_AUDIT_2026-10-03.md for limits and follow-up playtest priorities.


## [Codex | 2026-10-03] Projectile art - 2.094.0-projectile-art
Replaced striped candy-like sphere shots with shared instanced faceted bodies and tapered energy wakes. Mage skills use orbiting blades and a longer lance; staff basics remain simple. Class variants include fire heads, storm forks, clock rings, dark prongs, holy cross/halo, arrows, spinning Ninja stars and cannonballs. Removed duplicate generic orbit overlays when the new renderer owns a projectile. Delayed Ninja bursts retain their visual identity.
Axe/dagger/javelin/scythe charge throws copy the equipped asset through its existing model/grip/palette loader, including element and rarity appearance; fallback uses the weapon art snapshot. Co-op packets retain class/skill and thrown-weapon metadata with backwards-compatible absent fields. No damage, hitbox, timing or progression changes. No SFX changes.
Chrome checks: 10 class projectile casts, all four real thrown models, co-op packet round-trip, cleanup, low-quality 40-shot cap, prior-version save across 17 classes, and 45 existing class assertions passed with no page exceptions. Inspected WebGL gallery and in-game Mage/staff screenshot. Syntax parse and diff checks passed. Physical two-device play and low-end hardware performance remain untested. Tests: scripts/qa-projectile-art.cjs and scripts/qa-projectile-save.cjs (requires previous index at _qa-prechange.html, never deploy that temporary file).


## [Codex | 2026-10-03] Enclosed camera groundwork - 2.095.0-camera-interiors
Fixed FPS bypassing the modern renderer: queue the real hero/world instead of legacy voxel hand when Three is ready; local head scaled out only during that draw and restored immediately. First-person eye stays near actual head. Added padded segment collision for shoulder/overhead against walls, closed doors, obstacles and future explicit roof cameraSolids; leaves open space and supporting ground alone, respects editor/hub camera paths.
Real Chrome: 10 assertions passed (FPS queue/live renderer/head restoration, open space, wall/ceiling constraints, shoulder/overhead render, support floor and open door); screenshot inspected, prior-version save across 17 classes preserved, syntax/diff passed. Actual complete enclosed dungeon layouts and physical co-op not tested; no new generator shipped. docs/ENDLESS_DUNGEON_REWORK.md captures locked roguelite direction, proposed connected room templates, visibility/ceiling rules, encounters, co-op authority and staged acceptance. Next: implement small enclosed room set and validate traversal/camera before full seeded generator/economy.

Validation note: the first previous-version save comparison reported a mismatch. A diagnostic repeat and then the original strict assertion both passed for all 17 class records. No save code changed in this patch. The initial harness mismatch was not isolated, so this is repeat-pass evidence rather than a claim of exhaustive save coverage.


## [Codex | 2026-10-03] Prison Break initial playable slice - 2.096.0-prison-break
Implemented the approved roguelite in the existing Endless Dungeon entrance (G.delve), preserving Abyssal Descent. Three sections, each with six enclosed rooms: cells, combat hall, required broken crossing, two-wave watch, boss checkpoint, and optional elite store with elevated seal. Seeded side branch/cover/crossing offsets; three tiers add health/damage pressure, numbers and shielded guards. Native voxel architecture, solid ceilings and conservative roof camera collision retain current character rendering. This is an initial room kit, not the full procedural variety or final art pass.
Separate per-save prisonProfile wallet, capped permanent health/armor/starting-weapon upgrades, and tier-specific purchase qualifications (initial tunable offers: Berserker/8 optional elites, Ninja/3 Tier-2+ seals, Reaper/Tier-3 escape). Gold is awarded per room/discovery/escape with persistent receipts; gold/qualifications/purchases survive death, campaign character fields restore from escrow. Fresh attempts reset temporary gear/classes/levels; host checkpoint stores health, inventory, loose loot, room states and revivals. No free floor/level-up healing; one optional 25-percent spring on section 2; one ally revival at 25-percent HP per attempt. Existing healing abilities still function.
Co-op: host owns room spawning and progression; approximately +60-percent enemy health per ally captured per encounter/wave, no added co-op damage multiplier. Host can suspend/resume solo. Guests retain their own checkpoint and earned wallet; host disconnect returns guests to hub. Room-clear chest rewards available to guests. Stale floor/state packets rejected; repeated gold receipts do not repay.
Validation: real Chrome startup/render, enemy movement in combat/wave/elite/boss rooms, all three camera modes below ceilings, starter jump crossing across four seeds (both offsets), escrow restoration, damage-preserving resume, victory/tier unlock, death, starting upgrade application, persisted reload, simulated co-op scaling/fixed active fight HP/guest checkpoint isolation/dedup rewards. Pure tests: 300 connected deterministic layouts, economy caps/qualification gates/receipt dedup. Previous-version save preserved across 17 classes. Syntax gate and diff checks passed. Physical two-device latency/rejoin tests and a full unassisted balance run remain outstanding.
Next: expand topology and room templates beyond the repeated initial six-room route, tier-specific boss mechanics, richer architecture/art, more optional challenges and shop presentation, verify healing-build balance and real co-op play. Do not label this the entire completed dungeon rework.


## [Codex | 2026-10-03] Dungeon save selection - 2.097.0-dungeon-saves
Endless Dungeon entrance now shows three independent save slots per campaign character/mode, with wallet/tier/classes/upgrades and suspended-run summary, How it works, and Back to hub. Responsive cards and persistent footer. Selection opens preparation/shop; changing saves never starts a run. Existing prisonProfile migrates to slot 1; prisonSaves is the canonical store, with a legacy active-profile alias. Empty/deleted slots stay null across reload; deletion and replacement of an unfinished run require confirmation. Failed slot/shop writes roll back memory and display an error. Invalid checkpoints are discarded while preserving permanent progress.
Dungeon fields excluded from campaign checkpoint snapshots, and persistence overlays current dungeon data after campaign checkpoint restoration. Prison escrow preserves the full library; active run records its local slot. Co-op guests choose a slot before entering; pending host state updates while choosing, host disconnect/cancel returns safely, and guest rewards target the selected slot without overwriting its solo checkpoint.
Validation: real Chrome click-through migration from pre-change runtime, all three slots, help, shop isolation, saved HP/class restoration, replace/cancel, delete/cancel/reload, simulated quota failure on delete/selection, campaign wallet isolation, selected guest reward isolation and repeated receipt protection, host-to-solo regression, main-character namespace isolation, delete-all reload, cancel guest join, desktop/mobile visual inspection. Existing run/death/upgrade tests and previous-version 17-class save check passed; pure migration/tombstone/invalid-checkpoint tests and syntax gate passed. Co-op tested via actual packet handlers in Chrome, not physical two-device network testing. No dungeon generation/combat rebalance in this change.


## [Codex | 2026-10-03] Shipped 2.098.0 — Dungeon room expansion
- New runs use layout revision 2: seven enclosed rooms per section, a left/right turning final route, two optional elite branches, three mandatory crossing profiles, and a four-step optional gold climb. Boss rooms have cover pillars. Patrol, crossfire and charge formations vary enemies and wave positions.
- Saves and co-op packets carry layoutVersion; existing checkpoints without it keep revision 1 geometry. Exit/bounds derive from the plan. Reward receipts prevent duplicate gold on resume/network replay. Campaign-only boss narration and zone-count banner no longer leak into Prison Break; room HUD explains optional risks and guard-room progress.
- Validation: 900 deterministic connected section/tier layouts, real Chrome enemy movement for all five encounter rooms, required jumps, optional climb and horizontal passages in both orientations, old and new checkpoint resumes, prior-version campaign save with 17 classes, death/escape/upgrades, three camera modes, simulated co-op HP scaling and guest checkpoint isolation. Screenshot reviewed. Gate and whitespace checks passed. Physical two-device co-op still needs a human session.
- Remaining: broader architectural room templates and visual dressing, more distinct dungeon boss encounters, full-run pacing/HP economy playtesting. This is an incremental room pass, not completion of the entire roguelite.


## [Codex | 2026-10-03] Shipped 2.099.0 — Original Prison Break enemies and bosses
- Three original ordinary enemies: Pike Watcher (committed spear lane), Chain Hound (crouch/rush/recovery), Cinder Vessel (delayed marked blast). Three section bosses: Bell Keeper (arm sweep and bell ring with safe center), Iron Maw (rush, maul, stomp), The Unbound (cross beams, targeted marks, ring). Boss sequences vary below half health. Original procedural articulated voxel models; no campaign asset/name aliases. New roster restricted to Prison Break; campaign redesign remains separate work.
- Shared pure prison-combat.js holds move geometry, state machine, poses and snapshots. Direction/target locks at wind-up; no contact-only damage. Per-room aggression budget allows two simultaneous attacks. Recovery windows use a pale-green visual cue. Existing dodge, cover, status, hit/kill and co-op reward paths remain in use. Host selects nearest living party member in its dungeon zone; guest damage requires having observed the warning, preventing invisible catch-up hits.
- Boss HP tuned to 325/472/646 for solo Tier 1 sections, before player damage scaling; normal enemy counts reduced by one to suit more deliberate fights. Existing co-op multiplier retained. Reaper qualification still final Tier 3 completion, player-facing text says final boss rather than warden.
- Fixed dungeon overhead camera collapsing into the character near rear walls; steeper enclosed framing with forward view. Native dungeon architecture now replays depth alongside native actors after Three, so solid walls actually occlude them. Added complete renderFrame QA hook (old render+flushHero3D omitted the deferred actor pass). Boss bar moved away from desktop player panel; first-encounter hints go into the side tracker.
- Validation: pure state/geometry/art finite-matrix tests; Chrome all six attack cycles, damage, one-hit-per-strike, dodge immunity, cover, two-attacker cap without starvation, co-op snapshot/missed-warning protection, all three actual boss kills unlocking exits; simulated 1.6x co-op health, guest checkpoint and receipt isolation; campaign pre-change 17-class save, death/escape/upgrade regression; 900 generated layouts; FPS/shoulder/overhead checks; reviewed boss screenshots. Pixel occlusion test: 0 changed enemy pixels behind a solid wall versus 27,134 when exposed (crop excludes moving first-person weapon). Syntax gate and whitespace checks passed.
- Remaining: human full-run difficulty/HP economy playtest and real two-device co-op; more varied boss arena architecture and further model/art polish. Use results to choose which combat principles migrate into the campaign; no blanket campaign roster rewrite has shipped.


## [Codex | 2026-10-04] Shipped 2.100.0-prison-arenas
Distinct revision-3 interiors: Bell Keeper four narrow shelter pillars; Iron Maw broad charge lanes and jumpable low rubble; Unbound shallow stepped terraces below attack height limits. Boss reward chest moved into clear center-side space for host and guest. Prior layout revisions 1/2 retained exactly.
Validation: 900 deterministic layouts, 90 arena spawn/exit/reward checks, old geometry comparison; real-browser three boss completions, campaign pre-change save, run escrow/resume/death, camera bounds and simulated co-op save isolation passed. Reviewed rendered final arena. Physical multiplayer and hands-on difficulty/flow still require playtesting. Next: playtest boss positioning/terrain and expand room encounter variation. No SFX changes.


## [Codex | 2026-10-04] Shipped 2.101.0-dungeon-encounters
Revision 4 adds Split Gallery, Chain Kennels and Guard Barricades interior templates with seeded mixed encounter schedules and safe authored spawn points. Original Shield Guard has committed bash, visible shield, 60% frontal damage reduction and full damage from flanks/recovery/stun; guest hit handling reduces damage once at host, with matching local prediction. Corrected zero-valued guest attack coordinates. Two-wave rooms allow three seconds of breathing room. Broken Treasury has a bank-to-platform jump and four ascending gaps, 128-unit final ledge, and 100*tier gold vs former70; no extra healing.
Validation: 540 legacy plans identical (revisions1-3), 540 new plans safe across tiers/waves; 900 deterministic layout/economy checks; all foe state/pose tests; Chrome normal-input required crossings and optional climb, wave pause, old dungeon checkpoint HP/layout restoration, 17-class campaign save, room enemy movement/attack, all boss exits, run death/escape/upgrade escrow and simulated co-op 1.6x HP/guest save isolation. Shield front/flank/recovery and host-applied guest hits checked. Room screenshot reviewed; syntax gate passed.
Remaining: human full-run difficulty/HP pacing and physical two-device playtest; broader connected floor footprints and more elaborate architectural assets remain future work. This pass varies interior layouts, not room outer dimensions. No SFX changes.


## [Codex | 2026-10-04] Shipped 2.102.0-adventure-clarity
All six approved usability areas reviewed. Journal now supports this-level/all-visited-level search, level/part labels, and monotonic discovery order; latest notes no longer limited to the current half. Generic world/item feedback uses next unfinished objective instead of first task. Loot comparisons use numeric attack-delay comparisons, explicit delay/base-damage/defense-point labels, actual projectile range and equipped affixes; new affixes are not automatically green upgrades. Class viewer explains skills/passives/stacks/levels and labels cooldowns.
Controller menus are scoped to the active overlay; first backward navigation starts at the last control; sliders send both input/change so camera/audio settings apply; defaults restore axes/sensitivity/inversion as well as bindings. Added persistent Standard/Larger/Largest reading text to accessibility; existing shake/reduced-motion/particles controls retained. Small-screen class header scrolls separately so large text cannot squeeze out the skill tree or Back button.
Validation: real Chrome all-level search, newest ordering, exact clue notification, earlier-half search, 390px layout, largest-text persistence, simulated controller slider/reset, equipment comparisons and current bonuses. 24 DISTINCT campaign section checkpoint resumes (including castle entrance/ascent/final arena), pickup feedback/removal, 15 nonopening patrol areas hunt completion/reward dedup/respawn/co-op identity, two optional campaign routes, Ice Caves water/flow puzzles, Sky Library shelf puzzle/7-jump route. Pure journal/controller-invert/puzzle tests and syntax gate passed; pre-change 17-class save preserved. Screenshots reviewed and mobile header corrected.
Test limitations: older generic puzzle QA assumed obsolete sequence controls; current water/gear suite used instead. Older checkpoint test repeated Castle entrance; new explicit-route regression fixes coverage. Old save fixture required clearing a pre-existing active checkpoint before authoring fixture metadata; no production save regression found. Physical controller/two-device co-op and complete human campaign playthrough still unverified. No balance, art-direction, or SFX changes.


## [Codex | 2026-10-04] Shipped 2.103.0-enemy-pursuit
Ground walkers, caster repositioning and pre-charge approach now use bounded local obstacle routes (96 search nodes, two searches/update, short retry cache), swept collision and footprint support. Honors 44-unit climb limit and prevents unsupported ledge pursuit; custom boss/elite state machines retained. Caster seeks a clear line instead of firing indefinitely into cover. Ordinary contact damage now tests 3D solid cover for player and pet, while low floors/overhead structures remain clear.
Ordinary nonspecial walking enemies select nearest living same-area co-op player. Host snapshots now carry melee warning/active timers and attack serial; guests follow host movement and require 0.4s of observed warning before taking that strike. Remote HP loss triggers hit flash. Specialized encounter protocols remain unchanged.
Animation starter pass: heavy/beast strike timing differentiated, directional cosmetic torso-root recoil, fading material hit highlight; reduced-motion disables added recoil. No collider displacement, new SFX, roster replacement or art-direction change.
Validation: Chrome all 16 campaign halves show active movement/attack/damage from valid accessible combat positions; prior smoke test positioned a target behind a Keep structure and on an unsafe Palace edge, so corrected target selection is saved as qa-campaign-pursuit.cjs. Pure and browser detour/cover/ledge/step tests; simulated co-op nearest-target/warning/cover/HP cue checks; seven Prison Break foes actual wind/strike/recovery/damage, dodge, warning protection and aggression cap; Fallen/Marksman/Frost officer state regressions; 80 rendered animation samples across grunt/brute/caster/jackal with finite bones, pose screenshots reviewed; actual mob renderer flash decreases from .48 to .0533. Prior-version save preserves all 17 classes. Syntax gate and whitespace checks pass.
Limits/next: local routing is not a full multistory navigation mesh and cannot solve distant maze detours. Broader unique enemy animation choreography is still pending; this starts feedback/timing polish. Human campaign feel and physical two-device co-op remain unverified. Existing unrelated scripts/qa-prison-coop.cjs newline change left unstaged.


## [Codex | 2026-10-04] Shipped 2.104.0-enemy-choreography
Nine existing enemy types now have separate authored bind-local wind-up/attack/recovery poses: grunt sword slash, sentinel shield shove, revenant overhand cut, caster supporting-staff/palm cast, frostlobber left-hand ice throw, sunpriest open-palm invocation, dustjackal snap, thornboar tusk shove and cragspitter braced spit. Existing meshes, hand-parented equipment, movement, damage and SFX retained. Short cosmetic recovery settles the pose; no extra gameplay recovery or balance change.
Fixed clip restarts losing the previous animation reference, which left old weighted poses underneath later clips. Explicit projectile-release timer now drives shot animation; cancelled structured wind-ups no longer imply strikes. Furnace/Marble boss animation reads authoritative phase, so cooling/countering does not play a false attack. Kept legitimate legacy slam/volley releases and existing authored boss clips. Time-freeze now holds the animation mixer and cosmetic timers. Preview displays motion labels and includes recovery clips; debug getter exposes active clip weights/time for tests.
Validation: pure nine-profile distinctness, rotation bounds and phase continuity; 22 articulated rigs with finite weighted vertices across all generated clips; real-browser 45 clips/225 samples across all nine types, selected rendered shield/caster/thrower/beast frames reviewed and shield/head poses refined. Actual renderer verifies cancelled wind-up safety, only current attack weighted after blend, recovery-to-idle, freeze, and real projectile emission/release. All 16 campaign halves remain active and deal damage; simulated co-op warning/cover/hit feedback tests, existing Fallen/Frost officer/Marksman regressions, prior-version 17-class save, syntax gate and whitespace checks pass.
Remaining: further roster-specific choreography/art beyond these nine, human combat-feel feedback, and physical two-device co-op testing. No broad enemy model redesign or SFX work performed. Unrelated qa-prison-coop.cjs newline change remains unstaged.


## [Codex | 2026-10-04] 2.105 dungeon playtest correction pass
Implemented: stable dungeon camera target/FOV across collision transitions, smooth boom release, corrected roof collision bounds (removed invisible 24-unit ceiling extension); automatic ground equipment bagging, overflow sales and pickup checkpointing; new layout revision 5 with nine 750-unit rooms, five required encounters, extra refectory/cistern arrangements, more precise jump landings; two reward chests per floor, explicit chest grades and conservative common loot; prison attacks ~24% faster tells, ~22% shorter strikes/recovery, +18% movement speed. No added SFX.
Dedicated merged Three architecture now supplies textured stone masonry, beveled platforms, cylindrical pillars/bars, curved arches and lanterns in all dungeon camera modes. ~18k environment triangles / 8 draw calls in inspected floor. Native rendering remains fallback. This is an environment upgrade, not a completed high-detail enemy model replacement. Broader bespoke rooms/enemy art and human difficulty/visual acceptance remain follow-up work; do not describe the requested graphical ambition as fully achieved.
Old layout revisions 1-4 remain byte-for-byte identical; new rooms require a new attempt. Active old attempts resume safely. Chest balance and pickup behavior apply immediately. Overflow gold is credited only to the collecting player's dungeon save, with receipt deduplication.
Validation: syntax gate; 900 generated new plans and 3600 old-plan comparisons; 12 actual physics jump transitions; all three floor exits and two-chest limits; all equipment pickup types and full-bag sale; 600 chest rolls; 1260 camera samples across three modes (3-unit movement produced no >3-unit camera jumps in tested corridor traversal), eased obstruction release; seven foe live damage/dodge/cover/recovery tests; co-op ~1.6 HP scaling, guest checkpoint isolation and reward dedup; previous-version checkpoint with HP/layout preserved; pixel test hidden enemy 0 changed pixels behind wall, visible positive control >28k. These are automated browser checks, not a substitute for user combat playtesting or two-device network testing.


## [Codex | 2026-10-04] Shipped 2.106.0-quest-topics
Available side quests remain reachable after core dialogue. Marked 29 audited campaign/Rift Hall topic menus and added an authoritative Other questions / quests action from later lines. Authored returns to those menus no longer become forced conversation exits. Saved cursors recover their previous topic menus without replaying effects. Hub service conversations expose the same route back to services and available requests. Existing authored prerequisite/refusal/reward conditions and co-op conversation ownership stay enforced; Leave conversation remains available. No voice line text changed.
Validation: 29-menu state regression including old cursor histories, no-effect navigation, Simon dragon-side-quest access after core dialogue, Roland refusal preservation and invalid navigation rejection; existing story/authority/Gus/prison tests; actual browser Heath core-to-side-topic, close/reopen and hub return button; previous-version 17-class save; syntax gate. Escort gameplay and broad campaign layout/quest redesign remain pending; this patch addresses dialogue access.


## [Codex | 2026-10-04]
2.107.0-forge-levels: forge level cap and color-coded rarity guide implemented. Single/batch merges, all rarity thresholds, and old-save compatibility passed browser QA.


## [Codex | 2026-10-04]
Shipped 2.108.0-hammer-carry: dedicated lower forward hammer ready pose clears Warrior face instead of using upright heavy-weapon carry. Palm anchors, support-hand IK and authored attacks retained. Browser: all three hammer models, 21 idle/walk/run/charge/attack pose checks passed, support grip errors within .04 rig units; screenshot visually reviewed. Syntax gate and prior-version 17-class save check passed.


## [Codex | 2026-10-04]
2.109.0-weapon-glows: all five cosmetic glows now use isolated emissive materials and depth-tested edge highlights on current 3D weapons, including pirate pair. Shared player/mirror/peer rendering and isolated bag portrait hooked up. Validated glow ID added to co-op appearance snapshots. Weapon disposal cleans outline resources. Browser checks: 36 color/removal checks across hammer/sword/bow/staff/scythe/pirate; independent actor materials and restored original emission; previous save intact (17 classes); syntax gate passed. Visual hammer screenshot reviewed. Full two-client co-op not re-run for this cosmetic patch.


## [Codex | 2026-10-04]
2.110.0-dungeon-identity: differentiated dining tables/benches and tableware, kennel wall bars, gallery banners, cistern overhead pipes/drains, broken crossing joists, suspended Bell Keeper bell, Iron Maw wall braces and final chamber seal. Uses existing collision footprints and saved layouts. Removed duplicate native obstacle boxes over Three prison architecture (retains fallback). Shared chestRarity/addRoomChest now gives hosts/guests identical room rewards; replay/resume cannot regenerate opened rewards.
Validation: 900 layouts and 3600 unchanged legacy layouts; actual browser 12 physics jumps, all three floors gated by five required encounters/two chests, pickups and overflow; guest packet replay and opened-chest resume; finite merged art ~20-21k triangles/8 draw calls per floor; visual dining hall check; wall pixel occlusion passed; prior-version 17-class save and JS gate passed. Physical co-op/full-run difficulty testing remains outstanding. Further procedural topology, bespoke enemy art and campaign escort quests remain pending; this is a focused continuation, not completion of the entire redesign.


## [Codex | 2026-10-04]
2.111.0-dungeon-routes: new Prison Break runs use revision 6 with ten rooms, six mirrored/turning arrangements and a second required five-step raised crossing. Encounter compositions/clear-floor spawn positions vary deterministically; no enemies placed inside authored cover. Five combat rooms and two chests per floor retained. Deep masonry shafts beneath both crossings replace visible sky/floating platforms. Revisions 1-5 keep exact saved geometry.
Validation: 1350 deterministic nonoverlapping connected new plans, 6750 legacy comparisons; browser 60 measured jumps, 162 doorway traversals, all three section completion/chest tests; new checkpoint preserves topology and HP, guest receives matching topology, revision-5 resume remains nine rooms; previous-version campaign save (17 classes); visual shaft screenshot and syntax gate. Further irregular room footprints, bespoke enemy art, campaign escort quests and human balance/physical co-op playtests remain pending.


## [Codex | 2026-10-04]
2.112.0-dev-previews: title-screen Dev Previews menu links public Ruined Keep packet, overhead map and elevation; no character load required. Packet has Back to Bladefall link. Phone-sized browser navigation/overflow, prior-save and syntax checks passed.


## [Codex | 2026-10-04] 2.113.0-keep-beta
Playable isolated Ruined Keep Lift Rescue prototype under title > Dev Previews. Disposable in-memory storage is installed before game modules on ?devkeep=1; exiting reloads the normal game. Select all 17 classes, level 1-50, rank 1-10, gear rarity, skill branch, enemy strength, camera and player invulnerability. Reset and loadout controls stay available through pause. Campaign maps/saves are not replaced.
Authored intake/guard/cell/loading spaces, three-stop opposed lift/counterweight puzzle, six required maintenance jumps, three optional shard jumps, visible repair snag, damageable captive and guards using actual attack geometry, escort wait/resume and retry resource restoration. Captives ride the lift and walk across the upper dock; no competing stairway. Short Walter ending points to Ellis/Frostfell; beta ends before The Fallen. Optional locket and shard are test-only.
Validation: real browser complete puzzle/rescue path; lift boarding/weight-cage lock and broken-chain gate; six required and three optional measured physics jumps; actual captive strike damage and retry; all 17 class rank-10 skill/basic-attack smoke tests; mobile 390px setup/no horizontal overflow; prior-version 17-class save check and real-storage sentinel/full key equality across dev entry/reset/exit; syntax gate. The first prior-save comparison failed transiently, then diagnostic and original repeated runs passed; no persistence code changed outside explicit dev isolation. This is a SOLO layout prototype with preliminary blockout art, not a finished campaign level, co-op implementation, or a verified 15-25 minute session. Human pacing/clarity/difficulty feedback is next.


## [Codex | 2026-10-05] 2.114.0-campaign-review
Added title > Dev Previews > Campaign review & Frostfell maps. Source-grounded review of all 16 campaign parts and two schematic Frostfell proposals; no playable campaign or beta changes. Captured initial area inventory in isolated memory storage; all inspected coordinates finite. Do not infer reachability or quality from this.
User corrected the initial review's over-crediting of code-level puzzle variety. Revised packet and agent instructions classify player actions instead: three-button water/weight/shelf configurations may be the same experience, even with different solver logic. Frostfell now proposes spatial stream/platform/freezing-area interactions rather than keeping the fill/freeze/drain console. All are proposals, not verified improvements. Require ordinary-camera interaction evidence and human playtest before multiplying designs.
Checks: mobile390/desktop1365 document navigation, 18 expandable sections, both SVG assets and actual title-menu link passed. Syntax gate passed (69 pre-existing duplicate names). Prior-version 17-class save equality initially failed; diagnostic rerun and original rerun passed, matching the prior session's transient behavior. No persistence code changed; do not interpret this limited check as exhaustive save QA.


## [Codex | 2026-10-05] 2.115.0-briar-beta
Implemented isolated Homefields + Black Woods remake under title > Dev Previews. Main campaign maps/quests untouched. New layout with 19 required and 14 optional tested jumps; Mara supply climb/healing; movable grain crate/plate stopping mill wheel, climb/release lowering crossing; three-villager defense with two waves/shared safety and retry; forest signal ascent, captive/dog rescues, capped six-kill patrol, five beta shards, Legion warbeast, transport order toward Hollow Pass. All-class/level/rank/gear/camera/difficulty setup, concise clues, maps, disposable storage; solo, XP frozen.
Plan: docs/design/briar-beta-plan.md. Evidence/limits: docs/design/briar-beta-qa.md. Browser: continuous movement-input completion with invulnerability, 33 jumps, recovery/attack damage, 17-class smoke, storage equality, valid previous-version save, Keep rescue regression, phone setup, three cameras. Initial old-save mismatch diagnosed as invalid fixture missing starter unlock; corrected fixture, no persistence patch. Visual render-order defect fixed. Art initial, not finished campaign polish; human difficulty/fun unproven. Await beta approval before main portal integration.


## [Codex | 2026-10-05] 2.116.0-social-play
Implemented live menus with retained damage feedback/audio and controller navigation; local co-op NPC cameras with explicit read-only listeners and owner-only choices/close; shared progress and visible activity labels; larger smoothed minimap with objectives, party and pings. Quartermaster Chess Table (1,000 gold): host ownership, session board/seat persistence, chess.js legal rules and draw/resign controls, physical pieces and seated poses. Briar beta has isolated cursor-driven torn-map/painting inspections tied to existing optional routes; main campaign layouts unchanged.
QA: 25 two-page handler-based co-op checks, actual enemies damaging through pause, direct menu warning, 12 inspection checks, mobile/UI/minimap checks, chess rules fixtures, valid previous-version 17-class save, syntax gate. Details/limits in docs/design/social-play-qa.md. Still needs real co-op latency, sitting across classes/gear, camera/menu fairness and puzzle fun playtests. Inspection art is prototype; disconnected chess seat ownership remains session-bound; no chess AI. Do not call this fully human-playtested.

Release follow-up: disconnected chess seats now release without resetting the board, and the returning player/new visitor can claim the free color. The co-op check count is 26.


## [Codex | 2026-10-05] 2.117.0-chess-clock
Chess now uses a dedicated oblique 3D board camera, clickable projected squares and a compact side panel, with a flat board fallback and phone overhead camera. Seated players reach for, lift and place pieces, then use the same arm to tap the optional physical analog clock; weapons are hidden during seating. Castling moves king then rook; captures, en passant and promotion preserve the legal board. Host-authoritative configurable 15-second to 180-minute clocks, 0-120-second increment, both-player ready confirmation, untimed default, timeout results, and disconnect suspension. Animation time is free; remaining time transfers after choreography exactly once. Leaving the table keeps an active clock running.
QA: 13 two-page clock/board checks plus 26 social regressions; legal chess and special-move presentation fixtures; injected monotonic clock tests; 40 far-corner hand-reach samples across Warrior/Ranger/Wizard/Cleric/Rogue rigs; desktop/phone screenshots, measured piece and clock contacts; previous-release 17-class save preserved; syntax checks passed. Real internet latency and human animation/camera comfort remain untested. No campaign changes.


## [Codex | 2026-10-06] 2.118.0-class-audit
Fixed Dev Preview button contrast: ordinary accent link CSS now excludes button links. Verified all eight actions, desktop/phone screenshots and hover.
Class audit fixes: PvP melee includes weapon life steal; Warlock basic health cost refunds only after confirmed positive PvP damage; guest healing and Harvest use host-confirmed damage receipts, capped to actual HP lost, with duplicate/stale-player/world protection; dead/downed class regeneration and kill hooks are guarded. Swift Steel retains +10% attack speed and +25% fourth basic-hit damage, removing the additional free fourth attack. Clarified Ambusher, Death's Favor and Chronomancer Echo descriptions without changing saved IDs.
QA: catalog covers 17 classes, 136 skills and 136 passives (source-reader coverage only). Baseline 136-skill browser smoke passed; 45 behavioral regressions passed after changes; 18 new focused checks and five two-page handler/transport checks passed. Previous 2.117 save retained all 17 class choices, name and gold. Inline syntax and diff checks passed.
Remaining audit work: guest early-return in hitEnemy bypasses several attacker-owned class hooks; status-damage authority also needs a dedicated co-op pass. Do not claim all class combinations or balance verified. Existing life-steal attenuation policy remains unchanged. Real internet latency and human balance testing remain outstanding. No campaign layout changes.


## [Codex | 2026-10-06] 2.119.0-chess-thomas
Solo chess now seats the existing Thomas NPC opposite the player; no ghost. Easy/Medium/Hard use lazy single-thread Stockfish.js 18 in a worker, legal move validation, bounded thinking, stale request cancellation, and visible retry on engine failure. Targets are 500/1200/1900 Elo, explicitly uncalibrated; Easy/Medium add deliberate legal mistakes, Hard uses engine strength limiting. Difficulty locks after play begins. Leaving solo pauses its clock/animation and cancels thinking; reopening resumes the saved session position. Co-op retains human opponents and live clocks. Crossing solo/co-op session boundaries resets the session board. Thomas returns to his normal NPC position on leaving.
Board camera follows the seated color, with own ranks at bottom. Detailed lathed pieces replace boxes when Three is active (castellated rooks, carved horses, bishop slit, queen crown, king cross), with box fallback and shared legal square projection. Whole-body 41-degree/lateral lunges replaced by capped 14-degree forward lean and small translation; seated Thomas uses longer arm proportions for far-square reach, restored on leaving. Camera displays only the local reaching arm during own move, preventing own head/torso from blocking the board; other players still see the complete avatar. Fixed table collision pushing seated players backward during live menus.
QA: 15 solo browser checks including actual Stockfish move, selectable modes, clock readiness, projected input, piece/clock contact, Thomas return, position persistence, forced engine failure/retry and cancelled stale replies; 16 two-page co-op checks including both camera orientations, no solo bot in co-op, clocks and timeout; 40 player far-corner reach samples across five rigs, four Thomas far-corner samples, chess rules/clock/special-move unit fixtures; previous-version 17-class save preserved. Desktop/phone screenshots inspected. Syntax/diff gates passed. Strength is not a measured Elo rating; human comfort of the revised seated animations and real internet latency still need playtesting. Engine license, source archive, matching network and build instructions ship beside binaries.
Pending: co-op guest offensive class hooks/status-damage authority from prior audit; full-scale Briar beta expansion remains at strategy/feedback stage, live campaign unchanged.


## [Codex | 2026-10-06] 2.120.0-briar-ground
First full-scale terrain/layout pass in isolated Briar beta: endpoints now -4250 Homefields/-4620 Woods, curving orchard/farm escape and northern woodland. Shared triangulated hills drive render, player support, enemy support and dropped-object grounding. Approved mill geometry unchanged. Existing complete Nature Kit trees reused in authored rows/edges (bare Blender trunk rejected after visual inspection); existing campaign soldier/sentinel/thornboar models reused over beta telegraphed combat. Escort has individual villager HP, four distance-triggered ambushes, proximity waiting, and retry. Added four optional bank-route jumps; localized patrol contract now twelve kills with two-active cap.
Normal campaign now retains XP/levels/stat allocation, class ranks/choices, gold and completed return requests on death/retry/early hub/reload. Shepherd rescue available without clearing the half. Runtime checkpoint identity prevents stale worlds overwriting another save. Unsecured gear/Rift Shards retain prior completion rules; permadeath and separate trial/Prison Break contracts unchanged.
Validation: continuous expanded beta input walk completed both parts with no falls (invulnerable QA, not human difficulty); six optional route jumps after fixing one unreachable gap; actual escort strike, blocked/duplicate damage, failure/retry, crate reset, capped hunt and reward-once; campaign storage isolation, previous-version 17-class save; earnings across retry/hub/reload and eight two-page co-op handler checks including independent rewards/restart/disconnect/permadeath. Screenshots inspected for reused models, slope/path visibility. Syntax gate passed.
NOT COMPLETE: this is the first terrain pass, not the final five-step remake. Expanded areas still need richer purposeful district dressing, stronger optional route variety, distinct hold-area/class-opponent activities, and full normal-camera animation/error/recovery review of new encounters. Flat original village/forest workspaces remain; do not describe every map tile as rebuilt. Enemy mechanics still use beta combat timing, not a complete native campaign behavior transplant. Physical co-op and human fun/balance unverified. Main campaign maps untouched. Next: enrich district layout/activities without empty filler, preserve mill, then finish visual QA and request human beta playtest before any main portal replacement.

## [Codex | 2026-10-06] 2.122.0-chest-rewards
Implemented the supplied chest contents table (Common 92/8; middle 2/90/8; Legendary 100%), protected minimum for designated challenge caches, and depth-weighted Abyssal Descent clear rewards. Descent now supplies exactly one chest after each combat floor rather than the old pre-combat third/sixth-floor caches. Existing campaign chest locations remain fixed; region-based grades and explicit existing climb endpoints define initial rewards. No blanket 80/20 random-placement roll or new scattered chests was added; additional authored discoveries belong to level redesign.

Five cached procedural chest models increase in size and ornament with rarity: hollow coffer interiors, curved hinged lids, metal bands/rivets, handles, gems, filigree and Legendary crown. One equipment reward per chest (bonus vaults now one), direct bag delivery, overflow sale, upper-screen scrolling reveal with E Skip/Continue and reduced-motion instant result. Gold and no-loot practice sprint contract retained. No signature class weapons or Ian's Blade added to random pools. Normal campaign chest equipment is secured with its claim, avoiding claim-without-item after checkpoint reload.

Per-save/run/scene chest records retain generated items and claims; Prison Break stores its records within its own profile. Existing personal co-op ownership remains: same chest grade, one individual claim each. The scroll does not roll or award loot. Existing route/encounter gates govern legitimate repeat visits.

Validation: 200,000 exact probability samples and all depth boundaries; real-browser duplicate-open, reconstructed chest, full-bag sale, unopened item stability, campaign claimed item/record reload, cleared-floor chest count; two-page host/guest clear packets and guest rejoin; Prison Break unopened and claimed checkpoints; previous-version name/gold/all 17 class choices preserved. Reviewed all five models, closed/intermediate/open lid samples, desktop/mobile result and E input, reduced motion. Syntax/diff checks pass. Rates are initial supplied tuning, not human playtested balance; campaign placement expansion and real internet multiplayer playtesting remain separate.

## [Codex | 2026-10-06] 2.123.0-briar-watch
Added one guarded, six-jump optional watch route and relocated the fifth shard in the isolated Briar beta. Existing campaign levels and the mill mechanism remain unchanged. Real browser: continuous-input watch climb/shard pickup with no fall; watch guards spawned and damaged the player; fresh-context beta storage isolation passed. Normal-camera inspection moved two occluding trees. See docs/design/briar-beta-qa.md for screenshots and limits. This is a Sol-medium trial slice, not a full level-quality verdict.

## [Codex | 2026-10-06] 2.123.1-storm-coast-icon
Storm Coast's physical Waystation campaign portal now uses the supplied storm-cliff artwork, matching the existing transparent icon on its entry card and Waystone destination. The separate Abyssal Descent art remains unchanged.

## [Codex | 2026-10-06] Sol Forge Brute visual prototype
Built an isolated Blender character to test Sol-medium art quality against the supplied Hollow Legion concept. Eight mesh objects, eight materials, 23,076 triangles, 1.49 MB GLB; three Cycles renders and a working browser rotation preview are in prototypes/sol-forge-brute. Better silhouette/material identity than the earlier Holy Guardian prototype, but still visibly geometric relative to the concept art. No game model replaced; rigging, animation, texture craft and in-game crowd profiling remain untested.

## [Codex | 2026-10-06] 2.124.0-forge-colossus - first enemy-art upgrade
Retargeted the Forge Brute prototype's armor and hammer to the existing 14-bone Colossus skeleton and installed it as the Ember Colossus appearance only. Added a one-handed hammer windup/strike tailored to that rig. The Marble Colossus remains visually separate; combat stats, hitbox, encounter logic and rewards are unchanged. Fixed the shared enemy renderer to preserve authored glTF base color and emission, which initially washed this new boss white. Blender source, rigged preview and art limitations are in prototypes/sol-forge-brute; the broader roster sequence is in docs/design/ENEMY_MODEL_UPGRADE_2026-10-06.md.
Validation: browser rig has eight skinned meshes, 14 bones, seven usable runtime clips and normalized weights on every vertex; live game spawned and animated the boss with its materials intact. Existing 22 articulated rigs, JavaScript syntax and prior-save smoke passed. One boss model is upgraded, not the full roster. Gameplay feel, frame rate on weaker browsers, and full arena playtesting remain open.

## [Codex | 2026-10-06] 2.124.1-keep-depth
Fixed the isolated Ruined Keep beta showing prisoners and enemies through solid walls. Its voxel architecture had no Three replacement, but was drawn before the Three pass cleared depth, so later actors appeared over the walls. The beta now replays its walls before actors in the shared deferred pass, matching the already-correct isolated prison and Briar beta paths. Reproduced with three captives visibly over the cell wall; after the fix the captives and a staged guard behind it are hidden while a guard in front remains visible. Reviewed shoulder, overhead, and first-person camera frames. Campaign layouts and save logic unchanged.

## [Codex | 2026-10-07] 2.125.0-chess-briar-beta

Continued saved work after restart. Chess now supports mouse orbit, world-piece drag/drop and click moves, an optional flat board, host-controlled clock setup and pregame color choice, corrected dark a1, planted one-arm piece/clock reach, translucent seated actors during local board view, visible check/mate effects, and original move/capture/check/mate/illegal cues. Fixed clock readiness when colors swap. Solo Thomas and host-authoritative co-op remain.

The isolated Briar beta gained a six-jump farm supply route, authored orchard/farm/lumber/wagon/ring detail, a three-wave damageable-wagon hold, and a Ranger-class duel. A fence blocked wagon attackers in the first pass; the gap and near-edge targeting now allow real enemy damage. Main campaign layouts and saves remain untouched. Browser checks covered world and flat chess moves, camera, hand contact, clock/co-op, mate, sound generation, both Briar chapters' continuous route, farm jumps, wagon damage and duel combat. Human playtesting is still needed for difficulty, discoverability and whether the enlarged beta has enough visual richness.

## [Codex | 2026-10-07] Enemy roster upgrade started (SHIPPED v2.126.0)

- [x] Authored a distinct Sunspire Marble Colossus in Blender with an editable source, front/side/back renders, a retained fallback, and a 14-bone rig. The boss appearance now uses the 10,984-triangle / eight-draw-call model while its combat and save logic remain unchanged.
- [x] Checked all six clips at 18 phases in a real browser, and verified the new model loads in the Palace renderer at boss scale without missing assets or rig errors. Human boss-fight art/readability and mobile performance reviews remain open.
- [ ] Continue the signature-boss roster with Hollow Marksman, fallen commander, Hydra, and final King; then elites and common families under the same isolated-render and in-game review process.
## [Codex | 2026-10-07] 2.127.0-briar-beta-polish

The isolated full-scale Briar beta gained disjoint terrain rendering, slope-following paths, restrained ground texture, authored garden/orchard/farm/logging details using the existing kit, a grounded and accessible Ranger arena, a guarded ridge encounter, clearer escort arrows and current north-up route maps. Removed prototype ground pads. Kept the approved mill, five shard rewards, existing campaign maps and save isolation.

Real-browser checks: complete two-chapter input route (invulnerable and five standard Warrior runs), 40 isolated physical jumps/five shards, mill and escort recovery, capped twelve-kill patrol, wagon damage and Ranger fight, 17-class smoke, three camera modes, all 43 authored ground points, save isolation and visual capture. A supply cart initially trapped an escort attacker in one repeated standard run; moving it outside the flanking lane yielded five consecutive completions. The automated standard route finished at 45–51/168 HP without dodges or limited heals. Art counts were 845 pieces/79 batches in Homefields and 741/90 in Woods, excluding reusable instances. Blind play, class balance, controller hardware, art preference and extended performance remain for Oliver's playtest before any main-portal replacement.

## [Codex | 2026-10-07] 2.128.0-enemy-roster-art

Completed a visual pass across every production enemy appearance: 41 new rigged exports cover the remaining 39 base types and both Frost officers, while the dedicated Forge/Marble Colossi remain in place. The three-headed Hydra's procedural model also gained head, jaw, tooth, fin, flank and neck-scale detail. Source builder, versioned assets, review sheet, measured limits and validation are in `docs/design/ENEMY_ROSTER_RELEASE_2026-10-07.md`. Existing enemy mechanics, hitboxes, rewards, saves and six core animation clips are unchanged.

QA: 41/41 assets loaded and animated in Chrome; no non-finite bone transforms, missing models or page errors. Normal-camera captures were reviewed for three mixed encounter groups; seven Hydra states, previous-version 17-class save, model size/triangle budgets and JavaScript syntax passed. The upgrade remains faceted procedural art; human judgement of each fight's readability and lower-end-browser performance is not implied by these checks.

## [Codex | 2026-10-07] 2.129.0-briar-yard

Advanced the isolated full-scale Briar beta's Black Woods climax: a logging-yard warbeast can break one of two braced posts with its rush, physically clearing the post and exposing itself to a short damage window. The tower's red signal beam disappears when its cable is cut, and rescued dogs run toward the eastern high-perch route. Distinct stream timbers, tower rails, camp work detail and approach wreckage make those spaces easier to read. The approved mill, full two-part route, five shards, optional hold/hunt/duel and current main campaign portal remain intact.

Browser QA covered boss charge and post collision/art, beam shutdown, dog movement, 40 jumps and five shards, mechanism/escort recovery, beta save isolation, a previous-version 17-class save, and complete two-chapter movement/combat routes at exploration and standard strength with zero falls. This is a review candidate for Oliver's playtest, not a claim of final art preference, blind navigation quality or co-op readiness.

## [Codex | 2026-10-07] 2.130.0-sparring-hall

Rebuilt the Sparring Room layout and art with a clear entrance, ring, viewing rail, equipment racks, training desk and exit. Removed its phantom Waystone prompt and camera-blocking door. Added searchable unlocked-foe selection, 1-3 foe bouts or solo bosses, heal/end controls, real practice hits and knockback, a no-penalty defeat reset, and live damage/time feedback including a dummy test. No campaign XP, gold, loot or save changes from practice. Browser QA covered a prior-version save, desktop/phone and three cameras, opponent selection, normal and boss foes, damage boundaries, victory/defeat, and hub exit; syntax passed. Human review of combat feel and art remains.

## [Codex | 2026-10-07] 2.131.0-descent-floors

Rebuilt Abyssal Descent around four authored floor layouts, distinct stone architecture, safe encounter pads, themed enemy pressure and three-wave clears. Broken Span adds a short crumbling-stone crossing after its fight. Moved entrances and shortened the mode's overhead camera boom to stop rear-wall camera collapse; kept the mobile floor name in the objective tracker. Existing pacts, depth scaling, post-clear single chest, progression retention and host-owned co-op combat remain. The personal-best result now compares against the best from the start of the run.

Browser QA: eight floor layouts, 560 spawn samples, full floor 1/4/7 wave clears and one reward/exit each, elite floor 7, live movement across the broken stones, guest floor/clear packet flow, prior-version save, desktop/phone camera and HUD captures. Syntax and diff checks passed. Human playtesting is still needed for pacing, challenge and visual taste; see docs/design/ABYSSAL_DESCENT_REBUILD_2026-10-07.md.

## [Codex | 2026-10-07] 2.132.0-sprint-rebuild

Treasure Sprint now has a seeded three-section route with an ascent, dynamic crossing, descent and finale, stable section checkpoints, and a time budget based on route length. The hub time trial and campaign bonus vault share the rebuilt suspended-stone and gilded-edge art, distinct moving/crumbling tiles and section landmarks. A Sprint-specific tracker and next-landing arrow replace unrelated campaign guidance; the clock begins on movement, falls return to checkpoints for a three-second penalty without HP loss, and solo hub runs now show finish/failure results with retry. The hub chest stays reward-free while the campaign vault keeps its one-item/gold reward and exit. Personal-best time is now included in persisted global data.

Browser QA covered 100 seeds, two real level-1 jumps, raised checkpoint recovery, idle/start/timeout/finish/retry, hub and campaign chest contracts, co-op seed reconstruction, desktop/phone and all camera views, and previous-version save loading. See docs/design/TREASURE_SPRINT_REBUILD_2026-10-07.md. Human playtesting is still needed for timer pressure, repeated-run feel and co-op latency.

## [Codex | 2026-10-07] 2.133.0-dungeon-quality

Improved the Endless Dungeon / Prison Break roguelite with revision-7 new-run layouts. The three sections now have distinct refectory/cistern, lift-bay/watch-post and armory/infirmary spaces, seeded guard-room variants, matching cover and enemy packs, a Tier-2+ Watch Captain, and clearer optional-door art. The preparation screen explains the three-section escape and persistent gold; the compact in-run HUD shows room, next fight, side route, HP, progress and gold, while the objective arrow points to the next required encounter. Older checkpoint layouts, save slots, sparse chests, permanent economy, scarce healing and co-op ownership remain.

QA: 1,080 deterministic new layouts; 6,480 historical-layout hash checks; 43,200 safe spawn sockets; 60 real jumps; full three-section clear with chest/gold deduplication, health carry and tier unlock; pre-change save/gold/HP resume; co-op scaling and guest reward/checkpoint isolation; desktop/phone and three-camera art/HUD inspection. No SFX work. Human playtesting is needed to judge pacing, challenge and final visual quality. See docs/design/ENDLESS_DUNGEON_QUALITY_2026-10-07.md.

## [Codex | 2026-10-07] 2.134.0-dungeon-rafters

Fresh Prison Break runs now include a distinct optional five-jump cache room per section: broken rafters, pipe gantry and sealed catwalk. The side-route HUD and distant marker show where to go, and the one-time reward adds permanent dungeon gold plus a Tier-2+ class qualification seal. Revision-7 and older layouts remain available for existing saves. Tested 1,080 revision-8 plans, 108 real jumps, one-time claims, full three-section completion, legacy revision-7 traversal/resume, co-op health/reward/checkpoint ownership and bounded 11-room art. No SFX work. Human playtesting remains needed for difficulty, pacing and visual preference.

## [Codex | 2026-10-07] 2.135.0-dungeon-art

The optional Prison Break cache room now uses tapered piers instead of square support stacks, with section-specific platform tops, hanging supports and subtle warm landing edges. The underlying five-jump collision route is unchanged. Real-browser checks again passed 108 jumps and 18 one-time claims; 11-room art remains at 9-10 draw calls and below 24k triangles. A desktop view was inspected. Human feedback remains the final art and difficulty check.

## [Codex | 2026-10-07] 2.136.0-bestiary

Added a searchable 52-entry bestiary at the Waystation Sparring Room entrance and inside the hall. Cards use cropped screenshots of actual enemy models, including Prison Break foes; entries show specific campaign areas or special encounter locations, base HP/damage/speed/XP, attack style, element, attack tell and brief lore. Base values are marked as scaling with region, difficulty and co-op. The existing practice selector remains separate. Browser QA verified search/filters/navigation, all portrait requests, desktop and phone presentation and a previous-build save; no new save fields or SFX. Human portrait/art review remains welcome.

## [Codex | 2026-10-07] 2.137.0-waystation

The Waystation now has distinct flat-paved districts, street seals and a compass, new forecourt planting, reused detailed Briar trees and flowers, a framed challenge gallery, clearer campaign signage and stronger station facades. Brighter sanctuary lighting and fewer center lamps improve sightlines. The minimap marks the main gate, shops, training, challenges, Rift Hall and Waystone. Existing services, gates, tour, chess, upgrades and save behavior remain. Browser checks covered 24 interaction approaches, upgrade purchase/reload and clearance, 18 tour stops, desktop/mobile views and a 2.136.0 save. With all upgrades present, the art reports about 178k triangles and 120 draw calls. Final aesthetic judgment remains for Oliver's playtest; see docs/design/WAYSTATION_QUALITY_2026-10-07.md.

## [Codex | 2026-10-07] Shipped 2.138.0-dungeon-expansion

The Endless Dungeon / Prison Break roguelite now gives fresh runs 16 connected rooms per section instead of 11, including a new themed fight, longer required crossing, two-wave defense, optional elite and optional cache route. Existing prison enemies and bosses remain, with recognizable campaign foes added to ordinary packs. The three prison sections use clearer, brighter sandstone, aqua and lavender art. Missed jumps read as prison drops and recover from the last cleared room. Old runs retain their recorded layouts and checkpoint state; separate saves, permanent economy, two chests per section, scarce healing and co-op ownership continue. Pure and browser verification covered seeded layout compatibility, safe spawns, physical jumps, full escape, one-time rewards, 1.6x co-op health/guest isolation and a previous-build save resume. Human playtesting will determine final pacing and art quality. See docs/design/ENDLESS_DUNGEON_EXPANSION_2026-10-07.md.

## [Codex | 2026-10-07] Shipped 2.139.0-dungeon-objectives

Fresh Prison Break runs now have two distinct objectives within each section's expanded wing: break two ward crystals to stop reinforcements, then hold a marked yard circle while three enemy groups arrive. The ward sockets, charge circle and progress HUD expose what the player's actions change. Either living co-op player can hold the area; the host owns spawns and rewards. Unfinished encounters restart on resume; earlier layout revisions remain intact. Verified 1,080 deterministic plans, 9,720 unchanged historical plans, real melee ward damage, room and co-op state, complete three-section escape, a prior-build revision-9 save and rendered desktop/phone views. Art remains ten draw calls at roughly 41k triangles per section. Final encounter pacing and visual taste need Oliver's playtest. No SFX added. See docs/design/ENDLESS_DUNGEON_OBJECTIVES_2026-10-07.md.

## [Codex | 2026-10-07] Shipped 2.140.0-dungeon-pacing

A normal-speed browser walk exposed a bypass: the player could run past the first guard pack while it spawned and leave the objective behind. Fresh revision-11 Prison Break attempts now start mandatory fights on approach and seal six outgoing corridors with visible bars until their rooms clear. The objective states why a passage is blocked. Older layout revisions remain unchanged. Verified 1,080 deterministic new plans, 10,800 historical layout hashes, physical closed/open gate movement, three complete sections, revision-10 and revision-11 checkpoint resume, guest gate-state updates, and desktop/phone rendering. Human pacing and combat feel remain open. No SFX changes. See docs/design/ENDLESS_DUNGEON_PACING_2026-10-07.md.

## [Codex | 2026-10-08] v2.141.0 - complete enemy art and motion pass
Rebuilt and shipped 48 versioned standard/Frost/Prison Break enemy models, updated bestiary portraits, and generated anatomy-aware idle/move/attack/hit/death clips for all 50 skinned appearances including the two bespoke Colossi. Prison Break and Colossi now have move-specific boss poses; the Hydra bite follows an eased neck arc. Preserved gameplay/collisions/saves and earlier model assets. Roster budget, full animation browser audit, live Prison/Briar, 12-enemy phone rendering, Hydra motion, and previous-version save checks passed. Human feel/art review remains open.


## [Codex | 2026-10-08] v2.142.0 - enemy art and motion second pass
Refined all 48 versioned enemy models with brighter midtones, species-shaped beast faces and bodies, role-specific soldier and boss silhouettes, and material values compatible with game lighting. Updated idle and movement to plant resting feet and carry small weight shifts; named Prison Break and Colossus moves now have matching recoveries after their strikes. Rebuilt bestiary portraits and retained the 2.141 GLBs for rollback. All 50 skinned rigs loaded in browser with finite motion; 136 attack joins, live boss variants, 12-enemy phone rendering, previous-version save and Prison Break co-op checks passed. Final art and animation feel await Oliver playtesting; no SFX work.

## [Codex | 2026-10-08] Existing campaign route quality (SHIPPED v2.143.0)

- [x] Repaired six environmental/story contradictions and return errands in the existing full-scale Keep, Thunder Cliffs, Deep Ice Caves, Snowbound Peaks, Iron Halls and Shipwreck Shore maps. Preserved optional branches, previous quest flags and alternate NPC help.
- [x] Aligned objective arrows, journal text and pickup feedback with the direct routes; added visible winch/cart/boat responses and kept Snowbound's elevated shard floor solid when stood upon.
- [x] Passed level regressions, static gate, muted real-browser route and boat tests, two-player progression/lift test, pre-change save load and normal-camera screenshot review. Broader pacing and final art quality still require human playtesting; this is a first pass, not a completed whole-campaign redesign.

## [Codex | 2026-10-08] Frostfell waterworks spatial puzzle (SHIPPED v2.144.0)

- [x] Turned the existing Deep Ice Caves crossing from three nearby button pulls into a physical basin puzzle: pump raises a floating work platform, jump to its freeze valve, cross temporary ice, then open the far-bank drain for the permanent bridge.
- [x] Added a near-bank overflow reset for overpumping and previous partial saves frozen at a wrong height; retained IDs, Ellis/Hugo progression, the optional lower pipe puzzle and co-op authority.
- [x] Passed static gate, Ice Caves regression, real-browser jump/crossing/recovery, visual review, broader route regression and two-player state propagation. Difficulty and enjoyment remain for human playtest.

## [Codex | 2026-10-08] Live Ruined Keep escort defense (SHIPPED v2.145.0)

- [x] Made the three prisoners crossing Broken Walls individually vulnerable to targeted Legion melee attacks, with visible health bars, a clear retreat and safe retry on loss.
- [x] Directed later waves toward the moving group, kept the caster on the player, hid the spent bell prompt, and made the objective arrow follow the group only while the player is far away.
- [x] Preserved story flags and optional content. Passed static gate, story tests, solo attack/retry/completion browser tests, full existing Keep route browser test, and host/guest state and enemy-focus checks. Human playtesting is still needed to tune escort difficulty.
## [Codex | 2026-10-09] Lost Canyon freight climb (SHIPPED v2.146.0)

- [x] Replaced the optional HP-04 four-handle direction lock with a seven-jump scaffold climb in the existing full-scale Lost Canyon.
- [x] Linked the high brake to a loaded cart at the store door; it rolls on the visible rails and uncovers the same shard. Kept the main rescue, prior open flag, old saves, and host-shared gate with personal shard collection.
- [x] Passed story unit and static gate, real-browser movement/miss/recovery, full level route, co-op, checkpoint retry, five-shard progression, prior-save reload, and shoulder-camera before/after review. Parkour difficulty and enjoyment await Oliver's playtest.

## [Codex | 2026-10-10] Thunder Cliffs tide crossing and shorter hunt discovery (v2.147.0)

- [x] Replaced the optional SC-05 three-stone order lock with a tide-timed rock crossing and far-side release in the existing full-size level. Included visible phases, safe rest, surge danger and missed-jump recovery.
- [x] Preserved the tc.tide.open story state, shard, main hydra route, co-op sharing and old-save progress. Shortened automatic hunt discovery from a large reading panel to a toast; tracker, journal and kill quests remain.
- [x] Passed static gate, story unit, physical route, full Thunder waypoints, race, checkpoint, co-op, prior-save and hunt-discovery browser checks. Shoulder-camera visuals reviewed. Human playtest remains for timing, challenge and feel.

## [Codex | 2026-10-10] Co-op attack ownership (SHIPPED v2.148.0)

- [x] Guest attacks now carry their own class/passive/weapon context; host-owned enemy HP, status reactions, kills and receipts no longer borrow the host's class. Guest mirrors no longer apply their own status damage.
- [x] Accepted guest Mage, Warrior, Ranger, Reaper, companion and projectile hits passed two-browser packet QA. Warded hits refund basic mana/HP costs and do not apply the Mage's extra status.
- [x] Class/PvP, healing, kill-reward and Thunder Cliffs co-op regressions, prior-save reload and static gate passed. Remote-network timing and class balance still need human playtesting.

## [Codex | 2026-10-10] Great Furnace Cinder rescue (SHIPPED v2.150.0)

- [x] Replaced the optional captive-Cinder three-control sequence with a visible heat-feed shutdown, cage-guard fight and final lock release. The pipe and cage respond to each step; the lock explains why it is blocked.
- [x] Kept the Cinder reward, main Furnace route, co-op sharing, boss-entry banking and old completed saves. The cage clue remains in the journal but clears from the reading panel when combat begins.
- [x] Static/story tests, full route, checkpoint, natural guard movement, two-player authority, prior-save loading and shoulder-camera review passed. Fight feel and visual taste remain for Oliver's playtest. See docs/design/GREAT_FURNACE_CINDER_RESCUE_2026-10-10.md.

## [Codex | 2026-10-10] Great Furnace cooling-box gantry (SHIPPED v2.151.0)

- [x] Replaced the optional triangle-square-circle cache buttons with four moving counterweight decks east of the cooled waterworks. A lower grate and return steps make missed jumps recoverable.
- [x] Moved the cooling box to a solid upper landing with a clear interaction lane, sliding lid and the same personal ED-04 shard. The plate gives a short clue; old partial and completed-box saves remain usable.
- [x] Passed static/story tests, full Furnace route, physical jump/miss/recovery and under-landing exploit checks, chest collision, checkpoint banking, host/guest state and personal shard collection, prior-save reload and normal-camera visual review. Oliver's playtest is still needed for difficulty, route readability and art quality. See docs/design/GREAT_FURNACE_COUNTERWEIGHT_2026-10-10.md.

## [Codex | 2026-10-10] Sky Library hidden display reflector (SHIPPED v2.152.0)

- [x] Replaced the optional three-mark sequence with a reflector the player grips and slides along a rail. Its beam sweeps across the sealed wall; holding it on the sword seal opens the display and exposes the same SP-04 shard.
- [x] Kept the main route, shelf and archive branches, existing open-state flag and personal shard collection. Co-op guests can operate the host-owned reflector; old partial and completed-display saves reload correctly.
- [x] Passed static/story checks, full Sky Library route, physical overshoot/recovery, checkpoint banking, two-player authority, prior-state reload and normal-camera review. Oliver's playtest is still needed for clarity, challenge and art quality. See docs/design/SKY_LIBRARY_REFLECTOR_2026-10-10.md.
## [Codex | 2026-10-10] Homefields watchtower warning bell (SHIPPED v2.153.0)

- [x] Replaced the optional sun-water-wheat press order with a watchtower warning bell, sequential Legion patrols and an elite key-carrying captain.
- [x] Preserved the same 180-gold chest, durable completion flag, main route, older saves and shared co-op progression. The alarm resumes at the tower after reload, and the roof approach stays clear.
- [x] Passed static/story tests, physical stair climb, real interaction prompts, natural enemy approach and attack, two-page co-op damage and reward QA, old partial/completed save reload, neighboring granary and journal checks. Oliver should judge challenge and art in normal play.

## [Codex | 2026-10-10] Black Woods split-tree root trail (SHIPPED v2.154.0)

- [x] Replaced the optional bird-deer-wolf stone presses with a track-led, six-perch root climb and a high binding that opens the lower BR-04 hollow.
- [x] Kept the main signal route, Beth rescue, shared opening, personal shard, checkpoint and prior-save behavior. The root art is merged into four material batches and appears in both 3D renderers, with a voxel fallback.
- [x] Passed static/story tests, full Black Woods routes, physical climb and miss/retry, ordinary interaction, co-op guest release, old partial/completed save reload, Beth regressions and normal/shoulder camera review. Human playtesting remains for challenge and presentation. See docs/design/BLACK_WOODS_TRACK_ROUTE_2026-10-10.md.

## [Codex | 2026-10-10] Shipwreck Shore ballista chest (SHIPPED v2.155.0)

- [x] Replaced the optional Lantern Wreck number-entry chest with a ship ballista on Rose Wreck. The player aims across the gap, sees the bolt miss or break a visible clasp, then returns to claim Stormshot from the opened chest.
- [x] Kept the chest state and reward IDs, main boat and voyage, old partial and completed saves, and host-owned co-op progression. The quest tracker remains active until the reward is collected. Removed the old numbered pads and floating labels.
- [x] Static/story tests and muted-browser checks passed for aim and retry, physical return, full shore route, prior saves, and a two-player host/guest reward flow. Oliver should judge aiming challenge and visual quality in normal play. No custom SFX work. See docs/design/SHIPWRECK_BALLISTA_2026-10-10.md.

## [Codex | 2026-10-10] Co-op skill-effect parity (SHIPPED v2.156.0)

- [x] Guest skill stuns, slows, pulls, lifts, marks and taunts now affect host-owned enemies, including pet-origin Roar; timers mirror back to the party. Soul Tether and Conduit link host enemies rather than only guest copies.
- [x] Death's Door and Final Curse resolve on the host even if the guest stops updating. Execution uses the host's current enemy HP and the shared kill result.
- [x] Muted two-page browser QA passed 28 focused cases, plus existing co-op hit, healing, PvP control and kill-reward regressions, prior-save reload and inline syntax. Real-network timing and play feel still need a human co-op session. See docs/design/COOP_SKILL_EFFECTS_2026-10-10.md.

## [Codex | 2026-10-10] Winding Cliffs cargo chest (SHIPPED v2.157.0)

- [x] Replaced the optional three-number lock with six uneven cliff brackets, a high cable release and cargo that visibly rises from the chest on the lower trail.
- [x] Kept the freight bridge, Skip's route, both shards, the original chest reward and old completion flags. Old partial numeric inputs no longer control the new route.
- [x] Muted browser checks passed the full level route, physical climb and missed-jump recovery, normal-camera before/after views, once-only chest, old partial/completed save reloads and two-player guest release. Human playtesting remains for difficulty and visual quality. See docs/design/HOLLOW_CLIFFS_CARGO_RELEASE_2026-10-10.md.
## [Codex | 2026-10-10] Great Furnace worker escort (SHIPPED v2.158.0)

- [x] Replaced the mandatory ordered work/shelter-bell input with a visible three-worker evacuation along the foundry floor. Players call the workers, guard their health through three timed attacks, and reach the shelter; failure resets the encounter for a bell retry. The quiet brake route reduces each attack wave.
- [x] Kept the existing evacuation completion flag, later furnace route and old-save behavior. Host-owned escort positions, health and completion mirror to the co-op guest; the main arrow follows the workers.
- [x] Muted browser QA covered normal-camera movement and health bars, walkable route samples, damage/failure/retry/success, full level and checkpoint regressions, old partial/completed saves, and two-page co-op sync. Human playtesting remains for pacing and challenge. See docs/design/GREAT_FURNACE_WORKER_ESCORT_2026-10-10.md.

## [Codex | 2026-10-10] Winding Cliffs bridge and lookout (SHIPPED v2.161.0)

- [x] The seven-weight freight puzzle lights its plate marks and lowers a hinged bridge visibly. An older open bridge starts fully lowered.
- [x] A named Cliff warden replaces one lookout shielder, with a marked dodgeable cleave and recovery window. The existing upper rope bypass remains.
- [x] Muted browser set-piece, full physical route, two-page co-op state, checkpoint, old-save, story unit and static checks passed. Oliver's playtest still decides combat challenge, pacing and visual appeal.

## [Codex | 2026-10-10] Lost Canyon signal pressure (SHIPPED v2.162.0)

- [x] The alarm cable now has a collision-backed scaffold climb with real jump gaps and a recoverable fall into the yard. Signal posts and the winch change color when the alarm is active or cut.
- [x] Freeing a cage before the cable is cut calls host-owned patrol pairs near the party in the holding yard. They chase and can damage the player. Further pairs answer after a respite, with at most four live signal guards; cutting the cable stops new calls. Cutting first keeps the quiet route.
- [x] Existing rescue, shard, checkpoint and save IDs remain. Static/story tests and muted browser checks passed for the full route, real climb and miss/retry, guard damage and repeat waves, old saves, checkpoint, and two-page co-op. Oliver's playtest is still needed for combat pacing, climb challenge and visual appeal. No custom SFX work. See docs/design/LOST_CANYON_SIGNAL_PRESSURE_2026-10-10.md.

## [Codex | 2026-10-10] Campaign foot-soldier first-swing reach (SHIPPED v2.163.0)

- [x] Ordinary campaign walkers and watch sentinels use a small, consistent reach for starting and landing their telegraphed melee. The first swing now hits a stationary target when not dodged; attack timing and damage are unchanged. Trial, side-mode and boss tuning are unchanged.
- [x] Co-op snapshots mirror the reach. The Lost Canyon opening alarm pair has a fixed guard role, avoiding random exploder/flanker behavior at the rescue cage.
- [x] Static and three repeated muted-browser first-hit/dodge/cover/trial tests passed, as did existing melee sync, campaign pursuit, Briar roles and Lost Canyon alarm/co-op tests. The broad natural-combat sweep still fails its separate Lost Canyon Galewisp sample; investigate its under-platform test spot or flyer behavior separately. Oliver's playtest must judge combat pressure. See docs/design/CAMPAIGN_MELEE_REACH_2026-10-10.md.

## [Codex | 2026-10-10] Galewisp cover and dive (SHIPPED v2.164.0)

- [x] In the campaign, the Galewisp waits at a raised platform edge while its target shelters beneath it, and it does not begin a strike where its body would be lifted by the platform.
- [x] In open ground its warned dive reaches contact height; the first strike connects against a stationary player and a timed dodge avoids it. The generic role roll no longer turns Galewisps into self-destructing exploders. Other flyers and trial tuning are unchanged.
- [x] A fixed-slice browser cover/hit/dodge check passed 20 repeated runs. Static gate, Lost Canyon route/climb/checkpoint/old-save/co-op, campaign pursuit, Briar roles and enemy navigation checks passed. The broad natural-combat test's under-bracket coordinate remains cover, so a hit is not expected there. Human playtesting remains for combat feel. See docs/design/GALEWISP_COVER_DIVE_2026-10-10.md.

## [Codex | 2026-10-10] Ruined Keep arrow-post sightline (SHIPPED v2.165.0)

- [x] The eastern fortress wall now stops below the upper arrow-post floor and reads as its ground-level support. The central ground passage and western wall remain intact; the platform no longer contains a wall that blocks its own caster's shot.
- [x] A three-run muted browser test verified the ground barrier and cover, open upper sightline, projectile release and player damage. Normal-camera art, full Broken Walls route, checkpoint reload, co-op state, escort defense, content unit and static gate checks passed. Human playtesting remains for encounter feel and visual polish. See docs/design/RUINED_KEEP_ARROW_POST_SIGHTLINE_2026-10-10.md.

## [Codex | 2026-10-11] Winding Cliffs freight cart (SHIPPED v2.166.0)

- [x] The required bridge now uses a loaded cart rolling along the left siding to a sinking, lit floor plate, followed by the far winch. The 2/3/5 weight buttons and wrong-brake choice are no longer in the world. A premature winch press explains the missing load.
- [x] The old `hp.weight.open` readiness flag remains as a save alias; old partial/ready/completed saves load correctly. The main bridge, lookout branches, optional cargo chest, rewards and shards retain their IDs.
- [x] Muted browser checks passed normal E interactions, moving render/collider, full physical level route, bridge set piece, combat/quiet branches, guest-owned co-op push/winch, checkpoint, old saves and guidance. Story and dialogue-logic checks passed. Human playtesting remains for puzzle feel and visual quality. See docs/design/WINDING_CLIFFS_FREIGHT_CART_2026-10-11.md. No custom SFX work.

## [Codex | 2026-10-11] Long Ascent catches and scenery loader (SHIPPED v2.167.0)

- [x] Lower and upper catches retract collision-backed iron grilles on the next spiral flights; old completed flags keep the matching gate open. A brief overview glance and updated journal copy explain the local result.
- [x] The Long Ascent overview and shaft support placement no longer routinely hide the hero at the northern gates. Six Castle Duskmoor and Sunspire scene wrappers share the loaded detailed-art module instead of falling back to generic voxels.
- [x] Static/unit and muted browser checks passed both gate interactions and traversal, old partial save, full Long Ascent route, combat, checkpoint, co-op and six-scene art integration. Human playtesting remains for feel and art. The broader campaign quality backlog stays active. See docs/design/LONG_ASCENT_STAIR_CATCHES_2026-10-11.md. No custom SFX work.
## [Codex | 2026-10-11] Campaign puzzles — Sky Library shelf route shipped in v2.168.0

The optional SP-03 branch now unfolds as a visible two-crank bookshelf crossing with six varied jumps and lower catch shelves. Simon, quest tracking and on-screen feedback were updated; old completed saves and co-op stages are preserved. Muted browser route, fall/recovery, main-route, save-state and co-op checks passed. Human playtest remains open.

## [Codex | 2026-10-11] Deep Ice Caves side spill (v2.169.0)

- [x] Replaced the optional FF-04 lower-channel switch combination with five service ledges and a visible hanging-plug release. The side bridge freezes after water reaches the chiller; the main floating-platform crossing remains separate.
- [x] Kept completed/partial save compatibility and co-op authority, made the tracker finish only on shard collection, and verified normal-camera visibility after moving the control aside.
- [x] Muted browser route, miss/recovery, old-state, checkpoint, physical main crossing, full cave and two-page co-op checks passed alongside static/story checks. Human playtesting remains for feel and visual polish. No custom SFX work. See docs/design/DEEP_ICE_SIDE_SPILL_2026-10-11.md.

## [Codex | 2026-10-11] Homefields granary route (v2.170.0)

- [x] Replaced the optional three-weight combination with a loft hopper, lower aimable trough, visible grain flow and pulley basket that opens the same store room. Hopper-first spills visibly without trapping the player.
- [x] Kept the existing reward and save IDs, corrected the far-camera roof obstruction, and moved journal updates clear of simultaneous chest reveals and the minimap.
- [x] Muted browser route/height/collision, save, two-page co-op and story checks passed. Human playtesting remains for challenge, art and readability. This is one optional puzzle, not a full Homefields redesign. See docs/design/HOMEFIELDS_GRANARY_CHUTE_2026-10-11.md. No custom SFX work.

## [Codex | 2026-10-11] Ruined Keep lower works press crossing (v2.173.0)

- [x] Retired both optional weight combinations and latch; replaced them with three staggered, visible presses and a reachable emergency brake.
- [x] Kept `kd.deep.open`, RK-03, Sly, the main lift, drain, other rewards, co-op authority and old completed saves. Old partial weights do not solve the new route.
- [x] Muted browser visual, normal-movement crossing, hit/retry, gate/shard, full route, checkpoint, co-op and legacy-save checks passed with static/story checks. Human playtest remains for difficulty and art; the wider level-design backlog is still active. No custom SFX work. See docs/design/RUINED_KEEP_LOWER_WORKS_2026-10-11.md.

## [Codex | 2026-10-11] Lost Canyon north rescue crossing (v2.174.0)

- [x] The north prisoners now cross a supported evacuation lane with individual health, two live pursuer ambushes, failure/retry and co-op host authority. Cutting the signal cable first makes each wave smaller; the sheltered south release remains quick.
- [x] Preserved `lc.north` as safe-at-shelter completion, old saves, Ruth's reward, alarm patrols, all five Hollow Pass shards and the main route. Distinct civilian models and two on-screen health bars make the escort legible.
- [x] Static checks plus muted browser failure/retry, both ambush hits, quiet/loud counts, full route, old-save reload and two-client sync passed. Oliver's playtest remains for pacing, difficulty and art. The campaign-wide quality pass remains active. No custom SFX work. See docs/design/LOST_CANYON_NORTH_CROSSING_2026-10-11.md.

## [Codex | 2026-10-11] Shipwreck Shore cargo release (v2.176.0)

- [x] Replaced three nearby number-weight toggles with a swinging cargo cage, marked brace and timed release. An early pull is recoverable; a correct pull opens the existing lower hatch and timber ramp to SC-01.
- [x] Kept sc.hull.open, old completed saves, main boat/voyage story and rewards. Old partial weight values no longer shortcut the hatch.
- [x] Muted browser normal-camera, E-key, full shore, voyage, checkpoint, legacy-save and guest-operated co-op checks passed with static/story tests. Human playtesting remains for timing, clarity and art; the campaign-wide quality effort is still open. No custom SFX work. See docs/design/SHIPWRECK_HULL_CARGO_RELEASE_2026-10-11.md.

## [Codex | 2026-10-12] Campaign scene detail and playtest readiness (v2.182.0)

- [x] Shared scenery upgrades across all eight campaign destinations: 13 world-scaled surface finishes, existing nature trees, brighter daylight/fill lighting, coastal shadows/bevels and more detailed pillars, forge grilles and palace/castle windows. No per-prop textures or added decal layers.
- [x] Fixed two NPC/terrain overlaps, coastal overhead obstructions and scene-introduction readability/stale text. Supporting floors remain visible and first-person walls stay solid.
- [x] Muted browser: 24 scenes in three cameras, 32 NPC placement checks, fresh creator/tutorial, pre-change save, 24 checkpoint restores, earned progress, main-route checks, Thunder Cliffs movement, local two-client sharing, solid-wall pixels and renderer fallbacks. Relevant static/content tests passed. See docs/design/CAMPAIGN_PLAYTEST_READINESS_2026-10-12.md.
- [ ] Human first-session playtest, public-network co-op and slower-device performance assessment. These tests establish functional readiness of the changed build, not that every asset or level is perfected. No custom SFX work.

## [Codex | 2026-10-12] Campaign encounter footing and healing clarity (v2.183.0)

- [x] Corrected unsupported/clipped campaign spawn points and kept repeating patrols on those same valid floors; all 206 inspected ground enemies in the 16 halves pass support/clearance checks.
- [x] Moved 20 misplaced rest sites onto clear nearby footing. Added eight regional styles, a visible charge arc and short local healing/status hints. Verified all 57 sites and every unlocked finite healing budget.
- [x] Connected Thunder Cliffs' lower lift dock to its approach, made the Lost Canyon cave cache accessible, fixed two missing-color scenery definitions that could interrupt rendering, and corrected outdated campaign/progress tips.
- [x] Passed combat in every half, 39 patrol refills, 134 coastal route waypoints, real E interactions, fresh/older saves, 24 checkpoints, local two-client quest synchronization and 24 scene renders in three camera modes. Human feel, real-network and low-end-device checks remain open.


## [Codex | 2026-10-12] Chest reference redesign, v2.184.0

Implemented all five shared rarity chests using brown timber, curved plank lids, riveted metal frames, true interiors, gemstone settings and tier-specific ornament: patinated leafwork, silver/sapphire fittings, violet banners/crystals, then gold sunburst/lion-like bosses/burgundy cloth/crown fins. Geometry is cached and merged: 7,216-11,763 triangles and 8-13 material meshes per chest; bodies and lids remain separate for opening and mimic breathing. Existing rarity scales, reward odds, locations and personal claims are unchanged. Title > Dev previews now links to a phone-friendly model workshop with rotate/zoom, all five tiers, opening and mimic views. User reference and two validation screenshots are preserved in the repository.

Muted real-browser checks passed every tier closed/open, finite geometry/bounds, shared caches, ground contact, opening/mimic/saved-open state, three camera modes, three campaign lighting samples, low detail, renderer fallback, desktop/phone/E/reduced-motion reveal, one item and duplicate/overflow handling, dungeon checkpoint and old campaign save, and local two-client reward/reconnect checks. Existing chest probability tests passed all 200,000 interval samples. Evidence: docs/art-validation/chest-craft-2026-10-12.json. These are implementation/visual checks; user aesthetic acceptance and physical network co-op are not claimed. No custom SFX work.


## [Codex | 2026-10-12] Campaign object detail and interaction correctness, v2.185.0

Implemented 62 crafted clue/pickup props in all 16 campaign halves with 20 reusable models plus two supports. Corrected 17 unsupported, buried or obstructed placements. Solid-wall reach now applies both to local prompts and host story authority; coastal wall collisions match drawn height. Readables remain after reading; physical items disappear from persistent/shared pickup state. Fixed two misleading earned-progress journal messages, wind-caption placement and Shipwreck Shore cargo/chain obscuring the rudder pickup view.

Verified all mapped props, 18 pickup/save/deduplication flows, 238 state-appropriate interaction approaches, older save, 24 campaign checkpoints, 184 coastal movement waypoints, 12 guidance checks, 11 cooperative route checks and seven new cooperative clue/pickup checks. Representative normal-camera frames inspected in each half; selected evidence saved. See docs/design/CAMPAIGN_OBJECTS_AND_INTERACTION_2026-10-12.md and docs/art-validation/campaign-objects-2026-10-12.json. Co-op uses local browser packet relays, not public-network testing. Human feel, aesthetic acceptance and slower-device performance remain open; the broader campaign improvement request is not closed. No custom SFX. Unrelated companion3d.js and articulated-rigs.json edits excluded.


## [Codex | 2026-10-12] Full campaign environment shortlist implemented — v2.186.0

All nine approved environmental model families now have appropriate upgrades across all eight campaign regions. Added a 59-model reusable procedural library, fitted kit replacements and 678 authored components across 24 campaign scene snapshots, including cottages/mill/barn, cliffs/caves, bridges/cages, rescue lift, laboratory, furnace/presses, wrecks/crane/ballista, palace fountain/mirrors/library, and castle gate/stair/lift/throne surroundings. Retained good mature trees, working ship, and existing detailed machinery where appropriate. Four standalone library variants (door, scaffold, perch, shelf) are not blindly inserted; their campaign roles use integrated cottage detail and fitted improvements to existing route structures.

Geometry is cached, merged, instanced and distance culled. Moving parts follow the existing gameplay state; story, loot, saves and route collisions remain intact. Title > Dev previews > Campaign environment opens the model workshop. Verified 24 campaign scenes, 59 workshop models, 12 mechanism assertions, unchanged imported-kit bounds, 238 reachable interactions at the appropriate puzzle state, prop footing, 24 checkpoints, pre-change save, seven local co-op clue/pickup checks, and 184 coastal waypoints. Visual review corrected duplicate furnace bodies, dark lantern casings, canopy/camera obstructions, rock artifacts and workshop phone framing. See docs/design/CAMPAIGN_CRAFT_IMPLEMENTATION_2026-10-12.md and docs/art-validation/campaign-craft-2026-10-12.json. Human aesthetic acceptance and low-end/public-network testing remain open. Broader campaign improvement goal remains open. No custom SFX work. Excludes unrelated companion3d.js/articulated-rigs.json edits.


## [Codex | 2026-10-12] Campaign geography, materials and blueprints — v2.187.0

Implemented U-GEO-20261012 and follow-ups B/C/D: purposeful terrain/boundaries across all eight campaign regions, connected Keep courts/dungeons, Sunspire garden axis and library rooms, and contextual recovery on ordinary ground. All 24 scene bounds retain their previous scale. Deliberate mill/lift/shelf/lava/moat gaps and route alternatives remain. Seven Keep/Sunspire route connections were physically checked; moved the records bookshelf out of its walking lane. Shared 512px painted surfaces add floor/wall definition without tessellation; large walls use textured relief rather than grids of tiny brick meshes.

Title > Dev previews > Campaign blueprints opens sixteen interactive plans with previous/updated footprints, actual routes, height slices/profiles, real objective markers and authored branch purposes. The latest request arrived mid-build: plans review this pass before publication; subsequent layout changes begin with blueprint updates. Correctly mark Thunder's lift and the library records as optional.

Validated 123 geography assertions, 238 state-appropriate interaction approaches, 24 scene renders, 24 checkpoint restores, pre-change save, twelve mechanism behaviors, palace alternative routes, prison repeated lift travel, seven local co-op pickup/clue assertions, targeted movement/climbs and 55 desktop/phone blueprint checks. Repaired the old Thunder route-only test fixture so a legitimate rank-up choice no longer stalls its movement; race/hydra traversal passes. Scope/results: docs/design/CAMPAIGN_GEOGRAPHY_2026-10-12.md and docs/art-validation/campaign-geography-2026-10-12.json. Human pacing/aesthetic acceptance and slower-device/public-network tests remain open. No custom SFX work. General campaign quality objective remains open. Unrelated companion3d.js/articulated-rigs.json changes excluded.


## [Codex | 2026-10-12] Geography release verified live

Commit 849622db pushed to main. Cloudflare Pages succeeded. Fresh production browser confirmed v2.187.0, the actual title > Dev previews > Campaign blueprints link, all sixteen plans and the updated Keep geometry/render with no page or WebGL errors. Live: https://bladefall.pages.dev/design/campaign-geography/ . Detailed production evidence added to the geography QA report.


## [Codex | 2026-10-12] Briar player journey — v2.188.0

Implemented the first region of the approved sequential campaign finishing pass. Live Homefields/Black Woods retain their large bounds, optional granary/orchard/canopy/root routes, rewards and existing detailed assets. Joined trails and nine destination boards clarify navigation. The mill now uses a movable grain crate and pressure plate, with a visible sluice, interrupted water, jammed wheel and lowering bridge. One co-op operator owns the crate; reset/disconnect and old partial/completed states remain safe. Mara activates the escape task on delivery. Two signal defenders now occupy their intended ground storey, and superseded mill notices clear from the overlay without deleting journal entries.

Validation passed: 20 main-route assertions across 69 physical movement waypoints to the Brute checkpoint; seven existing optional-route/combat regressions; seven two-client co-op checks; four saves created by the v2.187 main HTML preserving gold, character/class XP, equipment and name; uncut normal-camera mill interaction with mistake/recovery; actual attacks by both corrected ground guards; 55 desktop/phone blueprint checks; story, authority, Briar and syntax tests. Navigation fixtures stun enemies; combat probes are separate. Co-op transport is a local relay. Human pacing/art judgment, real-network behavior and low-end performance remain open.

See docs/design/BRIAR_JOURNEY_2026-10-12.md and docs/art-validation/briar-journey-2026-10-12.json. The broader campaign pass is still in progress; Hollow Cliffs is next. No custom SFX work. Unrelated companion3d.js and articulated-rigs.json edits are excluded.


## [Codex | 2026-10-12] Briar release verified live

Commit fc785605 pushed to main. Fresh production browser confirmed v2.188.0, the title > Dev previews > Campaign blueprints link, all sixteen updated plans, the mill plate marker, full-sized Homefields, the new rendered mill and correct completed bridge collision. Detailed, world-fallback and voxel rendering retain the appropriate puzzle props with no page/WebGL errors. Production results are recorded in docs/art-validation/briar-journey-2026-10-12.json.


## [Codex | 2026-10-12] HUD comparison previews — v2.189.0

Built three isolated choices: Classic Compact (familiar corners), Adventure Focus (map and objective together), and Combat Focus (health/mana with skills). Access: title > Dev Previews > HUD designs, or /design/hud-preview/. Real Briar scenery and existing icon art, five illustrative states (exploration, combat, reading, co-op, beginner), actual current-HUD comparison, desktop/laptop framing, full-size phone panning and fullscreen. Clickable skill cooldowns and clue dismissal/reopening demonstrate behavior. Optional gear/gold stays available. The preview never loads the game or reads/writes saved characters and settings.

Verified 60 layout/state/detail combinations without intersecting primary panels or escaped bounds; assets, cooldowns, clue controls, deep links, comparison, fullscreen and phone overflow checks pass. Visual inspection covered A/B/C and phone. An actual v2.188-generated save retains character/class XP, gold, equipment, name and story flag after loading v2.189. Main-game changes are only version, preview-menu wording, and its link. Report: docs/art-validation/hud-previews-2026-10-12.json; source/plan: docs/requirements/USER_SOURCE_2026-10-12_HUD_PREVIEWS.md. A fixture correction was needed to persist the story flag through the authoritative campaign save object.

Status: previews ready for choice; no new gameplay HUD applied. Selection and any combined layout remain for Oliver. The approved sequential campaign pass remains open with Hollow Cliffs next. Unrelated companion3d.js/articulated-rigs.json edits excluded.


## [Codex | 2026-10-12] HUD preview readability — v2.189.1

Before delivery, enlarged health/mana numbers and adjusted companion spacing in A/B. Rechecked all 60 preview combinations, phone fit/full-size, fullscreen, and interactive controls. The gameplay HUD remains unchanged. Final publication and selection are tracked with the same HUD preview report.

## [Codex | 2026-10-12] v2.189.2 — Clear bag capacity in HUD previews

- Added a labeled bag icon/count and readable free, nearly-full and full warnings across all three isolated HUD layouts.
- Full state says new gear auto-sells; sample pickups identify the sold item and gold, while the final free slot still keeps its item.
- Added bag-state/pickup controls, B/click explanation and phone-safe layout. Verified 54 combinations, six help layouts and pickup transitions in a real browser; fixed a laptop overlap.
- Preview only. Live gameplay HUD, save logic and item collection/sale behavior are unchanged. Main HTML differs only in VERSION3D. Evidence: docs/art-validation/hud-bag-preview-2026-10-12.json.

## [Codex | 2026-10-12] Queued next after HUD — earned class skin rework

User reports clipping and insufficient visual quality across the unlockable class skins. After HUD completion, audit and substantially improve every class's earned tiers: shapes, materials, palettes, distinctive embellishments and full-motion clearance with gear/capes. Retain unlock/save/Stylist/co-op contracts. This is queued work, not shipped art. Source and acceptance: docs/requirements/USER_SOURCE_2026-10-12_CLASS_SKIN_REWORK.md.


## [Codex | 2026-10-12] Adventure HUD applied — v2.190.0

U-HUD-ADVENTURE-20261012 implemented: compact upper-left health/mana and companion, upper-right map/next objective, bottom-center skills/character XP/class rank, persistent bottom-left bag capacity and Auto-sell ON/OFF, plus queued equipment comparisons above the bag. Notes use the approved paper appearance and remain readable until dismissed. Short screens defer loot while reading; card position follows the bag's actual height. Optional tasks are collapsed initially but remain available in the tracker/journal.

Auto-sell is a saved explicit preference, default OFF for new and legacy profiles. OFF immediately bags equipment only when a slot exists; a full bag leaves ground gear untouched and chests unopened. ON sells new equipment, including chest gear, with clear sale feedback. Quest items stay separate. Comparison cards never grant or sell an item, show stat gains/losses and equipment restrictions, and can be reopened using Loot. Existing prison currency handling remains in its own grant path.

Mana badges sit at each skill's upper-left and respond to passive cost changes. Shared prompts now use current keyboard/controller mappings (including secondary-only and unbound states), covering hotbar, bag, journal, interaction, travel, tutorial/confirmation and chest skip controls. Fixed the objective-panel journal button's camera-input obstruction. Original concept pages are marked as an archive rather than claiming the live HUD is unchanged.

Validation: thirteen inventory/binding browser assertions, actual collision pickup preservation/collection, unopened/full chest then exactly-once grant and explicit sale, saved preference/rebinding reload, mana-cost rendering for all seventeen classes including the Mage health-dependent reduction, real Settings rebinding and class confirmation/cancel, paper/loot queuing, companion rendering, 1440x900, 1280x720, 1024x768 and 390x844 layouts. A v2.189.2-created save preserves name, 654 gold, character level 8 / XP 77, Warrior rank 7 / XP 123, rare armor and completed tutorial; auto-sell defaults OFF. Syntax, journal queue and story-authority checks passed. Evidence: docs/art-validation/adventure-hud-2026-10-12.json and three screenshots. Physical controller and physical phone testing remain open; screenshots use an isolated local fixture, not a human gameplay verdict.

Next authorized task: improve all earned class skins (U-CLASS-SKINS-20261012). Not started in this HUD pass. Campaign finishing still open. Unrelated companion3d.js and articulated-rigs.json changes excluded.


## [Codex | 2026-10-12] Earned class wardrobe complete locally — v2.191.0

U-CLASS-SKINS-20261012: rebuilt all 34 earned appearances across 17 classes. Default appearances, rank 5/10 gates, Stylist-only equipping, per-class saved selection and cosmetic-only stats remain. Fitted armor now follows the appropriate torso, arm, leg and head bones from bind-pose matrices. Added shaped layered plates, veined leaves, curved horns, embroidered fabric, metal inlay and class-specific ornaments; separate broad armor and trim palettes preserve color variety. Mage retains orbiting stars; Paladin stays ivory/light gold. Batched detail costs at most 5,576 extra triangles and 36 meshes per outfit, with no added lights.

The real-model wardrobe is at /3d/class-skins.html, linked first in title > Dev Previews and from the Stylist. Compare Default / Rank 5 / Rank 10, focus an outfit, rotate/zoom, try animations, weapons and capes, switch lighting or freeze ornaments. The gallery does not load or change character saves. Actual in-game preview testing caught and fixed cloned emissive-color metadata turning Stylist bodies black; default material/pad restoration was also verified.

Verification: 51 class/tier combinations, 13 sampled animations each (3,978 frames), 129 state/Stylist checks, 51 simulated-peer render checks, old-save compatibility, bag/Stylist visual inspection, and 390px responsive gallery verification. Evidence and explicit limitations: docs/art-validation/class-wardrobe-2026-10-12/summary.json. No live second-device network or physical phone session; representative weapon/cape views are not an exhaustive no-clipping guarantee. Visual acceptance by Oliver remains open. This completes the skin implementation pass, not the outstanding campaign finishing work. Unrelated companion3d.js and articulated-rigs.json changes are excluded. Commit/deployment verification follows.


## [Codex | 2026-10-12] Class wardrobe verified live

Implementation commit 40a99823 is on main. Cloudflare Pages reports success. A fresh production browser confirms v2.191.0-class-wardrobe; title > Dev Previews > Class wardrobe reaches the live gallery. All 17 class buttons, three real model previews and icon images load without browser errors. Preview: https://bladefall.pages.dev/3d/class-skins.html. Completed local fixture pages were removed; only their reusable builder/check scripts are committed. The gallery is ready for Oliver's visual review. Broader campaign finishing remains open.


## [Codex | 2026-10-12] Tutorial and HUD guidance refreshed — v2.192.0

U-TUTORIAL-HUD-20261012 implemented. The beginner guide now explains the current Adventure HUD, explicit Auto-sell OFF/ON, protected full bags, pickup comparisons, persistent paper clues, skill mana/cooldowns, player stats versus class ranks, navigation and menus that leave combat running. Help and the Waystation tour reflect the Forge, Stylist rank 5/10 looks, bestiary and separate dungeon progression. Prompts follow current keyboard/controller bindings.

Replaced the old center-pointing arrows with a persistent measured SVG layer: highlighted target outlines, fine rounded leaders routed to the outside edge, compact movable cards, viewport bounds and automatic menu hiding/resume. First-skill practice resumes any unfinished HUD tips instead of discarding them; redundant legacy notices wait behind the guide. Four safe control lessons remain action-gated; later HUD tips are optional and nonblocking. A jump must land before the next lesson, including short-hop retries.

Real character creation exposed the beginner rear-wall spawn pushing the camera into the character's head. Beginner trials now start at the empty entry-room center with a matching recovery/follow point. Earned-trial placement and difficulty are unchanged.

Verification: keyboard and actual left/right mouse controls; safe practice and active-world information tips; short/held jumps; menu hide/resume; first-skill interruption/resume; rebound keys; simulated Xbox/PlayStation labels and guide buttons; all three starters rank 2 after three kills; six-kill exit and saved completion; pre-change save compatibility; real title/creator/start flow; 36 HUD steps across 1280×720, 820×700, 390×844 and 844×390 with cards within the viewport and clear of their targets. Both chase cameras have full initial clearance for all three starters. Syntax, journal-notice and story-authority checks passed. Evidence: docs/art-validation/tutorial-hud-2026-10-12/summary.json and screenshots.

Limitations: responsive checks use browser iframe sizes; controller input is simulated, not physical hardware. This verifies behavior and presentation, not novice comprehension or fun. No campaign geometry, story, cosmetic art or unrelated companion changes included. Deployment confirmation follows.


## [Codex | 2026-10-12] Tutorial update verified live

Implementation bba06f09 is on main. Cloudflare deployment a4271fa9 reports success; production HTML and a fresh browser title confirm v2.192.0-tutorial-hud with no browser errors. The tutorial stylesheet and versioned scripts load. Temporary QA pages were removed and the two test servers stopped. Reusable QA scripts and evidence remain in the repository.


## [Codex | 2026-10-13] Winding Cliffs finishing pass — v2.193.0

Implemented the next campaign pass after Briar. Winding Cliffs keeps its 4,490 × 5,650 map bounds, original elevations, cargo climb, ridge/rope route, encounters and rewards. Added a joined worn freight road and five destination signs; reused the detailed wagon model, removed loose bridge-approach blocks and moved a supply crate out of the route between controls. The detailed winch is at its functional handle. A newly lowered bridge gains collision when its animation settles; previously completed saves restore it immediately.

Early-found transport orders now start the trail. The tracker reports remaining lookout guards and then the available lift; navigation points at the required guards while preserving the quiet high-route option. Transient obsolete cart/winch messages clear without removing journal clues. Refreshed the corresponding blueprint from actual initial-state geometry.

Also fixed a shared renderer ownership bug: multiple scenery imports used different cache keys for the crafted-model module, so an idle copy could overwrite the active has-model API and cause primitive fallback geometry to draw over detailed models. The active scene now publishes its own registry. Verified ownership in all eight campaign entry regions.

Checks: main route plus 91 optional-route waypoints using actual movement/collision; a rendered continuous bridge mistake/recovery/crossing sequence; ten host/guest assertions using the real handlers over a local relay; pre-change partial/complete bridge saves with character/class XP and gold retained; story, bridge timing, navigation and syntax checks. Evidence and limitations: docs/art-validation/hollow-journey-2026-10-13/summary.json. Enemies were stunned during route verification; no full combat playthrough, public-network session, low-end performance claim or human fun/novice-comprehension verdict.

Next: Lost Canyon and the remaining campaign finishing sequence. No custom SFX or unrelated companion changes. Deployment confirmation follows.


## [Codex | 2026-10-14] Lost Canyon finishing pass — v2.194.0

Implemented the authorized next campaign pass at its original 5,890 x 6,160 scale. Joined service roads and six signs connect the yards. Detailed barred cages now have solid sides; roads approach their doors, the north escort clears its turn, and the cave return meets the road before the escape gate. Forced-entry guards spawn on the accessible ramp. Guidance follows Ward, blocking guards, the scaffold entrance, escort proximity/combat and the escape route. The signal uses a detailed winch, a clear standing space, a visibly cut cable and stateful lanterns. Fixed sign-post overlap with text. The corresponding blueprint captures final initial-state collision and the actual climb/escort paths.

Verified physical entry routes and branches, both optional climbs, a continuous normal-camera missed-jump/recovery/retry, live prisoner damage and escort failure/retry, final gate traversal, a genuine 10ba0309 partial save with character/class XP and gold preserved, and 16 host/guest assertions over a local relay. Winding Cliffs art still mounts correctly. Relevant unit/syntax checks pass; browser error logs are empty. Evidence and limitations: docs/art-validation/canyon-journey-20261014/summary.json. This is not a full combat or public-network playtest and does not establish human enjoyment.

Next campaign finishing area: Ruined Keep — Broken Walls, then the remaining campaign sequence. No custom SFX or unrelated companion edits. Deployment confirmation follows.


## [Codex | 2026-10-14] Lost Canyon verified live

Implementation 5a627c3c is on main. Cloudflare deployment 846ed895-ae5a-455c-8582-6cea4271ceda succeeded; production HTML and a fresh browser title confirm v2.194.0-canyon-journey with no browser errors. No production save was opened. Generated local QA pages were removed, owned test tabs closed, and the local server stopped. Exact verification is saved in docs/art-validation/canyon-journey-20261014/deployment.json. Broken Walls is the next campaign finishing pass.


## [Codex | 2026-10-14] Broken Walls finishing pass — v2.195.0

Retained the 4,290 x 5,580 fortress and its existing story, enemies, rewards and optional climbs. Added joined stone route paving, six destination signs, an escape lane, a bronze bell, a corded ballista, a gate wheel and a workshop dial whose green sector matches the real latch window. Guidance now identifies the arrow stair and living guards, rescue retreat/remaining attackers, and both prison-entry choices. Wave markers use the actual next spawn. Gate/latch feedback describes the result, and superseded transient notices clear while journal clues remain.

Six decorative towers now have collision. Physical testing exposed a tower inside the battlement stair; moved the matching pair from X +/-720 to +/-930. Normal-camera inspection also moved supply props out of the walking lane and decorative columns clear of the ballista and wheel. Refreshed only blueprint 2-0 from captured initial geometry; all other maps and the historical footprint remain intact.

Verified 40 main-route and 136 optional-route waypoints plus chamber traversal, live prisoner damage/failure/retreat/retry, both key/wheel exits, five continuous workshop checks, six tower collisions, 13 host/guest assertions using real handlers over a local relay, and a genuine b4fbfa47 partial save preserving name, gold and both XP systems. Relevant source/syntax regressions pass. Evidence and precise limits: docs/art-validation/keep-journey-20261014/summary.json. This is not a human fun/novice-comprehension verdict, Internet session or full combat/performance playtest.

Next: Ruined Keep — Dungeons, then remaining campaign halves. No custom SFX or unrelated companion edits. Deployment confirmation follows.


## [Codex | 2026-10-14] Broken Walls verified live

Implementation 483f70a7 is on main. Cloudflare deployment 8af9bf7c-7f70-43ef-bd88-bdbe50f9e7fb succeeded. Production HTML and a fresh browser title show v2.195.0-keep-journey; the new art module returns HTTP 200, and browser errors are empty. No production save was opened. Local QA pages were removed, owned tabs closed, and the local server stopped. Verification: docs/art-validation/keep-journey-20261014/deployment.json. Next: Ruined Keep — Dungeons. Preexisting companion3d.js and articulated-rigs.json edits remain unstaged and untouched.


## [Codex | 2026-10-14] Dungeons finishing pass — v2.196.0

Retained the 4,600 x 5,850 level, story/reward IDs and optional press/drain routes. Added floor-aware guidance, four framed signs, clipped stone route inlays, a covered hinged service door, detailed gates, a visible cell-lock lever/keepsake bundle and the existing rare chest model. The release gate now meets full-height side walls; a barred eastern holding-room exit opens with the existing cell lock. Prisoner arrival paths avoid the drum and unsupported corners. A deliberate initial turn selects winch direction instead of tiny approach inertia. Independent host conversations no longer stop the shared rescue/lift. Removed the extra hardcoded E and clear superseded transient clues while retaining journal notes.

Verified 55 main-route waypoints, 86 drain waypoints, 40 lower-works waypoints, live press damage/brake/water recovery, five release-gate lanes, the holding exit before/after release, 3,204 supported prisoner positions without collision, a continuous normal-camera lift mistake/lowering/retry/ascent, and 18 host/guest assertions through a local relay. A genuine 6360c7df partial save retains name, 983 gold, character level 12 / XP 87, Warrior rank 7 / XP 169 and quest flags. Relevant unit and syntax checks pass; final browser errors are empty. Only blueprint 2-1 was refreshed; other 15 maps and historical footprints are unchanged.

Evidence and precise limits: docs/art-validation/prison-journey-20261014/summary.json. Automated traversal is not a human fun/novice-comprehension or full combat/performance verdict; the co-op test is local, not an Internet session. Next campaign area: Frostfell — Snowbound Peaks. Deployment confirmation follows. Preexisting companion/articulated-rig work remains untouched.


## [Codex | 2026-10-14] Dungeons verified live

Implementation 4933d50d is on main. Cloudflare deployment 2b76f2bc-d1d3-4821-8a47-030dfa6cd0cf succeeded. Production HTML and a fresh browser title show v2.196.0-prison-journey, the new art module returns HTTP 200, the blueprint data reports the same release, and production browser errors are empty. No production save was opened. Generated QA pages were removed, owned tabs closed and the local server stopped. Evidence: docs/art-validation/prison-journey-20261014/deployment.json and production-browser.json. Next: Frostfell — Snowbound Peaks. Preexisting companion3d.js and articulated-rigs.json edits remain unstaged and untouched.


## [Codex | 2026-10-14] v2.197.0 - Remaining campaign journey pass

Finished all ten remaining campaign halves: authored signs and route materials, floor-aware guidance, concrete mechanism feedback and corrected blueprint directions. Retained map scale, story/reward IDs and deliberate parkour. Verified 808 route waypoints, six cornice landings, five continuous mechanism checks, 61 local host/guest assertions and ten genuine prior-release saves. Evidence and precise limits: docs/art-validation/remaining-journey-20261014/summary.json. Deployment confirmation follows.


## [Codex | 2026-10-14] Remaining campaign pass verified live

Implementation 367957bee99b7803d0e96563e29dd641537eaec4 is on main. Cloudflare deployment d875a56a-10bc-4839-a6b3-8335746e7715 succeeded. Production HTML and a fresh browser title show v2.197.0-campaign-journeys; the new journey modules, shared deep art, castle art and blueprints return HTTP 200. The settled production title screen reports no browser warnings/errors. No production save was opened. Generated public QA pages were removed, owned test tabs closed and the owned local server stopped. Evidence: docs/art-validation/remaining-journey-20261014/deployment.json and production-browser.json. All ten remaining campaign halves are shipped. Existing companion3d.js and articulated-rigs.json changes remain unstaged and untouched.


## [Codex | 2026-10-14] Campaign boss readiness — v2.198.0

Fixed reproduced co-op targeting errors in the Brute, Marksman, Ember Colossus and Hydra using a shared same-area living-player selector across all eight authored encounters. Dormant bosses now wake for a guest who arrives before the host; the Brute, Marksman and Fallen previously waited for the host. Hydra attacks now follow the existing regional/difficulty boss damage curve rather than inheriting ordinary restraint-entity damage; no extra co-op damage multiplier, HP change or attack-timing change was added.

Verification: 24 ordinary-health first-hit cases, 24 active-target starter-weapon reach cases, 48 party targeting cases, 15 guest-arrival cases, eight actual death-screen retries retaining earned growth/gold, 41 staged completion/reward assertions, 40 local serialized host/guest assertions and a genuine 969ce1a9 save reload. All eight encounter suites plus 146 pure target cases pass. The Hydra sample hit rose from 10–12 to 54–55 against normal level-20 gear/health. Brute and Hydra normal-camera attack sequences were observed. The final orb gate and both King phases remain intact; Ian’s Blade never replaces the equipped weapon.

Evidence and testing limits: docs/art-validation/combat-readiness-20261014/summary.json. These are staged encounter/regression checks, not a full fresh campaign combat run, human fun verdict or public-network/hardware benchmark. Next: ordinary campaign combat and fresh-save progression. Preexisting companion3d.js and articulated-rigs.json edits are untouched. Deployment confirmation follows.


## [Codex | 2026-10-14] Campaign combat pass verified live

Implementation a99ff9fb416b3ebbc930ef15b9abee77bed31554 is on main. Cloudflare deployment 3fc6090d-03ed-4409-9b00-9904464a5374 succeeded. Production HTML and a fresh browser title show v2.198.0-campaign-combat; hydra.js?v=2198 returns HTTP 200 with the new damage field. Settled production browser warnings/errors are empty. No production save was opened. Owned QA tabs and server were closed, generated public QA pages removed, and unrelated companion/rig edits remain unstaged. Evidence: docs/art-validation/combat-readiness-20261014/deployment.json and production-browser.json.

Next: ordinary campaign combat and progression from a fresh character, including pacing, equipment/class unlocks, and first-player readability. One presentation follow-up from this pass: the Brute's generic lore card and tactical toast can occupy the central view together on entry; separate or consolidate these during the readability pass. Do not treat the present automated boss checks as a complete campaign or hardware/network playtest.


## [Codex | 2026-10-14] Fresh-player progression readiness - v2.199.0

Recovered missing earned class choices after reload, prevented stale choices after class switches, and kept queued upgrades from interrupting live menus or downed/dead state. Invalid legacy choice IDs can be chosen again; stored skills/passives require their earned rank. Multi-rank rewards now retain the first-skill lesson. Healthy checkpoints restore effective HP from the protected loadout and earned growth. Boss intros and tactical advice use one side-journal note, with concise existing canonical encounter facts instead of superseded dream/sleeper text.

Verified all three starters against six isolated authored tutorial foes each, third-kill rank 2, retained skills at the hub, 24 ordinary campaign damage exchanges, interrupted/multi-rank/class-switch/menu/retry paths, a genuine pre-change save, 8 local host/guest assertions and 2,873 rank/choice checks across 17 classes. Relevant boss, journal, story and syntax regressions pass. Rendered the recovered choice screen and unobstructed boss-entry advice. Evidence and exact limits: docs/art-validation/fresh-progression-20261014/summary.json. Staged combat does not establish a full fresh campaign, human fun/pacing or Internet/hardware performance. No global difficulty changes.

Next: equipment/reward clarity and full-inventory interactions, followed by continuous early-campaign play and performance. Deployment confirmation follows. Preexisting companion3d.js and articulated-rigs.json changes remain untouched.


## [Codex | 2026-10-14] Fresh-player progression verified live

Implementation e4039768a7f1853f641f7a89bb764009089e6974 is on main. Cloudflare deployment 25dd3a36-9a6e-4b96-8143-b12ddc6d4e6c succeeded. The production browser displays v2.199.0-player-progression and settled warnings/errors are empty. A direct Python HTML probe returned 403; browser verification succeeded. No production save was opened. Generated local QA pages were removed, owned tabs closed and the owned local server stopped. Evidence: docs/art-validation/fresh-progression-20261014/deployment.json and production-browser.json.

Next: equipment/reward clarity and full-inventory interactions, then continuous early-campaign play and performance. Existing companion3d.js and articulated-rigs.json changes remain unstaged and untouched.


## [Codex | 2026-10-15] Loot safety candidate prepared; browser verification pending

Local candidate v2.200.0 unifies Quartermaster direct/Compare purchases around bag delivery, validates before spending, preserves the existing paid relic claim and checks replacement storage before purchase/reforge. Added bag access/capacity to shopping, named blocked-ground-loot comparisons, and immediate notice updates after collecting the same item. Chest warnings leave unopened contents hidden. The prior comparison loss was reproduced with the actual transaction functions under a DOM adapter.

Passed 22 transaction/pickup/chest checks, 6 presentation queue checks, the existing 200,000-sample chest-table suite and six syntax checks. These are not browser or full-engine integration results. Browser selection reported "No browser is available"; documented troubleshooting returned no connections. Asked the user to open a Browser tab while continuing independent implementation. The app queued the local preview for this thread. No live deployment was made; production remains the last verified v2.199.0.

Resume from docs/art-validation/loot-readiness-20261015/summary.json and docs/design/LOOT_READINESS_2026-10-15.md. Real-browser visuals, genuine pre-change save, co-op loot checks and continuous early play remain. Local preview: http://127.0.0.1:4358/3d/.qa-loot-current.html. Owned server PID 20456 is intentionally retained for that queued preview; generated QA pages are untracked and must not ship. Preexisting companion3d.js/articulated-rigs.json changes remain untouched.


## [Codex | 2026-10-15] Browser restored; loot safety verified - v2.200.0

Recovered the in-app browser by activating this chat through the app navigation tool. No user presence, plugin repair or settings change was needed. Chrome was also reopened, but did not reconnect.

Real-browser tests reproduce the old Compare purchase loss and verify safe full/last-slot purchases, bag-management return/retry, genuine v2.199 save loading, blocked/collected/sold feedback, mixed pickups and chest capacity/retry. Ten local host/guest assertions pass for independent inventory, auto-sell and personal chest claims. A short campaign/menu/save smoke found the Pause button covered by the camera-drag layer; raised it above controls and verified mouse operation at 1280x800, 960x640 and 390x844. Return to Hub / Title / Continue preserves the saved hero.

Evidence: docs/art-validation/loot-readiness-20261015/summary.json. Earlier 28 logic checks and chest rarity sampling remain valid. Captures are low resolution, so this is layout/function verification, not art approval or a full fresh campaign. Local relay co-op is not Internet latency testing. One parent-harness observer error is documented; individual game collectors and standalone gameplay were clean. Ready for publication; deployment confirmation follows. Unrelated companion3d.js/articulated-rigs.json edits untouched.


## [Codex | 2026-10-15] Loot safety deployed - v2.200.0

Published gameplay commit 36738c0c to main. Cloudflare Pages reports success; the production browser displays v2.200.0-loot-safety with adventure-hud.css?v=2200 and no warning/error entries. No production save was opened. Deployment evidence: docs/art-validation/loot-readiness-20261015/deployment.json and production-browser.json. Owned local server and five generated QA files are removed, temporary viewport reset, and the surviving browser tab points to the live release. Unrelated companion/rig changes remain untouched.


## [Codex | 2026-10-15] Continuous first-session findings - v2.201.0

Ran a fresh Warrior with ordinary keyboard/mouse controls through creation, tutorial, hub tour/reload, both Briar halves, the physical mill puzzle, ground signal route and two Brute attempts. No teleports, boosted stats, enemy disabling or direct simulation calls in the continuous run. Both boss attempts ended in death; retry and hub/title/reload retained level 2, rank 3, Cleave, Heavy Hand, 270 gold and the allocated Attack point. Boss victory, novice balance and full-campaign readiness remain unverified.

Fixed two demonstrated issues: persistent journal cards kept obsolete task text in front of newer discoveries, and the one-time skill lesson flag was not serialized, repeating Cleave after reload. Current notes now revise in place; newest arrivals appear immediately with an explicit Next note button for earlier unread cards. Superseded Briar supply instructions leave the HUD queue without deleting journal history. Existing skill/dash lesson flags now persist with tutorial settings.

Verified rendered request/delivery and exact-entry journal access, genuine old-character loading, real lesson-flag reload and staged later skill/passive selection. Seven production story-packet receiver checks cover late join, revised notes, duplicates, stale revisions and independent reading in two local worlds. Journal, mill, puzzle and class regressions pass, including 2,873 class checks and actual settings serialization. Evidence: docs/art-validation/first-session-20261015/summary.json. Observer frame p95 samples were about 5.7-16.6 ms; an unexplained 1,050 ms outlier prevents a blanket hitch-free claim. No geography, difficulty, story outcomes or SFX changed. Unrelated companion/rig edits untouched. Deployment confirmation follows.


## [Codex | 2026-10-15] First-session fixes verified live - v2.201.0

Gameplay commit 2b2ca8dd is on main. Cloudflare deployment 9a30ca86-cc7e-4d80-97de-5715c8548b16 succeeded; the production browser displays v2.201.0-first-journey and the updated journal/Briar/HUD asset versions, with no warning/error entries. No production save was opened. Owned local test server and both generated QA pages are removed; owned test tabs are closed. Evidence: docs/art-validation/first-session-20261015/deployment.json and production-browser.json.

The continuous normal-difficulty run finished both Briar halves but did not defeat the Brute in two attempts. Next review should examine the first boss and early equipment/reward experience using earned builds, distinguishing automated input limitations from demonstrated tuning problems. Human novice pacing/fun and target-device performance remain open. Existing companion3d.js/articulated-rigs.json changes remain untouched.


## [Codex | 2026-10-15] First-boss and early-equipment review - v2.202.0

Corrected an actual early-shop downgrade: common stock is now 96% base damage versus the free starter's 88%, while ordinary common drops remain stronger. Starter-family comparisons are Warrior 10.6 -> 11.5, Ranger 7.9 -> 8.6, Mage 17.6 -> 19.2. Cost remains 60 gold; higher rarity power/gates and already-owned equipment stay intact.

The Brute now shows its full charge-body corridor, clipped at the first blocking cart/stone, plus one short attack/recovery cue with the player's current bindings. Ground-wave deaths name the attack and offer a short retry hint. Area changes clear this advice, including the Hydra's separate boss HUD. No boss-stat, timing, loot-rate, story, geography or SFX changes.

Real-browser review: 15 isolated damage/recovery checks, an unmodified real-time charge from a staged position into cover, purchase/actual reload, retained level-2/rank-3/270-gold retry, and 11 local host/guest warning checks pass. Corrected camera-aimed scripted fights clear the full encounter and handlers with all three starter classes (23/50/34 simulated seconds). The genuine Warrior save is preserved; alternate classes are representative staged builds. These perfect-state-reading probes are not human novice difficulty or pacing tests. Normal earned level-up healing remains active.

Production logic checks cover 15 stock families, 22 loot transactions, 146 boss-combat scope cases, existing Brute behavior, 28 swept-preview/frame-rate cases, bindings and syntax. See docs/art-validation/first-boss-20261015/summary.json and docs/design/FIRST_BOSS_REVIEW_2026-10-15.md. Initial fixed-camera, inactive-boss and artificial-stun fixture mistakes are recorded separately from product findings. Internet latency, target-device performance and novice fun remain unverified. Unrelated companion3d.js/articulated-rigs.json changes remain untouched. Ready for publication; deployment confirmation follows.


## [Codex | 2026-10-15] First-boss review verified live - v2.202.0

Gameplay commit c65a1ff7 is on main. Cloudflare deployment 7c65879f-03f1-4fa2-a0fa-0253a5bbfd67 succeeded. Production displays v2.202.0-first-boss with brute-encounter.js?v=2202 and no warning/error entries. No production save was opened. Evidence: docs/art-validation/first-boss-20261015/deployment.json and production-browser.json. Owned local review tab, server and generated QA page have been cleaned up. Existing companion/rig edits remain untouched.

The first boss is mechanically feasible with all three starting builds in scripted tests; a novice human difficulty verdict remains open. For the next continuous review, use ordinary controls after a real Brute win and inspect the transition into Hollow Pass, objective/reward discovery and first higher-rarity upgrade. Keep staged encounter probes distinct from an uncut human-style journey.


## [Codex | 2026-10-15] v2.202.1-showcase — current-build share pack

Added a public screenshot gallery, eight real captures, downloadable portrait poster and ZIP at /showcase/2026-10-15/. Browser-verified desktop/mobile presentation and archive integrity. Game change is a version bump only; the Hollow Pass review continues separately.


## [Codex | 2026-10-16] Hollow guidance bounded release - v2.203.0

Implemented cart/bridge timing and clue guidance, completed rope-note repair, required alarm/player escort explanations, locked-object feedback, Waystone reach and canyon fall attribution. Targeted logic/syntax checks pass. Prior rendered fixtures cover gate/cage collision, all alarm/freight jumps, continuous missed-jump recovery, live prisoner damage/failure/retry, 16 local host/guest checks and an old partial-save load (level 10, rank 6, 913 gold and flags retained).

The earned Warrior reached north escort wave 1, then rank-5 passive selection paused the driver at 20% rescue progress. Last persisted evidence: canyon-alarm-earned.json. Full scope, fixture corrections and test limits: docs/art-validation/hollow-review-20261015/summary.json. Browser discovery currently returns no available browser. Remaining: earned escort/Marksman approach, rendered Waystone front interaction and final production browser smoke check. Do not claim the entire review complete or infer novice fun/difficulty. Unrelated companion/rig changes remain untouched. Deployment confirmation follows.

## [Codex | 2026-10-16] Progression celebrations and isolated audio release candidate

U-PROGRESSION-CELEBRATION-20261016 implemented as v2.208.0. Gold player-level banner/pulse/sparks never pauses or adds slow motion; purple class-rank rune/banner holds the existing local upgrade pause for 850 visible milliseconds before a 200ms choice entrance. Rank choice confirmation no longer repeats rank-up audio. Tutorial explains both and the first skill choice. Already-generated paid player/class sounds are distinct; zero new API credits spent.

Browser connection recovered. Staged rank-2, rank-3 passive, simultaneous notifications, player-only running simulation, E confirmation and reduced-motion paths checked; fixed menu host removal and reduced-motion rune specificity during verification. 43 state checks + 580 audio tests + inline syntax pass. Actual old save retained level 4, rank 4, 1,145 gold, 52 XP and all three existing choices. All 64 custom sounds decode in real WebAudio. Browser muted: no subjective listening claim.

Isolated release checkout ../bladefall-audio-release starts at production ab457fa9 and contains ONLY paid SFX/progression changes. No pending wardrobe/Reaper/Keep candidate imported. Browser fixtures use in-memory storage and do not alter real saves. Production deployment follows verification; evidence docs/art-validation/progression-20261016/summary.json.

## [Codex | 2026-10-16] v2.208.0 production confirmed

Isolated commit cfa8671d pushed to main from ../bladefall-audio-release. Cloudflare succeeded (52f523ad-e519-41a7-92bf-330dacda2ddb), and the real production browser shows v2.208.0-progression-celebrations with progression JS/CSS and priority SFX scripts present. Live: https://bladefall.pages.dev/3d/ . Includes the 64 paid SFX and the level/rank celebrations; zero extra generation credits. Title smoke plus staged gameplay/old-save/decoding checks are recorded; subjective listening and live co-op remain unclaimed. Pending wardrobe, Reaper and Keep work remain excluded.

The development branch remains divergent and must not be pushed wholesale to main. Production main is now cfa8671d (later documentation-only commits may follow). Independent release checkout preserves the tested subset.


## [Codex | 2026-10-16] Reference wardrobe — v2.209.0 candidate

Remade 51 looks for 17 classes from Oliver’s approved sheet: red Ninja, ruby Warlock, psychic Monk, coherent Warrior/Bladedancer starters and separate Beastmaster companion. Actual browser GPU: 51 outfits / 3,978 frames; 129 game-state checks; 51 simulated peers. Rigs: 4,080 samples / 204 rank gates. Saved choices and stats preserved. Isolated release verification follows. Evidence: docs/art-validation/reference-wardrobe-20261016/.

## [Codex | 2026-10-16] v2.209.0 reference wardrobe is live

Production commit 83e89eb1 deployed successfully (26c50335-97d1-4024-9fc3-762dc5bc6918). Real browser confirms new public gallery names and v2209 scripts; immutable game shows v2.209.0-reference-wardrobe. Gallery: https://bladefall.pages.dev/3d/class-skins?class=warlock&v=2209 . All 51 outfits implemented as reference adaptations on existing rigs, including every requested correction. Rank gates, saved choices, cheat unlocks and stat neutrality verified. Production excludes pending Keep/Reaper changes. Development branch remains divergent: never push it wholesale to main. Unrelated companion3d.js and articulated-rigs.json changes untouched.

## [Codex | 2026-10-16] v2.210 original sound defaults restored

User prefers several old sounds and cannot audition the batch now. Disabled all 56 file replacements and all eight procedural overrides; preserved every original and all 64 generated takes. Future policy is additive-only, with actual event/identity inventory first. 255 regression assertions pass, including byte-identical old files, original routing, mute, no unapproved candidate loading and no layering. No new API spend. Local browser verification and production deployment follow.

## [Codex | 2026-10-16] v2.211 creator preview camera

Full-character view is the default, both view buttons update immediately and retain the chosen mode/angle through edits and navigation. Face framing uses the head frame, not weapon/crown bounds, and hides preview headgear/weapon. Added bounded vertical tilt alongside horizontal drag and pointer cancellation. Three starter faces visually checked; 390px direct viewport has no horizontal overflow. 14 event-handler regressions, 255 audio and 43 progression checks pass. Native drag gestures remain outside the browser API test; pointer behavior is covered by the DOM harness. No save/camera/gameplay changes.


## [Codex | 2026-10-16] v2.212.0 — Esc pauses again

U-ESC-PAUSE-20261016: Esc freezes solo simulation and world animation; nested pause menus retain the pause. Co-op continues shared time, holds the paused avatar in place, rejects incoming damage/fall effects and relays Paused presence. Peers remain visible and opaque with temporarily desaturated materials; original colors return immediately on resume. No saved invulnerability or appearance changes. Competitive PvP stays live/unprotected; directly opened panels and conversations retain prior behavior. Updated pause captions, Help and tutorial guidance.

25 targeted regression checks; actual browser solo/Settings/co-op simulation, presence relay, damage/resume and grey/color rendering checks passed. Existing level-4/rank-4 Warrior save loaded with 1145 gold, 1015 class XP and all three choices intact. Creator 14, progression 43 and audio preservation 255 checks remain passing. Evidence: docs/art-validation/esc-pause-20261016. Simulated peer coverage is not a two-device live co-op test. Production deployment pending confirmation.


## [Codex | 2026-10-16] v2.213.0 — first arrival and fantasy HUD

U-FIRST-ARRIVAL-20261016: tutorial exit cannot replay warp audio from its completion menu. Creator/practice now precedes the current five illustrated opening pages; skipping practice follows the same story path. Removed the old extra STORY.intro and changed the final illustrated action to Enter the Waystation. Hub tour keeps the loading cover until current detailed hub art is ready. Contextual tips belong to their source world, unread tips are not silently consumed, and the old duplicate hub/shop lessons no longer fire. Bestiary remains inside the Sparring Room; removed its outside duplicate. Added navy/teal/gold HUD frames, jewel-toned vitals and distinct gold/purple progression bars while retaining controls and content.

20 targeted source/loading checks; real browser recorded exactly one exit sound dispatch across repeated completion-menu updates, five story pages after practice, covered hub entry, zero observed premature hub exposures, no post-tour storycard tips, skip-practice/story path and interior bestiary service. Verified desktop styling and actual 390px phone viewport with no horizontal overflow. Older level-4/rank-4 save retains 1145 gold, 1015 class XP and skill choices. Pause 25, creator 14, progression 43 and audio preservation 255 checks pass. Evidence: docs/art-validation/first-arrival-20261016. Test exit was arranged, not an earned novice playthrough; audio remained muted; no two-device co-op story test. An unexported-method fixture error was corrected and rerun. Deployment confirmation pending.


## [Codex | 2026-10-16] v2.214.0 — hub quest-choice markers

Added a yellow exclamation badge and accessible Quest label to new/ready return-request entries and authored accept/finish dialogue choices. Classification uses actual return_accept/return_finish reward effects; service, news, optional/later choices, active reminders and exit controls remain unmarked. Preserved callbacks, choice IDs, text, 250ms arming window and spectator restrictions. Real browser verified Quartermaster offer/decline, successful acceptance, marked delivery entry and completion, and original 300-gold payout (1145 to 1445) on an isolated older level-4 save. UI screenshot and completion evidence: docs/art-validation/quest-markers-20261016. Syntax, pause 25 and first-arrival 20 checks pass. Initial fixture omitted NPC interaction distance; corrected character position and reran the actual quest path successfully. No two-device co-op conversation test. Deployment confirmation pending.


## [Codex | 2026-10-16] v2.215.0 — compact loot reel and sound

U-LOOT-REEL-20261016: desktop reel now 440px wide / 141px tall at 1280px, collapses to a 60px result strip after a 2.1s roll, then closes after 2.1s. Phone strip is 233x45px at (12,132), between vitals and XP and left of the minimap at 390px. Preserved comparison feed, bag outcomes and bound skip action. Removed redundant ordinary-chest center toast; collapsed result includes chest gold. New quiet procedural ticks follow card crossings with a 65ms limit; original reward chime now plays once on reveal rather than on opening. Audio uses existing SFX mute/volume routing. Skip, close, queue clear and reduced motion stop tick scheduling; reduced motion goes directly to the result. Winner centering uses the supplied index instead of hardcoded 20.

Real browser: one item awarded despite duplicate open; selected name matches reward; 11 ticks / one natural reveal; auto-dismiss, skip/repeated close, queued cancellation and zero rolling ticks in reduced motion checked. Older level-4 save loaded and retained progression before fixture chest rewards. Final phone geometry and no center chest toast confirmed. Pause 25, first arrival 20, progression 43, audio-preservation 255 and 200,000 chest table samples pass. Audio tests muted; no subjective listening or native keyboard/controller/two-device co-op claim. Evidence: docs/art-validation/compact-loot-20261016. Deployment pending confirmation.


## [Codex | 2026-10-16] v2.216.0 — Briar render performance

U-BRIAR-PERFORMANCE-20261016: added conservative whole-actor camera culling and suspended offscreen animation, preserving nearby combat, tall/weapon margins, current-state animation return, hidden fallback suppression and death cleanup. Shared mob module between renderer/world cleanup fixes old actor pool surviving area rebuilds. Cached static Outskirts visibility bounds and reused nearest-light buffers. No scenery, map, collision, save schema, AI, enemy count or settings downgrade. Default entry draw calls 346→249 / triangles 211,782→139,810; village 334→235 / 215,368→144,540. Local mean main CPU/render submission 6.88→5.29ms entry, 6.54→5.57ms village; hardware-specific FPS not inferred. Woods also improves. Real WebGL camera/transition and old-save checks plus relevant regression suites recorded in docs/art-validation/briar-performance-20261016. Production release pending confirmation.


## [Codex | 2026-10-16] v2.217.0 — campaign threat and enemy health readability

U-CAMPAIGN-THREAT-20261016: all nearby living enemies show full-health red meters; elite fill red, friendly/prisoner colors retained, neutral training targets. Cached height-aware camera/solid ray checks hide meters through walls; canvas reused. Tutorial attack page mentions red bars. Added authored campaign-only health curve and modest regional damage progression; Brute health 684→1129 (+65%), Hollow Marksman 1318→1713 (+30%) on Normal solo. Reference common-staff Mage's ordinary hits unchanged (39 Briar / 44 Hollow), grunt HP 20→59 / 24→77. All 24 class/zone damage samples unchanged; no Mage ordinary-soldier one-shots at reference gear. Strong gear, skills and crits still reward progression; no per-player auto-scaling. All real campaign exclusions tested, party 1.6× and current HP fraction retained, old character/class save preserved. Source tests and real WebGL evidence: docs/art-validation/campaign-durability-20261016. Real player challenge still needs playtest. Production deployment pending.


## [Codex | 2026-10-16] v2.218 — Bag toggle and universal Q cancel

U-MENU-CANCEL-20261016: Bag binding now closes its active screen through existing Back callback; pause-origin bag returns to Pause. Early Q→Escape bridge reuses modal cleanup, preserves text entry/modifiers/composition/editor, prevents key-repeat cascades and skips loot reels first. Reserved Q and moved default ground-sell to X; old Q sell migrates to free X/Delete without overwriting custom mappings. Broader visible safe Back/Cancel/Close/Done detection; Settings mode fixed so it returns to Pause. Class choice can cancel confirmation then choose later without losing rank/unanswered option. UI control copy updated. Real WebGL/DOM 26 checks and 18 source/policy/migration checks pass; other relevant regression suites pass. Evidence: docs/art-validation/menu-shortcuts-20261016. Synthetic keyboard events verified actual DOM callbacks; native hardware/two-device co-op not claimed. Deployment pending.


## [Codex | 2026-10-16] v2.219 — first-person weapon-only view and wheel zoom

U-CAMERA-LOCAL-VIEW-20261016: renderer-local body/cosmetic hiding with finally restore, preserving stock/equipped weapon attachments and full co-op rigs. Removed fallback arm/fist geometry. Wheel on gameplay canvas adjusts first-person FOV 70–115°, shoulder optical zoom 75–140%, overhead 70–150%; independent saved settings, debounced persistence, normalized wheel deltas, modifiers/menus/special cameras preserved. Optical zoom leaves camera positioning/collision intact. Active-view Settings slider and Help updated. Real WebGL 17 checks each for Warrior, Mage, rank-10 Mage: local body 0, weapon rendered, 62 legendary renderables restored, synthetic co-op body visible, actual zoom projection and settings persistence. Older level-4/rank-4 save retained. Camera/appearance 23 and relevant regressions pass. Evidence docs/art-validation/camera-controls-20261016. No native hardware/two-device co-op claim. Deployment pending.


## [Codex | 2026-10-16] v2.220 — immediate minimap direction

Removed secondary heading smoothing and angular speed cap. Map samples current navigation once per animation frame, retaining relative player arrow, objective and teammate markers. Actual canvas regression: 38 checks; browser WebGL: 31 checks across all three views, abrupt turns and angle wrap, plus older save level 4 / XP 52 / Warrior rank 4 / gold 1145 retained. Camera regressions: 23 passed. Evidence docs/art-validation/minimap-20261016. These are direction/render checks, not a hardware playtest.


## [Codex | 2026-10-16] v2.221 — safe hub returns

Reproduced and repaired delayed portal callback contaminating the hub: old state replaced its continuous floor, enabled bramble and spawned 10 hostiles, costing 34 HP. Warp is now scoped to source world/portal/area/stage, cancelled on hub/area entry and rejects death/downed/menu/stale callbacks. Hub cannot run level builders/advancement. Separately reproduced 8 hostile mirrors from stale co-op world snapshot; stamped world identity now rejects mismatches before state mutation, normal hub rejects enemy import, matching room HP updates still work. Hub/arena/sprint independent seeds preserved; legacy zone/area/hall fallback. Real WebGL repeated staged Hollow/boss-clear/Return to Hub, legitimate Canyon→Marksman portal, actual Pause→Quit to Hub during pending warp, delayed co-op replay, old level4/XP52/rank4 save and 437 ground samples pass; no hub damage or hostiles after fix. 32 portal/network, 20 first-arrival, 25 pause, 23 camera, 60 threat, 38 minimap checks and 146 boss target cases pass. Evidence docs/art-validation/hub-return-20261016. Simulated packet delivery, not two-device co-op or a full human campaign playthrough.


## [Codex | 2026-10-16] v2.222 — equipment swap item-loss fix

Reproduced actual hub background-autosave replacing captured meta.hero while Bag stays open: Equip consumed chest item but changed only obsolete snapshot, leaving live/saved/UI slots empty. Bag now renders live actor; each equip resolves current actor, checks selected entry identity/world/slot/level/class, stages cloned gear/stats/snapshot before consuming selected entry, returns replaced item and snapshots hub hero together. Use Class Default also targets current actor. Real WebGL original race now equips correctly; 78 matrix checks cover five slots, full-bag swaps/old-piece return, immediate persisted slots, equipped panel, weapon/default, rarity rejection, actual save/load, unchanged old level4/XP52/rank4/gold1145, synthetic co-op paused autosave, campaign equip and checkpoint-retry item ownership. 100 unit conservation/race cases, 18 menu, 23 camera, 25 pause and 32 hub transition regressions pass. Evidence docs/art-validation/bag-equip-20261016. No two-device test or recovery of unknown previously lost gear is claimed.


## [Codex | 2026-10-16] v2.223 — major interaction safety audit

U-INTERACTION-AUDIT-20261016. Five reproduced defects fixed: purchased perk erased by hub autosave; refund reset allocated character build; forge result not saved until animation despite removed inputs; paid Fortune’s Bag reward similarly delayed; death fade remained opaque after hub return. Perks use current live actor, refund preserves allocation/level/gear, forge/payment/reward commit before decoration, detached reel timers cannot mutate new UI/save, scene creation/entry clears death fade/timer and delayed death/PvP respawn is world/player-bound. Full Fortune bag purchase rejected without gold loss. Existing tutorial retry remains correct. Final 90 CJS/MJS suites pass; 136 skill casts across all 17 classes/both branches throw no runtime exception. Browser evidence covers each before/after defect, isolated save deletion/stale writes, unnamed creator and tutorial retry, 26 menu callbacks and 78 inventory checks. Updated six obsolete test assumptions/adapters with approved behavior, no quest/art changes made to satisfy tests. Scope/limits and evidence: docs/art-validation/interaction-audit-20261016/summary.json. No full human playthrough, two-device co-op or universal bug-free claim. External voice API test excluded; no spending.


## [Codex | 2026-10-16] v2.224 — level-gated chest shop

Quartermaster now has Equipment Chests: Common Lv1/150g, Uncommon Lv5/600g, Rare Lv12/2400g, Epic Lv20/9600g, Legendary Lv30/38400g. Fourfold price steps, shared gear rarity gates, explicit existing loot odds and higher-rarity equip warning. One item goes into the bag; full bag refuses without spending even with auto-sell enabled. Save payment/reward before compact skippable reveal; detached clicks, stale scene/save and save-write failures cannot consume gold. No world odds or save schema changes. Responsive card layout. 38 transaction checks, 27 real-WebGL purchase/reload checks with pre-change save, 200k rarity samples and eight regression suites pass. Evidence: docs/art-validation/shop-chests-20261016. Economy feel and real two-device play remain playtest work.


## [Codex | 2026-10-16] v2.225 — Sunspire Dragon riding and flight

Earned/equipped Sunspire Dragon can now be ridden outdoors. H is rebindable; contextual Interact also mounts, lands and dismounts, including controllers. Hold Jump to climb, release to glide, hold Dodge to descend. Eight seconds of flight, 180-unit height cap, four-second ground recharge including dismounted recovery. Closed doors and perimeter walls block flight; ceilings and physical floors remain respected. Air dismount first lands; exhausted descent over void returns to last safe landing. Travel only, pet and rider attacks disabled while mounted. Saddle, hip-aligned rider/reins pose, hidden/restored weapons, enlarged ridden dragon, flying wing/leg pose and companion status meter. Riding camera frames the mount; local first-person mount hidden per render pass without hiding peers. Scene/death/pet-loss/teleport cleanup, safe old saves without transient riding state, solo pause freeze and protected co-op hover. Peer dragon hub scene filtering fixed; other-area companions hidden. Beastkeeper and combat-bar guidance updated. 51 flight safety checks, 20 hub and 24 campaign real-browser checks, 92 offline regression suites pass. Evidence and explicit limits: docs/art-validation/dragon-riding-20261016. No SFX generation/replacement; original jump/land cues reused. No real two-device or hardware-controller claim.


## [Codex | 2026-10-16] v2.226 — chess seating, visibility and live history

U-CHESS-SEATING-HISTORY-20261016 implemented. Human/Thomas/chair centers now +/-34 from tabletop center (previous human11/Thomas21); hips align to seat height14 without stretching bones. Wider camera shows both players. Torso/head-to-board sight lines fade only actual blockers; a matching chair-back check preserves board visibility at low angles. Fixed manual-camera matrix mutation found in real WebGL verification. Companions park beside/behind seats, idle/sit and resume following on exit; standard quadrupeds fold rear legs and dragon has a rest pose. Flat and world squares share legal drag/drop; click movement remains. Last opponent origin/destination highlighted; Start/Previous/Next/Live and clickable move list review session history locally while live clock/opponent continue. Moves disabled in review, compact host SAN history reconstructed on guest, no live undo or durable save-schema change.

Verified genuine pre-change save, 28 real-browser interaction assertions including both colors, guest history, invalid/outside drops, leave/resume/reset, concurrent opponent move and live clock during review; 33 focused layout/visibility/replay/rest checks, 93 offline suites and inline parser pass. Actual human and Thomas default/angled/low/reverse camera screenshots inspected. Evidence: docs/art-validation/chess-experience-20261016. Browser drag tests use synthetic PointerEvents through real UI handlers, guest delivery uses actual snapshot/apply with a stub transport; no native hardware drag or two-device network claim. Publication pending.


## [Codex | 2026-10-16] v2.227 — Checkmate Cape

U-THOMAS-HARD-CAPE-20261016 implemented. Black-and-white checkerboard cloth cape with monochrome stitched edging and matching wardrobe SVG. Cosmetic only, no automatic equip. Defeating solo Thomas on Hard by checkmate or a legitimate time victory awards it once, either color; losses, draws, Easy/Medium, human co-op opponents and history review cannot award. Existing pre-move difficulty lock retained. Slot-profile cosmetic flag is written and read back immediately, rollback/retry if storage fails. Thomas chess panel explains the condition and confirms the earned reward; equip at the Stylist. Existing cosmetic ownership and equipped cape preserved. Stateless preview supports ?cape=checkmate.

Verified 30 isolated real-browser assertions with genuine pre-change save: actual legal moves reaching checkmate, Hard loss, Easy/Medium wins, Hard win, visible confirmation, durable profile record, Stylist equip, mode reload, live cloth renderer and unchanged gold. Engine worker deliberately silent for scripted legal opponent moves; this is reward integration QA, not a claim to have beaten the actual Hard AI. 20 focused eligibility/save-failure/idempotency checks plus existing chess regression checks pass; 94 offline suites passed. Preview screenshots inspected on Warrior/Wizard; no production saves touched. Evidence: docs/art-validation/chess-cape-20261016. Publication pending.


## [Codex | 2026-10-16] v2.228 — relic dice randomize artwork

U-RELIC-DICE-RANDOMIZE-20261016 implemented. Exact supplied transparent PNG reused for all seven active randomize controls: character face/stat rolls, Stylist face, Arena bot-class roll/random class/loadout/random respec. Shared30px decorative image,26px icon-only roll, accessible bot-class label, existing visible text and handlers preserved. Old dice emoji removed from randomization toasts. No random-generation/economy/save behavior changes. Original and copied SHA256 match FC646ADFB8BDCC17D368EB4ECB1EBE52FF9A1F9374816E689EE3700F0E054BD9.

Actual browser menus from isolated pre-change save: all seven images complete/natural width1254, all seven buttons clicked; Random Respec confirmation retained. Creator14-handler checks, face option bounds/randomization, Stylist purchase validations and game inline parser pass. Screenshots inspected. Evidence: docs/art-validation/relic-dice-20261016. Publication pending.


## [Codex | 2026-10-17] v2.229 — legacy save recovery

U-LEGACY-SAVE-LOCKOUT-20261017 implemented. Normalize malformed save roots, containers, null inventory entries, item affixes, class records and nonfinite player numbers before slot previews and migration; retain legitimate level100 characters. Unknown class falls back safely. Standalone /3d/recover.html clears this browser's Bladefall character/dungeon/legacy saves and invalidates stale-tab generations. Title and startup-error recovery links do not require a running game. No global player wipe.

95 offline regression suites passed, including24 new save normalization/reset checks. Real browser reproduced null-stash crash on a modified genuine pre-change level100 save; repaired same fixture loads into hub with finite HP and level100 intact. Standalone reset verified only against isolated disposable storage. Exact user save was not inspected; recovery link covers other malformed legacy states. Evidence: docs/art-validation/save-recovery-20261017. Publication pending.


## [Codex | 2026-10-17] v2.230 — eight missing Pyromancer cast cues

U-ADDITIVE-SFX-20261017 implemented for Firebolt, Cinder Fan, Backdraft, Ember Shield, Flame Lance, Flame Ring, Inferno and Sunburst. Eight new named slots; all old files/definitions/procedural methods untouched. Cast dispatch is after the successful root refund gate: fan one cue rather than3, Inferno one rather than repeated pulses, rejected/cooldown/invalid casts silent. New files use existing effects bus, mute, level normalization, restrained prominence and existing fire fallback if unavailable.8 runtime files total7.56 seconds, max measured peak.739; untouched provider masters and provenance retained, separate mobile audition page.

Starter verified,39,443 available reported before generation;8 response billing headers total75 credits. Subscription count had not updated at final query, so balance is a delayed provider reading, not assumed zero cost. No overage or purchases.96 offline suites pass including66 new identity/cast/asset checks and255 original-sound preservation checks. Real browser from isolated pre-change level100 save decodes all8 and executes each actual skill with exactly one routed cue/cooldown (controlled unobstructed target); prior blocked-Sunburst test had0 cue and0 cooldown as intended. Browser testing muted, no claim of subjective sound quality or two-device co-op verification. Evidence docs/art-validation/pyromancer-audio-20261017; listen at /sfx/custom/pyromancer-20261017/. Publication pending.


## [Codex | 2026-10-17] v2.231 — class headwear tuning

U-HEADWEAR-TUNING-20261017 implemented. Removed the overlapping added hood shell on Ranger/Ninja/Reaper/Bladedancer/Warlock. Ranger/Bladedancer now have no added head geometry at any tier; original sculpted hoods preserved. Warrior default uncovered; earned bulky cap/visor replaced by fitted royal circlets. Warlock's ill-fitting shield mask and duplicate floating crown blades removed, natural face retained with the existing Rank10 pact horns. Ninja/Reaper cloth face wraps retained. Paladin default bareheaded; source Cleric's built-in painted metal plate and inner head surfaces selectively masked, fitted bare head/nose retains white hair and editable face; earned golden halos replace helm/spikes. Source geometry/material overrides restore on clear and palette changes clear fittings before repaint. Generic crown removed from Mage/Paladin/Pyromancer/Ranger/Bladedancer/Skylancer. Archmage single ring/two small stars, no duplicate armillary. Pyromancer crossed curved orange/gold flame sheets visible from side, one shared flame pivot; Skylancer feather vanes/quills, rooted Berserker horn mounts; first2 Pirate hats now fitted felt domes and filled curled tricorn brims. Liked Rank10 Admiral hat, Necromancer skull, Beastmaster antlers, Chronomancer clock and Stormcaller lightning retained. Body fitting hashes match pre-change geometry/material colors across all51 looks; stats/rank IDs/save rules unchanged.

Verification:96 offline regression suites,51 body hash/source-restoration cases,51 outfit geometry audit/4080 sampled frames/204 rank gates, max9974 added triangles/45 meshes. Real browser renders51 looks across13 animation modes (3978 frames), stable bind anchors/rebuilds/reduced motion/disposal; localized front/side/back9-view screenshots inspected for11 classes. Existing level100 save enters hub, finite HP; no production storage touched. Visual inspection required several fitting corrections, not accepted from mesh counts alone. Evidence docs/art-validation/headwear-20261017. Both gallery and runtime import versions updated consistently; production pending.


## [Codex | 2026-10-17] v2.232 — progression, chest rewards and HUD

U-PROGRESSION-CHEST-HUD-20261017 implemented:2800ms class celebration plus300ms departure, larger readable notice, protected HUD/controller transition, mandatory choice/no Choose later. Campaign classXP20% slower, tutorial multiplier removed, guaranteed third-defeatRank2 and no starter tutorialRank3. Enemy gear only through rare personal chest drops (normal1.5%-3%, elite8%-12%, better grades with encounter strength; boss/treasure/mimic guarantees; unique relics retained). Cached personal chest rewards restore across reload, host-ID fallback prevents guest reconnect duplicates. KillXP/gold and quest pickups retained. Gold moved to identity class row with bounded compact display; larger rounded-square map, quests under identity/companion, lower journal notices, bigger ten-tick XP tracks/labels. All nearby enemy bars show name and encounter level without adding another stat multiplier. Off-by-default Graphics FPS toggle uses real render frames.

98 offline suites, parser and changed module syntax pass. Actual browser verifies legacylevel100 hub entry, first class choice+Q/Esc/confirm, six tutorial defeats endRank2, enemy chest/no loose gear/full bag/same reward/claim once, unchanged unopened reward after reload, FPS toggle, desktop and390px HUD fit. No production storage touched. Co-op kill/replay/reconnect tested through actual packet handler in isolation; no two-device live test or claim of human-approved balance. Evidence docs/art-validation/progression-hud-20261017/summary.md. Production pending.


## [Codex | 2026-10-17] U-HUB-FIRST-IMPRESSION-20261017 implemented, v2.233

Five-slide cause-and-effect opening, final Skip hidden; purpose-first hub tour ordered Waystone/Briar/continuing campaign/services, live Bag and Interact hints, larger merchants and lower tour framing. Replaced fake mirror actor with confined front/distance-gated planar reflection; themed activity entrances. Straw target dummy with fixed heading, named red Lv0 HP bar and10,000 base HP. Canonical shared mob module/cache, loading-time rig/shader/texture/animation/dash-ghost preparation and cached bone-copy pairs.

99 offline suites pass; focused suites, parser and module syntax rechecked after final tour framing. Actual browser verifies old level100 save, correct story final action, actual tour entry/HUD, mirror, dummy, successful hub/trial loading and real mapped dashes. No production storage touched. Frame trace median7.9ms/p95 10.8ms but183.4ms maximum: intermittent stutters are improved at known first-use paths, not declared solved. Evidence docs/art-validation/welcome-hub-20261017/summary.md. Production pending.


## [Codex | 2026-10-17] U-BRIAR-PLAYTEST-PERFORMANCE-20261017 implemented — v2.234

Fixed measured enemy A* collision hot path, removed Briar ambient drifting specks, batched shallow orchard stairs and stabilized lamp shader counts. Added Auto 3D pixel budgets/Native override and cached GPU-limit queries. Fixed graphics preparation accepting the previous scene’s readiness and unsafe async compilation; wait for current assets/equipment and prepare off-camera/shadow/transparent variants under loading. Stationary worst167.8ms→33.8ms after the collision change; final correctly loaded movement/dash sample worst19ms (median10.4/p9514.6), with no>30ms frames in360frames. Short local measurements, not a universal performance guarantee.

Rebuilt level-doorway dressing store with opaque walls/floor and ray-only roof cutaway; seven orchard tree remnants now use mature trees/solid trunks; actual no-jump stair traversal reaches both landings. Mara explicitly offers her table-top shard; first collection introduces the Rift Keeper, five regional shards, banking and named class-trial unlock through local two-page dialogue. Three Briar savings coffers have unique wood/iron coin models, hinged lids, +gold UI and existing chest/coin SFX; replay pays once. Optional weapon-aware charge teaching cannot block a starter sword. Actual scene blueprint refreshed for Homefields only.

102 offline suites plus parser/module syntax, actual browser interactions, pre-change level100 save, repeated trial/hub transitions and frame traces. No production storage touched; no two-device network test or human art/pacing approval claimed. Evidence: docs/art-validation/briar-playtest-20261017/summary.md. Production pending.


## [Codex | 2026-10-17] U-DIALOGUE-ENDINGS-20261017 implemented — v2.235

Campaign dialogue now preserves per-conversation visited history across topic menus and ends read-line return edges. Terminal/informational endings show a primary Leave conversation; no duplicate footer exit. Remaining optional questions/quests stay separate, empty/redundant topic navigation is suppressed, and talking again can repeat information. Required effects commit before closure; no-op effects do not republish old notes/rewards. Explicit race retry remains repeatable. Service explanations close directly instead of returning to the same menu/auto-opening a shop. Listeners retain a local exit; only the speaker may advance shared dialogue.

103 offline suites pass, including94 primary NPC/preset paths plus optional quest, legacy cursor, race retry, final trigger and co-op authority checks. Actual disposable old-level100 browser session verifies Caleb main/optional exhaustion, closure/reopen and Quartermaster exit; listener UI has an enabled local exit. No production save manipulation or two-device network test. Evidence docs/art-validation/dialogue-endings-20261017/summary.md. Production pending.


## [Codex | 2026-10-17] v2.236 world signage audit

Removed artificial directional/puzzle boards from Black Woods, Winding Cliffs, Lost Canyon, Ruined Keep, prison dungeons, Ice Caves, Storm Coast and Castle Duskmore. Removed revealing waterworks/mirror/folding-shelf/control instructions elsewhere. Retained five Briar village destination signs and seven sparse mountain shelter, workplace and palace/library destination boards. Removed associated signpost collisions via shared definitions; no route, terrain, puzzle, reward or save changes. Beta Briar also loses five artificial puzzle/combat labels.

103 offline suites pass. Actual disposable pre-change level100 save loads; browser traverses both halves of Briar, Hollow, Keep and Sunspire with no captured errors. Keep/prison art snapshots show zero signs and retain mechanisms; no phantom posts in removed areas, five village posts and selected Sunspire labels remain. Library screenshot inspected. Existing floor-aware quest navigation checks pass. No production saves touched. Publication pending.


## [Codex | 2026-10-17] v2.237 Pyromancer palm flames / Warlock access

Pyromancer now has intrinsic Palm Flames, no held weapon or external weapon access. Tap is a short 130-unit forward cone; full charge is a wider 220-unit fan with 1.8x base damage. Shared targets/LOS/height/damage handle PvE and PvP, with magic gear, critical hits, lifesteal, class-hit riders and guest authority following existing paths. Rank scales intrinsic damage like the other signature classes. Distinct bounded flame ribbon VFX and Spell1/Spell2 gestures, shared visual packets, fire basic-attack icon and descriptions. Quartermaster no longer offers an unusable Pyromancer weapon. Arena player also keeps palm flames.

Switching bags the previous weapon, including starters/full bags. Legacy Pyromancer equipment migrates into its container's bag, recovering duplicate snapshot copies once while preserving separately owned identical items. Switching away uses ordinary equipment rules. Warlock now supports all magic and ranged families.

104 regression suites passed; final focused palm-flame suite covers rank scaling, full-bag switches, legacy/idempotent migration, identical owned item conservation, range/cone/charge/wall/height/PvP target dispatch, remote VFX packet and bounded geometry. Parser passes. Actual disposable pre-change level100 browser save loads and switches, bags old weapon and fights without staff/projectiles; tap34 and charge59 damage in the isolated scene, no captured errors. Flame screenshot inspected. No two-device live network match or subjective balance claim. Evidence in this directory. Publication pending.


## [Codex | 2026-10-17] v2.238 equipment workbench

Replaced nested bag dropdowns with direct All / Weapons / Armor & jewelry tabs; weapons retain Physical / Ranged / Magical browsing, including empty categories. Character and clickable equipment slots stay on the left, inventory on the right. Slot clicks select ready-to-equip replacements at highest rarity first; toggle to show level-locked/other-class stock. Clear filter and whole-bag tabs remain available. Inline current-vs-candidate damage/attack timing, defense (including flat defense affixes), or current trinket bonuses; explicit level/class locks. Dedicated scroller, quieter sell actions, capacity/auto-sell summary, focus/scroll retention, standalone responsive CSS. Still independent portrait. Fixed UI readiness using stale saved-hero level rather than live actor. Sell callbacks now use entry identity and stale-world checks.

Beastkeeper sells permanent 7500g Whistle. Before purchase companion slot is disabled and explains why; afterwards it opens owned-only companion selection/stow from bag, including in campaign. Buying/training remain in hub. Purchase guards replay/gold/world, field swaps guard ownership/riding/fallen pets/world and retain each swapped companion's HP/cooldown within scene. Unlock and active companion integrate existing save/checkpoint earnings. No extra bag slot needed.

105 offline suites pass, including100 existing equip conservation/autosave race checks and new filter/rarity/identity/empty-slot/purchase/field-vitals/save-schema tests. Final focused tests/parser pass. Actual disposable pre-change level100 save loaded; deliberately live-level20 verified legendary helmet correctly locked at30, ready helmet equip conserved, every slot filters, off-class staff absent from ready weapons, empty ranged category works. Purchase10000->2500 gold, persisted through real owned-save reload, unlocked picker and selected Cinder in Briar. No captured errors. Screenshot inspected: 1280x720 footer fits, no nested details or exposed HTML. Responsive narrow CSS provided but no physical mobile/controller or two-device co-op playtest claimed. No production saves touched. Publication pending.


## [Codex | 2026-10-17] v2.239 Keep stutter and visible optional objectives

Actual default shoulder/high disposable old-level100 browser profiling covered Keep courtyard, prison entry, flooded drain (1950,-3700,y80), water movement/dash and lamp boundary (310,-940,y180). Stationary water alone did not reproduce severe drops. Including initial transition frames reproduced1081.1ms lamp-boundary frame: threeRender1071.3ms, shader programs100->118, plus98.4ms frame later. Keep varied visible point-light count while approaching braziers, compiling different NUM_POINT_LIGHTS variants in play. Same pattern existed in Frostfell, deep-region art and hub.

Added shared allocation-free nearest-light pool. All three point-light nodes remain visible; only intensity/position changes, including intensity0 outside range/low quality. Existing colors/ranges/powers, fixtures and geometry remain intact. Bounded nearest selection removes map/sort churn. Updated every deep-art wrapper/cache key to retain one scene-owning module instance. Identical after-run: lamp-boundary median6.6ms/p958.5/worst12.5 with zero>30ms frames; water/moving samples worst12.7/13.6ms. Load-time shader preparation stays behind curtain. This proves the reproduced transition fix, not universal sustained FPS or exact user-PC performance.

Shared camera occlusion/sweep now uses scalar slabs plus conservative XZ broad phase instead of many per-obstacle arrays.6000 randomized parity cases pass; sparse1800-box/1000-sweep microbenchmark about1242ms->36ms (synthetic, not game FPS). Direct enemy step support now narrows collision candidates once per movement and reuses them; existing bounded A* unchanged.60 actual old/new movement cases and prior collision tests pass.

HUD active optional objectives are a visible section under main objective, with title and next step/count, no dropdown. Completed history remains in Journal. Progress included in signature; tracker has bounded scroll on crowded/short screens. Actual Sly family-picture quest fixture verifies initial visible row, changed return-to-Sly instruction and completed row removal; no hidden details, no captured errors. Screenshot inspected.

106 offline suites pass. Existing scenes, puzzles, water collision, rewards and saves preserved; pre-change save loaded. No production save changes, physical mobile/controller or two-device co-op test claimed. Evidence before/after/comparison/optional-HUD JSON and screenshot in this directory. Publication pending.


## [Codex | 2026-10-17] v2.240 overhead controls and movement clarity

Mouse attack/dodge now route canvas and transparent look/joystick surfaces through the same binding handler, avoiding blocked overhead clicks without firing on HUD/menu controls. J retained; K is a compatibility dodge alias only for the conventional Shift/Mouse2 mapping when K has no explicit binding; customized mappings win. Dash model afterimages now default off globally; Graphics & appearance offers persisted Dash afterimages toggle, clearing existing echoes immediately, with Reduce motion overriding on. Overhead minimap heading derives from rendered camera view, keeping map aligned while player turns; shoulder/FPS still follow camera yaw.

Browser disposable pre-change level100 save:30 checks pass for six mouse press/release pairs, HUD exclusion, J/K, fixed overhead direction, shoulder/FPS headings, default-off/opt-in/clear trails and actual settings toggle.106 existing offline suites plus new focused overhead suite pass; inline parses. No production saves modified. Publication pending.


## [Codex | 2026-10-17] v2.241 settings visual grouping

Game options card now uses stronger2px group borders, gold expanded boundary/left inset, distinct header divider/background, stronger option/slider borders and keyboard focus outlines. Scoped to game-options; achievement Records styling unchanged. Browser old-save fixture passed all controls/settings checks, actual Controls/Graphics switching confirmed one open section and no horizontal overflow; screenshot reviewed. Inline parser passes. Cosmetic change only; no save/gameplay alterations.


## [Codex | 2026-10-17] v2.242 fullscreen shortcut

Added rebindable Toggle Fullscreen action default0/Num0, respects existing assigned keys. Routes before game/menu mode gating, ignores text fields, rebinding, modifier shortcuts, editor and repeats. Fullscreen button shows dynamic assigned keys and updates on browser fullscreenchange; unsupported/rejected API promises handled. Browser old-save settings/control fixture passes; instrumented real keyboard-event path requests0 times for typing/repeat/modifiers, once for0 and once forNum0. Browser event updated fullscreen label; embedded browser does not retain OS fullscreen, so no physical OS display claim. Inline syntax and focused controls/camera suites pass.


## [Codex | 2026-10-17] v2.243 dialogue keyboard selector

Hub/campaign/Rift Spirit conversations now visibly select enabled choices with yellow outline and keyboard hint. W/S and Up/Down wrap among visible choices, optional summaries and exits; rebound Interact(defaultE) confirms, held E ignored and existing250ms arming respected. First main choice selected when ready, mouse/Tab/Escape/Q preserved. Legacy Shade also supported. Disabled listener responses remain excluded; no quest authority change. Reset arming flag on shell replacement to prevent stale lock. Browser disposable old-save campaign and Quartermaster paths verify actual focus/outline/wrap/optional expansion/single E activation; listener exits without host choice. Seven focused story/quest suites pass (94 ordinary endings,29 topic menus, authority, ledger/state/prison/Gus); parser/module syntax pass. No production save changes.


## [Codex | 2026-10-17] v2.244 completed campaign replay starts

Completed campaign gates and Waystone destinations offer first district, second district or boss. All8regions use authored scene names and existing builders; incomplete visits retain regular first-area progression. Direct enterZone target validated by actual per-save zoneDone; invalid targets fall back first area, invalid zone rejected before bank mutation. Selected scene loads once before checkpoint and party broadcast; host packets tell guests exact area directly without intermediate first-area load or requiring guest personal completion. Replay menu cancel returns correct hub/travel view; stale/double callbacks guarded. Existing story flags/quest rewards not fabricated.

Real browser disposable level100 old-save matrix verified24/24 authored scenes, correct stage/checkpoint and retained level/gold; all8boss scenes spawn bosses, final king proper. First-clear entry and portal/Waystone/cancel tested, screenshot reviewed.107 existing offline suites plus new103-check replay suite pass (108 suites total). Tests include unlock/invalid-area/guest sync and checkpoint behavior. Actual two-device co-op not claimed. No production saves modified.


## [Codex | 2026-10-17] v2.245 weapon aura and cosmetic icon repair

Cosmetic weapon glow no longer changes source color or emissive paint. Replaced repaint/strong edge lines with separate normal-expanded BackSide rim aura, additive transparent/depth-tested, no depth/shadow writes or point lights. Subtle silhouette energy uses shared base geometry and separately owned shader materials. Toggling/color switching isolated per actor, off hides shell; clearWeapon disposes shell material without disposing shared asset geometry. Elemental paint traversal skips shader shells. Existing intrinsic/dual weapons and bag portrait use shared path. Hero/module cache keys advanced.

Browser old-level100 fixture verifies36 weapon/glow/off combinations across hammer/sword/bow/staff/scythe/pirate, exact material/color/emission preservation, no captured errors. Independent shared-material actor/geometry test passes; screenshot inspected and intensity tuned for visible restrained rim.108 existing offline suites plus focused aura suite pass (109 total). Wardrobe18/18images load. Confirmed missing custom art cape-winter.png and glow-gauntlet.png receive existing suitable fallback icons; fixed literal image-path audit finds no other missing assets. Icon briefs recorded in icon-audit.json. No production save manipulation or physical two-device test claimed.


## [Codex | 2026-10-17] v2.246 tutorial menu keys

Early safe-practice lesson teaches current Interact(defaultE) chooses/continues, Q backs/closes, W/S/arrows move yellow dialogue selection. Dedicated keycaps; tip dismiss captions showQ/Esc; conversation Leave caption updatedQ/Esc. Map tip now reflects fixed overhead and camera-oriented other views. Ordinary menu/pause focused enabled button/summary can activate with rebound Interact, no arbitrary auto-choice, ignores typing/modifiers/repeat/editor/rebinding and leaves dialogue authority unchanged.

Browser local server/session recovered after runtime reset. Disposable pre-change save trial shows lesson and correct keycaps/captions, screenshot reviewed; real browser keypressE opens focused Settings andQ returns to pause;Q closes tutorial.18 prior menu shortcut tests plus8 new focused selection safety assertions and94 dialogue-ending paths pass, module and inline syntax pass. No production save changes.


## [Codex | 2026-10-17] v2.247 weapon identity and companion levels

Equipped weapon now always visible inline under class/gold, rarity color retained, full-name tooltip and wrapping; hidden-details toggle removed from view. HUD ResizeObserver measures identity/companion stack so quest tracker follows without overlap, including wrapping labels. Companion HUD uses separate non-wrapping Lv badge, custom name ellipsis/full tooltip, projected nameplates and co-op name packets include level.

Existing5 paid training increments now displayLv1..6 with no new save field/XP or pricing/power rebalance. Legacy trained ranks map immediately; malformed/out-of-range rank sanitized. Beastkeeper shows current/max level, five upgrade pips, next-level cost and Max state. Training validates owned pet at hub, updates live maxHP while preserving missingHP, refreshes HUD and saves.

Disposable pre-change level100 browser:13checks pass (weapon visibility/change, companionLv1, paidLv2/cost/HP, trained reload, Lv6/cap, identity/pet/quest stacking). Screenshot inspected; no production save changes.110 offline suites pass, including new companion tests for all5 purchases/exact costs/cap/legacy ranks/guards; two minimal DOM stubs extended for after/resize geometry, previous assertions unchanged. Physical mobile/two-device co-op not claimed.


## [Codex | 2026-10-17] v2.248 ready quest hand-in priority

Explicitly marked28 authored hand-in/progression choices across11 campaign/hub-return books. When requirements match and effects add actual progress, shared story view offers only those choices, no repeated reminder/lore/topic detours. Hidden stale choices and topic requests rejected by transaction validation. Real reward/outcome choices preserved (Flint reward types, Roland return/keep); duplicate Rose flavor turn-in consolidated to primary ready response. Ordinary incomplete/refusal/apology routes remain available before requirements complete. New open resolves saved reminders to a reachable ready node through navigation that changes no flags/items/quests/rewards; never auto-consumes or grants rewards.

Ready Waystation return requests go directly from keeper interaction to delivery dialogue, skipping services/questions until turn-in. Ready choice receives yellow quest badge and existing keyboard selector. Closing remains allowed. No story prose, quest conditions, rewards, stable IDs or co-op ownership protocol changed. Current-story and state/UI cache keys advanced.

111 offline suites pass. New154checks cover28 hand-ins, ready-only filtering, missing items, stale requests, atomic/once-only effects and old saved reminder redirects. Castle/Rose tests now exercise refusal/apology before all requirements, explicitly test suppressed stale ready responses while retaining meaningful outcome/reward tests. Actual browser disposable level100 save verifies Mara incomplete/ready/delivery/receipt and Smith ready request skipping services;9checks pass, screenshot reviewed. No production saves modified or physical two-device claim.


## [Codex | 2026-10-17] v2.249.0 — Bag pause protection

Shared openBag now begins the same pause session as Esc, covering keyboard, HUD and NPC bag access, refreshed filters and nested equipment panels. Solo time freezes; co-op world continues with held, visible invulnerable avatar and Paused presence. Resume clears protection; PvP exception unchanged. Browser checked old level100 save, Tab/HUD entry, Tab/Q exit, nested Stats, direct damage and simulated co-op state. Evidence: docs/art-validation/bag-pause-20261017.


## [Codex | 2026-10-17] v2.250.0 — Chess scroll-wheel zoom

Added board-centered wheel zoom to existing 3D orbit camera, range32..240, retained current default view and rotation. Side-panel scrolling, flat view and browser zoom shortcuts excluded; gameplay camera preferences and chess state untouched. Added short control hint.19 new zoom regressions pass plus existing chess experience, clock, choreography, rules and cape suites. Actual isolated old-save browser verifies7 cases and visibly checks close/wide extremes. Evidence: docs/art-validation/chess-zoom-20261017.


## [Codex | 2026-10-17] v2.251.0 — Chess pre-moves

Added one private pre-move via click/drag in3D or flat view, purple highlights, explicit queued-move/cancel control and right-click cancellation. Local queue waits for authoritative animation completion, rechecks engine legality and current seat/round/clock, then sends once using latest host revision. Discard invalidated moves; clear on leaving/history/new match. No network/save schema changes. Fixed immediate projected hit-target positioning after render so fast3D drags remain reliable.113 suites pass; focused chess tests rerun after hit-target fix. Actual isolated old-save browser verifies host execution, both views/click/drag, cancel and simulated guest rev91 request after acknowledgement. Evidence: docs/art-validation/chess-premoves-20261017.


## [Codex | 2026-10-17] v2.252.0 — Chess lobby, independent Thomas games and history keys

A/D and Left/Right navigate local history, returning to Live at latest; protect editors/modifiers. Added host-authoritative ChessSession/ChessRoom modules with independent per-player Thomas matches/engines/clocks/history plus a shared friend duel. Co-op table opens keyboard-accessible lobby: Play/Resume Thomas, explicit Challenge/Accept/Decline, Resume friend match, Watch friend vs Thomas. Read-only spectators keep camera/flat/history controls; no moves/config/resignation. Board notice announces incoming challenges; returning to lobby preserves them. Private matches pause when owner leaves/watches, preserve positions/config; late engine replies ignored. Timed duel disconnect resets readiness, both players confirm to resume. Session IDs/revisions validated; premoves remain private and execute only for correct match. Hard-Thomas cape granted only to actual owner/winner in solo or co-op. NPC conversation ownership remains separate. Character saves unchanged.

Chess close-up uses viewed participants/Thomas and keeps unrelated seated players, beacons/nameplates off the board. Standing spectator fades only if blocking. Single-player still enters Thomas directly.114 suites pass; new room suite expanded to70 checks and focused regressions rerun after final presentation changes. Two browser clients use an isolated BroadcastChannel test adapter with actual social payloads and Stockfish, plus old-save solo check; no physical Internet/PeerJS verification claimed. Evidence: docs/art-validation/chess-lobby-20261017.


## [Codex | 2026-10-17] v2.252.1 — Chess rematch packet safety

Final review: new friend match instances now advance round identity, and human move requests carry/validate both round and revision. A delayed prior-match move is rejected even if its revision matches a newly reset match. New-round presentation clears the previous move-sound identifier. Existing private and shared game logic unchanged; regression covers stale and current-round requests.


## [Codex | 2026-10-17] v2.253.0 — Current Settings from title

Title Settings now opens the same organized current game-options renderer as pause, replacing legacy More/audio-only screen. Explicit title/pause origin survives option refreshes, camera changes, key binding and Help returns; controller dialog retains underlying screen. Back/Q/Esc return to title or pause correctly; in-game entry explicitly clears any earlier title context. Title never exposes stale world trial-exit controls. Shared preference persistence remains intact; no character save load required.30 new renderer/context checks pass plus menu shortcuts/controller invert/pause suites; inline syntax compiles. Actual isolated browser tests title settings, submenus/toggles/Q/Esc/persistence, loads old level100 Normal save and confirms pause Settings return. Evidence: docs/art-validation/title-settings-20261017.


## [Codex | 2026-10-17] v2.254.0 — Clear menu keys, stable quest HUD and co-op faces

Added prominent separate Choose/continue and Back/close tutorial key cards using current interaction binding; clearer Skill 1 combat purpose; journal notices show current keyboard shortcut and update on rebinding. Quest tracker now checks actual background menu mode before all render branches and cannot reappear during NPC conversations; immediate UI hiding plus conversation CSS protects transitions.

Initial, position and host-relay packets now carry normalized eye/mouth/brow/offset settings. Peer rigs detach inherited source faces without disposing shared resources, build their own model-fitted faces, replace on customization changes and release owned face geometry/materials when reaped. Old packets receive deterministic defaults.

Texture loader now retries transient image failures with bounded delays and a standard image decoder fallback after bitmap errors, retaining source sharing and sampler/orientation settings; shared loader import is versioned through import map and revalidated. Diagnostic failures capped at20. All referenced base-color files exist; this verified recovery path does not prove the friend's exact missing-texture cause is resolved.117 suites pass; actual isolated old-save browser verifies tutorial, rebinding, Caleb background ticks, six peer model faces/live changes and forced decoder failure recovery. Evidence: docs/art-validation/onboarding-coop-20261017.


## [Codex | 2026-10-17] v2.255.0 — Treasure Sprint loading repair and finish pass

Reproduced hub entry stall: stale hubArt on reused world blocked loading after Sprint renderer was ready. Clean Sprint scene state, mode-aware hub readiness, course/attempt loading identity and explicit warmup reset fix entry and same-course retries. Autosave protects campaign resume; practice finish claims are ephemeral and grant no gold/gear; campaign chest remains rewarded. Clear stale loot/clue overlays on entry.

Added wide launch/clear first gap, extended lift crossing, matching thin colliders, brighter detailed palace-kit palette, readable race HUD/current controls/progress/contextual platform tips, visible timed outlines/amber warning, checkpoint recovery and scored three-second fall penalties. Per-course bests retained in bounded validated records; idle/loading/menus excluded. Results show running time/falls/penalty with keyboard retry same course, new course and hub return. Co-op finishing stays local/protected while friends race; explicit host retry starts a shared round, duplicate/stale attempt messages ignored. Live mover guidance, phase-index invalidation and single pre-integration rider carry repaired.

119 regression suites pass, plus focused final HUD checks; 500 seeds /10,806 hops cover every active family. Actual isolated old-save browser integration verifies entry/warmup, clock, falls, pause/bag, finish/retry/timeout/new course/hub return, simulated host/guest rounds, lift/phase physics and campaign rewards/exit. Level1 Warrior physically traverses seed68 with basic inputs and no falls. Evidence: docs/art-validation/sprint-finish-20261017; blueprint: public/design/treasure-sprint/route.svg. Pacing/fun and Internet co-op latency still require human playtest.


## [Codex | 2026-10-17] v2.256.0 — Mirrored co-op chests, individual rewards

Enemy chest existence/location/rarity now come from the host, rather than independent guest kill rolls or drops at a guest position. Scene-scoped versioned manifests synchronize placed/dynamic/enemy chests without sharing personal opened/claimed state or inventory. Each player gets one personal reward/reveal; either can collect first. Full bags and auto-sell remain local. Stable reward keys and saved claims prevent replay duplicates; claimed host drop descriptors remain available for late arrivals. Mimic removal follows shared combat, room/snapshot chest duplicates collapse, stale/malformed scenes and revisions are rejected, replacement host streams supported. Hub Sprint reward rules unchanged.

120 regression suites pass; 44 focused chest checks and 22 real-browser checks across two rendered pre-change save instances connected by a reliable local WebRTC data channel. No browser errors. Evidence: docs/art-validation/coop-chests-20261017. Public PeerJS signaling/TURN/Internet latency not independently retested.


## [Codex | 2026-10-17] v2.257.0 — Safe skill/passive choices and bag verification

Rank celebration, skill/passive choice and review, first-skill explanation, dash lesson and legacy upgrade paths now initialize the same pause session as Esc/bag. Upgrade mode is included in world-scoped damage protection and co-op live background updates: solo freezes; co-op holds the visible protected player with grey Paused presence while allies/world continue. Confirmation/resume clears protection. Bag's existing protection verified via direct entry and Tab toggle. Required choices and current competitive PvP pause exception remain intact.

120 suites pass, including42 pause regressions,62 celebration checks plus11 staged transitions, and2873 class progression checks. Actual isolated pre-change-save browser passes21 checks with no errors: hits/falls, freeze/live timing, held position/presence, real rank banner to skill/passive cards, choice review/confirmation, first-skill lesson, Tab toggle and restored vulnerability. Evidence: docs/art-validation/upgrade-protection-20261017. No Internet transport change.


## [Codex | 2026-10-17] v2.258.0 — NPC quest and interaction alignment on guest displays

Reproduced double render-DPR division in CSS world labels: .66 rendering displaced a quest marker329.697px horizontally. Removed duplicate scaling from NPC interaction/quest/companion labels and related progression/social DOM projections. NPC renderer publishes current-world visible body-top anchors including placement offsets/size; hub and campaign NPC interactions and quest markers use them with existing unloaded-model/prop fallback. Refresh interaction prompts after current camera matrices. Focused quest badge joins interaction pill to prevent overlap; prompt text cached between changes, rebound keys retained. No network world-position changes.

121 suites pass with final focused reruns;117 label checks across6 DPR values and host/guest roles. Actual isolated old-save browser passes78 checks across all3 camera modes x3 render scales x2 roles, current-frame turns and rebinding, no errors. Before/after screenshots and measurements in docs/art-validation/npc-labels-20261017. Browser DPR2 is page-local simulation; OS/user settings and saves remain untouched.


## [Codex | 2026-10-17] v2.259.0 — Detailed co-op companion models for every pet

Fixed renderer's dragon-only peer filter, which sent shepherd and other companions to legacy fallback art. All10 living same-scene companion types now share the detailed local rendering path. Stable peer objects, own materials/skeletons and canonical old module aliases prevent model churn or cross-pet resource damage. Validated pet IDs/positions, legacy packet defaults and additive attack timing; existing dragon/rest fields preserved. Legacy shepherd/Cinder/dragon receive recognizable shapes, and peer fallback body rendering respects campaign-half/Rift Hall boundaries.

122 suites pass;82 focused companion checks,73 actual old-save browser checks through reliable local WebRTC loopback and guest handler. All10 models visually inspected together, plus shepherd close-up. Tested movement/attack/rest, death/revive/switching, local/remote material isolation, disconnect/scene cleanup and mounted/flying dragon breath. Evidence: docs/art-validation/coop-pets-20261017. No save schema, combat balance or shop changes; Internet signaling/NAT unchanged.


## [Codex | 2026-10-17] Shipped trainer class glows - v2.260.0

All 17 trainer cards now define themed accents; the twelve previously generic gold cards use the same existing gradient/icon/hover/equipped glow treatment as the five colored classes. Browser-verified all cards with an isolated pre-change level100 save and no console errors. Class progression:2873 checks across17 classes; onboarding/co-op:21 checks plus lesson/save guards passed. Cosmetic only; saves and class mechanics unchanged. Evidence: docs/art-validation/trainer-glows-20261017/preview.png.


## [Codex | 2026-10-17] Red menu exits - v2.261.0

Added a shared top-right red X to overlay menus (pause, bag, shops, trainer, stats, records, settings, journal, character creation and nested confirmations), plus NPC conversations, chess lobby/board, inspection panels and mirror. Buttons delegate to the existing safe Back/Cancel/Resume handlers; scrolling retains access, keyboard focus stays on the primary dialogue option, and close never buys/deletes/resigns/disconnects. Required rank choices stay mandatory (X disabled until the cancellable review); main title has no parent menu. Observer is scoped to menu DOM with batched refresh, not the game world.

Verified:36 actual-browser old-save checks plus manual scrolled red-X click/resume, screenshots and no console errors. Targeted checks:10 safe-exit,18 keyboard plus focused-E checks,21 onboarding/co-op,42 pause,76 chess-room,33 chess-experience,94 dialogue paths, inline syntax. Evidence: docs/art-validation/menu-close-20261017/.


## [Codex | 2026-10-17] NPC identity and interaction clarity - v2.262.0

Nearby campaign NPCs now have small readable names above their local rendered models, with a gold outline for the current interaction target. Covers campaign/trial/beta NPCs, named rescue actors and the legacy Shade; existing hub station signs stay authoritative to avoid duplicate hub text. Names hide behind walls, offscreen, on scene changes and in menus/dialogue; overlapping labels prefer the focused/nearer NPC. Reused DOM and short cached visibility checks avoid rebuilding names every frame.

The jumping world-space E pill is replaced by one stable clickable action dock above the skill bar: current binding, target/action, and service/quest cue where applicable. Uses the original reachable target and interaction callback, preserves touch/controller controls, never changes quest or co-op authority. Nearby objective arrow is suppressed only when that same target is already presented by the dock.

Verified:81 actual-browser old-save checks across18 host/guest-role x graphics x camera combinations, current rendered-head projection, stable action placement, rebinding, camera turns, menu/dialogue hiding and click-to-talk. No console errors. Targeted checks:17 nameplate/occlusion/crowding/lifecycle,117 DPR/anchor/role checks,21 onboarding,18 menu keyboard plus focused-E,42 pause,94 dialogue paths and inline script syntax all pass. No saves or network packets changed. Evidence: docs/art-validation/npc-nameplates-20261017/.


## [Codex | 2026-10-17] Companion pad healing and accurate death health - v2.263.0

Healing pads now heal living local player and companion occupants independently of whether the owner is injured/on the pad. Height/radius checks include grounded/hovering companions; finite pads share their existing fractional charge fairly between occupants, infinite/locked/spent rules remain. Dead pets are never revived by a pad. Each client heals its owned companion and uses existing snapshots; peer proxies are not locally healed.

Pet damage/death now updates the HUD immediately; fallen companion identity/max health is retained transiently with a desaturated portrait and Fallen/0 HP instead of stale10 HP. A lightweight health-change check also refreshes passive/other heals without rebuilding the whole HUD each render. Contradictory dead co-op pet packets normalize to0 HP, absent pet snapshots clear the prior peer model/health, and existing Beastmaster1 HP last stand stays alive. Return to the Waystation restores normal companion behavior. No save-format/network-packet changes.

Verified:125/125 regression suites.36 focused health/pad/HUD/peer checks.20 actual-browser old-save checks include all10 companions healing via the engine pad update with a full-health owner outside the pad, simultaneous player/pet healing, immediate10-to6-tofallen0 HUD, owner snapshots through a real reliable WebRTC loopback into shipped mkPeer/applyPos, peer death cleanup and no pad resurrection. No browser errors. Evidence: docs/art-validation/companion-health-20261017/.


## [Codex | 2026-10-17] Nonblocking rank-up - v2.264.0

Removed the2800ms frozen announcement plus300ms fade. A compact rank/reward banner now plays for900ms while movement, attacks, HUD and controller input remain live. It allows a bounded800ms landing window, then opens the existing mandatory protected skill/passive choice immediately. Choice header explicitly states earned rank and reward type. Chained rewards do not repeat the wait. Player level-up presentation and distinct SFX remain.

Pause/menu/loading/hidden-tab activity suspends the prelude; world/player/class/death and pending-rank guards prevent stale modals, with interrupted rewards requeued. Input clearing, solo freeze, co-op grey presence/invulnerability still begin at the actual choice through beginPause. No choose-later or skip path was added. Retains reduced-motion and one rank sound per XP transaction.

Verified:125/125 regression suites.24 actual-browser old-save checks cover movement and attacks during banner, real controller polling, usable HUD, rank context, forced selection/confirmation, manual pause/resume, co-op world/presence/damage protection and chained rewards. Progression tests cover short clock, hidden/menu suspension, stale/dead/downed/class transitions, bounded landing wait and distinct player/class notifications. No browser errors. Evidence: docs/art-validation/smooth-rank-up-20261017/.


## [Codex | 2026-10-17] Mana economy across all17 classes - v2.265.0

Rebalanced136 current skill choices with explicit costs (53 previously fell back to12); retained legacy identifiers. Every baseline class can afford a complete opening rotation and several early skill uses. Repeated casting now regenerates1.25%max mana/sec for4s after spending, then returns to3.5%, scaled by existing class and Manafont modifiers. Basic hits restore1 mana at most once per0.65s across all targets; removed generic12-mana basic-kill refunds. Preserved class-specific kill rewards, free Reaper souls, cost discounts, echoes and capstone refunds.

Mage magic-hit extra2 shares the recovery cadence; empowered basics preserve25%max mana so saving for skills remains possible. Manafont's extra10 is now part of the actual maximum (rather than overfilling its HUD pool); choosing/respeccing/equipping classes refreshes maximum mana immediately. Refunded no-target skills preserve the prior recovery delay. Guest/PvP recovery uses confirmed positive damage receipts with existing world/player/class/token guards; no new packet authority or save format. Tutorial/build help explains recovery.

Verified:126/126 regression suites,537 focused checks covering34 class paths, all136 costs, timed recovery, pool limits, Mage reserve, multi-target cadence and confirmed/duplicate/stale/blocked guest/PvP receipts.67 muted real-browser checks load a pre-change level100 save, verify all17 classes, actual skill use/rejection/refund, actual solo hit and guest hit/receipt dispatch, Manafont and HUD costs. No browser errors. Constant-cooldown simulations without basic attacks or optional sustain encounter mana limits4-18.15s into a burst; this is a baseline economy model, not a human combat playtest. Evidence:docs/art-validation/mana-economy-20261017/.


## [Codex | 2026-10-17] Co-op chest reveal reliability - v2.266.0

The two-instance baseline did show guest rewards and scrolling; the friend's exact setup/symptom is not reproduced. Fixed OS reduced-motion overriding an explicitly disabled in-game preference. Replaced the reel's exclusive Element.animate dependency with small requestAnimationFrame-driven transforms; background/throttled frames cannot swallow the entire scroll. A250ms opening grace prevents an interaction edge on the pickup frame from immediately skipping. Intentional reduced motion, correct winner, sound ticks, bound E/controller/mouse skip, queued rewards, scene cleanup and independent claim records remain. Asset URLs refreshed.

Verification:127/127 regression suites,18 focused animation/preference/skip/hidden-tab/queue checks,28 real-browser two-instance checks with independent old saves over reliable WebRTC. Measured the guest reel transform changing through host snapshots, correct settlement, explicit Off with OS Reduce On and Element.animate absent, actual updateWorld proximity pickup in both clients, host/guest opening order, full bags, reconnects and duplicate prevention. The harness console records a MutationObserver null-target error during initial loading; game-window error collectors are empty and all chest assertions pass. Exact remote friend environment still needs confirmation. Evidence:docs/art-validation/coop-chest-reveal-20261017/.

Also refreshed the isolated palm-flame test fixture's missing recomputeArmor dependency introduced by the previous mana-pool change; it now asserts pool recomputation on class switch. No additional combat behavior changed in this pass.


## [Codex | 2026-10-17] Remove obsolete teammate cubes - v2.267.0

Removed the living teammate's5x5 team/id cube and downed ally's pulsing6x6 red cube from MP.drawPeer. Retained real character/downed body, names, class/level and health labels, team label colors, downed/revive state, paused grey presence and companions/summons. No save/network changes.

Verified24 focused render-branch checks,82 co-op companion checks and42 pause regressions, plus inline syntax compilation. Muted real browser loaded an old level100 save and rendered a named80/100HP co-op ally without the obsolete overhead marker. Evidence:docs/art-validation/peer-markers-20261017/.


## [Codex | 2026-10-17] Gold visible in every spending menu - v2.268.0

Added one consistent coin/Your gold row to all10 spending screens: Drillmaster, paid respec, Quartermaster, weapon comparison, equipment chest shop, Fortune's Bag, Beastkeeper, Stylist wardrobe/makeover and dungeon preparation. Explicit data-menu-wallet opt-in keeps free/unrelated menus uncluttered. Row is sticky, comma-formatted, accessible, wraps large balances and reserves room for the red close button. Replaced duplicate prominent balance headings; existing prices and purchase/save code unchanged.

Shared wallet mounts during showOverlayHTML and refreshes on existing HUD updates without rerendering staged options. Dungeon preparation reads the selected dungeon profile and labels Dungeon gold; it never displays campaign gold in its place.

Verified:129/129 regression suites;28 focused wallet lifecycle/currency/format/coverage checks;49 desktop plus49390px browser checks with old saves. Actual charter/respec/chest/makeover/dungeon-upgrade purchases update balances, staged respec survives gold refresh, zero/large values remain readable without close-button overlap. Scrolled to last trainer charter by keyboard; wallet remained visible at y28-78.75 in720px viewport. Evidence:docs/art-validation/menu-gold-20261017/.


## [Codex | 2026-10-17] Quieter co-op combat audio - v2.269.0

Teammates now hear successful basic/charged attacks and skill casts. Bounded audio-only recipes capture existing procedural and file cues, including Pyromancer skills; otherwise-silent skills get one thematic fallback. Nearby ally gain is0.55, fades beyond260 world units, silent at1600. Own audio and listener mute/SFX settings remain unchanged. Guest impact sound on host follows same quieter distance mix.

Host authenticates sender, relays to other guests excluding source; scene/peer/sequence checks reject echoes, duplicates and stale-world packets; bounded cues/token bucket limit spam. Cooldown, insufficient-mana and refunded casts do not send sounds. Muted/unloaded senders still transmit recipes without duplicate fallback cues. No save or combat authority changes.

Verified52 focused capture/protocol/actual gain checks and130 regression suites;16 muted browser checks across two old-save game instances using bidirectional local WebRTC, actual attack/charge/skill dispatch and host wireGuest handler. Third-connection relay observed; no subjective or remote-hardware sound mix claim. Evidence:docs/art-validation/coop-combat-audio-20261017/.


## [Codex | 2026-10-17] Modest enemy chest frequency increase - v2.270.0

Raised non-guaranteed enemy chest chances by25%: ordinary1.875%-3.75%, elites10%-15%, preserving encounter-level progression. Early ordinary average changes from one per67 kills to one per53. Rarity tables, guaranteed boss/mimic/goblin rewards, unique relics, training exclusions and host-only rolls/independent co-op claims unchanged. Updated encounter script cache key.

Verified encounter/reward suite300427 checks plus3 actual guest authority checks;44 co-op chest checks;200000 rarity-table interval samples;18 reveal and38 shop checks. Six muted browser checks load pre-change level100 save and verify actual loaded rates, guarantees and exclusions. Evidence:docs/art-validation/chest-drop-rate-20261017/browser.json.


## [Codex | 2026-10-17] Co-op Rift Hall local hero visibility - v2.271.0

Reproduced symmetric missing local hero on both clients. Rift Hall sets a Three Color background, which forces a renderer clear even with autoClear=false; later queued peer renders erase earlier local hero. flushHero3D now explicitly marks first pass. Later hero passes temporarily suppress the background and restore it in existing finally cleanup; first pass still draws room background, and shared depth continues to occlude bodies normally. No player/network/save visibility flags changed. Cache refreshed for hero renderer.

Verified22 actual flush/background composition tests (one/two/six queued bodies, single depth clear, restored background including exceptions),131 regression suites, both old level100 saves, paired local client hall entry and two exit/reentry cycles using actual host zone packets/guest handler. Before/after/reentry screenshots verify both heroes now appear on both clients. Local paired fixtures, not remote-human validation. Evidence:docs/art-validation/rift-party-visibility-20261017/.


## [Codex | 2026-10-17] Rift Hall class icons face viewer - v2.272.0

Replaced wall-aligned double-sided class icon planes with upright camera-facing sprites. Same textures,86x86 size and opacity; shifted to front of portal surface so the open rift does not veil them. Both portal rows remain readable along aisle approach without mirrored backs. Portal arch/layout/labels/class mapping and interactions unchanged. Refreshed entire imported art cache chain.

Verified24 actual Three icon orientation/depth/disposal checks,22 co-op party render checks,32 hub transition checks, Hall assembly and shard ledger suites. Muted old level100 save loads; inspected east row, west row and central aisle in game. Evidence:docs/art-validation/rift-portal-icons-20261017/.


## [Codex | 2026-10-17] PvP class-appropriate weapon auto-selection - v2.273.0

Arena class buttons now select a deterministic on-class weapon. Weapon picker lists only supported archetypes; intrinsic Pyromancer/Monk/Reaper/Pirate weapons display as fixed class weapons. Shared equip resolver validates stale/Fair/random loadouts when building the player and when changing class through Free Respec. Fair Mode no longer gives every class a sword. Compatible manual choices and chosen rarity retained; randomization chooses within class family. Apply behavior unchanged; no campaign bag exchanges are performed by resolver.

Verified250 focused checks across all17 classes normal/Fair, intrinsic weapons, stale configs, compatible manual choices and bag preservation;133 regression suites;29 muted browser checks: old level100 save, real class-selection/Apply handlers, basic attacks across7 representative classes, Fair Mage, Free Respec and exact campaign gold/stash/hero/classes/classId restoration. Evidence:docs/art-validation/arena-class-weapons-20261017/.


## [Codex | 2026-10-18] Clear PvP setup and detailed Arena service stations - v2.274.0

Replaced long flat Arena setup list with Fighter, Arena & rules and Practice bots tabs. Class cards lead with starters; compatible weapon selection retained. Grouped strength/equipment/build controls, optional companion section, selected-loadout summary and sticky Apply/Back/Leave footer. Strong section borders/selection states, keyboard focus and shared red close. Fair controls show actual standardized values; solo bots and host-only map/rule controls explain restrictions. Preserves loadout randomization, random respec, manual builds, companions, maps and party settings. Responsive390px layout keeps footer and close in view without horizontal overflow.

Added original Arena station art: red/brass armory console with planks, drawers, banner, crossed swords, axe and shield displays; stone/brass Waystation arch with animated cyan gate and readable sign. Shared geometry and static instancing reduce110 initial draw calls to36 including signs,4074 triangles, no added lights. Models follow staging height including lava; fitted invisible colliders and supported platform footprint; reduced motion, scene disposal and fallback rendering preserved.

Browser audit also fixed selected Arena companions never spawning, campaign quest tracker and Briar map label leaking into Arena, and an invisible hub Waystone/cheat interaction exposed in Arena. Campaign escrow and progression unchanged.

Verified134 regression suites,40 focused geometry/lifecycle/menu checks and250 class-weapon checks;22 desktop plus21 narrow390px interaction checks using isolated pre-change level100 save. Real menu handlers exercised tabs/class/gear/Fair/maps/builds/bots/pets/randomization/Apply; selected pet and2 bots spawn; campaign gold/stash/hero/class/builds restore exactly. Guest restrictions tested locally, not remote human co-op. Actual red close returns to Arena. Inspected station render, desktop and mobile layouts; close/footer inside390x844, no content horizontal overflow. Evidence:docs/art-validation/arena-polish-20261018/.


## [Codex | 2026-10-18] Co-op transition and catch-up repairs - v2.275.0

Audited party transitions and save boundaries. Reconnect place packets now include campaign quest counters; enterZone installs them before building the room and capturing its checkpoint. Same-room follow-up packets apply authoritative counters without resetting the guest hero. Real paired transport testing caught this second counter path.

Arena guest packets now rebuild changed maps and shared Fair/team/powerup rules, explicitly apply Off, preserve personal custom strength/gear preferences across Fair toggles, and leave duplicate packets harmless. World snapshots identify the Arena map. One complete escrow restore now serves explicit exit, host return and fallback hub entry, including all companion ownership/active/name/training fields before hub persistence.

Sparring Room uses its own party scene sentinel and catch-up packet. Guest entrance/exit requests require an authenticated living peer in the correct room within actual door range/height; host changes synchronize both clients. Chosen companion spawns immediately. Existing independent no-reward practice bouts remain unchanged. Hub/Hall/practice transitions no longer leave guests in the wrong room. Abyssal/Gauntlet catch-up now detects a new run seed even on the same floor/boss index.

Verified135/135 regression suites,63 focused transition/permission/escrow checks,44 independent chest transaction checks and82 companion checks covering10 pets. Muted old level100 browser save:57 checks across all8 campaign zones/areas0,1,boss, hub/Hall/practice/Arena, stale snapshot rejection and preserved earnings/save data. Separate host/guest Chrome tabs over actual local ordered WebRTC verify campaign catch-up/second area/boss, own gold, Hall return, guest practice request, Arena Fair/map/Off changes, complete return and both independently claiming the same chest. Scope is local clients, not remote-human Internet testing or a full combat playthrough. Evidence:docs/art-validation/party-transitions-20261018/.


## [Codex | 2026-10-18] Campaign boss tactics and challenge - v2.276.0

User reports all bosses too easy, specifically Marksman, and wants environmental strategy partly necessary. Added a campaign-only tactical damage policy shared by normal hits/companions and status damage. Fixed statusDamage bypassing sealed armor/exposure, guest execution deleting bosses, peer/pet altitude missing in host flank evaluation, and party-size changes failing to scale new opening budgets. No trial/PvP/secondary-mode rebalance, no adaptive enemy scaling to the player's gear, no map/story replacement.

Brute heavy guard requires a cart/stone stagger before finishing; recover/stagger meaningfully reward attack timing. Marksman first-perch burst stops at55percent for its real relocation; a shot blocked by3D stone cover gives a four-second exposed recovery, while climbing to same-height close range bypasses approach defense. Three-arrow locked volley is faster; guards/second nest/exit rules preserved. Corrected rounded health boundary that could otherwise stall relocation. Fallen guards through attack patterns but remains punishable after a dodge, with stronger pillar stagger. Officers now have actual nearby shield protection, flank/recovery weakness and a light ward tether that breaks on separation.

Furnace valve exposure8seconds and Marble reflected exposure7seconds; each opening has a55percent maximum-HP damage budget and visibly reseals when exhausted, so a single huge burst cannot trivialize a fresh fight. Hydra keeps its3 restraint-specific objectives with4.5-second rest windows, now respected by status damage. King guards during attacks, cannot skip early patterns or phase2 summons, and blocks damage while guards remain. Clear short boss-bar hints distinguish guarded/open states; Marksman opening has green ground cue, bestiary advice updated. Fixed regional boss HP moderately increased (Brute15percent, most later bosses around45-50percent relative to previous boss curve); campaign boss attacks18percent stronger.

Verified136/136 regression suites plus59 focused armor/phase/status/cover/flank/budget/authority/isolation checks and33 browser checks across all8 campaign bosses. Browser loads old level100 save, uses staged level8 combat setup, exercises real hit/status/host receive handlers and a real cooling-valve interaction; actual ground movement plus sword reaches cooled Colossus in2.88seconds with5.12seconds exposure left. Shows fresh safe hub return with earned growth retained. Full rendering and no captured console errors; staged Marksman cue screenshot saved. These are targeted mechanical probes, not a natural earned full campaign run, remote-human co-op test or proof of final difficulty/fun. Evidence:docs/art-validation/boss-tactics-20261018/.

The older continuous Hollow review still needs the earned north escort/Marksman run; this pass upgrades and mechanically verifies the boss, and does not mark the whole level review complete.


## [Codex | 2026-10-18] Missing skill identities and creature warnings - v2.277.0

Generated128 short named skill casts for16 classes other than Pyromancer, whose8 paid cues remain. All17 current classes/136 active choices now have individual identities. Added27 ordinary-enemy wind-up identities at actual visible state edges, per-actor0.9second/global3starts per0.3second bounds and distance attenuation. Dust Jackal, Revenant and Magma Skitter use charger-start callback with original generic warning as fallback; other species use melee/shot/special wind-up edges. Base Charger/Thornboar keep existing warning; Goblin does not attack. No boss mechanics or balance changed.

Existing sound files and registry slots preserved, including preferred originals. New decoded casts replace synchronous generic cast layers for that event; absent buffers retain originals. Original hit/death feedback and later impacts remain audible. Refunded/cooldown-blocked skills do not play/send a signature. Ally whitelist expanded, one signature survives crowded capture, lower ally gain/mute/scene/rate controls retained, missing remote cue uses class-matched original fallback. Lazy loading decodes at most3 new buffers concurrently and fetches chosen skills/nearby creature types, avoiding an eager155-file startup burst. No delayed warning replay.

Paid Starter generation:1280+162=1442 billed credits. Settled balance39368 to37926. Raw masters/prompts/hashes and no-uncertain-retry ledgers preserved. Concurrent batch account usage deltas overlap: consolidated report uses response charges and settled difference. Subjective listening pending. Preview:https://bladefall.pages.dev/3d/audio-preview/ includes136 skill identities+27 warnings, filter/volume/stop, no autoplay.

Verified138 regression suites,1553 focused skill checks,206 warning checks. Muted Chrome loads isolated old level100 save, decodes136+27 MP3s, attempts136 real skill handlers:123 accepted casts send one signature each,13 target-limited/refunded.403 main browser checks, no captured console errors. Actual enemy AI update for27 species:28 checks, each starts a warned attack. No fresh two-human Internet session or listening-quality claim. Evidence:docs/art-validation/class-casts-20261018/.

Remaining: current boss attack/phase callbacks and world/puzzle/interactable/sustain lifecycles need separate source audits. Historical1296-brief wishlist includes covered, proposed and superseded events and was not blindly generated. This release completes current class cast identities and27 creature warnings, not every historical audio brief.


## [Codex | 2026-10-18] Shipped premium progression - 2.278.0-premium-progression

Player levels now use a nonblocking gold reward, old-to-new level, accurate XP rollover and persistent unspent-stat action. Class ranks keep a 900ms live heads-up before the mandatory protected choice, with a continuous class emblem/rank header, readable skill/passive cards, rebound keyboard selection and inline confirmation. First-ever skill introduction carries its icon and bound key; learned rewards hand off to the real HUD. Rank5/10 show actual unlocked outfit thumbnails and Stylist guidance, without equipping them. All51 class-look thumbnails are baked from current models, with no new live model renderer. Simultaneous awards combine; stale/death/menu cleanup, reduced motion and low particles retained.

Save-free preview: https://bladefall.pages.dev/3d/progression-preview.html . Two paid ElevenLabs candidates cost42 credits total (settled37884); preferred production originals remain pending listening. 139 regression suites pass, including514 focused premium checks. Muted Chrome verified isolated old100 save, staged awards/mandatory choices/stat allocation/rank5/10/local coop protection, and first-ever skill with Interact rebound to P. No fresh two-human Internet playtest or subjective listening claim. Evidence: docs/art-validation/premium-progression-20261018/.


## [Codex | 2026-10-18] Shipped stat guidance, control practice and sound identities - v2.279.0

First available character stat point after level1 gets a dismissible nonblocking HUD explanation with Choose an upgrade/Keep playing. Persistent point button remains; no forced player-level menu. Stat screen explains permanent upgrades, previews actual health/mana/defense and allocation damage/speed multipliers before Apply, preserves drafts until committed and rejects stale world/actor commits. Existing progression, budgets and free trainer respec unchanged.

Tutorial now offers safe skippable hands-on Bag open/close and Esc pause/Q return practice after the E/Q cards, before movement. Current bindings appear in lessons. Completion is observed through suspend because solo menus freeze before normal tutorial ticks. Esc opens the menu during its practice, not skips it.

30 paid ElevenLabs identities:10 campaign boss wind-ups (including3 Officer roles),4 openings/phase moments,9 physical mechanisms and7 weapon charge releases. Original swings, hits, UI/reward defaults and boss impacts retained; named warnings replace generic warning only when decoded. Local observation of shared state supplies boss/puzzle audio on host and guest with no new gameplay packets; initial restored states, menus/hidden tabs and distance do not replay stale events. Existing3-concurrent lazy decoder and density bound retained. Charged weapons send one allowed co-op signature with quiet existing ally mix and original fallback.

Settings Audio & voices now has independent Original/New ElevenLabs reward sound selectors and explicit Listen, with original defaults and persistent preferences. Comparison and save-free new sound library: https://bladefall.pages.dev/3d/world-sound-preview/ . New batch250 billed credits, settled37884->37634. All30 files decoded in muted Chrome and signal-checked; no subjective listening claim. Evidence: docs/art-validation/guidance-sound-signatures-20261018/.219 focused checks and140 suites pass. Real old100-save browser checks cover actual level2/point draft/Apply, rebound Bag I open/close, Esc/Q practice returning to movement, settings selection/mute, shared-state warning/opening and library filter. No fresh two-human Internet playtest.


## [Codex | 2026-10-18] Shipped campaign readiness fixes — v2.280.0-campaign-readiness

Measured Orchard route-search spikes led to per-edge swept-footprint geometry filtering before repeated support/collision probes; 6,217 old/new parity cases pass, with no art/quality, terrain, combat or XP cuts. Sample route peak21.1ms→10.6ms (repeat8.4ms), overall worst29.6→19.7/20.8ms. Typical overall frame times varied upward in after samples, so no general FPS gain is claimed. Entrance/village/Keep courtyard/water also measured.

Fixed global floating combat DOM text persisting into frozen opening/hub tour: dispose on scene construction/load, illustrated opening and title. Fresh tutorial→required skill→six deaths→delayed exit→five story pages→18-stop hub tour→actual title Continue/Normal reload retains class/rank/skill/name/face/story/tour, with no stale combat text. Final old100 save loads. Private fixtures use isolated synthetic storage; staged deaths/positions are not a natural campaign playthrough.

141 regression suites and100 controlled browser combat/retry/reward checks pass. Real local ordered WebRTC pair verifies area/boss/hub/Rift Hall/sparring/Arena transitions, personal economy/pet selection and independent claims of the same chest. Updated browser combat harness to current story flag/background loading, and Marble two-real-reflection completion rather than obsolete one-hit shortcut. Evidence: docs/art-validation/readiness-review-20261018/. No new two-human Internet or cross-PC rendering claim. Earned Hollow north escort/Marksman and natural campaign traversal remain outstanding; whole campaign audit is not marked complete.


## [Codex | 2026-10-18] Additive combat sound detail — v2.281.0-combat-sound-detail

Oliver authorizes the available ElevenLabs credits to fill combat gaps, while preserving preferred originals. Added 182 event slots: 103 skill effect impacts, 29 creature attack-release voices/material sounds, 29 hurt reactions and 21 authored boss attack releases. 181 new paid Starter takes; Cinder Fan deliberately reuses Firebolt after an uncertain request was not retried. Total settled billed usage 1,070 credits; 36,564 remaining. Untouched raw takes, prompts, provider IDs, hashes, preparation metrics and billing reconciliation retained in audio-source/sfx/combat-detail-20261018 and docs/audio/combat-detail-batch-20261018.json.

Original cast, contact, weapon, death, victory, UI and reward selections remain intact. New impact accents follow confirmed positive damage, never misses, refunds or blocked targets. WeakMaps carry delayed projectile/field/minion/counter metadata outside saves; guest and PvP receipts gate confirmed impacts. Once per cast, nearby only, with crowd limits and spaced hurt reactions; delayed eruptions wait for release. Skill-impact audio recipes support the existing quieter co-op sound relay even when the sender is muted. An independent saved Sound setting disables only the new detail layer. Buff/setup casts retain their existing cast audio and get no invented impact.

Validation: 142 regression suites pass; new detail suite covers 794 event/lifecycle/preservation/media cases. Muted actual Chrome verifies an old level100 save, real Nova positive/untargetable hits, delayed projectile metadata, misses, confirmed guest receipts and duplicate rejection, all136 finalized current skill handlers callable, shared audio setting and all182 files decoded. Local save-free audition at /3d/combat-sound-preview/. Technical checks do not establish subjective sound quality, every skill's natural combat timing, or a two-human Internet session. Full natural campaign/Hollow traversal remains the separate outstanding task.


## [Codex | 2026-10-18] Tutorial contrast — v2.282.0-tutorial-contrast

Guided lessons and Waystation tour now use an opaque bright parchment surface, dark readable text, strong turquoise border and matching turquoise HUD leaders/highlights. Guided headers explicitly say Tutorial. Keycaps and Continue/Skip controls retain readable contrast and focus rings. No timing, placement, progression, pause or control logic changed. Updated resource cache keys. Existing guidance regression suite: 219 checks pass. Actual muted Chrome trial card inspected beside the dark gameplay HUD; text/control color pairs exceed4.5:1 against their surfaces. Private QA uses isolated legacy100 save storage. Evidence: docs/art-validation/tutorial-contrast-20261018/.


## [Codex | 2026-10-18] Auto-sell HUD shortcut — v2.283.0-autosell-key-hint

Made the existing conflict-free V shortcut visible as a key badge beside Auto-sell ON/OFF at the bottom-left of the HUD. Both initial markup and each bag refresh use the existing remapping-aware action hint. Custom assignments are preserved. Muted isolated Chrome with legacy100 save verifies V on/off, rebinding to9 updates the badge, old V stops toggling,9 toggles, and resetting restores V. Existing bag browser regression and219 guidance checks pass. No loot or economy rules changed. Evidence: docs/art-validation/autosell-key-20261018/hud.png.


## [Codex | 2026-10-18] Stat upgrade access and placement — v2.284.0-stat-upgrade-access

Added remappable Character Stats action, default C. Existing saved custom C assignments are preserved; if occupied, the new action remains unassigned rather than taking over another action. Points badge and first-point prompt show the current assigned key. Keyboard/click routes use the guarded protected pause flow; C cannot interrupt an existing menu, Arena, death or downing. The first-point tip is removed immediately on opening stats. Q returns; points change only on Apply.

Moved the first-point tip to the document root, outside transformed skill/progress HUD ancestors. Use existing pure callout layout with measured visible HUD, skill rail, progress bars, tutorial and celebration obstacles; throttle placement to150ms. If no clear space fits, hide the larger tip while retaining the clickable points badge and shortcut. Restyled this tutorial card to match the bright parchment/turquoise teaching theme.

Muted isolated actual Chrome: old level100 save loads; measured1747x820 and1280x720 show the tip on-screen with zero HUD intersections;390x844 and844x390 collapse it without overlaps, with points badge retained (phone badge measured inside viewport). C opens stats, removes tip immediately, Q returns, rebinding to9 updates badge, old C stops opening,9 opens, reset restores C;89 unspent points and original allocations remain unchanged. Menu shortcut/migration/guard regressions,219 guidance checks,514 premium coordination checks and44 progression checks plus actual nonblocking-banner tests pass. Evidence: docs/art-validation/stat-upgrade-access-20261018/.


## [Codex | 2026-10-18] Onboarding controls and calmer practice — v2.285.0-onboarding-controls

Tab is the remappable Main Menu action, B toggles Bag, E selects/continues and Q backs out of menus without opening one during live play. Escape remains a fixed fallback. Only recognized previous Bag defaults migrate; deliberate custom assignments remain untouched, with Escape shown if the new action cannot claim Tab. HUD hints and Help derive from actual bindings; hub tour no longer advertises the menu key as Skip.

Guided lessons explicitly teach the three navigation keys, Settings rebinding and Xbox/PlayStation support. Successful movement, held jump, attack, dodge, first skill and bag/menu practice show Well done for two seconds of active play before advancing; menus and hidden tabs do not consume that dwell, movement remains available, and jumps must land first. Explicit menu-open hooks capture even rapid open/close. Tutorial Skip remains a visible button, separate from Q/Escape/menu input.

First main-menu visit highlights and explains its eight primary buttons with E/Next, Previous and Close; completion is remembered, and Explain these eight buttons replays it. It uses the existing protected pause state and cancels when leaving that screen. Narration draft updated to speak explicit default controls; no voice audio produced.

Muted isolated Chrome loads prior level100 save, preserves progression, verifies all eight guide steps, no automatic repeat, Tab resume, B bag/Q close, Q harmless in live play and Menu rebound to9. Real held W and Space inputs show success before progression; quick bag and menu open/return also show success. Test harness pumps scene/update frames explicitly. Unit checks cover the two-second bound, jump landing, hidden/menu suspension, migration/custom conflicts and syntax. 26 onboarding,22 menu,219 guidance,514 premium and44 celebration checks plus focused bag and menu tests pass. No new two-human/controller-hardware playtest claimed. Evidence: docs/art-validation/onboarding-controls-20261018/.


## [Codex | 2026-10-18] Menu toggle follow-through — v2.285.1-onboarding-controls

Tab and Escape now close the first-use guide and main menu in the same press; Q closes the guide first as its nested Back action. Verified actual Tab open/close while the guide is visible with an isolated legacy100 save.


## [Codex | 2026-10-18] Three narrator auditions — v2.286.0-narrator-auditions

Created one ElevenLabs Voice Design batch with three original British narrator options A/B/C, all reading the same279-character controls/practice/lore sample. Saved each identity as Bladefall Narrator A/B/C in the available voice library slots, retaining originals, prompt, IDs, request receipt and hashes. No cloned performer and no game narration selected or installed. Settled cost279 credits;36285 remain.

Published /3d/narrator-preview/ with native accessible players, one active audition at a time, Stop/volume, shared transcript, MP3 downloads and a private browser-local pick unrelated to game saves. No autoplay; pause on hidden/page exit. Normalize preview copies to -18LUFS target/-2dBTP limit for fair comparison, preserving originals. Muted real Chrome verifies all three decode and play, mutual pause, Stop, pick B persists after refresh, clear resets and no autoplay; phone layout has341px cards within375px content width and no horizontal overflow. Subjective voice/acting choice remains Oliver’s. No SFX or gameplay changed beyond the version marker. Evidence: docs/art-validation/narrator-audition-20261018/.


## [Codex | 2026-10-18] Voiced onboarding — v2.287.0

Completed Oliver’s approved voice B integration: 71 exact-caption recordings for tutorial, five lore cards, hub tour and first-use eight-button menu guide. Default controls spoken explicitly; custom bindings/controller use adapted takes and current on-screen badges. Replay/mute/independent narrator volume, immediate scene cancellation, loading deferral and music ducking. Original SFX and NPC voice tracks preserved. 264 narration checks plus control/menu/guidance regressions pass. Muted real Chrome decoded every clip and verified actual playback, skipping/replay, settings, controller hints and legacy level-100 save without progression loss. Cost 3,045 credits; settled balance 33,240. No physical-controller or two-human audio validation claimed.


## [Codex | 2026-10-18] Clear dialogue paths — v2.288.0

U-DIALOGUE-THREE-PATHS-20261018 shipped: 20 dialogue books / 473 choices explicitly classified. Main progression exposes at most one eligible continuation; 53 redundant tone/taunt/reaction choices retired from live UI and transaction requests. All old nodes/choice IDs, gates, effects, line text and voice metadata remain (363 nodes), so old branch cursors still recover. Meaningful side-quest choices such as Forgeguard reward type and Dash race versus cooperation remain. Ready hand-ins outrank reminders, including sequential Otto repairs. Visible gold Main quest/action, green Side quests and blue Lore & questions sections replace hidden optional dropdowns; exit/navigation stays separate, and terminal Leave is keyboard-default. Hub service remains prominent. No new recordings or sound replacements. 13 targeted regression suites pass, including 1431 category checks, 154 hand-in checks, 94 terminal paths, 29 topic menus and speaker authority. Muted WebGL Chrome: legacy level100/1145gold loaded; actual Thomas progression ended with Leave; Ruth accepted optional rescue then retained lore access without repeating quest; Quartermaster main service and lore clear; 390px panel no horizontal overflow, no console errors. No two-human network soak or subjective novice comprehension claim.


## [Codex | 2026-10-18] Briar combat pass — v2.289.0

U-BRIAR-COMBAT-20261018 implemented in the live campaign (not beta): authored opening raider then guard; two finite enemies at Millrace Ford and two on the Black Woods approach. No terrain/quest layout, starter trial, PvP or other-region tuning changes. Fixed role health (runner1.22/guard1.4/hex1.18, once only, preserving HP fraction), faster role movement and shorter recoveries. Troop attack starts require line of sight and share a local pressure budget (two solo, three co-op; nearby existing boar winds/rams count toward it); generic wildlife AI remains unchanged. Ordinary troops return toward their spawn when pursued beyond900 units without healing; committed attacks still finish. Recovery hits +15%, one opening cue per attack, substantial surviving hex hits interrupt the cast. Amber/purple warnings retain their colors instead of washing white; green recovery marks show openings.

Brute recovery now takes full damage to match the attack-now cue; cart guard/stagger and finite two handler waves remain. Later phases mix in ground waves at greater range; ring warning matches250/310 reach. Charge preview and real charge share cart, physical collision and supported-foot checks; cached preview avoids repeated static scans. Wall/edge stops recover without granting a free cart stagger.

Validation:23 targeted suites pass, including75 Briar policy/geometry checks plus three phase variants,28 swept charge previews/frame rates, existing boss tactics, party transitions, farming/progression/mana/sound/loot/onboarding tests. Actual muted WebGL Chrome: warrior/ranger/mage basic attacks defeat the opening raider; every role cycles wind/strike/recover, standing receives16/20/22 damage across the probe while sidestepping receives0; cover prevents a hex wind (serial0). All new/moved patrol footprints supported and no unresolved placements in either half. Cart charge produces stagger; arena-wall charge stops in recover with maximum observed step9.92 units (no teleport). Level100 legacy save enters the new campaign without reset. No console errors observed. Controlled tests are not a human novice balance/fun verdict or two-human network soak; existing co-op scaling/authority retained.


## [Codex | 2026-10-18] Class trial soundtrack — v2.290.0

U-CLASS-TRIAL-MUSIC-20261018 delivered: nine new ElevenLabs music_v2_5 instrumental scores,14minutes total. Shared120s bright triumphant epic theme for Warrior/Ranger/Mage; eight90s class-specific themes for Berserker/Ninja/Pirate/Chronomancer/Paladin/Pyromancer/Reaper/Necromancer. Actual TRIALS roster exhaustively covered (11entries). Class theme persists through mentor conversations; unknown contexts retain original fallback. Existing campaign/hub music, voices and SFX untouched. Sources/requests/prompts/hashes archived, runtime stereo128kbps streaming MP3 with consistent background loudness and short edge fades; no new startup preload. Mobile listening page /3d/trial-music.html with native controls/downloads and one-at-a-time playback. Cost10500 credits, settled remaining22740. No paid retries or replacement takes.

Tests: score/file coverage and original40asset hashes; narration264/onboarding26/co-opaudio52 regression checks passed. Real muted Chrome: old level100/1145gold preserved, all11 real trial entries choose correct track and retain same media element in dialogue; all nine full files decode. Playback stays stable and wraps, volume .30/.15 at full/half, dialogue .135, pause/resume/mute/unmute passed.390px listening page no horizontal overflow. Evidence docs/art-validation/trial-music-20261018/. Technical/muted validation only, not a human listening/taste verdict or two-player audio soak. No gameplay/difficulty/save changes.


## [Codex | 2026-10-18] Teammate rescue and teleport feedback — v2.291.0

U-PARTY-RESCUE-FEEDBACK-20261018 implemented. One prominent upper-center contextual card replaces the old corner travel text: nearby/far downed teammate, rescuer progress and countdown, named helper/progress for receiver, own bleed-out timer, teleport discovery/current binding, charge progress/destination, incoming teammate, confirmed arrival and reasoned cancellation. Green rescue/blue teleport/amber interruption colors, reduced-motion support, no forced camera changes and no gameplay-blocking overlay. Context clears on scene/session exit and hides in menus; packet text uses textContent. Incoming destination and bounded help/bleed clocks travel through existing presence/host relay; missing old fields normalize safely, optional legacy revive packets supported. Existing teleport safe landing, release/move/skill/hit cancellation remain; hall contexts no longer mix.

Automatic2.5s proximity rescue retained, nearest reachable teammate only. Require same area/hall, <72distance, <38height difference, fresh presence and real obstruction clearance. No protected-menu or PvP rescue. Host verifies actual helper/target reachability and scene; completion requests wait1.5s before a bounded retry instead of repeated success toasts. Completion UI follows observed recovery. Existing50%health/1.6s protection and Endless single25%rescue unchanged.

Downed visual review found stock Death clips differ substantially by rig. Final downed presentation therefore uses a neutral Idle animation carrier with a .45s whole-rig side fall and small ground lift, avoiding doubled root rotation; recovery eases upright over .28s. Real class body/face/gear retained instead of obsolete two-box remote placeholder (fallback only). Grip/emote overrides suppressed while downed. Actual death now clamps once rather than looping. This supersedes the proposed Death-carrier note above.

Validation:16 targeted suites passed (45new policy/animation checks;26co-op appearance/presence checks,42pause checks, existing transitions/chests/companions/audio/narration/trialscore/Briar regressions). Real muted Chrome with isolated legacy level100/1145gold:15interaction checks covering fallen/get-up rig, rescue progress, different area/floor cancellation, single completion/no spam, observed recovery, channel/cancel/safe arrival and menu hiding. Actual incoming/receiver UI inspected;390px card fits screen. Evidence docs/art-validation/party-feedback-20261018/. Simulated peers and packet relay tests are not a two-human Internet/WebRTC soak; that remains a playtest limitation. No save schema, difficulty, costs or audio asset changes.


## [Codex | 2026-10-18] Portal journeys — v2.292.0

U-ALL-PORTAL-ANIMATION-20261018 delivered: shared themed portal departure/cover/arrival across campaign gates/district exits, Waystone, hub/Rift Hall doors and returns, class trials, bonus/Sprint, sparring, Arena, Gauntlet, Descent and dungeon floors. Explicit entry actions have a220ms outgoing character contraction/lift/turn and expanding rift; all actual scenes use a CSS ring/vortex cover and280ms character arrival after current-world GPU readiness. Themed colors and readable destination names; original500ms/stable-frame preparation retained. Source builders remain synchronous; only the initiating interaction waits. Co-op-driven scene loads use the same arrival barrier without replaying a local departure cue. Recovery UI/context-loss fallback stays accessible; menus/story/title clear the cover. Reduced motion removes spin/body transform and shortens presentation. No persistent material changes/new 3D assets or audio generations.

Single token/timer, existing campaign fade-ticket guards, dead/downed/menu/scene/button validity checks, cancellation on blur/Q/Esc, input gating during transition and400ms cancellation grace prevent repeated entry. Nested synchronous callbacks commit once. Locked hub gates keep their normal explanation without a misleading transition. Character transform is render-only, resets every frame and never changes physical/save position or stats. Existing portal cue reused once per local traversal; no per-frame/arrival cue replay.

Browser testing exposed a real dungeon render crash: campaign navigation treated dungeon zone2 like Ruined Keep and read absent story NPCs. Special modes now bypass campaign routing and use their real open exit when present; no quest logic changed.

Validation:20 targeted suites passed, including50 new transition/theme/pose/cancellation/input/warmup/destination/special-navigation checks, plus existing trial/replay/first-arrival, co-op transitions, pause, rescue, chest/pet/audio/narration and Briar regressions. Muted real Chrome with isolated legacy level100/1145gold completed21 scripted portal trips covering every portal family and returns, including cold Reaper model load and actual dungeon. All recorded out/hold/in then unlocked with no persistent pose/veil. Actual Rift Hall door and campaign Black Woods replay button verified; focused Q cancels without opening a menu, and reduced motion returns pose null. Original earnings/level preserved. Evidence docs/art-validation/portal-travel-20261018/. Source/state tests and scripted browser peers do not establish a two-human Internet co-op soak or subjective animation preference; those remain playtest limitations.

## [Codex | 2026-10-18] Title music · v2.293.0-title-theme
Generated and integrated The Blade That Calls, a 150-second original ElevenLabs instrumental themed to the actual golden sword/fortress title art. Preserved all originals and trial scores; title settings routing and error fallback verified. Mobile listening /3d/title-music.html. Muted Chrome playback, native loop, mute/volume, old level100 save (1145gold) and gameplay handoff passed. Paid charge1875; remaining20865. Technical validation is not subjective listening approval.

## [Codex | 2026-10-18] Tutorial back and New Game slots · v2.294.0
Q now pages backward in control practice, the hub tour and the eight-button menu guide; first page is bounded and explicit skip/close stays separate. Added visible Back · Q, reset prior practice/success timers and narration on back, and prioritized tutorial ownership before generic menu Escape. A hidden/suspended practice guide never steals Q from an open menu.
New Game with three occupied saves shows each named character, explains deletion is needed, and offers readable Delete buttons plus Cancel. Confirmation identifies the target, Keep it/Q returns to the same picker intent, Cancel leaves all saves untouched. Confirmed deletion reloads into the chosen empty slot's creator even for the active save, avoiding stale old hero metadata. Load Character keeps its existing Play flow.
Verification:37 new slot tests cover all three targets, no-write cancel/keep, per-slot deletion and tombstone isolation, storage failure, empty alternate slot and unchanged normal load. Tutorial regression tests cover first boundary/back/success-delay reset/suspended menu ownership; generic Q precedence and held keys tested. Existing save safety, narration264 checks, onboarding/co-op, title music and portal regressions passed. Muted real Chrome: E forward/Q back in practice and hub/menu guides; first slide stays; full picker and both cancel paths; active and inactive deletion each open Nameless class creation, other level100/1145gold saves preserved. Fixture uses isolated namespaced storage; actual user saves were not touched. Evidence docs/art-validation/tutorial-slots-20261018/.

## [Codex | 2026-10-18] Crisp character movement · v2.295.0
Removed character dash-afterimage sampling and drawing entirely, including the graphics toggle in both title and in-game settings and warmup allocation of six cloned ghost rigs. Old motionTrails=true preferences are inert; no save reset needed. Ordinary animation, movement/dodge timing, camera behavior, mirror poses, real co-op models and cosmetic equipment stay intact. Current frame color/depth still clears normally; no temporal motion blur exists in the inspected renderer and the local body remains outside the spatial bloom composite.
Muted real Chrome with isolated legacy level100/1145gold and motionTrails=true: running+dashing in shoulder, overhead and first person each traveled339units; zero echo pose calls or allocated echo nodes, normal hero rendering, no console errors. Browser evidence docs/art-validation/crisp-motion-20261018/. Tests:15 new structural motion checks, overhead inputs/map, title/settings parity29checks, warmup visibility/state restoration, portal50checks, onboarding, saves37new-slot+24safety, menu shortcuts, revive45checks, co-op companions82 and face26 passed. This removes the deliberate smear effect; it is not a claim that every hardware/display source of perceived blur has been ruled out or a two-human comfort playtest.

## [Codex | 2026-10-18] Single pause control · v2.296.0
Removed the separate #eschint pause icon/key chip and merged Pause (Tab) into the existing clickable #pausebtn. Visible key hint, accessible name and tooltip follow the actual pause binding/controller hints. Removed old visibility/CSS/tutorial-arrow targets; no change to pause behavior or saves. Muted Chrome with old level100/1145gold: one pause button, zero old hints; pointer opens pause, Tab opens pause, rebinding P shows Pause(P) and P opens pause; restore Tab works. At390px wide the button fits x249.6–372,y18–52, above minimap y58. No console errors. Existing onboarding26+previous-page, narration264, settings29, menu and portal50 checks passed. Screenshot docs/art-validation/single-pause-20261018/pause-button.png.


## [Codex | 2026-10-18] Co-op survival and progress labels · v2.297.0
Fatal co-op falls now enter the shared downed lifecycle and relocate the body to verified solid ground. Players have30seconds for the existing2.5second proximity rescue, then spectate a living teammate instead of entering a private death screen. Host sends one shared wipe when everyone is unavailable; campaign retry resets the party and retains saved earnings. District changes retain spectator state, whole-level completion restores players. Existing special-mode rules and dungeon one-rescue budget retained. Downed/spectating players cannot attack, collect loot or trigger exits. Teammate labels now read name · LvN and class · RankN, with bounded additive rank replication and compatibility for older packets.
Validation:20 targeted regression suites passed. Muted real Chrome with isolated old level100/1145gold save exercised actual fatal-fall entry, safe landing, timely and late rescues, host and guest spectator states, real district load, campaign wipe/retry and completion hooks. No browser errors. Scripted peers validate actual game/render paths; this is not a two-human Internet co-op soak. Evidence:docs/art-validation/party-survival-20261018/.


## [Codex | 2026-10-18] Campaign character XP · v2.298.0
Campaign character XP increased12.5% relative to previous rate(1.5x becomes1.6875x base). Shared characterXpAward keeps combat/task text accurate. Class rank XP and other modes unchanged; thresholds and existing saves unchanged. Unit coverage verifies actual gainXp, exclusions and shared credit routing; class progression2873, premium progression514 and save24 checks pass. Muted real browser using isolated old level100/1145gold awarded1350character XP from800base(previously1200), preserving character/gold with no console errors. Evidence docs/art-validation/campaign-xp-20261018/browser.json.


## [Codex | 2026-10-18] Boat shortcuts and immediate deck clearance · v2.299.0
Shelter uses existing mapped Interact(defaultE) to repair, then E again to ready; mapped skill1(default1) readies directly. Visible button hints follow keyboard/controller bindings, with controller action dispatch and repeat/dead/downed/already-ready guards. Fullscreen is never exited by these actions. Shelter panel lifted clear of skill bar; click buttons retained. Both boarding phases now advance on the next fixed tick after host verifies no living tagged boarders, instead of waiting out180metres at7m/s(up to25.7seconds). Co-op still requires all living crew to ready, and clients cannot claim deck clearance.
Validation:8 focused suites pass including80 seeded full crossings, wave authority, repair cap, crew/disconnect, pause, shortcuts, save safety and campaign XP. Real muted Chrome isolated legacy save: cleared deck atnear-zero travel instantly enters shelter; actualE repairs50to95, E and1 each tested to resume reefs, with visible hints and no console errors. Screenshot boat-controls-20261018/boat-options.png. Existing test-shipwreck-shore.cjs fails on removed legacy mock dialogue option; its required modules/JSON/test are unchanged by this patch(no relation to voyage timer/input), recorded as pre-existing coverage debt. No two-human/controller hardware/fullscreen browser soak claimed.


## [Codex | 2026-10-18] Abyssal Heart current shard sensing · v2.300.0
Replaced obsolete G.secret-only target with current authored physical Rift Shards and story-derived NPC/event shard rewards. Read-only locked-flag probe uses same shard source functions, never opens gates/spawns pickups/changes quests. Personal permanent, pending and echo receipts filter targets; old sideFound no longer suppresses new shards. Nearest uses height; labels distinguish Rift Shard, Sealed shard and Quest reward. Owned Heart stays hidden in menus/noncampaign/dead/downed/boat states and when no missing target remains. Placement sits clear of quest tracker. Shop description updated, ownership/cost/save format unchanged.
Validation:10 targeted suites pass. Real muted Chrome loaded16 actual campaign districts plus Marksman/Colossus defeated-state shard scenes, covering all40 IDs across8regions. Each scene passed near-burning, far-cold and collected-hidden checks; old level100/gold1145 preserved; no browser errors. Synthetic position/collection and boss-state fixtures verify rendering/state, not human puzzle completion or two-human transport. Evidence docs/art-validation/abyssal-heart-20261018/.


## [Codex | 2026-10-18] Healing pad mana recovery · v2.301.0
Healing pads restore player mana alongside HP at matching40%maximum per full finite charge/1.2s. HP and mana bundled per player budget, preserving previous HP recovery when both are low. Mana-only recovery works at full HP; full pools consume no charge. Living companions retain health restoration and share finite charge. Infinite pads can refill both fully. Separate greenHP/blueMana gain labels; journal description updated. Local ownership/charge stays unchanged in co-op, no save migration.
Validation:8 focused suites pass, including36 companion recovery/death checks and537 mana economy checks. Actual browser update loop on isolated old level100/1145gold standing on finite pad restored HP20to81.776 and mana0to89.66(including normal regeneration) over72frames, exhausting charge without errors. Tests cover mana-only, simultaneous pools, full pools, capped/infinite/shared recovery, locked/spent/dead/downed/outside exclusions. Evidence docs/art-validation/pad-mana-20261018/.


## [Codex | 2026-10-18] Campaign interaction compatibility pass · v2.302.0
Current scene/freshness/connection/life validation now protects story actions, boat/finale controls, shared quest recipients, mill/winch/reflector operators and patrol presence. Downed current-area teammates retain reward eligibility; invalid requests get an acknowledgement to stop delayed retries. Guest snapshots apply before story visuals/prompts. Host menus no longer block guest boat/finale actions. Finale has mapped start/retry/strike/skip with controller dispatch, living dialogue ownership and disconnect recovery; final-combat victory restores teammates for the ending. Removed hardcoded E from mill prompts.
Validation:19 focused suites pass including33 new compatibility checks. Full baseline130/143, final133/144 with no new failing suites;11 old dialogue/puzzle tests remain outdated, logged separately. Two actual isolated game clients connected via PeerJS/WebRTC: private guest NPC dialogue and choices, wrong-scene rejection, shared prison transition/lift-ready state, Storm Coast transition, guest Erepair40to85 and1ready while host stays paused, clean disconnect, old level100/gold1145 preserved. All16 campaign areas inspected in WebGL,15 initially available NPC flows and reachable control candidates checked. Final E/Space/retry verified; no browser errors. Scope and remaining two-human/controller hardware limitations documented in docs/art-validation/campaign-compatibility-20261018/README.md.


## [Codex | 2026-10-18] Beastkeeper quest entry · v2.303.0
Pet Yard now exposes A Kinder Trail with Ask about the rescue / View quest / Turn in quest according to saved status, hidden after completion. The shop-to-quest transition closes the overlay and resumes interaction before the authoritative story request. Failed hub dialogue loads retry rather than permanently skipping to services; text-free fallback retains services and side quests, and co-op recognizes service NPCs even while that book is unavailable. Existing quest rewards, purchases and save IDs retained.
Validation:8 focused suites pass: Beastkeeper access, return visits, dialogue endings/categories, campaign authority, companion health/levels/co-op models. Muted real WebGL isolated legacy level100/gold1145: normal conversation, shop quest offer, accept/persist, accepted shop state, prepared-ready turn-in, done hides quest/purchases unlock, gold/level retained. Simulated hub-dialogue fetch failure retained fallback services and quest, and opened actual authored rescue dialogue. Rescue gameplay itself was not rerun; ready-state setup was explicit fixture. No new two-human co-op claim. Evidence docs/art-validation/beastkeeper-access-20261018/.


## [Codex | 2026-10-18] Smooth moving-character rendering · v2.304.0
Follow-up to persistent blur during all movement: local body transforms now interpolate between60Hz simulation ticks for each display frame. Render-only changes restore in finally before HUD/network/gameplay callbacks; no movement speed, collision, combat or save changes. Dead/downed/seated/menu/transition/world changes/warp/large jumps bypass interpolation. Camera follow is time-based with original60Hz response rather than changing with display refresh. Raw WebGL clears explicitly reset scissor/color/depth masks to prevent stale-frame residue. Existing dash echoes remain removed; earned cosmetic trails retained.
Validation:1624 mathematical/integration checks across60/75/120/144/165/240Hz, short yaw path, errors restoring authority, teleports, scene/player replacement, disabled/life-state cases and refresh-independent follow. Existing crisp-motion15,camera23,pause42,controller inversion,campaign33,party54,save24 checks pass; inline scripts compile. Muted real Chrome WebGL old level100/gold1145: shoulder/overhead/FPV walking, dodge, pause/resume; actual draw samples between simulation steps, thousands of exact position restorations, no browser errors, no equipped trail or ghost copies. Screenshot shows a single crisp moving silhouette. This corrects a verified source of movement judder; a still screenshot and automated checks cannot establish that Oliver's device-specific reported blur is completely gone. Needs his confirmation after refresh. Evidence docs/art-validation/render-motion-20261018/.


## [Codex | 2026-10-18] Shared chess table and UI · v2.305.0
Co-op E now takes the first free human seat, joins an already seated friend, or automatically watches the currently reserved Thomas game. Thomas is invited explicitly only while the other human chair is unused; the authority rejects competing bot starts and interruptions of an unfinished human/bot game. One physical table hosts one active match; per-player bot positions remain stored within the session. Owners can pause/resume via leaving; spectators cannot control or pause the match. Disconnect/leaving vicinity releases physical reservation while preserving old position. Finished-match viewers move safely into spectator state when the next match starts and may take its free chair. First current sitter owns setup, including after Thomas; stale rounds/revisions remain rejected.
Thomas walks from his nearby hub position, turns and blends into sitting before play resumes. Guest packets carry arrival timing. Walking animation uses real elapsed render time even when solo chess freezes combat. He returns home when the table is released. His home quest prompt is suppressed while away; a current Thomas conversation blocks inviting him to chess.
UI: wider styled panel, clear names/colors/turn/waiting/spectator status, grouped setup/controls/end-game actions, prominent flat-board toggle/reset view, larger flat board with readable contrasting pieces and coordinates, move history/live controls, clocks and ready state. Closer adjustable default 3D framing; existing drag/click, orbit/wheel zoom, premoves, check/mate feedback and cape reward preserved. Clock pauses if a friend leaves; both ready to resume retained time.
Validation:16 focused suites pass, including389 shared-room/authority/visitor-path cases,23 premove,33 layout/history,19 zoom, clock/rules/choreography/cape,15 crisp-motion,1624 render-motion,24 save,42 pause,94 dialogue endings, return quests/campaign/Beastkeeper checks. Inline/modified module syntax checks pass. Real muted Chrome with TWO PeerJS/WebRTC clients and isolated old level100/gold1145 saves: E default friend seating, legal White/Black moves transmitted, explicit Thomas arrival and bot reply, E watcher/read-only controls, finish-to-friend handoff, old owner spectating then taking free chair, guest-first setup ownership,1minute+2second clock configuration and mutual readiness, timed legal move, clear console logs. Saves preserved. Screenshots inspected in both3D and flat views. No two-human Internet/controller soak or visual-fun certification claimed. Evidence docs/art-validation/shared-chess-20261018/.


## [Codex | 2026-10-18] Endless Dungeon recovery and campaign assets · v2.306.0
User reports entry failure into generic recovery/delete-saves screen. Fresh entry (direct and normal slot/preparation/Start escape) rendered successfully in isolated Chrome, so the exact reported failure was NOT reproduced or attributed to a confirmed cause. Hardened weak checkpoint validation: invalid containers, weapon data, nonfinite values, unsafe seeds and unsupported layouts cannot enter the resume path. Valid layouts 1–11 remain accepted and their geometry hashes unchanged; a rejected unfinished attempt shows an explanation while keeping gold, upgrades, unlocked classes and other slots. Invalid checkpoint writes leave the last good checkpoint intact. Start and dungeon frame errors restore campaign escrow, retain dungeon progress and show dungeon-specific retry/hub actions, without asking for save deletion. A bounded local session diagnostic records the error; the render loop resumes. Non-dungeon errors are not silently swallowed.
Fresh attempts use layout revision12 with the existing 16-room floor graph (three floors), 12 campaign enemy types and existing Warden/Sorcerer/Colossus models/AI. Ordinary enemy health/damage now use explicit floor/tier tuning rather than the inherited campaign-stage multipliers; two-player health remains1.6x. Existing boss HP progression preserved, with dungeon-specific names and proper entrance sound/bar cue. Ward reinforcements use the same native roster; shell health matches the adjusted health. Older runs retain their prior roster/layout.
Reused shared painted campaign masonry, flagstone, wood and metal instead of rebuilding bitmap textures every floor. Reused existing cached campaign furniture, supplies, barricades, cell fronts and sconces, merged by material and fitted to existing cover footprints. Refectory tables use plain bench construction, not forge workbenches/anvils. Collision-only cell volumes no longer draw as opaque walls over the bars. Representative floor:54 reused assets,~82–89k triangles,13–14 architecture draw calls. This is an architecture metric, not a measured FPS claim. Floor enemy assets prefetch behind the loading curtain. Preparation exposes permanent upgrades/class requirements without hidden dropdowns; run objective moves below player card, clear of the minimap; end screen removes stale dungeon objective panel.
Found/fixed a real wallet bug: manual bag sales in a dungeon previously changed temporary meta.gold without crediting the dungeon profile. All dungeon sale paths now use receipt-backed dungeon credit and checkpoint the sale/removal; resume retains sale gold and sold gear stays removed, duplicate receipt yields0. Campaign sales retain original behavior.
Verification:61 new recovery/wallet/checkpoint tests,810 seeded tier/floor plans with72,900 safe campaign enemy spawn cases and connected graphs; earlier route/quality/rafters/revision9–11 geometry hashes passed; saves24,pause42,chests44,companions82,render-motion1624,crisp15,portal50,campaign33,chess389 checks and inline/module syntax passed. Muted real Chrome: all three starter classes across all three floors and all combat rooms; synthetic legacy layout11 resume kept49HP/old roster; new resume kept37HP and cleared room; all exits/tier unlock/rewards/return, death kept777 gold and health upgrade3, bag sale retained10 gold with no duplicate and empty bag, injected startup and actual frame failures recovered to hub with level100/gold1145 intact. TWO real PeerJS/WebRTC clients joined independent dungeon saves, shared the same run/layout, advanced floors1–3 and both received500 gold on scripted completion; rooms disconnected after testing. Normal entry and preparation UI inspected, artwork screenshot inspected (foes held for art inspection). All storage isolated; real user saves untouched. No human difficulty/fun/FPS soak or reproduction of the original user's exact failing save is claimed. Evidence:docs/art-validation/dungeon-recovery-20261018/.

Additional final checks: shared floor/tier scaling now also applies to ward reinforcements and adjusted shell health; new recovery/scaling suite totals80 checks (same810 layouts/72,900 spawn cases). Initial animation-frame dispatch resolves the dungeon error boundary before its first callback.


## [Codex | 2026-10-18] Middle-click fullscreen · v2.307.0
Added wheel/middle-button fullscreen as a fixed extra shortcut alongside existing0/Numpad0 and rebound keyboard action. Pointer capture suppresses conflicting game/camera drags; fullscreen request happens on release, when browsers provide middle-button transient activation. Mousedown/auxclick defaults suppressed to prevent autoscroll and double toggles. Text inputs and rebinding capture keep their own middle input; other actions cannot claim reservedMouse1. Pause/settings label and controls help show the additional shortcut.
Verification: isolated handler tests cover single request, release timing, left/right/touch/text/rebind exclusions, autoscroll suppression, early capture order and retained0/Num0. Overhead input tests and inline parse pass. Muted Chrome trusted middle click reached requestFullscreen with active=true and fullscreenEnabled=true. This automation browser rejected fullscreen with “not granted”; existing0 likewise stayed windowed, so physical enter/exit is not claimed verified in this environment. No saves changed.


## [Codex | 2026-10-18] Live inspection mirror · v2.308.0
Replaced preview fake reflected doll, smoked glass and overlapping gray pedestal slabs with a real planar reflection of the actual posed hero/gear/companion and reused gold mirror frame. Aspect-aware reflection target up to2048px, per-frame preview updates, hardware cap and resource disposal on exit. Hub mirror gains a sharper768-base target with existing distance/20Hz safeguards. Fixed mirror culling to use camera.matrixWorld (shared camera position property is stale). Full frame camera framing, dark seamless background, backside orbit leaves hero unobstructed. Unnamed legacy equipment shows its slot instead of undefined.
Verification: muted real Chrome/WebGL reflection, equipped sword/armor and shepherd, front/back orbit, update counter stops behind mirror, red X exits to hub and releases target, fresh reflection on reopen; isolated pre-change level100/gold1145 preserved. Final clean browser has no warnings/errors. New mirror lifecycle/matrix/resource checks and crisp15, render1624,pause42,save24 pass; module/inline parse pass. Evidence docs/art-validation/live-mirror-20261018/. No user save writes or multiplayer changes.


## [Codex | 2026-10-18] Thomas / NPC scene ownership · v2.309.0
Fixed actor lifecycle gaps: stage rebuild clears transient story NPC/object/spirit lists; cached NPC rigs belong to a world+scene generation and dispose on transitions; missing world clears/hides actors. Shared copied/deduplicated visual roster prevents chess injection mutating authored beta actors and restricts Thomas to Briar opening/beta or actual Waystation. Chess poses/visitor injection stay in owned Waystation; visitor clears outside it. Matching Thomas nameplate/interaction location checks; missing dialogue definition cannot crash interaction lookup. Keeps authored quest state, valid Thomas and saves.
Verification: muted real Chrome swept16 campaign areas+8 bosses after a hub Thomas chess visit; legitimate Briar Thomas and hub chess preserved. Injected stray Thomas near Hollow player rejected by rendering/nameplates/interactions with no console errors. Same-world Briar opening -> boss cleared prior NPCs. Isolated old level100/gold1145 unchanged. Baseline did not reproduce exact user's report; found lifecycle gaps and targeted cases are verified, not a claim of reproducing every reported placement.59 new tests and NPC names17/labels117,chess389,campaign33,save24,crisp15,pause42,mirror checks pass; module/inline parse pass. Evidence docs/art-validation/npc-scene-20261018/.


## [Codex | 2026-10-18] Campaign combat progression · v2.310.0
Stronger fixed encounter-level progression across all campaign regions/bosses: regular health15–53% higher than previous curves, bosses50–114%; regular damage scales more strongly and later boss damage grows gradually. First boss damage unchanged. Boss-arena regular reinforcements now retain campaign damage scaling. Movement+8–17.8%, recovery/ranged cooldown10–18.4% shorter. Original warnings, locked attack geometry, LOS/cover, class control and boss environmental openings retained. Fixed elite/role attack cancellation from residual knockback: meaningful landed wind-up hit can stagger once per3s; light committed knockback resistance, full heavy stagger response, intentional hex interruption. Named snapshots include pace. Tutorials/PvP/side/beta/Prison/Descent separate tuning unchanged; co-op remains1.6x health for two without damage increase.
Verification:134 new tests; threat60,boss target146,Briar75,tactics59,campaign33,save24,pause42,NPC59 and all8 boss suites pass; inline parse. Corrected a pre-existing stale Marble test to reject retired reactions and verify legacy cursor resume, production dialogue unchanged. Muted Chrome sampled16 campaign parts+8 boss arenas, actual starter basic attacks, simulated actual-game solo/two-player/solo206->330->206HP kept37% fraction and unchanged damage. Original isolated level100/gold1145 loaded before deliberate fresh test heroes; real saves untouched. No console errors. Evidence docs/art-validation/campaign-combat-20261018/. Human playtest still required for difficulty/fun; no full campaign completion or two-client fight claimed.


## [Codex | 2026-10-18] Usable loot, mimic encounters and clear chest rewards · v2.311.0
Aligned equipment gates1/3/6/9/12 with actual campaign; first two regions common/uncommon chest grades AND contents, gradual rare/epic/legendary rollout. Enemy chest chance12–18% regular,35–45% elite; bosses guarantee. Eight newly generated campaign rewards cover all armor/jewelry slots and three weapons with class preference; saved cursor, no decoy mutation. Existing earned rolls retained. Authored fixed mimics removed with stable RNG consumption;10% enemy-drop mimics, tall jointed predator mesh18 merged parts. Guest reveal validated by host; victory returns original personal reward key without reroll, duplicate or recursion. Mandatory quick reel then3.5s item/rarity/bonus-stat comparison with arrows, Loot history retained. Centered gold coffer gain, existing coin SFX; purple approximate shard circles/edge arrows under Abyssal Heart ownership and collected filtering. Replaced overlapping Briar watchpost slabs and granary platforms with shallow treads; fixed later scenery clear deleting return steps. Source/displayed blueprint updated, scale retained.
Verification:17 targeted/regression suites pass including loot21615, chest-table200000 samples, reveal117, encounter300427, co-op44 plus mimic reward preservation, requests11, model18mesh/7clips, shop38, saves24, shard40-ID coverage, campaign33, combat134. Muted real Chrome loaded isolated old100/1145; new early chest grades, one-time collection, real save/reload counter/records/stash/gold, map guide, new mimic and all6 stair directions verified. Screenshots use extended result/gold display time for capture only; production timing tested. No user saves changed. No full campaign playthrough, human fun/difficulty/FPS soak or two-client Internet mimic fight claimed. Evidence docs/art-validation/loot-progression-20261018/.


## [Codex | 2026-10-18] Clear shard count and lingering chest rewards · v2.312.0
Rift Shards now have an independent purple counter under the minimap, one combined0–5 count using existing deduplicated saved+pending progress. Removed split saved/carried quest row; journal summary uses combined found count too. Existing banking/death/trial unlock rules retained, explanation stays in journal/tooltip. Journal notices position below the measured map-caption/counter height. Counter hides immediately on pause and with gameplay HUD; no other-mode or NPC leak. Chest reel2.8s -> actual winning-slot spotlight1s (dim decoys, show actual item name) -> larger icon/title/comparison6s. All phases use visible wall time, reset on visibility changes, preserving reading time across tabs and avoiding frame-cap slowdown on low FPS. Unskippable, nonblocking, existing awards/claims/history retained; Reduced Motion retains static result.
Verification:13 regression suites pass, including125 reveal lifecycle/timing/hidden/low-FPS/queue checks,20 combined-count/dedup/region/visibility integration checks, save24, co-op44 plus mimic identity, pause42, shard40-source coverage and journal lifecycle. Muted real Chrome loaded isolated legacy100/1145; actual3/5 from1 saved+2 unique pending,5/5 and0/5, no shard task text, counter hidden in pause/resumed correctly, journal12px below counter. Actual normal reel landed at~3.12s and summary~4.12s on test browser; completed with one item, no console warnings/errors. Result screenshot uses production Reduced Motion path with normal6s result, no extended capture timer. No real user saves changed. Evidence docs/art-validation/shard-reward-clarity-20261018/.


## [Codex | 2026-10-18] Owned sprint worlds and safe trial exits · v2.313.0
Fixed Treasure Sprint leakage into earned trials: all trials and other special modes now fail the same creation/interaction/start gate. Invalid leftover portals are removed; campaign beta/Prison identities also excluded from campaign ownership. Legacy solo campaign detours preserve an explicit original world+landing and allocate a fresh sprint world. Completion/timeout restores exact source quest machinery, NPC/enemy state, route and position, consumes entrance and rebuilds render/collision caches; no stageIndex+1 guess. Invalid/unowned legacy returns recover to hub. Practice/retries also allocate clean worlds, preserve campaign resume, reject old result callbacks and double completion. Party sprint stays at synchronized Waystation gate; independent legacy campaign detours disabled in co-op. Active party trials reject late special/Arena packets without proper trial exit; Prison wrapper respects same rule and clears pending joins on new trials.
Validation:13 suites pass, including71 new ownership/return/invalid-landing/remote/prison-wrapper checks,24148 seeded course checks across500 seeds,58 co-op transition checks plus7 authenticated practice requests, portal/save/dungeon/chest/HUD regressions; both inline scripts parse. Muted real Chrome isolated old level100/gold1145: all11 actual trials generated without sprint portals or bosses and rejected an injected stale portal; campaign successful/timeout detours restored exact world/quests/NPC/enemy arrays/landing and duplicate exit was inert. Side area/Descent/Gauntlet/Arena/Sparring returned clean hub with no hazards/hostiles/mode flags and original class/gold/level/empty escrow. Hub practice result preserved campaign checkpoint. No real user saves modified; no new two-human co-op/end-to-end campaign completion claim. Evidence docs/art-validation/sprint-scene-ownership-20261018/.
Practice follow-up: actual Retry button produced a ready course, then Finish and Return to Hub reached a fully ready Waystation with sprint/trial/side/descent flags cleared, original100/1145 retained and no console errors. See practice-retry-exit.json.


## [Codex | 2026-10-18] Drillmaster progression order · v2.314.0
Trainer now has Starter / Campaign / Gold charter sections. First three left-to-right Warrior/Ranger/Mage; campaign order derives from actual BFRiftShards.regions (Berserker/Ninja/Reaper/Chronomancer/Pyromancer/Pirate/Paladin/Necromancer); six optional charters at bottom, ascending price. Stable grouping regardless of current ownership. Corrected obsolete hidden-side-zone hints to five region shards + Rift Hall trial. Starter desktop row has three cards; existing2/1-column breakpoints retained. IDs, unlock requirements, prices, equip/respec/trial actions and save fields unchanged. Thomas-to-Monk six-chapter alternate-earn proposal recorded in decision log; no new quest implementation or changed charter availability claimed.
Verification:35 new catalog/order/uniqueness/price/hint/action/responsive checks plus save24,campaign33,Arena250,sprint71 and all11 trial-music coverage pass; inline scripts parse. Muted real Chrome isolated old100/1145 loaded; actual17-card DOM order and screenshots; insufficient9000g purchase kept1145/locked, explicitly funded fixture20000 bought Monk for9000 ->11000, equipped Bare Fists, loadMode rehydrated saved Monk ownership/loadout/100/11000; charter stayed at bottom. No console warnings/errors or real save changes. Evidence docs/art-validation/trainer-order-20261018/.


## [Codex | 2026-10-19] Class-themed trial interiors - v2.315.0
All11 actual class trials now have explicit presentation profiles instead of inheriting campaign biomes. Warrior sandstone/steel, Ranger timber/green lodge, Mage blue/ivory academy, Berserker crimson/iron war hall, Ninja scarlet/indigo dojo, Reaper violet/bone sepulchre, Pyromancer copper/ember crucible, Paladin ivory/gold sanctuary, Pirate oak/brass/teal quarters, Chronomancer turquoise/brass clock vault, Necromancer bone/teal archive. Each has textured floor/walls, matching trim/torch colors and class-specific wall emblems. Removed borrowed campaign border decorations, acid/lava presentation and ambient weather/particles; trials use a neutral recessed pit and restrained background. No new trials invented for charter classes.
Geometry uses disjoint rectangular unions for floors/walls/trim to avoid overlapping coplanar surfaces, consistent world UV scales, merged material batches, and explicit geometry/material/texture disposal. Only5-7 draw calls for the new static room layer; full-map final geometry5,054-16,196 triangles. Class+seed scene signature prevents same-stage trials reusing another class's artwork. Campaign theme tables remain authoritative for enemy generation; no difficulty rebalance. Identical-seed old/new actual game comparison across11 trials preserved rooms, segments, walls, authored obstacles, enemy types/positions/HP/damage, exit and kill requirements. Only automatic colliders belonging to removed off-map campaign decorations disappeared.
Verification:2463 geometry/profile/actual-TRIALS coverage checks;13 regression suites including save24, pause42, ownership71, NPC59, portal50, trainer35, loot21615+22, sprint24148, campaign33, trial music and portal icons24; classic/module inline scripts and changed modules parse. Muted real Chrome isolated old level100/gold1145 loaded all11 trial art identities, with no bosses/sprint portals and no console warnings/errors. Original save level/gold retained. Evidence docs/art-validation/class-trial-themes-20261019/. No real user save changes; not a new human co-op or combat-balance playtest.


## [Codex | 2026-10-19] Completed trial mentor minimap marker - v2.316.0
Earned trials now show a mint green dot labeled Mentor after trial.proved. Uses actual matching NPC position, including relocation to exit and guest story synchronization. Distant marker clamps to map edge; label aligns inward to avoid edge clipping. Shared navigation target also points toward mentor. After trial.taught the marker clears and existing gold exit-portal guidance resumes. No marker before clearance; no invented starter mentor or save/unlock/combat changes. 54 focused checks cover all8 earned classes, before/after, replica state, malformed/hidden/dead/missing NPCs and actual minimap paint function. Party navigation/progression,71 scene ownership and24 save checks pass; changed scripts parse. Muted real Chrome isolated old100/1145: actual Berserker proved handler relocated mentor, visible mint minimap dot/label and objective arrow; taught handler removed mentor target and created exit. Evidence docs/art-validation/trial-mentor-map-20261019/. No real save changes or two-human co-op playtest claim.


## [Codex | 2026-10-19] Semantic quest mechanisms - v2.317.0
Audited actual generated storyObjects across all16 campaign sections after Oliver reported T-shaped progression controls unrelated to their labels. Extended explicit BFCampaignObjects assignments for69 interaction points including return-visit controls. Added19 shared procedural model families: cart grip, keepsake, rope cleat, bolt latch, chain release, geared winch, ratchet brake, screw clamp, sluice wheel, pressure valve, leaking pipe, rescue brace/horn, pull-pin anchor, shackle, sun seal, folding-shelf crank, archive stand and jail key. Four related reading props now use existing paper/diagram art. This is key-by-key semantic mapping, never name/label guessing.
Preserved the bespoke mill, loaded-cart puzzle, waterworks, physical winch lift, mirror/reflector, ballista and Keep journey art. Existing Sunspire receiver owns pc.enter when available, avoiding a duplicate new seal. Removed old Black Woods/orchard post rendering only when replacement owns it, hid obsolete balcony console dressing, and prevented the old return-hoist brake being drawn over its new model. Culled registered props retain render ownership so old placeholders cannot reappear at distance. Shared vertex-color/material meshes use2-5 actual draw calls per model and284-2864 triangles, no added lights/particles. Independently cloned working parts pivot correctly; bolts slide, wheels/ratchets turn, anchor pins lift; the removed court clamp disappears using its existing receipt. No event labels/keys, quest requirements, save schema, NPC/dialogue, enemy stats or authored traversable geometry changed.
Validation:547 focused actual Three geometry/grounding/bounds/pose isolation/registry/16-section scene ownership/culling/external-owner tests, plus interaction, return quests, saves24, campaign33, NPC59, reward ownership12, refinement and mentor54 regressions pass. Changed scripts and inline classic/module scripts parse. Muted real Chrome all19 actual model types reviewed together; representative mapped control rendered in each of all16 campaign sections (all drawn=true), no console warnings/errors. Near-camera Palace balcony and Library shelf renders verified replacements and removed duplicate pedestal. Synthetic old level100/gold1145 retained through all entries and hub return, no escrow; real user saves untouched. Browser sweep is render/state verification, not new end-to-end puzzle/fun or two-human co-op testing. Evidence docs/art-validation/quest-mechanisms-20261019/.


## [Codex | 2026-10-19] Reading is optional; remaining sign audit - v2.318.0
Removed18 reading/inspection prerequisites across Hollow, Keep, Frost, Ember, Storm and Sunspire: cart/bridge, prisoner service door/lift and rescue completion, Ellis rescue, waterworks and spill plug, iron sled shutdown, furnace cage, mountain anchors, library seal and hydra approach. Source-authored conditions changed explicitly; no global condition bypass, fake read flags or save migration. Runtime lift and sled checks now agree with authored events. Required guards, parts, water height/freezing, access doors, worker safety and escort timing remain. Pike can hear about a visible leak without a schedule read. Optional cage topic no longer needs inspection.
Main quest/navigation no longer insists on reading trail signs, orders, cell lists, machine plates, mirror clues or gate notices. Castle guidance still respects the unopened crossing before directing a disguised player to Cross. Updated stale read-first dialogue/journal wording in six books. Actual quest document deliveries stay as physical recoveries (shift orders, logbook, Sunspire writings, supply papers); no required reading modal. Optional contextual notes/clues remain. Removed the seven remaining generic freestanding destination boards outside Briartown and their installed colliders; preserved plausible town district wayfinding. Audited20 authored books and all16 campaign sections plus return visits using actual prop inventory and recursive precondition checks.
Validation:553 focused checks including all18 changed controls via host/guest authority, distance/availability/stale-scene/duplicate validation, unread physical sled movement/shutdown, wrong water height/recovery, optional later clue, rescue readiness, navigation and board cleanup. All12 regression suites pass (story, topics, saves, interaction, journey, refinement, compatibility, return visits and mentor); changed external/inline scripts parse. Muted real Chrome isolated old level100/gold1145 save: unread cart action accepted; actual prison door prompt opened with no roster; actual ice-pump prompt raised water with no clue read. Returned to hub with level/gold preserved, no bank escrow or browser warnings/errors. Real user saves untouched. Not a complete fresh campaign or two-human co-op playtest. Evidence docs/art-validation/optional-clues-20261019/.


## [Codex | 2026-10-19] Authored chest consistency - v2.319.0
Confirmed Winding Cliffs hp.code.claim gives uncommon leggings, not gold. Replaced its old box with the shared timber/green-metal uncommon chest, fitted beneath the cargo rig; now uses the existing equipment reel, named result and comparison after delivery. Applied same reveal to fixed Prison armor and Stormshot claims. Reward IDs, actual items/rarities, shared-authority receipts and existing full-bag ground-drop fallback are preserved; no rerolls or changed economy.
Completed11 explicit chest-action mappings across10 authored containers: Briartown’s three existing currency coffers, Lost Canyon coin cache, Hollow cliff chest, Prison rare chest, Frost explorer keepsakes, Furnace cooling box/shard, one shared Stormshot chest for inspect/claim, and the Smith’s pattern box. Currency-only caches reuse the exact Briartown savings-coffer model. Equipment uses existing rarity models; keepsake/quest boxes use simple timber/iron styling without false rarity gemstones. Preserve existing detailed Prison renderer, avoiding duplicate old fallback; alias Stormshot’s two actions to one model. All shared lids animate from authoritative event flags and suppress old fallback even when culled. Cooling box stays at its original visual boxX offset. Snow cover still slides off above the new model; corrected survey rope to connect real posts and turn around the chest instead of clipping through the lid. Ordinary cargo, foundry molds and food baskets stay distinct. No terrain/collision changes. Normal world/enemy/special-mode G.chests already use the same detailed shared rarity renderer.
Validation:111 new focused checks for actual Three model grounding/bounds/finite meshes, independent openings, culling, alias ownership, existing Prison ownership/fallback, cargo clearance, snow-cover preservation, rope corner, chest-vs-non-chest assignments and actual delivery helper including full bag. Updated mechanism coverage554 plus8 other story/save/interaction/journey/compatibility/return/optional-clue suites pass (10 suites total); changed external and inline scripts parse. Muted actual Chrome isolated old100/1145: cliff chest rendered/opened, exactly one uncommon leggings reward despite repeated claim; Lost Canyon coffer opened with +180 gold and no gear, one receipt; explorer viewed after rope fix; Stormshot rendered as one rare chest and granted once through named reel; cooling box opened beside its visible shard. Hub return retains old level/gold, no escrow or browser warnings/errors. Real user saves untouched. Automated authority/ownership checks do not substitute for a two-human co-op playtest. Evidence docs/art-validation/authored-chests-20261019/.


## [Codex | 2026-10-19] Hub arrival recovery - v2.320.0
Returning to the Waystation now restores full player HP and mana using the destination caps, then saves the restored snapshot before party arrival broadcast. Covers solo, host and guest arrivals, Rift Hall, Sparring Hall and trial exits. Prevents departing dungeon HP multipliers from changing the restored hub cap. No per-frame regeneration or changes to combat, difficulty or saves.
Validation:257 focused checks plus save safety, campaign compatibility and story authority suites pass; inline scripts parse. Muted real Chrome isolated pre-change level100/gold1145 save passed9 actual handler routes: direct, downed, Rift Hall arrival/exit, sparring arrival/exit, host campaign return, guest hub packet and borrowed-trial abandonment. All restored/saved full HP and mana, retaining level/gold/own class; loading completed and no warnings/errors. Network sends were stubbed, so this is not a two-human co-op playtest. Evidence docs/art-validation/hub-recovery-20261019/.


## [Codex | 2026-10-19] Ninja blink facing - v2.321.0
Unseen now retains its post-teleport target-facing yaw for0.35 seconds through strike recovery, applied after movement steering. Camera yaw/pitch are untouched. Normal steering resumes when the transient actor state expires. Safe landing, damage, execution/passives and saves unchanged.
Validation:92 focused four-direction facing, held-steering, expiry and camera-preservation checks plus hub recovery/save safety/campaign compatibility suites pass; inline scripts parse. Muted real Chrome isolated legacy level100/gold1145 save: actual Ninja hook blinks behind target,12 actual world updates with movement held preserve target-facing yaw while camera yaw0/pitch0.23 remain unchanged; no browser warnings/errors. Evidence docs/art-validation/ninja-facing-20261019/.


## [Codex | 2026-10-19] Chess proportions, capture premoves and board window - v2.322.0
Rooks/minor pieces now use a shared height hierarchy below slightly taller royals in both carved and fallback models; hand grasp targets use those heights. Capture premoves include friendly-occupied squares for an anticipated recapture, still stopping sliding rays at occupied squares and validating legality against the final position.3D and flat input share the same behavior. Selection survives opponent move revisions; active gestures keep their DOM and pointer capture until release, then validate current game/round/seat/source identity instead of rejecting any revision change. Invalid/captured sources and finished games cancel safely. Starting a new piece gesture clears an older premove so it cannot fire during editing.
Flat board has a draggable title, corner resize handle and reset button; size/position survive state renders and are clamped to the viewport. Pieces resize with the board. Ignore detached details toggle events. No rule, clock, opponent, authority or save schema changes.
Validation:72 new candidate/recapture/gesture/viewport/actual Three geometry checks and9 other chess/save suites pass (10 total). Fallback choreography test identifies pedestal by footprint rather than old fixed height. Muted real Chrome with isolated pre-change level100/gold1145 save:30 DOM/actual ChessSession checks cover both boards, queued recaptures, clicks and drags spanning opponent move start/end, resize in both directions including horizontal drag, movement, reset and geometry persistence. Real mouse click also queued recapture; actual hub board visually checked at closer zoom. No browser warnings/errors. This is controlled engine/DOM testing and a visual check, not a two-human network playtest. Evidence docs/art-validation/chess-input-20261019/.


## [Codex | 2026-10-19] Clickable menu audit - v2.323.0
Scope: interactive overlays and panels, including pause/settings, inventory/equipment, shops, trainer/builds, travel, saves, confirmations, dialogue and special viewers. Reviewed shared overlay builders and standalone panels; sampled53 actual screens in an isolated real browser. Informational HUD notices are not decision menus.
Added shared menu presentation/navigation: accessible headings and slider labels; visible keyboard focus; W/S or arrows for ordinary menus, rebound interaction key for select, Q for back; native text/select/range and custom creator/skill/dialogue/chess/inspection/controller input retain their authority. Focus/scroll survive same-screen redraws but do not leak across different menus. Semantic compare/cosmetic controls, safe Cancel focus for deletion, no default destructive bag-full choice. Required class/shrine/item choices retain their existing rules. Return/cancel routes now recognize real portal/Rift/Boss Rush/result buttons. Controller gains X and Q/cancel routing; dynamic reveal exits update when their Back control becomes visible.
Quartermaster now separates Equipment, Travel & bags, Stat upgrades and Hub upgrades; clearer item rows, visible wallet and explicit unavailable purchases. Trainer has unlocked/campaign/charter filters and retained search. Wardrobe has cape/trail/glow tabs and real keyboard-operable tiles. Pet Yard separates owned companion management from adoption without hiding quest access. Key bindings have retained action search and named binding/reset controls. Camera and quality use explicit dropdowns; extra combat audio sits inside Audio & voices. Equipment has a clear title and forge explains its two-item consumption. Existing prices, purchase callbacks, unlocks, saves and gameplay are preserved.
Verification:53 screen samples load with no detected horizontal overflow, outside-screen panels or unnamed controls on the current desktop viewport. Title has its own exit; mandatory choices correctly disable close.35 actual browser interaction checks pass, including purchase conservation, focus/scroll, filters, native inputs, portal Q, populated forge, bag-full safety, deletion Cancel, mandatory rank choice, controller close and delayed reveal close. Real keyboard arrows/E selected a shop tab; native camera dropdown and class search were also checked. Loaded pre-change level100/gold1145; purchases only used in-memory QA storage.15 regression suites pass, including31 new focused navigation/routing checks, menu wallet/close, saves, equipment, controller, story authority and earlier fixes; changed scripts parse. No browser warnings/errors. Visual spot checks cover shop/settings/trainer/wardrobe; structural/controlled checks do not establish every possible branch or subjective ease of play and are not a two-human co-op playtest. Evidence docs/art-validation/menu-audit-20261019/.


## [Codex | 2026-10-19] Physical mechanism sound identities - v2.324.0
Added8 paid ElevenLabs nonvocal cues covering11 source-bound quest actions: windbreak rope, cell/lab/hatch bolts, rescue brace, furnace pressure valve, palace fountain, gate chain, both library shelf movements and guardian seal. Original sound files/registry slots, combat/UI/loot/reward defaults and gameplay remain unchanged. Uses existing quiet world-cue mix, nearby lazy loading with three concurrent decoders, distance attenuation and global3-start/250ms bound. False-to-true shared flags observed locally on host/guest; no new network packets. Scene identity uses story epoch/stage/area rather than the prop-array reference because return-quest synchronization legitimately rebuilds that array. Restored states, hidden/menu transitions, absent/distant props and scene changes do not replay stale cues. Save-free audition library expanded to38 entries.
Paid Starter batch75 billed credits; settled20865->20790. Untouched masters, prompt/source/reuse decisions, response charges, hashes and runtime signal measurements retained. NPC voices explicitly deferred until dialogue is settled and improved. Further regional ambience/music changes should be auditioned with Oliver first. Technical validity is not subjective listening approval.
Verification:162 new focused source/actual-story-transaction/asset/proximity/pause/restoration checks and8 other suites passed. Muted actual Chrome loaded isolated pre-change100/1145 save;30 checks passed including all8 browser decodes and game lazy buffers, real authored windbreak transaction emitting once, mute and original level/gold retention; no console warnings/errors. No real user saves touched or new two-human co-op playtest. Evidence docs/art-validation/mechanism-audio-20261019/.


## [Codex | 2026-10-19] Repeatable NPC farming quests - v2.325.0
Replaced live once-only automatic patrol task presentation with16 contextual repeatable NPC contracts across all8 campaign regions/two sections. Gus/Lewis, Caleb/Ruth, Grant/Walter, Heath/Ellis, Flint/Martin, Otto/Abe, Grace/Hugh and Roland/Miles.13 defeat contracts and3 automatic quest-supply recoveries,10/12/15 targets,120–640 gold plus270–1088 actual campaign XP after the existing multiplier. Clear side-quest acceptance, ready-only hand-in, repeat availability, names/types/location, core optional tracker/journal and orange Hunt/green Turn in map markers. NPC story availability and ready main-story delivery priority retained; exhausted main dialogue cannot hide repeat work. No NPC voices generated.
Uses existing camp anchors/assets/species/AI with3 refill slots per section. Filled empty slots and repaired designated bodies overlapping newer scenery on actual supported floors; finite rescue/boss guards remain under their existing mechanics.25-second refills, no spawning within110 units of living players,1.2s arrival grace, living offspring population guard, bounded refill corpses and host-only spawning. Existing legacy-only task paths retain their old behavior; unpaid legacy counters migrate once to the new active hunt, earned old rewards are preserved.
Host-authoritative requests use existing story transport, validate owner/epoch/revision/alive/NPC/story conditions/proximity/reachability, count only designated slot species/bodies and prevent duplicate kills/claims. Per-round shared-party reward receipts. Normal campaign earnings checkpoint copies only hunt state/counters/rounds/receipts/claimed markers, preserving partial work and payment without advancing main-story flags. Existing main encounter/intro prerequisites can still replay on retry. No special-mode/tutorial/boss contracts or bag capacity consumed by quest supplies.
Verification:2567 focused lifecycle/source/3-round/shared-authority/migration/retention/cooldown/crowding/cap checks and20 regression suites pass; external modules and inline classic scripts parse. Muted actual Chrome isolated pre-change100/1145 save:258 checks across all16 actual maps,48 supported/collision-clear slots and32 complete actual-handler accept/kill/refill/claim cycles;8 actual loadMode/continueRun/intro-replay/payment/hub-return checks. Real UI hunt button returns to gameplay and tracker; offer/active screenshots inspected. No console warnings/errors or real user save changes. Controlled teleport, accelerated camp time and combat checks do not establish human traversal pacing/fun and are not a fresh two-human Internet co-op playtest. Evidence docs/art-validation/repeat-hunts-20261019/; catalog docs/design/REPEATABLE_CAMPAIGN_HUNTS_20261019.md.


## [Codex | 2026-10-19] Companion action sound identities - v2.326.0
Added ten paid ElevenLabs cues for eight attacking companion types (Cinder/Ember Pup share a fiery bite), Mending Sprite successful healing, and Sunspire Dragon takeoff/landing. Explicit actual attack/heal/flight callbacks, quiet .34 file mix, per-actor .55s/global three-starts per300ms bounds,1600-unit attenuation. Existing impacts/deaths/UI/loot/rewards and registry slots preserved; generic jump/land remain missing-buffer fallbacks. Three-concurrent lazy decoder reused, prewarming equipped and nearby same-region peer companions. Existing authenticated/scene/sequence/rate checked co-op sound transport/quiet ally mix reused; no new gameplay packets or actor/save fields. No catch-up or delayed playback. Save-free sound library now48 cues including10 companion auditions.
Billed71 credits; settled20,790->20,719 on Starter. Masters, prompts, source mappings, reuse decisions, response charges and hashes retained. NPC voices deferred until dialogue is finalized. Signal checks and decoding do not establish listening preference.
Verification:131 focused checks and12 regression suites pass; inline classic scripts/new modules parse. Muted actual Chrome63 checks pass: isolated pre-change100/1145 save, all10 browser decodes and actual lazy game buffers, every real petAttack handler retaining damage/projectiles/breath, real healer HP/silence-at-full, takeoff/landing callbacks and muted relay. Library filter shows10 cards without autoplay; screenshot inspected. QA initially used an incomplete fabricated enemy and triggered a missing particle-color error; fixture changed to actual spawnEnemy. Final clean-session console captured separately. Controlled handlers and simulated co-op audio checks are not a fresh two-human network/listening playtest. Evidence docs/art-validation/companion-audio-20261019/.


## [Codex | 2026-10-19] Larger additive action sound pass - v2.327.0
Shipped180 new ElevenLabs runtime files /136 event-phase identities:36 active-pulse/ending cues for18 actual timed skills,20 charge-start/full-ready cues for10 charge types,55 locomotion takes for11 families (five variants each),35 physical campaign actions,16 co-op/dungeon/voyage transitions and18 companion hurt/healing reactions for9 families. Existing original files/slots,136 class-choice custom casts and103 impact identities retained. No new NPC dialogue, music or reward replacement. All136 choices have custom cast files; distinct extra impacts are not required for non-impact skills.
Actual final handlers/timers audited, including Mage attunement, Chronomancer world freeze and Ninja actual invulnerability. Unticked Soul Siphon marker and instantaneous Warlock Pact excluded; four earlier takes retained privately for review. Explicit once-event flags distinguish alternative key versus wheel actions, with previous prop positions retained if sync removes them. No stale replay after menus/hidden/loading/scene or class changes. Per-category gains,650-unit movement/1800-unit action attenuation, nearest-six movement bodies, two contact starts/250ms and overall four new starts/350ms bounds, actor cooldowns and0.5s proximity warm cadence. Existing three-concurrent lazy decoder reused. Skill/charge cues use authenticated quiet co-op relay; shared world/state observations are local. Companion replacement packets and replaced voyage snapshots preserve audio history through stable identity. No actor/save gameplay fields changed. Persistent Extra action sound detail toggle grouped under Audio & voices; originals and other audio remain independent.
New save-free searchable library: /3d/action-sound-preview/. Total custom runtime files639;573 automatic definitions,2 optional reward alternatives,64 preserved inactive replacement candidates;105 original root MP3s retained. Historical1296 briefs remain a planning inventory, not1296 missing implemented events.
Paid Starter billed1293credits including rejected takes; settled20,719->19,426.185 masters retained,180 selected runtime files,4 stale-mechanic review takes and1 rejected low-level take. One invalid0.5s response billed5credits was not retried; independent movement take06 used. A separately generated healing replacement passed signal checks. Runtime encoding uses conservative peak headroom; all180 files finite, non-silent and peak<=.70106 after MP3 decode. Signal checks are not subjective listening approval.
Verification:933 focused checks and19 regression suites pass. Muted actual Chrome780 asset/lazy-buffer/actual-final-handler/real-timer-expiration/mute/old100-level/1145-gold checks, plus all35 props found across16 real campaign sections. Observed1000 audio observer ticks18.1ms in the hub fixture, not a general FPS guarantee. All6 library filters,2-result search, zero-volume real preview playback, no-autoplay, inspected screenshot, and in-game grouped toggle/reopen persistence checked. No captured final browser warnings/errors. Controlled handlers/source transactions and network simulation are not a fresh two-human Internet session or listening-quality assessment. Evidence docs/art-validation/rich-audio-20261019/; inventory docs/audio/SFX_PROGRESS_20261019.json.


## [Codex | 2026-10-19] Physical class skill actions - v2.328.0
Replaced generic cast selection with an explicit current-ID choreography catalog for all136 active choices across17 classes. Shared procedural poses now cover actual weapon sweeps/finishing chops, two-hand ground slams, lowered-head headbutts, braced rushes, bow draws/crossbow aim, left-hand pirate boarding saber, palm punches/fire fans, extended kicks, commands, summoning, pulling, guarding, hand seals and other casting gestures. Current Stillness, Stop Time, Blood Offering and Flame Ring use their actual meanings rather than obsolete aliases. Reaper sweeps use the equipped scythe; no cosmetic replacement weapon is invented. Appropriate actions share physical choreography;136 choices does not mean136 unrelated motion-capture clips.
Added model-space arm IK, actual grip/support anchors, source-rig independent Foot control handling and planted support-foot IK. Body/limb/weapon visibility changes restore before the next animation sample. Free-hand actions temporarily stow attachments and restore their prior visibility. Existing running legs remain under moving attacks. Airborne skills retain their action instead of falling through to the stock flip. Skill-owned dodge movement no longer cancels its own pose; explicit dodge/manual attacks can interrupt. Automatic basic attacks yield for the brief .32-.70s skill action so they do not erase it on the following frame. No forced movement lock. Damage amounts, mana/cooldowns, invulnerability rules, safe teleport placement, saves and original sounds retained; synchronous skill damage timing was not redesigned into delayed startup frames.
Co-op transports only validated known skill identity, canonical duration, bounded phase/serial and a cosmetic skill-owned-dodge flag. Existing peer animation timer/relay retained (no duplicate clock, no remote damage execution). Added save-free /3d/skill-motion-preview.html with all skills, weapons, three appearance ranks, orbit/zoom, phase scrub, replay, slow motion and moving preview. Uses the same renderer/pose adapter as gameplay.
Verification:20 regression suites pass, including42,045 focused source/catalog/phase/network checks (most are sampled mathematical bounds). Muted actual Chrome828 checks: all136 actual useSkill casts accepted with correct poses, own movement retained, peer snapshots/relay expiration, refund/cancellation and auto/basic/dodge sequencing. Pre-change isolated level100/1145-gold save loads; no real saves touched. Real six-model checks sample5,712 stationary/moving poses plus136 full restoration cases; support shin endpoint error bounded at.03 model metres in the checked planted poses. Representative slam, headbutt, kick, bow/crossbow, Rank10 scythe and normal gameplay rendering inspected; source-rig foot and headbutt/ground-contact issues corrected during visual review. Final clean console empty. Evidence docs/art-validation/skill-motion-20261019/. These checks do not establish fun, prove every cosmetic/weapon combination clip-free, or replace a fresh two-human Internet co-op session. No ElevenLabs credits spent.


## [Codex | 2026-10-19] Colored skill effects retained and preview restored
Gameplay colored combat effects and class skin ornaments were never removed. The skill actions preview now shows the shared cast accents and class identity effects by default, with a Colored skill effects checkbox to inspect movement alone. Source-derived form/slot/side metadata covers all 136 choices. Preview coordinates and ribbon widths scale together; the normal game renderer retains scale 1. This preview does not simulate enemies or full projectile travel. Browser checks passed for 136 effects, 5,712 pose samples and 136 recovery checks; effects toggle clears and restores geometry. All 21 regression suites pass, including 42,045 motion checks and 8,945 finite effect strokes. No gameplay combat-art.js/skill-identity.js effects, audio or save behavior changed. Version 2.328.1-skill-effects-preview.


## [Codex | 2026-10-19] Individually authored skill effects - v2.329.0
Replaced the class-wide repeating motif dispatcher with136 explicit current-skill compositions. Starter examples: compact orbiting elemental bolt versus long narrow helical lance; freezing snowflake wave, inward gravity spiral, runic defensive shell, three-element Attunement and multi-element target explosion. Ranger arrows retain shafts/fletching; Shadowstrike uses a slicing shadow wake, trap raises stakes, smoke spreads as soft clouds, Hunter mark is an aim reticle and Death Mark is a volatile skull seal. Other classes use actual relevant bones/minions, timepieces/time stop, lightning chains, flame tongues, blood sacrifice, palm/kick contact waves, wind spears, companion commands/care and distinct guard/counter windows. Shared primitives remain appropriate across related actions; explicit cases and numeric uniqueness do not establish every effect is equally compelling to a human. No return to class-wide cones.
The shared renderer now supports continuous curved ribbons with joined sides, soft edges and radial glow sprites in its existing single preallocated16200-vertex mesh; no per-skill lights/materials/geometry objects. High48/low24 subdivisions and existing900/300 shared stroke limits retained. Maximum authored single effect778 strokes before shared-budget clipping. Skill fade lasts through its full visual envelope; legacy weapon-attack fade retained. Real Mage bolts now use smooth rounded cores/orbiting motes, while the actual piercing shot uses a smooth tapered lance. Damage/mana/collision/cooldown/transport/save/skin/original sound behavior unchanged.
Save-free preview includes current descriptions, a target silhouette for targeted effects and wider target framing; effects remain on by default with a toggle. This is a cast-effects preview, not simulation of full projectile travel, enemy AI or timed gameplay states. Existing body choreography preserved.
Verification:22 suites pass, including237520 transformed-geometry/bounds/stack/packet/buffer checks,136 distinct geometry signatures ignoring tint, all136 IDs at5 phases/two detail levels, actual shared pooled buffer and separate Mage projectile meshes;42045 prior choreography checks. Chrome:408 finite effect samples across136 skills,5712 stationary/moving poses,136 restoration checks;828 actual cast/old100-level/1145-gold/co-op-state checks, all136 accepted. Actual Mage handlers rendered different round-core versus lance batches. All24 starter stills inspected side by side in comparison sheets; preview/game final console clean, toggle clears geometry. Real user saves untouched through isolated QA storage. Controlled co-op state tests are not a new two-human Internet session; no general FPS guarantee from geometry caps or subjective approval claimed. Evidence docs/art-validation/distinct-skill-effects-20261019/.


## [Codex | 2026-10-19] Skill-effect detail and surface polish - v2.330.0
Oliver approves the new differentiated concepts and requests higher definition across all skills, not only shields. Preserved all136 explicit identities, existing body choreography, colors, skins, damage/mana/cooldowns, save fields, co-op transport and audio. Reviewed136 individual browser stills across17 class comparison sheets and rechecked32 refined/long/tall effects.
Added cached unit presentation meshes and one bounded shared normal-blended surface batch alongside the existing additive ribbons. Real heater/kite/leaf shield faces, brushed shading, curved plates, bevel-like rims, bosses/rivets and class crests; magical glass remains distinct from metal. Refined90 effects with actual surfaces where appropriate, including spell cores, flame sheets, arrowheads, spears without bow fletching, feather vanes, bone/skull shapes, chains, coins, powder kegs, reflected wards, pressure waves and the falling holy hammer. Remaining light/smoke/kinetic effects retain their appropriate contours with joined trails, fine fibres, sparks or richer lightning forks rather than receiving arbitrary solid objects. Spectral Stampede now depicts four translucent beasts with procedurally cycling legs (two at Low detail), not wire arches. Tall/long preview effects receive better framing; full-fight/timed-state simulation remains outside this save-free cast preview.
Two pooled effect batches maximum, no per-skill lights/materials/BufferGeometry allocation; template geometry and transformed vertices reused. Tiny studs/shafts use appropriate geometry density. Low-detail particle counts deliberately reduced so a full single effect fits its300-stroke allocation, rather than truncating a circle halfway. High remains900. Maximum full single-effect cost290 Low/895 High; actual per-frame budgets are still shared with other effects in crowded play. Surface cap12288 vertices, ribbon cap16200. Checked maxima11904 surface/12516 ribbon vertices. Existing loading-screen warmup includes the new batch. No general FPS guarantee from geometry caps or isolated CPU timings.
Final verification:23 suites pass, including6146 new template/cache/quality/phase/budget/pooled-buffer checks and217300 explicit identity/geometry/packet checks;42045 body-motion checks retained. Chrome816 finite effect samples across136 choices and both quality levels,5712 moving/stationary pose samples,136 recovery cases.828 actual cast/old100-level/1145-gold/co-op-state checks pass, all136 casts accepted. Actual shield rendering reports two batches with1956 surface vertices, warmup ready/error null, no 3D fallback and old level/gold retained. Preview toggle clears both meshes. Final preview/game console clean. User saves untouched via isolated QA storage; controlled co-op tests are not a fresh two-human Internet session and visual review does not establish subjective satisfaction. Evidence docs/art-validation/skill-detail-20261019/. No ElevenLabs credits spent.


## [Codex | 2026-10-19] NPC voice auditions - v2.331.0
Created50 casting briefs and150 original ElevenLabs Voice Design samples (A/B/C for49 authored speaking identities plus the legacy Warden’s Shade), using current source excerpts. Includes all hub services, Thomas, Rift Keeper, eight trial mentors, campaign and finale speakers. Custom human personality/delivery briefs; controlled emotionally vacant Hollowed officers, no actor imitation. No full dialogue generation, no in-game audio replacement or narrator change. The50 sample scripts contain7472characters; settled API balance delta7472credits, remaining11954 at verification (the first balance snapshot lagged the final requests). Private local raw provider responses and masters retained; tracked source ledger and original public MP3 hashes preserve provenance. Existing voice library untouched.10 saved-voice slots require a retention/capacity decision before full dubbing; seeds/prompts retained, preview IDs not promised permanent.
Prior dialogue passes verified main/side/lore categories, turn-ins and endings, not a blanket final editorial/canon sign-off. Legacy Shade dream-era lines remain a known pre-dubbing cleanup item; only its safe Briar introduction auditioned.
Save-free mobile review at /3d/npc-voice-preview/: searchable/location-filtered roster, source excerpts and voice direction, separate A/B/C audio, green/red/undecided per candidate, notes, progress and next undecided. Browser-local review only; copy decisions or export JSON to send to Codex, import file or pasted backup across devices. Decisions bound to exact audio hashes and revision, no paid generation triggered by approvals.
Verification:50-speaker coverage/150 hash/source checks and review validation pass; all150 MP3s decode, non-silent with below-zero peaks,1497.02seconds total. Existing voice manifest, speech and voice API suites pass. Actual muted Chrome playback readyState4/no media error; green/red/pending, persisted reload, export file and pasted import verified.390px layout no horizontal overflow, desktop/mobile screenshots, clean console. File-input automation blocked by extension permission; pasted import verified instead, no permission expanded. Gameplay/save state untouched; only VERSION3D changed in main game. User casting QA remains required. Evidence docs/art-validation/npc-voices-20261019/.


## [Codex | 2026-10-19] Reaper three-hit basic combo - v2.332.0
Replaced generic alternating heavy attack clips and repeated three-ring spiral overlays for Reaper basics with three authored two-handed motions: broad reap, rising reverse cut and descending soul-rupture finisher. Restrained torso/head counter-motion, anatomical right wrist and support palm on the shaft, stationary feet untouched, running legs retained, smooth visual follow-through/recovery without changing attack lock/cooldown. Dedicated pose restores before the mixer; dodge/death/downed/charging/skills/emotes/seating cancel it. A completed serial cannot restart itself and frozen game clocks do not advance its active phase. Charged scythe throwing remains on its existing animation/effect path.
Layered smooth tapered scythe wakes and sparse soul embers follow the three paths. Blade tip measured from source Scythe geometry, including the existing presence adjustment. A bounded16-entry numeric actor/step registry supplies actual anatomical grip corrections to the shared ribbon batch; no scene/rig references or gameplay data stored. Local and co-op actor IDs remain separate. Finisher has a smooth ground pulse; retired its duplicate legacy cube/ring overlays. Original damage/range/combo window/cooldowns/knockback/mana/sounds/saves unchanged. No new draw-call family or per-hit material/geometry allocation;223 strokes maximum in the isolated effect, within Low300/High900 shared budgets.
New save-free /3d/reaper-combo-preview.html uses the exact game pose and effects, all skins, whole combo or individual strikes, scrub/slow motion/orbit/zoom/moving/effect toggle. createClassDisplay gains an optional Reaper preview input only; normal skill galleries unchanged.
Verification:7 suites pass (303 combo poses,606 effect samples,24 actual pooled-buffer frames,three co-op presentation variants,charged throw preserved;42045 existing body checks,217300 effect identity checks,6146 cached surface checks,1624 render interpolation checks,15 motion-clarity checks,inline parse). Updated an obsolete pinned cache-version assertion in the motion-clarity test to accept versioned hero imports. Chrome738 poses across3 skins/standing-moving and738 exact restores,21 cancellations,3 frozen-clock and3 no-replay checks. Maximum support wrist target error~0.00000015m at full weight; up to0.40m reach correction is reflected in the blade trails rather than assumed away.24 captured model stills inspected in3 comparison sheets covering wind/contact/follow-through and front/side/back angles. Actual muted game from isolated pre-change level100/1145gold save: three accepted steps,damage55/55/110,actual body pose each,matching co-op step/effect and dodge cleanup,save retained. This is controlled co-op packet/state coverage, not a fresh two-human Internet playtest. Earlier prototype test precision issue is retained in historical console logs; final full restore/cancellation checks pass. No ElevenLabs credits used. Evidence docs/art-validation/reaper-combo-20261019/.


## [Codex | 2026-10-19] Final moving Reaper trace alignment - v2.332.1
Final integration review found blade wakes also needed the actor’s world displacement and turning, beyond anatomical grip correction. The bounded actor/step pose record now carries numeric origin/yaw; only blade wakes and embers transform with that displayed actor, while the soul-rupture ground pulse remains anchored to the strike location. Added an independent90-degree rotation/translation assertion and retained all7 passing suites. Actual muted isolated game rerun: all3body actions and co-op combo/effect variants, level100/gold1145 retained, dodge cleanup, actor-following traces confirmed during changed position/yaw; ribbon maxima1770vertices on each physical sweep and3930on the finisher. Sample damage82(critical),55,110; combat formulas unchanged. Fresh actual-game console clean. The earlier24 static inspection stills remain applicable because their actor origin/yaw is stationary; pose geometry unchanged by this final transform. No audio credits used.


## [Codex | 2026-10-19] Weapon basic and charged attack overhaul - v2.333.0
Implemented17 explicit action profiles: sword, saber, spellblade, daggers, greatsword, axe, hammer, scythe throw/off-class sweep, bow, crossbow, javelin, flintlock, staff, wand/scepter, fists, Pyromancer palms and Ranger close-range weapon bash. Retained the dedicated Reaper3-hit combo. Anatomical reversible arm posing, heavy/bow/crossbow support grips, guarded off-hand, torso/head counter-motion, vertical bow draw/release, true greatsword charge spin and distinct wind-up/recovery. Heavy basic contact poses fit the existing first156ms active-hit window; combat timing/damage/cooldown/charge thresholds/projectiles remain owned by existing mechanics. Added properly held standalone flintlock instead of its sword fallback; Pirate paired saber remains unique.
Replaced the expanding charge cubes with compact two-plane progress crescents, a complete bright full-charge ring and magical gathering filaments. Blade-following colored edge trails, distinct restrained bow/crossbow/pistol/staff/wand muzzle effects, smoother palm flame tongues. Uses existing pooled combat ribbon/glow batches; max89 charge strokes, no per-attack material/geometry allocation. Legacy renderer keeps its fallback cue if Three is unavailable. Existing colored skill effects and all audio retained; no ElevenLabs credits spent.
Sanitized optional cosmetic action state travels through owner snapshots, host relay and remote player construction. Page-lifetime presentation serials avoid first-attack suppression when gameplay swing counters reset on travel; completed remote packets cannot replay. Death/downing/dodge/skills/emotes/seating/paused peers cancel cleanly; single-player pause freezes animation. No save migration.
Public save-free /3d/weapon-actions-preview.html offers all17classes, weapon selection,3skin tiers, basic/hold/release, alternate strikes, scrub, slow motion, moving and effect toggles, orbit/zoom and shared live effect profiles. Unsupported weapons do not gain new charge mechanics.
Verification:8 regression suites pass, including10302 pure weapon samples,17distinct paths,170 charge samples,34packet variants/34actual pooled-buffer frames; Reaper303pose/606FX samples; existing136skill body/effect/surface suites, render-motion, clarity and inline parsing. Chrome18732poses/restores across all six body families and all17classes,665cancellations,88freeze/88no-replay/88fresh-action checks; maximum full-weight support error~0.00000023m. Actual muted game from isolated pre-change level100/1145gold save:48basic/charged actions, local plus separately rendered co-op rigs, owner/host-relay action identity, thrown-weapon snapshots, dodge cleanup, old save retained. Controlled co-op rendering/state coverage, not a fresh two-human Internet playtest. Captured and inspected41stills in4comparison sheets. Test-harness history retains earlier remote sampling failures; final harness schedules actual peer draws and uses a running presentation clock rather than a single-player menu freeze. Evidence docs/art-validation/weapon-actions-20261019/.


## [Codex | 2026-10-19] Approved NPC recordings, first batch - v2.334.0
Preserved all50casting decisions, including RED vs undecided alternatives, and the separate explicit full-generation authorization. Promoted the exact selected previews for Thomas C, Mara A, Gus C, Lewis B, Beth A, Beth's brother A and Beastkeeper B. Recorded56full current-wording lines, including their return-quest and hub-news variants. Static audio is attached only to matching line ID, speaker and text; public catalog omits provider identifiers. Existing published Voice Studio overrides remain supported. Local conversation ownership, voice toggle/SFX volume, immediate subtitles/choices, co-op listening and cancellation are retained. Added local/?mute=1 guard for both recorded/device NPC speech. New settings link and public /3d/npc-voices/ page provide actual recording coverage and individual players. Narrator/combat audio and saves unchanged.
Incomplete:307of363authored story lines still unrecorded across42other authored speakers; Warden Shade's selected B remains pending a canon-safe migration from the obsolete inline card. Existing Starter10voice slots are now full (3existing narrators preserved,7new NPC voices). User was asked about upgrading vs retiring only newly created NPC voices after secure downloads; no answer yet, no voices deleted and no account purchases/upgrades performed. Remaining exact-text script and casting are saved for resumption. Billing reconciled against all56provider history entries:4532spoken characters cost1816credits; subscription remaining10138credits. This is the observed bill, not a1credit/character estimate. Voice slots, not an established credit shortfall, are the immediate blocker.
Verification:50cast choices match audition hashes;56audio files match source/speaker/approved option and content hashes. FFmpeg decodes all56, no silent/clipped signal. Chrome decodes all56;21controlled dialogue checks pass, including old level100/gold1145 save, audio preference/volume/mouth start/end, immediate text/choices, page/close cancellation, stale callback protection, exactly-once failure fallback, listener authority and localhost mute. Six suites cover manifest cache/current-text guards,94primary dialogue paths,1431category/access checks, story speaker authority, casting review and new recording integrity; inline game script parses. Controlled browser/co-op listener coverage, not a fresh two-human Internet playtest. No blanket subjective acting/transcript approval asserted. Evidence docs/art-validation/npc-dialogue-20261019/.


### v2.334.1 - NPC billing reconciliation and native playback verification
Provider history confirms56recordings/1816credits;10138remain. The slot question is still pending. Additional Chrome test uses real HTMLAudio muted at the output: playhead advances, mouth follows onplaying, exit pauses and clears the source. All24checks and56decodes pass with no console errors; old level100/gold1145save retained. No additional generation or voice deletion.


## [Codex | 2026-10-19] Full approved NPC cast complete - v2.335.0-npc-cast
All50 original approved casting choices are final and retained; no new audition decisions are needed. Recorded all371current authored lines across50characters (370paid takes plus1exact reused Warden Shade B audition). Existing150audition clips remain unchanged and the archive now starts from the submitted choices rather than stale local drafts. The listening library supports per-character continuous playback, Stop, Mute and individual clips.
Completed the canon-safe Warden Shade migration:8short regional guides now use the shared dialogue/voice presentation, replacing obsolete dream/cycle/ancestry claims. No new quest rewards or mechanics. Closing its loading card cannot reopen dialogue later. Recorded-voice OFF no longer silently substitutes device speech for recorded lines.
User-authorized rotation retired43exact ledger-owned NPC voices only after complete approved scripts, hash-verified public audio and independent decoded backups. All3narrator voices preserved. Provider history reconciles370paid takes to11827credits total, with127remaining. No account upgrade/purchase. Backups remain local outside public assets.
Verification:8regression suites pass; all371files pass SHA, ffmpeg decode/signal/peak and duplicate-text checks (2367.14seconds). Chrome attaches and decodes371/371, with26passing dialogue/audio/save checks; isolated pre-change level100/gold1145save preserved.5Shade open/close/loading checks pass. Submitted50green choices and per-character playlist advance/Stop verified in Chrome. Browser console has no warnings/errors. Controlled co-op listener/authority coverage, not a fresh two-human Internet playtest; technical validation does not claim subjective acting/transcript approval. Native playing-event assertions avoid short-clip/background-tab sampling races in the test harness. Evidence:docs/art-validation/npc-cast-20261019/.


## [Codex | 2026-10-19] Voice loading recovery - v2.335.1-voice-recovery
Added3second static cast-manifest timeout and5second failed-load cooldown; later book loads can retry HTTP/network/invalid-JSON/timeout failures rather than cache silence for the whole session. Successful manifest remains shared/cached. Four mocked failure scenarios verify retry and no request storm. Real Chrome26dialogue checks pass with371/371attached/decoded and isolated old level100/gold1145save retained. Recording integrity,94dialogue endings and inline parsing pass. No paid API generation or save schema changes.


## [Codex | 2026-10-20] Player readiness and campaign rewards - v2.336.0
Campaign kill XP/class training/base gold now increase modestly with fixed encounter level (+3.5% per level above1, capped at46); no adaptive enemy scaling or additional enemy stat buffs. The finale uses the same reward rule. Quest rewards, beginner trials, other modes and rarity gates retain existing rules. Missing-model guest kill receipts now pay base gold as well as XP, with existing packet deduplication. Ordinary kill gold is awarded before the existing XP save; no additional ordinary-kill save write. Campaign party health now excludes peers in another section/Rift Hall or stale connections, retaining1.6x duo health and current damage fraction. Invalid XP is rejected before state changes, using the existing1e9 saved-XP bound. Creator guidance points to Character Stats with the assigned shortcut.
Validation:30 focused suites pass, including403 new curve/payout/invalid-input/save-order/party-scope checks;371 approved voice recordings remain valid; inline/changed scripts parse. Muted Chrome: actual host/guest fallback payouts match at5regions, duplicates pay nothing, bag protection and earned XP/gold reload pass; all3starter completions resume in hub; pre-change level100/1145gold fixture remains valid.24 staged attack-exchange samples cover3starters/all8regions. Fresh UI creation, E/Q/B/Tab, menu tour, five lore slides and Waystone-to-Briar tour handoff inspected. Generated initial combat budgets project roughlylevel16 vs13 before quest/respawn XP; this is an aggregate estimate, not a played campaign. Staged packets do not establish two-human Internet reliability, full unassisted completion, subjective balance or FPS. Evidence docs/art-validation/player-readiness-20261020/. No paid audio generation.


## [Codex | 2026-10-20] Campaign-wide combat pass - v2.337.0
Extended readable ordinary troop roles across all eight campaign regions while preserving native species and scripted escort/library/furnace fights. Regional mixes of thrusts, rushes, sweeps, rings, three-lane volleys, cross lanes and marked ground; locked shared tell/hit geometry, continuous high-contrast lanes, ground-snapped curse circles, bounded pursuit without HP resets, swept rush safety and existing ground navigation. Local two/three attacker pressure budget considers nearby specialist warnings and spaces new troop tells; specialists retain their own AI. New troop recovery grants12% direct damage and a green cue;25%-HP hits interrupt casts. Labels distinguish strikers/guards/regional casters. Host phases and roles now explicitly apply to guest enemies; missed-warning protection retained. Added concise state-based boss action cues with rebound controls for all remaining bosses, preserving Brute cues and all environmental strategies/phase rules. No general HP/reward increases, terrain/spawn changes, paid audio, dialogue rewriting or save migration.
Verification:27focused regression suites pass; generated16campaign halves contain223enemies/128Briar-or-new tactical troops. Actual browser handlers verify11profiles hit/evade/cover/guest packet/missed-warning behavior. All3staged starter completions resume in hub; oldlevel100/gold1145fixture loads. Console clean. Held normal-camera Keep warning visually inspected; not full natural campaign fights, subjective balance/FPS certification or two-human Internet co-op. Evidence docs/art-validation/campaign-combat-20261020/.


## [Codex | 2026-10-20] Boss environmental mastery - v2.338.0
All eight campaign boss encounters now require repeated arena counters: Brute cart impacts, Marksman cover/nest reload openings, Fallen pillar catches, officer separation and rear recovery, Ember cooling valves, Marble reflected strikes, Hydra resting joints and actual King pillar-blocked beams/airborne wave jumps. Closed armor blocks direct/status/pet/co-op damage. Shared bounded windows prevent giant bursts or method-switching from skipping encounters; relocation and guard phases remain. Openings amplify successful damage; modest idle/reload reductions preserve wind-ups. King's successful counter grants4.2s recovery, and his body stops at required pillars. HUD/bestiary/retry advice and Hydra weak-point glows follow actual state; dedicated Hydra co-op snapshots carry spent budgets. No base-HP/damage/reward changes, trial tuning, saves, authored dialogue or paid audio changes.
Verification:34 regression suites pass, including151 arena-event/counter checks, physical Brute/Fallen collisions at20/30/60/120Hz, all encounter state machines finishing through actual staged environmental events, shared budgets/DoT/party scaling, host guest receipts/deduplication and all371 NPC recordings. Muted isolated Chrome checks all8boss rooms/12actors plus oldlevel100/gold1145save. King's real game update proves pillar protection and normal held-jump counter. Browser audit found and fixed the Marksman cover-to-nest double-budget bypass. Technical staged checks do not establish human difficulty/fight length, unassisted discovery or two-human Internet co-op. Evidence docs/art-validation/boss-mastery-20261020/.

Final King browser follow-up: fixed a real landing hit after a recognized successful jump. Transient per-actor/per-boss wave clearance applies locally on both host and guest; other actors, future waves and new encounter instances remain vulnerable. No save field added.


## [Codex | 2026-10-20] Enemy attack performance - v2.339.0
Improved full enemy attack presentation:49 rigged/procedural enemy appearances plus Hydra; dummy unchanged. New anticipation/held warning/accelerated contact/follow-through/recovery curves, small bone-only weight shifts, lunge bracing/ground-pulse foot plant and slime compression. Correct actual move-to-clip routing for campaign troops, elite arcanists, Fallen thrust/sweep, officers, Colossi, prison variants and four royal attacks. Recovery follows actual clocks. Extended Brute/Fallen support-hand/weapon constraints, preserved translation tracks and normalized IK rotations; officers retain their body/shield action. Mimic braces and makes one jaw snap. Hydra uses action-specific wind-ups and a real articulated lower jaw; water jet starts at its mouth and preserves cover range. Unified shared renderer module/cache and world-clear path. Existing public preview now plays complete sequences and checks roster. Colored effects, all gameplay damage/timing/counters, difficulty, saves and audio unchanged.
Verification:40 regression suites pass; actual49appearance/303clip bake covers7575 finite poses and fixed outer actor positions. Muted Chrome full-roster render check,34 actual game boss clip selections, nine Hydra phase/kind combinations with real jaw movement, and pre-change level100/gold1145save. Representative poses inspected; not every-angle clipping, subjective realism/fun, natural campaign fights, real Internet co-op or FPS certification. Evidence docs/art-validation/enemy-attacks-20261020/.


## [Codex | 2026-10-20] First-hour save and combat clarity (v2.340.0)

- Unfinished first-time Warrior/Ranger/Mage practice now saves kills, defeated enemies, hero growth and lesson; Continue resumes it directly instead of silently skipping it after earning gold. Zero-gold characters remain visible save slots. Completed and old saves retain compatibility.
- Boss opening badge/countdown matches actual damage windows and phase thresholds. Officer focus follows aim, and simultaneous danger warnings stay visible.
- HUD portrait follows class; Retry clears stale damage labels; menu buttons do not capture the camera pointer.
- Verified43 focused suites, real zero/three/six-kill reloads and completed hub return, all3 controlled starter exchanges with an actual learned skill, old level100 save and8boss rooms/12actors. Details and scope:docs/art-validation/first-hour-20261020/README.md.
- The full natural first-hour campaign pass remains open. Short final Briar/Keep frame samples were stable; an earlier isolated Orchard hitch remains unresolved. No blanket performance or human-playtest claim.


## [Codex | 2026-10-20] Actual fresh campaign journey — v2.341.0
Completed an uninterrupted newly created Warrior route through all control/HUD lessons, five lore slides, eighteen hub stops, Homefields, Black Woods, four actual Brute stone counters, handlers, victory and hub. No death, page restart, granted stats/gear, direct damage, quest edits or clock pumping in this final run. Ordinary pauses/native inputs and read-only snapshots. The intentional post-victory reload preserved level3/rank3,1016gold,Cleave/Heavy Hand,BR-01 and the Briar clear/Hollow unlock. Hub HP/mana fully restore. Earlier interrupted automation attempts are kept distinct from this final clean run.
Repaired overhead camera collapsing into the hero near the mill using collision-tested steeper views with fixed heading; synchronous tutorial/callout suspension and retirement at completion/hub; fractional HP text; cancelled story notice accessibility residue; and unvoiced cart-only wording for a stone counter. No combat/reward/trial/layout/save-schema/voice changes or paid generation.45 focused suites pass, including564 journey checks,257 hub recovery checks and371 recording hashes. A complete80.11second Orchard frame window contains23.64seconds of held-input gameplay with p9511.2ms/no100ms gaps; one111.2ms gap outside those intervals. This does not prove reported stutter resolved. No FPS optimization, unassisted human discovery, all optional-content completion or two-human Internet co-op claim. Evidence docs/art-validation/continuous-journey-20261020/README.md.


## [2026-10-20] v2.342.0 — Briar Homefields spatial rebuild
Connected optional circuits, explicit field lane/cover/encounter placement, six planted boundary plots,14 shallow bell approach treads and24-tread west return, three varied picking-deck jumps for an existing chest. Original chest key retained; legacy enemy drops in closed plots recover to roads.79 merged extra colliders, no extra initial enemies/gear chests/trees/ground, bounded material-merged models and fallback visuals. Working mill, protected water, story/voices/saves/trials/Black Woods/boss preserved.213 staged actual-game movement/quest observations, native stair/default-camera samples,13 passing suites and371 recording hashes; old100/1145 fixture loads. No human-fun, Internet co-op or FPS-resolution claim. Evidence docs/art-validation/briar-district-20261020/README.md; preview /design/campaign-geography/briar-district.html.


## [2026-10-21] v2.343 - runtime and party safety
Cache campaign/Keep spatial cell centers and avoid static batch transform recomposition without changing scenery detail or culling distance. Remove duplicate unscoped boat failure wipe; bind revival/wipes to current scene and protect hub/PvP from combat wipes. Native Orchard/drain traces and actual two-client serialized relay, legacy save and focused regressions recorded in docs/art-validation/runtime-party-20261021/. Original severe intermittent frame drop and real Internet co-op remain unverified.


## U-NPC-LOOKS-20261021 implemented — v2.344.0
48 named NPC appearances and16 escort variants now use explicit role-based palettes, fitted clothing/tools and face details. Shared gameplay/gallery factory; natural civilian faces, retained mentor masks, bone-attached props, merged batches and512px NPC maps. Special King/Orb models retained.11 suites,64 actual GLTF pose/resource checks and staged legacy100/1145 hub/Briar/Keep/return checks pass. Representative visual inspection, not every-angle clipping or Internet co-op certification. No story/voice/save-schema/balance/layout changes or paid generation. Evidence docs/art-validation/npc-outfits-20261021/.

NPC release verification correction: v2.344.1 uses an explicit hero3d.js?v=2344 HTML module src. An import-map remap does not rewrite a script src attribute; the first public fresh load received new code under the old entry URL, which was insufficient cache-busting for existing players. The dedicated gallery already imported the new module directly. Added a regression for the actual HTML entry and updated the local runtime profile generator. No actor/gameplay changes.


## [Codex | 2026-10-21] Compact chest reward banner (v2.345.0)
- Moved the settled chest reward near the top edge with a12px safe-area margin and widened it to680px on large desktops. Icon, name, rarity, comparisons and bag/sale result remain; stats wrap horizontally instead of stacking a tall card over the action. Smaller screens adapt below identity HUD; normal boss health retains its own lane.
- Kept reel, audio, reward transactions and six-second reading time unchanged. Omitted invalid affix-stat rows for weapon affixes already represented in damage/delay and their effect description.
- Verified muted actual chest openings on a pre-change character, reduced motion,1280px desktop,390px portrait long-name overflow,1920px desktop and boss-bar separation.125 reveal lifecycle checks and22 transaction checks pass. Screenshot public/design/loot-banner/reward-2345.png.


## [Codex | 2026-10-21] Settings starts collapsed (v2.346.0)
- Every category starts closed when entering Settings from title or pause. Removed the implicit Controls & camera default and reset prior accordion selection at those entry points.
- Setting changes and child-screen returns preserve the current section while navigating Settings.
-29 existing title/settings parity and script syntax checks pass. Muted browser verification on an isolated pre-change character: title/pause first entry and re-entry all have zero expanded sections; manual expand/collapse works; FPS toggle retains Graphics section. Screenshot public/design/settings/collapsed-2346.png. No save schema or game balance changes.


## [Codex | 2026-10-21] Triumphant class rank fanfare (v2.347.0)
- Generated a new2.4s brass/percussion class mastery stinger with ElevenLabs Starter,24 billed credits. Leveled/faded and checked decoded signal; retained raw master and all earlier sounds. Original player fanfare stays the default and optional player audition remains separate.
- Class awards now use the requested fanfare for fresh and existing characters, including saves carrying either rejected class preference. Replaced that obsolete two-choice selector with a named cue and Listen button. Repaired absent reward FX definitions and preloads; mute, volume, error fallback and coordinated simultaneous awards remain. Updated the save-free reward preview to match the current sound.
-16 routing/preload/asset,514 premium celebration,44 progression plus actual transition,255 original-pack preservation and29 title/settings checks pass. Real muted legacy-save browser decodes2.4s cue; actual player/class award callbacks schedule one correct buffer each with master output0. Human taste remains unverified; preview available at /sfx/custom/class-rank-triumph-20261021/class_rank_triumph_v01.mp3.


## [Codex | 2026-10-21] Audible, recoverable NPC recordings (v2.348.0)
- Added silent trusted-gesture priming and one reusable native media player so delayed dialogue loading can retain audio permission. Added visible recorded/device/muted/loading/error state and Replay; blocked autoplay asks for a real Play click. Leaving/advancing cancels old speech and pending async work. Choice-only co-op snapshots do not restart the same line.
- Hub service landings now show/play their existing brief greeting while keeping the main service focused and immediately usable. No new dialogue wording or quest-state paths.
- NPC voices have an independent saved volume slider, default85%, instead of inheriting quiet combat effects. Master/QA mute and explicit voice preferences remain respected. Missing initial attachments are retried per line; changed runtime wording cannot reuse the wrong recording.
-33 playback/recovery,1447 category,94 ending,29 title/settings and16 fanfare checks pass, plus the manifest failure/retry suite. Real muted native media tests on a legacy character cover Smith greeting/lore, Thomas campaign progression, replay/leave, trusted unlock, snapshot continuity and saved volume. All371 existing recording hashes remain unchanged;9 locally revised punctuation/encoding lines retain strict fallback protection. No ElevenLabs credits used. Screenshot public/design/dialogue/npc-voice-2348.png.


## [Codex | 2026-10-21] Thomas bench and chess approaches (v2.349.0)
- Purchased chess no longer steals interaction across an omnidirectional135-unit circle. Bench side keeps normal Thomas quest conversations; far side of table offers play/watch/resume, independent of facing. Reach110 and vertical tolerance65 prevent distant or through-floor triggers.
- Explicitly leaving a Thomas game now releases the physical table and lets him walk home. Retains/pauses the private game; resume preserves the position. Opponents lobby retains its reservation and a watcher leaving cannot evict the owner.
-28 approach/prompt,393 shared-room/authority/history and33 presentation checks pass. Real muted legacy-save browser checks cover actual quest conversation, far-side chess entry and returning to bench dialogue after leaving. No save schema changes.

Exit-path follow-up v2.349.1: Leave table also releases the owner's Thomas reservation after visiting Table & opponents (that lobby removes the view but deliberately retains table ownership). Release checks reserved game owner rather than the deleted view.397 room checks now include this case and spectator non-eviction. Other gameplay is unchanged.


## [Codex | 2026-10-21] Unrestricted chess premoves (v2.350.0)
- Both3D and flat boards accept any other square from an owned piece while waiting, including blocked paths, friendly occupied recapture squares and currently illegal geometry. Normal-turn moves stay strict. Queues execute only if legal in the actual next position; otherwise cancel safely.
- Preserved round/seat/clock/result/animation guards, latest-revision commands and one-shot execution. Purple queued highlights plus a concise conditional-play note; no63-square legal-highlight flood.
-835 premove,72 input-window,397 room and28 approach checks pass. Real muted legacy-save browser verifies click/drag on both boards, invalid cancellation, empty-future/occupied captures auto-executing once and Cancel. Two locally simulated seats, not a live remote-peer test. Screenshot public/design/chess/premove-2350.png.


## [Codex | 2026-10-21] Opened chest visual cleanup (v2.351.0)
- Standard loot chests, authored reward chests, gold coffers and prison cache finish their lid opening, briefly hold, then shrink away. Already-claimed models load hidden; fallback no longer leaves permanent opened shells. Hidden actor records prevent rebuild flicker; scene removal still detaches them.
- Per-actor scales preserve enlarged/custom models and shared materials stay untouched, so unopened neighbors and other players' personal claims remain independent. Authored supports/quest mechanisms and all loot/save transactions unchanged. Refreshed renderer dependency cache paths.
-60 exit/model/prop/fallback,133 authored,44 co-op claim plus mimic and22 transaction checks pass. Real muted legacy-save browser verifies3 actual opens, no duplicate loot, hidden claimed models and2 unchanged unopened neighbors. No captured errors; no live WebRTC session. Evidence docs/art-validation/chest-cleanup-20261021.


## [Codex | 2026-10-21] Readable bag sell actions (v2.352.0)
- Each equipment card now has equal-width44px-high Equip and Sell buttons side by side below its details. Equip retains gold; Sell uses contrasting sage green with a border, visible focus and explicit localized Sell · N G label.
- Sale/equip entry identity and transaction handlers unchanged. Real muted legacy-save browser verifies1920/1000/390px layouts, no clipping/overflow, same-row44px buttons,75G sale increasing1145→1220 and removing only that item, and subsequent Iron Longsword Equip. No new unit tests for this presentation change. Screenshot public/design/bag/sell-actions-2352.png.


## [Codex | 2026-10-21] Abyssal Heart presence (v2.353.0)
- Enlarged Heart to76px in a readable purple HUD card with proximity/source labels and Faster beat = closer caption; narrow layouts use64px icon below tracker. Visual double pulse follows actual sound events, with game/OS reduced-motion support.
- New12-credit ElevenLabs void lub-dub, processed to620ms and routed through existing SFX/master gain. Pulse gap tightens2.35→0.7s as the existing3D nearest shard gets closer; gain gently rises. Low-health heartbeat preserved. Player-local only, lazy loaded, stopped/reset on menus, hidden tab, inactive/no targets and scene changes; no catch-up burst.
-293 feedback/routing/lifecycle checks plus all40-shard sense audit and52 co-op audio checks pass. Real muted legacy-save browser checks3 proximity states, native decode/scheduling under master0, actual bag cancellation and desktop/narrow placement. Human audio taste and live remote-peer test remain unverified. No user saves changed.


## [Codex | 2026-10-21] Consistent hub NPC access (v2.354.0)
- Every shop NPC opens the same clearly separated Shop & services / Quests / Lore menu. Thomas uses the same quest entry. Shop Back and quest dialogue return to that NPC's menu. Ready turn-ins and old lore cursors no longer bypass it.
- Quests show locked requirements, in-progress, turn-in and completed review states. Refresh stale quest cursors from persisted status on authoritative opening; guests see host-world status. Listeners follow actual shared quests without gaining control or closing the owner conversation when leaving. Existing voiced lines/rewards/unlocks preserved.
-120 new access/quest/authority checks plus existing return,33 voice,1447 category,94 ending,33 transition and257 recovery checks pass. Real muted legacy-save browser verifies all five services + Thomas, quest lifecycle/review, shop-back, keyboard navigation and desktop/narrow layout; no errors. Co-op tested with a complete simulated connected peer, not live WebRTC. No user save changes. Preview public/design/hub-npc-access/menu-2354.png.


## [Codex | 2026-10-21] Ian's Blade name (v2.354.1)
- Replaced hidden ??? name with Ian's Blade in all completion states. Refresh old relic names in equipped, bag and bank copies; acquisition/stats/progress unchanged.


## [Codex | 2026-10-21] Reaper whirlwind finisher (v2.355.0)
- Replaced the third basic-combo downward chop with one complete body turn and a near-horizontal scythe slice. Both palms follow the shared blade path; the crescent trail circles the character. Armature restores exactly without changing character/camera facing.
- First two attacks, charged throw, attack timing, damage/hitboxes and colored soul effects preserved. Updated actual hero, fallback and interactive combo preview cache versions.
-303 pose/606 effect and201 circular-path samples pass; native738 rig/restore samples across3skins and standing/moving pass. Actual isolated legacy-save game checks combo/effect/co-op packet steps, body/VFX, heading/camera retention and dodge cancellation. No captured errors; no live remote-peer claim or user save changes.


## [Codex | 2026-10-21] Black Woods dog rescue access (v2.356.0)

- Restored direct discovery of the existing two-dog rescue without prior Beastkeeper acceptance or clue-reading; clear0/2progress and immediate saved turn-in.
- Rerouted the forest bank that physically blocked the western trail; permanent route geometry stays consistent across co-op quest histories. Completed rescues stay completed.
- Verified241 focused checks, related regressions, actual collision traversal, both rescue orders, immediate hub return/turn-in and Beth’s separate dog-reward rescue in muted isolated Chrome with an old save. No live Internet co-op test.


## [Codex | 2026-10-21] Campaign districts and harder shard expeditions - v2.357.0

- [x] Authored plans for all16 campaign halves before build; retained Homefields prior district. Added38 fitted terrain/building footprints, actual empty-space contour replacements in Black Woods/freight banks/Keep outer wards/siege front and low palace planted-bed walls. Existing craft kits/trees reused, large map bounds retained.
- [x] Nine authored optional shard climbs plus one concealed turning recess. Source quest identities, NPCs, hub requests, hunts, shard IDs/gates, dialogue/voices and saves preserved. Shared geometry is independent of personal quest history; boss/trial/side modes excluded.
- [x] Real muted legacy-save browser:16 sections ready,320 expected models built,43 staged-open routes/201 waypoints,9 climbs/39 landings, both dog paths and all4 accepted hub requests accessible. Shard banks and survives reload.1148 focused checks plus21 related suites and inline syntax pass. Human pacing/fun and live remote co-op still need playtesting.
- [x] Review plans: /design/campaign-geography/restructure.html. Native evidence: docs/art-validation/campaign-districts-20261021/.


## [Codex | 2026-10-21] Natural Paladin/Rogue class heads - v2.358.0

- [x] Removed the oversized flattened Paladin face replacement, preserving the real face mesh/hair and consistent skin across face, neck and sides. Earned solar halos remain.
- [x] Removed Ninja/Reaper rigid mask overlays and Reaper forehead blade; verified all3tiers of all3Rogue-based classes keep their source hood. Armor, colors, auras and unlocks retained.
- [x]222focused source-geometry/restoration checks;51-look/4080-pose/204-rank-gate audit; native12combo/576sample and legacy-save actual character validation pass. Cache refresh covers game and all dependent previews. Evidence docs/art-validation/class-head-fit-20261021/.


## [Codex | 2026-10-21] Campaign formations - v2.359.0

- [x] All16halves:57 authored groups,136 assigned soldiers/creatures,27 physical relocations; no extra enemies/scenery/particles. Finite guards, hunting slots, NPC/quest anchors, map bounds, rewards and save formats preserved.
- [x] Same-floor sight wake; physical district returns with retained HP; nearest-party wake/target for ground specialists. Host owns sleeping/returning bodies and melee warning phases; scripted escort/alarm/wave fights excluded.
- [x] Native fresh warrior completed Briar supplies, mill, departure guards, Woods signal and1949HP Brute, including real earned skills, boss death/retry and level-clear banking.16map placement/anchor checks, targeted/source quest/co-op tests and comparative high-quality foreground frame probes pass.
- [ ] Full fresh-character quest/combat playthroughs for the other14halves, human pacing/fun, live two-client co-op, low-end hardware and all camera/controller variants remain unverified.
- [x] Evidence and limits: docs/art-validation/campaign-encounters-20261021/.


## 2026-10-22 - Faster repeatable hunt camps (2.360.0-hunt-reinforcements)
NPC grind camps now have five safely placed enemies (previously at most three) and refill each cleared spot after six seconds (previously 25). Existing close-player safety, host authority and split-slime ownership remain. All 16 native campaign camps have five supported, separated positions; staged Ruined Keep three-cycle kill/refill/real-turn-in/save-continue checks and the related source regression suites passed. Finite story guards, trials, rewards, quotas and save schemas unchanged. Evidence: docs/art-validation/hunt-pacing-20261022. Live two-client co-op and full campaign playthrough not claimed.


U-FARMING-BALANCE implemented v2.361.0-hunt-reward-safety. Reproduced/fixed guest hunt gold being omitted from a save that already marked the reward paid. Hunt/legacy combat-task gold now commits with the claim and XP; changed guest hunt acceptance/count/round persists immediately, unchanged packets cause no hunt writes. Existing five-slot/six-second pacing, enemy stats, quotas and payouts retained after16camp reward survey, three staged starter Keep pilots and idle-pressure probe. TWO real same-machine PeerJS clients verified shared5/10/12counts,1.6HP refills, +260gold each saved immediately, one mirrored kill's XP/gold, and guest solo continuation. Staged diagnostic damage/clock changes are not normal co-op combat or remote-human fun validation.93focused checks plus related hunt/replay/mana/authority suites pass. Evidence docs/art-validation/farming-balance-20261022.


## 2026-10-22 - Skill identity refinement (2.362.0-skill-identities)
Audited all136 actions; revised31 poses and22 effect compositions across Ranger, Ninja, Bladedancer, Reaper, Necromancer, Paladin, Monk, Skylancer and Beastmaster. Distinct physical paths, projectile cadence and effect silhouettes replace the identified repetitions. Praised Mage, Stormcaller and Chronomancer preserved. Moving skill preview now uses Run. Native136-skill/5712-pose/816-effect/recovery checks,72 staged real casts (71 accepted, unchanged Smite correctly refunds against dummy), isolated old-save reload and eight regression suites pass. Combat numbers, skill choices, unlocks, presentation durations and saves unchanged. Visual sheets and limitations in docs/art-validation/skill-identity-20261022/review.md. No human fun or new live two-client validation claimed.


## 2026-10-22 - Piercing Star frontal readability (2.362.1)
Final front-camera comparison found the giant shuriken was permanently edge-on along its flight direction because an outer quarter-turn rotated its already-upright disc. Use a slight cant instead; silhouette now reads from the normal front/back view. Other skills, gameplay and durations unchanged. Refresh identity script cache in game and preview.


## 2026-10-22 - Five-class ascension pilot (2.363.0-class-ascension)
Implemented approved Ninja, Necromancer, Warrior, Ranger and Mage progression: completed rank5 outfits and distinct rank10 shadow-silk, ancestral souls, spectral standards, living foliage and celestial orbit. Ninja earns its hood at5 and has no added nose; source head/face edits restore on class changes and fresh peer/preview clones. Other12 classes, cosmetic IDs, ranks, palettes, gameplay and saves preserved. Three rank10 effect draws (two on low), reduced-motion support, equal-angle wardrobe comparison. All51 rigs/4080frames/204gates and eight suites pass; native five-class angles/motion/quality, real Stylist equip/save and staged peer-render paths checked. Human appeal and live network co-op remain unverified. Evidence docs/art-validation/ascension-pilot-20261022.


## 2026-11-04 - Desktop dialogue and reward bag access (2.364.0-dialogue-loot)
Approved static NPC recordings no longer wait for optional online manifests. Desktop proximity and current choices silently buffer a bounded eight recordings; playback consumes ready media, preserving mute/replay/fallback and stale-line cancellation. Existing post-chest result now includes bag artwork, actual rebound bag key and a clickable inspect/equip action only for retained items. B remains default; old Q-bag mappings migrate without stealing custom bindings; Q stays cancel/back. Opening bag clears the finished reward card. Seven focused suites passed; native browser B/Q, rebound/click, retained/sold reward and real MP3 readiness verified. Evidence: docs/art-validation/desktop-voice-loot-20261104. Native audio was muted; perceived hardware latency remains unmeasured. Unreal migration remains paused.


## 2026-11-04 - NPC speech and quest facts (2.365.0-quest-dialogue)
Fixed hunt decoration appending task/reward text to spoken lines, which invalidated approved recordings and caused device narration (including Gus). Preserve exact short character speech and approved takes; render independent boxed objective/location/progress/reward cards instead. All16 hunts, seven authored optional requests and four return requests use the shared panel. Gold amber, XP blue, shard/perk purple. Accept/turn-in buttons belong to their card and retain keyboard/arming/spectator protection. Quest authority, payouts, recording-match guards and saves preserved. Tests:173 panel,2583 hunt lifecycle,41 playback checks plus voice-content/menu suites; muted native Gus hunt accept/keyboard turn-in/actual payout, tools acceptance, Q, spectator-render and390px responsive checks passed. Evidence docs/art-validation/quest-dialogue-20261104. No fresh listener or network co-op verification claimed; existing approved recordings reused.


## 2026-11-04 - Chest reward quick equip (2.366.0-quick-equip)
Retained chest results show a green F/Equip now button beside amber B/Open bag, using actual bindings. Successful swaps show Equipped and keep the result briefly. Level/class, intrinsic class weapons, dead/downed, menus, stale worlds/entries and sold/full-bag outcomes stay guarded. Uses the existing atomic bag swap, preserving replaced gear even with a full bag; autosaves immediately through existing mode contracts. Normal campaign retry policy is unchanged (protected checkpoint loadout restores; earned reward remains in bag). F during a reel cannot equip an unrelated legacy pickup; held keys cannot equip queued rewards. Comparisons evaluate when each queued summary appears. Tests52 quick-equip,144 reveal,100 equipment,22 transactions and menu suite pass. Native F/U/rebound/click, locks, B/Q,390px and normal-mode reload item conservation verified. Evidence docs/art-validation/quick-equip-20261104. No new network co-op or hardware audio claim.


## 2026-11-04 - Greeting before hub menus (2.367.0-hub-greetings)
Fresh talks with Quartermaster, Smith, Stylist, Drillmaster, Beastkeeper and Thomas open a voiced, text-readable greeting before service/quest/lore options. Continue uses actual interact binding, with250ms arming; Q leaves. Continue preserves the playing line; shop/quest Back restores options without repeating the greeting. No utility footer shortcut can bypass the greeting. Thomas reuses his fitting approved hub line and proximity buffering/listener support. Fresh co-op requests still acquire ownership; a one-use world-local Back marker cannot leak into new talks. No quest/reward/save schema changes or new audio spend. Native all-six, E/U/Q, forge/quest Back, listener path, readable focus and390px checks pass. Suites64 greeting/return,41 playback,120 quest ownership,173 panel and menu checks pass. Evidence docs/art-validation/hub-greetings-20261104. Native checks muted; no new network co-op or physical-phone claim.


### 2026-11-04 - v2.368.0: committed enemy facing
Enemies turn naturally rather than snapping toward the player. Shield guards and Abyss King expose real flank/recovery openings; committed attacks follow their warning direction. Host-facing snapshots keep co-op bodies and shields consistent.55 focused checks plus existing boss suites and muted native combat checks passed. Evidence: docs/art-validation/enemy-facing-20261104.


### 2026-11-05 - v2.369.0 Attack commitment

Directional attacks keep their first visible aim through release. The Abyss King's sweep marker matches the hit arc, shield guards leave a rear opening, and co-op clients receive the host's charge direction. Focused combat suites and muted browser checks passed.


### 2026-11-05 - v2.369.1 Shield Officer recovery

The Frostfell Shield Officer keeps its attack direction through the full recovery, then turns again while hunting. Direct rear hits land throughout that opening. The shield continues blocking direct hits from the front, and damage-over-time effects can keep ticking after a rear hit.


### v2.369.2 — Guard and royal recovery

Campaign and prison guards hold their facing through their recovery. The Abyss King stays planted while his ward is broken, then turns toward the player at his normal pursuit speed. The existing pillar and jump counters still create the opening.

### v2.370.0 — Shield commitment

Ordinary shield bearers brace for 0.85 seconds after a frontal block, giving players a chance to get behind them. The Abyss King holds his facing and position through standard recovery, then lines up the next attack before committing. Co-op guests receive the host's brace state and facing.

### v2.371.0 - Readable attack directions

Shield guards finish a brace before starting a new attack. Melee tells show the forward hit arc, projectile tells follow the locked shot, and co-op guests receive the host's basic shield-guard attack state.

### v2.372.0 - Shield recovery

Shield bearers hold their ground after a committed strike so players have time to get behind them. Siege Knights finish recovery before starting another crush.

### 2026-11-05 - v2.373.0 Siege Knight co-op crush

The Siege Knight's warning, facing and crush release now agree for the host and guest. Guests receive the host's strike position and replay a warned strike once.


### v2.374.0 - Royal guard stance

The Abyss King holds his position and heading while his summoned guards fight and through the recovery that follows. He then turns at his normal pursuit speed. The pillar and jump counters still open his ward.


### v2.375.0 - Enemy attack recovery

Shared enemies finish their current attack and recovery before committing to the next. A blocked attack attempt leaves the ranged cooldown ready. Shield and Abyss King flank openings were rechecked in muted Chrome. See continuity for evidence.

### v2.376.0 - Shield footing

Shield bearers stay planted when they block a frontal hit during a brace, strike, or recovery. They wait until that commitment ends before returning to their patrol. Rear strikes still cause knockback.

### 2026-11-06 - v2.377.0 enemy pivots

Shield bearers and the Abyss King turn before chasing a player behind them. Campaign guards finish their recovery before returning to patrol, even at the edge of a patrol. Browser checks reproduced the previous movement and verified rear hits, the King's sweep, and the pillar counter.

### v2.378.0 - Authored guard pivots and royal sweep opening

Frostfell's Shield Officer, the Shield Guard in Prison Break, and scripted campaign guards turn toward a flanking player before chasing. After countering the Abyss King's beam or wave in a phase, dodge behind his sweep and strike his back while he recovers. The larger arena openings and summoned-guard phase still apply.

### 2026-11-06 - v2.379.0 guard targeting and commitment

Scripted guards pivot toward the target their encounter selected. A committed attack takes priority over returning to patrol. Verified front and rear damage, the Abyss King's sweep and rear opening, and an older campaign save in muted Chrome.

### 2026-11-06 - v2.380.0 Shared boss footwork

Bosses using the shared combat loop finish their committed move, recover in place, then turn before pursuing a player behind them. This covers repeatable fights that use the shared loop, including the earlier Abyss King variant. The campaign King's arena counters and rear sweep opening remain in place.

### 2026-11-06 - v2.381.0 Repeatable boss commitment

Bosses using the shared combat loop turn, pursue, and choose attacks against the same living party member. The Marksman holds position through the marked shot and recovery. The Frost Sorcerer waits until its current attack and recovery finish before blinking.

### 2026-11-06 - v2.382.0 Projectile flanks

Directional shields and rear openings now use the projectile's incoming side. Co-op guests see the result confirmed by the host. The King's close-range rear opening still requires the arena counter for that phase.

### 2026-11-07 - v2.383.0: enemy recovery and shield facing

Shield bearers hold their heading through small movements in front. The Hollow Marksman and both Colossi keep their facing through recovery, then turn before starting their next attack. Authored melee and spell encounters also hold their heading through recovery. The Marble Colossus still lines up its hammer for the screen counter.


### 2026-11-07 - v2.384.0 Enemy follow-through

Ordinary enemies finish their recovery before stepping toward a player or back to patrol. Blink Stalkers finish one attack at a time and hold their heading through the blink warning and recovery. Shield flanks and the Abyss King's arena counters remain available.

### v2.385.0 - Heavy enemy pivots

Shield bearers and the Abyss King plant briefly before pivoting toward a player who slips behind them. Attacks keep their original aim through the strike and recovery, and the King still rewards his arena counters.

## [Codex | 2026-11-07] Committed heavy turns (v2.386.0)

Shield enemies and the Abyss King finish a planted turn before reacquiring the player. Committed attacks keep their original direction and give the player an opening to flank. Verified in desktop Chrome with a pre-update campaign save and staged host-facing replay.

## [Codex | 2026-11-07] Heavy enemy pursuit (v2.387.0)

Heavy guards and the Abyss King check the player's position at intervals during pursuit instead of following every sidestep. They keep the aim they committed to through an attack or planted stance, giving players a chance to circle behind.

## [Codex | 2026-11-07] Heavy enemy footwork (v2.388.0)

Shield enemies and the Abyss King turn before advancing on a player who slips wide to the side. Windups, active strikes and planted recoveries retain their original facing. The King still rewards using the arena to open his ward.


## [Codex | 2026-11-07] Heavy enemy stepping (v2.389.0)

Shield enemies and the Abyss King step mostly forward when pursuing across open ground, even when the player moves diagonally. They can still follow obstacle routes and commit to the same attacks and arena counters.

## [Codex | 2026-11-07] Heavy guard detours (v2.390.0)

Heavy ground guards turn toward their next safe step around cover. They hold their attack and shield commitments, then reacquire the player when the direct path clears.

## [Codex | 2026-11-07] Heavy targets and shield ramps (v2.391.0)

Heavy enemies stick with their current opponent through near ties in co-op. The Frostfell Shield Officer turns into its ramp route before taking a step. The King's sweep, rear openings and ward counters passed the browser regression checks.

## Rear openings (2.392.0)

Heavy enemies plant for 0.4 seconds after a committed rear pivot, then resume turning and moving. The pause gives players time to finish their flank. Existing attack and guard locks still apply.

## Guard footwork (2.393.0)

Campaign guards turn toward their route when returning to their post. Shield enemies plant and pivot before stepping, with the same turn limits they use in a fight.

## Prison Shield Guard commitment (2.394.0)

A pursuing Prison Shield Guard plants its feet and holds its shield direction for 0.85 seconds after a frontal block. The guard resumes pursuit afterward, and an existing bash keeps its original aim. Muted Chrome verified the flank, a staged guest snapshot, the Frostfell Shield Officer, and the Abyss King sweep and pillar counter. See docs/requirements/CONTINUITY.md for test results.

### Frostfell Shield Officer brace (2.395.0)

The Shield Officer plants briefly after a frontal block and displays an icy shield arc in the committed direction. The existing post-wave flank still opens the officer to damage.

### Galewisp dive commitment (2.396.0)

Gale Wisps commit to their launch direction and height during a dive. They can turn and pursue again afterward. The host shares the dive pose, heading, and melee timing with guests. Cover, stationary-target hits, and timed dodges passed in Chrome. See the requirements continuity entry for shield, King, and save checks.

### Wide combat flanks (2.397.0)

Heavy guards and the Abyss King plant when a player slips just behind their shoulder. After the pause they pivot and resume pursuit. See requirements continuity for the flank comparison, arena counters, and save check.

### Shoulder openings (2.398.0)

Heavy enemies plant their feet when the player reaches their side, leaving time for a flank hit before they turn. The Abyss King keeps his committed sweep direction. Shield braces, Frostfell ramp pursuit, and the King's pillar counter were verified.

### Shield edge openings (2.399.0)

Shield enemies start a planted turn when the player crosses the edge of their frontal block. This creates a brief chance to land a flank hit, after which they turn and resume pursuit. The Abyss King's sweep stays committed, and a pillar still opens his ward.


### Continuous close flanks (2.400.0)

Walking around a heavy enemy at close range now makes it plant briefly before it turns. Circling a shield enemy opens a full-damage hit, and the Abyss King still holds his sweep heading and requires the arena counter to open his ward.

### Abyss King footwork (2.401.0)

Walking around the King inside his normal approach distance can expose his rear. Small changes in distance no longer reset a close flank on heavy enemies. The King's sweep keeps its original direction, and the arena counter still opens his ward.

### Abyss King sweep range (2.402.0)

The King closes to sweep range before winding up. When a pillar stops his approach, he can use the beam and the pillar can still break his ward. Once the sweep starts, moving behind him avoids the hit.

### Shield Officer footwork (2.403.0)

Walking around the Frostfell Shield Officer within wave range can now make it plant before turning. It resumes pursuit afterward and remains vulnerable to rear hits during wave recovery.

## 2026-12-17 · 2.404.0-ink · Local main-game integration, unpublished

All 17 classes use ink models and the existing rank 5 and 10 Stylist gates. Added skill motion accents, limb and weapon trails, projectile wakes and contact sparks. The five custom weapon studies in arsenal.html are isolated from equipment. Checked 51 wardrobe renders, 136 skill recovery cases, 816 effect cases, the projectile browser harness and an existing local rank 5 Warrior save. Live multiplayer and device performance remain unverified.

### 2.405.0 Ink arsenal (local, unpublished)
Custom equipped and thrown weapons, matching gloves, bow draw and Reaper swing corrections. Compare in /3d/arsenal.html. Local browser checks covered 13 comparisons, Ranger and Reaper zone entry, projectile rendering, 136 skill recoveries and 5,373 sampled poses. Head and torso clearance uses simplified volumes. Cape contact and live multiplayer remain unverified.

### 2.406.0 Ink wardrobe (local, unpublished)
Creator and Stylist edit the custom face directly. Uncover face is preview only. Wardrobe shows a rotatable equipped model. Verified both face views for 51 outfits, a 25 gold makeover through zone entry, camera controls and face validation. Multiplayer and mobile layout not tested.

### 2.407.0 Ink identity (local, unpublished)
Reworked Rank 5 colors and silhouettes across all 17 classes. Replaced tapered tails with folded fabric on Ninja and Blade Dancer and adjusted Warlock back ornaments. Creator and Stylist share saved gender, skin tone and eye shape options. Class wardrobe has a gender selector. Local browser checks covered 102 rank/class/gender combinations, character creation, reload, cancellation and purchase through gameplay. Automated progression, save, camera, face, Stylist, co-op data and skill checks passed. Live multiplayer untested.

### Class mastery
U-2408 · Local 2.408.0-class-mastery, unpublished. All 17 classes have individual Rank 10 fittings. Removed the shared spinning ring and revised Rank 5 silhouettes. Verified the three-rank gallery across both genders (102 models), inspected front and rear views, tested turn control and loaded four Rank 10 classes in local gameplay (Chronomancer, Necromancer, Mage, Skylancer). Progression, creation camera, skill, co-op serialization and weapon action tests passed. Live multiplayer and deployment untested.

### 2.409.0 Homefields (local, unpublished)
U-2409 · Reworked the main campaign village on the current geography. Walk through the dispensary, loop back to Mara and approach the mill by the wagon or the orchard stairs. Follow the minimap through the crossing and the defenders to the swinging wagon gate. Added Homefields lighting, mountain sky, wind, mill water, planted verges, roadside landmarks and remastered enemy details. Black Woods and later maps retain their current art.

### 2.410.0 Crossroads (local, unpublished)
U-2410 · Extended the Homefields direction across the playable worlds. The other fifteen campaign maps and seven side adventures have named physical crossings. The Waystation has two planted courts, Rift Hall has connecting aisles and the Gauntlet has seven boss-specific courts. Added section and class detail, terrain and sky treatments, a clearer helm view, arena and Descent routes, and a chess table refresh. The campaign and trial objectives are unchanged. Browser coverage and outstanding checks are in the requirements register.

### 2.411.0 Homecoming (local, unpublished)
U-2411 · Character creation now leads into the illustrated Briar prologue, then class practice. Open Chronicle from the main menu for the recorded history. Reworked shared menu presentation, merchant and gear comparisons, search in Settings and save selection. Local checks passed across three starter classes and three viewport shapes. Reproduce the intro and resume checks with scripts/qa-homecoming.cjs on a local server.

### 2.412.0-voices · The people of Aerth · local build

U-2412. The campaign, Waystation, trials, escorts, arena and NPC gallery now draw the same articulated Ink cast. Individual clothing, faces, trade tools and gestures follow the existing characters and casting notes. Dialogue uses the playing recording for jaw movement, expression changes and emphasis. The King returns to his combat form after dialogue. The Sunspire Orb pulses with its own voice. Compare groups or hear any of the 371 local lines in 3d/npc-wardrobe.html. For an intentional local game voice preview use 3d/?npcVoices=1. The master and voice volume controls and explicit mute still apply.

### 2.413.0-dialogue · Voice restoration · local build

U-2413. Restored 29 NPC recordings and adjusted the level of 33 others. The original cast, text and takes are preserved. Mouth timing now follows the revised recordings. Voice Studio lists all eight Warden’s Shade lines alongside the rest of the cast.

### 2.414.0-apprentice · Mage of Briar · local build

U-2414. The playable Mage has a clean-shaven face, swept chestnut hair and a higher front brim. Both variants share a young adult appearance across Azure Apprentice, Crystal Arcanist and Astral Archmage. The creator and Stylist show the same haircut with the hat removed.


### 2.415.0-aerth · Reading the fight · local build

U-2415. Enemies and bosses wind up on their attack clocks. The hero fades when scenery crowds the shoulder camera. Live waves, missiles and hazards remain visible. The Crown and Ink HUD adds a live portrait and Wayfinder landmarks. Directional hits, village life, dialogue shots, skippable boss sequences, arena damage, inspectable weapons and progression celebrations use the existing game state. No save migration. Local verification and known failures are recorded in the requirements register.


### 2.416.0-breaker · The orchard and beyond · local build

U-2416. All 17 classes have movement and landing adjustments. Groups screen allies, retreat and reposition. The eight main encounters add counters and reactions. In the orchard, duck behind a cart to expose the Brute, then watch for his branch. The new Hall of Deeds in Pause holds regional trophies, legendary finds and saved three-step challenges. Fourth-hit bonuses and impact pauses apply in solo play. The campaign adds breakable props, tracks, weather and light from casts. Thomas checks your strap and walks alongside you in Briar. No advance radius overlays. Local verification is recorded in the requirements register.


### 2.417.0-legacy · Trails and class mastery · local build

U-2417. All 17 classes have solo combat signatures. Open the Hall of Deeds for the class challenge and field clues. Named weapons grow at 15 and 50 contacts. Three matching armor pieces add a signature bonus. The campaign gains a changing sky, rain, Briar schedules, Nell’s kitchen and an optional cache in each of eight regions. Approach the orchard fox quietly. Find the return pennant after claiming its pouch. The shortcut only opens after visiting the site on each attempt. Thomas and the royal confrontation have new staging. The existing voices and music are joined by spatial sound and reactive accompaniment. In co-op, hit the same enemy with a partner within 2.25 seconds, using a skill or charge for at least one hit. Flank bosses to trigger a pincer. The host validates the attack before the shared effect plays. The paired stones support either one or two players. Other side encounters are solo. No new floor warnings. Local review only.


### 2.418.0-homecoming · A promise to Thomas · local build

U-2418. A four-knock promise starts in Briar and follows the player to a new Waystation lodge. Visit the teal roof southeast of the crystal in solo play. Eight hidden caches now lead to themed rooms. Use the two controls in either order or find a separate passage to the page. The archive adds engravings to legendary and mythic designs after two, five and eight pages. The Wardrobe now offers independent equipment designs and four optional auras. Compare held and stored equipment in the rotatable bag viewer. Revisit cleared areas for people rebuilding, memories, a field meal and occasional named foes.

Starter lessons, charged Mage affinities, breakable scenery, enemy reactions and short boss finishes add combat feedback. A perfectly timed solo dodge opens a short counter. Attacks still use body cues. Revised directions cover the Briar shop, remaining orchard guards and the high walk between Captain Ward and the records desk. Palace lancers retire stale waypoints before locking a thrust.


### 2.419.0-crossings · Road stories · local build

U-2419 as amended. Crack stone, shoot pulleys and awaken wards in eight regions. Hybrids share both techniques. Each class has a signature route through the field archives, with ordinary puzzle solutions preserved. Use Pause → Road stories to see crossings, answer three dispatches, learn what your companion enjoys and toggle solo record ghosts for Treasure Sprint and the Gauntlet. Ten companions gain trust in battle and at the lodge.

Elin cleared Normal from character creation to victory at level 17. Revised route guidance through the canyon, prison, ice, furnace and coast. Tuned the Frostfell officers, fall recovery and solo boss entry health. Previous saves and staged replay checks passed locally. No enemy rival system.


### 2.420.0-tides · Campaign routes, the Sunken Fleet and Crownfall · local build

U-2420. Reworked paths in both halves of eight regions. Added short-range route guidance, 13 travel mechanisms including six return links, the Frostfell avalanche, free swimming beside Otto and a post-campaign Waystation portal with eight playable boss forms. The travel interactions, hazard, dive and arena are solo. Existing story anchors, puzzles, campaign boss rooms and side adventures remain.

52 focused Node suites passed. scripts/qa-tides-approaches.cjs verified 16 first waypoints, 19 selected approaches and 19 ride directions in a staged browser run. Checked a pre-change save, the three-light dive, both underwater travel exits, three waves as the Marksman and all eight kits. The 2.419 Normal clear predates these routes. A full replay, all-form balance, multiplayer and voice playback remain unverified. No deployment.


### 2.421.0-rooms · U-2421 · Local game and field atlas

Replaced the footprints and interiors of 167 named rooms across both halves of eight regions, retaining the story coordinate frame, functional quest devices, scripted gates, saves and some exterior terrain. Rebuilt all 63 side rooms, reshaped eight campaign boss arenas and authored routes for 11 class trials with 142 rooms. The design desk links to the standalone 42-map field atlas. Use scripts/capture-rooms-421.cjs to refresh the opening geometry, then run python scripts/build-campaign-blueprints.py --rooms Atlas421.json.

One local automated Mage run on Normal went from creation to victory through every region with in-game retries. Lyra finished at level 19 with all eight clear flags, the final reward and Hardcore unlocked. The summit and the Hollow Marksman return journey were difficult. The full run used accelerated gameplay with audio muted. Later targeted checks covered the revised trial routes, first Mage trial to the hub, opening camera, mill grip, bridge platform, guard and edited dialogue. Caleb and Miles use shorter edits of their original takes with updated captions and performance tracks.

scripts/qa-rooms-421.cjs passed in a fresh browser context. It loads all story rooms, checks 16 entries, 19 branch approaches, 19 ride directions, 52 side-route directions and seven exit conditions, then checks all 11 trial graphs, non-jump paths, cover clearances and kill quotas. The side test isolates traversal and exercises the Thornheart defeat handler directly. 73 distinct Node regression scripts plus trial art passed, including dialogue, saves and party simulations. All 371 voice recordings passed technical checks. No second complete run after corrections, exhaustive optional content, playable co-op session, human pacing review or deployment is claimed.


### U-2422 · 2026-12-21 · 2.422.0-field · local browser build

Two new automated Normal runs reached victory with all eight regions and the final reward. Orin finished at level 16 with an epic tier 8 Reliable Sword. Fern finished at level 17 with an epic tier 8 Reliable Longbow. Each used earned gold, upgrades and in-game retries. Lyra's full Mage clear was on 2.421. The new controlled Mage test held the attack fixed. With tier 1 gear, hits fell from 151 to 114, 85, 64, 48, 36, 27 and 21 across the eight regions. Matching each region kept the same hit at 151. In the last region the corresponding incoming hits were 96 and 36.

Campaign gear now scales by region. Finds, fusion, shop stock and the Smith give paths to the next tier. Sixteen sites change after liberation with 32 discoverable journal entries and three rescue-dependent returns. Fixed Keep melee sight lines, healing through elevation on the Long Ascent and repeated staggers blocking the King's guards. The last change had a focused fight retest after the Warrior run.

Local checks included 25 Node suites, 17 class upgrade offers and purchases, a legacy-shaped snapshot and reload, access to all 16 sites, and two-client tests of route devices, interactions, checkpoints, boss openings, rejoining and rewards. These were accelerated runs with direct menu and zone calls and targeted local multiplayer checks. No new full Mage run, real-network co-op campaign, human difficulty assessment or deployment.


### U-2423 · 2026-12-22 · 2.423.0-legends · local browser build

The Reliquary holds 16 boss relics and four secret relics, each with a model and a combat power. Added Smith salvage and tempering, new helmet and leggings bonuses, revised prices and capped regional boss gold after a partial run exposed outsized payouts. Added the lantern merchant, Rime, Vesper and the haunted wreck. Campaign squads can cover one another, close from the sides and seek help. Added falling rock and tower masonry, a playable prison convoy and Hydra strikes on the ship.

An accelerated, muted Normal campaign in an isolated browser save took Lyra from character creation through all eight regions. Used game controls, direct game menu and zone calls, skipped training and the tour, and retried the prison and Ember Colossus. The Mage bought an epic T5 Reliable Fire Staff with earned gold and equipped armor found in Emberdeep. At victory she was level 16 with T8 weapon and chest, eight relics, the final reward and Hardcore unlocked. Verified equipment and relics after reload. In the separate fixed attack test each successive region reduced the T1 hit from 151 to 114, 85, 64, 48, 36, 27 and 21. Matching gear kept it at 151. In the finale a fixed incoming hit changed from 96 to 36 with appropriate chest armor.

46 Node suites passed. Focused browser checks covered 17 classes at the Smith, pre-change save loading, salvage, reload, secret encounters, the ghost crew, convoy counters and landing, and a Hydra strike. The guardian checks forced health thresholds and damage. The convoy route and art were adjusted and retested after victory. Two-client boss, reconnect and reward checks relayed messages locally. No human balance assessment, online campaign or deployment.

### 2026-12-23 · Production release from 2.403 to 2.423.0-legends

Release includes the character and weapon redesigns, NPC performances and remastered dialogue, campaign and side routes, navigation, encounters, equipment progression and Legends features described above. This release supersedes the earlier local-only status. Keep the 2.423.0-legends version for the first public build with these features.

Release checks used a clean export. All 77 targeted Node suites passed. Browser checks covered a save from 2.403, relics and salvage, the prison convoy, 167 campaign rooms, 63 side rooms, 20 ride directions and 11 trials. The facing checks now cover the Shield Officer's 2.7-second recovery. The traversal check includes the new ten-second convoy.


### 2026-12-23 · 2.424.0-mouse-look · Desktop camera controls

Clicking the world in over-the-shoulder and first-person views now starts mouse look even if the browser refuses or lacks pointer lock. Native lock takes over when available. Ignore large cursor jumps on acquisition and accept normal motion immediately. Opening a menu, losing focus or leaving play clears cursor tracking. Overhead remains free of mouse look.

All 16 targeted input, camera, menu and save suites passed locally. scripts/qa-mouse-look.cjs checks both views with native capture, release, permission denial, a missing API and synchronous failure. A separate Settings check switched views and confirmed yaw, pitch and camera position changed after Resume.


### 2026-12-23 · 2.425.0-aim · Projectile targeting

Projectiles acquire enemies within 60 degrees to either side and up to 70 degrees at close quarters. Aim direction now carries more weight than distance when selecting among enemies. Homing shots share the new sight limits. Kept the existing reach, damage, line of sight and direct skill rules.

29 targeted suites passed. In a muted isolated browser, 12 Mage and Ranger tap, charge and skill shots hit stationary targets 58 to 59 degrees off center across shoulder and first-person views. Regression checks include target priority, angle limits, auto-attack, range, doors, walls, overhead and enemies behind the player.

### 2026-12-23 · 2.426.0-surfaces · Stable walls and scenery

Class trial masonry ends where the trim begins. Each cap draws its own top and upper sides once. Banners, target emblems, bridge edging, skyline towers, Waystation fixtures and Briar masonry have separate surfaces. Shared scenery builders cut overlapping, axis-aligned solids when a room loads. Movement, camera projection, collision and saves are unchanged.

Eleven local suites passed, including new volume and wall mesh regression tests. The Mage browser check found 1,905 overlapping face pairs with different colors or materials before the change and zero afterward. The same check sampled all 11 trials, the Waystation, 16 campaign halves, eight boss scenes and seven side adventures in shoulder, first-person and overview views. It covers axis-aligned opaque box faces and trial quads. It does not cover every rotated mesh, transparent effect or possible viewpoint. The room checks covered 167 campaign rooms, 63 side rooms and 142 trial rooms. A save from 2.425 loaded with its character, weapon and gold intact.

### 2026-12-23 · 2.427.0-overhead · Steady hallway camera

The trial overhead camera keeps the chosen zoom, pitch and follow distance through doorways. Foreground masonry, door frames and cover clear the hero’s sightline locally. The floor stays solid. Ordinary outdoor overhead views follow a continuous arc around solid obstacles and ease back as the path clears. Rooms with solid ceilings and special short camera setups keep their existing constraints.

The Mage corridor previously changed pitch by 32 degrees in a single frame. A walk through two passages and back held the same framing across 2,304 sampled frames. Local browser checks covered 880 positions and 44 mode checks across all 11 trials, plus walls, roofs, floor protection and a prior-version save. Seventeen focused suites passed. The browser run sampled campaign areas without replaying the full campaign.

### 2026-12-23 · 2.428.0-conversation · Conversation camera

Hold the left mouse button and drag outside the dialogue panel to orbit and tilt the view around the speaker. The angle carries through replies. Closing the conversation restores the gameplay camera. Waystation badges now show only on the front of each stall.

Sixteen local suites passed. Browser checks covered the Quartermaster and Thomas, dragging across a choice, switching focus, closing mid-drag in a narrow window and loading a pre-update Mage save. Online co-op was not exercised.

### 2026-12-23 · 2.429.0-healing · Healing pad map icon

Healing pads now appear as green plus signs with a dark outline on the minimap. The accessible map description includes the new symbol. Checked in Briar Town at both minimap sizes and loaded a pre-update Mage save.

### 2026-12-24 · 2.430.0-playtest · Playtest journal and browser checks

F8 saves a local flag without interrupting combat. Shift + F8 opens the journal, also available in Settings under Help & tutorial. Review up to 15 seconds of game actions, camera movement and combat, add notes, export a flag or delete it. Earlier world images are optional. The latest 20 flags stay in this browser separately from character saves.

Character creation keeps keyboard focus after selecting an eye color, mouth or eyebrow style. Advanced class trials now leave room behind the hero for the shoulder camera on arrival.

The external harness includes quick, full and watch commands with isolated browser profiles, screenshots, a review queue, assisted scene and class checks and campaign route plots. See harness/ux/README.md for coverage and limitations.

### 2026-12-24 · 2.431.0-arrival · First-visit readability

First-visit story lines now start after travel. The arrival directions wait until the story fades. The browser sweep checks that both messages appear and that the two lines stay clear of each other at Castle Gates. The quick checks also cover campaign replay and both paths through the opening.

### 2026-12-25 · 2.432.0-stability · Moving camera stability

Separate overlapping scenery faces during room construction, give decals and transparent details consistent depth rules and use higher precision for bloom where supported. The cameras share one projection across world and effects rendering. Fixed duplicate Waystation planters, Frostfell summit layers, Storm Coast cliff ledges, wall trim and high-frequency shading on the final boss.

Run `npm run ux:motion` in `harness` to inspect local moving camera paths and five-frame comparisons. The assisted sweep covered 72 scenes including the main campaign, all class trials and side adventures, the hub, extra portal modes and the two standalone expeditions. Randomized modes use representative layouts.

### 2026-12-25 · 2.433.0-flow · Movement and campaign flow

Grounded heroes accelerate and turn faster at the same top speed. A small window after leaving a ledge preserves a full jump. Early taps for landing jumps, dodges and basic attacks can carry through the end of a cooldown. Walking past a corner is less likely to snag.

Fixed the Broken Walls tower stairs and route guidance. After clearing the guards in Lost Canyon, you can use the gate handle from either side. Long Ascent guards keep their footing over lower floors. Blade Dancer's Riposte stops short of close targets and ledges. Added healing stops in the Iron Halls and Great Furnace, partial recovery between districts for solo standard runs and protection during close melee swings against ordinary enemies. Striking the Brute up close during a cart stun deals extra damage. Escort enemies now follow living taunters and a returning co-op guest no longer leaves an extra body in the fight.

Dense rooms spend less time checking overlapping scenery. Supported devices can prepare region scenery while idle. F8 playtest diagnostics group long frames by location and combat state. The harness includes assisted campaigns for all 17 classes, route analysis and a local two-player connection check.

### 2026-12-25 · 2.434.0-first-steps · From Briar Town to your first fight

A four-scene narrated opening explains the Abyss King's promise, its cost and why your village needs you. Training starts with control of your character. Short voiced hints sit above the action, credit moves you already tried and let you dismiss or replay them. Skip Training is in the solo starter pause menu.

Character creation goes from class to appearance to name. Attributes grow automatically with character level. Existing investments carry over. You still choose your skills, passives and equipment. Assisted projectiles can leave at an angle while you run.

The Trial of the Staff introduces shields and flankers, then charging and casting enemies. Many ordinary foes across the trials and campaign have new proportions, movement and attack rhythms. Taller chamber walls and gates block jump shortcuts, with an overhead cutaway for combat visibility. The Ancient Key marks the lock for an optional treasure room on your map. Walk up to the lock to open it.

### 2026-12-25 / 2.435.0-weapon-clearance / Weapon handling and portraits

The Mage holds the staff clear of the hat. Weapon poses respond to headgear, handle length and the character's movement across all 17 classes. Updated cuffs, two-handed grips, arrow rests, crossbow stocks and the Pirate's saber. First-person staff framing stays local to that camera. All 51 rank portraits now show the current characters and weapons.

Run `npm run ux:weapons` in harness for the preview sweep and add `-- --full` for movement and attacks. Add `--female` to the script arguments for the other body. Both bodies passed 36,720 sampled poses combined. The check compares weapon and outfit surfaces outside the gripping hands. It samples animation phases and skips effects and outline shells.

### 2026-12-26 / 2.436.0-bellbridge / The road to Bellbridge

New heroes start with their chosen class and weapon in a burning home in Briar Town. Lift the beam, lead Thomas to safety, defend the neighbors and help Mara treat the wounded. Follow the road through the Black Woods to face the Brute at the city gate. Defeating him opens Bellbridge, the new Waystation, and access to parties. Starter trials are available for practice at the Drillmaster.

The Quartermaster and Beastkeeper are in the market when you arrive. Free the Smith in Hollow Pass and the Stylist in the Ruined Keep. The freed masons repair the watchtower stairs and iron from Emberdeep gets the Tidewatch drawbridge working. Each change follows the campaign without extra errands. Existing heroes keep their services and can continue their current journey.

Run `node harness/ux/bellbridge.js` to check the opening, saves, district crossings and services in isolated browser sessions. Add `--live` to check the deployed build.

### 2026-12-26 / 2.437.0-bellbridge-in-bloom / Bellbridge in bloom

- Keep the new hero's prologue to four scenes. The Abyss King leads his Legion and Thomas is trapped under the beam in the burning house. New art, matching narration and automatic pacing with sound off lead straight to the rescue.
- Teach movement and attacking only when needed in the rescue. The beam uses the ordinary interact prompt. Keep the practice rooms available for deeper controls.
- Give Bellbridge a painted river valley, inlaid stone, a faceted Waystone, market gardens and lanterns, a dressed Watchtower and a timber quay with rigging and a lighthouse. Keep story gates and shop progression intact. Cut foreground leaves away from the player in close views.
- Checked in a browser with new characters, a legacy save, muted play, portrait and landscape framing, a rescue checkpoint, seven staged campaign states and camera views across the districts.

### 2026-12-26 / 2.438.0-homecoming / A city that remembers

- Fill Bellbridge with neighbors, children playing, animals, market work and a working forge. District repairs, short street conversations and greetings reflect campaign progress. The river valley shifts from daylight to lantern light.
- Walk through the Brute's gate and see Thomas inside the city. First solo victories show the district or route they changed. Moving or looking around ends the shot. Rewards are banked before arrival and can be reviewed at the Waystone. Keep the co-op results and story finale.
- Break barrels, jars and crates with attacks. Disturb flocks, brush through plants, leave prints in snow and sand and send ripples across shallows. Fire and frost leave temporary marks.
- Show actual weapon models, rarity reveals, comparisons and legendary histories. Dress expedition caches and the Treasure Sprint vault. Favor a weapon the class can use in the prize vault, keeping the chest's rarity and an armor fallback.
- Checked in muted Chrome with isolated saves, a rescue retry, an older Mage, staged victories and district access, breakable scenery and chest rewards. Campaign playtesting and balance review remain separate.

### 2026-12-26 / 2.439.0-broken-crown / Campaign boss battles

- Replace the repeated immunity and damage caps in eight campaign encounters. Keep the single crossing and guard arrival thresholds. Give the Brute a broken shoulder, the Fallen a vulnerable flank, the officers a formation to break, and the two Colossi lasting damage from valves and reflected hammer strikes. Cut slack Hydra restraints while another head attacks.
- The Hollow Marksman changes firing positions, chooses range-specific shots and can lose a drawn shot to a flank. Arrows strike real barricades. Follow her from the west perch using the gold winch or climb the east trail.
- The Abyss King commits to charges, reacts to distance and cover, loses ward strength to counters and can hit his own escort. Falling blades punish standing still late in his awakened form. Keep the existing story, plunge, charge and finale.
- Retain entrance shots and let phase effects play without stopping combat. Checked staged boss rooms in muted Chrome, normal mouse attacks on the two featured bosses, the cable, pillar crashes, friendly fire, story transitions, the Hydra rescue and a legacy save.

### 2026-12-26 / 2.440.0-under-siege / The campaign roads

- Escape falling rafters and spreading fire, ambush searchers from the ferns and turn the Hollow Marksman's shots against her escort. Drop fire baskets and cages on the Keep garrison.
- Shelter from Frostfell gusts or bait a patrol onto cracking ice. Jump molten iron and open steam valves. Jump the breaker at the Storm Coast dive or ride it to the Sunken Fleet. Draw lightning away from the cliff path.
- Fight in the light of Sunspire mirrors, bank pages for a silencing strike and cross the Duskmoor watchlight. The King's orders rally nearby soldiers. Falling masonry can stagger defenders on the same landing.
- Interrupt wounded scouts before they call an ally. Match tower squads to their actual floors. The host controls patrols in party play. The new environmental sequences and apparitions use solo campaign expeditions.
- Apply rewards immediately. Defer arrival cards, Road stories, chest reveals, rank announcements and earned choices when another event needs the screen. Keep the controls available through windups and crossings.
- Added scripted checks for both approaches in all eight regions and overlapping events. Fresh character rescue, jumping the breaker and loading an older Mage were checked separately in muted Chrome. These are assisted checks. Full campaign balance and online co-op remain separate.

## 2.441.0 · Quick equip · 2026-12-26

- Search the bag with / and combine gear names, families, rarity, slot, tier or traits. Enter equips the only eligible match. Use the down arrow to choose among several.
- Switch back to the piece just returned to the bag. The shortcut uses the same eligibility and inventory checks as Equip. Improved narrow layouts and kept capacity and save data unchanged.
- Added filter checks and a staged browser journey in harness/ux/bag.js. Tested a pre-update Mage separately with a full bag, repeated swaps, locked equipment, sale and keyboard navigation.

## 2.442.0 · The Drowned Kingdom · 2026-12-26

- Added a solo excursion via the chain ferry on Bellbridge’s east quay or the Waystone. The danger stays fixed. Ring the landing bell to leave and keep your finds.
- Fight the Chain Warden on the rooftops, save Nessa before or after draining the market, and follow the twin arches toward the royal court. Rescues and sluice progress survive a return visit.
- Bait Admiral Voss’s anchor into masonry or ride a moving barge. The first victory lights a ship lantern back in Bellbridge and restores the court ferry.
- Checked both rescue orders, cover, falling masonry, barge contact, old saves and repeat rewards. The browser journey uses assisted setup and damage. Separate level 26 Mage simulations use actual wand attacks in the duel.

## 2.443.0 · Springfall Abbey · 2026-12-26

- After Hollow Pass, talk to Miller Ada at the west market or take the mill road from the Waystone. This solo trip has separate water, evacuation and hospice checkpoints.
- Redirect the spring, ride a waterwheel lift, escort two wounded travelers over the infirmary roofs and help Novice Linn reopen the hospice. Returning visitors can climb the mill stairs.
- Against Engineer Orren, release the spillway from the west or break his footing at close range. Restored the pinned hook damage bonus for the Drowned Kingdom.
- Checked the old Mage save, loaded the rooftop rescue from a fresh page, walked the return path and tested all three starter classes against Orren. Browser checks stage progression, equipment and positioning, assist non-boss combat and use regular attacks in the duel.

## 2.444.0 · Keepers of the spring · 2026-12-26

- Recover five distinct Healer Rift Shards in Springfall Abbey. Each shrine saves its own receipt. The Journal and Drillmaster show what remains, and the fifth unlocks the class without changing your equipped gear or altering the eight campaign trials.
- Healers use wands, staves and Mage exploration techniques. Choose between focused and shared healing, two wards, two Radiant strikes and two refuges. Useful healing and consumed protection build up to three sparks. Repeated ticks, extra targets and empty shields grant no extra sparks.
- Three class appearances, custom gestures and effects, a new portrait and support cues. The skill preview now includes 144 skill variants. Repeated weapon stuns have a recovery window on the two optional bosses.
- Verified in isolated, muted browser sessions. The five pickups and encounters used prepared positions and gear. Both rank paths cast successfully, all 144 motion profiles passed playback checks, and two local WebRTC clients exchanged healing, wards and refuge casts. In a stationary test with a rare Frost Wand, the Healer dealt 69.8% of matched Mage basic DPS and took 10% less damage before rounding. Player timing and public matchmaking remain separate checks.

### 2.445.0 · Favorites and equipment comparisons

- Pin one item with its star. Search for “pinned” or “favorite”. Each pin follows that exact drop through equipment swaps and saves. The Smith, salvage and sale actions leave it alone.
- Compare the equipped piece with a replacement. See basic reach, seconds per attack, level and base hit, total damage reduction or the effects a swap replaces. Fixed a narrow-screen overlap in the bag and the skill preview's missing page icon.
- Local checks covered a pre-update save, two identical rings, a full bag, reload, Forge All and salvage. Assisted routes through the Drowned Kingdom and Springfall Abbey used 28 starting items, auto-sell off, staged combat and remote chest opens. Two drops per trip. With 30 slots, two manual sales in the Abbey. With one Magic Pack, none. No stranded items or extra town visits in either run. No changes to capacity or pack price. This small sample covers these routes only.

### 2.446.0 · Fieldcraft

- Break a split support twice, Release a bronze ring from a clear position, or Awaken a three-line seal by standing still. All 18 classes use their training regardless of weapon. Optional passages now have distinct opening animations, clear return landings and party support. Frostfell and Sunspire each offer a second approach to the same cache. The Healer can also practice in field archives.
- Repositioned obstructed sites. Sunspire’s lower lock guidance now follows the waterworks ramp and west garden walk, keeping the compass off the overhead balcony while you climb.
- Staged activations and round trips passed for all ten approaches. Both shared caches paid once. A guest Monk opened the orchard route for a Mage host and both crossed and returned over local WebRTC. The browser tests used isolated profiles.
- A local assisted Mage route from creation reached the win screen across eight chapters with zero class shortcuts. Resumed earned Bellbridge saves before Sunspire and Castle Duskmoor. The successful Castle replay equipped a Warding Helmet, Sanguine Amulet and Keen Ring from the bag, and defeated the King on attempt three. The revised Sunspire guidance was checked in a separate replay. Simulated inputs and checkpoints were used throughout.

### 2.447.0 · Running attacks and weapon handling

- Run before a fresh press to extend a melee strike or launch a faster shot. Landing, pausing, holding the attack button and pushing into a wall do not build a running start. Existing auto attacks and bindings remain available.
- Resolve a tap or a charged release once. A successful dodge lets down a charge and changing equipment preserves recovery. Compare now shows weapon sizes together and shares handling hints with the Sparring Hall.
- Checked a retreating dummy, wall, charge, dodge, gear swaps and a previous Mage save in isolated browser sessions. Tested Playwright mouse and keyboard, emulated touch and simulated gamepad inputs. The timing tests cover five frame rates.

### 2.448.0 · Swordplay

- Existing swords alternate broad longsword sweeps. The new rapier thrusts through a narrow lane. Greatswords plant before a forward cleave, and open with a shoulder-led overhead when running. Bosses resist repeat weapon staggers for eight seconds.
- Guard with C if available, a custom binding or the touch button. The rapier has a short point guard, the longsword covers the front and the greatsword can brace as it winds up. Dodge and camera bindings are unchanged.
- Eligible classes can select a style at the Quartermaster. Healers without a suitable weapon now start with an Abbey scepter and have matching shop stock.
- Checked three-target rows, misses, walls, guards and a heavy stagger in staged Sparring Hall simulations. Checked guard poses in the renderer and a purchase, pin, equip and reload on a copied older save. Unit checks covered 36 facing angles and boss protection.

### 2.449.0 · Archery

- The Ranger’s Cracked Shortbow now fires on the move and in the air. Longbows draw on the ground and reward distance and timing. A dodge lets down a draw. Crossbows fire three bolts with one hit per target and keep their reload through a dodge.
- Choose a bow at the Quartermaster. A one-time adjustment preserves existing longbow grades, bonuses and pins. Shortbows can trigger Ranger precision after dodging. First person keeps the hands and weapon together below the aim line.
- Checked three lanes, point blank, running fire, jumps, draw cancellation and thin cover with staged targets. Checked all three camera views, an old save, shop purchase and reload. Timing and collision tests cover five update rates and 180 trajectories.

### 2.450.0 · Mage weapons

- Holding a staff slows movement but briefly wards one hit. Release a full charge to pierce a line. Wands repeat at full movement speed.
- Spellblades alternate a close cut and a flying edge. Hold for the sweep or use the brief guard. Projectiles check the full path to the target.
- Try the three styles at the Quartermaster. Wand and scepter silhouettes now read at inventory scale.

### 2.451.0 · Training Desk and specialist weapons

- Choose Try guard preset at the Sparring Hall Training Desk. Right-click guards with compatible weapons, Shift dodges, and Rebind edits this visit only. Leaving restores saved controls.
- Thrown weapons and flintlock shots check the whole flight path for cover. Axes and scythes turn back at solid cover. Hammer shockwaves respect obstacles and boss stagger recovery.
- Added a repeatable loadout check for equipped weapons, the bag portrait, class restrictions, attacks and grip clearance across every class and outfit tier.

### 2.452.0 · Crane Walk

- Try the new practice route on the right side of the Sparring Hall, just past the bestiary. The floor below offers a quick retry.
- Keep moving toward a reachable lip on a short jump to pull up. Release or back away to drop. Gates, maze walls, incidental props and ordinary falls stay out of the catch system.
- Interact to take the crane rope. Hold and release the key or tap again to launch. Jump also releases. A narrow timber finishes the crossing with free movement and no balance meter.

### 2.453.0 · Bellglass Run

- The unlocked north exit of the Deep Ice Caves now has an optional second way down. Look for the teal and orange pennants to the right of the gate.
- Steer with your movement keys or stick. Lean forward for speed and pull back to brake. The left snow shelf is forgiving. The right arch cracks if you linger.
- Carry speed into the officer fight. A missed turn returns you to a bend, and retrying the fight starts in the cavern. In a party, start together and choose your own lines.

### 2.454.0 · Bellbridge's western roads

- Find the route board beside the Quartermaster or in the shop. Mark a departure, see which crews or supplies are missing, and follow your chosen marker on foot.
- Walk out past the paired towers on Harvest Road, Windward Road and Shield Causeway. The routes to Briar Town, Hollow Pass and Ruined Keep have their own approaches and return points.
- The Waystone, equipment stops and chapter replay choices remain available. Look for the lift frame above the Watchtower and sails above Tidewatch as the city reopens.

### 2.455.0 · Frostfell high lift

- The masons restore the northern lift after Ruined Keep. Ride up through the clouds to Snowbound Peaks. Turn back freely before arrival or skip on a return visit, even before beating the chapter.
- Return to the Watchtower landing. The interact key now waits for a separate choice on campaign replays. The lift respects reduced motion and uses the existing checkpoint and travel locks.

### 2.456.0 · The Emberdeep line

- Meet Foreman Bram beyond the Watchtower bell after Frostfell. Travel past the farms, into the long tunnel and through the glow of the Iron Halls. The downhill train brings you back to the siding in solo play.
- Regroup at an open station when your party leader calls for a departure. The group still enters together. Journeys use the original unlocks, inventory and checkpoint rules.

### 2.457.0 · The two ships of Tidewatch

- After Emberdeep, board the blue-flagged Grey Petrel past the lighthouse to Shipwreck Shore. Clear Storm Coast to take the Gilded Kite east to the palace steps. The playable crossing and its crew challenge remain on the coast.
- Watch the wakes, haze and shore change with your course. On a return visit you can skip the voyage. Returning to Bellbridge brings you back to your own pier.

### 2.458.0 · The last muster

- Look for the red pennants behind the Watchtower after Sunspire. Grant carries the standard, Martin brings tools and Professor Ellis joins the march to Castle Duskmoor. The column holds the road when you reach the gates.
- Nessa and Novice Linn can join the march after their respective expeditions. Both rescues remain optional. Board again to skip the march on a later visit.

### 2.459.0 · Lighter returns to Bellbridge

- Begin loading the chosen region and its encounter roster on departure. The travel curtain can paint before the first scene build.
- Retire outgoing scenery, costumes, quest objects, healing pads, enemy sources and faded music. Reuse the city kit on capable devices.
- Retry a broken scenery request once. A second failure keeps the route playable with fallback scenery and allows a fresh attempt next visit.
- Ten staged round trips covered the eight main destinations in a throttled desktop browser. Returning after the eight distinct trips left 529 renderer geometries versus 1,293 before cache cleanup. Cold loads still have long frames.

### 2.460.0 · Whispering Marsh

- Meet postmaster Ina on the east edge of Tidewatch after Emberdeep. Take a solo trip to the stilt villages by mail boat.
- Read the three lantern rhythms by captions and reflected light, ride a skiff and rope ferry and cross a fallen willow.
- Turn the False Choir’s voice against the echo chambers of the flooded chapel. Follow its throat and reeds to time a sidestep.
- Bring home the letters, restore the mail service and equip the Marsh Lantern weapon glow in the Wardrobe.

### 2.461.0 · Shattered Isles

- After Emberdeep, take the offshore packet from Rook at the north pier of Tidewatch. Mend the glider ferry, turn the blue sail into the crosswind and swing from the kite loft onto the Windlass. A missed crossing returns you to a safe landing.
- Captain Sable fires through masts and charges with a cutlass. Cut the ballast lines to tip her deck, shift cover and unbalance her. Reclaim the ship for Rook’s express home and a wearable Windlass Pennant.
- More room to turn the wardrobe preview and compare capes on wide screens.

### 2.462.0 · Builders’ Guild

- Use the Waystone or visit the desk just west of it to spend Guild Seals. The first seven chapters award two per first clear, starting at the Brute. The four optional regions award one each. Previous victories count.
- Build a practice balcony, garden, workshop, chart room, evening market and concert square along the river. Choose any order and watch the crew at each site. Former abbey patients come to visit.
- Existing forge access, departures and purchased upgrades stay independent. The full city costs 18 seals. Replaying an area never pays another seal.

### 2.463.0 · Adventuring Allies

- Choose one solo Ally from the Waystone or recruit through the journal on the road. Keep your own equipment and pet. An Ally who falls stays down through retries until the next outing.
- Free Bren from the western camp in Black Woods and silence the signal. Protect the abbey patients to meet Nell Reed. Look for Tess’s maps near the north cages once the prisoners reach shelter.
- Bring the shift out of the Great Furnace for Orin, cut Kit Vale free in the wreck cave on Thunder Cliffs or save the Sky Library records for Sela. Each travels with signature gear, their own combat timing and a reason to help.
- Checked isolated saves, boss retries, a dive, a two-client local party and staged encounters. Companion tuning and travel distances still benefit from longer playtests.

### 2.464.0 · Company at the Waystone

- Look for your chosen Ally east of the Waystone, beside the flowering tree. Speak with them before a journey and again when you bring them home safely.
- Eighteen original performances. Recruits react to their own combat situations with a shared cooldown. Mouths and expressions follow the recording.
- The NPC volume and recorded voice controls apply. Captions stay available when muted. Checked dialogue, quiet mode, return tracking, warning cooldowns and decoding in Chrome.

### 2.465.0 · Baker’s Row and the last cart

- Free Thomas, then lower the striped awning for May’s family or stay on the road. Both routes lead back to the first fight and Mara’s beds. May remembers the rescue in Bellbridge.
- Take the clean dressings west through the orchard, or turn the waterwheel outside the south door and float them home. The wounded sit up after Mara treats them.
- Free the wagon to the left of the last gate before opening it. Look for its red stripe on the Brute’s road. It can stop one charge.
- Two assisted runs from character creation through the Brute, with and without the detours. Also checked a pre-update character, both supply routes, checkpoint state and cart impacts at four update rates.

### 2.466.0 · The hanging survey

- Follow the two gold tails above the east roof for a swing over the sentry. Single blue tails mark the shaded walk below. Both reach the side ladder. Look for the empty cage farther along the outer ridge.
- At the Last Crossing, ride the winch on the left. Get the red brake between you and the Marksman. A direct hit releases a stone cart, dropping the west stairs. A miss leaves the brake in play. The original approaches and cable remain open.
- Tested three assisted Mage chapter clears, exposure on the swing, an early drop, the guarded ledge and a real arrow releasing the brake. Checked four update rates for the shuttle, party obstruction, missed shots, late state and interruptions. Updated an old readiness test to reflect optional transport orders.

### 2.467.0 · Ruined Keep

- Read the sapper’s plan after meeting Grant. Follow the ram under fire or slip up the scullery stairs to cut the winch. The breach patrol responds to how you got inside. The east arrow post still works.
- Check the papers by the cells before raising a signal. A wrong order brings a short defense on the upper landing. Choose a hiding place for the four survivors and look for them after the Fallen.
- Local tests covered both breach warnings, four signal outcomes, old lift saves, combat and equipment regressions. Assisted Mage runs from the Marksman checkpoint cleared all three approaches, including the larder and chapel routes.

### 2.468.0 · Whiteout ridge

- West of the trail shelter, follow the orange splits, black cord and double bell. One roll of canvas can shelter the tents and light a healing fire, or keep the crosswind off the upper climb.
- Join the evacuation at the spillway. A moving avalanche pursues the sled. The breaking arch opens an eastern rail behind the officers. A cleared run opens a service lift for a return lap without the chase. The ordinary exit and the officer checkpoint stay available.
- Local checks included assisted full chapter routes from the Keep checkpoint, muted and reduced settings, keyboard steering, a fall and recovery, a checkpoint restart and a return ride after the fight. Two clients used opposite lines via local WebRTC.

### 2.469.0 · Shift change

- Free the workers in the Iron Halls to open the crossing. Signal the train, time the run across the spur or take on the loading bay patrol.
- Hold the last conveyor for eighteen seconds. Smash the speaking horn to stop fresh orders or reverse the belt to break the charge.
- Take the western gantry to turn a slag bucket on the Ember Colossus. Its weight bears down on the decks during heavy strikes. Catch the bright elbow on recovery or cool the armor with the valves.

### 2.470.0 · The pilot’s chart

- Signal the tall and forked markers above the sailcloth lookout, or cast the lifeline by the dry rope and bring the stranded crew back on foot. A rescued pilot helps protect the hull.
- Trim the sail with Interact as gusts change. At the repair stop, the new helmsman can switch between the sheltered sea cave and the patrolled headland.
- A wreck in ordinary play sends a skiff back to shelter. Take a spare cutter for the lost sailing leg. Cleared boarding fights stay cleared. Permadeath keeps its original stakes.

### 2.471.0 · The turning gallery and the broken nave

- Follow Ione’s sun and moon engravings. Turn the gallery under your feet to cross to the Sky Library or follow either side to the hidden atlas.
- Shelter the scholars under a blue awning for a healing spring, or cross the rising street straight to the protective screens.
- Take the west roofs to the hand that broke the nave. Jump between plates, brace against the shake and split the crown to open the armor. A missed brace costs a grip. The orb is still reachable by either tactic.

### 2.471.1 · West garden steps

- The waterworks island rises to the garden now. A sidestep off the walkway can no longer leave a checkpoint on a floor underneath the west patio.

### 2.472.0 · The west standard

- Take the papers, helmet and coat to Roland and pass Cross's inspection to draw off the reserve. The direct assault and challenge bell still work.
- Follow the Legion onto a new causeway and bring down its signal mast. The pale inlay leads back to the south arch between the barricades. Rescued crews can hold the east stair.
- Moved the matching coat clear of the sloping rampart.

### 2.473.0 · The last ascent

- Take cover among the King’s own guard as he tears open the command hall. Follow either aisle past the falling blades. The stair below the breach offers a way back up.
- Strike on gold eight times to charge Ian’s Blade, or keep tapping. The duel retains its own checkpoint.
- Local assisted Mage reached the ending from a seven-clear save on the fifth duel attempt. Separate checks covered pillar cover, the fall and return, keyboard timing and shared party beats.

### 2.474.0 · Class training

- The first two choices arrive in Briar Town on the tested route. Character levels accelerate early class ranks by up to 75%. Large awards taper as each threshold is crossed. Check the class record or Drillmaster for your bonus.
- Existing classes keep earned ranks, choices and their progress toward the next rank. No change to hero XP or loot.
- Fresh assisted Mage campaigns on both curves reached the ending. Rank 10 moved from Sunspire to Frostfell. A separate two-switch route reached the Sunspire return at Mage 10, Ranger 10 and Warrior 7. The new full Mage run needed 16 retries at the King. Duel pacing remains under review.

### 2.475.0 · Prestige at the Drillmaster

- At class rank 10, choose one skill slot to master. Preview its permanent upgrade before returning that class to rank 1. Both choices benefit when you relearn the slot. Four different slots can be mastered. Your hero level, earned looks, equipment and Seal eligibility stay with you.
- Fixed an error on the return screen after a replay. The details view also keeps the correct first-clear Guild Seal count.
- A local assisted Mage completed four resets and four climbs to 10 on XP from twelve Colossus fights. Separate staged tests checked 144 skill variants, cancel and reload, the four-slot limit, support and an identical Frostfell boss opening.

### 2.476.0 · Two missing approaches

- Continue straight up the west side of the raised yard to Briar Town’s wagon gate. The switchback and the guards still work.
- Steps lead up from Sunspire’s low market quay to the fountain walk beside Sister Grace.
- Checked both approaches on foot in isolated local scenes. Neither requires a class move or a jump. Added coverage for height, clearance and surface continuity.

### 2.477.0 · Through the streets

- Pinned destinations use sightlines down Bellbridge streets. Follow the marker around the mill, through the market and past the bell, then approach the lift, train, ships and muster from the boarding side.
- Checked the seven story transitions with simulated walking controls in the game, plus 238 start and destination pairs across the city’s progression states. Retained existing gate unlocks and return positions.

### 2.478.0 · A clear first step

- Face the first flight on arrival at the Long Ascent. The Bell Stair stays open beside it. A parapet protects the tower foot, and the stone ribs sit inside the shaft.
- Give first-person players a clear approach to the Keep descent and soften short grounded steps during drawing. Jumps and movement simulation stay unchanged.
- Separate narrow touch actions from progress bars, map and interaction labels. Touch controls keep their implicit pointer capture. Mouse clicks still engage shoulder and first-person look.
- Verified staged walks along both stair routes from the landing, older save reload, touch actions, desktop mouse capture, camera, campaign and equipment regressions. No save format change.

### 2.478.1 · First-person close combat

- Soften an enemy as it passes through the first-person camera. Preserve the guard pose and attack animation, including when returning to shoulder or overhead. Combat and saves are unchanged.
- Remove the duplicate white guard plate from the rigged Sentinel and Siege Knight. Other guards keep their facing marker, which fades near the eye.
- Checked staged crossings, 60 moving views across ten scenes, enemy facing and boss attack tests, camera resets and a pre-update Mage save in the local build.

### 2.478.2 · Healer protection

- Aftercare on Mend and Echoing Mend now absorbs one hit without requiring an active Shelter. The three-second limit and 6% cap stay the same.
- Carry the upgrade through party messages when the sender has it equipped. The recipient still checks the caster and owns their HP.
- Verified self-healing, both directions of a local WebRTC pair, expiry, an ordinary unupgraded cast and an older Mage reload. Extended the regression coverage to the party relay and player damage path. Refreshed older co-op fixtures for travel, allies and shipwreck rescue.

### 2.479.0 · Riftlight

- Springfall, Hollow Canyon and Supply Crates now appear throughout travel, rewards, rebuilding and training. Kept existing saves, costs and first-clear receipts. Shortened Lewis’s original recording and matched the dialogue.
- Rebuilt the purple Rift Shard with split facets, a luminous seam, a broken setting and orbiting chips. Rendered its HUD and journal icon from the same geometry.
- Baked 475 item portraits from the actual Three.js weapon rigs. The bag, equipment, treasure, forge, shop and studio share them. The build script lives in harness/weapon-portraits.js. Retained class art for unarmed attacks. Equipment now refreshes its appearance when the affinity changes.
- Search settings for “HP numbers” to control boss and enemy values separately. Boss numbers are enabled by default, including the shared meters for officers and chains.
- Staged browser checks covered an old Mage save, a repeated load, equipment colors, the shop and bag, buying and retaining the garden, a Springfall shard pickup, the Brute, Hollowed Officers and Sea Hydra bars, saved settings and a narrow screen. No campaign replay or new unlockable classes in this patch.\n
### 2.479.1 · Standalone Rift Shards

- Removed the two-layer base and its five floor markers from the shared world pickup drawing. The level terrain, shard glow and pickup rules are unchanged.
- Checked Springfall’s Millrace and Hollow Canyon’s Winding Cliffs in a staged local browser run with a pre-update Mage. The first pickup banked immediately and the second remained pending as designed. Both disappeared cleanly.\n

## 2026-12-27 · Creature models and combat motion · 2.480.0-wildshape

- The Brute is now an armored bull. Combatants use sculpted bodies, fitted equipment and motion keyed to existing attacks. The Hydra has flexible necks and independently articulated jaws. Crownfall shares the new models.
- Shared meshes, three levels of detail and a single contact-shadow batch keep crowds lighter. A staged 30-enemy Low test took 31 draw calls, down from 431. Physical low-end hardware still needs playtesting.

## 2026-12-27 · First play · 2.481.0-firststeps

- The large quest card opens the journal, including illustrated supplies, longer clues, a controls reference and the Bellbridge tour. New players can move while learning. The bag separates equipping and selling and previews suggested upgrades. Chest reveals pause during interruptions.
- Find optional games across the south bridge. The main road has a single level entry screen. Campaign exits use lanterns, gates, docks and rails. New approach sections and graded paths keep existing quest and save progress.
- Nine companions have new articulated models. The smaller Mimic returns. More visible healing crosses, clearer quest props, a lifted grain crate and ground-specific footsteps make interactions easier to read.

## 2026-12-27 · Rooms and crossings · 2.482.0-crossings

- Changed the floor plans of 166 campaign rooms and 63 side rooms. Repositioned side-adventure landmarks, roads and encounters. Existing story order, gate logic and quest IDs remain intact.
- Rebuilt the 42-map field atlas from in-game geometry, including new route notes for the seven regular side adventures. The Castle Gates drain platform retains its original footprint to protect the moving mechanism.

## 2026-12-27 · 2.483.0-battlegrounds
Campaign squads and side guards now change their approach by position and role. Eight boss arenas feature new lanes, cover and counters. The field atlas shows routes through each. Restored the west duel bay, Frostfell ridge access and continuous footing through Castle Gates. An isolated new Mage completed the campaign with simulated controls and game-state guidance.

## 2026-12-27 · 2.484.0-menagerie

- Rebuilt enemy silhouettes around distinct anatomy, from a mushroom snail to a knuckle-walking Iron Maw. Updated flight, attack poses and body movement for the new forms.
- Bosses have individual faces, equipment and proportions. The Abyss King now visibly transforms, and the Hydra's three heads have different crests. The journal shows portraits rendered from the combat models.
- Kept shared mesh budgets and distance-based detail. Large bosses retain more detail at close range.

## 2026-12-27 · 2.485.0-bond

- All ten companions have new models and their own movement. The Mending Sprite and Coin Sprite respond to successful heals and treasure pulls. Updated their inventory and HUD portraits from the game models.
- The Abyss King begins half corrupted. He jumps through the Hollow Gate between his two fights and returns larger and fully infused. His face, crown, sword and mantle carry through the transformation.
- Fixed companion art unloading between rooms and attack poses firing on empty target checks. Added tests for the King’s path and co-op companion cues.

## 2026-12-27 · 2.486.0-test

- Open Test Mode from the title to jump directly to a campaign area, boss arena, side adventure, class trial, Bellbridge or a bonus mode. Search all 70 destinations, including the fully corrupted King and individual Prison Break sections.
- Press F6 or choose Test Mode from Pause to change class, rank, level, gear and companion. Apply here keeps your position. Travel starts a fresh room with the selected build and the same weapon bonuses.
- Test heroes are temporary and solo. Exit test returns to the title without saving test progress to any character.

## 2026-12-27 · 2.486.1-test

- Moved the Test Mode shortcut clear of Pause on portrait screens. Checked a fresh Healer at the Brute and in Rift Hall at 390 by 730.

## 2026-12-28 · 2.487.0-coast

- Bellbridge extends inland from the eastern harbor. Follow the marked road, consult the route board or use the Waystone. Visit the Copper Kettle and see neighborhoods recover after campaign victories.
- Added distant terrain, changing regional weather, the ninth bell mystery and one optional solo encounter in each main chapter. Discoveries pay once per hero.
- Moved the Frostfell ride off the main route. Both rides require boarding confirmation. Closed a gap near the cooling controls and shortened the recovery from deep falls on the Long Ascent in normal solo play.
- Try the standalone Beastkeeper and Settings concepts in /3d/menu-preview.html without touching a character or saved options.

## 2026-12-28 · 2.489.0-harbor
- Explore Lantern Market, Orchard Green and High Crescent. The new streets use shared ground and collision data. Added a clearance test for the buildings, scenery and hillside. Added a lower exit beneath the Frostfell bridge.
- Meet the Beastkeeper, Smith and Quartermaster in a single greeting. Their service and quest tabs share a panel. Desktop Settings and item lists use a wider layout with paging.
- Open the Journal with J, N or Pause for tasks, clues, rotatable creatures, companions, records and achievements.
- Added more varied hairstyles, idle poses, impact responses and eight legendary weapon traits. On solo revisits, look for a gold-tipped flag. After Duskmoor, choose a Fractured World chapter from Journal → Records in Bellbridge.
- Assisted fresh Mage clear with seven checkpoint retries. Separate staged tests for optional encounters and postgame patterns. Local WebRTC and isolated save checks passed.

## 2026-12-28 · 2.490.0-harbor
- Spread out the houses, pull back the gate approaches and open up the market. The full city has about 29% more clear ground than 2.489, measured against the base plan and its solid fixtures. Added a hillside lawn and removed low bunting from the bridge approach.
- Tested all eight construction stages, a copied pre-update save, local co-op, 238 guided paths and 80 more trips from the outer neighborhoods.

## 2026-12-28 · 2.491.0-siege
- Bellbridge now has district architecture and seven walkable interiors. Press E at a shop door, speak to the proprietor, or visit a side desk. Co-op services stay on the street.
- Townspeople remember the campaign, stock follows reopened routes and the family croft changes on return visits.
- Hits, shields, elemental finishes, embedded arrows, scorches and breakable stalls have distinct motion. Player-broken barrels have a 26% chance of a few coins, capped at one successful drop per main campaign room in solo play.
- After Storm Coast, look for the standard northeast of the Waystone. Hold Tidewatch, escort families over the bridge and defeat Marshal Veyr. First victory awards 180 gold. Recruits and city projects help with the defense.
- Skippable city shots, updated boss entrances, five-scene performance checks and a Frostfell pursuit fix. Fresh assisted Mage clear with two checkpoint retries. See the requirements log for test scope.

## 2026-12-28 · 2.492.0-angler
- Bellbridge fishing now lives on the south market quay. Look for the fish sign and minimap symbol. Press E to sit, hold on a bite and release when the fish pulls.
- Each of 23 species has a personal weight record. Five rarities affect price and celebration. Each catch grants immediate gold and independent fishing XP. Rod upgrades at 5, 12, 20 and 30 raise sale prices and improve odds.

## 2026-12-28 · 2.493.0-firstlight
- You can take your time beside Thomas. Rescue hints stay with the task, change if you step away and clear as you act. The camera tip waits until you lose sight of your target.
- Open the Journal with J and choose How to play for searchable controls and a guide to the HUD. Closing it preserves mouse control. On arrival in Bellbridge, look for the route to Hollow Canyon and an optional city tour.

## 2026-12-29 · 2.494.0-footing
- Smoothed supported landings and corners on main campaign walks, including the road from Thomas’s house, Hollow Canyon and the Deep Ice Caves. Visible slopes now follow the same surface as the character’s feet.
- Protected the wreck jumps and ice ledges. Narrow indoor stairs, locked gates and the stacked Long Ascent keep their original traversal rules.

## 2026-12-29 · 2.495.0-clearpath
- Fixed the overlapping warning and movement controls on the way out of the burning house. Players who turn off tutorial hints still see the warning until they leave the rafters.

## 2026-12-29 · 2.496.0-sightlines
- Ordinary hex and volley casters can step sideways to see past a post or crate. They still commit to the same wind-up. Kept the opening raiders and attack stats unchanged.
- Added cast light near the hands and replaced the Three.js cube trails for those spells. Volley streaks stop at cover.

## 2026-12-29 · 2.497.0-firstfind
- Chest comparisons use the same estimate as the bag and identify the old gear even after a swap. Empty slots and faster or slower attacks are called out.
- Tutorial tips wait for the chest. Auto-sold rewards no longer offer a misleading equip hint. Kept the loot tables, gold, controls and equip restrictions intact.

## 2026-12-29 · 2.498.0-windward
- The gold minimap line and street markers use the same turns in Bellbridge. The first route crosses the market and joins the blue flags to Hollow Canyon. With arrows off the welcome hint uses landmarks.
- Rerouted the market watch, cart, sailor and upper guard around scenery. Passersby keep to one side while you cross their path.

## 2026-12-29 · 2.499.0-clearcues
- Campaign raiders now give a single warning and a single strike sound. The direction follows the camera. A spell aimed at the ground sounds from the caster first and then from the spot it hits.
- During speech the strike is quieter and the warning keeps its normal level. Attack timings and damage are unchanged.

## 2026-12-29 · 2.500.0-cliffroad
- In Hollow Canyon, Caleb’s replies stay in view beside his optional hunt on desktop. The refuge trader gives him room.
- Follow the gold arrow and minimap around the bends to the cart. Both wait for the cart to stop and the bridge to finish lowering.
- The lower road stays separate from the sloped Wreck spur. Moved obstructions out of the freight approach, high trestle and lookout turn.

## 2026-12-30 · 2.501.0-yard
- In Lost Canyon, follow the map and arrow to the records desk and back. Ward takes the shift orders when you return, even if you left his instructions early.
- The south yard route leads to the foot of the scaffold. The north escort marker guides you around the holding pen and back to the group if you lose sight of them. The cover rock now stands clear of the prisoners.
- New dispatches leave the middle of the desktop view clear. The old gate hint clears when you find the papers.

## 2026-12-30 · 2.502.0-clearview
- Objective arrows and captions stay together at low graphics quality and move clear of the map, Journal and boss bar. An off-screen Hollow Marksman is named on the marker.
- Roof trim now disappears with the roof when it blocks the player at the south cage.

## 2026-12-30 · 2.503.0-crossing
- In the Hollow Marksman fight, walk up either outer slope, take the diagonal path or circle the jump stones to the inner turn. The lower trail runs beneath the east perch. The high landing is clear of a decorative post.
- Walkable ramps now follow the floor shown on screen. The broken span still needs a jump. The winch, cover and exit conditions are unchanged.

## 2026-12-30 · 2.504.0-breach
- In Ruined Keep, the kitchen entrance is visible and the timber stairs meet the parapet smoothly. The overhead camera lifts over the descent, and the marker takes you down to the bell.
- The east approach now crosses the court. The ram route takes you around its wheels after the gate opens. Grant's Journal entry points to Nell's alternatives. The prison marker keeps the key on the west route and guides the east route around the tower to the wheel.
- The original choices, rewards and save format remain intact. Muted browser checks used assisted combat and a separate older character.

## 2026-12-30 · 2.505.0-cellblock
- Old arrival directions no longer follow you into another room. The Dungeons now point west at the foot of the stairs and retire the service door hint when you open it.
- The lift offers a grip within working reach. Walk around the drum in either direction, then take the center aisle past the shelters once the reserve is clear.
- Checked the transfer to The Fallen with assisted travel and combat, release and retry with keyboard input, both winding directions, alarm gating and a returning character. No changes to the optional routes, locks or save format.

## 2026-12-30 · 2.506.0-release-hall
- The Fallen can pursue through both side aisles. Baiting a thrust into a pillar still creates the full opening. He can step around the pillar on the next approach.
- The overhead view keeps the opening wind-up below the health bar. Pillar trim now lines up with cover, and the beam no longer hides the hero. Winning clears the entry advice so the trail north can appear.
- Checked keyboard sidesteps, assisted Mage victories, the return to Bellbridge, Frostfell access and an older character. No changes to stats, parry timing or save format.

## 2026-12-30 · 2.507.0-snowbound
- Snowbound Peaks. Smoothed the Trail Shelter and Snow Bowl landings. Fixed the reversed compass turn, the shelter camera and completed notices. Guidance now follows the repaired bridge to the summit, over the lip and into the exposed ice cave. Moved a background mountain out of the walk-through exit.
- Verified both directions with a disposable Mage, the blocked and open entrance, all six cornice jumps and arrival in Deep Ice Caves. Movement and camera checks used assisted play with combat isolated.

## 2026-12-30 · 2.508.0-waterworks
- Deep Ice Caves. The compass leads from the pack down the lower tunnel to the pump, then guides a standing jump to the floating valve. Old quest cards clear when their task is complete. Players who solve the crossing first can cross back to rescue Ellis. Previous clearances still count.
- Checked both routes, overflow, fall recovery, the physical jump and the exit to the Hollowed Officers with a disposable Mage. Traversal was assisted and combat isolated.

## 2026-12-30 · 2.509.0-officers
- Frostfell. Smoothed the paths and the transitions onto both shelves in the Hollowed Officers arena. Kept the overhead camera clear under the bridge. The compass and tactical display follow the same living officer, and the exit points back to Bellbridge.
- 138 local checks passed. Tested movement in both directions, focus changes, normal damage with the player protected, the locked and open exits, the Emberdeep unlock and an earlier save.

## 2026-12-30 · 2.510.0-ironworks
- Emberdeep. Keep the workers clear of molten iron, guide the rescue and cart repair in order, and carry directions around the jammed sled to the Great Furnace. Fixed the step at the western siding and exposed the moving machine and controls.
- 144 local checks passed. Verified the guard lock, optional crane, both sides of the gear, a hammer setback and recovery, freight arrival and the handoff to Foreman Pike in an isolated browser.

## 2026-12-30 · 2.511.0-furnace
- Emberdeep. Smooth the return from the transport brake and the Smelter switchback. Keep workers on the passage and direct players to remaining attackers, then the cooling pedal and command office. Clear the player's view on the pedal.
- 145 selected local tests passed. Checked both directions, current and earlier story states, a failed rescue with a retry and all three cooling waves in an isolated browser.

## 2026-12-30 · 2.512.0-junction
- Emberdeep. Show when the command office is clear and let Martin take the writings on the first conversation back. Follow the walkways to the cooled bridge. Mark each jump and smooth the plates between them.
- Fill the gap under the conveyor, keep the camera clear on a missed jump and show the remaining defense time. Both switches are optional. The horn, reverse belt and no-switch routes all lead to the Ember Colossus.

## 2026-12-31 · 2.513.0-colossus
- Emberdeep. Guide players to the cooling valves and up the raised walkway after victory. Seat the controls on the ramps, keep the hero visible at the entrance and rear valve, and show the repairs and wind-ups during attack windows.
- Return the fifth Rift Shard to solid ground behind the cooled pipe on the upper west landing. Keep its existing victory lock and banking rules. Clear the Watchtower roof from the view on the way back from the freight siding.

## 2026-12-31 · 2.514.0-tide
- Storm Coast. Match the quest to the active repair, lead players around the diving current and jump timbers, smooth the walk over Tide pier and up to the lookout, align shore characters and the bench, and point rescued crew to the blue flag. Surfacing at Otto’s no longer sends the player straight back underwater.
- Tested the shore and crossing with a returning Mage in a muted, assisted run. Covered the optional dive, rescue and cliff checkpoint. 148 selected regressions passed.

## 2026-12-31 · 2.515.0-landfall
- Thunder Cliffs. Kept the flags in view and the guide on the last plank at both landings. Smoothed the exposed pier, carried riders over the cargo lift lip and routed walkers around the optional jump. Preserved both approaches and every shortcut.
- Checked both landings to the Chained Sea Hydra with an assisted level 8 Mage, both lift directions, recovery, a boss checkpoint reload, simulated co-op, Test Mode and an older save. 150 selected regression scripts passed.

## 2026-12-31 · 2.516.0-unchained
- Chained Sea Hydra. Moved the sea mist beyond the fight and put a visible link on each hit point. Kept the second bite warning visible and matched the marker to the most vulnerable chain. Follow either graded side climb to leave the reef after the rescue.
- Checked the assisted Mage rescue, retry, return and saved Sunspire unlock, 44 staged walks, a prior save, Test Mode and simulated co-op. 151 selected local regression scripts passed.

## 2026-12-31 · 2.517.0-sunbeam
- In Palace Courtyard the guide follows the garden paths from either balcony to the light. It steps aside at the mirrors and points to the library when the seal opens.
- Smoothed the west garden, patrol approach and library landing. Raised sunken controls onto their decks. The tracker drops completed wheel and mirror hints.

## 2026-12-31 · 2.518.0-starlight
- In the Sky Library, the arrow waits while the gallery turns and lines you up with the moon bridge on the way back from the hidden study. The map shows which way the bridge points. Turning the dial no longer announces a quest item.
- Smoothed the sun and moon stairs and the approaches to Hugh and the service latch. The walk above the atlas fades when you go underneath. The tracker now tells you when the patrol still guards the seal.

## 2026-12-31 · 2.519.0-guardian
- In the Marble Colossus fight, the marker leads to the screen handle and steps aside when you can use it. The west roof still takes you to the wrist. The prompts distinguish a gold screen from a spent one.
- Smoothed the rising street, roofs, central stairs and side galleries. After victory, the guide uses the side ramps to reach the Sunspire Orb. Opened the sight line above its door.

## 2026-12-31 · 2.520.0-duskmoor
- At the Castle Gates, follow the west yard to the broken drain. The arrow stays on the intended landing during a jump. Releasing the brake guides you back up the walkway to the bridge wheel. The slopes on the way to the wagon, the walkway and the drawbridge are smoother.
- The tracker now asks for the next missing disguise piece. You can still read the optional notices or ring the challenge bell. In the fight, the wheel marker waits for all three waves and guides you past the broken edge of the gate to the causeway. See the [Castle Gates plan](public/design/campaign-geography/castle-gates.svg).

## 2026-12-31 · 2.521.0-ascent
- Climb the two circuits of The Long Ascent on continuous sloped stone. Gold edges mark the four real breaks. The arrow holds on the landing as you jump and shows you the way back from the shelf below.
- The tracker counts the throne guards still blocking the doors. If the floor gives way in the command hall, take the center ramp back up and the arrow will lead you around the collapse to the throne latch.
- In Test Mode, choose Castle Duskmoor → The Long Ascent. Try walking the spiral in both directions, missing a jump and climbing back up. The [tower plan](public/design/campaign-geography/long-ascent.svg) shows both circuits and the crossing.

## 2026-12-31 · 2.522.0-binding
- Resume the King's or Ian's conversation from the line you left with E or a click. The compass, objectives and defeat screen follow the actual fight.
- Charge Ian's Blade with the timing bar beside the action. The blade lights as it fills, cuts above the stone and opens a trail of light as the spirits rise. The charge, retry, skip and victory rules are unchanged.

## 2026-12-31 · 2.523.0-crownfall
- After beating the campaign, open the Journal in Bellbridge to mark the path across the bridge to Crownfall. The arch leaves the hero visible as you approach.
- Choose a boss with the mouse or arrows. The roster leaves room for the model and controls. First wins show the gold received, and the Journal counts the bosses you have won with. Replay and unlock rules are unchanged.

## 2026-12-31 · 2.524.0-tideglass
- The Sunken Fleet shows which light to swim to next, even in the current. R skips collected lights. After all three, surface to collect the first reward or use R to find either shortcut.
- Early exits warn that lights reset and no longer replace the pickup under the pointer. Tested the optional lantern, all three landings and a reload and replay with one payout in a muted, assisted browser run.

## 2027-01-01 · 2.525.0-eastquay
- In Bellbridge, open the Journal with J and choose The Drowned Kingdom under Quests. Mark the route or follow the blue road east from the Waystone. Turn right before the bridge and look for two brass lamps. The ferry leaves from this side, even when the bridge is closed.
- The boat now floats in the channel. Ring the bronze bell where you land to return. The wrecks and rescue boat move with the tide. Cancelling a trip at the Waystone returns you to the same card in Side adventures.
- Verified both bridge states, a round trip with arrows off and the four Waystone cards in muted browser checks. Tested the drained landing with staged progress. The guards keep their existing strength.

## 2027-01-01 · 2.526.0-lowtide
- Both paths down to the Drowned Kingdom market are smooth. The gold arrow follows the bridges around the spires and turns with the route as the water drops. Without a warning it stops at the fork so you still choose an arch.
- Recover on solid ground if the west arch falls. The north ferry now floats beyond the quay. On a return visit, explore without a false alarm about the bridge.
- A campaign Mage reached the court with earned gear and defeated Admiral Voss in assisted play. Verified both rescue orders, keyboard walks, one fall, and repeat travel with a single first-clear reward. [Route plan](public/design/campaign-geography/drowned-kingdom.svg)

## 2027-01-01 · 2.527.0-millroad
- In Bellbridge after Hollow Canyon, open the Journal and mark Springfall. The route leads to Ada at the west mill. Inside, follow the dry crossings to the lift and Linn. If Nell or Bram stops, follow the arrow back around the rooftops. After Orren, take the hospice carriage or head back down the smooth west ramp. Both exits restore the prior chapter route. Tested on existing campaign saves with assisted combat and keyboard ramp walks.

## 2027-01-01 · 2.528.0-wellspring
- Open the Journal in Springfall to see which Healer shards you have and which landmarks to explore. Progress stays in the Bellbridge Journal after your first find. Once you have all five, choose **Mark Lionguard Academy** to find the Drillmaster. Healer appears first for that visit. Choose Equip to switch. Old saves, both optional gardens and the main route remain intact. Verified a four-shard reload, a fifth pickup, the return and first skill in an assisted Ruined Keep fight.

## 2027-01-01 · 2.529.0-mailboat
- In Bellbridge after Emberdeep, press J and mark the Whispering Marsh mail boat. The route stops at the banks so you can compare the windows. Knocks now show their rhythm, and a successful rescue clears the false echo.
- The False Choir’s throat turns white when it stops aiming. The boss bar tells you when to step aside and when all three horns are broken. Fixed side boss names and the duplicate Marsh victory notice. The original payout, timing and saves are unchanged.

## 2027-01-01 · 2.530.0-windlass
- Mark Shattered Isles under Quests in Bellbridge after Emberdeep. The marker leads to the north pier and restores your previous route on cancel or return. Rook explains how to board. The Journal and tracker name each crossing and the rope controls.
- Amber and blue gliders keep their canopies in overhead view. Turning the wheel turns the blue rig. The boarding rope moves out of the camera’s way after landing. The ship’s tilt, cover, movement and timing are unchanged.
- Captain Sable’s cues follow her attacks and recovery. Completed instructions clear. A reward message still waiting behind loot at departure follows you to Tidewatch.
- Verified 37 approaches, solo and campaign gates, three starter classes to the workshop, both ballast cuts, mast loss, the return trip, existing saves and a replay with no second payout. Muted browser testing used a mix of keyboard and mouse input, simulated movement and combat, and staged cases. No new balance or multiplayer claims.

## 2027-01-01 · 2.531.0-loft
- The live return trip exposed an awning covering both characters. Set the striped roof back and cleared the middle bay. Rook stands beside the rider at the same boarding point. Checked ordinary and express returns on disposable saves.

## 2027-01-01 · 2.532.0-crossings
- Optional paths show the landmark, the next action and eligible classes at the interaction key. Step away to shoot the rope, walk to the ladder and ring the bell. The prompt says when to walk or hold still without asking for another press.
- Open landings have room for the player. The ore sling and winch clear the canyon camera. The nearer usable action wins at the kiln and at the far end of a crossing. The second route to Sun and Moon follows the actual floor.
- Verified the ten round trips, shared caches, a local two-client crossing, starter and hybrid input checks, loss of sight and interrupted casts. 178 selected scripts passed. Muted assisted checks only. Existing training, progression, story gates and rewards stay in place.

## 2027-01-01 · 2.533.0-release
- A tap or charged release in the last 80 ms of recovery can now land on the next available beat. The weapon keeps the strength it had on release. An actual dodge, swap, trip or menu cancels a waiting attack. No faster cooldowns or extra swings.
- Bag Compare shows the current attack binding and separates weapon instructions from stats. Desktop comparisons give the model the space remaining after the text, including at shorter window heights.
- Checked the first raider with standing, running, post-landing and post-Bag attacks. Compared taps, repeats, holds and interruptions on a prior save. Fixed an obsolete rescue fixture in the controls test. All 189 selected scripts passed. Automated muted evidence, including emulated touch and simulated gamepad.

## 2027-01-01 · 2.534.0-swordplay
- Start a rapier thrust or a sword cut and sidestep. The weapon keeps the direction of the hit through contact, then follows you through recovery. The 3D guard stays raised for as long as the weapon can block. No balance or save changes.
- Checked the three swords against mixed campaign enemies, cover, braced shields and misses. Assisted solo tests and 190 regression scripts passed. Human feel and multiplayer play remain untested.

## 2027-01-01 · 2.535.0-orchard
- Fixed the foreground fruit trees hiding the hero when stepping sideways near the first raider in Briar Town. Oak branches and fruit now clear the view together. The nearby water crossing is unchanged.
- Verified low and high settings on an earlier save, mouse and keyboard movement, and 193 scripts. An oblique view at the clinic roof still needs separate investigation.

## 2027-01-01 · 2.536.0-archery
- Keep bows in view when sidestepping or backing away in first person and over the shoulder. Local strings, arrows and bolts follow the actual release, including crossbow recovery through a dodge. Volley and Piercing Shot keep the camera sightline after a sidestep.
- Enter the Briar Town dispensary from the herb garden and leave through the south door. The roof opens as a unit, and the beam no longer forces the overhead camera into the player.
- Checked in disposable solo play at both quality settings. Timing and combat comparisons used staged positions. No changes to combat numbers, world collisions, player saves or co-op messages.

## 2027-01-01 · 2.537.0-homeward
- Revisit Thomas and Mara as the wounded leave Briar Town. After opening the wagon gate you can step aside to hear from Thomas, or keep walking straight into the Black Woods. His goodbye reflects what happened to May's family and the cart. The dialogue uses existing save flags. No extra objective or reward.
- Simulate mouse capture in browser tests only. Cover Playwright and direct Chrome targets. The normal game still handles its own mouse capture.

## 2027-01-01 · 2.538.0-lantern
- After silencing the Black Woods horn, stop at the shelter. Help Lewis count the evacuees or ask for directions. The ferry on the left bank can carry the wounded. If you helped May, ask Lewis about her family when you come back.
- Follow the riverside path, climb the exposed bluff or change banks at the timber bridge. The new crossing, mill and watchtowers lead to Bellbridge Gate. The [route map](public/design/campaign-geography/lantern-bend.svg) shows both paths.
- Your character can speak selected replies and open five service conversations using the optional device voice. You can skip ahead at any time. Voice availability depends on browser and device.

## 2027-01-01 · 2.539.0-oldbridge
- At the mill crossing in Briar Town, follow the west road through the grain fields to the bridge over the falls. Cross to the orchard and approach the wagon from the west, or use the existing rise. The patrol and quest rewards are unchanged.
- Lewis keeps the optional hunt behind one button. Ask for directions and the camera follows his gaze toward the ferry. Drag to take over.
- On foot through the city gates, by lift, train, ship or with the final column, the campaign uses the equipped character for travel. First clears now bring you back by the matching route. Thomas and the neighbors walk in with you. Space skips a journey. Reduced motion bypasses the ride.
- Six campaign victories keep the boss on screen through the fall before revealing the chest. The Hydra swims free and the Abyss King keeps his own ending.

## 2027-01-01 · 2.540.0-crossing
- Ask Lewis how to get through the Black Woods. He shows you the guarded camp, the high path and the crank under the horn. Drag to take the camera back. The tracker stays clear of duplicate notices.
- After the Brute falls, the people crossing the gate with you reflect your rescues in Briar Town and the woods. The first entrance to Bellbridge carries the same group onto the street.

## 2027-01-01 · 2.541.0-cloth
- Ask Caleb how he escaped. The camera follows the white cloth on the lower road through a sandstone arch to the wreck. You can also cut over the timber spur or take the high shelves.
- Read the transport orders and your conversation with Captain Ward changes. He shows the way to the separate shift papers at the records desk. You can still choose another way into the holding yard.

## 2027-01-01 · 2.542.0-shelter
- Ask Ruth where to start. She shows the actual scaffold and cages. Ask who else needs help to see the west shelf. Visit her at the shelter to see the gate chain.
- The Smith and his fellow prisoner now turn on separate paths. The other groups enter the shelter clear of its posts. Ruth responds to the alarm, open locks and people still on the road. The old cage pays the same shard even if you free its prisoners first.

## 2027-01-01 · 2.543.0-windward
- Follow the equipped hero through Windward Gate to the cliff refuge in Hollow Canyon. The camera gives way to the selected view. Skipping the road skips the approach too.
- After the Marksman falls, return with Ruth, the Smith and the prisoners. Free the west pair to see them on the road home. Watch the Smith strike hot iron outside Ironwake Forge. The old outdoor sparks are gone.

## 2027-01-01 · 2.544.0-shields
- Follow the red shields out of Bellbridge. The stone causeway now continues under the arch. The equipped hero comes into Broken Walls on foot, then the camera hands back control.
- Talk to Grant about the people behind the gate. He shows the stairs and bow, or the ram and kitchen route if you ask. He remembers the gate, the bell and who made it through. Asking about the masons now leads straight into accepting the rescue.

## 2027-01-01 · 2.545.0-masons
- Speak to Grant by the breach bell in Ruined Keep. He shows you the bell and the people waiting at the east ramp. Escort the three masons over the Siege Gallery, past the convoy and around to the inner ward. The arrow-post approach now has room to pass the kitchen stairs. A retreat points you back to the group. All three approaches keep their existing rewards and the shared rescue timer.

## 2027-01-01 · 2.546.0-locksmith
- In Ruined Keep, speak to Felix east of the breach bell. The locksmith shows you the way under the battlement, the latch and the tools. Ask about the ramp for a look at the healing walk. Use either approach, open the door on green and return his picks for the Lockpick dagger. The old wall route still works. Fixed the blocked passage, the upper approach to the wheel, the fire pot hiding the bow cord and the missing masonry in distant dialogue shots.

## 2027-01-02 · 2.547.0-four-home
- In the Ruined Keep Dungeons, ask Walter how to reach the missing prisoners. Match his two cuts on the stone to the door. Ask about the stairs for a look at the winch. On the landing, lead the four behind the candles or the grain sacks, then speak to him again.
- The four walk separately around the drum and the shelter barricades. The east cot no longer blocks the chapel or Sly. His response depends on the locket and the promise you made. The papers remain optional.

## 2027-01-02 · 2.548.0-waterworks
- In the Ruined Keep Dungeons, the stair east of the lift now reaches the lower presses. At the halfway landing a door opens onto the drain and a high walk around the waterwheel. The dry store chest keeps its original reward and claim.
- The hanging trap and supply crates now sit clear of the press crossing. The overhead camera follows the player under the deck and keeps missed jumps in view. The gate still needs the powered brake.

## 2027-01-02 · 2.549.0-release-hall
- Watch the Fallen collapse and the four prisoners leave by the shelter you chose. When you finish collecting loot, take the exit to walk back along Shield Causeway with the people you saved. The Stylist stays with the group on her first rescue. The three masons join them if you got them through the breach. See their work at the north lift and where to go to find Ellis.
- Space or Escape skips the scenes. Movement ends the look at the lift. Reduced motion leaves you in control. Save format and rewards are unchanged.

## 2027-01-02 · 2.550.0-high-lift
- Board the north lift in Bellbridge. The car slows, the rail drops and the equipped hero steps into Snowbound Peaks through the same upper station. The walk blends into the current camera. Use Space to skip, or Escape during the climb to stay in town. Reduced motion bypasses the ride and walk.
- The opening explains why to find Heath. Nell identifies a separate hidden cache. The bridge introduces the upper routes before the avalanche, after the first directions have cleared.

## 2027-01-02 · 2.551.0-twin-embers
- Follow the orange flags west from the first sign in Snowbound Peaks. Walk the low basin or jump the four ice ledges to find the abandoned lift. Run across both stones for Twin Embers, then take the high rim to Heath. The two camp choices, direct climb and earlier discoveries still work. Recessed the bridge winch to keep the hero visible during repairs.

## 2027-01-02 · 2.552.0-supper
- In Snowbound Peaks, Nell can point out the scratched sign and orange flags whether or not you need food. Ask Heath about Ellis and watch the coil, winch and bridge as the conversation follows your repairs. Drag or use a reply to reclaim the view. The old tent now sits beside the trail.

## 2027-01-02 · 2.553.0-icefall
- Beyond Heath’s bridge, take the west trail to the survey camp or wait behind red flags for the eastern avalanche. Follow the lantern rope around the glacier or jump the two broken ice shelves. Both trails reach Signal Crown. The camp chest is optional.
- The avalanche waits until you turn east. The compass follows the chosen trail. A tent no longer sticks through the second survey ledge and the chest leaves space to land.
- 196 local regression scripts passed. Assisted movement without combat or dialogue from the far bank to the summit took about 39 seconds on the outer trail, 28 via the ice and 38 with the west cache. These estimates omit stationary waits. Checked the new patrol separately, with damage disabled. Summit wind, avalanche release at the cave and Ellis follow separately.

## 2027-01-02 · 2.554.0-cornice
- Signal Crown’s canvas and flags now face the existing crosswind. Exposed players get a warning and can take cover at the trail sign. The six jumps are outside the shove. The ridge team no longer warns about an incoming gust when they already blocked it.
- Press E at the summit anchor. The solo shot follows the release down to the snow breaking apart and two pairs of lamps leading into Deep Ice Caves. Space or Skip returns control immediately. Reduced motion, shared play and a restored open cave do not take the camera.
- 196 local scripts passed, plus muted assisted WebGL checks through cave entry and a two-client local release. No save format changes. The rescue inside the cave and the chapter ending remain separate.

## 2027-01-02 · 2.555.0-underice
- Frostfell · Follow the lamps from the dropped page into Ellis’s laboratory. Take the direct tunnel or the longer high shelf past a wrecked sled. The optional camera follows the clue without moving the player. Space skips it. Reduced motion and parties keep control. The underground vault replaces the outdoor weather and mountain sky.

## 2027-01-02 · 2.556.0-redseal
- Frostfell · Free Professor Ellis and follow the loose papers past the bookcase to a red seal. Find the pack first and he recognizes it, even if a friend picked it up while you spoke. Ask him about the crossing to see the controls you still need. You can also take the lower tunnel straight ahead. The cracking ice now breaks under the guards’ approach, clear of his lock.

## 2027-01-02 · 2.557.0-lifeline
- Frostfell · Follow the orange flags around the east wall of Deep Ice Caves or descend to Hugo first. Brace the winch, bring down the coil from his camp and lower the line. Space skips the climb. Speak to him on the path to the waterworks for a Rift Shard and directions to the hidden channel.

## 2027-01-02 · 2.558.0-clearview
- NPC Rift Shards count when you earn them. The crystal rises after the conversation, so it no longer covers the speaker or the Rift Keeper. Open a dialogue during the effect to hide the crystal until you return to play.
