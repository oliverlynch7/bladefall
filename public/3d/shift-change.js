/* Work whistle and last conveyor. All occupants of a campaign visit share
   orders and waves. Only the host commits story outcomes and damage. */
(function(root){
'use strict';
const alive=e=>e&&!e.downed&&!e.dead&&e.hp>0;
const flags=g=>g.storyState?.flags||{};
const clamp=t=>Math.min(1,Math.max(0,t));
const near=(q,x,z,y,r)=>alive(q)&&Math.abs(q.y-y)<89&&Math.hypot(q.x-x,q.z-z)<r;
function install(g){
 const k=g.shift={area:g.area,scene:g.enemies,actors:[],age:0,t:0,signal:0,waves:0,crew:0,boards:[],seen:new Set()};
 const add=(key,label,x,z,y)=>g.storyObjects.push({key,label,x,y,z,range:101,kind:'shift'});
 const apron=g.area===0?[-1440,-1604,160,434,352]:[0,-6860,260,850,208];
 const [x,z,h,w,d]=apron;
 g.obstacles.push({x,z,h,w,d,kind:'plat',y0:h-19,slab:19,shift:true,shiftApron:g.area===0,invisible:true});
 g._obsDirty=true;
 if(g.area===0){
  // The cot beside the old shelter must leave a full walking lane to both posts.
  const lane=q=>Math.abs(q.x+856)<109&&Math.abs(q.z+1782)<158;
  if(g.rooms421)g.rooms421.features=g.rooms421.features.filter(q=>!lane(q));
  g.obstacles=g.obstacles.filter(q=>!q.roomProp||!lane(q));
  add('ih.slip','One whistle · clear the crossing for 10 s',-806,-1674,105);
  add('ih.siding','Two whistles · pin the muster in the bay',-846,-1891,100);
  for(let i=0;i<9;i++){
   const h=100+i*7.5,x=-958-i*82,z=-1810-i*36,w=91,d=174;
   const plank={kind:'plat',x,z,h,y0:h-15,slab:15,w,d,invisible:true,shift:true};
   k.boards.push(plank);
  }
 }else{
  // The visible belt crosses a notch between two landings. Give it a
  // single walkable top and grade its edges only over adjoining floor.
  g.obstacles.push({x:0,z:-6464,h:260,w:202,d:645,kind:'plat',y0:241,slab:19,shift:true,shiftApron:true,invisible:true});
  add('gf.horn','Break the speaking horn · cut reinforcements',-200,-6320,260);
  add('gf.reverse','Reverse the belt · scatter their shields',171,-6380,260);
 }
}
function show(g,o){
 const k=g.shift;
 if(o.kind!=='shift')return true;
 if(!k||g.enemies!==k.scene)return false;
 const f=flags(g);
 if(k.area===0)return f['ih.workers.safe']&&!f['ih.handles']&&!f['ih.signal']&&!f['ih.muster'];
 return f['gf.counter']&&!f['gf.order']&&!f['gf.junction'];
}
function notice(g,msg,d=3){
 const s=g._siege;
 if(s)s.cue={who:g.area?'The last conveyor':'Shift change',msg,until:s.age+d};
}
function first(k,key){if(k.seen.has(key))return false;k.seen.add(key);return true}
function spawn(a,id,x,z,y,tag){
 const e=a.spawn(id,x,z,false);
 Object.assign(e,{active:true,y,dropT:0,shift:tag});
 return e;
}
function actor(k,i,type,x,z,y,yaw){
 k.people??=[];
 const e=k.people[i]??={type,active:true,hp:1,maxHp:1,h:type==='siegeknight'?58:46,r:19};
 Object.assign(e,{x,z,y,yaw});k.actors.push(e);
}
function track(f,k){
 // Two whistles stop the locomotive across the assembly gate.
 if(f['ih.siding'])return -1915+750*clamp(k.signal/2.4);
 if(f['ih.slip']&&k.signal<10)return -1915-112*k.signal;
 return -2340+((k.age*(f['ih.workers.safe']?136:261))%1240);
}
function mill(g,k,f,a,dt){
 if(f['ih.workers.safe']&&!k.open){
  k.open=true;g.obstacles.push(...k.boards);g._obsDirty=true;
  notice(g,'The crew opened a west spur. Use the whistle before crossing to the stores.',5);
 }
 if(f['ih.signal']){
  k.signal+=dt;
  if(first(k,'signal')){
   a.whistle(f['ih.siding']?2:1);
   notice(g,f['ih.siding']?'Ore train stopping across the bay. Follow the spur west.':'Muster dismissed. Cross the spur before the next shift.',4);
  }
 }
 const slipped=f['ih.slip']&&k.signal<10;
 const patrol=f['ih.siding']||slipped||f['ih.passed']&&!f['ih.muster'];
 if(!f['ih.muster']){
  const turn=patrol?clamp(k.signal/2.45):0;
  for(let i=0;i<8;i++){
   const row=i>>1;
   actor(k,i,i===0?'siegeknight':'grunt',-1555+row*70+turn*25,-1708+(i%2)*59+turn*169,160,Math.PI*(1-turn));
  }
 }
 if(!a.host)return;
 if(f['ih.muster']){
  if(!f['ih.passed']&&first(k,'muster')){
   for(const [i,type] of ['siegeknight','grunt','caster'].entries())spawn(a,type,-1660-i*77,-1980-i*56,160,'muster');
   notice(g,'The muster saw you! Fight through the loading bay.',4);
  }
  if(!f['ih.passed']&&!g.enemies.some(e=>e.shift==='muster'&&alive(e)))a.finish('ih.cleared');
  return;
 }
 if(f['ih.passed']||f['ih.handles'])return;
 if(a.party.some(p=>near(p,-1630,-1880,160,325)||near(p,-1480,-1520,160,165)))a.finish(slipped?'ih.passed':'ih.muster');
 else if(slipped&&first(k,'time'+Math.ceil(k.signal)))notice(g,'Crossing clear · '+Math.ceil(10-k.signal)+' s',1.25);
}
const onBelt=p=>alive(p)&&p.y>=208&&p.z<=-6030&&p.z>=-7080;
const holdSeconds=18;
function belt(g,k,f,a,dt){
 if(!f['gf.route']||f['gf.junction'])return;
 const holding=k.holding=a.party.some(onBelt);
 if(!f['gf.counter']){
  if(a.host&&holding)a.finish('gf.counter');
  return;
 }
 if(holding)k.t=Math.min(holdSeconds,k.t+dt);
 if(first(k,'counter'))a.whistle(1);
 if(f['gf.reverse']&&first(k,'gear'))a.whistle(2);
 // Ranks behind the working line have no collision or loot. Small groups
 // peel off into the live encounter, with a hard cap on concurrent guards.
 const count=f['gf.horn']?Math.floor(14*clamp(1-(k.t-4)/8)):14;
 for(let i=0;i<count;i++){
  const row=i>>1,u=(k.t*1.1+row*.19)%1;
  actor(k,i,row%3?'grunt':'siegeknight',(i%2?1:-1)*(137+row*38),-6898+u*116,260,0);
 }
 if(!a.host)return;
 const enemies=g.enemies.filter(e=>e.shift==='line'&&alive(e));
 if(k.t>=holdSeconds){
  for(const e of enemies){e.dead=true;e.active=false}
  a.finish('gf.junction');notice(g,'The junction is ours. The crew lowered the slag gantry.',4);return;
 }
 const max=f['gf.horn']?1:3;
 if(holding&&k.waves<max&&k.t>=[1.75,7,12][k.waves]&&enemies.length<=2){
  const wave=++k.waves;
  for(let j=0;j<(wave===1?3:2);j++){
   const type=j===0?'siegeknight':j===1&&wave>1?'caster':'grunt';
   const e=spawn(a,type,(j===0?-1:1)*(100+j*81),-6655-j*33,260,'line');
   e.shove=0;enemies.push(e);
  }
 }
 if(f['gf.reverse'])for(const e of enemies){
  // The short exit row stays inside the two side landings on the real floor.
  if(e.shove>=1||e.z> -6090||e.z< -6865||Math.abs(e.x)>395)continue;
  e.shove=Math.min(1,e.shove+dt*1.55);
  e.stunT=Math.max(e.stunT||0,1.35);
  e.x=Math.max(-370,Math.min(318,e.x+(e.x<0?-1:1)*240*dt));
  e.z=Math.max(-6770,e.z-250*dt);
  if(e.shove===1)a.burst(e.x,e.y+31,e.z,'#ffaa55',6);
 }
 // The quest tracker carries the countdown. Give each decision one
 // immediate acknowledgement instead of covering combat every second.
 if(first(k,'orders'))notice(g,'Hold the junction. The horn and belt can help.',3);
 if(f['gf.horn']&&first(k,'quiet'))notice(g,'Horn broken. No more reinforcements after the first wave.',3);
 if(f['gf.reverse']&&first(k,'scatter'))notice(g,'Belt reversed. The conveyor pushes the guards back.',3);
 if(!holding&&k.wasHolding)notice(g,'Return to the conveyor to resume the defense.',2);
 k.wasHolding=holding;
}
function tick(g,dt,a){
 const k=g.shift;
 if(!k||g.enemies!==k.scene||g.area!==k.area||g.hub)return;
 k.age+=dt;k.actors.length=0;
 (g.area?belt:mill)(g,k,flags(g),a,dt);
}
function wire(g){
 const {age,t,waves,signal}=g.shift;return {age,t,waves,signal};
}
function apply(g,q){if(g.shift&&q)for(const key of Object.keys(wire(g)))if(Number.isFinite(q[key]))g.shift[key]=q[key]}
const api={install,show,tick,wire,apply,track,onBelt,holdSeconds};
root.BFShift=api;
if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
