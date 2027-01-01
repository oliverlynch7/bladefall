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


// The optional court marker is a local approach, never a ninth campaign
// gate. Switching chapters or going indoors must not strand the marker.
{
 require('../public/3d/expeditions.js');
 const m={zoneDone:{castle:true}};
 const stop={id:'crownfall',x:610,z:1448,tx:610,tz:1518};
 ward.hubArt.approaches=[stop];
 const previous=ward.departure;
 assert(!R.markCourt(ward,{zoneMax:7},false));
 assert(!R.markCourt(ward,m,true));
 assert.equal(ward.departure,previous);
 for(const key of ['_visit','_bellWar','riftHall','sparringRoom']){
  ward[key]=true;assert(!R.markCourt(ward,m,false));delete ward[key];
 }
 assert(R.markCourt(ward,m,false));
 assert.equal(ward.departure,stop);
 assert(!ward.gates.includes(stop));
 assert.equal(R.list(ward,zones).length,8);
 const posts=ward.walls.filter(o=>o.hubFixture==='crownfall');
 assert.equal(posts.length,2);
 assert(posts.every(o=>o.cameraSolid===false&&o.w===35&&o.d===49));
 const approaches=[[0,500],[0,1210],[131,1210],[0,1350],[554,1325],[0,137],...starts];
 for(const [x,z]of approaches){
  const p=ward.p={x,z};ward.cityGuide=null;
  for(let j=0;j<2400;j++){
   const q=R.target(ward);
   assert.equal(q.navLabel,'Crownfall');
   if(p.z>1250&&p.z<1600&&p.x>0&&p.x<700)assert(q.y<=70,'do not report Above on level ground');
   if(Math.hypot(stop.tx-p.x,stop.tz-p.z)<111)break;
   const dx=q.x-p.x,dz=q.z-p.z,d=Math.hypot(dx,dz);
   const blocked=ward.walls.find(o=>Math.abs(p.x-o.x)<o.w/2+13&&Math.abs(p.z-o.z)<o.d/2+13);
   if(blocked||!d||j===2399)assert.fail(JSON.stringify({x,z,px:p.x,pz:p.z,q,hit:blocked?.hubFixture}));
   p.x+=5*dx/d;p.z+=5*dz/d;
  }
 }
 assert(R.markCourt(ward,m,false));assert(!R.target(ward));
 assert(R.markCourt(ward,m,false));assert(R.pin(ward,1));
 assert.equal(ward.departure.zi,1);assert.notEqual(R.target(ward).navLabel,'Crownfall');
 console.log('Crownfall routes and solo, clear, indoor and campaign guards passed.');
}


// Exercise the game's own entry and payout callbacks. The displayed amount
// must follow the wallet calculation, including the player's gold bonuses.
{
 const from=entry.indexOf('function visitTides('),to=entry.indexOf('function expeditionKit(',from);
 assert(from>=0&&to>from);
 const stop={id:'crownfall'},record={crowns:0};
 let room,paid=0,writes=0,notice;
 const context={
  G:{hub:true,departure:stop,p:{}},MP:{active:false},mode:'play',meta:{},testActive:false,
  inReturnHub:()=>true,BFExpedition:global.BFExpedition,BFRoad:{book:()=>record},
  window:{__deepRoom:async opts=>{room=opts}},document:{querySelector:()=>null},
  beginPause(){},showGameUI(){},releaseKeyboard(){},resumePlay(){context.mode='play'},
  awardGold(base){const n=Math.round(base*1.12);paid+=n;return n},
  persist(){writes++},toast(text){notice=text}
 };
 vm.runInNewContext(entry.slice(from,to),context);
 const enter=()=>context.visitTides('crown');
 enter();assert(!room);
 context.meta.zoneDone={castle:true};
 context.MP.active=true;enter();assert(!room);
 context.MP.active=false;context.G.p.downed=true;enter();assert(!room);
 assert.equal(context.G.departure,stop);
 context.G.p.downed=false;enter();assert(room);assert(!context.G.departure);
 assert.equal(room.reward(8),1176);
 assert.equal(room.reward(8),undefined);
 room.close();assert.equal(context.mode,'play');
 assert.match(notice,/1176 gold/);assert.equal(room.reward(32),undefined);
 const road=context.G.departure={zi:4};
 enter();assert.equal(context.G.departure,road);
 assert.equal(room.reward(8),undefined);assert.equal(room.reward(128),1176);
 assert.deepEqual([paid,writes,record.crowns],[2352,2,136]);
 console.log('Crownfall solo entry and once-per-boss wallet checks passed.');
}

