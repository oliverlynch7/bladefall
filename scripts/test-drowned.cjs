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
