const assert=require('node:assert/strict');
const S=require('../public/3d/story-state.js');
const K=require('../public/3d/shift-change.js'),C=require('../public/3d/furnace-colossus.js');
const halls=require('../public/3d/story/iron-halls.json'),works=require('../public/3d/story/great-furnace.json');
let seq=0;
function visit(area){
 const g={area,storyState:S.create(),storyObjects:[],enemies:[],obstacles:[],p:{x:0,z:0,y:0,hp:100}};
 K.install(g);
 function act(key){
  const res=S.transact(g.storyState,area?works:halls,{type:'world',key,id:'shift'+(++seq)});
  g.storyState=res.state;return res.changed;
 }
 const a={party:[g.p],host:true,whistle(){},burst(){},finish:act,spawn(type,x,z){const e={type,x,z,hp:50};g.enemies.push(e);return e}};
 return {g,k:g.shift,act,a,tick:dt=>K.tick(g,dt,a)};
}
for(const rate of [24,30,60,144]){
 for(const order of ['slip','siding','late','rush']){
  const {g,k,act,tick}=visit(0);
  assert(!act('ih.slip'));assert(!K.show(g,g.storyObjects[0]));
  const train=K.track({}, {...k,age:1});
  g.storyState.flags['ih.workers.safe']=true;tick(.01);
  assert.equal(g.obstacles.length,10);assert(K.show(g,g.storyObjects[0]));
  assert(K.track(g.storyState.flags,{...k,age:1})<train);
  if(order!=='rush'){
   assert(act(order==='siding'?'ih.siding':'ih.slip'));
   assert(!act('ih.siding'));assert(!K.show(g,g.storyObjects[0]));
  }
  for(let i=0;i<rate*(order==='late'?11:3);i++)tick(1/rate);
  if(order==='siding')assert.equal(K.track(g.storyState.flags,k),-1165);
  Object.assign(g.p,{x:-1630,z:-1880,y:160});tick(.01);tick(.01);
  if(order==='late'||order==='rush'){
   assert.equal(g.enemies.length,3);assert(g.storyState.flags['ih.muster']);
   for(const e of g.enemies)e.hp=0;
   tick(.01);
  }else assert.equal(g.enemies.length,0);
  assert(g.storyState.flags['ih.passed']);
 }
 for(const key of ['gf.horn','gf.reverse',null]){
  const {g,k,act,tick,a}=visit(1);
  assert(!act('fc.bucket'));assert(!act('gf.horn'));
  Object.assign(g.storyState.flags,{'gf.route':true,'gf.cool.open':true,'gf.writings':true,'gf.evacuated':true});
  Object.assign(g.p,{x:0,z:-6300,y:260});
  a.host=false;tick(.1);assert(!g.storyState.flags['gf.counter']);
  a.host=true;tick(.1);assert(g.storyState.flags['gf.counter']);
  if(key){assert(act(key));assert(!act('gf.reverse'));assert(!act('gf.horn'))}
  g.p.z=-200;tick(.3);assert.equal(k.t,0);
  g.p.z=-6300;
  let peak=0;
  for(let i=0;i<rate*19;i++){
   tick(1/rate);
   const alive=g.enemies.filter(e=>!e.dead&&e.hp);
   peak=Math.max(peak,alive.length);
   if(i%rate===0&&i>=4*rate)for(const e of alive)e.dead=true;
   if(i<rate*17)assert(!g.storyState.flags['gf.junction']);
  }
  assert(peak<=4);assert.equal(k.t,18);
  assert.equal(k.waves,key==='gf.horn'?1:3);
  if(key==='gf.reverse')assert.equal(g.enemies[0].shove,1);
  assert(g.storyState.flags['gf.gantry']);assert(act('fc.bucket'));assert(!act('fc.bucket'));
  g.colossusArena={};C.rig(g);
  const e=g.boss={fcBeat:0,fcSeq:0,fcValveCd:0,fcExposed:0,fcState:'recover',fcClock:4,x:0,z:0,yaw:0,hp:50,maxHp:50};
  const d=g.colossusArena.deck[0];
  Object.assign(g.p,{x:d.x,z:d.z,y:d.h,onGround:true});
  assert(C.available(g,'fc.bucket'));C.pour(e,g.storyState);
  for(let i=0;i<1.5*rate;i++){C.step(e,1/rate,g.p,{enemies:[]});C.flex(g)}
  assert(e.fcHot>7);assert(e.fcSplit);assert(d.h<20);assert.equal(g.p.y,d.h);assert(!C.available(g,'fc.bucket'));
  C.pour(e,g.storyState);assert(e.fcPour<1.2);
  const replica=visit(1).g;K.apply(replica,K.wire(g));assert.deepEqual(K.wire(replica),K.wire(g));
 }
}
console.log('Shift change, direct fight, horn and belt, host authority, slag joint and gantry carrier passed.');
