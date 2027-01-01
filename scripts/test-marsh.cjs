const assert=require('node:assert/strict'),M=require('../public/3d/marsh.js');
for(const v of [null,undefined,{saved:'3'},{saved:-2},{saved:2.1}])assert.deepEqual(M.restore(v),{saved:0,won:false});
assert.deepEqual(M.restore({won:true}),{saved:3,won:true});
assert(!M.unlocked({zoneMax:4}));assert(M.unlocked({zoneMax:5}));assert(M.unlocked({zoneDone:{ember:true}}));
for(const fps of [30,60,120]){
 const m={},g={walls:[],obstacles:[],segments:[],cam:{},p:{}};
 let wins=0,saved=0,damage=0;
 const api={knock(){},save(){saved++},winMarsh(){wins++},spawn(type,x,z,y,hp,dmg){return {type,x,z,y,hp,maxHp:hp,dmg}},bell(){},sound(){},growl(){},hurt(d){damage+=d},tell(){},burst(){}};
 const r=M.build(g,m,api),p=g.p,dt=1/fps;
 const use=q=>{Object.assign(p,q);const o=M.interact(g,api);assert(o,JSON.stringify(q));o.act();return o};
 const sail=(line,n)=>{use(M[line][n]);for(let i=0;i<fps*3;i++)M.step(g,dt,api);assert.equal(r.ride,null);assert.equal(p.z,M[line][1-n].z);assert.equal(r[line],1-n)};
 sail('skiff',0);sail('skiff',1);sail('skiff',0);
 use(M.rope[0]);assert.equal(r.ride,null);
 for(const [i,v] of M.islands.entries()){
  const q=r.houses.filter(h=>h.i===i);
  const bits=q.map(h=>Array.from({length:fps*3},(_,i)=>+M.signal(h.pattern,i*dt)).join(''));
  assert.equal(new Set(bits).size,3);
  const hit=h=>use({x:h.x,z:h.z+24,y:0});
  hit(q.find(h=>h.pattern!==v.pattern));assert.equal(r.state.saved,i);
  hit(q.find(h=>h.pattern===v.pattern)).act();assert.equal(r.state.saved,i+1);
  if(i===1){sail('rope',0);sail('rope',1);sail('rope',0)}
 }
 assert.equal(saved,3);
 const e=r.beast;
 Object.assign(p,{x:0,z:-1140});
 for(let i=0;i<4*fps;i++)M.defend(g,e,dt,1,api);
 assert(damage>0);assert.equal(e.choir.broken,0);
 for(const [i,c] of r.chambers.entries()){
  Object.assign(p,c);
  for(let t=0;t<fps*7&&!c.broken;t++){
   M.defend(g,e,dt,1,api);
   if(e.choir.phase==='wind'){p.x=0;p.z=-1104}
  }
  assert(c.broken);assert.equal(e.choir.broken,i+1);
 }
 assert.equal(wins,0);e.dead=true;M.step(g,dt,api);M.step(g,dt,api);assert.equal(wins,1);
 const again=M.build({walls:[],obstacles:[],segments:[],cam:{},p:{}},JSON.parse(JSON.stringify(m)),api);
 assert(!again.beast);assert.equal(again.state.saved,3);
}
console.log('Marsh gates, 3 distinct muted signals, false knocks, duplicate use, two-way crossings, attack lock, three chamber breaks and repeat rescue passed at 30/60/120 Hz.');

