const assert=require('node:assert/strict'),K=require('../public/3d/final-king.js'),E=require('../public/3d/story-state.js'),book=require('../public/3d/story/final-king.json');
let e={finalKing:true,akBaseHP:1000};K.startFight(e,1);const p={x:0,z:100,y:0,hp:100,r:16};for(let i=0;i<61;i++)K.step(e,.05,p);assert.equal(e.akState,'wind');assert(!K.inAttack(e,p));const target=[e.akX,e.akZ];K.step(e,.05,{...p,x:1000});assert.deepEqual([e.akX,e.akZ],target);while(e.akState==='wind')K.step(e,.05,p);assert(K.inAttack(e,p));assert(!K.inAttack(e,{...p,x:900,z:900}));
e.akKind='burst';e.akX=0;e.akZ=100;e.akY=0;assert(K.inAttack(e,p));assert(!K.inAttack(e,{...p,x:250}));e.akKind='wave';assert(K.inAttack(e,p));assert(!K.inAttack(e,{...p,y:100}));e.x=-430;e.z=-700;e.akKind='line';e.akDX=0;e.akDZ=1;assert(!K.inAttack(e,{...p,x:-430,z:100}));assert(K.inAttack(e,{...p,x:-430,z:-400}));
K.lethal(e);assert.equal(e.akStage,'recognition');assert.equal(e.hp,1);K.startFight(e,2);assert.equal(e.maxHp,1150);let summoned=0;for(let i=0;i<4000;i++)K.step(e,.05,p,{adds:0,summon:()=>summoned++});assert.equal(summoned,1);K.lethal(e);assert.equal(e.akStage,'collapse');assert(e.untargetable);
let c=K.newCharge(),seq=0;assert(!K.command(c,'guest',{type:'start',seq:1},['host','guest']));assert(K.command(c,'host',{type:'start',seq:++seq},['host']));for(let i=0;i<60;i++){K.chargeStep(c,.07);assert(K.command(c,'host',{type:'press',seq:++seq},['host']));assert(!K.command(c,'host',{type:'press',seq:seq},['host']));}assert.equal(c.state,'won');c=K.newCharge();seq=0;for(let i=0;i<5;i++){K.command(c,'host',{type:'start',seq:++seq},['host']);K.chargeStep(c,10);if(i<4)assert(!K.command(c,'host',{type:'skip',seq:++seq},['host']));}assert.equal(c.failures,5);assert(K.command(c,'host',{type:'skip',seq:++seq},['host']));assert.equal(c.state,'won');
let s=E.create(),n=0;for(const [npc,start,count,flag]of [['abyss_king','ak.king.offer',2,'start'],['abyss_king','ak.king.recognize',2,'plunge'],['ian','ak.ian.welcome',6,'charge'],['ian','ak.ian.restored',2,'home']]){s.cursors[npc]={node:start};s=E.transact(s,book,{id:''+ ++n,type:'open',npc}).state;for(let i=0;i<count;i++){const r=E.transact(s,book,{id:''+ ++n,type:'choose',line:s.conversation.node,choice:'next'});assert(r.changed);s=r.state;}assert(s.flags['ak.'+flag]);s=E.transact(s,book,{id:''+ ++n,type:'close'}).state;}
for(const line of Object.values(book.nodes)){assert(book.npcs[line.voice.speaker]);for(const choice of line.choices)assert(book.nodes[choice.next]);}
// A sweep should close the gap first, then stay committed if its target circles away.
const distantKing={finalKing:true,akBaseHP:1000,yaw:0};
K.startFight(distantKing,1);
distantKing.akClock=0;
const distantPlayer={...p,z:400};
K.step(distantKing,.05,distantPlayer);
assert.equal(distantKing.akState,'approach','the King cannot start a sweep outside its reach');
assert(distantKing.z>-450,'the King walks toward a distant player before sweeping');
for(let i=0;i<120&&distantKing.akState==='approach';i++)K.step(distantKing,.05,distantPlayer);
assert.equal(distantKing.akState,'wind');
assert.equal(distantKing.akKind,'sweep');
assert(Math.hypot(distantPlayer.x-distantKing.x,distantPlayer.z-distantKing.z)<365+distantPlayer.r);
const committed={x:distantKing.x,z:distantKing.z,dx:distantKing.akDX,dz:distantKing.akDZ};
const behind={...p,x:distantKing.x,z:distantKing.z-150};
for(let i=0;i<35&&distantKing.akState==='wind';i++)K.step(distantKing,.05,behind);
assert.equal(distantKing.akState,'strike');
assert.deepEqual({x:distantKing.x,z:distantKing.z,dx:distantKing.akDX,dz:distantKing.akDZ},committed);
assert(!K.inAttack(distantKing,behind));
const coveredKing={...distantKing,x:430,z:-330,akBeat:0,akState:'approach',akClock:0};
const coveredPlayer={...p,x:430,z:200};
for(let i=0;i<50&&coveredKing.akState==='approach';i++)K.step(coveredKing,.05,coveredPlayer);
assert.equal(coveredKing.akState,'wind','the King attacks if a pillar stops his approach');
assert.equal(coveredKing.akKind,'line');
for(let i=0;i<40&&coveredKing.akState==='wind';i++)K.step(coveredKing,.05,coveredPlayer);
assert.equal(coveredKing.akState,'strike');
assert(!K.inAttack(coveredKing,coveredPlayer));
assert(K.environmentalCounter(coveredKing,[coveredPlayer]),'the pillar counter also works on the alternate beam');
console.log('Final King: sweep reach, locked telegraphs, safe regions/height/cover, two lethal gates, finite summons, validated charge/retry/fifth-failure skip and complete voice/story graph passed.');

