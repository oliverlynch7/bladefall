import {enterInterior} from './refuge3d.js?v=2419h';
import {syncAllies} from './allies-art.js?v=2464';
import {syncTown} from './town-life.js?v=2549';
import {syncLastHall} from './last-hall-art.js?v=2473';
import {syncCommandRoad} from './command-road-art.js?v=2472';
import {syncNave} from './nave-art.js?v=2471';
import {syncGallery} from './gallery-art.js?v=2471';
import {syncPilotage} from './pilot-art.js?v=2470';
import {syncShift} from './shift-art.js?v=2469';
import {syncWhiteout} from './whiteout-art.js?v=2557';
import {syncSortie} from './keep-siege-art.js?v=2467';
import {syncQuarry} from './quarry-art.js?v=2466';
import {syncSurvey} from './hanging-survey-art.js?v=2466';
import {syncBakery} from './bakers-row-art.js?v=2535';
import {syncLife} from './aerth-world.js?v=2432';
import {portraitFrame,inspectWeapon,syncDrops} from './aerth-gallery.js?v=2489';
import {forgeWeapon,trimWeapon} from './ink-weapons.js?v=2489';
import {applyWeaponAction,restoreWeaponAction} from './weapon-actions3d.js?v=2536';
import {applyReaperPose,restoreReaperPose} from './reaper-combo3d.js?v=2435';
import {applySkillPose,restoreSkillPose,disposeSkillTrail} from './skill-motion3d.js?v=2536';
import {syncInspectionMirror} from './hub-mirror3d.js?v=2342';
const inspectionBackdrop=new THREE.Color(0x0e0d12);
import {syncArenaArt} from './arena-art.js?v=2274';
import {warmSceneGeometry} from './render-warmup3d.js?v=2234b';
import {chessBlocksBoard} from './chess-visibility3d.js?v=2226e';
import {weaponOnly} from './first-person-appearance3d.js?v=2449';
import { pauseAppearance } from './pause-appearance3d.js?v=2212';
import {syncCampaignObjects} from './campaign-object3d.js?v=2319';
import {syncCampaignRest} from './campaign-rest3d.js?v=2459';
import {syncWeaponGlow} from './weapon-glow.js?v=2460';
import {syncClassLook,clearClassLook,classLookStats,registerUncoveredHair,remember} from './ink-player.js?v=2492';
const FACE_DETAIL_PREVIEW = new URLSearchParams(location.search).get('faceDetail')!=='0';
import {weaponTint} from './weapon-style.js?v=2030';
import {makeCrossbow,paintCrossbow} from './crossbow3d.js?v=2435';
import {syncCosmetics,disposeCosmetics,cosmeticStats} from './cosmetic3d.js?v=2461';
import {PALMS,WEAPON_GRIPS,attachGrip,restoreGripPose,captureGripPose,poseWeaponGrip,armTo} from './weapon-grips.js?v=2435';
import {syncRiftShards} from './rift-shard3d.js?v=2479';
import {syncNpcs} from './npc3d.js?v=2458';
import {syncProjectiles} from './projectile3d.js?v=2450';
import {syncCompanions,companionPortrait,hideRiddenDragon} from './companion3d.js?v=2259';
/* ─────────────────────────────────────────────────────────────────────────────
   BLADEFALL — 3D HERO LAYER  (proof that the renderer can be swapped)

   The question this answers: can the new 3D character rendering be dropped into the REAL
   game, with all 112 skills, loot, quests, forge and multiplayer intact, rather than us
   rebuilding 13,790 lines of game logic inside the slice?

   Why it is tractable:
     - the game is ALREADY WebGL (getContext('webgl'), instanced cubes, its own matrix stack)
     - it uploads explicit PROJ and VIEW matrices as uniforms, so its camera is readable data
     - drawing is isolated in 25 drawX functions, and drawHero3 is called LAST ("the real you,
       drawn last — always visible"), which is the easiest possible place to intervene

   So this shares the game's own GL context, builds a Three.js camera from PROJ/VIEW, and
   renders a real animated character where drawHero3 would have drawn voxels.

   SAFETY. This is additive and defaults OFF. With HERO3D.on false the game runs exactly as
   before. Three.js and the game both manage GL state, so renderer.resetState() is called
   around every draw — without it the game's own rendering corrupts.
   ───────────────────────────────────────────────────────────────────────────── */
import * as THREE from './three.module.js';
import {fishPose,syncAngling} from './fishing-art.js?v=2492';
import { syncCombatArt } from './combat-art-three.js?v=2330f';
import * as SkeletonUtils from './jsm/utils/SkeletonUtils.js';
import { GLTFLoader } from './jsm/loaders/GLTFLoader.js';
import { syncSpillway } from './spillway3d.js?v=2453';
import { WORLD3D, syncWorld } from './world3d.js?v=2479';
import { MOB3D, syncMobs, mobDrawn } from './mob3d.js?v=2471';
import { PROP3D, syncProps } from './prop3d.js?v=2184';

const ASSETS = '../slice3d/assets/';       // shared with the slice; not duplicated

/* Voxel units per metre. The hero is drawn spanning roughly 45 voxel units (legs pivot at
   y=14, head box tops out near y=33 above that) and our glTF characters are 1.75m, so ~26.
   Exposed as a control because it is the one number most likely to need a nudge by eye. */
export const HERO3D = {
  /* ON by default. What Oliver shows people has to be what they get - a renderer that only
     appears when you know the URL is not shipped, it is a demo. Every failure path here already
     degrades to the voxel hero rather than to a missing character (see drawHero3D's catch), so
     defaulting to on cannot cost more than the character looking like it used to. */
  on: true,
  /* Class colors are the default. ?skin=pack-original is an explicit art comparison. */
  skinId: 'base',
  /* 15 matched the VOXEL hero's ~45 units exactly, which is why it looked right in isolation and
     too short to Oliver in the actual world - the voxel hero was always a bit stumpy next to the
     scenery. 20 reads correctly against buildings and mobs. Override live with ?scale=. */
  scale: 20,   // measured: scale 26 gave 76.8 units tall; 15 gave ~44, matching the voxel hero
  yOff: 0,
  /* Facing offset. I originally guessed Math.PI on the assumption the glTF characters face
     away from the game's yaw 0 — wrong: Oliver reported the character running backwards, which
     is the signature of being exactly 180 degrees out. Tunable via ?yawoff= if a future model
     differs. */
  yawOff: 0,
  model: 'Warrior',
  ready: false,
  err: null,
};
window.HERO3D = HERO3D;

/* Reachable by URL so it can be tried on a phone without a console:
     /3d/?hero3d=0            fall BACK to the voxel hero (the flag is now an opt-out)
     /3d/?scale=30            override the units-per-metre guess
     /3d/?model=Rogue
   Anything unset keeps its default, and no parameter can break the game - the flag only
   gates an additive draw. The flag reads both ways on purpose: it is the only way to A/B the
   two renderers on a phone, and that comparison is still worth having. */
try {
  const q = new URLSearchParams(location.search);
  if(q.has('hero3d')) HERO3D.on = (q.get('hero3d') === '1' || q.get('hero3d') === 'true');
  if(q.get('scale')) HERO3D.scale = parseFloat(q.get('scale')) || HERO3D.scale;
  if(q.get('model')) HERO3D.model = q.get('model');
  if(q.get('yoff'))  HERO3D.yOff  = parseFloat(q.get('yoff')) || 0;
  if(q.get('yawoff')) HERO3D.yawOff = parseFloat(q.get('yawoff')) || 0;
  if(q.get('skin'))  HERO3D.skinId = q.get('skin');   // 'base' (default) or an unlockable id
} catch(e){}


/* ─────────────────────────────────────────────────────────────────────────────
   PORTED FROM THE SLICE — Oliver's tuned faces and weapon rules.

   These constants and functions are copied VERBATIM from public/slice3d/index.html rather than
   retyped, because FACE_PRESETS and FACE_FRAMES are hours of work Oliver tuned by eye and a
   transcription slip would silently move every face.

   Duplication is deliberate. The slice is a single 5,300-line file with these systems inline;
   extracting them into a shared module would mean editing the file that holds his tuned work,
   and the risk of breaking that outweighs the cost of two copies. Worth deduplicating later,
   from the slice side, once the renderer is settled.

   THE RULE THAT MUST HOLD: face offsets are fractions of a stored placement FRAME. Never change
   how the head is measured without converting the stored values in the same commit.
   ───────────────────────────────────────────────────────────────────────────── */

const FACE_FRAMES = {
  Warrior:{w:0.571448,h:0.795308,d:0.777282,cz:-0.187631,minY:-0.020652,maxY:0.774656,eyeY:0.440627,
           centre:[0.000602,0.377002,-0.187631],fwd0:[0.000547,0.112086,0.993698],up:[-0.000062,0.993698,-0.112086]},
  Ranger: {w:0.572455,h:0.742068,d:0.778651,cz:-0.181288,minY:-0.005073,maxY:0.736995,eyeY:0.425326,
           centre:[0.000605,0.365961,-0.181288],fwd0:[0.000547,0.112086,0.993698],up:[-0.000062,0.993698,-0.112086]},
  Wizard: {w:0.678373,h:0.900609,d:0.844725,cz:-0.216029,minY:-0.020441,maxY:0.880168,eyeY:0.501912,
           centre:[0.000595,0.429864,-0.216029],fwd0:[0.000547,0.112086,0.993698],up:[-0.000062,0.993698,-0.112086]},
  Cleric: {w:0.670265,h:0.866078,d:0.834630,cz:-0.205288,minY:-0.031627,maxY:0.834451,eyeY:0.470698,
           centre:[0.000600,0.401412,-0.205288],fwd0:[0.000547,0.112086,0.993698],up:[-0.000062,0.993698,-0.112086]},
  Monk:   {w:0.668034,h:0.862685,d:0.831851,cz:-0.197482,minY:-0.027455,maxY:0.835230,eyeY:0.472902,
           centre:[0.000580,0.403888,-0.197482],fwd0:[-0.128986,0.071314,0.989079],up:[-0.000062,0.993698,-0.112086]},
  Rogue:  {w:0.669730,h:0.865386,d:0.833963,cz:-0.202956,minY:-0.033046,maxY:0.832340,eyeY:0.468878,
           centre:[0.000601,0.399647,-0.202956],fwd0:[-0.129092,0.111141,0.985385],up:[-0.000062,0.993698,-0.112086]},
};

const FACE_PRESETS = {
  Warrior: {
    /* Retuned after the face-direction fix. The first pass had flip:true and depth:-0.075,
       which were compensating for the broken direction detection rather than describing
       where the eyes belong; with that fixed the values are straightforward. */
    eye:   { spread:0.145, height:-0.185, depth:0.095, size:0.092, squash:0.66, tilt:0.17,
             iris:'#9b2c2c', pupil:'#000000', flip:false,
             offX:0, faceYaw:0, facePitch:0, irisSz:0.52 },
    mouth: { shape:'line', y:-0.465, z:0.095, width:0.27, height:0.455, color:'#5a2f28',
             offX:0 },
  },
  Ranger: {
    eye:   { spread:0.175, height:-0.220, depth:0.075, size:0.092, squash:0.66, tilt:-0.130,
             iris:'#9b2c2c', pupil:'#101014', flip:false,
             offX:0, faceYaw:0, facePitch:0, irisSz:0.52 },
    mouth: { shape:'line', y:-0.465, z:0.095, width:0.280, height:0.295, color:'#5a2f28',
             offX:0 },
  },
  Wizard: {
    eye:   { spread:0.195, height:-0.225, depth:0.020, size:0.088, squash:0.62, tilt:0,
             iris:'#3a6ea5', pupil:'#101014', flip:false,
             offX:0, faceYaw:0, facePitch:0, irisSz:0.52 },
    mouth: { shape:'flat', y:-0.505, z:0.075, width:0.310, height:0.260, color:'#483e3c',
             offX:0 },
  },
  Cleric: {
    eye:   { spread:0.230, height:-0.210, depth:0.095, size:0.076, squash:0.62, tilt:0,
             iris:'#3a6ea5', pupil:'#101014', flip:false,
             offX:0, faceYaw:0, facePitch:0, irisSz:0.52 },
    mouth: { shape:'smile', y:-0.465, z:0.135, width:0.340, height:0.200, color:'#5a2f28',
             offX:0 },
  },
  Monk: {
    /* First set tuned with the controls added for this model specifically: faceYaw/facePitch
       correct the angled face, and the mouth needed a lateral nudge. Both were unreachable
       before, which is why the Monk was the hold-out. */
    /* Re-tuned against the frozen placement frame and locked, 2026-07-29. Note faceYaw
       flipped sign (-0.130 -> +0.150): the earlier value was partly compensating for the
       drifting reference, not describing the head. */
    eye:   { spread:0.200, height:-0.220, depth:0.020, size:0.082, squash:0.81, tilt:-0.500,
             iris:'#2f6b45', pupil:'#101014', flip:false,
             offX:-0.015, faceYaw:0.150, facePitch:0.040, irisSz:0.52 },
    mouth: { shape:'flat', y:-0.455, z:0.055, width:0.355, height:0.360, color:'#5a2f28',
             offX:0.015 },
  },
  Rogue: {
    // Hooded, so the measured head box runs high and the face sits turned — same two
    // problems as the Monk, and solved by the same pair of controls.
    /* Re-tuned and locked, 2026-07-29. offX 0.175 is a real lateral shift: this head sits
       noticeably off-centre on its own bone, which is what that control was added for. */
    eye:   { spread:0.195, height:-0.265, depth:0.040, size:0.080, squash:0.62, tilt:-0.010,
             iris:'#3a6ea5', pupil:'#101014', flip:false,
             offX:0.175, faceYaw:-0.130, facePitch:-0.040, irisSz:0.52 },
    /* Mouth sits INSIDE the head on purpose (z negative). Oliver's call: the scarf covers
       that part of the face anyway, so drawing a mouth there only risks it poking through.
       Kept rather than disabled so the class still works if the scarf ever comes off. */
    mouth: { shape:'smirk', y:-0.625, z:-0.075, width:0.340, height:0.200, color:'#5a2f28',
             offX:0 },
  },
};

const EYE = {
  on: true,
  /* Oliver's tuned Warrior values, 2026-07-29. These are the shipping defaults now —
     everything below was dialled in on a real head at real size, which beats any number
     I would have guessed. `flip` is true because the derived face direction comes out
     inverted on this rig; that is what the toggle exists for. */
  spread: 0.13,
  height: -0.185,
  depth:  -0.075,
  size:   0.072,
  squash: 0.66,
  tilt:   0.17,
  white:  '#f2efe6',
  iris:   '#9b2c2c',
  pupil:  '#000000',
  irisSz: 0.52,
  showWhite: true,
  /* Lateral shift of the whole pair. `spread` moves the eyes apart from each other;
     this slides both together. The Monk needs it because his head geometry is not
     centred on its own bone, so centring the pair on the measured head still lands
     them off to one side. Separate control, because they are separate problems. */
  offX: 0,
  /* Face-plane alignment. On the Rogue and Monk the face is not perpendicular to the
     head's forward axis — it is turned slightly. Pushing both eyes along one shared FWD
     vector then drives one INTO the mesh while the other bulges out, which no per-eye
     control can fix because the two eyes are behaving correctly relative to each other;
     it is the PLANE that is wrong. These rotate the whole RIGHT/UP/FWD frame so 'forward'
     means perpendicular to the actual face. Shared by eyes and mouth, since they describe
     the head rather than any one feature. */
  faceYaw: 0,
  facePitch: 0,
  onTop: false,
  flip: true,
};

const MOUTH = {
  on: true,
  shape: 'line',
  y: -0.465,
  z: -0.95,
  width: 0.27,
  height: 0.275,
  color: '#5a2f28',
  offX: 0,
  onTop: false,
  flip: false,
};

const MOUTH_SHAPES = ['line','smile','grin','teeth','frown','o','smirk','open','flat'];

const EYE_DEFAULT   = JSON.parse(JSON.stringify(EYE));
const MOUTH_DEFAULT = JSON.parse(JSON.stringify(MOUTH));
const _mouthTex = {};

/* Which body each of the 16 classes wears. Same mapping as the slice: six models, and the
   classes that share one are separated by tint rather than geometry. */

/* ─────────────  CLASS SKINS  ─────────────
   Coloured skins are what carries class identity, now that armour is stats-only and invisible.
   Without them a Mage, Stormcaller, Warlock, Necromancer and Chronomancer are literally the same
   character, because all five share the Wizard body.

   Found while building this: applySkin() was being called with the CLASS id ('warrior',
   'berserker') while SKINS is keyed by MODEL name ('Warrior', 'Rogue'), so SKINS[classId] was
   always undefined and no skin was ever applied. The per-class `tint` in the class table was
   unused too. That is why classes sharing a body looked identical.

   Each palette derives from the tint already chosen for that class in CLASSES, so the colours
   match the skill-bar and UI accents rather than being a second, competing scheme.
   repaintTexture classifies by HSV — low-saturation pixels become `metal`, dark warm pixels
   become `leather`, and skin/hair/eyes are only brightened — so one palette repaints a whole
   character coherently without touching its face. */
/* Palettes taken from GPT's concept sheet (2026-07-30). COLOUR ONLY.

   The concept art added geometry we cannot use - a tricorn hat, a wolf-head hood, winged helms,
   spiked pauldrons, horned crowns, face masks. Our characters are fixed meshes, so a skin can
   repaint a surface but cannot grow a new one. What carries over is the colour identity, which
   is most of what makes a class readable at a glance anyway.

   Ninja is deliberately unchanged: the sheet came back with 12 designs, not 13, and no Ninja
   among them. Left on its original palette rather than inventing one and implying it was
   approved art.

   `metal` is the bright structural colour and `leather` the dark cloth/hide, matching how
   repaintTexture classifies pixels by saturation and hue. */
const CLASS_SKINS = {
  // Warrior body
  warrior:      { id:'c_warrior',      metal:'#8999a7', leather:'#513b2d', cloth:'#743b33', lift:1.12 },
  berserker:    { id:'c_berserker',    metal:'#8e2a24', leather:'#241c1e', lift:1.24 },
  pirate:       { id:'c_pirate',       metal:'#a7acaa', leather:'#44322a', cloth:'#245358', lift:1.12 },
  // Rogue body
  bladedancer:  { id:'c_bladedancer',  metal:'#9fc4c8', leather:'#2f5f66', lift:1.32 },
  reaper:       { id:'c_reaper',       metal:'#7a2028', leather:'#1a1418', lift:1.22 },
  ninja:        { id:'c_ninja',        metal:'#454e60', leather:'#16181f', lift:1.24 },
  // Cleric body
  healer:       { id:'c_healer', metal:'#edbe69', leather:'#794533', cloth:'#13776e', lift:1.12 },
  paladin:      { id:'c_paladin',      metal:'#f5d889', leather:'#aa7c36', cloth:'#eee3bc', lift:1.32 },
  // Monk body
  monk:         { id:'c_monk',         metal:'#d8792a', leather:'#6a4a2c', lift:1.32 },
  // Ranger body
  ranger:       { id:'c_ranger',       metal:'#5a8f45', leather:'#26301c', lift:1.30 },
  beastmaster:  { id:'c_beastmaster',  metal:'#cfc2a4', leather:'#5e452c', lift:1.28 },
  skylancer:    { id:'c_skylancer',    metal:'#c8d4e4', leather:'#2f5f9e', lift:1.34 },
  // Wizard body
  mage:         { id:'c_mage',         metal:'#b5c7e5', leather:'#202d51', cloth:'#395eb2', lift:1.15 },
  stormcaller:  { id:'c_stormcaller',  metal:'#dce8f4', leather:'#283449', cloth:'#788cb4', lift:1.20 },
  warlock:      { id:'c_warlock',      metal:'#b788c6', leather:'#271b30', cloth:'#722e82', lift:1.15 },
  necromancer:  { id:'c_necromancer',  metal:'#dbd7b9', leather:'#25372c', cloth:'#55734c', lift:1.15 },
  chronomancer: { id:'c_chronomancer', metal:'#d0a94a', leather:'#183d3b', cloth:'#227068', lift:1.15 },
  pyromancer: {id:'c_pyromancer',metal:'#d8a35c',leather:'#412328',cloth:'#b74c2c',lift:1.15},
};

const CLASS_TO_MODEL = {
  warrior:'Warrior', berserker:'Warrior', pirate:'Warrior',
  bladedancer:'Rogue', reaper:'Rogue', ninja:'Rogue',
  healer:'Cleric', paladin:'Cleric',
  monk:'Monk',
  ranger:'Ranger', beastmaster:'Ranger', skylancer:'Ranger',
  pyromancer:'Wizard', mage:'Wizard', stormcaller:'Wizard', warlock:'Wizard',
  necromancer:'Wizard', chronomancer:'Wizard',
};

const ARCHETYPE_WEAPONS = {
  // NB the sword patterns are anchored. /^Sword/ also matched Sword_Big, which is now
  // reserved as the mage spellblade — a loose prefix would have handed it back to warriors.
  /* No spear or scythe: the spear belongs to the Ranger and the scythe to the Reaper, so
     dropping them here keeps each weapon on one body and one tuning wherever possible. */
  Warrior: [/^Sword$/, /^Sword_2$/, /^Sword_Golden$/, /^Claymore/,
            /^Axe/, /^Hammer/, /^Shield/],
  Cleric:  [/^Hammer/, /^Sword$/, /^Sword_2$/, /^Staff_/, /^Shield/],
  // Scythe added for the Reaper, which uses this skin. Note it now appears on TWO bodies,
  // which is what forced weapon tuning to become per-body below.
  Rogue:   [/^Dagger/, /^Sword$/, /^Sword_2$/, /^Scythe/],
  Ranger:  [/^Bow/, /^Arrow/, /^Spear/, /^Dagger/],
  /* Casters: two staffs plus the SPELLBLADE.

     Staff_Wizard is the staff, Staff_Cleric doubles as the wand at reduced scale, and
     Sword_Knight is the spellblade — exclusive to the mage archetypes, which is the point:
     it gives casters a melee silhouette nobody else has. Removed from Warrior, Cleric and
     Rogue so it stays exclusive. (Sword_Big served this role earlier and is retired.)

     All three are stock weapons lifted from the characters that own them, so they inherit
     the artist's holding pose and need no tuning to look correct. */
  Wizard:  [/^Staff_/, /^Sword_Knight$/],
  Monk:    [],                       // unarmed by design
};

const WEAPON_PRESETS = {
  // Oliver tuned the plain sword to all-zero rotations, which is worth noting: the
  // pitch/yaw/roll trio I derived from the axes is the AXE-family orientation, not a
  // universal one. Swords hang differently.
  Sword:               { len:1.01, pitch:0, yaw:0, roll:0, fwd:0, up:-0.37, side:0, grip:0.72 },
  Sword_2:             { len:1.01, pitch:0, yaw:0, roll:0, fwd:0, up:-0.37, side:0, grip:0.72 },
  Sword_Golden:        { len:1.01, pitch:0, yaw:0, roll:0, fwd:0, up:-0.37, side:0, grip:0.72 },
  Claymore:            { len:1.20, up:-0.39, side:-0.03, fwd:-0.04 },
  // SPELLBLADE - tuned by Oliver on the WIZARD body, not the Warrior. Held point-up and
  // forward, which is why the numbers look nothing like the melee set.
  Sword_Big:           { len:1.00, pitch:1.52, yaw:-0.40, roll:0,
                         fwd:-0.39, up:-0.03, side:0, grip:0.74 },
  Sword_big_Golden:    { len:1.00, pitch:1.52, yaw:-0.40, roll:0,
                         fwd:-0.39, up:-0.03, side:0, grip:0.74 },
  Axe:                 { len:1.00, up:-0.41, side:-0.13, fwd:-0.04 },
  Axe_Small:           { len:1.00, up:-0.46, side:-0.19, fwd:-0.04 },
  Axe_Double:          { len:1.00, up:-0.46, side:-0.05, fwd:-0.04 },
  Axe_Double_Golden:   { len:1.00, up:-0.46, side:-0.05, fwd:-0.04 },
  Hammer_Small:        { len:1.00, up:-0.36, side:-0.10, fwd:-0.03 },
  Hammer_Double:       { len:1.20, up:-0.39, side:-0.03, fwd:-0.01, pitch:0.06 },
  Hammer_Double_Golden:{ len:1.20, up:-0.39, side:-0.03, fwd:-0.01, pitch:0.06 },
  Scythe:              { len:1.20, pitch:3.14, yaw:0.26, roll:-2.84,
                         fwd:-0.04, up:0.01, side:-0.17, grip:0.29 },

  /* BOWS - Oliver, tuned on the Ranger body, and the hardest set so far. Worth recording
     WHY, because it is structural rather than a tuning failure.

     Every other weapon is gripped near one END, so the pivot sits in the fist and the
     blade points away. A bow is gripped at its MIDDLE, and the limbs extend both up and
     down from the hand. With the hand hanging at hip height the lower limb has nowhere to
     go but through the thigh, so 'looks good in hand' and 'does not clip the leg' pull
     against each other. No slider fixes that; only a shorter bow or a raised arm does.

     Mitigated by shrinking them (len 0.82-0.89) and pushing them forward (fwd -0.62),
     which is what Oliver landed on. Good enough for a carry pose. */
  Bow_Evil:    { len:0.89, pitch:1.42, yaw:-0.16, roll:-0.26, fwd:-0.62, up:-0.08, side:-0.01, grip:0.63 },
  Bow_Golden:  { len:0.89, pitch:1.48, yaw:-0.36, roll:-0.26, fwd:-0.62, up:-0.03, side: 0.00, grip:0.63 },
  Bow_Wooden:  { len:0.82, pitch:1.48, yaw:-0.20, roll:-0.26, fwd:-0.62, up:-0.03, side: 0.03, grip:0.62 },
  Dagger:      { len:0.82, pitch:1.48, yaw:3.20, roll:0.30, fwd:-0.62, up:-0.09, side:0.00, grip:1.00 },
  Dagger_2:    { len:0.88, pitch:1.48, yaw:3.20, roll:0.30, fwd:-0.62, up:-0.09, side:0.00, grip:0.93 },
  Dagger_Golden:{len:0.82, pitch:1.48, yaw:3.20, roll:0.30, fwd:-0.62, up:-0.09, side:0.00, grip:1.00 },
  Spear:       { len:0.88, pitch:1.38, yaw:3.20, roll:0.30, fwd:-0.62, up:-0.14, side:-0.14, grip:0.93 },
  Bow_Wooden2: { len:0.82, pitch:1.48, yaw:-0.20, roll:-0.26, fwd:-0.62, up:-0.03, side: 0.01, grip:0.62 },

  /* Stock weapons carry the artist's own placement, so they start neutral — length 1 and
     no rotation means "exactly as the character that owns it holds it". */
  // the WAND: same model as the cleric staff, scaled down
  Staff_Cleric: { len:0.72, pitch:0, yaw:0, roll:0, fwd:0, up:0, side:0, shaft:0 },
  Staff_Wizard: { len:1, pitch:0, yaw:0, roll:0, fwd:0, up:0, side:0, shaft:0 },
  Sword_Knight: { len:1, pitch:0, yaw:0, roll:0, fwd:0, up:0, side:0, shaft:0 },
  Dagger_Rogue: { len:1, pitch:0, yaw:0, roll:0, fwd:0, up:0, side:0, shaft:0 },
  Bow_Ranger:   { len:1, pitch:0, yaw:0, roll:0, fwd:0, up:0, side:0, shaft:0 },
};

