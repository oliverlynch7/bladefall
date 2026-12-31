const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const R=require('../public/3d/departures.js');
const root={BFDepartures:R};
vm.runInNewContext(fs.readFileSync(require.resolve('../public/3d/houses.js'),'utf8'),{window:root});
vm.runInNewContext(fs.readFileSync(require.resolve('../public/3d/bellbridge.js'),'utf8'),{window:root});
const city=root.BFBellbridge;
const zones=R.routes.map(([name])=>({name}));
for(const legacy of [false,true])for(let stage=1;stage<=8;stage++){
 const g={hubArt:{},hubNpcs:[{id:'drillmaster'}],walls:[],segments:[],rooms:[],p:{},gates:zones.map((z,i)=>({zi:i,open:i<=stage,done:i<stage}))};
 const m={zoneMax:stage,bellbridge:!legacy,zoneDone:{}};
 city.build(g,m);
 const rows=R.list(g,zones);
 assert.equal(rows.length,8);
 assert.equal(rows.find(q=>q.next)?.i,stage<8?stage:undefined);
 for(const r of rows){
  assert.equal(r.open,r.i<=stage);
  assert.equal(R.pin(g,r.i),r.open);
  if(!r.open)assert(r.lock.length>20);
 }
 for(let i=0;i<3;i++){
  const r=rows[i];g.p={};R.arrive(g,i);
  if(!r.open)assert.deepEqual(g.p,{});
  else assert(g.p.yaw===(i===0?Math.PI:Math.PI/2));
  g.roadCrossed=null;
  const step=k=>Object.assign(g.p,{x:r.x+(i?k:0),z:r.z-(i?0:k)});
  for(let k=236;k>0;k-=4){
   const {x,z}=step(k);
   const hit=g.walls.find(o=>Math.abs(x-o.x)<o.w/2+14&&Math.abs(z-o.z)<o.d/2+14);
   if(!r.open&&hit?.hubFixture==='closed gate')break;
   assert(!hit,'blocked gate '+i+' at '+x+' '+z+' '+hit?.hubFixture);
   assert(g.segments.some(o=>Math.abs(x-o.x)<=o.w/2&&Math.abs(z-o.z)<=o.d/2));
  }
  step(0);assert.equal(!!R.crossing(g),r.open);assert(!R.crossing(g));
  step(180);assert(!R.crossing(g));step(0);assert.equal(!!R.crossing(g),r.open);
 }
}
console.log('All 8 clearance states and old heroes matched. Three physical road approaches, return headings and repeat crossing latches passed.');

for(const stage of [2,3,4,5,6,7]){
 const g={hubArt:{},hubNpcs:[{id:'drillmaster'}],walls:[],segments:[],rooms:[],p:{},gates:zones.map((z,i)=>({zi:i,open:i<=stage,done:i<stage}))};
 city.build(g,{zoneMax:stage,bellbridge:true,zoneDone:{}});
 for(const i of [3,4,5,6,7]){
  const [x]=R.sites[i];g.p={};R.arrive(g,i);
  if(stage<i){assert.deepEqual(g.p,{});continue;}
  assert.deepEqual([g.p.x,g.p.y,g.p.z,g.p.yaw],[i===4?x+232:x,i<5||i===7?72:0,i<5||i===7?-1600:-487,0]);
  assert(!g.walls.some(w=>Math.abs(w.x-g.p.x)<w.w/2+16&&Math.abs(w.z-g.p.z)<w.d/2+16));
 }
}
console.log('Watchtower and Tidewatch gates and five landing positions passed.');

