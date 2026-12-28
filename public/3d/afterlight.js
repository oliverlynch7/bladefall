// Additional, opt-in solo encounters. No campaign quest, spawn list or RNG seed is replaced.
(function(root){
'use strict';
const {hypot,sin,cos,abs,PI}=Math;
const distance=(a,b)=>hypot(a.x-b.x,a.z-b.z);
const chapters=[
 ['Cinder orchard','#ff825d','The Brute throws three burning seeds. Dodge sideways.',3,.25,226,6,'fire'],
 ['Needle wind','#ffdd8f','The Marksman fires a second, narrow volley. Change direction when the amber shards gather.',3,.105,410,5.8,null],
 ['Broken chains','#b4ddff','Pairs of iron bolts leave a gap down the middle.',4,.32,252,6,null],
 ['Whiteout','#78edff','The officers scatter wide fans of frost. Back up to slip between them.',5,.28,183,7,'ice'],
 ['Furnace rain','#ff6b31','A slow spray of embers blocks the approach. Get around its edge.',7,.34,158,8,'fire'],
 ['Riptide','#42f9da','The Hydra fires two fast jets. Let them pass on either side.',2,.36,395,5.4,'ice'],
 ['Sunburst','#ffe285','Golden shards fly out in a circle. Step between the rays.',12,PI/6,211,7,null],
 ['Crown of night','#dc91ff','The King alternates a wide volley with a narrow one. Watch his raised shards.',5,.34,302,5.6,null]
];
const bands=[['thornboar','grunt'],['dustjackal','cragspitter'],['bones','caster'],['frostling','frostlobber'],['emberling','magmaskit'],['sparkling','galewisp'],['marblestatue','sunpriest'],['blinkstalker','shadeling']];
const events=[
 ['Stolen provisions','Recover supplies','Defeat both raiders to recover the supplies.'],
 ['Last watch','Light the watchfire','Clear two waves of raiders at the signal fire.'],
 ['The courier’s wager','Challenge champion','Bring down the champion to win the wager.']
];
const count=bits=>(bits||0).toString(2).split('1').length-1;
function install(g,r,seat,b,completed){
 if(!completed||g.area!==0||!b||!bands[g.zone])return;
 const n=g.zone,p=g.p,kind=((b.returnWatches||0)>>(n*2))&3;
 const safe=o=>o&&[r.trace,r.march?.from,...r.rides.flatMap(a=>[a.a,a.b]),...(g.healpads||[]),...(g.chests||[])].every(v=>!v||distance(v,o)>85);
 // Sample the actual entrance surface. Seats that cross a door/wall get rejected.
 for(const radius of [183,136,256,96])for(const angle of (n===1?[.78,1.28,1.82,-1.72,0,PI]:[-.68,.68,0,-1.18,1.18,PI])){
  const t=seat({x:p.x+radius*sin(angle),z:p.z-radius*cos(angle),y:p.y});
  if(!safe(t)||(g.storyNpcs||[]).some(o=>distance(o,t)<154)||(g.storyObjects||[]).some(o=>distance(o,t)<96)||distance(t,p)<77||distance(t,p)>340)continue;
  const mid=seat({x:(p.x+t.x)/2,z:(p.z+t.z)/2,y:t.y});
  if(!mid||distance(mid,p)>distance(t,p)*.78||distance(mid,t)>distance(t,p)*.78)continue;
  const places=[];
  for(let j=0;j<12;j++){
   const a=j*PI/6,o=seat({x:t.x+125*cos(a),z:t.z+125*sin(a),y:t.y});
   if(o&&distance(o,t)>83&&places.every(v=>distance(v,o)>62))places.push(o);
  }
  if(places.length<2)continue;
  r.watch={...t,places,n,kind:kind%3,stage:0,foes:[],t:0};
  return;
 }
}
function prompt(g,api){
 const r=g.expedition,v=r?.watch,p=g.p;
 if(!v||g.hub||g.area!==0||r.scene!==g.enemies||v.stage||r.active||g.voyage||p.dead||p.downed||!p.onGround||distance(v,p)>106||abs(v.y-p.y)>62||!api.near(p,v))return;
 return {...v,y:v.y+79,label:events[v.kind][1],button:'OPTIONAL',act(){
  if(v.stage||r!==g.expedition||g.voyage||r.active)return;
  api.notice(events[v.kind][0],events[v.kind][2]);api.chime();wave(g,v,api);
 }};
}
function wave(g,v,api){
 v.stage++;
 const pool=bands[v.n],slots=v.places.slice().sort((a,b)=>distance(b,g.p)-distance(a,g.p));
 const ids=v.kind===2?[pool[0]]:v.kind===1&&v.stage===1?[pool[1]]:pool;
 v.foes=ids.map((type,i)=>{
  const place=slots[i],e=api.spawn(type,place.x,place.z,false);
  e.y=place.y+(e.kind==='fly'?42:0);e.active=true;e.dropT=0;e.xp=0;e.noSplit=true;e._watch=true;e._picked=true;
  if(v.kind===2){e.elite=true;e.label='Road champion';e.hp=e.maxHp=Math.ceil(e.maxHp*2.3);e.speed*=1.12}
  return e;
 });
}
function watchTick(g,v,dt,api){
 if(!v||g.expedition.scene!==g.enemies||g.hub||g.voyage||g.area!==0||v.done)return;
 v.t+=dt;
 if(!v.stage||g.p.dead||g.p.downed||v.foes.some(e=>!e.dead&&e.hp>0&&g.enemies.includes(e)))return;
 if(v.kind===1&&v.stage===1){wave(g,v,api);api.notice('Second wave','Clear the second wave of raiders.');return}
 v.done=true;api.prizeWatch(v.n,v.kind);api.chime();
}
function prepare(g,meta,party){
 g._fracture=null;
 if(party||!meta.zoneDone?.castle||meta.fieldBook?.fracture!==g.zone+1||!chapters[g.zone])return;
 g._fracture={n:g.zone,scene:g.enemies,delay:4,seq:0,age:0,shots:[],timer:0};
 // Reinforce a subset of the regular patrol. Boss attacks below stay synchronized
 // to the current enemy state, including vulnerability windows and cutscenes.
 if(g.area>=0)for(const [i,e] of g.enemies.entries()){
  if(e.boss||e.dummy||e.practice||e.dead||e.hp<=0||e.crackWall||i%3!==g.zone%3)continue;
  e.maxHp=Math.ceil(e.maxHp*1.22);e.hp=Math.ceil(e.hp*1.22);e.speed*=1.07;
  e._shard=true;
 }
}
const fight=(g,f)=>f&&f.scene===g.enemies&&g.zone===f.n&&!g.hub&&!g.trial&&!g.side&&!g.voyage;
function tick(g,dt,api){
 const v=g.expedition?.watch;if(v)watchTick(g,v,dt,api);
 const f=g._fracture;if(!fight(g,f)||g.p.dead||g.p.downed)return;
 f.age+=dt;
 if(g.area>=0)return;
 const [,color,,count,spread,speed,interval,el]=chapters[f.n];
 const canFire=e=>e&&(e.boss||e.hydraChain&&!g.hydraArena?.freed)&&e.active&&!e.dead&&e.hp>0&&!(e.stunT>0)&&!e.cutscene&&!(e.invuln>0)&&(!e.finalKing||['fight1','fight2'].includes(e.akStage))&&distance(e,g.p)<850;
 if(!f.shots.length){
  f.delay-=dt;if(f.delay>0)return;
  const group=g.enemies.filter(canFire);if(!group.length)return;
  const e=group[f.seq%group.length],angle=Math.atan2(g.p.x-e.x,g.p.z-e.z);
  f.owner=e;f.timer=1.32;f.seq++;
  for(let j=0;j<count;j++)f.shots.push(angle+(j-(count-1)/2)*spread*(f.n===7&&!(f.seq%2)?.34:1));
  return;
 }
 const e=f.owner;
 if(!canFire(e)){f.shots=[];f.delay=2;return}
 f.timer-=dt;if(f.timer>0)return;
 const y=e.y+Math.min(116,e.h*.71),t=Math.max(.32,distance(e,g.p)/speed);
 for(const a of f.shots){
  g.projectiles.push({owner:'enemy',srcName:chapters[f.n][0],src:e,x:e.x,y,z:e.z,vx:sin(a)*speed,vy:(g.p.y+g.p.h*.48-y)/t,vz:cos(a)*speed,gravity:0,size:7,color,glow:1.2,dmg:Math.max(1,Math.min((e.hydraChain?g.hydraArena?.attackDamage||e.dmg:e.dmg)*.44,api.max()*.12)),kb:45,pierce:0,el,life:3.1,hitSet:[]});
 }
 api.cue('jump');f.shots=[];f.delay=interval;
}
function win(g,b){
 const f=g._fracture;
 if(!fight(g,f)||g.area>=0||b.fracture!==g.zone+1)return 0;
 const flag=1<<g.zone;b.fracture=0;
 if(b.sealed&flag)return 0;
 b.sealed=(b.sealed||0)|flag;
 return count(b.sealed);
}
function draw(g,{dab,glint,stone,wood,round},still,low){
 const v=g.expedition?.watch,f=g._fracture;if(g.hub||g.side||g.voyage)return;
 if(v&&!v.done&&g.expedition.scene===g.enemies&&distance(g.p,v)<1150){
  const {x,y,z,kind}=v,t=still?0:v.t,cloth=['#3297a9','#c35036','#70488f'][kind];
  dab(wood,'#66422c',x,y+57,z,5,115,5);
  dab(wood,'#dfbd74',x+14,y+109,z,41,4,4);
  dab(wood,cloth,x+17,y+88,z,26,38,3,0,sin(t)*.2);
  dab(glint,'#ffdf90',x+17,y+89,z+2,8,15,4,0,0,.45);
  if(!kind){
   for(const dx of [-21,15]){dab(wood,'#915734',x+dx,y+13,z,32,26,30);for(const s of [-1,1])dab(wood,'#d79750',x+dx+s*10,y+13,z,3,29,33)}
  }else if(kind===1){
   dab(round,'#513636',x,y+28,z,47,17,47);
   for(let j=-2;j<=2;j++)dab(glint,j%2?'#ffa31a':'#ffe771',x+j*6,y+44,z,8,(v.stage?33:12)+sin(t*5+j)*6,9,0,0,-j*.2);
  }else for(const s of [-1,1])dab(stone,'#d9e5de',x+s*7,y+31,z+9,9,70,6,0,0,s*.63);
  dab(glint,'#ffdb82',x,y+125+sin(t*3)*4,z,8,18,8);
 }
 if(!fight(g,f))return;
 const color=chapters[f.n][1],t=still?0:f.age;
 if(g.area>=0){
  for(const e of g.enemies)if(e._shard&&!e.dead&&distance(e,g.p)<610)dab(glint,color,e.x,e.y+e.h+9,e.z,6,11,6,0,t,.38);
 }else if(f.shots.length){
  const e=f.owner,k=1-f.timer/1.32;
  for(const a of f.shots){
   const r=e.r+18+k*38,x=e.x+sin(a)*r,z=e.z+cos(a)*r,y=e.y+Math.min(116,e.h*.71);
   dab(glint,color,x,y,z,9+6*k,14+11*k,10,.75,a);
   dab(glint,'#fffbf1',x+sin(a)*12,y,z+cos(a)*12,5,9,5);
  }
 }
 if(!low)for(let j=0;j<13;j++){
  const r=132+j*21,a=j*2.4+t*.022;
  dab(glint,color,g.p.x+sin(a)*r,g.p.y+20+(j*59+t*17)%189,g.p.z+cos(a)*r,1.2,5,1.2);
 }
}
root.BFAfterlight={install,prepare,tick,draw,prompt,win,chapters,count};
})(typeof window!=='undefined'?window:globalThis);