// Half-corrupted from the first line. The Gate absorbs the whole model
// between the two fights, even when he starts across the hall or on stairs.
for(const [x,y,z] of [[-812,130,210],[0,0,-450],[521,0,-1081]]){
 const k={finalKing:true,akBaseHP:1000,yaw:1};
 K.startFight(k,1);Object.assign(k,{x,y,z});K.lethal(k);K.beginPlunge(k);
 assert.equal(k.akStage,'plunge');
 for(let i=0;i<=150;i++){
  k.akClock=5-i/30;
  K.plungePose(k);
  if(!i)assert.deepEqual([k.x,k.y,k.z],[x,y,z]);
  if(i===75){assert(k.z<-1500);assert(k.y>250);assert.equal(k.x,0)}
  assert.equal(k.phase,1);assert(!K.combat(k));assert(k.untargetable);
  const copy=K.snapshot(k);K.plungePose(copy);
  assert.deepEqual([copy.x,copy.y,copy.z,copy.yaw],[k.x,k.y,k.z,k.yaw]);
  for(const still of [false,true]){
   const cam=K.gateCamera(copy,.64,still);
   assert([...cam.look,...cam.from,cam.fov].every(Number.isFinite))
  }
 }
 assert.deepEqual([k.x,k.y,k.z],[0,0,-450]);
 K.startFight(k,2);assert.equal(k.akStage,'fight2');assert(k.maxHp>1000);assert(!K.gateCamera(k,1));
 K.lethal(k);K.beginPlunge(k);assert.equal(k.akStage,'collapse')
}

// A retired boss must never send the party Below during Ian's story.
{
 const window={BFFinalKing:K};
 require('node:vm').runInNewContext(require('node:fs').readFileSync(require.resolve('../public/3d/party-navigation.js'),'utf8'),{window});
 const k={finalKing:true,x:0,z:-450,y:0,phase:1};
 const room={area:-1,zone:7,p,kingFinal:{},boss:k};
 for(const stage of ['intro','recognition','plunge','collapse','ian','charge','cut','restored','home']){
  k.akStage=stage;
  assert.equal(window.BFPartyNavigation.target(room),null,stage);
  const speaker=K.dialogue(k);
  if(['intro','recognition','ian','restored'].includes(stage)){
   assert.equal(speaker.npc,['ian','restored'].includes(stage)?'ian':'abyss_king');
   assert.equal(K.objective(k),speaker.action);
   assert(book.nodes[speaker.line]);
  }else assert.equal(speaker,null);
 }
 for(const phase of [1,2]){
  Object.assign(k,{akStage:'fight'+phase,phase});
  assert.equal(window.BFPartyNavigation.target(room),k);
  assert.equal(K.dialogue(k),null);
  assert.equal(K.title(k),phase===1?'The Abyss King':'The Abyss King, Awakened');
  assert.match(K.objective(k),phase===1?/half-infused/:/fully infused/);
 }
 assert.equal(K.dialogue({akStage:'intro'}),null);
}