const STOCK_WEAPONS = {
  Staff_Cleric:  { from:'Cleric',  node:'Cleric_Staff'  },
  Staff_Wizard:  { from:'Wizard',  node:'Wizard_Staff'  },
  Sword_Knight:  { from:'Warrior', node:'Warrior_Sword' },
  Dagger_Rogue:  { from:'Rogue',   node:'Rogue_Dagger'  },
  Bow_Ranger:    { from:'Ranger',  node:'Ranger_Bow'    },
};

/* E2: THE EQUIPPED WEAPON DECIDES THE MODEL.
   Oliver: "the new weapon models are still not in the game. Only the default class weapons show."
   The models were never missing - all 28 are loaded, tuned and reachable. The link was: WEAP.name
   was only ever set to the archetype's DEFAULT_WEAPON (or the first model the archetype allowed),
   so a warrior carried the plain Sword whatever was actually in his hands, and every tuned model
   sat unused.
   Where a family has several models the choice is by RARITY, so a legendary looks like one - the
   golden variants exist for exactly that and were otherwise dead files. Anything unmapped falls
   through to the archetype default, which is the old behaviour and a safe floor. */
const ART_MODELS = {
  sword:      ['Sword', 'Sword_2', 'Sword_Golden'],
  great:      ['Claymore'],
  axe:        ['Axe_Small', 'Axe', 'Axe_Double', 'Axe_Double_Golden'],
  hammer:     ['Hammer_Small', 'Hammer_Double', 'Hammer_Double_Golden'],
  dagger:     ['Dagger', 'Dagger_2', 'Dagger_Golden'],
  bow:        ['Bow_Wooden', 'Bow_Wooden2', 'Bow_Evil', 'Bow_Golden'],
  cross:      ['Crossbow'],
  javelin:    ['Spear'],
  spear:      ['Spear'],
  scythe:     ['Scythe'],
  staff:      ['Staff_Wizard'],
  wand:       ['Staff_Cleric'],
  tome:       ['Staff_Cleric'],
  orb:        ['Staff_Cleric'],
  spellblade: ['Sword_Knight'],
  /* No `flintlock` and no `fist`, ON PURPOSE. There is no pistol model in any kit and the Monk is
     unarmed by design; a stand-in would put a sword-shaped pistol in a pirate's hand, which is
     worse than the archetype default. */
};
const RARITY_RANK = { common:0, uncommon:1, rare:1, epic:2, legendary:3, mythic:3 };
window.__aerthWeapon=(w,tint)=>inspectWeapon(w,w?.slot?null:modelForWeapon(w),tint,modelForWeapon);
function modelForWeapon(w){
  if(!w || !w.art) return null;
  const list = ART_MODELS[w.art];
  if(!list || !list.length) return null;
  const r = RARITY_RANK[String(w.rarity || 'common').toLowerCase()] || 0;
  return list[Math.min(list.length - 1, r)];
}

const DEFAULT_WEAPON = {
  Warrior: 'Sword', Cleric: 'Staff_Cleric', Rogue: 'Dagger',
  Ranger:  'Bow_Wooden', Wizard: 'Staff_Wizard', Monk: null,
};

const WEAP = { on:true, name:'Sword', len:1.0, roll:0.10, pitch:0.10, yaw:-3.20,
               fwd:0, up:-0.39, side:-0.03, grip:0.72, shaft:0, hideStock:true };

/* The 28 staged weapon files. The archetype rules above are ported and correct, but the equip
   machinery is a later batch — the RPG models already carry their own weapon geometry, so the
   character is armed without it. */
const WEAPONS_FILE = ['Arrow','Axe','Axe_Double','Axe_Double_Golden','Axe_Small','Bow_Evil',
  'Bow_Golden','Bow_Wooden','Bow_Wooden2','Claymore','Dagger','Dagger_2','Dagger_Golden',
  'Hammer_Double','Hammer_Double_Golden','Hammer_Small','Scythe','Shield_Celtic_Golden',
  'Shield_Heater','Shield_Heater_2','Shield_Round','Shield_Round_2','Spear','Sword','Sword_2',
  'Sword_Big','Sword_Golden','Sword_big_Golden'];

function eyeModel(){ return HERO3D.model || 'Warrior'; }
function storedFrame(model){ return FACE_FRAMES[model] || null; }
function eyeLoadFor(model){
  Object.assign(EYE, EYE_DEFAULT, (FACE_PRESETS[model] || {}).eye || {});
}
function mouthLoadFor(model){
  Object.assign(MOUTH, MOUTH_DEFAULT, (FACE_PRESETS[model] || {}).mouth || {});
}
function findHeadBone(actor){
  let head = null;
  actor.root.traverse(o => { if(!head && o.isBone && /^head$/i.test(o.name.replace(/[^a-z]/gi,''))) head = o; });
  return head;
}
/* Frames are DATA here, always. The slice falls back to measuring for an unknown model; in the
   game every model has a frozen frame, so measurement is never reached and a face cannot drift. */
function headMetrics(actor){
  const f = storedFrame(actor.model || eyeModel());
  if(!f) return null;
  const head = findHeadBone(actor);
  return head ? frameToMetrics(f, head) : null;
}
function clearEyes(actor){
  if(!actor || !actor._eyes) return;
  for(const m of actor._eyes){ if(m.parent) m.parent.remove(m); }
  actor._eyes = null;
}
function clearMouth(actor){
  if(!actor || !actor._mouth) return;
  if(actor._mouth.parent) actor._mouth.parent.remove(actor._mouth);
  actor._mouth = null;
}

function frameToMetrics(f, head){
  const FWD0 = new THREE.Vector3().fromArray(f.fwd0);
  const UP   = new THREE.Vector3().fromArray(f.up);
  const FWD  = FWD0.clone();
  let RIGHT  = new THREE.Vector3().crossVectors(UP, FWD).normalize();
  if(EYE.faceYaw){
    FWD.applyAxisAngle(UP, EYE.faceYaw).normalize();
    RIGHT = new THREE.Vector3().crossVectors(UP, FWD).normalize();
  }
  if(EYE.facePitch) FWD.applyAxisAngle(RIGHT, EYE.facePitch).normalize();
  return { head, w:f.w, h:f.h, d:f.d, cz:f.cz, minY:f.minY, maxY:f.maxY, eyeY:f.eyeY,
           centre:new THREE.Vector3().fromArray(f.centre), FWD, FWD0, UP, RIGHT, verts:-1, fromFrame:true };
}

function mouthTexture(shape, color){
  const key = shape + '|' + color;
  if(_mouthTex[key]) return _mouthTex[key];
  const S = 256, c = document.createElement('canvas');
  c.width = c.height = S;
  const x = c.getContext('2d');
  x.clearRect(0,0,S,S);
  x.strokeStyle = color; x.fillStyle = color;
  x.lineCap = 'round'; x.lineJoin = 'round';
  const LW = S*0.085; x.lineWidth = LW;
  const cx = S/2, cy = S/2, w = S*0.34, h = S*0.22;
  const curve = (dip) => {
    x.beginPath();
    x.moveTo(cx-w, cy - dip*0.5);
    x.quadraticCurveTo(cx, cy + dip, cx+w, cy - dip*0.5);
    x.stroke();
  };
  if(shape === 'line' || shape === 'flat'){
    if(!FACE_DETAIL_PREVIEW){x.beginPath();x.moveTo(cx-w,cy);x.lineTo(cx+w,cy);x.stroke();}else{
    x.lineWidth=LW*.62;x.beginPath();x.moveTo(cx-w,cy);x.quadraticCurveTo(cx,cy+S*.016,cx+w,cy);x.stroke();x.strokeStyle='#bc8d76';x.lineWidth=LW*.30;x.beginPath();x.moveTo(cx-w*.60,cy+LW*.8);x.quadraticCurveTo(cx,cy+LW*1.2,cx+w*.60,cy+LW*.8);x.stroke();}
  } else if(shape === 'smile'){
    curve(h*1.5);
  } else if(shape === 'frown'){
    curve(-h*1.5);
  } else if(shape === 'smirk'){
    x.beginPath(); x.moveTo(cx-w, cy+h*0.35);
    x.quadraticCurveTo(cx, cy+h*0.55, cx+w, cy-h*0.5); x.stroke();
  } else if(shape === 'o'){
    x.beginPath(); x.ellipse(cx, cy, w*0.46, h*1.15, 0, 0, Math.PI*2); x.fill();
  } else if(shape === 'open'){
    x.beginPath(); x.ellipse(cx, cy, w*0.72, h*1.5, 0, 0, Math.PI*2); x.fill();
  } else if(shape === 'grin'){
    // filled crescent — a wide open smile
    x.beginPath();
    x.moveTo(cx-w, cy-h*0.35);
    x.quadraticCurveTo(cx, cy+h*2.0, cx+w, cy-h*0.35);
    x.closePath(); x.fill();
  } else if(shape === 'teeth'){
    x.beginPath();
    x.moveTo(cx-w, cy-h*0.35);
    x.quadraticCurveTo(cx, cy+h*2.0, cx+w, cy-h*0.35);
    x.closePath(); x.fill();
    x.strokeStyle = '#f4efe4'; x.lineWidth = LW*0.85;
    x.beginPath(); x.moveTo(cx-w*0.82, cy-h*0.18); x.lineTo(cx+w*0.82, cy-h*0.18); x.stroke();
  }
  (window.__mouthCanvases = window.__mouthCanvases || {})[shape] = c;
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  _mouthTex[key] = t;
  return t;
}

// Wizard Face includes two separate sculpted eyebrow islands. Remove only their
// original indexed triangles; the shared fitted eyebrows supply every selected style.
// Source: public/slice3d/assets/chars/Wizard.gltf, Face mesh POSITION accessor 7.
const wizardBrowTriangles=new Set([5556, 5559, 5562, 5565, 5568, 5571, 5574, 5577, 5580, 5583, 5586, 5589, 5592, 5595, 5598, 5601, 5604, 5607, 5610, 5613, 5616, 5619, 5622, 5625, 5628, 5631, 5634, 5637, 5640, 5643, 5646, 5649, 5652, 5655, 5658, 5661, 5664, 5667, 5670, 5673, 5676, 5679, 5682, 5685, 5688, 5691, 5694, 5697, 5700, 5703, 5706, 5709, 5712, 5715, 5718, 5721, 5724, 5727, 5730, 5733, 5736, 5739, 5742, 5745, 5748, 5751, 5754, 5757, 5760, 5763, 5766, 5769, 5772, 5775, 5778, 5781, 5784, 5787, 5790, 5793, 5796, 5799, 5802, 5805, 7608, 7611, 7614, 7617, 7620, 7623, 7626, 7629, 7632, 7635, 7638, 7641, 7644, 7647, 7650, 7653, 7656, 7659, 7662, 7665, 7668, 7671, 7674, 7677, 7680, 7683, 7686, 7689, 7692, 7695, 7698, 7701, 7704, 7707, 7710, 7713, 7716, 7719, 7722, 7725, 7728, 7731, 7734, 7737, 7740, 7743, 7746, 7749, 7752, 7755, 7758, 7761, 7764, 7767, 7770, 7773, 7776, 7779, 7782, 7785, 7788, 7791, 7794, 7797, 7800, 7803, 7806, 7809, 7812, 7815, 7818, 7821, 7824, 7827, 7830, 7833, 7836, 7839, 7842, 7845, 7848, 7851, 7854, 7857]);
// Cache translucent copies separately. Equipment and portrait rigs can share base materials.
const occlusionMaterials=new WeakMap();
function fadeActor(root,opacity,restore){
  const faded=original=>{
    let m=occlusionMaterials.get(original);
    if(!m){
      m=original.clone();m.transparent=true;m.depthWrite=false;
      occlusionMaterials.set(original,m);
      const release=()=>{original.removeEventListener('dispose',release);occlusionMaterials.delete(original);m.dispose();};
      original.addEventListener('dispose',release);
    }
    if(m.color)m.color.copy(original.color);
    if(m.emissive)m.emissive.copy(original.emissive);
    m.opacity=original.opacity*opacity;
    return m;
  };
  root.traverse(n=>{
    if(!n.isMesh||!n.material)return;
    const original=n.material;
    restore.push([n,original]);
    n.material=Array.isArray(original)?original.map(faded):faded(original);
  });
}
const wizardFaceGeometry=new WeakMap();
function replaceNativeBrows(root,model){
 if(model!=='Wizard')return;
 root.traverse(o=>{if(!o.isMesh||o.name!=='Face'||o.geometry.userData.fittedBrows)return;const original=o.geometry;if(original.index?.count!==7860)return;
 let fitted=wizardFaceGeometry.get(original);if(!fitted){fitted=original.clone();const source=original.index.array,next=[];for(let i=0;i<source.length;i+=3)if(!wizardBrowTriangles.has(i))next.push(source[i],source[i+1],source[i+2]);fitted.setIndex(next);fitted.userData.fittedBrows=true;wizardFaceGeometry.set(original,fitted);}o.geometry=fitted;
 });
}

function addEyes(actor, useSaved){
  if(!actor) return null;
  clearEyes(actor);
  replaceNativeBrows(actor.root,actor.model||eyeModel());
  if(useSaved !== false) eyeLoadFor(actor.model || eyeModel());
  if(!EYE.on) return null;
  const M = headMetrics(actor);
  if(!M) return null;
  const SGN = EYE.flip ? -1 : 1;
  const adjust=window.BFFaceOptions.normalize(actor.faceAdjust);

  const made = [];
  const mk = (geo, col) => {
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({
      color: col, depthTest: !EYE.onTop, depthWrite: !EYE.onTop }));
    m.userData._eye = true; m.renderOrder = EYE.onTop ? 999 : 3;
    return m;
  };
  const R = M.w * EYE.size;
  for(const side of [-1, 1]){
    const g = new THREE.Group(); g.userData._eye = true;
    /* Iris and pupil are flat DISCS stacked just proud of the sclera, not spheres nested
       inside it. As spheres the pupil sat entirely within the iris sphere's volume; with
       depth testing off, draw order hid the problem, but the moment 'draw through head'
       was unticked the iris correctly occluded the pupil and it vanished. Discs cannot
       intersect each other, so the layering holds in both modes.

       They keep depthTest (so the head still hides the eye when you look from behind) but
       skip depthWrite and use renderOrder to stack, which avoids z-fighting against the
       sclera surface they sit on. */
    const frontZ = R * 0.55;
    if(EYE.showWhite){
      const w = mk(new THREE.SphereGeometry(1, 14, 10), EYE.white);
      w.scale.set(R, R*EYE.squash, frontZ); g.add(w);
    }
    const irR = R * EYE.irisSz * 0.9;
    /* THE PLAYER'S CHOSEN EYE COLOUR. Character creation has always offered eight of them and the
       3D hero never read any: the iris came from FACE_PRESETS per MODEL, so the choice changed a
       voxel character nobody sees any more and did nothing to the one you play. Same dead option
       as hairstyle, but worth wiring up rather than removing - it is the only cosmetic choice left
       once hair goes, and now it is visible on your actual face. */
    const _pick = (function(){ try { const m = window.__BF_META && window.__BF_META(); return m && m.eyeColor; } catch(e){ return null; } })();
    const ir = mk(new THREE.CircleGeometry(1, 20), actor.eyeColor || _pick || EYE.iris);
    ir.userData._iris = true;
    ir.scale.setScalar(irR);
    ir.position.z = frontZ * 0.995;
    ir.material.depthWrite = false; ir.renderOrder = (EYE.onTop ? 999 : 3) + 1;
    g.add(ir);
    const pu = mk(new THREE.CircleGeometry(1, 16), EYE.pupil);
    pu.scale.setScalar(irR * 0.5);
    pu.position.z = frontZ * 1.02;
    pu.material.depthWrite = false; pu.renderOrder = (EYE.onTop ? 999 : 3) + 2;
    g.add(pu);
    if(FACE_DETAIL_PREVIEW){
    // Small fitted facial details; all stay in the existing hand-placed eye frame.
    const rim=mk(new THREE.RingGeometry(irR*.86,irR,20),'#33413d');rim.position.z=frontZ*1.01;rim.material.depthWrite=false;rim.renderOrder=ir.renderOrder;g.add(rim);
    const shine=mk(new THREE.CircleGeometry(irR*.18,8),'#fff7df');shine.position.set(-irR*.25,irR*.30,frontZ*1.05);shine.material.depthWrite=false;shine.renderOrder=pu.renderOrder+1;g.add(shine);
    if(actor.browStyle!=='none'){const brow=mk(new THREE.BoxGeometry(R*1.65,R*.14,R*.12),(actor.model||eyeModel())==='Wizard'?'#a4a39b':'#594736');brow.position.set(0,R*EYE.squash*1.2,frontZ*.72);brow.rotation.z=actor.browStyle==='straight'?0:actor.browStyle==='focused'?side*.24:actor.browStyle==='raised'?-side*.13:side*.06;if(actor.browStyle==='raised')brow.position.y+=R*.35;brow.userData._brow=true;g.add(brow);}
    }


    /* Build the position from the head's own basis vectors: sideways along RIGHT, up
       along UP, outward along FWD. Works whichever way the bone happens to be oriented. */
    g.position.copy(M.centre)
      .addScaledVector(M.RIGHT, (side * EYE.spread + EYE.offX + adjust.eyeX*.0005) * M.w)
      .addScaledVector(M.UP,    (M.eyeY - (M.minY + M.h/2)) + M.h * (EYE.height+adjust.eyeY*.0005))
      .addScaledVector(M.FWD,   SGN * (M.d * (0.5 + EYE.depth)));
    g.lookAt(g.position.clone().addScaledVector(M.FWD, SGN * 10));
    g.rotateZ(-side * (EYE.tilt+adjust.eyeTilt*Math.PI/900));
    M.head.add(g);
    made.push(g);
  }
  actor._eyes = made;
  return { verts: M.verts };
}

function addMouth(actor, useSaved){
  if(!actor) return null;
  clearMouth(actor);
  if(useSaved !== false) mouthLoadFor(actor.model || eyeModel());
  if(!MOUTH.on) return null;
  const M = headMetrics(actor);
  if(!M) return null;

  const adjust=window.BFFaceOptions.normalize(actor.faceAdjust);
  const shape=MOUTH_SHAPES.includes(actor.mouthStyle)?actor.mouthStyle:MOUTH.shape;
  const tex = mouthTexture(shape, MOUTH.color);
  const mat = new THREE.MeshBasicMaterial({
    map: tex, transparent: true, alphaTest: 0.04,
    depthTest: !MOUTH.onTop, depthWrite: false, side: THREE.DoubleSide,
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1,1), mat);
  m.userData._mouthShape=shape;
  m.userData._eye = true;                       // excluded from head measurement
  m.renderOrder = MOUTH.onTop ? 999 : 3;
  const MSGN = MOUTH.flip ? -1 : 1;
  m.scale.set(M.w * MOUTH.width, M.w * MOUTH.height, 1);
  m.position.copy(M.centre)
    .addScaledVector(M.RIGHT, (MOUTH.offX+adjust.mouthX*.0005) * M.w)
    .addScaledVector(M.UP,  (M.eyeY - (M.minY + M.h/2)) + M.h * (MOUTH.y+adjust.mouthY*.0005))
    .addScaledVector(M.FWD, MSGN * (M.d * (0.5 + MOUTH.z)));
  m.lookAt(m.position.clone().addScaledVector(M.FWD, MSGN * 10));
  m.rotateZ(adjust.mouthTilt*Math.PI/900);
  M.head.add(m);
  actor._mouth = m;
  return { shape: MOUTH.shape };
}

/* Weapons. Same archetype rules and tuned transforms as the slice: a class may only carry what
   suits its body, which is what kept tuning to ~28 weapons instead of 168. */
function weaponsFor(model){
  const rules = ARCHETYPE_WEAPONS[model];
  if(!rules) return [];
  const all = WEAPONS_FILE.concat(Object.keys(STOCK_WEAPONS));
  return all.filter(w => rules.some(re => re.test(w)));
}
/* ── SAVED WEAPON FITS ───────────────────────────────────────────────────────
   Oliver, playtesting: "the handheld positions of the weapons are not in the exact location that I
   set them before... that didn't get stored from the test slice that we created."

   He is right that they are gone, and checking git says why they cannot be restored: the fit table
   has no revert in its history, so the values he tuned were never committed - they lived in a
   running page and died with it. There is nothing to put back, and inventing numbers and calling
   them his would be worse than saying so.

   What IS fixable is that this can never happen again. Fits now resolve through one more layer:

       defaults  <  per-weapon preset  <  per-model preset  <  SAVED OVERRIDE

   The override persists to localStorage the moment it is changed, survives reload, and exports as
   a paste-ready block for WEAPON_PRESETS so a tuning session ends in a commit rather than in a
   closed tab. Same shape as the level editor's edit list, and for the same reason: a tool whose
   output cannot reach the repository is a toy. */
/* OLIVER'S PER-CLASS TUNING, WHICH HE DID AND I TWICE FAILED TO FIND.
   He said: "I tuned each weapon for each class. You're wrong. Go find those values." He was right.
   The test slice saves weapon placement to localStorage under `bf_weap`, keyed 'Model|Weapon' -
   Warrior|Sword, Rogue|Scythe, and so on - which is exactly per-weapon-per-class. Its own comment
   even predicted this: "tuning that lives only in localStorage is lost to a cleared browser or
   another device." It was never lost, it was simply never READ by the game, which only ever loaded
   the small hard-coded tables.
   The slice and the game are served from the same origin, so the same localStorage is right there.
   The game now reads it, with the slice's own precedence: this body's entry first, then any older
   bare-weapon entry. */
const SLICE_LS = 'bf_weap';
let _sliceFits = (function(){
  try { return JSON.parse(localStorage.getItem(SLICE_LS) || '{}') || {}; } catch(e){ return {}; }
})();

const FIT_LS = 'bf_weapfits';
let _fitOverrides = (function(){
  try { return JSON.parse(localStorage.getItem(FIT_LS) || '{}') || {}; } catch(e){ return {}; }
})();
function fitSave(){ try { localStorage.setItem(FIT_LS, JSON.stringify(_fitOverrides)); } catch(e){} }

/* `model` is the BODY the presets are for, and it defaults to the local hero's. It exists because an
   ally can be a different class: the grip numbers are tuned per body, so loading the Warrior's
   presets to place a weapon in a Wizard's hand puts the staff through the wrist. Every existing
   caller passes nothing and therefore behaves exactly as before. */
function weaponFit(BODY, n){
  return Object.assign({}, WEAP_DEFAULT, WEAPON_PRESETS[n] || {},
                (WEAPON_PRESETS_BY_MODEL[BODY] || {})[n] || {},
                /* OLIVER'S TUNING, in the shape the slice ACTUALLY wrote it.
                   Read out of his Chrome profile to settle it rather than guessing again: origin
                   https://bladefall.pages.dev, key `bf_weap`, and the stored object is
                     { Warrior:{name:'Sword_Big', len,pitch,yaw,roll,fwd,up,side,grip}, Ranger:{...} }
                   - keyed by BODY at the top level with the weapon name INSIDE it, not by
                   'Body|Weapon' as weapKey() implied. My first reader looked up `Sword_Big` and
                   `Warrior|Sword_Big`; neither key exists, so it matched nothing - and I reported
                   the fix as done anyway without ever checking. Bodies stored: Warrior, Ranger,
                   Cleric, Wizard, Rogue. Weapons seen: Sword_Big, Spear, Shield_Heater,
                   Bow_Wooden1, Scythe, Hammer_Double, Axe.
                   All three shapes are accepted, because the slice has written more than one over
                   its life and every one of them is real tuning Oliver did by hand. */
                _sliceFits[n] || {},
                _sliceFits[BODY + '|' + n] || {},
                (function(){ var b = _sliceFits[BODY];
                             return (b && b.name === n) ? b : {}; })(),
                _fitOverrides[n] || {},
                (_fitOverrides['@'+BODY] || {})[n] || {},           // per-BODY, and it wins
                { name:n, on:true });
}
function weapLoadFor(model){ Object.assign(WEAP, weaponFit(model || eyeModel(), WEAP.name)); }

