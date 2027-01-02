const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const K=require('../public/3d/broken-walls.js'),S=require('../public/3d/story-state.js'),book=require('../public/3d/story/broken-walls.json');
const ctx={window:{BFBrokenWalls:K}};vm.runInNewContext(fs.readFileSync('public/3d/party-navigation.js','utf8'),ctx);const nav=ctx.window.BFPartyNavigation.target;
function fixture(flags={}){
 const G={p:{x:0,z:400,y:0,hp:110},zone:2,area:0,time:0,qs:{}};
 const a={G,seg:(x,z,w,d)=>G.segments.push({x,z,w,d}),plat:(x,z,h,w,d,ex)=>G.obstacles.push({kind:'plat',x,z,h,w,d,...ex}),solid:()=>{},spawn:(type,x,z)=>{const e={type,x,z,y:0,hp:40};G.enemies.push(e);return e;},openWay:()=>G.opened=true,host:true,toast:()=>{},players:[G.p]};
 K.build(a);G.storyState=S.create();Object.assign(G.storyState.flags,flags);a.state=G.storyState;let seq=0;
 a.complete=key=>{G.storyState=S.transact(G.storyState,book,{id:'complete'+ ++seq,type:'world',key}).state;a.state=G.storyState;K.sync(a);};K.sync(a);return a;
}
assert.doesNotThrow(()=>K.status({keep:null,enemies:[]}),'quest construction can precede scene construction');
const a=fixture(),G=a.G,f=G.storyState.flags;assert.equal(nav(G).id,'grant');f['rk.help']=true;
assert.match(nav(G).navLabel,/Stairs/);
Object.assign(G.p,{x:850,z:-350,y:48});assert.ok(nav(G).z < -570);
Object.assign(G.p,{x:705,z:-1260,y:0});assert.equal(nav(G).x,267);
Object.assign(G.p,{x:267,z:-970,y:0});assert.equal(nav(G).z,-730);
G.p.y=150;assert.match(nav(G).navLabel,/guards/);assert.match(K.quest(G.storyState,K.status(G)),/2 guards/);
for(const e of G.enemies)if(e.keepGuard==='arrow')e.dead=true;assert.equal(nav(G).key,'rk.arrow');
Object.assign(f,{'rk.arrow':true,'rk.gate':true,'rk.breach.start':true,'rk.breach.done':true});Object.assign(G.p,{x:-300,z:-3400,y:0});assert.match(nav(G).navLabel,/jail key/);
Object.assign(G.p,{x:650,z:-3600,y:200});assert.equal(nav(G).key,'rk.wheel');Object.assign(G.p,{x:740,z:-2550,y:60});assert.match(nav(G).navLabel,/Battlement/);
Object.assign(G.p,{x:760,z:-2700,y:72});assert.ok(nav(G).z < G.p.z);
Object.assign(G.p,{x:786,z:-2780,y:72});assert.ok(nav(G).x>965);
Object.assign(G.p,{x:1030,z:-2910,y:110});assert.equal(nav(G).z,-3180);
Object.assign(G.p,{x:1120,z:-3180,y:144});assert.equal(nav(G).key,'rk.wheel');
for(const t of [-5,-.01,0,.15,2.25,4.999])assert.equal(K.latchReady(t),false,'closed timing boundary '+t);
for(const t of [.151,1,2.249,5.5])assert(K.latchReady(t));
for(const wave of [1,2,3]){const time=[0,1.5,11,21][wave],warn=K.warning({elapsed:time-.5,waves:wave-1,retryT:0,away:0});assert.deepEqual(warn,{wave,...K.waveEntry(wave)});assert.equal(K.warning({elapsed:time,waves:wave,retryT:1}),null);}
const restored=fixture({'rk.help':true,'rk.gate':true,'rk.cells':true,'rk.workshop':true,'rk.tools':true,'rk.chamber':true,'rk.breach.done':true});assert(restored.G.opened);assert(!restored.G.obstacles.some(o=>o.keepBlock));const count=restored.G.obstacles.length;K.sync(restored);assert.equal(restored.G.obstacles.length,count);
const rescue=fixture({'rk.help':true,'rk.gate':true,'rk.breach.start':true});Object.assign(rescue.G.p,{x:0,z:-1850,y:0});K.tick(rescue,1.51);K.actors(rescue.G,rescue.state);const e=rescue.G.enemies.find(e=>e.keepEscort),n=rescue.G.keepPrisoners[0];Object.assign(e,{x:n.x+20,y:0,z:n.z,meleeSerial:1,r:20,dmg:15});assert(K.hitEscort(rescue.G,e));const hp=n.hp;assert(!K.hitEscort(rescue.G,e));assert.equal(n.hp,hp);
rescue.G.keep.escortHp[0]=0;K.tick(rescue,.016);assert(rescue.G.keep.retryT>0);assert.equal(rescue.G.keep.elapsed,0);K.tick(rescue,3);assert(rescue.G.keep.escortHp.every(h=>h===90));
rescue.G.keep.elapsed=10;rescue.G.keep.waves=1;Object.assign(rescue.G.p,{x:0,z:400});K.tick(rescue,4.1);assert.equal(rescue.G.keep.elapsed,0);assert(rescue.G.keep.retryT>0);
const before=JSON.stringify(rescue.G.keep.escortHp);K.tick({...rescue,host:false},1);assert.equal(JSON.stringify(rescue.G.keep.escortHp),before);
const bell=G.storyObjects.find(o=>o.key==='rk.breach');assert(Math.abs(bell.x)>160,'bell stays out of prisoner lane');assert.equal(G.obstacles.filter(o=>o.keepTower).length,6);
// Every raising stair sample clears the restored decorative tower footprints.
for(const q of G.keep.walks.wall)assert(!G.obstacles.some(o=>o.keepTower&&q[2]<o.h&&Math.abs(q[0]-o.x)<o.w/2+18&&Math.abs(q[1]-o.z)<o.d/2+18));
assert.deepEqual(G.bounds,{minX:-2440,maxX:2460,minZ:-4900,maxZ:680});
const P=require('../public/3d/puzzle-feedback.js'),beforeLatch=S.create(),afterLatch=S.transact(beforeLatch,book,{id:'latch',type:'world',key:'rk.timing'}).state;
assert.equal(P.notice(book.events['rk.timing'],beforeLatch,afterLatch,{key:'rk.timing'},'latch').title,'Workshop gate opened');
assert.equal(P.notice(book.events['rk.timing'],afterLatch,afterLatch,{key:'rk.timing'},'again'),null,'repeated state must not reannounce a completed latch');
console.log('Broken Walls: lifecycle-safe status, both route choices, guard guidance, exact timing boundaries, matching wave warning/spawn, restored gates, host-owned health/retry, tower clearance and original scale passed.');