global.BFBellbridge=city;
// Entry prompts sit in front of the prop. Exercise the real lift posts,
// moorings, Waystone and signal tower footprint as installed in the game.
const entry=fs.readFileSync(require.resolve('../public/3d/index.html'),'utf8');
const begin=entry.indexOf("solid(0,30,76,76,195,'waystone')");
const finish=entry.indexOf('for(const n of G.hubNpcs)',begin);
assert(begin>0&&finish>begin);
const fixtures=new vm.Script(entry.slice(begin,finish));
let pairs=0;
for(let stage=1;stage<=7;stage++){
 const g={hubArt:{},hubNpcs:[{id:'drillmaster'}],walls:[],segments:[],rooms:[],p:{},gates:zones.map((z,i)=>({zi:i,open:i<=stage,done:i<stage}))};
 city.build(g,{zoneMax:stage,bellbridge:true,zoneDone:{}});
 g.hubArt.city.crew=[];
 fixtures.runInNewContext({G:g,solid:(x,z,w,d,h,hubFixture)=>g.walls.push({x,z,w,d,h,hubFixture})});
 for(let n=0;n<=stage;n++){
  assert(R.pin(g,n));
  for(let start=-1;start<=stage;start++){
   if(start===-1)g.p={x:0,z:126};
   else R.arrive(g,start);
   const p=g.p;
   const info=()=>JSON.stringify({stage,start,n,x:p.x,z:p.z,guide:R.target(g)});
   for(let frame=0;frame<2300;frame++){
    const q=R.target(g),dx=q.x-p.x,dz=q.z-p.z,d=Math.hypot(dx,dz);
    if(q.zi===n&&d<70)break;
    assert(d>0&&frame<2299,info());
    p.x+=dx/d*5;p.z+=dz/d*5;
    const hit=g.walls.find(o=>Math.abs(p.x-o.x)<o.w/2+14&&Math.abs(p.z-o.z)<o.d/2+14);
    if(hit)assert.fail(info()+' blocked by '+hit.hubFixture);
    if(Math.abs(p.x)>920||p.z<-650)assert(g.segments.some(o=>Math.abs(p.x-o.x)<=o.w/2&&Math.abs(p.z-o.z)<=o.d/2),info());
   }
   pairs++;
  }
 }
}
console.log('All '+pairs+' pinned walks from the square and each unlocked road clear the hub walls');

// A visitor leaving a new outer ward must be able to join any pinned route.
const ward={hubArt:{},hubNpcs:[{id:'drillmaster'}],gates:zones.map((z,i)=>({zi:i,open:true}))};
city.build(ward,{zoneMax:8,bellbridge:true,zoneDone:{}});
const starts=[[-4500,690],[-4160,1110],[-3720,1610],[-3015,2810],[-1990,3250],
 [-800,2840],[-1150,-2235],[-3090,-2270],[-2010,-2720],[1770,1720]];
for(let i=0;i<8;i++){
 assert(R.pin(ward,i));
 for(const [x,z]of starts){
  const p=ward.p={x,z};ward.cityGuide=null;
  for(let j=0;j<2300;j++){
   const q=R.target(ward),dx=q.x-p.x,dz=q.z-p.z,d=Math.hypot(dx,dz);
   if(q.zi===i&&d<70)break;
   const blocked=ward.walls.find(o=>Math.abs(p.x-o.x)<o.w/2+14&&Math.abs(p.z-o.z)<o.d/2+14);
   if(blocked||!d||j===2299)assert.fail(JSON.stringify({i,x,z,px:p.x,pz:p.z,q,hit:blocked?.hubFixture}));
   p.x+=5*dx/d;p.z+=5*dz/d;
  }
 }
}

console.log('All '+starts.length*8+' paths from the outer wards led to the pinned gates.');

// Use the same Market fixtures as the full city, including the ones
// installed at the end of enterWaystation outside the parcel plan.
{
 const g={hubArt:{},hubNpcs:[{id:'drillmaster'}],p:{x:0,z:500},gates:zones.map((z,i)=>({zi:i,open:i<=1,done:i===0}))};
 city.build(g,{zoneMax:1,bellbridge:true,zoneDone:{}});
 for(const [x,z,w,d] of [[-445,-325,132,95],[-300,-315,12,12],[-765,-455,12,12],[-765,496,12,12],[-206,40,64,35],[0,30,76,76]])g.walls.push({x,z,w,d});
 assert.equal(g.departure.zi,1);
 const route=R.target(g);
 assert(route.z<0&&route.x<0,'head through the market before turning west');
 assert(!R.pin(g,2),'closed causeway cannot replace the active route');
 const flags=[-1090,-1650,-2290,-2930,-3390];
 for(let step=0;step<1000;step++){
  const q=R.target(g),p=g.p,len=Math.hypot(q.x-p.x,q.z-p.z);
  if(q.zi===1&&len<68)break;
  assert(len>0&&step<999,'the signed walk must reach the correct gate');
  p.x+=6*(q.x-p.x)/len;p.z+=6*(q.z-p.z)/len;
  assert(!g.walls.some(o=>Math.abs(p.x-o.x)<o.w/2+14&&Math.abs(p.z-o.z)<o.d/2+14),'walkable arrow segment');
  if(p.x<=flags[0]){
   assert(Math.abs(p.z-g.departure.z)<93,'on Windward Road at '+flags[0]);
   flags.shift();
  }
 }
 assert.equal(flags.length,0);
 Object.assign(g.p,{x:-1500,z:465});
 assert(R.target(g).x<g.p.x,'keep the southern shortcut from the warehouse street');

}