/* The live tuner. Nudge the weapon in your hand, see it move, and it is saved as you go.
   Deliberately keyed on the MODEL name rather than the game weapon, because the model is what the
   numbers actually describe - a Rare and a Legendary sword that share a mesh should share a grip. */
const FIT_FIELDS = ['pitch','yaw','roll','fwd','up','side','grip','len','shaft'];
window.__weapFit = {
  /* current values for the weapon being held */
  get(){ const o = {}; for(const k of FIT_FIELDS) o[k] = WEAP[k]; o.name = WEAP.name; return o; },
  /* nudge one field and persist. step defaults are sized to be VISIBLE in one press: rotations in
     ~3 degree taps, offsets in one-hundredths of an arm reach. */
  /* Which bucket a tweak lands in. Oliver's existing numbers were tuned on the WARRIOR body and
     every class currently wears them - but the bodies have different hands, which is why a weapon
     that sits right on one class sits wrong on another. `.body(true)` puts subsequent tweaks in a
     per-body bucket instead of the shared one, so tuning the Ranger's bow cannot disturb the
     Warrior's. Off by default, because a shared fix should stay shared. */
  body(on){ this._perBody = (on !== false); return 'tuning ' + (this._perBody ? ('the ' + eyeModel() + ' body only') : 'ALL bodies'); },
  _bucket(){
    if(!this._perBody) return _fitOverrides[WEAP.name] || (_fitOverrides[WEAP.name] = {});
    const k = '@' + eyeModel();
    const byBody = _fitOverrides[k] || (_fitOverrides[k] = {});
    return byBody[WEAP.name] || (byBody[WEAP.name] = {});
  },
  nudge(field, delta){
    if(FIT_FIELDS.indexOf(field) < 0) return null;
    const cur = this._bucket();
    const base = (cur[field] != null) ? cur[field] : WEAP[field];
    cur[field] = +( (base + delta).toFixed(3) );
    fitSave(); weapLoadFor();
    try { applyWeaponTransform(actor); } catch(e){}
    return cur[field];
  },
  set(field, v){
    if(FIT_FIELDS.indexOf(field) < 0) return null;
    const cur = this._bucket();
    cur[field] = +(+v).toFixed(3);
    fitSave(); weapLoadFor();
    try { applyWeaponTransform(actor); } catch(e){}
    return cur[field];
  },
  reset(name){
    const n = name || WEAP.name;
    delete _fitOverrides[n]; fitSave(); weapLoadFor();
    try { applyWeaponTransform(actor); } catch(e){}
    return 'reset ' + n;
  },
  all(){ return JSON.parse(JSON.stringify(_fitOverrides)); },
  /* What the slice actually has on this browser. Run this in the game's console on the machine
     Oliver tuned on and it lists every Model|Weapon pair he set. */
  slice(){
    const k = Object.keys(_sliceFits);
    if(!k.length) return 'nothing under "' + SLICE_LS + '" on this origin (' + location.origin + ')';
    return k.length + ' entries: ' + k.sort().map(function(x){
      var v = _sliceFits[x];
      return x + (v && v.name ? '(' + v.name + ')' : '');
    }).join(', ') + '  |  body: ' + eyeModel() + ', holding: ' + WEAP.name;
  },
  /* If the slice was tuned on a DIFFERENT origin (a localhost run, an older deploy), the game
     cannot see that localStorage. Copy what the slice page prints and paste it in here. */
  importJSON(str){
    try{
      const o = (typeof str === 'string') ? JSON.parse(str) : str;
      let n = 0;
      const fits = o.weapon || o;
      for(const k in fits){ _sliceFits[k] = fits[k]; n++; }
      if(o.weaponFrame){ Object.assign(WEAP_FRAME_ALL, o.weaponFrame);
        localStorage.setItem('bf_weapframe', JSON.stringify(WEAP_FRAME_ALL)); }
      try{ localStorage.setItem(SLICE_LS, JSON.stringify(_sliceFits)); }catch(e){}
      weapLoadFor(); equipForClass();
      return 'imported ' + n + ' entries · ' + this.slice();
    }catch(e){ return 'could not parse: ' + e.message; }
  },
  /* Paste-ready, so the browser-only tuning can finally become a commit. */
  exportSlice(){
    const NL = String.fromCharCode(10);
    const ks = Object.keys(_sliceFits).sort();
    if(!ks.length) return '// nothing in ' + SLICE_LS + ' on this origin';
    const perBody = {};
    for(const k of ks){
      const bar = k.indexOf('|');
      const body = bar > 0 ? k.slice(0, bar) : '*', weap = bar > 0 ? k.slice(bar+1) : k;
      (perBody[body] = perBody[body] || {})[weap] = _sliceFits[k];
    }
    return Object.keys(perBody).sort().map(function(b){
      const inner = Object.keys(perBody[b]).sort().map(function(w){
        const o = perBody[b][w];
        const body = FIT_FIELDS.filter(function(f){ return o[f] != null; })
                               .map(function(f){ return f + ':' + o[f]; }).join(', ');
        return '    ' + w + ': { ' + body + ' },';
      }).join(NL);
      return '  ' + b + ': {' + NL + inner + NL + '  },';
    }).join(NL);
  },
  /* Paste-ready for WEAPON_PRESETS in this file. The whole point: the session ends in a diff. */
  export(){
    const ks = Object.keys(_fitOverrides).sort();
    if(!ks.length) return '// no saved weapon fits';
    return ks.map(function(n){
      const o = _fitOverrides[n];
      const body = FIT_FIELDS.filter(function(k){ return o[k] != null; })
                             .map(function(k){ return k + ':' + o[k]; }).join(', ');
      return '  ' + (/^[A-Za-z_$][\w$]*$/.test(n) ? n : JSON.stringify(n)) + ': { ' + body + ' },';
    }).join('\n');
  },
};
const WEAP_DEFAULT = JSON.parse(JSON.stringify(WEAP));
const WEAPON_PRESETS_BY_MODEL = {
  Rogue: { Scythe: { len:1.20, pitch:3.14, yaw:0.26, roll:-2.84,
                     fwd:-0.04, up:0.01, side:-0.17, grip:0.29, shaft:0 } },
};

let renderer = null, scene = null, cam = null, actor = null, mixer = null;
let clips = {}, clock = null;
/* ANIMATION STATE BELONGS TO A BODY, NOT TO THIS FILE.
   `cur`, `_wasRolling` and `_wasAir` used to be module-level, which was correct while there was
   exactly one character on screen. Once allies started being drawn they all shared this one record,
   so whichever hero was queued last decided the pose for every body in the frame - your friend
   swung when you swung and stood when you stood. Each rig now carries its own. */
const _localAnim = { mixer: null, cur: null, wasRolling: false, wasAir: false, local: true };

/* ─────────────────────────────────────────────────────────────────────────────
   WEAPONS — ported verbatim from the slice.

   The archetype rules and Oliver's tuned transforms were already ported; this is the machinery
   that actually attaches a weapon. Copied out of public/slice3d/index.html rather than retyped,
   same reasoning as the faces: WEAPON_PRESETS holds tuned values and a transcription slip would
   silently move every weapon.

   Two paths, and any future change must be tested on BOTH — that split has already caused two
   bugs (the slide controls, then Length, each silently dead on one path):
     - FILE weapons load a .glb and are sized by matching the character's stock weapon length
     - STOCK weapons are lifted out of the character that owns them and inherit the artist's
       placement, so they need no tuning at all

   Weapon frames are read from WEAP_FRAME_ALL when present, exactly as in the slice, so a tuned
   transform cannot be reinterpreted by a change to how reach is measured.
   ───────────────────────────────────────────────────────────────────────────── */

/* Serialises overlapping equips. The slice declares this immediately before equipWeapon, so my
   function-boundary extraction missed it — a newer request must invalidate one still loading, or
   rapid changes stack copies of the weapon. */
/* Module-scope glTF loader. The ported slice code calls load() freely; in hero3d.js it was
   previously scoped inside boot(). Paths are rewritten onto ASSETS because the slice's relative
   'assets/...' does not resolve from /3d/. */
const _loader = new GLTFLoader();
const load = url => new Promise((res, rej) =>
  _loader.load(url.startsWith('assets/') ? ASSETS + url.slice(7) : url, res, undefined, rej));

/* Per-weapon length multipliers, relative to the character's stock weapon. Also from the slice
   - a claymore should read longer than a sword and a dagger shorter. */
const WEAPON_LEN = {
  Claymore:1.45, Sword_Big:1.4, Sword_big_Golden:1.4, Scythe:1.6, Spear:1.7,
  Hammer_Double:1.25, Hammer_Double_Golden:1.25, Axe_Double:1.2, Axe_Double_Golden:1.2,
  Dagger:0.62, Dagger_2:0.62, Dagger_Golden:0.62, Arrow:0.7,
  Bow_Wooden:1.15, Bow_Wooden2:1.15, Bow_Golden:1.15, Bow_Evil:1.15,
};

const WEAP_FRAME_VERSION = 1;
let WEAP_FRAME_ALL = {};
try { WEAP_FRAME_ALL = JSON.parse(localStorage.getItem('bf_weapframe') || '{}') || {}; } catch(e){}
function weapKey(model){ return (model || eyeModel()) + '|' + WEAP.name; }
function storedWeapFrame(model, name){
  const f = WEAP_FRAME_ALL[(model || eyeModel()) + '|' + (name || WEAP.name)];
  return f && Number.isFinite(f.reach) && f.reach > 0 && ['x','y','z'].includes(f.axis) && (f.half == null || Number.isFinite(f.half)) ? f : null;
}

/* Serialize mesh attachment. Each request owns its body/weapon fit snapshot, so an ally
   or live tuning change cannot alter another request while its asset is loading. */
let _equipQ = Promise.resolve(),_equipPending=0;
function queueEquip(fn){
  _equipPending++;
  const run = () => { try { return Promise.resolve(fn()).catch(() => null); }
                      catch(e){ return null; } };
  _equipQ = _equipQ.then(run, run).finally(()=>{_equipPending--;});
  return _equipQ;
}
const weapFrameSave = () => {};        // no persistence in the game build; presets are the source
const weapSave = () => {};

const VIL = '';                        // unused here; kept so ported code needs no edits
const _terCache = {};

function relight(m){
  if(!m || !m.isMeshBasicMaterial) return m;
  const lit = new THREE.MeshLambertMaterial({
    map: m.map || null,
    color: m.color ? m.color.clone() : new THREE.Color('#ffffff'),
    transparent: m.transparent, opacity: m.opacity,
    alphaTest: m.alphaTest, side: m.side, vertexColors: m.vertexColors
  });
  lit.name = m.name;
  return lit;
}
function relightWeapon(m){
  m=relight(m);
  // Imported metal-only materials have no reflection map in the browser scene and render black.
  if(m?.isMeshStandardMaterial&&!m.envMap&&!m.metalnessMap){m.metalness=Math.min(m.metalness,.25);m.roughness=Math.max(m.roughness,.55);}
  return m;
}

const _lenOf = obj => {
  const b = new THREE.Box3().setFromObject(obj), sz = b.getSize(new THREE.Vector3());
  return Math.max(sz.x, sz.y, sz.z) || 1;
};

function weaponRig(actor){
  let bone = null;
  actor.root.traverse(o => { if(!bone && o.isBone && /^weaponr$/i.test(o.name.replace(/[^a-z]/gi,''))) bone = o; });
  if(!bone) return null;
  let stock = null;
  for(const c of bone.children){ if(!c.isBone && !c.userData._weap && !c.userData.classLookRoot){ stock = c; break; } }
  return { bone, stock };
}


function clearWeapon(actor,dispose=true){
  if(!actor) return;
  /* Sweep the WHOLE actor, not just the weapon bone. Belt and braces: if any future path
     ever parents a weapon somewhere unexpected, this still finds it, so a stray copy can
     never accumulate again. Cheap — it is a handful of nodes. */
  const strays = [];
  actor.root.traverse(o => { if(o.userData && o.userData._weap) strays.push(o); });
  const paintMaterials=new Set();
  for(const o of strays){for(const m of (Array.isArray(o.material)?o.material:[o.material]))if(m?.userData?._weaponPaint)paintMaterials.add(m);if(o.parent)o.parent.remove(o);}
  if(dispose)for(const m of paintMaterials)m.dispose();
  if(dispose)for(const o of strays){if(o.userData.weaponGlowAura)o.material?.dispose();if(o.userData.weaponGlowEdge){o.geometry?.dispose();o.material?.dispose();}if(o.userData.gripGeometryOwned)o.geometry?.dispose();if(o.userData.signaturePart){o.geometry?.dispose();if(!paintMaterials.has(o.material))o.material?.dispose();}}
  const rig = weaponRig(actor);
  if(rig && rig.stock) rig.stock.visible = true;    // restore the character's own weapon
  actor._weap = null;
  actor._weapGrip = null;
}




function applyWeaponTransform(actor, fit){
  if(actor && !actor.root) actor = actor._weaponHolder;
  const WEAP = fit || Object.assign({hideStock:true}, window.__weapFit.get());
  const g = actor && actor._weapGrip;
  if(!g || !g.holder) return false;
  actor.fit = {...WEAP};
  const holder = g.holder, reach = g.reach || 1, axis = g.axis || 'y';

  holder.rotation.set(WEAP.pitch, WEAP.yaw, WEAP.roll);
  holder.scale.setScalar(g.baseScale * (g.usesLen ? WEAP.len : 1));
  // file weapons carry Length on the outer wrap; rescale from the recorded len==1 baseline
  if(g.wrap && g.lenBase) g.wrap.scale.copy(g.lenBase).multiplyScalar(WEAP.len);
  holder.position.set(WEAP.side * reach, WEAP.up * reach, WEAP.fwd * reach);
  if(WEAP.shaft){
    const along = new THREE.Vector3(axis==='x'?1:0, axis==='y'?1:0, axis==='z'?1:0)
      .applyEuler(holder.rotation);
    holder.position.addScaledVector(along, WEAP.shaft * reach);
  }
  // grip point moves the mesh along its own axis inside the holder
  if(g.children && g.half != null){
    for(const c of g.children){
      c.position.copy(c.userData._basePos);
      c.position[axis] += g.half * (WEAP.grip * 2);
    }
  }
  const rig = weaponRig(actor);
  if(rig && rig.stock) rig.stock.visible = !WEAP.hideStock;
  return true;
}


async function loadStockWeapon(key){
  const def = STOCK_WEAPONS[key]; if(!def) return null;
  const g = await load(`assets/chars/${def.from}.gltf`).catch(()=>null);
  if(!g) return null;
  let src = null;
  g.scene.traverse(o => { if(!src && o.name === def.node) src = o; });
  if(!src) return null;
  const holder = new THREE.Group();
  src.updateWorldMatrix(true, false);
  src.traverse(o => {
    if(!o.isMesh) return;
    const m = new THREE.Mesh(o.geometry, relightWeapon(o.material.clone()));
    m.castShadow = true; m.userData._weap = true;
    o.updateWorldMatrix(true, false);
    m.applyMatrix4(new THREE.Matrix4().copy(src.matrixWorld).invert().multiply(o.matrixWorld));
    holder.add(m);
  });
  if(!holder.children.length) return null;
  return { holder, pos: src.position.clone(), quat: src.quaternion.clone(), scale: src.scale.clone() };
}


/* `opts` is how an ALLY equips their own gear on their own body: { model, weapon }. Both default to
   the local hero's, so every pre-existing call is unchanged.
   THE STALENESS COUNTER IS PER HOLDER, not global, and that had to change with them. It was one
   module-level `_weapSeq`, which reads as "a newer request has started" and meant it while there was
   one character - with several rigs it means "a newer request for SOMEBODY", so arming an ally
   cancelled the local hero's in-flight load and left you holding nothing. */
async function equipWeapon(actor, opts){
  if(!actor) return null;
  const BODY = (opts && opts.model) || eyeModel();
  const seq = (actor._weapSeq = (actor._weapSeq || 0) + 1);   // anything older than this is stale
  clearWeapon(actor);
  const pw = (opts && 'weapon' in opts) ? opts.weapon
    : window.__BF3?.G?.p?.weapon;
  if(pw?.intrinsic==='pirate'||pw?.art==='flintlock'){
    const rig=weaponRig(actor);if(!rig)return null;
    let hand=null;actor.root.traverse(o=>{if(o.isBone&&o.name===rig.bone.parent.name.replace(/r$/i,'L'))hand=o;});
    if(!hand)return null;
    const makePart=(group,geometry,color,x,y,z)=>{const m=new THREE.Mesh(geometry,new THREE.MeshLambertMaterial({color}));m.position.set(x,y,z);m.castShadow=true;m.userData._weap=true;m.userData.signaturePart=true;group.add(m);return m;};
    // These grips are authored at the palm origin, in rig metres. Never inherit a sword mesh's offset or scale.
    const gun=new THREE.Group();gun.name='PirateFlintlock';gun.userData._weap=true;rig.bone.add(gun);
    // Barrel follows the fingers/forearm (+Y); grip crosses the fist (-X), like the artist's sword handle.
    gun.rotation.z=Math.PI/2;
    // WeaponR is above the palm. Center the handle inside the skinned fist, not at that socket.
    gun.position.fromArray((PALMS[BODY]||PALMS.Warrior).right);
    makePart(gun,new THREE.BoxGeometry(.12,.24,.12),'#65432c',0,0,0).rotation.z=-.18;
    makePart(gun,new THREE.BoxGeometry(.51,.095,.115),'#805333',.21,.14,0);
    makePart(gun,new THREE.CylinderGeometry(.047,.058,.57,12),'#687581',.24,.20,0).rotation.z=-Math.PI/2;
    makePart(gun,new THREE.TorusGeometry(.052,.013,5,12),'#be9b52',.525,.20,0).rotation.y=Math.PI/2;
    const muzzle=makePart(gun,new THREE.CylinderGeometry(.037,.037,.007,12),'#161c23',.531,.20,0);muzzle.rotation.z=-Math.PI/2;muzzle.name='PirateMuzzle';
    makePart(gun,new THREE.TorusGeometry(.064,.012,5,10),'#be9b52',.105,-.01,0);
    makePart(gun,new THREE.BoxGeometry(.035,.08,.035),'#be9b52',-.065,.245,0).rotation.z=-.4;
    if(pw.intrinsic==='pirate'){
    const saber=new THREE.Group();saber.name='PirateSaber';saber.userData._weap=true;saber.userData.pirateSaber=true;
    // The left fist has its own origin; mirroring WeaponR puts the handle against its outside face.
    saber.position.fromArray((PALMS[BODY]||PALMS.Warrior).left);hand.add(saber);
    saber.rotation.z=-Math.PI/2; // left-hand mirror: blade exits at the thumb (+X), not along the fingers
    makePart(saber,new THREE.CylinderGeometry(.044,.05,.22,8),'#382c26',0,0,0);
    makePart(saber,new THREE.SphereGeometry(.061,8,5),'#bc984e',0,-.14,0);
    const guard=makePart(saber,new THREE.TorusGeometry(.105,.018,5,12,Math.PI),'#c2a15d',0,0,0);guard.rotation.z=Math.PI/2;
    makePart(saber,new THREE.BoxGeometry(.25,.035,.07),'#c2a15d',0,.125,0);
    const blade=new THREE.Shape();blade.moveTo(-.047,.14);blade.lineTo(.06,.14);blade.lineTo(.108,.72);blade.quadraticCurveTo(.12,1.06,.018,1.27);blade.lineTo(-.018,.98);blade.lineTo(-.047,.14);
    const bladeMesh=makePart(saber,new THREE.ExtrudeGeometry(blade,{depth:.025,bevelEnabled:false,curveSegments:5}),'#c1d2de',0,0,-.0125);
    bladeMesh.material.emissive.set('#111820');}
    if(rig.stock)rig.stock.visible=false;
    if(!opts.pack){trimWeapon(gun,pw,'gun');const saber=actor.root.getObjectByName('PirateSaber');if(saber)trimWeapon(saber,pw,'saber')}
    actor._weap=gun;actor._weapGrip=null;
    return {name:pw.intrinsic==='pirate'?'Flintlock & Saber':'Flintlock',intrinsic:pw.intrinsic,paired:pw.intrinsic==='pirate',grip:'palm-local'};
  }
  if(pw?.art==='cross'){
    const rig=weaponRig(actor);if(!rig)return null;
    const grip=new THREE.Group();grip.name='WeaponPalmGrip';grip.userData._weap=true;
    grip.userData.gripProfile={name:'Crossbow',kind:'crossbow',support:.32,supportPoint:[.18,-.07,-.106]};
    grip.position.fromArray((PALMS[BODY]||PALMS.Warrior).right);
    grip.rotation.z=Math.PI/2;grip.add(makeCrossbow());if(!opts.pack)trimWeapon(grip,pw,"cross");rig.bone.add(grip);if(rig.stock)rig.stock.visible=false;
    actor._weap=grip;actor._weapGrip=null;actor.fit={name:'Crossbow',anatomical:true};
    return {name:'Crossbow',anatomical:true,body:BODY};
  }
  const name = opts?.name || modelForWeapon(pw) || (pw?.art === 'fist' ? null : DEFAULT_WEAPON[BODY]);
  if(!name){
    const rig = weaponRig(actor);
    if(rig?.stock) rig.stock.visible = false;
    actor.fit = null;
    return {name:null, unarmed:true};
  }
  // Runtime gear follows inventory. The studio's archetype list only filters its picker.
  const WEAP = weaponFit(BODY, name);
  actor.fit = WEAP;
  const rig = weaponRig(actor);
  if(!rig) return null;

  if(WEAPON_GRIPS[name]&&pw?.art&&!opts.pack)return forgeWeapon(actor,rig,PALMS[BODY]||PALMS.Warrior,name,WEAPON_GRIPS[name],pw);
  if(WEAPON_GRIPS[name]){
    let content;
    if(STOCK_WEAPONS[name]){
      const source=await loadStockWeapon(name);if(!source||seq!==actor._weapSeq)return null;
      content=source.holder;
    }else{
      const source=await load(`assets/weapons/${name}.glb`).catch(()=>null);if(!source||seq!==actor._weapSeq)return null;
      content=new THREE.Group();source.scene.updateMatrixWorld(true);
      source.scene.traverse(o=>{
        if(!o.isMesh)return;
        const materials=(Array.isArray(o.material)?o.material:[o.material]).map(m=>relightWeapon(m.clone()));
        const mesh=new THREE.Mesh(o.geometry,Array.isArray(o.material)?materials:materials[0]);
        mesh.name=o.name;mesh.applyMatrix4(o.matrixWorld);mesh.castShadow=true;mesh.userData._weap=true;content.add(mesh);
      });
    }
    if(seq!==actor._weapSeq)return null;
    let peak=0;content.traverse(o=>{if(o.isMesh)for(const m of (Array.isArray(o.material)?o.material:[o.material]))if(m.color)peak=Math.max(peak,m.color.r,m.color.g,m.color.b);});
    if(peak>1e-3&&peak<.72)content.traverse(o=>{if(o.isMesh)for(const m of (Array.isArray(o.material)?o.material:[o.material]))if(m.color)m.color.multiplyScalar(.72/peak);});
    return attachGrip(actor,rig,BODY,name,content);
  }

  /* Stock weapons take a different path: they arrive with the transform the artist gave
     them, which is by definition correct for this rig, so they skip the measure-and-scale
     step entirely and need no tuning. */
  if(STOCK_WEAPONS[WEAP.name]){
    const st = await loadStockWeapon(WEAP.name);
    if(seq !== actor._weapSeq || !st) return null;
    const wrapS = new THREE.Group();
    wrapS.userData._weap = true;
    wrapS.add(st.holder);
    wrapS.position.copy(st.pos); wrapS.quaternion.copy(st.quat); wrapS.scale.copy(st.scale);
    st.holder.rotation.set(WEAP.pitch, WEAP.yaw, WEAP.roll);
    st.holder.scale.setScalar(WEAP.len);
    /* Stock weapons were skipping the slide controls entirely. Inheriting the artist's
       transform is right for the STARTING position, but it should not mean the staffs and
       wands cannot then be nudged like everything else. Same maths as the file path, with
       reach taken from the piece's own size. */
    const sb = new THREE.Box3().setFromObject(st.holder);
    const ss = sb.getSize(new THREE.Vector3());
    const sreach = Math.max(ss.x, ss.y, ss.z) || 1;
    {
      const wf = storedWeapFrame(BODY, WEAP.name);
      const ax = (ss.y >= ss.x && ss.y >= ss.z) ? 'y' : (ss.x >= ss.z ? 'x' : 'z');
      actor._stockGrip = { holder: st.holder, reach: wf ? wf.reach : sreach,
                           axis: wf && wf.axis ? wf.axis : ax,
                           half: null, children: null, baseScale: 1, usesLen: true };
    }
    st.holder.position.set(WEAP.side * sreach, WEAP.up * sreach, WEAP.fwd * sreach);
    if(WEAP.shaft){
      const ax = (ss.y >= ss.x && ss.y >= ss.z) ? 'y' : (ss.x >= ss.z ? 'x' : 'z');
      const along = new THREE.Vector3(ax==='x'?1:0, ax==='y'?1:0, ax==='z'?1:0)
        .applyEuler(st.holder.rotation);
      st.holder.position.addScaledVector(along, WEAP.shaft * sreach);
    }
    clearWeapon(actor);              // NB this nulls _weapGrip, so assign it after
    rig.bone.add(wrapS);
    if(rig.stock && WEAP.hideStock) rig.stock.visible = false;
    actor._weap = wrapS;
    actor._weapGrip = actor._stockGrip;
    actor._stockGrip = null;
    applyWeaponTransform(actor, WEAP);
    return { name: WEAP.name, stockModel: true };
  }

  const g = await load(`assets/weapons/${WEAP.name}.glb`).catch(()=>null);
  // a newer request started while this one was loading — drop this result on the floor
  if(seq !== actor._weapSeq) return null;
  if(!g) return null;

  const holder = new THREE.Group();
  holder.userData._weap = true;
  const wmats = [];
  g.scene.traverse(o => {
    if(!o.isMesh) return;
    const m = new THREE.Mesh(o.geometry, relightWeapon(o.material.clone()));
    m.castShadow = true; m.userData._weap = true;
    o.updateWorldMatrix(true, false); m.applyMatrix4(o.matrixWorld);
    (Array.isArray(m.material) ? m.material : [m.material]).forEach(mm => mm && wmats.push(mm));
    holder.add(m);
  });
  if(!holder.children.length) return null;

  /* This pack shipped OBJ-only and was batch-converted, which carried very dim diffuse
     values across (a steel blade came through at 0.21 grey, some parts at 0.02). Against
     this scene's lighting they render as black silhouettes. Lift the whole weapon by ONE
     factor derived from its brightest material, so gold still reads brighter than steel
     and steel brighter than wood — normalising each material separately would flatten
     exactly the contrast that makes them readable. */
  let peak = 0;
  for(const mm of wmats){ if(mm.color) peak = Math.max(peak, mm.color.r, mm.color.g, mm.color.b); }
  if(peak > 1e-3 && peak < 0.72){
    const k = 0.72 / peak;
    for(const mm of wmats){ if(mm.color) mm.color.multiplyScalar(k); }
  }

  // centre on its own origin so rotation behaves predictably
  const bb = new THREE.Box3().setFromObject(holder);
  const mid = bb.getCenter(new THREE.Vector3());
  const sz  = bb.getSize(new THREE.Vector3());
  const axis = (sz.y >= sz.x && sz.y >= sz.z) ? 'y' : (sz.x >= sz.z ? 'x' : 'z');
  for(const c of holder.children){ c.position.sub(mid); }
  // pivot at the grip end rather than the middle, so it sits in the fist not through it
  const half = (axis === 'y' ? sz.y : axis === 'x' ? sz.x : sz.z) / 2;
  for(const c of holder.children){ c.position[axis] += half * (WEAP.grip * 2); }

  const wrap = new THREE.Group();
  wrap.userData._weap = true;
  wrap.add(holder);

  // COPY THE ARTIST'S PLACEMENT rather than inventing one
  if(rig.stock){
    wrap.position.copy(rig.stock.position);
    wrap.quaternion.copy(rig.stock.quaternion);
    wrap.scale.copy(rig.stock.scale);
  }
  if(seq !== actor._weapSeq) return null;
  clearWeapon(actor);                  // belt and braces: nothing else may be attached
  rig.bone.add(wrap);
  actor.root.updateMatrixWorld(true);

  // match the stock weapon's on-screen length, then apply the per-weapon multiplier
  const want = (rig.stock ? _lenOf(rig.stock) : 0.8) * (WEAPON_LEN[WEAP.name] || 1) * WEAP.len;
  const got  = _lenOf(wrap);
  if(got > 1e-5) wrap.scale.multiplyScalar(want / got);
  /* Length is applied to the OUTER wrap here, not the holder. The fast slider path needs the
     scale that corresponds to len == 1 so it can rescale without re-measuring — otherwise
     dragging Length does nothing until the model is reloaded, which is exactly what broke. */
  const lenBase = wrap.scale.clone().divideScalar(WEAP.len || 1);

  let reach = Math.max(sz.x, sz.y, sz.z);
  let axisUse = axis, halfUse = half;
  {   // a locked frame wins, so a future change to how reach is measured cannot move it
    const wf = storedWeapFrame(BODY, WEAP.name);
    if(wf){ reach = wf.reach; axisUse = wf.axis || axis; if(wf.half != null) halfUse = wf.half; }
  }
  // remember the pieces the transform helper needs so slider drags never reload anything
  for(const c of holder.children) c.userData._basePos = c.position.clone().sub(
    new THREE.Vector3(axis==='x' ? half * (WEAP.grip*2) : 0,
                      axis==='y' ? half * (WEAP.grip*2) : 0,
                      axis==='z' ? half * (WEAP.grip*2) : 0));
  actor._weapGrip = { holder, reach, axis: axisUse, half: halfUse,
                      children: holder.children.slice(), baseScale: 1, usesLen: false,
                      wrap, lenBase };
  holder.rotation.set(WEAP.pitch, WEAP.yaw, WEAP.roll);
  /* Two different kinds of slide, and the missing one was the second.

     fwd/up/side move the weapon along the HAND's axes. Rotation is applied to the same
     object, so once a weapon is turned those sliders no longer line up with anything you
     can see — pushing a rotated spear along its own shaft means combining all three by
     trial and error. That is the dimension that felt absent.

     `shaft` moves it along the WEAPON's own long axis, after rotation. It is the
     "push it through the fist" control, and it stays intuitive at any orientation. */
  holder.position.set(WEAP.side * reach, WEAP.up * reach, WEAP.fwd * reach);
  if(WEAP.shaft){
    const along = new THREE.Vector3(
      axis === 'x' ? 1 : 0, axis === 'y' ? 1 : 0, axis === 'z' ? 1 : 0
    ).applyEuler(holder.rotation);
    holder.position.addScaledVector(along, WEAP.shaft * reach);
  }
  if(rig.stock && WEAP.hideStock) rig.stock.visible = false;
  actor._weap = wrap;
  applyWeaponTransform(actor, WEAP);
  return { name: WEAP.name, stock: !!rig.stock, want:+want.toFixed(3), got:+got.toFixed(3) };
}



