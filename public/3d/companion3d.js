import {restoreCompanionRest,poseCompanionRest} from './companion-rest3d.js?v=2226e';
import {sunwingAsset,animateSunwing} from './sunwing3d.js?v=2226e';
import {shepherdAsset,animateShepherd} from './shepherd3d.js?v=1999';
import * as T from './three.module.js';
import * as SkeletonUtils from './jsm/utils/SkeletonUtils.js';
import {loadKitModel,kitModel,companionFiles} from './mob3d.js?v=2104';
import {enemyAsset} from './enemy-motion.js?v=1980';
const actors=new Map(),pending=new Set();let drawn=new WeakSet(),group;const ringGeometry=new T.TorusGeometry(1,.035,4,24),ringMaterial=new T.MeshBasicMaterial({color:0x79d9b0,transparent:true,opacity:.5,depthWrite:false});
function fileFor(a){if(!a.summon&&!a.sourceType&&companionFiles.has(a.id))return companionFiles.get(a.id);return a.sourceType?enemyAsset(a.sourceType).replace(/^\.\//,'').replace(/\.glb$/,''):'enemy-assets/companions/'+(a.summon?'skeleton':a.id==='cinder'?'emberpup':a.id);}
function dispose(r){r.mixer.stopAllAction();r.mixer.uncacheRoot(r.root);r.root.removeFromParent();r.root.traverse(o=>{if(o.isSkinnedMesh)o.skeleton.dispose();});for(const m of r.materials)m.dispose();}
// Local and remote pets use the same art path; source objects stay stable between packets.
export function companionActors(g,mp,preview){
 if(!g)return [];
 const peers=Object.values(mp?.active?mp.peers||{}:{}).filter(q=>q.zone===mp.zone&&(q.area==null||q.area===g.area)&&!!q.hall===!!g.riftHall&&q.pet&&!q.pet.dead&&(q.pet.hp==null||q.pet.hp>0)).map(q=>q.pet);
 const all=preview||[g.pet,...(g.minions||[]),...(g.returnActive?.includes('tracks')&&!g.hub&&g.zone===0&&g.area===1?g.returnAnimals||[]:[]),...(g.library&&g.zone===6&&g.area===1&&!g.hub&&g.nestDragon?[g.nestDragon]:[]),...peers];
 return [...new Set(all.filter(a=>a&&!a.dead))];
}
export function syncCompanions(scene,dt,preview){drawn=new WeakSet();const g=window.__BF3?.G;if(!g)return;if(!group){group=new T.Group();group.name='Companion art';}if(group.parent!==scene)scene.add(group);const allies=companionActors(g,window.__BF3.MP,preview),present=new Set(allies);
for(const [a,r]of actors)if(!present.has(a)){dispose(r);actors.delete(a);}
for(const a of allies){const file=fileFor(a);let r=actors.get(a);if(r&&r.file!==file){dispose(r);actors.delete(a);r=null;}const src=kitModel(file);if(!src){if(src===undefined&&!pending.has(file)){pending.add(file);loadKitModel(file).finally(()=>pending.delete(file));}continue;}
if(!r){const root=SkeletonUtils.clone(src.scene),materials=[];root.traverse(o=>{if(o.isMesh){o.frustumCulled=false;
if(src.sculpt){
 const lod=window.__BF3?.meta?.quality==='low'?2:1;
 o.geometry=src.levels[lod]||src.decode(lod)
}
o.material=o.material.clone();o.material.transparent=true;materials.push(o.material);if(!src.sculpt&&a.id==='cinder'){o.material.color.set(0xf4b465);o.material.emissive.set(0x5b2307);o.material.emissiveIntensity=.22;}if(a.sourceType){o.material.color.set(0x93b9a2);o.material.emissive.set(0x244b39);o.material.emissiveIntensity=.3;}}});const mixer=new T.AnimationMixer(root),actions={};for(const clip of src.animations){const ac=mixer.clipAction(clip);if(clip.name==='Attack'){ac.setLoop(T.LoopOnce,1);ac.clampWhenFinished=true;}actions[clip.name]=ac;}const ring=new T.Mesh(ringGeometry,ringMaterial);ring.rotation.x=Math.PI/2;ring.scale.setScalar(src._nativeH*.25);ring.position.y=src._baseY+.025;root.add(ring);group.add(root);r={root,materials,mixer,actions,file,src,ring,mesh:src.sculpt&&root.children[0],x:a.x,z:a.z,atk:a.atkT||0,cast:a.castSeq||0,cur:null,attack:0,moving:0};actors.set(a,r);}
const distance=Math.hypot(a.x-r.x,a.z-r.z),speed=distance/Math.max(dt,.001);
const pet=src.sculpt?.id.startsWith('pet_'),dragon=a.id==='sunwing';
if(a.displayOnly&&!pet)a.t=(a.t||0)+dt;
r.moving=speed>3&&distance<120?.095:Math.max(0,r.moving-dt);
const moved=r.moving>0;
if(pet&&r.actions.Move){
 const low=window.__BF3.meta.quality==='low';
 const tier=low?(a.mounted?1:2):(a.mounted||a===g.pet||a.displayOnly?0:1);
 if(r.mesh.geometry!==src.levels[tier])r.mesh.geometry=src.levels[tier]||src.decode(tier);
 const stride=src.sculpt.shape==='aerial'?1:Math.min(1.86,Math.max(.69,speed/(a.mounted?221:137)));
 r.actions.Move.timeScale+=(stride-r.actions.Move.timeScale)*(1-Math.exp(-16*dt))
}
r.x=a.x;r.z=a.z;
r.attack=Math.max(0,r.attack-dt);
// An idle attacker retries its target scan every .25 s. Only a committed attack
// resets the long cooldown. Heals and coin pulls signal their own successes.
const attackStarted=(a.atkT||0)>r.atk+.15&&(!pet||a.atkT>.31);
if(attackStarted||(a.castSeq||0)!==r.cast){
 r.attack=r.actions.Attack?.getClip().duration||.35;
 if(r.cur==='Attack')r.actions.Attack?.reset()
}
r.cast=a.castSeq||0;r.atk=a.atkT||0;
const name=a.sitting||a.trapped?(r.actions.Sit?'Sit':'Idle'):
 a.flying&&r.actions.Fly?'Fly':a.breathT>0&&r.actions.Breath?'Breath':
 r.attack>0?'Attack':moved?'Move':'Idle';
if(r.cur!==name){
 const fade=name==='Attack'?.055:.129;
 r.actions[r.cur]?.fadeOut(fade);
 const ac=r.actions[name]||r.actions.Idle;
 ac?.reset().fadeIn(fade).play();r.cur=name
}
if(!pet)restoreCompanionRest(r.root);
r.mixer.update(Math.min(.1,dt));
if(!pet)poseCompanionRest(r.root,a.sitting);
if(src===sunwingAsset)animateSunwing(r.root,a.t||0,moved,(a.breathT||0)>0,a.trapped,a.flying,a.mounted,a.sitting);
if(src===shepherdAsset)animateShepherd(r.root,a.t||0,moved,r.attack>0);
const h=a.sourceType?Math.max(22,Math.min(58,(a.sourceH||38)*.85)):dragon?(a.mounted?90:a.displayOnly?78:50):
 a.summon?34:({shepherd:33,spiritwolf:37,stonewhelp:27,cinder:30,emberpup:24,wisp:23,gravewraith:32,mender:23}[a.id]||26);
const scale=h/r.src._nativeH;
r.root.scale.setScalar(scale);
r.root.position.set(a.x,(a.y||0)-(a.summon||['sunwing','cinder','emberpup','spiritwolf','stonewhelp','shepherd'].includes(a.id)?0:12)-r.src._baseY*scale,a.z);
r.root.rotation.y=a.yaw||0;
for(const m of r.materials){m.opacity=a.life!=null?Math.min(1,a.life/.5):1;m.depthWrite=m.opacity>.95;}
r.ring.visible=!a.flying;drawn.add(a);}
window.__companionStats={actors:actors.size,pending:pending.size,types:[...actors.values()].map(r=>r.file)};}
window.__companion3dDrawn=a=>drawn.has(a);
// Independent inventory companion; never touches the live companion registry or scene.
export async function companionPortrait(id){
 const a={id},file=fileFor(a);if(!kitModel(file))await loadKitModel(file);
 const src=kitModel(file);if(!src)return null;
 const root=SkeletonUtils.clone(src.scene),materials=[];
 root.traverse(o=>{if(o.isMesh){o.frustumCulled=false;
if(src.sculpt){
 const lod=0;
 o.geometry=src.levels[lod]||src.decode(lod)
}
o.material=o.material.clone();materials.push(o.material);if(!src.sculpt&&id==='cinder'){o.material.color.set(0xf4b465);o.material.emissive.set(0x5b2307);}}if(o.isSkinnedMesh)o.skeleton.pose();});
 const mixer=new T.AnimationMixer(root),idle=src.animations.find(c=>c.name==='Idle');if(idle){mixer.clipAction(idle).play();mixer.update(.01);}if(src===shepherdAsset)animateShepherd(root,0,false,false);if(src===sunwingAsset)animateSunwing(root,0,false,false,false);
 root.userData.portraitDispose=()=>{mixer.stopAllAction();mixer.uncacheRoot(root);materials.forEach(m=>m.dispose());root.traverse(o=>{if(o.isSkinnedMesh)o.skeleton.dispose();});};return root;
}

// Draw-local mask: the local mount must not fill the first-person camera.
export function hideRiddenDragon(pet){const root=actors.get(pet)?.root;if(!root)return null;const visible=root.visible;root.visible=false;return ()=>{root.visible=visible;};}

// Read-only, on-demand art diagnostics; no per-frame mesh traversal.
window.__companion3dInfo=a=>{const r=actors.get(a);if(!r)return null;let meshes=0,textured=0;r.root.traverse(o=>{if(o.isMesh){meshes++;if(o.material?.map)textured++;}});return {id:a.id,file:r.file,root:r.root.uuid,materials:r.materials.map(m=>m.uuid),colors:[...new Set(r.materials.map(m=>m.color.getHexString()))],meshes,textured,height:r.src._nativeH*r.root.scale.y,animation:r.cur,x:r.root.position.x,y:r.root.position.y,z:r.root.position.z};};
