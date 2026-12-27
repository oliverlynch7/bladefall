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
