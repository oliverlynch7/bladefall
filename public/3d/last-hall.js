/* A single collapsing crossing above the Long Ascent. The King and
   his escort use the same articulated cast as the duel. Only the
   strikes are dangerous here. No XP or second King to kill. */
(function(root){
'use strict';
const clamp=n=>Math.max(0,Math.min(1,n)),ease=n=>(n=clamp(n),n*n*(3-2*n));
const H=2000,impact=3.15;
const pillars=[[-123,1740],[123,1740],[-387,2260],[387,2260],[-175,2810],[175,2810]];
const hall=g=>g?.ascent?.hall;
const unlocked=g=>g.storyState?.flags?.['la.summit'];
const finished=g=>g.storyState?.flags?.['la.crossed'];
const near=p=>p&&!p.dead&&!p.downed&&p.hp>0&&p.y>=H-50&&p.z>=1415;
function sheltered(p){
 return pillars.slice(0,2).some(([x,z])=>p.z<z&&Math.abs(p.x-x)<51);
}
const actor=(type,x,z,h)=>({type,x,z,h,y:H,yaw:Math.PI,r:32,hp:1,maxHp:1,active:true});
function install(g){
 const k=g.ascent.hall={scene:g.enemies,age:0,actors:[],floor:[],slabs:[],seq:0,left:0,seen:0};
 k.king=actor('tyrant',0,3485,152);
 k.escort=Array.from({length:6},(_,i)=>actor(i<2?'siegeknight':'grunt',(i%2?1:-1)*(77+8*i),1985+Math.floor(i/2)*170,i<2?85:61));
 const stone=(x,z,w,d,type='floor',h=H)=>{
  const q={kind:'plat',x,z,w,d,h,y0:h-23,slab:23,hall:type,checkpoint:type==='floor',invisible:true};
  g.obstacles.push(q);k.floor.push(q);if(type==='fracture')k.slabs.push(q);
 };
 stone(0,1600,760,400);
 stone(0,1850,1060,100);
 for(let i=0;i<6;i++)stone(0,1955+i*110,367,110,'fracture');
 for(const sign of [-1,1])stone(sign*358,2230,349,660);
 stone(0,2710,1060,300);
 stone(0,3070,808,420);
 stone(0,3470,553,380);
 // The ramp reaches the entrance lip before the route turns out.
 stone(0,2226,450,625,'lower',H-126);
 stone(0,2032,212,264,'return');
 Object.assign(k.floor.at(-1),{deckProfile:[[2164,H-126],[1900,H]],y0:H-149});
 for(const [x,z] of pillars)g.walls.push({x,z,y0:H,w:76,d:76,h:225,invisible:true,courtWall:true,hallPillar:true});
 g.bounds.maxZ=3800;g.progressEnd=3450;
 g.portalPos={x:0,y:H,z:3500};g.goalPos={...g.portalPos};
 g.storyObjects.push({key:'la.crossed',kind:'hall',label:'Force the throne latch',x:0,z:3220,y:H});
 g._obsDirty=true;
}
function show(g,o){return o.key!=='la.crossed'||!!hall(g)&&unlocked(g)&&!finished(g)}
function ready(g){return !hall(g)||!!finished(g)}
function below(p){return p.y<H-1&&p.z>=1900}
function quest(g){
 const k=hall(g);if(!k||!unlocked(g))return;
 if(finished(g))return 'Enter the throne room';
 if(below(g.p))return 'Climb the center ramp back to the entrance';
 if(!k.age)return 'Through the bars to the command hall';
 if(k.age<impact)return 'Leave the center. Take cover behind a pillar';
 if(k.left>0)return 'A blade is falling. Leave its shadow';
 return g.p.z<2540?'Cross on either side of the broken floor':'Lift the latch below the throne';
}
function guide(g){
 if(!hall(g)||!unlocked(g)||finished(g))return;
 const p=g.p,s=p.x<0?-1:1;
 let x,z;
 if(p.z<1390){x=0;z=1500}
 else if(below(p)||hall(g).broken&&p.z>=1900&&p.z<1930&&Math.abs(p.x)<125){
  const off=Math.abs(p.x)>99;
  return {x:0,z:off?2220:1810,y:off?H-126:H,journeyVia:true,navLabel:'Climb back up'};
 }
 else if(p.z<1650){x=295*s;z=1660}
 else if(p.z<1920&&Math.abs(p.x)<220){x=298*s;z=1850}
 else if(p.z<2510){x=293*s;z=2610}
 else if(p.z<2900){x=285*s;z=3010}
 else return g.storyObjects.find(q=>q.key==='la.crossed');
 return {x,z,y:H,journeyVia:true,navLabel:'Command hall'};
}
function removed(g){
 const k=hall(g);if(!k||k.broken)return;
 g.obstacles=g.obstacles.filter(b=>b.hall!=='fracture');
 root.BFWalkGrades?.build(g);
 k.broken=true;g._obsDirty=true;
}
function cast(g){
 const k=hall(g),a=k.age,e=k.king,fall=clamp((a-impact)/1.18);
 k.actors.length=0;
 if(finished(g)||g.p.y<1330)return;
 k.actors.push(e);
 e.akKind=a<impact+.5?'line':'burst';e.finalKing=true;
 const left=a>0&&a<impact?impact-a:k.left>0?k.left:0;
 e.akState=left>0?'wind':(a>=impact&&a<impact+.5)||(k.left<=0&&k.left>-.35&&k.seq>0)?'strike':'recover';
 e.akClock=left;e.slamW=left;
 e.yaw=k.seq?Math.atan2(k.x,k.z-e.z):Math.PI;
 e.z=3485+ease((a-9)/2)*50;
 if(fall<1)for(const [i,q] of k.escort.entries()){
  const sign=i%2?1:-1;
  q.z=1985+Math.floor(i/2)*170-fall*236;
  q.x=sign*(77+i*8+(442+i*39)*fall);
  q.y=H+Math.sin(fall*Math.PI)*(159+i*16)-fall**4*413;
  q.yaw=Math.PI+sign*fall*3.8;
  k.actors.push(q);
 }
}
function tick(g,dt,{party,hurt,notice}){
 const k=hall(g);if(!k||!unlocked(g))return;
 if(finished(g)){removed(g);k.actors.length=0;return}
 if(party){
  const next=party.filter(near).sort((a,b)=>b.z-a.z)[0];
  if(k.age||next)k.age+=dt;
  if(k.age>impact+.46&&k.seq<2&&next&&next.z>=(k.seq?2600:1980)&&(!k.seq||k.left<-.59)){
   k.x=next.x;k.z=next.z;k.seq++;k.left=1.38;
  }else if(k.seq)k.left=Math.max(-1,k.left-dt);
 }
 const p=g.p;
 if(k.age>0&&!k.entered){
  k.entered=true;
  if(k.age<impact)notice('His own guard is in the way. Get behind a pillar.');
 }
 if(k.age>=impact&&!k.broken){
  removed(g);
  if(k.age<impact+.55){
   if(near(p)&&!sheltered(p)&&Math.abs(p.x)<156&&p.z<3430)hurt('the King’s opening blow',.15);
   notice('He struck his own guard. The side aisles still stand.','wallbreak');
  }
 }
 if(k.seq&&k.left<=0&&k.seen!==k.seq){
  k.seen=k.seq;
  if(k.left>-.44&&near(p)&&Math.hypot(p.x-k.x,p.z-k.z)<95)hurt('a falling royal blade',.13);
 }
 if(p.z>1770&&p.y<H-335&&p.vy<0){
  Object.assign(p,{x:0,z:2190,y:H-126,onGround:true,vx:0,vy:0,vz:0,jumps:0});
  notice('The lower stair leads back to the crossing.');
 }
 cast(g);
}
function wire(g){const {age,seq,left,x,z}=hall(g);return {age,seq,left,x,z}}
function apply(g,d){if(d&&hall(g))Object.assign(hall(g),{age:d.age,seq:d.seq,left:d.left,x:d.x,z:d.z})}
const api={H,sheltered,impact,pillars,install,show,ready,quest,guide,removed,tick,wire,apply};
root.BFLastHall=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
