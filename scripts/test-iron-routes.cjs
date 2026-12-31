// The workers, the machine and the two ways past the jammed sled.
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const machinery=require('../public/3d/iron-machinery.js');
const halls=require('../public/3d/iron-halls.js');
const journey=require('../public/3d/campaign-journey.js');
const shift=require('../public/3d/shift-change.js');
require('../public/3d/expeditions.js');
const scope={window:{BFCampaignJourney:journey}};
for(const name of ['party-navigation','walk-grades']){
 vm.runInNewContext(fs.readFileSync('public/3d/'+name+'.js','utf8'),scope);
}
const grades=scope.window.BFWalkGrades;
const flags={},s={flags},g={zone:4,area:0,p:{x:0,z:390,y:100},storyState:s,geography:{}};
const plat=(x,z,h,w,d,o)=>g.obstacles.push({kind:'plat',x,z,h:Math.round(h),w,d,...o});
halls.build({G:g,plat,spawn(type,x,z){const e={type,x,z,hp:10};g.enemies.push(e);return e}});
shift.install(g);
BFExpedition.install(g);
grades.build(g);
const target=()=>scope.window.BFPartyNavigation.target(g);
const step=()=>BFExpedition.guide(g,target());
assert.equal(target().id,'flint');
flags['ih.flint.met']=true;
assert.match(halls.quest(s,g),/3 left/);
const guards=g.enemies.filter(e=>e.ironGuard);
guards[0].dead=true;
assert.match(halls.quest(s,g),/2 left/);
flags['ih.handles']=flags['ih.cart']=true;
assert.equal(target().navLabel,'Clear the guards','an early cart repair cannot start the sled');
const k=g.iron;
assert(k.sledCollider.invisible,'the moving sled has no stationary copy');
const push={x:0,z:k.sledZ+80,y:100,vz:-140,hp:20};
machinery.tick({G:g,state:s,host:true,players:[push]},.1);
assert.equal(k.sledZ,machinery.startZ);
for(const e of guards)e.hp=0;
assert.equal(target().key,'ih.workers');
assert.match(halls.quest(s,g),/^Open the shelter/);
assert(!halls.available('ih.workers',g,{guards:1}));
assert(halls.available('ih.workers',g,{guards:0}));
const moltenEdge=-80-335-54;
for(let i=0;i<=100;i++){
 if(i===1)flags['ih.workers.safe']=true;
 k.workersT=i/20;
 halls.actors(g,s);
 const crew=g.ironWorkers;
 for(const [j,n] of crew.entries()){
  assert(n.x+20<moltenEdge||n.z<-1825,'stay off the molten stream');
  if(j)assert(Math.hypot(n.x-crew[j-1].x,n.z-crew[j-1].z)>45,'walk in single file');
 }
}
assert.equal(target().clueId,'ih.order');
assert(!halls.ready(s));
flags['ih.line.open']=true;
machinery.sync(g,s);
assert.equal(k.sledCollider.z,machinery.targetZ);
assert(halls.ready(s));
g.portal=g.goalPos;
for(const x of [-35,0,35]){
 Object.assign(g.p,{x,z:-4323,y:100});
 for(let i=0;i<300&&g.p.z>-4940;i++){
  const q=step(),p=g.p,d=Math.hypot(q.x-p.x,q.z-p.z);
  assert(d>0,'avoid a stalled arrow');
  p.x+=3*(q.x-p.x)/d;p.z+=3*(q.z-p.z)/d;
  if(Math.abs(p.z-k.sledZ)<56)assert(Math.abs(p.x)>78,'walk around the sled');
  if(Math.abs(p.z-machinery.gearZ)<48)assert(Math.abs(p.x)>98,'pass the gear');
  if(p.z<-4570)assert(Math.abs(p.x)<121,'stay on the deck');
 }
 assert(g.p.z<=-4940,'reach the far end of the bridge');
}
const apron=g.obstacles.find(o=>o.shiftApron);
assert(g.obstacles.grades.some(a=>a.hi===apron));
assert(!g.obstacles.grades.some(a=>g.shift.boards.includes(a.hi)));
console.log('Iron Halls guard, crew, siding, early repair and both sides of the drive passed.');
