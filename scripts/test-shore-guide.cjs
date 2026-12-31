'use strict';
const assert=require('node:assert/strict');
global.window=global;
const shore=require('../public/3d/shipwreck-shore.js');
const pilot=require('../public/3d/pilotage.js');
const siege=require('../public/3d/campaign-siege.js');
require('../public/3d/expeditions.js');
require('../public/3d/party-navigation.js');
const state={flags:{},items:{}},p={hp:100,onGround:true},g={p,storyState:state,zone:5,area:0,time:0};
shore.build({G:g,plat(){},spawn(type,x,z){
 const e={type,x,z,hp:30};g.enemies.push(e);return e;
}});
pilot.install(g);
BFExpedition.install(g);
const target=()=>BFPartyNavigation.target(g);
const check=(id,description)=>{
 assert.equal(shore.objective(state,g),id);
 assert.match(shore.quest(state,g),description);
 assert.equal(target()?.key,'sc.'+id);
};
assert.equal(target().id,'otto');
Object.assign(p,{x:170,z:-300,y:54});
state.flags['sc.met']=true;
assert.match(shore.quest(state,g),/guards/);
assert.match(target().navLabel,/guards/);
for(const e of g.enemies)if(e.shoreLookout)e.dead=true;
check('sail',/sailcloth/);
state.items['sc.sail']=1;
check('fit',/workbench/);
state.flags['sc.installed.sail']=true;
Object.assign(p,{x:300,z:-320,y:62});
check('drain',/drain/);
state.flags['sc.drain']=true;
check('latch',/latch/);
state.flags['sc.latch']=true;
check('rope',/rope/);
state.items['sc.rope']=1;
state.flags['sc.line']=true;
check('refuge',/blue flag/);
assert.match(target().label,/blue flag/);
state.flags['sc.pilot']=true;
check('fit',/workbench/);
state.flags['sc.installed.rope']=true;
check('rudder',/rudder/);

// Follow the same guide as the HUD, allowing for different frame rates.
// Check that it stays off the optional breaker and clears the jump timber.
const simulate=dt=>{
 const s=siege.install(g,false);
 let dives=0;
 const api={party:false,fx(){},dive(){dives++},burst(){}};
 for(const take of [true,false]){
  state.items['sc.rudder']=take?0:1;
  for(let j=0;j<40/dt;j++){
   const end=target(),next=BFExpedition.guide(g,end);
   if(Math.hypot(p.x-end.x,p.z-end.z)<12)break;
   const d=Math.hypot(p.x-next.x,p.z-next.z);
   const a=Math.min(1,dt*193/d);
   for(const k of ['x','z','y'])p[k]+=(next[k]-p[k])*a;
   if(Math.abs(p.z+1880)<76)assert(p.x> -413,'blocked by the jump timber');
   siege.step(g,dt,api);
  }
  assert(Math.hypot(p.x-target().x,p.z-target().z)<12);
 }
 assert.equal(dives,0);
 assert(!s.wave,'dry path should stay out of the current');
 Object.assign(p,{x:-241,z:-576,y:30});
 for(let j=0;j<5/dt;j++)siege.step(g,dt,api);
 assert.equal(dives,1);
};
for(const hz of [30,60,120]){
 Object.assign(p,{x:300,z:-320,y:62});
 simulate(1/hz);
}
// A manual dive can pause a wave before its leading edge arrives.
// Leaving the Sunken Fleet at Otto's must not send the player back in.
const active=siege.install(g,false);
let repeat=0;
const actions={party:false,fx(){},dive(){repeat++},burst(){}};
siege.step(g,1/60,actions);
assert(active.wave&&!active.wave.hit);
siege.finishBreaker(g);
Object.assign(p,{x:-140,z:-424,y:36});
for(let j=0;j<420;j++)siege.step(g,1/60,actions);
assert.equal(repeat,0);
assert(!active.effects.includes(active.wave));
state.flags['sc.installed.rudder']=true;
state.flags['sc.boat.ready']=true;
check('board',/Board/);
console.log('Shipwreck Shore tracker, pilot, guide, jump bypass and optional breaker passed');