// The near bank must stay reachable before the Tidewatch bridge lowers,
// including from each open road. The route belongs to this hub visit.
{
 const F=require('../public/3d/frontier.js'),S=require('../public/3d/springfall.js');
 const marketFixtures=new vm.Script(entry.slice(begin,entry.indexOf('syncHubUpgradeFixtures();',finish)));
 const doors=new vm.Script(entry.slice(entry.indexOf("G.hubArt.approaches=[",finish),entry.indexOf('\n}',entry.indexOf("G.hubArt.approaches=[",finish))));
 const M=require('../public/3d/marsh.js');
 const I=require('../public/3d/isles.js');
 let walks=0,millWalks=0,schoolWalks=0,mailWalks=0,packetWalks=0;
 for(let stage=1;stage<=8;stage++){
  const g={hubArt:{lamps:[]},hubNpcs:[{id:'drillmaster'},{id:'mirror',x:610,z:425},{id:'sparring'}],p:{},gates:zones.map((z,i)=>({zi:i,open:i<=stage,done:i<stage}))};
  const m={zoneMax:stage,bellbridge:true,zoneDone:{}};
  city.build(g,m);g.hubArt.city.crew=[];
  marketFixtures.runInNewContext({G:g,solid:(x,z,w,d,h,hubFixture)=>g.walls.push({x,z,w,d,h,hubFixture})});
  F.eastQuay(g,m);
  doors.runInNewContext({G:g});
  const academy=R.academy(g);
  assert(academy&&!R.markStop(g,true,academy));
  if(S.unlocked(m))g.hubArt.westMill={...S.mill,id:'abbey',name:S.name};
  else assert(!R.mill(g));
  if(M.unlocked(m)&&g.hubArt.city?.port)g.hubArt.mailBoat={...M.dock,id:'marsh',name:'Mail boat'};
  if(I.unlocked(m)&&g.hubArt.city?.port)g.hubArt.packetBoat={...I.dock,id:'isles',name:'Packet ship'};
  assert.equal(!!R.packet(g),stage>=5);
  assert(!R.markStop(g,true,R.packet(g)));
  assert.equal(!!R.mail(g),stage>=5);
  assert(!R.markStop(g,true,R.mail(g)));
  const prior=g.departure||null;
  assert(!R.markStop(g,true,R.ferry(g)));
  for(const key of ['_visit','_bellWar','riftHall','sparringRoom']){
   g[key]=true;assert(!R.mail(g));assert(!R.packet(g));assert(!R.academy(g));assert(!R.markStop(g,false,academy));assert(!R.ferry(g));assert(!R.mill(g));assert(!R.markStop(g,false,R.ferry(g)));assert(!R.markStop(g,false,g.hubArt.westMill));delete g[key];
  }
  assert.equal(g.departure||null,prior);
  assert(R.markStop(g,false,R.ferry(g)));assert.equal(g.departure,g.hubArt.eastQuay);
  assert.equal(R.list(g,zones).length,8);
  assert.equal(!!g.walls.find(o=>o.hubFixture==='bridge-winch'),stage<5);
  function approaches(stop,label){
   let count=0;
   for(let start=-2;start<=Math.min(stage,7);start++){
    if(start<0)g.p={x:0,z:start===-1?500:126};else R.arrive(g,start);
    const p=g.p;p.y=0;g.cityGuide=null;
    for(let n=0;n<2300;n++){
     const q=R.target(g),d=Math.hypot(q.x-p.x,q.z-p.z);
     assert.equal(q.navLabel,label);
     const blocked=g.walls.find(o=>Math.abs(p.x-o.x)<o.w/2+13&&Math.abs(p.z-o.z)<o.d/2+13);
     if(blocked||n===2299)assert.fail(JSON.stringify({stage,start,px:p.x,pz:p.z,q,hit:blocked?.hubFixture}));
     if(stop.interact(g,{}))break;
     assert(d>0);
     if(start===-1&&p.x>160&&p.x<330)assert(p.z<259,'keep clear of the market awning');
     if(stage<5&&p.x>920)assert(p.z>28,'stay on the near bank');
     p.x+=5*(q.x-p.x)/d;p.z+=5*(q.z-p.z)/d;
    }
    count++;
   }
   return count;
  }
  walks+=approaches(F,'Chain ferry');
  assert(R.markStop(g,false,R.ferry(g)));assert.equal(g.departure,prior);
  assert(R.pin(g,0));assert(R.markStop(g,false,R.ferry(g)));R.clearStop(g,R.ferry(g));
  assert.equal(g.departure.zi,0);
  assert(R.markStop(g,false,R.ferry(g)));assert(R.pin(g,1));R.clearStop(g,R.ferry(g));assert.equal(g.departure.zi,1);
  const mill=R.mill(g);
  assert(!R.markStop(g,true,mill));
  if(!mill)continue;
  assert(R.markStop(g,false,R.ferry(g)));assert(R.markStop(g,false,mill));
  R.clearStop(g,R.ferry(g));assert.equal(g.departure,mill);
  millWalks+=approaches(S,S.name);
  R.clearStop(g,mill);assert.equal(g.departure.zi,1);
  assert(R.markStop(g,false,mill)&&R.markStop(g,false,academy));
  const school=g.hubArt.city.houses.find(o=>o.id==='drillmaster');
  schoolWalks+=approaches({interact:({p})=>Math.hypot(school.dx-p.x,school.dz-p.z)<109},school.name);
  R.clearStop(g,academy);assert.equal(g.departure.zi,1);
  if(R.packet(g)){
   assert(R.markStop(g,false,R.mail(g))&&R.markStop(g,false,R.packet(g)));
   packetWalks+=approaches(I,'Packet ship');
   R.clearStop(g,R.packet(g));assert.equal(g.departure.zi,1);
  }
  if(R.mail(g)){
   assert(R.markStop(g,false,mill)&&R.markStop(g,false,R.mail(g)));
   mailWalks+=approaches(M,'Mail boat');
   R.clearStop(g,R.mail(g));assert.equal(g.departure.zi,1);
  }
 }
 assert.equal(packetWalks,37);
 console.log('Isles packet ship · '+packetWalks+' walks to Rook after the bridge unlocks passed.');
 assert.equal(mailWalks,37);
 console.log('Marsh mail boat · '+mailWalks+' walks to Ina after the bridge unlocks passed.');
 console.log('Lionguard Academy · '+schoolWalks+' walks to the actual entrance and route restoration passed.');
 console.log('West mill · '+millWalks+' approaches and switching between optional trips passed.');
 console.log('East quay · '+walks+' approaches, bridge locks, party and chapter restoration passed.');
}
