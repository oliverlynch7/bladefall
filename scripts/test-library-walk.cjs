'use strict';
const assert=require('node:assert/strict');
global.window=global;
const dial=require('../public/3d/turning-gallery.js');
const library=require('../public/3d/sky-library.js');
const story=require('../public/3d/story-state.js');
const book=require('../public/3d/story/sky-library.json');
require('../public/3d/walk-grades.js');
require('../public/3d/party-navigation.js');
const p={},g={p,zone:6,area:1,library:{},bounds:{},storyState:story.create(),storyObjects:[],obstacles:[],enemies:[],cam:{}};
dial.install(g);
const k=g.library.dial;
function at(x,z,y){
 Object.assign(p,{x,z,y,onGround:true});
 dial.tick(g,1/60);
}
// The north foot overlaps the fixed vestibule slab from campaign geography.
const floors=[...k.stones,{x:0,z:20,w:1080,d:1150,h:120}];
function height(x,z,ref){
 return Math.max(...floors
  .filter(o=>Math.abs(o.x-x)<=o.w/2+.01&&Math.abs(o.z-z)<=o.d/2+.01)
  .map(o=>BFWalkGrades.top(o,x,z)).filter(h=>h<=ref+30));
}
function walk([x,z,y],[u,v,end]){
 const n=Math.ceil(Math.hypot(x-u,z-v)/3.3);
 let prev=y;
 for(let j=1;j<=n;j++){
  const a=x+(u-x)*j/n,b=z+(v-z)*j/n,h=height(a,b,prev);
  assert(Math.abs(h-prev)<1.5,`abrupt step (${a}, ${b}) ${prev} to ${h}`);
  prev=h;
 }
 assert.equal(prev,end);
}
const routes=[[[0,2400,120],[0,1800,216]],[[0,950,216],[0,530,120]]];
for(const side of [-1,1]){
 for(const d of [-38,0,38])routes.push([[side*(448+d),2148,56],[side*(667+d),1520,216]]);
}
for(const [a,b]of routes){walk(a,b);walk(b,a)}
assert.equal(height(0,2206,56),56);
assert(height(0,2206,150)>120);
at(0,2206,56);
assert.equal(k.entranceAlpha,0);
assert(k.entrance.every(o=>!o.cameraSolid));
at(0,2206,142);
assert(k.entrance.every(o=>o.cameraSolid));
assert.equal(k.entranceAlpha,1);
const target=()=>BFPartyNavigation.target(g);
for(const side of [-1,1]){
 at(side*606,1619,216);
 assert.equal(target().x,side*647);
 assert.equal(target().z,dial.Z);
 at(side*648,1520,216);
 assert.equal(target().x,0);
}
at(0,1520,216);
assert.equal(target().key,'sl.rotate');
function turn(key){
 const r=story.transact(g.storyState,book,{id:key+k.n,type:'world',key});
 assert(r.changed);
 g.storyState=r.state;
 dial.tick(g,1/60);
 assert.equal(target(),null);
 assert.match(library.quest(g.storyState,g),/Wait/);
 for(let i=0;i<120;i++)dial.tick(g,1/60);
 assert.equal(k.t,0);
}
turn('sl.rotate');
assert.equal(target().z,936);
assert.equal(height(0,1190,216),216);
at(-647,1520,216);
assert.equal(target().key,'sl.call.west');
turn('sl.call.west');
assert.equal(height(0,1190,216),12,'the gap above the net remains');
at(0,1520,216);
assert.equal(target().key,'sl.rotate');
turn('sl.rotate');
assert.equal(target().z,936);
at(0,-2500,300);
g.storyState.flags['sl.access']=true;
g.enemies=[{libraryGuard:'main',hp:1,x:50,z:-2500,y:300}];
assert.match(library.quest(g.storyState,g),/patrol/);
g.enemies[0].dead=true;
assert.match(library.quest(g.storyState,g),/Release/);
g.library.remote={guards:2};
assert.match(library.quest(g.storyState,g),/patrol/);
console.log('Gallery slopes, ceiling, alignment, recall, active bridge, catch, local and shared guard hints passed.');
