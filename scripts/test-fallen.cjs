const assert=require('node:assert/strict'),F=require('../public/3d/fallen-encounter.js');
const fresh=()=>({hp:100,maxHp:100,x:0,z:0,y:0,r:20,h:58}),p={x:0,z:300,y:0,r:16,hp:100};let e=fresh(),cues=[],a={speed:140,cue:k=>cues.push(k)},tick=n=>{for(let i=0;i<n;i++)F.step(e,.05,p,a)};
e.fallDX=0;e.fallDZ=1;e.fallState='thrust';e.fallClock=1.05;e.fallKind='thrust';e.fallSeq=0;p.x=250;tick(14);assert.deepEqual([e.fallDX,e.fallDZ],[0,1],'cannot steer during the first part of the thrust warning');assert(!F.inAttack(e,p));tick(8);assert.equal(e.fallState,'strike');assert(e.fallTravel<100,'no instantaneous teleport');tick(7);assert.equal(e.fallState,'recover');assert.equal(e.fallSeq,1);assert(!F.inAttack(e,p));
e={...fresh(),fallDX:0,fallDZ:1};e.fallState='feint';e.fallClock=.55;e.fallKind='sweep';e.fallSeq=0;tick(12);assert.equal(e.fallState,'sweep');assert(e.fallClock>=.8);assert.deepEqual([e.fallDX,e.fallDZ],[0,1],'the feint cannot retarget into the sweep');assert(!F.inAttack(e,p));tick(18);assert.equal(e.fallSeq,1);assert.equal(e.fallKind,'sweep');
// Start the committed thrust facing the pillar; attacks no longer snap 180 degrees.
e={...fresh(),yaw:Math.PI,x:-220,z:0,fallDX:0,fallDZ:-1,fallState:'thrust',fallClock:1.05,fallKind:'thrust',fallSeq:0};Object.assign(p,{x:-220,z:-500});tick(30);assert.equal(e.fallState,'stagger');assert(e.z>-170);assert(!F.inAttack(e,p));assert(F.blocked(-220,0,-220,-500));assert(!F.blocked(0,0,0,-500));
e={...fresh(),fallAttack:.3,fallSeq:1,fallKind:'sweep',fallX:0,fallZ:0,fallDX:0,fallDZ:1};assert(F.inAttack(e,{...p,x:0,z:150}));assert(!F.inAttack(e,{...p,x:0,z:-150}));assert(!F.inAttack(e,{...p,x:0,z:150,downed:true}));assert(!F.inAttack(e,{...p,x:0,z:150,y:110}));e.dead=true;const before=JSON.stringify(e);tick(20);assert.equal(JSON.stringify(e),before);assert(!F.inAttack(e,{...p,x:0,z:150}));
e=fresh();Object.assign(p,{x:100,z:500});const states=new Set();for(let i=0;i<2000;i++){F.step(e,.05,p,a);states.add(e.fallState);assert(Math.abs(e.x)<=490&&Math.abs(e.z)<=650);}assert(states.has('feint')&&states.has('thrust')&&states.has('sweep'));assert(F.fields.every(k=>Object.hasOwn(F.snapshot(e),k)));
console.log('Fallen: aim lock, delayed feint follow-up, swept thrust motion, pillar collision/recovery, directional damage, vertical/downed/dead safety, bounded pursuit and snapshots passed.');


// The first pillar catch still buys a full opening. Remaining behind
// that pillar should not bait a series of stationary thrusts.
function pursuit(fps,x,z,ex=0,ez=-440){
 const boss={...fresh(),x:ex,z:ez,yaw:0},target={...p,x,z,r:13};
 const dt=1/fps,attacks=[];
 let stagger=0;
 for(let frame=0;frame<fps*28;frame++){
  const {x:ox,z:oz,fallState:state,fallDX:dx,fallDZ:dz}=boss;
  F.step(boss,dt,target,{speed:139.2});
  assert(!F.blocked(ox,oz,boss.x,boss.z,19.99),'no cutting across cover');
  if(state==='hunt')assert(Math.hypot(boss.x-ox,boss.z-oz)<=139.2*dt+1e-6,'flank at walking speed');
  if(['thrust','sweep','feint','strike'].includes(state)){
   assert.equal(boss.fallDX,dx);assert.equal(boss.fallDZ,dz);
  }
  if(state!==boss.fallState){
   if(boss.fallState==='stagger'){
    assert.equal(boss.fallClock,2.2);stagger++;
   }
   if(boss.fallState==='strike'){
    assert(boss.fallRange>0,'no repeat thrust in place');
    attacks.push(boss.fallKind);
   }
  }
  if(F.inAttack(boss,target)){
   assert.equal(boss.fallState,'strike');
   assert.equal(F.snapshot(boss)._fallCatch,undefined,'path is host-local');
   return {stagger,attacks};
  }
 }
 assert.fail('unreachable stationary target '+JSON.stringify({fps,x,z,ex,ez,attacks}));
}
for(const fps of [20,30,60,120]){
 const cover=pursuit(fps,-343,400);
 assert(cover.stagger>0&&cover.attacks.length>1,'pillar still catches the blade');
 pursuit(fps,-783,190);
 pursuit(fps,678,-190);
 pursuit(fps,-480,-440,-770,180);
 pursuit(fps,-280,600,672,-195);
 pursuit(fps,360,-240,-432,280);
}
assert(F.blocked(-470,-35,-700,35),'west return wall stops the sword');
assert(!F.blocked(-470,190,-800,190),'open side aisle');
assert(!F.blocked(470,-190,688,-190),'open east aisle');
assert(F.blocked(470,35,700,-35),'east return wall stops the sword');
console.log('Fallen: pursuit around cover, both alcoves, exit routes and actual wall protection passed at four frame rates.');
