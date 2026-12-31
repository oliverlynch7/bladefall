const assert=require('node:assert/strict'),C=require('../public/3d/furnace-colossus.js');
let e={furnaceColossus:true,hp:1000,maxHp:1000,x:0,z:0,fcState:'recover',fcClock:0,fcBeat:0,fcSeq:0,fcExposed:0,fcValveCd:0,fcVent:true},p={x:100,z:300,y:0,hp:100},repairs=0,a={enemies:[],repair:()=>repairs++};
C.step(e,.016,p,a);assert.equal(e.fcState,'wind');assert(!C.inAttack(e,p));const target=[e.fcX,e.fcZ];p.x=900;for(let i=0;i<100;i++)C.step(e,.016,p,a);assert.deepEqual([e.fcX,e.fcZ],target);assert(!C.inAttack(e,p));assert(C.inAttack(e,{...p,x:target[0],z:target[1]}));
C.cool(e,1);assert.equal(e.fcExposed,8);assert.equal(e.fcState,'recover');assert(!C.available({boss:e}));C.cool(e,1);assert.equal(e.fcExposed,8);e.hp=400;for(let i=0;i<500;i++)C.step(e,.016,p,a);assert.equal(repairs,1);assert(e.fcExposed<6);
Object.assign(e,{fcState:'strike',fcKind:'sweep',fcDX:0,fcDZ:1});assert(C.inAttack(e,{x:0,z:400,y:0,hp:10}));assert(!C.inAttack(e,{x:0,z:400,y:120,hp:10}));assert(!C.inAttack(e,{x:0,z:-400,y:0,hp:10}));Object.assign(e,{fcKind:'vents',fcX:0,fcZ:0,fcY:0,fcVent:false});assert(!C.inAttack(e,{x:280,z:0,y:0,hp:10}));e.fcVent=true;assert(C.inAttack(e,{x:280,z:0,y:0,hp:10}));
a.enemies=[{furnaceRepair:true,hp:10}];for(let i=0;i<4000;i++)C.step(e,.05,p,a);assert(e._fcHealed<=80.00001);assert.equal(repairs,1);assert(C.fields.every(k=>k in C.snapshot(e)));
console.log('Colossus passed: locked warnings, exact attack geometry, high-route sweep protection, cooling, limited repair budget, pressure benefit and snapshot fields.');

// Exercise the real arena and the same target the compass follows.
{
 const fs=require('node:fs'),vm=require('node:vm'),scope={window:{BFFurnaceColossus:C}};
 const tactics=require('../public/3d/boss-tactics.js');
 for(const name of ['party-navigation','walk-grades']){
  vm.runInNewContext(fs.readFileSync(require.resolve('../public/3d/'+name+'.js'),'utf8'),scope);
 }
 const g={p:{hp:100},zone:4,area:-1,storyState:{flags:{'gf.gantry':true},items:{}},deco:[],walls:[],obstacles:[],segments:[],enemies:[],geography:{}};
 C.build({G:g,seg:(x,z,w,d)=>g.segments.push({x,z,w,d}),
  plat:(x,z,h,w,d,opts)=>g.obstacles.push({kind:'plat',x,z,h:Math.round(h),w,d,...opts}),
  spawn:(kind,x,z)=>{const foe={x,z,hp:1000,maxHp:1000};g.enemies.push(foe);return foe}});
 C.rig(g);
 const grades=scope.window.BFWalkGrades;
 grades.build(g);
 function height(x,z,r,cap){
  let y=grades.sample(g,x,z,cap);
  for(const o of [...g.segments,...g.obstacles]){
   if(Math.abs(x-o.x)>=o.w/2||Math.abs(z-o.z)>=o.d/2)continue;
   const h=o.kind?grades.top(o,x,z,r):0;
   if(h<=cap+2)y=Math.max(y,h);
  }
  return y;
 }
 C.settle(g,height);
 const boss=g.boss,target=()=>scope.window.BFPartyNavigation.target(g);
 assert.equal(C.shards(g).length,0);
 for(const o of g.storyObjects)assert.equal(o.y,height(o.x,o.z,0,300));
 for(const sign of [-1,1]){
  g.p.x=sign*80;
  assert.equal(target().x,sign*350);
  let last;
  const pts=sign<0?C.paths.quenchWest:C.paths.quenchEast;
  for(let i=1;i<pts.length;i++)for(let j=0;j<=150;j++){
   const [x,z]=pts[i-1].map((q,k)=>q+(pts[i][k]-q)*j/150);
   const y=height(x,z,0,300);
   assert(Number.isFinite(y)&&(last==null||Math.abs(last-y)<2),'grounded valve approach');
   last=y;
  }
 }
 C.cool(boss,1);
 assert.equal(target(),boss);
 assert.match(C.quest(g),/cooled/);
 for(const kind of ['slam','sweep','vents']){
  Object.assign(boss,{fcKind:kind,fcState:'wind'});
  assert.equal(tactics.cue(g,boss).safe,false,'windup still matters during an opening');
 }
 Object.assign(boss,{fcExposed:0,fcState:'recover',fcValveCd:3.4});
 assert.match(C.quest(g),/refill in 4 s/);
 assert.equal(target(),boss);
 boss.fcRepair=true;
 const guard={x:560,z:81,y:0,hp:100,furnaceRepair:true};
 g.enemies.push(guard);
 assert.equal(target().x,guard.x);
 assert.match(C.quest(g),/1 guard left/);
 boss._fcHealed=80;
 assert(!C.quest(g).includes('guard'));
 boss.dead=true;
 g.portal={...g.portalPos};
 Object.assign(g.p,{x:0,z:-1020,y:0});
 assert.notEqual(target().z,g.portal.z,'climb before going to exit');
 Object.assign(g.p,{x:-620,z:-840,y:220});
 assert.equal(target().z,g.portal.z);
 const [shard]=C.shards(g);
 assert.equal(shard.id,'ED-05');
 for(const dx of [-40,0,40])for(const dz of [-40,0,40])
  assert.equal(height(shard.x+dx,shard.z+dz,0,shard.y),shard.y,'reachable shard on existing landing');
 const cam=C.overview(0,0,-690,-330,false,1);
 assert(cam.eye.y>cam.eye.z+690,'steeper rear view over the shoulder');
}
console.log('Colossus valves, combat cues, repairs, upper exit and ED-05 footing passed.');