// A send/receive replay guards the raised pen, both ends of the gallery,
// the open gap between the walls and the parked prison convoy.
vm.runInNewContext(fs.readFileSync('public/3d/walk-grades.js','utf8'),ctx);
const escort=fixture({'rk.help':true,'rk.arrow':true,'rk.gate':true,'rk.breach.start':true});
const troop=escort.G,team=troop.keepPrisoners;
let distance=0,previous;
const clearOf=(p,x,z,w,d)=>Math.abs(p.x-x)>w/2+18||Math.abs(p.z-z)>d/2+18;
for(let j=0;j<=1800;j++){
 const elapsed=j/60,point=K.crossingPoint(elapsed);
 if(previous){
  const step=Math.hypot(point.x-previous.x,point.z-previous.z);
  assert(step*60>=60&&step*60<=100,'steady walk through bends');
  distance+=step;
 }
 previous=point;
 K.actors(troop,escort.state,{elapsed,escortHp:[53,67,90]});
 for(const [i,npc] of team.entries()){
  const q=K.crossingPoint(elapsed,i);
  assert.deepEqual([npc.x,npc.y,npc.z,npc._yaw],[q.x,q.y,q.z,q._yaw]);
  assert.equal(npc.hp,[53,67,90][i]);
  assert.ok(Number.isFinite(npc._yaw));
  const ramp=K.ramps.find(r=>npc.z<=r.profile[0][0]&&npc.z>=r.profile.at(-1)[0]);
  if(ramp)assert(Math.abs(npc.x-ramp.x)+18<ramp.w/2);
  const ground=ramp?ctx.window.BFWalkGrades.top({deckProfile:ramp.profile},npc.x,npc.z):0;
  assert(Math.abs(npc.y-ground)<1e-6);
  if(j)assert(Math.abs(npc.y-K.crossingPoint((j-1)/60,i).y)<1);
  for(const side of [-1,1])assert(clearOf(npc,side*370,-2240,300,85));
  assert(clearOf(npc,-124,-2440,164,176));
  assert(clearOf(npc,-350,-3030,52,38));
 }
}
assert(distance>2300,'avoid cutting straight through the yard');
assert(K.crossingPoint(0).y===60&&K.crossingPoint(10).y===36&&K.crossingPoint(30).y===0);
troop.keep.retryT=1;
assert.equal(K.destination(troop).z,-1658);
troop.keep.retryT=0;troop.keep.elapsed=28;troop.keep.waves=3;
Object.assign(troop.p,K.crossingPoint(28));
K.tick(escort,.25);assert.equal(troop.keep.elapsed,28.25);
K.actors(troop,escort.state,{elapsed:17,away:1});assert(team.every(q=>!q.walking));
K.actors(troop,escort.state,{elapsed:17,retryT:1});assert(team.every(q=>!q.walking&&q.y===60));
escort.state.flags['rk.breach.done']=true;
K.actors(troop,escort.state,{elapsed:0});assert(team.every(q=>!q.walking&&q.z<=-3150));
console.log('Masons crossing',Math.round(distance),'units. Verified 5,403 foot placements and guest replay, retry and completion.');

