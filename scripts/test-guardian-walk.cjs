'use strict';
const assert=require('node:assert/strict');
global.window=global;
require('../public/3d/walk-grades.js');
const M=require('../public/3d/marble-guardian.js'),N=require('../public/3d/marble-climb.js');
const init=()=>{
 const g={p:{hp:188},storyState:{items:{},flags:{}},area:-1,zone:6,geography:{},cam:{}};
 M.build({G:g,plat:(x,z,h,w,d,opts)=>g.obstacles.push({x,z,h,w,d,kind:'plat',...opts}),spawn:()=>({hp:1000})});
 BFWalkGrades.build(g);
 N.install(g);
 return g;
};
for(const rate of [24,60,144]){
 const g=init(),k=g.marbleArena.nave,p=g.p;
 const h=(o,z)=>BFWalkGrades.top(o,o.x,z);
 const slopes=k.stone.filter(o=>o.deckProfile);
 assert.equal(slopes.length,10);
 const steps=slopes.find(o=>o.nave==='steps');
 assert.equal(h(steps,974),0);assert.equal(h(steps,1368.5),146);
 const o=k.lower[2];
 Object.assign(p,{z:o.z,y:50,onGround:true});
 for(let i=0;i<4*rate;i++){
  N.tick(g,1/rate,[p],()=>{});
  assert.equal(h(o,p.z),p.y);
  for(let j=1;j<k.lower.length;j++){
   const q=k.lower[j],z=q.z+q.d/2;
   assert.equal(h(k.lower[j-1],z),h(q,z));
  }
 }
 assert(!g.obstacles.includes(k.broken));
 assert.equal(k.lower.at(-1).h,145);
 assert(g.walls.some(w=>w.marbleGate));
 assert(g.obstacles.grades);
}
const g=init(),e=g.boss,p=g.p,s=g.storyState;
const at=(x,z,y)=>{Object.assign(p,{x,z,y});return M.target(g)};
assert.equal(at(0,2500,102).navLabel,'Rising street');
assert.equal(at(244,1850,146).navLabel,'Roof crossing');
assert.equal(at(-482,1090,173).navLabel,'West roof');
assert.equal(at(-390,415,192).navLabel,'Wrist');
assert.equal(at(-390,415,0),null);
assert.equal(at(0,817,0).navLabel,'Screen handle');
assert.equal(at(0,658,0),null);
e.mcBrace=0;
assert.equal(M.screen(e,2),'edge');
s.items['mc.screen.2']=1;M.sync(g,s);
assert.equal(M.screen(e,2),'ready');
assert.match(M.quest(g,s),/gold screen/);
assert(!N.show(g,g.storyObjects[2]));
g.marbleArena.screenCd=0;assert(N.show(g,g.storyObjects[2]));
e.mcUsed[2]=1;e.mcFractures=1;
assert.equal(M.screen(e,2),'spent');
assert.match(M.quest(g,s),/reset/);
assert.equal(M.snapshot(e).mcFractures,1);
e.mcExposed=4;assert.match(M.quest(g,s),/attack/);
s.items['mc.screen.2']=2;M.sync(g,s);
assert.equal(M.screen(e,2),'edge');
s.items['mc.screen.2']=3;M.sync(g,s);
assert.equal(M.screen(e,2),'ready');
assert(g.walls.some(w=>w.marbleGate));assert(!g.storyNpcs.length);
e.dead=true;s.flags['mc.defeated']=true;M.sync(g,s);
assert(!g.walls.some(w=>w.marbleGate));
assert.equal(at(-670,210,100).x,-920);
assert.equal(at(125,310,0).navLabel,'East gallery');
assert.equal(at(-126,-500,0).navLabel,'West gallery');
assert.equal(at(0,-1000,220).id,'sunspire_orb');
s.flags['mc.answer']=true;
assert.equal(M.target(g),g.goalPos);
console.log('Guardian Hall grades and lift at 24/60/144 Hz, wrist and plaza hints, shared screens, gate and orb passed.');