/* Choose the weapon for the current class. Uses the archetype default where one exists, so a
   ranger draws a bow rather than whatever sorts first alphabetically. */
function localWeaponHolder(){
  if(!actor) return null;
  return actor._weaponHolder || (actor._weaponHolder = {root:actor, model:HERO3D._wrap});
}
function equipForClass(opts){
  const holder = localWeaponHolder(), body = eyeModel();
  if(!holder) return Promise.resolve(null);
  const weapon = window.__BF3?.G?.p?.weapon;
  return queueEquip(async () => {
    if(holder.root !== actor) return null;
    const r = await equipWeapon(holder, {model:body, weapon, ...opts});
    if(holder.root !== actor) return null;
    if(holder.fit) Object.assign(WEAP, holder.fit);
    HERO3D.weapon = r || {name:opts?.name || modelForWeapon(weapon), failed:true};
    return HERO3D.weapon;
  });
}

const weaponPaletteCache=new Map(),weaponHeadMasks=new WeakMap();
function weaponHeadMask(mesh,width,height,flipY){
 const triangles=mesh.userData.elementUvTriangles;if(!triangles?.length)return null;
 let mask=weaponHeadMasks.get(mesh);if(mask)return mask;
 const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';
 for(let i=0;i<triangles.length;i+=6){ctx.beginPath();for(let k=0;k<3;k++){const x=triangles[i+k*2]*width,v=triangles[i+k*2+1],y=(flipY?1-v:v)*height;k?ctx.lineTo(x,y):ctx.moveTo(x,y);}ctx.closePath();ctx.fill();}
 mask=ctx.getImageData(0,0,width,height).data;weaponHeadMasks.set(mesh,mask);return mask;
}
function colorWeapon(holder,w){
 if(!holder?._weap||!w||w.intrinsic==='pirate')return;
 if(holder._weap.userData.inkWeapon)return;
 if(w.art==='cross'){paintCrossbow(holder._weap,w);return;}
 const tint=weaponTint(w)||w.blade||'#d8dce0',key=w.art+'|'+tint;
 if(holder._paintNode===holder._weap&&holder._paintKey===key)return;holder._paintNode=holder._weap;holder._paintKey=key;
 holder._weap.traverse(o=>{if(o.userData.weaponGlowAura)return;if(o.name==='BowString'){o.material.color.set(weaponTint(w)||'#e8dcc1');return;}if(!o.isMesh)return;const accentSurface=!!weaponTint(w)&&!!o.userData.elementSurface,elementGold=!!weaponTint(w)&&holder.fit?.name?.includes('Golden');const list=Array.isArray(o.material)?o.material:[o.material];o.material=list.map(m=>{const out=(m.userData._weaponPaint||o.userData.signaturePart)?m:m.clone(),src=m.userData._weaponSource||m.map;out.userData._weaponSource=src;out.userData._weaponPaint=true;
 if(src?.image?.width){const k=src.uuid+'|'+tint+'|'+accentSurface+'|'+(o.userData.elementUvTriangles?.length?holder.fit?.name:'');let tex=weaponPaletteCache.get(k);if(!tex){const canvas=document.createElement('canvas');canvas.width=src.image.width;canvas.height=src.image.height;const ctx=canvas.getContext('2d');ctx.drawImage(src.image,0,0);const data=ctx.getImageData(0,0,canvas.width,canvas.height),rgb=hexRGB(tint),head=weaponTint(w)?weaponHeadMask(o,canvas.width,canvas.height,src.flipY):null;for(let i=0;i<data.data.length;i+=4){const h=rgb2hsv(...data.data.slice(i,i+3));if((head?.[i+3]>0&&h[2]>.1)||(h[2]>.35&&(accentSurface||h[1]<.28||h[0]>65))){tintPixel(data.data,i,rgb,.18+h[2]*.82);}}ctx.putImageData(data,0,0);tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;tex.flipY=src.flipY;weaponPaletteCache.set(k,tex);}out.map=tex;}else {const base=m.userData._weaponBaseColor||m.color.clone();out.userData._weaponBaseColor=base;const hsv=rgb2hsv(Math.round(base.r*255),Math.round(base.g*255),Math.round(base.b*255));if((accentSurface&&hsv[2]>.1)||(elementGold&&hsv[0]>=30&&hsv[0]<=65&&hsv[2]>.25))out.color.set(tint).multiplyScalar(.55+.45*hsv[2]);else if(hsv[2]>.35&&(hsv[1]<.28||hsv[0]>65))out.color.set(tint);else out.color.copy(base);}return out;});if(!Array.isArray(list)||list.length===1)o.material=o.material[0];});
}

function restoreEmotePose(A){if(A.sitRoot){A.sitRoot[0].position.copy(A.sitRoot[1]);A.sitRoot=null;}for(const [bone,q] of A.emoteBones||[])bone.quaternion.copy(q);A.emoteBones=[];for(const [node,visible] of A.emoteWeapons||[])node.visible=visible;A.emoteWeapons=[];}
window.__restoreChessNpc=restoreEmotePose;
window.__poseChessNpc=(p,root,anim)=>{applyEmotePose(p,root,anim);if(p.sitting){root.updateMatrixWorld(true);const hip=root.getObjectByName('UpperLegL');if(hip){root.position.y+=((window.BFSocial?.seatHeight||14)-hip.getWorldPosition(new THREE.Vector3()).y)*(p.seatBlend??1);root.updateMatrixWorld(true);}}};
function applyEmotePose(p,wrap,A){
 const e=p.dragonRide?{id:'ride',t:2}:p.sitting?{id:'sit',t:2}:p.emote;if(!e||e.t>=4||p.dead||p.downed)return;
 const t=e.t,smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);},blend=smooth(Math.min(t/.45,(4-t)/.5))*(e.id==='sit'&&Number.isFinite(p.seatBlend)?Math.max(0,Math.min(1,p.seatBlend)):1),s=Math.sin(t*Math.PI*2);
 const turn=(name,x=0,y=0,z=0)=>{const b=wrap.getObjectByName(name);if(!b)return;if(!A.emoteBones.some(v=>v[0]===b))A.emoteBones.push([b,b.quaternion.clone()]);b.rotateX(x*blend);b.rotateY(y*blend);b.rotateZ(z*blend);};
 // Model-space hand targets keep elbows outside the torso on every shared skeleton.
 const arm=(side,target,hint)=>{for(const name of ['UpperArm','LowerArm','Fist','Fist1','Fist2']){const b=wrap.getObjectByName(name+side);if(b)if(!A.emoteBones.some(v=>v[0]===b))A.emoteBones.push([b,b.quaternion.clone()]);}armTo(wrap,side,wrap.localToWorld(new THREE.Vector3(...target)),wrap.localToWorld(new THREE.Vector3(...hint)),null,blend);};
 if(e.id==='ride'){for(const side of ['R','L']){turn('UpperLeg'+side,-1.05,0,side==='R'?.8:-.8);turn('LowerLeg'+side,1.25);arm(side,[side==='R'?-.29:.29,1.15,.56],[side==='R'?-.62:.62,1.30,.22]);}turn('Torso',.12);}
 if(p.fishing)fishPose(p.fishing,turn,arm);
 else if(e.id==='sit'){for(const side of ['R','L']){turn('UpperLeg'+side,-1.45);turn('LowerLeg'+side,1.45);arm(side,[side==='R'?-.36:.36,1.05,.45],[side==='R'?-.62:.62,1.35,.12]);}const body=wrap.getObjectByName('Body');if(body){A.sitRoot=[body,body.position.clone()];body.position.y-=.4*blend;}}
 const chess=p.sitting&&window.BFSocial?.poseFor(p);
 if(chess){const target=new THREE.Vector3(chess.target.x,chess.target.y,chess.target.z);
  // The seated pose stays planted. Only the reaching arm moves; rotating Body
  // also dragged the head across the board and made the piece action look wrong.
  wrap.updateMatrixWorld(true);
 const hand=chess.arm||'R';for(const name of ['UpperArm','LowerArm','Fist','Fist1','Fist2']){const b=wrap.getObjectByName(name+hand);if(b&&!A.emoteBones.some(v=>v[0]===b))A.emoteBones.push([b,b.quaternion.clone()]);}
  const shoulder=wrap.getObjectByName('UpperArm'+hand),elbow=wrap.getObjectByName('LowerArm'+hand),wrist=wrap.getObjectByName('Fist'+hand);
  if(shoulder&&elbow&&wrist){const a=shoulder.getWorldPosition(new THREE.Vector3()),b=elbow.getWorldPosition(new THREE.Vector3()),c=wrist.getWorldPosition(new THREE.Vector3()),max=(a.distanceTo(b)+b.distanceTo(c))*.96;if(target.distanceTo(a)>max){const direction=target.clone().sub(a).normalize();target.copy(a).addScaledVector(direction,max);}}
  armTo(wrap,hand,target,wrap.localToWorld(new THREE.Vector3(hand==='R'?-.95:.95,1.25,.55)),null,chess.weight);}

 if(e.id==='wave'){arm('R',[-.57+.06*s,2.30,.18],[-.82,1.86,.12]);turn('FistR',0,0,.12*s);}
 if(e.id==='point'){arm('R',[-.35,1.82,.76],[-.65,1.65,.30]);turn('Head',0,-.08);}
 if(e.id==='cheer'){for(const side of ['R','L']){const sign=side==='R'?-1:1;arm(side,[sign*.60,2.48+.025*s,.15],[sign*.86,2.02,.12]);}turn('Head',-.06);}
 if(e.id==='bow'){const oldBlend=Math.min(1,t/.18,(4-t)/.25);const b=wrap.getObjectByName('Torso'),h=wrap.getObjectByName('Head');for(const [bone,x] of [[b,.65*Math.sin(Math.PI*Math.min(1,t/3.6))],[h,.2]])if(bone){A.emoteBones.push([bone,bone.quaternion.clone()]);bone.rotateX(x*oldBlend);}}
 // A grounded shoulder groove: planted feet, soft counter-rotation, hands clear of hips.
 if(e.id==='dance'){turn('Torso',.025, .09*s,.035*s);turn('Head',0,-.06*s);arm('R',[-.49,1.48+.07*s,.30],[-.73,1.42,.08]);arm('L',[.49,1.48-.07*s,.30],[.73,1.42,.08]);}
 // Hide attachments only; never the hand bones or skin. Restore original visibility next frame.
 wrap.traverse(node=>{if(node.userData?._weap||(!node.isBone&&node.parent?.isBone&&/^weapon[lr]$/i.test(node.parent.name))){A.emoteWeapons.push([node,node.visible]);node.visible=false;}});
}
// Build a render-only thrown copy through the SAME asset/grip/palette path as equipped gear.
window.__makeThrownWeapon=async w=>{
 if(!w||!['axe','dagger','javelin','scythe'].includes(w.art))return null;
 const root=new THREE.Group(),bone=new THREE.Bone();bone.name='WeaponR';root.add(bone);
 const holder={root};await equipWeapon(holder,{model:'Warrior',weapon:w});
 if(!holder._weap)return null;
 colorWeapon(holder,w);
 holder._weap.position.set(0,0,0);holder._weap.rotation.set(0,0,0);root.updateMatrixWorld(true);
 const out=new THREE.Group();out.name='Thrown '+holder.fit?.name;
 holder._weap.traverse(node=>{if(!node.isMesh||!node.visible)return;
  const geometry=node.geometry.clone().applyMatrix4(node.matrixWorld);geometry.scale(HERO3D.scale,HERO3D.scale,HERO3D.scale);geometry.rotateX(Math.PI/2);
  const materials=(Array.isArray(node.material)?node.material:[node.material]).map(m=>m.clone());
  const mesh=new THREE.Mesh(geometry,materials.length===1?materials[0]:materials);mesh.frustumCulled=false;out.add(mesh);
 });
 const center=new THREE.Box3().setFromObject(out).getCenter(new THREE.Vector3());for(const node of out.children)node.position.sub(center);
 out.userData.weapon={...w};out.userData.disposeProjectile=()=>{out.traverse(n=>{if(!n.isMesh)return;n.geometry.dispose();for(const m of (Array.isArray(n.material)?n.material:[n.material]))m.dispose();});};
 clearWeapon(holder);return out;
};

function movingCombatLegs(p,A,dt){
 if(A.local)HERO3D.locomotionOverlay=null;
 if(!p.onGround||p.dead||p.dodgeTimer>0||Math.hypot(p.vx||0,p.vz||0)<20||!(p.atkTimer>0||p.combatPose?.remaining>0))return;
 const clip=clips.Run||clips.Walk;if(!clip||!A.mixer)return;
 if(A.legRoot!==A.mixer.getRoot()){A.legRoot=A.mixer.getRoot();A.legTime=0;A.legTracks=clip.tracks.filter(t=>/^(Root|Body|Hips|UpperLeg[LR]|LowerLeg[LR]|Foot[LR]|PoleTarget[LR])\./.test(t.name)).map(t=>({binding:THREE.PropertyBinding.create(A.legRoot,t.name),sample:t.createInterpolant()}));}
 A.legTime=(A.legTime+dt*Math.max(.5,Math.hypot(p.vx||0,p.vz||0)/200))%clip.duration;
 for(const t of A.legTracks)t.binding.setValue(t.sample.evaluate(A.legTime),0);
 if(A.local)HERO3D.locomotionOverlay={clip:clip.name,tracks:A.legTracks.length,parents:['Root','Body','Hips'].filter(n=>clip.tracks.some(t=>t.name.startsWith(n+'.')))};
}

let _lastW = 0, _lastH = 0;
let _loaded = {}, _classNow = null;

/* Repaint the character in its class's colours.

   Same HSV classification as the slice: low-saturation pixels become the class metal, dark warm
   pixels become its leather, and skin/hair/eyes are only brightened so the tuned face is never
   recoloured. Cached per texture+class, so switching class twice costs nothing. */
const _skinCache = new Map();
function hexRGB(h){ const n = parseInt(String(h).replace('#',''), 16);
  return [ (n>>16)&255, (n>>8)&255, n&255 ]; }
function rgb2hsv(r,g,b){
  r/=255; g/=255; b/=255;
  const mx=Math.max(r,g,b), mn=Math.min(r,g,b), d=mx-mn;
  let hh=0;
  if(d>1e-6){
    if(mx===r) hh=60*(((g-b)/d)%6);
    else if(mx===g) hh=60*(((b-r)/d)+2);
    else hh=60*(((r-g)/d)+4);
  }
  if(hh<0) hh+=360;
  return [hh, mx<=0?0:d/mx, mx];
}
function tintPixel(px,i,rgb,lum){
  px[i]   = Math.min(255, rgb[0]*lum);
  px[i+1] = Math.min(255, rgb[1]*lum);
  px[i+2] = Math.min(255, rgb[2]*lum);
}

/* HSV -> RGB, needed for the hue remap below. */
function hsv2rgb(h,s,v){
  const c=v*s, x=c*(1-Math.abs(((h/60)%2)-1)), m=v-c;
  let r=0,g=0,b=0;
  if(h<60){r=c;g=x;} else if(h<120){r=x;g=c;} else if(h<180){g=c;b=x;}
  else if(h<240){g=x;b=c;} else if(h<300){r=x;b=c;} else {r=c;b=x;}
  return [(r+m)*255,(g+m)*255,(b+m)*255];
}
function repaintTexture(srcTex, skin){
  const img = srcTex.image;
  if(!img || !img.width) return srcTex;
  const key = (srcTex.uuid||'') + '|' + skin.id;
  if(_skinCache.has(key)) return _skinCache.get(key);
  const cvs = document.createElement('canvas');
  cvs.width = img.width; cvs.height = img.height;
  const ctx = cvs.getContext('2d', { willReadFrequently:true });
  ctx.drawImage(img, 0, 0, cvs.width, cvs.height);
  const data = ctx.getImageData(0,0,cvs.width,cvs.height), px = data.data;
  const metal = hexRGB(skin.armor||skin.metal), leather = hexRGB(skin.leather), lift = skin.lift || 1.0;
  for(let i=0;i<px.length;i+=4){
    if(px[i+3] < 8) continue;
    const hsv = rgb2hsv(px[i],px[i+1],px[i+2]);
    const lum = Math.min(1.15,(.16+hsv[2]*.84)*lift);
    /* SKIN GUARD - see the matching note in the slice. Skin is a warm mid-value hue that collides
       with both the low-saturation "metal" test and the warm-dark "leather" test, so faces and
       hands were being repainted with the outfit. Excluded explicitly; only brightness passes. */
    if(hsv[0]>=8 && hsv[0]<=54 && hsv[1]>=0.12 && hsv[1]<=0.62 && hsv[2]>=0.45){
      continue; // Skin remains the original tone.
    }
    else if(hsv[1] < 0.20) tintPixel(px,i,skin.id==='c_paladin'&&hsv[2]<.62?hexRGB(skin.cloth):metal,lum);
    else if(hsv[0] >= 12 && hsv[0] <= 52 && hsv[2] < 0.52) tintPixel(px,i,leather,lum);
    /* SATURATED GARMENT REMAP. Without this, three Rogue classes all stayed the same red and the
       Wizard classes all stayed the same blue: the old rules only replaced LOW-saturation pixels
       (-> metal) and dark warm ones (-> leather), so a strongly coloured robe fell through to a
       plain brightness lift and kept its original hue no matter what palette was applied. That
       defeats the whole point, because classes sharing a body are told apart by colour alone.
       Saturated non-skin pixels now take the palette's HUE while keeping their own shading, so
       folds, trim and painted detail survive the recolour instead of flattening to one flat fill. */
    else {
      const tgt = rgb2hsv(...(skin.cloth ? hexRGB(skin.cloth) : hsv[2] < 0.42 ? leather : metal));
      const nv = Math.min(1, hsv[2] * lift);
      const ns = Math.min(1, hsv[1] * 0.45 + tgt[1] * 0.6);
      const out = hsv2rgb(tgt[0], ns, nv);
      px[i]=out[0]; px[i+1]=out[1]; px[i+2]=out[2];
    }
  }
  ctx.putImageData(data,0,0);
  const tex = new THREE.CanvasTexture(cvs);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.flipY = srcTex.flipY; tex.wrapS = srcTex.wrapS; tex.wrapT = srcTex.wrapT;
  tex.needsUpdate = true;
  _skinCache.set(key, tex);
  return tex;
}
/* Class palettes apply to body/clothing by default. Natural faces remain original;
   Ranger/Rogue hoods are recolored with their clothing. Each cloned rig owns its materials. */
