const assert=require('node:assert/strict');
const road=require('../public/3d/road-legacy.js');
require('../public/3d/expeditions.js');
const e=globalThis.BFExpedition;
assert.equal(e.maps.length,16);
for(const m of [{},{zoneDone:{storm:true}},{zoneMax:7},{ngPlus:0}])assert.equal(e.cleared(m),false);
for(const m of [{beatNormal:true},{beatHardcore:true},{beatHitless:true},{ngPlus:1},{zoneDone:{castle:true}}])assert.equal(e.cleared(m),true);
assert.equal(road.read({}).crowns,0);
assert.equal(road.read({}).reef,false);
for(const crowns of [0,1,2,128,255]){
 const after=road.read(JSON.parse(JSON.stringify(road.read({crowns,reef:true,choices:[2,1,1]}))));
 assert.equal(after.crowns,crowns);
 assert.equal(after.reef,true);
 assert.deepEqual(after.choices,[2,1,1])
}
const g={zone:0,area:0,p:{hp:100},time:0,obstacles:[],enemies:[],storyState:{flags:{}}};
e.install(g);
const r=g.expedition,q=r.rides[0],p=g.p;
assert.equal(g.startPos.y,136);
Object.assign(p,q.a,{onGround:true});
let notice='';
const api={notice:t=>notice=t,chime:()=>{}};
e.interact(g,api).act();
assert.equal(notice,'Mechanism locked');
assert.ok(!r.active);
g.storyState.flags[q.flag]=true;
g.enemies.push({...q.a,hp:2,active:true});
e.interact(g,api).act();
assert.equal(notice,'Under attack');
g.enemies.pop();e.interact(g,api).act();
assert.ok(r.active);
assert.equal(e.guide(g,q.b),null);
for(let k=0;k<300&&r.active;k++)e.rideStep(g,1/60);
assert.equal(r.active,null);
assert.deepEqual(g.lastSafe,q.b);
assert.equal(p.onGround,true);
g.enemies=[];
assert.ok(!e.valid(g));
assert.equal(e.interact(g,api),undefined);
// Avalanche has a warning, a single damage window and a cooldown.
let hits=0;api.hit=()=>hits++;
Object.assign(g,{p:{x:1040,y:535,z:-3260,onGround:true},time:1});
g.expedition={i:6,scene:g.enemies,at:0,announced:true,slide:{time:0,phase:'quiet'}};
for(let j=0;j<425;j++){e.tick(g,1/60,api);g.time+=1/60;if(j<144)assert.equal(hits,0)}
assert.equal(hits,1);
assert.equal(g.expedition.slide.phase,'quiet');
console.log('Expeditions passed');
