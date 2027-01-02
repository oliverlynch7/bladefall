const assert=require('node:assert/strict');
const T=require('../public/3d/transit.js');
let panels=0,commits=0,returns=0;
global.document={body:{appendChild(){panels++},classList:{add(){},remove(){}}},createElement(){return {remove(){panels--},setAttribute(){},style:{setProperty(){}},querySelector(){return {}}}}};
global.addEventListener=global.removeEventListener=()=>{};
global.innerWidth=1440;global.innerHeight=900;
const callbacks={commit(){commits++},back(){returns++}};
for(const id of Object.keys(T.routes).map(Number)){
 const gate={zi:id,open:false},g={p:{x:13,z:82},hubArt:{city:{}},gates:[gate]};
 const start=opts=>T.start(g,gate,{...callbacks,...opts});
 assert(!start());gate.open=true;
 assert(!T.allowed(g,{...gate}));g.p.downed=true;assert(!start());delete g.p.downed;
 for(const reduce of [false,true]){
  const before=commits;
  assert(start({reduce}));assert(!start());
  assert.equal(panels,1);
  T.skip();T.step(g,.2);assert(g.transit.t<.08);
  document.hidden=true;T.step(g,10);document.hidden=false;
  const t=g.transit.t;assert(t<.08);
  const n=returns;T.cancel();T.cancel();assert.equal(returns,n+1);
  assert.deepEqual([panels,T.current,g.transit,commits],[0,null,null,before]);
  assert.deepEqual(g.p,{x:13,z:82});
  assert(start({repeat:true}));gate.open=false;T.step(g,.1);gate.open=true;
  assert.equal(returns,n+2);assert.equal(commits,before);
  assert(start({repeat:true}));T.step({},5);assert(!T.current&&!g.transit);
  assert(start({reduce}));let last=null;
  for(let i=0;i<900&&T.current;i++){
   const r=g.transit,p=r.pos,cam=T.camera(r);
   assert([p.x,p.y,p.z,p.yaw,...cam.from,...cam.look,cam.fov].every(Number.isFinite));
   if(last)assert(Math.hypot(last.x-p.x,last.y-p.y,last.z-p.z)<32);
   if(last&&id===3)assert(last.y<p.y&&last.z>p.z);
   last=p;T.step(g,1/60);
  }
  assert.equal(commits,before+1);assert(!T.current&&panels===0);
  assert(start({repeat:true,reduce}));T.skip();T.step(g,.001);T.step(g,17);T.cancel();
  assert.equal(commits,before+2);assert(!T.current&&panels===0);
 }
 if(T.routes[id].home){
  const before=commits;
  assert(start({inbound:true,repeat:true}));
  const origin={...g.transit.pos};
  T.step(g,.75);
  const p=g.transit.pos;
  if(id===0)assert(p.z<origin.z&&p.yaw===Math.PI);
  else if(id<=2)assert(p.x>origin.x&&p.yaw===Math.PI/2);
  else if(id===5||id===6)assert(p.z>origin.z&&Math.cos(p.yaw)>0);
  else assert(p.z>origin.z&&p.yaw===0);
  for(let i=0;i<=60;i++){
   const t=i/60,pos=T.point(id,t,true),camera=T.camera({id,t,inbound:true,pos});
   assert([pos.x,pos.y,pos.z,pos.yaw,...camera.from,...camera.look,camera.fov].every(Number.isFinite));
   if(id!==4){
    const back=T.point(id,1-t);
    assert(Math.hypot(pos.x-back.x,pos.y-back.y,pos.z-back.z)<1e-6);
    assert(Math.cos(pos.yaw-back.yaw)<-.999);
   }
  }
  T.step(g,60);
  assert(!g.transit&&!T.current);assert.equal(commits,before+1);
 }
 // Campaign first visits expose skip, and double input only commits once.
 const first=commits;
 assert(start({skippable:true}));
 T.skip();T.skip();T.step(g,0);T.step(g,2);assert.equal(commits,first+1);
 const valid=()=>true;
 T.invite(g,id,valid,()=>{});assert.equal(panels,1);
 T.watch(g,true);assert.equal(panels,1);
 T.watch({},true);assert.equal(panels,0);
 T.invite(g,id,valid,()=>{});T.invite(g,null,valid,()=>{});
 assert.equal(panels,0);
}
console.log('Transit routes',Object.keys(T.routes),'locked, stale, interrupted, canceled, reduced, full and replay trips OK');

for(const open of [false,true])for(const abbey of [false,true])for(const drowned of [false,true]){
 const g={hubArt:{city:{}},gates:[{zi:7,open}]};
 const m={frontier:{abbey:{won:abbey},drowned:{won:drowned}}},copy=JSON.stringify(m);
 const crew=g.hubArt.city.crew=T.muster(g,m);
 assert.equal(crew.length,open?3+Number(abbey)+Number(drowned):0);
 assert.equal(crew.some(n=>n.id==='nessa'),open&&drowned);
 assert.equal(crew.some(n=>n.id==='linn'),open&&abbey);
 assert.equal(crew.some(n=>n.standard),open);
 for(let i=0;i<=60;i++){
  const pos=T.point(7,i/60);g.transit={id:7,pos};
  const rows=[...T.column(g),pos];
  for(const n of rows){
   assert.equal(n.y,T.roadHeight(n.z));
   assert(Math.abs(n.x-pos.x)<113);
   for(const q of rows)if(q!==n)assert(Math.hypot(n.x-q.x,n.z-q.z)>43);
  }
 }
 assert.equal(JSON.stringify(m),copy);
}
console.log('All 8 muster combinations at 61 positions, party width, separation, progression and return passed');
