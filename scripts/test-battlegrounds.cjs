'use strict';
const assert=require('node:assert/strict');
const from3d=name=>require('../public/3d/'+name+'.js');
const field=from3d('field-maneuvers'),plans=from3d('campaign-encounters').plans;
const tactics=from3d('boss-tactics'),brute=from3d('brute-encounter'),marks=from3d('marksman-encounter'),
 fallen=from3d('fallen-encounter'),officers=from3d('frost-officers'),furnace=from3d('furnace-colossus'),
 hydra=from3d('hydra'),marble=from3d('marble-guardian'),king=from3d('final-king');
const unit=(extra={})=>({x:0,y:0,z:0,hp:100,maxHp:100,active:true,r:16,yaw:0,...extra});
const ids=Object.values(plans).flat().map(row=>row[0]);
assert.deepEqual(Object.keys(field.plays).sort(),ids.sort());
assert.equal(Object.keys(field.sides).length,7);
const clear=()=>true,level=()=>0;
for(const name of new Set(Object.values(field.plays))){
 const start=field.beat(name,.1,true,true,1,300,true)||field.beat(name,.1,false,false,1,300,true);
 assert.ok(start&&start.slice(0,2).every(Number.isFinite),name);
 assert.equal(field.beat(name,4,true,false,1,300,true),undefined);
}
const player=unit({z:315});
for(const [id,jobs] of Object.entries(field.sides))for(const [fieldBeat,job] of jobs.entries()){
 const pair=[0,1].map(x=>unit({x:x*95,fieldPair:id+'-4',fieldBeat}));
 const g={enemies:pair,time:0,rooms421:{kind:id}};
 const order=actor=>field.plan(g,actor,player,clear,level);
 assert.ok(pair.some(order),id);
 assert.ok(pair.some(q=>q.combatOrder===job));
 g.time=4;assert.ok(!pair.some(order),'must release to native attacks');
 g.time=4.2;pair[0].hp=36;assert.ok(pair.some(order),'regroup after taking damage');
 g.time=9;assert.ok(!pair.some(order),'only regroup once');
}
{
 const e=unit({encounter:'cliff-hunt',ceKind:'cliff',ceState:'hunt'});
 const g={enemies:[e],time:0};
 assert.ok(field.plan(g,e,player,clear,level));
 for(const flag of ['meleeW','stunT','chargeT','shotW','guardPlanted','encReturning','tauntT','immobile']){
  assert.ok(!field.plan(g,{...e,[flag]:1},player,clear,level),flag);
 }
 assert.ok(!field.plan(g,{...e,ceState:'wind'},player,clear,level));
 assert.ok(!field.plan(g,e,player,()=>false,level));
 assert.ok(!field.plan(g,e,player,clear,()=>-100));
 assert.ok(!field.plan(g,e,{...player,y:120},clear,level));
}
{
 const props=['cart','stone'].map((kind,i)=>({id:kind,kind,x:0,z:125+i*200,w:110,d:75}));
 const e=unit({teleX:0,teleZ:1});
 for(const [bits,hit] of [[0,'cart'],[1,'stone'],[3,'stone']]){
  e.bruteBreaks=bits;assert.equal(brute.chargePreview(e,props).hit,hit);
 }
}
{
 const e=unit({markState:'recover',markClock:0,markTurns:0,yaw:Math.PI});
 marks.step(e,.016,unit({z:-160}),{cover:[],cue(){}});
 assert.equal(e.markState,'aim');assert.ok(e.markExposed>0);assert.ok(!e.markScatter);
 assert.equal(marks.paths.blind.at(-1)[2],140);
 assert.equal(marks.paths.switchback.at(-1)[2],220);
}
{
 const e=unit({fallState:'hunt',fallClock:0,fallTurn:1,fallKind:'thrust'});
 fallen.step(e,.016,unit({z:143}),{speed:110});
 assert.equal(e.fallState,'feint');
 assert.equal(officers.paths.ridge.at(-1)[2],180);
 const caster=unit({x:600,z:-420,y:180});
 assert.ok(tactics.wardLinked(unit({x:-150,z:-100}),caster));
 assert.ok(!tactics.wardLinked(unit({x:300,z:100}),caster));
 assert.ok(tactics.wardLinked(unit({x:300,z:100,y:130}),caster));
}
{
 const slam=x=>{
  const e=unit({fcState:'strike',fcKind:'slam',fcClock:.004,fcX:x,fcZ:80,fcY:0,fcExposed:0,fcValveCd:11});
  furnace.step(e,.03,player,{enemies:[]});return e;
 };
 assert.equal(slam(350).fcValveCd,0);assert.ok(slam(-350).fcExposed>4);
 assert.ok(!slam(0).fcExposed);
}
{
 const enemies=[-550,0,550].map((x,i)=>unit({x,y:120,hydraChain:true,hydraIndex:i}));
 const h={state:'recover',clock:0,seq:0,beat:0,head:0,elapsed:0,revision:0};
 const g={enemies,hydraArena:h};
 hydra.step(g,.02,unit({x:535,y:120}));
 assert.equal(h.head,2);
 Object.assign(h,{state:'recover',seq:1});
 assert.equal(tactics.rule(g,enemies[2],player).label,'JAMMED CHAIN');
 h.y=240;assert.equal(tactics.rule(g,enemies[2],player).label,'PALE JOINT');
}
{
 const e=unit({marbleGuardian:true,mcBeat:1,mcState:'recover',mcClock:0,mcScreens:[0,0,1],mcUsed:[0,0,0],mcExposed:0});
 marble.step(e,.02,unit({z:620}));assert.equal(e.mcKind,'hammer');
 e.mcFractures=1;
 assert.ok(tactics.rule({},e,unit({y:180})).factor>tactics.rule({},e,player).factor);
 const k=unit({akStage:'fight2',akBlades:[{id:4,left:-.06,x:0,z:315,y:0}],_bladeHit:4});
 assert.equal(king.bladeHit(k,player),undefined);
 assert.equal(king.bladeHit(k,player,0).id,4,'guard and player hits are independent');
 assert.equal(king.bladeHit(k,player,4),undefined);
}