const castleHelmets=new WeakMap();
function castleHelmet(root,enabled){
 if(!root)return;const old=castleHelmets.get(root);if(old){if(enabled)return;old.group.removeFromParent();for(const g of old.geos)g.dispose();old.material.dispose();castleHelmets.delete(root);return;}
 // A cloned source body may include its local player's attachment; never dispose shared clone geometry.
 root.getObjectByName('Castle supply helmet')?.removeFromParent();if(!enabled)return;
 const M=headMetrics({root,model:'Warrior'});if(!M)return;
 const group=new THREE.Group();group.name='Castle supply helmet';group.position.copy(M.centre);group.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(M.RIGHT,M.UP,M.FWD));
 const material=new THREE.MeshStandardMaterial({color:'#86828c',metalness:.5,roughness:.62}),geos=[];
 const part=(geo,x,y,z)=>{geos.push(geo);const m=new THREE.Mesh(geo,material);m.userData._disguisePart=true;m.position.set(x,y,z);group.add(m);return m;};
 const crown=part(new THREE.SphereGeometry(1,12,6,0,Math.PI*2,0,Math.PI/2),0,M.h*.18,0);crown.scale.set(M.w*.65,M.h*.57,M.d*.75);
 part(new THREE.BoxGeometry(M.w*1.27,M.h*.09,M.d*.13),0,M.h*.19,M.d*.62);
 part(new THREE.BoxGeometry(M.w*1.27,M.h*.50,M.d*.12),0,0,-M.d*.73);
 for(const sign of [-1,1])part(new THREE.BoxGeometry(M.w*.13,M.h*.46,M.d*.55),sign*M.w*.59,0,M.d*.16);
 part(new THREE.BoxGeometry(M.w*.07,M.h*.3,M.d*.07),0,M.h*.02,M.d*.63);
 M.head.add(group);castleHelmets.set(root,{group,geos,material});
}
const LEGION_UNIFORM={id:"castle_supply_uniform",metal:"#85828d",cloth:"#56313d",leather:"#4c4443",lift:1.13};
function castleDisguise(){const g=window.__BF3?.G;return !!(g?.castleGates&&g.storyState?.flags["cg.disguise"]&&!g.storyState?.flags["cg.alarm"]);}
function paintClassBody(root,cls,packOriginal=false,override=null){
  // Restore source mesh/material ownership before applying a new palette.
  clearClassLook(root);
  const skin=override||window.BFClassLooks?.palette(cls,0)||CLASS_SKINS[cls];if(!root||!skin)return 0;
  let painted=0;
  root.traverse(o=>{
    const hooded=['Ranger','Rogue'].includes(CLASS_TO_MODEL[cls]);
    const protectedHead=!hooded&&(/^(Head|Face)(?:_|$)/.test(o.name)||(cls==='monk'&&o.name==='Monk001'));
    if(!o.isMesh||o.userData.classLookPart||o.userData._disguisePart||o.userData._eye||o.userData._mouth||o.userData._weap||(protectedHead&&!o.userData._lookHeadPainted))return;
    // Skeleton clones share source materials. Always isolate before touching a palette.
    if(o.userData._paletteOwner!==o.uuid){
      // Material.clone JSON-copies userData. Preserve the real source Texture for same-body allies.
      const isolate=m=>{const c=m.clone();c.userData._srcMap=m.userData._srcMap?.isTexture?m.userData._srcMap:m.map||null;const pe=m.userData._paletteEmissive;if(pe)c.userData._paletteEmissive={color:pe.color?.isColor?pe.color.clone():new THREE.Color(pe.color??0),intensity:pe.intensity};return c;};
      o.material=Array.isArray(o.material)?o.material.map(isolate):isolate(o.material);o.userData._paletteOwner=o.uuid;}
    // Earned fabrics/plates receive real lighting while original looks keep their original material.
    const earned=!!override?.rank;
    const surface=m=>{
      if(earned&&m.isMeshBasicMaterial){const n=new THREE.MeshStandardMaterial({color:m.color,map:m.map,side:m.side,transparent:m.transparent,opacity:m.opacity,alphaTest:m.alphaTest,roughness:.73,metalness:.12});n.userData={...m.userData,_lookWasUnlit:true};m.dispose();return n;}
      if(!earned&&m.userData._lookWasUnlit){const n=new THREE.MeshBasicMaterial({color:m.color,map:m.map,side:m.side,transparent:m.transparent,opacity:m.opacity,alphaTest:m.alphaTest});n.userData={...m.userData};delete n.userData._lookWasUnlit;m.dispose();return n;}
      return m;
    };
    o.material=Array.isArray(o.material)?o.material.map(surface):surface(o.material);
    for(const m of (Array.isArray(o.material)?o.material:[o.material])){
      if(!('_srcMap' in m.userData))m.userData._srcMap=m.map||null;
      if(!m.userData._srcMap)continue;
      m.map=(packOriginal||protectedHead)?m.userData._srcMap:repaintTexture(m.userData._srcMap,skin);
      if(m.emissive){
        if(!m.userData._paletteEmissive)m.userData._paletteEmissive={color:m.emissive.clone(),intensity:m.emissiveIntensity};
        if(cls==='paladin'&&!packOriginal&&!override){m.emissive.set('#d9ac48');m.emissiveIntensity=.12;}
        else{m.emissive.copy(m.userData._paletteEmissive.color);m.emissiveIntensity=m.userData._paletteEmissive.intensity;}
      }
      m.needsUpdate=true;painted++;
    }
    if(protectedHead)delete o.userData._lookHeadPainted;
  });return painted;
}
function applyClassSkin(){
  if(!actor)return null;
  const meta=window.__BF_META?.(),cls=meta?.classId||'warrior',tier=window.BFClassLooks?.tier(meta,cls)||0,skin=window.BFClassLooks?.palette(cls,tier)||CLASS_SKINS[cls];if(!skin)return null;
  const packOriginal=HERO3D.skinId==='pack-original';
  const disguised=castleDisguise(),painted=paintClassBody(actor,disguised?"warrior":cls,disguised?false:packOriginal,disguised?LEGION_UNIFORM:tier?skin:null);
  if(disguised)clearClassLook(actor);else syncClassLook(actor,cls,tier,headMetrics({root:actor,model:HERO3D.model}),0,true,meta);
  castleHelmet(actor,disguised);
  HERO3D.skin={classId:cls,tier,disguised,skinId:packOriginal?'pack-original':skin.id,metal:skin.metal,painted};return HERO3D.skin;
}

/* The player's class, from the game's own state. */
function modelForClass(){
  if(castleDisguise())return 'Warrior';
  try {
    const m = window.__BF_META && window.__BF_META();
    const id = m && m.classId;
    return CLASS_TO_MODEL[id] || 'Warrior';
  } catch(e){ return 'Warrior'; }
}

/* Build the face from the frozen frame + Oliver's preset for whichever model is worn. */
const fittedFaces=new WeakMap();
function buildFace(){
  if(!actor) return null;
  const holder=fittedFaces.get(actor)||{root:actor};fittedFaces.set(actor,holder);const appearance=window.__BF_META?.()||{};holder.faceAdjust=window.BFFaceOptions.normalize(appearance.faceAdjust);holder.mouthStyle=appearance.mouthStyle||'line';holder.browStyle=appearance.browStyle||'natural';actor.userData.faceStyle=holder.mouthStyle+'|'+holder.browStyle+'|'+window.BFFaceOptions.signature(holder.faceAdjust);
  eyeLoadFor(eyeModel());
  mouthLoadFor(eyeModel());
  clearEyes(holder); clearMouth(holder);
  const e = addEyes(holder, false);
  const mo = addMouth(holder, false);
  HERO3D.face = { model: eyeModel(), eyes: !!e, mouth: !!mo };
  return HERO3D.face;
}

/* Reuse the fitted face frames for service NPCs without changing the player's presets. */
window.__npcPaintClassBody=paintClassBody;
window.__npcBuildFace=(root,model,eyeColor,appearance={})=>{
 const savedEye={...EYE},savedMouth={...MOUTH},holder={root,model,eyeColor,mouthStyle:appearance.mouthStyle,browStyle:appearance.browStyle,faceAdjust:appearance.faceAdjust};
 try{addEyes(holder,true);addMouth(holder,true);}finally{Object.assign(EYE,savedEye);Object.assign(MOUTH,savedMouth);}
 const mouth=holder._mouth,base=mouth?.scale.y||1;
 root.updateMatrixWorld(true);const faceForward=new THREE.Vector3(0,0,1);
 if(holder._eyes?.[0]){faceForward.transformDirection(holder._eyes[0].matrixWorld);faceForward.applyQuaternion(root.getWorldQuaternion(new THREE.Quaternion()).invert());}
 const yawOffset=-Math.atan2(faceForward.x,faceForward.z);
 return {yawOffset,tick(t,talking){if(mouth)mouth.scale.y=base*(talking ? .7+Math.abs(Math.sin(t*14))*1.8 : 1);},
  dispose(){for(const node of [...(holder._eyes||[]),...(mouth?[mouth]:[])]){node.removeFromParent();node.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose();}});}},
  get state(){return {eyes:!!holder._eyes,mouth:!!mouth,scale:mouth?.scale.y,neutral:base};}};
};

/* Swap body when the class changes — respec, or a different save. Re-loads rather than clones,
   because cloning a glTF binds the copy's SkinnedMesh to the ORIGINAL skeleton, which collapses
   the body while bone-parented props keep drawing. That bug cost a session in the slice. */
function syncClass(){
  const want = modelForClass();
  if(actor){const m=window.__BF_META?.()||{};if(actor.userData.faceStyle!==(m.mouthStyle||'line')+'|'+(m.browStyle||'natural')+'|'+window.BFFaceOptions.signature(m.faceAdjust))buildFace();}
  if(actor){const color=window.__BF_META?.()?.eyeColor;if(color&&actor.userData.eyeColor!==color){actor.traverse(o=>{if(o.userData?._iris)o.material.color.set(color);});actor.userData.eyeColor=color;}}
  if(want === _classNow){if(HERO3D.skin?.classId!==window.__BF_META?.()?.classId||HERO3D.skin?.disguised!==castleDisguise()||HERO3D.skin?.tier!==(window.BFClassLooks?.tier(window.__BF_META?.(),window.__BF_META?.()?.classId)||0))applyClassSkin();syncLocalEquipment();return;}
  const g = _loaded[want];
  if(!g) return;
  _classNow = want;
  HERO3D.model = want;
  const wrap = HERO3D._wrap;
  disposeCosmetics(wrap);
  if(actor && actor.parent){castleHelmet(actor,false);actor.parent.remove(actor);}
  actor = g.scene;
  actor.traverse(o => { if(o.isMesh){ o.castShadow = false; o.receiveShadow = false; o.frustumCulled = false; } });
  wrap.add(actor);
  mixer = new THREE.AnimationMixer(actor);
  _localAnim.mixer = mixer; _localAnim.cur = null;
  buildFace();
  applyClassSkin();
  equipForClass();
}
let _angle = null, _maxAttribs = 16;

/* Clear leftover instancing divisors before Three draws.

   This is the missing piece. The game renders with ANGLE_instanced_arrays and sets a divisor
   on its per-instance attributes (iM, iS, iCA, iE). renderer.resetState() does NOT reset
   vertexAttribDivisorANGLE, so a stale divisor can remain on an attribute location that Three
   then uses for skinIndex/skinWeight - which makes those advance per INSTANCE instead of per
   vertex. The result is garbage skinning and a collapsed, invisible body, while every
   non-skinned mesh (face, shoulder pads, sword) draws perfectly because it never touches those
   attributes. That is exactly the symptom. */
function clearDivisors(gl){
  if(!_angle){
    _angle = gl.getExtension('ANGLE_instanced_arrays');
    _maxAttribs = gl.getParameter(gl.MAX_VERTEX_ATTRIBS) || 16;
  }
  if(!_angle) return;
  for(let i = 0; i < _maxAttribs; i++) _angle.vertexAttribDivisorANGLE(i, 0);
}

/* Build a Three.js camera whose matrices ARE the game's. Nothing is recomputed, so the 3D
   hero cannot drift out of alignment with the voxel world however the game moves its camera. */
function syncCamera(){
  /* PROJ/VIEW are top-level `let` in the game's classic script, so they are not window
     properties. __BF_CAM is a closure the game exposes over the live values. */
  const c = window.__BF_CAM && window.__BF_CAM();
  const P = c && c.P, V = c && c.V;
  if(!P || !V || P.length !== 16 || V.length !== 16) return false;
  cam.projectionMatrix.fromArray(P);
  cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
  cam.matrixWorldInverse.fromArray(V);
  cam.matrixWorld.copy(cam.matrixWorldInverse).invert();
  cam.matrixAutoUpdate = false;
  cam.matrixWorldAutoUpdate = false;
  return true;
}

let displayModelsPromise;
async function loadClassDisplayModels(){
 if(!displayModelsPromise)displayModelsPromise=(async()=>{
  const loader=new GLTFLoader(),names=['Warrior','Rogue','Ranger','Wizard','Cleric','Monk'];
  const gs=await Promise.all(names.map(n=>loader.loadAsync(ASSETS+'chars/'+n+'.gltf').catch(()=>null)));
  names.forEach((n,i)=>{if(!gs[i])return;_loaded[n]=gs[i];if(gs[i].scene)remember(gs[i].scene);for(const c of gs[i].animations)clips[c.name]??=c;});registerUncoveredHair(_loaded.Warrior?.scene.getObjectByName('Face'));return gs;
 })();return displayModelsPromise;
}

// Independent display rig. The gallery uses the game's bodies, faces, grips and pose functions.
// It neither loads a save nor mutates meta, stats, unlocks or the local player's rig.
export async function createClassDisplay(classId,tier=0,pack=false){
 await loadClassDisplayModels();const model=CLASS_TO_MODEL[classId]||'Warrior',source=_loaded[model],node=SkeletonUtils.clone(source.scene),wrap=new THREE.Group();wrap.add(node);
 const remove=[];node.traverse(o=>{if(o.userData.classLookRoot||o.userData._eye||o.userData._mouth||o.userData._weap)remove.push(o);if(o.isMesh){o.frustumCulled=false;o.castShadow=false;}});remove.forEach(o=>o.removeFromParent());
 const holder={root:node,model},face=window.__npcBuildFace(node,model,'#9bd9e8',{mouthStyle:'line',browStyle:'natural'}),mixer=new THREE.AnimationMixer(node),A={mixer,cur:null};
 paintClassBody(node,classId,false,tier?window.BFClassLooks.palette(classId,tier):null);
 const defaultArt=({ranger:'bow',beastmaster:'bow',skylancer:'javelin',healer:'staff',mage:'staff',pyromancer:'fist',necromancer:'staff',warlock:'staff',stormcaller:'staff',chronomancer:'staff',reaper:'scythe',monk:'fist',ninja:'dagger',berserker:'axe',pirate:'flintlock'})[classId]||'sword';
 let weapon,disposed=false,time=0,action,clipName;
 async function equip(art='class',rarity='common'){
  const a=art==='class'?defaultArt:art;weapon={art:a,rarity,rar:'common',name:'Preview weapon',...(classId==='pirate'&&art==='class'?{intrinsic:'pirate'}:classId==='pyromancer'&&art==='class'?{intrinsic:'pyromancer'}:{})};
  await queueEquip(()=>disposed?null:equipWeapon(holder,{model,pack,weapon:a==='none'?{art:'fist'}:weapon}));
  if(disposed)return;if(a==='none')clearWeapon(holder);colorWeapon(holder,weapon);
 }
 await equip();
 const rec={wrap,node,model,classId,tier,equip,get stats(){return classLookStats(node)},get weapon(){return weapon},
  update(dt,options={}){
   if(disposed)return;time+=dt;const skill=window.BFSkillMotion?.profiles[options.skill],phase=Number.isFinite(options.phase)?Math.max(0,Math.min(1,options.phase)):(time%(skill?.duration+0.65||1))/(skill?.duration||1);const motion=skill?'Idle':options.animation||'Idle';
   restoreEmotePose(A);restoreWeaponAction(A);restoreReaperPose(A);restoreSkillPose(A);restoreGripPose(A);
   const attack=({bow:'Bow_Shoot',staff:'Staff_Attack',wand:'Spell1',fist:'Punch',dagger:'Dagger_Attack',axe:'Attack',hammer:'Attack',scythe:'Attack'})[weapon?.art]||'Sword_Attack';
   const name=motion==='Attack'?attack:motion==='RunAttack'?attack:motion==='Charge'?(weapon?.art==='bow'?'Bow_Draw':'Attacking_Idle'):motion==='Skill'?'Spell1':motion==='Jump'?'Roll':motion==='Dodge'?'Run':['wave','point','cheer','bow','dance'].includes(motion)?'Idle':motion;
   const cycling=['Attack','RunAttack','Charge'].includes(motion)&&!skill&&!options.weaponAction&&!Number.isInteger(options.reaperHit);
   const loopPhase=(time%1.25)/1.25;
   const combo=options.reaperHit??(cycling&&weapon.art==='scythe'&&motion!=='Charge'?Math.floor(time/1.25)%3:-1);
   const weaponPreview=options.weaponAction||(cycling&&combo<0&&window.BFWeaponActions?{mode:motion==='Charge'?'hold':'basic',amount:.92}:null);const reap=combo>=0&&weapon?.art==='scythe',carrier=skill||reap||weaponPreview?(options.moving?'Run':'Idle'):name;const actual=clips[carrier]?carrier:'Idle';if(actual!==clipName){action?.stop();action=mixer.clipAction(clips[actual]);action.reset().play();clipName=actual;}
   mixer.update(dt);const p={swingCombo:combo,swingId:1,x:0,y:0,z:0,yaw:0,vx:0,vz:options.moving||['Run','RunAttack','Dodge'].includes(motion)?90:0,onGround:!options.airborne&&motion!=='Jump',weapon,atkTimer:['Attack','RunAttack'].includes(motion)?.4:0,chargeAmt:motion==='Charge'?.7:0,dodgeTimer:motion==='Dodge'?.12:0,combatPose:skill&&phase<=1?{skill:skill.id,clip:'Idle',serial:1,duration:skill.duration,remaining:skill.duration*(1-phase)}:motion==='Skill'?{remaining:.5,clip:'Spell1'}:null,emote:['wave','point','cheer','bow','dance'].includes(motion)?{id:motion,t:time%4}:null};
   syncClassLook(node,classId,tier,headMetrics(holder),time,options.motion!==false,options.appearance);
   movingCombatLegs(p,A,dt);captureGripPose(wrap,A);
   if(!p.emote||p.emote.id==='bow'){pirateWeaponPose(p,wrap,A,dt);poseWeaponGrip(p,wrap,A,model,dt);}
   applySkillPose(p,wrap,A);applyReaperPose(p,wrap,A,model,dt,reap?(options.phase??loopPhase):undefined);applyWeaponAction(p,wrap,A,model,dt,weaponPreview?{...weaponPreview,phase:options.phase??loopPhase}:undefined);applyEmotePose(p,wrap,A);
   syncCosmetics(wrap,p,dt,{cape:options.cape||null,model,accent:window.BFClassLooks.palette(classId,tier)?.metal||CLASS_SKINS[classId].metal,particles:false});
   wrap.position.y=motion==='Jump'?Math.abs(Math.sin(time*2))* .32:0;
   wrap.updateMatrixWorld(true);node.traverse(o=>{if(o.isSkinnedMesh)o.skeleton.update();});
  },
  dispose(){if(disposed)return;disposed=true;disposeSkillTrail(A);holder._weapSeq=(holder._weapSeq||0)+1;restoreEmotePose(A);restoreWeaponAction(A);restoreReaperPose(A);restoreSkillPose(A);restoreGripPose(A);clearWeapon(holder);clearClassLook(node);disposeCosmetics(wrap);face.dispose();mixer.stopAllAction();mixer.uncacheRoot(node);disposePreviewMaterials(node);node.traverse(o=>{if(o.isSkinnedMesh)o.skeleton.dispose();});wrap.removeFromParent();}
 };rec.update(.01);return rec;
}

async function boot(){
  try {
    const canvas = document.getElementById('gl');
    const gl = canvas && (canvas.__glctx || null);
    // Share the game's context. Three.js accepts an existing one, which keeps a single depth
    // buffer so the 3D hero occludes and is occluded correctly by the voxel world.
    renderer = new THREE.WebGLRenderer({
      canvas,
      context: window.__BF_GL || gl || undefined,
      antialias: true,
    });
    renderer.autoClear = false;                 // the game owns clearing
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    /* Tell Three the drawing buffer size, WITHOUT letting it resize the canvas (false).
       Omitting this was the actual bug behind the misplaced character: Three kept its own
       default viewport, which did not match the game's, so the render landed in the wrong
       part of the screen at the wrong scale. The game's matrices were never the problem -
       its mMul/mT/mPersp are column-major, exactly what Matrix4.fromArray expects. */
    renderer.setPixelRatio(1);
    renderer.setSize(canvas.width, canvas.height, false);

    scene = new THREE.Scene();
    cam = new THREE.PerspectiveCamera(40, 1, 5, 900);
    scene.add(new THREE.AmbientLight(0xffffff, 1.25));
    const key = new THREE.DirectionalLight(0xffffff, 1.7); key.position.set(60, 120, 80);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0x93b6ff, 0.7); rim.position.set(-70, 50, -60);
    scene.add(rim);

    const gs = await loadClassDisplayModels();
    HERO3D.model = modelForClass();
    const own = _loaded[HERO3D.model] || gs.find(Boolean);
    if(!own) throw new Error('no character models loaded from ' + ASSETS + 'chars/');

    actor = own.scene;
    actor.traverse(o => {
      if(!o.isMesh) return;
      o.castShadow = false; o.receiveShadow = false;
      /* Do not let Three cull these. A SkinnedMesh's bounding sphere is computed in BIND space,
         so scaling the wrap 15x and moving it across the world can make the cull test reject it
         while non-skinned children survive - which is exactly the symptom (body missing, face,
         shoulder pads and sword present). Cheap to disable for five meshes. */
      o.frustumCulled = false;
    });
    const wrap = new THREE.Group();
    wrap.add(actor);
    scene.add(wrap);
    HERO3D._wrap = wrap;

    mixer = new THREE.AnimationMixer(actor);
    _localAnim.mixer = mixer; _localAnim.cur = null;
    const seen = new Set();
    for(const g of gs){ if(!g) continue;
      for(const c of g.animations){ if(seen.has(c.name)) continue; seen.add(c.name); clips[c.name] = c; } }

    clock = new THREE.Clock();
    HERO3D.ready = true;
    buildFace();                       // Oliver's tuned eyes and mouth for this model
    applyClassSkin();                  // and its class colours
    equipForClass();                   // and the weapon its archetype carries
    HERO3D.clips = Object.keys(clips);
    console.log('[hero3d] ready — ' + HERO3D.clips.length + ' clips, model ' + HERO3D.model);
  } catch(e){
    HERO3D.err = String(e && e.message || e);
    console.warn('[hero3d] boot failed:', HERO3D.err);
  }
}

// Two-bone right-arm aim. The pistol is rigid in the fist; the arm aims it instead of rotating it through the palm.
function pirateWeaponPose(p,wrap,A,dt){
  if(p.weapon?.intrinsic!=='pirate'){A.pirateAim=0;return;}
  if(!p.dead){
    wrap.getObjectByName('Fist2R')?.quaternion.set(-.740597,-.032689,.058509,.668599).normalize();
    wrap.getObjectByName('Fist2L')?.quaternion.set(-.740597,.032689,-.058509,.668599).normalize();
  }
  const aiming=p.atkTimer>0&&!(p.saberSwingT>0)&&!p.dead&&!p.combatPose?.remaining;
  A.pirateAim=THREE.MathUtils.damp(A.pirateAim||0,aiming?1:0,aiming?32:16,dt);
  const weight=A.pirateAim;if(weight<.002)return;
  if(A.pirateRoot!==wrap){A.pirateRoot=wrap;A.pirateBones=['UpperArmR','LowerArmR','FistR','Fist1R'].map(n=>wrap.getObjectByName(n));}
  const [upper,lower,wrist,fingers]=A.pirateBones;if(!upper||!lower||!wrist)return;
  wrap.updateMatrixWorld(true);
  const pos=b=>b.getWorldPosition(new THREE.Vector3()),s=pos(upper),e=pos(lower),w=pos(wrist);
  const target=wrap.localToWorld(new THREE.Vector3(-.40,1.50,.72));
  const hint=wrap.localToWorld(new THREE.Vector3(-.82,1.20,.25));
  const l1=s.distanceTo(e),l2=e.distanceTo(w),delta=target.clone().sub(s),dist=Math.min(delta.length(),(l1+l2)*.995),dir=delta.normalize();
  const along=(l1*l1+dist*dist-l2*l2)/(2*Math.max(.001,dist));
  const bend=hint.sub(s);bend.addScaledVector(dir,-bend.dot(dir)).normalize();
  const elbow=s.clone().addScaledVector(dir,along).addScaledVector(bend,Math.sqrt(Math.max(0,l1*l1-along*along)));
  const aimBone=(bone,to)=>{
    const q=bone.getWorldQuaternion(new THREE.Quaternion()),axis=new THREE.Vector3(0,1,0).applyQuaternion(q);
    const desired=new THREE.Quaternion().setFromUnitVectors(axis,to.clone().sub(pos(bone)).normalize()).multiply(q);
    desired.premultiply(bone.parent.getWorldQuaternion(new THREE.Quaternion()).invert());
    bone.quaternion.slerp(desired,weight);bone.updateMatrixWorld(true);
  };
  aimBone(upper,elbow);aimBone(lower,target);
  const frame=new THREE.Matrix4().makeBasis(new THREE.Vector3(0,-1,0),new THREE.Vector3(0,0,1),new THREE.Vector3(-1,0,0));
  const aim=wrap.getWorldQuaternion(new THREE.Quaternion()).multiply(new THREE.Quaternion().setFromRotationMatrix(frame));
  aim.premultiply(wrist.parent.getWorldQuaternion(new THREE.Quaternion()).invert());wrist.quaternion.slerp(aim,weight);
  if(fingers)fingers.quaternion.slerp(new THREE.Quaternion(),weight);
  wrap.updateMatrixWorld(true);
}
// Use the neutral idle carrier for downed players; Death clips vary between rigs. Ease onto the side,
// with a small ground lift, while preserving its own class body and animated limbs.
function downedPose(p,wrap,A,dt){
 const step=Math.max(0,Math.min(.1,dt||0));A.downedBlend=p.downed?Math.min(1,(A.downedBlend||0)+step/.45):Math.max(0,(A.downedBlend||0)-step/.28);
 if(!A.downedBlend)return;const u=A.downedBlend,k=u*u*(3-2*u);
 wrap.rotation.z=-Math.PI*.47*k;wrap.position.y+=12*k;wrap.updateMatrixWorld(true);
}

