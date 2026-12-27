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
for(const a of allies){const file=fileFor(a);let r=actors.get(a);if(r&&r.file!==file){dispose(r);actors.delete(a);r=null;}const src=a.id==='sunwing'?sunwingAsset:kitModel(file);if(!src){if(src===undefined&&!pending.has(file)){pending.add(file);loadKitModel(file).finally(()=>pending.delete(file));}continue;}
if(!r){const root=SkeletonUtils.clone(src.scene),materials=[];root.traverse(o=>{if(o.isMesh){o.frustumCulled=false;
if(src.sculpt){
 const lod=window.__BF3?.meta?.quality==='low'||a.displayOnly?2:1;
 o.geometry=src.levels[lod]||src.decode(lod)
}
o.material=o.material.clone();o.material.transparent=true;materials.push(o.material);if(!src.sculpt&&a.id==='cinder'){o.material.color.set(0xf4b465);o.material.emissive.set(0x5b2307);o.material.emissiveIntensity=.22;}if(a.sourceType){o.material.color.set(0x93b9a2);o.material.emissive.set(0x244b39);o.material.emissiveIntensity=.3;}}});const mixer=new T.AnimationMixer(root),actions={};for(const clip of src.animations){const ac=mixer.clipAction(clip);if(clip.name==='Attack'){ac.setLoop(T.LoopOnce,1);ac.clampWhenFinished=true;}actions[clip.name]=ac;}const ring=new T.Mesh(ringGeometry,ringMaterial);ring.rotation.x=Math.PI/2;ring.scale.setScalar(src._nativeH*.25);ring.position.y=src._baseY+.025;root.add(ring);group.add(root);r={root,materials,mixer,actions,file,src,ring,x:a.x,z:a.z,atk:a.atkT||0,cur:null,attack:0};actors.set(a,r);}
const distance=Math.hypot(a.x-r.x,a.z-r.z),moved=distance>Math.max(.03,dt*2);
if(src.sculpt&&r.actions.Move)r.actions.Move.timeScale=Math.min(1.9,Math.max(.75,distance/Math.max(.001,dt)/135));
r.x=a.x;r.z=a.z;if((a.atkT||0)>r.atk+.15){r.attack=.35;r.cur=null;}r.atk=a.atkT||0;r.attack=Math.max(0,r.attack-dt);const name=a.sitting?(r.actions.Sit?'Sit':'Idle'):r.attack>0?'Attack':moved?'Move':'Idle';if(r.cur!==name){r.actions[r.cur]?.fadeOut(.1);const ac=r.actions[name]||r.actions.Idle;ac?.reset().fadeIn(.1).play();r.cur=name;}restoreCompanionRest(r.root);r.mixer.update(Math.min(.1,dt));poseCompanionRest(r.root,a.sitting);if(a.id==='sunwing'){if(a.displayOnly)a.t=(a.t||0)+dt;animateSunwing(r.root,a.t||0,moved,(a.breathT||0)>0,a.trapped,a.flying,a.mounted,a.sitting);}if(r.src===shepherdAsset){if(a.displayOnly)a.t=(a.t||0)+dt;animateShepherd(r.root,a.t||0,moved,r.attack>0);}const h=a.sourceType?Math.max(22,Math.min(58,(a.sourceH||38)*.85)):a.id==='sunwing'?(a.mounted?90:a.displayOnly?78:50):a.summon?34:({shepherd:33,spiritwolf:34,stonewhelp:30,cinder:28,emberpup:24,wisp:23,gravewraith:33}[a.id]||26),scale=h/r.src._nativeH;r.root.scale.setScalar(scale);r.root.position.set(a.x,(a.y||0)-(a.summon||['sunwing','cinder','emberpup','spiritwolf','stonewhelp','shepherd'].includes(a.id)?0:12)-r.src._baseY*scale,a.z);r.root.rotation.y=a.yaw||0;for(const m of r.materials){m.opacity=a.life!=null?Math.min(1,a.life/.5):1;m.depthWrite=m.opacity>.95;}
r.ring.visible=!a.flying;drawn.add(a);}
window.__companionStats={actors:actors.size,pending:pending.size,types:[...actors.values()].map(r=>r.file)};}
window.__companion3dDrawn=a=>drawn.has(a);
// Independent inventory companion; never touches the live companion registry or scene.
export async function companionPortrait(id){
 const a={id},file=fileFor(a);if(id!=='sunwing'&&!kitModel(file))await loadKitModel(file);
 const src=id==='sunwing'?sunwingAsset:kitModel(file);if(!src)return null;
 const root=SkeletonUtils.clone(src.scene),materials=[];
 root.traverse(o=>{if(o.isMesh){o.frustumCulled=false;
if(src.sculpt){
 const lod=window.__BF3?.meta?.quality==='low'||a.displayOnly?2:1;
 o.geometry=src.levels[lod]||src.decode(lod)
}
o.material=o.material.clone();materials.push(o.material);if(!src.sculpt&&id==='cinder'){o.material.color.set(0xf4b465);o.material.emissive.set(0x5b2307);}}if(o.isSkinnedMesh)o.skeleton.pose();});
 const mixer=new T.AnimationMixer(root),idle=src.animations.find(c=>c.name==='Idle');if(idle){mixer.clipAction(idle).play();mixer.update(.01);}if(src===shepherdAsset)animateShepherd(root,0,false,false);if(id==='sunwing')animateSunwing(root,0,false,false,false);
 root.userData.portraitDispose=()=>{mixer.stopAllAction();mixer.uncacheRoot(root);materials.forEach(m=>m.dispose());root.traverse(o=>{if(o.isSkinnedMesh)o.skeleton.dispose();});};return root;
}

// Draw-local mask: the local mount must not fill the first-person camera.
export function hideRiddenDragon(pet){const root=actors.get(pet)?.root;if(!root)return null;const visible=root.visible;root.visible=false;return ()=>{root.visible=visible;};}

// Read-only, on-demand art diagnostics; no per-frame mesh traversal.
window.__companion3dInfo=a=>{const r=actors.get(a);if(!r)return null;let meshes=0,textured=0;r.root.traverse(o=>{if(o.isMesh){meshes++;if(o.material?.map)textured++;}});return {id:a.id,file:r.file,root:r.root.uuid,materials:r.materials.map(m=>m.uuid),colors:[...new Set(r.materials.map(m=>m.color.getHexString()))],meshes,textured,height:r.src._nativeH*r.root.scale.y,animation:r.cur,x:r.root.position.x,y:r.root.position.y,z:r.root.position.z};};
