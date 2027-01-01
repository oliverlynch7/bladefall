const assert=require('node:assert/strict'),F=require('../public/3d/frontier.js');
function visit(data){
 let saves=0,wins=0,hits=0;
 const g={p:{...F.pier,r:13},obstacles:[],walls:[],segments:[],enemies:[],cam:{},shake:0};
 const api={save(){saves++},win(){wins++},bell(){},sound(){},burst(){},tell(){},move(){},clear:()=>true,hurt(){hits++},
  spawn(type,x,z,y,hp,dmg){const e={type,x,z,y,hp,dmg,lunge:0};g.enemies.push(e);return e;}};
 const r=F.build(g,{frontier:F.restore(data)},api);
 const tick=(t)=>{for(let i=0;i<Math.round(t*60);i++)F.step(g,1/60,api)};
 const move=o=>Object.assign(g.p,o);
 const use=o=>{move(o);const it=F.interact(g,api);assert(it);it.act()};
 return {g,r,tick,move,use,api,counts:()=>[saves,wins,hits]};
}
for(const first of [true,false]){
 const {g,r,tick,use,move,counts}=visit();
 assert.equal(g.segments.length,0);
 assert.equal(r.water,81);
 use(F.drum);assert(!r.state.drained);
 if(first)use(F.skiff);
 r.guard.dead=true;use(F.drum);tick(1);assert(r.water>0&&r.water<80);tick(2.5);
 assert(r.lower&&g.segments.length>0);
 if(!first)use(F.skiff);
 move({x:0,y:0,z:-550});tick(.7);assert(r.rang);
 move({x:-125,z:-810});g.lastSafe={...g.p};tick(1.4);
 assert(!g.segments.includes(r.arches[0]));
 assert(g.segments.includes(r.arches[1]));
 assert(g.lastSafe.z>-742);
 for(const [x,z,expected] of [[-143,-744,-697],[-137,-1018,-1055],[122,-917,-917]]){
  g.lastSafe={x,z,y:0};tick(.04);assert.equal(g.lastSafe.z,expected);
 }
 r.admiral.dead=true;tick(2);assert.deepEqual(counts(),[2,1,0]);
 const back=visit({drowned:r.state});assert(back.r.lower);assert(!back.g.boss);back.tick(1);
 assert.deepEqual(back.counts(),[0,0,0]);
}
{
 const no=visit({drowned:{drained:true}});no.move({x:0,z:-490,y:0});no.tick(1);assert(!no.r.rang);
 no.move({x:125,z:-783});no.tick(2);assert(no.r.broken&&!no.r.rang);
}
for(const cover of [false,true]){
 const {g,r,move,api,counts}=visit({drowned:{drained:true}});
 const e=r.admiral;
 Object.assign(e,{x:0,z:-1520,windT:0,lunge:0});
 move({x:cover?344:0,y:0,z:cover?-1520:-1260});
 for(let i=0;i<116;i++)F.hookAI(g,e,1/60,e.speed,api);
 assert.equal(counts()[2],cover?0:1);
 assert.equal(e.hook.phase,cover?'pin':'recover');
}
for(const board of [true,false]){
 const {g,r,tick,move,api,counts}=visit({drowned:{drained:true}});
 const b=r.barges[1],e=r.admiral;e.hook.cycle=1;
 move({x:board?b.x:0,z:b.z,y:board?b.h:0,onGround:true});
 for(let i=0;i<95;i++)F.hookAI(g,e,1/60,e.speed,api);
 assert(r.haul);tick(2.1);assert.equal(counts()[2],board?0:1);assert.equal(b.x,-478);
 if(board)assert(Math.abs(g.p.x-b.x)<1);
}
assert.deepEqual(F.restore({drowned:{won:'yes',ringer:'no'}}),{drowned:{won:false,drained:false,ringer:false}});
console.log('Drowned Kingdom · rescue orders, sluice, tide, unsafe arch, lantern, cover, anchor and barge checks passed.');

