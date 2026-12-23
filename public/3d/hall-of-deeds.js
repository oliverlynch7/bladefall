import * as T from './three.module.js';
const {quests,trophies}=window.BFDeeds;
function cabinet(canvas,reduce){
 const renderer=new T.WebGLRenderer({canvas,alpha:false,antialias:true});
 renderer.setPixelRatio(Math.min(1.5,devicePixelRatio||1));
 const room=new T.Scene(),camera=new T.PerspectiveCamera(38,1,.1,45);
 room.background=new T.Color('#091726');room.fog=new T.FogExp2('#10202d',.084);
 camera.position.set(0,1.7,5.85);camera.lookAt(0,1.56,0);
 const stand=new T.Group();room.add(stand);
 const patina='#92744a',brass='#dcae59',steel='#b2c6ce',dark='#273f50',ebony='#202838';
 const materials=new Map(),geos={
  block:new T.BoxGeometry(),gem:new T.OctahedronGeometry(.72),rod:new T.CylinderGeometry(.5,.5,1,12),
  point:new T.ConeGeometry(.52,1,7),ring:new T.TorusGeometry(.51,.071,8,28)
 };
 function add(parent,shape,c,x,y,z,w,h,d,angle=0,glow=false){
  const key=c+glow;
  if(!materials.has(key))materials.set(key,glow?new T.MeshBasicMaterial({color:c}):new T.MeshStandardMaterial({color:c,metalness:.42,roughness:.38}));
  const obj=new T.Mesh(geos[shape],materials.get(key));
  obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.z=angle;parent.add(obj);return obj;
 }
 const base=(...args)=>add(room,...args),part=(...args)=>add(stand,...args);
 base('block',ebony,0,-.1,-2,30,.2,22);
 base('block',dark,0,3,-5,26,9,.45);
 for(let i=-4;i<=4;i++){
  const X=i*2.8;
  base('block',ebony,X,2.4,-4.5,2.1,6,.23);
  base('rod',dark,X+1.4,2.2,-3,.44,4.8,.44);
  for(const y of [.25,3.95,4.13])base('rod',patina,X+1.4,y,-3,.58,.13,.58);
  base('gem',patina,X,3,-4.2,.62,1.3,.16);
  base('gem','#84b7c4',X,3,-4.08,.27,.66,.12,0,true);
 }
 for(const s of [-1,1]){
  base('block','#682d38',s*2.06,3,-2.5,.84,4,.08);
  base('gem',brass,s*2.06,1.57,-2.41,.48,.86,.06);
  for(const dx of [-.41,.41])base('block',patina,s*2.06+dx,3,-2.43,.03,4,.04);
  base('rod',patina,s*1.67,.48,-.67,.16,1,.16);
  base('point',brass,s*1.67,1,-.67,.48,.34,.48).rotation.z=Math.PI;
  base('gem','#ffd899',s*1.67,1.32,-.67,.18,.4,.18,0,true);
 }
 for(const [y,r,h,c]of [[.16,2.85,.32,ebony],[.34,2.43,.075,brass],[.53,1.92,.4,dark],[.72,2.14,.12,patina],[.81,2.21,.08,brass],[.87,1.91,.06,ebony]])base('rod',c,0,y,0,r,h,r);
 room.add(new T.HemisphereLight(0xfff8ea,0x7186a1,1.8));
 const key=new T.DirectionalLight(0xffedcb,3.1);key.position.set(3,4,5);room.add(key);
 const edge=new T.DirectionalLight(0x92d8ff,3);edge.position.set(-4,2,-3);room.add(edge);
 const source=new T.PointLight(0xffc66b,12,6);source.position.set(0,1.4,1);room.add(source);
 const ro=new ResizeObserver(()=>{const w=canvas.clientWidth,h=canvas.clientHeight;if(w*h===0)return;
  renderer.setSize(w,h,false);camera.aspect=w/h;camera.position.z=5.85*Math.max(1,.74/camera.aspect);camera.updateProjectionMatrix();draw()});
 let angle=.2,held=null,raf=0,was=0;
 function draw(){stand.rotation.y=angle;renderer.render(room,camera)}
 function tick(ms){if(!held&&ms-was>=33){angle+=Math.min(.05,(ms-was)*.001)*.36;was=ms;draw()}raf=requestAnimationFrame(tick)}
 function choose(i,unlocked){
  angle=.24;stand.clear();stand.position.y=2.02;
  const color=unlocked?trophies[i][3]:'#59818e',metal=unlocked?brass:'#435768',blade=unlocked?steel:'#2d4454';
  source.color.set(color);source.intensity=unlocked?2.35:.92;
  if(i===0){
   part('gem',blade,0,.01,0,1.58,1.42,.76);
   for(const s of [-1,1]){part('block',metal,s*.44,.13,.23,.16,1.24,.18,-s*.65);part('point',metal,s*.74,.61,0,.36,.76,.36,-s*.46)}
  }else if(i===1){
   for(let k=-5;k<=5;k++){
    const a=k*.235;part('block',Math.abs(k)%3===1?metal:blade,.79*Math.cos(a)-.44,Math.sin(a),0,.12,.265,.11,a);
   }
   for(const s of [-1,1])part('block',metal,-.19,.5*s,0,.023,1,.023,-s*.12);
  }else if(i===2||i===3){
   for(const s of i===2?[0]:[-1,0,1]){
    const mount=new T.Group();stand.add(mount);mount.rotation.z=s*.64;mount.position.x=-s*.18;
    add(mount,'rod',metal,0,-.37,0,.102,1.05,.102);
    add(mount,'gem',blade,0,.43,0,i===2?.39:.245,1.32,.21);
    add(mount,'block',metal,0,-.2,0,i===2?1:.38,.105,.15);
   }
  }else if(i===4){
   for(let j=0;j<8;j++){const a=j*Math.PI/4;part('block',j%2?metal:blade,.61*Math.sin(a),.61*Math.cos(a),0,.45,.29,.45,-a)}
   part('gem',color,0,0,0,.76,1.04,.68,0,unlocked);
  }else if(i===5){
   for(const s of [-1,0,1])part('ring',s===0?metal:blade,s*.56,s*.29,0,1.02,.76,1,.48).rotation.x=s*.91;
  }else if(i===6){
   for(let j=0;j<10;j++){const a=j*Math.PI/5;part('point',j%2?blade:metal,.68*Math.sin(a),.68*Math.cos(a),0,.28,.55,.18,-a)}
   part('ring',metal,0,0,0,1.12,1.12,1);
  }else{
   part('rod',ebony,0,-.43,0,1.54,.35,1.54);
   for(const y of [-.6,-.3])part('rod',metal,0,y,0,1.6,.064,1.6);
   for(let j=0;j<16;j++){
    const a=j*Math.PI/8;
    part('gem',j%2?metal:color,.798*Math.sin(a),-.44,.798*Math.cos(a),.089,j%2?.11:.175,.085,0,unlocked&&j%2===0);
   }
   for(let j=0;j<8;j++){const a=j*Math.PI/4;const ridge=part('point',j%2?blade:metal,.64*Math.sin(a),j%2?.02:.21,.64*Math.cos(a),.54,j%2?.72:1.13,.23);
    ridge.rotation.y=a;ridge.rotateX(.14);
    part('gem',color,.716*Math.sin(a),j%2?-.18:.1,.716*Math.cos(a),.11,.34,.097,0,unlocked).rotation.y=a}
  }
  part('gem',color,0,i===7?-.35:0,i===7?.82:.39,.27,.49,.26,0,unlocked);
  draw();
 }
 canvas.onpointerdown=e=>{held={x:e.clientX,a:angle};canvas.setPointerCapture(e.pointerId)};
 canvas.onpointermove=e=>{if(held){angle=held.a+(e.clientX-held.x)*.016;draw()}};
 canvas.onpointerup=canvas.onpointercancel=()=>{held=null};
 ro.observe(canvas);if(!reduce)raf=requestAnimationFrame(tick);
 return {choose,stop(){cancelAnimationFrame(raf);ro.disconnect();for(const g of Object.values(geos))g.dispose();for(const m of materials.values())m.dispose();renderer.dispose();renderer.forceContextLoss()}};
}
window.BFDeeds.open=(meta,classes,party)=>{
 if(document.getElementById('bfHall'))return;
 const d=document.createElement('dialog'),book=meta.fieldBook||window.BFDeeds.read(),done=meta.zoneDone||{};
 d.id='bfHall';d.setAttribute('aria-labelledby','hallTitle');
 d.innerHTML='<header><div><small>Waystation &nbsp; ◆ &nbsp; Collection</small><h2 id="hallTitle">Hall of Deeds</h2></div><button aria-label="Close hall" id="exitHall">Close</button></header>'+
 '<div class="cabinets"><section><canvas aria-label="Drag to rotate the trophy"></canvas><div class="trophyInfo"><button aria-label="Previous trophy">‹</button><div aria-live="polite"><small></small><h3></h3><p></p></div><button aria-label="Next trophy">›</button></div></section>'+
 '<article><small>Legendary path</small><select aria-label="Choose class"></select><h3></h3><ol></ol><p></p><hr><small>Field discoveries</small><p id="hallRare"></p><details><summary></summary><div></div></details></article></div>';
 document.body.append(d);d.showModal();
 let display,i=0;const find=s=>d.querySelector(s);
 try{display=cabinet(find('canvas'),meta.reduceMotion||matchMedia('(prefers-reduced-motion: reduce)').matches)}catch{find('canvas').hidden=true}
 const choose=n=>{
  i=(n+trophies.length)%trophies.length;
  const [key,boss,item,c]=trophies[i],yes=!!done[key];
  find('section small').textContent=(i+1)+' / 8   •   '+(yes?'Collected':'Locked');
  find('section h3').textContent=item;find('section h3').style.color=yes?c:'#bccee1';
  find('section p').textContent=(yes?'From ':'Finish the encounter with ')+boss;
  display?.choose(i,yes);
 };
 const select=find('select');
 for(const id of Object.keys(quests))select.add(new Option(classes[id]?.disp||id,id));
 select.value=meta.classId;
 select.onchange=()=>{
  const id=select.value,[name,tint,,first,need]=quests[id],s=book.paths[id]||{};
  find('article h3').textContent=name;find('article h3').style.color=tint;
  const list=find('ol');list.replaceChildren();
  for(const [task,n,goal]of [[first+(quests[id][2]==='far'?' (outside melee range)':''),s.first||0,need],[party?"Link a strike with an ally":window.BFArts.paths[id][0],s.second||0,3],['Clear a region',s.cleared?1:0,1]]){
   const el=document.createElement('li');el.textContent=task+'   '+n+' / '+goal;if(n>=goal)el.className='earned';list.append(el);
  }
  const [,how,upgrade]=window.BFArts.paths[id];
  find('article p').textContent=party?'Hit the same target within two seconds of an ally. Use a skill or charged attack for either hit. Flank bosses from opposite sides. Mastery bonuses apply in solo play.':how+'  '+(s.cleared?'Mastered · ':'Mastery · ')+upgrade;
 };
 select.onchange();
 find('#hallRare').textContent=book.golden?'Golden foes defeated · '+book.golden+'   ◆   Sunmote Trail earned':'Defeat a golden foe to unlock the Sunmote Trail.';
 find('summary').textContent='Legendary finds · '+book.relics.length;
 find('details div').textContent=book.relics.join('   ◆   ')||'Find a legendary drop to record it here.';
 find('.trophyInfo button').onclick=()=>choose(i-1);find('.trophyInfo button:last-child').onclick=()=>choose(i+1);
 const side=document.createElement('details'),summary=document.createElement('summary'),entries=document.createElement('div');
 const found=book.secrets||[];
 summary.textContent='Hidden caches · '+found.length+' / 8';
 (window.BFExcursions||[]).forEach(([x,,,title,kind,clue],i)=>{
  const p=document.createElement('p'),name=trophies[i][1];
  p.textContent=found.includes(i)?'✓ '+title+(book.refuge?.pages?.includes(i)?' · Page in your lodge':' · Explore the arch for a page'):(i+1)+' · '+(x<0?'West':'East')+' of the road. '+clue+(party&&kind!=='pair'?' Explore solo.':'');
  p.title='Region '+(i+1)+' · '+name;
  entries.append(p);
 });
 side.append(summary,entries);find('article').append(side);
 window.BFRoad?.hall(find('article'),meta);
 const key=e=>{
  if(e.target!==select&&['ArrowLeft','ArrowRight'].includes(e.key)){choose(i+(e.key==='ArrowLeft'?-1:1));e.preventDefault()}
  if(e.key==='Escape'){e.preventDefault();d.close()}
  e.stopImmediatePropagation();
 };
 window.addEventListener('keydown',key,true);find('#exitHall').onclick=()=>d.close();
 d.onclose=()=>{window.removeEventListener('keydown',key,true);display?.stop();d.remove();document.getElementById('hallBtn')?.focus()};
 choose(Math.max(0,trophies.findLastIndex(([key])=>done[key])));
};
