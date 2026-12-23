import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import * as T from '../public/3d/three.module.js';
import {hydraAttackPose} from '../public/3d/hydra-attack-motion.js';
const req=createRequire(import.meta.url),get=x=>req('../public/3d/'+x+'.js');
const F=get('fieldcraft'),D=get('deeds'),B=get('brute-encounter'),Tactics=get('boss-tactics'),M=get('marksman-encounter'),H=get('hydra'),O=get('frost-officers'),C=get('furnace-colossus');
const hero=()=>({x:0,y:0,z:100,hp:100,onGround:true,yaw:0,vx:100,vz:112,weapon:{cls:'melee',rarity:'legendary'}});
const foe=o=>({x:0,y:0,z:0,hp:1000,maxHp:1000,h:60,r:12,yaw:0,active:true,...o});
const all=Object.keys(D.quests);
assert.deepEqual(Object.keys(F.styles).sort(),all.sort());assert.equal(all.length,17);
let poses=0;
for(const id of all){
 const p=hero(),wrap=new T.Group(),g={p,time:1};
 for(const name of ['Body','UpperLegR','LowerLegR','UpperLegL','LowerLegL']){const b=new T.Bone();b.name=name;wrap.add(b)}
 for(let k=0;k<80;k++){
  wrap.rotation.set(0,p.yaw,0);wrap.position.set(0,0,0);
  p.dodgeTimer=k<14?(14-k)/64:0;p.onGround=k<16||k>=52;p.vy=k*9-340;
  F.pose(wrap,p,id,1/60,g,false);poses++;
  for(const b of [wrap,...wrap.children])assert(b.quaternion.toArray().every(Number.isFinite));
  F.release(wrap);for(const b of wrap.children)assert.equal(b.quaternion.w,1,'no leg drift');
 }
 const m={classId:id,fieldBook:D.read()};
 for(let k=0;k<23;k++)D.earn(g,m,D.quests[id][2]);
 for(let k=0;k<3;k++)D.earn(g,m,'kill');D.earn(g,m,'clear');
 assert(D.read(JSON.parse(JSON.stringify(m.fieldBook))).paths[id].cleared);
 D.earn({...g,trial:true},m,'clear');
}
{
 const p=hero(),g={p,time:0},e=foe({ceState:'wind'}),m={classId:'warrior'};
 assert.equal(F.plan(g,e,p),undefined);
 F.contact(g,e,p,true,25,m,true);assert.equal(g._impactHold,undefined);
 g.time+=.25;F.contact(g,e,p,true,25,m,false);assert(g._impactHold>0&&g._impactHold<.04);
 const motion=hero();motion.vz=0;F.drive(motion,-1,0,.016,'ninja');assert(motion.vx<85);
 const archer=foe({kind:'caster',mid:3});g.time=.5;
 assert.equal(F.plan(g,archer,p,(x,z)=>x>0?24:-1000).kind,'high ground');assert(archer._order.goal.x>0);
 const wolf=foe({type:'dustjackal',mid:2}),leader=foe({type:'dustjackal',mid:1,windT:.55});g.enemies=[wolf,leader];p.z=240;
 assert.equal(F.plan(g,wolf,p).kind,'circle');
 const shield=foe({role:'shielder',mid:6}),mage=foe({kind:'caster',mid:7,z:-90});
 g.enemies=[shield,mage];assert.equal(F.plan(g,shield,p).kind,'screen');
 g._brittle=[{x:0,y:0,z:270}];g.projectiles=[];p.atkTimer=.3;F.fieldStep(g,true,()=>true);assert(g._brittle[0].broken);
 for(let n=1;n<=4;n++){
  const r=D.prepare(g,m,e);assert.equal(r.ready,n===4);D.confirm(g,m,e,r,{cap:120,text(){}});g.time+=.2;
 }
 assert.equal(p.hp,102);assert(g._flare);
 const spell=hero();spell.weapon.sch='mag';g.p=spell;let mana=0;
 for(let n=0;n<4;n++){const r=D.prepare(g,m,e);D.confirm(g,m,e,r,{cap:120,text(){},mana:(_,v)=>mana+=v});g.time+=.2}
 assert.equal(mana,5);assert(!D.prepare({...g,arena:true},m,e));
 const disabled={classId:'mage'};D.earn({...g,trial:true},disabled,'far');assert.equal(disabled.fieldBook,undefined);
 D.kill(g,m,foe({_gilded:true}),()=>{});assert.equal(m.cosmetics['trail:sunmote'],1);
 D.record(g,m,{rarity:'legendary',name:'Branch'});D.record(g,m,{rarity:'legendary',name:'Branch'});assert.equal(m.fieldBook.relics.length,1);
}
for(const fps of [24,30,60,120]){
 const p=hero(),e=foe({bruteOrchard:true,bruteClock:1.05,bruteState:'charge',bruteTurns:1,teleX:0,teleZ:1,bruteWaves:0});
 const env={props:[{kind:'cart',x:0,z:90,w:150,d:80}],impact(){},tell(){},handlers(){},slam(){}};
 for(let i=0;i<fps*2&&e.bruteState==='charge';i++)B.step(e,1/fps,p,env);
 assert(e.bruteClub&&e.bruteBreaks===1);assert.equal(Tactics.damage({},e,p,1e4),380);
 const back={...p,z:e.z-120};
 assert.equal(Tactics.damage({},e,back,18),0,'a spent stagger cannot become a flank');
 Object.assign(e,{bruteState:'charge',bruteTurns:2,bruteClock:.1});
 for(let i=0;i<fps&&e.bruteState==='charge';i++)B.step(e,1/fps,p,{...env,props:[]});
 back.z=e.z-110;assert(Tactics.damage({},e,back,20)>0);assert.equal(Tactics.damage({},e,{...p,z:e.z+100},20),0);
 assert.equal(Tactics.damage({},e,back,20,'status'),0);
 const peer={...e,...Tactics.snapshot(e)};assert.equal(Tactics.view({},peer,back).state,'open');
 const knight=foe({fallenDuel:true,fallState:'thrust',fallClock:.29,fallDX:0,fallDZ:1});
 assert(!Tactics.parry(knight,p));knight.fallClock=.18;assert(Tactics.parry(knight,p));assert(!Tactics.parry(knight,p));assert.equal(knight.fallState,'stagger');
 const boss=foe({shot:{speed:750}}),cover={x:0,z:60,h:120,y0:0},room={cover:[cover]};
 M.breakCover(boss,room,cover);M.coverStep(boss,room,.5);assert(!cover.broken);
 M.breakCover(boss,room,cover);for(let n=0;n<fps;n++)M.coverStep(boss,room,1/fps);
 assert.equal(cover.h,9);
 const g={hydraArena:{state:'strike',head:0,clock:0,seq:2,elapsed:0,revision:0,broken:[]},enemies:[0,1].map(hydraIndex=>foe({hydraChain:true,hydraIndex}))};
 H.step(g,1/fps,p);const h=g.hydraArena;
 assert.equal(h.second.head,1);assert(!H.secondHit(h,p));
 for(let n=0;n<fps*1.66;n++)H.step(g,1/fps,p);
 assert(H.secondHit(h,p));assert(!H.secondHit(h,{...p,x:500}));
 assert(hydraAttackPose(h,1,H.heads[1]).open>0);
 const guest={hydraArena:{revision:0},enemies:[]};
 assert(H.apply(guest,H.snapshot(g,'a'),'a'));assert(H.secondHit(guest.hydraArena,p));
 const fire=foe({fcClock:0,fcState:'strike',_fcCool:1,fcHeat:1,fcExposed:0});
 C.step(fire,1/fps,p,{enemies:[]});assert(fire.fcExposed>0&&fire.fcBreak===1);
 const caster=foe({frostOfficer:'caster',hp:200,offState:'recover'}),captain=foe({frostOfficer:'shield',offState:'hunt',offClock:.3,z:90});
 O.step(captain,1/fps,p,{speed:80,enemies:[captain,caster],arena:{}});assert(captain.offRescue>0);
}
console.log(poses+' pose samples, 17 class paths, field tactics, solo effects and boss counters at 24/30/60/120 Hz passed.');