// Replay the court approach and the post beside the enlarged ridge on real floors.
{
 const g={p:{}},tiles=[];
 from3d('castle-gates').build({G:g,plat:(x,z,y,w,d)=>tiles.push({x,z,y,w,d}),spawn:()=>unit()});
 const wheel=g.storyObjects.find(q=>q.key==='cg.release');
 for(let i=0;i<=32;i++){
  const t=i/32,x=wheel.x*t,z=-5040+(wheel.z+30+5040)*t;
  assert.ok(tiles.some(q=>Math.abs(q.x-x)+16<=q.w/2&&Math.abs(q.z-z)+16<=q.d/2&&q.y===wheel.y),'unsupported gate approach');
 }
 for(let z=-5760;z>=-5860;z-=5)for(const x of [10,55,90]){
  assert.ok(tiles.some(q=>Math.abs(q.x-x)<=q.w/2&&Math.abs(q.z-z)<=q.d/2+.01&&q.y===280),'missing center of causeway');
 }
 const cave={p:{},walls:[],deco:[],enemies:[]};
 officers.build({G:cave,seg(){},plat(){},spawn(){const e=unit();cave.enemies.push(e);return e}});
 for(const e of cave.enemies)assert.equal(e.y,officers.floor(e.x,e.z,cave.frostOfficers));
 const ridge=cave.frostOfficers;
 const shield=cave.enemies.find(q=>q.frostOfficer==='shield');
 assert.ok(tactics.wardLinked(shield,cave.boss));
 assert.ok(ridge.nodes.some(([x,z,y])=>x===0&&z===-740&&y===160));
}
console.log('Passed',ids.length,'campaign formations, 7 side regions, 8 boss counters.');
