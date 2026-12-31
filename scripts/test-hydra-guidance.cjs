'use strict';
const assert=require('node:assert/strict');
global.window=global;
const H=require('../public/3d/hydra.js');
const T=require('../public/3d/boss-tactics.js');
require('../public/3d/party-navigation.js');
require('../public/3d/walk-grades.js');
const p={hp:100},g={area:-1,zone:5,geography:{},p};
H.build({G:g,plat(x,z,h,w,d,extra){
 g.obstacles.push({x,z,h,w,d,kind:'plat',...extra});
},spawn(){const e={maxHp:100};g.enemies.push(e);return e}});
BFWalkGrades.build(g);
const target=()=>BFPartyNavigation.target(g);
const h=g.hydraArena;
function check(index,label){
 const before=JSON.stringify(H.snapshot(g,1));
 const e=H.focus(g);
 assert.equal(e.hydraIndex,index);
 assert.equal(T.view(g,e,p).label,label);
 assert.deepEqual([target().x,target().z],[e.x,e.z]);
 assert.equal(JSON.stringify(H.snapshot(g,1)),before);
}
check(2,'SLACK CHAIN');
Object.assign(h,{seq:1,state:'recover',head:0,kind:'bite',x:0,y:120,z:380});
check(0,'PALE JOINT');
Object.assign(h,{x:550,z:-250});
check(2,'JAMMED CHAIN');
Object.assign(h,{kind:'sweep',head:1,second:{state:'wind',head:0}});
check(1,'PALE JOINT');
assert.match(T.cue(g,H.focus(g)).text,/Second bite/);
g.enemies[1].dead=true;
check(2,'SLACK CHAIN');
assert(!g.portal);
for(const e of g.enemies)e.dead=true;
H.step(g,.02,p);
assert(h.freed&&!H.focus(g));
g.portal={...g.portalPos};
function top(x,z,foot){
 let y=-Infinity;
 for(const o of g.obstacles){
  if(Math.abs(x-o.x)>o.w/2||Math.abs(z-o.z)>o.d/2)continue;
  const v=BFWalkGrades.top(o,x,z);
  if(v<=foot+4)y=Math.max(y,v);
 }
 return y;
}
assert.equal(top(0,-830,120),-Infinity,'the center gap stays open');
assert.equal(g.hydraArena.flankJumps.length,2);
for(const side of [-1,1]){
 for(const [x,z,y] of [[509,-278,120],[550,-250,120],[107,-617,120],[272,-552,120],[0,510,120],[160,640,120],[320,400,120],[160,120,120],[615,170,120],[519,778,240]]){
  Object.assign(p,{x:x*side,z,y});
  for(let i=0;i<1150;i++){
   const v=target(),d=Math.hypot(v.x-p.x,v.z-p.z);
   if(d<4)break;
   p.x+=3.2*(v.x-p.x)/d;p.z+=3.2*(v.z-p.z)/d;
   const now=top(p.x,p.z,p.y);
   assert(Math.abs(p.y-now)<3,'lost the walking surface at '+[p.x,p.z,p.y,now]);
   p.y=now;
  }
  assert(Math.hypot(p.x,p.z+1140)<5&&p.y===340,'missed the pass');
 }
}
console.log('Hydra targeting, second bite, rescue and grounded exits on both sides passed.');
