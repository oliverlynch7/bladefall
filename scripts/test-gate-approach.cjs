'use strict';
const assert=require('node:assert/strict');
global.window=global;
const C=require('../public/3d/castle-gates.js');
const column=require('../public/3d/command-road.js');
for(const m of ['walk-grades','expeditions','rooms','party-navigation'])require('../public/3d/'+m+'.js');
const flags={},items={},s={flags,items,notes:{}};
const g={zone:7,area:0,p:{},geography:{zone:'castle'},storyState:s,qs:{}};
const plat=(x,z,h,w,d,more)=>g.obstacles.push({kind:'plat',x,z,h,w,d,...more});
C.build({G:g,plat,spawn(){return {}}});
BFExpedition.install(g);
BFRooms.install(g,null,plat);
BFWalkGrades.build(g);
column.install(g,{});
const sync=()=>C.sync({G:g,state:s,openWay(){throw Error('premature exit')}});
const target=()=>BFExpedition.guide(g,BFPartyNavigation.target(g));
const at=(x,z,y)=>Object.assign(g.p,{x,z,y});
const height=(x,z,y)=>Math.max(BFWalkGrades.sample(g,x,z,y),...g.obstacles.filter(o=>o.kind==='plat'&&!o.nocol&&Math.abs(o.x-x)<=o.w/2&&Math.abs(o.z-z)<=o.d/2)
 .map(o=>BFWalkGrades.top(o,x,z)).filter(h=>h<y+45));
function walk([x,z,h],[u,v]){
 const n=Math.ceil(Math.hypot(x-u,z-v)/3.24);
 for(let i=1;i<=n;i++){
  const a=x+(u-x)*i/n,b=z+(v-z)*i/n,next=height(a,b,h);
  assert(Math.abs(next-h)<3.5,`rough seam at ${a},${b}: ${h} to ${next}`);
  h=next;
 }
 return h;
}
sync();
assert.equal(C.next(s),'roland');
flags['cg.met']=true;
at(-760,-910,120);
const first=target();
assert(first.journeyVia&&first.x< -930&&first.z> -1300,'exit via west yard');
assert.equal(C.next(s),'catch.west');
at(-739,-3086,110);
assert.equal(target().x,-805,'reach the first stone before asking for a jump');
at(-805,-3135,110);
assert.equal(target().x,-965);
g.lastSafe={...g.p};
at(-895,-3178,201).onGround=false;
assert.equal(target().x,-965,'keep the intended landing throughout the jump');
at(-919,-3141,130).onGround=true;
assert.equal(target().x,-825,'a sideways landing advances the guide');
at(-965,-3195,130).onGround=true;
assert.equal(target().x,-825);
assert.equal(height(-891,-3162,150),-Infinity,'preserve the jump');
assert(g.walls.some(w=>w.castleTag==='bridge'));
assert(!g.obstacles.some(o=>o.castleDrainReturn||o.castleBridgeDeck));
assert(walk([0,-2780,200],[-700,-3000])<120);
for(const offset of [-8,0,8]){
 const h=height(829,-2313+offset,185);
 walk([829,-2313+offset,h],[1082,-2078+offset]);
}
flags['cg.catch.west']=true;
flags['cg.met']=false;
assert.equal(C.next(s),'bridge','brake first still guides the player back up');
flags['cg.met']=true;
sync();
assert(!g.obstacles.some(o=>o.castleBridgeDeck));
for(const x of [-1060,-1030,-1000]){
 at(x,-3390,100);
 const a=target();
 const h=walk([x,-3390,100],[a.x,a.z]);
 const y=walk([a.x,a.z,h],[-700,-3000]);
 assert.equal(walk([-700,-3000,y],[-120,-2850]),200);
}
const clues=require('../public/3d/journal-clues.js');
s.notes['cg.catch.west']={title:'Released'};
at(-120,-2850,200);
assert.equal(clues.related(g,target()),'cg.catch.west');
flags['cg.bridge.open']=true;
assert.equal(clues.related(g,target()),null);
assert(s.notes['cg.catch.west']);
sync();
const length=g.obstacles.length;
sync();
assert.equal(g.obstacles.length,length);
assert(!g.walls.some(w=>w.castleTag==='bridge'));
assert(walk([-120,-2850,200],[0,-3900])>270);
for(const order of [['helmet','papers','coat'],['coat','helmet','papers'],['papers','coat','helmet']]){
 for(const k of order)items['cg.'+k]=0;
 for(const k of order){
  assert(!items['cg.'+C.next(s)]);
  items['cg.'+k]=1;
 }
 assert.equal(C.next(s),'roland');
 assert.match(C.quest(s),/back to Roland/);
}
flags['cg.disguise']=true;
assert.equal(BFPartyNavigation.target(g).id,'cross','both clues are optional');
assert.equal(C.next(s),'cross');
flags['cg.alarm']=true;
assert.equal(C.next(s),'release');
assert(!C.available('cg.release',g));
for(const wave of [0,1,2]){
 g.castleGates.wave=wave;
 assert.equal(target(),null,'no early gate wheel between waves');
 assert(C.quest(s,C.status(g)).includes((wave+1)+'/3'));
}
g.castleGates.wave=3;
assert.equal(target().key,'cg.release');
at(-363,-4839,300);
assert(target().x> -310,'turn off the face of the west cover');
at(-650,-4840,280);
assert(target().x< -590,'use the outside of cover from the west');
flags['cg.entry']=true;
sync();
for(const x of [-356,-320]){
 at(x,-5164,280);
 const m=target();
 assert.equal(m.navLabel,'Center of the gate');
 assert.equal(walk([x,-5164,280],[m.x,m.z]),280);
 assert.equal(walk([-140,-5130,280],[0,-5850]),280);
}
at(0,-5530,280);
assert(target().z< -5710,'the marker must reach the first company');
assert(g.walls.some(w=>w.relayGate));
assert(!column.available(g));
at(-180,-7010,280);
assert.equal(target(),null,'no early signal pointer');
g.castleGates.column.wave=3;
assert.equal(target().key,'cg.signal');
console.log('Castle Gates: yard, broken drain, return grades, bridge, uniform, notices and causeway');
