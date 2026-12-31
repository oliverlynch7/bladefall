'use strict';
const assert=require('node:assert/strict');
global.window=global;
const cliff=require('../public/3d/thunder-cliffs.js');
const pilot=require('../public/3d/pilotage.js');
const clues=require('../public/3d/journal-clues.js');
require('../public/3d/walk-grades.js');
require('../public/3d/expeditions.js');
require('../public/3d/party-navigation.js');

function build(landing){
 const p={hp:100,onGround:true},storyState={flags:{},items:{},notes:{}};
 const g={p,zone:5,area:1,qs:{'sc.landing':landing},storyState,time:0};
 const spawn=(type,x,z)=>{const e={type,x,z,hp:30};g.enemies.push(e);return e;};
 cliff.build({G:g,plat(){},spawn});
 pilot.land(g,spawn);
 BFExpedition.install(g);
 return g;
}
const next=g=>BFExpedition.guide(g,BFPartyNavigation.target(g));
for(const n of [1,2]){
 const g=build(n),k=g.thunder.landing,p=g.p;
 const color=n===2?/red flags/:/blue flags/;
 assert.match(next(g).navLabel,color);
 assert.match(cliff.quest(g.storyState,g),color);
 let last=p.y;
 // Follow the actual guide, requiring a solid deck until the shared sandy landing.
 for(let i=0;i<530&&Math.abs(p.x)>215;i++){
  const to=next(g),dx=to.x-p.x,dz=to.z-p.z,d=Math.hypot(dx,dz);
  assert(d>0);
  p.x+=dx*3.2/d;p.z+=dz*3.2/d;
  const boards=k.planks.filter(b=>Math.abs(b.x-p.x)<=b.w/2&&Math.abs(b.z-p.z)<=b.d/2);
  assert(boards.length,'guide walked over open water');
  const tops=boards.map(b=>BFWalkGrades.top(b,p.x,p.z));
  assert(Math.max(...tops)-Math.min(...tops)<1e-6,'overlapping boards disagree');
  p.y=tops[0];
  assert(Math.abs(last-p.y)<.6,'abrupt step on the timber');
  last=p.y;
 }
 assert(Math.abs(p.x)<=215);
 assert.equal(p.y,40);
 Object.assign(p,{x:30,z:160,y:40});
 assert.equal(next(g).navLabel,'Eastern steps');
 assert.equal(BFPartyNavigation.target(g).key,'tc.approach');
}

const g=build(0),p=g.p;
assert.equal(pilot.arrival(g),null);
g.thunder.lift=true;
Object.assign(p,{x:-280,z:-645,y:340});
for(const up of [false,true]){
 cliff.ride(g,up);
 const r=g.thunder.ride;
 cliff.ride(g,!up);
 assert.equal(g.thunder.ride,r);
 assert.equal(BFPartyNavigation.target(g),null);
 for(let i=0;g.thunder.ride&&i<140;i++){
  const prev={...p};
  cliff.tick(g,1/60);
  for(const axis of ['x','y','z'])assert(Math.abs(prev[axis]-p[axis])<5);
 }
 assert.equal(g.thunder.ride,null);
 assert.deepEqual(g.lastSafe,{x:-300,z:-590,y:up?340:40});
}
Object.assign(g.storyState,{flags:{'tc.lift':true},notes:{'tc.lift':{text:'Use either station to travel.'}}});
assert.equal(clues.related(g,{clueId:'tc.lift'}),null);
// At the middle fork a walk to the barrier must turn east before the jump.
Object.assign(p,{x:-300,z:-1780,y:340});
assert(next(g).x>p.x);
console.log('Both Thunder Cliffs landings, plank support, cargo lift and walking fork passed.');
