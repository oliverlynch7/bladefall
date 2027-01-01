# Bladefall — reconciled requirements register

Baseline: September 19, 2026 (America/Los_Angeles). Owner: Oliver. Source range: U002–U105 in [the original source record](requirements/USER_SOURCE_2026-09-19.md) and [its continuation](requirements/USER_SOURCE_2026-09-19_CONTINUED.md). Current creative draft: [complete campaign expansion plan](CAMPAIGN_EXPANSION_PLAN.md). This is the primary implementation checklist, not a claim that the features are shipped.

## Authority and status

Oliver's latest explicit instruction wins. This register reconciles the available conversation; the verbatim messages remain authoritative if a paraphrase omits detail. Read the full 100-section lore brief in U079 for story work. Do not promote an assistant suggestion into approval just because it appeared in a table. Read [the continuity workflow](requirements/CONTINUITY.md) before editing.

Decision labels: **A** approved requirement; **P** proposal/preference awaiting a precise design decision; **O** unresolved; **S** superseded. Implementation status for every requirement below is **UNVERIFIED** unless a later evidence entry explicitly proves otherwise. Some earlier work was reported shipped; that is not a substitute for checking current code and testing. Planning documents alone never count as implementation.

## Preservation and scope

| ID | Decision | Requirement / acceptance condition | Source |
|---|---|---|---|
| GOV-01 | A | Preserve original user wording, source IDs, corrections and rejected ideas. Maintain one current register plus append-only decisions and verification evidence. No silent deletion of requirements. | U098–U099 |
| GOV-02 | A | Every main level gets a substantial redesign, not just Briar Town or a visual pass: both halves, landscape, routes, people, quests, puzzles, secrets, interactables and encounters. Discuss level/NPC purpose outlines before building all content in one pass. | U069–U070,U097 |
| GOV-03 | A | Core campaign comes before secondary portal modes such as Abyssal Descent; retain those modes as later scope rather than forgetting them. | U025 |
| GOV-04 | A | Browser performance is a hard constraint. Keep the icon-inspired voxel/low-poly direction, distinctive level palettes and silhouettes; do not pursue realism or excessive polygons. | U004–U005,U009,U039,U079 §74 |
| GOV-05 | A | Preserve preferred existing player models, animations, weapon models and hand-adjusted fitting; fix fit and equipped-model selection. Experimental Warrior replacement was preview-only and not adopted. | U036,U059–U061 |
| GOV-06 | A | Provide mobile-viewable screenshots of worlds/enemies and animation previews for QA. Explain completed work and what comes next. Main production target is bladefall.pages.dev; earlier autopilot preview was an earlier target. | U008,U012–U013,U029,U035,U051,U054 |
| GOV-07 | A | Draft all remaining campaign levels before the back-to-back implementation run. Do not require a fresh broad design approval between every level once plans are settled. Continue validation per batch; user review may steer work without requiring a stop after Briar. | U105 |

## Equipment, classes and progression

| ID | Decision | Requirement / acceptance condition | Source |
|---|---|---|---|
| EQ-01 | A | Class access should use broad weapon families rather than narrowly restricting individual weapon types. Keep distinct models/basic/charge behavior. Hybrid access counts toward each family. Paladin = Mage + Warrior; Ninja = Ranger + Warrior; Reaper its own category. | U091–U094 |
| EQ-02 | A | Daggers belong to Ranged access: fast short-reach normal strikes and a charged ranged throw. Javelins have slower, longer-reach normal attacks and a charged throw. | U093 |
| EQ-03 | A | Guns are Pirate-exclusive; Pirate can equip other Ranged weapons. Empty Pirate weapon slot activates flintlock plus off-hand saber. Auto fires high-damage cannonball-like projectile at moderate speed; charge is strong saber swing. Combo is intrinsic, not a bag/rarity item. | U093 |
| EQ-04 | A | Monk fists are intrinsic Monk equipment, not general loot; use the same power-progression principle as Pirate. Do not remove Monk now: possible future removal is undecided. | U093 |
| EQ-05 | A | Reaper scythe is intrinsic, not a regular drop/rarity upgrade. Remove existing inventory/equipped scythe loot safely and use intrinsic scythe for Reaper. No compensation necessary. Preserve unrelated save state; no corruption. | U094–U095 |
| EQ-06 | A | Intrinsic class-weapon upgrades cap at class rank 10. Player level continues globally increasing stats and damage across all classes and combat through multiplicative scaling. Audit derived hits/summons/status effects to avoid missing or double-applied scaling. Exact curves come from playtesting. | U094,U097 |
| EQ-07 | A | Grant All Weapons cheat reflects current valid bag weapons; excludes intrinsic Pirate combo, Monk fists, Reaper scythes and retired entries. Include new valid dagger behavior. | U095 |
| EQ-08 | A | Bag groups weapon types and armor/equipment types into neat collapsible sections, all collapsed whenever the bag is newly opened. | U093 |
| EQ-09 | A | Prevent off-class equips; class change equips a compatible owned weapon or a compatible fallback. Regular-class fallbacks are considerably weaker than most loot; intrinsic Pirate/Monk/Reaper equipment follows later progression rules instead. Fix trials labeling their own defaults off-class. | U061,U093–U094 |
| EQ-10 | A | Match weapon appearance/color to item icon and element, retain fitted attachments and show the selected weapon rather than always the class default. Remove white icon backgrounds. | U036,U061 |
| EQ-11 | A | Player/class level-up have distinct triumphant audio and visible celebrations. Player level-up shows stat increases and newly available gear explicitly. Prevent attack-clicks accidentally choosing skill/passive upgrades. | U084 |
| EQ-12 | P | Upgrade-choice confirmation and/or brief input-safe entrance animation are proposed solutions. Preserve deliberate selection without arbitrary extra friction. Armor rarity becomes available too early relative to weapons: tune closer together after XP/expanded-level tests. | U084 |
| EQ-13 | A | Add cheat to lower player level, minimum zero. Hub state/cheat changes save reliably. | U073 |
| EQ-14 | A | NG+ resets main-campaign level locks/progression and scales difficulty while keeping money, player/class levels, classes and items. Older NG+ removal instruction is superseded. New shard/quest reset details need explicit treatment. | U061 |
| EQ-15 | A | Pyromancer is the approved Emberdeep class name. Reject Firebinder. | U090–U092 |
| EQ-16 | P | Pyromancer Magic + Ranged hybrid direction is supported by the discussion, but its exact four skills, subclasses, heat system and numerical tuning are not approved designs. Do not copy an assistant kit as locked content. | U092 |

## Campaign structure and exploration

| ID | Decision | Requirement / acceptance condition | Source |
|---|---|---|---|
| LV-01 | A | Expand every level substantially, roughly five times as an ambition rather than a uniform quota. No repeated filler structures, tedious empty walks or identical layouts. Both halves must feel full and varied. | U039,U069–U072,U097 |
| LV-02 | A | Distinct colors, obstacles, assets, hazards, mechanics and navigation per level. Fit verticality to theme; use parkour, alternate routes, shortcuts and rewarding exploration. Provide enough healing for long routes. Difficulty can be tuned later. | U039,U069–U070 |
| LV-03 | A | Secret areas may use hidden tunnels, convincing false walls, mazes, side portals with entry animation and return access, and routes opened through dialogue/puzzles. Mix approaches rather than repeat one template. | U072 |
| LV-04 | A | Main quests, bosses and named leaders serve the central struggle; optional quests may be personal side stories. NPC objectives must have understandable purpose, not arbitrary checkboxes. | U077,U082,U084 |
| LV-05 | A | Vary quests: meaningful fetch/delivery with return; NPC-assigned missions completed in the field without return; player-initiated objectives discovered in the world. Quest chains reveal progressively rather than all unlocked at entry. | U071,U098 |
| LV-06 | A | Preserve the successful hold-the-breach concept and reuse sparingly. Add genuinely different quest mechanics rather than making every objective a timed defense. | U069 |
| LV-07 | A | Some puzzles gate required main passages; most are optional for side quests, valuable distinctive gear, shards and secrets. Hints only sometimes from NPCs; harder puzzles can rely on environment alone. Cryptic but actionable, never useless poetry or automatic answers. | U071,U078,U098 |
| LV-08 | A | Chest tiers common through legendary bias drops toward their tier with occasional lower/higher results. Some chests require three-digit codes inferred from puzzles/counting/environmental clues. | U078 |
| LV-09 | A | Big healing pads are exceptionally rare, grander and unlimited to full health. Small pads are limited and may be scattered along routes. Mara's early quest restores a big pad and teaches this distinction. | U078,U085 |
| LV-10 | A | Fixed major puzzles plus a small number of changing optional code puzzles. Clues and generated answer always agree. Required puzzles test understanding, not obscure guessing; no required clue depends only on color or audio. | U104, approved defaults preserved in continuation |
| LV-11 | A | Environmental interactions have consistent readable cues; puzzle progress visibly changes mechanisms/routes. All co-op puzzles are solo-solvable; extra players can improve coordination without being required. | U104 |

### Region-by-region decisions (all implementation UNVERIFIED)

| ID / region | Approved anchor | Proposed details still needing a level outline |
|---|---|---|
| MAP-01 Briar Town (replaces Outskirts) | Home threatened by approaching Legion; ordinary farmers, local people, Mara, scrappy spear defenders, adoptive father. Father reluctantly helps because player will not back down. Berserker fits emotional response. Sources U084–U085,U090,U098. | Homefields / Black Woods naming pair; injured scout/local defender roles and exact quests. |
| MAP-02 Hollow Pass | Maintain distinct terrain and purposeful story progression; Ninja trial remains working mapping. Sources U084–U085,U097. | Winding Cliffs / Lost Canyon; prisoner transport interception; escaped prisoner, climber and officer encounter. |
| MAP-03 Ruined Keep | Reaper trial belongs here; shard collection should be especially challenging because class is powerful. Sources U090. | Broken Walls / The Dungeons; prisoner escape, locksmith, captive guard and old passages; harder optional puzzles/fights rather than obscure random placements. |
| MAP-04 Frostfell | First half mountain climb, second ice cave exploration; keep elemental variety. Source U085. | Snowbound Peaks / Deep Ice Caves; rescuing former Gate researcher, guide, link to Emberdeep; Chronomancer mapping retained pending full outline. |
| MAP-05 Emberdeep | Legion weapon production; shut it down to limit arms. Pyromancer unlock. Sources U085,U090,U092. | Iron Halls / The Great Furnace; captive smith/workers, machinery routes and escape plan. Not Gate-frame production. |
| MAP-06 Storm Coast | Replaces old Abyss level. Shipwreck Shore / Thunder Cliffs accepted. Seek remote Sunspire and its rumored orb: boat crossing to island, climb cliffs to palace. Pirate trial. Build ship from supplies, steer playable obstacle/combat crossing at end of first half. Sources U088–U089. | Boatbuilder, sailor, cliff resident; exact supply encounters, sailing controls and duration. Co-op rotates steering/fighting if sequence has room, never force bloat. U097. |
| MAP-07 Sunspire Palace | Beautiful elevated marble palace/library of sacred wisdom, seized by Legion for knowledge. Retake it and access formerly restricted magical orb allowed one question; seek King's location/how to reach and stop him. Paladin unlock. Sources U086–U087,U090. | Palace Courtyard / The Sky Library; caretaker/record keeper/defender; exact single-question wording and answer scope. Do not silently promise multiple omniscient answers or reveal player early. |
| MAP-08 Castle Duskmoor | Hidden distant castle, revealed through Sunspire. Disguise set quest and guard dialogue can avoid extremely hard horde. Part two: massive intense spiral staircase ascending to tower peak and Abyss King, epic scale. Single central Hollow Gate visible from summit final arena. Necromancer unlock after castle. Sources U079,U085,U090,U107. | Castle Gates / Long Ascent; servant/armor maker, exact infiltration clues and varied spiral landings/detours. Trial available after ending was a proposed default broadly accepted during planning, not yet implemented. |

Working half names remain proposals where not explicitly accepted. U103 approves the revised NPC names and broad personalities: Thomas/Mara/Gus/Lewis/Beth; Caleb/Skip/Captain Ward/Ruth; Grant/Felix/Walter/Sly; Heath/Professor Ellis/Hugo; Flint/Jack/Foreman Pike/Martin; Otto/Captain Rose/Abe/Dash; Sister Grace/Sergeant Victor/Master Hugh/Simon; Roland/Gate Captain Cross/Miles/Abyss King. Thomas is dad. See the preserved assistant naming proposal referenced by U103 and CAMPAIGN_EXPANSION_PLAN.md for roles. Do not give every region equal NPC counts. Unknown creators, relatives, magic rules and connections stay open.

## Boss and combat presentation overhaul

| ID | Decision | Requirement / acceptance condition | Source |
|---|---|---|---|
| BOSS-01 | A | Major redesign of every boss and arena is authorized. Bosses obstruct objectives, not arbitrary end-of-level decorations. Person-like leaders generally Hollowed; independent beasts or controlled animals allowed. | U080,U084–U085,U097 |
| BOSS-02 | A | Vary size, number, grounded/flying styles, solo/add fights, interior/exterior, large/small arena, flat/vertical/horizontal parkour and environmental tools. Not every arena a flat square circle-strafe fight; not every arena needs hazards. | U084–U085 |
| BOSS-03 | A | Storm Coast massive multi-headed hydra blocks ascent. It is chained, provoked, defending itself; victory attacks neck restraints and frees it mercifully rather than killing it. | U088–U089 |
| BOSS-04 | P | Working lineup: Brute town defenses; Marksman canyon cover; Fallen compact indoor duel; three Frost officers on cavern elevations; enormous Ember Colossus forge machinery; Marble Colossus environmental openings. User approved varied direction, not every exact mechanic/name/phase. | U084–U085,U097 |
| BOSS-05 | A | Remove early Abyss King fight. Earlier commander replacement was superseded in that region by Storm Coast/hydra. Keep partial and fully infused King together at final castle. | U080,U088–U089 |
| FX-01 | A | Audit all class 1–4 skills, all weapons' basic/charged attacks, all enemy/boss attacks and body animations. Unique satisfying effects that clearly communicate attack/defense/utility; not recolored shared AOEs or shield cubes. Paladin Smite golden lightning from sky. | U041,U044,U046,U054,U061 |
| FX-02 | A | Every damaging enemy/boss attack readable and skill-dodgeable. Death spore burst needs warning/delay for melee escape. Redesign green translucent square hazards, use sparingly in sensible locations. Fix overlapping-asset flicker globally. | U042 |
| FX-03 | A | Strong obvious deaths: immediate fade and possible red hit flash; approved death look should be preserved. Particle-off setting must work. | U055–U056 |
| FX-04 | A | Rounded higher-definition elemental/spiritual projectiles. Paladin natural fitting recolor. Better detailed NPC/companion models without losing browser performance. | U061 |
| FX-05 | A | Keep walking while attacking/casting when player moves. Select short rooted casts only where intuitive and useful for balance. Dash trail matches current character. Loading screen hides old art and reduces initial stutter. | U061 |

## Rift Shards and trial lore

| ID | Decision | Requirement / acceptance condition | Source |
|---|---|---|---|
| RIFT-01 | A | Five unique shards per region, distributed across both halves; optional hidden boss-room corner sometimes. Mix physical secrets, puzzles, NPC reward and clue-led discoveries. Possible to earn all five in one successful playthrough; choices may close optional shard access for that run. | U071–U072 |
| RIFT-02 | A | Strong purple crystalline presentation and upgraded pickup assets. First Briar shard intentionally easy; animation/audio explains what it is, five needed, purpose and where to use them. Never confuse with huge black Hollow Gate. | U073,U084–U087 |
| RIFT-03 | A | Separate Rift Hall room declutters hub. Each region clearly labeled with permanently collected X/5; complete frame brightly lights and opens its class trial. Hub NPC assembles shards. | U072,U085 |
| RIFT-04 | A | Rifts are themselves crystalline magical portal structures, not crystals holding separate portals. Palace scholar deliberately threw them out during takeover to preserve fighting knowledge; fall shattered/scattered them. Creators remain unresolved. | U086–U087 |
| RIFT-05 | A | Unique class-specific mentor in each trial teaches discipline after player proves worthy. Remove repeated campaign Shade role; repurpose ethereal guide in Rift Hall explaining lore and shards. New guide name not locked. | U085–U087 |
| RIFT-06 | A | Final mapping: Briar Berserker; Hollow Pass Ninja; Keep Reaper (harder shards); Frostfell Chronomancer; Emberdeep Pyromancer; Storm Coast Pirate; Sunspire Paladin; Duskmoor Necromancer. Do not use older Paladin/Ember or Necromancer/Palace mapping. | U088–U092, retained existing Ninja/Chronomancer assignments |

## Saving, co-op and state

| ID | Decision | Requirement / acceptance condition | Source |
|---|---|---|---|
| SAVE-01 | A | Verify player levels, class ranks and all character state persist correctly. Hub auto-saves gains, spending, cheats and mode rewards continuously at meaningful transactions. | U061,U073 |
| SAVE-02 | A | Collected shards only become permanent on completing their half. First-half completion banks those even if second half/boss later fails. Second-half entry to boss banks second-half shards. Unbanked shards lost on failed half; banked duplicates gray out or award gold. | U073 |
| SAVE-03 | A | Death restarts beginning of the current half and undoes that half's progress, not the entire level. Keep earlier banked half. | U075 |
| SAVE-04 | A | RESOLVED: quit/disconnect keeps completed halves and their banked progress, discards unfinished-half gains, resumes at current half's beginning, matching death checkpoints. Preserve completed-half character state, XP/gold and shards; hub auto-save remains. This supersedes original whole-level quit rollback. | U073,U075,U105 |
| SAVE-05 | A/O | Dialogue/world progress resets for replay/restart, while leaving an NPC conversation alone resumes at the same point that run. Hub first introductions once per save. Exact checkpoint snapshot/reset treatment for shared world and optional rewards needs tests and a defined contract. | U072,U075,U078 |
| MP-01 | A | Shared campaign quests, dialogue, puzzles, unlocks/environment changes, enemies and enemy health synchronized. NPC interaction pauses all players and frames same NPC/dialogue for everyone. | U072,U075–U076 |
| MP-02 | A | Environmental shards require each player to physically collect them. NPC quest progress and rewards apply together without making every player repeat conversation or turn-in. | U075–U076 |
| MP-03 | A/P | Conversation initiator chooses by default. Optional voting proposed: majority wins, tie random among tied options; both see same resolved line. Exact timeout/disconnect handling remains design work. | U073 |
| MP-04 | A | Teammates show actual current class/full model, character name, health bar and small class label; subtle and toggleable. | U075 |
| MP-05 | A | Sailing has steering/combat roles; swap if there is enough meaningful room in the sequence. Solo must remain playable. Do not stretch crossing just for a swap. | U089,U097 |

## Dialogue, journal, clues, UI and voice studio

| ID | Decision | Requirement / acceptance condition | Source |
|---|---|---|---|
| DLG-01 | A | ALL game wording middle-school-readable, including menus, lore and directions. Cleverness and depth welcome; avoid obscure vocabulary, unclear poetic instructions and exposition overload. Voice-typed Earth/Erith means Aerth. | U071,U077–U079,U087 |
| DLG-02 | A | Conversations zoom neatly to centered NPC, side menu for quests/options, pause fighting, exit anytime, resume at same position this run. NPC text reveals progressively; selected player response remains in smaller text during answer. | U071–U073 |
| DLG-03 | A | Meaningful choices affect assistance, access, quests/rewards or reactions. Humor, surprise, emotion, serious characters and mixed personalities. Can upset NPC/close optional opportunity, but never required campaign softlock. Hinted natural ways to repair relationships, not blunt arbitrary chore demands. | U071–U072,U078 |
| DLG-04 | A | Manage branching and recording workload: choices should feel real without exponential options or overwhelming fear of missing paths. Discovered NPCs need not be marked main objectives. Vary count across regions. | U071,U078 |
| DLG-05 | A | All hub NPCs introduce themselves and services once per new save, never repeatedly. Campaign milestones add visible new dialogue, clues, side quests and return trips with newly appearing objectives. Separate shopping from optional What changed? dialogue. | U077–U078 |
| DLG-06 | A | Visible world consequences: restored pads, moved/open routes, assistance, spawns and useful NPC overhead state markers. No purely invisible completion. Marker icon vocabulary still design work. | U078 |
| DLG-07 | A | Names familiar, distinct across whole cast, suited to personality/role. Avoid tongue-twisting fantasy names and similar names such as Pell/Nell except intentional relatives. Revised cast approved, Thomas for father. | U102–U103 |
| DLG-08 | A | Choices accurately convey player's intended speech; no good/bad labels or surprise harsher wording. Leaving never selects an option; resume position retained during visit. Skipping text reveal cannot accidentally select next response. | U104 |
| UI-01 | A | Simple journal of relevant current-level tasks/clues, not every remark. Keyboard shortcut (J proposed). Bag shortcut B approved. | U078 |
| UI-02 | A | Optional directional objective arrows; subtle horizontal rotating cardinal compass. | U071 |
| UI-03 | A | Rebuild buggy E prompts with smart target selection/readable interaction. Widen upper-left HUD to avoid overlap; unique main-menu icons; logically organized settings. | U061,U078 |
| UI-04 | A | Fix the hub mirror regression and verify appearance changes, preview and return to gameplay remain functional. | U061 |
| UI-05 | A | Quest items are tracked in a small journal section, outside gear bag capacity, and required items cannot be accidentally sold. | U104 |
| VO-01 | A | Device TTS optional in settings; simple mouth motion only while speech plays. No precise lip sync required. Unrecorded lines may use optional TTS or silence. Player-response voice unresolved; do not force it. | U072–U073,U079 |
| VO-02 | A | Private voice studio subpage, Oliver only account, usable phone and desktop. Wife records at his setup. Prefer fewer female roles due available performers, not zero female characters. | U077–U079 |
| VO-03 | A | Organize by character/scene/order. Show script plus scene context, emotional direction and notes; record, playback, retake, edit wording, and explicitly Approve/Save as official line. Distinct contexts for recurring NPC conversations. | U077–U079 |
| VO-04 | P | Stable line IDs, approved-take preservation, text-change/stale-audio tracking and backup/export are implementation safeguards; exact storage/auth provider undecided. | U077–U079 |

## Companions and additional rewards

| ID | Decision | Requirement / acceptance condition | Source |
|---|---|---|---|
| COMP-01 | A | Improve companion and standard Necromancer summon models. Reviving latest killed foe produces an undead version of that actual enemy as fighting ally. Make companions' combat impact visible and meaningful. | U061,U072 |
| COMP-02 | A | Optional adventures can unlock stronger secret companions, hidden from Beastmaster selection until discovered. Also appearance rewards, useful shortcuts, home/refuge upgrades and small adventures. | U072–U073 |
| COMP-03 | A/P | Later major quest can reward ground mount or small rideable dragon with strong but limited flight. Same input mounts/dismounts; companion fights when dismounted and does not independently attack while ridden. Rider weapon/skill use while mounted undecided. | U072–U073 |
| COMP-04 | P | Rare class-specific NPC quests/rewards, gear or changes to skill behavior are desired possibilities, not a finalized item/skill list. | U072 |
| COMP-05 | A/O | Some optional quests grant specified weapons/rarities rather than purely random loot. Permanent companion/cosmetic reward banking should follow the agreed checkpoint contract; precise handling of every non-shard reward still needs definition rather than an assumed universal rule. | U071–U073 |

## Narrative canon — detailed source remains mandatory

The entire 100-section brief is preserved verbatim in U079, including open questions and every negative constraint. The following are the reconciled narrative checks, not permission to ignore that source.

| ID | Decision | Requirement / acceptance condition | Source |
|---|---|---|---|
| STORY-01 | A | Aerth; Bladeborn; Ian; Abyss King; Eternal Gate propaganda / Hollow Gate truth; Hollowing; Hollowed; Hollowed Legion; Abyssal Void; Ian's Blade. No Hollow Court/Hollowborne/Shadowing replacements. Exact Aerth geographic scale open. | U079 §§1,77–78,97 |
| STORY-02 | A | Ian famous successful protector, long life, natural old-age death, infertile. Not murdered, defeated, secretly failed, creator of King or a death conspiracy. | U079 §§3,68–69,94 |
| STORY-03 | A/P | Bladeborn hereditary dormant potential; proposed recessive awakening through intense protective intent/pure heart, not fixed scientific formula. Player orphan raised unknowingly by adoptive father; Ian may reveal adoption at ending. Exact ancestry/connection to Ian unresolved, no infertile direct-descendant invention. Father reluctantly prepares player. | U079 §§2,38,70,100;U080,U085,U098 |
| STORY-04 | A | Dead Bladeborn are eternal spirits together in their own spiritual realm, learning/teaching and preserving legacy; Ian describes eventual joining. Do not equate their realm with imprisonment of Hollowed souls or bodily resurrect Ian. | U087 |
| STORY-05 | A | King's understandable immortality research precedes surprise control discovery, then recognition of Ian's absence, covert recruitment, militarization and conquest. He did not plan enslavement from day one. Original name/title unresolved. | U079 §§4–10,16–34,65–66,92–94 |
| STORY-06 | A | ONE central imposing black Hollow Gate at Castle Duskmoor, created with mages/ritual/rare resources and King's soul anchor. Later one-Gate choice supersedes original network/multiple construction sites. Purple training rifts remain entirely separate. | U079 §§6–11;U084–U085 |
| STORY-07 | A | Crossing strips living soul to timeless Void; body immediately exits door-like, ageless but destructible, complex retained skills/memory/social imitation, no free will, follows standing orders. Empty eyes may be subtle. Soul unaware of body's actions, identity/sanity fading. Not ordinary necromancy. | U079 §§12–20,27–31,71–73;U080 |
| STORY-08 | A | Victims' hopes/families exploited, recruitment by familiar Hollowed loved ones. Later forced enter-or-die. Legion organized under King, scouts track player. Not all creatures are Legion or Hollowed; recognizable beasts and people, not universal zombies/skeletons. | U079 §§25–36,79–80,91 |
| STORY-09 | A | Unknown local nobody fights for home before certainty, growing impossible victories gradually draw King's dismissal/curiosity/anger/fear. Hints grow; explicit Bladeborn reveal only final fight, Ian confirmation in Void. | U079 §§37–45,67,87–89 |
| STORY-10 | A/O | Show credible imprisoned-soul evidence before finale; exact device/encounter remains open. Historical ads, letters, testimony, ruins and environment reveal story, not only NPC lectures. | U079 §§22,86–88 |
| STORY-11 | A | Sunspire orb provides one question; its answer enables reaching hidden castle. Disguise and guard deception optional entrance, failure difficult winnable horde. Hollowed guard deception exploits standing orders, not free-willed betrayal. | U079 addition;U086–U087 |
| STORY-12 | A | Final phase one half Void-infused King channels souls without destroying them; realizes Bladeborn, plunges fully, uses already harnessed energy to barely escape forces, returns fully infused for phase two. Exception unavailable to ordinary people. | U079 §§42–48,83–84;U080 |
| STORY-13 | A | King's death removes anchor but does NOT rescue souls alone. Binding destabilizes, huge rift consumes player/battlefield, Ian spirit meets/affirms/gives temporary Blade; charged cut severs binding, frees all souls, reconstructs killed bodies healthy pre-Gate, restores free will/mortality, player escapes and saves Aerth. | U079 §§49–63,85,90,96 |
| STORY-14 | A | Timed difficult final charge uses repeated Space presses. Failure retries charge only; five consecutive failures unlock optional skip to successful ending. No automatic boss replay. Exact multiplayer/touch/controller behavior open. | U079 §56;U080 |
| STORY-15 | A | Ian's Blade massive black iron, tarnished gold sacred guard, ember holy core; strongest relic. TEMPORARY ending use, no free permanent completion award. Permanent version remains substantial existing endgame/shop grind. Why temporary version not retained open. | U079 §§54–55,82,95 |
| STORY-16 | O | King's original name/title; exact awakening; family tree; soul-viewing method; Void's full metaphysics; restored memories; temporary Blade explanation; Aerth scale; Waystone/Gate relationship. No silent canon answers. | U079 §100 plus later changes |
| STORY-17 | A/P | Secret confiscated writings at Emberdeep reveal Sunspire/orb; rescued people supply practical directions and contacts, forming a growing support network. Papers left during King's forge setup is a proposed provenance. Sunspire books explain soul imprisonment and possibility of release; exact witnessing method stays open. Ellis captive versus found just before hunters remains open. | U108 |
| STORY-18 | A | Ellis was hiding in a secret laboratory inside the ice caves. Legion has just captured him; player rescues him before transport to be Hollowed. Supersedes shelter/captivity-versus-pursuit alternatives in STORY-17 and older drafts. | U110 |
| STORY-19 | A/P | Conscious higher-consciousness Sunspire orb visually reveals the many trapped souls and says the linked soul must be killed for release. Preserve one-question constraint. Reconcile with established ending by explaining killing King's anchor is necessary but not sufficient: it makes severing the binding possible; final cut still frees souls. This wording reconciliation is an interpretation, not explicit approval of a changed ending. Do not claim King death alone restores everyone. Orb replaces proposed viewing frame mechanism. | U110; U079 ending |
| STORY-20 | A | Ian's Blade appears only in the interactive button-mashing ending cutscene; never equip it as ordinary gameplay gear or grant inventory ownership. It is not retained after level. Supersedes proposed temporary equipment swap/restore and removes need to invent a spiritual-replica explanation. Existing permanent endgame weapon progression remains separate. | U110 |
| STORY-21 | A | Orb question is "How can we stop the Abyss King?" Its answer must not spoil final cut, Ian/Blade solution, or being pulled into Void. Ending portal is overwhelmed by the combined power involving player and King; both fall in after King defeat. This physical overload supplements/supersedes anchor-failure-only collapse wording; King death still breaks control and final cut still frees souls. | U111 |

## Supersessions and rejected directions

- Multiple Hollow Gates, regional Gate-frame factories and Gate-building quests -> one castle Gate; Emberdeep manufactures weapons. U085 overrides U079 network opportunity.
- Old Abyss region / early King / interim commander -> Storm Coast, crossing and merciful hydra. True Abyssal Void retained for ending.
- Paladin at Emberdeep -> Sunspire. Necromancer at Palace -> after Duskmoor. Pirate at Keep -> Storm Coast. Reaper old Abyss -> Keep. Warlock-at-castle assistant idea not adopted.
- Firebinder rejected -> Pyromancer. Reaper scythe 'maybe intrinsic' -> committed intrinsic; compensation proposal -> delete old scythes safely, no compensation.
- Earlier each-player NPC turn-in -> shared NPC progression/reward. Physical environmental shards remain individual.
- Original whole-level death/quit rollback -> current-half restart; U105 explicitly settles quit/disconnect to match completed-half banking.
- Trial portals as crystals containing portals / clumsy accidental Legion destruction -> crystalline rifts themselves deliberately thrown by scholar to save disciplines.
- Direct Ian descendant/brother/failed Ian/secret Ian name/ancient dream King in old drafts -> current canonical story. Adoption does not cause genetics.
- Reject confusing names: Dry Wash, Rime Shelf, Caravan Trail, Prison Below, Black Scar, Broken Lands, King's Vaults, Colonnade, Weapon Forge, Silent City. Avoid 'sluice' in player directions. U071,U085–U087.
- Old AGENTS no art work/NG+ removal/unobtainable-only Ian teaser are superseded by later art, NG+ and earnable endgame Blade requirements.
- Full player model replacement not approved after preview. Existing preferred player/weapon assets remain baseline.

## Required implementation and verification sequence

1. Preserve/reconcile sources and decision register (this documentation task). Resolve only ambiguities needed for the next batch; do not stall unrelated approved work.
2. Equipment/progression: family mapping, intrinsic weapons, safe removal, cheat, bag, scaling. Test representative saves, every class-family pair and weapon basic/charge behavior. No double scaling.
3. Adventure foundations: persistence/half snapshots, shared state, quests/dialogue/journal/compass, shards, inventory rewards, prompts, settings. Establish stable voice IDs now. Test death, quit, refresh, disconnect, duplicate rewards, replay and co-op ordering.
4. Draft the whole campaign before the back-to-back implementation run (U105); then implement Briar full two-half slice and verify main routes, optional choices, visuals and performance before extending its shared systems.
5. Implement EVERY remaining planned region, both halves and every boss/arena, with dialogue, environmental puzzles, discoveries and five distinct shard routes. Include sailing, hydra mercy, palace orb, infiltration, King phases and restorative ending. Do not impose mandatory user QA pauses between every level; keep previews and progress available.
6. Rift Hall/mentors/Pyromancer/Necromancer gate alongside their dependency regions, not forgotten until after level content. Companion/mount and return-visit side content scheduled explicitly.
7. Voice studio, recordings, hub intros and reactions, final polish, progression playtesting, browser/phone-preview/co-op QA. Secondary modes remain later backlog.

No row may be marked implemented merely because a predecessor was shipped. Add evidence links, code revision, test result and limitations to the decision/evidence log. This baseline does not deploy gameplay changes.

## Implementation evidence — September 20, 2026

Equipment foundation batch 1.982.0: see [scope, checks and limitations](IMPLEMENTATION_EQUIPMENT_2026-09-20.md). EQ-02/04/05/07/08 implemented with browser checks. EQ-01/03/09 implemented with representative coverage; full class/skin/co-op integration remains open. EQ-06 partial: rank-cap scaling and Necromancer level factor, full damage audit still pending. Every other requirement retains its previous status. U113 authorizes main implementation; U114 requests continuation.

### U115 correction — required before visual sign-off

EQ-03/GOV-05 grip fit remains OPEN: user rejected screenshot holding positions. Add ART-CLASS-01: distinct class-specific recolor for every model/class combination, including all shared mage models; retain existing geometry and natural faces. Default pack colors do not satisfy this.

### MUSIC-01 | A/P | U116–U117

Inventory supplied Desktop/BladeFall Music tracks, propose each placement and remaining music coverage, with coherent theme directions/copy-ready ElevenLabs briefs. Planning deliverables: SOUNDTRACK_PLAN_2026-09-20.md and ELEVENLABS_MUSIC_BRIEFS_2026-09-20.md. Placement recommendations remain proposals, no runtime routing/audio publication yet. Reserved recommendations: Crown phase one/Iron Oath phase two; Watchful Greenwood restoration; distinct music for both halves and ship/hydra/orb/Ian/final-cut states.

### MUSIC-02 | Approved, pending implementation | MUSIC-SOURCE-02

Commit and push copies of soundtrack audio files into the Bladefall Git repository when integrating the music. Preserve supplied originals and any needed browser derivatives, with no desktop-path dependency. Verify tracked files and remote commit, not only local file existence. Desktop originals remain untouched.

### Visual correction evidence — 1.983.0

ART-CLASS-01 verified for the 16 existing classes through browser palette checks and screenshots. EQ-03 Pirate grip/pose corrections and peer state implemented; broader GOV-05 all-weapon fit coverage remains open. See CLASS_PALETTES_AND_GRIPS_2026-09-20.md for tests and limits.

### Checkpoint evidence — 1.984.0

SAVE-03/04 implemented for existing normal campaign with browser reload/death/route tests; SAVE-01 checkpoint consistency verified for player/class growth, inventory and hub transactions tested. SAVE-02 foundation banks existing secret pickup at half boundaries; new five-shard collection remains pending. Co-op individual state/transition/retry tested through controlled two-browser message relay; live WebRTC and future quest/dialogue synchronization still open. See IMPLEMENTATION_CHECKPOINTS_2026-09-20.md.

### VISUAL-REVIEW-02 correction

Paladin palette must be light gold/holy light. All other class colors accepted. Pirate handling still OPEN: user rejects pistol and saber direction; measure forward muzzle axis and anatomical cross-palm grip, not attachment distance alone.


## September 20 — VISUAL-REVIEW-03

GOV-05 / EQ-03 expanded acceptance: all supported weapon/body fits require an anatomical grip throughout animations. Parent-distance and forward-axis checks alone are insufficient. Source VISUAL-REVIEW-03; pending comprehensive visual audit.


## September 20 — VISUAL-REVIEW-04

User explicitly prioritizes all classes and weapon types: handles within fist, sensible up/forward carry for hammers/scythes rather than sideways, hand-relative anatomical logic throughout motion. Current audit found 31 supported body/art pairs. Replace faulty inherited placement with authored grip anchors and weapon-specific ready poses; retain original tuning as reference, not as a reason to keep visibly incorrect fits. Check every runtime asset variant and all supported classes, motion and peer rendering. Full pass not yet complete.


## September 20 - VISUAL-REVIEW-05 and grip verification

Javelin must sit correctly in BOTH hands, including basic thrust and charge; release hands on throw. Implemented with the broader VISUAL-REVIEW-03/04 pass. EQ-03 sampled visual/pose acceptance verified across 64 active asset/body fits and 16 classes; source model variants, support reach, closed fingers, forward carry, moving attacks and charge checked. Evidence: IMPLEMENTATION_WEAPON_GRIPS_2026-09-20.md. Real-world playtesting remains valuable; this does not certify every possible animation frame.


## September 20 — AUDIO-SFX-01

Approved: complete context-specific custom SFX plan with ElevenLabs-ready prompts; current free assets may be replaced. Planning delivered in docs/audio/SFX_PRODUCTION_GUIDE.md, SFX_CATALOG.json, ELEVENLABS_SFX_ALL_PROMPTS.md and SFX_COVERAGE.md. Catalog covers 128 current selectable skills, all current enemy registry entries including nonattacking targets, weapon families/actual charges, new campaign and later modes. Implementation, generation, auditioning and replacing old audio remain OPEN. Unresolved Pyromancer/boss details remain labeled rather than silently approved.


## [Codex | 2026-09-20] VISUAL-COSMETICS-01 — queued cape, trail and level surface overhaul

Status: OPEN / QUEUED. Source: VISUAL-COSMETICS-01.

- Massively improve cape and trail cosmetic assets, detail, materials and character-compatible coloration.
- Capes need convincing cloth-like motion and body-aware collision/clearance, avoiding persistent clipping. Implementation approach is not prescribed; maintain browser performance.
- Verify equipped cosmetics across supported character models, idle, running, turns, jumps, dash, basic/charged attacks and skills; include peer appearance where applicable. Trails should follow actual motion and suit the equipped character/cosmetic. These checks operationalize the visual request rather than add new cosmetic systems.
- Integrate a z-fighting inspection and correction into EVERY level redesign, both halves and boss arenas. Inspect overlapping floors, terrain, trims, decals, platforms and transparent effects from moving/near/far camera views; fix duplicate/coplanar surfaces at source rather than simply hiding symptoms.
- Capture before/after visual evidence and compare browser performance. Do not mark complete based only on static images or numerical attachment checks.


## [Codex | 2026-09-20] Journal and story-state foundation evidence

UI-01 current-level journal implemented (N default, HUD button, remappable; J attack preserved). UI-05 quest-item state kept outside equipment bag. SAVE-05 route snapshot now includes story notes/items/cursors/flags/reward ledger; completed-half preservation and unfinished-half rollback tested. DLG-02/08 reducer and readable/reveal-safe dialogue UI implemented in /3d/story/preview.html only; cinematic NPC camera, voice/mouth timing, world placement and shared multiplayer dialogue remain OPEN. Thomas/Mara authored chain has main-path-safe father replies, gated supply delivery and once-only reward state. Not completion of the full Briar slice.


## [Codex | 2026-09-20] VO-PRIORITY-01 — early independent voice production

VO-05 / GOV-08 — APPROVED priority change. Deliver the private, independently usable recording workflow early enough for Oliver to record during gaps in Codex availability. NPC/dialogue/Voice Studio work now precedes the full remaining-level rollout once stable dialogue IDs, text versions and safe storage are ready. This supersedes the older step 7 placing Voice Studio near final polish. Maintain one authoritative script source and all prior VO-01–04 privacy, editing, playback, retake, approval, cross-device and fallback requirements. Recording-ready content should arrive in coherent batches; later story/gameplay work continues using the same data. Status: QUEUED, not operational.


## [Codex | 2026-09-20] Early Voice Studio implementation

VO-02/03/04/05 first implementation: private owner-key studio, twelve Thomas/Mara recording-ready lines sourced from the shared graph, context/direction, recording/upload, listen/retake, text edits, explicit approval, private R2 take retention, local pending recovery, per-line backup/restore. Approved current-wording audio consumed by dialogue preview. Full game NPC playback/mouth animation, TTS fallback, hub/campaign script expansion still OPEN. Real-device microphone QA remains. See IMPLEMENTATION_VOICE_STUDIO_2026-09-20.md.


## Implementation evidence — Hub conversations 1.989

DLG-05 partial: first introductions, service instructions, optional personal questions and one campaign-victory reaction for five existing human hub service keepers. Persists per save slot; objects such as boards open directly. DLG-02/08 and VO-01/03 implemented for these hub conversations: camera/subtitles/leave/resume/input guard, matching approved voice playback, optional device speech and basic mouth motion. The five service NPCs retain existing body assets with fitted eyes/mouth added. This is not the complete new NPC art/campaign/quest/co-op overhaul. See IMPLEMENTATION_HUB_DIALOGUE_2026-09-20.md for tests and limits.


## [Codex | 2026-09-20] Briar opening integration 1.990

Continued approved implementation; no new design decision. MAP-01, DLG-02/06/07/08, MP-01/02/03, SAVE-03/04/05 and VO-PRIORITY-01 are PARTIAL with new live evidence: Thomas/Mara in Homefields; garden/store supplies; unlimited restored healing pad; ordered mill repair and guard-gated departure; shared host-authoritative dialogue/world/rewards and completed-half story/receipt checkpoints. See IMPLEMENTATION_BRIAR_LIVE_2026-09-20.md for exact tests and limits. Existing 32 recording lines remain unchanged. Wider Briar expansion, optional cast, five individual shards, Black Woods/boss and other regions remain OPEN. Next implementation should extend those content branches and recording-ready scripts using this live shared foundation. Private archive decision-archive/2026-09-20-briar-opening stores 130 user-role messages with zero unparsed lines and valid requirement source references. Older untracked draft dialogue files remain unrelated.


## [Codex | 2026-09-20] Gus recording-ready optional quest

Continued approved DLG-03/04 and VO-PRIORITY-01: ten new stable Gus lines in the private Voice Studio (42 total), with performance notes. Separate rehearsal supports tool delivery, once-only BR-02 reward/shortcut, insult, sign-repair apology, final refusal, leave/resume and retry. No new user design decisions. All original Thomas/Mara/hub lines unchanged. Gus remains rehearsal-only: live placement, physical five-shard collection/banking and Rift Hall integration remain OPEN, alongside Black Woods, remaining regions/bosses and the broader requirements register. See IMPLEMENTATION_GUS_VOICE_2026-09-20.md.


## [Codex | 2026-09-20] Explicit access change

User: “You can remove the password protection for the voice studio for now. No need. And then continue building”. Supersedes the earlier owner-only Voice Studio requirement for now. Studio reads, edits, recordings and approvals are available without login. Keep take preservation, version checks and same-origin write protections. No secrets are published.


## [Codex | 2026-09-20] Landscape-first scope reinforced

User approves beginning substantial Homefields expansion with discoverable puzzles and abundant engaging content. Terrain, branches, topography and playability should precede final location-dependent NPC scripts. Each level should feel like entering a unique open world, with optional navigation assistance that does not reveal secrets. Longer levels are welcome; avoid empty length or repeated structures. This reinforces GOV-02/MAP requirements, not a reduction to NPC and shard placement.


## [Codex | 2026-09-20] Ground-up layout permission

User explicitly permits replacing any existing level layout from the ground up. Preserve established assets/theming where useful, and author new assets/details as needed for coherent, beautiful environments. This applies to all levels. Existing footprint is not a constraint; current Homefields wings are a first playable terrain iteration, not approval to retain the old core permanently.


## [Codex | 2026-09-20] Village reconstruction and granary — 1.994

Continued approved landscape-first MAP-01/GOV-02 work. Replaced central village scenery with four detailed timber homes, shared yard, household details and open routes. Added an enterable eastern granary with loft climb/chest, a separate locked rear store room and return route to eastern fields. New optional hanging-weight puzzle (1/2/4, target 5) has discoverable journal clue, numbered weights, visible total, reversible mistakes, latched door collision removal and once-only shared gold reward. No new spoken lines; all 42 recording lines unchanged. Five-shard placements, live Gus, Rift Hall, Black Woods/boss and rest of campaign remain OPEN. This is another playable iteration, not the completed region/art pass.

Validation: new reducer puzzle tests, existing story/bell/Gus/authority/voice API tests passed. Browser granary QA passed 17 movement waypoints plus closed-door block, correct opening, once-only reward; 33 exploration and 51 main-route waypoints passed. Controlled two-context co-op QA passed 17 checks including shared wrong total, door collision and rewards; not a real WebRTC session. Browser save checks confirmed provisional rewards do not autosave, reload recloses unfinished puzzle, completing half banks gate/reward receipts. Existing opening/save QA passed 14 checks. Initial loft landing gap and missing annex/eastern ground strips fixed before passing movement tests. Movement tests stun enemies; combat balance and device performance remain unverified. Screenshot gallery updated with village/granary images; earlier dialogue images retain old build labels.


## [Codex | 2026-09-20] MAP-01/GOV-02 optional workshop increment
Gus workshop/loft/sign and shared quest shortcut are implemented with checkpoint-banked BR-02; existing spoken script preserved. See IMPLEMENTATION_GUS_WORKSHOP_2026-09-20.md for scope and checks. Region expansion and Rift Hall remain partial; no requirement closed merely because one quest shipped.


## [Codex | 2026-09-20] MAP-01/GOV-02 farm/orchard increment
Added field-discovered supply recovery, mixed farm enemies, orchard beasts and a deployable raised lookout route with return descent and shared stash. Checkpoint-tested; full expansion remains OPEN. See IMPLEMENTATION_HOMEFIELDS_FARMS_2026-09-20.md.


## [Codex | 2026-09-20] RIFT-02/MP-02 first world pickup increment
BR-01 is now individually collectible after Mara, with faceted art, nonblocking explanation, personal journal saved/carried counts, gray echoes and checkpoint/co-op tests. RIFT-02 remains PARTIAL because Hall location guidance requires the actual room; five placements and Hall access remain OPEN. See IMPLEMENTATION_FIRST_RIFT_SHARD_2026-09-20.md.


## [Codex | 2026-09-20] Black Woods playable terrain and shards — 1.998
Rebuilt Briar half 2 with seven connected clearings, ground camp approach and elevated hunting platforms, safer recovery ground, finite mixed encounters and limited healing pads. Lewis introduces the required signal sabotage: ground crank or upper cable, then northern shelter. Five new recording-ready Lewis lines include context and acting notes. Required exit stays locked until signal completion. Added BR-03 loft, BR-04 animal-track sequence puzzle and BR-05 screened supply nook. Puzzle symbols are shape-based; clue enters journal. Shared conversation/world-state routing now supports both Briar halves; physical shards remain personal.
Validated: 11 upper route/puzzle/shard/rollback checks with actual traversal including loft return; 9 ground-route waypoints with crank, Lewis relocation and boss-entry bank/reload; 6 controlled two-context co-op checks for shared dialogue/signal/puzzle, personal shard and retry. This uses a controlled packet relay, not real WebRTC. Existing 14 opening and 11 campaign/legacy checkpoint checks passed. Story, shard and Voice API tests passed. Reviewed both gallery screenshots. Traversal tests freeze enemies, so they are not combat-balance approval.
Still OPEN: Beth rescue and hidden companion, Brute orchard arena, Rift Hall assembly/mentor/access migration, more scenery and encounter polish. Existing legacy secret access remains until replacement is ready. This is NOT completion of Briar or the wider campaign. Next implement Beth’s rescue around the now-established woods routes, then Brute/Rift Hall.


## [Codex | 2026-09-20] Beth rescue and secret companion — 1.999
Continued approved Black Woods optional Nobody Left Behind. Eastern boot-print trail, broken-beam climb with safe ground beneath, independent thornboars and rope lift. Host rejects release while rescue beasts live; releasing tree restores a walkable crossing and reunites Beth/brother at trail junction, no slow escort or return turn-in. Seven new stable recording-ready lines (Beth 4, brother 3), distinct fitted human NPC palettes. Existing lines unchanged.
New quest-only shepherd dog: articulated browser-native low-poly coat, muzzle, ears, paws, collar/tag, moving legs/head/jaw/tail and SVG icon; base 9 damage / 1.55 seconds with existing level/class scaling. Hidden in normal shop/selection until earned, cannot buy/sell; cheats/all-loadout arena remain explicit unlock bypasses. Shared reward recipients get provisional G.pendingCompanions, banked to petOwned at existing completed-half boundary; no companion menu access until bank. Not auto-equipped, does not replace chosen companion.
Validation: 11 rescue/reward/rollback checks and 17 movement waypoints including repaired return walk; completed-half reload retains companion. Nine controlled two-context co-op checks cover shared rescue geometry, host beast guard, both-player pending/banked reward and duplicate snapshot protection (not live WebRTC). Dog independently dealt damage in focused combat smoke test, and shop/equip/trade behavior passed. Story reducer/authority/Voice API passed, old-save/checkpoint suite 11 passed, Black Woods shard traversal 11 passed. Reviewed two screenshots; no page errors in art or traversal. Beasts frozen/killed by test harness for route/transaction checks, so combat difficulty and broader scenery polish are still not signed off.
Next: Brute orchard arena and its charge/stagger/finite-handler mechanics, then Rift Hall assembly/access migration. Briar and entire campaign remain partial. Raw user archive remains private outside repository.


## [Codex | 2026-09-20] Brute orchard encounter — 2.000
Implemented the approved Briar campaign boss encounter as a complete layout/combat/co-op milestone. Broad adjoining floor with barn and orchard side loops, shallow terraces, four solid reusable charge targets, broken fence details, fruit crowns and existing Blender foliage kit. Collision and walking routes checked; no random phase-two rubble. Existing Brute model enlarged modestly and given brace, charging run and stagger clips that retain existing arm/weapon poses; animation viewer exposes these motions. Other modes retain their existing Brute mechanics.
Charge: 1.15s tell, aim locks for last .45s, 620 units/s for at most 1.05s. Cart/stone collision creates 3s stagger with existing 1.6x damage bonus. Every third attack can be a .95s warned ground slam when close; its 24-unit hit clearance supports a timed short hop as well as held jump. Two finite two-enemy handler waves at 70% and 35% HP, with 1.5s arrival warnings. Exit and HUD wait for surviving handlers. Host controls boss state, wave creation and enemy HP; clients receive explicit phase/direction and de-duplicated damaging slam rings. No class-specific switches.
Validation: isolated controller timing/direction/collision/wave-cap tests; browser 15 encounter/checkpoint assertions and 13 real movement waypoints; held jump and timed short tap avoid damage while standing still takes damage; nine controlled two-context co-op checks including exactly-once stagger damage, shared waves and exit. Existing 11 save/legacy/checkpoint/trial checks and story reducer/authority tests passed. Three new clips load with finite bones in preview; original/revised and other-enemy switching passed. Two screenshots reviewed, no page errors. Instanced orchard scenery counts 15,024 triangles (not the complete frame). Route/mechanic tests use controlled boss states and invulnerability except the explicit dodge check: overall combat balance still needs ordinary player playtesting. Controlled co-op relay is not an internet WebRTC soak test.
Private archive 2026-09-20-brute-orchard preserves 145 user-role messages, zero unparsed lines and valid source references. User confirmed the usage-efficient milestone workflow; no model or scope reduction. Next: Rift Hall five-shard assembly, class-mentor/access migration and recording-ready Keeper dialogue. Briar/environment polish and the remaining campaign remain partial. Existing secret access stays until its replacement is ready. Music, capes/trails, weapon-fit and broader approved queue are not declared complete by this milestone.


### Implementation evidence — 2.001 Rift Hall and mentors
RIFT-03 room/labels/assembly live in this release; RIFT-02 introduction now points to Hall. RIFT-05 partial: seven role-named class-specific teachers and 28 recording-ready lines, eight Keeper lines; trial encounters remain their existing designs. RIFT-06 frame mapping follows approved classes; later-region shard placement and Pyromancer remain open. Save-safe legacy access is carried by its original class, not reinterpreted as a new region reward. Co-op Hall/shared dialogue and personal assembly verified with controlled packets; trial combat explicitly remains solo pending correct party eligibility/synchronization. Full evidence: `IMPLEMENTATION_RIFT_HALL_2026-09-20.md` and `requirements/CONTINUITY.md`. No claim that the whole campaign expansion is complete.


## [Codex | 2026-09-20] Winding Cliffs — 2.002

Partial implementation evidence for GOV-02, campaign exploration, NPC/VO, puzzle, co-op and Rift Shard requirements: Hollow Pass part one now has the authored Winding Cliffs journey, Caleb/Skip, bridge/rope/code puzzles and HP-01/02. 13 new recording lines; 103 catalog total. See [implementation and verification](IMPLEMENTATION_WINDING_CLIFFS_2026-09-20.md). Lost Canyon, its remaining shards and the Marksman redesign remain pending. This is not completion of the broader campaign or entire approved queue.


## [Codex | 2026-09-20] Lost Canyon — 2.003

Implemented Hollow Pass part two: Ward/Ruth, alternate entrances, cage rescues, finite alarm response, moving prisoners/shelter shortcut, wagon cave loop, freight puzzle and HP-03/04. 16 new VO lines; 119 total. Verified 253 route waypoints, quest/co-op/checkpoint/alarm checks and phone dialogue. See docs/IMPLEMENTATION_LOST_CANYON_2026-09-20.md for complete evidence and limits. Private archive ../../decision-archive/2026-09-20-lost-canyon preserves 149 messages with valid references. Marksman/HP-05 next; broader approved queue remains open.


## [Codex | 2026-09-20] Marksman crossing — 2.004
Campaign Hollow Marksman: split canyon, climbable nests, locked aim, physical cover, single protected glide/guard pair, safe landing recovery, rear-stair HP-05 saved on individual claim. All five Hollow Pass shards are now collectable in one run. 181 movement waypoints, 15 fight checks, ten controlled co-op checks and five-shard banking flow verified. See docs/IMPLEMENTATION_MARKSMAN_2026-09-20.md for scope and test limits. Existing 119 VO lines unchanged. Private archive preserves 150 messages with valid references. Next Ruined Keep; trial/co-op training and wider campaign/approved queue remain open.

## [Codex | 2026-09-20] Broken Walls — 2.005

Continued the approved landscape-first campaign plan. Ruined Keep part one now has Grant/Felix, breach defense, two dungeon-entry mechanisms, timed workshop/tool return/rare Lockpick, tower and independent chamber routes, and RK-01/02. Ten new recording lines; 129 total. 264 controller route samples, 16 runtime checks, 12 controlled co-op checks, five Keep checkpoint checks and 11 existing campaign checkpoint checks passed, plus story/authority/shard/Voice API/content tests. Camera cutaways and disjoint terrain surfaces address this layout's overlap/visibility issues. See docs/IMPLEMENTATION_BROKEN_WALLS_2026-09-20.md for scope, evidence and limits. Next: The Dungeons/Walter/Sly/remaining Reaper shards, then The Fallen. Wider approved work remains open. Private archive ../../decision-archive/2026-09-20-broken-walls preserves 151 user messages, zero unparsed lines and valid source references.

## [Codex | 2026-09-20] The Dungeons — 2.006

Continued the approved landscape-first campaign expansion. Ruined Keep part two now has Walter/Sly, hidden captives/papers, a shared working rescue lift, optional lower weights and drain maze, rare armor cache and RK-03/04/05. All five Keep shards can be banked before its boss. Sixteen new recording lines; 145 total. 344 controller route samples, 14 runtime checks, ten controlled co-op checks, four Dungeons checkpoint checks and eleven existing campaign checkpoint checks passed. Broken Walls regression also passed (264 samples/16 checks); content/story/authority/shard/hall/Voice API suites passed. See docs/IMPLEMENTATION_DUNGEONS_2026-09-20.md for evidence and limits. Next: The Fallen, then Frostfell. Wider approved requirements remain open. Private archive ../../decision-archive/2026-09-20-dungeons preserves 152 user messages, zero unparsed lines and valid source references.

## [Codex | 2026-09-21] The Fallen — 2.007

Implemented the approved compact indoor Hollowed-champion duel, four physical pillars, locked thrusts, separately warned feint/sweep, recovery windows, solo second phase and northward Ellis clue. Removed this boss's former-Bladeborn text. Found/fixed mismatched enemy-renderer module imports causing legacy fallback overlap and split caches; browser checked actor ownership across five area transitions. 94 movement samples/13 fight checks, six controlled co-op checks, four Keep shard checkpoint checks and eleven existing campaign/legacy checks passed, plus encounter/import/story/authority/shard/Voice API suites. Three reviewed previews. 145 VO lines unchanged. See docs/IMPLEMENTATION_FALLEN_2026-09-21.md for scope and limits. Next Frostfell terrain/NPCs/Ellis rescue, then its boss; wider queue remains open. Private archive ../../decision-archive/2026-09-21-fallen preserves 154 user messages with zero unparsed lines and valid references.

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

## [Codex | 2026-09-21] Immediate gameplay repair priority
Oliver reports frozen enemies and bosses, absent visual feedback for world interactions, and quest trackers stuck on first objectives across levels. Pause campaign expansion. Restore natural combat activation and expiring crowd control; correct elevated traversal. Show each newly added journal clue in an animated side panel for a length-sensitive reading interval. Keep current main and discovered optional tasks synchronized across authored and legacy levels. Validate real update-loop combat without forced activation, plus world interaction and peer updates.

## [Codex | 2026-09-21] Apply supplied desktop soundtrack
Oliver authorizes importing Desktop/BladeFall Music tracks and both placement text files, choosing sensible placements where suggestions overlap. Preserve copies of the music in Git. The round-two note explicitly selects The Wayfarer’s Hearth as the main hub theme, beginning eight bars before the flute around 1:10 and ending around 3:07 with a smooth loop. Preserve the original and create a derived loop. Use exact scene-specific choices over broad alternatives; retain unimplemented ship/hydra/finale cues for their intended future scenes.

## [Codex | 2026-09-22] Continued implementation authorization
User: "Ok continue. Do a long update session and don’t waste usage"
Continue the approved queue from Great Furnace, then Colossus; reuse shared systems and perform focused verification. No requirements removed or assumed complete. Grounded plan: IMPLEMENTATION_GREAT_FURNACE_2026-09-22.md.


## [Codex | 2026-09-22] 2.014 implementation evidence
Great Furnace and Colossus campaign batch complete with 16 new VO nodes, two rescue paths, cooling/pressure puzzles, three remaining Emberdeep shards, Cinder and shared machinery/boss state. See IMPLEMENTATION_GREAT_FURNACE_2026-09-22.md for exact scope, tests and limitations. Pyromancer/trial, Storm Coast and the wider approved queue remain open. U167 preserved separately; no older approvals removed.


## [Codex | 2026-09-22] Storm Coast crossing foundation — 2.014.1

U168 continues the approved campaign queue. Built a host-owned voyage state machine and reusable low-poly longboat asset, plus an isolated browser preview at /3d/ship-preview/. Course alternates steering, two normal-combat handoff states, a sheltered one-use repair/role-swap stop and landing. It includes stale-input expiry, host-only wave completion, no client-supplied kills/arrival, pause, disconnect/dead-crew handling, deterministic obstacle placement and a long-hull collision capsule. Landing is emitted once; this module itself writes no saves or rewards. Static meshes are batched. Three new preview images are linked from the campaign gallery.

Validation: 80 seeded courses cleared without damage by a steering controller; collision dedupe, failure/arrival exclusion, wave gates, repair cap, solo/role swap, disconnects, pause, fixed-step determinism and stale snapshot rejection pass. Real Chromium browser: actual keyboard and pointer steering, pause/resume, two-player-role simulation, both ready buttons, repair button, 390px layout, no JavaScript errors and unchanged localStorage. Reviewed desktop/phone boat views and corrected phone framing. A pre-change 2.014 save retained gold/class/checkpoint clue without a replayed journal notice. This is not real network QA or normal-weapon deck-combat QA. Recorded preview views use roughly 2.8–4.2k triangles; device performance is not established.

IMPORTANT: this is an isolated development preview, not the completed Storm Coast replacement. Main campaign slot 5 still uses its legacy level. No shore quests, NPC voice lines, shards, hydra or normal combat were claimed as integrated. Next: build Shipwreck Shore routes, Otto/Rose quests and puzzles, connect the crossing to actual game combat/co-op/checkpoint systems, then Thunder Cliffs and hydra. Existing 206 Voice Studio lines/takes remain unchanged. Full queue remains open.

Private archive ../../decision-archive/2026-09-22-storm-crossing has 168 user messages, zero unparsed lines and valid source references. Implementation plan/evidence: docs/IMPLEMENTATION_STORM_CROSSING_2026-09-22.md.

## [Codex | 2026-09-22] Shipwreck Shore and campaign crossing — 2.015.0

U169 continuation implemented the first half of Storm Coast (legacy numeric slot 5 / abyss save ID preserved). Authored connected beach, upper wreck, lower hatch, lookout, cave, Rose wreck and memorial routes; three limited healing pads; guarded sailcloth; drain/latch puzzle; weighted hatch; seeded count-code chest with rare Stormshot crossbow. Otto takes three recovered boat parts separately or together and the boat visibly repairs. Male Captain Rose offers bell/crew-record dialogue with kind, honest, repairable offense and closed optional branches. Main progress never depends on Rose. SC-01 is a personal physical discovery; SC-02 is a shared NPC reward. Eighteen new stable voice lines bring the catalog to 224 without changing recorded takes.

The shore now leads into the real campaign voyage: host-owned steering, normal-weapon deck combat, two boarding waves, one sheltered repair/role swap, shared readiness and disconnect fallback. Landing alone banks shards and advances the half checkpoint. Hull failure restarts the shore and discards provisional progress. No mid-crossing checkpoint. Sailing uses a long-range overview and closer deck-combat camera. Browser review caught and fixed an accidental use of the Marksman boss type for shore enemies, replacing those with normal casters, and corrected sailing far-plane clipping.

Evidence: test-shipwreck-shore (four Rose routes, main independence, deliveries, puzzles, reward dedupe, 500 code seeds); test-ship-crossing (80 courses and authority); real browser qa-shipwreck-shore (43 controller waypoints, six story/world checks), qa-campaign-voyage (natural pursuit/damage, real weapon hits, two waves, landing/banking/checkpoint), qa-shore-coop (11 controlled two-context shared dialogue/reward/steering/ready/disconnect checks), qa-shore-checkpoint (hull failure whole-half reset). Previous-build save retained gold, class rank and checkpoint clue without duplicate notice. Voice API and shared mob import tests pass. Eight new screenshots, including 390px dialogue without overflow. Shore static scenery counts 17,208 triangles / 1,206 instances; not a device performance benchmark. Scripted pilot/invulnerability used for traversal QA; human balance and real-network latency remain unproven.

Scope: Thunder Cliffs and hydra are NOT implemented yet. Arrival still enters the legacy second half and its old boss remains pending replacement. Next: authored Thunder Cliffs terrain/quests, remaining SC-03..05, chained hydra mercy encounter and distinct arena, then Sunspire. Existing larger queue remains open. Private source archive: ../../decision-archive/2026-09-22-shipwreck-shore (169 messages, zero unparsed, reference validation passed).

## [Codex | 2026-09-22] U170 implementation checkpoint
Thunder Cliffs and chained hydra implemented in 2.016.0; completes Storm Coast halves/boss and five Pirate shards. Twelve Abe/Dash voice lines added (236 total). Existing approvals unchanged; not a new canon decision. Detailed scope, tests and limitations in IMPLEMENTATION_THUNDER_CLIFFS_2026-09-22.md and requirements/CONTINUITY.md. Sunspire and Castle remain pending.

## [Codex | 2026-09-23] U171 implementation checkpoint
Palace Courtyard (Sunspire half one) implemented as 2.017.0: two defense approaches, mirror door, Grace/Victor, garden delivery and cosmetic Refuge reward, rooftop parkour, SP-01/02, eighteen VO lines (254 total). Details and browser evidence in IMPLEMENTATION_PALACE_COURTYARD_2026-09-22.md / requirements/CONTINUITY.md. Sky Library, orb and Marble Colossus redesign still pending. No new canon decisions.

## [Codex | 2026-09-23] Sky Library

U173 continuation: Sky Library half two implemented as 2.018.0. Main access alternatives, raised/low routes, Hugh/Simon, shelf/display puzzles, archive defense, SP-03/04/05 and fourteen VO lines. Evidence: IMPLEMENTATION_SKY_LIBRARY_2026-09-23.md. Boss/orb/dragon still pending; no new canon.

## [Codex | 2026-09-23] Marble guardian and orb

U174: campaign Sunspire Marble Colossus arena/mechanics and post-boss orb reveal implemented in 2.019.0. Eight new VO lines, 276 total. Scope/tests/limits: IMPLEMENTATION_MARBLE_ORB_2026-09-23.md. Castle and finale still pending; no final-reveal spoilers introduced.

## [Codex | 2026-09-23] Castle Gates work begins
U175 continues approved MAP-08, LV-01..11, DLG, MP and shard work; no new canon. Grounded plan: IMPLEMENTATION_CASTLE_GATES_2026-09-23.md. Not yet shipped.

## [Codex | 2026-09-23] Castle Gates

U175: Castle Gates half one authored in 2.020.0. MAP-08 first-half infiltration/assault, Roland/Cross dialogue, two shard routes, appearance-only uniform and checkpoint behavior implemented/tested. Sixteen new VO lines, 292 total. See IMPLEMENTATION_CASTLE_GATES_2026-09-23.md. Long Ascent, last three shards, finale remain pending.


## [Codex | 2026-09-23] U176 Long Ascent continuation
Continue the approved Castle half-two scope in CAMPAIGN_EXPANSION_PLAN. Implementation plan: docs/IMPLEMENTATION_LONG_ASCENT_2026-09-23.md. Exact continuation archived in USER_SOURCE_2026-09-23_LONG_ASCENT.md. Final boss/ending remain pending.

## [Codex | 2026-09-23] U177 final encounter batch
Continue STORY-12 through STORY-21 and Castle finale plan. New implementation document records attack/charge defaults and checks. Preserve all unresolved ancestry/cosmology, cutscene-only Blade, and no victory before restoration.


## [Codex | 2026-09-23] Final King and restoration
U177: Castle final boss and restoration ending authored as 2.022.0. STORY finale sequence, single Gate, cutscene-only Blade, retry/skip charge, shared co-op contribution and twelve VO lines implemented. Evidence and playtesting limitations: IMPLEMENTATION_FINAL_KING_2026-09-23.md. Other remaining requirements stay open.


## [Codex | 2026-09-23] U178 return visits
Continue approved hub return adventures and per-save introductions. Grounded plan IMPLEMENTATION_RETURN_VISITS_2026-09-23.md. Source U178 archived. Dragon rider combat remains an explicit pending question, independent work continues.


## [Codex | 2026-09-23] Return visit checkpoint
Implemented the two approved Smith/Quartermaster return hooks, hub campaign news and save-local introductions. Evidence and exact scope: docs/IMPLEMENTATION_RETURN_VISITS_2026-09-23.md. This does not close the remaining companion/dragon or wider equipment/cosmetic queue. No new user design decisions inferred.


## [Codex | 2026-09-23] Dragon rescue work start
Latest continuation asks to continue efficiently. Next scoped work: approved Sunspire nesting rescue and ground companion; plan IMPLEMENTATION_DRAGON_RESCUE_2026-09-23.md. Mounted flight/combat not resolved or marked complete. Exact new message retained in USER_SOURCE_2026-09-23_DRAGON_RESCUE.md.


## [Codex | 2026-09-23] Sunspire dragon rescue checkpoint
U179 continuation implemented as 2.024.0-dragon-rescue: optional nesting route and rescue, ground companion/model/breath and four stable Simon lines. Evidence and limitations: IMPLEMENTATION_DRAGON_RESCUE_2026-09-23.md. COMP-03 riding/limited flight remains OPEN; no answer inferred to mounted-combat question. Original voice text preserved.


## [Codex | 2026-09-23] Home and tracks work start
U180 continues approved queue. Grounded plan: IMPLEMENTATION_HOME_TRAILS_2026-09-23.md. Two remaining return hooks; no new central lore or mounted-combat decision inferred.


## [Codex | 2026-09-23] Home/tracks checkpoint
U180 implemented as 2.025.0-home-trails: optional Thomas keepsake and Beastkeeper rescue/care shelter. Fifteen new voice lines; original dialogue unchanged. Scope, evidence and limits in IMPLEMENTATION_HOME_TRAILS_2026-09-23.md. No new central canon; COMP-03 mount/flight remains open.


## [Codex | 2026-09-23] Party trial work start
U181 continuation archived. Implement existing earned-trial multiplayer identity, personal eligibility and protected completion. Grounded plan IMPLEMENTATION_PARTY_TRIALS_2026-09-23.md. Encounter redesign and Pyromancer kit remain separate.


## [Codex | 2026-09-23] Party trials — 2.026
Implemented shared entry and completion for the seven existing earned class trials. Every participant requires personal Rift access and must gather in the Hall. Guest requests are host-validated; mentor dialogue, enemy progress and teaching sync under a dedicated session identity. Existing party HP scaling applies. Local equipment escrow, duplicate/stale message protection, completion receipts, abandonment, disconnect and existing hardcore wipe semantics are preserved. Starter tutorials remain solo.

Evidence: 34 two-context multiplayer handler checks, seven solo mentor/reward/loadout checks, nine Hall co-op checks, eleven return-adventure co-op checks, hardcore exit, pre-change save preservation, story/Rift/authority/Voice API tests and inline syntax passed. Three staged browser previews; gallery191. Voice Studio remains359 lines; no recorded text changed. Controlled relay is not an internet WebRTC soak test or combat balance certification. Trial arenas, Pyromancer kit, mounts/flight and remaining equipment/cape/trail audit remain open. Exact U181 archived with181 messages,zero parse errors and valid source references.


## [Codex | 2026-09-23] U182 work start
Continue VISUAL-COSMETICS-01 cape/trail overhaul; grounded scope in IMPLEMENTATION_CLOTH_MOTION_2026-09-23.md. Trial kits/scripts remain open. Corrected U181 source heading to the archive validator format; original text unchanged.


## [Codex | 2026-09-23] Cloth and motion cosmetics — 2.027
Implemented VISUAL-COSMETICS-01 cape/trail visual batch. Seven existing capes now use 117-vertex/192-triangle constrained cloth with animated shoulder/hip/leg clearance, garment clearance, woven texture, distinct emblems/hems and class-colored trim. Five trails use bounded actual-movement samples: soft dust, rising embers, frost stars, paired void ribbons and ghost wisps. Trails fade, clear on teleport/scene change, and obey particles-off. Existing cosmetic IDs, unlock rules and saves retained. Appearance now travels through peer presence; separate rigs, mirror and dash pose copies show their cape. Old voxel fallback retained. Standalone cosmetic-preview.html uses the same renderer on six original bodies, eight motions, phone controls, and never reads/writes saves.

Evidence: 48 body/motion checks, seven cape swaps, five trail checks and stop fade; all16 class palettes/capes in the live game mirror; peer packet/rig isolation, invalid IDs, particles-off, teleport and scene clear, cleanup, equipped cosmetic reload and pre-change campaign save all passed. 34 co-op trial regressions passed. Local old/new hub median frame time16.6/16.7ms, p9517.2/17.3ms (90 frames each); added384 rendered triangles in this view includes the reflected cape. Isolated cloth/trail update averaged0.10ms over300 calls. These are local measurements, not low-end hardware certification. Browser screenshots inspected across all body types, selected moving/casting/jump poses, all cape/trail designs. Gallery198; Voice Studio359 unchanged.

Limits: bounded cloth approximation, not full garment/weapon/environment collision. No claim of zero clipping in every weapon/skill pose; weapon fitting remains its own audit. Wider level z-fighting remains open, as do exact earned-trial scripts/Pyromancer and mounting/flight. This batch does not change combat difficulty or settle those designs. U182 archived:182 messages,zero parse errors,valid references in private cloth-motion-verified snapshot. U181 heading corrected for validator without changing its original text.

## [Codex | 2026-09-23] Weapon release motion work started
U183 continues approved equipment animation audit. Grounded scope: docs/IMPLEMENTATION_WEAPON_MOTION_2026-09-23.md. Charge serial restart and dagger release identity/lifecycle are demonstrated code gaps; prior static grip checks remain valid evidence, not proof of every moving pose.

## [Codex | 2026-09-23] Weapon motion validation
EQ-10 / VISUAL-REVIEW-03/04/05 release and co-op motion subset verified for2.028. See implementation report for tests and limits. Existing grip anchors retained; crossbow identity and remaining interaction poses remain open.

## [Codex | 2026-09-23] Crossbow correction started
U184 continuation: replace demonstrated crossbow-as-longbow mismatch with icon-aligned lightweight model and two-hand aiming pose. Scope and validation in IMPLEMENTATION_CROSSBOW_2026-09-23.md; combat rules unchanged.

## [Codex | 2026-09-23] Crossbow verification
Crossbow mismatch corrected in2.029 underEQ-10/VISUAL-REVIEW-03/04.48 crossbow poses,448 existing grip poses, peer/mirror/equip lifecycle, element colors and pre-change save checks passed. See IMPLEMENTATION_CROSSBOW_2026-09-23.md for scope/limits. Global surface/flicker audit remains next; trials/Pyromancer and mounts remain open.

## [Codex | 2026-09-23] U186 — weapon scale direction and music email
Approved for next weapon visual pass: slightly oversized silhouettes for most weapons, bounded by body clearance and secure hand grips. Keep daggers clearly smaller than swords and greatswords much larger; give spellblades a distinct intermediate visual identity. Exact multipliers not locked. Preserve preferred assets, enlarge blade/head portions where possible rather than blindly scaling handles/support anchors. Verify moving, attack, charge and skill poses across supported bodies. Make every elemental weapon visually color-coded. Review potential elemental-system improvements; do not treat this exploratory request as approval to change existing damage/status balance or add affinities.

Current inspected system: Fire/Frost, Poison/Arcane, Holy/Void opposition pairs; matching-element damage0.6, opposing1.5. Existing renderer has element tints; consistency/readability across models remains the audit. Storm/lightning are migration aliases to Arcane, not new active affinities.

Music list emailed to the explicitly requested recipient through Gmail; SENT receipt1a0d0ce62699de5c. Includes all14 recommendations, the six-piece priority batch, current coverage and creation notes. All40 desktop MP3s verified exact and tracked; live music router matches repository after newline normalization. Alternate Waystation Refuge remains unused; edited Wayfarer's Hearth is the hub theme. No runtime changes in this decision-recording turn. Weapon scale pass is queued alongside the existing global surface audit; neither is claimed complete.

## [Codex | 2026-09-23] Weapon presence work started
U187 implements U186. Grounded family-specific geometry pass documented in IMPLEMENTATION_WEAPON_PRESENCE_2026-09-23.md. Hand/support regions and rear pole shafts protected; no combat scaling or element balance changes.

U186/U187 weapon presence implemented in 2.030: family-specific distal sizing, protected grips, six-element visual consistency, mirror tint fix; validation and remaining work in docs/IMPLEMENTATION_WEAPON_PRESENCE_2026-09-23.md. Damage/element balance unchanged.

## [Codex | 2026-09-23] Shared surface audit started
FX-02 continuation: inspected partial overlap in shared ground tiling. Plan and limits: docs/IMPLEMENTATION_SURFACES_2026-09-23.md.

## [Codex | 2026-09-23] U189 playtest priorities
Approved journal/feedback, early pickups, kill quests/respawn pockets/elites, faster progression/shared rarity requirements, terminal dialogue exits and face review. Full reconciled scope and voice audit: requirements/USER_SOURCE_2026-09-23_PLAYTEST.md. Supersedes prior slower class-XP balance.


## [Codex | 2026-09-24] U191 — default NPC speech and continuation
User approves the face detail improvement and requests default device text-to-speech for existing lines without recordings, varied voices and male/female differentiation where available, followed by unfinished approved work in an efficient long session. Approved recordings remain primary; no paid generation or publishing of unapproved takes. Explicit existing speech-off preference remains respected. Plan: shared stable speaker voice selection, delayed voice discovery, safe cancellation/error recovery, settings default-on, approved face detail default-on, browser lifecycle/co-op/save regression; then continue the outstanding surface audit.


## [Codex | 2026-09-24] U192 — progression/combat continuation
User: Go ahead with a long work session. Don’t waste usage
Grounded continuation of U189: initial roster plus two combat tasks per level and Hydra rescue projects one rank10 class by finale under2.4 class XP/raw XP, rank7 by Frostfell. Player progression projects level10 by Frostfell and15 by finale; keep player rate1.5. Increase campaign class award to4/raw XP, retain other modes. Verify through actual gainXp with per-award class switching at10. This budget excludes dynamic quest waves, repeat farming and optional discoveries; not a timed human playthrough.
Found concrete co-op defects: noteKill runs before Bones resurrection, incorrectly advertising a death; guest applying host kill can resurrect its local Bones and loses later kill packets. Guest recreated elite uses its local base XP instead of host kill packet XP. Correct death authority and test both clients. Patrol re-spawns leave every old dead object in G.enemies; prune only retired patrol corpses after the existing fade, keeping authored story enemies.


## [Codex | 2026-09-24] U193 — named elite encounter continuation
Continue U189 optional miniboss requirements: four existing named ground elites get distinct attacks, readable danger shapes, locked aim, recovery windows, existing obstacle/edge checks, host-selected attacks and per-player damage checks. No new main-story, loot or class decisions. Plan: Raid leader directional sweep; Forge captain expanding jumpable ground pulse; Shore raider three aimed lanes with gaps; Tower captain cross-shaped strike with diagonal safe spaces. Existing authored positions/HP/rewards stay. Replace random base role (including exploding role) on these named units so identity is reliable. Verify damage bounds, warning/recovery, co-op state/dedupe, pause/stun/death, terrain support, rendered cues and save compatibility before main. These are implementation choices under approved miniboss scope, not newly attributed user decisions.


## [Codex | 2026-09-25] U195 — co-op combat visibility
User explicitly requests visible teammate skills, all weapon attacks and projectiles. Inspection: presence already carries body/cast poses, but cfx only relays basic projectile arrays and shockwaves. New combatArt identity effects are never relayed; persistent defense presentation only reads the local player. Implement bounded visual-only effect transfer, persistent teammate defenses, retained projectile styles, shockwave height/timing, scene isolation and duplicate suppression. Never execute remote SKILL_FX or duplicate combat damage. Verify all configured skill profiles, basic/charge weapon families, body poses, relay/echo and scene changes in real browsers; preserve saves.


## [Codex | 2026-09-25] U196 — party travel and navigation
Approved interruptible held teleport, teammate cycling and distant-party hint; gold main-objective arrows and cyan friend arrows; Mac movement input investigation. Exact source: requirements/USER_SOURCE_2026-09-25_PARTY_NAV.md. Grounded plan: IMPLEMENTATION_PARTY_NAV_2026-09-25.md. Teleport uses T for three seconds, Y cycles; both rebindable. Same scene only, no PvP/ship/finale scene skips; supported landing; movement/hits/release/menu/focus loss interrupt. Independent saved arrow toggles. Keyboard code fallback and held-key focus cleanup preserve existing bindings; exact Mac symptom not reproduced on the development PC.


## [Codex | 2026-09-25] U197-U198 — selected co-op saves, hub services, Brave input
Exact source: docs/requirements/USER_SOURCE_2026-09-25_PARTY_SAVES.md. Host and Join must offer saved characters and enter directly with that character's level, class rank and equipment. Hub quests must not block services; Beastkeeper purchases require the Black Woods two-animal rescue. Friend uses Brave on Mac; A/S/D still fail in open space. No permission to reset saves. Private archive contains 198 user messages with zero unparsed records and valid source references.

Implemented 2.038.0-party-saves: select save slot/mode before opening transport; slot changes reload safely because storage prefixes are boot constants. Host resumes selected checkpoint or hub; guest loads its own character before handshake. Hub story interaction routes to service landing, with separate return-quest choice and direct service access during introductions. Pet purchase gate checks completed rescue; rescue eligibility no longer requires an existing pet. Keyboard handlers run in window capture, leaving editor/menu/text input ownership intact; closing overlays clears lingering form focus; digital movement overrides analog on the same axis; blur clears axes. Key Bindings includes a live received-key/action diagnostic.

Validation: real Chromium save-picker host/join with controlled transport callbacks preserved distinct levels31/17, ranks9/7, gold1234 and other slot. Five hub service routes, rescue availability without pets, locked/unlocked purchases, W/A/S/D under a swallowing document handler, opposing analog input, blur and key diagnostic passed. Pre-change save preserved checkpoint/clue, pets, class rank, gold, hub introduction, return quests and disabled speech. Syntax/diff checks pass. Exact Brave/Mac failure was not reproduced; these are input robustness fixes plus a diagnostic, requiring the friend's device confirmation. No live saves/recordings modified.


## [Codex | 2026-09-26] Puzzle variety and journal steering
User: “I will say that a lot of puzzles were quite boring and all the same. Wish there was more variety and ingenuity. Also a lot of clues were hard to find in the journal after collecting still. Wasn’t intuitive”
Approved correction: replace repetitive puzzle interactions with varied environmental mechanics; prioritize discovered relevant clues and make every found regional clue searchable. Current batch starts with a physical timed machine shutdown in Iron Halls rather than another three-button memorization sequence. Other puzzle redesigns remain queued; do not claim campaign-wide variety is complete. Preserve quest outcomes, secret ownership, co-op authority and saves.

## [Codex | 2026-09-26] Enemy identity, grinding and equipment impact — pending implementation

Source: [verbatim user messages](requirements/USER_SOURCE_2026-09-26_ENEMY_GEAR.md), ENEMY-GEAR-01 and TRACKING-01/02. This supplements the combat/parkour/opening-story direction recorded in CONTINUITY; does not mark any gameplay work shipped.

| ID | Decision | Requirement / acceptance condition |
|---|---|---|
| COMBAT-IDENTITY-01 | A | Enemies need substantial size, bulk, color, shape and anatomy variation; avoid uniformly small toy-soldier humanoids. Entirely distinct designs permitted within existing art/performance constraints. |
| COMBAT-IDENTITY-02 | A | Research successful enemy rosters and adapt proven visual/behavior/encounter principles before the redesign. Prior puzzle research alone does not fulfill this enemy-research request. |
| COMBAT-GRIND-01 | A | Grinding must be enjoyable in itself and reward character XP, class XP and loot; combine this with previously requested area/type-specific defeat quests and capped respawning populations. |
| GEAR-IDENTITY-01 | A | Develop behavior-changing equipment bonuses with tradeoffs across armor, amulets, rings and weapons, beyond ordinary stat affinities. Airborne damage is a user example, not a locked item or numeric effect. |
| GEAR-IMPACT-01 | A | Audit equipment contribution relative to player/class scaling; ordinary weapon and armor upgrades should feel consequential and rewarding. Exotic effects alone do not fulfill this. Exact formulas remain to be designed and tested. |
| GOV-TRACKING-20260926 | A | Preserve every update idea, correction and decision in project records. Separate verbatim user source, approved direction, exploratory ideas, assistant proposals, implementation and verified completion. |

Related decisions: friend keyboard issue resolved by user confirmation; SFX work held for user. Element secondary-effect mapping remains exploratory. Assistant enemy roster, six-card intro, exotic set names and exact mechanics are suggestions, not approved specifications. Three requested image prompts were delivered; user questioned the combat-scene choice, so it must not be treated as a required art deliverable.

## [Codex | 2026-09-27] Character creation usability

Approved: larger full character preview; unmistakable naming; repair eye color; clearer class playstyle explanations; show actual starting weapons. Implementation evidence: [creator report](IMPLEMENTATION_CHARACTER_CREATOR_2026-09-27.md). Existing model replacement remains tabled; visual references are exploratory, not approved production designs.

## [Codex | 2026-09-27] Immediate new-player experience improvements

User: What else can we improve for a new players experience? Make some clear improvements now. Implemented focused instructions/help and class-choice confirmation; evidence: IMPLEMENTATION_FIRST_STEPS_2026-09-27.md. Full natural-route first-session playtest and illustrated opening remain unfinished.


## [Codex | 2026-09-27] Supplied opening illustrations
User: “Here are the 5 pngs for opening scene”. Five supplied files are JPEGs; preserve originals and integrate in provided order. Manual readable story cards, no late-game spoilers; canonical Ian death of old age and Briar defense. Runtime art direction otherwise remains undecided.

## [Codex | 2026-09-27] Approved Briar refinement pass
User approved combat/exploration improvements while away: distinct enemy roles, area-specific capped reinforcement hunt, meaningful safe-retry jumps, clear interaction results, nearby clue retrieval, and local canon cleanup. Grounded plan: refine existing western farm enemies/patrol system instead of adding duplicate quests; reuse existing telegraphs and raid elite; strengthen store-entry and orchard traversal; include Briar puzzle notes in clue lookup. Preserve larger art/element decisions as pending.

## [Codex | 2026-09-27] Remaining campaign refinement authorized
User: “Go ahead and make this improvement pass on the rest of the levels. Do a long work session don’t waste usage”. Extend Briar’s combat, traversal, interaction feedback and clue-access refinement across the remaining campaign halves. Preserve established art, finite story guards, saves and boss objectives; custom SFX remains deferred.
Grounded plan: replace generic kill counting with geographically authored hunt groups; preserve combat.* IDs/rewards; use reserved groups where every original enemy is a quest guard; prevent reinforcement discovery/spawns across tower storeys; expand discovered-only clue lookup; distinguish puzzle counters from picked-up items; strengthen selected existing optional traversal paths and verify existing specialized routes.

## [Codex | 2026-09-27] Puzzle overhaul and more parkour
User: “Keep going with the puzzle overhaul. And you could probably add more parkour”. Grounded batch: replace Ice Caves' main sequence with water depth/freezing/drain state; replace the optional side sequence with visible inlet/spill/chiller routing; shared-gear library shelf controls with a reset, visible target marks and a longer optional jumping crossing; two real gaps with catch ledges on Long Ascent's broken flight. Preserve completed open flags, existing reward IDs, main-story gates, host authority and recorded dialogue IDs. Required tower jumps use one ordinary jump; optional library route is harder.

## [Codex | 2026-09-27] Continue puzzle and parkour overhaul
User: “Continue” after the 2.045 puzzle batch. Grounded next batch: retain the Dungeons main rescue lift and its safety bank; replace the duplicate optional lower total-of-eight lock with a visible two-sided balance beam using the existing 2/3/5 weights. Each control cycles its weight through rack/left/right; all weights must be hanging with equal loads. Preserve kd.deep.open and RK-03, migrate discovered clue text, leave recorded dialogue unchanged. Raise the existing optional drain route and add three stepping-stone stretches; keep scratch navigation, RK-05 and the dry store reward, with safe water recovery. Verify single jumps, main rescue, co-op and saves.

## [Codex | 2026-09-27] Sunspire relay and roof continuation
User: “Keep on” after dungeon puzzle batch. Grounded plan: change courtyard mirror presentation from independent receivers to one spatial sunbeam relay with three real reflection points and a final door receiver; retain mask/open flags and existing two-position controls, but draw only reached mirrors as lit and replace weight feedback with light-path feedback. Expand optional roof ascent with single-jump rising stones and catch ledges. Preserve main route, NPC recordings, solved saves and SP-01.

## [Codex | 2026-09-27] Emberdeep physical cooling and traversal
User approved the proposed Emberdeep machinery/puzzle/parkour pass. Grounded scope after inspection: retain Iron Halls pressure/timed hammer shutdown; enhance Great Furnace staged cooling with actual declining heat, water/steam/gauge feedback and a guard controlling channel access. Drain must wait for the safe heat band, validated by host and replicated to guests. Preserve current shape order/recorded Martin directions and solved flags. Add two modest gaps to cooled crossing with catch/recovery, and rising jumps/catch ledges on optional upper pressure path. Preserve workers, Sunspire papers, ED shard IDs and main-story gates.

## [Codex | 2026-09-27] Storm Coast traversal and machinery
User approved Storm Coast next. Inspected existing boat repair/crossing, counterweight hatch, cliff lift/race/wind route and merciful Hydra. Scope: visible cargo/beam response and a lowered hatch-access ramp using existing solved flag; broken wreck decking; required upper-cliff gaps and narrower optional wind stepping stones with catch ledges; raised Hydra flank jumping route above low sweep. Preserve story, recordings, class shards, boat minigame and restrained-animal outcome. Validate single-jump routes, recovery, co-op and saves. Tide sequence is unchanged in this batch.

## [Codex | 2026-09-27] Duskmoor traversal continuation
User: Continue after Storm Coast. Grounded batch: preserve disguise challenge/finite assault and finale. Add second exposed upper spiral stretch with two single-jump gaps/catches; optional memorial shard stepping route; improve existing bridge catch and vault wheel physical feedback using current flags/settings and no new recorded lines. Preserve solved flags and shard IDs. Verify routes, story branches, co-op and saves.

## [Codex | 2026-09-27] Campaign audit and difficulty steering
User approved campaign-wide testing and added: "my guess is that the difficultyl is slightly too easy right now." Diagnostic pass found ordinary enemy damage unchanged across regions while HP scales; 61 navigation transitions and 15 half-level movement/attack probes pass. No balance changes yet. Exact limits, repetition candidates and proposed controlled difficulty experiment: docs/CAMPAIGN_AUDIT_2026-09-27.md. Full natural fresh-save playthrough remains outstanding.

## [Codex | 2026-09-27] Approved progression and co-op rebalance
User authorizes logical progression rebalance and co-op enemy HP below 2x for two players. Inspection: existing +60% HP per ally applies only at spawn. Plan: retain 1/1.6/2.2/2.8 curve, reconcile existing campaign enemies on host when party size changes, preserve HP fraction and special boss base HP. Regular campaign half-level enemy damage +10% per region, +3% second half outside Briar; no extra enemy HP or boss damage scaling. Preserve beginner trials/PvP/side-mode tuning and existing difficulty presets. Verify late join/leave/no compounding, boss base HP, damage curve and saves.


## [Codex | 2026-09-27] Tutorial completion persistence
User reports completed starter tutorial reopens class selection after returning to title/reloading. Inspection: title resets MODE=null; direct New Game -> openCharCreate never loads a mode, so persist skips character storage. Plan: initialize Normal save before character creation when no mode is active; preserve selected name/appearance and completed trial flags/loadout; ensure skipping first practice also establishes hero snapshot. Verify actual new-character UI, complete/skip, title/reload and separate slots; do not use global tutDone as completion evidence.


## [Codex | 2026-09-27] Pause-menu multiplayer access
User requests multiplayer from the in-game Esc pause menu. Grounded plan: add a Multiplayer entry, preserve the existing host/join save selection, carry a contextual Back action through lobby and save picker, and show current-room code/leave controls when connected. Opening/backing out must retain current world and checkpoint.


## [Codex | 2026-09-27] Use active save for in-game multiplayer
User clarifies that multiplayer opened inside a save should not ask for a save again. Supersedes prior pause-picker requirement. Plan: distinguish pause entry via its existing Back callback, save using normal checkpoint rules, automatically pass current SLOT/MODE to the existing connection flow. Title-screen multiplayer retains picker. Do not connect an unfinished starter with no saved hero; explain completing/skipping practice.


## [Codex | 2026-09-27] New character slot navigation
User reports Create for another character reloads to title. Inspection: slot Create and Play both call selectSlot, which reloads without a follow-up action. Plan: carry a one-shot create intent for an empty selected slot, start opening/creation after reload, immediately create for current empty slot, route occupied Play through continueSlot. Guard existing saves against creation and keep deletion behavior unchanged. Verify browser slot-switch creation, saved-slot resume and prior-save preservation.


## [Codex | 2026-09-27] Save/multiplayer regression audit
User reports deletion failed and requests rigorous audit after disrupted friend playtest. Reproduced: active slot deletion removes mode file but unload rewrites global achievements; slotSummary treats achievements as character, leaving phantom occupied slot. Plan: per-slot generation invalidates stale writers (including other tabs), blank global record prevents legacy resurrection, slot occupancy based on real save data, checked deletion errors. Audit create/complete/skip/reload, three slots, active/inactive/cancel deletion, stale writers, legacy imports, host/join selection, success/failure/retry/cancel and controlled two-browser room transitions. Inspect/fix additional evidenced defects; distinguish simulated transport from real remote network testing.


## [Codex | 2026-09-28] Briar combat revamp approved
User: "ok lets revamp briar now then. i can playtest when u done". Scope: both Briar campaign halves. Inspection finds existing hunting tasks, replenishing camps, farm raid leader and authored Brute; ordinary soldiers still share basic AI. Implement three readable ordinary troop roles (committed runner lunge, slower guard sweep, aimed ground hex), consistent respawns and host-owned co-op attack snapshots. Preserve quest/save IDs, current art direction, finite story guards, beasts, terrain, parkour, and boss encounter. Keep introductory warnings generous and punish through avoidable attacks rather than increased health. No custom SFX work. Verify actual browser combat, dodge geometry, camp replenishment, co-op synchronization and pre-change save.


## [Codex | 2026-09-28] Journal and loot overlap
User reports journal notes overlap item-drop UI and requests repositioning. Inspection: both occupy left side around 175px/31% height. Plan: place journal beside visible loot on wide screens; defer journal display without consuming reading time on narrow screens. Preserve all notes and loot actions. Verify simultaneous panels at desktop/laptop/mobile sizes.


## [Codex | 2026-09-28] Briar obsolete portal and solid props
User requests removal of leftover purple portal in Briar first half and collision on solid objects. Inspection confirms legacy G.secret thornwood portal survives new opening builder, and authored nocol crates/fences/posts/trunks bypass old large-mass auto collision. Plan: clear only Briar legacy secret/trigger; preserve Rift Hall/shards. Add final Briar solid-prop pass for ground-level wooden/stone boxes and fences, excluding vegetation, terrain banks and overhead details; retain existing colliders where already present. Verify physical blocking and authored access routes in browser. Broader campaign collision audit remains separate from this focused Briar fix.


## [Codex | 2026-09-28] Bag hierarchy and companion framing
User requests two top-level bag categories: Weapons and Armor (including rings/amulets); Weapons has Physical, Ranged, Magical rather than individual weapon types. Character previews should zoom out to show the pet. Plan: nested collapsed groups using existing weapCat family classification, retain armor slot subgroups, preserve expansion on equip/sell/sort. Pull back shared bag/inspect portrait camera and center framing on hero plus companion. Verify grouping and item actions in browser.


## [Codex | 2026-09-28] Hub quest exclamation indicators
User requests yellow exclamation indicators when hub NPC questlines become available. Existing labels use a small diamond and require a known service dialogue, hiding Thomas requests. Plan: dedicated yellow ! above nameplates for new/ready return quests, independent of service dialogue; show these farther across plaza. Keep introduction/news indicators and shop access unchanged; accepted/completed quests clear quest marker.


## [Codex | 2026-09-28] First tutorial death retry
User requests that a new player dying in their first tutorial retries and respawns without choosing a class again. Plan: dedicated first starter-trial death screen with Retry tutorial; respawn at its start with restored health and mana, keeping chosen class and tutorial progress. No character wipe during this onboarding, including challenge-mode onboarding; later campaign/challenge deaths unchanged.


## [Codex | 2026-09-28] Remove tutorial Treasure Sprint portal
User requests no Treasure Sprint portal in tutorial trials. Generator currently adds bonus portals at shared stage indices even during beginner trials. Guard this generation with !inBeginnerTrial(); keep normal exits and hub sprint.


## [Codex | 2026-09-28] Guided tutorial and local minimap
User requests comprehensive action-gated onboarding: movement, jump, dash, first skill, enemy danger, six kills then exploration for exit; HUD health/mana, quest tracker, character level versus class rank; small circular minimap. Plan: paused bite-size lessons with actual bound control prompts and brief action practice, highlighted HUD explanations, first-skill follow-up after unlock, skip-guide option, and north-up local terrain/enemy/open-exit radar. No hidden secret markers. Keep existing trial difficulty and six-kill goal.


## [Codex | 2026-09-28] Held jump lesson clarification
User specifically requests press-and-hold jump instruction. Guided jump practice requires at least 0.3 seconds held; a tap demonstrates a short jump but does not complete the lesson.


## [Codex | 2026-09-28] Compact first Rift Shard notice
User says first-shard explanation lasts too long and blocks the character. Replace centered 18-second card with a compact side notice lasting 6 real-time seconds, brief essentials and bound Journal key. Full existing journal explanation retained; narrow screens use a short lower strip.


## [Codex | 2026-09-28] Co-op name and health overlap
User reports friend names blocking health bars. Found duplicate friend navigation caption near the existing overhead nameplate, plus unscaled peer text/bar offsets. Suppress navigation marker when peer is inside the view, retain edge guidance, and give name/class/HP/ping distinct DPR-scaled rows.


## [Codex | 2026-09-28] Heading-up minimap
User requests minimap follow player facing rather than north-up. Rotate terrain/enemies/exit together around a fixed upward player arrow, smoothly follow shortest-angle turns, and move the N compass marker around the rim. Update tutorial wording.


## [Codex | 2026-09-28] Menu organization and bag consistency
User requests Records as a dropdown within Achievements and removal of pause Records tile; Settings logically grouped; icons on Weapons/Armor and Physical/Ranged/Magical; all armor/jewelry categories visible even at zero items. Plan: reusable records content in a details section, organized settings accordions retaining selected section through toggles, existing icon assets and all GEARSLOTS populated.


## [Codex | 2026-09-28] Hub entrance cleanup
User requests remove Postings, relocate Sparring Room to its former place, and move Rift Hall to an uncluttered southwest position near Abyssal Descent. Plan: remove board interaction/render record, move sparring fixture to (610,245) and its fallback pavilion/dummy consistently; place Rift Hall at (-610,710) with aligned pillars and clear approach, away from Stylist sign. Preserve all destination functionality.


## [Codex | 2026-09-28] Pause grid and class appearance requirements
User specifies four top buttons: Gear, Bag, Classes, Achievements; four bottom buttons: Settings, Multiplayer, Quit to Hub, Title Screen. Remove pause Skins access; Stylist remains appearance entry. Earlier approved class appearance overhaul remains pending: default/rank-5/rank-10 variants for every class, increasing visual richness, cosmetic-only, customize only equipped class, remember each class selection. This hub/menu cleanup does not claim the rank palettes are implemented.


## [Codex | 2026-09-28] Prominent NPC services
User requests larger main hub service buttons with matching icons. Apply shared prominent service button to landing and in-conversation shortcut for all five service NPCs, using the actual service label; preserve quests and service gates. Verify size, icons and click behavior in browser.


## [Codex | 2026-09-28] Moving attack legs and shared emotes
User reports bowed/glitched legs while moving and attacking; requests M mouse-direction wheel of 4–5 universal emotes visible in co-op. Grounded plan: include locomotion parent bones in lower-body overlay; add Wave/Point/Cheer/Bow/Dance wheel, cancel on action/damage, synchronize validated visual-only state through existing motion packets. Test browser input, rig transforms, peer snapshots and saves.


## [Codex | 2026-09-28] Crystal Waystone centerpiece
User requests a much larger, intricate, epic and ethereal hub Waystone resembling a sorcerer’s transportation crystal. Plan: replace the tiny octahedron/old pillar with a faceted floating central crystal, smaller satellite crystals, luminous etched rings and restrained particles over an ornate stone-and-gold base. Preserve its interaction, healing/banking/travel and clear approach; retain reduced-motion and low-quality support.


## [Codex | 2026-09-28] Isolated inventory portrait
User reports lag, moving world character and NPC contamination in bag preview. Requests independent still equipped hero/pet, companion behind and to side, centered hero, wider equipment area. Plan: replace main-canvas capture/readback with dedicated on-demand renderer and cloned idle rig; independent companion clone; deterministic staging and resource cleanup. Expand equipment column and verify no world/NPC content, pose stability, drag and saves.


## [Codex | 2026-09-28] Persistent walkable surfaces and facade flicker
User reports vertical house-side flicker, first mimic terrace flicker, and Black Woods canopy platforms disappearing underfoot; requests global fix. Inspection: Outskirts cutaway double-counts plat y0+h and uses XZ-only rays, unlike other region renderers. Plan: shared height-aware camera-to-torso AABB occlusion with top-under-feet immunity, used by all regional/voxel cutaways; separate coplanar trim/base and roof layers; browser sweep actual campaign surfaces, explicit canopy support and occluding wall positive controls, geometry audit and saves.

## [Codex | 2026-09-28] Class choice clarity and balance audit
User requests rigorous audit of all class skills/passive choices: remove unexplained named resources such as Momentum; retain understandable stacking bonuses with explicit trigger, amount, cap and duration; correct unequal choices and avoid hidden penalties. Specific report: Warrior rank 7 Bloodlust is unclear versus Tactical Guard. Grounded plan: inventory live class definitions and effect handlers, reconcile text with mechanics, simplify obsolete resource-dependent passives, rebalance punitive or ineffective options, preserve save IDs, verify representative runtime effects plus all-class choice integrity in browser and old-save regression. Numeric balance remains subject to playtesting.

## [Codex | 2026-09-28] Functional class audit includes healing and PvP
User explicitly adds runtime verification of every class choice, especially healing/lifesteal, and consistent enemy/player targeting in PvP with sensible PvP limits. Inspection found projectile sources bypassing class and lifesteal hooks, PvP early-return bypassing attacker passives, and incoming PvP subtracting HP directly without shields/defensive passives. Extend audit to shared damage handling, confirmed-hit lifesteal, healing triggers, and multiplayer damage/receipt tests.

## [Codex | 2026-09-28] Automatic ordered Rift Hall
User requests portals in campaign order counterclockwise, Briar Town first at entrance; five matching shards automatically open the portal. Keeper is optional lore/information only. Preserve saved-shard rules and Necromancer ending prerequisite. Plan: share frame coordinates across interaction/collision/art; derive access from saved sets; remove assembly action.

## [Codex | 2026-09-28] Safe Ninja Unseen landing
User requires Unseen Strike never teleport off-map and always land on solid ground. Plan: validate footprint, bounds, height and blocking geometry; try nearby rear positions; keep original position when none is safe.

## [Codex | 2026-09-28] No trial bosses
User requires tutorials and class trials never spawn bosses. Plan: strip inherited boss/miniboss stage type in trial generation; substitute regular enemy at shared spawn boundary for boss archetypes. Verify all trials retain sufficient kill targets and campaign boss spawning survives.

## [Codex | 2026-09-28] Guided hub tour and less reading
User requests mandatory first-visit hub camera tour with always-available skip, overhead overview followed by each shop/NPC/portal/interactable; minimal text explaining purpose and when useful. Also requests concise dialogue throughout game, fewer cumbersome options, reduced reading fatigue while preserving lore and mechanics. Plan: actual hub-position tour, completion/skip persistence and replay, instant dialogue visibility, services first, editorial shortening without changing effects or puzzle solutions.

## [Codex | 2026-09-28] Player-level stat allocation
User wants additional player-level stat points for meaningful customization, balanced to avoid overpowering or lengthy interruptions. Interpreted “too many” as “not too many” from explicit stated intent. Proposed, not yet tuned: one point per character level using proposed Health/Attack/Defense/Speed/Mana choices; allow spending later and rebalance automatic growth instead of stacking extra power. Preserve as queued work while completing active hub/dialogue task.

## [Codex | 2026-09-28] Controller setup
User: "could we also add controller compatability to the settings for pc player who perfer contrller tyo play. Make it an easy to setup and universally adaptable controller mapping for both ps and Xbox controllers. It should be easy for a controller player to rebind buttons if needed. Feel free to copy another successful game around this setup or do any research online you need to do it right the first time."
Plan: extend existing standard Gamepad API controls with persistent button rebinding, automatic/manual labels, stick/deadzone settings and live diagnostics. Release owned inputs on disconnect. Add controller menu navigation. Browser simulation plus pre-change save verification; physical device compatibility remains hardware-dependent.

## [Codex | 2026-09-28] Pyromancer and queued character customization
User: "Have you designed and added in pyromancer yet? If not please do so And then after that begin working on the proposed updates we recently discussed that you created. A framework for but haven’t implemented yet. DOA long work session and don’t waste usage"
Implementation plan: complete reserved Emberdeep Pyromancer as Magic/Ranged class with eight skill alternatives, eight passive alternatives, rank-10 bonus, concise descriptions, existing model with warm class palette, mentor and boss-free earned trial. Use shared combat paths for PvP/co-op. No named heat resource. These are implementation choices under this request, not previously approved kit numbers. Then implement proposed five-stat character creation allocation, class foundations and one spend-later point per player level, with bounded bonuses and save-safe state. Keep SFX generation deferred. Preserve unrelated queued work.

## [Codex | 2026-09-28] Pyromancer and character stats — 2.081.0
Implemented Pyromancer as Emberdeep's earned magic/ranged class: five shards open its Rift Hall trial, a dedicated mentor teaches it, eight skill alternatives and eight passive alternatives progress through rank 10. Warm class palette, Wizard model, fire staff, icons and shared combat effects are wired. Fixed modern Rift Hall trial-region routing. Boss-free trial and unlock flow verified.
Character creation now offers ten equal-budget points with class-biased dice rolls across Health, Attack, Defense, Speed and Mana. One additional point per player level, 20 per stat/100 total; Bag → Character Stats spends points, Drillmaster reassigns them freely. Starter foundations follow equipped class. Adjusted future automatic growth to leave room for allocation; existing saves retain earned raw stats and receive their level's unspent budget. No automatic new lifesteal. Snapshot/trial/class-switch persistence verified; campaign checkpoint rollback remains intentional.
Validation: 136 skill handlers, 11 boss-free trials, 18 Pyromancer effects checks, confirmed PvP reward and duplicate-receipt checks, 307 stat assertions, actual creation/spend/reload/class-swap flow, pre-change save regression, story/state/voice tests, JS syntax and diff checks. Desktop and 390px menus inspected. Physical multiplayer soak and natural campaign balance remain playtest work. This completes these two queued systems, not the entire historic backlog.

## [Codex | 2026-09-28] Tutorial and Waystation revision request
User decisions: combine WASD into one lesson; pause only for basic movement/jump/attack/dodge until input, not bag/journal informational lessons; prevent enemies creeping closer between practice pauses; move text above the center; recognize mouse attack/dodge; place HUD explanations beside their target with an arrow; E continues and Q skips. Reach class rank 2 after the first three tutorial enemies so the remaining three teach Skill 1. Simplify skill confirmation, keyboard E confirm/Q cancel. Improve the foggy overview; camera previews must face readable fronts. Sparring entrance must align with adjacent Beastkeeper/Mirror. Explain Descent as gold/XP/items grinding and Endless Dungeons as a separate challenge. Rebuild the tangled/backward Rift Hall entrance with one sign. Explain campaign entrances as a group, pointing to Briar as the first main adventure, without individual level spoilers. Upgrade every hub station, color and detail; give Quartermaster and Drillmaster distinct furnishings; display actual sold companion models in Beastkeeper pens. Remove duplicate floating name/role tags while retaining quest availability; put orange service text next to the interaction prompt and raise prompts above heads (especially Drillmaster, Stylist, Smith, Quartermaster).
Grounded plan: replace guided tutorial pacing/input state machine, freeze hostile AI during core practice, streamline choice confirmation inline, guarantee starter trial class training after kill three. Use shared station-facing metadata for art, colliders and camera; remove duplicate Rift Hall generic stall; brighten hub fog/light and add distinct station props/companion displays. Verify inputs, progression, camera stops, approaches and old saves in browser. Broader backlog remains preserved.

## [Codex | 2026-09-28] Tutorial pacing and Waystation presentation — 2.082.0
Replaced 18 lessons with one WASD movement lesson, jump, mouse/keyboard attack and dodge practice, and concise non-blocking information tips. Hostile AI remains frozen continuously during core practice; only core input waits pause the world. HUD callouts move near their highlighted target and draw an arrow. E continues informational pages, Q skips; bag/journal work normally. Mouse controls are recognized through game-surface overlays. Pointer aiming resumes during non-blocking tips. Starter trial XP is held below rank 2 until kill three, then grants the remaining class XP; repeat/high-rank characters retain progress. Inline skill selection keeps both choices visible with E confirm/Q cancel and an accidental-click guard. Shortened initial and skill-unlocked explanations.
Hub tour: 17 stops instead of 25, one spoiler-free campaign stop points to Briar Town. Explicit station front-facing cameras, brighter/distant fog, narrow-screen framing, E/Q tour navigation. Descent explains gold/XP/items; Endless Dungeons explains separate challenge mode. Sparring art/colliders/approach now align with adjacent shops. Removed duplicate Rift Hall generic stall and built one signed animated violet entrance. Removed redundant floating name/role tags; retained quest exclamations, raised interaction prompts and added orange service text. Richer station canopy colors, trim, distinct supply counter and training weapon rack/map table, Stylist fabrics, actual Shepherd/Cinder display pens, greener garden canopies/flowers and decorated activity arches. Shared companion models are reused and display resources disposed on leaving.
Verified: browser keyboard/mouse tutorial actions, no hostile movement during practice, informational game-time progression, E/Q, third-kill rank 2, inline choice cancel/confirm, visible front views, 390px framing, clear authored hub approaches, old-save currency/class/pets/clue/checkpoint preservation, 11 boss-free trials, 136 skill handlers, story state/authority, syntax and diff checks. Expected local voice API 404s only. No physical controller or internet party soak in this pass; combat balance remains playtest-driven. User owns SFX work.

## [Codex | 2026-09-28] Four-step character creation and white-screen report
User: starting stats must be prominent, not an optional dropdown. Latest preferred flow is one full-screen task at a time: class, face/eyes (restore mouth choices and add eyebrow choices), starting stats, then name and start the selected class tutorial. Persistent side preview reflects choices and displays chosen name. Large orange Next, Back to previous steps, preserve edits; blank name becomes Nameless. Reported entirely white screen while taking damage on new character load; follow-up says it did not recur and HUD visibility uncertain.
Plan: implement a four-step creator with a single persistent preview canvas, explicit teardown on exit, saved fitted mouth/brow options and visible stat allocation. Investigate preview WebGL context churn and loading/graphics safety. Current loader resumes combat after 12 seconds even when not ready; replace with a protected retry state. Do not claim the intermittent incident's cause without evidence.


## [Codex | 2026-09-28] Four-step creator and graphics recovery — 2.083.0
Character creation now presents Class, Face, Starting Stats, then Name in separate steps with persistent side preview, prominent orange Next/start, Back preserving edits, and blank name Nameless. Added saved mouth and eyebrow choices; preview reflects eyes/face immediately. Stats are mandatory to view but optional to change; existing allocation rules retained.
Reproduced old creator WebGL exhaustion after 25 eye changes (11 context-limit warnings, main context lost). Reuses one preview canvas and renderer per session and explicitly disposes/releases it on exit. Main graphics-context loss now stops simulation and rendering and presents reload recovery; loading no longer resumes combat after an arbitrary 12 seconds before world readiness. This fixes a reproduced failure consistent with the white-screen report, not proof of the user's exact intermittent cause.
Verified in browser: 25 eye changes without loss, canvas identity, Back/name retention, Nameless tutorial start, mouth/brow persistence across reload, stat creation/spend/reload/class swap, injected main context loss freezes HP and game time, pre-change campaign save retains pets/class/currency/clue/checkpoint. Desktop and 390px layouts inspected, short-screen Next remains visible; syntax and diff checks passed. Local voice API 404s expected. Physical device/remote co-op soak not performed.


## [Codex | 2026-09-28] Rank-earned class skins — approved expansion
Implement all classes with default/rank-5/rank-10 cosmetic appearances through Stylist only, per-class saved selection. User approves varied colors beyond base hues while retaining class distinction and requests unique modeled/animated embellishments, especially rank 10 (galaxy Mage with stellar orbit is explicitly welcomed). Avoid repeating overhead halos across classes. Rank-10-all cheat must naturally unlock all appearances. No combat benefits. Grounded plan: separate appearance catalog/state from legacy stat-bearing skins; shared palette/attachment renderer for player, peers and previews; rank-derived unlocks; persistent per-save selections. Preserve default class looks, gear, equipped capes, disguise and saves.


## [Codex | 2026-09-28] Rank-earned class appearances — 2.084.0
Implemented 17 classes x default/rank-5/rank-10 (51 appearances, 34 new palettes/detail sets). Stylist Wardrobe owns Class appearances; removed remaining title/legacy-pause skin entry points. Preview locked looks, rotate model, equip only at required class rank; selected tier stored per class per save. Unlocks derive from current class rank, including rank-10-all cheat; no new combat modifiers and no changes to legacy saved stat-bearing skin state.
Catalog/design details: CLASS_APPEARANCES_2026-09-28.md. Distinct colors and modeled details include galaxy Mage halo/stars, Warrior crest/plates, Ranger feathers, Paladin gold sunbursts, Chronomancer animated clock/gears, Pyromancer ember vents/flames, Pirate compass chains and class-specific bone/horn/cloth ornaments. Bounded geometry (48–1,259 additional triangles for earned variants), no dynamic lights. Reduced motion freezes ornament animation. Local, peer, mirror and cloned bag appearance use equipped details; castle disguise suppresses them. Co-op packets validate and relay cosmetic tier.
Browser verified all 51 previews, zero context loss, all 17 selected tiers reload, rank4/5/10 gates, unchanged player stats, actual local application, validated peer packet round trip and rendered peer ornaments. Pre-change save preserved class/pets/currency/clue/checkpoint; desktop and 390px layouts inspected; JS syntax and diff checks passed. Fixed preview teardown ownership so an old modal observer cannot lose the new modal's WebGL context. Full per-class motion/cape clipping and real-network device performance remain playtest work; do not claim exhaustive animation clearance.


## [Codex | 2026-09-28] Default binding audit
User requests resolving concerning overlaps and making Tab/Left Shift useful for frequent actions. Grounded plan: Tab/B Bag, Left Shift/right-click dodge, V auto-loot cycle, remappable M emotes; retain E/F/R/Q/1-4/G/T/Y/N/L. Preserve custom bindings; migrate only recognized old defaults when destination free, fill new actions without stealing keys. Fix duplicate-producing per-action reset, context guards, rebind capture versus emote wheel, and keyboard/mouse hold overlap. Tab retains menu focus navigation; E/Q tutorial shortcuts remain contextual.


## [Codex | 2026-09-28] Default controls audit — 2.085.0
Defaults: Left Shift/right-click dodge; Tab/B bag; V auto-loot cycle; M remappable emotes. WASD/arrows, Space, left-click/J attack, 1–4 skills, E interact, F equip drop/R bag drop/Q sell drop, N journal, G ping, T teleport/Y friend selection, L auto-fight unchanged. Menu Tab still navigates focus; Escape and editor/browser function keys reserved. Recognized old defaults migrate only when destination keys are free; custom assignments are preserved and new actions take only free keys. Per-action reset transfers its default keys cleanly; lookup removes duplicate/reserved entries.
Added actual shared action routing for Bag, integrated emote rebinding, prevent gameplay toggles in menus and browser modifier shortcuts, removed J/K destructive loot-popup shortcuts, retain both keyboard/mouse held states until all released. Beginner help and tutorial hints updated; dynamic bag/journal/current-control labels respect rebinding.
Browser QA passed unique defaults, old-default migration, custom V/Tab preservation, per-action reset, actual Tab bag opening/Escape return, Tab focus, Shift/mouse combined hold/release and M emote/rebind. Pre-change campaign save preservation, JS syntax/diff checks passed. This audits gameplay defaults and scoped menu/tutorial inputs; physical controller testing remains separate.


## [Codex | 2026-09-28] Pyromancer icons
Approved: install the corrected semi-pixelated 19-image set from pinned ChatGPT Bladefall icons; ignore the rejected first pass. Preserve exact skill/passive mapping and original files.


## [Codex | 2026-09-28] Pyromancer icon set — 2.086.0
Imported the corrected semi-pixelated 19-image set from the pinned Bladefall icons chat: 8 active skills, 8 selectable passives, innate, capstone and class emblem. Original transparent PNGs and SHA-256 mapping manifest are preserved in assets/source/pyromancer-icons; runtime copies are 256px (1.66 MB total). Standard renderers cover skill bar, rank choices, class tree and class badges. No gameplay/save identifier changes.
Real Chrome test passed 19 image decodes, all 8 skill-bar variants, all 8 rank-choice pairs, 10 passive tree images, class emblem and pre-change save preservation (class/rank/choices/gold/name/pets); class-tree screenshot inspected. Syntax/diff checks passed. Browser logs included unrelated GLTF texture-load errors around iframe navigation; do not claim an error-free whole-game session. Test source: scripts/qa-pyromancer-icons.html, served temporarily in public/3d alongside previous index as _qa-prechange.html, using isolated localhost port 4332. Fixtures removed after testing.


## [Codex | 2026-09-29] Approved UI icon rollout
User: "Gpt finished the new icons. Please download them in the same bladefall icons pinned chat and apply them tot rhbgame". Scope: 33 subjects plus 4 optional destination refreshes; settings/emote repeats are alternatives.
Plan: preserve original images and mapping, split transparent sheets into individual icons, normalize padding, select coherent alternatives. Wire all 37 to existing destinations, voyage HUD, journal/quests, settings sections, emotes, class appearances, stat allocation, co-op teleport and built-in equipment portraits. No mechanics or save-ID changes. Verify real browser rendering, images and pre-change save compatibility.

## [Codex | 2026-09-29] Stylist facial customization
User: "We should be able to change our eye color, or face, or mouth shape rather, and our name for a small amount of gold at the stylist as well."
Implementation plan: 25 gold flat per confirmed makeover, combining eye color, mouth, eyebrows and name. Reuse character-creator options, preview the equipped class/look, keep edits in a draft until explicit purchase, no charge on unchanged/cancelled/invalid edits or insufficient funds. Store through existing per-character fields; route Mirror rename through the same paid hub service. Test old-save loading, exact charges, cancel/no-op/insufficient funds, persistence and preview cleanup.

## [Codex | 2026-09-29] All-model face options and no eyebrows
User requests mouth/eyebrow variations across character models, including No eyebrows in character creation. Shared fitted-face renderer already supports the five selectable mouths and four eyebrow poses on all six base models (17 classes). Add none to both UI option lists and saved-value validation; omit eyebrow meshes entirely for none. Validate actual rendered meshes/textures across classes, purchase/save reload and creator choice.

## [Codex | 2026-09-29] Facial position, tilt and randomization
User: "You should also add the ability for the player to adjust the position and tilt of mouth and eyes for more customization. And add a randomize feature too for fun."
Add shared optional position/tilt sliders (horizontal, vertical, tilt for eyes and mouth), bounded relative to each fitted model. Randomize face changes only eye color, mouth, eyebrows and gentle offsets; never name/class/stats. Creator and Stylist share the controls, reset and normalization. Persist faceAdjust per character, zero defaults for existing saves, same 25g total Stylist fee.


## [Codex | 2026-09-29] Controller invert default
User reports the controller right-stick invert toggle does not actually invert the camera and requests invert be enabled by default. Use an explicit sign branch for the right-stick Y camera delta; migrate missing settings to `invert: true` while preserving an existing false choice. Keep the setting persistent and visible in Controller setup.


## [Codex | 2026-09-29] Independent controller camera inversion
User requests separate controller setup toggles for right-stick horizontal and vertical camera inversion. Preserve legacy Y inversion choices, default new/missing settings to Y inverted and X non-inverted, and persist both axes independently.


## [Codex | 2026-09-29] Pyromancer crash and human emotes
User reports every Pyromancer attack/skill crashes, possibly following cheat unlock. Browser reproduction identifies missing flame motif in combat-art.js. Fix the actual renderer and test basic/charged/all eight skills with cheat unlock and normal unlock state. User approves hiding weapons during emotes and requires restoration on finish/cancel; preserve the good bow motion, rework wave/point/cheer/dance with anatomical limb targets, verify local and peer rigs.


## [Codex | 2026-10-03] Class audit execution
Approved: audit all class skills/passives for working effects, clear descriptions, healing/lifesteal and PvP. Grounded fixes: prevent rejected/refunded casts from triggering bonuses; scale Mage echoes relative to their original cast; remove duplicate PvP mark/curse countdowns. Preserve choice IDs. Run existing healing/choice regressions and all-class browser runtime smoke coverage; report untested conditional/network cases honestly.


## [Codex | 2026-10-03] Projectile visual overhaul approved
User requests distinct, attractive Mage skill projectiles; replacement of candy-like staff shots; improved projectiles across classes and relevant skills; thrown charge weapons must visibly match the equipped weapon. Grounded plan: replace striped orb shader with directional faceted spell bodies/trails and class skill signatures; propagate cosmetic identifiers through skill dispatch and co-op packets; render real equipped weapon assets for dagger/javelin/axe/scythe throws using existing weapon loader/palette. Preserve hitboxes, damage, speed, cooldowns and SFX. Browser-check appearance, throws, co-op packet round-trip, low quality and previous saves.


## [Codex | 2026-10-03] Endless roguelite and enclosed cameras
Approved direction: preserve Abyssal Descent as campaign grinding. Build roguelite on Endless Dungeons, separate progression; retain all earned gold across death and spend between attempts. Buy classes directly or qualify through dungeon achievements/quests before purchase. User wants enclosed ceilings, no seeing over walls into adjacent rooms, richer procedural topology/verticality, required parkour, varied waves/encounters/minibosses/bosses, and co-op. Current request includes fixing first-person legacy hand/world rendering and making shoulder/overhead cameras handle enclosed spaces.
Grounded audit: loadEndlessArena currently builds one 940-unit square; this needs a new connected room generator, not decoration alone. Immediate camera fix: queue the actual 3D hero/world in FPS, suppress legacy viewmodel when ready, temporarily hide local head in FPS; ray-sweep third-person camera against solid architecture and explicit future ceiling volumes. Preserve platform opacity and restore head for other views/peers. Document the larger generator and co-op plan separately; do not claim roguelite implemented.


## [Codex | 2026-10-03] Approved: health attrition defines dungeon runs
User approves the dungeon plan and makes HP management central over a long run. Early equipment offers limited protection; mistakes take meaningful chunks of health and healing opportunities are scarce. Better armor improves how many hits can be survived, while better weapons reduce exposure by killing enemies faster. A skilled fresh character must still be able to progress substantially through avoiding attacks, rather than encountering mandatory upgrade checks.
Implementation implications: carry health between floors; replace/rebalance the current automatic 20-percent floor heal rather than retaining it by accident. Healing frequency, damage amounts and upgrade strength remain playtest-tuned, not locked numeric values. Preserve readable attack warnings and escape windows; avoid unavoidable damage and spawn-on-player hits. Audit healing/lifesteal builds and co-op recovery so they do not trivially erase attrition, without silently removing class identities. These implications guide the proposed rework; no combat/economy changes implemented in this documentation update.


## [Codex | 2026-10-03] Approved direction: roguelite endpoint and harder progression
User requires an endpoint for the roguelite and suggests NG+ or graduation to a harder, different tier afterward. This applies only to the dungeon roguelite; campaign NG+ remains removed. Exact floor count, tier names/count, scaling and unlock details are not yet locked.
Proposed design for review: a finite expedition through multiple regions ending in a final boss and victory/results screen. Winning unlocks a selectable higher difficulty tier without removing access to the earlier tier. Retain earned gold, purchased classes/upgrades and achievement/quest progress; begin each attempt with its normal fresh run equipment/temporary-power reset. Higher tiers change encounter compositions, room variants, hazards and boss mechanics, alongside restrained numeric scaling. Preserve avoidable damage and viable fresh-build skill expression; do not make progression an unlimited enemy-HP treadmill. Victory should be at least as valid a banking endpoint as death or voluntary checkpoint exit. This is a plan only, not an implemented mode change.


## [Codex | 2026-10-03] Prison-break roguelite implementation authorized
Approved: first dungeon is a minimal-story prison escape through a large dungeon complex; multiple tiers of the same dungeon, later dungeons for further scaling; a new class qualification per tier through optional risky quests/discoveries, then gold purchase. Gold persists; upgrades bought between runs. Host can resume own checkpoint solo/co-op; guests retain their own solo checkpoint. Increased co-op enemy health (~1.6x for two as initial tuning), no automatic damage doubling.
Implementation correction: actual Endless Dungeon is G.delve/startDelve and already uses campaign escrow and branching rooms. G.endless/startEndless is Abyssal Descent and must remain unchanged. Earlier notes attributing the boxed arena to the target mode were wrong. Build new prison module and integrate only the Delve entry/runtime; use protected per-character mode profile and stable room reward receipts. Initial slice has three sections and three tiers, seeded enclosed room templates, optional discovery, required bridge crossing, encounters/warden exit, permanent shop and checkpoints. Exact class offers and numeric costs are initial tunable content, not story canon.


## [Codex | 2026-10-03] Prison Break first playable slice
Implemented initial Delve-only roguelite, campaign escrow, permanent wallet/shop, three tiers, optional class qualifications, enclosed room kit, checkpoints and co-op authority. Full implementation/validation limits and remaining room/encounter expansion recorded in ENDLESS_DUNGEON_REWORK.md and requirements/CONTINUITY.md.


## [Codex | 2026-10-03] Endless Dungeon save selection approved
User requests entrance interface with three save slots, a How it works button, and Back to hub; verify save logic. Implement three independent dungeon profiles per current campaign character/mode, migrate existing single profile to slot 1, independent wallet/upgrades/classes/checkpoint, explicit delete and replace-run confirmation. Co-op guests choose their local dungeon profile before joining; host checkpoint ownership remains unchanged. Verify migration, reload, slot isolation, delete/cancel, failed writes, campaign escrow and co-op selection.


## [Codex | 2026-10-03] Dungeon room expansion
Continue approved enclosed roguelite variety: branching optional elite chambers, turning routes, distinct encounter formations and traversable parkour. Preserve existing checkpoints with an explicit layout revision; verify campaign/save isolation and co-op synchronization. No SFX changes.


## [Codex | 2026-10-03] Original dungeon combat roster approved
User grants total creative freedom for new dungeon bosses unrelated to the main story and explicitly wants original enemies made from scratch. Wants a Dark Souls feeling, informed by successful enemy/fight design research; campaign combat remains a broader dissatisfaction. Implement dungeon-first original silhouettes, readable committed attacks, dodge/positioning responses, recovery openings and limited simultaneous aggression; do not silently replace campaign lore bosses. No new SFX work.
Grounded pass: three ordinary enemies (Pike Watcher, Chain Hound, Cinder Vessel) and three section bosses (Bell Keeper, Iron Maw, Unbound), original procedural models and pose animation, authoritative co-op tells with missed-warning protection. Keep existing geometry/save revisions and campaign escrow intact.
Research: PlayStation Demon’s Souls beginner guide (2020-11-12) emphasizes learning enemy patterns; Santa Monica Your Greatest Challenges: Valkyries emphasizes fair response tests. Adapt principles, no copied characters/assets.


## [Codex | 2026-10-04] Distinct Prison Break boss arenas
Continue approved original dungeon combat: Bell Keeper shelter pillars, Iron Maw open charge lanes with low rubble, and Unbound stepped chamber. New geometry revision 3; existing checkpoints retain revisions 1/2. Preserve campaign, scarce healing, co-op and save isolation.


## [Codex | 2026-10-04] Approved inter-boss dungeon pass
User approved varied encounters, room layouts/traversal, optional risk rewards, fair scarce-healing pacing and full-run/save checks. Implement revision 4 room templates, original shield guard, authored mixed encounter positions, wave breathing room, optional elevated gold route. Preserve revisions 1-3 and campaign isolation; no SFX changes.


## [Codex | 2026-10-04] General usability/reliability pass approved
User approved all six proposed areas: journal/clue clarity, quest interaction feedback, class/equipment explanations, controller usability, campaign progression checks, accessibility settings. Audit existing implementations first; fix concrete gaps without changing combat balance or final art direction. Grounded changes: journal all-level scope/location labels, accurate next-task feedback, numeric equipment comparisons, controller slider/focus fixes, adjustable reading text, and campaign regression coverage.


## [Codex | 2026-10-04] Approved enemy reliability and feedback pass
User approved campaign pursuit/cover/recovery review, followed by enemy animation and hit feedback. Implement bounded local ground routing and cover-aware melee first; preserve authored boss movement, safe ledges, saves, and existing SFX. Improve readable attack timing and restrained hit reactions without a roster/art redesign. Verify actual browser combat and report remaining co-op/boss limitations honestly.


## [Codex | 2026-10-04] Approved distinct enemy choreography
User approved continuing from 2.103 into distinctive enemy attack animations. Grounded pass: differentiated sword/shield/caster/thrower/beast poses on existing rigs, explicit visual recovery, and eliminate false release animation after interrupted structured wind-ups. Preserve authored boss clips, weapon attachments, damage/balance, saves and SFX. Browser pose/phase checks and prior-save regression before shipping.


## [Codex | 2026-10-04] Dungeon playtest corrections
User requests stable close dungeon camera near walls; immediate equipment bagging (sell only when full); harder parkour and faster, more challenging enemies; larger, more varied and longer floors; fewer chests with explicit rarity and conservative common rewards; substantial dungeon visual upgrade. Preserve existing saved runs and campaign grinding mode. Camera/pickup correctness first, then versioned layout and presentation improvements; human difficulty/art acceptance remains playtest-dependent.


## [Codex | 2026-10-04] Side quests remain accessible after core dialogue
User: "if there are side quests that are available with an NPC, if I click on their main dialogue, I shouldn’t then be blocked out from the side quest. I should still be able to ask them about that even if I’ve gone through the core dialogue with them." Plan: mark audited quest-giver topic menus; add validated return-to-topics navigation from later lines and saved cursors. Keep authored conditions, refusal consequences, unique rewards, co-op speaker ownership and Leave conversation. Prior campaign/escort feedback is also retained as pending design work: protect a human/animal with its own damageable health bar; purposeful campaign layouts and less tedious, more varied quests. Ellis escort remains a proposal, not implemented.


## [Codex | 2026-10-04]
Forge: prevent single and batch merges above the active character equipment rarity requirement. Show a compact color-coded rarity/character-level guide, including locked tiers. Use the same requirements as equipping gear.


## [Codex | 2026-10-04]
User: Warrior warhammer blocks the face. Give hammers a lower forward ready carry, keeping palm grip and two-handed support through movement/attacks.


## [Codex | 2026-10-04]
Apply all five weapon glow cosmetics to current 3D weapons, previews and co-op; preserve weapon detail and restore materials when removed.


## [Codex | 2026-10-04]
Continue approved dungeon pass: give existing room templates functional visual identity (dining furniture, kennel partitions, waterworks, distinct boss landmarks), preserving routes and saved layouts. Correct guest chest rewards to share host rarity/count policy. Further large topology/enemy art and campaign escort work remain pending.


## [Codex | 2026-10-04]
Continue dungeon layout pass: versioned new-run route variants, an additional required raised crossing, and distinct encounter formations. Preserve revision 1-5 checkpoints exactly; keep current chest frequency and co-op encounter scaling. Validate reachability with actual jump physics.


## [Codex | 2026-10-04] Ruined Keep isolated beta design packet
User approved map-first design packet before new construction. Created docs/design/ruined-keep-beta/design-packet.html plus overhead.svg and elevation.svg. Inspected current keep/prison story and confirmed Walter directs player to competing eastern stairs. Packet proposes a separated lift/service route, counterweight bridge puzzle, short damageable-captive escort, purposeful asset placement and gated playtesting. These specific designs remain proposals for review, not new canon or implemented gameplay. No playable level/save changes. HTML desktop/mobile overflow checks passed; overhead map visually reviewed.


## [Codex | 2026-10-04]
User requests title-screen Dev button to access design documents on phone. Add a save-independent preview menu linking published Ruined Keep packet and maps.


## [Codex | 2026-10-04] Playable isolated Ruined Keep beta approved
User approves generating the map-first design as a playable level reachable from Dev Previews, with selectable character level, class and related test loadout. Implement a disposable solo test session, explicit reset/exit, lift/counterweight traversal and prisoner rescue. Do not replace campaign geometry or persist beta rewards into campaign saves. This is a playtest slice, not a finished campaign replacement.


## [Codex | 2026-10-05] Campaign audit and next map-first packet
User authorizes a long, usage-conscious session auditing current campaign environmental contradictions, repeated quests/puzzles and reward placement; draft the next level overhead plan. Keep current campaign levels and Ruined Keep beta unchanged pending human playtest. Produce source-grounded findings, distinguish confirmed code facts from design risks and proposals, and make the audit/next plan reachable from Dev Previews.


## [Codex | 2026-10-05] Puzzle variety means different player actions
User correction: differently named/story-framed puzzles still feel identical when they reduce to guessing three buttons in order. Current visual feedback does not distinguish them enough. Audit must classify the actual player interaction, information available before acting, visible physical result and reasoning required; do not count code/state differences as experiential variety. Prioritize spatial, traversal, observation and physical manipulation over reskinned sequence guessing. Revise Frostfell proposal accordingly; not approval to replace campaign before beta feedback.


## [Codex | 2026-10-05] Evidence standard for experiential design
User identifies recurring failure: code/story descriptions made Codex treat substantially identical, unfun player interactions as differentiated. Adopt a player-action audit with story nouns removed, explicit similarity classification, normal-camera interaction recordings and human playtest gates. Separate implemented/code-inspected, visually verified and human-playtested; do not claim clarity, variety or fun from code alone. Treat user's observed sameness and weak visual feedback as primary experiential evidence. Prototype one interaction before multiplying it across levels.


## [Codex | 2026-10-05] Briar Town / Outskirts complete isolated remake
User authorizes an in-depth plan then execution of a from-scratch Outskirts/Briar Town beta, generally preserving the core storyline and improving quests, side quests, parkour, layouts, combat, feedback and environmental logic. Cover Homefields and Black Woods. Keep main portal and existing campaign unchanged until user likes beta. Latest approval supersedes waiting for Keep feedback for this isolated prototype only. Use player-action/normal-camera evidence standards; no claims of proven fun from code. Selectable class/level/rank retained; isolated solo test storage, reset/retry/exit. Research successful design principles, document failure modes and validate actual controls/physics.


## [Codex | 2026-10-05] Live menus, local conversations, inspection and social hub
User authorizes implementation: menus continue time/combat (solo and co-op), no forced menu/inspection exit on damage; subtle red warning without mandatory HP HUD. Conversation camera is local; another player explicitly interacting with same NPC joins current line read-only, initiator retains choices; shared quest updates/rewards remain authoritative and idempotent. Keep menu/talking players visibly present with status. Host-owned Quartermaster chess purchase; board/chairs in hub, full legal chess, session-only position retained when leaving table, visible world pieces reflect position, seated characters. Larger smoothly rotating minimap with objective and teammate direction plus shared pings. Shared progress notices and visible consequences. Torn transport map and visual clue inspection prototypes approved; do not replace existing campaign designs awaiting playtest. No claim these changes need zero validation: automated and browser verification required, subjective testing remains later.


## [Codex | 2026-10-05] Chess camera, hands and optional clocks
User requests clear board view while seeing opponent physically reach, grasp and move the chosen piece, then tap their own side of a working analog chess clock with the same arm. Provide adjustable starting time and increment and retain untimed games. Preserve host ownership, session board, legal move validation and co-op synchronization. Plan: dedicated oblique board camera with projected square hit targets and compact side controls; smaller reachable tabletop; shared host-authored move choreography for hands/pieces (including capture, castling and promotion); dual analog dial clock with exact digital remaining time, host-monotonic countdown, both-player ready confirmation, optional untimed default. Animation time is excluded from thinking time; increment and clock handover occur once per accepted completed move. Clock settings lock during active games. Verify clocks with injected time, two-page transport, real browser projected clicks and visual grasp/tap poses; no claims of all-model quality without evidence.


## [Codex | 2026-10-05] Chess enhancement delivery
Implemented in 2.117.0-chess-clock. See docs/design/social-play-qa.md for verification and remaining human playtest limits.


## [Codex | 2026-10-06] Class functionality and choice audit
User approves auditing all class skills/passives against actual behavior, especially healing/life steal and PvP, simplifying unclear descriptions and correcting clearly inferior choices. Preserve existing choices/save identifiers and prior fixes; verify behavior rather than count source references. Grounded pass: inventory all 17 classes (136 skills, 136 passives); rerun runtime/quantitative baselines; probe confirmed missing weapon life steal in PvP melee, co-op healing before host confirmation, Harvest guest healing and dead/downed healing paths; make targeted fixes with regression evidence. Document limitations and avoid claiming every conditional build combination is proven balanced. Campaign/Briar layout playtests remain pending.


## [Codex | 2026-10-06] Design preview button contrast
User reports unreadable text matching button backgrounds in Dev Design Previews. Prioritize immediately: ordinary link accent styling must exclude button links so primary actions retain dark text and secondary actions retain light text. Verify actual menu states before returning to the class audit.


## [Codex | 2026-10-06] Briar beta human playtest feedback and scale direction
Actual user playtest: mill puzzle was enjoyable and satisfying; moving a heavy box onto a pressure plate, reasoning from visible machinery, and seeing the environment respond worked. This validates this specific interaction, not all beta puzzles. Beta is far too small relative to desired main-level scale; rift shards too easy. Keep and expand parkour with varied rhythms, concentrated traversal sections and challenging optional shard routes. User prefers existing campaign enemies over new beta enemies; improve existing enemies rather than replace the roster.
Desired quest variety: longer vulnerable escort routes (people/dogs/prisoners), visible escort health bars, enemy targeting and attacks, recurring ambush pressure, death fails the quest with retry; hold-area/breach encounters requiring presence and survival under waves (30-60 seconds suggested, not locked); localized respawning creature hunts with roughly 10/15/20 kills as examples; traditional fetch tasks; visually understandable environmental puzzles; difficult traversal to a requested relic; optional NPCs becoming strong hostile class-based opponents (ninja/pirate/mage examples), with actual combat rather than merely renamed interactions. Do not assume all NPC fights are nonlethal: user explicitly mentioned killing. Specific characters and canon consequences remain to be designed.
World: retain the sense of scale of current main campaign levels while filling empty traversal meaningfully. Rolling terrain and hills should shape sightlines and fights, not merely platforms on a flat plane. Props must look appropriate, have intentional placement and correct collisions. Environmentally justified spawns/ambushes; alternate pressure and recovery without enemy spam or long cleared dash-only stretches. Preserve mill clarity: uncomplicated observable logic, visible environmental consequences and working presentation.
User asks whether to adjust existing maps or remake at their scale; this is a strategy discussion, not approval to replace main campaign maps. Codex recommendation: rebuild beta terrain/connectivity to campaign scale in connected districts, retaining validated mill interactions, existing story/assets/enemies and reusable systems; preserve live campaign until replacement is tested. Do not stretch the compact beta or replicate the mill puzzle under other names. Pending co-op class audit remains outstanding.


## [Codex | 2026-10-06] Chess presentation correction and solo Warden
User reports whole-character/head lean over board is unnatural. Replace with slight forward lean and reaching arm; preserve hidden weapons and clock tap. Camera must look from the seated player's side with their pieces at bottom toward opponent. Make all six pieces visually recognizable with more detailed geometry. Solo (not a co-op room): ghost of the Warden takes opposite seat with Easy/Medium/Hard bots, target strengths approximately 500/1200/1800-2000 Elo; these are desired targets, not measured ratings.
Plan: correct camera along board rank axis, constrain body movement and verify reachable board/clock contacts; improve piece silhouettes; integrate pinned single-thread Stockfish worker with legal-move validation, stale-reply cancellation, bounded thinking, selectable difficulty, and ghost actor using shared sitting/reach. Keep bot out of co-op, retain session state, legal chess rules and clocks; verify both player viewpoints, worker failure/retry, solo moves and co-op regressions. No save schema changes.


## [Codex | 2026-10-06] Solo chess opponent correction
User supersedes ghost of Warden with Thomas, already in the hub. Seat the existing Thomas model at the table only during solo chess; restore him to his normal location on leaving. Keep three difficulty targets; no ghost or new character canon.


## [Codex | 2026-10-06] Approved full-scale Briar beta rebuild
User approves the five-step map/terrain/activity/verification/art sequence now, preserving the live campaign. Match the existing campaign's approximate traversal scale; retain the human-approved physical mill puzzle. Reuse good existing trees and other campaign assets after visual inspection; do not substitute simpler low-detail assets merely because they are newly generated. New terrain must support real traversal and intentionally placed districts, not a stretched flat prototype. This approval supersedes waiting for approval to expand the beta, but does not authorize replacing the main portal.


## [Codex | 2026-10-06] Keep earned campaign progression on early exit or death
Latest user decision: preserve earned character XP/levels, class XP/ranks/selected skills, gold, and completed hub-NPC quest work when leaving a campaign level early or dying. No quit confirmation or gold penalty. A hub request completed in either half may be turned in immediately without defeating the boss. Supersedes prior unfinished-half XP/gold rollback. Do not change separate Prison Break run progression, temporary class-trial escrow, arena state or explicit permadeath contracts. Gear and rift-shard rollback were not explicitly changed in this request.


## [Codex | 2026-10-06] Waystation purchased upgrade presentation
User requests remaking purchasable Waystation upgrades (braziers, banners and all others) for the current hub: each must be a clear cosmetic improvement, visually obvious after purchase, attractive and non-obstructive. Move the lamppost intersecting a chess chair. Grounded finding: braziers currently spawn lamp models at x=270,z=395, almost inside west chess seat x=279,z=390. Plan: shared fixture coordinates; replace lamps with detailed fire bowls at safe courtyard positions, larger heraldic wall banners, full northern parapet/caps, richer golden Waystone fittings. Keep prices/ownership IDs/save behavior and chess rules. Verify before/after in real browser, purchasing/reload, route clearance and chess seating.

## [Codex | 2026-10-06] Chest rarity, models, and reward reveal
User approves the attached chest brief as implementation input, plus progressively larger/more detailed rarity-colored chest assets, hinged opening animation, exactly one equipment item per chest, and an upper-screen scrolling case-style reveal skippable with E. Source preserved in CHEST_RARITY_SOURCE_2026-10-06.txt. Treat supplied numerical tables as the initial implementation values, subject to playtesting, not proven balance. Common 92/8; middle tiers 2/90/8; Legendary guaranteed; designated challenge rewards 92/8 minimum. Descent: one reward chest after each combat floor, depth bands 1-5,6-10,11-20,21-30,31+ with the source weights. Campaign: preserve authored locations, fixed region/effort-appropriate grades; optional random discovery guideline is not a mandatory per-chest 80/20 roll. No random progression pieces or class signature equipment. Preserve personal co-op loot, claim once, and retain generated outcomes across reconnect/reload.
Grounded plan: replace openChest's existing 1/2 drop loop and inconsistent odds; replace the shared wooden prop with five code-built chest variants; keep mimic tells and the no-reward practice sprint exception. Replace Descent's pre-combat third/sixth-floor caches with one clear reward. Persist chest records per save/run/area before opening, award equipment to bag (overflow sale) once before the cosmetic reel, and store secured chest rewards in the campaign checkpoint. Preserve Prison Break's distinct run/checkpoint rules. Verify exact probability intervals, saved reward identity, duplicate opens, full bag, save isolation, co-op personal claims, all models/lids, mobile/desktop reel, skip and reduced motion in a real browser. Campaign optional placement expansion remains part of level redesign rather than scattering new chests blindly.

## [Codex | 2026-10-07] Chess usability and second Briar beta pass

Chess: drag the camera with the mouse to choose an angle; fade a player model when it obstructs the board; move pieces by drag/drop or click; optional flat-board view and optional clock on the right panel; natural reaching-arm piece move and clock tap without head overreach; mark check and animate checkmate; provide separate move, capture, check, mate and illegal-move sounds; choose player color before the game; a1 is dark. Thomas remains the solo opponent from the most recent correction.

Briar: continue the approved large isolated beta second pass after interrupted work. Use existing detailed trees and recognizable campaign enemies; keep the approved mill. Provide more meaningful farm/orchard and north-woods activities including optional traversal, a defended wagon that enemies truly attack, and a class-based opponent. Treat this as a beta candidate needing human evaluation, not approval to replace the main campaign portal. The user's PC restart did not cancel these instructions.

## [Codex | 2026-10-07] Enemy roster visual upgrade active

Latest user authorization: begin the existing enemy-roster upgrade plan now. Scope is visual-model quality across bosses, elites, common enemies and summons, with distinct silhouettes and performance-conscious Blender assets. This is an active multi-asset effort; only Forge Colossus and the first Marble Colossus production pass are integrated as of v2.126.0. Existing combat, story, rewards, collision and saves remain authoritative. See docs/design/ENEMY_MODEL_UPGRADE_2026-10-06.md and docs/requirements/DECISION_LOG.md.

## [Codex | 2026-10-07] Complete visual roster authorization

Oliver explicitly asks to fulfill the graphical improvement for **all** enemies and to work through the whole roster. Include every production enemy appearance, the Frost officers, and the separate Hydra, retaining existing mechanics, collision, rewards, and save IDs. Use docs/design/ENEMY_ROSTER_RELEASE_2026-10-07.md as the grounded implementation and release plan; report visual QA and any remaining limits honestly.
## [Codex | 2026-10-07] Finish Briar beta to a publication-standard review candidate

Oliver asked to finish the full-scale Briar Town beta thoroughly, as if preparing it for publication. Preserve the approved mill, current campaign story, larger terrain, varied quest types, existing stronger tree/enemy assets, five shard routes and separate Dev preview. Resolve visible terrain seams, empty stretches, impractical encounter placement, misleading wayfinding and stale preview maps; verify gameplay, saves and visuals in a real browser. The prior explicit direction to keep the main campaign portal intact pending Oliver's beta review still applies. Automated checks support a review candidate, not proof of fun, broad class balance or final visual approval.

## [Codex | 2026-10-07] High-effort Briar beta completion pass

Oliver now asks for a fully built, very high-quality Briar Town level. Continue improving the isolated full-scale Homefields and Black Woods beta, keeping the approved mill and campaign portal unchanged until his playtest. Close experiential gaps with distinct, readable environmental cause/effect, purposeful art and collision, stronger boss-arena identity, clear guidance and actual browser-controlled verification. Do not multiply quests that only rename the same button sequence. The recent complete enemy-model upgrades are available to the beta; prefer them to simpler replacement models. Report the implementation and human-review boundary honestly.
## [Codex | 2026-10-07] Sparring Room full improvement

Oliver requests a comprehensive improvement to every part of the Sparring Room. Preserve its role as a stakes-free place to practice with unlocked campaign foes and study their tells. Grounded audit found a rear decorative door between the default shoulder camera and player, a phantom Waystone prompt in the ring, a long unfiltered roster, flat box-like art, no bout feedback, practice foes bolted against knockback, and hub sanctuary damage immunity preventing real defensive practice. Rebuild the room as a legible detailed training hall; improve foe selection, controlled bout setup/reset and useful live feedback; allow authentic damage and movement with an immediate no-penalty reset on defeat. Keep campaign save, XP, gold and loot unchanged. Verify desktop and narrow browser views, combat, defeat, and a prior save before shipping.

## [Codex | 2026-10-07] Abyssal Descent floor rebuild

Oliver requests a comprehensive improvement of the Abyssal Descent levels. Keep this as the campaign gold/XP/equipment grind, separate from the Endless Dungeon roguelite. Grounded finding: current floors repeat the same boxed arena and random trickle spawns despite themed colors and scaling. Approved scope is to rebuild floor layouts, tactical cover, paced enemy waves, varied existing bestiary pressure, visual identity and route feedback while preserving the established chest reward, pact, death retention, co-op host authority and difficulty curve. See docs/design/ABYSSAL_DESCENT_REBUILD_2026-10-07.md. Verify representative floors and prior saves in a browser; do not claim human fun/balance proof from automation.

## [Codex | 2026-10-07] Treasure Sprint quality rebuild

User requests that the Treasure Sprint levels be much better in every way. Rebuild the shared hub time-trial and campaign bonus course for readable, varied, physically reachable parkour; improve visual identity, timer/objective guidance, recovery and result flow. Preserve the hub's no-loot/no-gold contract, campaign bonus reward chest, co-op deterministic seed and old saves. Detailed grounded plan: docs/design/TREASURE_SPRINT_REBUILD_2026-10-07.md.

## [Codex | 2026-10-07] Endless Dungeon quality pass

Oliver requests the Endless Dungeon mode be substantially improved throughout. This is Prison Break (`G.escape` / `BFPrisonDungeon`), not Abyssal Descent. Preserve its three independent saves, permanent gold/upgrades/class unlocks, scarce healing, versioned checkpoint layouts, co-op ownership and one-time rewards. Grounded gaps: ten-room floors still repeat the same fixed encounter sequence and mostly rectangular rooms, the in-run HUD gives little route/health context, and room art does not sufficiently reveal each space's purpose. Improve architectural and tactical room identity, route/optional reward readability, encounter pacing and run feedback without introducing SFX work. New runs may use a new layout revision; older checkpoints must retain their exact layouts. Automated/browser checks support stability, not proof of human enjoyment or final balance.

## [Codex | 2026-10-07] Endless Dungeon quality pass shipped

Version 2.133.0 introduces revision-7 floors for fresh Prison Break attempts: six new role-specific main rooms across the three sections, additional seeded guard-room variants, distinct cover and enemy packs, a Tier-2+ Watch Captain, stronger art/route cues and a clearer preparation/run HUD. It preserves old checkpoint plans, three save slots, permanent economy, sparse chest rewards, scarce healing and co-op packet ownership. Pure tests: 1,080 new plans, 6,480 historical-plan hash checks and 43,200 safe spawn points. Browser tests: 60 physical jumps, complete three-section clear and tier unlock, gold/health/chest persistence, prior-build save resume, co-op scaling/reward/checkpoint isolation and desktop/phone/camera/art inspection. Human run pacing, encounter feel and final visual preference remain open. See docs/design/ENDLESS_DUNGEON_QUALITY_2026-10-07.md.

## [Codex | 2026-10-07] Endless Dungeon optional parkour extension

Version 2.134.0 adds an optional five-jump side route to each section of new revision-8 Prison Break runs. Reaching its cache gives one persistent gold reward; Tier 2+ also gives a class qualification seal. Preserve revisions 1-7 for existing checkpoints, maintain the main-route progression and two-chest-per-section economy, and keep rewards host-authoritative in co-op. The route is grounded in a separate physical gap and visible stepping stones, not a three-button combination. Automated/browser reachability and save/co-op checks passed; human difficulty and art judgment remain open.

## [Codex | 2026-10-07] Endless Dungeon cache-room art

Version 2.135.0 improves the optional room's visible supports and step materials without changing collision, rewards or old checkpoint layouts. Narrow pier and edge details keep the floor gap readable. Browser jumps and art budget passed; human art evaluation remains open.

## [Codex | 2026-10-07] Full Sparring Room bestiary

Oliver requests a full bestiary beside the Sparring Room, with a real enemy-face screenshot on each portrait card, where to encounter each foe, and their stats. Extend the existing small training entry into a separate searchable catalog accessible at the Waystation entrance and inside the hall. Ground locations and baseline numbers in the current campaign/Prison Break registries, label scaled combat values honestly, and use crops from actual in-game model renders rather than invented face art. Include bosses, special encounters and the distinct Prison Break roster. Preserve old saves and retain the sparring bout selector as its own quick flow.

## [Codex | 2026-10-07] Waystation quality pass
Oliver requests improving the current hub world broadly. Preserve services, campaigns, Rift Hall, chess, purchased upgrades, progression and authored interactions. Grounded visual audit: oversized uniform floor, weak district cues, crude garden tree clumps, dark sanctuary sky and unframed challenge edge. Implement an authored paving/architecture/planting/navigation/lighting pass using existing detailed assets, with collider and browser QA. Plan: docs/design/WAYSTATION_QUALITY_2026-10-07.md.

## [Codex | 2026-10-07] Endless Dungeon expansion and color direction

Oliver requests a much larger, better Endless Dungeon roguelite, with enemies from the main campaign added to its encounters. This applies to Prison Break (G.escape), while Abyssal Descent remains the campaign grind. Keep original Prison Break foes and bosses where useful, and mix in distinct campaign enemies with their actual combat behavior. Fresh attempts may use a new layout revision; existing checkpoint geometry, independent saves, permanent gold/upgrades, sparse healing and co-op ownership must remain compatible. The brighter, colorful new hub is Oliver's preferred visual direction for future level design, inspired by AQW. Use clear, varied palettes rather than making every area uniformly dark; this does not request a retroactive recolor of every existing level.

## [Codex | 2026-10-07] Further Endless Dungeon improvement

Oliver asks to improve the expanded Prison Break mode further. Prioritize mechanical variety and visible cause/effect, not renamed versions of clearing enemy packs. Preserve the three-section roguelite contract, old save layouts, co-op authority, sparse healing and the colorful, readable environment direction. This pass adds destructible reinforcement wards and a hold-the-circle encounter to the new wing on fresh revision-10 runs. See docs/design/ENDLESS_DUNGEON_OBJECTIVES_2026-10-07.md.

## [Codex | 2026-10-07] Normal-speed Prison Break pacing

Oliver approved a normal-speed playthrough and fixes before further expansion (source U-2026-10-07-PRISON-PACING). Browser evidence showed a player could pass the first required guard room as its enemies spawned, leaving the objective pointing backward. For fresh attempts, start encounters at the room approach and visibly block the outgoing route until that required room clears. Preserve historical checkpoint layouts and host-authoritative co-op state. See docs/design/ENDLESS_DUNGEON_PACING_2026-10-07.md. **Verified for implementation:** revision-11 deterministic layout test (1,080 plans, 6,480 gates, 10,800 older layouts unchanged), normal-speed browser gate collision/open/resume, three-section clear, revision-10 browser resume, guest state changes and desktop/phone rendering. Human fun/balance review remains open.

## [Codex | 2026-10-08] Complete enemy appearance and animation upgrade

Oliver asks for every enemy skin and every enemy animation to be redone/improved, with accurate, more lifelike movement and a sustained work session. The v2.128 41-appearance pass exists but is only a first visual pass; seven Prison Break types still use block-style rendering, many attacks share generic motion, and idle/move/death are basic. Scope: the full active cast, bosses and special enemies, preserving mechanics, identifiers, saves and co-op. See source U-2026-10-08-ENEMY-ART and docs/design/ENEMY_ART_MOTION_PASS_2026-10-08.md. **Status: in progress; no completion claim until roster-wide art and motion checks pass.**

## [Codex | 2026-10-08] Enemy art and motion verification

Implemented in version 2.141.0. All 48 standard/Frost/Prison Break appearances are rebuilt as new GLBs with unique palettes, the two dedicated Colossi retain their bespoke art with differentiated attack motion, and the Hydra's head and jaw motion is smoothed. All 50 skinned appearances passed browser load, finite-transform and clip-change checks; the seven Prison Break enemies now render through the model layer and follow their live combat state. A prior-version save loaded unchanged. The user should judge visual taste and motion feel in play; the current art remains stylized rather than fully realistic. See the design pass and contact sheet for the exact scope and evidence.

## [Codex | 2026-10-08] Further enemy art and animation refinement

Oliver asks to spend more time making the newly upgraded enemy roster better (source U-2026-10-08-ENEMY-ART-FOLLOWUP). Improve the whole cast's readable silhouettes, material response, gait and attack follow-through within the current browser budget; preserve the 2.141 files as rollback, gameplay timing, identifiers, saves and co-op. Version 2.142 adds role-shaped beast heads and armored contours, material values compatible with the actual game lighting, planted idle feet and body weight travel, and move-specific boss recoveries. All 48 versioned appearances and 50 skinned animation sets passed automated/browser checks; art and combat feel still require Oliver's playtest. See docs/design/ENEMY_ART_MOTION_SECOND_PASS_2026-10-08.md.

## [Codex | 2026-10-08] Improve the existing campaign levels

Oliver approves a substantial campaign playability/reliability pass and now prefers adjusting the existing full-scale levels over replacing them. Prioritize observed player-action repetition, nonsensical geography, empty travel and progression failures. Use the separate Briar/Keep betas as tested design references, retaining approved interactions, story and strong existing assets. First grounded fixes and their verification contract are in docs/design/CAMPAIGN_EXISTING_LEVEL_PASS_2026-10-08.md. This authorizes live-map changes but does not turn automated evidence into a claim of fun or justify a one-shot replacement of every level.

The same existing-level pass extends to Snowbound Peaks' compulsory heater-part return: keep the optional western lift-house loop, put the needed coil at the forward crossing winch, and allow player installation with an immediate visible result. Preserve previous-save flags and Heath's optional guidance/repair route. See the updated campaign pass packet.

Iron Halls' insulated handles should likewise work as an object found on the west-stores route and installed at the service cart ahead; Jack's conversation remains available and can repair it too. This preserves the worker safety and machine shutdown story while removing the forced meet-fetch-return pattern. See the same campaign pass packet.

The Shipwreck Shore supplies should visibly complete Otto's boat without requiring another conversation for each part or a separate verbal approval once all three are fitted. The player may fit carried parts at Otto's workbench, while Otto's existing help remains usable for older saves and players who prefer speaking to him. Keep the three distinct retrieval routes, the sea crossing, co-op authority, and existing quest item/flag IDs.

## [Codex | 2026-10-08] Spatial waterworks puzzle in the existing Frostfell cave

Oliver's recurring complaint is that differently named three-button puzzles still feel like the same input game. The existing Deep Ice Caves main crossing now uses its full basin: pump water to raise a float, jump aboard, freeze from that platform, cross the temporary sheet, and drain at the far bank. A near-bank sluice recovers from overfilling or old partial states frozen at the wrong height. Keep the original puzzle flags, optional lower pipe puzzle, Hugo rescue, Ellis quest, and co-op sharing. Browser traversal proves the route is mechanically usable, not that it is enjoyable; Oliver's playtest remains decisive. See docs/design/CAMPAIGN_EXISTING_LEVEL_PASS_2026-10-08.md.

## [Codex | 2026-10-08] Ruined Keep prisoners need a real protection objective

The existing Broken Walls hold-the-breach task should make the escaping group vulnerable, fulfilling Oliver's request for an escort with health and attackers that target the people being rescued. Each of the three prisoners has a visible health bar. Some waves chase them, while the caster still pressures the player. A fallen prisoner causes a short retreat and retry without discarding the larger quest. Both co-op players see the same health and enemy focus; the host remains authoritative. The existing thirty-second hold, final enemy clear, optional chamber, and save flags remain. See docs/design/CAMPAIGN_EXISTING_LEVEL_PASS_2026-10-08.md.

## [Codex | 2026-10-09] Replace Lost Canyon's optional order lock with traversal

The live Lost Canyon's HP-04 side reward currently asks for north, west, south and east handles in a fixed sequence. This is the very input family Oliver identified as repetitive despite different story dressing. Preserve the existing freight store, shard ID, open flag, main rescue, co-op sharing and previous saves, but let players climb the freight scaffold to release a physical cart brake. The cart should visibly roll aside and expose the same reward. Include a readable failed-jump recovery and check the route by normal movement in a real browser. Do not count the new labels or a scripted completion as proof of satisfying parkour; Oliver's playtest decides that.

## [Codex | 2026-10-09] Live campaign quality continuation

Oliver requests further all-around improvement to Bladefall. Continue the already-approved existing-map passes, prioritizing player-visible action variety, purposeful paths and reliable feedback over adding superficially different content. The immediate grounded target is Thunder Cliffs' optional inland shard: replace the adjacent three-stone order with an observable tidal crossing and a far-side release, preserving its reward, main hydra route, co-op authority, saved `tc.tide.open` flag and older saves. Keep normal-camera verification and human-playtest limits explicit. See docs/design/THUNDER_CLIFFS_TIDE_PASS_2026-10-09.md. SFX creation remains on hold by Oliver's request.

## [Codex | 2026-10-09] Campaign hunt discovery readability

During normal-camera verification, the automatic combat-camp journal notice obscured the route for many seconds. The user's standing preference is concise guidance and minimal reading fatigue while playing. Preserve the optional kill quests, respawns, tracker, journal access and rewards; announce first camp discovery with a short toast rather than a large timed reading panel. See docs/design/CAMPAIGN_HUNT_NOTICE_2026-10-09.md. This does not change the user's hold on custom SFX.

## [Codex | 2026-10-10] Co-op attack ownership follow-up

Oliver requests continued all-around Bladefall improvements; his earlier class/PvP/co-op audit requires player and skill effects to work when either friend hosts. The outstanding audit notes guest offensive class hooks and status damage authority. Preserve host-owned enemy HP/death and receipt-based guest healing while making guest basic identities and elemental/designated effects belong to the attacker rather than the host's class/weapon. Do not change PvP or skill balance as a side effect. See docs/design/COOP_ATTACK_OWNERSHIP_2026-10-10.md. Custom SFX creation remains on hold.

## [Codex | 2026-10-10] Snowbound optional camp action variety

Oliver requests further all-around improvement to Bladefall, with earlier explicit direction that campaign puzzles should differ in player actions, show physical cause and effect, and offer demanding optional Rift Shard parkour. The live Snowbound camp's 1-3-2 marker sequence is another short combination puzzle. Replace its live input with an uneven, recoverable ridge climb to a visible rig release and the same Winter Cloak/FF-02 reward. Keep prior story flags, save compatibility, main route and co-op sharing. Implementation/verification contract: docs/design/SNOWBOUND_CAMP_RIDGE_2026-10-10.md. Human difficulty and art acceptance remain open.

## [Codex | 2026-10-10] Great Furnace Cinder rescue action variety

Under Oliver's continuing authorization to improve existing campaign levels, replace the live Cinder cage's adjacent three-control order with a visible heat-feed shutdown, a short cage-guard fight, and a final safe release. Keep the companion, story completion and save identifiers, main progression and co-op authority. A previous completed rescue stays completed; partial old switch progress can restart at the new feed. See docs/design/GREAT_FURNACE_CINDER_RESCUE_2026-10-10.md. Custom SFX creation remains on hold.

## [Codex | 2026-10-10] Great Furnace cooling-box action variety

Under Oliver's continuing direction to remove repetitive combination puzzles and make optional Rift Shards worth exploring, replace the live cooling box's adjacent triangle-square-circle presses. The cooled waterworks should power a visible side gantry with moving counterweights. The player crosses it to open the cooling box and find the same ED-04 shard. The plate gives a short route clue but is not a mandatory quest pickup. Preserve `gf.cache.open`, the personal shard ID, main route, co-op and old saves; old partial button progress can restart at the gantry. Verify actual jumps, a miss/recovery, the opening visual, checkpoint and co-op in a muted browser. See docs/design/GREAT_FURNACE_COUNTERWEIGHT_2026-10-10.md. Custom SFX remain on hold.

## [Codex | 2026-10-10] Sky Library display action variety

Under Oliver's continuing request to improve Bladefall's existing full-scale campaign levels, the live Sky Library hidden display's sun-wing-sword presses should become a physical light-reflector interaction. Slide the reflector along a visible rail so its beam reaches the sword seal and the wall opens. Preserve the optional SP-04 shard, `sl.display.open`, main route, separate shelf and archive branches, co-op authority and older saves; old incomplete button progress may restart at the new fixture. Verify real movement, visible cause and effect, failure/recovery, co-op and checkpoint behavior in a muted browser. See docs/design/SKY_LIBRARY_REFLECTOR_2026-10-10.md. No custom SFX work.

## [Codex | 2026-10-10] Homefields warning-bell combat variety

Oliver continues to request concrete improvements to existing campaign play, especially less repeated three-button puzzles, more purposeful combat quests and environmental logic. The optional eastern Homefields tower currently has a sun-water-wheat press order. Replace it with a warning bell that draws a short, readable Legion response; defeat its captain to get the chest key. Preserve the existing chest reward, `home.bells.open`, main route, other optional paths, co-op and older saves. Old partial bell presses may restart at the new encounter. Test actual attack/pathing, wave progression, checkpoint and old save behavior, and normal-camera clarity. See docs/design/HOMEFIELDS_WARNING_BELL_2026-10-10.md. Custom SFX work remains on hold.
## [Codex | 2026-10-10] Black Woods animal-track route

Under Oliver's continuing direction to replace repetitive adjacent-button puzzles with readable environmental action and meaningful optional parkour, revise the live Black Woods BR-04 grove. Retire the bird-deer-wolf stone presses in favor of following the existing animal tracks to a split-tree root climb. Release the high binding to uncover the lower hollow and existing personal shard. Keep woods.tracks.open, BR-04, main signal path, Beth rescue, co-op sharing, checkpoint rules and old completed saves. Old partial stone input may restart at the physical route. Validate the actual climb, miss/retry, visible release, normal prompt, co-op and prior saves in a muted browser. See docs/design/BLACK_WOODS_TRACK_ROUTE_2026-10-10.md. No custom SFX work.

## [Codex | 2026-10-10] Shipwreck Shore optional chest action

Under Oliver's continuing direction to improve existing levels and retire repeated button-order puzzles, replace the Lantern Wreck number-entry chest with a fixed ballista on Rose's Wreck. Aim at the visible iron clasp, fire, recover from a miss and watch the binding break. Preserve the optional Stormshot reward, `sc.code.open`/`sc.code.note`, old completed saves, host-shared opening and the main boat/voyage. See docs/design/SHIPWRECK_BALLISTA_2026-10-10.md. No custom SFX work.

## [Codex | 2026-10-10] Co-op class-effect parity continuation

Oliver's continuing all-around quality request includes his standing requirement that class skills act on enemies in co-op as they do in solo play. Source inspection found guest-only stun/slow/taunt, Death's Door and Final Curse delayed effects, plus a guest-only Execution kill. Preserve host enemy authority, existing class tuning, solo/PvP behavior and saves. Plan and verification: docs/design/COOP_SKILL_EFFECTS_2026-10-10.md. This focused transport fix does not certify every class combination or real-network timing.

## [Codex | 2026-10-10] Winding Cliffs optional chest action variety

Continuing Oliver's approved live-campaign quality pass and later instruction to remove reskinned order-guessing puzzles, replace the Winding Cliffs optional three-number chest lock with a physically traversed cargo-hoist release. Preserve the existing chest reward and flags (`hp.code.open`, `hp.code.claimed`, `hp.cliffcache`), main freight bridge, Skip route, shard locations, co-op story sharing, and completed saves. Old partial code inputs can be ignored. Inspect the normal-camera player action, fall recovery, chest reveal and old-save behavior before claiming the work shipped. See docs/design/HOLLOW_CLIFFS_CARGO_RELEASE_2026-10-10.md.

## [Codex | 2026-10-10] Winding Cliffs bridge and lookout evidence

U-2026-10-10-CONTINUE-CLIFF is a continuation instruction, not a new design approval. GOV-02, LV-02, LV-11, MAP-02 and FX-02 remain PARTIAL. Version 2.161.0 gives the existing seven-weight freight bridge a visible 1.5-second lowering motion and lit plate marks. One ordinary lookout guard is replaced by a named, larger Cliff warden with a telegraphed cone cleave and recovery opening; the upper rope bypass remains. Bridge, lift, chest, shard and story IDs are unchanged. Solo browser traversal, set-piece state and visual checks, two-page co-op phase/bridge mirroring, checkpoint and old-save checks passed. Human playtesting is still needed for the encounter's difficulty, pacing and art quality.

## [Codex | 2026-10-10] Lost Canyon signal pressure — planned

The same continuation authority supports a scoped Lost Canyon improvement under GOV-02, LV-02, LV-04, LV-11 and MAP-02. The one-time alarm guards currently appear too far from the freed south cage to fight; the cable path is a continuous staircase. Plan: a recoverable, collision-backed scaffold climb; a visibly active signal with capped, recurring host-owned reinforcements near the rescue yard until the cable is cut; quiet entry if cut first. Preserve all existing story, shard and save flags. Acceptance includes physical jump/miss recovery, normal-camera visual review, real enemy combat, full route, old save and co-op guest checks. Status: PLANNED, not shipped or human-playtested. See docs/design/LOST_CANYON_SIGNAL_PRESSURE_2026-10-10.md.

## [Codex | 2026-10-10] Lost Canyon signal pressure — verified implementation

Version 2.162.0 implements the scoped signal-tower climb and rescue alarm without changing story or reward IDs. Real jump/miss/recovery, guard pursuit and player damage, capped repeat waves, cut/quiet paths, full level route, old partial/completed saves, checkpoint, and two-page co-op state passed muted browser QA; static and story checks passed. The earlier PLANNED note above records the pre-implementation state. GOV-02, LV-02, LV-04, LV-11 and MAP-02 remain PARTIAL for the broader campaign; this is not a full-level or human-playtested signoff. See docs/design/LOST_CANYON_SIGNAL_PRESSURE_2026-10-10.md.

## [Codex | 2026-10-10] Campaign foot-soldier melee reach — planned

Under Oliver's continuing direction to make ordinary combat more engaging, correct the first-swing whiff found in the shared grunt and sentinel AI: its wind-up begins outside its actual hit range. Use one modest reach for both phases on standard campaign walkers, preserving wind-up, avoidance, cover, tutorial trial difficulty, special bosses and other modes. Co-op enemy snapshots must carry the reach. Audit evidence and acceptance: docs/design/CAMPAIGN_MELEE_REACH_2026-10-10.md. Status: PLANNED, not shipped or balance-playtested.

## [Codex | 2026-10-10] Campaign foot-soldier melee reach — verified implementation

Version 2.163.0 gives standard campaign walkers and the watch sentinel eight units of consistent wind-up/hit reach, while preserving timing, damage, dodge, cover, trial and side-mode tuning. Muted browser first-hit, dodge, wall, snapshot and trial tests passed three times, with prior co-op melee, campaign pursuit, Briar combat roles and canyon alarm/co-op checks passing. The earlier PLANNED note records the pre-implementation state. The broad natural-combat sweep has a separate Galewisp failure in Lost Canyon that remains unconfirmed as a gameplay defect; investigate independently. Global combat quality and balance remain PARTIAL pending human playtesting. See docs/design/CAMPAIGN_MELEE_REACH_2026-10-10.md.

## [Codex | 2026-10-10] Galewisp cover and dive — planned

The Lost Canyon Galewisp audit found two concrete player-visible defects: it gets stuck directly over a sheltered player beneath a raised bracket, and in open ground its wind-up freezes it above actual contact height, causing early attacks to miss. Under the approved enemy reliability/combat-quality work, give this campaign flyer a stable edge-of-cover hover and a visible descent during its warned attack. Preserve cover safety, dodge, damage, trial tuning, other flyers, saves and existing SFX. Verify in a muted browser; status PLANNED, not balance-playtested. See docs/design/GALEWISP_COVER_DIVE_2026-10-10.md.

## [Codex | 2026-10-10] Galewisp cover and dive — verified implementation

Version 2.164.0 gives this campaign flyer an edge-of-cover perch, a raised-platform strike-clearance check, and a visible descent to contact height through its warned attack. A generic random role had sometimes turned Galewisps into self-destructing exploders; Galewisps now consistently keep their dive. The original PLANNED note above records the pre-implementation state. A 20-run muted browser cover/hit/dodge check, static gate, Lost Canyon route/checkpoint/climb/old-save/co-op checks, campaign pursuit, Briar combat roles and enemy navigation passed. The broad natural-combat sweep's under-platform Galewisp coordinate remains an invalid attack expectation because the platform is cover. Overall combat quality remains PARTIAL pending human playtesting. See docs/design/GALEWISP_COVER_DIVE_2026-10-10.md.

## [Codex | 2026-10-10] Ruined Keep arrow-post wall and caster — planned

The upper arrow-post caster can walk into a player on the same platform without firing because the eastern fortress wall physically overlaps that platform and blocks line of sight despite the platform being traversable. Lower that single wall below the post floor so it remains a ground barrier and architectural support without dividing the upper fight. Preserve the western wall, post quest, routes, rewards, save and co-op identifiers. Verify real player damage, ground collision, visual readability and regressions; status PLANNED, not playtested. See docs/design/RUINED_KEEP_ARROW_POST_SIGHTLINE_2026-10-10.md.

## [Codex | 2026-10-10] Ruined Keep arrow-post wall and caster — verified implementation

Version 2.165.0 lowers only the eastern wall below the 150-unit arrow-post platform, preserving its ground-level barrier and the western wall. The caster now has a clear upper sightline, releases projectiles and damages an exposed player instead of walking into them silently. A three-run muted browser check verified ground collision, ground cover and upper sightline; normal-camera art, full Keep route, checkpoint reload, co-op, escort-defense, unit content and static gate checks passed. The earlier PLANNED note is retained as pre-implementation history. The broader campaign terrain and enemy-quality requirements remain PARTIAL pending human playtesting. See docs/design/RUINED_KEEP_ARROW_POST_SIGHTLINE_2026-10-10.md.

## [Codex | 2026-10-10] Great Furnace worker escort

Oliver's ongoing campaign-quality direction favors visible, purposeful combat and escorts with vulnerable NPCs over repeated nearby-button orders. The required Great Furnace evacuation currently asks for two bell presses in one of two orders, then moves invulnerable workers automatically. Replace that input pattern with a worker escort along the existing lower-floor-to-break-room route. The work bell begins the attempt; Legion attackers pursue individual workers, whose health is visible. A fallen worker causes a clear reset and retry, with no loss of the rest of the level. Stopping the western transport chain before starting retains the quiet route's reduced enemy response. Preserve `gf.evacuated`, other quest and reward identifiers, prior completed saves, main cooling/office route, host-owned co-op enemy and escort authority. Old partial `gf.bells` state may be ignored. See docs/design/GREAT_FURNACE_WORKER_ESCORT_2026-10-10.md. Custom SFX remain on hold.
## [Codex | 2026-10-10] Palace Courtyard balcony route choice

Oliver's standing campaign-quality direction calls for purposeful alternate paths and fewer serial interactions. The live Palace Courtyard currently requires both west and east balcony locks before the visible sunbeam works, although either balcony physically leads to the mirror terrace. Let either balcony release enable the main light puzzle after the fountain is restored. Keep the second balcony explorable as an optional shortcut, with its guard or garden approach intact. Preserve Grace/Victor, the mirror puzzle and door, rooftop and garden rewards, existing west/east/open save flags, co-op authority and completed saves. Old saves with either balcony already open must enable the beam. Verify both single-balcony routes physically, main progression, optional second lock, old saves and guest interaction in a muted browser. See docs/design/PALACE_COURTYARD_ROUTE_CHOICE_2026-10-10.md. Custom SFX remain on hold.

## [Codex | 2026-10-11] Winding Cliffs freight bridge — planned

Oliver's standing campaign-quality direction rejects repeated adjacent-button combinations. The required Winding Cliffs bridge still uses a 2/3/5 weight sum and a wrong/right brake. Replace that player action with a visible loaded cart rolling onto a pressure plate, then release the bridge winch. Preserve the real bridge crossing, optional cargo climb, route, dialogue IDs, hp.bridge, old solved/finished saves, host-owned co-op progress, and all rewards. Verify normal-camera causality, the premature-brake response, cart collision, physical traversal, old saves and a guest push. This is PLANNED, not shipped or human-playtested. See docs/design/WINDING_CLIFFS_FREIGHT_CART_2026-10-11.md. Custom SFX remain on hold.

## [Codex | 2026-10-11] Winding Cliffs freight bridge — verified implementation

Version 2.166.0 retires the player-facing 2/3/5 weight bank and wrong-brake guess. A loaded rail cart now rolls from a clear left siding onto a sinking, lighting floor plate; the player then releases the far bridge winch. The old `hp.weight.open` flag remains as a save-compatible internal readiness alias; `hp.bridge`, route, rewards, optional cargo climb and lookout branches keep their meanings. An old partial weight mask does not count as ready, while old ready/completed saves load the cart docked. Muted browser QA passed normal E prompts and blocked/ready winch, cart collision and motion, 118-waypoint physical route, both lookout approaches, optional cargo chest, guest-owned co-op push/winch, checkpoint and old partial/ready/completed saves; story, guidance and dialogue logic checks passed. GOV-02, LV-02, LV-11 and MAP-02 remain PARTIAL for the full campaign. Human playtesting is still needed for puzzle feel and art. See docs/design/WINDING_CLIFFS_FREIGHT_CART_2026-10-11.md. No custom SFX work.

## [Codex | 2026-10-11] Long Ascent stair-catch consequence — planned

Oliver’s standing Castle Duskmoor direction calls for a massive, purposeful ascent with visible consequences for the player’s actions. The live lower and upper stair catches are required story flags but do not affect the staircase until the summit gate, so they play like remote checklist switches. Add collision-backed, visibly retracting bars shortly beyond each catch; retain `la.lower`, `la.upper`, all routes, shards, prisoner rescue, vault, boss entry, co-op authority and prior saves. Remove duplicated broken-flight instructions. See docs/design/LONG_ASCENT_STAIR_CATCHES_2026-10-11.md. Status: PLANNED; browser route, co-op and save QA remain required. No custom SFX.
## [Codex | 2026-10-11] Castle and palace detailed scenery loader — planned

Fresh browser QA of the Long Ascent catch work exposed a shared rendering failure: `world3d.js` loads the detailed scenery kit from `deep-art.js?v=2135`, while six castle/palace art wrappers import a distinct `?v=2074` module instance and fail at `kit.get(name)`. The renderer falls back to generic voxels. Align the wrapper imports with the kit loader, refresh their `world3d.js` module URLs, and verify the affected scenes actually build their detailed art. Preserve geometry/gameplay and unrelated pending file edits. See docs/design/LONG_ASCENT_STAIR_CATCHES_2026-10-11.md. Status: PLANNED pending browser checks.
## [Codex | 2026-10-11] Long Ascent stair catches and castle/palace art — verified implementation

Version 2.167.0 makes each existing lower/upper catch retract a collision-backed barred opening on the next spiral flight. Old la.lower/la.upper flags start the matching bars open; host and guest share the change. A brief camera glance shows the grilles moving, while a closer overview keeps the player in view through the tower. The duplicated stair note is shortened. Six castle/palace art wrappers now import the same loaded deep-art module, fixing the generic-voxel fallback without altering story or rewards. Muted browser QA passed both gate collisions and interactions, old partial save, full Long Ascent route, combat, checkpoint, two-page co-op and six-scene art build. Human playtesting still determines gate readability, pacing and visual quality. The broader campaign-quality requirements remain PARTIAL. See docs/design/LONG_ASCENT_STAIR_CATCHES_2026-10-11.md. No custom SFX work.
## [Codex | 2026-10-11] Sky Library optional crossing work begins

The approved campaign-puzzle and parkour overhaul applies to the SP-03 shelf branch. The current clustered three-handle `[1,2,3]` combination is a verified instance of the repetitive interaction pattern Oliver reported. Replace it with two separated mechanisms that visibly unfold a physical, recoverable shelf route. Preserve Simon, the optional reward, the independent main path, co-op shared state, and completed saves. Grounded plan: `docs/design/SKY_LIBRARY_SHELF_CROSSING_2026-10-11.md`. This is an implementation slice, not a claim that the whole campaign is redesigned.

## [Codex | 2026-10-11] Sky Library shelf crossing — verified implementation

Version 2.168.0 replaces the optional SP-03 three-handle combination with a two-stage folding-shelf crossing. The near crank opens two shelves; the far crank opens four more, and the player must traverse the changing route. A missed jump lands on lower catch shelves and can return to the near landing. Simon, the shard, the independent main route, and old completed saves remain intact. Browser QA covered physical traversal, failure/recovery, checkpoint-story states, co-op sharing, and normal-camera frames. Human playtesting remains open; campaign-wide puzzle/level quality remains PARTIAL. No custom SFX work. See docs/design/SKY_LIBRARY_SHELF_CROSSING_2026-10-11.md.
## [Codex | 2026-10-11] Deep Ice Caves side-channel spill — planned

Oliver's approved puzzle-variety and optional Rift Shard direction applies to the remaining three-toggle FF-04 channel. The actual player action is still cycling adjacent controls to mask 5. Replace it with an elevated maintenance climb to release a visible hanging plug into the spill, diverting water through the chiller and freezing the existing side bridge. Preserve the independent main float crossing, `ic.channel.clue`, `ic.channel.open`, FF-04, old completed saves, host-owned co-op state, and the basin's dry recovery. Old incomplete mask values may be ignored. Verify physical traversal, missed-jump recovery, inaccessible release from the floor, visible cause/effect, prior saves and co-op in a muted browser. See docs/design/DEEP_ICE_SIDE_SPILL_2026-10-11.md. This is PLANNED, not shipped or human-playtested. No custom SFX work.

## [Codex | 2026-10-11] Deep Ice Caves side-channel spill — locally verified

Version 2.169.0 implements the approved optional FF-04 action replacement: climb five service ledges, release the hanging plug, see spring water divert through the chiller, then cross the frozen side bridge. The main float route, Professor Ellis and Hugo quests, shard identity, and host-owned co-op story state remain intact. The optional tracker now stays active until FF-04 is collected. Old completed flags recreate the open crossing; old partial mask input is harmless. Muted browser checks passed physical climb, miss/recovery, floor-distance gating, open bridge, shard pickup, prior states, checkpoint, full cave route, main float route and two-page co-op. Human playtesting is still needed for challenge, visuals and camera feel. Campaign-wide quality remains PARTIAL. No custom SFX work. See docs/design/DEEP_ICE_SIDE_SPILL_2026-10-11.md.
## [Codex | 2026-10-11] Homefields granary interaction replacement — planned

Oliver's standing campaign-quality direction rejects adjacent combination inputs with only different story dressing. The optional Homefields granary still uses precisely that pattern (1/2/4 handles, target 5). The approved existing-level improvement work supports replacing it with a visible grain path from the climbable loft to a hanging basket and store-room pulley. Preserve the open-door flag, cache/reward, notes, co-op authority and old saves. The far camera must also leave the barn interior legible. This is a scoped implementation of the existing direction, not a new user-authored lore decision or a claim that Homefields is finished. See docs/design/HOMEFIELDS_GRANARY_CHUTE_2026-10-11.md.

## [Codex | 2026-10-11] Homefields granary route — locally verified

Version 2.170.0 replaces the three weight toggles with a loft hopper, aimable trough, visible grain flow and a hanging basket that lifts the physical store-room door. Releasing grain before aiming the trough visibly spills it and still permits a solve; the lower and upper controls work in either order. The classic camera no longer fills with roof trim inside the barn. The existing open/cache flags, reward, note ID and co-op authority remain; old completed saves start open and old partial weights are ignored. Muted browser QA passed the physical loft approach, floor-height gating, before/after door collision, checkpoint reload, two-page co-op and once-only claim, alongside story-state tests. The journal notice also moves clear of a simultaneous chest reveal and minimap. This remains one optional Homefields improvement; campaign-wide quality and human puzzle feel remain PARTIAL. See docs/design/HOMEFIELDS_GRANARY_CHUTE_2026-10-11.md. No custom SFX work.
## [Codex | 2026-10-11] Broken Walls return-request hoist — planned

Oliver's standing request for varied, physical campaign puzzles also applies to the Quartermaster's Food for the Refuge side quest. Its live 3/5/7 nearby-weight sum is another repeat of the rejected interaction pattern. Replace it with an optional, recoverable service-ledge climb to an upper hoist brake and a visible food-basket descent, while keeping the existing quest/reward/save IDs, the independent chamber trial and the main prison route. Grounded plan and acceptance: docs/design/RUINED_KEEP_SUPPLY_HOIST_2026-10-11.md. This is a scoped quality pass; human playtest remains necessary. No custom SFX work.

## [Codex | 2026-10-11] Broken Walls return-request hoist — locally verified

Version 2.171.0 implements that physical climb and visible hoist. The normal-prompt brake release is height gated, missed jumps return to the chamber floor, the tracker follows the lowered basket, and food collection becomes durable ready progress immediately. Old partial weight values stay unsolved; old open saves stay open with an updated clue. Ready/done saves show an opened, empty hoist. Quest/reward identifiers, the chamber shield trial and main route remain. Muted browser route, return-quest flow, legacy-shaped save reload, two-page co-op, full Keep route, static/story and dialogue checks passed. Human difficulty and visual feel remain unverified. See docs/design/RUINED_KEEP_SUPPLY_HOIST_2026-10-11.md. No custom SFX work.

## [Codex | 2026-10-11] Ruined Keep lift winch — planned

The ongoing approved campaign-quality work applies to the required dungeon lift: retire the adjacent three-weight sum, use a moving-platform winch driven by the player's walk around the handle, visibly raise the rescued group with the player, and allow retry after release or fall. Preserve kd.lift.open/kd.transfer, checkpoint compatibility, co-op control and late-rider cycling. See docs/design/RUINED_KEEP_LIFT_WINCH_2026-10-11.md. Human playtest remains outstanding; no custom SFX work.
## [Codex | 2026-10-11] Ruined Keep lift winch — locally verified

Version 2.172.0 implements the approved physical lift action, readable rig and live tracker. Solo movement, release/reversal, two-client co-op and disconnect, checkpoint and old completed/partial saves, the full dungeon route and its optional branches passed muted browser QA. `kd.lift.open`/`kd.transfer` retain their meaning. A transient story-file request now retries to protect campaign dialogue loading. Human puzzle feel and final art remain unverified. This does not claim the campaign-wide redesign is finished. No custom SFX work. See docs/design/RUINED_KEEP_LIFT_WINCH_2026-10-11.md.

## [Codex | 2026-10-11] Ruined Keep lower works press crossing — planned

Oliver's later puzzle-variety direction rejects repeated nearby combination controls. The optional lower works still has two consecutive weight-answer banks. Replace those controls with a visible, staggered press corridor and a reachable emergency brake beyond it. Hits should cost some health and return the player to safe floor; stopping the machine opens the existing `kd.deep.open` gate and RK-03. Preserve old completed saves, main rescue, optional drain, co-op authority and rewards. See docs/design/RUINED_KEEP_LOWER_WORKS_2026-10-11.md. This is planned until browser verification. No custom SFX work.

## [Codex | 2026-10-11] Ruined Keep lower works press crossing - locally verified

Version 2.173.0 replaces the two optional lower-works weight-answer banks with three staggered, visible counterweight presses and a side-mounted emergency brake. Warning lamps, moving plates and safe waiting floor make the interaction spatial; a hit costs modest health and knocks the player back before the press. The brake stops the machine, opens the existing `kd.deep.open` gate and exposes RK-03. The obsolete weight and latch inputs are inactive. Old completed saves keep the gate open; old partial bank values cannot bypass the crossing. Main rescue, Sly, drain, rewards and host-owned co-op actions remain. Node/static checks plus muted browser traversal, deliberate hit, visual states, full route, checkpoint, two-client co-op and legacy save checks passed. Human challenge and art judgment remain open. No custom SFX work. See docs/design/RUINED_KEEP_LOWER_WORKS_2026-10-11.md.
## [Codex | 2026-10-11] Lost Canyon north crossing — planned

Continue Oliver's approved campaign quest-variety work: the exposed north cage becomes a damageable two-prisoner crossing with meaningful enemy targeting, visible health, ambushes and retry; the sheltered south release stays a faster contrast. Cutting the existing signal cable first reduces pressure. Preserve `lc.north` as the durable safe-at-shelter completion, make old completed saves remain complete, and preserve all other story, shard and co-op outcomes. See docs/design/LOST_CANYON_NORTH_CROSSING_2026-10-11.md. This is scoped work, not a claim that the campaign is fully polished. No custom SFX.

## [Codex | 2026-10-11] Lost Canyon north crossing — locally verified

Version 2.174.0 makes the exposed north release a 20-second, two-prisoner escort with visible health, two ambush waves, live enemy targeting, a walkable evacuation lane, retreat/retry on failure and a quiet-route advantage for cutting the alarm cable first. The south cage stays a quick sheltered release. `lc.north.open` separates the open cage from the existing durable `lc.north` safe-at-shelter completion. Old completed and partial saves reload; all five Hollow Pass shards, Ruth's reward, alarm patrols, full canyon route and two-client story state remain. The prisoners use visually distinct civilian models. Static and muted browser QA passed. Human pacing, difficulty and art remain unverified; campaign-wide quality remains PARTIAL. No custom SFX work. See docs/design/LOST_CANYON_NORTH_CROSSING_2026-10-11.md.

## [Codex | 2026-10-11] Castle Gates broken drain crossing — planned

Continue Oliver's approved puzzle-variety and purposeful-parkour direction without replacing the Castle Gates map or altering its disguise/assault choice. The two adjacent bridge catches and wheel currently repeat one button interaction. Replace the middle drain floor with an offset masonry traversal to one far-bank brake, retain `cg.catch.west` as the durable release flag, and make the existing wheel lower a visibly moving bridge. Keep `cg.catch.east` loadable as a retired partial-save flag; keep `cg.bridge.open`, all rewards and story outcomes. See docs/design/CASTLE_GATES_DRAIN_CROSSING_2026-10-11.md. This is a scoped implementation, awaiting browser and human playtesting; no custom SFX work.

## [Codex | 2026-10-11] Castle Gates route correction during browser QA

The first normal-camera check showed the far drain bank still led directly toward the court, making the bridge requirement artificial. Remove that outlet. The brake instead lowers a return walkway to the near-bank wheel, and the lowered bridge becomes the actual court crossing. This refines the planned scoped change in CASTLE_GATES_DRAIN_CROSSING_2026-10-11.md before release; the infiltration and assault choice remains unchanged.

## [Codex | 2026-10-11] Castle Gates drain crossing — locally verified

Version 2.175.0 replaces the two adjacent bridge catches with offset, collision-backed masonry jumps to one brake. The brake creates a walkable return route to the near-bank wheel; that wheel lowers the only walkable bridge into the court. A miss incurs the existing fall toll and returns to solid ground. `cg.catch.west`, `cg.bridge.open`, reward IDs, Roland's infiltration/assault branches, and legacy `cg.catch.east` save data remain. Static and muted-browser movement, E-key, route, combat, disguise, checkpoint, old-state, navigation and two-client checks passed, with raised/lowered normal-camera inspection. Oliver's human playtest still decides feel and final art. Campaign-wide quality remains partial. No custom SFX work. See docs/design/CASTLE_GATES_DRAIN_CROSSING_2026-10-11.md.

## [Codex | 2026-10-11] Shipwreck Shore hull cargo release — planned

Continue Oliver's approved campaign puzzle-variety direction on the optional SC-01 hatch. The live three adjacent numbered weights repeat the interaction pattern he rejected. Replace them with a visible suspended cargo cage and timed release against a marked beam. Preserve `sc.hull.open`, the lower ramp and shard, all main voyage/story outcomes, host-owned co-op state and old saves. Old partial weight values must become inert while completed saves keep the hatch open. See docs/design/SHIPWRECK_HULL_CARGO_RELEASE_2026-10-11.md. This is a scoped implementation pending browser and human playtesting; no custom SFX work.

## [Codex | 2026-10-11] Shipwreck Shore cargo release — locally verified

Version 2.176.0 replaces the three numbered weight toggles with one timed, visible cargo-cage release. A missed pull keeps the hatch shut; a correct pull moves the beam and opens the same lower ramp to SC-01. The lever was moved aside after a normal-camera check so the swinging cargo and mark remain visible. Existing `sc.hull.open`, shard, boat and story rewards remain stable; old partial weights are inert and completed saves load with the hatch open. Static, normal E-key, full shore, voyage, checkpoint, old-save and host/guest browser checks passed. Human playtesting still decides timing feel, clarity and visual quality. The larger campaign-quality effort is not complete. No custom SFX work.

## [Codex | 2026-10-11] Palace Courtyard mirror cause and effect — locally verified

Continue Oliver's approved puzzle-readability and level-quality direction. The Palace already simulated a spatial sunbeam, but normal-camera presentation was too faint to understand by observation. Version 2.177.0 makes each face turn, projects the active ray onto the marble, marks its direction and misses, and lights the library receiver and threshold on success. Keep `pc.light.mask`, `pc.light.open`, routes, reward IDs and co-op story authority. Old complete states lacking a mask render a solved beam. Muted-browser initial, mistaken, partial, solved and old-complete visuals; full courtyard, checkpoint and two-client checks; and node story checks passed. Human puzzle feel remains unverified. The campaign-wide quality pass remains partial; no custom SFX work. See docs/design/PALACE_SUNBEAM_READABILITY_2026-10-11.md.
## [Codex | 2026-10-11] Great Furnace cooling room — scoped plan

Continue Oliver's approved campaign puzzle-variety, combat and visible-causality direction. Replace the required three nearby round/square/triangle cooling inputs with a physical emergency pedal: stand on it to drive water and defend it from Legion attackers; stepping off pauses and reverses cooling. Preserve the existing `gf.cool.open` save truth, broken bridge, all optional branches, workers, writings, rewards and host-owned co-op state. Old partial sequence values are inert; completed saves stay complete. See docs/design/GREAT_FURNACE_COOLING_PEDAL_2026-10-11.md. This is a scoped implementation pending browser and human playtesting. No custom SFX work.

## [Codex | 2026-10-11] Great Furnace cooling room — locally verified

Version 2.178.0 replaces the three-input bank with a held floor pedal that moves visible cooling water and lowers the heat gauge during three Legion attack waves. Leaving the pedal reheats the crossing; anyone in the co-op party may hold while the host owns completion. Existing `gf.cool.open`, bridge, writings, shards, Cinder and other branches remain. Old partial values are inert; old completed saves rebuild the bridge. Node and muted-browser normal-movement, full-route, checkpoint, guidance and host/guest checks passed. Oliver has not yet playtested combat feel or final art, and the campaign-wide redesign remains open. No custom SFX work. See docs/design/GREAT_FURNACE_COOLING_PEDAL_2026-10-11.md.
## [Codex | 2026-10-11] Iron Halls weapon-line shutdown — scoped plan

Oliver's later requirement for varied, physical puzzles with visible consequences supersedes the old three-control input sequence in Iron Halls. Keep the earlier timed-hammer requirement by making the hammer affect a pushable drive sled. Retain `ih.line.open`, the worker/cart prerequisites, story and rewards, old completed saves and host-owned co-op state. This is a scoped improvement under the standing campaign-quality approval; it is not a claim that the whole level is complete. See docs/design/IRON_HALLS_DRIVE_SLED_2026-10-11.md. No custom SFX work.

## [Codex | 2026-10-11] Iron Halls physical shutdown — locally verified

Version 2.179.0 replaces the required three-control sequence with a pushable scrap sled, warning hammer and visible drive-gear stop. Worker shelter and cart repair remain prerequisites; `ih.line.open` stays the save and co-op completion truth. Legacy partial control values are inert; old completed saves reopen the route. Muted-browser idle, hit/retry, complete route, checkpoint, old-save, journal and guest-operated co-op checks passed. The parked hammer was raised after visual inspection showed it obstructing the camera. Oliver has not yet judged the challenge or final art in a playtest. Campaign-wide quality remains partial. No custom SFX work.
## [Codex | 2026-10-11] Long Ascent service vault brake — planned

Under Oliver's continuing campaign-quality direction, replace the optional two-wheel four-mark service-vault combination with a supported overhead rack climb and one brake release. Preserve `la.vault.open`, CD-03, the worker rescue, service lift, summit route, old completed saves and co-op sharing. Old partial wheel positions may be ignored. The route needs visible cable-and-bar consequences and a safe missed-jump return. Verify real traversal, normal-camera presentation, checkpoint and prior saves before marking this shipped. See docs/design/LONG_ASCENT_VAULT_BRAKE_2026-10-11.md. Custom SFX remain on hold.

## [Codex | 2026-10-11] Long Ascent service vault brake — locally verified

Version 2.180.0 replaces the adjacent two-wheel combination with six supported rack ledges above the linen room, a recovery shelf and one high brake. Pulling the brake retracts the bars and retains `la.vault.open` and CD-03; old partial wheel values are inert, and old completed saves load with the vault open. The player can see the cable and bars respond. The service-vault entrance has a clear masonry opening and the beds no longer obscure it. The voice manifest is now fetched once per shared in-flight request, with bounded success caching and retry after failure, instead of once for every dialogue book. Node and muted-browser checks covered the physical climb, miss/retry, old partial/completed saves, two-client co-op, checkpoint and full ascent route. Human playtesting remains for challenge and visual quality. See docs/design/LONG_ASCENT_VAULT_BRAKE_2026-10-11.md. No custom SFX work.

## [Codex | 2026-10-11] Black Woods upper signal route — planned

Oliver's approved early-campaign parkour, meaningful route-choice and environmental-clarity requirements apply to Black Woods. The live upper cable approach is currently a continuous raised walkway of 34 overlapping slabs, despite Lewis describing it as a climb. Replace that walkway with separated, supported timber perches and a visible route toward the existing horn, while keeping the ground crank, upper cable, BR-03 loft, Beth rescue, animal-track secret, flags, co-op and prior saves. The normal camera must show solid footing and a believable signal landmark. See docs/design/BLACK_WOODS_SIGNAL_CANOPY_2026-10-11.md. This is planned until real traversal and visual checks pass; no custom SFX work.

## [Codex | 2026-10-12] Black Woods signal canopy, v2.181.0

Replaced the continuous eastern signal walkway with 21 spaced, tree-supported timber perches, a recognizable horn belfry and the optional BR-03 loft spur. A missing floor connection below the descent now leads back to the north trail. The ground crank, upper cable, story flags and reward identities remain intact. Muted real-browser checks passed the full climb and descent, optional shard, deliberate miss/retry, ground route, banked-shard reload, older partial/completed save, two-client co-op, generic 3D and voxel fallbacks, story tests and syntax. Start, middle and signal-deck frames were inspected for visible footing and controls. Human challenge and final art assessment remain open; the campaign-wide quality pass remains in progress. No custom SFX work. See docs/design/BLACK_WOODS_SIGNAL_CANOPY_2026-10-11.md.

## [Codex | 2026-10-12] Campaign-wide independent-playtest pass - requested

Oliver requested: "Please make one big final push across so levels to get it really ready for new players to play test. Do a massive graphical upgrade to all assets to increase detail and look for any visual issues like assets clipping and fix. And any other issues you may find along the way please fix". Apply this to the existing campaign and current approved story. Begin with the shared scenery/material weaknesses confirmed in a browser sweep of all 16 halves, inspect asset placement and collision, and run fresh-player progression/save/co-op checks. Preserve the colorful adventure preference and custom-SFX hold. See docs/design/CAMPAIGN_PLAYTEST_READINESS_2026-10-12.md; do not mark the wider game fully polished solely from automated checks.
## [Codex | 2026-10-12] Campaign readiness pass - implemented and verified

v2.182.0 applies the requested push to shared scenery in all eight campaign destinations, with brighter regional lighting, material detail, targeted architectural geometry, established nature assets, two corrected NPC placements, coastal/deep camera obstruction fixes and readable scene introductions. v2.181.0 also fixed and physically checked the Black Woods climb/descent. Fresh creation, an actual pre-change save, 24 checkpoints, 24 scene renders, local two-client progression, route and fallback checks passed. See docs/design/CAMPAIGN_PLAYTEST_READINESS_2026-10-12.md and docs/art-validation/campaign-readiness-2026-10-12.json. The broad aspiration for a fully polished game remains open; automated verification does not replace outside human playtesting or mean every asset was rebuilt.

## [Codex | 2026-10-12] Further campaign core-improvement pass - requested

Oliver requested: "Ok we have a. Lot of usage left so do another round of these core improvements on the camp gain levels all around". Continue the approved campaign quality work on current levels after v2.182.0, inspecting actual play and scenery before choosing changes. Preserve story, earned progress, old saves and the custom-SFX hold; use measurable route/combat checks plus normal-camera visual review. Additional usage is not itself a reason to multiply cosmetic variants or repeat tests without a new risk.

## [Codex | 2026-10-12] Campaign footing and healing sites, v2.183.0

Continued the approved core campaign pass across all eight regions. Grounded authored enemies and their repeating patrols using bounded deterministic placement; explicitly corrected off-path guards. Repositioned 20 finite healing sites from unsupported/obstructed/stair locations onto adjacent clear floor. Added regional rest-site meshes, charge indicators and local reachable-only instructions. Rest charge and quest locks remain unchanged. Fixed the missing lower Thunder Cliffs lift dock, the inaccessible Lost Canyon cache and missing fallback scenery colors that could halt rendering. Updated misleading hub tips about campaign entry and kept progress.

Muted browser checks passed: 206 ground enemies across 16 halves, 39 patrol refills, 57 rest-site floor checks and actual healing at every unlocked finite site, eight regional visual samples, finite/spent/locked/unlimited healing, two real movement-and-E approaches, 134 Thunder Cliffs waypoints, class disguise behavior, 24 scenes in three camera modes, fresh creation, a pre-change save, 24 checkpoints and 11 local two-client progression checks. Pause and renderer fallback hide the contextual rest hint. See docs/art-validation/campaign-footing-2026-10-12.json and docs/design/CAMPAIGN_ENCOUNTERS_AND_REST_2026-10-12.md. Human playtest, real-network co-op and low-end performance remain unverified. This does not close the broader campaign quality goal. No custom SFX work. Preserve unrelated companion3d.js, prop3d.js and articulated-rigs.json edits.


## [Codex | 2026-10-12] Chest reference redesign — approved

Exact user request: "Btw you made the chests all one of color of their rarity, I want them redesigned to look more like these"
Reference: attached 1-Photo-1.jpg (1B511883-7627-4B56-84C8-C2344F5F1732), five chests from common to legendary. Visible brown timber throughout; plain iron, green patinated metal/leaves, silver and blue gems, violet ceremonial panels/crystals, then elaborate gold/red sun ornament. Progressively larger and more ornate. This corrects the existing monochrome rarity treatment; it does not change chest odds, rewards or placements. Preserve hinged lids, mimic breathing, one equipment item, the skippable reveal, personal co-op claims and saved outcomes. Grounded plan: docs/design/CHEST_REFERENCE_REDESIGN_2026-10-12.md.


## [Codex | 2026-10-12] Chest reference redesign — implementation evidence

All five shared rarity models implemented in v2.184.0; mixed timber/metal and increasing ornament replace the monochrome treatment. Existing loot/save contracts preserved. See docs/design/CHEST_REFERENCE_REDESIGN_2026-10-12.md and docs/art-validation/chest-craft-2026-10-12.json for bounded browser evidence. Human aesthetic acceptance remains open.


## [Codex | 2026-10-12] Return to campaign improvements — requested

Exact user request: "Ok once you finish making the chests look awesome, please get back to improving all the campaign levels all the way around". The chest redesign shipped as v2.184.0. Continue existing campaign improvements, using inspected shortcomings and normal-camera checks, while preserving current story, quests, save contracts and the custom-SFX hold. The next bounded pass addresses indistinct clue/pickup props across the campaign, interaction through solid walls, and stale quest wording about retaining earned progress. Scope and verification: docs/design/CAMPAIGN_OBJECTS_AND_INTERACTION_2026-10-12.md. The general campaign quality objective remains open.


## [Codex | 2026-10-12] Campaign object detail and interaction correctness, v2.185.0

Implemented 62 crafted clue/pickup props in all 16 campaign halves with 20 reusable models plus two supports. Corrected 17 unsupported, buried or obstructed placements. Solid-wall reach now applies both to local prompts and host story authority; coastal wall collisions match drawn height. Readables remain after reading; physical items disappear from persistent/shared pickup state. Fixed two misleading earned-progress journal messages, wind-caption placement and Shipwreck Shore cargo/chain obscuring the rudder pickup view.

Verified all mapped props, 18 pickup/save/deduplication flows, 238 state-appropriate interaction approaches, older save, 24 campaign checkpoints, 184 coastal movement waypoints, 12 guidance checks, 11 cooperative route checks and seven new cooperative clue/pickup checks. Representative normal-camera frames inspected in each half; selected evidence saved. See docs/design/CAMPAIGN_OBJECTS_AND_INTERACTION_2026-10-12.md and docs/art-validation/campaign-objects-2026-10-12.json. Co-op uses local browser packet relays, not public-network testing. Human feel, aesthetic acceptance and slower-device performance remain open; the broader campaign improvement request is not closed. No custom SFX. Unrelated companion3d.js and articulated-rigs.json edits excluded.


## [Codex | 2026-10-12] Custom 3D asset shortlist — requested, recommendations only

Exact user request: "Please also help come u with a list of assets that we should create detailed custom 3d models for that would significantly improve the  graphics". Created docs/design/CUSTOM_3D_ASSET_PRIORITIES_2026-10-12.md from current renderer/source and screenshot inspection. Proposed priority: natural terrain silhouettes, village/fortress architecture, traversal structures, functional machinery, then regional landmarks and purposeful dressing. Reuse good existing trees, preserve the latest chest/prop work and brighter color direction. The list and suggested first comparison batch are proposals, not evidence of user approval or implementation. No gameplay changed by this planning step.


## [Codex | 2026-10-12] Full campaign asset shortlist — approved for implementation

Exact user request: “I’d like you to improve every single asset you listed in every single level ! Do it now”. This explicitly approves all nine model families and all eight regional landmark groups in docs/design/CUSTOM_3D_ASSET_PRIORITIES_2026-10-12.md. The earlier recommended comparison batch is no longer a scope limit. Apply appropriate families throughout the existing campaign, preserving layouts, collision, parkour, stateful machinery, story, saves, co-op and the custom-SFX hold. Reuse the established higher-quality trees. Continue the brighter colorful stylized fantasy direction. Implementation and evidence are tracked in docs/design/CAMPAIGN_CRAFT_IMPLEMENTATION_2026-10-12.md; do not equate automatic coverage checks with human aesthetic acceptance.


## [Codex | 2026-10-12] Full campaign environment shortlist implemented — v2.186.0

All nine approved environmental model families now have appropriate upgrades across all eight campaign regions. Added a 59-model reusable procedural library, fitted kit replacements and 678 authored components across 24 campaign scene snapshots, including cottages/mill/barn, cliffs/caves, bridges/cages, rescue lift, laboratory, furnace/presses, wrecks/crane/ballista, palace fountain/mirrors/library, and castle gate/stair/lift/throne surroundings. Retained good mature trees, working ship, and existing detailed machinery where appropriate. Four standalone library variants (door, scaffold, perch, shelf) are not blindly inserted; their campaign roles use integrated cottage detail and fitted improvements to existing route structures.

Geometry is cached, merged, instanced and distance culled. Moving parts follow the existing gameplay state; story, loot, saves and route collisions remain intact. Title > Dev previews > Campaign environment opens the model workshop. Verified 24 campaign scenes, 59 workshop models, 12 mechanism assertions, unchanged imported-kit bounds, 238 reachable interactions at the appropriate puzzle state, prop footing, 24 checkpoints, pre-change save, seven local co-op clue/pickup checks, and 184 coastal waypoints. Visual review corrected duplicate furnace bodies, dark lantern casings, canopy/camera obstructions, rock artifacts and workshop phone framing. See docs/design/CAMPAIGN_CRAFT_IMPLEMENTATION_2026-10-12.md and docs/art-validation/campaign-craft-2026-10-12.json. Human aesthetic acceptance and low-end/public-network testing remain open. Broader campaign improvement goal remains open. No custom SFX work. Excludes unrelated companion3d.js/articulated-rigs.json edits.

## [Codex | 2026-10-12] Coherent campaign geography and contextual falls

U-GEO-20261012 approves revising existing campaign terrain/layout to read as real environments, not floating paths above arbitrary hazards. Enclose Ruined Keep courts/dungeons; use wooded/fenced Briar borders; preserve real mountain, lava, coast and tower risks; connect Sunspire gardens/ascent to a monumental palace/library with meaningful side patios and routes. Preserve quests, secrets, parkour, saves and co-op. This supersedes the previous art pass's no-layout-change constraint for this request. Exact source: docs/requirements/USER_SOURCE_2026-10-12_GEOGRAPHY.md. Grounded plan/evidence: docs/design/CAMPAIGN_GEOGRAPHY_2026-10-12.md. Status: PLANNED/IN PROGRESS, not shipped. Suggested Duskmoor grab/throw enemies are deferred combat design, not silently implemented.

## [Codex | 2026-10-12] Intentional route connections

U-GEO-20261012-B adds explicit emphasis on how paths connect and navigate, beyond exterior boundaries. Apply purposeful primary routes, readable junctions, structurally plausible stairs and destination-led branches; do not merely wrap the existing fragmented strips in walls. Exact follow-up preserved in USER_SOURCE_2026-10-12_GEOGRAPHY.md. Implementation belongs to the same geography pass.

## [Codex | 2026-10-12] Preserve scale; improve materials

U-GEO-20261012-C: retain the large footprint and exploration scale of existing campaign levels. Improve plain walls/floors through region-appropriate texture and material definition, prioritizing shared tiled textures over additional polygon detail. See preserved exact source. Part of the ongoing geography pass.

## [Codex | 2026-10-12] Visual blueprints before further layout buildout

U-GEO-20261012-D requests intelligent overhead designs to inform the work. Produce reviewable plans for all sixteen campaign halves, preserving existing scale and exposing vertical layers, route purposes, optional loops, gates and intended hazards. Compare previous and updated geography, review before publishing and make accessible from title > Dev previews. Use plans before subsequent layout changes; preserve source-grounded verification and human-playtest limits.


## [Codex | 2026-10-12] Campaign geography, materials and blueprints — v2.187.0

Implemented U-GEO-20261012 and follow-ups B/C/D: purposeful terrain/boundaries across all eight campaign regions, connected Keep courts/dungeons, Sunspire garden axis and library rooms, and contextual recovery on ordinary ground. All 24 scene bounds retain their previous scale. Deliberate mill/lift/shelf/lava/moat gaps and route alternatives remain. Seven Keep/Sunspire route connections were physically checked; moved the records bookshelf out of its walking lane. Shared 512px painted surfaces add floor/wall definition without tessellation; large walls use textured relief rather than grids of tiny brick meshes.

Title > Dev previews > Campaign blueprints opens sixteen interactive plans with previous/updated footprints, actual routes, height slices/profiles, real objective markers and authored branch purposes. The latest request arrived mid-build: plans review this pass before publication; subsequent layout changes begin with blueprint updates. Correctly mark Thunder's lift and the library records as optional.

Validated 123 geography assertions, 238 state-appropriate interaction approaches, 24 scene renders, 24 checkpoint restores, pre-change save, twelve mechanism behaviors, palace alternative routes, prison repeated lift travel, seven local co-op pickup/clue assertions, targeted movement/climbs and 55 desktop/phone blueprint checks. Repaired the old Thunder route-only test fixture so a legitimate rank-up choice no longer stalls its movement; race/hydra traversal passes. Scope/results: docs/design/CAMPAIGN_GEOGRAPHY_2026-10-12.md and docs/art-validation/campaign-geography-2026-10-12.json. Human pacing/aesthetic acceptance and slower-device/public-network tests remain open. No custom SFX work. General campaign quality objective remains open. Unrelated companion3d.js/articulated-rigs.json changes excluded.


## [Codex | 2026-10-12] U-BRIAR-JOURNEY-20261012 — approved sequential finishing pass

User approves the preceding plan: finish current campaign levels one at a time, starting with Briar’s new-player journey. Preserve full scale and existing progress; review actual navigation, combat, puzzles, optional routes and presentation, followed by browser/save/co-op checks. Source: requirements/USER_SOURCE_2026-10-12_BRIAR_JOURNEY.md; grounded plan: design/BRIAR_JOURNEY_2026-10-12.md. Affects GOV-02/03/07, LV-01/02/04/05/07 and U-GEO-20261012. Status: in progress. No claim of full campaign completion or human acceptance.


## [Codex | 2026-10-12] Briar player journey — v2.188.0

Implemented the first region of the approved sequential campaign finishing pass. Live Homefields/Black Woods retain their large bounds, optional granary/orchard/canopy/root routes, rewards and existing detailed assets. Joined trails and nine destination boards clarify navigation. The mill now uses a movable grain crate and pressure plate, with a visible sluice, interrupted water, jammed wheel and lowering bridge. One co-op operator owns the crate; reset/disconnect and old partial/completed states remain safe. Mara activates the escape task on delivery. Two signal defenders now occupy their intended ground storey, and superseded mill notices clear from the overlay without deleting journal entries.

Validation passed: 20 main-route assertions across 69 physical movement waypoints to the Brute checkpoint; seven existing optional-route/combat regressions; seven two-client co-op checks; four saves created by the v2.187 main HTML preserving gold, character/class XP, equipment and name; uncut normal-camera mill interaction with mistake/recovery; actual attacks by both corrected ground guards; 55 desktop/phone blueprint checks; story, authority, Briar and syntax tests. Navigation fixtures stun enemies; combat probes are separate. Co-op transport is a local relay. Human pacing/art judgment, real-network behavior and low-end performance remain open.

See docs/design/BRIAR_JOURNEY_2026-10-12.md and docs/art-validation/briar-journey-2026-10-12.json. The broader campaign pass is still in progress; Hollow Cliffs is next. No custom SFX work. Unrelated companion3d.js and articulated-rigs.json edits are excluded.


## [Codex | 2026-10-12] U-HUD-PREVIEWS-20261012 — visual choices before rollout

User requests a less busy HUD and several visual alternatives to choose between before applying. Exact source and grounded plan: requirements/USER_SOURCE_2026-10-12_HUD_PREVIEWS.md (relative to docs/). Build an isolated, interactive comparison of Classic Compact, Adventure Focus and Combat Focus using actual game scenery and existing icons. Include exploration, combat, reading and co-op states. Add access from Dev Previews. No gameplay HUD replacement, preferences or saves change until a direction is selected. Broader campaign finishing remains open. Status: in progress.


## [Codex | 2026-10-12] HUD comparison previews — v2.189.0

Built three isolated choices: Classic Compact (familiar corners), Adventure Focus (map and objective together), and Combat Focus (health/mana with skills). Access: title > Dev Previews > HUD designs, or /design/hud-preview/. Real Briar scenery and existing icon art, five illustrative states (exploration, combat, reading, co-op, beginner), actual current-HUD comparison, desktop/laptop framing, full-size phone panning and fullscreen. Clickable skill cooldowns and clue dismissal/reopening demonstrate behavior. Optional gear/gold stays available. The preview never loads the game or reads/writes saved characters and settings.

Verified 60 layout/state/detail combinations without intersecting primary panels or escaped bounds; assets, cooldowns, clue controls, deep links, comparison, fullscreen and phone overflow checks pass. Visual inspection covered A/B/C and phone. An actual v2.188-generated save retains character/class XP, gold, equipment, name and story flag after loading v2.189. Main-game changes are only version, preview-menu wording, and its link. Report: docs/art-validation/hud-previews-2026-10-12.json; source/plan: docs/requirements/USER_SOURCE_2026-10-12_HUD_PREVIEWS.md. A fixture correction was needed to persist the story flag through the authoritative campaign save object.

Status: previews ready for choice; no new gameplay HUD applied. Selection and any combined layout remain for Oliver. The approved sequential campaign pass remains open with Hollow Cliffs next. Unrelated companion3d.js/articulated-rigs.json edits excluded.


## [Codex | 2026-10-12] HUD preview feedback — preferences, no rollout

User favors an upper-corner minimap and the paper-style clue cards. HP/mana placement remains undecided. They flag missing equipment comparisons and ask about Skyrim-like navigation/settings and further ideas. Exact feedback and inspected pickup behavior appended to requirements/USER_SOURCE_2026-10-12_HUD_PREVIEWS.md (under docs/). Keep immediate bagging; comparison presentation must not duplicate inventory actions. Recommendation: restore useful loot comparisons, preview independently selectable vitals placement and map/compass modes, and preserve readable notes. These recommendations are not approval for a particular new gameplay HUD. Existing preview and game are unchanged by this discussion. Campaign finishing remains open.

## [Codex | 2026-10-12] U-HUD-BAG-20261012 — visible bag capacity (preview)

User reports unclear overflow sales and proposes a HUD bag icon/capacity count. Add a clearer preview of normal, nearly-full and full states with explicit auto-sale wording and a simulated pickup outcome. Exact source and acceptance checks: requirements/USER_SOURCE_2026-10-12_HUD_PREVIEWS.md (under docs/). Status: preview in progress; live HUD selection remains open. Preserve instant bagging and existing full-bag auto-sale behavior; no new loss-protection policy inferred. Larger HUD redesign and campaign finishing remain open.

## [Codex | 2026-10-12] Bag capacity HUD previews — v2.189.2

Implemented U-HUD-BAG-20261012 in the isolated HUD comparison. All three designs now include a persistent bag icon, labeled used/capacity count, free-slot text, amber near-full warning and explicit red full/auto-sale warning. A bag-state selector and simulated equipment pickup demonstrate the last free slot, overflow sale and gold feedback; the item outcome always distinguishes kept from sold. Clicking the bag (or B) explains the rule; Escape closes that explanation. Current-game comparison disables these sample controls.

Browser verification: 54 layout/screen/situation/capacity combinations, six help-panel layouts, last-slot and repeated-overflow transitions, keyboard help, phone width/full-size scrolling and screenshots. Fixed a laptop spacing overlap. No remaining tested panel overlaps, missing images or preview page errors. Evidence: docs/art-validation/hud-bag-preview-2026-10-12.json and .jpg. Main-game source is byte-equivalent after normalizing VERSION3D; no inventory, save, sale-policy or gameplay HUD implementation changed. A fresh first-tutorial character in the old build did not establish a saved mode, so that attempted old-save check is not counted as a successful compatibility test.

Preview ready for review at /design/hud-preview/?design=b&scene=clue&bag=full. Full HUD rollout, equipment comparison redesign and navigation/vitals selection remain open; earlier proposals have not been silently applied. A buyback/recovery safeguard for overflow items would require a separate policy decision. Campaign finishing remains open. Unrelated companion3d.js and articulated-rigs.json changes excluded.

## [Codex | 2026-10-12] U-CLASS-SKINS-20261012 — next after HUD

User requests a major improvement to unlockable class skins, reporting widespread clipping and weak visuals, explicitly after finishing the HUD update. Queue a full earned-appearance quality pass across every class/tier next, ahead of returning to campaign finishing. Exact request and acceptance scope: requirements/USER_SOURCE_2026-10-12_CLASS_SKIN_REWORK.md (under docs/). Preserve rank-5/rank-10 unlocks, distinctive class palettes/details, cosmetic-only behavior, Stylist access, per-class saved selection and rank-10 cheat unlocks. Review motion, weapons/capes, previews and co-op appearances; previous static/gallery verification did not prove full animation clearance. Status: approved/queued, not implemented. HUD selection/rollout remains unfinished and takes precedence.

## [Codex | 2026-10-12] Adventure HUD selected — U-HUD-ADVENTURE-20261012

Apply Adventure Focus to the live game with bottom-left bag/loot, explicit auto-sell OFF/ON, protected full-bag ground loot, top-left skill mana costs and current binding prompts. This supersedes preview-only scope and unconditional overflow sales. Exact requests and source-grounded implementation/validation plan are appended to requirements/USER_SOURCE_2026-10-12_HUD_PREVIEWS.md. Status: implementing. Skin overhaul remains next; broader campaign work remains open.


## [Codex | 2026-10-12] U-HUD-ADVENTURE-20261012 complete

Adventure Focus is applied in v2.190.0 with bottom-left bag/equipment comparisons, explicit default-OFF auto-sell and full-bag loss protection, paper notes, upper-left mana costs and current binding labels. Local browser, old-save, inventory/chest boundary and all-class mana checks passed. See docs/requirements/CONTINUITY.md and docs/art-validation/adventure-hud-2026-10-12.json (repository paths) for scope and limitations. Earned-skin overhaul remains next; this does not mark that art work complete.


## [Codex | 2026-10-12] U-CLASS-SKINS-20261012 implementation underway

HUD is complete. Latest user explicitly requests the earned class-skin overhaul now and an accessible preview when finished. Preserve all rank gates, per-class saved choices, Stylist-only equipping and cosmetic-only stats. Grounded renderer/design plan: docs/design/CLASS_SKINS_2026-10-12.md. Source: docs/requirements/USER_SOURCE_2026-10-12_CLASS_SKIN_REWORK.md. No implementation or visual acceptance claimed yet.


## [Codex | 2026-10-12] Earned class wardrobe complete locally — v2.191.0

U-CLASS-SKINS-20261012: rebuilt all 34 earned appearances across 17 classes. Default appearances, rank 5/10 gates, Stylist-only equipping, per-class saved selection and cosmetic-only stats remain. Fitted armor now follows the appropriate torso, arm, leg and head bones from bind-pose matrices. Added shaped layered plates, veined leaves, curved horns, embroidered fabric, metal inlay and class-specific ornaments; separate broad armor and trim palettes preserve color variety. Mage retains orbiting stars; Paladin stays ivory/light gold. Batched detail costs at most 5,576 extra triangles and 36 meshes per outfit, with no added lights.

The real-model wardrobe is at /3d/class-skins.html, linked first in title > Dev Previews and from the Stylist. Compare Default / Rank 5 / Rank 10, focus an outfit, rotate/zoom, try animations, weapons and capes, switch lighting or freeze ornaments. The gallery does not load or change character saves. Actual in-game preview testing caught and fixed cloned emissive-color metadata turning Stylist bodies black; default material/pad restoration was also verified.

Verification: 51 class/tier combinations, 13 sampled animations each (3,978 frames), 129 state/Stylist checks, 51 simulated-peer render checks, old-save compatibility, bag/Stylist visual inspection, and 390px responsive gallery verification. Evidence and explicit limitations: docs/art-validation/class-wardrobe-2026-10-12/summary.json. No live second-device network or physical phone session; representative weapon/cape views are not an exhaustive no-clipping guarantee. Visual acceptance by Oliver remains open. This completes the skin implementation pass, not the outstanding campaign finishing work. Unrelated companion3d.js and articulated-rigs.json changes are excluded. Commit/deployment verification follows.

# U-TUTORIAL-HUD-20261012 — refresh onboarding after HUD/wardrobe changes

Update beginner tutorials and reference help to current controls, mechanics and Adventure HUD. Replace sloppy HUD arrows with accurate, readable, responsive callouts. Preserve safe core-control practice, nonblocking information, skips and completed tutorial saves. Exact source and inspected plan: `requirements/USER_SOURCE_2026-10-12_TUTORIAL_HUD.md`. Implemented in v2.192.0; behavioral and visual verification recorded in `art-validation/tutorial-hud-2026-10-12/summary.json`. Physical controller and novice playtests remain open.


## [Codex | 2026-10-13] Campaign finishing resumes: Winding Cliffs

Latest user: “Ok what’s next? Keep working”. Resume U-GEO-20261012 after the completed HUD/wardrobe/tutorial priorities. Inspected source-grounded scope and acceptance plan: docs/design/HOLLOW_JOURNEY_2026-10-13.md. Preserve map scale and existing rewards/story; improve the freight-road readability, bridge approach/animation collision, real winch placement and current objective guidance. Lost Canyon and later stages remain open. Implementation in progress; not verified or shipped.


## [Codex | 2026-10-13] Winding Cliffs finishing pass — v2.193.0

Implemented the next campaign pass after Briar. Winding Cliffs keeps its 4,490 × 5,650 map bounds, original elevations, cargo climb, ridge/rope route, encounters and rewards. Added a joined worn freight road and five destination signs; reused the detailed wagon model, removed loose bridge-approach blocks and moved a supply crate out of the route between controls. The detailed winch is at its functional handle. A newly lowered bridge gains collision when its animation settles; previously completed saves restore it immediately.

Early-found transport orders now start the trail. The tracker reports remaining lookout guards and then the available lift; navigation points at the required guards while preserving the quiet high-route option. Transient obsolete cart/winch messages clear without removing journal clues. Refreshed the corresponding blueprint from actual initial-state geometry.

Also fixed a shared renderer ownership bug: multiple scenery imports used different cache keys for the crafted-model module, so an idle copy could overwrite the active has-model API and cause primitive fallback geometry to draw over detailed models. The active scene now publishes its own registry. Verified ownership in all eight campaign entry regions.

Checks: main route plus 91 optional-route waypoints using actual movement/collision; a rendered continuous bridge mistake/recovery/crossing sequence; ten host/guest assertions using the real handlers over a local relay; pre-change partial/complete bridge saves with character/class XP and gold retained; story, bridge timing, navigation and syntax checks. Evidence and limitations: docs/art-validation/hollow-journey-2026-10-13/summary.json. Enemies were stunned during route verification; no full combat playthrough, public-network session, low-end performance claim or human fun/novice-comprehension verdict.

Next: Lost Canyon and the remaining campaign finishing sequence. No custom SFX or unrelated companion changes. Deployment confirmation follows.


## [Codex | 2026-10-14] Lost Canyon finishing pass authorized

Latest user: “Go ahead” (repeated), approving the announced next campaign pass. Grounded plan: docs/design/LOST_CANYON_JOURNEY_2026-10-14.md. Preserve existing large scale, entry choices, signal/freight climbs, north escort and rewards; improve actual navigation, route readability, cage solidity and gate access. Source baseline 10ba0309. Implementation and visual verification pending; not full campaign completion.


## [Codex | 2026-10-14] Lost Canyon finishing pass — v2.194.0

Implemented the authorized next campaign pass at its original 5,890 x 6,160 scale. Joined service roads and six signs connect the yards. Detailed barred cages now have solid sides; roads approach their doors, the north escort clears its turn, and the cave return meets the road before the escape gate. Forced-entry guards spawn on the accessible ramp. Guidance follows Ward, blocking guards, the scaffold entrance, escort proximity/combat and the escape route. The signal uses a detailed winch, a clear standing space, a visibly cut cable and stateful lanterns. Fixed sign-post overlap with text. The corresponding blueprint captures final initial-state collision and the actual climb/escort paths.

Verified physical entry routes and branches, both optional climbs, a continuous normal-camera missed-jump/recovery/retry, live prisoner damage and escort failure/retry, final gate traversal, a genuine 10ba0309 partial save with character/class XP and gold preserved, and 16 host/guest assertions over a local relay. Winding Cliffs art still mounts correctly. Relevant unit/syntax checks pass; browser error logs are empty. Evidence and limitations: docs/art-validation/canyon-journey-20261014/summary.json. This is not a full combat or public-network playtest and does not establish human enjoyment.

Next campaign finishing area: Ruined Keep — Broken Walls, then the remaining campaign sequence. No custom SFX or unrelated companion edits. Deployment confirmation follows.


## [Codex | 2026-10-14] Broken Walls finishing pass authorized

Latest user: “Okay go ahead and work on that.” Continue the announced next campaign finishing area: Ruined Keep — Broken Walls. Preserve scale, current story/rewards and meaningful optional routes. Grounded scope and verification plan: docs/design/BROKEN_WALLS_JOURNEY_2026-10-14.md. Implementation in progress, not verified or shipped. Later campaign stages remain open.


## [Codex | 2026-10-14] Broken Walls finishing pass — v2.195.0

Retained the 4,290 x 5,580 fortress and its existing story, enemies, rewards and optional climbs. Added joined stone route paving, six destination signs, an escape lane, a bronze bell, a corded ballista, a gate wheel and a workshop dial whose green sector matches the real latch window. Guidance now identifies the arrow stair and living guards, rescue retreat/remaining attackers, and both prison-entry choices. Wave markers use the actual next spawn. Gate/latch feedback describes the result, and superseded transient notices clear while journal clues remain.

Six decorative towers now have collision. Physical testing exposed a tower inside the battlement stair; moved the matching pair from X +/-720 to +/-930. Normal-camera inspection also moved supply props out of the walking lane and decorative columns clear of the ballista and wheel. Refreshed only blueprint 2-0 from captured initial geometry; all other maps and the historical footprint remain intact.

Verified 40 main-route and 136 optional-route waypoints plus chamber traversal, live prisoner damage/failure/retreat/retry, both key/wheel exits, five continuous workshop checks, six tower collisions, 13 host/guest assertions using real handlers over a local relay, and a genuine b4fbfa47 partial save preserving name, gold and both XP systems. Relevant source/syntax regressions pass. Evidence and precise limits: docs/art-validation/keep-journey-20261014/summary.json. This is not a human fun/novice-comprehension verdict, Internet session or full combat/performance playtest.

Next: Ruined Keep — Dungeons, then remaining campaign halves. No custom SFX or unrelated companion edits. Deployment confirmation follows.


## [Codex | 2026-10-14] Dungeons finishing pass authorized

Latest user: “Go on.” Continue the announced next campaign finishing area: Ruined Keep — The Dungeons. Preserve the 4,600 x 5,850 footprint, current story/rewards and optional press/drain routes. Grounded scope and verification: docs/design/DUNGEONS_JOURNEY_2026-10-14.md. Implementation in progress; not verified or shipped.


## [Codex | 2026-10-14] Dungeons finishing pass — v2.196.0

Retained the 4,600 x 5,850 level, story/reward IDs and optional press/drain routes. Added floor-aware guidance, four framed signs, clipped stone route inlays, a covered hinged service door, detailed gates, a visible cell-lock lever/keepsake bundle and the existing rare chest model. The release gate now meets full-height side walls; a barred eastern holding-room exit opens with the existing cell lock. Prisoner arrival paths avoid the drum and unsupported corners. A deliberate initial turn selects winch direction instead of tiny approach inertia. Independent host conversations no longer stop the shared rescue/lift. Removed the extra hardcoded E and clear superseded transient clues while retaining journal notes.

Verified 55 main-route waypoints, 86 drain waypoints, 40 lower-works waypoints, live press damage/brake/water recovery, five release-gate lanes, the holding exit before/after release, 3,204 supported prisoner positions without collision, a continuous normal-camera lift mistake/lowering/retry/ascent, and 18 host/guest assertions through a local relay. A genuine 6360c7df partial save retains name, 983 gold, character level 12 / XP 87, Warrior rank 7 / XP 169 and quest flags. Relevant unit and syntax checks pass; final browser errors are empty. Only blueprint 2-1 was refreshed; other 15 maps and historical footprints are unchanged.

Evidence and precise limits: docs/art-validation/prison-journey-20261014/summary.json. Automated traversal is not a human fun/novice-comprehension or full combat/performance verdict; the co-op test is local, not an Internet session. Next campaign area: Frostfell — Snowbound Peaks. Deployment confirmation follows. Preexisting companion/articulated-rig work remains untouched.


## [Codex | 2026-10-14] Finish every remaining campaign area

Latest user: “Don’t stop till you’ve done this process for all the remaining levels.”
Continue the established campaign journey finishing pass across both halves of Frostfell, Emberdeep, Storm Coast, Sunspire and Castle Duskmoor (ten halves). Preserve original bounds, story/reward identifiers, optional routes, meaningful hazard gaps and detailed existing assets. Improve authored wayfinding, route presentation, mechanism access and any defects exposed by actual traversal. Verify each area, saved progress and local co-op; do not stop after a single half. Source baseline fc6e6e24. Grounded plan: docs/design/REMAINING_CAMPAIGN_JOURNEY_2026-10-14.md. Work in progress; no completion or playtest claim.


## [Codex | 2026-10-14] All remaining campaign journeys finished — v2.197.0

Completed the pass across Snowbound Peaks, Deep Ice Caves, Iron Halls, Great Furnace, Shipwreck Shore, Thunder Cliffs, Palace Courtyard, Sky Library, Castle Gates and Long Ascent. Added 48 fitted, framed, double-sided destination signs and floor-clipped regional route surfaces; kept existing full-size maps, story/rewards, detailed assets and deliberate hazards. Guidance follows the tower’s current storey and required cornice ledges, identifies the lower library latch and remaining required guards. The ice crossing now describes its concrete result. The blueprint coil location is corrected to Heath’s shelter.

Physical/visual checks moved new posts away from the ice rescue return, castle store return, unsupported cliff/terrace edges, Otto’s boat and Abe’s shelter. All new posts have supported footing and clear wall access. Unified the shared rendering module versions after a clean reload caught a split asset pool. Refreshed only the last ten initial-state blueprints; first six records, all bounds and historical footprints remain unchanged.

Verified 808 route waypoints, six cornice landings, 92 returned quest assertions, five continuous normal-camera mistake/recovery sequences, two coastal entrance walks, 61 host/guest assertions through a local serialized relay, and ten genuine fc6e6e24 saves preserving names, 983 gold, character level 12 / XP 87, Warrior rank 7 / XP 169 and quest flags. Fifteen logic suites and 24 source/import-map syntax checks passed. Inspected ten rendered junctions. Scope, evidence, resolved failures and browser caveat: docs/art-validation/remaining-journey-20261014/summary.json.

This finishes the remaining-area process requested in this turn. Automated traversal is not a human pacing/fun/novice-comprehension, full combat or low-end performance verdict; local relay testing is not an Internet session. No new custom SFX. Unrelated companion and articulated-rig edits remain untouched and unstaged. Deployment confirmation follows.


## [Codex | 2026-10-14] Campaign combat and boss readiness authorized

Latest user: "Ok keep building", accepting the proposed next combat/boss readiness pass, followed by campaign progression, performance and co-op checks. Begin with all eight campaign boss encounters at normal health and representative legal starter-class gear. Inspect actual attack/warning geometry, attackability, special mechanics, defeat/retry and reward/exit flow. Preserve current story, difficulty intentions and full-size campaign geography. Fix demonstrated defects; do not infer fun or difficulty acceptance from automation. No custom SFX or unrelated companion changes. Grounded implementation and verification plan: docs/design/CAMPAIGN_COMBAT_READINESS_2026-10-14.md. Baseline 969ce1a9. In progress, not shipped.


## [Codex | 2026-10-14] Campaign boss readiness — v2.198.0

Fixed reproduced co-op targeting errors in the Brute, Marksman, Ember Colossus and Hydra using a shared same-area living-player selector across all eight authored encounters. Dormant bosses now wake for a guest who arrives before the host; the Brute, Marksman and Fallen previously waited for the host. Hydra attacks now follow the existing regional/difficulty boss damage curve rather than inheriting ordinary restraint-entity damage; no extra co-op damage multiplier, HP change or attack-timing change was added.

Verification: 24 ordinary-health first-hit cases, 24 active-target starter-weapon reach cases, 48 party targeting cases, 15 guest-arrival cases, eight actual death-screen retries retaining earned growth/gold, 41 staged completion/reward assertions, 40 local serialized host/guest assertions and a genuine 969ce1a9 save reload. All eight encounter suites plus 146 pure target cases pass. The Hydra sample hit rose from 10–12 to 54–55 against normal level-20 gear/health. Brute and Hydra normal-camera attack sequences were observed. The final orb gate and both King phases remain intact; Ian’s Blade never replaces the equipped weapon.

Evidence and testing limits: docs/art-validation/combat-readiness-20261014/summary.json. These are staged encounter/regression checks, not a full fresh campaign combat run, human fun verdict or public-network/hardware benchmark. Next: ordinary campaign combat and fresh-save progression. Preexisting companion3d.js and articulated-rigs.json edits are untouched. Deployment confirmation follows.


## [Codex | 2026-10-14] Fresh-character combat and progression continuation

Latest user: "OK keep going please." Continue the announced ordinary-combat and new-character progression pass after v2.198.0. Inspect all three starter tutorials, earned skill choices, early campaign enemies/rewards, return/reload behavior and boss-entry readability. Preserve established difficulty, story and geography; fix demonstrated defects rather than adding new systems. No custom SFX or unrelated companion/rig changes. Grounded plan: docs/design/FRESH_CHARACTER_READINESS_2026-10-14.md. Baseline d260c6d9. In progress.


## [Codex | 2026-10-14] Fresh-player progression readiness - v2.199.0

Recovered missing earned class choices after reload, prevented stale choices after class switches, and kept queued upgrades from interrupting live menus or downed/dead state. Invalid legacy choice IDs can be chosen again; stored skills/passives require their earned rank. Multi-rank rewards now retain the first-skill lesson. Healthy checkpoints restore effective HP from the protected loadout and earned growth. Boss intros and tactical advice use one side-journal note, with concise existing canonical encounter facts instead of superseded dream/sleeper text.

Verified all three starters against six isolated authored tutorial foes each, third-kill rank 2, retained skills at the hub, 24 ordinary campaign damage exchanges, interrupted/multi-rank/class-switch/menu/retry paths, a genuine pre-change save, 8 local host/guest assertions and 2,873 rank/choice checks across 17 classes. Relevant boss, journal, story and syntax regressions pass. Rendered the recovered choice screen and unobstructed boss-entry advice. Evidence and exact limits: docs/art-validation/fresh-progression-20261014/summary.json. Staged combat does not establish a full fresh campaign, human fun/pacing or Internet/hardware performance. No global difficulty changes.

Next: equipment/reward clarity and full-inventory interactions, followed by continuous early-campaign play and performance. Deployment confirmation follows. Preexisting companion3d.js and articulated-rigs.json changes remain untouched.


## [Codex | 2026-10-15] Loot, inventory and early-player continuation

Latest user: "Continue", following v2.199.0 and the announced loot/full-bag then early-campaign checks. Inspect and fix demonstrated loss, transaction, feedback and save defects. Preserve U-HUD-ADVENTURE-20261012: default-OFF explicit auto-sell, immediate bagging, untouched ground equipment at full capacity, quest pickups independent of gear capacity, and current binding prompts. Keep campaign geography, difficulty, story outcomes and custom SFX unchanged. Baseline 4d8637bd. Grounded plan: docs/design/LOOT_READINESS_2026-10-15.md. In progress.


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


## [Codex | 2026-10-15] Continuous first-session test authorized

User: "OK try that out." Run ordinary controls from fresh character creation through tutorial, hub, Briar Town and the first boss, then save/return. Investigate clarity, progression, actual performance and relevant co-op continuity; fix demonstrated defects. Plan: docs/design/FIRST_SESSION_JOURNEY_2026-10-15.md. Baseline 1cfb5534. Keep a continuous run distinct from staged tests, retain difficulty/story/map scale, and preserve unrelated companion/rig changes. In progress.


## [Codex | 2026-10-15] Continuous first-session findings - v2.201.0

Ran a fresh Warrior with ordinary keyboard/mouse controls through creation, tutorial, hub tour/reload, both Briar halves, the physical mill puzzle, ground signal route and two Brute attempts. No teleports, boosted stats, enemy disabling or direct simulation calls in the continuous run. Both boss attempts ended in death; retry and hub/title/reload retained level 2, rank 3, Cleave, Heavy Hand, 270 gold and the allocated Attack point. Boss victory, novice balance and full-campaign readiness remain unverified.

Fixed two demonstrated issues: persistent journal cards kept obsolete task text in front of newer discoveries, and the one-time skill lesson flag was not serialized, repeating Cleave after reload. Current notes now revise in place; newest arrivals appear immediately with an explicit Next note button for earlier unread cards. Superseded Briar supply instructions leave the HUD queue without deleting journal history. Existing skill/dash lesson flags now persist with tutorial settings.

Verified rendered request/delivery and exact-entry journal access, genuine old-character loading, real lesson-flag reload and staged later skill/passive selection. Seven production story-packet receiver checks cover late join, revised notes, duplicates, stale revisions and independent reading in two local worlds. Journal, mill, puzzle and class regressions pass, including 2,873 class checks and actual settings serialization. Evidence: docs/art-validation/first-session-20261015/summary.json. Observer frame p95 samples were about 5.7-16.6 ms; an unexplained 1,050 ms outlier prevents a blanket hitch-free claim. No geography, difficulty, story outcomes or SFX changed. Unrelated companion/rig edits untouched. Deployment confirmation follows.


## [Codex | 2026-10-15] First-session fixes verified live - v2.201.0

Gameplay commit 2b2ca8dd is on main. Cloudflare deployment 9a30ca86-cc7e-4d80-97de-5715c8548b16 succeeded; the production browser displays v2.201.0-first-journey and the updated journal/Briar/HUD asset versions, with no warning/error entries. No production save was opened. Owned local test server and both generated QA pages are removed; owned test tabs are closed. Evidence: docs/art-validation/first-session-20261015/deployment.json and production-browser.json.

The continuous normal-difficulty run finished both Briar halves but did not defeat the Brute in two attempts. Next review should examine the first boss and early equipment/reward experience using earned builds, distinguishing automated input limitations from demonstrated tuning problems. Human novice pacing/fun and target-device performance remain open. Existing companion3d.js/articulated-rigs.json changes remain untouched.


## [Codex | 2026-10-15] First boss and early equipment review authorized

U-FIRST-BOSS-20261015. Exact user message: "Go ahead with that next review". Review the Brute fight and the equipment reachable before it; fix demonstrated balance/guidance problems and test. Affected requirements: EQ-09, FX-02, BOSS-01/02, loot safety and retained campaign earnings. Plan: docs/design/FIRST_BOSS_REVIEW_2026-10-15.md. Preserve the real v2.201-era character, normal combat and existing story/map/tutorial scope. Automated failure alone is not evidence for a boss nerf. In progress.


## [Codex | 2026-10-15] First-boss and early-equipment review - v2.202.0

U-FIRST-BOSS-20261015 implemented and locally verified: paid common starter-family upgrades; accurate cover-stopping charge marker; current-binding attack cues; ground-wave retry advice; isolated boss HUD state. Evidence and limits: docs/art-validation/first-boss-20261015/summary.json. No boss stat nerf or new mandatory reward. Human novice balance remains open. Deployment confirmation follows.


## [Codex | 2026-10-15] U-FIRST-BOSS-20261015 published

Verified live as v2.202.0-first-boss, gameplay commit c65a1ff7. Deployment and browser evidence are recorded in docs/art-validation/first-boss-20261015/. Human novice balance and remote latency remain outside this verified scope.


## [Codex | 2026-10-15] Hollow Pass new-player review authorized

U-HOLLOW-REVIEW-20261015. Exact user request: "Ok keep going with the next review into Hollow Pass. Do a long work session and fix anything that could confuse or frustrate new players. Don't waste usage." Review the earned Brute victory/exit, hub unlock, Winding Cliffs, Lost Canyon and the Marksman approach. Preserve the existing large layout and canon. Use real-browser movement/interactions and relevant save/co-op regressions; distinguish map-assisted or staged probes from human novice playtesting. Plan: docs/design/HOLLOW_PASS_REVIEW_2026-10-15.md. Baseline 7beba2d0. Unrelated companion3d.js/articulated-rigs.json edits stay untouched. In progress.


## [Codex | 2026-10-15] U-PROMO-20261015 — shareable current-build poster

User: "Please create a set of screenshots as if it were a piece of promotional material for the game. I want to show it off in its current state to a friend"
Follow-up: "Yeah, and if you can put the screenshots together as if it was like a promotional piece, like pamphlet or brochure. I don't know if that's the right terminology, or poster for the game, with just like a description of, basic description of the game. I don't know, something like that, which would be cool. Something I could just text him over in a screenshot."

Create a single portrait image with authentic current-game screenshots, a short accurate description and play link; also supply the original captures and a phone-friendly gallery. Camera staging and hiding the HUD are photographic preparation, not new assets or evidence of gameplay balance. Do not replace gameplay images with generated concept art. This interrupts the Hollow Pass review for a shareable deliverable; that review remains in progress, not completed.

## [Codex | 2026-10-15] Hollow review resumed after poster

User: "Ok continue on what you were doing before the poster". Resume U-HOLLOW-REVIEW-20261015 using the existing grounded plan. Poster/gallery verified live; this is gameplay review again. Earned Brute victory, normal exit and hub unlock succeeded. A test-driver camera-space error caused an off-route fall; recorded separately from product behavior and corrected before route review. Demonstrated candidates: Waystone approach interaction radius, canyon fall incorrectly named lava, mandatory alarm wording, and stale or poorly linked quest clues. No broad difficulty or map replacement. In progress.


## [Codex | 2026-10-16] Hollow guidance bounded release - v2.203.0

Implemented cart/bridge timing and clue guidance, completed rope-note repair, required alarm/player escort explanations, locked-object feedback, Waystone reach and canyon fall attribution. Targeted logic/syntax checks pass. Prior rendered fixtures cover gate/cage collision, all alarm/freight jumps, continuous missed-jump recovery, live prisoner damage/failure/retry, 16 local host/guest checks and an old partial-save load (level 10, rank 6, 913 gold and flags retained).

The earned Warrior reached north escort wave 1, then rank-5 passive selection paused the driver at 20% rescue progress. Last persisted evidence: canyon-alarm-earned.json. Full scope, fixture corrections and test limits: docs/art-validation/hollow-review-20261015/summary.json. Browser discovery currently returns no available browser. Remaining: earned escort/Marksman approach, rendered Waystone front interaction and final production browser smoke check. Do not claim the entire review complete or infer novice fun/difficulty. Unrelated companion/rig changes remain untouched. Deployment confirmation follows.

## [Codex | 2026-10-16] U-SFX-STARTER-20261016

User: "Ok I upgraded to Starter. Please check the credits and then generate the most important SFX and put them into the game, replacing the old ones."

Verified Starter, 40,000 credits remaining. Authorized paid SFX generation and game slot replacement; first batch capped at 10,000 credits, no overages or unknown-outcome retries. Preserve originals and generation/license records in repo. Prioritize real existing weapon/mob/reward slots plus selected procedural player cues; preserve saves, volume/mute and fallback. Evidence must separate decoded/signal checks from subjective listening and browser tests.


## [Codex | 2026-10-16] U-PROGRESSION-CELEBRATION-20261016

User: "i also still need you to create some sort of level up animation for class rank up and for player level up, right now its not obvious when either happen, its too sudden of a jolt whent he passive or skill rnak up option come on screen, espcially in the tutorial there was no heads up that that was going to happen, it hsould be visually obivous that our class ranked up and it should trnasition nicely to the option screen  without taking too long. and when the player levels up there should an obivuios visual expericne of it without stoppping gameplay. both kinds of leveling up should have unqwiue sfx"

Approved: distinct short class-rank and player-level celebrations. Class-rank celebration precedes the existing paused choice with a smooth short transition; explain the first choice in the tutorial. Player-level celebration never pauses or slows gameplay. Use the two distinct paid sounds already generated; no further API credits needed. Preserve upgrade choice arming/confirmation and saved progression. Guard stale world/class/death transitions, simultaneous and multi-level rewards, reduced motion, controls and non-interactive HUD overlays. Source checks and interactive preview are not rendered acceptance; production verification gate remains.


## [Codex | 2026-10-16] U-REFERENCE-SKINS-20261016

User approves remaking all three skins for every actual class from the supplied class progression sheet, preserving the six base rigs. There are 17 classes / 51 looks; Rogue is not a class. Use the sheet's red Rogue progression for Ninja. Correct Warrior and Bladedancer defaults into simpler versions of their earned outfits. Warlock must differ from blue Mage and bone/jade Necromancer at every rank: black cherry, rose-copper and ruby pact motifs, no skull crown or green souls. Monk's final is psychic/Buddha-like with saffron wraps, beads and a lavender lotus mandala, not Paladin plate. The Beastmaster wolf is the existing separate companion, never outfit geometry. Other reference designs approved. Preserve rank gates, stored per-class choices, faces, weapons, combat stats and cheat unlocks. This later direction supersedes older preservation of default colors and Rank 5 geometry.

Grounded plan: replace palette catalog for all 51 looks; add compact class-specific starter fittings; reshape earned silhouettes with tier-specific crowns, horns, wings and cloth using the existing bone-fitted renderer. Keep Rank 10 depth-tested bounded auras distinct and reduced-motion aware. Validate real rigs, transitions, gates, budgets and actual browser gallery for all 17 before publishing. A reference interpretation on existing browser rigs cannot reproduce painted illustration detail pixel for pixel. No gameplay or campaign changes in this pass.


## [Codex | 2026-10-16] U-REFERENCE-SKINS-20261016

User approves remaking all three skins for every actual class from the supplied class progression sheet, preserving the six base rigs. There are 17 classes / 51 looks; Rogue is not a class. Use the sheet's red Rogue progression for Ninja. Correct Warrior and Bladedancer defaults into simpler versions of their earned outfits. Warlock must differ from blue Mage and bone/jade Necromancer at every rank: black cherry, rose-copper and ruby pact motifs, no skull crown or green souls. Monk's final is psychic/Buddha-like with saffron wraps, beads and a lavender lotus mandala, not Paladin plate. The Beastmaster wolf is the existing separate companion, never outfit geometry. Other reference designs approved. Preserve rank gates, stored per-class choices, faces, weapons, combat stats and cheat unlocks. This later direction supersedes older preservation of default colors and Rank 5 geometry.

Grounded plan: replace palette catalog for all 51 looks; add compact class-specific starter fittings; reshape earned silhouettes with tier-specific crowns, horns, wings and cloth using the existing bone-fitted renderer. Keep Rank 10 depth-tested bounded auras distinct and reduced-motion aware. Validate real rigs, transitions, gates, budgets and actual browser gallery for all 17 before publishing. A reference interpretation on existing browser rigs cannot reproduce painted illustration detail pixel for pixel. No gameplay or campaign changes in this pass.


## [Codex | 2026-10-16] U-SFX-PRESERVE-20261016

User reports several generated replacements are worse than the originals and cannot audition the whole batch now. Preserve all old and generated files. Restore the existing file/procedural defaults rather than choosing favorites without human listening. Stop blanket replacement. Future authored audio targets distinct missing weapon, class-skill, enemy/boss and interactable event identities; generic fallback coverage is not unique coverage. Technical checks establish valid audio, not artistic superiority. Replacement of an existing favored cue requires a specific listening decision. No additional API spend for this preservation pass. Keep level/rank celebration animations; restore their prior distinct sounds with the other defaults. Inspect actual sound bindings before authoring new named cues.


## [Codex | 2026-10-16] U-CREATOR-VIEW-20261016

User requests a full-character / face close-up choice in the creator, full-character default, lower and centered face framing, and vertical as well as horizontal dragging. Source: draw() forcibly resets face mode/yaw on every edit; toggle handlers do not update pressed state; face framing uses whole-body/weapon bounds; pointer drag tracks only X. Preserve chosen view, yaw and pitch through edits and steps, default full body on open, update accessible toggle states immediately, and allow bounded vertical camera orbit. Fit close-up to the actual stored head frame transformed by the current head bone, independent of weapon/crown bounds. Hide fitted headgear and held weapon only in face preview so facial customization remains visible; restore in full view. Preserve six rigs, facial placement data, saves and gameplay cameras. Verify all starter classes plus UI edits, transitions, mouse/touch cancellation and mobile presentation in the real browser.


## [Codex | 2026-10-16] U-ESC-PAUSE-20261016

User retracts live Esc menus: single-player Esc freezes time. In co-op the paused player remains visible, invulnerable and grey to friends while the shared world continues. Protection lasts through nested pause menus and ends on resume; it is transient, never saved. Earlier live-pause direction is superseded. PvP retains live unprotected menus to avoid extending co-op protection into competitive play. Conversations and directly opened panels retain their existing behavior.

Grounded plan: track the pause session by world identity, stop solo updates before world/social ticks, guard incoming damage and fall hazards, hold the co-op avatar in place, send Paused presence through the existing protocol and desaturate only that rendered actor with temporary material overrides. Preserve saves and normal peer visibility. Test solo/co-op/submenu/resume/world changes, existing saves and actual rendered appearance before release.


## [Codex | 2026-10-16] U-FIRST-ARRIVAL-20261016

User reports tutorial exit audio repeatedly glitching, the old hub flashing before new art, and stale combat/shop messages after the hub tour. Requests the current illustrated opening only after tutorial completion (or skipping practice), removing the old pre-hub story segment; more colorful, beautiful fantasy HUD styling retaining all current features; bestiary inside the Sparring Room.

Source diagnosis: nextStage invokes warp audio again from live background completion menus; loading.js disables its cover in hubtour mode; beginCharacterCreation currently plays origin before class creation while openHub plays a second intro; queued teaching messages carry no world identity, and older hub tips duplicate the new tour. Plan: guard portal transitions outside active play/completed trials; keep loading cover through hubtour until current art is ready; move illustrated origin to first hub arrival and retire the extra intro; discard stale contextual tips and suppress duplicate hub teaching; remove outside bestiary duplicate while preserving its interior desk; add a CSS-only colorful navy/teal/gold fantasy finish without changing HUD geometry or controls. Verify an isolated new-character flow, old save, loading gates, sound dispatch counts, notes, bestiary, desktop/phone HUD and pause regressions in browser.


## [Codex | 2026-10-16] U-HUB-QUEST-CHOICES-20261016

User: "also when npcs in the hub have quests, there should be a ! icon next to the dialouge ioptions that progerss the quest". Add a yellow exclamation badge to available request/turn-in entry buttons and actual accepting/completing dialogue choices. Derive choice marking from authored return_accept/return_finish effects, preserving choice IDs, text, timing, saves and spectator restrictions. Shop actions, lore/news, decline/later and active-quest reminders are not progress choices and stay unmarked. Inspect source metadata before styling; verify the actual hub conversation states in-browser.


## [Codex | 2026-10-16] U-LOOT-REEL-20261016

User requests a less visually invasive slot-machine loot reveal with SFX. Current overlay is up to 720px wide with 140px cards, 3.3s spin and 4.2s result. Plan: compact upper-center ribbon on desktop, tiny strip beneath vitals on phone, shorter 2.1s roll, collapsed result, retained skip/rebound controls and screen-reader result. Add quiet procedural reel ticks on card crossings; move the original chest reward chime to actual reveal instead of layering another replacement. Preserve chest art, old audio assets, probabilities, already-granted item, stash/auto-sell logic and gameplay timing. Ensure skips/queue/world clear stop tick scheduling, reveal sounds once and reduced motion skips rolling. Verify actual chest reward, keyboard skip, reduced motion, mute/volume routing, mobile bounds and old save in browser.


## [Codex | 2026-10-16] U-BRIAR-PERFORMANCE-20261016

User reports severe frame drops in Briar Town first half, Black Woods smoother; settings are defaults. Source diagnosis: all rigged enemies bypass mesh frustum culling and animate across the entire map; world3d imports clearMobs from a different module URL than the renderer, so world transitions do not clear the owning actor pool. Outskirts and craft visibility also parse hundreds of constant chunk strings every frame. Baseline default shoulder view submits 346 Three draw calls / 211,782 triangles at Briar entry in the test browser; this is comparative instrumentation, not a reproduction of the user's hardware FPS. Plan: conservative camera-frustum presentation culling with generous full-height/weapon margins and near-player protection; retain all gameplay enemies/AI/quests, correctly suppress legacy fallback for deliberately hidden models, resume current animation state on return and retain corpse cleanup. Share the owning mob module for scene cleanup. Precompute static chunk bounds and reuse nearest-lamp buffers, preserving draw distance/detail/collision. Verify before/after same views, old-save load, near/far/return, pause and transition behavior in real WebGL. Preserve pending Keep/Reaper work outside the production-safe checkout.


## [Codex | 2026-10-16] U-CAMPAIGN-THREAT-20261016

User: every nearby enemy needs an intuitive red HP bar; basic Mage attacks one-shot Briar and Hollow enemies, and the Briar boss is too easy. Audit of actual Normal damage pipeline: level-3 common-staff Mage hit 39 versus 20-HP grunt; level-6 hit 44 versus 24 HP; starter Warrior/Ranger differ substantially. Existing bars only show damaged enemies except a few named roles. Plan: always show nearby living hostile meters, including full health and bosses; preserve friendly/prisoner bars, make elite fill red, use height-aware cached camera occlusion so markers do not reveal enemies through walls. Keep the renderer performance improvements. Add fixed authored campaign-only health multipliers that rise by zone/half (no player/equipment auto-scaling), modest campaign damage progression and extra early-boss durability. Preserve tutorial/earned trials, sparring, PvP and separate modes; retain 1.6x two-player HP and fraction-preserving party changes. Test actual Normal starter-class breakpoints across campaign, fresh starters, rare gear benefits, boss windows, health-bar wall/height/range cases and old saves. Balance measurements are technical evidence; fun and perceived challenge still require playtesting.


## [Codex | 2026-10-16] U-MENU-CANCEL-20261016

User requests Tab to open/close the bag and Q as universal cancel/exit. Source: bag action only handles play; main Escape menu close searches four IDs and misses Settings/controls/creator and other Back buttons; independent dialogue/inspection/chess/tutorial handlers already support Escape. Q is currently ground-item sell. Plan: early Q→Escape input bridge through the focused target, respecting text entry/modifiers/editor and key-repeat; reserve Q and migrate old Q-only loot-sell binding to free X/Delete, update visible control guidance. Bag action closes the active bag through its existing Back callback, preserving opening context, rebound action support and focus traversal elsewhere. General menu cancel finds visible, non-destructive Back/Close/Cancel/Done buttons without guessing purchases, deletion, quit or retry. Verify bag/pause/nested settings/controls, text input, rebind cancellation, repeat, old bindings and independent modal Escape handling.


## [Codex | 2026-10-16] U-CAMERA-LOCAL-VIEW-20261016

User requests local first-person body invisible except equipped weapon; allies must still see full character. Also adjustable FOV and wheel FOV in first-person, zoom in both other views within bounds. Source: hero3d hides head by scaling bone only; body/class cosmetics remain visible. FOV slider already exists at 70–115 but wheel handler is absent. Plan: draw-local renderable visibility mask preserving weapon attachments/bones and restoring in finally; no replicated/persistent visibility change, portraits/inspection/chess retain full bodies. Legacy fallback must omit hand/arm geometry. Shared bounded camera controls: first-person 70–115°, shoulder zoom .75–1.4, overhead .7–1.5, separate saved settings/default 1. Use optical zoom for third-person, preserving collision-safe camera positions and authored room framing; skip special dialogue/tour/chess/editor/ballista/cinematic views. Wheel only over gameplay, no menu scrolling or browser modifiers, debounced persistence; settings expose active-view zoom/FOV. Verify all modes, bounds, save, body/weapon/peer restoration and old-save load in real WebGL.


## [Codex | 2026-10-16] U-MINIMAP-INSTANT-20261016

User reports delayed/clunky minimap direction and requests real-time turning. Source: guided-tutorial map already draws after the world each animation frame, but applies exponential heading smoothing plus 3.5 rad/sec slew limit. Preserve current camera-relative shoulder/first-person heading and player-relative overhead heading. Read navigation once per draw and use its current finite heading directly; retain marker geometry, player arrow relative heading and edge indicators. No extra throttle, save fields or gameplay changes. Verify actual canvas transforms for abrupt turns, angle wrap, missing heading, peers/objectives and pause/resume; run real WebGL and old-save load.


## [Codex | 2026-10-16] U-HUB-TRANSITION-20261016

User reports hub floor becoming out of bounds, damage and enemies after Hollow Canyon; title temporarily resolves it. Reproduced in real WebGL: queue portal warp then return to hub before its 190ms callback. Unguarded nextArea runs on the NEW hub, loads stage 1 into hub:true, replaces continuous floor (four missing sampled floors), sets bramble, spawns 10 hostiles and loses 34 HP; hub art remains. Normal boss-clear returns were clean. Plan: bind pending portal warp to its original world, portal and district; cancel on hub/area entry, reject stale/dead/menu callbacks; guard hub against nextStage, nextArea and loadArea/loadStage. Check delayed co-op state for cross-scene enemy contamination as adjacent boundary risk. Verify repeated clear/quit/restart flows, pending-warp cancellation, valid portal advancement, old-save/progress preservation and hub walkable footprint/no damage in real browser. Do not alter campaign difficulty or hub art to hide the bug.


## [Codex | 2026-10-16] U-ARMOR-EQUIP-LOSS-20261016

User reports certain armor disappears from inventory without equipping. Real WebGL reproduction: open hub bag from active play, advance to actual 8-second background autosave, then click Equip. openBag captured meta.hero; autosaveRun replaces meta.hero with snapOf(G.p), so handler edits stale HR, splices stash, then fails both HR===meta.hero and HR===G.p synchronization. Item is absent from live, saved and displayed gear. Plan: inventory displays current live actor; equip resolves current actor and selected entry identity at click, rejects changed worlds/invalid slots/rarity/class before mutation, stages cloned loadout and recomputed stats before committing bag and actor together, immediately snapshots hub hero. Apply same live-source correction to Use Class Default. Preserve old-item return/full-bag swap, campaign checkpoint and separate-mode save contracts. Test every equipment slot, weapon/default, delayed autosave, stale entry/index and world change, full bag, locked gear, hub resume/reload, active campaign, co-op and old save. No invented recovery of unknown previously lost items.


## [Codex | 2026-10-16] U-INTERACTION-AUDIT-20261016

User requests thorough major-bug audit after multiple severe new-update regressions. Review actual transaction ownership, saved/live state, timers crossing worlds, menu/pause progression, co-op state and class skill execution. Initial source risks: perk purchase changes only meta.hero while hub autosave overwrites it; refund reconstructs hero without allocation/tunedLevels; forge/gamble rewards arrive only in delayed animation callbacks; death fade is not cleared on ordinary hub return. Build isolated real-WebGL reproductions before changing each. Correct current actor ownership and conservation, commit rewards before decorative animations, cancel disconnected UI callbacks and bind death UI to source world. Run existing save/inventory/menu/tutorial checks, class/skill smoke tests, old save reload and repeated scene flows. Distinguish obsolete test assumptions from game failures. Keep current art/content/balance and separate-mode checkpoint contracts; audit findings and evidence go in docs/art-validation/interaction-audit-20261016. No claim that automated checks prove the entire game bug-free.


## [Codex | 2026-10-16] U-SHOP-CHESTS-20261016

User requests chest purchase rarity unlocked by character level, with significantly increasing prices and appropriate scaling. Source: gear requirements are Common 1, Uncommon 5, Rare 12, Epic 20, Legendary 30; shop weapons cost 60/220/650/1600, Fortune bag 480, socks 1200, secret sense 30000. Plan: Quartermaster chest subpage, visible five-tier color-coded guide; fixed 150/600/2400/9600/38400 gold (4x each tier) using existing rarity level requirements. One random gear item directly into bag, existing BFChestRules odds shown explicitly, bonus higher-rarity gear may need its own equip level. Legendary 100% Legendary. Validate current save generation/world, live character level, capacity and funds at click; reject full bag even with auto-sell on; generate before spending and save gold/reward before reel. Reject detached/repeated purchase buttons; return to shop/bag through existing callbacks, no saved schema changes. Verify boundaries, current/old saved state, no-charge failures, conservation, stale callbacks and real browser desktop/phone. No world chest odds, difficulty, art or existing gold changed.


## [Codex | 2026-10-16] U-DRAGON-RIDE-20261016

User explicitly requests dragon mount and flight. COMP-03 previously approved same-input mount/dismount, strong limited flight, companion fights only dismounted; mounted rider combat unanswered. Asked optional travel-only versus combat question; implement conservative travel-only unless user chooses combat. Source: Sunspire quest-only sunwing owned/equipped companion, existing pet breath, controller Interact, remappable keyboard actions, normal collision/floor, local and replicated 3D rigs. Plan: earned active healthy sunwing only; H remappable mounting plus context E/controller Interact mount/land; Jump hold ascend, release glide, Dodge hold descend, usual move/camera. Eight-second flight stamina, ground recharge, bounded height; grounded safe mounting/dismounting, land-before-interaction, recover to last solid ground if exhausted over void. Outdoor hub/campaign travel only; forbid arenas/trials/challenge modes, caves/library/tower interiors. Preserve walls/closed doors as horizontal flight barriers, normal obstacle/ceiling collision and solid landing. No attacking pet while ridden, no rider attacks pending answer. Distinct seated/reins pose, weapon attachment hiding restored, dragon enlarged only while ridden, flapping and shared peer pose. Riding is transient; save existing growth/loadout only, clear ride on scene changes, death, pet loss/switch, teleport and disallow menu/tour actions from initiating. HUD shows rebound keys/controller hints. Verify stamina/landing/blocked gates, actual inputs/camera/models, old saves and actual multiplayer serialization through controlled handlers; no claim of internet co-op/hardware controller playtest.


## [Codex | 2026-10-16] U-CHESS-SEATING-HISTORY-20261016

User requests chairs and players moved considerably back from table; both players visible and transparent only when blocking board; companion parked beside chair. Flat board must support piece drag/drop, show opponent's previous move and allow live history browsing. Source: human seats at +/-11 overlap 25-wide tabletop, Thomas at21; local chess actor and Thomas fade unconditionally; flat squares use click-only data-flat while pointerDown rejects socialBoard; chess state has no move log. Plan: shared +/-30 seat layout for human/Thomas/chairs, room for knees, wider/higher board camera; camera-to-board ray checks against human torso/head volumes, temporary draw-local alpha only on obstruction, both local/peer actors and Thomas handled without network visibility mutation. Park companion outside chair/table bounds while seated (idle/sit clip where available), restore follow on exit and sync pose. Host-owned compact move log with SAN/color/from/to/FEN and match serial in session snapshot; local history cursor affects only own 3D/flat preview, live clock/game continue; disable moves in review, visible Live return and updates notice, reset on new game. Highlight opponent's most recent origin/destination in flat and world board; reviewed move highlighted during replay. Share flat/world pointer drag path, legal validation/promotion/turn/revision and one click suppression after drag; cancellation, outside drops and updates must not duplicate moves or grab camera on panel. Verify actual human/Thomas seating, board-obstruction views, companion clearance, legal/illegal drags, black perspective, live history while opponent moves, reset/leave/rejoin, castling/en-passant/promotion, clock/pause/co-op and old save. No undo of live match, reward/story or engine strength changes.


## [Codex | 2026-10-16] U-CHESS-SEATING-HISTORY-20261016 verified

Implemented in v2.226.0-chess-experience: +/-34 seats, conditional actor/chair visibility, parked companions, flat drag/drop and click, opponent move highlights and live session-history review. 28 browser assertions, 33 focused checks and 93 offline suites pass. Evidence and testing limits: docs/art-validation/chess-experience-20261016/summary.md. Publication pending.


## [Codex | 2026-10-16] U-THOMAS-HARD-CAPE-20261016

User requests a black-and-white checkerboard cape unlocked only by defeating Thomas on Hard in chess. Plan grounded in existing solo chess authority, class-independent cosmetic wardrobe and cloth renderer: add Checkmate Cape with crisp checker fabric and matching wardrobe icon; locked hint names Thomas/Hard. Award once to active character after a legitimate solo Hard checkmate or time victory against Thomas, either player color. No reward for draws, losses, easier settings, human co-op wins or reviewing a winning position; difficulty already locked after first move. Save through existing character persistence, expose reward hint on Thomas chess panel, preserve existing cape/equipment without auto-equipping. Verify actual checkmate handler, exclusion cases, repeat/reload persistence, wardrobe equip and cloth render from old save.


## [Codex | 2026-10-16] v2.227 — Checkmate Cape

U-THOMAS-HARD-CAPE-20261016 implemented. Black-and-white checkerboard cloth cape with monochrome stitched edging and matching wardrobe SVG. Cosmetic only, no automatic equip. Defeating solo Thomas on Hard by checkmate or a legitimate time victory awards it once, either color; losses, draws, Easy/Medium, human co-op opponents and history review cannot award. Existing pre-move difficulty lock retained. Slot-profile cosmetic flag is written and read back immediately, rollback/retry if storage fails. Thomas chess panel explains the condition and confirms the earned reward; equip at the Stylist. Existing cosmetic ownership and equipped cape preserved. Stateless preview supports ?cape=checkmate.

Verified 30 isolated real-browser assertions with genuine pre-change save: actual legal moves reaching checkmate, Hard loss, Easy/Medium wins, Hard win, visible confirmation, durable profile record, Stylist equip, mode reload, live cloth renderer and unchanged gold. Engine worker deliberately silent for scripted legal opponent moves; this is reward integration QA, not a claim to have beaten the actual Hard AI. 20 focused eligibility/save-failure/idempotency checks plus existing chess regression checks pass; 94 offline suites passed. Preview screenshots inspected on Warrior/Wizard; no production saves touched. Evidence: docs/art-validation/chess-cape-20261016. Publication pending.


## [Codex | 2026-10-16] U-RELIC-DICE-RANDOMIZE-20261016

User supplies Desktop/Ancient Golden-Pip Relic Dice.png and requests it for all randomize features. Found transparent RGBA1254-square original. Source audit finds seven active3D controls: creator face/stats, Stylist face, Arena bot class roll/random bot selection/loadout/random respec. Plan copy exact supplied PNG once, use shared-sized decorative image on all seven, retain visible labels and randomization handlers, add accessible label to icon-only bot-class button. Preserve asset alpha and avoid resynthesis or gameplay changes; verify actual menu rendering/clicks plus creator/style regressions and parser.


## [Codex | 2026-10-16] v2.228 — relic dice randomize artwork

U-RELIC-DICE-RANDOMIZE-20261016 implemented. Exact supplied transparent PNG reused for all seven active randomize controls: character face/stat rolls, Stylist face, Arena bot-class roll/random class/loadout/random respec. Shared30px decorative image,26px icon-only roll, accessible bot-class label, existing visible text and handlers preserved. Old dice emoji removed from randomization toasts. No random-generation/economy/save behavior changes. Original and copied SHA256 match FC646ADFB8BDCC17D368EB4ECB1EBE52FF9A1F9374816E689EE3700F0E054BD9.

Actual browser menus from isolated pre-change save: all seven images complete/natural width1254, all seven buttons clicked; Random Respec confirmation retained. Creator14-handler checks, face option bounds/randomization, Stylist purchase validations and game inline parser pass. Screenshots inspected. Evidence: docs/art-validation/relic-dice-20261016. Publication pending.


## [Codex | 2026-10-17] U-LEGACY-SAVE-LOCKOUT-20261017

User reports opening a very old level100 save locks the game and refresh cannot recover; explicitly authorizes deleting current saves if needed. Priority hotfix before pending campaign quests/dialogue/stairs. Do not assume level100 itself is invalid: retain legitimate high-level snapshots, normalize malformed container/numeric data before slot previews and mode migration; remove null/nonobject stash entries. Add engine-independent save recovery page and startup-error escape, no dependence on crashed game. Recovery clears only Bladefall saves on that browser, including legacy keys, invalidates all three slot generations so old tabs cannot restore wiped data, no server-wide wipe of other players. Verify malformed JSON/null/primitive/wrong-shaped profiles, bad numeric snapshots, validlevel100, refresh/title and creating new character after reset. The requested farming/dialogue/stair work remains active after hotfix.


## [Codex | 2026-10-17] v2.229 — legacy save recovery

U-LEGACY-SAVE-LOCKOUT-20261017 implemented. Normalize malformed save roots, containers, null inventory entries, item affixes, class records and nonfinite player numbers before slot previews and migration; retain legitimate level100 characters. Unknown class falls back safely. Standalone /3d/recover.html clears this browser's Bladefall character/dungeon/legacy saves and invalidates stale-tab generations. Title and startup-error recovery links do not require a running game. No global player wipe.

95 offline regression suites passed, including24 new save normalization/reset checks. Real browser reproduced null-stash crash on a modified genuine pre-change level100 save; repaired same fixture loads into hub with finite HP and level100 intact. Standalone reset verified only against isolated disposable storage. Exact user save was not inspected; recovery link covers other malformed legacy states. Evidence: docs/art-validation/save-recovery-20261017. Publication pending.


## [Codex | 2026-10-17] U-ADDITIVE-SFX-20261017

User authorizes further ElevenLabs credit use for missing game sound effects. Preserve the Oct16 correction: keep all existing original audio, add distinct absent event cues, no unreviewed replacement bank. Source audit: Pyromancer's8 dedicated SKILL_FX implementations and pyroShot/pyroArea have no cast audio. Generate8 short isolated nonlooping identity cues, one per actual skill ID (py_bolt,py_fan,py_blast,py_ward,py_lance,py_nova,py_inferno,py_sun). No original candidate matches the specific eight identities; generic fire files remain unchanged. Route once after successful root useSkill refund gate, no sound on rejected, cooldown-blocked or unlearned casts; fan emits once rather than per projectile and Inferno once rather than per pulse. Use existing effects bus/mute/normalizer; short tails and restrained volumes. Preserve raw masters, request cost/provenance, processed derivatives and audition page. Hard local generation cap2000 credits; no unknown-outcome paid retries or overage. Check paid plan/balance, finite signal/decoding/onset/peaks, loader failures and actual browser cast routes with pre-change save. Listening taste remains unverified by signal tests.


## [Codex | 2026-10-17] v2.230 — eight missing Pyromancer cast cues

U-ADDITIVE-SFX-20261017 implemented for Firebolt, Cinder Fan, Backdraft, Ember Shield, Flame Lance, Flame Ring, Inferno and Sunburst. Eight new named slots; all old files/definitions/procedural methods untouched. Cast dispatch is after the successful root refund gate: fan one cue rather than3, Inferno one rather than repeated pulses, rejected/cooldown/invalid casts silent. New files use existing effects bus, mute, level normalization, restrained prominence and existing fire fallback if unavailable.8 runtime files total7.56 seconds, max measured peak.739; untouched provider masters and provenance retained, separate mobile audition page.

Starter verified,39,443 available reported before generation;8 response billing headers total75 credits. Subscription count had not updated at final query, so balance is a delayed provider reading, not assumed zero cost. No overage or purchases.96 offline suites pass including66 new identity/cast/asset checks and255 original-sound preservation checks. Real browser from isolated pre-change level100 save decodes all8 and executes each actual skill with exactly one routed cue/cooldown (controlled unobstructed target); prior blocked-Sunburst test had0 cue and0 cooldown as intended. Browser testing muted, no claim of subjective sound quality or two-device co-op verification. Evidence docs/art-validation/pyromancer-audio-20261017; listen at /sfx/custom/pyromancer-20261017/. Publication pending.


## [Codex | 2026-10-17] U-HEADWEAR-TUNING-20261017

User approves body armors and themed auras, requests localized headwear correction: Warrior/Paladin default bare heads; Ranger all tiers preserve original detailed hood, remove overlapping round back-shell on Ranger/Ninja/Warlock/Bladedancer/Reaper; preserve liked masks, Necromancer skull/bones, Beastmaster antlers, Stormcaller lightning, Chronomancer clock. Reduce repeated generic spikes; Paladin halos, Skylancer actual feathers, cleaner Archmage halo, recognizably fiery Pyromancer crown. Fix lower Pirate hats and floating Berserker horns. Source: class-look3d.js unconditionally calls additive hood for five classes, helmet for Warrior/Paladin all tiers, shared spike crown on ten classes, duplicate Archmage rings, tubular Pirate brim for first2 tiers; head fittings ignore source mesh silhouette. Plan preserve underlying models/body palettes/geometry and rank/save IDs. Remove duplicate hood geometry; strip generic crown on Ranger/Bladedancer/Mage/Paladin/Pyromancer/Skylancer; retain deliberate appropriate horns elsewhere. Open Paladin earned face with side guards and luminous halo; base heads no fitting. Connected single pair of Berserker temple-mounted horns; filled shaped Pirate brims/crowns for first2 tiers, keep liked Admiral hat. Replace Pyromancer metal horns with curved layered emissive flame tongues. Simplify Mage halo and remove duplicate armillary. Review front/side/back in real browser, all51 fits and13 animations for finite/stable anchors, disposal/reduced motion, geometry budgets, pre-change save and live gallery. No gameplay/stat/unlock/economy changes.


## [Codex | 2026-10-17] v2.231 — class headwear tuning

U-HEADWEAR-TUNING-20261017 implemented. Removed the overlapping added hood shell on Ranger/Ninja/Reaper/Bladedancer/Warlock. Ranger/Bladedancer now have no added head geometry at any tier; original sculpted hoods preserved. Warrior default uncovered; earned bulky cap/visor replaced by fitted royal circlets. Warlock's ill-fitting shield mask and duplicate floating crown blades removed, natural face retained with the existing Rank10 pact horns. Ninja/Reaper cloth face wraps retained. Paladin default bareheaded; source Cleric's built-in painted metal plate and inner head surfaces selectively masked, fitted bare head/nose retains white hair and editable face; earned golden halos replace helm/spikes. Source geometry/material overrides restore on clear and palette changes clear fittings before repaint. Generic crown removed from Mage/Paladin/Pyromancer/Ranger/Bladedancer/Skylancer. Archmage single ring/two small stars, no duplicate armillary. Pyromancer crossed curved orange/gold flame sheets visible from side, one shared flame pivot; Skylancer feather vanes/quills, rooted Berserker horn mounts; first2 Pirate hats now fitted felt domes and filled curled tricorn brims. Liked Rank10 Admiral hat, Necromancer skull, Beastmaster antlers, Chronomancer clock and Stormcaller lightning retained. Body fitting hashes match pre-change geometry/material colors across all51 looks; stats/rank IDs/save rules unchanged.

Verification:96 offline regression suites,51 body hash/source-restoration cases,51 outfit geometry audit/4080 sampled frames/204 rank gates, max9974 added triangles/45 meshes. Real browser renders51 looks across13 animation modes (3978 frames), stable bind anchors/rebuilds/reduced motion/disposal; localized front/side/back9-view screenshots inspected for11 classes. Existing level100 save enters hub, finite HP; no production storage touched. Visual inspection required several fitting corrections, not accepted from mesh counts alone. Evidence docs/art-validation/headwear-20261017. Both gallery and runtime import versions updated consistently; production pending.


## [Codex | 2026-10-17] U-PROGRESSION-CHEST-HUD-20261017

User requests readable class rank-up before mandatory skill/passive selection (remove Choose later), moderately slower class progression and no rank3 during starter tutorial; replace enemy loose gear with rarer chest drops whose rate/grade reflect encounter difficulty. Keep XP/gold/quest credit. Move gold to identity class row, expand progression bars/labels with ten divisions, larger rounded-square minimap, quest tracker below identity, nonoverlapping lower journal notices, enemy type and encounter level above nearby red HP bars, optional FPS counter off by default.

Grounded plan: extend active-time celebration850ms to2800ms plus smooth departure, retain protected choice and inline confirm/cancel-selection only. Reduce class award multiplier campaign4 to3.2, tutorial2.5 to1; preserve guaranteed rank2 at third beginner kill, avoid tutorial rank3. No characterXP reduction. Rare personal enemy chests use existing chest mesh/open/reveal and saved reward records: ordinary1.5%-3%, elite8%-12% by encounter level; bosses/treasure enemies guaranteed authored reward chests, one item each, keep named relics. No loot in practice/PvP. Co-op keeps existing personal kill-credit/reward ownership; no shared chest claims introduced. Stable encounter level from zone/depth/trial strength, not player's level; reuse existing stat scaling, no second multiplier. Move existing gold node (no duplicate counter), responsive bar/map/tracker layout, labels through existing bestiary names; FPS sampled from actual render frames, setting persisted globally. Verify actual starter choice timing/cancel, chest/bag-full/reload/co-op credit paths, legacy save, desktop and narrow HUD bounds, renderer labels, settings default/persistence and existing regressions. Do not reset production storage. This pass does not claim human-tested balance/fun.


## [Codex | 2026-10-17] v2.232 — progression, chest rewards and HUD

U-PROGRESSION-CHEST-HUD-20261017 implemented:2800ms class celebration plus300ms departure, larger readable notice, protected HUD/controller transition, mandatory choice/no Choose later. Campaign classXP20% slower, tutorial multiplier removed, guaranteed third-defeatRank2 and no starter tutorialRank3. Enemy gear only through rare personal chest drops (normal1.5%-3%, elite8%-12%, better grades with encounter strength; boss/treasure/mimic guarantees; unique relics retained). Cached personal chest rewards restore across reload, host-ID fallback prevents guest reconnect duplicates. KillXP/gold and quest pickups retained. Gold moved to identity class row with bounded compact display; larger rounded-square map, quests under identity/companion, lower journal notices, bigger ten-tick XP tracks/labels. All nearby enemy bars show name and encounter level without adding another stat multiplier. Off-by-default Graphics FPS toggle uses real render frames.

98 offline suites, parser and changed module syntax pass. Actual browser verifies legacylevel100 hub entry, first class choice+Q/Esc/confirm, six tutorial defeats endRank2, enemy chest/no loose gear/full bag/same reward/claim once, unchanged unopened reward after reload, FPS toggle, desktop and390px HUD fit. No production storage touched. Co-op kill/replay/reconnect tested through actual packet handler in isolation; no two-device live test or claim of human-approved balance. Evidence docs/art-validation/progression-hud-20261017/summary.md. Production pending.


## [Codex | 2026-10-17] U-HUB-FIRST-IMPRESSION-20261017

User requests cause-and-effect five-slide opening with concise additional context, final slide only Enter the Waystation (hide Skip), no extra art unless needed. Beginner hub tour must define functions before jargon, Waystone then Briar then connected campaign gates then shops/activities; mention live rebound Bag key, simple forge purpose, correct Stylist versus Drillmaster roles. Enlarge hub people so Quartermaster visible. Replace fake always-present mirror avatar with physically confined viewpoint reflection. Distinct themed activity portal silhouettes. Investigate/fix cold first movement/dash stutters, no unsupported claim all performance solved. Training dummy: fixed orientation, straw/hay target appearance, explicit Training Dummy/name and level0, redHP and much more health, harmless/resettable.

Grounded plan: preserve canon research->surprise obedience->conquest and one central Gate, no early soul/Bladeborn spoilers; five supplied images remain. Revise copy and order in hub-tour.js with live control hints. Enlarge only human hub actors within stall roof/sign clearances; align interaction labels. Remove hub's duplicate actor-mirror call; use bounded, distance/front-gated low-resolution planar reflection from existing Three scene, preserve separate equipment inspection. Replace dummy's current GLB through shared cached procedural straw model, stationary game yaw and highHP/red named level0 bar, no XP/loot. Theme activity entrances within existing service footprints/interaction logic. Profile actual cold/warm frames and shader/resource creation; prepare rendering under loading screen and remove proven per-frame waste, without degrading all graphics or claiming hardware-specific guarantee. Verify story controls, tour ordering/copy/rebound keys, real mirror front/side/away and geometry confinement, NPC/sign/target fits, harmless dummy, render timing, old save and regressions. Publish only verified changes; record any unresolved measurement limits.


## [Codex | 2026-10-17] U-HUB-FIRST-IMPRESSION-20261017 implemented, v2.233

Five-slide cause-and-effect opening, final Skip hidden; purpose-first hub tour ordered Waystone/Briar/continuing campaign/services, live Bag and Interact hints, larger merchants and lower tour framing. Replaced fake mirror actor with confined front/distance-gated planar reflection; themed activity entrances. Straw target dummy with fixed heading, named red Lv0 HP bar and10,000 base HP. Canonical shared mob module/cache, loading-time rig/shader/texture/animation/dash-ghost preparation and cached bone-copy pairs.

99 offline suites pass; focused suites, parser and module syntax rechecked after final tour framing. Actual browser verifies old level100 save, correct story final action, actual tour entry/HUD, mirror, dummy, successful hub/trial loading and real mapped dashes. No production storage touched. Frame trace median7.9ms/p95 10.8ms but183.4ms maximum: intermittent stutters are improved at known first-use paths, not declared solved. Evidence docs/art-validation/welcome-hub-20261017/summary.md. Production pending.


## [Codex | 2026-10-17] U-BRIAR-PLAYTEST-PERFORMANCE-20261017

User reports serious sustained default-setting Briar/Orchard Walkway lag on a strong PC, poorly functioning transparent dressing store requiring window jumps, unexplained Mara shard appearing on floor, weak first-shard explanation, stone/tree-like noncolliding scenery, another bad chest staircase, gold-only quest chests resembling equipment chests, and missing explicit optional charge-attack teaching. Prior first-use warm-up did not solve Briar performance.

Grounded implementation plan: capture default fresh-starter actual-browser village/east-orchard/west-orchard frame timing, draw calls/triangles and source phase timings before/after; inspect spatial batching, decorative geometry and real simulation costs, remove Briar ambient sky particles, preserve gameplay cues and authored combat/terrain. Replace store window/crates with level doorway and opaque floor/walls; cut away only a roof that actually occludes. Audit orchard remnants/collision ownership and stairs against visible geometry. Make Mara explicitly hand over a physical shard and introduce its five-per-region/class-trial purpose through a short locally safe Rift Keeper spirit encounter; preserve personal co-op receipts, banking rules, canon/no spoilers and skip/revisit safety. Distinct modest wood/iron coin coffer with visible coins/coin emblem for gold-only rewards, hinged opening, gold gain UI+existing appropriate SFX, no rarity gem/crown or item roulette. Add an informative charge lesson, weapon-aware and never progression-required for a starter sword/nonchargeable weapon. Regression tests, actual old-save/browser interactions and documented measured limits before publication.


## [Codex | 2026-10-17] U-DIALOGUE-ENDINGS-20261017

User reiterates that exhausted main dialogue must end in a clear primary Leave conversation action, not loop back through the same lines indefinitely. Talking again may replay information. Preserve access to genuine side quests and optional lore, keep required quest/combat effects and co-op speaker authority intact, and retain intentional gameplay retries. Plan: audit campaign and service conversation engines; replace return-to-visited-dialogue continuations with endings, track all visited nodes within the current conversation (including explicit optional-topic navigation), expose remaining questions separately, use Leave conversation for ordinary terminal lines, prevent stale/replayed choices executing twice; verify real NPC paths, legacy cursors and shared authority before publishing.


## [Codex | 2026-10-17] U-WORLD-SIGNS-20261017

Remove campaign signs revealing puzzle controls, keys, secrets or tactical routes unless plausible in-world signage. Preserve town destinations and selected workplace/library labels. Audit shared authored sign arrays and Keep boards; remove associated collision through the same source arrays. Preserve routes, mechanics, HUD guidance, map scale and saves. Verify source contracts, syntax and browser before publication.


## [Codex | 2026-10-17] U-PALM-FLAME-20261017

User replaces Pyromancer magic/ranged equipment with intrinsic bare-handed fire combat: displaced weapon goes safely into bag, short-range basic palm flame burst, charged wider/longer and stronger flame fan. Warlock gains both ranged and magic weapon groups. Plan: use existing intrinsic class weapon/save/network conventions, rank-scaled fire weapon, shared target/LOS/damage path for PvE/PvP, bounded cosmetic flame ribbons and spell poses without a held model; preserve gear on switch/full bag/legacy reload, update class descriptions, verify attack reach/walls/charge/gear switching and browser presentation.


## [Codex | 2026-10-17] U-BAG-REWORK-20261017

User rejects nested bag dropdowns and authorizes an intelligent major redesign. Click equipment slots to browse compatible replacements, highest rarity first, retain a separate whole-bag browsing path. Companion slot remains unavailable until buying a permanent Beastkeeper field-equip item, analogous to Drillmaster Seal. Grounded plan: retain transactional equip backend and independent portrait; replace details with persistent category/type tabs, slot filters, explicit locked-item states and immediate current-vs-candidate comparisons. Use identity-safe sell/equip callbacks, preserve filter/scroll on updates, always show empty categories. Add Beastkeeper Whistle purchase (7500g), save/load/checkpoint field, owned-only field companion picker (no remote shop/training); guard stale world, riding and fallen-pet states and preserve pet vitals on swapping. Verify fixtures for every slot/category, full bag, key dismissal, purchase/reload/gating and browser layout.


## [Codex | 2026-10-17] U-KEEP-PERFORMANCE-OPTIONALS-20261017

User reports significant Ruined Keep frame drops, especially near water, suspects shared level costs. Active optional objectives must be directly visible in core HUD tracker, not hidden in a dropdown. Plan: measure actual default-camera Keep entry/water/movement CPU and render phases in disposable old-save browser fixture before changing performance code; inspect AI collision/pathing, camera occlusion, chunk/shadow work and water geometry, fix evidenced hot paths with reusable bounded caches/broadphase where appropriate. Preserve layout, collision, visuals and combat rules. Replace HUD optional fold with visible active rows, retain completed history in Journal, include optional progress in tracker signatures. Verify browser before/after timings, objectives/progress/no-overlap and offline regressions; report hardware/scene limits honestly.


## [Codex | 2026-10-17] U-OVERHEAD-INPUT-20261017

User requires mouse attack/dodge alongside keyboard in overhead, fixed camera-aligned minimap in that view, and no movement blur by default. Plan: route mouse events from canvas and transparent touch surfaces through shared binding handler (exclude actual HUD/buttons); retain touch and pointer-lock rules. Add persisted default-off dash afterimage setting with immediate trail clearing, retain combat effects. Set overhead map heading from rendered view direction, preserve shoulder/FPS heading. Verify inputs, rebindings, menu exclusion, trail switch and map orientation.


## [Codex | 2026-10-17] U-SETTINGS-GROUP-CONTRAST-20261017

User wants expanded Game options groups clearly separated from neighboring headings, with bolder option borders. Plan: scope visual-only CSS to Game options card, strengthen expanded amber outer boundary, header divider and inset blue contents, give buttons/sliders distinct borders and focus indication; preserve accordion/input behavior and records styling. Verify real browser expanded controls/graphics and compact layout.


## [Codex | 2026-10-17] U-FULLSCREEN-SHORTCUT-20261017

User requests0 fullscreen shortcut. Add rebindable Toggle fullscreen action default Digit0/Numpad0, fill only free bindings on existing saves, handle once per press outside typing/rebinding/editor/modifier combinations. Show assigned shortcut in fullscreen settings button, update actual state on fullscreenchange, catch rejected browser requests. Verify routing and browser fullscreen with a real gesture where permitted.


## [Codex | 2026-10-17] U-DIALOGUE-KEYBOARD-20261017

User requires obvious yellow dialogue selection, W/S or Up/Down browsing and E confirmation. Plan: shared visible/enabled dialogue focus selection for hub/campaign/Rift Keeper and legacy Shade, wrap navigation, auto-select first main choice after arming, include optional question summaries and footer exits, visible keyboard hint; respect rebound interact, typing/modifiers, disabled spectator choices and held-E arming guard. Preserve mouse, Tab, Escape/Q, quest authority and dialogue endings. Verify actual browser conversation paths and regression suites.


## [Codex | 2026-10-17] U-CAMPAIGN-REPLAY-ENTRY-20261017

User requests after completing each campaign region three replay starts: first district, second district, boss, from gate or travel selection; first clear must still follow normal order. Plan: add completed-only shared replay picker on portal/Waystone UI paths; preserve low-level enterZone for new runs/network, accept validated target area only after zoneDone (authoritative guest sync exception). Load selected authored area directly before checkpoint/party broadcast, not by simulating quest completions. Guard stale/double menu callbacks, preserve hero/gold/optional progress, cancel without entering, test all8regions×3areas and incomplete gating, boss/checkpoint states and existing authority/save suites.


## [Codex | 2026-10-17] U-WEAPON-AURA-ICONS-20261017

User requires weapon glow cosmetics preserve weapon color, emit subtle visible surrounding aura, and requests missing icon list. Plan: replace emissive repaint/bright edge lines with separate depth-tested transparent normal-expanded aura shell, preserve source materials/shared geometry, isolate actors/IDs, dispose owned shell materials on weapon swap. Audit actual cosmetic filenames and live UI icon paths, use explicit existing fallback images for missing custom art, supply precise missing artwork names. Verify weapon types/unequip/material preservation and visible browser results.


## [Codex | 2026-10-17] U-TUTORIAL-MENU-KEYS-20261017

User requires tutorial clearly teach E select/continue and Q back/close for menus/dialogue. Plan: early short safe lesson with current Interact binding plus reservedQ and yellow-selector navigation, visible keycaps, accurate Q/Esc tip-dismiss captions. Ensure E activates focused enabled buttons/summaries in ordinary menu/pause without selecting arbitrary actions or typing/repeat side effects. Preserve dialogue owner/arming and existing Q cleanup. Update map tip to reflect fixed overhead orientation.


## [Codex | 2026-10-17] U-HUD-WEAPON-PET-LEVEL-20261017

User requires equipped weapon always visible in upper-left name card, companion level on HUD/nameplate tied to paid training. Existing training has5 upgrades; derive displayLv1+training (1..6) with no new XP/save field, retain current prices/stat multipliers, clamp malformed legacy training. Show level/next level/max in Beastkeeper, preserve custom names, update current pet maxHP after training while preserving missingHP. Restore weapon line inline below class/gold, remove hidden-details toggle and use measured HUD/companion heights to avoid tracker overlap. Verify weapon changes, trained save reload, all five purchases/max/cost/HP and browser layout.


## [Codex | 2026-10-17] U-READY-QUEST-TURNIN-20261017

User wants ready NPC quest hand-ins replace stale reminder/question branches, with only turn-in/progression choices while requirements are met. Plan: explicitly mark audited authored hand-in choices (not guess from prose), filter ready choices in shared state view and reject hidden stale choices, suppress topic detours until hand-in; restore saved conversation to a reachable ready node through effect-free/already-applied navigation only. Prioritize ready hub return requests before service/lore landing. Preserve reward-type/real outcome choices, partial deliveries, unmet requirements, unrelated side quests after hand-in, once-only rewards, co-op authority and closing. Verify cross-book hand-ins and actual browser incomplete/ready/after flows.


## [Codex | 2026-10-17] U-BAG-PAUSE-20261017

Opening the bag must use main-menu pause protection: solo simulation freezes; co-op world continues while the visible player is protected and peers see paused presence. Initialize existing pause session at the shared openBag entry, including direct keyboard/HUD access and nested equipment panels. Resume clears protection; preserve competitive-play exception and saves. Verify actual bag entry, nested panels, damage, resume and world replacement.


## [Codex | 2026-10-17] U-CHESS-WHEEL-ZOOM-20261017

User requests broad scroll-wheel zoom while seated at the 3D chessboard. Plan: local orbit radius bounded32..240 world units (current default132 desktop/140mobile), normalize pixel/line/page wheel units and clamp extreme deltas. Wheel over world/hit layers zooms toward board center, while side-panel/flat-board scrolling and browser Ctrl/Meta zoom remain untouched. Preserve orbit angle, seat orientation, move drag and gameplay camera preferences. Verify zoom bounds, both directions, actual board visibility and UI exclusions.


## [Codex | 2026-10-17] U-CHESS-PREMOVES-20261017

User requests pre-moves on 3D and flat boards. Plan: one private local queued move via clicks or drag, purple origin/destination indicators, cancel button/right click, replaceable while waiting. Queue geometric candidate moves including pawn capture onto currently empty squares; execute only after authoritative opponent animation completes, turn/seat/round still match, clock started and engine confirms legality. Clear before send to avoid duplicate requests; cancel on illegal reply, game end, history review, leaving, new game/seat change. No protocol or save schema change; host retains move validation. Verify host/guest, legal/invalidated/cancel/promotion and both UI paths.


## [Codex | 2026-10-17] U-CHESS-LOBBY-HISTORY-20261017

User requests A/D plus arrow move-history navigation and co-op options to play Thomas independently, spectate friend, or play each other. Plan: host-authoritative isolated chess sessions (one retained Thomas match per player plus shared friend match), lobby with explicit challenge/accept and watch/resume choices, read-only spectators, per-game revisions/clock/bot/animation/history, pause private match when owner leaves/watches. Keep existing chess rules/controls, host-owned furniture and hard-Thomas reward eligibility for the actual winning player. Keyboard history uses A/Left and D/Right, guards text/select inputs/modifiers and clamps ends; reaching latest returns Live. Verify isolation, unauthorized commands, invite/accept, simultaneous bot turns, guest updates, disconnect/rejoin, clocks, premoves, spectator safety and browser controls.


## [Codex | 2026-10-17] U-TITLE-CURRENT-SETTINGS-20261017

User requests title Settings match current in-game settings. Route title entry through the same grouped settings renderer; preserve title origin through toggles, camera refreshes, key bindings and help. Back/Q/Esc must return to title, while pause-origin Settings returns to pause. Hide trial-exit controls on title even if an old world remains in memory. Keep preferences persistent and avoid loading/writing a character just to adjust options.


## [Codex | 2026-10-17] U-ONBOARDING-COOP-FACES-20261017

User reports E/Q tutorial unclear, Skill 1 value unclear, journal prompt missing key, quest tracker flashing during dialogue, blank face on friend and some textures permanently missing on guest. Grounded plan: prominent separate Choose/Back tutorial key cards with current bindings, concise combat benefit and journal shortcut; prevent quest renderer from reappearing during background dialogue simulation. Send bounded normalized face settings in initial/update/relay packets; build independent fitted peer faces and release only owned resources. Texture audit finds all referenced base-color images present; GLTFLoader currently silently caches a null texture after one load/decode error. Add bounded retries with ordinary image-decoder fallback, preserving sampler/orientation/cache and exposing failure diagnostics; this addresses that failure path, not yet proof of the friend's specific cause. Verify malformed/old packets, relay/live face updates, all six base rigs, rebinding, real browser dialogue ticks, cold assets and pre-change save. Preserve saves.


## [Codex | 2026-10-17] U-TREASURE-SPRINT-FINISH-20261017

User requests finish and improve broken Treasure Sprint; confirms hub entry stalls loading, recovery button reloads title, save survived. Inspection: loadBonus mutates hub world but leaves hubArt; loading readiness requires active hub renderer whenever hubArt exists, even outside hub. Retry changes course without changing loading identity; stale scene/camera/collision/story fields can survive. Plan: clean Sprint scene state, mode-aware loading key/readiness, explicit successful scene warmup, stable start/camera. Preserve hub no-gold/no-loot rule and campaign reward vault, character saves and deterministic co-op seed. Audit physical jumps and dynamic support, guide/checkpoints/falls, timer pause and penalties, chest/exit/result/retry/hub return. Improve deliberate three-section route readability, safe checkpoint landings, visible progress and contextual controls, same-course retry/new-course option and useful result feedback. Keep brighter colorful art, use existing detailed stone/crystal assets and avoid particle overload. Update blueprint/design packet before geometry changes. Verify actual portal entry and old save, real physics traversal/mistake/recovery, camera modes, forced timeout/completion/retry, no rewards in hub, campaign chest, seeded network entry and full regressions. Fun remains for human playtest, not guaranteed by tests.


## [Codex | 2026-10-17] U-COOP-INDEPENDENT-CHESTS-20261017

User: "chest drops should be mirrored in coop and we should both be abl to collec the same chest indiependetly. so we both get grear at the same time"

Inspection found guest kill replay and unseen-enemy credit roll separate random drops, and host world snapshots omit chests. Plan: host rolls enemy chest existence/location/rarity once; periodic scene-scoped chest manifests mirror placed/dynamic/enemy chests without sharing opened/claimed flags or reward inventory. Each save retains its own once-only reward record, capacity/auto-sell decision and reveal. Host-opened chests remain available to friends; late/repeated snapshots cannot reopen personal claims. Preserve claimed host drop descriptors across reloads for late join; shared mimic combat remains host-authoritative. Verify two isolated host/guest game instances, either opening order, full bag, duplicates/stale scenes, enemy location/rarity, late join, saved claim reload and special modes. No changes to drop rates or hub Sprint reward rules.


## [Codex | 2026-10-17] U-UPGRADE-BAG-PROTECTION-20261017

User: "also i should be invulvnerbale when im choosing my nexst skil or passive or open my bag. just like going to the menu"

Inspection: bag already starts beginPause, but upgrade mode is absent from pause protection and the live co-op menu wrapper; class celebration/choice/tutorial entries do not start pause sessions. Plan: route rank-up celebration, skill/passive selection/review, first-skill lesson and legacy upgrade entries through the same world-scoped pause session as bag/Esc. Solo freezes; co-op world continues with held visible grey protected player. Preserve required choices, chained choices, controller/keyboard input, actual unlock transitions and resume cleanup; keep existing competitive PvP exception identical to the main menu. Verify incoming hits/falls, bag direct entry/nested panels, choice transition/confirmation, background updates/presence and old-save/browser behavior.


## [Codex | 2026-10-17] U-COOP-NPC-LABEL-ALIGNMENT-20261017

User: "the exclam features above characteras as well as the e to interact features are not connecting well tot he nocs for my friend as they are for me. please fix"

Inspection: project() returns CSS viewport pixels, but interaction prompts and hub quest marks divide by render DPR again. Guests with different display scaling, render quality or resolution get different offsets. Prompt positioning also occurs during update before the current render camera, while 3D NPC bodies include authored offsets and size changes. Plan: respect CSS projection coordinates, refresh interaction prompt after the current camera setup, and use world-scoped rendered NPC top anchors for hub/campaign NPCs with current fallback for unloaded models/props. Apply the same CSS-coordinate correction to closely related DOM world labels/adapters; do not change physics or network coordinates. Verify guest/host roles across low/high/non-unit DPR, camera turn/zoom, model loading/stale-world fallback, quest markers, current interaction binding and old saves in an actual browser.


## [Codex | 2026-10-17] U-COOP-PET-MODELS-20261017

User: "i cant see my ftriends shepard dog it looks like a white cube please fix. make sure all the pets look perpolery in coop"

Inspection: syncCompanions selects remote pets only when id===sunwing. All other peer pets bypass their detailed models, and legacy drawing lacks shepherd/cinder branches. Plan: include all living same-scene peer companions in the canonical detailed renderer, preserve stable per-peer actor identity/material ownership and exclude other zones/halves/Rift Hall/dead pets. Canonicalize old companion module aliases so shop/live rendering shares one registry/cache. Validate peer pet IDs/coordinates and preserve old packet compatibility; append attack animation timing while retaining existing dragon/sitting fields. Add dog/pup legacy fallbacks. Verify all10 defined pets, especially cold-load peer-only models, local/remote material/mesh independence, switch/death/disconnect/world cleanup, movement/sitting/dragon flags, screenshots and old saves. No inventory, combat power, shop price or save-format changes.


## [Codex | 2026-10-17] Class trainer glows

User: "please add background color glows to the other classes in the class trainer just like the start calssesw and reaper have. add that to al the toehrs int he same style"

Inspection/plan: openTrainer only defines five class accents; the other twelve fall back to gold. Extend its accent map to all 17 classes, retaining the existing card gradient, icon glow, hover and equipped styling. Preserve existing five colors, locked states, class behavior and saves. Verify the actual trainer in a browser and run syntax/class progression checks.


## [Codex | 2026-10-17] Universal menu close buttons

User: "also generally you should add a red x exit button in the top right of every menu screen as a way to exit the menu"

Inspection/plan: most menus use showOverlayHTML and existing Back/Cancel/Resume controls; dialogue, chess and mirror use separate panels. Add a shared accessible red X that delegates to those existing safe controls without synthesizing destructive actions or bypassing required rank choices. Refresh when subpanels change. Keep top-right visible while scrolling, reserve header space, verify keyboard/touch, nested close, pause protection and representative old-save menus. Main title has no parent to exit to; mandatory choices retain their locked completion rule.


## [Codex | 2026-10-17] Campaign NPC names and stable interaction prompt

User: "also the npcs in the level should have their names above their model so you know whos who, the current press e to interact floating texct things its a semi bnroken system. please come up with somehting better to still help d the player know what to do"

Inspection/plan: campaign NPCs have rendered-head anchors but no persistent name labels. Current interaction pill projects over their heads and can cover them or jump around. Separate identity from action: nearby campaign NPC nameplates follow each local rendered head, hide offscreen/behind walls/in menus, limit overlaps; a single stable bottom-center action prompt shows the current bound key, target/action and relevant quest/service cue. Preserve hub signs and quest marks (avoid duplicate hub names), original target selection/reachability/actions and co-op authority. Make the prompt clickable/accessibly labeled, keep touch controls and hide it cleanly during loading/dialogue. Reuse DOM nodes and throttle static visibility checks. Verify old-save campaign/hub, camera/quality/guest cases, rebinding and actual interaction.


## [Codex | 2026-10-17] Companion pad healing and stale death health

User: "healing pads should also heal companions ionf they step on it. also my friend pet died but then it still showed it had 10hp"

Inspection/plan: pad update only checks the player; hurtPet changes/removes G.pet without refreshing HUD, leaving its prior HP visible. Extend pads to owner-authoritative living player/companion occupants with height/radius checks, shared finite charge and existing heal cadence; preserve locked/infinite behavior and never revive fallen pets or mutate peer proxies. Refresh companion HUD on damage/death and present Fallen/0 HP until hub return. Normalize contradictory dead peer packets to0 HP. Verify player-full/pet-injured, pet-only contact, simultaneous/finite/infinite/locked/height/death, owner/peer packet cleanup and Beastmaster last stand. Preserve saves and no new network authority.


## [Codex | 2026-10-17] Smooth nonblocking class rank-up

User: "now the classs rank up animation freezes the charcer for too long, please come up wtha  new ideadfor this that s way smoother and clear"

Inspection/plan: beginProgressChoice enters protected upgrade mode, clears inputs, and beforeChoice makes the HUD inert for2800ms plus300ms fade. Replace the frozen prelude with a compact900ms rank/reward banner while gameplay and all controls continue, then enter the existing protected mandatory choice. Briefly wait for landing (bounded) to avoid cutting off jumps; suspend the lead-in during menus/loading/hidden tabs. Retain world/player/class/rank validity guards, requeue interrupted rewards, avoid repeating the announcement for chained choices at one earned rank, and label the choice itself with the earned rank. Preserve distinct SFX, reduced-motion support, mandatory selection and co-op choice protection. Verify movement/controller, pause/resume, stale/death/class/scene transitions, chained choices and old-save tutorial.


## [Codex | 2026-10-17] Meaningful mana pacing

User: "also alsmot no classses ever run out of mana, so its a system that feels not impactful, skills should maybe cost more mana and or it should be sltighyl harder or take longer to recoever it so its not just poure skill spam, bu three some straggy to it"

Inspection/plan: baseline regeneration is3.5%max/sec during casting; each basic target hit refunds4 and basic kills refund12, making area attacks nearly free.53 of136 current skill choices lack explicit costs and fall back to12, including ultimates. Set explicit costs for all17 classes, raise cheap repeatable attacks, reduce baseline hit recovery to1 per0.65s rather than per target, remove the generic12 kill refund while preserving class sustain perks. Mana regenerates at1.25%max/sec for4s after a skill, then returns to3.5%; basic attacks remain usable while conserving mana. Mage magic-hit bonus joins the same recovery cadence, and empowered basics reserve25%max mana for skills. Fix Manafont max-pool mismatch. Verify actual skill-cost selectors, all class paths, low-mana prevention/refunds, timed recovery/pause, area-hit batching, confirmed guest/PvP receipts and old-save load; keep damage/cooldowns/save formats intact. Teach the recovery rule briefly.


## [Codex | 2026-10-17] Reliable co-op chest scrolling

User: "the chest loot scrolling aniomaton isnt working for my friend on coop"

Inspection: current two-instance WebRTC reproduction grants independent rewards and the guest reel does scroll through host snapshots; the friend's exact failure is not yet reproduced. Found presentation edge cases: OS reduced-motion always overrides an explicit in-game Off; scrolling relies entirely on Element.animate; and an interaction edge in the opening frame can immediately skip it. Plan: respect explicit in-game motion preference, drive the small reel with requestAnimationFrame with hidden-tab elapsed-time protection, and arm manual skip after a short opening grace period. Preserve reduced-motion instant result, winner/reward identity, queue/scene cleanup, bound interact key, SFX and independent claim records. Refresh asset URLs; verify actual guest reel movement/landing plus preference and input edge cases, without claiming two-person remote validation.


## [Codex | 2026-10-17] Remove legacy overhead teammate cubes

User: "we dont need the little boxes that float above your coop frinds head anymore that was an old feature"

Inspection/plan: MP.drawPeer still emits a5x5 team/id cube above every living teammate and a pulsing6x6 red cube above downed allies. Remove those legacy floating markers; keep the actual character/downed body, modern name/HP/class labels, downed/revive information, team label colors, paused grey model and companion/summon rendering. Verify peer render branches and old-save browser appearance; no save or network change.


## [Codex | 2026-10-17] Clear gold balances in spending menus

User: "any menu in which you can spdn gold should cleanly display your godl amount *drill master menu* for ex"

Inspection/plan: Drillmaster has charter/Seal purchases but no visible balance. Quartermaster and Pet Yard use different balances, weapon comparison and Fortune's Bag lack one, Stylist only shows it after editing, respec puts it below a long tree. Add an explicit shared gold-wallet row near the top of every spending screen: trainer, respec, shop, equipment comparison/chests, Fortune's Bag, Beastkeeper, Stylist wardrobe/makeover and dungeon preparation. Keep it sticky/readable with long amounts and clear of the red close button. Update from the current balance on menu render and HUD updates without resetting staged choices; dungeon preparation must read its selected dungeon profile rather than campaign gold. Consolidate duplicate balance headings. Preserve prices/purchase/save logic and verify real purchases, nested navigation, zero/large balances and old-save loading.


## [Codex | 2026-10-17] Quieter co-op attack and skill audio

User: "i wan tto be able to hear the sfx of my coop friends attacks and skill sbut the volume shoul dbe a bit lower so it doesnt get confuses with youtr own"

Inspection/plan: sendCombat/recvCombat share visuals only. Add bounded audio-only events from accepted basic/charged attacks and successful skill casts, capturing their existing approved combat SFX recipes rather than running remote skill effects or replacing sounds. Scope replay gain to55% near the listener with distance falloff; preserve recipient mute/SFX slider and local/music loudness. Use sender identity from host connection, shared world scene, sequence duplicate protection, whitelisted finite recipes and rate limits. Work even if sender is muted; avoid transmitting UI/loot/progression sounds and omit failed/refunded casts. Preserve existing visuals, damage, saves and older packets. Verify capture/mix/filters, actual host-to-guest and guest-to-host/relay transport, hub/campaign scenes, old saves and regression suites in muted browser tests.


## [Codex | 2026-10-17] Slightly more enemy chest drops

User: "make chest drops frmo enemiew slgihtyk mroe common"

Inspection/plan: ordinary enemies currently roll1.5%-3% and elites8%-12%, scaled by encounter level; bosses/mimics/goblins guarantee rewards. Increase only non-guaranteed probabilities by25% (ordinary1.875%-3.75%, elites10%-15%). Keep rarity weights, unique guaranteed rewards, exclusions, host authority and independent co-op claim logic unchanged. Bump asset URL/version; verify exact progression probabilities, excluded mobs, chest persistence/co-op tests and old-save browser load.


## [Codex | 2026-10-17] Local hero disappears in co-op Rift Hall

User: "when entering the rift hall in coop i turn invisible but not my friend same for hhim"

Inspection/plan: Rift Hall sets Three scene.background to a Color. Three WebGLBackground forces a color/depth clear for Color backgrounds even though renderer.autoClear=false. flushHero3D draws local first then each peer; each later peer clears the previous hero. Pass explicit first-pass flag from the queue flush; suppress scene background on subsequent hero passes only and restore it in finally. Preserve first-pass room background, world depth, local-first queue, peer rigs, FP weapon-only view and separate mirror previews. Verify both clients entering/leaving/re-entering hall, actual screenshot before/after, normal hub, source render regression and old saves.


## [Codex | 2026-10-17] Rift Hall portal icon facing

User: "the icons for th rift hall portals are facing the wrong way"

Inspection/plan: icons are DoubleSide PlaneGeometry children of side-wall portal frames, so they become edge-on along the approach and can be seen mirrored from behind. Replace only icon quads with camera-facing SpriteMaterial/Sprite using existing class textures, scale and opacity; mount just in front of portal surface so an opened rift does not veil the icon. Keep portal arch geometry, placement/order, labels, class mapping and interactions unchanged. Refresh imported asset chain and verify both rows and aisle view plus saved Hall progression tests.


## [Codex | 2026-10-17] Appropriate weapons on PvP class change

User: "in pvp, when i pick a new class to try, it shoudl autaomtaiclaly equip a proprer weapon for that class"

Inspection/plan: Arena class buttons only set classId, leaving previous wArch; buildArenaPlayer equips it without family validation. Fair Mode forces sword regardless of class. Only Pyromancer currently receives its intrinsic weapon. Add deterministic class-compatible archetype resolution and class selection default, filter Arena weapon options by class, honor all four intrinsic class weapons. Validate in buildArenaPlayer even for stale/random/Fair configs; randomization selects an allowed family weapon. Preserve compatible manual choices and rarity, class builds, Apply flow, temporary Arena escrow and campaign equipment. Verify all17 classes, normal/Fair/stale/invalid configs, real class-selection UI, equipped attacks, and campaign restoration.


## [Codex | 2026-10-18] PvP setup clarity and Arena station art

User: "Also the PvP selector menu is a mess please improve it. Also please improve the red equip station and th exit portal assets"

Inspection/plan: openArenaSetup is one long undifferentiated list of map/class sliders, weapons, every pet, bots and toggles. Keep existing config/purchase-free sandbox/Apply handlers and class-weapon resolver; author responsive Fighter/Arena & Rules/Practice Bots tabs with selected-loadout summary and persistent footer. Group classes, gear and progression, keep companion optional in a clearly titled section. Explain Fair Mode and host/solo restrictions; prevent misleading bot controls in multiplayer. Preserve random loadout/builds/respec, team/powerup settings, all companions, keyboard close and campaign escrow.

Current arena props are inline cubes: tiny crimson podium/cube attendant and generic sparringdoor. Add a bounded original Three armory station (red cloth, brass/steel frame, actual weapon/armor displays, detailed console) and distinct cyan/green Waystation arch (stone courses, inlays, flowing portal, clear sign). Anchor at existing interactables and staging height, add fitted colliders without obstructing approach, retain voxel fallback if Three unavailable. Own/dispose scene resources on Arena replacement/exit; respect reduced motion; no expensive new lighting or external asset dependencies. Verify geometry budgets, placement/colliders, menu flows at desktop/phone width, classes/Fair/bots/pets/randomize/Apply/exit and old-save preservation in muted browser.


## [Codex | 2026-10-18] Co-op transition and campaign catch-up audit

User approved the proposed full co-op transition audit: entering/changing levels, death/hub return, shared quests/chests/companions, reconnecting and menu/class changes. Preserve earned campaign XP/class upgrades/gold/hub requests, independent chest claims and each player's own save.

Inspection: guest Arena packets update config but never rebuild an already-entered room; Fair Off and powerups are not fully transmitted/applied. Arena fallback hub exit restores fewer fields than explicit exit (omits all companion fields). Late-join placeMsg omits generic quest counters; even onEnter counters are only applied during an area mismatch, not initial campaign entry. Special-mode catch-up compares floor/index but ignores a changed run seed on the same floor/index.

Plan: centralize complete Arena escrow restoration across explicit/fallback hub exits; rebuild guests only when shared Arena rules/map actually change and distinguish map snapshots; carry and install campaign counters before authored room construction/checkpoint creation; restart special-mode guests on changed run identity. Verify actual extracted handlers with distinct host/guest saves and stale/duplicate packets, regress existing chest/pet/death/save coverage, then muted old-save browser transition scenarios. Do not claim Internet or human co-op validation from local fixtures. No new gameplay/economy/design changes.


Audit follow-up: Sparring entry never notifies multiplayer, while normal hub and practice room share zone/area coordinates. Use a dedicated SPARRING scene sentinel, host-authoritative entrance/exit requests validated against the peer's actual room, health and proximity; follow existing host room packets, keep legacy hall/hub IDs unchanged, and spawn the chosen companion immediately. This prevents phantom allies/enemies across hub/practice and supports reconnect catch-up without new save fields.


## [Codex | 2026-10-18] Campaign boss tactics and difficulty

User: "Right now the bosses are all too easy. And I think we should in some way, make the environmental strategies partly necessary to defeat them. Marksman is way too easy". Approved scope: campaign boss difficulty/mechanic pass, prioritizing Marksman. Preserve earned progression, distinct encounters, existing layouts/story and cooperative host authority; no trial/PvP rebalance.

Inspection: Marksman has no approach defense and can lose the entire first perch to burst before its55% relocation check runs. Brute/cart and Fallen/pillar stagger offer little practical advantage over direct damage. Furnace has only12% hot-armor damage and13-second exposure; Marble exposes for12 seconds. Hydra already requires three restraint windows. Officers have no actual protective shield relationship. statusDamage directly subtracts HP, bypassing all normal armor/exposure protections. Host guest-execute handling fails to exclude bosses. Those bypasses undermine the authored strategies independently of HP tuning.

Plan: one campaign-only damage policy shared by direct hits and status damage, with real vulnerability windows and encounter-specific bounds: Brute cart stagger; Marksman defended perches, guaranteed relocation and covered-shot/flank opening; Fallen recovery and pillar stagger; Officers shield-facing/proximity protection so separating/flanking matters; Furnace cooling windows; Hydra existing three restraint openings; Marble reflected-screen openings; King's recovery/add phases. Keep cover/climb alternatives and reachable ground paths, clear short hints/status text, no generic combination puzzle. Moderate fixed regional boss HP increase, no scaling to the player's current gear. Fix guest height and boss execution authority. Validate huge bursts, status/pet/guest paths, all mechanics, co-op snapshots, normal starter combat and old saves in muted browser; numerical checks do not establish novice fun or subjective difficulty.


## [Codex | 2026-10-18] U-AUDIO-20261018 Missing sound identities

User authorizes ElevenLabs generation for remaining missing SFX. Preserve original audio and existing Pyromancer identities. Ground this pass in current CLASS2/SKILL_FX: 128 other active skill choices lack a named signature cue. Audit the historical 1,296-row wishlist before further spending; it includes already covered and superseded events. First implement every current class cast identity, one short take per skill, paid-plan check, no automatic paid retries after uncertain outcomes, conservative 8,000-credit batch cap and no overage. Retain provenance and raw masters. Suppress only synchronous generic cast layers when a new decoded cue is ready; missing files keep originals. Preserve later impacts/echoes and mana/cooldown/refund gates. Lazy-load new clips by equipped skills instead of decoding the whole pack on scene load, preserve co-op recipe whitelist and ally attenuation. Verify source routing, assets, decoding and old-save browser behavior; subjective listening remains pending.


## [Codex | 2026-10-18] Missing enemy wind-up warnings

Source-bound follow-up within authorized missing-SFX pass: 27 ordinary enemy types have silent melee/shot/special wind-up edges. Add a short species-specific warning at the actual rising wind-up state, without replacing existing aggro, death, release or hit audio. Exclude treasure goblin (does not attack) and charger/thornboar (existing file telegraph). Reuse bounded lazy decoding; per-body cooldown and global density limit, distance attenuation and mute, no delayed warning replay. Local observation of shared attack snapshots avoids duplicate network audio. 2,000-credit conservative cap, paid plan and provenance as above.


## [Codex | 2026-10-18] U-PROGRESSION-PREMIUM-20261018

User approves the proposed premium player-level/class-rank experiences. Player level remains nonblocking: golden character pulse, visible old-to-new number, fill/rollover bar and persistent unspent-point affordance. Class rank retains a short900ms live heads-up, existing airborne grace and mandatory protected choice; carry class emblem/new rank into the upgrade screen instead of extending a frozen celebration. Improve readable two-choice presentation, keyboard yellow focus, inline confirmation, illustrative motion previews, and an earned icon-to-HUD handoff. Label effect illustrations accurately; they are not recordings or simulated damage. Rank5/10 show an actual cosmetic model thumbnail and Stylist guidance, without auto-equipping a skin. Combine simultaneous level/rank awards, collapse bulk awards, protect stale owner/class/death/menu and rebind paths, retain low-motion/low-particle settings. No XP/stat/rank/economy rebalance or new dismissal/later option.

Generate two compact ElevenLabs sound candidates under a conservative500-credit cap with paid plan/provenance; preserve preferred originals in production pending listening, offer both candidates on the preview page. Build a save-free public preview using shared celebration/decorator code and current class/skill/skin data, then verify actual old-save award/choice/confirmation/stat/skin/co-op protection paths in muted Chrome and meaningful automated regressions. Inspect visual screenshots before release. Keep all saved IDs and choice authority unchanged.


## [Codex | 2026-10-18] U-ONBOARDING-AUDIO-FOLLOWUP-20261018

User approves unfinished items1/2/3: first-time stat-point introduction, remaining source-audited custom audio, and sound selection. Also approves clearer menu/Bag/Interact/Back tutorial after correcting A to Esc (A remains movement). Keep player stat upgrades optional and nonblocking, one-time guidance with direct stat screen, real before/after values and draft confirmation; preserve class required choices. Teach actual current bindings with Bag open/close practice and Esc menu; retain tutorial skip and safe practice. Add explicit original/new reward sound choices and audition in Settings rather than guessing user taste or replacing originals by default. Audit boss state transitions, weapon charges and physical story mechanisms before paid generation; preserve existing good audio/fallbacks, lazy bounded load, current mute/volume/co-op behavior and provenance. Conservative4000-credit cap for this batch, paid plan check, no uncertain paid retries. No balance, XP, class model, quest or save reset changes.


## [Codex | 2026-10-18] U-READINESS-REVIEW-20261018

User approves the next performance, beginner-journey, co-op regression and normal-gear combat review. Start with measured default shoulder/high profiling in Briar start/village/Orchard and Ruined Keep courtyard/prison water, preserving authored detail and map scale. Use isolated old-save and fresh-character browser fixtures. Target expensive work shown by traces; do not lower visual quality blindly or claim machine-wide FPS guarantees from local samples. Review creation/tutorial/story/hub/campaign/reload boundaries and connected local host/guest prompt/pet/chest/menu/transition paths. Check ordinary-enemy and boss pacing with normal starter gear; preserve intentionally forgiving beginner trial and existing boss environmental strategies. Fix reproduced issues, add meaningful regressions, verify current saves, and publish with measured evidence and explicit limits. No new campaign layout, class or audio-generation scope inferred.


## [Codex | 2026-10-18] U-COMBAT-AUDIO-GAPS-20261018

User authorizes filling missing skill-impact and enemy/boss SFX while keeping good originals. User removes the provisional4,000-credit cap and permits use of available credits; fresh paid Starter API balance37,634. Do not spend credits just to exhaust them. Source-audit actual damage/release/reaction events and exclude non-damaging buffs from impact generation. Add effect-only skill impact accents at confirmed damage, species attack releases/hurt vocal reactions and boss attack releases, preserving all original contact/weapon/death/win/UI files, registry IDs and fallback methods. No automatic replacement of the64 preserved candidates. Keep event ownership, confirmed guest receipts, distance/mute/volume, density limits, weak references/no save-schema changes and lazy3-concurrent decoding. No speculative damage audio from misses, cancelled casts, warded hits or expired projectiles. Add a simple detail toggle for the new effect layer, with a save-free audition library and provenance. Technical checks do not establish listening taste. Use a resumable generation ledger and stop on uncertain paid outcomes; per-run operational guard35,000 (below current balance) is a safeguard, not a target. No gameplay balance, damage or ability changes.


## [Codex | 2026-10-18] Additive combat sound detail — v2.281.0-combat-sound-detail

Oliver authorizes the available ElevenLabs credits to fill combat gaps, while preserving preferred originals. Added 182 event slots: 103 skill effect impacts, 29 creature attack-release voices/material sounds, 29 hurt reactions and 21 authored boss attack releases. 181 new paid Starter takes; Cinder Fan deliberately reuses Firebolt after an uncertain request was not retried. Total settled billed usage 1,070 credits; 36,564 remaining. Untouched raw takes, prompts, provider IDs, hashes, preparation metrics and billing reconciliation retained in audio-source/sfx/combat-detail-20261018 and docs/audio/combat-detail-batch-20261018.json.

Original cast, contact, weapon, death, victory, UI and reward selections remain intact. New impact accents follow confirmed positive damage, never misses, refunds or blocked targets. WeakMaps carry delayed projectile/field/minion/counter metadata outside saves; guest and PvP receipts gate confirmed impacts. Once per cast, nearby only, with crowd limits and spaced hurt reactions; delayed eruptions wait for release. Skill-impact audio recipes support the existing quieter co-op sound relay even when the sender is muted. An independent saved Sound setting disables only the new detail layer. Buff/setup casts retain their existing cast audio and get no invented impact.

Validation: 142 regression suites pass; new detail suite covers 794 event/lifecycle/preservation/media cases. Muted actual Chrome verifies an old level100 save, real Nova positive/untargetable hits, delayed projectile metadata, misses, confirmed guest receipts and duplicate rejection, all136 finalized current skill handlers callable, shared audio setting and all182 files decoded. Local save-free audition at /3d/combat-sound-preview/. Technical checks do not establish subjective sound quality, every skill's natural combat timing, or a two-human Internet session. Full natural campaign/Hollow traversal remains the separate outstanding task.


## [Codex | 2026-10-18] U-TUTORIAL-CONTRAST-20261018

User requests tutorial text boxes stand out from the HUD for new players. Replace dark HUD-like tutorial surfaces with opaque warm parchment, dark high-contrast text and a strong turquoise teaching accent. Apply consistently to guided lessons, their arrows/highlights and the Waystation tour card. Preserve placement, controls, skip behavior, timings and game rules. Verify actual browser rendering and readable key/button text.


## [Codex | 2026-10-18] Tutorial contrast — v2.282.0-tutorial-contrast

Guided lessons and Waystation tour now use an opaque bright parchment surface, dark readable text, strong turquoise border and matching turquoise HUD leaders/highlights. Guided headers explicitly say Tutorial. Keycaps and Continue/Skip controls retain readable contrast and focus rings. No timing, placement, progression, pause or control logic changed. Updated resource cache keys. Existing guidance regression suite: 219 checks pass. Actual muted Chrome trial card inspected beside the dark gameplay HUD; text/control color pairs exceed4.5:1 against their surfaces. Private QA uses isolated legacy100 save storage. Evidence: docs/art-validation/tutorial-contrast-20261018/.


## [Codex | 2026-10-18] U-AUTOSELL-HUD-KEY-20261018

User requests a reasonable Auto-sell keybind visibly beside the bottom-left HUD button. Existing default V already maps to the two-state toggle without a default overlap. Preserve custom bindings; expose a persistent keyboard/key hint beside ON/OFF using the existing remapping-aware controlKey/data-action-hint system, rather than hiding it in a tooltip. Confirm visible ON/OFF and remapped hints in an isolated muted browser.


## [Codex | 2026-10-18] Auto-sell HUD shortcut — v2.283.0-autosell-key-hint

Made the existing conflict-free V shortcut visible as a key badge beside Auto-sell ON/OFF at the bottom-left of the HUD. Both initial markup and each bag refresh use the existing remapping-aware action hint. Custom assignments are preserved. Muted isolated Chrome with legacy100 save verifies V on/off, rebinding to9 updates the badge, old V stops toggling,9 toggles, and resetting restores V. Existing bag browser regression and219 guidance checks pass. No loot or economy rules changed. Evidence: docs/art-validation/autosell-key-20261018/hud.png.


## [Codex | 2026-10-18] U-STAT-UPGRADE-ACCESS-20261018

User reports the Make your hero stronger prompt lacks a shortcut and overlaps skill UI. Add remappable Character Stats action, default C (unused), with visible key hints on the points badge and prompt. Route keyboard and clicks through the same guarded pause/protection/open flow. Preserve allocations and saved custom bindings. Move the first-point prompt outside transformed HUD ancestors; use measured collision-aware placement around visible HUD/skills/tutorials and hide the larger tip if no clear space, retaining the points shortcut. No forced or automatic allocation. Verify actual input, remapping, safe resume and multiple viewport layouts before shipping.


## [Codex | 2026-10-18] Stat upgrade access and placement — v2.284.0-stat-upgrade-access

Added remappable Character Stats action, default C. Existing saved custom C assignments are preserved; if occupied, the new action remains unassigned rather than taking over another action. Points badge and first-point prompt show the current assigned key. Keyboard/click routes use the guarded protected pause flow; C cannot interrupt an existing menu, Arena, death or downing. The first-point tip is removed immediately on opening stats. Q returns; points change only on Apply.

Moved the first-point tip to the document root, outside transformed skill/progress HUD ancestors. Use existing pure callout layout with measured visible HUD, skill rail, progress bars, tutorial and celebration obstacles; throttle placement to150ms. If no clear space fits, hide the larger tip while retaining the clickable points badge and shortcut. Restyled this tutorial card to match the bright parchment/turquoise teaching theme.

Muted isolated actual Chrome: old level100 save loads; measured1747x820 and1280x720 show the tip on-screen with zero HUD intersections;390x844 and844x390 collapse it without overlaps, with points badge retained (phone badge measured inside viewport). C opens stats, removes tip immediately, Q returns, rebinding to9 updates badge, old C stops opening,9 opens, reset restores C;89 unspent points and original allocations remain unchanged. Menu shortcut/migration/guard regressions,219 guidance checks,514 premium coordination checks and44 progression checks plus actual nonblocking-banner tests pass. Evidence: docs/art-validation/stat-upgrade-access-20261018/.


## [Codex | 2026-10-18] U-NARRATOR-ONBOARDING-20261018

User wants ElevenLabs narration for tutorial and lore, with The Stanley Parable as a delivery reference, after crystallizing the new player experience and language to avoid obsolete or missing lines. Prepare original voice direction and a source-grounded draft before bulk recording. Source-inspected proposal: docs/audio/NARRATOR_ONBOARDING_PLAN.md. No voice selected, paid speech generated, game text changed or runtime narration shipped.


## [Codex | 2026-10-18] U-ONBOARDING-CONTROLS-20261018

User wants the narrator to say default controls explicitly, teach rebinding and controller support in Settings, explain all eight main menu buttons on first opening, and allow roughly two seconds after successful tutorial actions before advancing. Adopt latest proposed Tab=main menu, B=Bag (interpreting final back/bag wording from context), Q=Back/Close and E=Continue/Select. Preserve Escape as menu fallback and saved custom bindings; migrate only known old Bag defaults. Tutorial skipping remains an explicit visible button, not a menu/back key side effect. Update live hints, help and narration draft; no paid recording until wording/flow is settled. Grounded implementation: remappable pause action; guarded mode-specific routing; protected first-use eight-button menu tour; success feedback/delay measured only during active play and paused in menus; input/old-save/rebinding/browser checks.


## [Codex | 2026-10-18] Onboarding controls and calmer practice — v2.285.0-onboarding-controls

Tab is the remappable Main Menu action, B toggles Bag, E selects/continues and Q backs out of menus without opening one during live play. Escape remains a fixed fallback. Only recognized previous Bag defaults migrate; deliberate custom assignments remain untouched, with Escape shown if the new action cannot claim Tab. HUD hints and Help derive from actual bindings; hub tour no longer advertises the menu key as Skip.

Guided lessons explicitly teach the three navigation keys, Settings rebinding and Xbox/PlayStation support. Successful movement, held jump, attack, dodge, first skill and bag/menu practice show Well done for two seconds of active play before advancing; menus and hidden tabs do not consume that dwell, movement remains available, and jumps must land first. Explicit menu-open hooks capture even rapid open/close. Tutorial Skip remains a visible button, separate from Q/Escape/menu input.

First main-menu visit highlights and explains its eight primary buttons with E/Next, Previous and Close; completion is remembered, and Explain these eight buttons replays it. It uses the existing protected pause state and cancels when leaving that screen. Narration draft updated to speak explicit default controls; no voice audio produced.

Muted isolated Chrome loads prior level100 save, preserves progression, verifies all eight guide steps, no automatic repeat, Tab resume, B bag/Q close, Q harmless in live play and Menu rebound to9. Real held W and Space inputs show success before progression; quick bag and menu open/return also show success. Test harness pumps scene/update frames explicitly. Unit checks cover the two-second bound, jump landing, hidden/menu suspension, migration/custom conflicts and syntax. 26 onboarding,22 menu,219 guidance,514 premium and44 celebration checks plus focused bag and menu tests pass. No new two-human/controller-hardware playtest claimed. Evidence: docs/art-validation/onboarding-controls-20261018/.


## [Codex | 2026-10-18] U-NARRATOR-AUDITION-20261018

User approves previews of narrator options. Generate one short original British narrator Voice Design batch containing three distinct previews reading the same default-control, practice and lore sample. No performer cloning or game-wide voice rollout. Check paid Starter balance first; reserve at most3000 credits and never retry an uncertain generation automatically. Save candidate voices in available library slots so the chosen identity remains usable. Publish a phone-friendly comparison page with explicit Play/Stop, shared transcript and A/B/C labels; preserve existing gameplay audio and save data.


## [Codex | 2026-10-18] Three narrator auditions — v2.286.0-narrator-auditions

Created one ElevenLabs Voice Design batch with three original British narrator options A/B/C, all reading the same279-character controls/practice/lore sample. Saved each identity as Bladefall Narrator A/B/C in the available voice library slots, retaining originals, prompt, IDs, request receipt and hashes. No cloned performer and no game narration selected or installed. Settled cost279 credits;36285 remain.

Published /3d/narrator-preview/ with native accessible players, one active audition at a time, Stop/volume, shared transcript, MP3 downloads and a private browser-local pick unrelated to game saves. No autoplay; pause on hidden/page exit. Normalize preview copies to -18LUFS target/-2dBTP limit for fair comparison, preserving originals. Muted real Chrome verifies all three decode and play, mutual pause, Stop, pick B persists after refresh, clear resets and no autoplay; phone layout has341px cards within375px content width and no horizontal overflow. Subjective voice/acting choice remains Oliver’s. No SFX or gameplay changed beyond the version marker. Evidence: docs/art-validation/narrator-audition-20261018/.


## [Codex | 2026-10-18] Narrator B selected

Oliver chose audition B: "B is best." Lock the already saved ElevenLabs identity Bladefall Narrator B for tutorial and lore narration; do not regenerate a substitute voice. Exact voice ID is preserved in audio-source/voice/narrator-audition-20261018/manifest.json under selection. This approves the voice, not every draft line. Full-script recording/integration remains pending finalized wording. No new credits spent or game audio changed.


## [Codex | 2026-10-18] U-NARRATOR-INTEGRATION-20261018

User says go ahead after choosing B and the stated next step of finalizing, recording and integrating tutorial/lore. Authorize concise source-bound scripts and production narration with the saved B identity; cover guided practice/HUD tips, first-use eight-button menu guide, five opening cards and hub tour. Preserve default-key speech, with a safe recorded alternative for remapped/controller controls and live key badges. Store exact transcript hashes; stale/missing audio falls back to text. One local speech channel; Next, Skip, menus, scenes, hidden tabs and mute cancel stale playback without blocking gameplay or advancing pages. Add independent narrator toggle/volume and Replay. Preserve NPC voices and all original SFX; no save/progression changes. Generate a resumable batch within20000 credits after fresh balance check; never retry uncertain paid requests. Test real muted browser/legacy save and cancellation/remapping/failure paths before deployment.


## [Codex | 2026-10-18] Voiced onboarding — v2.287.0

Completed Oliver’s approved voice B integration: 71 exact-caption recordings for tutorial, five lore cards, hub tour and first-use eight-button menu guide. Default controls spoken explicitly; custom bindings/controller use adapted takes and current on-screen badges. Replay/mute/independent narrator volume, immediate scene cancellation, loading deferral and music ducking. Original SFX and NPC voice tracks preserved. 264 narration checks plus control/menu/guidance regressions pass. Muted real Chrome decoded every clip and verified actual playback, skipping/replay, settings, controller hints and legacy level-100 save without progression loss. Cost 3,045 credits; settled balance 33,240. No physical-controller or two-human audio validation claimed.


## [Codex | 2026-10-18] U-DIALOGUE-THREE-PATHS-20261018

Oliver reiterates eliminating dialogue alternatives except side quests or lore expansions, and visually separating these three categories. Audit confirms redundant personality branches and hidden optional menus persist. Implement an authored choice policy across all story books: one current main continuation, visible side-quest actions and lore/questions with distinct headings/icons, no hidden optional dropdown. Retire redundant tone branches from live choices without deleting old nodes/IDs or rewriting recorded NPC lines. Preserve actual side-quest reward/gameplay choices, conditions/effects, ready-turn-in precedence, old cursors, legitimate retries and co-op initiator authority. Shared transaction validation must reject retired/hidden choices. Services retain a clear primary function; exit stays separate. Verify source-wide categorization, main paths, optional access, saved states, host/listener authority and real muted browser.


## [Codex | 2026-10-18] Clear dialogue paths — v2.288.0

U-DIALOGUE-THREE-PATHS-20261018 shipped: 20 dialogue books / 473 choices explicitly classified. Main progression exposes at most one eligible continuation; 53 redundant tone/taunt/reaction choices retired from live UI and transaction requests. All old nodes/choice IDs, gates, effects, line text and voice metadata remain (363 nodes), so old branch cursors still recover. Meaningful side-quest choices such as Forgeguard reward type and Dash race versus cooperation remain. Ready hand-ins outrank reminders, including sequential Otto repairs. Visible gold Main quest/action, green Side quests and blue Lore & questions sections replace hidden optional dropdowns; exit/navigation stays separate, and terminal Leave is keyboard-default. Hub service remains prominent. No new recordings or sound replacements. 13 targeted regression suites pass, including 1431 category checks, 154 hand-in checks, 94 terminal paths, 29 topic menus and speaker authority. Muted WebGL Chrome: legacy level100/1145gold loaded; actual Thomas progression ended with Leave; Ruth accepted optional rescue then retained lore access without repeating quest; Quartermaster main service and lore clear; 390px panel no horizontal overflow, no console errors. No two-human network soak or subjective novice comprehension claim.


## [Codex | 2026-10-18] U-BRIAR-COMBAT-20261018

Oliver requests improving Briar Town combat all around. Grounded audit: first two troops are identical slow guards (about51 speed), main route has a long combat gap after mill, Black Woods starts with a long empty approach; ordinary Briar attacks start without line-of-sight/overlap coordination. Fresh mage basic measured34 damage against59HP opening guard (two hits); Brute has1300HP and about47 damage before charge multiplier, so do not blindly inflate boss damage. Plan: explicit first raider/guard placements, finite small patrols in the ford and forest approach, preserve safe arrival/puzzle space/optional farms and named quest guards; role-specific modest health/movement tuning, brisker but fully telegraphed attacks, bounded concurrent attack starts and pursuit leash, real cover gating, rewarding recovery hits and interruptible big-hit hex casts. Improve Brute recovery consistency (label says attack now but current damage factor is only .65), phase-aware varied tells/rings and safe stopping at arena edges. Reuse existing enemy models/SFX; no trial/PvP/other-region rebalance. Verify starter classes, dodge/cover/recovery, finite adds/farming semantics, terrain support, boss mechanics, existing saves and host/snapshot authority in real muted browser plus targeted tests. Fun and novice balance still require human feedback.


## [Codex | 2026-10-18] Briar combat pass — v2.289.0

U-BRIAR-COMBAT-20261018 implemented in the live campaign (not beta): authored opening raider then guard; two finite enemies at Millrace Ford and two on the Black Woods approach. No terrain/quest layout, starter trial, PvP or other-region tuning changes. Fixed role health (runner1.22/guard1.4/hex1.18, once only, preserving HP fraction), faster role movement and shorter recoveries. Troop attack starts require line of sight and share a local pressure budget (two solo, three co-op; nearby existing boar winds/rams count toward it); generic wildlife AI remains unchanged. Ordinary troops return toward their spawn when pursued beyond900 units without healing; committed attacks still finish. Recovery hits +15%, one opening cue per attack, substantial surviving hex hits interrupt the cast. Amber/purple warnings retain their colors instead of washing white; green recovery marks show openings.

Brute recovery now takes full damage to match the attack-now cue; cart guard/stagger and finite two handler waves remain. Later phases mix in ground waves at greater range; ring warning matches250/310 reach. Charge preview and real charge share cart, physical collision and supported-foot checks; cached preview avoids repeated static scans. Wall/edge stops recover without granting a free cart stagger.

Validation:23 targeted suites pass, including75 Briar policy/geometry checks plus three phase variants,28 swept charge previews/frame rates, existing boss tactics, party transitions, farming/progression/mana/sound/loot/onboarding tests. Actual muted WebGL Chrome: warrior/ranger/mage basic attacks defeat the opening raider; every role cycles wind/strike/recover, standing receives16/20/22 damage across the probe while sidestepping receives0; cover prevents a hex wind (serial0). All new/moved patrol footprints supported and no unresolved placements in either half. Cart charge produces stagger; arena-wall charge stops in recover with maximum observed step9.92 units (no teleport). Level100 legacy save enters the new campaign without reset. No console errors observed. Controlled tests are not a human novice balance/fun verdict or two-human network soak; existing co-op scaling/authority retained.


## [Codex | 2026-10-18] U-CLASS-TRIAL-MUSIC-20261018

Oliver authorizes ElevenLabs custom music for each class trial: one shared triumphant, epic starter tutorial theme (warrior/ranger/mage) and distinct class-themed advanced trial tracks. Actual TRIALS contains eight advanced classes: berserker, ninja, pirate, chronomancer, paladin, pyromancer, reaper, necromancer. Plan nine instrumental scores, tutorial120s and advanced90s each, preserve existing campaign/hub/SFX/voice assets. Fresh Starter balance33240/40000, use resumable generation ledger with no uncertain paid retries and conservative22000-credit cap. Preserve originals, normalize compact streaming MP3 game copies, route by G.trial (including conversation), respect mute/volume/duck/pause and retain unknown-trial fallback. Test route coverage/files/audio decoding, muted real browser and legacy save; ship a listening preview. No gameplay/difficulty/save changes.


## [Codex | 2026-10-18] Class trial soundtrack — v2.290.0

U-CLASS-TRIAL-MUSIC-20261018 delivered: nine new ElevenLabs music_v2_5 instrumental scores,14minutes total. Shared120s bright triumphant epic theme for Warrior/Ranger/Mage; eight90s class-specific themes for Berserker/Ninja/Pirate/Chronomancer/Paladin/Pyromancer/Reaper/Necromancer. Actual TRIALS roster exhaustively covered (11entries). Class theme persists through mentor conversations; unknown contexts retain original fallback. Existing campaign/hub music, voices and SFX untouched. Sources/requests/prompts/hashes archived, runtime stereo128kbps streaming MP3 with consistent background loudness and short edge fades; no new startup preload. Mobile listening page /3d/trial-music.html with native controls/downloads and one-at-a-time playback. Cost10500 credits, settled remaining22740. No paid retries or replacement takes.

Tests: score/file coverage and original40asset hashes; narration264/onboarding26/co-opaudio52 regression checks passed. Real muted Chrome: old level100/1145gold preserved, all11 real trial entries choose correct track and retain same media element in dialogue; all nine full files decode. Playback stays stable and wraps, volume .30/.15 at full/half, dialogue .135, pause/resume/mute/unmute passed.390px listening page no horizontal overflow. Evidence docs/art-validation/trial-music-20261018/. Technical/muted validation only, not a human listening/taste verdict or two-player audio soak. No gameplay/difficulty/save changes.


## [Codex | 2026-10-18] U-PARTY-RESCUE-FEEDBACK-20261018

Oliver requests improved teammate revive experience and much clearer teleport feedback than the corner text. Audit: auto proximity2.5s revive has no progress UI or receiver signal, lacks area/height/LOS checks and repeats requests while stale down state persists. Keep automatic proximity rescue and existing health/bleed-out/Endless limits. Add one prominent nonblocking contextual party card for downed/being helped/reviving/teleport channel/result/discovery, clear timers and current binding, with restrained arrival feedback and reduced-motion support. Send bounded additive rescue progress/bleed clock through existing presence relay; older packets remain safe. Restrict rescue to live same scene/floor, visible reachable proximity, no menus/PvP; guard host request scene/proximity and throttle pending retries. Preserve safe teleport landing/hold/release/hit cancellation, show why it failed, no forced camera movement. Test pure policies, actual shared-state relay/duplicate behavior and real muted browser with isolated legacy save before deployment.


## [Codex | 2026-10-18] Rescue visual audit addition

Browser review found downed peers render as obsolete two-box placeholders, unlike their actual class models. Within the requested revive experience polish, reuse the existing rig Death clip for downed local/remote characters, clamped once until revived; restore normal animation on recovery. Preserve fallback rendering if the modern renderer is unavailable. No new assets or stat changes.


## [Codex | 2026-10-18] Teammate rescue and teleport feedback — v2.291.0

U-PARTY-RESCUE-FEEDBACK-20261018 implemented. One prominent upper-center contextual card replaces the old corner travel text: nearby/far downed teammate, rescuer progress and countdown, named helper/progress for receiver, own bleed-out timer, teleport discovery/current binding, charge progress/destination, incoming teammate, confirmed arrival and reasoned cancellation. Green rescue/blue teleport/amber interruption colors, reduced-motion support, no forced camera changes and no gameplay-blocking overlay. Context clears on scene/session exit and hides in menus; packet text uses textContent. Incoming destination and bounded help/bleed clocks travel through existing presence/host relay; missing old fields normalize safely, optional legacy revive packets supported. Existing teleport safe landing, release/move/skill/hit cancellation remain; hall contexts no longer mix.

Automatic2.5s proximity rescue retained, nearest reachable teammate only. Require same area/hall, <72distance, <38height difference, fresh presence and real obstruction clearance. No protected-menu or PvP rescue. Host verifies actual helper/target reachability and scene; completion requests wait1.5s before a bounded retry instead of repeated success toasts. Completion UI follows observed recovery. Existing50%health/1.6s protection and Endless single25%rescue unchanged.

Downed visual review found stock Death clips differ substantially by rig. Final downed presentation therefore uses a neutral Idle animation carrier with a .45s whole-rig side fall and small ground lift, avoiding doubled root rotation; recovery eases upright over .28s. Real class body/face/gear retained instead of obsolete two-box remote placeholder (fallback only). Grip/emote overrides suppressed while downed. Actual death now clamps once rather than looping. This supersedes the proposed Death-carrier note above.

Validation:16 targeted suites passed (45new policy/animation checks;26co-op appearance/presence checks,42pause checks, existing transitions/chests/companions/audio/narration/trialscore/Briar regressions). Real muted Chrome with isolated legacy level100/1145gold:15interaction checks covering fallen/get-up rig, rescue progress, different area/floor cancellation, single completion/no spam, observed recovery, channel/cancel/safe arrival and menu hiding. Actual incoming/receiver UI inspected;390px card fits screen. Evidence docs/art-validation/party-feedback-20261018/. Simulated peers and packet relay tests are not a two-human Internet/WebRTC soak; that remains a playtest limitation. No save schema, difficulty, costs or audio asset changes.


## [Codex | 2026-10-18] U-ALL-PORTAL-ANIMATION-20261018

Oliver requests entering animations for all portals, including the hub. Use one bounded scene-aware portal transition around existing ready/loading barrier, covering all campaign/hub/Rift Hall/trial/bonus/Arena/sparring/Descent/dungeon transitions without making synchronous builders asynchronous. Explicit player entrances get a short outgoing character shrink/energy spiral; every actual scene gets matching themed cover/arrival materialization. Keep existing fade-warp ticket and double-entry guards, saved progression and co-op authority. Resume gameplay only after current-world GPU warmup AND short reveal; preserve recovery button/context-loss safety, cancel stale departure callbacks on changed scene/menu/death, one cue per traversal, reduced-motion alternative, no permanent render/material mutation. Test actual routes, repeated entry, interruption/failure, warm/cold loading, old saves and muted WebGL before deployment.


## [Codex | 2026-10-18] Portal journeys — v2.292.0

U-ALL-PORTAL-ANIMATION-20261018 delivered: shared themed portal departure/cover/arrival across campaign gates/district exits, Waystone, hub/Rift Hall doors and returns, class trials, bonus/Sprint, sparring, Arena, Gauntlet, Descent and dungeon floors. Explicit entry actions have a220ms outgoing character contraction/lift/turn and expanding rift; all actual scenes use a CSS ring/vortex cover and280ms character arrival after current-world GPU readiness. Themed colors and readable destination names; original500ms/stable-frame preparation retained. Source builders remain synchronous; only the initiating interaction waits. Co-op-driven scene loads use the same arrival barrier without replaying a local departure cue. Recovery UI/context-loss fallback stays accessible; menus/story/title clear the cover. Reduced motion removes spin/body transform and shortens presentation. No persistent material changes/new 3D assets or audio generations.

Single token/timer, existing campaign fade-ticket guards, dead/downed/menu/scene/button validity checks, cancellation on blur/Q/Esc, input gating during transition and400ms cancellation grace prevent repeated entry. Nested synchronous callbacks commit once. Locked hub gates keep their normal explanation without a misleading transition. Character transform is render-only, resets every frame and never changes physical/save position or stats. Existing portal cue reused once per local traversal; no per-frame/arrival cue replay.

Browser testing exposed a real dungeon render crash: campaign navigation treated dungeon zone2 like Ruined Keep and read absent story NPCs. Special modes now bypass campaign routing and use their real open exit when present; no quest logic changed.

Validation:20 targeted suites passed, including50 new transition/theme/pose/cancellation/input/warmup/destination/special-navigation checks, plus existing trial/replay/first-arrival, co-op transitions, pause, rescue, chest/pet/audio/narration and Briar regressions. Muted real Chrome with isolated legacy level100/1145gold completed21 scripted portal trips covering every portal family and returns, including cold Reaper model load and actual dungeon. All recorded out/hold/in then unlocked with no persistent pose/veil. Actual Rift Hall door and campaign Black Woods replay button verified; focused Q cancels without opening a menu, and reduced motion returns pose null. Original earnings/level preserved. Evidence docs/art-validation/portal-travel-20261018/. Source/state tests and scripted browser peers do not establish a two-human Internet co-op soak or subjective animation preference; those remain playtest limitations.

## [Codex | 2026-10-18] U-TITLE-MUSIC — original title score
User requests a new epic soundtrack themed to the actual title background. Inspected title.jpg: central golden sword, circular magic, blue-black fortress, embers. Current titleScreen plays village_vigil. Generate one 150-second instrumental with ElevenLabs music_v2_5 on the authorized paid account; warm heroic brass/string melody against mysterious low strings, gold-like bells and restrained deep percussion. Preserve all original tracks and existing trial music. Route the new cue on title entry and title settings, retain volume/mute/user-gesture rules, fall back to existing village_vigil on a failed title asset. Add a mobile listening page. Verify decoding, routing, settings, existing save and deployment.

## [Codex | 2026-10-18] Tutorial back and full New Game slots
User explicitly requests Q to page to the previous tutorial slide, and New Game with three occupied slots to display existing characters, explain deletion is needed, and offer cancel. Inspected guided-tutorial.js, menu-tour.js, hub-tour.js and early menu-shortcuts capture: Q is currently swallowed in play or translated into Escape, closing tours. Add bounded previous-slide handlers, reset practice dwell/input/narration state, preserve explicit skip/close and menu Q behavior while a practice menu is open. Q on first slide stays there. Add a distinct New Game slot-picker intent, readable Delete labels and confirmation; cancel retains all saves. After confirmed deletion, reload the selected empty slot into creation using existing session intent, so old active metadata cannot leak into a new hero. Normal Load Character behavior stays intact. Verify real keyboard events, three occupied saves, cancellation, active/inactive deletion and reload with isolated storage.

## [Codex | 2026-10-18] Remove character motion smear
User reports a motion-blur-like character smear that made a co-op friend feel sick and requests its removal. Inspected the actual renderer: ordinary frame color/depth is cleared each render and the character is drawn after the spatial bloom composite (no temporal motion-blur pass found). Existing dodgeEchoTick/dodgeEchoDraw deliberately keep six fading character copies for0.34seconds, opt-in via motionTrails; an older saved true setting can enable it. Remove the afterimage sampling/drawing and settings toggle completely, plus creation/warmup of the six extra echo rigs. Retain actual movement/animation, camera controls, cosmetic trails, world lighting and normal mirrored/peer characters. Legacy preference may remain as inert compatibility data, never able to draw duplicates. Verify legacy true preferences, moving/dashing and co-op rendering, graphics settings and loading warmup.

## [Codex | 2026-10-18] One pause button with key hint
User sees two pause affordances at top right and requests one showing Tab. Inspected DOM/CSS: #pausebtn is the clickable icon and #eschint is a separate icon/key chip, positioned nearly on top of it by Adventure HUD CSS. Merge the key hint into #pausebtn, remove #eschint and stale styles/visibility/tutorial target references. Keep existing click/pause authority; show Pause (Tab) and refresh visible hint, accessible name and tooltip from current pause binding. Verify single visible control, pointer and keyboard activation, rebind label and mobile fit.

## [Codex | 2026-10-18] Reachable fall rescues and spectator lifecycle
User reports a teammate falling off the world could not be revived; requests a reasonable revive deadline, then spectating until the level is beaten or the party wipes/retries. Inspected lavaHit: lethal falls directly call die instead of hurtPlayer's goDown path. Existing survivalTick sends bleed-outs into die/death screens after60s; all-down detection only tests peer.downed; openWay revives on every district exit.
Implement a30s downed window and retain2.5s proximity rescue. Route fatal environmental deaths through the same co-op downing boundary, cancel old death overlays, clear movement/charge impulses and move the body to a verified solid last-safe surface (validate floor footprint and collision; fall back to start/near living ally). Synchronize relocation with existing warp serial. Expired players remain networked, downed/unavailable and protected in play mode, with a spectator flag, clear UI and a collision-aware camera following a living ally. Reject late/repeated revives on target and host. Preserve spectator status across district loads; only completed whole campaign levels/trials, new attempts or hub returns restore them. Host broadcasts one wipe when no living player remains, counting expired/zero-HP peers and excluding stale/different-room peers. Preserve established dungeon one-rescue budget, solo/PvP/training/Sprint rules and saved earnings. Test host/guest deaths, falls, safe elevated platforms, timer, timely/late rescue, boundary changes, clear, wipe and old packets using unit and muted browser fixtures; actual user saves untouched.

## [Codex | 2026-10-18] Teammate progress labels
User additionally requests player level next to the co-op friend name and class rank next to their class. Current peer packet already sends level but shows it beside class; rank is absent. Add bounded current class rank to presence/mk/apply/host relay and show two clear lines: name · LvN, class · RankN above the health bar. Missing rank on older packets stays unknown rather than invented; long names remain bounded.


## [Codex | 2026-10-18] Campaign character XP +12.5%
User requests10–15% faster character leveling in campaign. Existing gainXp uses1.5x campaign character XP and3.2x class XP. Increase only the campaign character multiplier to1.6875(1.5*1.125), using one shared rounded award helper for gains and combat/task reward text. Preserve class XP, XP thresholds, saves, gold, trials and other mode rates. Verify actual gainXp in campaign, co-op credit route and excluded modes; no retroactive save changes.


## [Codex | 2026-10-18] Boat controls and post-combat delay
User should not need Escape/unfullscreen to reach boat options, and reports long delay after deck enemies die. Inspected voyageHud: repair/ready mouse-only while pointer locked. Ship-crossing fight waits for180distance at7speed even after wave clear. Add context actions using existing rebindable interact(Repair, then Ready) and skill1(Ready) with visible live hints and controller dispatch; consume repeats and guard mode/dead/downed/failed/rest/ready. Keep click options, no fullscreen calls. End fight on host-confirmed waveClear on next fixed tick without residual travel gate; retain actual enemy authority, co-op crew ready gate, steering and collision rules. Verify short/long fights, both waves, action guards, rebinding and browser keyboard shelter flow.


## [Codex | 2026-10-18] Abyssal Heart and current Rift Shards
User asks Heart compatibility with new shards in all levels. Actual secretSenseUpdate only reads legacy G.secret and sideFound, ignoring40 authored shard IDs. Use same authored worldRiftShards placements for current and sealed physical shards(read-only all-true flag probe, never mutate story); derive quest reward IDs/owners from current story book and anchor to current-area NPC/event object. Filter permanent and pending personal collection, never other peers. Choose nearest in3D, distinguish Rift Shard/Sealed Shard/Quest Reward, hide after exhaustion and in unrelated modes. Keep old portal fallback only where no authored shard sources exist. Update shop copy, ensure HUD indicator does not overlap quest tracker. Test all40 IDs across8regions, gated/reward/saved/pending/legacy/co-op independence and real browser cold-hot/collection/mode changes.


## [Codex | 2026-10-18] Healing pads restore mana
User requests health pads restore mana too. Existing healPadOccupants restores40%HP per finite full charge over1.2s and shares charge with living companions. Bundle player mana at same40%maximum/1.2s rate with health using max(relativeHP,relativeMana) charge demand, so simultaneous mana healing does not halve existing HP recovery. Mana-only use consumes charge, full resources consume none, locked/spent/dead/downed/outside pads do nothing. Infinite pads restore both fully over time; companions retain HP-only behavior. Show separate HP/mana amounts; explain in journal. Preserve local co-op resource ownership and snapshots.


## [Codex | 2026-10-18] Campaign interaction compatibility pass
User authorizes another campaign audit for outdated/broken interactions, especially co-op. Baseline143offline suites:130pass,13existing failures(old dialogue/puzzle branch assumptions and two VM dependency omissions). Actual audit found story requests/quest recipients and boat/final crew drawn from all connections without current area/freshness validation; remote ship commands rejected while host is in a co-op pause menu; guest briarApply presents/syncs story before applying current puzzle snapshots; final charge start/retry/skip lack keyboard/controller actions.
Implement shared current-scene participant validation for story/boat/final actions and reward recipients, preserving downed players as reward recipients while excluding them as actors. Keep host world simulation/remote commands active during co-op menu protection. Apply guest puzzle state before story visuals/prompts. Add rebindable final charge controls using Interact(start/retry), Jump(strike), Skill1(existing5failure skip), controller parity, no forced fullscreen changes, life/mode/repeat/authority guards. Check real campaign interactions and modern quest paths, model ownership/camera behavior, saved/pending shard and companion rewards, and fixed old regression harness dependencies without restoring removed dialogue branches. Test host/guest, stale/wrong scene/disconnect and duplicate requests using actual handlers and isolated browser fixtures; retain save safety.


## [Codex | 2026-10-18] Ending ownership edge case discovered during interaction review
Finale dialogue was always owned by the host, even if that host had been downed while the guest finished a combat phase. Assign finale dialogue to the first available living participant; after final combat is won(collapse onward), restore downed party members for the ending. A disconnected dialogue owner now clears the auto-open latch and uses a fresh revision-based transaction ID so the remaining player can reopen/continue. Charge leadership is synchronized for the same availability rule. Keep normal NPC camera isolation and the established final-charge timing/skip requirements.


## [Codex | 2026-10-18] Beastkeeper quest access repair
User reports Beastkeeper opens Pet Yard directly with no dialogue/quest options. Inspected: normal openNpcTalk uses BFHubDialogue; its single failed book fetch permanently resolves null and silently opens services. Pet Yard locked-shop message tells player to ask about A Kinder Trail but has no quest action. Add visible new/active/ready quest access inside Pet Yard through existing authoritative openReturnRequest; retain services and completed saves. Retry failed hub dialogue loads on later interactions and keep a service/quest landing available on failure. Verify accept, reopen while accepted, ready turn-in, done/purchases and legacy-save preservation in browser.


## [Codex | 2026-10-18] Persistent moving-character blur
User reports blur with any movement, absent when stationary; earlier dash echo removal did not resolve it. Actual render has fixed60Hz physics with no position interpolation, while G.cam follows at per-render fixed0.10/0.08 gains; high refresh gives staircase body movement against independently moving camera and refresh-dependent follow. Add render-only local transform interpolation between consecutive simulation states, restoring authoritative state after rendering; skip pause/menu/death/down/teleport/world replacement. Make camera follow time-based at original60Hz response. Explicitly reset framebuffer clear masks/scissor before current-frame clear to exclude stale color/depth. Preserve cosmetics, combat/physics/network authority, saves and existing afterimage removal. Verify functional interpolation including120/144Hz fractional steps, teleports, paused state, restoration on errors; muted browser old save movement/dodge across camera views. Human confirmation remains required to establish whether this fully resolves the reported visual symptom.


## [Codex | 2026-10-18] Shared chess table and clearer UI
User requests better chess UI and predictable co-op seating: table interaction defaults to friend match, Thomas only by explicit button if friend not seated, a Thomas match cannot be replaced midgame by incoming friend; E watches that match. Thomas walks from nearby hub position to his chair on invitation. This supersedes parallel private bot matches at one physical table. Keep rules, drag/click, flat view, orbit/zoom, history, premoves, clocks and earned cape. Implement host-authoritative single-table reservation, automatic free-seat join, spectator fallback and validated match controls. Preserve paused saved positions on leaving; release physical reservation when owner leaves vicinity/disconnects, never let a spectator mutate games. Reorganize panel into opponent/status, view controls, moves, setup and game actions with clear waiting/arrival/read-only states. Test races, bot occupancy, completion/rejoin, leaving/disconnect, host/guest snapshots, clock and stale commands.


## [Codex | 2026-10-18] Endless Dungeon recovery and existing assets
User cannot enter Endless Dungeon: loading crashes into recovery screen asking to delete saves. Fix entry without deleting campaign or dungeon profiles. Audit real start/resume/render/room advancement/return and co-op state. Reuse existing detailed environment materials/props and mainstream enemy roster, retaining roguelite slots, earned gold/upgrades, attrition and tier unlocks. Inspect actual crash first, then improve concrete weaknesses with compatible fresh-layout versioning; old checkpoint geometry remains unchanged. Verify muted real WebGL and save isolation before shipping.

Implementation complete in v2.306.0-dungeon-recovery: native campaign roster/art, guarded entry/resume, safe retry/hub recovery, separate sale wallet, clearer preparation and HUD. See continuity and dungeon-recovery-20261018 evidence for checks and the limitation that the original user-specific entry exception was not reproduced. No save deletion performed.


## [Codex | 2026-10-18] Middle-click fullscreen shortcut
User requests scroll-wheel click to toggle fullscreen alongside0. Keep existing0/Numpad0 and rebound keyboard action. Add mouse-middle press as an additional shortcut; suppress autoscroll/auxiliary navigation and prevent camera/menu drag from consuming the same press. Preserve text-field middle-click and rebinding capture. Update visible control hints. Verify actual trusted browser fullscreen enter/exit and existing keyboard shortcut.


## [Codex | 2026-10-18] Live mirror inspection and remove vibrating plate
User wants reflection active inside the mirror preview, the mirror behind their hero to reflect properly in higher definition, and the vibrating gray plate below the preview hero removed. Actual preview draws an old mirrored duplicate plus smoked raw glass and stacked pedestal slabs; hero renderer hides the real hub environment. Replace the preview duplicate/glass/slabs with one actual hero/companion and an isolated real planar mirror using existing detailed frame. Increase reflection target resolution with hardware caps and update smoothly during inspection; leave hub mirror distance/throttle protection. Keep orbit, stats/equipment panels, face/name editing and saves intact. Verify real WebGL preview reflection, orbit/backside behavior, companion/gear, exit/hub recovery and absence of pedestal/duplicate.


## [Codex | 2026-10-18] Live inspection mirror · v2.308.0
Replaced preview fake reflected doll, smoked glass and overlapping gray pedestal slabs with a real planar reflection of the actual posed hero/gear/companion and reused gold mirror frame. Aspect-aware reflection target up to2048px, per-frame preview updates, hardware cap and resource disposal on exit. Hub mirror gains a sharper768-base target with existing distance/20Hz safeguards. Fixed mirror culling to use camera.matrixWorld (shared camera position property is stale). Full frame camera framing, dark seamless background, backside orbit leaves hero unobstructed. Unnamed legacy equipment shows its slot instead of undefined.
Verification: muted real Chrome/WebGL reflection, equipped sword/armor and shepherd, front/back orbit, update counter stops behind mirror, red X exits to hub and releases target, fresh reflection on reopen; isolated pre-change level100/gold1145 preserved. Final clean browser has no warnings/errors. New mirror lifecycle/matrix/resource checks and crisp15, render1624,pause42,save24 pass; module/inline parse pass. Evidence docs/art-validation/live-mirror-20261018/. No user save writes or multiplayer changes.


## [Codex | 2026-10-18] Thomas/NPC scene ownership and placement
User reports Thomas appearing in unrelated levels. Inspected NPC rendering and social chess: renderer records are global across worlds, no-world return retains meshes, source lists are not filtered for hidden/dead actors, beta actors can be mutated by chess injection, and loadStageRaw resets generic NPC but retains story NPC/object/spirit lists across same-world stage changes. Fix transient stage NPC cleanup; centralize a copied/deduplicated visual roster with Thomas allowed only in authored Briar opening/beta or the actual Waystation, chess visitor injection only in the Waystation, and bind cached actor rigs to world+area generation. Clear rig/label visibility when no world exists. Clear invalid chess visitor pose outside its owned hub. Preserve legitimate Briar/hub Thomas, chess arrival/return, quest progress and saves. Verify pre/post actual campaign transitions, boss transition, rejected stale Thomas in unrelated modes, missing-world cleanup, source-list immutability, valid chess and old save.


## [Codex | 2026-10-18] Thomas / NPC scene ownership · v2.309.0
Fixed actor lifecycle gaps: stage rebuild clears transient story NPC/object/spirit lists; cached NPC rigs belong to a world+scene generation and dispose on transitions; missing world clears/hides actors. Shared copied/deduplicated visual roster prevents chess injection mutating authored beta actors and restricts Thomas to Briar opening/beta or actual Waystation. Chess poses/visitor injection stay in owned Waystation; visitor clears outside it. Matching Thomas nameplate/interaction location checks; missing dialogue definition cannot crash interaction lookup. Keeps authored quest state, valid Thomas and saves.
Verification: muted real Chrome swept16 campaign areas+8 bosses after a hub Thomas chess visit; legitimate Briar Thomas and hub chess preserved. Injected stray Thomas near Hollow player rejected by rendering/nameplates/interactions with no console errors. Same-world Briar opening -> boss cleared prior NPCs. Isolated old level100/gold1145 unchanged. Baseline did not reproduce exact user's report; found lifecycle gaps and targeted cases are verified, not a claim of reproducing every reported placement.59 new tests and NPC names17/labels117,chess389,campaign33,save24,crisp15,pause42,mirror checks pass; module/inline parse pass. Evidence docs/art-validation/npc-scene-20261018/.


## [Codex | 2026-10-18] Fair campaign enemy/boss difficulty and level scaling
User says enemies/bosses across levels are underpowered and requests stronger fair challenges with stats tied to encounter level. Inspected: HUD encounter levels come from BFEncounterRewards while campaign HP/damage use separate shallow zone arrays; ordinary knockback >30 cancels named elite/role attacks every update, permitting residual knockback to repeatedly cancel winds/strikes. Implement explicit fixed encounter-level stat growth for all eight campaign regions and bosses, preserving earlier-region mastery (no player-level rubber banding). Raise HP more than damage, increase late-campaign damage gradually, modestly improve movement/attack recovery/ranged cadence without shortening wind-up tells or raising co-op damage. Keep tutorials, PvP, side/beta/Prison/Descent modes on their own tuning. Retain1.6x two-player HP, fractional-health rescaling on join/leave and boss environmental windows. Replace residual-knockback cancellation with meaningful hit-triggered stagger during wind, cooldown, preserving intentional hex interruption and class control; committed named foes resist light knockback. Verify same-level stat monotonicity/level identity, gear hit counts, every campaign boss, melee/recovery and stagger fairness, solo/party and legacy saves in muted real browser. Mechanical checks do not establish human difficulty/fun.


## [Codex | 2026-10-18] Campaign combat progression · v2.310.0
Stronger fixed encounter-level progression across all campaign regions/bosses: regular health15–53% higher than previous curves, bosses50–114%; regular damage scales more strongly and later boss damage grows gradually. First boss damage unchanged. Boss-arena regular reinforcements now retain campaign damage scaling. Movement+8–17.8%, recovery/ranged cooldown10–18.4% shorter. Original warnings, locked attack geometry, LOS/cover, class control and boss environmental openings retained. Fixed elite/role attack cancellation from residual knockback: meaningful landed wind-up hit can stagger once per3s; light committed knockback resistance, full heavy stagger response, intentional hex interruption. Named snapshots include pace. Tutorials/PvP/side/beta/Prison/Descent separate tuning unchanged; co-op remains1.6x health for two without damage increase.
Verification:134 new tests; threat60,boss target146,Briar75,tactics59,campaign33,save24,pause42,NPC59 and all8 boss suites pass; inline parse. Corrected a pre-existing stale Marble test to reject retired reactions and verify legacy cursor resume, production dialogue unchanged. Muted Chrome sampled16 campaign parts+8 boss arenas, actual starter basic attacks, simulated actual-game solo/two-player/solo206->330->206HP kept37% fraction and unchanged damage. Original isolated level100/gold1145 loaded before deliberate fresh test heroes; real saves untouched. No console errors. Evidence docs/art-validation/campaign-combat-20261018/. Human playtest still required for difficulty/fun; no full campaign completion or two-client fight claimed.


## [Codex | 2026-10-18] Usable campaign loot, random mimics and clear rewards
User reports full fresh campaign around level12, unusable early blue loot, too little gear/jewelry for forge, asks no blue chests in first two regions, enemy-level chest progression, mandatory quick chest reel followed by clear item/stat comparison, centered gold rewards, random10% enemy-drop mimics (no fixed Briar mimic), larger scary mimic, physical repair of first Briar chest stairs, and approximate purple Rift Shard search areas/arrows with proximity heartbeat from Abyssal Heart. Grounded plan: align rarity requirements to campaign progression1/3/6/9/12; cap first two campaign regions at uncommon including challenge/content rolls; increase enemy chest supply and jewelry coverage while preserving saved earned items and separate modes. Move mimic rolls onto persisted enemy drops only, synchronize reveal through host and prevent mimic recursion; preserve personal co-op claims. Reuse existing equipment comparison after unskippable reel. Inspect actual Briar staircase collision and blueprint before repair. Verify seeded distributions, save/claim durability, full-bag/autosell, host/guest ownership, actual browser visuals and traversal. No claim of human pacing/fun from automated tests.


## [Codex | 2026-10-18] Usable loot, mimic encounters and clear chest rewards · v2.311.0
Aligned equipment gates1/3/6/9/12 with actual campaign; first two regions common/uncommon chest grades AND contents, gradual rare/epic/legendary rollout. Enemy chest chance12–18% regular,35–45% elite; bosses guarantee. Eight newly generated campaign rewards cover all armor/jewelry slots and three weapons with class preference; saved cursor, no decoy mutation. Existing earned rolls retained. Authored fixed mimics removed with stable RNG consumption;10% enemy-drop mimics, tall jointed predator mesh18 merged parts. Guest reveal validated by host; victory returns original personal reward key without reroll, duplicate or recursion. Mandatory quick reel then3.5s item/rarity/bonus-stat comparison with arrows, Loot history retained. Centered gold coffer gain, existing coin SFX; purple approximate shard circles/edge arrows under Abyssal Heart ownership and collected filtering. Replaced overlapping Briar watchpost slabs and granary platforms with shallow treads; fixed later scenery clear deleting return steps. Source/displayed blueprint updated, scale retained.
Verification:17 targeted/regression suites pass including loot21615, chest-table200000 samples, reveal117, encounter300427, co-op44 plus mimic reward preservation, requests11, model18mesh/7clips, shop38, saves24, shard40-ID coverage, campaign33, combat134. Muted real Chrome loaded isolated old100/1145; new early chest grades, one-time collection, real save/reload counter/records/stash/gold, map guide, new mimic and all6 stair directions verified. Screenshots use extended result/gold display time for capture only; production timing tested. No user saves changed. No full campaign playthrough, human fun/difficulty/FPS soak or two-client Internet mimic fight claimed. Evidence docs/art-validation/loot-progression-20261018/.


## [Codex | 2026-10-18] Separate shard HUD and longer chest winner presentation
User wants Rift Shards outside quest rows, one combined X/5 count (saved+newly carried, no duplicate IDs), and slower chest reel with an unmistakable lingering actual reward. Plan: separate purple counter beneath minimap caption, move journal notice below it to avoid overlap, hide with gameplay HUD/NPC/menus/other modes; use existing save-local shard progress and leave bank/death/portal rules unchanged. Journal summary uses the same combined count, with clear-part securing explanation. Chest roll2.8s, winning-slot spotlight1s, then readable result6s; no skip, no gameplay pause, Reduced Motion skips only motion. Keep all phases foreground-timed so tabbing away cannot consume the result, retain inventory/claim timing and Loot history. Verify deduplication/0–5/region changes, display lifecycle, timing/queue/clear, actual muted browser and saves before publishing.


## [Codex | 2026-10-18] Clear shard count and lingering chest rewards · v2.312.0
Rift Shards now have an independent purple counter under the minimap, one combined0–5 count using existing deduplicated saved+pending progress. Removed split saved/carried quest row; journal summary uses combined found count too. Existing banking/death/trial unlock rules retained, explanation stays in journal/tooltip. Journal notices position below the measured map-caption/counter height. Counter hides immediately on pause and with gameplay HUD; no other-mode or NPC leak. Chest reel2.8s -> actual winning-slot spotlight1s (dim decoys, show actual item name) -> larger icon/title/comparison6s. All phases use visible wall time, reset on visibility changes, preserving reading time across tabs and avoiding frame-cap slowdown on low FPS. Unskippable, nonblocking, existing awards/claims/history retained; Reduced Motion retains static result.
Verification:13 regression suites pass, including125 reveal lifecycle/timing/hidden/low-FPS/queue checks,20 combined-count/dedup/region/visibility integration checks, save24, co-op44 plus mimic identity, pause42, shard40-source coverage and journal lifecycle. Muted real Chrome loaded isolated legacy100/1145; actual3/5 from1 saved+2 unique pending,5/5 and0/5, no shard task text, counter hidden in pause/resumed correctly, journal12px below counter. Actual normal reel landed at~3.12s and summary~4.12s on test browser; completed with one item, no console warnings/errors. Result screenshot uses production Reduced Motion path with normal6s result, no extended capture timer. No real user saves changed. Evidence docs/art-validation/shard-reward-clarity-20261018/.


## [Codex | 2026-10-18] Mode-owned Treasure Sprint entry and return
User reports Treasure Sprint entered from a class trial returning as mixed Briar/trial geometry; requests analogous portal audit. Source confirms earned trials pass the beginner-only portal exclusion, loadBonus clears trial identity, and endBonus loads stageIndex+1 without restoring area ownership. Plan: exclude ALL trials and other special modes from legacy campaign sprint creation/interaction/entry; keep party sprint on its synchronized Waystation entrance rather than unsupported independent in-level detours. Allocate fresh worlds for sprint entry, preserve an explicit solo campaign origin and physical return point, restore that exact world rather than guessing the next stage. Guard duplicate/stale results and unowned returns; fallback safely to hub, never delete saves. Practice retries remain isolated from campaign checkpoints. Audit trial/side/delve/descent/gauntlet/arena/beta entry and exit, add functional ownership/return/save regressions and muted real WebGL trial/return checks with isolated old save before shipping.


## [Codex | 2026-10-18] Drillmaster class progression order and optional quest direction
User requests left-to-right/read-down order: Warrior, Ranger, Mage; campaign unlocks in region order; purchase classes last. Source: CLASSIDS currently follows object insertion (Pyromancer first), and trainer hints still use superseded ZONES.side.trial mappings. Actual eight unlocks come from BFRiftShards.regions: Berserker, Ninja, Reaper, Chronomancer, Pyromancer, Pirate, Paladin, Necromancer. Plan: derive display-only groups from that authoritative table, explicit starter order, retain all class IDs/cards, put charters last ordered by price; distinguish sections and give actual shard/Rift Hall instructions. Preserve unlocks, gold, trials and saves. Verify ordering, every-class uniqueness, prices/current-class actions, old-save rendering and responsive layout in real muted browser before publishing. User also proposes hub optional quests as alternate class unlocks and a long Thomas -> Monk chain with irregular campaign gates. Prepare a concrete varied quest design separately; this menu pass will not silently replace existing charter ownership/availability or multiply fetch quests.


## [Codex | 2026-10-18] Class-themed trial interiors
User wants every class trial room palette/textures/theme to fit its class; shared layout consistency may remain. Source: all11 actual trials borrow STAGES themes, including Berserker forest sky/green hazard lake, generic brick floor and unrelated scenery. HazSetup already disables actual zone hazards for trials; green pool is presentation. Plan: a class-keyed visual profile for all11 existing trials, distinct textured floors/walls and wall-mounted motifs using a bounded merged procedural art layer. Berserker iron/crimson war hall; Warrior sandstone/steel training hall; Ranger timber/green archery lodge; Mage blue arcane academy; Ninja indigo/red dojo; Reaper violet/bone crypt; Pyromancer copper/ember forge; Paladin ivory/gold sanctuary; Pirate oak/brass ship quarters; Chronomancer turquoise/brass clockwork vault; Necromancer bone/teal ossuary. Render class palette in both Three and fallback, replace acid lake with subdued deep pit, remove borrowed ambient/scenery. Preserve seeds, collision, room/platform topology, enemies/stats/tells, objectives, class unlocks, music and saves. No terrain/layout blueprint change. Validate same seeded gameplay geometry/roster, all trial coverage, no boss/sprint, render ownership/cache/disposal, bounded draw cost, muted actual browser screenshots and old-save entry/exit before publish. No new trials for charter-only classes invented.


U-TRIAL-THEMES-20261019: Implemented in v2.315.0. All11 existing trials have class-specific textured room palettes, trim, torch accents and wall emblems; unrelated campaign acid/weather/decorations removed. Shared routes/objectives/enemy difficulty preserved. See class-trial-themes-20261019 evidence and decision log.


## [Codex | 2026-10-19] Trial mentor minimap guidance
User requests a colored minimap marker once the required trial enemies are defeated. Actual earned trials set trial.proved and relocate their mentor to the exit; party story packets replicate that state. BFPartyNavigation currently excludes all trials, so minimap has no target. Plan: derive a finite matching mentor from proved/not-taught state, use it for objective guidance and a mint colored labeled minimap dot (edge-clamped when distant). Clear after mentor teaching, allowing existing exit portal marker to take over. Preserve tutorial trials without mentors, kills, unlock authority and saves. Verify before/after, all8 earned trials, guest-synced state, missing/malformed NPCs and actual muted browser on isolated old save before ship.


## [Codex | 2026-10-19] Replace generic campaign interaction pedestals
User screenshot matches the fallback post+crossbar in palace-courtyard.js; same default appears across Hollow, Keep, Frost, Ember, Storm, Sunspire and Duskmore. Actual16-section inventory captured from generated game state in tmp/campaign-object-audit.json. Existing BFCampaignObjects registry upgrades reading/pickup props but leaves controls unmapped; area draw loops already skip successfully drawn replacements. Plan: explicit per-key assignments for remaining generic controls, distinct recognizable mechanical families (rope cleats, geared winches, latch/lock housings, counterweight brakes, rescue hardware, pipe valves and leaks, celestial seals, shelf cranks). Preserve already-authored custom mill/cart/waterworks/mirror/ballista/lift geometry; no wholesale replacement by kind or label guessing. Add shared efficient meshes and visible used-state poses tied to existing authoritative flags, no new puzzles/collision/quest state. Ensure existing objects are hidden only when actual replacement rendered, include return-visit control placeholders, validate all registry models finite/grounded/bounded, per-section inventory and actual near-camera before/after renders with isolated old save, quest/save/co-op regression checks before publish. No terrain/layout changes.

U-QUEST-MECHANISMS-20261019: Implemented in v2.317.0,69 explicit interaction assignments/19 model families across campaign and return visits, with obsolete duplicate/far fallback suppression. All16 sections rendered and547 focused checks pass. See decision log and quest-mechanisms-20261019 evidence.


## [Codex | 2026-10-19] Optional reading and remaining campaign sign audit
Latest user direction: reading a sign/note must never unlock the ability to touch/use a mechanism, solve a puzzle or finish a rescue. Audit actual19 story books and16 campaign sections, including event preconditions, runtime movement/availability and navigation. Plan: remove explicit reading/inspection flags from physical controls (cart/bridge, prisoner door/lift, ice rescue/waterworks/channel plug, iron sled, furnace cage, cornice/survey anchor, library seal and hydra approach); retain guards, required parts, pressure/height, escort and shared actor authority. Stop main guidance insisting on clue reads, including optional trail/roster/roster-bell detours. Preserve optional clues and saved keys; documents actually delivered for quests remain physical recoveries, without a required reading screen. Remove remaining generic freestanding direction boards outside Briartown, keep plausible town district signs and optional contextual clue props. Verify fresh unread states through authoritative host/guest transactions and actual runtime machinery; physical constraints, retries, optional reads after use, old save and muted real browser before shipping. No terrain/layout or trial difficulty change.


## [Codex | 2026-10-19] Reading is optional; remaining sign audit - v2.318.0
Removed18 reading/inspection prerequisites across Hollow, Keep, Frost, Ember, Storm and Sunspire: cart/bridge, prisoner service door/lift and rescue completion, Ellis rescue, waterworks and spill plug, iron sled shutdown, furnace cage, mountain anchors, library seal and hydra approach. Source-authored conditions changed explicitly; no global condition bypass, fake read flags or save migration. Runtime lift and sled checks now agree with authored events. Required guards, parts, water height/freezing, access doors, worker safety and escort timing remain. Pike can hear about a visible leak without a schedule read. Optional cage topic no longer needs inspection.
Main quest/navigation no longer insists on reading trail signs, orders, cell lists, machine plates, mirror clues or gate notices. Castle guidance still respects the unopened crossing before directing a disguised player to Cross. Updated stale read-first dialogue/journal wording in six books. Actual quest document deliveries stay as physical recoveries (shift orders, logbook, Sunspire writings, supply papers); no required reading modal. Optional contextual notes/clues remain. Removed the seven remaining generic freestanding destination boards outside Briartown and their installed colliders; preserved plausible town district wayfinding. Audited20 authored books and all16 campaign sections plus return visits using actual prop inventory and recursive precondition checks.
Validation:553 focused checks including all18 changed controls via host/guest authority, distance/availability/stale-scene/duplicate validation, unread physical sled movement/shutdown, wrong water height/recovery, optional later clue, rescue readiness, navigation and board cleanup. All12 regression suites pass (story, topics, saves, interaction, journey, refinement, compatibility, return visits and mentor); changed external/inline scripts parse. Muted real Chrome isolated old level100/gold1145 save: unread cart action accepted; actual prison door prompt opened with no roster; actual ice-pump prompt raised water with no clue read. Returned to hub with level/gold preserved, no bank escrow or browser warnings/errors. Real user saves untouched. Not a complete fresh campaign or two-human co-op playtest. Evidence docs/art-validation/optional-clues-20261019/.


## [Codex | 2026-10-19] Finish authored chest visual consistency
User reports Winding Cliffs chest and other low-detail quest chests missed the shared chest upgrade; use Briartown coin coffer for currency-only chests. Actual hp.code.claim grants uncommon leggings, lc.cache grants180 gold, kd.cache rare armor; ff.cache a Winter Cloak, gf.cache.release exposes a shard, sc.code.claim grants rare Stormshot. Plan: explicit reward-aware registry for all authored chest/box props, reuse existing detailed shared rarity and coin models with hinged openings; no reward rerolls/rarity changes. Deduplicate Storm Coast inspect/claim representations, preserve existing detailed Prison chest ownership, snow-cover animation and cooling-box visual offset. Keep foundry molds, food baskets and ordinary crates distinct. Replace brief chest gear toasts with existing equipment reveal/comparison for cliff, prison and Stormshot rewards, without duplicate claims or changing stash/full-bag routing. Audit all16 campaign sections plus return quest props and normal G.chests pipeline, verify shared model bounds/pose/culling, saves and host/guest reward ownership, muted real browser old-save chest opening and hub return before ship.


## [Codex | 2026-10-19] Authored chest consistency - v2.319.0
Confirmed Winding Cliffs hp.code.claim gives uncommon leggings, not gold. Replaced its old box with the shared timber/green-metal uncommon chest, fitted beneath the cargo rig; now uses the existing equipment reel, named result and comparison after delivery. Applied same reveal to fixed Prison armor and Stormshot claims. Reward IDs, actual items/rarities, shared-authority receipts and existing full-bag ground-drop fallback are preserved; no rerolls or changed economy.
Completed11 explicit chest-action mappings across10 authored containers: Briartown’s three existing currency coffers, Lost Canyon coin cache, Hollow cliff chest, Prison rare chest, Frost explorer keepsakes, Furnace cooling box/shard, one shared Stormshot chest for inspect/claim, and the Smith’s pattern box. Currency-only caches reuse the exact Briartown savings-coffer model. Equipment uses existing rarity models; keepsake/quest boxes use simple timber/iron styling without false rarity gemstones. Preserve existing detailed Prison renderer, avoiding duplicate old fallback; alias Stormshot’s two actions to one model. All shared lids animate from authoritative event flags and suppress old fallback even when culled. Cooling box stays at its original visual boxX offset. Snow cover still slides off above the new model; corrected survey rope to connect real posts and turn around the chest instead of clipping through the lid. Ordinary cargo, foundry molds and food baskets stay distinct. No terrain/collision changes. Normal world/enemy/special-mode G.chests already use the same detailed shared rarity renderer.
Validation:111 new focused checks for actual Three model grounding/bounds/finite meshes, independent openings, culling, alias ownership, existing Prison ownership/fallback, cargo clearance, snow-cover preservation, rope corner, chest-vs-non-chest assignments and actual delivery helper including full bag. Updated mechanism coverage554 plus8 other story/save/interaction/journey/compatibility/return/optional-clue suites pass (10 suites total); changed external and inline scripts parse. Muted actual Chrome isolated old100/1145: cliff chest rendered/opened, exactly one uncommon leggings reward despite repeated claim; Lost Canyon coffer opened with +180 gold and no gear, one receipt; explorer viewed after rope fix; Stormshot rendered as one rare chest and granted once through named reel; cooling box opened beside its visible shard. Hub return retains old level/gold, no escrow or browser warnings/errors. Real user saves untouched. Automated authority/ownership checks do not substitute for a two-human co-op playtest. Evidence docs/art-validation/authored-chests-20261019/.


## [Codex | 2026-10-19] Full party recovery on hub arrival
User: returning to hub at any point must fully restore every player’s HP and mana. Source: enterWaystation and enterSparringRoom rebuild each local actor from meta.hero and refill HP only, before replacing G; freshFromSnapshot preserves saved mana, while effMaxHp can still read a departing level’s endHpMul. Co-op zone returns call these same builders locally. Plan: refill HP and mana after the safe room’s newG exists, snapshot restored vitals before persist/party arrival broadcast, cover normal hub/Rift Hall and sparring-room arrivals without per-frame invulnerability/healing or forged remote peer stats. Preserve each character’s own class/gear caps (including hitless), saves, trial/arena escrow and reward authority. Verify low/empty resources, old-world HP multipliers, solo/direct/special-return paths, actual guest zone handler and host broadcasts, old save in muted real browser before ship.


## [Codex | 2026-10-19] Hub arrival recovery - v2.320.0
Returning to the Waystation now restores full player HP and mana using the destination caps, then saves the restored snapshot before party arrival broadcast. Covers solo, host and guest arrivals, Rift Hall, Sparring Hall and trial exits. Prevents departing dungeon HP multipliers from changing the restored hub cap. No per-frame regeneration or changes to combat, difficulty or saves.
Validation:257 focused checks plus save safety, campaign compatibility and story authority suites pass; inline scripts parse. Muted real Chrome isolated pre-change level100/gold1145 save passed9 actual handler routes: direct, downed, Rift Hall arrival/exit, sparring arrival/exit, host campaign return, guest hub packet and borrowed-trial abandonment. All restored/saved full HP and mana, retaining level/gold/own class; loading completed and no warnings/errors. Network sends were stubbed, so this is not a two-human co-op playtest. Evidence docs/art-validation/hub-recovery-20261019/.


## [Codex | 2026-10-19] Ninja arrival facing
User requests character-only turn toward the enemy after Unseen teleport; do not rotate camera. Actual Ninja hook sets yaw once, but movement steering can overwrite it on the next update. Plan: preserve target-facing yaw through a short 0.35-second strike recovery using transient actor state applied after movement steering. Keep safe landing checks, camera yaw/pitch and existing damage/passive behavior unchanged. Verify all approach directions, held movement, expiry, camera preservation and old-save browser load.


## [Codex | 2026-10-19] Ninja blink facing - v2.321.0
Unseen now retains its post-teleport target-facing yaw for0.35 seconds through strike recovery, applied after movement steering. Camera yaw/pitch are untouched. Normal steering resumes when the transient actor state expires. Safe landing, damage, execution/passives and saves unchanged.
Validation:92 focused four-direction facing, held-steering, expiry and camera-preservation checks plus hub recovery/save safety/campaign compatibility suites pass; inline scripts parse. Muted real Chrome isolated legacy level100/gold1145 save: actual Ninja hook blinks behind target,12 actual world updates with movement held preserve target-facing yaw while camera yaw0/pitch0.23 remain unchanged; no browser warnings/errors. Evidence docs/art-validation/ninja-facing-20261019/.


## [Codex | 2026-10-19] Chess proportions and uninterrupted input
User: shorten rooks/minor pieces relative to king/queen, support capture premoves equally in3D/flat, make flat board draggable/resizable, and retain piece control during opponent animation. Source: premove geometry already permits enemy captures and empty pawn diagonals, but chess-table.render clears selection/drag on every revision and pointerUp rejects any changed revision; full innerHTML replacements also replace flat cells during pointer interaction. Plan: retain valid selection across revisions, defer DOM replacement while a valid pointer gesture is active, validate released moves against latest authoritative position/round/seat and piece identity. Preserve rules/host authority, cancel genuinely invalid gestures, test captures before/during motion and cancellation. Add bounded movable/resizable flat window with explicit header/corner/reset, retaining geometry across renders. Shorten carved/fallback rooks and minor pieces while slightly lifting royals; match hand grasp heights. Verify rules, session regressions, real browser pointer interactions and legacy save before ship.


## [Codex | 2026-10-19] Chess proportions, capture premoves and board window - v2.322.0
Rooks/minor pieces now use a shared height hierarchy below slightly taller royals in both carved and fallback models; hand grasp targets use those heights. Capture premoves include friendly-occupied squares for an anticipated recapture, still stopping sliding rays at occupied squares and validating legality against the final position.3D and flat input share the same behavior. Selection survives opponent move revisions; active gestures keep their DOM and pointer capture until release, then validate current game/round/seat/source identity instead of rejecting any revision change. Invalid/captured sources and finished games cancel safely. Starting a new piece gesture clears an older premove so it cannot fire during editing.
Flat board has a draggable title, corner resize handle and reset button; size/position survive state renders and are clamped to the viewport. Pieces resize with the board. Ignore detached details toggle events. No rule, clock, opponent, authority or save schema changes.
Validation:72 new candidate/recapture/gesture/viewport/actual Three geometry checks and9 other chess/save suites pass (10 total). Fallback choreography test identifies pedestal by footprint rather than old fixed height. Muted real Chrome with isolated pre-change level100/gold1145 save:30 DOM/actual ChessSession checks cover both boards, queued recaptures, clicks and drags spanning opponent move start/end, resize in both directions including horizontal drag, movement, reset and geometry persistence. Real mouse click also queued recapture; actual hub board visually checked at closer zoom. No browser warnings/errors. This is controlled engine/DOM testing and a visual check, not a two-human network playtest. Evidence docs/art-validation/chess-input-20261019/.


## [Codex | 2026-10-19] Clickable menu usability audit
User authorizes auditing and improving all clickable popup menus; scope includes overlay choices, pause/settings, inventory/equipment, shops, trainer/skills, dialogue, travel/save/mode selectors, confirmations and standalone controller/creator/chess/inspection panels. Informational HUD notices are excluded. Source findings: shared showOverlayHTML copies scroll by arbitrary descendant index even across different screens; no shared focus restoration/keyboard browse; Quartermaster mixes weapons, upgrades and gambling in three narrow nested scroll lists; trainer is a long catalog; wardrobe uses mouse-only div/span actions. Plan: audit live menu builders and special panels, add safe shared navigation/focus/scroll behavior and readable hierarchy, explicit tabs in crowded catalogs, semantic cosmetic actions and clear purchase/locked states. Preserve handlers, prices, saves, mandatory rank choices, destructive confirmation and custom board/map/creator input. Validate actual menu matrix in muted browser with isolated old save, keyboard/mouse navigation, settings/slider exclusions, backs and purchase guards, layout overflow and established regressions. Do not infer success from styling alone.


## [Codex | 2026-10-19] Clickable menu audit - v2.323.0
Scope: interactive overlays and panels, including pause/settings, inventory/equipment, shops, trainer/builds, travel, saves, confirmations, dialogue and special viewers. Reviewed shared overlay builders and standalone panels; sampled53 actual screens in an isolated real browser. Informational HUD notices are not decision menus.
Added shared menu presentation/navigation: accessible headings and slider labels; visible keyboard focus; W/S or arrows for ordinary menus, rebound interaction key for select, Q for back; native text/select/range and custom creator/skill/dialogue/chess/inspection/controller input retain their authority. Focus/scroll survive same-screen redraws but do not leak across different menus. Semantic compare/cosmetic controls, safe Cancel focus for deletion, no default destructive bag-full choice. Required class/shrine/item choices retain their existing rules. Return/cancel routes now recognize real portal/Rift/Boss Rush/result buttons. Controller gains X and Q/cancel routing; dynamic reveal exits update when their Back control becomes visible.
Quartermaster now separates Equipment, Travel & bags, Stat upgrades and Hub upgrades; clearer item rows, visible wallet and explicit unavailable purchases. Trainer has unlocked/campaign/charter filters and retained search. Wardrobe has cape/trail/glow tabs and real keyboard-operable tiles. Pet Yard separates owned companion management from adoption without hiding quest access. Key bindings have retained action search and named binding/reset controls. Camera and quality use explicit dropdowns; extra combat audio sits inside Audio & voices. Equipment has a clear title and forge explains its two-item consumption. Existing prices, purchase callbacks, unlocks, saves and gameplay are preserved.
Verification:53 screen samples load with no detected horizontal overflow, outside-screen panels or unnamed controls on the current desktop viewport. Title has its own exit; mandatory choices correctly disable close.35 actual browser interaction checks pass, including purchase conservation, focus/scroll, filters, native inputs, portal Q, populated forge, bag-full safety, deletion Cancel, mandatory rank choice, controller close and delayed reveal close. Real keyboard arrows/E selected a shop tab; native camera dropdown and class search were also checked. Loaded pre-change level100/gold1145; purchases only used in-memory QA storage.15 regression suites pass, including31 new focused navigation/routing checks, menu wallet/close, saves, equipment, controller, story authority and earlier fixes; changed scripts parse. No browser warnings/errors. Visual spot checks cover shop/settings/trainer/wardrobe; structural/controlled checks do not establish every possible branch or subjective ease of play and are not a two-human co-op playtest. Evidence docs/art-validation/menu-audit-20261019/.


## [Codex | 2026-10-19] Authorized audio gap pass
Oliver authorizes spending ElevenLabs credits on obvious additive improvements; consult him for discretionary larger changes. NPC voices/lines explicitly deferred until all NPC dialogue is crystallized and improved. Live Starter balance checked at20,865. Source audit finds physical action gaps despite current broad skill/boss coverage. Plan: eight short nonvocal mechanism cues, explicit actual flags/prop keys, quiet distance-limited local shared-state observation with no gameplay/network changes. Preserve all old files/slots; no automatic music/ambience/reward replacements. Cap this batch at1,000 credits conservatively; retain raw masters, provenance and uncertain-request ledger; technically validate and test in muted browser. Listening quality remains unverified.


## [Codex | 2026-10-19] Physical mechanism sound identities - v2.324.0
Added8 paid ElevenLabs nonvocal cues covering11 source-bound quest actions: windbreak rope, cell/lab/hatch bolts, rescue brace, furnace pressure valve, palace fountain, gate chain, both library shelf movements and guardian seal. Original sound files/registry slots, combat/UI/loot/reward defaults and gameplay remain unchanged. Uses existing quiet world-cue mix, nearby lazy loading with three concurrent decoders, distance attenuation and global3-start/250ms bound. False-to-true shared flags observed locally on host/guest; no new network packets. Scene identity uses story epoch/stage/area rather than the prop-array reference because return-quest synchronization legitimately rebuilds that array. Restored states, hidden/menu transitions, absent/distant props and scene changes do not replay stale cues. Save-free audition library expanded to38 entries.
Paid Starter batch75 billed credits; settled20865->20790. Untouched masters, prompt/source/reuse decisions, response charges, hashes and runtime signal measurements retained. NPC voices explicitly deferred until dialogue is settled and improved. Further regional ambience/music changes should be auditioned with Oliver first. Technical validity is not subjective listening approval.
Verification:162 new focused source/actual-story-transaction/asset/proximity/pause/restoration checks and8 other suites passed. Muted actual Chrome loaded isolated pre-change100/1145 save;30 checks passed including all8 browser decodes and game lazy buffers, real authored windbreak transaction emitting once, mute and original level/gold retention; no console warnings/errors. No real user saves touched or new two-human co-op playtest. Evidence docs/art-validation/mechanism-audio-20261019/.


## [Codex | 2026-10-19] Repeatable campaign NPC hunts approved
Oliver requests the previously discussed grinding quests now in all campaign levels where natural, with defined enemy areas that replenish indefinitely. Source audit: campaign-patrols.js has16 once-only automatic combat tasks and bounded25-second camp respawns, but no NPC acceptance/turn-in/repeat cycle. Plan:16 contextual repeatable contracts at existing NPCs across all8 regions/two sections; clear type/location/count/gold+XP, named camp slots, host-authoritative shared progress and idempotent per-round rewards; quest collections stay out of equipment bags. Reuse existing camp anchors/AI/assets, verify/fill supported slots, no random global spawners or refill of finite quest guards. Keep boss/tutorial/special modes excluded, preserve old earned rewards/saves and old finite-task fixtures. Validate all16 real maps/camp support/NPC availability, two cycles, near-player suppression, group/type filtering, save restoration and simulated host/guest authority.


## [Codex | 2026-10-19] Repeatable NPC farming quests - v2.325.0
Replaced live once-only automatic patrol task presentation with16 contextual repeatable NPC contracts across all8 campaign regions/two sections. Gus/Lewis, Caleb/Ruth, Grant/Walter, Heath/Ellis, Flint/Martin, Otto/Abe, Grace/Hugh and Roland/Miles.13 defeat contracts and3 automatic quest-supply recoveries,10/12/15 targets,120–640 gold plus270–1088 actual campaign XP after the existing multiplier. Clear side-quest acceptance, ready-only hand-in, repeat availability, names/types/location, core optional tracker/journal and orange Hunt/green Turn in map markers. NPC story availability and ready main-story delivery priority retained; exhausted main dialogue cannot hide repeat work. No NPC voices generated.
Uses existing camp anchors/assets/species/AI with3 refill slots per section. Filled empty slots and repaired designated bodies overlapping newer scenery on actual supported floors; finite rescue/boss guards remain under their existing mechanics.25-second refills, no spawning within110 units of living players,1.2s arrival grace, living offspring population guard, bounded refill corpses and host-only spawning. Existing legacy-only task paths retain their old behavior; unpaid legacy counters migrate once to the new active hunt, earned old rewards are preserved.
Host-authoritative requests use existing story transport, validate owner/epoch/revision/alive/NPC/story conditions/proximity/reachability, count only designated slot species/bodies and prevent duplicate kills/claims. Per-round shared-party reward receipts. Normal campaign earnings checkpoint copies only hunt state/counters/rounds/receipts/claimed markers, preserving partial work and payment without advancing main-story flags. Existing main encounter/intro prerequisites can still replay on retry. No special-mode/tutorial/boss contracts or bag capacity consumed by quest supplies.
Verification:2567 focused lifecycle/source/3-round/shared-authority/migration/retention/cooldown/crowding/cap checks and20 regression suites pass; external modules and inline classic scripts parse. Muted actual Chrome isolated pre-change100/1145 save:258 checks across all16 actual maps,48 supported/collision-clear slots and32 complete actual-handler accept/kill/refill/claim cycles;8 actual loadMode/continueRun/intro-replay/payment/hub-return checks. Real UI hunt button returns to gameplay and tracker; offer/active screenshots inspected. No console warnings/errors or real user save changes. Controlled teleport, accelerated camp time and combat checks do not establish human traversal pacing/fun and are not a fresh two-human Internet co-op playtest. Evidence docs/art-validation/repeat-hunts-20261019/; catalog docs/design/REPEATABLE_CAMPAIGN_HUNTS_20261019.md.


## [Codex | 2026-10-19] Continued additive companion sound pass approved
Oliver authorizes continued ElevenLabs budget for additional SFX. Fresh Starter balance20,790. Grounded gaps: petAttack has no specific companion cast/bite sound, successful Mender healing is silent, Sunspire riding calls generic player jump/land. Add ten short identities: seven attack families (Cinder/Ember Pup share), actual successful healing, dragon takeoff and landing. Preserve original registry/files and all existing death/impact/UI/reward defaults. Route local callbacks through bounded quiet audio-only adapter and existing validated co-op sound transport. Prewarm equipped/nearby peer pet cues with existing three-decoder queue; no gameplay/save changes. Retain masters/provenance/billing; conservative1,000credit cap. NPC voices deferred; technical validation is not listening acceptance.


## [Codex | 2026-10-19] Companion action sound identities - v2.326.0
Added ten paid ElevenLabs cues for eight attacking companion types (Cinder/Ember Pup share a fiery bite), Mending Sprite successful healing, and Sunspire Dragon takeoff/landing. Explicit actual attack/heal/flight callbacks, quiet .34 file mix, per-actor .55s/global three-starts per300ms bounds,1600-unit attenuation. Existing impacts/deaths/UI/loot/rewards and registry slots preserved; generic jump/land remain missing-buffer fallbacks. Three-concurrent lazy decoder reused, prewarming equipped and nearby same-region peer companions. Existing authenticated/scene/sequence/rate checked co-op sound transport/quiet ally mix reused; no new gameplay packets or actor/save fields. No catch-up or delayed playback. Save-free sound library now48 cues including10 companion auditions.
Billed71 credits; settled20,790->20,719 on Starter. Masters, prompts, source mappings, reuse decisions, response charges and hashes retained. NPC voices deferred until dialogue is finalized. Signal checks and decoding do not establish listening preference.
Verification:131 focused checks and12 regression suites pass; inline classic scripts/new modules parse. Muted actual Chrome63 checks pass: isolated pre-change100/1145 save, all10 browser decodes and actual lazy game buffers, every real petAttack handler retaining damage/projectiles/breath, real healer HP/silence-at-full, takeoff/landing callbacks and muted relay. Library filter shows10 cards without autoplay; screenshot inspected. QA initially used an incomplete fabricated enemy and triggered a missing particle-color error; fixture changed to actual spawnEnemy. Final clean-session console captured separately. Controlled handlers and simulated co-op audio checks are not a fresh two-human network/listening playtest. Evidence docs/art-validation/companion-audio-20261019/.


## [Codex | 2026-10-19] Larger additive sound pass approved
Oliver approves the proposed larger audio batch and asks whether every class skill has custom SFX: all136 current choices have custom cast files;103 impact definitions supplement them, with existing originals retained. Grounded batch:180 files /136 event-phase identities:36 timed-effect pulse/end cues for18 actual current states,20 charge-start/ready cues for10 real charge types,55 locomotion takes for11 biological/material families,35 physical authored world actions,16 co-op/dungeon/voyage state edges and18 companion hurt/care reactions across9 families. Movement variations are not extra mechanics. Final skill overrides checked (Chronomancer world freeze, Mage attunement, Ninja vanish; no assumed old Stormcaller tempest). Preserve originals and fallbacks. No new NPC dialogue/music/reward replacements, gameplay/save mutations or mandatory audio. Cap conservative budget10,000credits, fresh prior balance20,719. Retain request ledger/masters and never retry uncertain billed requests. Actual state lifecycles, hidden/menu/scene suppression, bounded quiet mix/lazy decoding, original preferences, muted browser and source/authority/save regressions required before shipping; listening acceptance remains separate.


## [Codex | 2026-10-19] Larger additive action sound pass - v2.327.0
Shipped180 new ElevenLabs runtime files /136 event-phase identities:36 active-pulse/ending cues for18 actual timed skills,20 charge-start/full-ready cues for10 charge types,55 locomotion takes for11 families (five variants each),35 physical campaign actions,16 co-op/dungeon/voyage transitions and18 companion hurt/healing reactions for9 families. Existing original files/slots,136 class-choice custom casts and103 impact identities retained. No new NPC dialogue, music or reward replacement. All136 choices have custom cast files; distinct extra impacts are not required for non-impact skills.
Actual final handlers/timers audited, including Mage attunement, Chronomancer world freeze and Ninja actual invulnerability. Unticked Soul Siphon marker and instantaneous Warlock Pact excluded; four earlier takes retained privately for review. Explicit once-event flags distinguish alternative key versus wheel actions, with previous prop positions retained if sync removes them. No stale replay after menus/hidden/loading/scene or class changes. Per-category gains,650-unit movement/1800-unit action attenuation, nearest-six movement bodies, two contact starts/250ms and overall four new starts/350ms bounds, actor cooldowns and0.5s proximity warm cadence. Existing three-concurrent lazy decoder reused. Skill/charge cues use authenticated quiet co-op relay; shared world/state observations are local. Companion replacement packets and replaced voyage snapshots preserve audio history through stable identity. No actor/save gameplay fields changed. Persistent Extra action sound detail toggle grouped under Audio & voices; originals and other audio remain independent.
New save-free searchable library: /3d/action-sound-preview/. Total custom runtime files639;573 automatic definitions,2 optional reward alternatives,64 preserved inactive replacement candidates;105 original root MP3s retained. Historical1296 briefs remain a planning inventory, not1296 missing implemented events.
Paid Starter billed1293credits including rejected takes; settled20,719->19,426.185 masters retained,180 selected runtime files,4 stale-mechanic review takes and1 rejected low-level take. One invalid0.5s response billed5credits was not retried; independent movement take06 used. A separately generated healing replacement passed signal checks. Runtime encoding uses conservative peak headroom; all180 files finite, non-silent and peak<=.70106 after MP3 decode. Signal checks are not subjective listening approval.
Verification:933 focused checks and19 regression suites pass. Muted actual Chrome780 asset/lazy-buffer/actual-final-handler/real-timer-expiration/mute/old100-level/1145-gold checks, plus all35 props found across16 real campaign sections. Observed1000 audio observer ticks18.1ms in the hub fixture, not a general FPS guarantee. All6 library filters,2-result search, zero-volume real preview playback, no-autoplay, inspected screenshot, and in-game grouped toggle/reopen persistence checked. No captured final browser warnings/errors. Controlled handlers/source transactions and network simulation are not a fresh two-human Internet session or listening-quality assessment. Evidence docs/art-validation/rich-audio-20261019/; inventory docs/audio/SFX_PROGRESS_20261019.json.


## [Codex | 2026-10-19] Skill action choreography - approved implementation
Oliver requests body actions matching skill meaning: slams, headbutts and actual weapon cleaves. Source audit: combat-art.pose picks generic clips, skips dash/blink/dive/rise and sends no skill identity. Use explicit 136-choice choreography based on current final handlers (including Stillness/Stop Time/Pact). Keep damage, mana, collision, saves and safe teleport positions unchanged; short visual windups must not add input latency or movement locks. Add bounded model-space arm targets, two-hand support, lower-body bracing and recovery; stow weapons for free-hand gestures. Restore every transient transform/visibility change. Share renderer with save-free scrub/play preview and local/remote actors; validate skill/phase in network snapshots and expire stale poses. Verify coverage, actual casts/refunds, six rigs, varied weapons, interruption/recovery, network sanitation and old-save loading; inspect browser pixels. Automated checks do not establish human feel.

Implementation refinement: automatic basic attacks must yield while a semantic skill action is playing; otherwise an automatic swing on the next frame erases the requested animation. Manual attacks and accepted dodges retain cancellation, with no movement lock or changes to damage/mana/cooldowns.


## [Codex | 2026-10-19] Physical class skill actions - v2.328.0
Replaced generic cast selection with an explicit current-ID choreography catalog for all136 active choices across17 classes. Shared procedural poses now cover actual weapon sweeps/finishing chops, two-hand ground slams, lowered-head headbutts, braced rushes, bow draws/crossbow aim, left-hand pirate boarding saber, palm punches/fire fans, extended kicks, commands, summoning, pulling, guarding, hand seals and other casting gestures. Current Stillness, Stop Time, Blood Offering and Flame Ring use their actual meanings rather than obsolete aliases. Reaper sweeps use the equipped scythe; no cosmetic replacement weapon is invented. Appropriate actions share physical choreography;136 choices does not mean136 unrelated motion-capture clips.
Added model-space arm IK, actual grip/support anchors, source-rig independent Foot control handling and planted support-foot IK. Body/limb/weapon visibility changes restore before the next animation sample. Free-hand actions temporarily stow attachments and restore their prior visibility. Existing running legs remain under moving attacks. Airborne skills retain their action instead of falling through to the stock flip. Skill-owned dodge movement no longer cancels its own pose; explicit dodge/manual attacks can interrupt. Automatic basic attacks yield for the brief .32-.70s skill action so they do not erase it on the following frame. No forced movement lock. Damage amounts, mana/cooldowns, invulnerability rules, safe teleport placement, saves and original sounds retained; synchronous skill damage timing was not redesigned into delayed startup frames.
Co-op transports only validated known skill identity, canonical duration, bounded phase/serial and a cosmetic skill-owned-dodge flag. Existing peer animation timer/relay retained (no duplicate clock, no remote damage execution). Added save-free /3d/skill-motion-preview.html with all skills, weapons, three appearance ranks, orbit/zoom, phase scrub, replay, slow motion and moving preview. Uses the same renderer/pose adapter as gameplay.
Verification:20 regression suites pass, including42,045 focused source/catalog/phase/network checks (most are sampled mathematical bounds). Muted actual Chrome828 checks: all136 actual useSkill casts accepted with correct poses, own movement retained, peer snapshots/relay expiration, refund/cancellation and auto/basic/dodge sequencing. Pre-change isolated level100/1145-gold save loads; no real saves touched. Real six-model checks sample5,712 stationary/moving poses plus136 full restoration cases; support shin endpoint error bounded at.03 model metres in the checked planted poses. Representative slam, headbutt, kick, bow/crossbow, Rank10 scythe and normal gameplay rendering inspected; source-rig foot and headbutt/ground-contact issues corrected during visual review. Final clean console empty. Evidence docs/art-validation/skill-motion-20261019/. These checks do not establish fun, prove every cosmetic/weapon combination clip-free, or replace a fresh two-human Internet co-op session. No ElevenLabs credits spent.


## [Codex | 2026-10-19] Preserve colored skill effects in animation preview
Oliver explicitly wants the colored ambient/skill effects retained and cannot see them in the new preview. Gameplay combat effects were never removed; the standalone preview intentionally omitted them. Add the actual shared combat ribbon/skill-identity renderer to the preview, enabled by default with a Skill effects toggle. Export source-derived form/slot/side alongside motion metadata. Keep the real game rendering unchanged via an optional explicit preview context and voxel-to-model scale; do not fabricate a gameplay world or load saves. Clearly distinguish preview cast accents from a full fight/projectile simulation. Verify all136 effect identities, toggle and restore, actual browser colors, existing choreography regression and production files.


## [Codex | 2026-10-19] Colored skill effects retained and preview restored
Gameplay colored combat effects and class skin ornaments were never removed. The skill actions preview now shows the shared cast accents and class identity effects by default, with a Colored skill effects checkbox to inspect movement alone. Source-derived form/slot/side metadata covers all 136 choices. Preview coordinates and ribbon widths scale together; the normal game renderer retains scale 1. This preview does not simulate enemies or full projectile travel. Browser checks passed for 136 effects, 5,712 pose samples and 136 recovery checks; effects toggle clears and restores geometry. All 21 regression suites pass, including 42,045 motion checks and 8,945 finite effect strokes. No gameplay combat-art.js/skill-identity.js effects, audio or save behavior changed. Version 2.328.1-skill-effects-preview.


## [Codex | 2026-10-19] Per-skill visual identity correction approved
Oliver reports starter skills share reskinned geometric shapes: Mage crystal cones for unrelated actions, Ranger marks alike and Shadowstrike rendered like arrows. He requests each current skill to have effects relevant to its actual description, more detailed and smoother, retaining colored effects and new physical choreography. Source confirms skill-identity.js dispatches most skills by class to a repeated motif; source events already capture targeted marks/rings and projectile skill IDs. Plan: replace class-loop motif with explicit current-ID compositions for all136 choices, distinct silhouettes and timing from actual descriptions; share low-level curved trails/sheets/particles but not whole class templates. Separate marks/traps/smoke/teleport/melee/projectile/defense/area effects, targeted versus self anchors, and current Stillness/Stop Time/Offering semantics. Use bounded smooth translucent ribbon surfaces, layered wakes and restrained cores instead of low-poly cages, preserving color. Preview same renderer, useful description and target context. Distinguish Mage bolt orb and piercing lance in real projectile renderer too. Preserve damage/mana/saves/co-op protocol/skins/audio. Verify source coverage, finite transformed geometry, distinct rendered silhouettes across phases, budgets, all136 browser samples, starter pixels and production; numeric uniqueness cannot prove human-perceived variety.


## [Codex | 2026-10-19] Individually authored skill effects - v2.329.0
Replaced the class-wide repeating motif dispatcher with136 explicit current-skill compositions. Starter examples: compact orbiting elemental bolt versus long narrow helical lance; freezing snowflake wave, inward gravity spiral, runic defensive shell, three-element Attunement and multi-element target explosion. Ranger arrows retain shafts/fletching; Shadowstrike uses a slicing shadow wake, trap raises stakes, smoke spreads as soft clouds, Hunter mark is an aim reticle and Death Mark is a volatile skull seal. Other classes use actual relevant bones/minions, timepieces/time stop, lightning chains, flame tongues, blood sacrifice, palm/kick contact waves, wind spears, companion commands/care and distinct guard/counter windows. Shared primitives remain appropriate across related actions; explicit cases and numeric uniqueness do not establish every effect is equally compelling to a human. No return to class-wide cones.
The shared renderer now supports continuous curved ribbons with joined sides, soft edges and radial glow sprites in its existing single preallocated16200-vertex mesh; no per-skill lights/materials/geometry objects. High48/low24 subdivisions and existing900/300 shared stroke limits retained. Maximum authored single effect778 strokes before shared-budget clipping. Skill fade lasts through its full visual envelope; legacy weapon-attack fade retained. Real Mage bolts now use smooth rounded cores/orbiting motes, while the actual piercing shot uses a smooth tapered lance. Damage/mana/collision/cooldown/transport/save/skin/original sound behavior unchanged.
Save-free preview includes current descriptions, a target silhouette for targeted effects and wider target framing; effects remain on by default with a toggle. This is a cast-effects preview, not simulation of full projectile travel, enemy AI or timed gameplay states. Existing body choreography preserved.
Verification:22 suites pass, including237520 transformed-geometry/bounds/stack/packet/buffer checks,136 distinct geometry signatures ignoring tint, all136 IDs at5 phases/two detail levels, actual shared pooled buffer and separate Mage projectile meshes;42045 prior choreography checks. Chrome:408 finite effect samples across136 skills,5712 stationary/moving poses,136 restoration checks;828 actual cast/old100-level/1145-gold/co-op-state checks, all136 accepted. Actual Mage handlers rendered different round-core versus lance batches. All24 starter stills inspected side by side in comparison sheets; preview/game final console clean, toggle clears geometry. Real user saves untouched through isolated QA storage. Controlled co-op state tests are not a new two-human Internet session; no general FPS guarantee from geometry caps or subjective approval claimed. Evidence docs/art-validation/distinct-skill-effects-20261019/.


## [Codex | 2026-10-19] Approved skill-effect surface/detail pass
Oliver accepts the differentiated concepts as accurate and asks for another higher-definition pass across all skill effects, especially shields that currently read as circles/lines. Preserve each136 explicit identity and body action. Source: shield helper draws an oval and ribs; most objects remain outline ribbons. Plan: bounded cached surface templates and one additional pooled transparent surface batch with shading/fine material detail, keeping existing glow/curves. Real heater/kite shields with thickness, rim, boss/crest and class-specific symbols; translucent magical membranes remain distinct from metal shields. Refine projectile cores, flame tongues, bones/skulls, feathers and contact wakes using appropriate surfaces and secondary detail without reintroducing a shared class-wide motif or blocking combat. Keep damage/saves/network/audio unchanged. Verify coverage/finite geometry/budgets/restore/co-op packets, actual browser shields and other families, isolated old saves, and production before done.


## [Codex | 2026-10-19] Skill-effect detail and surface polish - v2.330.0
Oliver approves the new differentiated concepts and requests higher definition across all skills, not only shields. Preserved all136 explicit identities, existing body choreography, colors, skins, damage/mana/cooldowns, save fields, co-op transport and audio. Reviewed136 individual browser stills across17 class comparison sheets and rechecked32 refined/long/tall effects.
Added cached unit presentation meshes and one bounded shared normal-blended surface batch alongside the existing additive ribbons. Real heater/kite/leaf shield faces, brushed shading, curved plates, bevel-like rims, bosses/rivets and class crests; magical glass remains distinct from metal. Refined90 effects with actual surfaces where appropriate, including spell cores, flame sheets, arrowheads, spears without bow fletching, feather vanes, bone/skull shapes, chains, coins, powder kegs, reflected wards, pressure waves and the falling holy hammer. Remaining light/smoke/kinetic effects retain their appropriate contours with joined trails, fine fibres, sparks or richer lightning forks rather than receiving arbitrary solid objects. Spectral Stampede now depicts four translucent beasts with procedurally cycling legs (two at Low detail), not wire arches. Tall/long preview effects receive better framing; full-fight/timed-state simulation remains outside this save-free cast preview.
Two pooled effect batches maximum, no per-skill lights/materials/BufferGeometry allocation; template geometry and transformed vertices reused. Tiny studs/shafts use appropriate geometry density. Low-detail particle counts deliberately reduced so a full single effect fits its300-stroke allocation, rather than truncating a circle halfway. High remains900. Maximum full single-effect cost290 Low/895 High; actual per-frame budgets are still shared with other effects in crowded play. Surface cap12288 vertices, ribbon cap16200. Checked maxima11904 surface/12516 ribbon vertices. Existing loading-screen warmup includes the new batch. No general FPS guarantee from geometry caps or isolated CPU timings.
Final verification:23 suites pass, including6146 new template/cache/quality/phase/budget/pooled-buffer checks and217300 explicit identity/geometry/packet checks;42045 body-motion checks retained. Chrome816 finite effect samples across136 choices and both quality levels,5712 moving/stationary pose samples,136 recovery cases.828 actual cast/old100-level/1145-gold/co-op-state checks pass, all136 casts accepted. Actual shield rendering reports two batches with1956 surface vertices, warmup ready/error null, no 3D fallback and old level/gold retained. Preview toggle clears both meshes. Final preview/game console clean. User saves untouched via isolated QA storage; controlled co-op tests are not a fresh two-human Internet session and visual review does not establish subjective satisfaction. Evidence docs/art-validation/skill-detail-20261019/. No ElevenLabs credits spent.


## [Codex | 2026-10-19] NPC voice auditions authorized
Oliver requests original personality/context-matched voices for every NPC, including hub services, sample lines first, with per-character green/red review before full dubbing. Inspected 20 authored books:49 distinct speakers/363 nodes; also include legacy Warden’s Shade as identity50, using safe Briar text only. Prior dialogue checks establish flow/category/turn-in behavior, not blanket final editorial approval; old Shade lore still conflicts with current canon and must not receive full dubbing. Plan: curate character-specific descriptions and short source excerpts, request Voice Design previews with a durable no-uncertain-retry ledger and fresh paid credit checks, retain three alternatives per character, create mobile save-free audition/review with local decisions and export/import. No actor imitation, no narration/SFX replacement, no full dialogue yet. Starter has10 voice slots; auditions do not silently remove existing voices or promise permanent provider storage. Preserve seed/prompts/audio for review; resolve selected voice retention before full recording. Verify audio decoding, roster/source coverage, review UI/storage/export, credentials exclusion and production.


## [Codex | 2026-10-19] NPC voice auditions - v2.331.0
Created50 casting briefs and150 original ElevenLabs Voice Design samples (A/B/C for49 authored speaking identities plus the legacy Warden’s Shade), using current source excerpts. Includes all hub services, Thomas, Rift Keeper, eight trial mentors, campaign and finale speakers. Custom human personality/delivery briefs; controlled emotionally vacant Hollowed officers, no actor imitation. No full dialogue generation, no in-game audio replacement or narrator change. The50 sample scripts contain7472characters; settled API balance delta7472credits, remaining11954 at verification (the first balance snapshot lagged the final requests). Private local raw provider responses and masters retained; tracked source ledger and original public MP3 hashes preserve provenance. Existing voice library untouched.10 saved-voice slots require a retention/capacity decision before full dubbing; seeds/prompts retained, preview IDs not promised permanent.
Prior dialogue passes verified main/side/lore categories, turn-ins and endings, not a blanket final editorial/canon sign-off. Legacy Shade dream-era lines remain a known pre-dubbing cleanup item; only its safe Briar introduction auditioned.
Save-free mobile review at /3d/npc-voice-preview/: searchable/location-filtered roster, source excerpts and voice direction, separate A/B/C audio, green/red/undecided per candidate, notes, progress and next undecided. Browser-local review only; copy decisions or export JSON to send to Codex, import file or pasted backup across devices. Decisions bound to exact audio hashes and revision, no paid generation triggered by approvals.
Verification:50-speaker coverage/150 hash/source checks and review validation pass; all150 MP3s decode, non-silent with below-zero peaks,1497.02seconds total. Existing voice manifest, speech and voice API suites pass. Actual muted Chrome playback readyState4/no media error; green/red/pending, persisted reload, export file and pasted import verified.390px layout no horizontal overflow, desktop/mobile screenshots, clean console. File-input automation blocked by extension permission; pasted import verified instead, no permission expanded. Gameplay/save state untouched; only VERSION3D changed in main game. User casting QA remains required. Evidence docs/art-validation/npc-voices-20261019/.


## [Codex | 2026-10-19] Reaper basic combo polish authorized
Oliver reports all three main-attack body/VFX animations look poor. Source: hero3d alternates generic Attack/Attack2 for scythes, while combat-art emits identical three-ring spirals; gameplay already carries swingCombo0/1/2 through co-op. Plan: dedicated presentation-only sampling for a broad reap, reverse cut and weighted circular finisher; anatomical two-handed shaft grip, restrained torso/head motion, moving legs preserved and bounded recovery; blade-following layered tapered crescents and a deliberate finisher pulse. Use the same sampling in game and a save-free combo preview. Keep damage, cooldowns, combo rules, hitboxes, audio and saves unchanged. Verify all phases/three tiers/movement, cancellation/restoration, presentation packets, real renderer/visual angles and production.


## [Codex | 2026-10-19] Reaper three-hit basic combo - v2.332.0
Replaced generic alternating heavy attack clips and repeated three-ring spiral overlays for Reaper basics with three authored two-handed motions: broad reap, rising reverse cut and descending soul-rupture finisher. Restrained torso/head counter-motion, anatomical right wrist and support palm on the shaft, stationary feet untouched, running legs retained, smooth visual follow-through/recovery without changing attack lock/cooldown. Dedicated pose restores before the mixer; dodge/death/downed/charging/skills/emotes/seating cancel it. A completed serial cannot restart itself and frozen game clocks do not advance its active phase. Charged scythe throwing remains on its existing animation/effect path.
Layered smooth tapered scythe wakes and sparse soul embers follow the three paths. Blade tip measured from source Scythe geometry, including the existing presence adjustment. A bounded16-entry numeric actor/step registry supplies actual anatomical grip corrections to the shared ribbon batch; no scene/rig references or gameplay data stored. Local and co-op actor IDs remain separate. Finisher has a smooth ground pulse; retired its duplicate legacy cube/ring overlays. Original damage/range/combo window/cooldowns/knockback/mana/sounds/saves unchanged. No new draw-call family or per-hit material/geometry allocation;223 strokes maximum in the isolated effect, within Low300/High900 shared budgets.
New save-free /3d/reaper-combo-preview.html uses the exact game pose and effects, all skins, whole combo or individual strikes, scrub/slow motion/orbit/zoom/moving/effect toggle. createClassDisplay gains an optional Reaper preview input only; normal skill galleries unchanged.
Verification:7 suites pass (303 combo poses,606 effect samples,24 actual pooled-buffer frames,three co-op presentation variants,charged throw preserved;42045 existing body checks,217300 effect identity checks,6146 cached surface checks,1624 render interpolation checks,15 motion-clarity checks,inline parse). Updated an obsolete pinned cache-version assertion in the motion-clarity test to accept versioned hero imports. Chrome738 poses across3 skins/standing-moving and738 exact restores,21 cancellations,3 frozen-clock and3 no-replay checks. Maximum support wrist target error~0.00000015m at full weight; up to0.40m reach correction is reflected in the blade trails rather than assumed away.24 captured model stills inspected in3 comparison sheets covering wind/contact/follow-through and front/side/back angles. Actual muted game from isolated pre-change level100/1145gold save: three accepted steps,damage55/55/110,actual body pose each,matching co-op step/effect and dodge cleanup,save retained. This is controlled co-op packet/state coverage, not a fresh two-human Internet playtest. Earlier prototype test precision issue is retained in historical console logs; final full restore/cancellation checks pass. No ElevenLabs credits used. Evidence docs/art-validation/reaper-combo-20261019/.


## [Codex | 2026-10-19] Final moving Reaper trace alignment - v2.332.1
Final integration review found blade wakes also needed the actor’s world displacement and turning, beyond anatomical grip correction. The bounded actor/step pose record now carries numeric origin/yaw; only blade wakes and embers transform with that displayed actor, while the soul-rupture ground pulse remains anchored to the strike location. Added an independent90-degree rotation/translation assertion and retained all7 passing suites. Actual muted isolated game rerun: all3body actions and co-op combo/effect variants, level100/gold1145 retained, dodge cleanup, actor-following traces confirmed during changed position/yaw; ribbon maxima1770vertices on each physical sweep and3930on the finisher. Sample damage82(critical),55,110; combat formulas unchanged. Fresh actual-game console clean. The earlier24 static inspection stills remain applicable because their actor origin/yaw is stationary; pose geometry unchanged by this final transform. No audio credits used.


## [Codex | 2026-10-19] All weapon basic/charge presentation — implementation plan
Latest user authorizes improving every basic/charged attack, including replacing the growing cube charge cue. Inspect: stock hero ATK clips still overlap across weapons; charge helper creates generic combatPose; current grip layer has correct bow/string, crossbow and heavy support anchors; Reaper combo is already dedicated and must remain. Plan: explicit weapon-action profiles (sword/saber, spellblade, daggers, greatsword, axe, hammer, bow, crossbow, javelin, flintlock/pirate saber, staff, wand/scepter, fists, Pyromancer palms; preserve Reaper basics and add its throw wind-up). Add reversible anatomical upper-body posing with existing grounded locomotion, separate charge wind-up/hold/release, bounded visual cues and per-weapon trails through existing pooled renderer. Remove duplicate legacy cube charge visuals only when replacement exists. Synchronize sanitized cosmetic action data to peers without damage authority changes. Build shared real-rig preview and test all profiles/body families, moving/standing, freeze/cancellation and existing skill/Reaper regressions; inspect browser screenshots. Preserve damage, cooldowns, charge thresholds, projectile identities, saves and existing colored skill effects/audio. No ElevenLabs spending.


## [Codex | 2026-10-19] Weapon basic and charged attack overhaul - v2.333.0
Implemented17 explicit action profiles: sword, saber, spellblade, daggers, greatsword, axe, hammer, scythe throw/off-class sweep, bow, crossbow, javelin, flintlock, staff, wand/scepter, fists, Pyromancer palms and Ranger close-range weapon bash. Retained the dedicated Reaper3-hit combo. Anatomical reversible arm posing, heavy/bow/crossbow support grips, guarded off-hand, torso/head counter-motion, vertical bow draw/release, true greatsword charge spin and distinct wind-up/recovery. Heavy basic contact poses fit the existing first156ms active-hit window; combat timing/damage/cooldown/charge thresholds/projectiles remain owned by existing mechanics. Added properly held standalone flintlock instead of its sword fallback; Pirate paired saber remains unique.
Replaced the expanding charge cubes with compact two-plane progress crescents, a complete bright full-charge ring and magical gathering filaments. Blade-following colored edge trails, distinct restrained bow/crossbow/pistol/staff/wand muzzle effects, smoother palm flame tongues. Uses existing pooled combat ribbon/glow batches; max89 charge strokes, no per-attack material/geometry allocation. Legacy renderer keeps its fallback cue if Three is unavailable. Existing colored skill effects and all audio retained; no ElevenLabs credits spent.
Sanitized optional cosmetic action state travels through owner snapshots, host relay and remote player construction. Page-lifetime presentation serials avoid first-attack suppression when gameplay swing counters reset on travel; completed remote packets cannot replay. Death/downing/dodge/skills/emotes/seating/paused peers cancel cleanly; single-player pause freezes animation. No save migration.
Public save-free /3d/weapon-actions-preview.html offers all17classes, weapon selection,3skin tiers, basic/hold/release, alternate strikes, scrub, slow motion, moving and effect toggles, orbit/zoom and shared live effect profiles. Unsupported weapons do not gain new charge mechanics.
Verification:8 regression suites pass, including10302 pure weapon samples,17distinct paths,170 charge samples,34packet variants/34actual pooled-buffer frames; Reaper303pose/606FX samples; existing136skill body/effect/surface suites, render-motion, clarity and inline parsing. Chrome18732poses/restores across all six body families and all17classes,665cancellations,88freeze/88no-replay/88fresh-action checks; maximum full-weight support error~0.00000023m. Actual muted game from isolated pre-change level100/1145gold save:48basic/charged actions, local plus separately rendered co-op rigs, owner/host-relay action identity, thrown-weapon snapshots, dodge cleanup, old save retained. Controlled co-op rendering/state coverage, not a fresh two-human Internet playtest. Captured and inspected41stills in4comparison sheets. Test-harness history retains earlier remote sampling failures; final harness schedules actual peer draws and uses a running presentation clock rather than a single-player menu freeze. Evidence docs/art-validation/weapon-actions-20261019/.


## [Codex | 2026-10-19] Approved NPC cast and full-dialogue implementation plan
User selected exactly one GREEN audition for each of50NPCs in npc-auditions-20261019-a and explicitly authorized adding all voice lines. GREEN alone remains casting feedback; the separate final instruction authorizes production. Preserve undecided vs RED alternatives in docs/audio/npc-voice-approved-20261019.json.
Inspection:20story books contain363lines/29154characters across49authored speakers; legacy Warden Shade is still an inline multi-paragraph card with obsolete lore and needs a canon-safe migration. Existing BFVoiceContent only attaches server-published recordings; BFHubDialogue owns local per-conversation audio/cancellation and independent co-op listeners. Plan: build a resumable exact-text/speaker catalog and provider receipts, promote the exact chosen previews, record line-by-line, attach static same-origin audio by current text and speaker, preserve published studio overrides, test navigation/cancellation/failure/mute/co-op/save safety and ship with a public recording coverage page. Existing narrator, combat audio, quest effects and saves stay intact. Correct demonstrably stale instructions before recording.
Fresh account check:Starter11954credits remaining,10custom voice slots with3existing narrator voices. Do not delete those voices or upgrade/purchase. Asked user about upgrading vs retiring only newly generated NPC voices after downloads. Until resolved, use available7slots for first-region cast and Beastkeeper; retain a complete pending catalog rather than substitute voices or claim full coverage.


## [Codex | 2026-10-19] Approved NPC recordings, first batch - v2.334.0
Preserved all50casting decisions, including RED vs undecided alternatives, and the separate explicit full-generation authorization. Promoted the exact selected previews for Thomas C, Mara A, Gus C, Lewis B, Beth A, Beth's brother A and Beastkeeper B. Recorded56full current-wording lines, including their return-quest and hub-news variants. Static audio is attached only to matching line ID, speaker and text; public catalog omits provider identifiers. Existing published Voice Studio overrides remain supported. Local conversation ownership, voice toggle/SFX volume, immediate subtitles/choices, co-op listening and cancellation are retained. Added local/?mute=1 guard for both recorded/device NPC speech. New settings link and public /3d/npc-voices/ page provide actual recording coverage and individual players. Narrator/combat audio and saves unchanged.
Incomplete:307of363authored story lines still unrecorded across42other authored speakers; Warden Shade's selected B remains pending a canon-safe migration from the obsolete inline card. Existing Starter10voice slots are now full (3existing narrators preserved,7new NPC voices). User was asked about upgrading vs retiring only newly created NPC voices after secure downloads; no answer yet, no voices deleted and no account purchases/upgrades performed. Remaining exact-text script and casting are saved for resumption. Billing reconciled against all56provider history entries:4532spoken characters cost1816credits; subscription remaining10138credits. This is the observed bill, not a1credit/character estimate. Voice slots, not an established credit shortfall, are the immediate blocker.
Verification:50cast choices match audition hashes;56audio files match source/speaker/approved option and content hashes. FFmpeg decodes all56, no silent/clipped signal. Chrome decodes all56;21controlled dialogue checks pass, including old level100/gold1145 save, audio preference/volume/mouth start/end, immediate text/choices, page/close cancellation, stale callback protection, exactly-once failure fallback, listener authority and localhost mute. Six suites cover manifest cache/current-text guards,94primary dialogue paths,1431category/access checks, story speaker authority, casting review and new recording integrity; inline game script parses. Controlled browser/co-op listener coverage, not a fresh two-human Internet playtest. No blanket subjective acting/transcript approval asserted. Evidence docs/art-validation/npc-dialogue-20261019/.


## [Codex | 2026-10-19] NPC voice rotation authorized and completion plan
User explicitly authorizes batching the remaining cast and deleting old character voices after their recordings are saved; accepts that future imitation may differ. This supersedes the prior slot blocker. Existing narrator voices remain preserved. User also welcomes three-option auditions; all50characters already have150auditions and selected options, so preserve these and ask whether fresh alternatives are wanted for specific characters rather than spend the remaining recording budget on redundant auditions.
Grounded plan: extend the existing resumable recorder with explicit --rotate-owned. Retire only exact ledger-owned Bladefall NPC voice IDs after every current line has its approved take, verified public and independent backup hashes, MP3 decode and saved/public manifest. Never retire incomplete characters, narrators or unrelated account voices. Reconcile interrupted deletions by fresh inventory; never blindly retry paid generations. Resume307remaining authored lines using the existing picks, reconcile billed history, validate source/audio hashes and decode, update recording library and audition links, then ship. Review the obsolete Warden Shade card against current canon before any recording; do not voice its old dream/cycle/ancestry claims.

User clarification during recording: the prior50casting decisions are already final for this batch. Continue those exact selections; no fresh audition generation or additional approval is needed. Audition links are optional historical comparisons, not a new required review.


## [Codex | 2026-10-19] Full approved NPC cast complete - v2.335.0-npc-cast
All50 original approved casting choices are final and retained; no new audition decisions are needed. Recorded all371current authored lines across50characters (370paid takes plus1exact reused Warden Shade B audition). Existing150audition clips remain unchanged and the archive now starts from the submitted choices rather than stale local drafts. The listening library supports per-character continuous playback, Stop, Mute and individual clips.
Completed the canon-safe Warden Shade migration:8short regional guides now use the shared dialogue/voice presentation, replacing obsolete dream/cycle/ancestry claims. No new quest rewards or mechanics. Closing its loading card cannot reopen dialogue later. Recorded-voice OFF no longer silently substitutes device speech for recorded lines.
User-authorized rotation retired43exact ledger-owned NPC voices only after complete approved scripts, hash-verified public audio and independent decoded backups. All3narrator voices preserved. Provider history reconciles370paid takes to11827credits total, with127remaining. No account upgrade/purchase. Backups remain local outside public assets.
Verification:8regression suites pass; all371files pass SHA, ffmpeg decode/signal/peak and duplicate-text checks (2367.14seconds). Chrome attaches and decodes371/371, with26passing dialogue/audio/save checks; isolated pre-change level100/gold1145save preserved.5Shade open/close/loading checks pass. Submitted50green choices and per-character playlist advance/Stop verified in Chrome. Browser console has no warnings/errors. Controlled co-op listener/authority coverage, not a fresh two-human Internet playtest; technical validation does not claim subjective acting/transcript approval. Native playing-event assertions avoid short-clip/background-tab sampling races in the test harness. Evidence:docs/art-validation/npc-cast-20261019/.


## [Codex | 2026-10-19] Small voice loading reliability pass
User requests a small important fix while conserving remaining usage. Inspection found the static cast-manifest fetch has no timeout and caches HTTP failure as null indefinitely. Plan: bound loading to3seconds, share requests, retain successful cache and permit retry after5seconds on failed loads. Verify stalled/HTTP/network/malformed recovery plus existing cast/text guards; no paid generation or save changes.


## [Codex | 2026-10-19] Voice loading recovery - v2.335.1-voice-recovery
Added3second static cast-manifest timeout and5second failed-load cooldown; later book loads can retry HTTP/network/invalid-JSON/timeout failures rather than cache silence for the whole session. Successful manifest remains shared/cached. Four mocked failure scenarios verify retry and no request storm. Real Chrome26dialogue checks pass with371/371attached/decoded and isolated old level100/gold1145save retained. Recording integrity,94dialogue endings and inline parsing pass. No paid API generation or save schema changes.


## [Codex | 2026-10-20] New-player, co-op and progression audit authorized
User approves the proposed end-to-end path (new character/tutorial/story/hub, Briar/Blackwoods/boss/hub, co-op and save/reload) and explicitly adds proper power/XP progression. Existing15focused suites pass at baseline; this does not establish live progression balance. Grounded plan: inspect actual generated encounter/reward budgets across8campaign regions, compare starter damage/gear gates/character XP and class ranks, exercise current tutorial and transitions in isolated browser storage plus real host/guest handlers. Fix reproducible state/reward defects; tune only demonstrated campaign progression mismatches, preserve beginner-trial difficulty, fixed-world scaling and all earned legacy save data. Separate staged/simulated checks from human fun/performance and Internet co-op validation. No paid audio generation in this pass.


Progression finding/implementation decision: generated24-scene baseline shows the same grunt retaining13base XP from71HP at Briar to405HP at Duskmoor; combat-only full-clear budget reaches roughlylevel13 before quest awards. Add campaign kill reward scaling of+3.5% per fixed encounter level after1 (capped at level46), affecting kill XP/class training/base kill gold while preserving quest rewards, enemy stats and beginner trials. Keep raw host kill packets, apply the curve exactly once locally for present or absent guest enemies. Fix absent-enemy guest gold omission; save after the complete kill reward. Reject non-finite XP before changing hero/class state to prevent poisoned XP or unbounded leveling. Verify actual route budgets/grade gates, host/guest replay idempotency and normal/trial/special-mode exclusion.


## [Codex | 2026-10-20] Player readiness and campaign rewards - v2.336.0
Campaign kill XP/class training/base gold now increase modestly with fixed encounter level (+3.5% per level above1, capped at46); no adaptive enemy scaling or additional enemy stat buffs. The finale uses the same reward rule. Quest rewards, beginner trials, other modes and rarity gates retain existing rules. Missing-model guest kill receipts now pay base gold as well as XP, with existing packet deduplication. Ordinary kill gold is awarded before the existing XP save; no additional ordinary-kill save write. Campaign party health now excludes peers in another section/Rift Hall or stale connections, retaining1.6x duo health and current damage fraction. Invalid XP is rejected before state changes, using the existing1e9 saved-XP bound. Creator guidance points to Character Stats with the assigned shortcut.
Validation:30 focused suites pass, including403 new curve/payout/invalid-input/save-order/party-scope checks;371 approved voice recordings remain valid; inline/changed scripts parse. Muted Chrome: actual host/guest fallback payouts match at5regions, duplicates pay nothing, bag protection and earned XP/gold reload pass; all3starter completions resume in hub; pre-change level100/1145gold fixture remains valid.24 staged attack-exchange samples cover3starters/all8regions. Fresh UI creation, E/Q/B/Tab, menu tour, five lore slides and Waystone-to-Briar tour handoff inspected. Generated initial combat budgets project roughlylevel16 vs13 before quest/respawn XP; this is an aggregate estimate, not a played campaign. Staged packets do not establish two-human Internet reliability, full unassisted completion, subjective balance or FPS. Evidence docs/art-validation/player-readiness-20261020/. No paid audio generation.


## [2026-10-20] Campaign-wide combat improvement (U-COMBAT-20261020)
User requests a massive combat-experience pass across all campaign levels. Preserve the existing campaign, specialist enemies, boss environmental strategies, beginner trials, earned progression and co-op authority. Ground changes in actual attack decisions, visible danger, avoidance and punish opportunities rather than recolors or blanket health inflation.


## [2026-10-20] Boss environmental mastery (U-BOSSES-20261020)
User: "And make all bosses much harder and reliant on stage environmental strategies to be beaten". Grounded plan: remove damage-through-armor and generic recovery bypasses; meaningful bounded damage windows after cart collisions, stone cover/nest approaches, pillar-caught thrusts, separated officers, cooling valves, reflected screens and exposed Hydra joints. The King opens only after the party blocks his actual beam with a pillar or jumps his ground wave. Require repeated successes, preserve readable wind-ups, host authority, party HP fractions, tutorials, saves and authored dialogue/audio. Verify no direct/DoT/pet/overpowered burst path skips mechanics; prove each fight can still finish with actual arena events and new openings after spent budgets.


## [2026-10-20] Full enemy attack animation pass (U-ENEMY-MOTION-20261020)
User: "Please improve all attack animations of bosses and mobs". Preserve existing colored attack effects and current damage geometry, warning times, boss arena counters, co-op authority, saves and difficulty. Inspect production render paths, correct semantic clip selection for real attack variants, improve anticipation/strike/follow-through/recovery and weapon contacts, and cover humanoids, beasts, floating/object enemies, procedural mimic and Hydra. Grounded finding: current CE, final King, officers and Fallen mostly fall back to generic clips despite distinct move IDs; per-move variants exist only for prison enemies and the Colossi. Current procedural mimic bypasses revised rig clips. Verify actual assets/rigs, phase continuity, cancelled attacks, live host/guest phase selection, preserved effects, finite poses and browser footage/samples. Cosmetic animation changes must not displace colliders or change hit timing.

## U-FIRST-HOUR-20261020 — approved readiness pass
Fresh-session performance, progression, combat readability and transitions authorized. Begin with Briar as benchmark; preserve trial difficulty, saves, voice text and effects. Status: partial — first-hour save/combat-clarity repairs implemented and verified in v2.340.0; uninterrupted Briar/Black Woods/boss route and extended hitch trace remain open. Evidence art-validation/first-hour-20261020/README.md; source requirements/USER_SOURCE_2026-10-20_FIRST_HOUR.md.

Continuation confirmed: USER_SOURCE_2026-10-20_UNINTERRUPTED_RUN.md explicitly requests completing the natural route now. Controlled fight fixtures do not satisfy this acceptance check.

U-FIRST-HOUR-20261020 continuation completed: v2.341.0 actual clean fresh Warrior/tutorial/lore/hub/Homefields/Black Woods/Brute/handlers/victory/hub/reload verified through native inputs. Scoped repairs and remaining performance/co-op/human-discovery limits: docs/art-validation/continuous-journey-20261020/README.md. No save/reward/combat/voice/layout changes.


## U-BRIAR-DISTRICT-20261020
Approved: substantial Homefields spatial rebuild with connected optional loops and purposeful combat; retain large landscape and good assets, protect working mill and current quests/recordings. Source requirements/USER_SOURCE_2026-10-20_BRIAR_DISTRICT.md. Acceptance: before/after geometry, native movement and adverse turns, reward/gate/save/co-op scope checks. Implementation pending verification.

U-BRIAR-DISTRICT-20261020 implementation: Homefields district built and technically verified in v2.342.213 staged route/quest observations plus native stair/camera samples, old-save fixture and13 suites. Human pacing/discovery review remains; Black Woods and other campaign layouts are not claimed rebuilt. See art-validation/briar-district-20261020/README.md.


## U-PERF-PARTY-20261021
User approves performance first, then co-op reliability while playtesting Briar. Measure native frame and CPU work near Orchard and Keep water; fix demonstrated bottlenecks while retaining visual detail, physics, saves, recordings, trials and recent district layout. Follow with adversarial transition/death/revive/chest/quest/hub checks. Separate isolated handlers and staged browser checks from real Internet co-op and subjective pacing. No paid audio or new layout work.


## U-NPC-LOOKS-20261021
Custom NPC skins approved. Grounded source and plan: requirements/USER_SOURCE_2026-10-21_NPC_APPEARANCES.md. Preserve base rigs, story, recordings, saves and interactions; explicit role-based outfits with bounded, bone-attached details and shared gallery/runtime factory. Implementation in progress.


## U-NPC-LOOKS-20261021 implemented — v2.344.0
48 named NPC appearances and16 escort variants now use explicit role-based palettes, fitted clothing/tools and face details. Shared gameplay/gallery factory; natural civilian faces, retained mentor masks, bone-attached props, merged batches and512px NPC maps. Special King/Orb models retained.11 suites,64 actual GLTF pose/resource checks and staged legacy100/1145 hub/Briar/Keep/return checks pass. Representative visual inspection, not every-angle clipping or Internet co-op certification. No story/voice/save-schema/balance/layout changes or paid generation. Evidence docs/art-validation/npc-outfits-20261021/.

NPC release verification correction: v2.344.1 uses an explicit hero3d.js?v=2344 HTML module src. An import-map remap does not rewrite a script src attribute; the first public fresh load received new code under the old entry URL, which was insufficient cache-busting for existing players. The dedicated gallery already imported the new module directly. Added a regression for the actual HTML entry and updated the local runtime profile generator. No actor/gameplay changes.


## U-LOOT-BANNER-20261021
User: The HUD card after receiving a chest item blocks too much of the screen. Move it near the top with margin and elongate it horizontally. Grounded plan: restyle only the settled BFChestReveal result as a shallow horizontal banner, retaining the item name/icon, rarity, comparison, equip requirement and bag/sale result. Keep reel/timing/audio/reward behavior. Fit the normal desktop center lane and use a compact portrait fallback below the identity HUD. Verify actual chest results and readable long/restricted gear before release.


## U-SETTINGS-COLLAPSED-20261021
User: When opening Settings, every dropdown should start closed; Controls & camera currently opens and makes the menu confusing. Grounded plan: remove the implicit first-section fallback and reset the remembered accordion only on explicit title/pause Settings entry. Keep the selected section open during in-menu setting changes and child-screen returns. Verify title and pause entry/re-entry, manual expand/collapse, and changing an option in a muted real browser.


## U-CLASS-RANK-SOUND-20261021
User: Keep the original player level-up sound; neither current class rank-up option is liked. Create a new distinct, triumphant class rank-up sound. Grounded plan: preserve both existing files, generate a short brass/percussion heroic class fanfare with ElevenLabs using the authorized account, level and check the audio, and make it the class rank default while retaining original player level-up. Preserve explicit settings choices as alternatives, expose the new cue for listening, and test reward routing, preload, simultaneous rewards and mute/volume behavior. Technical audio checks cannot certify subjective preference.


## U-NPC-VOICE-PLAYBACK-20261021
User: No custom NPC voices have been heard in dialogue; make the recorded voices play when talking. Grounded inspection: production manifest and MP3 return200;362/371 local lines still match exact wording/speaker. Live native Thomas media loads and reaches playing/ended. Hub landing never plays its greeting; recorded voice volume inherits effects volume (observed10%, Thomas source mean-25dB); no visible recorded-play status/replay and a failed initial attachment remains absent in cached books. Plan: retain text/cast/files, add independent NPC volume default85% with master mute respected; play existing hub greeting alongside immediate service choices; share safe playback with per-line late attachment/recovery, cancellation and visible replay/status. Test actual recorded media silently, normal/failed/blocked/loading/leave/rapid-next/co-op spectator paths; preserve story choices and saves. No paid generation.


## U-THOMAS-CHESS-APPROACH-20261021
User: After buying chess, separate Thomas quest conversation from chess by approach: bench side talks, opposite table side plays. Inspection: social-hub interaction preempts every hub/story target within135 units of (300,390). Thomas home is (300,350), with bench behind at z312; table is south of him. Plan: gate existing chess prompt to the half of the table away from Thomas, with a small8-unit center margin,110-unit reach and65-unit vertical tolerance. Leave ordinary NPC interaction, dialogue, chess matchmaking/watch/resume and saves intact. Verify purchased/unpurchased, both sides, boundary/elevation, real legacy-save browser interactions and co-op labels.

Follow-up browser evidence: after Leave table, room.tableGame still reserves Thomas merely because the former owner remains within170 units. npcPose therefore stays seated and both quest selectors suppress him even at the bench. Extend fix: explicit Leave table releases the physical Thomas reservation, pauses the retained private game and lets him walk home. The opponents lobby still reserves the table; watcher leave does not release the owner's game. Test preserved position/resume and co-op ownership.

Exit-path follow-up v2.349.1: Leave table also releases the owner's Thomas reservation after visiting Table & opponents (that lobby removes the view but deliberately retains table ownership). Release checks reserved game owner rather than the deleted view.397 room checks now include this case and spectator non-eviction. Other gameplay is unchanged.


## U-CHESS-UNRESTRICTED-PREMOVE-20261021
User: Permit any premove destination, even currently illegal, including captures; execute automatically only if legal when the player's turn arrives. Inspection: chess-premove.js currently filters by piece geometry, blocked rays/pawns and castling paths before storing. Both3D and flat click routes use this target list; drag invokes queue validation directly. Plan: accept all other board squares from an owned source while waiting, retain per-turn/round/seat guards and authoritative legal move validation at execution. Keep actual-turn moves strict. Avoid painting all63 destinations as legal; retain selected/purple queued highlights and concise queue explanation. Test captures/recaptures, blockers, arbitrary moves, special moves, cancellation/lifecycle, both boards/click/drag, and unchanged save/room behavior.


## U-OPENED-CHEST-CLEANUP-20261021
User: Some chest models look bugged after opening and do not disappear. Inspection: prop3d sync retains all chest actors regardless of opened; chest-art opens lid indefinitely. Authored campaign chests/coffers likewise retain shell; campaign-object3d overwrites item visibility each frame. Fallback draw also renders opened shell. Plan: shared per-actor visual exit after lid opening (0.9s open/hold,0.4s shrink), without changing shared materials or loot/claim data; hide preclaimed spawns immediately; apply to standard, authored and coin chest renderers; preserve non-chest supports and quest mechanisms. Suppress claimed fallback shells, retain local co-op claim semantics and guard full bags/mimics. Test all rarities, imported claims, shared templates/scales, scene cleanup, authored render ownership and real browser with legacy save. No new reward roll or save reset.


## U-BAG-SELL-BUTTON-20261021
User: Sell in the bag is too small; put it beside Equip, give it a different reasonable color, and show Sell plus gold amount. Inspection: current actions are a68px vertical column; Sell is unbordered10px text. Plan: paired equal-width44px-high actions below each item's details, existing gold Equip plus contrasting sage-green Sell with explicit localized G value and visible focus. Keep current entry-identity/sale/equip handlers unchanged. Verify real legacy-save bag layout at desktop and narrow widths plus one isolated sale receiving exactly the displayed value. No save or economy changes; no new unit tests for this presentation change.


## U-ABYSSAL-HEART-PRESENCE-20261021
User: Make the Abyssal Heart HUD larger and add custom void-like heartbeat SFX that clearly speeds up as shards get closer. Inspection: current44px icon,8px temperature, no sensor audio; low-HP heartbeat is unrelated existing loop. Plan: larger framed76px Heart with readable proximity/source text and synchronized double pulse, desktop alongside tracker/narrow fallback below. Generate one isolated void heartbeat with existing authorized ElevenLabs account (Starter103 credits observed; reserve cap64), retain original audio, trim/level a short beat and repeat it at2.35→0.7s by existing3D target distance, slightly stronger nearby. Personal-only audio via SFX bus/master mute, no teammate broadcast; stop/reset on menus/no target/death/hub/loading, one beat after transitions, no catch-up bursts. Keep saved/carried shard filters, sealed/quest targets and minimap guidance. Tests cover cadence, audio routing/cancellation, placement, legacy save and native decode silently. Technical audio checks cannot certify human taste.


## U-HUB-NPC-ACCESS-20261021
User: Standardize hub NPC shop/service and questline access; questlines cannot reliably be reached for all NPCs. Inspection: five shop NPCs use hub landing, but saved lore resumes directly, ready requests auto-bypass services, Thomas bypasses landing, and quest dialogue offers no path back to services. Only four authored hub requests currently exist (Beastkeeper, Thomas, Smith, Quartermaster); Stylist/Drillmaster have no authored return quests. Plan: consistent service/quests/lore landing on every fresh conversation, visible quest status including locked/completed/none, ready requests highlighted rather than forced, shop Back returns to that NPC, explicit return from quest dialogue to the same menu after authoritative close. Preserve exact voiced dialogue, quest unlocks/rewards, host choice ownership and save data. Refresh return cursors from authoritative persisted status only when opening a new idle hub quest, so old accepted lines cannot strand requests. Test all five services plus Thomas, offer/accept/reopen/turn-in/completed/locked, old lore cursors, shop-back and simulated co-op owner/listener transitions in a muted real browser. No new quests invented.


## U-IANS-BLADE-NAME-20261021
User: ??? Blade should say Ian's Blade. Inspection: iansBladeName hides the name until iansComplete; saved weapon names are not refreshed. Plan: always display Ian's Blade, normalize that relic's saved name in equipped/bag/banked copies; preserve acquisition, stats, forge costs and all save progress. Verify both completion states, an old named copy and real legacy-save shop.


## U-REAPER-WHIRLWIND-FINISHER-20261021
User: The third swing in Reaper's three-hit combo should be a whirlwind swing-around slice. Inspection: current third pose raises scythe then chops down; two-hand IK and sampled blade trail already share reaper-combo. Actual Rogue rig has a CharacterArmature root containing mesh and skeleton. Plan: replace only third pose with waist/chest-height outward two-hand hold and one complete cosmetic body turn; rotate shared grip/shaft/blade sampling with that turn so trail follows the actual blade. Restore armature exactly on interruption and keep player/camera yaw and combat damage/timing unchanged. Preserve first two strikes, charged throw and class aura. Update fallback, preview naming/cache versions. Verify continuous full-circle path, grip/restoration, all3skins idle/moving in real preview plus actual legacy-save attack/co-op packet; muted tests, no save changes.


## U-BLACK-WOODS-DOG-RESCUE-20261021
User: Dog rescue quest in Black Woods seems to have disappeared; fix it. Reproduced in actual isolated legacy-save game: with no hub acceptance, returnActive=[],0dogs,0rescue objects; accepting tracks makes2dogs and5objects appear. Beth's separate brother rescue remains built. Plan: keep existing two-dog route available/discoverable on first Black Woods visit until rescue ready/completed; inspecting tracks OR freeing either dog accepts the existing quest through host-authoritative world effects, with no requirement to read a clue or visit hub first. Refresh cached empty host field selection without removing the built route under a player after completion; guests use host selection. Clear0/2→1/2→return-to-Beastkeeper objective and concise accurate saved-progress notes. Preserve hub acceptance/turn-in/companion-shop unlock, done saves, other return quests, geometry and existing spoken lines. Verify fresh/accepted/partial/ready/done saves, either rescue order, duplicate/replayed events, eligibility and co-op authority, real dog models/physical route and hub turn-in. No save resets or new paid voice generation.


## U-CAMPAIGN-RESTRUCTURE-20261021
User: Continue the Briar-style planned level restructuring across all campaign levels: intentional/environmentally sensible routes, less dead space and engaging travel; make Rift Shards substantially harder to discover or reach. Preserve every main/side quest and hub NPC request. Preserve large scale, current high-detail reusable assets, colorful direction, earned saves, five stable shard IDs/region, story and co-op authority.
Inspection: geography adds broad continuous floor rectangles under authored route graphs; those create accessible unoccupied corners and shortcuts. Existing route modules already contain quest-specific bridges/lifts/escorts/canopy/hazards. Shard inventory mixes explicit quest rewards with exposed pickups. Plan before build: capture all16sections and current protected anchors; author a district/closure/return-route blueprint per section, retain existing mechanisms and quest coordinates, enclose verified purposeless space with plausible terrain or architecture, clarify distinct meaningful loops and preserve hazard gaps. Plan shard routes individually; retain quest-awarded shards and existing unlock flags, add demanding but class-independent approaches to exposed shards and improve natural concealment without pixel-hunting. No repeated button-order substitutes. Keep host/guest geometry deterministic regardless of personal progression. Verify actual traversal/access/closed-open gates/recovery, all existing quest/Hunt/return-request anchors and shard collectibility, old saves and shared packets; distinguish technical verification from human pacing/fun. Implement in reviewable coherent increments, do not label unchanged maps rebuilt.

Implementation: v2.357.0,16section district plans,38fitted structures/actual perimeter changes,9new shard climbs plus1concealed recess. Original quest/hunt/hub-return state and actors retained; native movement/save and1148focused+21related regression suites pass. Human pacing and live remote co-op require playtesting. See campaign-districts-20261021 evidence.


## U-CLASS-HEAD-FITTINGS-20261021
User: Added shapes over Paladin heads look weird/geometric; fix all Paladin tiers and affected Rogue-based models. Inspection: Paladin replacement deforms a sphere into a flat oversized face disk and hides the original skinned head; Reaper/Ninja use a flat polygon jaw plaque and Reaper adds a forehead blade. Plan: compare actual source heads and fitted gallery from front/side/rear, remove geometric face covers, restore a properly proportioned natural Paladin face while retaining source hair, preserve Rogue hoods and fitted body armor. Keep earned Paladin halos and class-specific auras, eye/mouth/brow customization, weapons and saved skin choices. Verify all affected classes/default/rank5/rank10 in idle/run/attacks plus restore/peer display paths; no stat or save changes.


## U-CAMPAIGN-ENCOUNTER-PLAYTHROUGH-20261021
User approved the proposed combat/quest-pacing pass for ALL campaign levels: purposeful guards/ambushes/elevated ranged positions, less empty travel, full quest progression with real combat and gates active, fresh-character and default-performance checks. Preserve main/side quests, hub requests, existing terrain scale and difficulty/progression decisions.
Inspection:2357 primarily changed terrain and exposed shard routes. Existing patrol/hunt systems replenish designated slots, source builders own finite objective guards, and existing journey QA often stuns foes/sets flags. Plan: capture current rosters/tags and routes across16halves; distinguish finite quest guards, repeatable hunt slots and ordinary enemies; author explicit encounter jobs/positions per area before changes; preserve protected actors/quest conditions and source combat stats. Use live collision/line-of-sight and limited simultaneous pressure, prevent encounters chasing across quest districts, and avoid extra permanent enemy/particle inflation. Drive actual dialogue/world-action/combat handlers with normal quest gates; record any debug setup separately, never describe staged flag/kill checks as a full playthrough. Evaluate default browser frame work in comparable active scenes and fix proven bottlenecks. Validate retries/saves and host/guest authority. No new story/voice recordings or save resets.


U-CAMPAIGN-ENCOUNTER implementation v2.359.0: all16halves /57 formations /136 authored jobs /27 checked relocations; same NPC/object anchors, enemy counts, quests and rewards. Same-floor sight wake, bounded physical returns without HP resets, living-party target/wake and host-owned sleep/return/specialist melee warnings. Scripted waves/escorts excluded. Real fresh-warrior Briar main quest, mill, guards, Woods signal and Brute completed with actual attacks/earned skills; normal death/retry verified, level3 banked and Hollow Pass unlocked. Native16scene placement checks and packet/handler co-op probes; four comparable high-quality foreground frame samples. Remaining14halves have native scene + existing quest regression checks, NOT full fresh-character playthroughs. Human fun, live remote co-op, low-end hardware and other viewpoints remain unverified. Evidence docs/art-validation/campaign-encounters-20261021/.

Campaign formations release verified: game41bf38df, Cloudflare112c9a1e success. All5 public changed resources match exact committed SHA256. Native deployment Briar:28 enemies/3 formations/4 moves, ready/no rejected/unmatched; tower:7 formations, y240 guard stays asleep below and wakes on its landing; no captured renderer errors. Native actual raider navigation returns to home and sleeps, legacy save/continue retains level4/rank4/gold1145/quest flags. Mirror97a5bb8b. The remaining14halves still need full fresh-character quest/combat playthroughs; do not erase that limit.


## 2026-10-22 - Faster, fuller repeatable hunt camps (U-HUNT-PACING-20261022)
User report: "I noticed spawn rates for grind questleo was way too slow. Ruined keep for example. Not only did they take too long to respawn but also only 2 of them at a time."
Grounded plan: existing NPC hunt camps have at most three slots and a 25-second per-slot refill; a player standing within 110 units blocks that slot. Increase NPC hunt camps to five supported, collision-clear, separated positions, with a six-second refill. Keep the nearby-player safety check, host authority, split-creature population cap, existing enemy types, quotas, payouts, quest prerequisites and save receipts. Apply only to repeatable campaign hunts; finite guards, story waves, bosses and trials retain their behavior. Verify actual supported camp populations across all 16 campaign sections and repeated Keep refills, alongside lifecycle and authority regressions. Native staged checks are not a full campaign playthrough or live two-client co-op test.


## 2026-10-22 - Faster repeatable hunt camps (2.360.0-hunt-reinforcements)
NPC grind camps now have five safely placed enemies (previously at most three) and refill each cleared spot after six seconds (previously 25). Existing close-player safety, host authority and split-slime ownership remain. All 16 native campaign camps have five supported, separated positions; staged Ruined Keep three-cycle kill/refill/real-turn-in/save-continue checks and the related source regression suites passed. Finite story guards, trials, rewards, quotas and save schemas unchanged. Evidence: docs/art-validation/hunt-pacing-20261022. Live two-client co-op and full campaign playthrough not claimed.

Published verification: 4b154bac / mirror 286d2730; Cloudflare dd7bf469 succeeded. All three changed public resources match committed SHA256 on deployment and production. Native deployed WebGL game is ready; both Keep halves have five supported camp slots and six-second configuration, with no console warnings/errors. Evidence: docs/art-validation/hunt-pacing-20261022/public-native.json and public-hashes.json.


## U-FARMING-BALANCE-20261022
User approved the proposed sustained-farming audit: solo/co-op pressure, mana/healing needs, gold/XP per minute, and clear repeatable hunt counts/turn-ins after the five-slot/six-second change.
Inspection and native baseline: all16 camps surveyed for actual rosters, HP, damage, payouts and NPC distance; staged level6/rank4 starter-class Keep fights use real input, charge releases, collision, AI, damage and mana. Mana already drains during sustained skill use, so do not increase costs or weaken enemies from bot outcomes. Reproduced actual guest story handler: hunt paid live gold100->360, but saved gold/checkpoint stayed100 while its paid receipt was already saved. This is a reward-loss window, not grounds for changing reward amounts.
Grounded implementation: save hunt gold and its claim before the XP handler commits earnings; apply the same ordering to legacy combat-task payouts. Persist changed current-hunt acceptance/count/round on received story packets immediately, with a bounded progress stamp to avoid disk writes for unchanged packets. Keep quota, rewards, six-second/five-enemy pacing, enemy stats, terrain, quests and save format. Verify all16 three-round lifecycles, duplicate/stale/unauthorized packets, guest payout/reload and no-repeat writes; record actual combat and economic measurement limits. Native staged combat is not human fun validation or a live two-client session.


U-FARMING-BALANCE implemented v2.361.0-hunt-reward-safety. Reproduced/fixed guest hunt gold being omitted from a save that already marked the reward paid. Hunt/legacy combat-task gold now commits with the claim and XP; changed guest hunt acceptance/count/round persists immediately, unchanged packets cause no hunt writes. Existing five-slot/six-second pacing, enemy stats, quotas and payouts retained after16camp reward survey, three staged starter Keep pilots and idle-pressure probe. TWO real same-machine PeerJS clients verified shared5/10/12counts,1.6HP refills, +260gold each saved immediately, one mirrored kill's XP/gold, and guest solo continuation. Staged diagnostic damage/clock changes are not normal co-op combat or remote-human fun validation.93focused checks plus related hunt/replay/mana/authority suites pass. Evidence docs/art-validation/farming-balance-20261022.

Published verification: game597a49eb / mirror85040631, Cloudflare88fbab72 succeeded. Both changed public resources match committed SHA256 on deployment and production. Native deployed guest handler immediately saves acceptance/count7, commits gold360 with its paid receipt, ignores duplicate packets without writes, and preserves gold/round1 through continue; no console warnings/errors. Public verification uses unique deployment origin, not primary player saves. Local real two-client PeerJS evidence and human/remote-combat limits remain in farming-balance-20261022/network.json.


## U-SKILL-IDENTITY-20261022
User: friend finds several Ninja and Ranger skills visually too similar; Mage, Stormcaller and Chronomancer are successful references. Audit and improve repetitive skills.
Inspected actual 136-skill catalog, shared action sampler, real IK adapter and explicit VFX cases. Ranger has three identical bow actions (including non-projectile Shadowstrike) and two pointing marks. Ninja repeats star shapes for barrage, piercing and mark, and smoke for two defenses. Bladedancer has four nearly identical parry poses. Other duplicates include Reaper sweeps, Necromancer raises, Monk palms and Skylancer dives.
Plan: distinguish physical anticipation, release and recovery plus effect silhouette, trajectory and cadence, starting with all eight Ranger and Ninja actions. Separate Bladedancer guards and the identified duplicate actions where semantics differ. Keep Mage, Stormcaller and Chronomancer compositions unchanged. Retain colored effects, weapons/skins, damage, timing of gameplay, targeting, class choices and saves. All offsets remain cosmetic and bounded. Preview real rigs idle/moving/front/side, low/high effects, cancellation and remote serialization; load a legacy save. Automated distinct hashes are regression checks only, not evidence of human-perceived uniqueness.


## 2026-10-22 - Skill identity refinement (2.362.0-skill-identities)
Audited all136 actions; revised31 poses and22 effect compositions across Ranger, Ninja, Bladedancer, Reaper, Necromancer, Paladin, Monk, Skylancer and Beastmaster. Distinct physical paths, projectile cadence and effect silhouettes replace the identified repetitions. Praised Mage, Stormcaller and Chronomancer preserved. Moving skill preview now uses Run. Native136-skill/5712-pose/816-effect/recovery checks,72 staged real casts (71 accepted, unchanged Smite correctly refunds against dummy), isolated old-save reload and eight regression suites pass. Combat numbers, skill choices, unlocks, presentation durations and saves unchanged. Visual sheets and limitations in docs/art-validation/skill-identity-20261022/review.md. No human fun or new live two-client validation claimed.


## U-ASCENSION-PILOT-20261022
User selected: Ascension-focused: rank 5 completes the outfit; rank 10 adds strong class-themed supernatural effects. Approved five-class pilot: Ninja, Necromancer, Warrior, Ranger, Mage. Earlier friend prompt specifies Ninja starts without headgear and earns it at rank5; Necromancer skull mask starts at rank5. Keep other12 classes intact until this subset is reviewed.
Inspected current catalog, bone-fitted wardrobe, preview, aura renderer and source Rogue rig. Current rank10 effects use four shared ribbon/sprite/point draws. Plan: finish fitted rank5 signatures for the five; replace their rank10 backplate motifs with distinct three-dimensional ascension features: scarlet shadow echoes (Ninja), soul apparitions (Necromancer), ancestral spectral standards (Warrior), living foliage mantle (Ranger), celestial orbit (Mage). Reuse existing garments and approved class colors; keep faces/weapons clear, natural Ranger hood, clean Mage halo, stable cosmetics IDs/rank gates/per-class selections, cosmetic-only stats, reduced motion, low-detail and bounded rendering costs. Ninja default removes the source hood safely with a fitted uncovered head; restore source geometry when changing tiers/classes and retain user face options. Verify actual rigs, animation, camera angles, cape compatibility, resource disposal, save/co-op appearance paths and native preview.

U-ASCENSION-PILOT-20261022 correction: No added noses. Remove the new Ninja nose; preserve the established simple face style across the pilot.


## 2026-10-22 - Five-class ascension pilot (2.363.0-class-ascension)
Implemented approved Ninja, Necromancer, Warrior, Ranger and Mage progression: completed rank5 outfits and distinct rank10 shadow-silk, ancestral souls, spectral standards, living foliage and celestial orbit. Ninja earns its hood at5 and has no added nose; source head/face edits restore on class changes and fresh peer/preview clones. Other12 classes, cosmetic IDs, ranks, palettes, gameplay and saves preserved. Three rank10 effect draws (two on low), reduced-motion support, equal-angle wardrobe comparison. All51 rigs/4080frames/204gates and eight suites pass; native five-class angles/motion/quality, real Stylist equip/save and staged peer-render paths checked. Human appeal and live network co-op remain unverified. Evidence docs/art-validation/ascension-pilot-20261022.


## Desktop dialogue and post-chest bag access — 2026-11-04

| ID | Decision | Requirement | Status |
|---|---|---|---|
| U-DESKTOP-AUDIO-LOOT-20261104 | A | Desktop browser NPC voices start promptly; retained chest rewards show a bag icon and B/Open bag cue in the existing result bubble; B defaults to bag, Q only cancel/back/exit. Rebound bag hints stay accurate. | Implemented 2.364.0; focused tests and native browser input/reward/audio-buffer checks passed. See art-validation/desktop-voice-loot-20261104 and requirements/USER_SOURCE_2026-11-04.md. |


| U-QUEST-SPEECH-20261104 | A | Restore Gus approved voice; separate concise NPC speech from boxed objectives and distinct gold/XP rewards for side quests and hunts. | Implemented 2.365.0; native UI and focused regressions passed. See art-validation/quest-dialogue-20261104. |


| U-LOOT-QUICK-EQUIP-20261104 | A | Beautiful immediate chest-result equip action using F/remapped lootEquip, preserving level/class locks and item conservation. | Implemented 2.366.0; focused transaction and native browser checks passed. See art-validation/quick-equip-20261104. |


| U-HUB-GREETING-FIRST-20261104 | A | Voiced hub NPC greeting before utility/options menus; clear Continue and preserved quest access. | Implemented 2.367.0; six-character native and focused regression checks passed. See art-validation/hub-greetings-20261104. |


| U-ENEMY-FACING-20261104 | A | Natural bounded enemy turning and committed attack/guard directions; viable flanking, including shield enemies and Abyss King. | First visible aim stays fixed through release. Authored guard recovery holds facing. Follow-up scope covers a short defensive brace after ordinary and Prison Shield Guard blocks and planting the Abyss King through standard recovery, his ward opening, and the summoned-guard phase. A brace cannot start a new attack, and melee and projectile warnings match their committed direction. Ordinary shield bearers stay planted through strike recovery before resuming pursuit. Guests mirror the Siege Knight's committed crush from the host. Shared melee, charge and ranged attacks respect an existing attack and its recovery before committing again. Blocked hits and encounter retreat preserve a shield bearer’s planted position through its commitment. Campaign guards finish their committed recovery before returning to patrol. Heavy shield bearers and the Abyss King pivot before pursuing a player behind them. Shared bosses in repeatable modes also plant through committed attacks and recovery and pivot before chasing a player behind them. After a committed rear pivot, heavy enemies plant briefly before tracking or advancing again. Patrol returns use the same bounded turn, and heavy guards turn toward their route before stepping. See continuity for verification. |

**Authored guard follow-up.** Frostfell, prison, and scripted campaign guards should pivot before pursuing a flank. Reward a close rear strike after the King's sweep once a pillar or wave counter has opened the ward in that phase. Keep the arena counter requirement and phase gates.

Heavy pursuit should wait for a forward step when a player moves far to the side, as well as when they move behind. Preserve the guard, attack and recovery holds and the existing arena counters.

**Facing follows the active combat target.** Scripted guards use the target their encounter actually chooses, including in co-op. A patrol return must yield to a committed strike and guard recovery. Continue to preserve the Abyss King’s arena counters and punish windows.

**Repeatable boss follow-up.** Facing, movement, and attack selection use the same living party target. The shared Marksman finishes its marked shot and recovery before turning or moving again. The shared Frost Sorcerer waits out a committed attack before blinking.

**Projectile-facing follow-up.** Resolve a directional guard against the side the projectile enters, including if its shooter moves around the target while the shot travels. Preserve attack ownership, King rear-hit distance and arena counters, and the host's authority over co-op damage.

**Recovery-facing follow-up.** Keep the King and shield enemies flankable and stop other authored bosses from tracking while recovering. A guard can hold its stance through small movements in front. Recovering Colossi and the Hollow Marksman reacquire after the recovery timer, and the Marble Colossus still lines its hammer up with a screen.

**Ordinary enemy follow-through.** Keep footwork and heading committed through the shared recovery window, then resume pursuit. A Blink Stalker finishes its current attack before warning for a blink and holds its heading until the warned teleport resolves. Preserve the campaign King’s arena counters and shield guard arcs.

**Heavy pivot anticipation.** A shield bearer or Abyss King briefly holds its heading when a target enters its rear quarter before beginning the existing bounded turn. The turn delay cancels when the target returns to the front. Keep existing committed attacks, shield arcs and arena counters.

**Committed rear pivots.** After the existing hesitation, heavy enemies turn toward one sampled heading in a step of up to 90 degrees. They stay planted and cannot start a new attack during that step. They reacquire the active target afterward.

**Pursuit follow-up.** During pursuit, heavy guards and the Abyss King reacquire a moving target at short intervals. Attacks and planted guards keep their committed direction and the existing boss counters still apply.

**Heavy footwork.** On open ground, heavy guards and the Abyss King take steps mostly in the direction they face. Keep existing attack and guard commitments, arena counters, and obstacle routes.

**Heavy obstacle routes.** When a campaign guard has to go around cover, make its body turn toward its route before stepping. Keep turning bounded and preserve the existing attack and defensive commitments.

**Heavy target selection and ramps.** Keep a heavy enemy focused on its current living opponent when another co-op player is only marginally closer. Let it switch when the other player closes substantially or the current target leaves the fight. Make the Frostfell Shield Officer turn toward the ramp waypoint before stepping onto it, then return to facing its opponent. Keep committed attacks, shield arcs and boss counters.

**Galewisp dives.** Hold the launch heading and descent height through the swoop. Keep cover and the warned melee strike functional. Guests follow the host's dive and attack state.

**Frostfell block follow-up.** The Shield Officer already holds its attack and recovery facing but can immediately turn after a frontal block in pursuit. Reuse the short shield brace for a frontal block while hunting, with a visible cue, the existing cooldown, and a host-mirrored stance. Preserve the recovery flank and shared attack slot, damage gates, and Abyss King counters.

**Wide-flank follow-up.** Give heavy enemies and the Abyss King the existing planted pivot when a player crosses just behind the shoulder. Check the resulting opening, pursuit afterward, committed attacks, navigation, and the arena counters.

**Shoulder openings.** Heavy enemies should plant at a close side flank, before the player has already reached their rear. Keep pursuit responsive in front and preserve committed attacks, guard stances and the King's arena counters.

**Shield edge timing.** A regular shield enemy should plant when a player crosses the actual edge of its frontal block. A hit from that side should get a short opening before pursuit resumes. Preserve scripted boss openings and navigation turns.

**Continuous close flanks.** A player circling on foot should be able to create a flank even when a heavy enemy's current facing keeps the player inside its frontal arc. Track the change in target bearing at close range, then plant the heavy enemy briefly on a sustained flank. Check the normal game loop against a continuous walk-speed orbit, followed by reacquisition, attack and shield recovery, and the King's existing arena counters.

**Abyss King flank at sweep distance.** Give a player moving on foot inside the King's normal stop distance a rear opening. Small range changes must not reset a close flank, and the King's attack, recovery, and ward counter commitments still apply.

**Abyss King sweep commitment.** The King should approach a distant player before committing to his close sweep. Once he winds up, keep the original direction through the hit and recovery. Preserve the pillar and jump counters.

### Shield Officer pursuit

Let players create a flank by circling the Shield Officer within its wave commitment range. Keep the existing recovery requirement for rear damage.

## U-2479 · Dec 27 · MAP, RIFT-02, equipment and HUD
See requirements/USER_SOURCE_2026-12-27-gear.md. Rename Springfall Abbey to Springfall, Hollow Pass to Hollow Canyon and Guild Seals to Supply Crates. Retain save keys and receipts. Improve the purple Rift Shard. Use the same weapon models for inventory portraits. Try optional current and maximum HP for boss and enemy bars. Regional classes are a discussion only. No new unlocks or balance changes.
Check a pre-change save, first-clear supplies, Healer collection, model coverage including the rapier and shortbow, numeric and unnumbered bars, group totals, settings persistence, desktop and narrow HUD. Branch fix/desktop-voice-loot-20261104 at 5f139e48. Verification pending.\n

U-2479 verified on main 00d1d97a. 31 focused suites passed. All 510 changed public files matched 2.479.0. Staged local and live checks passed with the previous 521-gold Mage, fire to ice swap, menu and saved HP settings, Supply Crates and garden, Springfall pickup, Brute, Officers and Hydra. First live boot timed out on the title. Entering the title normally and waiting for it to load resolved the test. This was a focused check, with no full playthrough. Additional regional classes remain proposals.

## U-2479B · Standalone Rift Shards
Oliver asked for no platform. Remove the shared decorative slab and five floor markers in drawRiftShardDiscovery. Retain the crystal, glow, pickup and level terrain. Check Springfall and a campaign pickup before and after collection. Source in USER_SOURCE_2026-12-27-gear.md. Branch fix/desktop-voice-loot-20261104.\n

U-2480 · 2026-12-27 · Approve bull Brute and full enemy and boss redesign with animation and lower-spec rendering. Preserve combat timings, collision, saves and player/NPC art. Source in USER_SOURCE_2026-12-27-gear.md. Plan to bake continuous bodies and accessories into shared skinned geometry with lighter meshes, drive motion from existing combat phases, cover special boss renderers, then verify the roster and compare crowded scenes in isolated browser contexts.

U-2480 verification · 2.480.0-wildshape · 54 baked rigs with 162 meshes and 578 clips, plus the three-headed procedural Hydra. The prior Mage save loaded in an isolated browser context. Assisted checks entered all eight main boss rooms, four side adventures and eight Crownfall previews, then launched Crownfall as the Brute. No browser errors in the Low run. Validated packed geometry, sampled each clip and ran 11 combat, facing, encounter and climb regression scripts. In an isolated 800×450 Low scene with 30 moving actors, 6 warm-up frames and 20 measured frames, draw calls changed from 431 to 31 including contact shadows, triangles from 245,764 to 83,632 and median time from 7.0 to 2.6 ms. Under 4× CPU throttling median time changed from 32.4 to 9.9 ms. This measures the enemy layer with forced GPU readback. Physical low-end hardware and a full campaign playthrough remain unverified. Local evidence in the 2026-12-11/ive workspace under work/cast2480 and output/Bladefall-Creatures.

U-2481 · 2026-12-27 · First play. Source in USER_SOURCE_2026-12-27-first-play.md. Improve interaction, clues, dialogue, the quest journal, directions, opening and hub instruction, bag, rewards and traversal. Restore the prior Mimic. Improve companions, pickups, healing pads and footsteps. Separate extra modes in Bellbridge, simplify level travel and rethink square layouts. Preserve saves, custom bindings, movement during guidance and progression. Check desktop and narrow controls, existing saves, reward timing and world access. Update the campaign blueprints before geography work.

U-2481 bag · Apply the level and class restrictions from U-2479E in a reviewable Equip best action. Prefer sustained basic attack and survival, show individual choices, retain normal stash and equip guards. Keep sales separate.

U-2481 verification · 2.481.0-firststeps · Isolated pre-change Mage save and assisted browser checks. Walked revised approach sections both ways in all 16 campaign areas, tested the vault shut and open and sampled reachable interaction positions at 141 story objects. Visited all seven regular side adventures and tested a pickup in each. Opened Hollow Canyon with one entry screen. Checked that inventory pauses the reveal until play resumes, that its reward appears once and that Equip best ignores an over-level item and a class mismatch. Checked two local co-op clients, desktop and narrow UI, 37 regression scripts and packed creature assets. This changes approach geometry and walkable slopes. A full room redesign, end-to-end playthrough, physical mobile and low-end testing remain open.

U-2482 · 2026-12-27 · Room geometry follow-up to U-2481. Preserve quest states, puzzle machinery, trial locks and boss staging. Recompose the footprints of all campaign and regular side rooms and change the routes through the side adventures. Capture updated floor maps, test the quest approaches and recover any blocked turns.

U-2482 verification · 2.482.0-crossings · Compared game captures of the old and new map atlas. Changed the footprints of 166 campaign and 63 side rooms. Kept the Castle Gates drain platform fixed. Corrected the winch landing and a road that stopped short of a concave shore. Recorded 16 entries, 19 objective branches, 20 transport trips and 52 side routes in an assisted walk with combat suppressed. Checked 11 trial graphs, 141 story-object reach samples, the 16 new approaches both ways, 38 regression scripts, and a local WebRTC session including rejoin. The closing checks do not establish campaign pacing or performance on physical low-end hardware.

U-2483 · 2026-12-27 · Oliver asked “Yeah go ahead and finish redesigning the encounters and boss arenas too, then do a full campaign playthrough with a fresh character and fix anything you find along the way.” The plan is to map and rebuild eight distinct boss battlegrounds, give the field groups and side guards different coordinated approaches, keep readable movement tells and existing progression, then run a new character through the campaign and verify fixes, saves and co-op separately.

U-2483 verification · 2.483.0-battlegrounds · Authored short maneuvers for 57 field groups and paired side guards, plus alternate routes and counters in eight campaign arenas. The assisted browser run started through new character creation at level 1 and reached victory at level 19 with all eight region flags and 3 checkpoint retries. The driver used game state, simulated controls, accelerated updates and skipped cinematics. Separate checks covered 18 arena paths, the gate wheel and six causeway crossings, all seven side guard sets, the previous save, two local WebRTC clients and 39 regression scripts. Fixed the shield officer's height and pursuit, the route to the Frostfell exit, a wall blocking the Fallen's west bay and missing castle flooring. First-time player pacing, other classes and public matchmaking remain unmeasured.

U-2484 · 2026-12-27 · Oliver asked “too many of the new enemies look likke strange mutations opf the same dog creature. need more variety. also a lot of the bossess still look really similar. i like tyhe realism look of the brute. carry that pattern across all enemies” Plan distinct anatomical surfaces, faces, stances and equipment for the combat cast, retaining the bull Brute as the reference. Check real renders, motion, existing saves and mesh budgets. Keep combat rules, pet models and unlocks intact.

U-2484 verification · 2.484.0-menagerie · Kept the reference bull and Thornboar, revised the other 52 baked combat models and the procedural Hydra. Beast, spirit and boss silhouettes now follow species, equipment and fighting roles. Show separate forms in the King encounter. Refreshed 50 journal portraits from the game rigs. Checked all 54 rigs and 578 clips in an isolated browser plus the Hydra, 55 offline entries, both royal models, a pre-change save and all eight campaign boss rooms at low and high settings with assisted placement. 41 regression scripts passed. Mesh budgets and a simulated crowd were checked. This was a visual test, without a new campaign clear or a physical low-end device benchmark.

U-2485 · 2026-12-27 · Oliver asked “these look way better. can you give all the companions the same treatment now too? make sure theres a lot more variety in their designs and how they move as well. The only thing is the Abyss King, is that he doesn't. The two versions of him don't match the lore of when he's half corrupted and then become this full corrupted. Um, you know, I mean, I guess there should be, like, three phases to his boss battle when he's— or no, no, no, I guess no, the lore is there's two phases, because before we get there, he dips half of himself in the hollow gate, and then halfway through, he jumps all the way in and then emerges stronger. So the second form should look, like, way wickedly stronger too, with the void energy.” Plan to sculpt ten distinct companions with individual movement, retain the same monarch across two fights and show him jumping through the Hollow Gate, gaining full corruption and emerging visibly stronger. Check the playable builds and an isolated save.

U-2485 verification · 2.485.0-bond · Ten individually sculpted companions with distinct movement and matching icons. Both King forms share a face, crown, robe and sword. The half-corrupted King jumps through the Hollow Gate between two fights, then returns fully infused. Verified an isolated earlier Mage save, companion portraits, travel, sitting and action poses, mount and utility cues, and the dialogue and transition into fight two on low and high with assisted game state. Checked room changes, 64 models at three detail levels, 47 regression scripts and the offline galleries. No full new campaign or physical low-end hardware test.

U-2486 · 2026-12-27 · Oliver asked “Also please add a test mode where I can jump into any level immediately from the title screen and change my character level and equipment and class and rank at will. And I should be able to jump into any level and any sub-level as well, and also the hub, or into any bonus level just from a menu, so I can, like, quick travel to test out new updates to levels and stuff.” Plan to add Test Mode beside the title actions, a return shortcut from play, a searchable menu drawn from ZONES, TRIALS, the hub and bonus routes, and an editable temporary character. Use real entry functions and equipment rules. Keep the session offline with saves isolated and test old-save integrity in a real browser.

U-2486 verification · 2.486.0-test · Test Mode launches from the title with a temporary solo hero. Search 70 destinations, change class, rank, level, equipment and companion, and use F6 or Pause to travel again. Tested the title, quick travel, in-place changes, exit and resume with an isolated earlier Mage save and a fresh browser context. Local assisted browser checks reached all 70 selections, tried 183 class and weapon pairings and found no changes to saved data. Fixed weapon rerolls, mouse capture while using the menu and blocked input during fast travel. Passed 86 regression scripts. These are entry and loadout checks, not full level completions or physical mobile testing.

U-2487 + U-2488 · 2026-12-28 · Source in USER_SOURCE_2026-12-28-living-world.md. Approved Living World sequence supersedes the compact island hub. Keep existing service, unlock, transit and save contracts. Plan and acceptance checks in order
1. Build a coastal city with inland exits and mountain backdrop. Measure playable area and check physical entrances.
2. Automatically guide the next road from arrival. Check all eight departures at the appropriate unlock.
3. Add moving residents and work scenes. Check paths, visibility and cost.
4. Show eight stages of restoration and respect purchased improvements.
5. Give each region distant terrain and measure low detail.
6. Add local weather and time with readable combat and motion controls.
7. Provide optional routes, secrets and rewards with repeat protection.
8. Stage a distinct playable event in each main chapter. Check progress, reload and completion.
P · Menu proposals for review. Compare direct services and visible quests, few clicks and full-screen fit with the existing pause structure. Verify a fresh campaign, old saves, push to main and check live.

U-2487 work log · 2.487.0-coast · Local implementation
1–2 · Built Bellbridge’s coast, neighborhoods, mountain range, far roads and wayfinding. Tested 238 geometry walks, 64 fully open and four early arrival pairs in assisted browser checks.
3–4 · Added residents, the Copper Kettle and eight stages of recovery. Purchased civic works still use the Supply Crate ledger.
5–6 · Added parallax ridges and local weather tied to city time. On Low, the sampled city camera changed from 478 calls and 703,212 triangles to 332 calls and 431,952. Spot checked all eight region entrances and reduced motion. Counts measure renderer workload only.
7–8 · Added the ninth bell mystery and eight optional chapter events. First fresh Mage run revealed that the descent competed with the forward route through Frostfell. Moved its entrance onto the side route and added explicit boarding for both rides. Restarted with optional activities separated from campaign progression.

U-2487 verification · 2.487.0-coast · Local browser, isolated prior Mage and fresh characters. Assisted runs from creation through all eight chapters, with simulated input, accelerated time and checkpoint retries. The first two clears finished at levels 19 and 21. Another run with a melee Frostbrand stalled at the King while the automated player waited out of range for a counter. Recovered deep falls on the Long Ascent and closed a gap by the Cooling Controls. Walked both edges after repair. Checked local WebRTC rejoin and boss state. Staged separate tests of all eight optional solo events and the bell clues with a forced side boss defeat. These do not measure unaided navigation, hardware performance or public matchmaking.

U-2488 review · The interactive preview at /3d/menu-preview.html uses sample data. Companion shop, My pets and Quests are peers. Settings shows one category at a time. Tested 13 states at six viewport sizes. Existing game menus stay in place for review. The current Beastkeeper, Trainer, Waystone and key bindings are priorities for conversion.

U-2489 · 2026-12-28 · See USER_SOURCE_2026-12-28-field-guide.md. Approved the eight proposed gameplay areas including Fractured World after the campaign. Supersedes preview-only menus.
1. Keep hub voice and co-op conversations. Give a service greeting one action, moving quest access into the service card. Mark available, accepted and ready requests. Use wide desktop settings and paged menus.
2. Expand Bellbridge ground and paths together, preserving gates, unlocks and service collision. Give residents daily activities.
3–6. Build on existing combat, optional encounter, legendary item and rig systems for impacts, roaming events, distinct equipment and character personality.
7. Use J and Pause for the field journal. Preserve custom bindings, clues, tracking, companions and achievements.
8. Add optional post-victory variations without resetting the campaign. Inspect real browser flows, prior saves and navigation before publication.
9. Keep Bellbridge buildings, roofs and turrets separate and terrain clear of the High Crescent landmark. Test the authored footprints across unlocks.

U-2489 verification · 2.489.0-harbor
- J and N plus Pause open the Journal. The three service providers with requests share a service and quests menu. Active, new and ready requests show a badge. Settings use a wide category rail.
- The Bellbridge plan now checks 251 footprints including awnings and tree canopies at full unlock. The High Crescent landmark and mountain skirt are separate. Both Frostfell exits transition.
- Tested a local assisted fresh Mage win across all eight chapters with checkpoint retries, isolated prior saves, 64 open-city routes, 238 staged paths, local WebRTC and desktop panels from 1280 × 720 to 1920 × 1080. Staged optional incident and boss attack checks are separate from the ordinary campaign. No unaided player, public matchmaking or full postgame run is claimed.

U-2490 · 2026-12-28 · Give Bellbridge room between buildings
- Oliver accepts longer walks for a less crowded city. See USER_SOURCE_2026-12-28-field-guide.md.
- Extend the approaches to Briar Town, Hollow Canyon and Ruined Keep. Break up the street walls, open views through the market and leave clear ground around the observatory. Check residential spacing, terrain and outer district navigation in addition to physical overlap.

U-2491 · 2026-12-28 · See USER_SOURCE_2026-12-28-siege.md
1–2. Author district architecture and dedicated merchant buildings against Bellbridge’s collision plan. Use a short entry transition and create only the visited interior. Keep existing service menus, return requests and co-op access.
3. Reflect campaign and restoration progress in the town and Briar.
4–5. Extend the existing hit and prop systems with directional reactions, finishing effects, breakage and random barrel gold.
6. Add an optional late-campaign Siege of Bellbridge with civilian protection, allies, restoration benefits and a commander.
7. Support skippable in-engine scenes with reduced-motion handling.
8. Benchmark representative scenes, then run an isolated fresh assisted campaign, fix issues, test older saves and publish to main.
- Delivered in 2.491.0-siege. Seven solo interiors share the city renderer and release their room art on exit. Co-op retains outdoor services. The optional solo Siege unlocks after Storm Coast. A first victory earns 180 gold and the watch standard.
- An isolated fresh level-one Mage reached win with all eight zone receipts at level 18, retrying once in Emberdeep and once against the Abyss King. This used accelerated simulation, scripted inputs, game state and navigation hooks. A first run exposed a stranded Frostfell officer. Both officer types now pass the reproduction at (121, -66).
- 40 targeted Node suites, 318 route checks, 64 gate pairs, seven room visits, a copied older character, solo Siege win and failure paths, and local two-client WebRTC checks passed. Public matchmaking and physical low-spec hardware were not tested.
- Run npm run ux:benchmark in harness, optionally with -- --high. For 40 measured frames per scene at a 1280 by 720 viewport on an RTX 4070, the Siege median was 7.0 ms low and 7.8 ms high. The 95th percentiles were 8.1 ms and 9.2 ms. These include a GPU readback and exclude animation-frame waiting.

U-2492 · 2026-12-28 · See USER_SOURCE_2026-12-28-fishing.md
- Use the south market ledge east of the central bridge. Share a wooden fishing seat between the hub artwork, interaction and hero pose. Add a bite and reel game, rod, line, float and fish, followed by a smiling catch close-up with rarity-based sound effects.
- Pay gold and fishing XP directly into the existing character save on landing. Use five rarity tiers, varied species and sizes, earned rod upgrades and bounded odds. Check against campaign earnings and test on an isolated older hero before release.
- 2.492.0-angler. Interact on Bellbridge Market's south quay east of the bridge to Challenge Court. Hold Interact or Space on a bite and release during pulls. The chair is always free. Earnings go straight to the character and do not use bag space or combat luck.
- 23 species, five rarity tiers and a level 30 cap. Rods upgrade automatically at 5, 12, 20 and 30. A seeded 500,000-roll check averaged 2.57 gold per catch for Willow and 10.05 for Suncrest. At 15 seconds per success this models 10 to 40 gold per minute. An older assisted route had 8,648 gold by the seventh return after 2,595 simulated seconds. This is a comparison, not a human earnings guarantee.
- 41 targeted Node suites passed. Isolated browser tests used a copied pre-change character and staged hub positions. Real-time keyboard reeling and pointer recast/exit passed. Also checked timed misses, a broken line, a forced legendary at the level 30 threshold, reload, wallet and records, low/high graphics, reduced motion and three cameras. Audio output muted. No player save or campaign progress required.

U-2493 · 2026-12-28 · See USER_SOURCE_2026-12-28-guidance.md
- Start the first playability pass with Thomas. The live 2.492.0 opening moved from walking to camera help without movement, then from interaction to camera help beside the beam. Preserve immediate control and the direct route for experienced players. Tie rescue prompts to the actual situation, clarify them after hesitation and retire them on success.
- The Journal hides control lists under Quests and cannot search individual bindings. Provide searchable controls, HUD and Bellbridge help with current bindings. Prioritize the next road and the optional tour on arrival. Check both paced and fast input, remapping, returning saves and trial behavior. Do not change combat, traversal or progression in this pass.
- 2.493.0-firstlight. Keep urgent hints tied to the current rescue step. A six-second pause clarifies the action. In shoulder and first-person views, looking away from every relevant target for 2.5 seconds can prompt one camera reminder. Basic play remains immediate. The searchable How to play tab in the Journal includes current bindings, combat, travel and the HUD. Closing it restores the previous mouse capture state. Bellbridge prioritizes the next road and an optional tour.
- 54 targeted Node suites passed. Disposable fresh Mage runs with keyboard and mouse covered a slow read, a fast rescue, backing away, both mouse capture states, dismissal and the two raiders. The fast run freed Thomas at 3.8 seconds of game time, matching the old build. The slow run still explained the beam at 34 seconds. A copied level 14 Mage retained progression and received no repeat introduction. Tested the reference at 1280×720, 1366×768 and 1920×1080.
- Assisted checks staged camera direction, a remapped key, Bellbridge arrival, the tour and a trial. Audio muted. No claim of first-time human comprehension, controller or touchscreen playtesting or a full campaign run in this pass.

U-2494 · 2026-12-29 · See USER_SOURCE_2026-12-29-walking.md
- Smooth visible walking surfaces and collision together. The previous grade builder only compares adjacent equal-sized treads along one axis. An isolated no-jump replay recorded a 16.53-unit drop off the croft, a 23-unit step at the canyon and a 32.88-unit rise onto the overlapping cave landing. Check supported approaches from both directions, including bends. Preserve jumps, moving objects, quest gates and the existing step limit.
- 2.494.0-footing. Main campaign landings and bends use clipped sloping surfaces over existing supporting floors, shared between the Three.js mesh and physics. Narrow hand-built stairs retain straight grades. Explicitly isolated shipwreck jumps and ice ledges. Preserved the step limit, quest walls, multi-storey Long Ascent, trial, hub, side and arena rules.
- 67 targeted Node suites passed. A fresh Mage walked out of the house, backed through the doorway and returned to the fight with real keyboard input and no airborne samples in the out-and-back. A copied level 14 Mage retained progression, gold and stash count. Inspected grade meshes and screenshots on low and high settings.
- Isolated 60 Hz assisted samples used staged starts, direction input and inactive enemies. Croft descent 16.53 to 1.19 units per tick, Hollow Canyon approach 23 to 1.18, Deep Ice Caves return 32.88 to 1.17. Checked one route in each of 16 areas both ways. Fifteen passed with no unwanted airtime. The vault in Long Ascent stopped the closed runs and allowed both directions after staging its unlock. All 100 center and offset walks through ten affected approaches passed. This is sampled traversal, not a full campaign clear.

U-2495 · 2026-12-29 · Follow-up to U-2494
- Live keyboard testing of the house descent caught the burning-rafter warning superimposed on the movement keys and escape lesson. Fold the active warning into the visible lesson, retain a standalone warning if hints are off, and retire it after leaving the affected stretch.
- 2.495.0-clearpath. The escape hint now carries the burning-rafter warning with the movement keys. With tutorial hints off the warning still appears on its own. Walking back inside clears the warning.
- 67 targeted suites passed. Two fresh isolated Mage runs on the local build with keyboard controls, one with guidance disabled, confirmed a single readable warning, working backtracking and the exit to combat, with no page errors.

U-2496 · 2026-12-29 · Enemy behavior. See USER_SOURCE_2026-12-28-guidance.md and USER_SOURCE_2026-12-29-walking.md.
- Oliver on the three proposed ideas, in order, post-defeat attack practice, shop weapon trials, then the Continue recap. “Definitely not number one. Definitely not number two. Number three maybe. So this is what I was worried about, is that you'd start having ideas that I think are actually detrimental to the game.” Respect both vetoes and leave the recap undecided. Nothing in these proposals is approved for implementation.
- Existing approved direction. “I like the idea of making the enemies more intelligent. And there should always be the type of enemy that just charges mindlessly at the player, trying to inflict as much damage as possible.”
- Reproduced on 777e7b57. In a six-second staged fight at the Hollow Canyon freight landing, the cliff spellcaster at 233 units from the player stopped behind cover. The same distance in the open produced a normal volley. The hunt code checks preferred range before it considers whether the caster can see the target. Briar hex casters walk straight up to obstacles instead.
- Plan. Let ordinary ranged hex and volley casters seek a short supported sideways route to a clear line during pursuit. Keep normal movement speed, cover protection, committed aim, wind-up, recovery, attack limits and host authority. Leave the initial lunging raiders, specialist enemies, bosses, area attacks, stats and rewards alone. Compare staged sight lines, opening input and the same unobstructed attack. No ground markers.
- Visual follow-up. In the staged shoulder view a volley appeared as three rows of floating white cubes, including a row beyond the solid crate. Reuse the batched hostile ribbons for the same casters. Accent the body as the existing wind-up builds. Draw only released attacks in world space, clip the volley to cover, and keep the normal fallback when the batch is unavailable. Verify current damage geometry against the prior build.
- 2.496.0-sightlines. Hex and volley casters now use the existing ground motor to step sideways while facing the player if a short supported route to a clear angle exists. Capped checks per caster, kept the attack clock and targeting. The hand light follows the wind-up. The Three.js batch draws the split strike up to cover and replaces the old hex cubes with wisps.
- Local muted browser checks at 60 Hz. At the freight landing the spellcaster went from standing behind a crate for six seconds to starting a visible wind-up after 130 frames. An open shot still hit on frame 63 after commitment. Stepping into cover during wind-up protected the player for that volley. Inspected low and high presets.
- Across 26 deliberately selected blocked starts with a viable angle in Briar Town, Hollow Canyon and the Ruined Keep, 12 previously reached wind-up in six seconds, now 26. No attempted wind-up through cover. Separate seeded comparisons found identical hit and obstacle decisions in 20,000 cases. 74 targeted Node suites passed. Verified the opening raiders with keyboard and mouse inputs on a fresh Mage and loaded a copied level 14 save. Staged encounters and automated inputs only.

U-2497 · 2026-12-29 · Approved equipment and reward clarity pass
- Relevant feedback from Oliver. “Also sometimes animations get cut off when getting new items from chests please fix. Also it reveles what you got above the echest before you see the lost animation  so that spoils it.” “The bag ui is still quite confusing and needs serious help”
- Reproduced on 855d095e. A fresh Mage cleared the two raiders and was placed at an existing common weapon chest. The gear lesson started underneath the reel. On equipping a Demon Eye Scepter the result still identified the old fire element as equipped. A separate auto-sell case said both ready to equip and auto-sold. The reveal reported higher raw DPS for a lower tier weapon without showing the campaign estimate used in the bag.
- Plan. Keep tutorial reading time separate from active chest presentations. Compare the new piece against the named previous piece or empty slot, using the bag estimate when available. Distinguish faster and slower attacks. Keep the actual disposition and available actions clear, including after a swap or automatic sale. Preserve the reveal timing, level and class gates, damage, rewards, saved inventory, player controls and drop rates.
- 2.497.0-firstfind. The opening lesson waits for a chest result. Show the bag's campaign estimate alongside the previous gear, base hit, attack time and field tier. Remove unusable shortcuts and contradictory auto-sale text. Preserve the original reward and equip flow.
- Two automated fresh Mage openings with keyboard and mouse through Thomas and both raiders. Staged travel to rolled weapon chests with nearby threats disabled. Paused the reel for over three seconds, resumed and equipped via F. In the other run both the chest and bag showed +53% for the Flameblade, then the bag Equip button changed the weapon.
- Reduced motion fixtures covered an empty helmet slot, auto-sale, a level lock and nine viewport sizes. A copied level 14 campaign retained seven clears, gold and bag count. All 89 selected Node suites passed after updating two older tests to use the current floor and tutorial interfaces. These are automated checks, not a new player study or a complete campaign run.

U-2498 · 2026-12-29 · Bellbridge directions and street traffic
- Scope. U-2487 and U-2488 in USER_SOURCE_2026-12-28-living-world.md, U-2490, U-2491 and the approved readability pass. Preserve all gates, progression, room geometry, interactions and route choices.
- Reproduced on e298e663 with a copied one-clear Mage. The first instruction says west past the mill, the map points northwest directly to the distant gate and the actual chevrons bend southwest behind the buildings. Pressing west met the guard tower at x = -432. Following the computed turns skipped nearly all the blue flags. Four decorative paths also cut into or brushed against the route board, a cottage and two gardens.
- Plan. Favor Windward Road on the way from the market. Make the first hint, minimap and street guidance agree on turns. Keep free movement, local shortcuts and the option to turn off arrows. Clear the four ambient walks, check a full cycle, approach the gate under player control, test other destinations, old saves, image quality and low-setting frame times.
- 2.498.0-windward. The welcome hint, road arrows, route board and minimap lead through the market to Windward Road. The unsigned southern shortcut remains available. Moved four street walks away from obstacles and gave passersby a consistent direction as they step aside. No new controls, progression or collision changes.
- From a copied level 3 Mage with one clear, automated keyboard movement on low and high graphics reached the single gate prompt. E opened the departure card and clicking Enter Level arrived in Hollow Canyon. A separate steering check following the arrow passed all five signed road sections, previously zero, at a cost of about 2.4 more seconds. A copied level 14 hero retained seven clears, gold and bag count.
- All 90 selected Node suites passed, including 318 existing approaches, the new Market route with extra fixtures, minimap rotation and a full guard patrol. A staged crossing sample at 20 Hz reduced the largest single movement from 81.4 to 8.0 units. This is automated evidence only. Keep first-time interpretation and performance on weaker hardware open.

U-2499 · 2026-12-29 · Campaign attack sounds
- Scope. Approved sound clarity work following U-2493 and U-2494. Preserve hits, deaths, player attacks, boss cues, voice lines, settings, network behavior, saves and combat timing. Reuse existing game effects.
- Reproduced on 6b10f7c1. A fresh Mage fighting the two farm raiders produced two sound requests on each of five wind-ups and three strikes. At 9.133 seconds both atk2 and enemywarn_grunt fired, then at 9.867 both ma_stomp and enemyrelease_grunt fired. Measured while muted.
- Plan. Give each scripted attack phase one owner with a ready fallback. Respect interrupted wind-ups, distance and the guest warning check. Place cues relative to the camera and reduce strike volume under active speech. Check the opening fight, audio routing and a copied save. Listening quality remains for human judgment.
- 2.499.0-clearcues. Serial-gated campaign attacks select one available cue per phase, with camera-relative positioning, bounded range and a softer release if speech is already playing. The wind-up stays at normal gain. Caster warnings originate at the caster and targeted bursts use the locked location. No new clips or changes to damage, movement or progression.
- Muted automated opening with a new Mage, using keys and clicks. Six wind-ups and four strikes produced ten requests, one per phase. All four releases came 733–734 ms after their wind-ups. A copied level 14 save kept its gold, clears and stash count. Eight isolated browser renders of four actual effects confirmed side, gain reduction during simulated speech and recovery. Listening quality remains unverified.
- 103 of 104 selected suites passed, including campaign and guest timing, audio, class casts, rank fanfare and campaign combat. The older test-guidance-sound-signatures fixture omits rewardSoundKey and failed identically against the previous release. Kept its historical assertions intact.

U-2500 · 2026-12-29 · Hollow Canyon, refuge to lookout
- Scope. U-2481, U-2493 and U-2494, the existing dialogue, route clarity and walkability requests. Preserve authored choices, story and voice, optional orders, co-op locks, difficulty, gaps, side trails, loot and save data.
- Reproduced on a33d7ac4 with a copied one-clear Mage. At 1260 × 735 the hunt panel pushed Caleb’s selected reply below the visible panel by 213 pixels. The second conversation page required 479 pixels of scrolling. The minimap pointed directly at the cart while the arrow followed the bends. During bridge lowering the arrow already pointed across the gap.
- Assisted no-jump steering along the live route calculation found a 42-unit upward snap onto the Wreck spur at x = -627 near the wagon, then 19 airborne samples. After the crossing the arrow aimed into a 550-unit rock column and movement stopped at x = -857.
- Plan. Show dialogue choices alongside optional quest facts on wide screens, keep the camera and controls usable, and align the map with the available route. In the Winding Cliffs plan separate the existing spur from the lower trail and put the column outside the lookout turn. Test both directions on foot, the optional deck, cart and moving bridge states, old saves, guest handling, navigation and actual game views. Keep subjective judgments open.
- Local camera check. Raising the spur cleared the step but pushed the overhead camera into the Mage’s hat. Route the high boards across the open inside of the bend instead. Keep the 88-unit crest and land on the wagon forecourt. Frame the speaker beside the hunt card, without overlapping faces.
- Follow-up during traversal. The refuge trader originally stood within nine units of Caleb and filled half his portrait. Move her to the opposite side of the refuge. Two other columns cut through the trestle, and the spur’s corner steps still lifted the player 31 units at once. Clear the trestle, make the two spans meet at a level landing and match the board pitch to the walking surface.
- A separate keyboard pass stopped at (-594,-2302), pressed against the supply stack despite following the marker. Keep the stack on the supported outside edge of the siding. Verify this with digital input as well as continuous steering.
- 2.500.0-cliffroad. The desktop conversation keeps Caleb’s main reply beside the optional hunt. Nell stands opposite him. The canyon pin and arrow share the same route and wait for the cart and bridge. The Wreck spur now meets on a level corner above two sloped board spans. The freight siding, trestle and bend into the lookout have clear walking lines.
- Local checks passed in 104 selected suites, including host and guest flags, restored crossing, pillar clearance and plank seams. Caleb’s initial panel fit six desktop sizes from 960 × 600 to 1920 × 1080. Also checked his next reply at 1260 × 735. A copied Mage followed the arrow with keyboard movement, a mouse reply and E through the cart and bridge to the lookout. Direct area entry, protection from damage and disabled attackers isolated walking. No jumps or airtime. Ten assisted 60 Hz walks covered five paths in both directions with no stops or airborne samples and at most four units of height change per step.
- Checked low and high gameplay views and a separate returning Mage copy. These are automated checks with muted sound. No two-client session, whole campaign completion or new-player judgment claimed.

U-2501 · 2026-12-30 · Lost Canyon, directions and dispatch visibility
- Approved U-2481, U-2493 and U-2494 route clarity and HUD readability. No changes to geometry, dialogue choices, saves, damage, prisoners, guards, locks, intended jumps or alarms.
- Reproduced on 448f0429. A copied Mage used WASD and E to reach Captain Ward, then clicked the question about work details. Following the rendered guide looped around z = -430 without reaching the desk. At 60 Hz the return path also reversed near (-530,-435). The generic road graph overwrote the authored waypoints. A New dispatch notice filled the center of the gate view. The previous bridge capture also showed it covering the player.
- With guards removed in a disposable local test, steering from the south cage toward the alarm pointed west into the bars. Following the north marker after a missed escort from the west rim led into the gap and recorded 90 airborne steps. A ground-level crossing from the south was also blocked by a scaffold step. The map used a different destination from the arrow.
- Plan. Honor Ward’s upper walk in both directions. Route the map and arrow together along existing yard lanes, keeping ground approaches distinct from the signal climb. Check retreat, escort, retry and safe return around the spine. Fit the existing dispatch in the free upper HUD space on desktop. Check walking, real keys and mouse, closed and opened gates, restored progress, guest state, desktop views and a pre-change save copy. Leave subjective judgment open.
- Following the corrected route with keyboard movement and mouse dialogue revealed a second issue. Leaving Ward’s instructions with Q, collecting the orders, then talking again offered “I'll check the desk” even with the papers in hand. Mark the existing orders choice for the story engine’s turn-in priority. Preserve the hostile route, dialogue, requirements and effects.
- The escort recovery test found another guidance error. After a staged retreat and return during the first wave, following the marker walked into the open north pen, aimed through the barred back wall and stalled at 86%. Guide around the pen, show where to regroup and preserve combat, health and timing. In the keyboard run the opening directions also appeared over Ward after the papers were already collected. Discard this outdated reminder.
- Checking the escort against the real movement routine exposed a separate collision absent from the floor tests. A solo cover rock at (810,-3445) pushes the player away within 60 units. Both escorted characters cross its footprint, one only 28 units from its center. Keep this cover on the same east ledge at (1050,-3650), outside the two escort tracks. Keep both waves, rock collision, projectile cover rules and co-op unchanged.
- The high graphics cage check showed an enemy’s breakable market stall right in front of the north lock. It hid the player and overlapped the prisoners’ first turn. Keep the existing breakable and its salvage rules. Place it as a small crate beside the bars rather than putting a canopy in the doorway.
- 2.501.0-yard. Directions now use the upper walk and navigable yard lanes. The desk turn-in uses Ward’s existing line even if the player left his instructions with Q. The minimap and arrow agree. The dispatch sits above the action on desktop. The escort marker routes around the open pen, with solo cover to the east of both prisoners. A small crate beside the bars replaces the breakable stall that obscured the doorway. A staged high-graphics approach used E on the north cage and confirmed the first wave and clear doorway.
- Local evidence. 107 selected suites passed, including the saved Ward conversation, guest guidance, hostile entry, six moving approaches to the north pen and a cover clearance check at 801 timestamps. Muted Chrome with a copied Mage, direct area entry, protection and controlled enemies. Automated WASD, Q, E and dialogue clicks reached Ward, the desk, Ward again, Ruth, the south cage and the scaffold foot. Nine assisted 60 Hz approaches stayed grounded. A separate staged loss, retry, retreat and rejoin reached both waves, shelter and the escape handle without a fall. The test removed pursuers to isolate navigation. A separate old Mage copy retained tracked progress.
- Focused validation only. No claim about human play, combat difficulty, a full playthrough, two connected clients or completing the intentional scaffold jumps by keyboard.

U-2502 · 2026-12-30 · Hollow Canyon, HUD clearance and Last Crossing
- Approved U-2481, U-2493 and U-2494. Address demonstrated sightline and navigation problems, then check the escape gate and Marksman. Preserve choices, quest state, camera control, cue timing, boss health, intended cover, jumps and save data. No new gameplay requested.
- Reproduced in a muted copy on 5bdb491d. The 1260 × 735 first north wave drew “Protect the prisoners” at x 924–1096 behind the map caption and Rift Shards. At high quality all six desktop checks had obscured text. At low quality the renderer also scaled CSS-pixel marker coordinates a second time, shrinking the caption to 66 percent and separating it from the pointer.
- At the south lock near (-687,-1944), most of a roof disappeared but its narrow ridge stayed in front of the Mage. Material batches had independent occlusion bounds and ignored thin segments.
- Plan. Use actual visible HUD panel bounds, independent of graphics quality, to contain the route label and pull a blocked arrow back along its direction. Preserve the current target, motion smoothing, close prompt, friend arrows and phone caption rule. Occlude static crafted roofs as whole models. Check the original views, other sizes, escape route, cover, camera modes and a pre-change save without altering the player’s files.
- After E at the cleared escape gate, the marker’s “Above” label was also behind the boss bar at all four sampled Marksman positions. One arrow overlapped during the glide. Include the boss HUD and name the off-screen Marksman on her marker. Check both perches and cover without changing combat.
- Follow-up at 960 × 600 and during the glide. A prisoner nameplate covered part of the instruction and a temporary message hid the moving arrow. Reserve the visible marker in existing nameplate placement and include active messages in clearance. Recheck both.
- 2.502.0-clearview. Shared objective marker layout with visible HUD bounds, nameplate clearance and consistent size at low and high graphics. Static crafted roof sections cut away together. No changes to progression, combat, floors or saves.
- 111 selected tests passed. Muted disposable browser checks after staging the earlier rescues used E at the cage and movement keys plus E from the shelter. The pointer and label cleared measured panels in 16 north rescue samples at two quality levels and four Marksman samples including an assisted relocation. Checked both side cameras at 1280 × 720, the south roof, Journal and a returning Mage. Assisted movement reached the west perch around the load, triggered cover response and landed the cable ride on the east perch. No unaided victory or full campaign claim.
- Separate follow-up. Walking through the arena found a 14-unit west and 15-unit east lip, uneven diagonal approach and a possible obstruction near the east switchback. Investigate the landings separately and preserve intentional obstacles and jumps.

U-2503 · 2026-12-30 · The Last Crossing, walkable slopes
- Follow-up to U-2494 and U-GEO-20261012 within approved movement work. No new feature, quest, difficulty or story decision.
- Baseline 54a288c5. In a disposable browser the first west and east treads changed height by 14 and 15 in one 60 Hz tick, both ways. The diagonal changed by almost 18 with three airborne samples. The direct lower line met the jump stone at (250,−1200) beside a raised deck. The upper switchback crosses a second stone, a guard slab and the high landing. These are not all steps.
- Update the arena atlas first. Test a line around the stones. Join only fixed walking decks and landings over existing support in this room, sharing the drawn surface with collision. Preserve deliberate jump stones, upper and lower routes, moving loads, cover, supports, cable, encounter and exit locks. Do not change global step height.
- Check outward and return walks and side approaches without jumping, replay keyboard travel, inspect both quality levels, protect the gap, verify gate and encounter progression, a returning save and relevant party behavior. Separate staged and assisted coverage from unassisted play.
- The lower approach actually pinches the player between the 65-high optional stone and the overhead slab. Walking around the south edge led into open air. The final turn also ended 45.7 units below its landing on the first graded pass. Give the existing lower path a small skirt on the outside of the stone and spread the last climb over more of the existing turn. Preserve the five jump pads, two nests, cover and moving quarry geometry. Match grade and tread finishes to avoid alternating bands across a single incline.
- Recorded the Mage passing through one decorative pillar at (410,−1720) on the shared high deck. Omit the freestanding trim post in this connection. It has no collider or cover function. Keep the structural supports and functional cover unchanged.
- The side approach to the path beneath the east perch dropped the player off the high trail for 14 ticks. Join its existing fork with a mid-height landing over the rear trail and check the return to the same height. Preserve the shard underneath, the high exit above it and the unsupported gaps.
- 2.503.0-crossing. Fixed approaches now use clipped wood grades shared by drawing and physics. Grading is limited to fixed arena walks and their landings. Kept the action gates, high cable, five jump pads, quarry, rear trail and shard level separate. Updated the Hollow Marksman field map from captured geometry and walking heights.
- Local checks passed. 113 targeted scripts including quarry host and guest behavior. Disposable browser simulations at 60 Hz completed 34 two-way and offset walks with zero airborne ticks or blocked segments. Peak vertical change was 1.58 on center routes and 2.97 or less including offsets. W and S climbed and returned on both outer paths and the rear approach with no airborne samples at the staged starts. Inspected both graphics settings. A returning level 14 Mage retained level, class, gold, stash count, progress and tutorial flags.
- Staged prior quests and used keyboard input through the escape gate. Simulated travel, cover and the cable with protection, a staged health threshold and assisted damage. Two remaining guards held the exit shut after the boss fell. Defeating them opened the upper exit. The clear screen unlocked Ruined Keep and a mouse click returned to Bellbridge. No claim of an unassisted victory, networked playthrough, full campaign or human playtest.

U-2504 · 2026-12-30 · Ruined Keep, outer court to the breach
- Follow-up to U-2481, U-2493, U-2494 and U-GEO-20261012 within approved movement and campaign clarity work. No additional mechanic, story change, save change or new unlock.
- On 45b24c4c the service stairs shift height by up to 15 and 17 units per tick. Guidance points below the climb and asks for arrow guards at the winch. Following the bell marker from there walks off the parapet. The east route also doubles back through the arrival path.
- Plan the court and kitchen route on the field map, match both timber flights to continuous walking surfaces, guide the player onto and off the parapet and check the east route in both directions. Preserve the ram, the gated passage, falls outside the path and all three choices. Test on disposable characters and retain an old save check.
- In the verified high-detail view the extra catapult at (-600,-445) hides the kitchen doorway. The inner planks also retract the overhead camera to 15% of its intended reach. Keep the other catapult, clear the doorway, lift the overhead view over the rising deck, and keep the winch out of the walking line. Grant’s non-spoken Journal note should distinguish the east route from the other routes on Nell’s plan.
- At the end of the assisted breach the westward marker advertised the east wheel, then changed to the jail key after 248 horizontal units on the same path. Keep the central and western approach on the key and guide the eastern approach to the stairs. Test both. No lock or reward changes.
- The ram test also stopped at (6,-719). After the gate opened, the bell marker led into the solid cart. Route around its actual footprint and retain collision. Verify an uninterrupted walk after the push.
- The optional wheel route reached its destination, but the marker swapped back and forth across an overlapping battlement and climbed 29.69 units in one tick. The approach survey found an existing line around the tower with a 4.27-unit peak. Use its bends for guidance and keep the workshop wall intact.
- 2.504.0-breach. Local verification used disposable, muted browser profiles. Held A, W and D across the court, up to the parapet and across to the winch. E opened the gate and rang the bell. Assisted guidance reached the bell by all three routes, took the jail key through to the Dungeons and reached the wheel on a separate staged run. The wheel approach dropped from 29.69 to 4.27 maximum height change at 60 simulation ticks per second.
- Both kitchen flights stayed grounded in both directions at 24, 30, 60 and 144 Hz simulated input. At 60 Hz the largest one-tick rises or drops fell from 15 and 17 to 3.66 and 3.28. The overhead camera retained full reach at 13 points on the inner descent. Checked a prior character separately. Protected hero, staged starts, simulated movement and scripted guard and wave clears limit these results to traversal and state changes. No claim of unassisted combat, multiplayer or human readability.

U-2505 · 2026-12-30 · Ruined Keep, the Dungeon entrance and prisoner lift
- Follow-up to the authorized Dungeons finishing pass (2026-10-14), U-2442, U-2481, U-2493 and U-2494. Preserve optional clues, guard and alarm requirements, winch operation in either direction, the lower works, co-op ownership, chapter rewards and saves. Only correct demonstrated feedback and route problems.
- On 2834de9a a real-time W crossing with the exit staged open displayed “Reach Grant” in The Dungeons for three seconds before the clear notice. The first west turn led east. After the door opened the HUD repeated the west-cell clue and the door card still asked for a push after everyone was free. The first displayed grip prompt at (22,-2435) dropped the winch immediately. While winding the navigation arrow said to release.
- Scope arrival directions to their visit and retire resolved directions without dropping rewards. Keep the west marker on the reachable side of the corner. Align HUD, transient cards and lift directions with the actual state and the prompt with the handle’s working reach. No geometry or new mechanics. Verify the transition, the cell route and the first offered grip with real input plus assisted travel, a mistake and retry, gate checks, both winding directions, legacy data and production behavior.
- The upper landing check followed Release hall into the larder cover at (-357,-3579) and stalled. The final hall target also sits before the release gate. Find a grounded line past cover, respect the reserve lock and make the marker reach the actual exit. Preserve both shelters and verify both sides of the gate.
- 2.505.0-cellblock. Bound first-visit directions to the current expedition, kept the area-clear result, corrected the west turn and shelf approach, retired finished door hints, and matched grip availability to the existing winch envelope. No map, reward, alarm or difficulty changes.
- Local muted QA reached The Fallen from a staged Broken Walls exit. W crossed the threshold, W and S covered the descent in both directions, and E operated the door, lock and lift. The linked route used assisted movement and scripted cell guard clears. Tested skipping both clues, stepping away and regripping, winding each direction by simulated movement, the locked reserve gate and 12 upper approaches. Checked an older character. No human or live multiplayer claim.
- 126 targeted scripts passed including rank fanfare, story, ownership and the new guidance test. A separate legacy sound fixture failed on both 2834de9a and this change because it isolates rewardSound without rewardSoundKey. Its code and game audio are unchanged.

U-2506 · 2026-12-30 · The Fallen, pursuit and overhead visibility
- BOSS-04, U-2481, U-2483, U-2493 and U-2496. Preserve the compact solo duel, the existing four solid pillars, wind-ups and locked aim, stagger and recovery times, parry, class balance, rewards, saves and host authority. No new mechanic, floor warning or map edit.
- In 69e8bdaa a level 4 Mage holding W until activation could not see the first thrust wind-up under the boss health panel. Standing still took 111 HP on that strike. A staged, active duel at (-343,400) got eight strikes, six with zero travel, without the champion ever reaching the player. The west alcove (-783,190) also trapped him at an invisible boundary at x=-490 while the floor continued west. Both had a full stagger loop without needing to move.
- Keep the first successful bait into a pillar and the full opening it earns. After a collision give him a walkable approach around cover before committing again. Respect the real side openings on pursuit, thrust and damage checks. Keep the overhead wind-up and recovery in the playable screen area, preserving manual camera modes. Compare the same staged positions, controls, strikes in the open, cover, approach from both sides, old character data and the exit to Bellbridge and Frostfell. Separate assisted checks from normal input and human judgment.
- In the matched cover views the stone beam hid the Mage from the hat down, and the old four isolated trim kits were still at (±220, -230/220), up to 129 units off the actual pillars. Attach the trim to the solid pillars and their visibility groups, fit the lintel to the supporting end walls and keep side props inside the hall. A fast clear also left the entry advice ahead of the existing north clue. Retire only its HUD notice, retaining the Journal discovery. No change to collision or story content.
- 2.506.0-release-hall. Host pursuit now uses bounded routes to clear obstructions after a caught thrust or on a distant approach. Doorways use the actual walls. The overhead view tracks the two fighters, trim belongs to the real pillars and the entry advice leaves the HUD on victory. No changes to damage, stats, timing, loot or saves.
- In 904 stationary simulations at 60 Hz the number of targets untouched after 35 seconds fell from 51 to zero. Tested both alcoves and pillar protection at four rates. The replay test now supplies the missing ally dependency and checks both current travel calls. All 131 selected scripts passed after that fixture correction.
- Muted, disposable browser checks. W approached the first attack and D avoided it without a hit. Checked the opening warning, cover, both camera alternatives, prior save, the north clue and the unlocked high lift. Assisted level 4 Mage input and skill use beat the boss on both existing gear and a separate tier 3 purchase. Earlier rooms staged, no boss health or player invulnerability edits in these fights. No human skill estimate or live multiplayer claim.

U-2507 · 2026-12-30 · Snowbound Peaks, approach to the cornice
- Continue the approved browser campaign movement, camera and guidance work in Frostfell under the existing Snowbound plan. No new mechanics or layout change.
- On 2.506.0 a Mage following the arrow walked to the coil but stepped up 10 units at Trail Shelter and 27 at Snow Bowl. W reproduced the latter and S briefly left the ground. The narrow slices that define both room edges are excluded from the connected snow grade. The western instruction starts east, the compass briefly doubles back above the bridge, the repaired winch still asks for a coil and its hidden roof pulls in the camera.
- Cover those landing edges with the same graded geometry and floor sampling. Check the overhead view beneath the shelter, keep the roof playable, match the tracker and arrow to the next stretch and retire spent guidance without erasing notes. Check both directions, the unrepaired gap, repair, the turn toward the cornice, mandatory jumps and a returning save. Preserve hazard, encounter and reward rules.
- Following the same guidance past the six jumps exposed a second sightline failure. At the cave the anchor shelf hides the character and its sign still asks for the anchor. Continue the existing camera and guidance fix through the actual cave exit. Verify a clear route and the transition to Deep Ice Caves, with the anchor still required.
- 2.507.0-snowbound. Joined the two tapered snow landings. The arrow uses distance on the ground at the bend and points past the lip to descend. The tracker follows the crossing, summit and cave. Spent guidance clears and discovered notes stay in the Journal.
- Kept the shelter roof, final shelf and survey props out of the overhead sightline. The scene now receives the existing snow slide state and clock. Moved decorative skyline peaks back after a camera ray confirmed one intersected the player at the exit. Framed the walk-through cave opening. No changes to saves, map routes, jump requirements or combat.
- Muted disposable browser checks. W and S at Snow Bowl stayed grounded, with sampled height changes under 1.2 instead of a 27-unit rise. Assisted Mage guidance reached the coil and summit and retraced the walks. Tested E, six jump inputs, the locked cave, release, drop, exit and arrival in Deep Ice Caves. Checked a returning character. 136 selected scripts passed after guarding an empty preview. Focused checks reran after the final snow cutaway. Combat protected during traversal. No human difficulty or multiplayer claim.

U-2508 · 2026-12-30 · Deep Ice Caves, Ellis and the waterworks
- Continue the authorized browser campaign guidance and visibility work. Preserve STORY-18, the existing guard encounter, optional reading, fill/freeze/drain crossing, overflow reset, jump, side rescue, meltwater chute and rewards.
- On 2.507.0 the arrow from the pack sent the Mage back through the laboratory and stopped at its own slope marker. Routing directly to the pump instead cut through a hoist and over the missing corner of the bank. The release card stayed ahead of the controls and the freeze wheel hung at bank height above its moving float. Collecting the pack first also set the lead flag and let the exit open with all three guards still alive, while the tracker asked to release Ellis.
- Use the existing road graph and approach across the dry bank. Align the tracker and compass with the rescue, preserve the agreed rescue requirement at the exit and respect prior cleared saves. Keep early collection, early waterworks operation and optional conversations. Clear stale guidance without removing journal entries. Seat the freeze valve on the float. Test normal and alternate orders, overfill and recovery, an ordinary jump, guard and exit states, shared state and earlier saves. No new mechanics, map redesign or combat tuning.
- 2.508.0-waterworks. Replaced the fixed slope target with the route along the lower tunnel. The pump approach avoids the missing bank. The compass waits until a standing jump can land on the float. The freeze wheel and pipe follow its actual height. Finishing the crossing connects both banks for return guidance.
- The tracker follows guard counts, rescue and water controls. Early exploration keeps the pack and bridge, and the exit waits for Ellis. Cleared checkpoints keep their exit. Retired outdated prompts and kept journal entries. No changes to movement physics, combat, rewards or save format.
- Passed 137 selected scripts and 15 focused retests after the exit wording and card cleanup. Muted disposable browser checks covered Test Mode, a returning profile, the lab dialogue, both the trail and chute to the pumps, overflow reset, safety return, W plus Space to land on the float, freeze and drain, early collection with guards still alive and travel into the officer arena. Assisted navigation with protected combat and staged guard defeats. Shared guard checks used fixtures, without a networked session.

U-2509 · 2026-12-30 · Hollowed Officers, Frostfell
- Continue the approved campaign movement and readability work, BOSS-04. Keep the cavern layout, all three roles, attack timing, elevation checks, shortcuts, lower gate, rewards, saves and other modes. No new mechanics or changes to the authored footprint.
- On 2.508.0, bidirectional no-jump checks found height pops up to 22 on the central approach and ridge and over 42 on the direct crossing from the entrance. The return from the east put the Mage airborne for 30 ticks. Officer support still used raw slab heights. The marker said only Above for a distant sorcerer while the combat HUD focused the shield. Killing the sorcerer first changed the arrow to generic guards. The exit text named Emberdeep but the actual trip went to Bellbridge.
- Join the existing ice treads on every exposed approach, keeping high shelves separate from the ice underneath. Use the same surfaces for rendering, feet, officer movement and attack origins. Keep the compass on the living officer identified by the existing combat focus. Check surviving targets, the locked exit, both elevation routes out and the handoff to Bellbridge. Exercise the six walks and two diagonal approaches both ways, stationary pursuit, a returning save and live travel. Assisted combat is not a difficulty test.
- Follow-up from the locked and open lower gate checks. The overhead camera zooms into the Mage underneath the officer platform. Coordinate its existing cutaway with the camera and the rendered incline, retaining the upper gate and first-person collision.
- 2.509.0-officers. Joined the overlapping arena treads, matched their finish and made player and officer supports use the same ramp faces. Prevented step-up from selecting a slope below the current floor. Kept the upper and lower exits, with an overhead cutaway for the lower passage.
- The compass shares the team HUD focus and labels living officers. The tactic display reads the basic attack target when available and uses facing beyond reach. Corrected stale guard calls, the count while officers are stunned and a crossed-out return instruction. No changes to weapon targeting, attack timing, progression, authored map layout or save schema.
- All 138 selected scripts passed after a shield hint correction. In an isolated muted browser, 16 assisted walks stayed grounded and matched officer support. Real W and S checks on the center ramp reduced the largest sampled rise from over 22 units to under 3. Checked focus in all three cameras, the two exit elevations and a prior profile. An invulnerable Mage used the normal attacks and skills against all three officers, earned a single boss credit and reached Bellbridge with Emberdeep unlocked. Other order tests staged deaths. No claim about human difficulty or live co-op.

U-2510 · 2026-12-30 · Emberdeep, Iron Halls
- U-2481, U-2493, U-2494, STORY-18 and the authorized campaign playthrough. Follow the freight train from Bellbridge. Preserve the guards, worker rescue, optional whistle, crane, machine plate, side work, moving hammer, molten streams, lock order and existing rewards. No new mechanic or layout.
- On 2.509.0 the first visit still mentioned a nightmare, the workers stood in molten iron, the guard task survived the last kill and the handles and cart brake sat below their ramps. The western siding gave the walking Mage an 11-unit pop. The visible sled collider left a block behind as it moved. After a hammer setback and a successful push with W, the arrow pointed straight through the jammed sled and the character stayed wedged there for the entire stall check.
- Align the crew and controls with safe, existing footing. Join the siding apron. Show the moving sled instead of its static collider. Coordinate the tracker, current rescue, contact with the sled and a walk around it to the Great Furnace. Check early repair, missed timing and recovery, each entrance, a returning save and the live route. No dialogue recordings, combat values, hazard timing or save changes.
- 2.510.0-ironworks. The tracker now counts station guards and prioritizes rescue after an early cart repair. Removed stale task cards and a retired nightmare reference. Moved the crew clear of hot iron, lined up the tools and brake with their landings and kept the vents and moving sled visible without solid-looking duplicate blocks. Joined the siding to the stores approach. Guide the player past either side of the stopped drive and across the cart bridge.
- All 144 selected local checks passed. Muted browser tests covered Bellbridge travel, a tier 5 upgrade, Test Mode, both approaches past the drive, the crane before and after rescue, guard and sled locks, keyboard A/D over the siding, a real W push with knockback and recovery and arrival at Foreman Pike. Checked a separate returning save. Movement and guard defeats were assisted, with no live party or difficulty assessment.

U-2511 · 2026-12-30 · Emberdeep, the Great Furnace
- U-2481, U-2493, U-2494 and the approved campaign playthrough. Keep Pike and Martin's current options and compatibility with earlier choices. Preserve the gate, bell prerequisites, escort timing and waves, retry, cooling pressure, intended gaps, side routes and rewards. No new mechanic or layout.
- On 2.510.0 all three diverted guards shared one location and both patrols appeared in the same spot by the brake. The return to the work bell dropped 14.6 units in one frame. The outside worker crossed empty space on 65 samples of the bend. The HUD told the player to ring a locked bell, Pike's note stayed up through cooling and after 22 seconds the arrow pointed at a worker even with six pursuers left. A cleared legacy gate still asked for guards.
- Fit actors and controls to the existing decks, join the brake return over its landing and keep the escort on the walkway. Align hints, notices and the final pursuit marker with the current rescue and cooling stage. Check the current and earlier states, a failed escort and retry, leaving and returning to the pedal, title travel and a returning save.
- Follow-up on the same route. The Smelter switchback into the cooling room still used flat treads. It produced a 35-unit step up into the office landing, 29 changes over four units descending and an invisible four-unit edge under the diagram. Pitch its existing boards to meet both landings, preserving the footprint and all other paths. Test both directions.
- 2.511.0-furnace. Separate the redirected patrols, align Martin and the passage lever with their decks, and take the workers around the open corner. The marker follows the last attackers once the workers arrive. Retire stale gate and bell tasks, show when to return to the cooling pedal and move the pipe and direction arrow out of the player's view while defending it. Grade the chain return over its landing and match the Smelter boards to the office and pump room.
- All 145 selected local checks passed. Isolated muted browser checks covered Pike, the working brake, an earlier gate and rescue state, retry, last-wave pursuit, leaving and returning to cool the bridge, the office approach and both directions of the switchback. Steering, character protection and enemy defeats were assisted. No unassisted balance, listening or live multiplayer claim.

U-2512 · 2026-12-30 · Emberdeep, command office to the last conveyor
- Approved campaign playthrough and U-2481, U-2493, U-2494. Preserve NPC lines, choices, both physical jumps and their catch floor, optional side routes, party authority, the 18-second defense, rewards and the Colossus handoff. No new layout or gameplay system.
- Reproduced on 2.511.0. Returning with the writings reopened Martin's instructions to rescue workers already safe. The marker then aimed straight from the break room to the exit, labeled Above, and stalled at the edge. The page note remained on screen asking to speak to Martin. The cooled bridge gave four 10-unit steps and a 20-unit step after the second jump. A missed jump pulled the camera into the Mage. Breaking the horn left the tracker and pop-up asking for another order. Retreat paused the clock without explaining how to resume.
- Use the existing turn-in handling and the actual walk network to reach the cooling controls. Shape the tops and visible plates within the original bridge strips, mark both jump edges, protect the camera during recovery and keep the fall and timing rules intact. Make the office lock, active defense, used controls and retreat legible. Test missing either jump, returning to the belt, both choices or neither, older save, title travel and the transition to the Colossus.
- Follow-up on the same route. Walking straight down the visible belt just left of center at x=-20 dropped through it. The other two left lanes rose 34 units in a step. Fit collision to the existing belt and its solid approach. Inspecting the guarded pages left a warning on screen after taking them. Clear it as soon as the office is safe.
- 2.512.0-junction. Count office guards and offer the pages to Martin immediately on return. Follow the walk network to the bridge. Pitch and stripe the plates while keeping both gaps, clear the recovery camera and support the visible conveyor. Show defense time, optional controls and when to return.
- 145 selected Node checks passed. Muted browser tests covered a protected Mage from Pike through the Colossus entrance, both misses and retries, keyboard jumps and all three defense choices. Movement and combat were assisted. Across 15 simulated frame and lane combinations the two jumps were the only airborne intervals. Nine straight belt lines had no falls. No difficulty, co-op or listening verdict.

U-2513 · 2026-12-31 · Emberdeep, Ember Colossus
- Follow-up to BOSS-04, U167, U-2481, U-2493, U-2494 and U-2496. Keep the same raised horseshoe, arm load, optional shortcuts, three valves, pressure and gantry benefits, current combat timing, damage and repair budget. Keep ED-05 hidden until victory, keep its ID, immediate banking and original reward. No new mechanics, unlocks, routes or changes to saves.
- In 2.512.0 the main marker ran straight into the boss instead of reaching a valve. The entry camera lost the hero below the HUD. Switch feedback repeated the instruction after use. The tracker could suggest turning a cooling valve during its refill. The attack warning disappeared while armor was open, and the repair orders existed only in a transient toast.
- Walking the existing valve approaches produced 24-unit pops and unwanted air. Two valve bases and the lever were beneath their rendered walkways. The exit marker took all seven tested approaches under the upper exit, 220 units too low. No supported ground within the 68-unit pickup range of ED-05, even after victory. The nearest sampled lower surface was over 348 units away.
- Match the overhead camera to the hero, grade existing solid walk surfaces, seat the controls, synchronize the arrow, tracker and combat cues. Follow the actual horseshoe up to the exit. Move the rear pipe and its shard onto the west end of the same rear platform, away from the main line. Verify misses, refills, repair interruption, both sides in both directions, hidden pickup, old save, boss entry, win, banking and return. Leave optional discoveries out of navigation.
- On the return to Bellbridge in the local browser, the Watchtower roof hid the entire Mage at the freight landing. Offset only that landing east toward the open harbor path. Verify a clear camera, collision, progression and existing departure routes.
- 2.513.0-colossus. Follow the valve, cooling window, guard count and actual ramps. The overhead camera clears the shoulder at the rear valve. Preserve attack cues while armor is open. The west pipe on the existing upper landing cools to reveal ED-05. The freight return clears the bell roof.
- 145 selected Node checks passed. Muted browser checks included 41 staged return positions reaching the upper exit approach, no unintended airtime on the fixed valve and raised routes, a missed slam and checkpoint retry, a protected Mage victory using attacks and spells, learning a passive, picking up ED-05, immediate banking and return to the newly open harbor. Combat, positioning and timing assisted. The boss itself remains offscreen on the far entrance apron. No difficulty, live co-op or listening verdict.

U-2514 · 2026-12-31 · Storm Coast, Shipwreck Shore
- Follow-up to U-2440, U-2442 (079–080), U-2481, U-2493, U-2494 and U-2496. Keep the three repairs in any order, optional dives and pilot rescue, combat, secrets, jump shortcuts, lower hatch, crossing, rewards and saves. No new mechanics or geography.
- On 2.513.0 the quest panel asked for a rudder while the marker led to lookout guards, sailcloth, then the cave drain. On the actual guided route the breaker sent the Mage underwater while walking to the rudder. Surfacing at Otto’s and following the arrow ran into the last jumping timber at (-430,-1807). Walking around it produced a 29-unit rise and 27-unit drop over Tide pier. Another 15-unit rise appeared on the return. Otto, Rose and the repair bench were 24, 21 and 32 units below the walking surface.
- Choose the same open task for the panel and marker, follow dry sand around the existing dive and shortcut, grade the pier crossing over solid ground only and seat shore characters and props. Verify walking both ways, pickup, workbench, rescue, boarding and optional dive return. Preserve the breaker and its jump, party authority, all gaps and progression.
- During recovery testing, using the dive prompt before the wave landed paused the breaker. Surfacing at Otto’s then sent the stationary hero straight back underwater at z=-467. Finish the same breaker on a voluntary dive. Confirm both ways in, jumping over it and a stable return to land.
- 2.514.0-tide. One repair selection drives directions and the quest panel. The lookout and pier meet their solid approaches, the rudder route stays clear of the current and jumping shortcut, and a voluntary dive consumes the active breaker. The pilot prompt calls out the blue flag. Kept route choices, combat, rewards and save data intact.
- 148 selected regression scripts passed. Isolated muted Chromium with a returning level 8 Mage followed the Watchtower route, boarded at Tidewatch, spoke to Otto, fought the patrol, fitted three parts, rescued the pilot, defeated both boarding waves and reached Thunder Cliffs. No airtime on the guided walks. Peak height change at 60 steps per second fell to 1.16 on the rudder trip. Checked the optional dive return after the old wave window, older save and cliff checkpoint. Assisted steering, combat, protection and timing. No human difficulty, listening or live co-op result.

U-2515 · 2026-12-31 · Storm Coast, Thunder Cliffs
- Continue U-2442 (079–080), U-2481, U-2493, U-2494 and the approved campaign playthrough. Both existing arrivals reach Abe’s landing. Keep the sea cave, exposed pier, defenses, optional cargo lift and shackle, upper jump route, tide and wind routes, race, barrier and Hydra requirements. No new gameplay, story, unlock, combat or save decisions.
- In 2.514.0 the cave arrow promised blue flags. The roof cutaway hid all nearby flags, and the rocks obscured the path. At the exposed pier the first step jumped 13 units. The guide skipped its last plank and pointed straight at the summit. The returning Mage fell into water at (297,385) and reset at the ship. After the lift the guide sent the Mage toward the jump route and into the catch at height 443 below the upper trail. A second interaction prompt remained active during the ride.
- Document the existing landings and dry path before implementation. Follow the supported lane to land, give both arrivals visible flags, smooth the pier using the same timber profile for walking and drawing, and separate the overhead roof cutaway from the guideposts. Route ordinary walking traffic from the middle ledge via the existing eastern switchback. Keep jumps, drops and shortcuts playable. Verify both arrivals, the main walk, optional directions, lift, recovery, interaction at the barrier, save continuity and boss entry.
- 2.515.0-landfall. Flags stay visible under the overhead cutaway. The cave and pier guides now turn inland on solid ground. The pier uses the same grade for the deck and footing. The walking guide uses the eastern switchback from the middle ledge. The optional cargo lift carries the rider over the lip, hides travel prompts during the trip and leaves the completed note in the Journal.
- 150 selected regression scripts passed. Muted isolated Chrome, restored level 8 Mage, actual cave save and alternate pier state. Assisted walking on both routes stayed grounded to the barrier. The largest pier rise per 1/60 step fell from 13 to 0.46. Talked with Abe, opened the barrier, entered the Hydra ledges and reloaded with three restraints and 3,244 gold. Checked both lift directions and return walk, wind and tide catches, three views at the arrivals, Test Mode and the older level 14 save. Two local pages exchanged co-op packets including Abe, shared gates, personal shard and Hydra state. Steering, combat protection, staged positions and simulated packets limit the evidence. Human readability, difficulty, listening, remote co-op and the full campaign remain unverified.

U-2516 · 2026-12-31 · Storm Coast, Chained Sea Hydra
- Continue BOSS-03, U-2481, U-2484, U-2493, U-2494 and the approved campaign run. Preserve the rescue, the three chains, the sweep ledges, cover, reef gaps, flank jumps, attack clocks, damage rules, targeting inputs, reward and save format. No new design decisions.
- Reproduced on 2.515.0. Weather replaced the coast fog range of 1800–6500 with 550–2459 in the overhead view. The pale cuff sat under the moving jaw, away from the stationary chain hit point. The marker favored a taut chain over slack ones. During the second bite the HUD hid its own dodge warning. After the rescue the next step was crossed out and the marker pointed across the gap to the high exit. Following it from the east chain cost the Mage 44 HP. The last rise to the exit measured 20 units. Walking down the side climb gave 136 airborne ticks.
- First record the existing ledges and open water on the geography sheet. Clear the combat sight line, show the vulnerable link at the actual restraint, keep the second bite warning visible and align the tracker and marker with the damage rule. Follow the low reef and one of the existing side climbs after release. Match support and visible grade, preserve the open gaps and let the camera follow the climb. Verify both sides, all three warnings and recovery, previous saves, co-op state, Test Mode, the earned rescue and return.
- 2.516.0-unchained. Kept the sea haze behind the arena. Fixed shackles sit at all three hit points, with dynamic links to the jaws. The guide and HUD use the existing damage rule. A second bite warning stays visible through another head’s opening. The post-rescue camera follows the character and the marker uses the side approaches. Smoothed the outer climbs and rear descents within their footprints. Kept the flank jumping stones and the center gap.
- 151 selected local Node scripts passed. In muted Chrome the level 8 Mage freed the Hydra with normal attacks and skills under simulated steering, aim and timing. Returned to Bellbridge at level 9 with 4,574 gold. Reload confirmed Storm Coast cleared and Sunspire available. Staged 44 guided walks including both flanks, the three restraints and the rear ledge. All reached the upper platform with no airborne movement. The side descent fell from 136 airborne ticks to zero. Verified a staged defeat, retry, keyboard evasion, the second bite warning, Test Mode, a level 14 save and nine local co-op packet checks. No human gameplay, listening, remote multiplayer or full campaign completion claim.

U-2517 · 2026-12-31 · Sunspire Palace Courtyard · U-2481, U-2493, U-2494 and MAP-07
- On 2.516 the returning Mage reached Grace and drained the west lock. Following the route produced a 28.74-unit upward step at the west garden join and 22.71 at the library approach. The marker ended on an empty tile (110, −3967), outside every mirror handle. It stayed over the beam after an incorrect turn. The wheel and door sat 20 units below the walking surface.
- Update the blueprint before grading those existing joins. Seat the controls on their own decks. Bring the player to the light, retire the direction marker within the puzzle and explain the action without selecting the solution. Preserve either balcony and either release, the optional inscription, greenhouse and roof, guards, beam logic, shared authority, saves and rewards. Check both walking directions, wrong turns, camera views, guest state and the Sky Library checkpoint.
- 2.517.0-sunbeam. Rejoined the two west approaches and the narrow library landing on existing floor. Repaired the missing return from the east drain after a guided walk went off the edge. The four guides reached the incoming light with zero airborne frames and a maximum step of 2.39. The marker now clears inside the puzzle. The HUD retires the clamp and mirror clues when done. No puzzle, gate or reward requirements changed.
- 154 selected local regression scripts passed, including host authority for guest and host controls, locked and out-of-range requests and the open exit. In muted Chrome the returning Mage boarded from Bellbridge, used the west drain, recovered from a wrong turn and reached the Sky Library with enemies active using simulated steering, aim and combat timing. Checked the saved room, older Mage, Test Mode and three camera angles. Paired pages shared the east drain and seal. The combined co-op exit check was interrupted by dialogue and skill menus. End-to-end network play and human readability remain unverified.

U-2518 · 2026-12-31 · The Sky Library · U173, U-2442, U-2481, U-2493 and U-2494
- Resume from the Palace Courtyard checkpoint. On 2.517 the gallery stairs produced eight sudden 12-unit steps per main flight and ten 16-unit steps on the east study flight. Following the marker back from the atlas missed the moon bridge and triggered a 204-unit net recovery. The net painted over the map, the entrance hid the atlas and hero, and turning the dial claimed a quest item. Hugh’s approach stepped up 20 and the service approach dropped almost 13. The tracker asked for the seal during the patrol.
- Update the route blueprint first. Match visible grades to movement on the four fixed flights and affected library joins. Reveal the study from below, align the return guide, show real bridge positions and retire incorrect prompts. Preserve rotating platforms, carry, recall, catch net, atlas, gates, Hugh and service alternatives, guard requirement, shelf jumps, reflector, records, dragon, rewards and saves. Check a wrong setting, walking both ways, camera and minimap, shared actions, combat and the Marble Colossus checkpoint.
- 2.518.0-starlight. The guide lines up on the moon balcony before crossing. All 60 staged walks, including offset approaches and returns, stayed grounded and reached their targets with a largest vertical step of 3.58. The map shows the bridge instead of filling in the gaps. The entrance fades over the atlas. During rotation the tracker waits and the dial no longer claims a quest item. The guard hint follows the patrol. Checked the catch, both locked gates and the lower passage.
- 158 selected regression scripts passed. Muted Chrome with keyboard interaction, mouse dialogue choices and assisted steering, aim and combat timing reached and reloaded the Marble Colossus with the returning level 9 Mage. Reviewed the turn, recovery and three camera views. Verified Test Mode and an older Mage. Two local pages shared the turn, recalls and service latch. Remote co-op, listening and first-time readability remain unverified.

U-2519 · 2026-12-31 · Guardian Hall · U173, U-2442, U-2493 and U-2494
- Resumed the level 9 Mage in The Marble Colossus. On 2.518 a straight walk had 22 changes over four units, up to 15 per tick, and 16 airborne ticks at the street. Both the west awning and the approach to the wrist stepped abruptly. Guidance aimed at the boss even before it rose. Following that direction through the first screen lost 182 of 188 HP to the hammer. After shielding, the prompt still requested a turn and a separate world update repeated the instruction.
- Draw the authored routes first. Fit the roof and stair surfaces to their landings and the moving street to its actual lift heights. Preserve the raised crossing, broken end, catch, lift schedule, rescue timer, choice of routes, crown, shared controls, armor and attack timing, orb gate, story and rewards. Direct the approach to the usable paths and controls. Distinguish active, spent and unturned screens and retire redundant notices. Check forward and reverse travel, rescue and expiry, a mistake and recovery, the climb, reflection, combat, gate, shared controls and campaign return.
- 2.519.0-guardian. Replaced the abrupt fixed steps and moving joints with matching pitched roofs, paving and lift panels. A direct walk reached the handle without airborne ticks. Forty staged walks in both directions and 26 routes to the orb stayed grounded. The old direct route fell under the landing even after a genuine clear. The new marker uses the rising galleries. The two corbels leave the orb visible. Checked the locked gate, awnings, wrist, shake, crown and screen recovery. The low sweep now suggests retreat or jumping to high ground. A single standing jump failed in two assisted runs. No attack or damage values changed.
- 161 selected local scripts passed after restoring the mapped jump key to the sweep warning and rerunning the affected suites. Reviewed a continuous normal camera sequence of a wrong turn and successful reflection. Paired local pages shared an awning and screen changes. In muted Chrome the returning Mage cleared the fight with simulated movement, rearming and combat, used the orb with keyboard and mouse, and reloaded in Bellbridge at level 10. Verified older save and Test Mode. The repeated reflections in this cautious run do not establish human pacing, difficulty or first-time readability. Remote co-op and listening remain open.

U-2520 · 2026-12-31 · Castle Gates · U173, U-2442, U-2482, U-2493 and U-2494
- On 2.519.0 steering from Roland toward the marked brake dropped the Mage 80 units below the yard and stopped at (-900,-1567). The marker skipped the turn into the drain. The moving bridge, raised objects, disguise list and causeway need checks against their real state and floor.
- Plan a connected approach through the western yard, offset stones and released walkway. Match visible footing, prompts and remaining disguise pieces to play. Keep the broken drain, roof jumps, voluntary challenge, Roland and Cross choices, patrols and signal gate. Verify both entries, earned travel, saved return and the locked states before release. No changes to progression, dialogue, rewards or difficulty.
- 2.520.0-duskmoor. Routed the marker around the west wall, over the stone landings, back up the released walkway and around the court cover. Fixed the west-wheel exit that dropped the player beside the gate. Gave the guide and tracker the same disguise and guard state. Kept the roster and bell notice optional. Aligned buried props and rebuilt the grades when the decks arrive.
- Verified with 164 selected Node scripts, including the new floor and state regression. Two muted local pages shared the locked wheel, brake and lowered deck. Checked both graphics settings, key and pointer interaction, the no-reading disguise path to the Long Ascent, the challenge route through three court waves and the signal, an older save, Test Mode and reloading the resulting level 12 Mage. Movement and combat were assisted, with damage protection and a staged start for the challenge. No human pacing, listening or remote multiplayer conclusion.

U-2521 · 2026-12-31 · The Long Ascent · MAP-08, U176, U-2442, U-2482, U-2493 and U-2494
- Reproduced on 2.520.0 with the earned level 12 Mage. A no-jump walk from the entrance to the lower catch recorded 58 vertical changes over four units and 242 airborne ticks. After the command floor broke, the guided return turned back down the steps repeatedly at Z 2010.
- Keep both circuits and every landing. Give visible stone and footing one shared surface, mark each real jump, hold guidance on its landing, and get back from the broken floor before turning toward the side aisles. Preserve four intentional breaks with lower shelves, retracting gates, guards, worker and vault choices, lift, memorial, cover, King timing, story, progression and existing saves. Test with the earned save, real inputs, assisted traversal, multiplayer exchange and negative cases.
- 2.521.0-ascent. Replaced the spiral's hidden steps with 240 joined spans sharing their exact corners with the visible stone. The four breaks keep distinct brass edges and a low shelf. A missed jump now meets the true lip instead of getting shoved away by a bounding box. Falling debris no longer fills the overhead sightline with black cubes. The guide points to takeoff, landing, return ramp and intact aisle. Both catches, the throne guards, the King's strike and the latch retain their original requirements.
- 167 selected Node checks passed including 34,800 surface samples. Local muted browser checks used an earned Mage and assisted steering, combat and protection. The lower climb went from 58 changes over four units and 242 airborne ticks to zero of each. All four crossings and shelf recoveries worked. Tested the fall and return after the strike, keyboard gate and jump checks, the Test Mode menu, earlier save, two local clients exchanging gate state and the saved transition to the King. No human timing, balance or remote networking claim.

U-2522 · 2026-12-31 · The Abyss King · U-2485, first-time clarity, finale and campaign continuity
- On 2.521.0 the earned Mage could close four mandatory conversations. E did nothing at the original position, including after the last cut. The Void showed a stale map, the Awakened label and an arrow pointing Below to the defeated King. The initial defeat screen also reported the wrong form. At 1260 × 735 the charge card covered the hero and most of the sword.
- Give a dismissed finale conversation one immediate resume action for the existing speaker and saved line. Preserve owner checks, choices and the ability to leave. Match the hall, Journal and death labels to the current scene. Keep combat navigation and remove expired directions during narrative scenes. Give the charge a compact responsive display around the action. Preserve both forms, combat and charge timing, failure and skip rules, restoration, rewards and existing saves. Verify keyboard and mouse, assisted combat, retry, co-op exchange and reload.
- Further muted checks exposed the “Ian” nameplate across the guard, a sword tip turning through the stone during the cut, and the old attack tracker after the second fight. Keep the hero, spirit and temporary blade visible, lift the swing clear, use the existing charge to light the blade, and retire the combat display when the King falls. The 731-hit display and foreground shapes were still crossing the Void scene after accelerated combat. Clear the counter outside the fight and keep drifting spirits off the centerline, including with reduced motion.
- 2.522.0-binding. Dismissed lines resume on E or click for the current speaker. The two fight objectives, death attribution and active guidance now follow the King's form. The charge panel sits clear of the cut and uses the existing ten-second rule and gold timing. No changes to saves, battle stats, progression or rewards.
- Local checks passed in muted Chrome. A level 12 Mage from the previous build used assisted movement, invulnerability, accelerated updates and normal combat actions through both forms. Resumed all four conversations, failed once, struck eight timed beats, reached Victory and reloaded Bellbridge at level 14 with one clear, 14,387 gold and the original staff. Separate unprotected deaths and retry, staged skip after five misses, reduced motion, six viewport sizes, Test Mode and an older save passed. 170 Node scripts passed, including host and guest story checks. The two-client browser harness stalled before the fight. Live multiplayer and human pacing are unverified.

U-2523 · 2026-12-31 · Bellbridge after victory · U-2420, first-time clarity and existing solo challenges
- Reproduced in a disposable copy of the 2.522.0 Normal Mage's victory save. Continue reached the market with no visible directions to Crownfall. An early turn on the wooden bridge led into the rail. After crossing, the gate disk obscured the entire hero and the giant sign clipped above the frame. The interaction showed only the name. The boss picker ignored arrow keys and overlapped its description at 1024 × 576. One Frost Officer clear earned 1,050 gold but showed only “Gold earned” and “Waystation”.
- Keep Crownfall optional. Point out the unlock at Victory and offer a single Journal route across the existing bridge using the city street guide. Clear the directions at entry. Let the camera see the player through the gate. Make entry, the boss picker, keys, results and exit clear. Show actual earned gold from the existing one-time reward. Verify the route, closed and solo rules, roster controls, replay, exit and save integrity in the muted browser. No changes to terrain, campaign progression, game economy, combat or unlocks.
- 2.523.0-crownfall. Victory names the Bellbridge Journal. Its optional Crownfall entry shows clears and marks a walking route without changing the eight chapters. The arch cuts away where it crosses the hero. The roster uses a separate panel and arrow keys. Results show actual first-win gold and identify replays. Campaign locks, combat, payout rules and saves are unchanged.
- Verification in isolated muted Chrome. Walked from a completed 2.522.0 campaign through the market and across the bridge with keyboard and mouse. Recovered from an early turn at the rail with assisted steering. Checked eight boss previews, six viewport sizes, actual wins and losses, replay, roster return and reload. Two stationary Frost Officer clears credited 1,050 gold once. Reload retained the level 14 Mage, staff, 15,437 gold, one King credit and one boss clear. The pre-victory save stayed locked. All 171 selected Node scripts passed, including 16 court approaches, solo guards and one-time wallet tests. Human difficulty and live multiplayer remain unverified.

U-2524 · 2026-12-31 · The Sunken Fleet · follow up U-2420 and U-2514
- The approved Storm Coast dive and first-time guidance pass. On 2.523.0, two taps of R after taking the bell sent the marker back to the same collected bell. E there surfaces immediately and the next dive started at zero. The grotto message explicitly recommended leaving at 2/3. At 3/3 the fake Temple lit action and the old light marker remained even though the reward is on surfacing. The full swim and all three shore locations worked.
- Plan. Keep the active light visible beside optional exits, cycle only unfinished lights, show when surfacing resets a dive and distinguish first reward from replay. Make the existing exits clear after all three. Keep the crew optional. Exercise the exits, different light orders and a real save reload before release. No changes to swimming, geometry, secrets, loot, saves or Crownfall rules.
- 2.524.0-tideglass. R cycles unfinished lights until the last pickup, then offers the two local exits on request. Keep the next light visible in the current and at shortcuts. Group early exits with the reset warning away from the pickup. E remains a shortcut at the bell and grotto. Surface at Otto’s from anywhere. The optional lantern and the existing gold calculation are unchanged.
- Verified the former stale marker and a second click on the pickup leaving the dive. Muted disposable Mage checks used staged shore entry and actual keyboard and mouse input underwater. Cleared all three lights in three orders, returned at all three locations, returned the lantern and confirmed one 750 gold payout across reload and replay. Six permutations covered in script tests. No human difficulty or physical controller claim.

U-2525 · 2027-01-01 · Bellbridge chain ferry · U-2442 items 007–011 and approved new-player guidance
- Evidence on 2.524.0. Walked east as the early Mage and again with the harbor open. The ferry hull at x 1014 was buried in the grassy strip that now runs to x 1100. Its boatman stood by the drawbridge winch. The Journal only directed the new arrival west or to the city tour. The bridge displayed its lock warning on the approach. The shortened prompts hid both destinations. The danger warning, cancel, boarding, Warden and return already worked.
- Plan. Moor this ferry in the existing channel, group the drum, lamps and ferryman on the accessible bank and align their footprint and prompts. Reuse optional Journal directions, minimap and walking guidance to reach the ferry without crossing the locked bridge. Retain a clear way back to the main route when cancelling or returning. Check closed and open harbor approaches, arrows off, return bell, older saves, the fixed guard, shortcuts and eligibility. Leave terrain, campaign gates, story, loot, party restrictions and difficulty alone.
- Landing evidence. The real return prompt asked for a bell but the model was a wheel behind the swimmer’s arrival point. On a staged drained revisit the water was at -13 while the return boat deck was at 92 and the rescue skiff at 87. Bind their art and the four nearby wrecks to the existing tide, let the released skiff sail on the water, and hang a visible bell beside the landing. Keep the rescue timing, flags, safe spawn, bell range and combat intact.
- Waystone check. Backing out of a ferry warning opened Campaign instead of the Side adventures page used to reach it. Restore the originating page and focus for the four existing optional journey offers. Fresh visits still open Campaign.
- 2.525.0-eastquay. The Journal offers a temporary ferry route around the market or written directions when arrows are off. Stay restores the previous route. A bell return remembers the campaign destination for this visit. No new save fields. Cancel from the Waystone returns focus to the same Side adventures card.
- Local verification. 174 Node scripts passed. Rechecked both changed scripts, including 59 ferry approaches, actual hull bounds and three tide heights. Muted disposable browser runs with early and later campaign saves covered keyboard and mouse walks, staying, boarding, the return bell, all four Waystone cards and arrows off. Also followed the arrows through simulated directional input and staged a drained revisit for the rescue art. No human difficulty judgment or full combat clear in this pass.

U-2526 · 2027-01-01 · The Drowned Kingdom · U-2442 items 008–011 and approved movement and guidance work
- Production baseline 2.525.0 tested locally. A campaign Mage starting at level 12 reached the Admiral without position or damage edits. Standing still lost. Moving during the hook won. The guard, rescue, sluice, warning, west collapse, fight and first return worked. Preserve those timings, both rescue orders, rollbacks, loot and the fixed challenge.
- Both 96-unit stairways lost ground contact repeatedly when just walking. Keyboard replay counted 183 airborne frames down the east stair and 176 down the west, with eight-unit jumps on ascent. The main direction marker disappeared after boarding. A straight crossing met the spire on the east roof and the belfry blocked the west approach. The lantern ferry occupied the north pavement and the player stood inside its bow. A completed revisit immediately directed the player to leave and rang a warning for an arch that can no longer fall.
- Plan. Document both storeys, then use the existing inclined deck support on exactly the two stone runs. Align the stonework, actor footing and side collision without extending walkable ground. Keep the water, hazards, cover, collapsing arch, barges and jump boundaries. Route the current objective through the safe bends, keep the rescue optional, never reveal a safe arch early, and respect disabled arrows. Moor the north ferry beyond the edge and clarify the return and revisit. Check keyboard climbs both ways, no airborne steps, an ordinary miss, early and late rescue, reload after draining, court win, return and a replay with no duplicate reward.
- Recovery check. A real collapse sometimes saved the west brink again on the next frame. A failed crossing returned the Mage at x -143, z -744, beyond the bank ending at -742 but still within collision tolerance. Keep recovery inside the bank the player came from even after the collapse frame, preserving the fall cost and the east arch.
- 2.526.0-lowtide. Kept the high and low approaches separate. Both slopes now follow the same surface in the renderer and on foot. A temporary walking route uses the current dry land. With no warning the marker ends before the fork. The north ferry floats clear of the pavement. Completed revisits no longer warn about a collapse that cannot happen.
- Local verification. 174 Node scripts passed. Rechecked the Drowned Kingdom after the recovery adjustment. In a muted disposable browser the previous campaign Mage cleared Voss on foot using assisted directional input, aiming and normal attacks and skills. No staged progress, enemy health, player protection or position changes. Tested both rescue orders including reloading after drainage, actual fall and recovery, arrows off, return, reload and no second crate or gold. Keyboard walks in both directions on each slope recorded zero airborne samples. No human difficulty, listening or slower hardware verdict.

U-2527 · 2027-01-01 · Springfall from Bellbridge to the hospice
- Continue U-2442 (012–014), U-2479 and U-2493/2494. On the existing optional solo trip the Journal omits the mill stop, prompts lose the action, no arrow reaches the wheels, and a stranded escort still points forward. Returning leaves the player inside the entry prompt. The west descent uses separate eight-unit drops.
- Plan the two heights first. Let players mark the unlocked mill and recover their previous route. Keep the HUD, map and world cue on a walkable approach to the switches, lift, Linn and patients. Guide a player who runs ahead back to the wounded. Identify the north return and keep the south exit. Align stone and collision along the same 300 by 108 return slope. Keep the gates, water gaps, fight, rewards and existing save flags intact.
- Check first entry, interruption, overshoot, both exits and a pre-change revisit with actual browser movement. Verify the optional route never advances the campaign and that previous ferry guidance still works.
- 2.527.0-millroad. Verified 55 approaches to the mill and 59 to the quay. All 174 regression scripts passed. In muted Chromium a campaign Mage marked the route, entered from the market, ran ahead of both patients, followed the return directions, cleared two waves and used the spillway against Orren before taking the carriage home. Rescue and combat used assisted movement and attacks. Keyboard walks up and down the west ramp stayed grounded on a completed older save. Checked cancellation, the early exit and chapter recovery. Kept combat tuning, unlocks, shard placement and awards unchanged.