function playFor(p, A){
  // Bind every local animation while the loading curtain is up, rather than on its first dash.
  if(A.local&&A.mixer&&A.preparedMixer!==A.mixer&&window.BF_LOADING?.active){
    A.preparedMixer=A.mixer;
    for(const clip of Object.values(clips)){if(!clip)continue;const action=A.mixer.clipAction(clip);action.play();A.mixer.update(0);action.stop();}
  }
  // pick a clip from the game's own player state, so the 3D hero animates off real gameplay
  const moving = Math.hypot(p.vx || 0, p.vz || 0) > 20 && p.onGround;
  /* Clip selection from the game's own player state.

     Airborne uses Roll, matching the slice: the 26-clip pool contains NO jump animation, and a
     jump reads mostly from vertical motion, which the game already drives. A tucked pose from an
     existing clip beats inventing one. p.onGround and p.vy are the game's own fields. */
  // A hanging hero and a rope launch have their own poses. Never play a jump
  // somersault through the handhold or start one just before the landing.
  const airborne = p.onGround === false&&!p.climb&&!p.airCarry;
  /* ATTACKS ARE PER WEAPON NOW, AND CHARGING HAS ITS OWN POSE.
     Oliver: "there's also no swing or charge attack animations applied."
     He is right, and it was worse than missing - EVERY attack in the game played 'Sword_Attack'
     whatever you were holding. A warhammer, a bow, a staff and a dagger all swung a sword. The rig
     ships Dagger_Attack, Staff_Attack, Bow_Draw, Bow_Shoot, Punch, Attack/Attack2 and a second
     sword swing, and none of them were ever selected.
     Charging had no state here at all, so holding a heavy weapon at full charge looked identical to
     standing still - the one moment the animation most needs to say something.
     Alternating the two swings per swingId is what stops a combo reading as one frame repeated. */
  const art = p.saberSwingT>0?'saber':((p.weapon && p.weapon.art) || 'sword');
  const alt = ((p.swingId || 0) % 2) === 1;
  const pick = function(a, b){ return (b && alt && clips[b]) ? b : a; };
  const ATK = {
    sword:      pick('Sword_Attack', 'Sword_Attack2'),
    saber:      pick('Sword_Attack', 'Sword_Attack2'),
    spellblade: pick('Sword_Attack', 'Sword_Attack2'),
    dagger:     p.throwHideT>0?'Staff_Attack':pick('Dagger_Attack', 'Dagger_Attack2'),
    great:      pick('Attack', 'Attack2'),
    hammer:     pick('Attack', 'Attack2'),
    axe:        pick('Attack', 'Attack2'),
    scythe:     pick('Attack', 'Attack2'),
    staff:      'Staff_Attack',
    wand:       pick('Spell1', 'Spell2'),
    bow:        'Bow_Shoot',
    flintlock:  p.weapon?.intrinsic==='pirate'?'Idle':'Bow_Shoot',
    cross:      'Idle',
    javelin:    p.throwHideT>0?'Staff_Attack':'Idle',
    fist:       'Punch',
  };
  /* Charging: a bow draws, everything else winds up into the attacking idle rather than snapping
     to a neutral stand. */
  const charging = (p.chargeAmt || 0) > 0.04 && !(p.atkTimer > 0);
  const CHG = art === 'cross' ? 'Idle' : art === 'bow' ? 'Bow_Draw' : (clips.Attacking_Idle ? 'Attacking_Idle' : 'Idle_Attacking');

  const cast = p.combatPose?.remaining > 0 && (!(p.dodgeTimer > 0)||p.combatPose.duringDodge) && (!airborne || !!p.combatPose.skill);
  const want = p.dead ? 'Death'
             : p.downed ? 'Idle'
             : p.dragonRide || p.sitting || p.emote && p.emote.t<4 ? 'Idle'
             : cast&&(!window.BFWeaponActions||p.combatPose.skill||!p.weaponAction?.remaining) ? p.combatPose.clip
             : window.BFWeaponActions&&(charging||p.weaponAction?.remaining>0)&&!p.dead&&!p.downed&&!p.dodgeTimer ? (moving?'Run':airborne?'Roll':'Idle')
             : charging ? CHG
             /* p.atkTimer, NOT p.attackTimer. The picker has tested `p.attackTimer > 0 ||
                p.swingT > 0` since the 3D hero shipped and NEITHER FIELD EXISTS - the game has
                always called it p.atkTimer. So the attack branch has never once been true and the
                character has never played a swing animation at all. Oliver reported it as "no swing
                or charge attack animations applied", which was literally correct.
                It survived this long because a wrong field name reads as false rather than as an
                error, so the picker silently fell through to Idle and everything looked deliberate.
                HERO3D.clip is exported now so this class of failure is checkable instead of
                invisible. */
             : art==='scythe'&&p.atkTimer>0&&Number.isInteger(p.swingCombo)&&p.swingCombo>=0 ? (moving?'Run':'Idle')
             : (p.atkTimer > 0) ? (ATK[art] || 'Sword_Attack')
             /* An upright dash keeps the body and weapon readable.
                No trailing character copies or motion smear. */
             : p.dodgeTimer > 0 ? (moving ? 'Run' : 'Idle')
             : airborne ? 'Roll'
             : moving ? (Math.hypot(p.vx||0, p.vz||0) > 120 ? 'Run' : 'Walk')
             : 'Idle';
  const name = clips[want] ? want : (clips.Idle ? 'Idle' : Object.keys(clips)[0]);

  /* THE DODGE ROLL HAS TO FIT INSIDE THE DODGE.
     Oliver: "i want to use the roll animaton for dodges." It was already selected here on
     p.dodgeTimer - the reason he never saw it is that a dodge lasts 0.20-0.22s and the Roll clip
     runs well over a second. With a 0.15s crossfade on top, you saw the first sixth of a roll
     blended out of a stand: it reads as a crouch and then a snap back, which is not a roll.
     So a dodge roll is time-scaled to finish exactly within the dodge window, played once, and
     faded almost instantly. It also RESTARTS on each new dodge - without that, dodging twice in a
     row left the second one playing the tail of the first, because `cur === name` short-circuits. */
  const rolling = p.dodgeTimer > 0;
  /* THE JUMP FLIP MUST FINISH BEFORE YOU LAND.
     Oliver: "when I do a short jump, my character starts rotating too slow, so he doesn't complete
     the full flip, and it looks like he lands on his head."
     Same arithmetic as the dodge. Gravity is 1500 and the jump impulse is 560, so a standard jump
     is airborne about 0.75s while the Roll clip runs well over a second - you see roughly half a
     rotation and land mid-flip, head down. A short hop is worse.
     So an airborne roll is time-scaled to complete in AIR_FLIP, comfortably inside the shortest
     useful jump, played once and clamped - which guarantees the character is upright on landing
     however brief the hop was. */
  const airRoll = !rolling && airborne && name === 'Roll';
  // Procedural thrust/aim rides a looping Idle; never clamp that carrier after a shot.
  const attacking = !p.dead && !charging && p.atkTimer > 0 && name !== 'Idle' && name === (ATK[art] || 'Sword_Attack');
  const casting = cast && name === p.combatPose.clip && !p.dead;
  const castRestart = casting && A.castSerial !== p.combatPose.serial;
  if(casting)A.castSerial=p.combatPose.serial;
  const attackRestart = attacking && (!A.wasAttacking || A.swingId !== p.swingId);
  A.wasAttacking = attacking; A.swingId = p.swingId;
  const restart = castRestart || attackRestart || (rolling && name === 'Roll' && !A.wasRolling) || (airRoll && !A.wasAir);
  A.wasRolling = rolling; A.wasAir = airborne;
  if(!name || !A.mixer || (A.cur === name && !restart)) return;

  const next = A.mixer.clipAction(clips[name]);
  if(name === 'Death'){
    next.reset();next.timeScale=1;next.setLoop(THREE.LoopOnce,1);next.clampWhenFinished=true;
    next.fadeIn(.12).play();if(A.cur&&A.cur!==name&&clips[A.cur])A.mixer.clipAction(clips[A.cur]).fadeOut(.12);
  } else if(name === 'Roll' && rolling){
    const dur = (clips.Roll && clips.Roll.duration) || 1;
    const window = Math.max(0.12, p.dodgeTimer);
    next.reset();
    next.timeScale = dur / window;          // the whole roll, inside the invulnerable window
    next.setLoop(THREE.LoopOnce, 1); next.clampWhenFinished = true;
    next.fadeIn(0.04).play();
    if(A.cur && clips[A.cur]) A.mixer.clipAction(clips[A.cur]).fadeOut(0.04);
  } else if(airRoll){
    const dur = (clips.Roll && clips.Roll.duration) || 1;
    const AIR_FLIP = 0.62;                 // finishes before a standard 0.75s jump lands
    next.reset();
    next.timeScale = dur / AIR_FLIP;
    next.setLoop(THREE.LoopOnce, 1); next.clampWhenFinished = true;
    next.fadeIn(0.06).play();
    if(A.cur && clips[A.cur]) A.mixer.clipAction(clips[A.cur]).fadeOut(0.06);
  } else if(attacking || casting){
    next.reset();
    next.timeScale = clips[name].duration / Math.max(0.08, casting ? p.combatPose.remaining : p.atkTimer);
    next.setLoop(THREE.LoopOnce, 1); next.clampWhenFinished = true;
    next.fadeIn(0.025).play();
    if(A.cur && A.cur !== name && clips[A.cur]) A.mixer.clipAction(clips[A.cur]).fadeOut(0.035);
  } else {
    next.timeScale = 1;
    next.setLoop(THREE.LoopRepeat, Infinity); next.clampWhenFinished = false;
    const fade=p.climb?.type==='rope'?.045:.15;
    next.reset().fadeIn(fade).play();
    if(A.cur && clips[A.cur]) A.mixer.clipAction(clips[A.cur]).fadeOut(fade);
  }
  A.cur = name;
  /* Exposed so which clip is playing can be CHECKED rather than assumed - three animation bugs in
     a row were invisible because nothing reported this. Local only: HERO3D.clip means "what the
     player's own character is doing", and an ally overwriting it would make that export lie. */
  if(A.local){ HERO3D.clip = name; HERO3D.clipArt = art; HERO3D.playback={clip:name,swingId:p.swingId,castSerial:casting?p.combatPose.serial:null,timeScale:next.timeScale,oneShot:name==='Death'||attacking||casting,window:casting?p.combatPose.remaining:p.atkTimer}; }
}

/* ── ONE RIG PER ALLY ──────────────────────────────────────────────────────────────────────────
   There used to be exactly one body in this file - HERO3D._wrap - and every hero in the frame was
   drawn by moving it and rendering again. That works for POSITION and for nothing else: your ally
   wore your class's body, your weapon and, because the animation state was module-level too, your
   pose. Three players in a party were three copies of whoever was queued last.

   A peer gets a SkeletonUtils.clone of its own class's model, its own AnimationMixer, its own clip
   state and its own weapon. SkeletonUtils, not .clone(): a plain clone binds the copy's SkinnedMesh
   to the ORIGINAL skeleton, which collapses the body while bone-parented props keep drawing - the
   bug syncClass's comment describes and the reason it re-loads rather than clones. The pose pool at
   __hero3dAt already clones this way and renders correctly, so this is the file's own idiom.

   THE CLONE IS NORMALISED BEFORE IT IS USED, and that is not optional. `_loaded[m].scene` IS the
   local `actor` when m is the local class, so a same-class ally would otherwise be cloned holding
   your equipped weapon with its own stock weapon hidden. Both are undone on the copy.

   Capped at HERO3D_MAX bodies and reaped by least-recently-drawn, so a busy lobby cannot grow the
   scene without bound. */
const _peerRigs = new Map();
let _frameNo = 0;

/* ── THE SELF-TEST HOOK ────────────────────────────────────────────────────────────────────────
   `?heroonerig=1` sends allies back through the single shared rig, which is exactly what this file
   did before the pool existed. It is here permanently, for the same reason level.probe.js carries
   ?breakgap and mp.probe.js carries ?heroslot: an assertion nobody has watched FAIL is an assertion
   nobody should believe, and "every ally has their own body" is the kind of claim a screenshot of a
   correctly-positioned party appears to confirm whether it is true or not.
     node harness/test-mp.js --bad-rigs
   Nothing reads it in a normal run. */
const ONE_RIG = (function(){ try { return /[?&]heroonerig=1/.test(location.search); } catch(e){ return false; } })();

/* Read from the game rather than restated here. HERO3D_MAX is index.html's cap on how many heroes
   may be QUEUED in a frame, so it is exactly the number of bodies that can ever need a rig; a second
   copy of the number would drift the first time either moved. */
function peerCap(){
  let n = 0;
  try { n = (window.__BF3 && window.__BF3.HERO3D_MAX) | 0; } catch(e){}
  return n > 0 ? n : 6;
}

function peerModelFor(p){
  const cid = p && p.cid;
  const want = p?.disguise?'Warrior':(cid && CLASS_TO_MODEL[cid]) || HERO3D.model || 'Warrior';
  return _loaded[want] ? want : (HERO3D.model || 'Warrior');
}

function disposeRig(rec){
  if(!rec) return;disposeSkillTrail(rec.anim);rec.face?.dispose();clearClassLook(rec.node);disposeCosmetics(rec.wrap);castleHelmet(rec.node,false);
  if(rec.mixer) try { rec.mixer.stopAllAction(); rec.mixer.uncacheRoot(rec.node); } catch(e){}
  if(rec.node){clearWeapon(rec.holder);rec.node.traverse(o=>{if(o.userData._paletteOwner===o.uuid)for(const m of (Array.isArray(o.material)?o.material:[o.material]))m?.dispose();});if(rec.node.parent)rec.node.parent.remove(rec.node);}
}

/* Least-recently-drawn wins the argument. Never reaps a rig drawn this frame. */
function reapRigs(cap){
  while(_peerRigs.size > cap){
    let oldestKey = null, oldest = Infinity;
    for(const [k, r] of _peerRigs) if(r.seen < oldest && r.seen !== _frameNo){ oldest = r.seen; oldestKey = k; }
    if(oldestKey == null) return;
    disposeRig(_peerRigs.get(oldestKey));
    _peerRigs.delete(oldestKey);
  }
}

function peerRig(p, key){
  const want = peerModelFor(p);
  let rec = _peerRigs.get(key);
  /* A respec changes an ally's class mid-session, so the body has to be replaceable, not just
     creatable. Rebuilding is the same path as building. */
  if(rec && rec.model !== want){ disposeRig(rec); _peerRigs.delete(key); rec = null; }
  if(!rec){
    const src = _loaded[want];
    if(!src) return null;
    const node = SkeletonUtils.clone(src.scene);
    node.name = '__heroPeer:' + key;
    // Clones may inherit the local hero's fitted face. Detach it without disposing
    // shared source resources; each peer owns the replacement built below.
    const inheritedFace=[];
    node.traverse(o=>{if(o.userData?._eye||o.userData?._mouth)inheritedFace.push(o);});
    inheritedFace.forEach(o=>o.removeFromParent());
    node.traverse(o => {
      if(!o.isMesh) return;
      o.castShadow = false; o.receiveShadow = false;
      o.frustumCulled = false;        // a SkinnedMesh's bounds are BIND space; see the note at boot
    });
    /* Undo whatever the local hero happens to be wearing right now - see the header. clearWeapon is
       exactly this job: it sweeps the _weap strays the clone inherited AND puts the character's own
       stock weapon back on, which is what a same-class ally should be holding until their real one
       loads. */
    clearWeapon({ root: node },false);
    const wrap = new THREE.Group();
    wrap.add(node);
    scene.add(wrap);
    rec = { node, wrap, holder: { root: node, model: wrap }, model: want,
            anim: { mixer: new THREE.AnimationMixer(node), cur: null,
                    wasRolling: false, wasAir: false, local: false },
            art: undefined, rar: undefined, arming: false, seen: _frameNo };
    _peerRigs.set(key, rec);
  }
  if(rec.palette!==p.cid||rec.disguise!==!!p.disguise||rec.lookTier!==p.lookTier){paintClassBody(rec.node,p.disguise?'warrior':p.cid||'warrior',false,p.disguise?LEGION_UNIFORM:p.lookTier?window.BFClassLooks?.palette(p.cid,p.lookTier):null);rec.lookTier=p.lookTier;castleHelmet(rec.node,!!p.disguise);rec.palette=p.cid;rec.disguise=!!p.disguise;}
  const face=window.BFFaceOptions.appearance(p),faceKey=JSON.stringify(face);
  if(rec.faceKey!==faceKey){rec.face?.dispose();rec.face=window.__npcBuildFace(rec.node,want,face.eyeColor,face);rec.faceKey=faceKey;}
  rec.seen = _frameNo;
  return rec;
}

/* Arm an ally with THEIR weapon, on THEIR body. Queued, because equipWeapon walks through the one
   global WEAP across an await - see queueEquip. Fired only when the art or rarity actually changes,
   which is the same guard the local hero has always used. */
function armPeer(rec, p){
  const w = p && p.weapon, a = w ? w.art : null, r = w ? w.rarity : null;
  const key=[a,r,w?.intrinsic,w?.arche,w?.lineage,w?.el].join('|');
  if(rec.arming || key===rec.weaponKey) return;
  rec.art = a; rec.rar = r; rec.weaponKey=key; rec.arming = true;
  queueEquip(() => equipWeapon(rec.holder, { model: rec.model, weapon: w || null }))
    .then(() => { rec.arming = false; }, () => { rec.arming = false; });
}

/* Only one body may be visible per render call. The game calls drawHero3D once per queued hero and
   each call renders the WHOLE scene compositing onto the last, so leaving every rig visible would
   draw each ally once per hero in the party. Deliberately touches hero rigs only - the world, the
   mobs and the __hero3dAt poses share this scene and manage their own visibility. */
function showOnly(node){
  if(HERO3D._wrap) HERO3D._wrap.visible = (node === HERO3D._wrap);
  for(const r of _peerRigs.values()) r.wrap.visible = (r.wrap === node);
}

/* Called from the game's drawHero3. Returns true when it has drawn, so the caller can skip
   its voxel path; returns false whenever anything is not ready, so a failure here degrades
   to the original renderer rather than to a missing character. */
let _lastArt = null, _lastRar = null, _reArming = false, _frameDt = 1 / 60, _syncedFrame = -1;
let _lastWeaponKey=null;
function syncLocalEquipment(){
  const w=window.__BF3?.G?.p?.weapon,key=[HERO3D.model,w?.art,w?.rarity,w?.intrinsic,w?.arche,w?.lineage,w?.el].join('|');
  if(!actor||!HERO3D.ready||_reArming||key===_lastWeaponKey)return;
  _lastWeaponKey=key;_lastArt=w?.art;_lastRar=w?.rarity;_reArming=true;
  equipForClass().finally(()=>{_reArming=false;});
}
// Restore before the next mixer tick, including on a class change or equipment swap.
function releaseTraversal(anim){
 if(!anim.crossPose)return;
 for(const [bone,q] of anim.crossPose.bones)bone.quaternion.copy(q);
 for(const [mesh,v] of anim.crossPose.hidden)mesh.visible=v;
 anim.crossPose=null;
}
function poseTraversal(p,wrap,anim,reduced){
 const c=p.climb,skate=p.skating,beam=!!skate||Number.isFinite(p.balance);
 if(!c&&!beam||p.dead||p.downed)return;
 const state=anim.crossPose={bones:[],hidden:[]};
 const bone=name=>{const b=wrap.getObjectByName(name);if(b)state.bones.push([b,b.quaternion.clone()]);return b;};
 for(const name of ['WeaponPalmGrip','PirateFlintlock','PirateSaber']){
  const o=wrap.getObjectByName(name);if(o){state.hidden.push([o,o.visible]);o.visible=false;}
 }
 const rope=c?.type==='rope',q=c?.q||0,f=skate?skate.lean:beam?p.balance:0;
 const raise=rope?1:beam?0:Math.sin(q*Math.PI);
 const sway=beam?(reduced?0:Math.sin((p.runAnim||0)*.7)*.04)+f*.17:0;
 bone('Torso')?.rotateX(skate?(skate.duck?.53:.36):beam?.05:rope?-q*.22:raise*.37);
 bone('Body')?.rotateZ(-sway);
 for(const side of ['L','R']){
   const sign=side==='L'?1:-1;
   for(const name of ['UpperArm','LowerArm','Fist'])bone(name+side);
   const thigh=bone('UpperLeg'+side),calf=bone('LowerLeg'+side);
   if(skate){
     thigh?.rotateZ(-sign*.15);thigh?.rotateX(-.34+sign*.22);
     calf?.rotateX(.52-sign*.23);
   }else if(beam)thigh?.rotateZ(-sign*.074);
   else{
    thigh?.rotateX(rope?-.28+sign*.19+q*.47:-.45-raise*(sign>0?.84:.16));
    calf?.rotateX(rope?.64:.84*raise);
   }
   const hand=skate?[sign*.85,1.01+sign*sway,-sign*.5]:beam?[sign*1.06,1.48+sign*sway,.17]:rope?[sign*.38,2.04,.47]:
     [sign*.43,Math.max(.91,Math.min(2.04,(c.height+3)/20)),.64];
   armTo(wrap,side,wrap.localToWorld(new THREE.Vector3(...hand)),
    wrap.localToWorld(new THREE.Vector3(sign*.93,1.12,.12)),null,beam||rope?1:Math.min(1,(1-q)*3));
 }
}

