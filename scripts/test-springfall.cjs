const assert=require('node:assert/strict');
const abbey=require('../public/3d/springfall.js'),voyages=require('../public/3d/frontier.js');
const meta={frontier:voyages.restore({drowned:{won:true}})};
const {west,east,lift,ward,wheel}=abbey;
assert(!abbey.unlocked({zoneMax:1}));assert(abbey.unlocked({zoneMax:2}));
assert(abbey.unlocked({zoneDone:{hollow:true}}));assert(!meta.frontier.abbey.water);
let wins=0;
function world(){return {p:{},cam:{},walls:[],segments:[],obstacles:[]}}
const api={bell(){},save(){},tell(){},sound(){},clear:()=>true,burst(){},winAbbey(){wins++},
 spawn:(type,x,z,y,hp,dmg)=>({type,x,z,y,hp,dmg,lunge:0,atkTimer:0})};
let g=world(),r=abbey.build(g,meta,api);
function use(q){Object.assign(g.p,q);const it=abbey.interact(g,api);assert(it);it.act()}
function tick(n){for(let i=0;i<n;i++)abbey.step(g,.025,api)}
use(east);assert(!r.state.water);
use(west);use(east);assert(r.state.water);
use(lift);tick(98);assert(r.raised);assert.equal(g.p.y,128);assert.equal(r.lift.h,128);
assert(g.walls.includes(r.gate));use(ward);assert.equal(r.raiders.length,2);
const soldier=r.raiders[0],patient=r.patients[0];
g.p.x=401;Object.assign(soldier,{x:patient.x,z:patient.z+18});
for(let i=0;i<250&&!patient.rest;i++)abbey.defend(g,soldier,.04,0,api);
assert(patient.rest>0);tick(125);assert.equal(patient.hp,90);assert.equal(patient.rest,0);
assert.equal(patient.x,22);
for(let i=0;i<1220&&!r.state.safe;i++){
 for(const e of r.raiders)e.dead=true;
 Object.assign(g.p,{x:patient.x,z:patient.z});tick(1);
}
assert.equal(r.wave,2);assert(r.state.safe);assert(!g.walls.includes(r.gate));
const e=r.engineer;
assert(abbey.hit(e,{x:e.x,z:e.z+240},40,api)<1);
for(let i=0;i<3;i++)abbey.hit(e,{x:e.x,z:e.z+63},40,api);
assert.equal(e.gear.phase,'slip');assert(abbey.hit(e,wheel,20,api)>1);
g=world();r=abbey.build(g,meta,api);assert.equal(r.raiders.length,0);
use(wheel);tick(26);assert.equal(r.engineer.gear.phase,'slip');
r.engineer.dead=true;tick(81);assert.equal(wins,1);assert(r.state.won);
meta.frontier=voyages.restore(JSON.parse(JSON.stringify(meta.frontier)));
g=world();r=abbey.build(g,meta,api);assert(!r.engineer);assert(!r.running);
assert(r.patients.every(a=>a.z<-1800));assert(meta.frontier.drowned.won);
assert.equal(wins,1);
console.log('Springfall · gate, water, lift, field care, evacuation, two guard breaks, hospice, single award and independent voyages passed.');

// Walk each visible bend without teleporting between interaction sites.
// Keep the original channel and gate impassable. Revisit from an old save.
global.window=global;
require('../public/3d/walk-grades.js');
require('../public/3d/party-navigation.js');
const nav=global.BFPartyNavigation;
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
function walkTo(label){
 for(let i=0;i<1800;i++){
  const it=abbey.interact(g,api);
  if(it?.label===label)return it;
  const q=nav.target(g),p=g.p;
  assert(q,'lost '+label+' at '+p.x+','+p.z);
  const d=distance(p,q),k=Math.min(5,d)/d;
  assert(d>0);
  const x=p.x+(q.x-p.x)*k,z=p.z+(q.z-p.z)*k;
  const contains=o=>Math.abs(o.x-x)<=o.w/2&&Math.abs(o.z-z)<=o.d/2;
  const floor=r.walks.find(contains)||(contains(r.lift)?r.lift:r.streets.find(contains));
  assert(floor,'water at '+x+','+z+' on path to '+label);
  const y=BFWalkGrades.top(floor,x,z);
  assert(Math.abs(y-p.y)<2.2,'step at '+x+','+z);
  assert(!g.walls.some(o=>Math.abs(o.x-x)<o.w/2+13&&Math.abs(o.z-z)<o.d/2+13));
  Object.assign(p,{x,z,y});tick(1);
 }
 assert.fail('missed '+label);
}
const first={frontier:voyages.restore()};
g=world();g.side=true;r=abbey.build(g,first,api);
assert(!r.stairPad);assert(!r.raised);
for(const label of ['Open the west sluice','Turn the east wheel','Ride the mill lift'])walkTo(label).act();
assert(!nav.target(g));tick(95);
assert(r.raised);assert.equal(g.p.y,128);
walkTo('Help Linn move the wounded').act();
Object.assign(g.p,{x:0,z:-966});tick(300);
assert(!r.state.safe&&g.walls.includes(r.gate));
const back=nav.target(g);
assert.equal(back.navLabel,'Rejoin the wounded');assert.equal(back.z,-704);
assert(r.patients.includes(g.goalPos));
Object.assign(g.p,{x:0,z:-704});tick(1);
assert(nav.target(g).x>300,'go east around the channel to recover the patients');
for(const flags of [{water:true},{won:true}]){
 g=world();g.side=true;r=abbey.build(g,{frontier:{abbey:abbey.restore(flags)}},api);
 assert(!r.running&&r.raised);
 assert.equal(r.walks.filter(o=>o.marketSlope).length,15);
 for(const z of [32,84,136])for(let x=-388;x<=-88;x++){
  const deck=r.walks.find(o=>o.marketSlope&&Math.abs(x-o.x)<=10&&Math.abs(z-o.z)<=o.d/2);
  assert(Math.abs(BFWalkGrades.top(deck,x,z)-(x+388)*128/300)<.001);
 }
 walkTo(flags.won?'Ride back to Bellbridge':'Help Linn move the wounded');
 assert.equal(wins,1);
}
console.log('Springfall · switches, stranded patients, roof bends, return ramp and both prior saves passed.');
