import * as T from './three.module.js';
import {stabilizeWorld} from './scenery-stability.js?v=2432';
import * as Bones from './jsm/utils/SkeletonUtils.js';
import {sunkenFleet} from './sunken-fleet.js?v=2423b';


// A solo expedition borrows the world pause. Only the explicit finish callback
// may return the hero to a new position or grant a first-clear reward.
export async function openExpedition(options){
 const {type,close,chime}=options,sea=type==='reef',room=document.createElement('dialog');
 room.id='deepRoom';room.className=sea?'reef':'crown';room.setAttribute('aria-label',sea?'The Sunken Fleet':'Crownfall');
 room.innerHTML='<div class="deck"><small></small><h2></h2><p></p><meter min="0" max="1" value="1"></meter></div><button class="leave"></button><div class="beacon"></div><div class="ribbon"></div><div class="tideKeys"></div><div class="touchPad"></div><div class="options"></div>';
 document.body.append(room);room.showModal();
 const $=s=>room.querySelector(s),leave=$('.leave'),menu=$('.options'),info=$('.deck'),meter=$('meter'),banner=$('.ribbon'),keys=$('.tideKeys'),mark=$('.beacon'),pad=$('.touchPad');
 leave.textContent=sea?'Surface at Otto’s':'Back to Bellbridge · Esc';
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(56,1,3,6700);
 let renderer,frame,closed=false,then=performance.now(),game,elapsed=0,msgTime=0,drag;
 const ac=new AbortController(),on=(o,k,f,capture=false)=>o.addEventListener(k,f,{signal:ac.signal,capture});
 const held=new Set(),edges=new Set(),analog={x:0,z:0},joy=new Set();
 const press=k=>{if(!held.has(k))edges.add(k);held.add(k)};
 function release(){held.clear();joy.clear();edges.clear();analog.x=analog.z=0;drag=null}
 const geometries=new Map(),materials=new Map(),extra=[],surfaces=[];
 function clean(){
  if(closed)return;closed=true;cancelAnimationFrame(frame);ac.abort();release();
  for(const fn of extra)fn();
  scene.traverse(o=>{if(o.isInstancedMesh)o.dispose()});
  for(const a of [geometries,materials])for(const o of a.values())o.dispose();
  renderer?.dispose();renderer?.forceContextLoss();room.remove();close()
 }
 function button(parent,text,f){
  const b=document.createElement('button');b.textContent=text;b.onclick=f;parent.append(b);return b
 }
 function announce(s,seconds=2.4){banner.textContent=s;msgTime=seconds;banner.hidden=!s}
 function header(tag,title,body,v){
  for(const [el,s] of [[$('small'),tag],[$('h2'),title],[$('p'),body]])if(el.textContent!==s)el.textContent=s;
  meter.hidden=v==null;if(v!=null)meter.value=Math.min(1,Math.max(0,v))
 }
 function shape(k){
  if(!geometries.has(k))geometries.set(k,({
   box:()=>new T.BoxGeometry(1,1,1),ball:()=>new T.SphereGeometry(.5,14,10),orb:()=>new T.IcosahedronGeometry(.5,1),
   rock:()=>new T.DodecahedronGeometry(.5),cone:()=>new T.ConeGeometry(.5,1,8),tube:()=>new T.CylinderGeometry(.5,.5,1,10),
   ring:()=>new T.TorusGeometry(.47,.03,7,40),fin:()=>new T.ConeGeometry(.54,1,3)
  })[k]());
  return geometries.get(k)
 }
 function mat(c,lit,alpha){
  const key=c+':'+lit+':'+alpha;
  if(!materials.has(key))materials.set(key,new (lit?T.MeshBasicMaterial:T.MeshLambertMaterial)({color:c,transparent:alpha<1,opacity:alpha,depthWrite:alpha===1}));
  return materials.get(key)
 }
 function group(x=0,y=0,z=0,parent=scene){const o=new T.Group();o.position.set(x,y,z);parent.add(o);return o}
 function piece(parent,k,c,x,y,z,w,h=w,b=w,rz=0,ry=0,rx=0,lit=false,alpha=1){
  const o=new T.Mesh(shape(k),mat(c,lit,alpha));o.position.set(x,y,z);o.rotation.set(rx,ry,rz,'YXZ');o.scale.set(w,h,b);parent.add(o);return o
 }
 // Batch just the immobile set dressing. Moving bodies and player rigs are independent.
 function pack(root){
  const piles=new Map(),scenery=new T.Group();root.updateMatrixWorld(true);
  root.traverse(o=>{if(!o.isMesh)return;const k=o.geometry.uuid+o.material.uuid;if(!piles.has(k))piles.set(k,[]);piles.get(k).push(o)});
  for(const list of piles.values()){
   const m=new T.InstancedMesh(list[0].geometry,list[0].material,list.length);
   list.forEach((o,i)=>m.setMatrixAt(i,o.matrixWorld));scenery.add(m)
  }
  const pass=stabilizeWorld(scenery);surfaces.push(pass.stats);
  // Reef lighting finds the packed batches among the direct scene children.
  for(const m of [...scenery.children])scene.add(m);
  extra.push(()=>pass.dispose());
  root.removeFromParent()
 }
 function rig(src,scale){
  const model=Bones.clone(src),pivot=group();
  model.position.set(0,0,0);model.rotation.set(0,0,0);model.scale.setScalar(scale);
  const skeletons=new Set();
  model.traverse(o=>{if(o.isSkinnedMesh){skeletons.add(o.skeleton);o.skeleton.pose()}if(o.isMesh)o.frustumCulled=false});
  pivot.add(model);const mixer=new T.AnimationMixer(model);
  let cur;
  function play(clip,speed=1,once=false){
   if(!clip)return;const action=mixer.clipAction(clip);
   if(cur===action&&!once)return;
   cur?.fadeOut(.1);cur=action;action.reset().setLoop(once?T.LoopOnce:T.LoopRepeat,once?1:Infinity).setEffectiveTimeScale(speed).fadeIn(.1).play()
  }
  extra.push(()=>{mixer.stopAllAction();mixer.uncacheRoot(model);skeletons.forEach(s=>s.dispose())});
  return {pivot,model,play,mixer}
 }
 function bind(b,k){
  b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);press(k)};
  b.onlostpointercapture=()=>held.delete(k);
 }
 const alias={ArrowLeft:'KeyA',ArrowRight:'KeyD',ArrowUp:'KeyW',ArrowDown:'KeyS',ShiftRight:'ShiftLeft'};
 on(window,'blur',release);
 on(window,'keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  const k=alias[e.code]||e.code;
  if(k==='Escape'){e.stopImmediatePropagation();e.preventDefault();leave.click();return}
  if(!sea&&menu.childElementCount){
   const options=menu.querySelectorAll('button:not(.launch)');
   const index=Array.from(options).findIndex(b=>b.classList.contains('active'));
   const offset={KeyA:-1,KeyD:1,KeyW:-2,KeyS:2}[k];
   if(offset||k==='Enter'&&menu.contains(e.target)){
    e.stopImmediatePropagation();e.preventDefault();
    if(offset)options[(index+offset+options.length)%options.length]?.click();
    else if(!e.repeat)menu.querySelector('.launch')?.click();
    return
   }
  }
  if(k==='Tab'||k==='Enter')return;
  if(menu.childElementCount&&e.target.tagName==='BUTTON'&&k==='Space')return;
  e.stopImmediatePropagation();e.preventDefault();if(!e.repeat)press(k)
 },true);
 on(window,'keyup',e=>held.delete(alias[e.code]||e.code));
 on(room,'cancel',e=>{e.preventDefault();clean()});leave.onclick=()=>game?.surface?game.surface():clean();
 room.control=p=>{
  if(!p){joy.forEach(k=>held.delete(k));joy.clear();analog.x=analog.z=0;return}
  analog.x=p.x||0;analog.z=p.z||0;
  if(p.edges[9]){leave.click();return}
  if(sea){
   if(p.edges[5])edges.add('KeyR');
   if(p.rx||p.ry)game?.look?.((p.rx||0)*5,(p.ry||0)*5);
  }else if(menu.childElementCount){
   const choices=menu.querySelectorAll('button:not(.launch)');
   const index=Array.from(choices).findIndex(b=>b.classList.contains('active'));
   if(p.edges[14]||p.edges[15])choices[(index+(p.edges[14]?7:1))%8]?.click();
   if(p.edges[0])menu.querySelector('.launch')?.click();
   return;
  }
  for(const [j,k] of (sea?['Space','KeyQ','KeyE','ShiftLeft']:['KeyE','Digit1','Digit2','Digit3']).entries()){
   if(p.buttons[j]){press(k);joy.add(k)}else if(joy.delete(k))held.delete(k)
  }
 };
 const dir=(pos,neg,n)=>held.has(pos)?1:held.has(neg)?-1:Math.abs(n)>.17?n:0;
 function fail(err){console.error(err);clean()}
 try{
  renderer=new T.WebGLRenderer({antialias:options.meta.quality!=='low',alpha:false});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));
  const canvas=renderer.domElement;room.prepend(canvas);
  const resize=()=>{const w=room.clientWidth,h=room.clientHeight;renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()};
  resize();on(window,'resize',resize);
  on(canvas,'pointerdown',e=>{drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId);if(!sea&&!menu.childElementCount)press('KeyE')});
  on(canvas,'pointermove',e=>{if(!drag)return;game?.look?.(e.clientX-drag[0],e.clientY-drag[1]);drag=[e.clientX,e.clientY]});
  on(canvas,'lostpointercapture',()=>{held.delete('KeyE');drag=null});
  for(const [k,icon] of [['KeyW','▲'],['KeyA','◀'],['KeyS','▼'],['KeyD','▶']])bind(button(pad,icon),k);
  const env={...options,scene,cam,header,keys,mark,menu,room,button,bind,held,edges,announce,group,piece,pack,rig,finish:clean,extra,closed:()=>closed};
  const run=sea?sunkenFleet:(await import('./crownfall.js?v=2420u')).bossRush;if(closed)return;game=run(env);
  const draw=now=>{
   if(closed)return;
   if(!room.open||!options.valid()){clean();return}
   try{
    const dt=Math.max(0,Math.min(.05,(now-then)*.001));then=now;
    if(!document.hidden){
     elapsed+=dt;if(msgTime>0&&(msgTime-=dt)<=0)banner.hidden=true;
     game.step(dt,elapsed,dir('KeyD','KeyA',analog.x),dir('KeyS','KeyW',analog.z));
     edges.clear();if(closed)return;renderer.render(scene,cam)
    }
    frame=requestAnimationFrame(draw)
   }catch(e){fail(e)}
  };
  frame=requestAnimationFrame(draw);
  // Diagnostic consumers can inspect the independent camera and renderer
  // without exposing the paused campaign or changing the active game loop.
  options.onReady?.({scene,cam,renderer,surfaces});
 }catch(err){fail(err)}
}