// These offsets live on top of the mixer. Undo them before sampling the next
// animation so a suspended or unkeyed bone cannot accumulate a permanent tilt.
function restPose(a,wrap,p,t,dt,cls){
 const m=window.__BF3?.meta,g=window.__BF3?.G;
 if(m?.reduceMotion||!p.onGround||p.dead||p.downed||p.emote||p.sitting||p.dragonRide||p.climb||p.skating||p._portrait||p.charging||p.swingT>0||p.castT>0||p.rollT>0||p.dashT>0||p.blocking||Math.hypot(p.vx||0,p.vz||0)>6||g?.expedition?.active||m?.camMode==='fps'){a._idleTime=0;return;}
 const u=a._idleTime=(a._idleTime||0)+Math.min(.06,dt);
 const k=Math.min(1,u*.87),wounded=p.maxHp>0&&p.hp<p.maxHp*.3;
 const cold=!g?.hub&&g?.zone===3,watch=['bow','crossbow','javelin','knives'].includes(p.weapon?.art),study=['staff','wand','orb'].includes(p.weapon?.art)||cls==='mage';
 const glance=watch?Math.sin(1.17*u)*.23:Math.sin(.79*u)*.095;
 const nod=wounded?.19:study?.075+.095*Math.sin(1.4*u):.024*Math.cos(2.2*u);
 const breath=Math.sin(u*(wounded?3.7:2.02))*(wounded?.042:.019);
 const offsets=a._rest=[];
 function move(name,pitch,yaw,roll){
  const o=wrap.getObjectByName(name);if(!o)return;
  offsets.push([o,o.quaternion.clone()]);o.rotateX(k*pitch);o.rotateY(k*yaw);o.rotateZ(k*roll);
 }
 move('Torso',breath+(wounded?.122:watch?.033:0),glance*.23,cold?.019*Math.sin(u*22):.012*Math.sin(u));
 move('Head',nod-breath,glance,study?.056*Math.sin(.85*u):0);
}
export function drawHero3D(p, t, firstPass=true){
  /* Swap the model when the weapon changes. equipWeapon runs only on load and on class change, so
     without this the right model appeared only if you happened to spawn holding it - picking up a
     legendary axe mid-run changed the stats and not the hand.
     The HOLDER SHAPE MATTERS: equipWeapon expects { root, model }, not the bare scene. Passing the
     scene is what threw "Cannot read properties of undefined (reading 'traverse')" on the first
     attempt at this - clearWeapon walks actor.root, and the scene has no .root. Every other caller
     wraps it the same way; this now matches them.
     _reArming guards against re-entry: equipWeapon is async and this runs every frame. */
  /* The local hero keeps the one true rig. Its weapon hot-swap is unchanged: equipWeapon runs only
     on load and on class change, so without this the right model appeared only if you happened to
     spawn holding it. Allies no longer come through here at all - they get their own rig below,
     which is what removes the thrash this guard used to exist for (one shared actor, an ally
     swapping the model and you swapping it back every single frame). */
  const _isLocal = !!(window.__BF3 && window.__BF3.G && p === window.__BF3.G.p);
  try {
    const w = p && p.weapon, a = w ? w.art : null, r = w ? w.rarity : null;
    if(_isLocal)syncLocalEquipment();
  } catch(err){}
  if(!HERO3D.on || !HERO3D.ready || !renderer || !p) return false;
  if(!syncCamera()) return false;
  try {
    // the game resizes its canvas on rotate/resize, so keep the viewport in step every frame
    const cv = renderer.domElement;
    if(cv.width !== _lastW || cv.height !== _lastH){
      renderer.setSize(cv.width, cv.height, false);
      _lastW = cv.width; _lastH = cv.height;
    }
    renderer.setViewport(0, 0, cv.width, cv.height);

    /* ONE getDelta per frame, AND THE PARTY IS WHY IT HAD TO BE SAID OUT LOUD. The clock resets on
       read, so the second hero in a frame used to get ~0 - which was harmless while every body
       shared one mixer and merely meant "already advanced", and is fatal now that each ally has a
       mixer of its own: allies would stand frozen while you animated. A real frame boundary is the
       only call that returns a meaningful delta; the rest of the flush reuses it. */
    const raw = clock.getDelta();
    const newFrame = raw > 0.0005;
    if(newFrame){ _frameDt = Math.min(0.05, raw); _frameNo++; }
    const dt = window.__BF3?.pauseState?.().frozen ? 0 : _frameDt;

    /* Build or refresh the 3D world before drawing. Cheap when nothing changed - it compares a
       level signature and returns. Deliberately in the SAME scene and render call as the hero,
       so there is one Three.js context over the game canvas rather than two fighting for it.
       ONCE PER FRAME, not once per hero: syncMobs and syncProps advance their own animations by dt,
       so running them for every queued body would step the mobs N times in a party of N. */
    if(_syncedFrame !== _frameNo){
      _syncedFrame = _frameNo;
      syncWorld(scene);
      syncSpillway(scene,window.__BF3?.G,window.__BF3?.meta?.reduceMotion);
      syncArenaArt(scene);
      syncCombatArt(scene,cam);
      syncMobs(scene, dt, cam);
      if(!p._portrait){syncLife(scene);syncDrops(scene,window.__BF3?.G,modelForWeapon);portraitFrame(HERO3D._wrap,window.__BF3?.G);}
      if(!p._portrait)syncCompanions(scene,dt);
      syncNpcs(scene,dt);
      if(!p._portrait){syncTown(scene,window.__BF3?.G);syncAllies(scene,window.__BF3?.G,dt);syncBakery(scene,window.__BF3?.G,dt);syncSurvey(scene,window.__BF3?.G);syncQuarry(scene,window.__BF3?.G);syncSortie(scene,window.__BF3?.G,dt);syncWhiteout(scene,window.__BF3?.G,dt);syncShift(scene,window.__BF3?.G,dt,cam);syncPilotage(scene,window.__BF3?.G,dt);syncGallery(scene,window.__BF3?.G,dt);syncNave(scene,window.__BF3?.G,dt);syncCommandRoad(scene,window.__BF3?.G,dt);syncLastHall(scene,window.__BF3?.G);}
      syncRiftShards(scene);
      if(!p._portrait){syncCampaignRest(scene);syncCampaignObjects(scene,dt);}
  syncProjectiles(scene);
      syncProps(scene, dt);           // chests and the other objects you interact with
      syncClass();                    // respec or a different save changes the body
      reapRigs(peerCap());
    }

    if(p._portrait)syncCompanions(scene,dt,p._previewPets||(p._previewPet?[p._previewPet]:[]));

    /* WHOSE BODY IS THIS? The local hero is identity-checked against G.p, exactly as drawHero3 does
       when it decides who goes to the front of the queue. An ally is keyed by the peer id the game
       now sends along; without one there is nothing to key a rig to, so it falls back to the shared
       rig and behaves as it always did rather than leaking a rig per frame. */
    const key = (!_isLocal && p && p.peerId && !ONE_RIG) ? String(p.peerId) : null;
    /* AN ALLY MUST NOT BE ABLE TO TAKE THE LAYER DOWN. The catch around this whole function sets
       HERO3D.on = false and falls back to voxels for EVERYONE, which is the right response to the
       renderer being broken and much too big a response to one peer's rig failing to build. A fault
       here degrades that ally to the shared rig - the behaviour of every build before this one -
       and leaves your own character alone. */
    let rec = null;
    if(key){ try { rec = peerRig(p, key); if(rec) armPeer(rec, p); } catch(e){ rec = null; } }
    const wrap = rec ? rec.wrap : HERO3D._wrap;
    const anim = rec ? rec.anim : _localAnim;

    const angling=_isLocal&&!p._portrait&&window.BFReel?.current;
    if(angling)p={...p,sitting:true,seatBlend:Math.min(1,angling.elapsed/.72),fishing:angling};
    const trip=_isLocal&&window.__BF3?.G?.transit;
    const journey=trip&&!trip.handoff?trip:null;
    if(journey)p={...p,...journey.pos,vx:journey.arrival?72*Math.sin(journey.pos.yaw):journey.id===1||journey.id===2?(journey.inbound?143:-143):0,vy:0,vz:journey.arrival?72*Math.cos(journey.pos.yaw):journey.id===7?(journey.inbound?150:-150):journey.id===0?(journey.inbound?-137:137):0,jumps:0,atkTimer:0,dodgeTimer:0,onGround:true,combatPose:null,weaponAction:null,emote:null};
    const S = HERO3D.scale;
    wrap.scale.setScalar(S);
    wrap.position.set(p.x, (p.y || 0) + HERO3D.yOff + (p.dragonRide?24:0), p.z);
    const release=_isLocal&&!p._portrait&&window.BFAerth?.shot?.kind==='cornice'?window.BFAerth.shot.peak.corniceFilm:null;
    const localView=release==null&&_isLocal&&!p.pausedSafe&&!journey&&!angling&&!window.BFHubDialogue?.active&&!window.__BF3.G.expedition?.active;
    anim.bowYaw=localView?window.BFArchery?.viewYaw(p,window.__BF3.meta.camMode,window.__BF3.G.camYaw):null;
    wrap.rotation.set(0,(anim.bowYaw??p.yaw??0) + HERO3D.yawOff,0);
    const portalPose=window.BFPortalTravel?.pose(p);if(portalPose){wrap.scale.multiplyScalar(portalPose.scale);wrap.position.y+=portalPose.lift;wrap.rotation.y+=portalPose.turn;}
    wrap.updateMatrixWorld(true);
    showOnly(wrap);


    if(_isLocal&&window.BFHubDialogue?.active){
      const partner=window.BFAerth?.partner;
      if(partner){
       wrap.rotation.y=partner.yaw+HERO3D.yawOff;
       if(partner.x!=null){wrap.position.x=partner.x;wrap.position.z=partner.z;wrap.rotateX(.018*partner.reach+.094*(partner.bow||0))}
       wrap.updateMatrixWorld(true);
      }
      else wrap.visible=false;
    }

    releaseTraversal(anim);
    window.BFField?.release(wrap);
    restoreEmotePose(anim);
    restoreWeaponAction(anim);
    restoreReaperPose(anim);
    restoreSkillPose(anim);
    restoreGripPose(anim);
    if(anim._rest){for(const [o,q]of anim._rest)o.quaternion.copy(q);anim._rest=null;}
    const storyWalk=_isLocal&&window.BFAerth?.partner?.walk;
    const transit=_isLocal&&window.__BF3?.G?.expedition?.active;
    const aboard=transit&&['cart','cage','lift','chute'].includes(transit.route.kind);
    playFor(aboard||p.skating?{...p,onGround:true,vx:0,vz:0}:storyWalk?{...p,onGround:true,vx:46,vz:0}:p, anim);
    if(anim.mixer) anim.mixer.update(dt);
    movingCombatLegs(p,anim,dt);
    const cosmeticLocal=_isLocal||(!rec&&window.__BF3?.mode==='mirror'),cosmeticMeta=window.__BF_META?.(),cosmeticClass=cosmeticLocal?cosmeticMeta?.classId:p.cid;
    const delighted=angling&&(angling.phase==='prize'||(angling.phase==='lift'&&angling.t>.8));
    const face=delighted?{...cosmeticMeta,catchSmile:true,mouthStyle:'smile',browStyle:'natural',cosmetics:{fittings:window.BFAttire?.current(cosmeticMeta,p),etch:window.BFAttire?.polish(cosmeticMeta)}}:cosmeticLocal?cosmeticMeta:p;
    const lookRoot=rec?rec.node:actor,lookTier=cosmeticLocal?(window.BFClassLooks?.tier(cosmeticMeta,cosmeticClass)||0):(p.lookTier||0);if(cosmeticLocal?castleDisguise():p.disguise)clearClassLook(lookRoot);else syncClassLook(lookRoot,cosmeticClass,lookTier,headMetrics({root:lookRoot,model:rec?rec.model:HERO3D.model}),performance.now()/1000,!cosmeticMeta?.reduceMotion,face,!!angling);
    if(!aboard&&!storyWalk)restPose(anim,wrap,p,t,dt,cosmeticClass);
    captureGripPose(wrap,anim);
    if(p.saberSwingT>0&&p.weapon?.intrinsic==='pirate'){
      // The stock sword clip is right-handed. Mirror its arm pose for the off-hand saber.
      for(const part of ['Shoulder','UpperArm','LowerArm','Fist','Fist1','Fist2']){
        const l=wrap.getObjectByName(part+'L'),r=wrap.getObjectByName(part+'R');if(!l||!r)continue;
        const q=l.quaternion.clone();l.quaternion.set(r.quaternion.x,-r.quaternion.y,-r.quaternion.z,r.quaternion.w);r.quaternion.set(q.x,-q.y,-q.z,q.w);
      }
    }
    if(!p.dead&&!p.downed&&!p.dragonRide&&!p.sitting&&(!p.emote||p.emote.id==='bow'||p.emote.t>=4)){
      pirateWeaponPose(p,wrap,anim,dt);
      poseWeaponGrip(p,wrap,anim,rec?rec.model:HERO3D.model,dt);
    }
    if(anim.local)HERO3D.skillAction=null;
    applySkillPose(p,wrap,anim);
    applyReaperPose(p,wrap,anim,rec?rec.model:HERO3D.model,dt);
    applyWeaponAction(p,wrap,anim,rec?rec.model:HERO3D.model,dt);
    applyEmotePose(p,wrap,anim);
    if(release!=null){
      // Move only the displayed rig to the operating side of the winch.
      // The next normal grip pass restores the arm, including on skip.
      const weight=Math.sin(Math.PI*Math.min(1,(release+.12)/1.08));
      wrap.position.x=-160;wrap.position.z=-5173;
      wrap.rotation.y=Math.atan2(-25,-27)+HERO3D.yawOff;
      wrap.rotateX(.08+.13*weight);
      armTo(wrap,'L',new THREE.Vector3(-185,1013-9*weight,-5195),
        new THREE.Vector3(-186,1001,-5152),null,weight);
    }
    downedPose(p,wrap,anim,dt);
    if(!p._portrait&&(p.climb||p.skating||Number.isFinite(p.balance)))poseTraversal(p,wrap,anim,window.__BF3?.meta.reduceMotion);
    else if(!angling&&!p._portrait&&window.__BF3?.meta.camMode!=='fps')
      window.BFField?.pose(wrap,p,_isLocal?window.__BF3?.meta.classId:p.classId,dt,window.__BF3?.G,window.__BF3?.meta.reduceMotion);
    if(p.sitting&&window.BFSocial?.seatHeight){wrap.updateMatrixWorld(true);const hip=wrap.getObjectByName('UpperLegL');if(hip){wrap.position.y+=(window.BFSocial.seatHeight-hip.getWorldPosition(new THREE.Vector3()).y)*(p.seatBlend??1);wrap.updateMatrixWorld(true);}}
    if(_isLocal&&!p._portrait)syncAngling(scene,wrap,angling);
    if(p.dragonRide){wrap.updateMatrixWorld(true);const hip=wrap.getObjectByName('UpperLegL');if(hip){const at=hip.getWorldPosition(new THREE.Vector3());wrap.position.y+=(p.y||0)+46-at.y;wrap.updateMatrixWorld(true);}}
    if(_isLocal||(!rec&&window.__BF3?.mode==='mirror'))colorWeapon(localWeaponHolder(),p.weapon);
    else if(rec)colorWeapon(rec.holder,p.weapon);
    const cosmeticIds=cosmeticLocal?window.__BF3?.cosmeticAppearance?.():p.cosmetics||{};
    syncWeaponGlow(rec?rec.holder:localWeaponHolder(),cosmeticIds.glow);
    syncCosmetics(wrap,p,['play','mirror'].includes(window.__BF3?.mode)?dt:0,{...cosmeticIds,model:rec?rec.model:HERO3D.model,accent:CLASS_SKINS[cosmeticClass]?.metal||'#ae9671',particles:cosmeticMeta?.particles!==false,hidden:!!p.dead||!!p.downed,sceneKey:[window.__BF3?.G?.runSeed,window.__BF3?.G?.zone,window.__BF3?.G?.area,window.__BF3?.G?.trial,window.__BF3?.G?.hub,window.__BF3?.G?.riftHall].join('|')});
    /* Force the skeleton to recompute. Three normally does this during projectObject, but in a
       shared context its internal state cache is reset every frame, so being explicit removes a
       variable while diagnosing the missing skinned body. */
    wrap.traverse(o => { if(o.isSkinnedMesh && o.skeleton){ o.skeleton.update(); } });

    /* Both Three.js and the game write GL state. Without bracketing the draw in resetState()
       the game's next frame renders with Three's leftover state and the world breaks. */
    renderer.resetState();
    clearDivisors(window.__BF_GL);
    renderer.shadowMap.enabled=!!(window.__OUTSKIRTS_ACTIVE||window.__HUB_ART_ACTIVE||window.__HOLLOW_ART_ACTIVE||window.__KEEP_ART_ACTIVE||window.__FROST_ART_ACTIVE||window.__DEEP_ART_ACTIVE) && WORLD3D.on && window.__BF_META?.().quality!=='low';
    renderer.shadowMap.type=THREE.PCFSoftShadowMap;
    renderer.shadowMap.autoUpdate=false;
    if(window.__OUTSKIRTS_SHADOW_DIRTY){renderer.shadowMap.needsUpdate=true;window.__OUTSKIRTS_SHADOW_DIRTY=false;}
    if(window.__DEEP_SHADOW_DIRTY){renderer.shadowMap.needsUpdate=true;window.__DEEP_SHADOW_DIRTY=false;}
    if(window.__FROST_SHADOW_DIRTY){renderer.shadowMap.needsUpdate=true;window.__FROST_SHADOW_DIRTY=false;}
    if(window.__KEEP_SHADOW_DIRTY){renderer.shadowMap.needsUpdate=true;window.__KEEP_SHADOW_DIRTY=false;}
    if(window.__HOLLOW_SHADOW_DIRTY){renderer.shadowMap.needsUpdate=true;window.__HOLLOW_SHADOW_DIRTY=false;}
    if(window.__HUB_SHADOW_DIRTY){renderer.shadowMap.needsUpdate=true;window.__HUB_SHADOW_DIRTY=false;}
    const inspecting=window.__BF3?.mode==='mirror',hidden=[],bg=scene.background,fog=scene.fog;
    const inspectionMirror=syncInspectionMirror(scene,inspecting,cam);
    // A Color background forces Three to clear even with autoClear=false.
    // Later party passes must composite over the first hero, not erase it.
    if(!firstPass)scene.background=null;
    if(inspecting){for(const child of scene.children){if(child.visible&&child!==wrap&&!child.isLight&&child!==inspectionMirror&&child.name!=='Companion art'){hidden.push(child);child.visible=false;}}scene.background=inspectionBackdrop;scene.fog=null;}
    // Local draw only. Never change a peer rig, network state or a portrait.
    const fp=release==null&&window.BFAerth?.shot?.kind!=='paper'&&_isLocal&&!window.__BF3?.G?.marbleArena?.nave?.rider&&!journey&&!p._portrait&&window.__BF3?.meta.camMode==='fps'&&!p.sitting&&!window.BFHubDialogue?.active&&!window.BFInspection?.active&&!window.BFHubTour?.camera()&&!window.__bfEd?.EDITOR?.on&&!(window.__BF3?.G?.kingFinal&&['charge','cut'].includes(window.__BF3.G.boss?.akStage));
    if(fp&&p.climb&&wrap.visible){hidden.push(wrap);wrap.visible=false;}
    const restoreFirstPerson=fp?weaponOnly(wrap,cam):null;
    const mountView=window.__BF3?.meta.camMode==='fps'&&window.__BF3?.G?.p?.dragonRide&&!p._portrait&&!window.BFHubDialogue?.active&&!window.BFInspection?.active&&!window.BFHubTour?.camera()&&!window.BFSocial?.camera()&&!window.__bfEd?.EDITOR?.on;
    const restoreMount=mountView?hideRiddenDragon(window.__BF3?.G?.pet):null;
    const fadedActors=[],chessView=!!window.BFSocial?.camera(),chessTable=window.BFSocial?.table;
    const fadeChessActor=root=>{if(chessTable&&chessBlocksBoard(root,cam,chessTable))fadeActor(root,.18,fadedActors);};
    // At a wall the camera can be inside a brim or a shoulder. Keep the attack in view.
    const game=window.__BF3,obstruction=game?.G?.cameraObstruction||0;
    if(obstruction>.36&&_isLocal&&!p._portrait&&!p.dragonRide&&game.mode==='play'&&game.meta.camMode==='shoulder'
       &&!chessView&&!window.BFAerth?.shot&&!window.BFHubDialogue?.active&&!window.BFInspection?.active&&!window.__bfEd?.EDITOR?.on){
      const t=Math.max(0,1-(obstruction-.36)/.27);
      fadeActor(wrap,.025+.975*t*t*t,fadedActors);
    }
    if(chessView){fadeChessActor(wrap);const thomas=window.BFSocial?.npcPose('thomas'),citizens=scene.getObjectByName('Waystation citizens');if(thomas&&citizens)for(const actor of citizens.children)if(Math.hypot(actor.position.x-thomas.x,actor.position.z-thomas.z)<2)fadeChessActor(actor);}
    const restorePause=p.pausedSafe?pauseAppearance(wrap):null;
    window.__BF_MIRROR_CHARACTER=()=>{restoreFirstPerson?.();return ()=>{if(fp)weaponOnly(wrap,cam);};};
    // The Marble Colossus is taller than the normal near-fog distance.
    // Extend visibility only while this camera is pulled back for the fall.
    const ending=window.BFAerth?.shot;
    if(ending?.ending&&ending.b.marbleGuardian&&scene.fog?.isFog){
      scene.fog=scene.fog.clone();scene.fog.near=2850;scene.fog.far=6100;
    }
    try{renderer.render(scene, cam);}finally{window.__BF_MIRROR_CHARACTER=null;restoreMount?.();restorePause?.();for(const [n,m]of fadedActors)n.material=m;restoreFirstPerson?.();for(const child of hidden)child.visible=true;scene.background=bg;scene.fog=fog;}
    const preparing=window.BF_LOADING?.active&&window.BF_LOADING.resourcesReady;
    const artPending=preparing?((window.__mob3d?.().pending?.length||0)+(window.__companionStats?.pending||0)+(window.__npcArtStats?.pending||0)):0;
    // Loading.tick runs before this draw. Recheck the just-synced scene here,
    // otherwise last frame's ready world can warm the wrong scene and release play.
    if(preparing&&(!WORLD3D.on||WORLD3D.ready)&&!artPending&&!_equipPending&&!_reArming){
      const world=window.__BF3?.G;
      if(world&&(window.__BF_RENDER_WARMUP?.world!==world||window.__BF_RENDER_WARMUP?.sceneKey!==WORLD3D.built)){
        const state=window.__BF_RENDER_WARMUP={world,sceneKey:WORLD3D.built,ready:false,error:null};
        try{
          const textures=new Set();scene.traverse(n=>{for(const m of Array.isArray(n.material)?n.material:[n.material]){if(!m)continue;for(const value of Object.values(m))if(value?.isTexture)textures.add(value);}});
          for(const texture of textures)renderer.initTexture(texture);
          // Upload skinned geometry and bone textures while the loading curtain is up.
          warmSceneGeometry(renderer,scene,cam);
          state.ready=true;
        }catch(e){state.error=String(e);state.ready=true;}
      }
    }
    window.__BF_RENDER_STATS={shadows:renderer.shadowMap.enabled,triangles:renderer.info.render.triangles,calls:renderer.info.render.calls,geometries:renderer.info.memory.geometries};
    renderer.resetState();
    return true;
  } catch(e){
    HERO3D.err = String(e && e.message || e);
    HERO3D.on = false;             // never let a 3D fault take the game down
    console.warn('[hero3d] draw failed, falling back to voxels:', e.stack || HERO3D.err);
    return false;
  }
}
window.drawHero3D = drawHero3D;
window.__hero3dCosmetics=()=>({local:cosmeticStats(HERO3D._wrap),peers:[..._peerRigs.entries()].map(([id,r])=>({id,...cosmeticStats(r.wrap)}))});
window.__hero3dFace  = () => HERO3D.face || 'not built';
window.__hero3dClass = () => ({ classId: (window.__BF_META && window.__BF_META().classId),
                                model: HERO3D.model, mapped: modelForClass() });
window.__hero3dWeaponsFor = () => weaponsFor(eyeModel());
window.__hero3dWeapon = () => HERO3D.weapon || 'none';
window.__hero3dSwapState = () => ({ lastArt:_lastArt, lastRar:_lastRar, reArming:_reArming, hasActor:!!actor, ready:!!HERO3D.ready, weapName:WEAP.name, want:(function(){try{return modelForWeapon(window.__BF3.G.p.weapon);}catch(e){return 'ERR '+e.message;}})() });
window.__hero3dSkin = () => HERO3D.skin || 'none';
/* WHO IS ACTUALLY STANDING IN THIS SCENE, and are they different from each other? Exported because
   "allies look like themselves" is otherwise checkable only by eye, and one shared rig renders a
   party perfectly well - every body in the right place, all of them you. This reports the rig
   BEHIND each ally: which class body, which clip it is playing, and which weapon model it is
   holding. Two allies of different classes with the same answers means the pool is not working. */
window.__hero3dRigs = () => {
  const wof = n => { let w = null; n && n.traverse(o => { if(!w && o.userData && o.userData._weap) w = o; }); return !!w; };
  return {
    frame: _frameNo, cap: peerCap(),
    local: { model: HERO3D.model, clip: _localAnim.cur,fallen:Math.abs(HERO3D._wrap?.rotation.z||0)>.8, wrap: !!HERO3D._wrap,
             visible: !!(HERO3D._wrap && HERO3D._wrap.visible), weapon: HERO3D.weapon || null },
    peers: [..._peerRigs.entries()].map(([id, r]) => ({
      id, model: r.model,fallen:Math.abs(r.wrap.rotation.z)>.8, face:r.face?.state, appearance:r.faceKey, classPalette:r.palette, clip: r.anim.cur, art: r.art || null, arming: !!r.arming,
      armed: wof(r.node), seen: r.seen, visible: !!r.wrap.visible,
      at: { x: Math.round(r.wrap.position.x), z: Math.round(r.wrap.position.z) },
    })),
  };
};
/* Switch skin at runtime. 'base' restores the pack original; anything else is treated as an
   unlockable recolour for the current class. Returns what is now worn. */
window.__hero3dSetSkin = id => { HERO3D.skinId = id || 'base'; return applyClassSkin(); };
window.__hero3dSkins = () => {
  let cls = 'warrior';
  try { const m = window.__BF_META && window.__BF_META(); if(m && m.classId) cls = m.classId; } catch(e){}
  return { classId: cls, worn: HERO3D.skinId || 'base',
           available: ['base'].concat(CLASS_SKINS[cls] ? [CLASS_SKINS[cls].id] : []) };
};
window.__hero3dSetWeapon = n => equipForClass({name:n});
window.__hero3dWeaponFit = () => {
  const h = localWeaponHolder(), g = h?._weapGrip;
  return {fit:h?.fit, frame:g && {reach:g.reach,axis:g.axis,half:g.half}, position:g?.holder.position.toArray(), rotation:g?.holder.rotation.toArray(), attached:!!h?._weap?.parent};
};

/* Diagnostic: where does the character actually land? Reports its world position, its
   projected normalised device coords (|x|,|y| < 1 means on screen, z < -1 or > 1 means
   outside the depth range), and its on-screen pixel size. Measuring beats guessing. */
/* The Three scene, for the level editor's collision overlay.
   Exposed rather than imported for the same reason __BF_CAM is: the editor mode has to draw into
   the SAME scene and the same render call as the hero and the world, or its boxes land in a
   different framebuffer and are composited away. Read-only by convention - the editor adds and
   removes one named group and touches nothing else. */
window.__hero3dScene = () => scene;

/* ── CHARACTER-CREATION PREVIEW ────────────────────────────────────────────
   A real, spinnable 3D model on its own canvas, so you can SEE the class you are choosing and the
   eye colour you picked before committing to a character you cannot change.
   Its own renderer and scene rather than the game's: the creation screen is an overlay with no
   level behind it, and borrowing the game's canvas would mean fighting whatever it is drawing.
   The model is a SkeletonUtils clone for the same reason the mirror's is - one actor cannot be in
   two places, and the game may already be using it. */
