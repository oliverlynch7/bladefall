// Run at the repo root. Check the actual walk generator and the quest/marker pair.
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const F=require('../public/3d/great-furnace.js');
const J=require('../public/3d/journal-clues.js');
const journey=require('../public/3d/campaign-journey.js');
require('../public/3d/expeditions.js');
const scope={window:{BFGreatFurnace:F,BFCampaignJourney:journey}};
for(const name of ['world-plan','crossroads','party-navigation','walk-grades']){
 vm.runInNewContext(fs.readFileSync('public/3d/'+name+'.js','utf8'),scope);
}
const grades=scope.window.BFWalkGrades;
const flags={},s={flags,items:{},notes:{}};
const g={zone:4,area:1,p:{x:0,z:350,y:120,hp:1},storyState:s,geography:{},qs:{}};
const plat=(x,z,h,w,d,o)=>g.obstacles.push({kind:'plat',x,z,h:Math.round(h),w,d,...o});
const spawn=(type,x,z)=>{const e={type,x,z,hp:10};g.enemies.push(e);return e};
F.build({G:g,plat,spawn});
BFExpedition.install(g);
grades.build(g);
function floor(x,z,r,h){
 let y=grades.sample(g,x,z,h);
 for(const o of g.obstacles){
  if(o.kind!=='plat'||Math.abs(x-o.x)>=o.w/2||Math.abs(z-o.z)>=o.d/2)continue;
  const top=grades.top(o,x,z);
  if(top<=h+2)y=Math.max(y,top);
 }
 return y;
}
F.settle(g,floor);
scope.window.BFCrossroads.install(g);
const boards=g.crossroads.steps;
assert(boards.length>25&&boards.every(o=>o.deckProfile)&&boards.some(o=>o.deckPitch));
assert.equal(grades.top(boards[0],1620,-4460),353);
assert(Math.abs(grades.top(boards.at(-1),308,-4734)-120)<.01);
for(let j=1;j<boards.length;j++){
 const a=boards[j-1],b=boards[j],x=(a.x-a.w/2+b.x+b.w/2)/2;
 assert(Math.abs(a.z-b.z)<20,'overlap neighbouring treads');
 assert(Math.abs(grades.top(a,x,a.z)-grades.top(b,x,b.z))<.1,'pitch meets at board edges');
}
// The belt ends above the same lower landing. Walk the diagonal where
// the upper tread used to lose 14.6 units of height in a single frame.
let previous;
for(let i=-32;i<=32;i++){
 const h=floor(-1230+i*.5,-3950+i,0,230);
 assert(Number.isFinite(h));
 if(i>-32)assert(Math.abs(h-previous)<1,'continuous return from the chain brake');
 previous=h;
}
const target=()=>scope.window.BFPartyNavigation.target(g);
const sync=()=>F.sync({G:g,state:s,plat,spawn});
const k=g.furnace;
assert.equal(target().id,'pike');
flags['gf.alarm']=true;
assert.match(F.quest(s,g),/3 left/);
for(const e of g.enemies)if(e.furnaceGate)e.hp=0;
assert.equal(F.quest(s,g),'Raise the worker gate');
assert.equal(target().key,'gf.gate');
delete flags['gf.alarm'];
for(const e of g.enemies)if(e.furnaceGate)e.hp=10;
flags['gf.access']=true;sync();
assert.equal(target().id,'martin');
function distinct(crew,n){
 assert.equal(crew.length,n);
 for(const [i,e] of crew.entries()){
  assert.equal(floor(e.x,e.z,0,e.y+25),e.y);
  for(const q of crew.slice(0,i))assert(Math.hypot(q.x-e.x,q.z-e.z)>95);
 }
}
distinct([...g.enemies.filter(e=>e.furnaceDiverted),g.storyNpcs[0]],4);
assert(!g.walls.some(w=>w.furnaceGate));
flags['gf.martin.met']=flags['gf.quiet']=flags['gf.passage']=true;
s.notes['gf.passage']={};
Object.assign(g.p,{x:-1120,z:-2850,y:138});
sync();
assert(!F.available('gf.evac.call',g));
assert.match(s.notes['gf.passage'].text,/brake/);
assert.equal(J.related(g,target()),'gf.passage');
flags['gf.transport']=true;sync();
assert.equal(J.related(g,target()),null);
assert(F.available('gf.evac.call',g));
distinct(g.enemies.filter(e=>e.furnacePatrol),2);
s.items['gf.evac.calls']=1;sync();
assert(!F.available('gf.evac.call',g));
for(let i=0;i<=1320;i++){
 k.escortT=i/60;F.actors(g,s);
 for(const n of g.ironWorkers){
  for(const [dx,dz] of [[0,0],[12,0],[-12,0],[0,-12],[0,12]]){
   const h=floor(n.x+dx,n.z+dz,0,150);
   assert(Math.abs(h-120)<5,'stay on the worker walk at '+[i,n.x,n.z,h]);
  }
 }
}
Object.assign(g.p,{x:-210,z:-2270,y:120});
const enemy=Object.assign(spawn('caster',-1105,-3130),{y:120,furnaceEscortWave:1});
k.escortT=21.9;
assert.equal(target().name,'Worker');
k.remote={escortT:22,escortActive:true};
assert.equal(target().x,enemy.x);
delete k.remote;k.escortT=22;
assert.equal(target().navLabel,'Defeat the attackers');
enemy.hp=0;
assert.equal(target().name,'Worker');
k.escortActive=false;k.escortRetryT=2;
assert.equal(target().navLabel,'Workers regrouping');
assert(!F.available('gf.evac.call',g));
k.escortRetryT=0;
flags['gf.evacuated']=true;sync();
assert.match(F.quest(s,g),/Stand on/);
k.heat=60;k.pedalHeld=true;assert.match(F.quest(s,g),/Defend.*40%/);
Object.assign(g.p,{x:0,z:-5150,y:120});
assert.equal(target(),null);
g.p.z=-4620;
assert.equal(target().navLabel,'Hold the cooling pedal','a distant teammate still sees the way');
k.pedalHeld=false;assert.match(F.quest(s,g),/Return.*40%/);
assert(!F.ready(s));
console.log('Great Furnace access, positions, escort footing, last attacker, retry and cooling passed.');
