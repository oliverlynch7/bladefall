import {kingGesture,lightKing} from './king-infusion.js?v=2485';
import {loadCreature,creatureFile,selectDetail,specialState,bodyHeight} from './creature-cast.js?v=2480';
window.__creatureHeight=bodyHeight;
import {act,bindPerformance,resetPerformance,performanceState,fracture} from './enemy-performance.js?v=2469';
import {makeMimic} from './mimic3d.js?v=2339';
import {makeStrawDummy} from './training-dummy3d.js?v=2233';
import {officerClips} from './officer-motion.js?v=2339';
import * as THREE from './three.module.js';
import { deathPresentation } from './death-presentation.js?v=1978';
import { revisedClips, articulatedTypes } from './enemy-motion.js?v=2339';
import { enemyActionState, instantEnemyRelease } from './enemy-action-state.js?v=2339';
import * as SkeletonUtils from './jsm/utils/SkeletonUtils.js';
import { loadModelAnyExt } from './loadmodel.js?v=1981s';

// Versioned combat roster: rigged enemy appearances mirrored from gameplay state.
// This renderer never changes combat state. Props still use the shared kit loader
// below; unknown enemies retain the legacy rendering fallback.
const castLight=new THREE.Color();
// Preserve the animated attack clips when the guardian leaves the nave.
// Restore translations too, including before the pool reassigns this actor.
function unplant(rec){
 if(!rec.plant)return;
 for(const [b,p,q] of rec.plant){b.position.copy(p);b.quaternion.copy(q)}
 rec.plant=null;
}
function plant(rec,e){
 const a=e.mcBrace,b=rec.acting.bones;
 if(!a||!b.forearmL||!window.BFNave)return;
 const P=window.BFNave.pose(e),{size}=window.BFNave;
 rec.plant=[];
 const joint=(name,xyz,x=0,z=0)=>{
  const j=b[name];if(!j)return;
  rec.plant.push([j,j.position.clone(),j.quaternion.clone()]);
  if(xyz)j.position.lerp(new THREE.Vector3(...xyz),a);
  j.quaternion.slerp(new THREE.Quaternion().setFromEuler(new THREE.Euler(x,0,z)),a);
 };
 const h=P.hips.map(v=>v/size);
 // The body and boots counter-move. A planted sole does not slide with
 // the pelvis, and the separate gold plate sits in the same shoulder frame.
 joint('root',[0,0,0]);
 joint('body',[h[0],.4+h[1],h[2]]);
 joint('armL',[-.29,.28,0],P.reach);
 joint('forearmL',[-.025,-.15,.0175],P.pitch-P.reach);
 joint('head',[0,.37,0],P.shake*.1-.07);
 joint('armR',[.29,.28,0],P.curl*.23-.18,.16+P.curl*.56);
 joint('forearmR',[.025,-.15,.0175],-.49-P.curl*.32);
 for(let i=0;i<2;i++){
  const foot=P.foot(i),s=i?'R':'L';
  joint('leg'+s,null,-foot[1]/104);
  const shin=b['shin'+s];if(!shin)continue;
  const v=new THREE.Vector3((i?1:-1)*.005+(foot[0]-P.hips[0])/size,
   -.135+(foot[1]-P.hips[1]-808*(1-P.rise))/size,(foot[2]-P.hips[2])/size);
  v.applyAxisAngle(new THREE.Vector3(1,0,0),foot[1]/104);
  joint('shin'+s,v.toArray(),foot[1]/104);
 }
 rec.root.position.y=THREE.MathUtils.lerp(rec.root.position.y,0,a);
 rec.root.scale.lerp(new THREE.Vector3(size,size,size),a);
 rec.root.rotation.x*=1-a;rec.root.rotation.z*=1-a;
}
const MOB_CAST = Object.fromEntries(["grunt", "flyer", "emberling", "frostling", "toxling", "shadeling", "sparkling", "goblin", "bones", "slime", "slimelet", "caster", "charger", "mimic", "dustjackal", "cragspitter", "galewisp", "thornboar", "sporeback", "sentinel", "revenant", "dummy", "bosscrystal", "frostshell", "frostlobber", "magmaskit", "embertotem", "blinkstalker", "voidtether", "sunpriest", "marblestatue", "siegeknight", "royalarcanist", "brute", "warden", "archer", "sorcerer", "colossus", "king", "tyrant", "marblecolossus"].map(type => [type, {file:'enemy-assets/'+(articulatedTypes.has(type)?'articulated/':'')+(['archer','brute','warden'].includes(type)?type+'-v1980':type)}]));
MOB_CAST['officer-shield']={file:'enemy-assets/officers/shield'};MOB_CAST['officer-spear']={file:'enemy-assets/officers/spear'};
for(const type of ['prison_pike','prison_guard','prison_hound','prison_vessel','prison_bell','prison_maw','prison_unbound'])MOB_CAST[type]={file:'enemy-assets/upgraded/'+type+'-v2142'};
// Versioned visual-only replacement. Old GLBs remain in place for rollback;
// gameplay type IDs, collision dimensions and attack state are unchanged.
const ROSTER_BEASTS=new Set('charger dustjackal cragspitter thornboar sporeback frostshell magmaskit prison_hound prison_maw'.split(' '));
const ROSTER_FLOATS=new Set('flyer shadeling sparkling galewisp voidtether'.split(' '));
const ROSTER_SMALL=new Set('slime slimelet mimic dummy bosscrystal embertotem prison_vessel'.split(' '));
const ROSTER_LEAN=new Set('emberling frostling toxling blinkstalker goblin bones'.split(' '));
for(const type of Object.keys(MOB_CAST))if(type!=='colossus'&&type!=='marblecolossus'){
  // Fit the BODY to its existing gameplay height. Spear tips, antlers and
  // airborne fins extend above it; measuring their full bounds made enemies
  // tiny next to the player, especially the Hollow Marksman and spear guard.
  const fitHeight=ROSTER_BEASTS.has(type)?.82:ROSTER_FLOATS.has(type)?.86:
    ROSTER_SMALL.has(type)?(type==='slimelet'?.48:type==='slime'?.56:.88):
    ROSTER_LEAN.has(type)?.99:
    ['king','tyrant','brute','warden','archer','sorcerer','prison_bell','prison_unbound'].includes(type)?1.22:1.10;
  MOB_CAST[type]={file:'enemy-assets/upgraded/'+type+'-v2142',fitHeight};
}
MOB_CAST.mimic={file:'enemy-assets/mimic-lanky'};
MOB_CAST.dummy={file:'enemy-assets/dummy',fitHeight:.88};
MOB_CAST.colossus={file:'enemy-assets/articulated/forge-colossus-v2125'};
MOB_CAST.marblecolossus={file:'enemy-assets/articulated/marblecolossus-v2126'};
// Keep the original casts as a per-asset fallback for old webviews and interrupted downloads.
for(const [id,base] of Object.entries({sable:'siegeknight',voss:'siegeknight',engineer:'siegeknight',choir:'sporeback',chain:'sentinel'}))MOB_CAST[id]={...MOB_CAST[base]};
const sculptFiles=new Map();
for(const [type,cast] of Object.entries(MOB_CAST)){
 if(type==='dummy'||type==='mimic')continue;
 const fallback=cast.file;
 cast.file=creatureFile(type);sculptFiles.set(cast.file,{type,fallback});
}
export const companionFiles=new Map();
for(const id of ['emberpup','cinder','shepherd','spiritwolf','stonewhelp','coinsprite','wisp','mender','gravewraith','sunwing']){
 const type='pet_'+id,file=creatureFile(type);
 sculptFiles.set(file,{type,fallback:'enemy-assets/companions/'+(id==='cinder'?'emberpup':id)});
 companionFiles.set(id,file);
}
const ASSETS_DIR = '../slice3d/assets/';
const MOBS_DIR = ASSETS_DIR + 'monsters/';
const _mobModels = new Map();
const _mobPool = [];
const _pending = new Map();
const _actors = new Map();
let _drawn = new WeakSet();
let _mobGroup = null;
// Soft contact under the larger silhouettes. Share one texture and one draw across the room.
let contacts;
const footprint=new THREE.Object3D();
function createContacts(parent){
  const n=64,data=new Uint8Array(n*n*4);
  for(let i=0;i<n*n;i++){
    const x=(i%n+.5)*2/n-1,z=(Math.floor(i/n)+.5)*2/n-1;
    const a=Math.max(0,1-x*x-z*z);
    data.set([26,13,24,Math.round(123*a*a)],4*i)
  }
  const map=new THREE.DataTexture(data,n,n);
  map.magFilter=map.minFilter=THREE.LinearFilter;map.needsUpdate=true;
  const mat=new THREE.MeshBasicMaterial({map,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2});
  const batch=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),mat,64);
  batch.name='Creature contact shadows';batch.renderOrder=-3;batch.frustumCulled=false;
  batch.instanceMatrix.setUsage(THREE.DynamicDrawUsage);parent.add(batch);
  return batch
}
function ground(rec,e,s){
  if(!rec.mesh||contacts.count>=64||e.kind==='fly'||e.untargetable||e.projection||e.dropT>0||e.mcBrace>0||e.hydraChain)return;
  const shape=rec.src.sculpt.shape;
  if(shape==='spirit'||shape==='totem'||e.y>0&&!e.onGround&&Math.abs(e.vy||0)>1)return;
  const w=Math.max(14,Math.min(230,s*(shape==='animal'?.82:shape==='bull'?.84:shape==='gel'?1.25:.63)));
  footprint.position.set(e.x,(e.y||0)+2.7,e.z);
  footprint.rotation.y=e.yaw||0;
  const broad=/^(magmaskit|frostshell|choir|prison_maw|cragspitter)$/.test(rec.type);
  footprint.scale.set(w*(broad?1.59:1),1,w*(broad?1.27:shape==='animal'?1.78:.729));footprint.updateMatrix();
  contacts.setMatrixAt(contacts.count++,footprint.matrix)
}
const MOB_TINTS={normal:new THREE.Color(0xffffff),slow:new THREE.Color(0xb6ddff),runner:new THREE.Color(0xffd4a6),guard:new THREE.Color(0xb1d2ee),hex:new THREE.Color(0xe0b9ff)};