// Follow the indicated heading across real support. Never cut a corner
// through a column, jump a missing span or teach the vault answer early.
global.window=global;
require('../public/3d/walk-grades.js');
require('../public/3d/party-navigation.js');
const target=g=>global.BFPartyNavigation.target(g);
function trace(g,x,z,y,done){
 const r=g.frontier,p=g.p;
 Object.assign(p,{x,z,y,onGround:true});r.route=null;
 const log=[];
 for(let i=0;i<1500;i++){
  const q=target(g);
  if(done(p,q))return;
  if(!q)break;
  const dx=q.x-p.x,dz=q.z-p.z,d=Math.hypot(dx,dz);
  if(!log.length||log.at(-1)[2]!==q.x||log.at(-1)[3]!==q.z)log.push([~~p.x,~~p.z,q.x,q.z]);
  if(d<1)break;
  p.x+=dx*3.3/d;p.z+=dz*3.3/d;
  const contains=o=>Math.abs(o.x-p.x)<=o.w/2&&Math.abs(o.z-p.z)<=o.d/2;
  const deck=r.walks.find(contains),h=deck?BFWalkGrades.top(deck,p.x,p.z):g.segments.some(contains)?0:-Infinity;
  assert(Math.abs(p.y-h)<4,'Discontinuity '+JSON.stringify(log));p.y=h;
  assert(!r.posts.some(o=>Math.abs(o.x-p.x)<o.w/2+13&&Math.abs(o.z-p.z)<o.d/2+13),'Post '+JSON.stringify(log));
 }
 assert.fail('Stalled '+JSON.stringify([x,z,y,~~p.x,~~p.z,log]));
}
const roofs=[[0,866],[0,500],[0,297],[-534,207],[-326,302],[290,262],[472,261],[473,-23],[486,-326]];
{
 const {g,r}=visit();
 assert(!r.lower&&g.segments.length===0);
 assert.equal(target(g).navLabel,'Chain Warden');
 r.guard.dead=true;
 for(const [x,z] of roofs)trace(g,x,z,96,(p,q)=>Math.hypot(p.x-F.drum.x,p.z-F.drum.z)<104);
}
{
 const {g,r}=visit({drowned:{drained:true}});
 const slopes=r.walks.filter(o=>o.marketSlope);
 assert.equal(slopes.length,22);
 for(const o of slopes){
  for(const offset of [-12,0,12]){
   const x=o.x+(o.across?offset:0),z=o.z+(o.across?0:offset);
   const expected=(o.across?x-42:z+180)*96/264;
   assert(Math.abs(BFWalkGrades.top(o,x,z)-expected)<1e-6);
  }
 }
 for(const [x,z] of roofs)trace(g,x,z,96,(p,q)=>p.z< -663&&Math.abs(p.x)<62&&!q);
 for(const [x,z] of [[-514,-220],[-384,-393],[-1,-81],[23,-372],[292,-260],[-109,-570]])trace(g,x,z,0,(p,q)=>p.z< -663&&Math.abs(p.x)<62&&!q);
 trace(g,292,-345,96*(292-42)/264,(p,q)=>p.z< -663&&Math.abs(p.x)<62&&!q);
 assert.equal(target(g),null);
 Object.assign(g.p,{x:-129,z:-705});assert.equal(target(g),null);
 r.rang=true;
 for(const [x,z] of [[35,-492],[-110,-610],[0,-700],[-514,-229]])trace(g,x,z,0,p=>p.z< -1018);
 r.state.won=true;
 for(const [x,z] of [[353,-1332],[-263,-1312],[15,-1184],[-5,-1622]])trace(g,x,z,0,p=>Math.hypot(p.x,p.z+1850)<136);
}

{
 const {g,r,tick,move}=visit({drowned:{drained:true,ringer:true,won:true}});
 assert(!r.guard&&!r.admiral);
 assert.equal(target(g),null);
 assert.equal(F.objective(g)[0],'Explore the Drowned Kingdom');
 move({x:-125,z:-780,y:0});tick(3);
 assert(!r.rang&&!r.broken&&g.segments.includes(r.arches[0]));
}
console.log('Drowned Kingdom · rooftop, market, vault, ferry and return paths passed.');

// Test the same meshes as the browser, including the static instanced hull.
// A correct interaction radius alone did not catch a ferry buried in turf.
async function checkMoorings(){
 const T=await import('../public/3d/three.module.js');
 const {buildFerry,buildKingdom}=await import('../public/3d/frontier-art.js');
 const city=new T.Group(),hub={hubArt:{},walls:[]};
 F.eastQuay(hub,{});
 buildFerry(city,hub.hubArt.eastQuay);
 city.updateMatrixWorld(true);
 const bounds=new T.Box3().setFromObject(city.getObjectByName('Chain ferry'));
 assert(bounds.min.x>1100&&bounds.max.x<1280,'Keep the ferry between both banks');
 assert(bounds.min.y< -86&&bounds.max.y> -86,'Hull must cross the harbor waterline');
 const {r}=visit(),scene=buildKingdom(r);
 scene.updateMatrixWorld(true);
 const north=scene.getObjectByName('Lantern ferry');
 const ship=new T.Box3().setFromObject(north);
 assert(ship.max.z<F.home.z-45&&ship.min.y< -13,'The north ferry must float clear of the boarding point');
 const fleet=scene.getObjectByName('Chain Landing vessels'),skiff=scene.getObjectByName('Nessa');
 for(const tide of [81,34,-13]){
  r.water=tide;
  scene.userData.animateFrontier();
  assert.equal(fleet.position.y,tide);
  assert(Math.abs(skiff.getWorldPosition(new T.Vector3()).y-tide-7)<2,'Skiff must follow the tide');
 }
 r.state.ringer=true;
 r.castoff=r.clock;
 const start=skiff.position.z;
 r.clock+=2;
 scene.userData.animateFrontier();
 assert(skiff.visible&&skiff.position.z<start&&Math.abs(skiff.position.y-7)<2,'Sail away on the surface');
 console.log('East quay and Chain Landing moorings passed at high, falling and low tide.');
}
checkMoorings().catch(error=>{console.error(error);process.exitCode=1});
