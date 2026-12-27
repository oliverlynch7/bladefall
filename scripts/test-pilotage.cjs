const assert=require('node:assert/strict');
const P=require('../public/3d/pilotage.js'),C=require('../public/3d/ship-crossing.js');
const S=require('../public/3d/story-state.js'),book=require('../public/3d/story/shipwreck-shore.json');
let seq=0;
function visit(){
 const g={p:{x:0,y:0,z:0},qs:{},storyState:S.create(),storyObjects:[],obstacles:[],shore:{clock:0},thunder:{}};
 P.install(g);
 const act=key=>{
  const r=S.transact(g.storyState,book,{id:'pilot'+(++seq),type:'world',key});g.storyState=r.state;return r.changed;
 };
 return {g,act};
}
for(const rate of [24,30,60,144]){
 const {g,act}=visit();assert(!act('sc.inner'));assert(!act('sc.refuge'));
 const post=g.storyObjects[0];assert(P.show(g,post));
 let success=[];
 for(const key of ['sc.outer','sc.inner']){
  for(let j=0;j<rate*8;j++){
   if(P.valid(key,g)){success.push(key);assert(act(key));assert(!act(key));break}
   g.shore.clock+=1/rate;
  }
 }
 assert.equal(success.length,2);assert(!act('sc.line'));assert(g.storyState.flags['sc.pilot']);assert(!P.show(g,post));
 const f=visit();assert(f.act('sc.line'));assert(!f.act('sc.outer'));assert(f.act('sc.refuge'));assert(f.g.storyState.flags['sc.pilot']);assert(!f.act('sc.refuge'));
 for(const landing of [1,2]){
  g.qs['sc.landing']=landing;const foes=[];
  P.land(g,(id,x,z)=>{const q={id,x,z};foes.push(q);return q});
  assert.equal(foes.length,landing===1?1:3);
  assert.equal(Math.sign(g.p.x),landing===1?-1:1);
  const b=g.thunder.landing.planks;
  for(let i=1;i<b.length;i++){
   assert(Math.abs(b[i].z-b[i-1].z)<121);
   assert(Math.abs(b[i].x-b[i-1].x)<80);
   assert(Math.abs(b[i].h-b[i-1].h)<=14);
  }
  const s=C.create({epoch:'test',crew:[{id:'a'},{id:'b'}]});
  const cmd=(type,data={},id=s.helm)=>C.command(s,id,{epoch:'test',type,...data});
  cmd('start');
  assert(!cmd('trim',{side:1},'b'));assert(!cmd('trim',{side:8}));assert(!cmd('landing',{landing}));
  assert(cmd('trim',{side:C.gust(s).side}));assert(C.gust(s).matched);
  assert(C.damage(s,100,'wreck'));assert(C.rescue(s));assert(!C.rescue(s));assert(!cmd('refit'));
  for(let j=0;j<rate*5;j++)C.advance(s,1/rate);
  assert.equal(s.skiff,-1);assert(!cmd('refit',{},'b'));assert(cmd('refit'));assert(!cmd('refit'));assert.equal(s.hull,100);
  function sail(){
   for(let j=0;j<rate*50&&C.current(s).kind==='steer';j++){
    if(!C.gust(s).matched)cmd('trim',{side:C.gust(s).side});
    cmd('steer',{value:1,seq:s.tick+20});
    C.advance(s,1/rate);
   }
  }
  sail();assert.equal(s.stage,1);assert(C.clearWave(s,1,0));C.advance(s,.04);assert.equal(s.helm,'b');
  assert(!cmd('landing',{landing},'a'));assert(cmd('landing',{landing}));assert(cmd('ready'));assert(!cmd('landing',{landing:1}));
  assert(cmd('ready',{},'a'));C.advance(s,.04);assert.equal(s.stage,3);
  assert(C.damage(s,100,'reef'));assert(C.rescue(s));
  for(let j=0;j<rate*5;j++)C.advance(s,1/rate);
  assert(cmd('refit'));assert.equal(s.stage,3);assert.equal(s.landing,landing);
  sail();assert(C.clearWave(s,2,0));C.advance(s,.04);sail();
  assert.equal(s.stage,6);assert.equal(s.rescues,2);
  const packet=C.snapshot(s);assert.equal(C.acceptSnapshot(null,packet,s.epoch).landing,landing);
  for(const extra of [{skiff:-2},{trim:9},{pilot:'true'},{landing:3}])assert.equal(C.acceptSnapshot(null,{...packet,...extra},s.epoch),null);
  assert.deepEqual(C.drain(s).filter(e=>e.type==='boarding').map(e=>e.wave),[1,2]);
 }
}
console.log('Both rescue routes, bearings, trim, guest helm, skiff retries, deck counts, landings and snapshots passed.');