function disposePreviewMaterials(root){root?.traverse(o=>{if(o.userData._paletteOwner===o.uuid)for(const m of (Array.isArray(o.material)?o.material:[o.material]))m?.dispose();});}
let _pv = null;
function previewSignal(rec,id,size,center){
 const color=window.BFAttire?.light?.[id],old=rec.signal;
 if(!color){if(old)old.visible=false;return}
 if(!old){
  const kit=rec.signal=new THREE.InstancedMesh(new THREE.OctahedronGeometry(1),new THREE.MeshBasicMaterial({transparent:true,opacity:.93,depthWrite:false}),10);
  kit.frustumCulled=false;rec.scene.add(kit);rec.emitter=new THREE.Object3D();
 }
 const obj=rec.emitter,kit=rec.signal,t=window.__BF_META?.()?.reduceMotion?0:performance.now()*.001;
 kit.visible=true;kit.material.color.set(color);
 for(let i=0;i<10;i++){
  const s=(.381*i+t*.43)%1,r=(.25+.06*Math.sin(s*Math.PI))*size.y,a=i*2.4+t*.67,v=.016*Math.sin(s*Math.PI)*size.y;
  obj.position.set(center.x+Math.sin(a)*r,center.y+size.y*(-.42+.5*s),center.z+Math.cos(a)*r);
  obj.rotation.z=a;obj.scale.set(v,(id==='dawn'?2.55:1.55)*v,v);obj.updateMatrix();kit.setMatrixAt(i,obj.matrix);
 }
 kit.instanceMatrix.needsUpdate=true;
}
window.__hero3dPreviewDispose=(canvas)=>{if(!_pv||(canvas&&_pv.canvas!==canvas))return;const rec=_pv;_pv=null;if(rec.signal){rec.signal.dispose();rec.signal.geometry.dispose();rec.signal.material.dispose()}disposeCosmetics(rec.wrap);if(rec.holder)clearClassLook(rec.holder.root);if(rec.holder){rec.holder._weapSeq=(rec.holder._weapSeq||0)+1;clearWeapon(rec.holder);}rec.mixer?.stopAllAction();if(rec.holder)rec.mixer?.uncacheRoot(rec.holder.root);rec.wrap.traverse(o=>{if(o.isSkinnedMesh)o.skeleton.dispose();});disposePreviewMaterials(rec.holder?.root);rec.renderer.dispose();rec.renderer.forceContextLoss();};
window.__hero3dPreview = (canvas, opts={}) => {
 if(!canvas)return false;
 try{
  if(!_pv||_pv.canvas!==canvas){
   window.__hero3dPreviewDispose();
   const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true});renderer.setPixelRatio(Math.min(2,devicePixelRatio||1));
   const sc=new THREE.Scene();sc.add(new THREE.AmbientLight(0xffffff,1.35));
   const key=new THREE.DirectionalLight(0xffffff,1.5);key.position.set(2,4,3);sc.add(key);
   const rim=new THREE.DirectionalLight(0x9fd6ff,.7);rim.position.set(-3,2,-2);sc.add(rim);
   const wrap=new THREE.Group();sc.add(wrap);
   _pv={canvas,renderer,scene:sc,wrap,cam:new THREE.PerspectiveCamera(32,1,.01,100),model:null};
  }
  const rec=_pv,want=opts.model||'Warrior';
  if(rec.model!==want||rec.cls!==opts.classId){
   const g=_loaded[want];if(!g)return false;
   disposeCosmetics(rec.wrap);if(rec.holder){clearClassLook(rec.holder.root);disposePreviewMaterials(rec.holder.root);clearWeapon(rec.holder);rec.mixer?.stopAllAction();rec.mixer?.uncacheRoot(rec.holder.root);rec.holder.root.traverse(o=>{if(o.isSkinnedMesh)o.skeleton.dispose();});}rec.wrap.clear();
   const clone=SkeletonUtils.clone(g.scene);
   const remove=[];clone.traverse(o=>{if(o.userData?.classLookRoot||o.userData?._eye||o.userData?._mouth||o.userData?._weap)remove.push(o);if(o.isMesh){o.frustumCulled=false;o.castShadow=false;}});remove.forEach(o=>o.removeFromParent());
   rec.wrap.add(clone);rec.model=want;rec.cls=opts.classId;rec.holder={root:clone,model:want};
   paintClassBody(clone,opts.classId||'warrior');rec.lookKey=null;
   rec.mixer=new THREE.AnimationMixer(clone);const idle=g.animations?.find(a=>/idle/i.test(a.name));if(idle){rec.mixer.clipAction(idle).play();rec.mixer.update(.01);}
   rec.weaponKey=null;rec.gripState={};
  }
  const gear=opts.weapon,weaponKey=[gear?.art,gear?.rarity,gear?.intrinsic,gear?.arche,gear?.lineage,gear?.el].join('|');
  if(rec.weaponKey!==weaponKey){
   rec.weaponKey=weaponKey;
   const holder=rec.holder,current=()=>_pv===rec&&rec.holder===holder&&rec.weaponKey===weaponKey;
   queueEquip(()=>current()?equipWeapon(holder,{model:want,weapon:gear||null}):null).then(()=>{
    if(current()){colorWeapon(holder,gear);rec.fittedLook=null;rec.bounds=null}
   }).catch(e=>console.warn('Creator weapon preview',e));
  }
  const lt=opts.lookTier||0,lk=(opts.classId||'warrior')+':'+lt;
  if(rec.gender!==opts.gender){rec.gender=opts.gender;rec.bounds=null}
  if(rec.uncovered!==!!(opts.face&&opts.uncovered)){rec.bounds=null;rec.uncovered=!!(opts.face&&opts.uncovered)}if(rec.lookKey!==lk){paintClassBody(rec.holder.root,opts.classId||'warrior',false,lt?window.BFClassLooks?.palette(opts.classId,lt):null);rec.lookKey=lk;rec.bounds=null;}syncClassLook(rec.holder.root,opts.classId||'warrior',lt,headMetrics({root:rec.holder.root,model:want}),performance.now()/1000,!window.__BF_META?.()?.reduceMotion,opts,!!(opts.face&&opts.uncovered));
  const fitKey=rec.wrap.getObjectByName('Head')?.children.find(o=>o.userData.classLookRoot)||rec.lookKey;
  if(rec.fittedLook!==fitKey){
   restoreGripPose(rec.gripState);captureGripPose(rec.wrap,rec.gripState);
   poseWeaponGrip({weapon:gear,onGround:true},rec.wrap,rec.gripState,want,1);
   rec.wrap.updateMatrixWorld(true);rec.wrap.traverse(o=>{if(o.isSkinnedMesh)o.skeleton.update()});
   rec.fittedLook=fitKey;rec.bounds=null;
  }
  rec.eye=opts.eyeColor;
  if(opts.cosmetics){
   syncWeaponGlow(rec.holder,opts.cosmetics.glow);
   syncCosmetics(rec.wrap,{x:0,z:0,y:0,vx:0,vz:0,onGround:true},.016,{...opts.cosmetics,model:want,accent:CLASS_SKINS[opts.classId]?.metal,particles:false,hidden:opts.face});
  }
  const w=canvas.clientWidth||400,h=canvas.clientHeight||440;
  if(rec.w!==w||rec.h!==h){rec.renderer.setSize(w,h,false);rec.w=w;rec.h=h;rec.cam.aspect=w/h;rec.cam.updateProjectionMatrix();}
  // Precise bounds sample deformed vertices, not stale bind-space boxes.
  rec.wrap.rotation.y=0;rec.wrap.updateMatrixWorld(true);
  if(!rec.bounds)rec.bounds=new THREE.Box3().setFromObject(rec.wrap,true);
  const size=rec.bounds.getSize(new THREE.Vector3()),center=rec.bounds.getCenter(new THREE.Vector3());
  const radius=Math.max(size.x,size.z)*.5;
  // Lead with the open side of an asymmetric weapon. The scythe blade
  // bends across the opposite side of the face from a staff.
  rec.wrap.rotation.y=(opts.yaw||0)+(!opts.face&&gear?.art==='scythe'?.89:0);rec.wrap.updateMatrixWorld(true);
  const head=rec.wrap.getObjectByName('InkFace');
  // Rotate the camera target with the fitted center. An off-center staff
  // otherwise leaves the canvas when the model turns around.
  let target=center.clone().applyQuaternion(rec.wrap.quaternion),height=size.y,width=radius*2;
  if(opts.face&&head){
   target=head.localToWorld(new THREE.Vector3(0,82,7));
   const unit=head.getWorldScale(new THREE.Vector3()).x;
   height=30*unit;width=31*unit;
  }
  if(rec.holder._weap)rec.holder._weap.visible=!opts.face;
  const saber=rec.wrap.getObjectByName('PirateSaber');if(saber)saber.visible=!opts.face;
  const distance=Math.max(height/2,width/(2*rec.cam.aspect))/Math.tan(THREE.MathUtils.degToRad(16))*1.14+(opts.face?.12:radius*.45);
  const pitch=THREE.MathUtils.clamp(Number.isFinite(opts.pitch)?opts.pitch:0,-.45,.45);
  rec.cam.position.set(target.x,target.y+Math.sin(pitch)*distance,target.z+Math.cos(pitch)*distance);rec.cam.lookAt(target);
  previewSignal(rec,opts.aura,size,center);
  rec.renderer.render(rec.scene,rec.cam);
  window.__creatorPreviewRoot=rec.wrap;
  window.__creatorPreviewState={...window.BFFaceOptions.traits(opts),model:want,lookTier:opts.lookTier||0,eye:rec.eye,mouth:opts.mouthStyle,brow:opts.browStyle,meshes:rec.wrap.children.length,bounds:size.toArray(),weapon:rec.holder._weap?.name||null,face:!!opts.face,pitch,cameraTarget:target.toArray(),cameraPosition:rec.cam.position.toArray(),faceHeight:height};
  return true;
 }catch(e){console.warn('Character preview',e);return false;}
};
window.__hero3dPreviewReady = (model) => !!_loaded[model || 'Warrior'];
window.__hero3dClassModel = (cid) => CLASS_TO_MODEL[cid] || 'Warrior';

/* ── HEROES AT ARBITRARY TRANSFORMS ────────────────────────────────────────
   One mechanism for every place that needs to show the character somewhere other than where he is
   standing: the hub mirror, the bag paper-doll, the title backdrop, the skin thumbnails.

   Each was drawing the OLD VOXEL hero, and for the same two reasons every time - either the call
   site passed `preview=true`, or the 3D layer was gated off in that mode. Fixing them one at a time
   would have meant three more single-purpose renderers on top of the character-creation one; this
   is the general answer, so the next place that needs a hero costs one line instead of a system.

   KEYED, because several can be on screen at once (six skin thumbnails) and each needs its own
   skeleton - a shared one would make every avatar strike the same pose as the last caller. Clones
   are built once per key and then reposed, never rebuilt.

   Deliberately NOT animated: these are portraits. A doll idling out of sync with itself reads as a
   second person standing in your inventory. */
const _poses = new Map();

window.__hero3dAt = (key, o) => {
  if(!scene || !actor || !HERO3D.ready) return false;
  try {
    let rec = _poses.get(key);
    const appearance=actor.uuid+'|'+(HERO3D.skin?.skinId||'')+'|'+(localWeaponHolder()?._paintKey||'')+'|'+(localWeaponHolder()?._weap?.uuid||'');
    if(rec&&rec.appearance!==appearance){disposeCosmetics(rec.node);rec.node.removeFromParent();if(rec.mats)for(const m of rec.mats)m.dispose();rec.node.traverse(n=>{if(n.isSkinnedMesh)n.skeleton.dispose();});_poses.delete(key);rec=null;}
    if(!o){ if(rec) rec.node.visible = false; return false; }
    if(!rec){
      const node = SkeletonUtils.clone(actor);
      node.name = '__heroPose:' + key;
      node.traverse(n => { if(n.isMesh){ n.frustumCulled = false; n.castShadow = false; } });
      scene.add(node);
      const copiedBones=new Map();node.traverse(n=>{if(n.isBone&&!copiedBones.has(n.name))copiedBones.set(n.name,n);});
      const bonePairs=[];actor.traverse(n=>{if(n.isBone&&copiedBones.has(n.name))bonePairs.push([n,copiedBones.get(n.name)]);});
      rec = { node, ghosted: false, appearance, bonePairs };
      _poses.set(key, rec);
    }
    /* GHOST MODE - the afterimage trail.
       SkeletonUtils.clone SHARES materials with the source, so turning a pose translucent would
       turn the actual hero translucent with it. The materials are cloned once, the first time a key
       is asked to be a ghost, and only for that key. Doing it lazily matters: the mirror, the title
       screen and the paper-doll all use this same function and none of them should pay for it. */
    if(o.ghost != null && !rec.ghosted){
      rec.ghosted = true; rec.mats = [];
      rec.node.traverse(n => {
        if(!n.isMesh || !n.material) return;
        const src = Array.isArray(n.material) ? n.material : [n.material];
        const cl = src.map(m => {
          const c = m.clone();
          c.transparent = true; c.depthWrite = false;
          /* Emissive rather than plain alpha: a flat translucent copy reads as a rendering fault,
             a glowing one reads as an afterimage. */
          // Preserve the avatar's own material colors in its afterimage.
          return c;
        });
        n.material = Array.isArray(n.material) ? cl : cl[0];
        rec.mats.push.apply(rec.mats, cl);
      });
    }
    if(rec.ghosted && rec.mats){
      const a = Math.max(0, Math.min(1, o.ghost != null ? o.ghost : 1));
      for(const m of rec.mats){
        m.opacity = a;
        if(m.emissiveIntensity != null) m.emissiveIntensity = 0.35 + a * 0.9;
      }
    }
    for(const [n,b]of rec.bonePairs){b.position.copy(n.position);b.quaternion.copy(n.quaternion);b.scale.copy(n.scale);}
    for(const name of ['WeaponPalmGrip','CrossbowBolt']){const source=actor.getObjectByName(name),copy=rec.node.getObjectByName(name);if(source&&copy)copy.visible=source.visible;}
    rec.node.visible = true;
    const sc = HERO3D.scale * (o.scale != null ? o.scale : 1);
    rec.node.scale.setScalar(sc);
    rec.node.position.set(o.x || 0, o.y || 0, o.z || 0);
    rec.node.rotation.y = (o.yaw || 0) + HERO3D.yawOff;
    rec.node.updateMatrixWorld(true);
    const source=HERO3D._wrap?.userData.clothCape;
    syncCosmetics(rec.node,{x:o.x||0,y:o.y||0,z:o.z||0,yaw:o.yaw||0},0,{cape:source?.id||null,model:HERO3D.model,accent:source?.accent,particles:false});
    const cloth=rec.node.userData.clothCape;
    if(cloth&&source){cloth.mesh.geometry.attributes.position.array.set(source.mesh.geometry.attributes.position.array);cloth.mesh.geometry.attributes.position.needsUpdate=true;cloth.mesh.geometry.computeVertexNormals();cloth.mesh.material.transparent=o.ghost!=null;cloth.mesh.material.opacity=o.ghost??1;cloth.mesh.material.depthWrite=o.ghost==null;}
    return true;
  } catch(e){ return false; }
};

/* Anything posed this frame that nobody asked for again is hidden, so a doll does not linger in the
   world after you close the bag. Cheap: it walks a map with a handful of entries. */
window.__hero3dPoseSweep = (keep) => {
  const k = keep || [];
  for(const [key, rec] of _poses) if(k.indexOf(key) < 0) rec.node.visible = false;
};

/* The mirror is now just a pose like any other - kept as its own name so the call site in
   drawWaystation does not need to know that. */
window.__hero3dMirror = (o) => window.__hero3dAt('mirror', o);

/* Bisect the "renders but invisible" problem with the bluntest possible marker: a large
   unlit cube at the hero's position, depthTest off, drawn last. If THIS is invisible the
   problem is GL state (scissor, framebuffer, program). If it appears, the problem is depth or
   the character's own materials. */
window.__hero3dDebugCube = (on) => {
  if(!scene) return 'no scene';
  let c = scene.getObjectByName('__dbg');
  if(on){
    if(!c){
      c = new THREE.Mesh(new THREE.BoxGeometry(1,1,1),
        new THREE.MeshBasicMaterial({ color:0xff00ff, depthTest:false, depthWrite:false }));
      c.name = '__dbg'; c.renderOrder = 9999; scene.add(c);
    }
    c.visible = true; c.scale.setScalar(40);
    const w = HERO3D._wrap;
    c.position.copy(w.position); c.position.y += 20;
  } else if(c) c.visible = false;
  return { added: !!c, pos: c ? c.position.toArray().map(n=>+n.toFixed(1)) : null };
};
/* Which meshes are present, and is anything being culled? A skinned body vanishing while
   bone-parented props still draw is the classic signature of frustum culling on a SkinnedMesh:
   its bounding sphere is computed in BIND space, so scaling the wrap 15x and moving it across
   the world makes Three's cull test reject it while non-skinned children survive. */
/* Is GPU skinning even possible here? Three delivers bone matrices as a FLOAT texture, which
   WebGL 1 only supports via OES_texture_float; without it (or without vertex-texture support)
   skinning silently produces degenerate transforms and the mesh collapses - which matches the
   body vanishing while every non-skinned part draws. */
/* Is the character facing the way it is moving? Dot the model's own forward axis against the
   velocity. ~+1 means correct, ~-1 means 180 degrees out, which is the "runs backwards" bug.
   Measured rather than eyeballed, since facing is easy to misjudge from a still frame. */
window.__hero3dFacing = (p) => {
  const w = HERO3D._wrap; if(!w) return 'not ready';
  w.updateMatrixWorld(true);
  const fwd = new THREE.Vector3(0,0,1).applyQuaternion(w.getWorldQuaternion(new THREE.Quaternion()));
  const vx = (p && p.vx) || 0, vz = (p && p.vz) || 0;
  const sp = Math.hypot(vx, vz);
  if(sp < 5) return { moving:false, note:'stand still and it cannot be judged' };
  const vel = new THREE.Vector3(vx/sp, 0, vz/sp);
  const dot = +fwd.clone().setY(0).normalize().dot(vel).toFixed(3);
  return { moving:true, dot, verdict: dot > 0.5 ? 'FORWARD (correct)'
                                 : dot < -0.5 ? 'BACKWARD (180 out)' : 'sideways/unclear',
           yawOff: HERO3D.yawOff, clip: _localAnim.cur };
};
window.__hero3dSkinCaps = () => {
  const g = window.__BF_GL; if(!g || !renderer) return 'no gl';
  const cap = renderer.capabilities;
  let sk = null;
  HERO3D._wrap && HERO3D._wrap.traverse(o => { if(!sk && o.isSkinnedMesh) sk = o; });
  return {
    isWebGL2: cap.isWebGL2 !== undefined ? cap.isWebGL2 : 'n/a',
    floatVertexTextures: cap.floatVertexTextures,
    maxTextures: cap.maxTextures,
    maxVertexTextures: g.getParameter(g.MAX_VERTEX_TEXTURE_IMAGE_UNITS),
    maxVertexUniformVectors: g.getParameter(g.MAX_VERTEX_UNIFORM_VECTORS),
    OES_texture_float: !!g.getExtension('OES_texture_float'),
    boneCount: sk && sk.skeleton ? sk.skeleton.bones.length : null,
    hasBoneTexture: !!(sk && sk.skeleton && sk.skeleton.boneTexture),
    programErr: (renderer.info && renderer.info.programs) ? renderer.info.programs.length : null,
  };
};
window.__hero3dMeshes = () => {
  if(!HERO3D._wrap) return 'not ready';
  const out = [];
  HERO3D._wrap.updateMatrixWorld(true);
  HERO3D._wrap.traverse(o => {
    if(!o.isMesh) return;
    const bs = o.geometry && o.geometry.boundingSphere;
    out.push({ name:(o.name||'?').slice(0,22), skinned:!!o.isSkinnedMesh, visible:o.visible,
               culled:o.frustumCulled,
               bsR: bs ? +bs.radius.toFixed(2) : null,
               mat: o.material && o.material.type,
               tris: o.geometry && o.geometry.index ? o.geometry.index.count/3
                     : (o.geometry ? o.geometry.attributes.position.count/3 : 0) });
  });
  return out;
};
/* WHAT THREE ACTUALLY DREW last frame. Every other probe in this file reports what was ASKED for —
   a position, a scale, a visible flag — and all of those can be perfect while nothing reaches the
   screen. renderer.info.render is reset per render() call, so this is the frame the shutter caught
   rather than a running total, and a draw-call count that moves when a layer is switched on is the
   difference between "the renderer skipped it" and "the renderer drew it and you cannot see it". */
window.__hero3dInfo = () => {
  if(!renderer) return 'no renderer';
  const r = renderer.info.render;
  return { calls:r.calls, triangles:r.triangles, points:r.points, lines:r.lines,
           geometries:renderer.info.memory.geometries, textures:renderer.info.memory.textures,
           programs:renderer.info.programs ? renderer.info.programs.length : null };
};
window.__hero3dGLState = () => {
  const g = window.__BF_GL; if(!g) return 'no gl';
  return {
    scissor: g.getParameter(g.SCISSOR_TEST),
    scissorBox: Array.from(g.getParameter(g.SCISSOR_BOX) || []),
    viewport: Array.from(g.getParameter(g.VIEWPORT) || []),
    depthTest: g.getParameter(g.DEPTH_TEST),
    depthFunc: g.getParameter(g.DEPTH_FUNC),
    depthRange: Array.from(g.getParameter(g.DEPTH_RANGE) || []),
    cullFace: g.getParameter(g.CULL_FACE),
    blend: g.getParameter(g.BLEND),
    fbo: g.getParameter(g.FRAMEBUFFER_BINDING) ? 'BOUND-FBO' : 'default',
    colorMask: Array.from(g.getParameter(g.COLOR_WRITEMASK) || []),
  };
};
window.__hero3dProbe = () => {
  if(!HERO3D.ready) return { err: 'not ready: ' + HERO3D.err };
  const wrap = HERO3D._wrap;
  if(!syncCamera()) return { err: 'no camera' };
  wrap.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(wrap);
  const ctr = box.getCenter(new THREE.Vector3());
  const size = box.getSize(new THREE.Vector3());
  const ndc = ctr.clone().project(cam);
  const cv = renderer.domElement;
  // rough pixel height: project top and bottom of the bounding box
  const top = new THREE.Vector3(ctr.x, box.max.y, ctr.z).project(cam);
  const bot = new THREE.Vector3(ctr.x, box.min.y, ctr.z).project(cam);
  return {
    worldPos: [+wrap.position.x.toFixed(1), +wrap.position.y.toFixed(1), +wrap.position.z.toFixed(1)],
    worldSize: [+size.x.toFixed(1), +size.y.toFixed(1), +size.z.toFixed(1)],
    ndc: [+ndc.x.toFixed(3), +ndc.y.toFixed(3), +ndc.z.toFixed(3)],
    onScreen: Math.abs(ndc.x) < 1 && Math.abs(ndc.y) < 1 && ndc.z > -1 && ndc.z < 1,
    pxHeight: +Math.abs((top.y - bot.y) * cv.height / 2).toFixed(1),
    canvas: [cv.width, cv.height],
    scale: HERO3D.scale,
  };
};

if(document.getElementById('gl'))boot();
/* Inventory portrait owns its canvas, scene and posed skeleton. No world capture or readback. */
let bagPortrait=null;
window.__deepRoom=async opts=>(await import('./tides.js?v=2432')).openExpedition({...opts,actor,clips,scale:HERO3D.scale});
window.__interior=opts=>enterInterior({...opts,actor,clips,scale:HERO3D.scale});
window.__hero3dBagPreview=(canvas,opts)=>{
 if(!canvas||!actor||!HERO3D.ready)return false;
 if(bagPortrait?.canvas!==canvas){
  bagPortrait?.dispose();
  const render=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true});render.setPixelRatio(Math.min(1.5,devicePixelRatio||1));
  const sc=new THREE.Scene();sc.add(new THREE.HemisphereLight(0xe5f4ff,0x454057,2));const key=new THREE.DirectionalLight(0xffebd5,2.4);key.position.set(80,110,130);sc.add(key);const rim=new THREE.DirectionalLight(0x8fcfff,1.4);rim.position.set(-80,70,-70);sc.add(rim);
  const stage=new THREE.Group(),hero=SkeletonUtils.clone(actor);sc.add(stage);stage.add(hero);hero.name='Inventory hero';hero.position.set(0,0,0);hero.rotation.set(0,0,0);hero.scale.setScalar(HERO3D.scale);
  hero.traverse(n=>{if(n.isSkinnedMesh)n.skeleton.pose();if(n.isMesh){n.frustumCulled=false;n.castShadow=false;}});
  const mixer=new THREE.AnimationMixer(hero);if(clips.Idle){mixer.clipAction(clips.Idle).play();mixer.update(.01);}
  const holder={root:hero,model:HERO3D.model};clearWeapon(holder,false);
  const rec={canvas,render,scene:sc,stage,hero,holder,cam:new THREE.PerspectiveCamera(32,1,.1,2000),opts,frames:0,disposed:false};bagPortrait=rec;
  rec.draw=()=>{
   if(rec.disposed||!canvas.isConnected)return;const w=canvas.clientWidth||300,h=canvas.clientHeight||440;if(rec.w!==w||rec.h!==h){render.setSize(w,h,false);rec.w=w;rec.h=h;rec.cam.aspect=w/h;rec.cam.updateProjectionMatrix();}
   stage.rotation.y=0;stage.updateMatrixWorld(true);hero.traverse(n=>{if(n.isSkinnedMesh)n.skeleton.update();});
   const hb=new THREE.Box3().setFromObject(hero,true),size=hb.getSize(new THREE.Vector3()),center=hb.getCenter(new THREE.Vector3());
   const height=Math.max(45,size.y),width=Math.max(size.x,size.z)*1.25;
   // Frame around the hero; the companion fits in the margin rather than shifting the center.
   const distance=Math.max(height*.62,width/(2*rec.cam.aspect))/Math.tan(16*Math.PI/180)+25;
   rec.cam.position.set(0,center.y+4,distance);rec.cam.lookAt(0,center.y,0);stage.rotation.y=(rec.opts.yaw||0)+(rec.opts.player.weapon?.art==='scythe'?.89:0);stage.updateMatrixWorld(true);render.render(sc,rec.cam);rec.frames++;
   window.__bagPortraitState={isolated:true,frames:rec.frames,hero:hero.uuid,pet:!!rec.pet,petPosition:rec.pet?.position.toArray(),children:sc.children.map(o=>o.name||o.type),size:[w,h],idle:true};
  };
  rec.dispose=()=>{if(rec.disposed)return;rec.disposed=true;rec.observer.disconnect();rec.resize.disconnect();holder._weapSeq=(holder._weapSeq||0)+1;clearWeapon(holder);rec.pet?.userData.portraitDispose?.();mixer.stopAllAction();mixer.uncacheRoot(hero);hero.traverse(n=>{if(n.isSkinnedMesh)n.skeleton.dispose();});render.dispose();render.forceContextLoss();if(bagPortrait===rec){bagPortrait=null;window.__bagPortraitState={...window.__bagPortraitState,disposed:true};}};
  rec.observer=new MutationObserver(()=>{if(!canvas.isConnected)rec.dispose()});rec.observer.observe(document.body,{childList:true,subtree:true});rec.resize=new ResizeObserver(()=>rec.draw());rec.resize.observe(canvas);
  queueEquip(()=>rec.disposed?null:equipWeapon(holder,{model:HERO3D.model,weapon:opts.player.weapon})).then(()=>{if(rec.disposed)return;poseWeaponGrip({...opts.player,vx:0,vz:0,onGround:true,atkTimer:0,combatPose:null,emote:null},hero,{},holder.model,1);colorWeapon(holder,opts.player.weapon);syncWeaponGlow(holder,window.__BF3?.cosmeticAppearance?.().glow);rec.draw();}).catch(e=>console.warn('Inventory weapon',e));
  if(opts.pet)companionPortrait(opts.pet.id).then(pet=>{if(!pet)return;if(rec.disposed){pet.userData.portraitDispose?.();return}rec.pet=pet;stage.add(pet);pet.updateMatrixWorld(true);const pb=new THREE.Box3().setFromObject(pet,true),ps=pb.getSize(new THREE.Vector3());const scale=25/Math.max(1,ps.y);pet.scale.multiplyScalar(scale);pet.position.set(27,-pb.min.y*scale,-16);pet.rotation.y=-.2;rec.draw();});
 }
 bagPortrait.opts=opts;bagPortrait.draw();return true;
};