const tools=fixture({'rk.workshop':true});
assert(tools.G.obstacles.some(o=>o.interactionKey==='rk.tools'));
assert(!tools.G.obstacles.some(o=>o.keepBlock==='workshop'));
tools.state.flags['rk.tools']=true;K.sync(tools);
assert(!tools.G.obstacles.some(o=>o.interactionKey==='rk.tools'));
const court=fixture({'rk.help':true,'rk.arrow':true,'rk.gate':true}).G;
court.area=0;
const siege=require('../public/3d/keep-siege.js');
siege.install(court);
const under=court.obstacles.filter(o=>o.prisonLayer==='east-span');
assert(under.length&&under.every(o=>o.slab===29&&o.h-o.slab>140));
const lookout=court.healpads.find(o=>o.x===2270);
assert(lookout&&lookout.y===140&&court.healpads.length===3);
const decks=court.obstacles.filter(o=>o.eastDeck);
for(const z of [-1575,-2375]){
 let last=0;
 for(let x=1510;x<=2270;x++){
  const slab=decks.find(o=>Math.abs(o.x-x)<=o.w/2&&Math.abs(o.z-z)<=o.d/2);
  assert(slab,'continuous high walk');
  const height=ctx.window.BFWalkGrades.top(slab,x,z);
  assert(height>=last&&height-last<.25);last=height;
 }
 assert.equal(last,lookout.y);
}
const plan=require('../public/3d/campaign-district-data.js')['2.0'].boundaries.find(b=>b.id==='keep-wards');
assert(plan.points.some(([x,z])=>x===court.bounds.maxX&&z===-1380));
assert(plan.points.some(([x,z])=>x===court.bounds.maxX&&z===-2570));
Object.assign(court.storyState.flags,{'rk.breach.start':true,'rk.breach.done':true});
Object.assign(court.p,{x:1024,z:-2500,y:172});assert.equal(K.destination(court).x,1024);
console.log('Underpass, upper route and both healing ramps passed.');
