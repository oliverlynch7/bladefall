// First-clear cinematics should remember exactly who made the trip.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const noop=()=>{};
let caption;
const el=()=>({append(child){this.children.push(child)},children:[],remove:noop,classList:{add:noop,remove:noop}});
const env={addEventListener:noop,document:{createElement:el,body:{append(node){caption=node.children[1].textContent}}}};
env.window=env;
vm.runInNewContext(fs.readFileSync('public/3d/homecoming.js','utf8'),env);
const h=env.BFHomecoming,meta={bellbridge:true,zoneDone:{},camMode:'far'};
for(const awning of [false,true])for(const rescue of [false,true]){
 const flags=Object.freeze({'event.home.awning':awning,'beth.rescued':rescue});
 const g={storyState:{flags},p:{x:0,z:0},area:-1,bruteArena:{},portal:{z:0}};
 h.step(g,1/60,meta,noop,noop);
 const group=h.evacuees(g);
 assert.deepEqual(group,g.gateWelcome.people);
 const ids=Array.from(group,a=>a[0]);
 assert.deepEqual(ids,['thomas',...(awning?['roadbaker','townkite','townskip']:['roadcook']),...(rescue?['beth','bethBrother']:[])]);
 const positions=[[0,0]];
 for(const [,x,z] of group){
  assert(Math.abs(x)<=54);
  assert(positions.every(([a,b])=>Math.hypot(a-x,b-z)>46));
  positions.push([x,z]);
 }
 const city={hub:true,hubArt:{city:{}},p:{x:1120,z:2000}};
 h.arrive(city,0,230,null,2,group);
 caption=null;
 city.transit={};h.step(city,1/60,meta,noop,noop);
 assert.equal(caption,null);
 city.transit=null;h.step(city,1/60,meta,noop,noop);
 assert.equal(caption.includes('May'),awning);
 assert.equal(caption.includes('Beth'),rescue);
 assert(h.presenting(city));
 env.BFChestReveal={pending:true};
 assert(h.camera(city,'play',meta));
 city.p.z-=55;
 assert(!h.camera(city,'play',meta));
 h.step(city,3.4,meta,noop,noop);
 assert(!h.presenting(city));
 assert(env.BFChestReveal.pending);
 h.step(city,10,meta,noop,noop);
 h.arrive(city,1,300,null);
 h.step(city,.2,meta,noop,noop);
 assert(!/May|Beth/.test(caption));
}
assert.equal(h.evacuees({}).length,2);
console.log('All four gate parties, spacing, city arrival, skip and next chapter checked.');

// Windward Gate uses this visit's prisoners, including the optional cage.
// Check their spacing in world units across the whole street and both slopes.
const trip=require('../public/3d/transit.js');
for(const extra of [false,true]){
 const flags=Object.freeze({'lc.north':true,'lc.south':true,'lc.rescue':true,'lc.extra':extra});
 const people=h.prisoners({storyState:{flags}});
 assert.deepEqual(Array.from(people,p=>p[0]),['anvil','canyon_north','ruth','canyon_south','canyon_south_b',...(extra?['canyon_extra','canyon_extra_b']:[])]);
 for(let i=0;i<=60;i++){
  const t=i/60,lead=trip.point(1,t,true),points=[lead];
  for(const [,dx,dz] of people){
   const q=trip.point(1,t+dx/630,true);
   q.z+=dz;
   assert(Math.abs(q.z-lead.z)<=70);
   assert(points.every(p=>Math.hypot(q.x-p.x,q.z-p.z)>48));
   points.push(q);
  }
 }
 const city={hub:true,hubArt:{city:{houses:[{id:'anvil',dx:700,dz:305}]}},p:{x:0,z:0}};
 h.arrive(city,1,300,null,2,people);
 h.step(city,.5,meta,noop,noop);
 assert.equal(caption.includes('west shelf'),extra);
 assert.equal(h.camera(city,'play',meta).look[0],734); // real door, even when relocated
}
assert.equal(h.prisoners({}).length,0);
assert.equal(h.prisoners({storyState:{flags:{'lc.orders':true}}}).length,0);

