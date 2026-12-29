// Exercise the shipped lesson controller with a minimal DOM and a simulated clock.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

let panel;
function element() {
  const nodes = new Map();
  return {
    dataset: {}, append() {}, remove() {}, replaceChildren() {}, setAttribute() {},
    querySelector(key) {
      if (!nodes.has(key)) nodes.set(key, element());
      return nodes.get(key);
    },
  };
}
const document = { createElement:element, head:element(), body:{append(node){panel=node}} };
const window = { __BF3:{meta:{}}, innerWidth:1280, matchMedia:()=>({matches:false}) };
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../public/3d/guided-tutorial.js'),'utf8'), {window, document});
const guide = window.BFGuidedTutorial;
const p = { x:-1235, z:800, hp:100, maxHp:100, weapon:{cls:'melee'} };
const guard = {x:-82,z:551,active:true,hp:50,maxHp:50};
const rescue = {father:{x:-1049,z:826},guards:[guard],step:0};
const g = {p,rescue,enemies:[guard]};
let world=g, items=0, defend=false;
const api = {hint:key=>key, itemCount:()=>items, stance:()=>defend, hasSkill:()=>true};
function expect(id, dt=.25, input={}, mode='play') {
  assert.equal(guide.tick(world,mode,dt,input,api),false);
  assert.equal(guide.state?.id??null,id);
}
guide.start(g);
expect('move');
expect('move',60,{attack:true});
assert.match(panel.querySelector('.hintWords').textContent,/beam/);
g.camYaw=-Math.PI/2;
api.aimView=()=>false;
expect('move',5);
api.aimView=()=>true;
expect('move');
expect('move',2);
expect('camera',.6);
g.camYaw=Math.PI/2;
expect('move');
p.x=-1139;
expect('interact');
expect('interact',30);
assert.match(guide.rescueClue(g),/gold prompt/);
expect('interact',1,{},'journal');
assert.ok(panel.hidden);
api.hint=k=>k==='interact'?'P / E':k;
expect('interact');
assert.equal(panel.querySelector('.hintKeys').dataset.labels,'P');
p.x=-1200;
expect('move');
p.x=-1110;
expect('interact');
rescue.freed=true;
expect('escape');
g._siege={cue:{lesson:'escape',msg:'Follow Thomas around the burning rafters.'}};
expect('escape');
assert.match(panel.querySelector('.hintWords').textContent,/rafters/);
assert.ok(panel.querySelector('.hintKeys').dataset.labels.includes('up'));
g._siege.cue=null;
expect('escape');
assert.doesNotMatch(panel.querySelector('.hintWords').textContent,/rafters/);
p.x=-400;
expect('attack',1,{attack:true});
expect('attack',30);
guard.hp-=10;
expect('dodge');
expect(null,.25,{dodgeEdge:true});
defend=true;
expect('guard');
p.weaponGuard=true;
expect(null);
guard.dead=true;
expect('regroup');
rescue.escaped=true;
p.hp=80;
expect('vitals');
expect('tracking',11);
items=1;
expect('gear');
guard.dead=false;
p.x=-80;
p.z=570;
expect('skills');
p.skillCd=[2];
expect(null);
guard.dead=true;
expect('gear');
expect('tracking',11);
expect(null,11);
assert.ok(panel.hidden);

// Experienced players can dodge and use a skill before being prompted.
rescue.escaped=false;
guard.dead=false;
guide.start(g);
expect(null,1,{dodgeEdge:true});
rescue.escaped=true;
p.hp=100;
expect(null);
guide.stop();
window.__BF3.meta.tutOff=true;
guide.start(g);
expect(null);
window.__BF3.meta.tutOff=false;
world={hub:true,p:{x:0,z:30},departure:{zi:1},homecoming:{elapsed:1}};
let finished=0;
guide.start(world,'way',()=>{},()=>finished++);
expect(null);
world.homecoming.cut=true;
expect('welcome');
assert.match(panel.querySelector('.hintWords').textContent,/west.*Hollow Canyon/);
expect('way',11);
expect(null,11);
expect(null,22);
assert.equal(finished,1);
world={trial:true,p:{x:1,z:2}};
guide.start(world);
expect('move');
assert.ok(world._tutorialSafe);
world.trialCompleted=true;
expect(null);
assert.equal(world._tutorialSafe,false);
console.log('Rescue, contextual hints, hub and trial checks passed');