// Walk the actual visible bearings through each crossing, including a
// resumed trip. A window's correct location never becomes a navigation pin.
global.BFFrontier=require('../public/3d/frontier.js');
global.window={};require('../public/3d/first-play.js');
const {action}=window.BFFirstPlay;
const make=(saved,won=false)=>{
 const g={walls:[],segments:[],cam:{},p:{}};
 M.build(g,{frontier:{marsh:{saved,won}}},{spawn:()=>({})});return g;
};
const walk=(g,start,until,label)=>{
 Object.assign(g.p,start,{y:0,onGround:true});
 for(let k=0;k<800;k++){
  const p=g.p;
  assert(g.segments.some(q=>Math.abs(p.x-q.x)<=q.w/2&&Math.abs(p.z-q.z)<=q.d/2),'dry footing at '+[p.x,p.z]);
  assert(!g.walls.some(q=>Math.abs(p.x-q.x)<q.w/2+13&&Math.abs(p.z-q.z)<q.d/2+13),'clear path at '+[p.x,p.z]);
  if(until(g))return;
  const t=M.target(g);
  assert(t,'no route to '+label+' at '+[p.x,p.z]);
  const d=Math.hypot(t.x-p.x,t.z-p.z);
  assert(d>0);
  p.x+=(t.x-p.x)*Math.min(1,4/d);p.z+=(t.z-p.z)*Math.min(1,4/d);
 }
 assert.fail('stalled at '+label);
};
const has=pattern=>g=>pattern.test(M.interact(g,{})?.label||'');
for(let saved=0;saved<=3;saved++){
 const g=make(saved);
 walk(g,M.start,has(/^Cross by skiff/),'post skiff');
 if(!saved){
  walk(g,M.skiff[1],g=>g.p.z<=363,'Rushbank');
  walk(g,M.islands[1],g=>g.p.x<=-69,'return across willow');
 }else if(saved===1)walk(g,M.skiff[1],g=>g.p.x>=171,'east bank');
 else{
  walk(g,M.skiff[1],has(/^Cross by rope/),'rope ferry');
  walk(g,{x:571,z:205},has(/^Cross by rope/),'ferry from North window');
  if(saved===2){
   walk(g,M.rope[1],g=>g.p.z<=-483,'Chapel Reach');
   walk(g,M.center,g=>g.p.x>=160,'back from the empty chapel');
  }
  else{
   walk(g,M.rope[1],g=>g.p.z<=-985,'boardwalk from ferry');
   walk(g,{x:246,z:-556},g=>g.p.z<=-985,'boardwalk from Bell');
   assert.equal(M.target(g),null);
  }
 }
 if(saved===3)continue;
 const houses=g.frontier.houses.filter(h=>h.i===saved);
 let echo;
 for(const h of houses){
  Object.assign(g.p,{x:h.x,z:h.z+37});
  assert.equal(M.target(g),null);
  const it=M.interact(g,{tell:(line,name,current)=>echo=current});
  assert.equal(action(it),'Knock • '+M.patterns[h.pattern]);
  if(h.pattern!==M.islands[saved].pattern){it.act();assert(echo(g))}
 }
 const matched=houses.find(h=>h.pattern===M.islands[saved].pattern);
 Object.assign(g.p,{x:matched.x,z:matched.z+38});
 M.interact(g,{tell(){},save(){},bell(){},spawn:()=>({})}).act();
 assert(!echo(g));assert.equal(g.frontier.state.saved,saved+1);
}
const done=make(3,true);
walk(done,{x:204,z:-1250},has(/^Deliver/),'chapel exit');
walk(done,M.rope[0],has(/^Return by skiff/),'skiff home');
walk(done,M.start,has(/^Return to Bellbridge/),'mail landing');
for(let broken=0;broken<=3;broken++){
 assert.equal(/exposed/i.test(M.cue({choir:{phase:'reel',broken}}).text),broken===3);
 assert.match(M.cue({choir:{phase:'wind',broken}}).text,/Step aside/);
}
const fs=require('node:fs'),vm=require('node:vm');
const entry=fs.readFileSync(require.resolve('../public/3d/index.html'),'utf8');
const script=new vm.Script(entry.slice(entry.indexOf('function foeName('),entry.indexOf('function foeHit('))+';foeName(e)');
for(const label of ['THE FALSE CHOIR','ORREN · SIEGE ENGINEER','ADMIRAL VOSS','CAPTAIN SABLE']){
 const ctx={G:{frontier:{}},e:{boss:true,label},curZone:()=>({boss:{name:'Chapter boss'}})};
 assert.equal(script.runInNewContext(ctx),label);
 ctx.G.frontier=null;assert.equal(script.runInNewContext(ctx),'Chapter boss');
}
console.log('Marsh walking lines, local captions, aim cues, exits and side boss names passed.');