export const MOB3D = { on:true, live:0, pooled:0, missing:[], err:null };
try {
  const q = new URLSearchParams(location.search);
  /* Rides with world3d: a 3D world full of voxel monsters looks worse than either alone. Both
     flags read as an opt-OUT now that the layer is on by default; `?mob3d=` wins where both are
     given, so the creatures can be turned off on their own to isolate a problem. */
  const yes = v => (v === '1' || v === 'true');
  if(q.has('world3d')) MOB3D.on = yes(q.get('world3d'));
  if(q.has('mob3d'))   MOB3D.on = yes(q.get('mob3d'));
} catch(e){}

/* A glTF material with no `metallicRoughnessTexture` and no metallicFactor takes the SPEC DEFAULT
   of metalness 1. A fully metallic surface is lit only by what it reflects, and this scene has no
   environment map, so such a model renders near-black - a "wooden" chest came out dark navy.

   The Quaternius prop kit ships its roughness/metalness in T_*_ORM.png, and every single ORM in
   that kit is missing from the repo (`node _shot/shot.js --assets qprops` lists ten of them). So
   the whole kit is in exactly that state. AUTOPILOT.md filed missing ORM/Normal maps as "degrade
   shading slightly"; for a base-colour-only kit it is the difference between wood and a black box.

   The condition is deliberately the FAULT, not the folder: metallic with no map to vary it. A
   correctly authored material - metalness from a texture, or an explicit low factor - is left
   exactly as its artist made it. */