// No gameplay position changes during the opening, even when skipped.
Object.assign(globalThis,{addEventListener:noop,removeEventListener:noop,document:{
 body:{appendChild:noop,classList:{add:noop,remove:noop}},
 createElement:()=>({remove:noop,setAttribute:noop,querySelector:()=>({}),style:{setProperty:noop}})
}});
const spawn=Object.freeze({x:0,y:0,z:330});
const canyon={zone:1,area:0,cliffs:{},p:spawn};
for(const override of [{zone:0},{area:1},{area:-1},{hub:true},{cliffs:null},{p:{dead:true}}]){
 const wrong={...canyon,...override};trip.queueArrival(wrong);
 assert(!wrong.transit);
}
let resumes=0;
const resume=()=>resumes++;
trip.queueArrival(canyon);
assert(!trip.enterArrival(canyon,true,resume));
assert(!canyon.transit);
for(const action of ['play','cancel','skip','fps']){
 globalThis.__BF3={meta:{camMode:action==='fps'?'fps':'far'}};
 const g={...canyon};
 trip.queueArrival(g);assert(trip.enterArrival(g,false,resume));
 const before=resumes,r=trip.current;
 for(let i=0;i<170;i++){
  assert(r.pos.x>=-156&&r.pos.x<=0&&r.pos.z>=330&&r.pos.z<=384);
  if(action==='fps'&&r.t>=.85)assert.equal(trip.camera(r),undefined);
  if(action==='play'&&i===169){
   const m=[1,0,0,0,0,1,0,0,0,0,1,0,-2,-341,-530,1];
   const c=trip.camera(r,m,m);
   assert(Math.hypot(c.from[0]-2,c.from[1]-341,c.from[2]-530)<1);
  }
  trip.step(g,1/60);
 }
 if(action==='cancel')trip.cancel();
 if(action==='skip')trip.skip();
 trip.step(g,.1);trip.step(g,.1);trip.cancel();
 assert.equal(resumes,before+1);
 assert.equal(trip.current,null);
 assert.equal(g.transit,null);
 assert.equal(g.p,spawn);
}
const gate={zi:1,open:true},town={hub:true,hubArt:{city:{}},gates:[gate]};
const result=[];
const depart=()=>trip.start(town,gate,{skippable:true,back:()=>result.push('back'),commit:skip=>result.push(skip)});
assert(depart());trip.cancel();
assert(depart());trip.skip();trip.step(town,.01);
assert(depart());trip.step(town,10);
assert(depart());gate.open=false;trip.step(town,.1);
assert.deepEqual(result,['back',true,false,'back']);
console.log('Windward convoy, smith, handoff, skip and cancellation checked.');

const keep={zone:2,area:0,keep:{},p:Object.freeze({x:0,y:0,z:450})};
globalThis.__BF3.meta.camMode='far';
for(const other of [{area:1},{area:-1},{keep:null},{hub:true},{p:{downed:true}}]){
 const g={...keep,...other};trip.queueArrival(g);assert(!g.transit);
}
for(const action of ['play','cancel','skip','still']){
 const g={...keep},before=resumes;
 trip.queueArrival(g);assert.equal(g.transit.id,2);
 assert.equal(trip.enterArrival(g,action==='still',resume),action!=='still');
 for(let i=0;i<=170&&trip.current;i++){
  const {pos}=g.transit;
  assert(pos.z>=450&&pos.z<=580&&pos.x===0);
  if(i===23&&action==='cancel')trip.cancel();
  if(i===23&&action==='skip')trip.skip();
  trip.step(g,1/60);
 }
 assert.equal(resumes,before+(action==='still'?0:1));assert(!g.transit);assert(!trip.current);
}
console.log('Shield Causeway: outer court, cancel, skip, still and wrong-room guards passed.');

