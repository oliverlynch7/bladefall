import {displayPattern} from './finery.js?v=2418f';
import * as T from './three.module.js';
import {forgeWeapon,trimWeapon} from './ink-weapons.js?v=2489';
import {makeCrossbow,paintCrossbow} from './crossbow3d.js?v=2435';
import {treasureStage} from './treasure-stage.js?v=2438';
import {WEAPON_GRIPS} from './weapon-grips.js?v=2435';
// One small secondary view, shared by the portrait and item inspection. Only the forged display copy is owned here.
let parts=[];
let renderer,scene,cam,portrait,head,model,stamp=0,dialog,view,raf=0,disabled=false;
const $=id=>document.getElementById(id);
function setup(){
 if(renderer)return;
 renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});
 renderer.domElement.id='aeModel';renderer.setClearColor(0,0);
 renderer.setSize(166,166,false);
 scene=new T.Scene();cam=new T.OrthographicCamera(-20,20,20,-20,.1,600);
 const sky=new T.HemisphereLight(0xfff8ec,0xc4ccff,1.95),key=new T.DirectionalLight(0xffebcf,2.1),rim=new T.DirectionalLight(0x94dfff,2.6);
 key.position.set(-4,6,6);rim.position.set(4,1,-4);scene.add(sky,key,rim);
}
function draw(extent,y,yaw,pitch){
 cam.left=cam.bottom=-extent;cam.top=cam.right=extent;cam.updateProjectionMatrix();
 cam.position.set(150*Math.sin(yaw)*Math.cos(pitch),y+150*Math.sin(pitch),150*Math.cos(pitch)*Math.cos(yaw));cam.lookAt(0,y,0);
 renderer.render(scene,cam);
}
export function portraitFrame(hero,g){
 const t=performance.now()*.001;
 if(disabled||view||stamp>t||!hero||!g?.p||$('hud')?.classList.contains('hide'))return;
 const still=document.body.classList.contains('ae-still'),hurt=g.p.hurtFlash>0;
 stamp=t+(still?.45:hurt?.06:.145);
 const source=hero.getObjectByName('InkFace')?.parent;
 if(!source){portrait?.classList.remove('ae-live');return}
 try{
  setup();portrait||=document.querySelector('#hud .hudportrait');if(!portrait)return;
  if(renderer.domElement.parentElement!==portrait)portrait.append(renderer.domElement);
  if(head!==source){
   if(model)scene.remove(model);
   model=new T.Group();
   parts=[];
   function branch(parent,display){
    for(const m of parent.children){
     const copy=m.isMesh?new T.Mesh(m.geometry,m.material):new T.Group();
     display.add(copy);parts.push([m,copy]);branch(m,copy);
    }
   }
   branch(source,model);
   scene.add(model);head=source;
  }
  portrait.classList.add('ae-live');portrait.classList.toggle('ae-hurt',hurt);
  // Match live face transforms, including eyelids and expression.
  for(const [m,copy] of parts){
    copy.visible=m.visible;copy.scale.copy(m.scale);copy.quaternion.copy(m.quaternion);copy.position.copy(m.position);if(m.isMesh)copy.material=m.material}
  const active=document.body.classList.contains('ae-combat');
  draw(19.4,86.1+(still?0:Math.sin(t*2)*.35),-.25+(still?0:.105*Math.sin(t*.87)),hurt&&!still?.16:active?.065:-.045);
 }catch(err){disabled=true;portrait?.classList.remove('ae-live');console.warn('Portrait preview unavailable',err)}
}
// Keep only the closest handful of loose weapons. Use the same grip, blade and rarity as the held item.
const loose=new Map();
function displayCopy(w,name){
 const bone=new T.Group();
 if(w.art==='cross'){
  bone.add(makeCrossbow());trimWeapon(bone,w,'cross');paintCrossbow(bone,w);
  bone.rotation.x=-1.05;
 }else{
  forgeWeapon({model:'Display'},{bone},{right:[0,0,0]},name,WEAPON_GRIPS[name],w);
  bone.rotation.z=-Math.PI/2;
 }
 const bounds=new T.Box3().setFromObject(bone,true),size=bounds.getSize(new T.Vector3());
 bone.position.copy(bounds.getCenter(new T.Vector3())).multiplyScalar(-1);
 const copy=new T.Group();copy.add(bone);copy.userData.extent=Math.max(size.x,size.y,size.z);return copy;
}
function free(copy){
 copy.removeFromParent();copy.traverse(m=>{m.geometry?.dispose();if(m.material)for(const mat of [m.material].flat())mat.dispose()});
}
window.__aerthHasDrop=pk=>loose.has(pk);
const icons=new WeakMap();
function canShow(w,name){return !!w&&!w.intrinsic&&(w.art==='cross'||!!WEAPON_GRIPS[name])}
// Take one square still from the portrait renderer. Never create another GL context.
function treasureIcon(gear,img,lookup){
 if(!gear?.arche||!img)return;
 const portrait=window.BFWeaponPortrait?.(gear);
 if(portrait){
  img.src=portrait;img.alt=gear.name||'';img.classList.add('find-model');return;
 }
 if(view||disabled)return;
 const name=lookup(gear);
 if(!canShow(gear,name))return;
 let copy;
 try{
  if(!icons.has(gear)){
   setup();copy=displayCopy(gear,name);scene.add(copy);if(model)model.visible=false;
   copy.rotation.z=gear.art==='bow'?-.35:-.59;
   draw(copy.userData.extent*.59,0,.34,.18);
   icons.set(gear,renderer.domElement.toDataURL());
  }
  img.src=icons.get(gear);img.alt=gear.name;img.classList.add('find-model');
 }catch(e){console.warn('Using painted equipment icon',e)}
 finally{if(copy){free(copy);if(model)model.visible=true;stamp=0}}
}
export function syncDrops(scene,g,lookup){
 window.__bfTreasureIcon??=((gear,img)=>treasureIcon(gear,img,lookup));
 treasureStage(scene,g,(w)=>{
  const name=lookup(w);return canShow(w,name)?displayCopy(w,name):null;
 });
 const active=new Set(),limit=window.__BF3?.meta?.quality==='low'?2:5;
 const distance=pk=>(pk.x-g.p.x)**2+(pk.z-g.p.z)**2;
 if(g?.p)for(const pk of (g.pickups?.length>limit?g.pickups.slice().sort((a,b)=>distance(a)-distance(b)):g.pickups||[])){
  if(!pk.weapon||pk.weapon.intrinsic||Math.hypot(g.p.x-pk.x,g.p.z-pk.z)>600)continue;
  const name=lookup(pk.weapon);if(!WEAPON_GRIPS[name]&&pk.weapon.art!=='cross')continue;
  active.add(pk);if(active.size>=limit)break;
 }
 for(const [pk,m]of loose)if(!active.has(pk)){free(m);loose.delete(pk)}
 const t=document.body.classList.contains('ae-still')?0:g?.time||0;
 for(const pk of active){
  let m=loose.get(pk);
  if(!m){
   m=displayCopy(pk.weapon,lookup(pk.weapon));m.scale.setScalar(56/Math.max(.001,m.userData.extent));
   scene.add(m);loose.set(pk,m);
  }
  const rare=['epic','legendary'].includes(pk.weapon.rarity),s=rare?1:0;
  m.position.set(pk.x,(pk.y0||0)+14+s*10+Math.sin(t*2)*1.6,pk.z);
  m.rotation.set(-1.17+s*.45,pk.x*.065+Math.sin(t*.77)*.17,.83,'YXZ');
 }
}
function close(){
 cancelAnimationFrame(raf);if(!view)return;
 free(view);
 view=null;if(model)model.visible=true;
 renderer.setSize(166,166,false);renderer.domElement.remove();portrait?.classList.remove('ae-live');stamp=0;
}
function create(){
 dialog=document.createElement('dialog');dialog.id='aeInspect';
 dialog.innerHTML='<small></small><h2></h2><div tabindex="0" aria-label="Rotate equipment with the arrow keys or drag"></div><section></section><p></p><footer><button type="button">Reset view</button><button type="button">Back to bag</button></footer>';
 dialog.setAttribute('aria-label','Compare equipment');document.body.append(dialog);
 dialog.onclose=close;dialog.querySelector('button:last-child').onclick=()=>dialog.close();
}
export function inspectWeapon(w,name,tint,lookup){
 const kit=window.BFAttire,armor=kit?.slots.includes(w.slot);
 if(!armor&&!WEAPON_GRIPS[name]&&w.art!=='cross')return false;
 setup();if(!dialog)create();if(view)close();
 const box=dialog.querySelector('div'),info=dialog.querySelector('section');
 const hero=window.__BF3?.G?.p||window.__BF3?.meta?.hero,held=armor?hero?.gear?.[w.slot]:hero?.weapon;
 const versus=held&&held!==w,items=versus?[held,w]:[w];
 const extent=versus?2.05:1.23;
 view=new T.Group();info.replaceChildren();
 dialog.classList.toggle('paired',!!versus);
 dialog.classList.toggle('weapons',!armor);
 let attack;
 for(const [i,it] of items.entries()){
  const arch=armor?null:it===w?name:lookup?.(it);
  const q=armor?kit.cloth(kit.code(it),kit.polish(window.__BF3?.meta)):null;
  const item=q?displayPattern(q,w.slot):WEAPON_GRIPS[arch]||it.art==='cross'?displayCopy(it,arch):null;
  if(item){
   item.scale.setScalar((versus?1.54:1.84)/Math.max(.001,item.userData.extent));
   item.position.x=versus?i?1.02:-1.02:0;
   view.add(item);
  }
  const part=document.createElement('article');
  const row=(tag,text,cls='')=>{const a=document.createElement(tag);a.textContent=text;a.className=cls;part.append(a)};
  row('small',it===held?'Equipped':held?'In your bag':'Empty slot · preview');
  row('h3',it.name);row('b',String(it.rarity||'class weapon').toUpperCase());
  const stat=(key,val,baseline,digits=0,lower=false)=>{
   if(!Number.isFinite(val))return;
   const d=it!==held&&held&&Number.isFinite(baseline)?+(val-baseline).toFixed(digits):0;
   row('p',key+'  '+Number(val.toFixed(digits))+(d?'   ('+(d>0?'+':'')+d+')':''),d?(lower?d<0:d>0)?'gain':'loss':'');
  };
  const metrics=window.__BF3?.bagMetrics?.(it,hero);
  if(armor){
   if(metrics)row('p','Damage reduction '+metrics.reduction+'%');
   stat('Defense',it.defense,held?.defense);
   if(it!==held)for(const lost of window.BFBagBrowser?.lostEffects(held,it)||[])row('p','Replaces '+lost,'loss');
   if(q?.etch)row('p','Archive engraving '+q.etch+' / 3','gain');
   for(const a of it.affixes||[])row('p',a.label);
   const gear={...hero?.gear,[it.slot]:it};
   if(!it.trinket)row('p',window.BFArts?.detail(it,{gear})||'');
  }else{
   if(metrics){
    attack=metrics.attack;
    row('p','Reach '+metrics.reach+' · Level '+metrics.level+' · '+metrics.delay+'s per attack');
   }
   stat('Base hit',it.dmg,held?.dmg,1);
   stat('Base DPS',it.dmg/it.cd,held?.dmg/held?.cd,1);
   if(it.el)row('p',it.el.toUpperCase());
   const note=window.BFArts?.detail(it,hero);if(note)row('p',note);
   const history=window.BFTreasures?.record(it);
   if(history)row('p',history.text,'find-history');
   if(metrics?.handling){
    const moves=document.createElement('aside');moves.className='weaponMoves';
    for(const line of metrics.handling.split(' · ')){
     const move=document.createElement('span');move.textContent=line;moves.append(move);
    }
    part.append(moves);
   }
  }
  info.append(part);
 }
 // Preserve relative weapon size in a pair. Tiny off-hands still need a readable silhouette.
 if(!armor&&versus&&view.children.length===2){
  const longest=Math.max(...view.children.map(m=>m.userData.extent));
  for(const m of view.children)m.scale.setScalar(1.54/Math.max(.001,Math.min(longest,m.userData.extent*2.35)));
 }
 scene.add(view);if(model)model.visible=false;
 renderer.setSize(versus?1080:640,640,false);box.append(renderer.domElement);
 const heading=dialog.querySelector('small');
 heading.textContent=armor?w.slot:attack?'Attack  ':'Weapon';
 if(attack){const key=document.createElement('kbd');key.textContent=attack;heading.append(key)}
 dialog.style.setProperty('--gem',tint||'#f4cd89');
 dialog.querySelector('h2').textContent=versus?'Compare equipment':w.name;
 dialog.querySelector(':scope > p').textContent='Drag or use arrows to rotate · Scroll to zoom';
 let x,y,zoom=1,angle=-.25,tilt=0,spin=!document.body.classList.contains('ae-still'),last=performance.now();
 const reset=()=>{angle=-.25;tilt=0;zoom=1;spin=false};
 dialog.querySelector('button').onclick=reset;
 box.onpointerdown=e=>{box.setPointerCapture(e.pointerId);x=e.clientX;y=e.clientY;spin=false};
 box.onpointermove=e=>{if(!box.hasPointerCapture(e.pointerId))return;angle+=(x-e.clientX)*.014;tilt+=(y-e.clientY)*.01;x=e.clientX;y=e.clientY};
 box.onwheel=e=>{e.preventDefault();zoom=T.MathUtils.clamp(zoom+Math.sign(e.deltaY)*.1,.58,1.6)};
 box.onkeydown=e=>{if(!e.key.startsWith('Arrow'))return;e.preventDefault();spin=false;angle+=e.key==='ArrowRight'?.13:e.key==='ArrowLeft'?-.13:0;tilt+=e.key==='ArrowUp'?.1:e.key==='ArrowDown'?-.1:0};
 const paint=t=>{if(!view||!dialog.open)return;
  if(spin)angle+=(t-last)*.00037;last=t;tilt=T.MathUtils.clamp(tilt,-1.3,1.3);
  for(const part of view.children)part.rotation.set(tilt,-angle,armor?0:-.24,'ZXY');
   const w=extent*zoom,h=w*(versus?640/1080:1);
   cam.left=-w;cam.right=w;cam.top=h;cam.bottom=-h;cam.updateProjectionMatrix();
   cam.position.set(0,0,150);cam.lookAt(0,0,0);renderer.render(scene,cam);raf=requestAnimationFrame(paint)};
 dialog.showModal();box.focus();paint(performance.now());return true;
}