function demetalise(root, label){
  let fixed = 0;
  root.traverse(o => {
    if(!o.isMesh) return;
    for(const m of (Array.isArray(o.material) ? o.material : [o.material])){
      if(!m || m.metalness === undefined) continue;
      if(m.metalness > 0.5 && !m.metalnessMap){ m.metalness = 0; m.needsUpdate = true; fixed++; }
    }
  });
  if(fixed) console.log('[3d] ' + label + ': ' + fixed + ' material(s) were metalness=1 with no ORM map â€” lit as diffuse instead of black');
}

/* Exported because prop3d casts the world's OBJECTS (chests, keys) out of the same kits and needs
   exactly this: resolve the extension, strip the clip-name prefix, measure the native height,
   footprint and base offset once. Copying the body into a second module is how this project has
   lost whole sessions - two identical functions, the fix landing in the one nobody calls. One
   body, two callers. The cache is shared too, so a chest and a mimic are one download. */
export async function loadKitModel(file){
  if(_mobModels.has(file)) return _mobModels.get(file);
  if(sculptFiles.has(file)){
    const {type,fallback}=sculptFiles.get(file);
    try{
      const m=await loadCreature(type);_mobModels.set(file,m);return m;
    }catch(err){
      console.warn('[mob3d] Using fallback for '+type,err.message);
      if(!MOB3D.missing.includes(file))MOB3D.missing.push(file);
      const m=type==='pet_sunwing'?(await import('./sunwing3d.js?v=2226e')).sunwingAsset:type==='pet_shepherd'?(await import('./shepherd3d.js?v=1999')).shepherdAsset:await loadKitModel(fallback);_mobModels.set(file,m);return m;
    }
  }
  if(file==='enemy-assets/mimic-lanky'){const model=makeMimic();_mobModels.set(file,model);return model;}
  if(file==='enemy-assets/dummy'){const model=makeStrawDummy();_mobModels.set(file,model);return model;}
  try {
    /* A bare name is a creature in monsters/; a name with a slash carries its own kit folder.
       Extension is resolved rather than assumed - monsters/ ships .glb, the prop kits ship .gltf
       with a sidecar .bin, and hardcoding .glb is exactly how world3d's Floor_Brick silently
       failed and reported a successful build with no floor in it. */
    const base = file.startsWith('enemy-assets/') ? './'+file : file.indexOf('/') >= 0 ? ASSETS_DIR + file : MOBS_DIR + file;
    let g = null;
    g = await loadModelAnyExt(base);
    for(const c of g.animations) c.name = c.name.split('|').pop();
    demetalise(g.scene, file);
    /* Measure the model's NATIVE height once. cast.h is the slice's TARGET height, not the
       model's own size - the slice normalises to it inside its Actor constructor. Treating the
       target as the native size made a sporeback tower over the hero. Scale needs the real
       bounding height, exactly as the prop loader does. */
    g.scene.updateMatrixWorld(true);
    const bb = new THREE.Box3().setFromObject(g.scene);
    g._nativeH = Math.max(0.001, bb.max.y - bb.min.y);
    g._baseY = bb.min.y;
    /* Footprint too, for the fit:'width' casts. See the scale note in syncMobsInner.
       The two axes are kept separately as well: a chest is a BOX, and prop3d has to know how deep
       it ends up so the glowing lock can be placed just proud of its real front face rather than
       at a number guessed from the voxel model it replaces. */
    g._nativeX = Math.max(0.001, bb.max.x - bb.min.x);
    g._nativeZ = Math.max(0.001, bb.max.z - bb.min.z);
    g._nativeW = Math.max(g._nativeX, g._nativeZ);
    _mobModels.set(file, g);
    return g;
  } catch(e){
    console.warn('[3d] kit model failed:', file, e.message);
    _mobModels.set(file, null);          // remember the failure; do not retry every frame
    if(MOB3D.missing.indexOf(file) < 0) MOB3D.missing.push(file);
    return null;
  }
}