// Ruined Keep. The boss area has already cleared bellbridgeVisit.
// Preserve this run's party before the first-clear save advances zoneMax.
{
 Object.assign(globalThis,{innerWidth:1366,innerHeight:768});
 const first=Object.freeze({bellbridge:true,zoneMax:2,zoneDone:{hollow:true}});
 const repeat=Object.freeze({...first,zoneMax:3,zoneDone:{keep:true}});
 for(const side of ['kd.chapel','kd.larder'])for(const masons of [true,false]){
  const flags=Object.freeze({'kd.free':true,'kd.transfer':true,[side]:true,'rk.breach.done':masons});
  const hall={bellbridgeVisit:null,storyState:{flags}};
  const group=h.keepParty(hall,first);
  assert.deepEqual(Array.from(group,q=>q[0]),['prison_escape0','prison_escape1','keeper','prison_escape3',
   ...(masons?['keep_escape0','keep_escape1','keep_escape2']:[])]);
  assert.equal(h.survivors(hall,repeat)[2],'prison_escape2');
  assert.equal(h.survivors(hall,{...first,bellbridge:false})[2],'prison_escape2');
  for(let i=0;i<=60;i++){
   const t=i/60,hero=trip.point(2,t,true),all=[hero];
   for(const [,dx,dz] of group){
    const q=trip.point(2,t+dx/630,true);
    q.z+=dz;
    assert(Math.abs(q.z-hero.z)<=64);
    assert(all.every(p=>Math.hypot(q.x-p.x,q.z-p.z)>48));
    all.push(q);
   }
  }
  const door={zi:2,open:true},lift={zi:3,open:true,x:114,y:72,z:-1720};
  for(const action of ['play','skip','cancel']){
   const g={hub:true,p:Object.freeze({x:1,z:4}),hubArt:{city:{}},gates:[door,lift]};
   env.BFTransit=trip;env.__BF3={MP:{active:false}};
   h.arrive(g,2,390,null,2,group);
   assert.equal(g.inbound,door);
   const before=resumes;
   assert(trip.start(g,door,{inbound:true,repeat:true,back:resume,commit:resume}));
   assert.equal(g.transit.party,group.length);
   delete g.inbound;
   for(let i=0;i<300&&trip.current;i++){
    const c=trip.camera(g.transit);
    assert(c.from.every(Number.isFinite)&&c.look.every(Number.isFinite));
    if(i===15&&action==='cancel')trip.cancel();
    if(i===15&&action==='skip')trip.skip();
    trip.step(g,1/60);
   }
   assert(!trip.current&&!g.transit);assert.equal(resumes,before+1);
   assert.equal(trip.routes[2].home.title,'The road home');
   h.step(g,.6,meta,noop,noop);
   assert(caption.includes('Frostfell')&&caption.includes('Ellis'));
   assert(Math.abs(h.camera(g,'play',meta).look[0]-lift.x)<20);
   const co={...g,homecoming:null};env.__BF3.MP.active=true;
   h.arrive(co,2,390,null,2,group);
   assert(!co.inbound);
  }
 }
 assert.equal(h.keepParty({storyState:{flags:{'kd.free':true}}},first).length,0);
 assert.equal(h.keepParty({},first).length,0);
}
console.log('Keep release, replay cast, spacing, gate handoff and lift shot passed.');

// Frostfell. The cabin must be stationary before the exit rail descends.
// The upper view uses the actual clipped Mountain Foot shoreline.
{
 const top=trip.point(3,1);
 assert.equal(top.gate,1);
 for(let i=0;i<=100;i++){
  const out=trip.point(3,i/100),back=trip.point(3,1-i/100,true);
  assert(Math.abs(out.z-back.z)<.001&&Math.abs(out.y-back.y)<.001);
  if(out.gate>0)assert.equal(out.z,top.z);
 }
 const foot=Object.freeze({x:-20,y:0,z:350});
 const peaks={zone:3,area:0,peaks:{},p:foot};
 for(const other of [{area:-1},{area:1},{peaks:null},{hub:true},{p:{dead:true}}]){
  const g={...peaks,...other};trip.queueArrival(g);assert(!g.transit);
 }
 for(const action of ['play','cancel','skip','still','fps']){
  const g={...peaks},before=resumes;
  globalThis.__BF3.meta.camMode=action==='fps'?'fps':'far';
  trip.queueArrival(g);
  assert.equal(trip.enterArrival(g,action==='still',resume),action!=='still');
  const r=trip.current;
  if(r)assert.equal(r.pos.z,trip.landing.z);
  for(let i=0;i<230&&trip.current;i++){
   const {x,y,z}=r.pos;
   assert(y>=0&&y<=trip.landing.y&&x>=-120&&x<=-20&&z>=foot.z&&z<=trip.landing.z);
   if(z>535)assert(Math.abs(x+120)<10,'stay between the posts through the turn');
   if(z<384)assert(x>=-30,'clear the boulder');
   if(action==='fps'&&r.t>=.85)assert(!trip.camera(r));
   else assert(trip.camera(r).from.every(Number.isFinite));
   if(i===48&&action==='skip')trip.skip();
   if(i===48&&action==='cancel')trip.cancel();
   trip.step(g,1/60);
  }
  if(action==='play')assert.deepEqual([r.pos.x,r.pos.y,r.pos.z],[foot.x,foot.y,foot.z]);
  assert.equal(resumes,before+(action==='still'?0:1));assert(!g.transit&&!trip.current);
  assert.equal(g.p,foot);
 }
}
console.log('Frostfell lift, deck, camera, doorway, skip and mode guards passed.');
