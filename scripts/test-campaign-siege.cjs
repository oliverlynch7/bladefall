'use strict';
const assert=require('node:assert/strict');
const S=require('../public/3d/campaign-siege.js'),F=require('../public/3d/field-focus.js');
const C=require('../public/3d/campaign-encounters.js');
const actor=(x,z,y=0,job)=>({x,z,y,h:42,r:17,vx:0,vz:0,hp:100,maxHp:100,onGround:true,active:true,encounter:job&&'test',encJob:job,swingId:0});
function scene(i,p,enemies=[],party=false){
 const g={p,enemies,area:i%2,zone:i>>1,expedition:{scene:enemies,i},storyState:{flags:{}}};
 const s=S.install(g,party),hits=[],calls=[];
 const k={party,floor:(x,z,r,y)=>y-43,clear:()=>true,fx(){},tag(){},hit:(n,q,name)=>hits.push(name),burst(){},mana(){},dive:()=>calls.push('dive')};
 const run=(seconds=.025)=>{for(let j=0;j<Math.round(seconds*40);j++)S.step(g,.025,k)};
 return {g,s,p,run,hits,calls};
}
let w=scene(0,actor(-956,800,132));w.g.rescue={freed:true};w.run();assert(w.s.roof);
Object.assign(w.p,{x:88,z:-1160,y:0});w.run(9);assert.equal(w.hits.length,1);assert.equal(w.s.effects.length,0);
w=scene(1,actor(-410,-1020));w.run();const scout=actor(-440,-1260,0,'runner');
assert(S.hidden(w.g,scout,w.p));w.p.swingId++;w.run();assert(!S.hidden(w.g,scout,w.p));
assert.equal(S.strike(w.g,scout,w.p,()=>{}),1.65);assert.equal(S.strike(w.g,scout,w.p,()=>{}),1);
w.p.z=-2485;w.run();assert.equal(S.actors(w.g).length,1);assert.equal(w.g.enemies.length,0);
w.run(5);assert.equal(S.actors(w.g).length,0);
function hunt(blocker,dodge){
 const w=scene(2,actor(-997,-900));w.s.props=blocker?[{kind:'crag',x:-997,z:-1030,y:0}]:[];
 w.run(1.3);assert.equal(w.s.archer.aim.x,-997);
 if(dodge)w.p.x+=135;
 w.run(2);return w.hits.length;
}
assert.equal(hunt(false,false),1);assert.equal(hunt(true,false),0);assert.equal(hunt(false,true),0);
const archerGuard=actor(-1087,-1790,0,'guard');
w=scene(3,actor(-1110,-1740),[archerGuard]);w.run(3);assert(archerGuard.stunT>1);assert.equal(w.hits.length,0);
for(const [i,x,z,y]of [[4,548,-1070,150],[5,-1070,-2050,180],[9,-1000,-3470,120]]){
 const e=actor(x+50,z,y,'guard');w=scene(i,actor(x,z,y),[e]);w.p.swingId++;w.run(1);assert(e.stunT>0);assert(w.s.props[0].spent);
 assert.equal(S.strike(w.g,e,w.p,()=>{}),1.45);assert.equal(S.strike(w.g,e,w.p,()=>{}),1);
}
// Signal Crown gives time to read the wind before it pushes. The
// safe pocket includes the sign and all six jumping shelves stay clear.
w=scene(6,actor(176,-4520,740));w.run(1);assert(!w.s.dx);
assert(w.s.effects.some(f=>f.kind==='gale'));
w.run(.3);assert(w.s.dx<0);const x=w.p.x;
S.drift(w.g,.05,()=>-Infinity);assert.equal(w.p.x,x);S.drift(w.g,.05,()=>740);assert(w.p.x<x);
w.p.x=-50;w.run();assert(!w.s.dx);
for(const [x,z,y] of [[0,-4570,740],[0,-4770,740],[110,-4880,775],[245,-4990,810]]){
 Object.assign(w.p,{x,z,y});w.run();assert(!w.s.dx);
}
w=scene(6,actor(282,-4580,740));w.g.storyState.flags['ff.stay.ridge']=true;w.run(2);
assert(!w.s.dx&&!w.s.cue&&!w.s.effects.some(f=>f.kind==='gale'));
w=scene(6,actor(282,-4580,740));w.g.storyState.flags['ff.stay.camp']=true;w.run(2);
assert(w.s.dx<0);w.run(7);assert.equal(w.s.dx,0);
w=scene(7,actor(110,-1430,240));w.run(1);w.p.onGround=false;w.run(1);assert(!w.hits.length);
w=scene(7,actor(110,-1430,240));w.run(2);assert.equal(w.hits.length,1);
w=scene(8,actor(-80,-1540,100));w.run(7.9);assert.equal(w.hits.length,1);
for(const avoid of [true,false]){
 w=scene(10,actor(-250,-560,30));w.g.expedition.dive={};w.run(2);if(avoid)w.p.y+=72;
 w.run(1);w.p.y=30;w.run(4);assert.equal(w.calls.length,avoid?0:1);
}
const soldier=actor(586,-1630,338,'guard');w=scene(11,actor(586,-1630,338),[soldier]);w.run(1);w.p.x+=130;w.run(1);assert(!w.hits.length);assert(soldier.stunT);
const priest=actor(1130,-2180,350,'caster');w=scene(12,actor(1090,-2060,350),[priest]);w.run();
const shot={...actor(1080,-2060,350),src:priest,life:3};assert(S.intercept(w.g,shot,()=>{}));assert(priest.stunT);assert(!shot.life);
priest.ceKind='palace_cross';assert(S.reflect(w.g,priest));w.p.x-=198;assert(!S.reflect(w.g,priest));
const mage=actor(190,-2790,300,'caster');w=scene(13,actor(105,-2835,300),[mage]);w.run(.3);
assert(w.s.pages);w.p.swingId++;w.run();assert(!w.s.pages&&mage.stunT);
w=scene(14,actor(-1350,-1800,140));w.run();assert(S.hidden(w.g,actor(-1100,-2230,150,'guard'),w.p));
w.p.x=w.s.eyeX;w.run();assert(w.s.seen);assert(!w.g.storyState.flags['cg.alarm']);
const upper=actor(250,-940,1500,'guard'),lower=actor(250,-940,500,'guard');
w=scene(15,actor(250,-940,500),[upper,lower]);w.run(2.6);assert(lower.stunT&&!upper.stunT);
assert.equal(w.s.actors.length,1);w.run(6);assert.equal(w.s.actors.length,0);
for(const e of [upper,lower])e.type='siegeknight';
C.install(w.g);assert.equal(upper.encounter,'upper-bars');assert.equal(lower.encounter,'lower-bars');
for(const stopped of [true,false]){
 const a=actor(55,0,0,'runner'),b=actor(245,0,0,'guard');a.hp=57;b.active=false;b.dropT=1;
 w=scene(4,actor(0,0),[a,b],true);w.run(.3);assert(a._relay);assert.equal(w.s.props.length,0);
 if(stopped)a.hp--;else a.x=198;
 w.run(.3);assert.equal(b.active,!stopped);assert.equal(w.g.enemies.length,2);
 assert(!a._relay);assert(stopped?b._siegeOpen:b._rally);
}
const g=scene(5,actor(0,0),[actor(100,0,200,'guard')]).g;
F.update(g,.1);assert(!F.busy(g));g.enemies[0].y=0;F.update(g,.1);assert(F.busy(g));
g.enemies[0].dead=true;F.update(g,1);assert(F.busy(g));F.update(g,.6);assert(!F.busy(g));
g.p.onGround=false;assert(F.choice(g));g.p.onGround=true;g.lootCard={};assert(F.busy(g));
g.lootCard=null;g.projectiles=[{x:20,z:10,y:8,owner:'enemy',life:1}];F.update(g,.1);assert(F.busy(g));
console.log('Passed: 16 field scenes, pursuit and pinning, reserve interrupt, story protection, floor separation, choice priority');