/* Read-only view of the shared cache. `undefined` = never asked for, `null` = tried and failed,
   otherwise the parsed glTF with its measurements attached. */
export function kitModel(file){ return _mobModels.get(file); }

// Actor identity survives list reordering; skinned clones share immutable geometry/materials.
function appearance(e, w){
 // The encounter keeps a single gameplay actor across the recognition scene.
 if(e.finalKing)return e.phase===2||e.akStage==='plunge'&&e.akClock<=2.5?'tyrant':'king';
 if(e.captain)return "sable";if(e.choir)return "choir";if(e.hook)return e.hook.admiral?"voss":"chain";if(e.gear?.phase)return "engineer";if(e.prisonFoe)return e.prisonFoe;if(w.briarBeta&&e.betaAppearance)return e.betaAppearance;const elite={forge:'siegeknight',shore:'archer',tower:'royalarcanist'}[e.ceKind];if(elite)return elite;if(e.frostOfficer&&e.frostOfficer!=='caster')return 'officer-'+e.frostOfficer;return e.type==='colossus' && w.theme==='marble' ? 'marblecolossus' : e.type;}
function requestModel(file){
  if(!_mobModels.has(file) && !_pending.has(file)){
    const p=loadKitModel(file);_pending.set(file,p);p.finally(()=>_pending.delete(file));
  }
}
// Dungeon loading can fetch this floor's existing roster behind the loading curtain.
window.__preloadMobTypes=types=>{if(!MOB3D.on)return;for(const type of new Set(types||[])){const file=MOB_CAST[type]?.file;if(file)requestModel(file);}};
import {dressEnemy,trimRegalia} from './briar-foes.js?v=2459';
// The white signal starts on the exact frame the Choir stops tracking.
// Use the throat bone's skin weights so the light follows the swelling sac
// at every mesh detail level without a second mesh or a floor indicator.
function bindChoirSignal(mesh){
  const sac=mesh.skeleton.bones.findIndex(b=>b.name==='sac');
  if(sac<0)return;
  const m=mesh.material,lock=m.userData.choirLock={value:0};
  m.customProgramCacheKey=()=>'choir-signal-'+sac;
  m.onBeforeCompile=shader=>{
    shader.uniforms.bfLock=lock;
    shader.vertexShader='varying float bfThroat;\n'+shader.vertexShader.replace('#include <begin_vertex>',
     `#include <begin_vertex>
      bfThroat=dot(skinWeight,1.0-step(vec4(0.5),abs(skinIndex-vec4(${sac}.0))));`);
    shader.fragmentShader='varying float bfThroat;uniform float bfLock;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>',
     `#include <emissivemap_fragment>
      totalEmissiveRadiance+=vec3(.66,.59,.67)*bfLock*smoothstep(0.18,0.86,bfThroat);`);
  };
}
function acquireMob(type,e){
  const cast=MOB_CAST[type],src=cast&&kitModel(cast.file);if(!src)return null;
  const game=window.__BF3?.G;
    const remaster=!!game&&!game.devBriar&&!game.devKeep&&type!=='dummy';
  let rec=_mobPool.find(r=>!r.enemy && r.type===type && r.remaster===remaster);
  if(!rec){
    const root=SkeletonUtils.clone(src.scene);root.name='enemy:'+type;
    const animateDetail=remaster&&!src.sculpt?dressEnemy(root,type):null;
    const materials=[];
    root.traverse(o=>{if(o.isMesh){o.frustumCulled=false;o.castShadow=false;
      o.material=o.material.clone();o.material.transparent=true;o.material.forceSinglePass=true;
      o.material.userData.baseColor=o.material.color.clone();
      o.material.userData.baseEmissive=o.material.emissive.clone();
      o.material.userData.baseEmissiveIntensity=o.material.emissiveIntensity;
      o.material.userData.focus=/iris|blade|weapon|heart|horn|bow|staff|tooth|seam|tip/i.test(o.name);
      if(type==='choir'&&o.isSkinnedMesh)bindChoirSignal(o);
      materials.push(o.material);
    }});
    const mixer=new THREE.AnimationMixer(root),actions={};
    const clips=type==='dummy'?[]:src._revisedAnimations||(src._revisedAnimations=type.startsWith('officer-')?officerClips(root,type.slice(8),revisedClips(root,type,src.animations)):revisedClips(root,type,src.animations));
    for(const c of clips){const a=mixer.clipAction(c);if(c.name.startsWith('Fallen')||/^(Attack|Windup|Recover)(_|$)/.test(c.name)||['Hit','Death','BruteBrace'].includes(c.name)){a.setLoop(THREE.LoopOnce,1);a.clampWhenFinished=true;}actions[c.name]=a;}
    rec={root,mixer,actions,type,src,materials,animateDetail,remaster,mesh:src.sculpt?root.children[0]:null};bindPerformance(rec);_mobGroup.add(root);_mobPool.push(rec);
  }
  Object.assign(rec,{enemy:e,x:e.x,z:e.z,cur:null,restart:false,suspended:false,attack:0,recover:0,death:0,wasDead:false,wind:0,shoot:e.shootT||0,hit:e.hitFlash||0,contact:0,phase:null,phaseKey:null,phaseMove:null,lastAttackKey:null});
  rec.mixer.stopAllAction();rec.root.visible=true;_actors.set(e,rec);return rec;
}
function play(rec,name,duration){
  const a=rec.actions[name]||rec.actions.Idle;if(!a)return;
  if(rec.cur===name&&!rec.restart)return;
  rec.restart=false;
  const blend=name.startsWith('Attack')?.025:.08;
  const old=rec.actions[rec.cur];if(old)old.fadeOut(blend);
  a.reset().setEffectiveTimeScale(duration ? a.getClip().duration/Math.max(.08,duration) : 1).setEffectiveWeight(1).fadeIn(blend).play();rec.cur=name;
}
function release(rec){
  if(rec.plant)unplant(rec);resetPerformance(rec);_actors.delete(rec.enemy);rec.enemy=null;rec.root.visible=false;rec.mixer.stopAllAction();
}
function disposeActor(rec){
  rec.mixer.stopAllAction();rec.mixer.uncacheRoot(rec.root);rec.root.traverse(o=>{if(o.userData.ownedDetail)o.geometry.dispose()});rec.root.removeFromParent();
  // Geometry and materials belong to the source cache; bone textures belong to this clone.
  rec.root.traverse(o=>{if(o.isSkinnedMesh)o.skeleton.dispose();});
  for(const m of rec.materials)m.dispose();
}
window.__mob3dEnabled=v=>{if(_mobGroup)_mobGroup.visible=!!v;};
export function syncMobs(scene,dt,camera){
  if(!MOB3D.on)return false;
  try{return syncMobsInner(scene,Math.min(.1,Math.max(0,dt||0)),camera);}
  catch(e){MOB3D.err=String(e?.stack||e);MOB3D.on=false;if(_mobGroup)_mobGroup.visible=false;_drawn=new WeakSet();console.warn('[mob3d]',e);return false;}
}
// Skinned mesh bind-pose bounds are unreliable. Cull whole actors against a
// generous gameplay-sized sphere instead; gameplay simulation remains untouched.
const actorFrustum=new THREE.Frustum(),actorProjection=new THREE.Matrix4(),actorSphere=new THREE.Sphere();
function syncMobsInner(scene,dt,camera){
  const w=window.__BF_WORLD?.();if(!w?.enemies)return false;
  const game=window.__BF3;
  const eye=game?.meta?.camMode==='fps'&&game.mode==='play'?game.G?.eye:null;
  if(!_mobGroup){_mobGroup=new THREE.Group();_mobGroup.name='mob3d';scene.add(_mobGroup);contacts=createContacts(_mobGroup);}
  contacts.count=0;
  _drawn=new WeakSet();const present=new Set(w.enemies);let live=0,corpses=0,culled=0;
  if(camera)actorFrustum.setFromProjectionMatrix(actorProjection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
  // Ordinary corpses are removed by gameplay in the same tick as the kill. Keep only
  // their presentation record long enough to finish the death, without restoring an enemy.
  // Apparitions use the same actors and windups without entering combat, targeting or drops.
  const apparitions=window.BFSiege?.actors(window.__BF3?.G);
  if(apparitions)for(const a of apparitions)present.add(a);
  const low=game?.meta?.quality==='low',crowd=MOB3D.live>=16;
  const foes=w.enemies.concat([..._actors.keys()].filter(e=>e.dead&&!present.has(e)));
  if(apparitions)foes.push(...apparitions);
  const curtain=window.BFAerth?.shot;
  const lead=curtain?.ending&&curtain.g===game?.G?curtain.b:null;
  if(lead&&!foes.includes(lead))foes.push(lead);
  for(const e of foes){
    if(!e||e.bot)continue;

    const type=appearance(e,w),cast=MOB_CAST[type];if(!cast)continue;
    if(!e.dead)requestModel(cast.file);
    if(e.finalKing&&e.phase!==2&&!e.dead)requestModel(MOB_CAST.tyrant.file);
    let rec=_actors.get(e);
    const talking=e.finalKing&&(e.akStage==='intro'||e.akStage==='recognition');
    const plunge=e.finalKing&&e.akStage==='plunge';
    const royalScene=talking||plunge;
    if(rec&&rec.type!==type){release(rec);rec=null;}
    // Protect close combat and leave a large margin for weapons, leaps and bosses.
    // Camera matrices also cover overhead, first-person and inspection views.
    const radius=Math.max(160,(e.h||38)*2.5);
    actorSphere.center.set(e.x,(e.y||0)+(e.h||38)*.5,e.z);actorSphere.radius=radius;
    const offscreen=!royalScene&&!e.dead&&camera&&Math.hypot(e.x-w.p.x,e.z-w.p.z)>250&&!actorFrustum.intersectsSphere(actorSphere);
    if(offscreen){
      if(!rec&&window.BF_LOADING?.active)rec=acquireMob(type,e);
      _drawn.add(e);culled++; // handled: do not draw the old voxel fallback
      if(rec){rec.root.visible=false;rec.suspended=true;rec.x=e.x;rec.z=e.z;rec.attack=0;rec.recover=0;const state=specialState(e,enemyActionState(e));rec.phase=state.phase;rec.phaseKey=state.key;rec.phaseMove=state.move;rec.hit=e.hitFlash||0;}
      continue;
    }
    if(!rec&&(!e.dead||e===lead))rec=acquireMob(type,e);
    if(!rec)continue;
    if(rec.plant)unplant(rec);resetPerformance(rec);
    const lock=rec.mesh?.material.userData.choirLock;
    if(lock)lock.value=!e.dead&&e.choir?.phase==='wind'?1:0;
    const visibility=royalScene?1:eye?window.BFRenderMotion.eyeVisibility(eye,e):1;
    if(e.dead){
      const shot=e.boss&&window.BFAerth?.shot;
      const ending=shot?.b===e&&shot.ending;
      if(ending){
        // A long-range hit can finish a boss whose actor was culled last frame.
        const scale=rec.mesh?bodyHeight(e)/rec.src._nativeH:(e.h||38)/(cast.fitHeight||rec.src._nativeH);
        rec.root.scale.setScalar(scale);
        rec.root.position.set(e.x,e.y||0,e.z);
        rec.root.visible=true;
      }
      if(!rec.wasDead){
        rec.wasDead=true;rec.death=.78;
        play(rec,'Death',ending?shot.length*.74:undefined);
      }
      // Use the same clock as the camera even when animation dt is capped.
      const before=rec.death;
      rec.death=ending ? .78*Math.max(0,1-(performance.now()*.001-shot.start)/shot.length):rec.death-dt;
      if(rec.death<=0||(!ending&&corpses>=12)){release(rec);continue;}
      const cue=deathPresentation(rec.death),k=1-rec.death/.78;
      const opacity=ending?Math.min(1,(1-k)*3.6):cue.opacity;
      for(const m of rec.materials){
        m.opacity=opacity*visibility;m.depthWrite=!!ending&&opacity===1;
        m.color.set(0xffffff);m.emissive.set(0xff2020);m.emissiveIntensity=cue.flash*1.5;
      }
      rec.mixer.update(ending?Math.max(0,(before-rec.death)*shot.length/.78):dt);
      if(e.boss){
        const arcane=/tyrant|king|sorcerer|unbound/.test(rec.type);
        if(!window.__BF3?.meta?.reduceMotion){
          const fall=ending?Math.min(1,k*1.4)**2:k;
          rec.root.rotation.y=(e.yaw||0)+(arcane?1.5:.15)*fall*fall;
          rec.root.position.y=(e.y||0)-rec.src._baseY*rec.root.scale.y+e.h*fall*(arcane?.38:ending?-.085:-.24);
        }
        for(const m of rec.materials){m.color.copy(m.userData.baseColor);m.emissive.set(window.BFAerth?.theme(e).color||'#e5be83');m.emissiveIntensity=.14+cue.flash;
         if(ending&&e.fallenDuel){
          // Hold the colors of the actual armor through the collapse.
          m.emissive.copy(m.userData.baseEmissive);
          m.emissiveIntensity=m.userData.baseEmissiveIntensity;
          if(m.userData.fracture)m.userData.fracture.wear.value=.62*(1-k);
         }}
      }
      if(!e.boss&&!e.hydraChain&&e._response){
       const k=1-rec.death/.78;
       rec.root.position.set(e.x,(e.y||0)-rec.src._baseY*rec.root.scale.y,e.z);
       window.BFHearth?.recoil(rec.root,e,window.__BF3?.G,k,false);
      }
      corpses++;continue;
    }
    // Training targets and resurrected skeletons can reuse the same gameplay object.
    if(rec.suspended){rec.suspended=false;rec.cur=null;rec.restart=true;rec.mixer.stopAllAction();}
    if(rec.wasDead){rec.wasDead=false;rec.cur=null;rec.mixer.stopAllAction();}
    if(rec.mesh)selectDetail(rec,e,Math.hypot(e.x-w.p.x,e.z-w.p.z),low,crowd);
    const s=rec.mesh?bodyHeight(e)/rec.src._nativeH:(e.h||38)/(cast.fitHeight||rec.src._nativeH);
    rec.root.scale.set(s*(e.briarRole==='guard'?1.12:e.briarRole==='runner'?.92:1),s,s*(e.briarRole==='guard'?1.12:1));
    rec.root.position.set(e.x,(e.y||0)-rec.src._baseY*s-(e.dropT||0)*(e.h||38)*.22,e.z);
    rec.root.rotation.y=e.yaw||0;rec.root.visible=true;
    if(royalScene&&rec.mesh){
      const level=low?1:0;
      rec.mesh.geometry=rec.src.levels[level]||rec.src.decode(level);rec.tier=level;
      if(plunge&&e.z<-1490)rec.root.visible=false
    }
    // Cosmetic only: never displace the collider or interrupt a committed attack tell.
    const hit=Math.max(0,Math.min(1,(e.hitFlash||0)/.12));
    const recoil=window.__BF3?.meta?.reduceMotion?0:Math.sin((1-hit)*Math.PI)*hit*(e.boss?.025:.065);
    const away=(e.hitYaw??e.yaw??0)-(e.yaw||0);
    rec.root.rotation.x=Math.cos(away)*recoil;rec.root.rotation.z=-Math.sin(away)*recoil;
    const state=specialState(e,enemyActionState(e)),wind=state.phase==='Windup'?state.remaining:0;
    window.BFHearth?.recoil(rec.root,e,window.__BF3?.G,null,wind||state.phase==='Strike');
    const acting=performanceState(rec,e,state,dt,window.__BF3?.G);
    const hue=e.boss?(window.BFAerth?.theme(e).color||'#ffd37a'):e.shot?.color||'#ffb35f';
    for(const m of rec.materials){
      if(e.finalKing)lightKing(m,type==='tyrant',performance.now(),game?.meta?.reduceMotion);
      if(e.boss||m.userData.fracture){
       const data=m.userData.fracture||fracture(m,hue);
       data.wear.value=e.boss?Math.max(e.bruteStaggers||e.mcFractures?.76:acting.down?.66:0,1-e.hp/Math.max(1,e.maxHp)):0;
       data.hue.value.set(hue);
      }
      m.opacity=e.untargetable&&!e.finalKing ? .28 : 1;m.depthWrite=!!e.finalKing||!e.untargetable;
      m.color.copy(m.userData.baseColor).multiply(e.slowT>0?MOB_TINTS.slow:(MOB_TINTS[e.briarRole]||MOB_TINTS.normal));
      m.emissive.copy(m.userData.baseEmissive).lerp(MOB_TINTS.normal,hit*hit);
      m.emissiveIntensity=m.userData.baseEmissiveIntensity+hit*hit*.48;
      if(e.projection){
       m.opacity=e.alpha;m.depthWrite=false;
       m.color.lerp(castLight.set('#402460'),.43);
       m.emissive.lerp(castLight.set(m.userData.focus?'#ffc579':'#9849f9'),.56);
       m.emissiveIntensity=m.userData.focus?1.3:.45;
      }
      if(visibility<1){m.opacity*=visibility;if(visibility===0)m.depthWrite=false;}
      if(acting.strength>.01||acting.down&&e.boss){
       const light=acting.strength*(m.userData.focus?.64:.065)+(e.boss&&acting.down&&m.userData.focus?.28:0);
       m.emissive.lerp(castLight.set(hue),light);m.emissiveIntensity+=light;
      }
    }
    const speed=dt>0?Math.hypot(e.x-rec.x,e.z-rec.z)/dt:0;rec.x=e.x;rec.z=e.z;
    const held=e.stunT>0||(window.__BF3?.G?._freezeT||0)>0,animDt=held?0:dt;
    const wasAttacking=rec.phase==='Attack'||rec.attack>0;
    rec.attack=Math.max(0,rec.attack-animDt);rec.recover=Math.max(0,rec.recover-animDt);
    const released=instantEnemyRelease(rec,state,e);
    const started=state.phase==='Attack'&&(rec.phase!=='Attack'||rec.phaseKey!==state.key);
    if(released){rec.attack=.42;rec.restart=true;rec.lastAttackKey=state.move||rec.phaseMove||state.key||rec.phaseKey;}
    if(started){rec.restart=true;rec.recover=0;rec.lastAttackKey=state.move||state.key;}
    const recoverClip=rec.actions['Recover_'+rec.lastAttackKey]||rec.actions.Recover;
    if(wasAttacking&&state.phase!=='Attack'&&state.phase!=='Windup'&&rec.attack===0&&recoverClip){rec.recover=recoverClip.getClip().duration;rec.restart=true;}
    if(state.phase==='Windup'){rec.recover=0;if(rec.phase!=='Windup'||rec.phaseKey!==state.key||wind>rec.wind+.05)rec.restart=true;}
    const actionKey=state.move||state.key||rec.lastAttackKey;
    const orchard=e.bruteOrchard?{wind:'BruteBrace',charge:'BruteRush',stagger:'BruteStagger'}[e.bruteState]:null;
    const fallen=e.fallenDuel?{feint:'FallenFeint',stagger:'FallenStagger'}[e.fallState]:null;
    if(royalScene)play(rec,'Idle');
    else if(fallen)play(rec,fallen,e.fallClock);
    else if(orchard)play(rec,orchard,orchard==='BruteBrace'?wind:undefined);
    else if(wind>0)play(rec,rec.actions['Windup_'+actionKey]?'Windup_'+actionKey:'Windup',wind);
    else if(rec.attack>0||state.phase==='Attack')play(rec,rec.actions['Attack_'+actionKey]?'Attack_'+actionKey:'Attack',state.phase==='Attack'?state.remaining:rec.attack);
    else if(state.phase==='Recover')play(rec,rec.actions['Recover_'+actionKey]?'Recover_'+actionKey:'Recover',state.remaining);
    else if(rec.recover>0)play(rec,rec.actions['Recover_'+rec.lastAttackKey]?'Recover_'+rec.lastAttackKey:'Recover');
    else if((e.hitFlash||0)>rec.hit+.025){rec.restart=true;play(rec,'Hit');}
    else if(rec.cur!=='Hit'||!rec.actions.Hit?.isRunning())play(rec,speed>3&&speed<1600?'Move':'Idle');
    if(rec.cur==='Move'&&rec.actions.Move)rec.actions.Move.setEffectiveTimeScale(Math.max(.65,Math.min(1.7,speed/(e.speed||60))));
    rec.phase=state.phase;rec.phaseKey=state.key;rec.phaseMove=state.move;
    rec.mixer.update(animDt);
    // The bull and archer have fitted weapon tracks. Old additive arm poses would break the grip.
    if(royalScene&&rec.mesh)kingGesture(rec,e,talking,game?.meta?.reduceMotion);
    else if(!rec.mesh||!['brute','archer'].includes(type))act(rec,e,game?.meta?.reduceMotion);
    // A shattered cart gives the bull an orchard branch, rendered at the weapon pivot by BFField.
    if(rec.mesh&&type==='brute')rec.acting.bones.weapon.scale.setScalar(e.bruteClub&&e.active&&window.BFField?.joints ? .001:1);
    if(e.captain)rec.root.rotation.z-=(e.captain.foot||0)*1.55;
    if(e.gear?.phase==='slip'||e.captain?.phase==='slip'||e.choir?.phase==='reel')rec.root.rotation.x+=.29;
    if(e.marbleGuardian&&e.mcBrace)plant(rec,e);
    if(e.stride)window.BFEnemyStride.pose(rec,e,speed,window.__BF3?.meta?.reduceMotion);
    rec.animateDetail?.(performance.now()/1000);
    if(e.bruteOrchard||e.marbleGuardian||e.furnaceColossus||e.frostOfficer||e.finalKing)window.BFField?.joints.set(e,rec.acting.bones);
    rec.wind=wind;rec.shoot=e.shootT||0;rec.hit=e.hitFlash||0;
    if(visibility>.55)ground(rec,e,s);
    _drawn.add(e);live++;
  }
  const reserve={};
  for(let i=_mobPool.length-1;i>=0;i--){const r=_mobPool[i];
    if(r.enemy&&!r.enemy.dead&&!present.has(r.enemy))release(r);
    if(r.enemy)continue;
    reserve[r.type]=(reserve[r.type]||0)+1;
    if(reserve[r.type]>2){disposeActor(r);_mobPool.splice(i,1);}
  }
  contacts.visible=contacts.count>0;if(contacts.visible)contacts.instanceMatrix.needsUpdate=true;
  Object.assign(MOB3D,{live,culled,corpses,pooled:_mobPool.length});return true;
}
export function clearMobs(){
  if(contacts){contacts.count=0;contacts.visible=false}
  for(const r of _mobPool)disposeActor(r);
  _mobPool.length=0;_actors.clear();_drawn=new WeakSet();MOB3D.pooled=0;MOB3D.live=0;MOB3D.culled=0;MOB3D.corpses=0;
}
// Only the upgraded foe files are exclusive to the combat cast. Never evict
// the shared chest, dummy, companion or wardrobe kits through this path.
export function trimMobSources(world){
 if(!world)return;
 const cast=(world.enemies||[]).map(e=>appearance(e,world));
 if(world.enemies?.some(e=>e.finalKing))cast.push('king','tyrant');
 trimRegalia(new Set(cast));
 const keep=new Set(cast.map(type=>MOB_CAST[type]?.file));
 for(const [file,model] of _mobModels){
   if(keep.has(file)||file.startsWith('enemy-assets/sculpt/pet_')||!/^enemy-assets\/(sculpt|upgraded|articulated|officers)\//.test(file))continue;
   if(model?.sculpt)for(const g of model.levels)if(g&&g!==model.scene.children[0].geometry)g.dispose();
   model?.scene.traverse(o=>{
     o.geometry?.dispose();
     o.skeleton?.dispose();
     o.material?.dispose?.();
   });
   _mobModels.delete(file);
 }
}
export function mobDrawn(e){return MOB3D.on&&!!e&&typeof e==='object'&&_drawn.has(e);}
export const kingPerformer=e=>!!(e?.finalKing&&_actors.get(e)?.mesh&&_actors.get(e).root.visible);
window.__mob3dDrawn=mobDrawn;
window.__mob3d=()=>({on:MOB3D.on,live:MOB3D.live,culled:MOB3D.culled||0,corpses:MOB3D.corpses||0,pooled:MOB3D.pooled,models:[..._mobModels.keys()],pending:[..._pending.keys()],missing:MOB3D.missing,err:MOB3D.err,actors:_mobPool.filter(r=>r.enemy).map(r=>({type:r.type,sculpt:!!r.mesh,tier:r.tier,remastered:!!r.root.userData.remastered,clip:r.cur,time:r.actions[r.cur]?.time,weights:Object.fromEntries(Object.entries(r.actions).filter(([,a])=>a.getEffectiveWeight()>.01&&a.enabled&&a.isScheduled()).map(([k,a])=>[k,a.getEffectiveWeight()])),phase:r.phase,phaseKey:r.phaseKey,timeScale:r.actions[r.cur]?.getEffectiveTimeScale(),dead:r.wasDead,opacity:r.materials[0]?.opacity,flash:r.materials[0]?.emissiveIntensity}))});
