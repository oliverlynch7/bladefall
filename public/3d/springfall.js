/* The dry mill road above Bellbridge. The roof walk is a rescue route first,
   a fast journey to the rebuilt hospice on later visits. */
(function(root){
'use strict';
const {hypot,abs,min,max,atan2,PI}=Math;
const pt=(x,z,y=0)=>({x,z,y}),dist=(a,b)=>hypot(a.x-b.x,a.z-b.z);
const name='Springfall',mill=pt(-439,119),start=pt(-132,864),west=pt(-485,387),east=pt(395,268);
const lift=pt(0,83),top=128,ward=pt(15,-218,top),court=pt(0,-1130,top),
 wheel=pt(-333,-1490,top),home=pt(0,-1895,top);
const incline=[[-88,top],[-388,0]];
const path=[ward,pt(366,-218,top),pt(366,-704,top),pt(0,-704,top),pt(0,-966,top)];
const unlocked=m=>m.zoneMax>=2||!!m.zoneDone?.hollow;
// These shrines belong to the optional journey, outside the eight campaign
// frames. Their receipts use the same per-mode ledger as the mainland.
const shrines=[
 ['Millrace',-277,311,0,'Mill channel','Check the west end of the stone bridge.'],
 ['Infirmary roof',437,-281,128,'East roof','Follow the red tiles east from Linn.'],
 ['Cloister',226,-1235,128,'Orren’s court','Once the gate opens, look east of the arch.'],
 ['Miller’s garden',-716,632,0,'Miller’s garden','Cross the small bridge in the west meadow.'],
 ['Herb dispensary',-486,-663,128,'Herb garden','Look west from the last roof before the gate.']
].map(([label,x,z,y,place,hint],i)=>({id:'SA-0'+(i+1),label,x,z,y,place,hint}));
const missing=m=>shrines.filter(o=>!m.riftShards?.includes(o.id));
// Journal clues describe the surrounding landmark, never a hidden map pin.
// Keep the shard IDs and the old names searchable on a returning character.
function lesson(m){
 const collected=shrines.filter(o=>m.riftShards?.includes(o.id)).length;
 const ready=!!m.classUnlocked?.healer,equipped=m.classId==='healer';
 const title=ready?(equipped?'Playing as Healer':'Healer unlocked'):'Healer · '+collected+' / 5 shards';
 const body=ready?(equipped?'Your staff or wand fires light bolts. A Healer takes 10% less damage.':
  'In Bellbridge, go northeast from the blue Waystone to Lionguard Academy. Talk to the Drillmaster, open Class trainer and equip Healer.'):
  'Collect five purple Rift Shards to unlock Healer. Each one saves as soon as you pick it up.';
 const rank=m.classes?.healer?.rank||1;
 const tip=!ready?'':rank<2?(equipped?'Your bolts hit harder at high health. ':'Fight with a staff or wand. ')+
  'At rank 2, choose Mend or Echoing Mend.':
  'Healing a wound or blocking damage with a ward earns a spark. At rank 6, sparks power your attack skill.';
 return {title,body,collected,ready,equipped,tip,rows:shrines.map(o=>({...o,found:!!m.riftShards?.includes(o.id)}))};
}
function collect(m,id){
 if(!shrines.some(o=>o.id===id))return;
 const shards=root.BFRiftShards,result=shards.collect(m.riftShards,null,id);
 if(result.outcome!=='found')return;
 m.riftShards=shards.bank(m.riftShards,result.pending);
 const left=missing(m),learned=!left.length&&!m.classUnlocked.healer;
 if(learned)m.classUnlocked.healer=true;
 return {learned,left};
}
function restore(s){
 const won=s?.won===true,safe=won||s?.safe===true,water=safe||s?.water===true;
 return {west:water||s?.west===true,water,safe,won};
}
function record(m){
 m.frontier||={};
 return m.frontier.abbey||=restore();
}
function build(g,m,api){
 const s=record(m),r=g.frontier={id:'abbey',passage:'UPSTREAM · THE MILL ROAD',state:s,clock:0,water:-18,
  walks:[],streets:[],posts:[],patients:[],raiders:[],running:false,flow:s.water?1:0,raised:s.water,
  tide:0,release:0,swirl:0};
 function floor(x,z,w,d,surface='meadow',h=0){
  const o={x,z,w,d,surface,h};
  if(h){Object.assign(o,{kind:'plat',checkpoint:surface!=='stair'});r.walks.push(o);g.obstacles.push(o)}
  else {r.streets.push(o);g.segments.push(o)}
  return o;
 }
 function block(x,z,w,d,h,type){
  const o={x,z,w,d,h,invisible:true,abbeyProp:type};
  g.walls.push(o);r.posts.push(o);return o;
 }
 // A dry rill divides the approach. Cross above it at two working aqueducts.
 floor(-134,808,354,290);floor(-133,551.5,148,223,'path');
 floor(-405,354,396,340);floor(53,358,520,164,'bridge');floor(454,318,282,328);
 floor(205,180,216,192,'path');floor(0,209,194,134,'path');
 floor(-642,518,78,112,'bridge');floor(-676,664,236,180,'garden');
 for(const [x,z] of [[-248,744],[-31,877],[-515,272],[517,196],[495,427],[-733,701]])block(x,z,40,40,164,'tree');
 // The lift and its return stair fill the same footprint at all times.
 r.lift={...lift,w:176,d:118,h:s.water?top:0,kind:'plat',surface:'lift'};
 g.obstacles.push(r.lift);
 if(s.water)stair(g);
 floor(0,-176,360,400,'infirmary',top);floor(254.5,-217,149,172,'roof',top);
 floor(436,-257,214,338,'roof',top);floor(365,-535,154,218,'bridge',top);
 floor(328,-736,350,184,'roof',top);floor(0,-719,306,322,'ward',top);
 floor(-238,-702,170,108,'bridge',top);floor(-428,-702,210,252,'garden',top);
 floor(0,-970,190,180,'bridge',top);
 r.gate=block(0,-1048,220,24,493,'gate');
 if(s.safe)openGate(g);
 floor(0,-1490,925,860,'cloister',top);
 for(const x of [-308,308])for(const z of [-1195,-1788])block(x,z,44,44,top+159,'pillar');
 for(const [x,z] of [[-130,-112],[115,-313],[495,-143],[475,-346],[430,-785],[-108,-602],[-115,-828]])block(x,z,28,28,top+86,'finial');
 Object.assign(g,{areaName:name,vertical:true,bounds:{minX:-870,maxX:770,minZ:-2000,maxZ:1010},
  startPos:{...start},lastSafe:{...start},goalPos:west,progressEnd:-1920,portal:null,portalPos:null,killGoal:0,haz:null,
  camYaw:PI,camPitch:.12,cityDistrict:'Water Meadows'});
 Object.assign(g.p,start,{vx:0,vz:0,vy:0,yaw:PI,onGround:true,invuln:1.5});Object.assign(g.cam,start);
 for(const dir of [-1,1]){
  const pos=s.won?pt(171*dir,-1826,top):s.safe?pt(51*dir,-938,top):pt(22,-218+dir*29,top);
  r.patients.push({...pos,dir,hp:90,stage:s.safe?path.length:1,rest:0,yaw:0});
 }
 if(!s.water){
  if(!s.west)api.spawn('grunt',-350,383,0,117,13);
  api.spawn('caster',451,311,0,92,12);
 }
 if(s.safe&&!s.won)engineer(g,api);
 return r;
}
function stair(g){
 const r=g.frontier;
 for(let j=1;j<=15;j++){
  const o={x:-88-10-(j-1)*20,z:84,w:20,d:108,h:top-j*8,kind:'plat',surface:'stair',deckProfile:incline,across:true,marketSlope:true};
  r.walks.push(o);g.obstacles.push(o);
 }
 const pad={x:-436,z:117,w:96,d:134,surface:'path',h:0};
 r.course=null;root.BFWalkGrades?.build(g);
 r.stairPad=pad;r.streets.push(pad);g.segments.push(pad);
}
function openGate(g){g.frontier.course=null;g.walls=g.walls.filter(w=>w!==g.frontier.gate)}
function engineer(g,api){
 const r=g.frontier,e=api.spawn('siegeknight',22,-1489,top,3580,32);
 Object.assign(e,{label:'ORREN · SIEGE ENGINEER',role:null,spec:null,kind:'walk',r:24,h:73,
  boss:true,speed:89,gear:{phase:'guard',t:.4,cycle:0,brace:0,footing:0,dx:0,dz:1},yaw:0});
 g.boss=r.engineer=e;
}
// A bend is usable only if the actual walk surface connects it. Never
// direct the player through the millrace, a closed gate or off a roof.
function course(r){
 const bends=[[-132,715],[-132,384],[-433,379],[-585,490],[-644,500],[-646,621],
  [0,359],[357,353],[364,240],[219,192],[0,187]].map(([x,z])=>pt(x,z));
 if(r.raised){
  bends.push(pt(-435,240),pt(-435,84),pt(0,83,top),...path,
   pt(-404,-702,top),pt(0,-640,top),pt(387,-303,top));
  if(r.state.safe)bends.push(pt(0,-1155,top),pt(0,-1395,top),pt(0,-1710,top),
   pt(401,-1395,top),pt(-401,-1395,top),pt(0,-1863,top));
 }
 // Keep turns away from the inside lip of a right angle. Sample the
 // union so a seam between two adjacent pieces is never treated as water.
 const walks=r.walks.concat(r.lift),all=walks.concat(r.streets);
 const covered=(x,z)=>all.some(o=>abs(x-o.x)<=o.w/2&&abs(z-o.z)<=o.d/2);
 const clearance=(x,z,m)=>covered(x-m,z)&&covered(x+m,z)&&covered(x,z-m)&&covered(x,z+m);
 return {bends,lower:true,walks,streets:r.streets,clearance,
  posts:r.posts.filter(o=>o!==r.gate||!r.state.safe)};
}
function guide(g){
 const r=g.frontier,s=r.state,p=g.p;
 if(!s.west)return [west,'West sluice'];
 if(!s.water)return [east,'East wheel'];
 if(!r.raised)return r.flow>0?[]:[lift,'Mill lift',48];
 if(s.won)return [home,'Hospice carriage',95];
 if(!s.safe){
  if(!r.running)return [ward,'Novice Linn'];
  if(r.rejoin)return [r.rejoin,'Rejoin the wounded',90];
  if(r.wait)return [];
  const stage=min(...r.patients.map(a=>a.stage));
  if(stage<path.length)return [path[stage],'Hospice bridge',45];
  return [r.raiders.find(e=>!e.dead),'Last raider',130];
 }
 // Once across, leave the approach and guard break up to the player.
 return p.z>-1038?[court,'Orren’s courtyard']:[];
}
function target(g){
 const r=g.frontier,[q,label,reach=77]=guide(g);
 if(!q||dist(q,g.p)<reach)return null;
 const c=r.course||=course(r);
 return root.BFFrontier.waypoint(c,g.p,q,label,c.bends);
}
function keepTogether(g){
 const r=g.frontier,p=g.p;
 // Only unfinished patients need a companion. Follow one until close
 // enough to walk together again, including when the other has arrived.
 const moving=r.patients.filter(a=>a.stage<path.length);
 if(r.rejoin&&(!moving.includes(r.rejoin)||dist(r.rejoin,p)<135))r.rejoin=null;
 const behind=moving.find(a=>dist(a,p)>257||p.y<95);
 r.rejoin||=behind;
 const stage=min(...r.patients.map(a=>a.stage)),bend=path[stage];
 // Slow down only for someone behind us. A patient rounding the next
 // corner ahead of the player should never cause a wait instruction.
 r.wait=!r.rejoin&&!!bend&&(dist(bend,p)<45||moving.some(a=>
  a.stage===stage&&dist(a,bend)>dist(p,bend)&&dist(a,p)>(r.wait?120:210)));
}
function objective(g){
 const r=g.frontier,s=r.state;
 if(s.won)return ['The hospice is open',g.p.y<100?'Take the west ramp to the roofs':'The carriage at the north end returns to Bellbridge'];
 if(!s.west)return ['Open the west sluice','Follow the path north, then turn left'];
 if(!s.water)return ['Turn the east wheel','Cross the stone bridge to the east'];
 if(!r.raised)return ['Ride the mill lift',r.flow>0?'Stay on the lift':'Take the inner path to the wooden lift'];
 if(g.p.y<100)return ['Climb the west ramp','Take the stone slope up from the west meadow'];
 if(!s.safe){
  if(!r.running)return ['Speak to Novice Linn','Find the infirmary above the mill'];
  if(r.rejoin)return ['Rejoin the wounded','Nell and Bram stop when you get too far away'];
  if(r.patients.some(a=>a.rest>0))return ['Keep the raiders back','Linn is tending the wounded'];
  if(r.patients.every(a=>a.stage>=path.length))return ['Secure the crossing','Defeat the remaining raiders'];
  if(r.wait)return ['Wait for Nell and Bram','Defend them until they catch up'];
  return ['Walk with the wounded','Stay close and fight off the raiders'];
 }
 if(g.p.z>-1038)return ['Enter Orren’s courtyard','Cross the north bridge and dodge his water jet'];
 return ['Defeat Engineer Orren','Open the west spillway or attack up close'];
}
function tasks(g){
 const s=g.frontier.state;
 return [{title:'Bring water back to the mill',done:s.water},{title:'Help Linn evacuate the infirmary',done:s.safe},{title:'Reopen Springfall Hospice',done:s.won}];
}
function interact(g,api){
 const p=g.p,r=g.frontier;
 function use(q,label,act,range=94){
  return dist(q,p)<range&&abs(p.y-q.y)<47?{...q,y:q.y+49,label,act}:null;
 }
 if(!r)return g.hubArt?.westMill?use(mill,'Visit Springfall with Ada',api.abbey,96):null;
 const s=r.state;
 return use(start,'Return to Bellbridge',api.leave,110)||
  (!s.west&&use(west,'Open the west sluice',()=>{
    if(s.west)return;
    s.west=true;api.save();api.sound('wallbreak');api.tell('The channel runs east. Turn the brass wheel across the bridge.','Water Meadows');
  }))||
  (!s.water&&use(east,s.west?'Turn the east wheel':'Open the west sluice first',()=>{
    if(!s.west||s.water)return;
    s.water=true;api.save();api.bell();api.tell('Step into the cage below the waterwheel. I need a hand up here!','Linn · Infirmary');
  }))||
  (s.water&&!r.raised&&r.flow===0&&use(lift,'Ride the mill lift',()=>{
    if(!r.raised&&r.flow===0&&p.onGround){r.flow=.001;api.sound('wallbreak')}
  },55))||
  (!s.safe&&!r.running&&use(ward,'Help Linn move the wounded',()=>{
    if(r.running||s.safe)return;
    r.running=true;api.bell();api.tell('Stay near Nell and Bram. I’ll treat their wounds. Keep those soldiers away!','Novice Linn');
    raid(g,api,1);
  },119))||
  (s.safe&&!s.won&&use(wheel,r.release>0?'Refilling · '+Math.ceil(r.release)+'s':'Release the cloister spillway',()=>{
    if(r.release>0||!r.engineer||r.engineer.dead)return;
    r.release=6;r.tide=1.5;r.washHit=false;api.sound('wallbreak');
  },114))||
  (s.won&&use(home,'Ride back to Bellbridge',api.leave,116))||null;
}
function raid(g,api,n){
 const r=g.frontier;r.wave=n;
 const list=n===1?[[394,-172],[390,-360]]:[[264,-761],[-57,-714]];
 for(const [x,z] of list){
  const e=api.spawn('grunt',x,z,top,132,13);
  e.raider={swing:0,cool:.48,patient:r.raiders.length%2};e.speed=88;e.kind='walk';e.spec=null;e.role=null;
  r.raiders.push(e);
 }
}
function escort(g,dt,api){
 const r=g.frontier;
 for(const a of r.patients){
  const q=path[a.stage];
  if(a.rest>0){a.rest=max(0,a.rest-dt);a.hp=min(90,a.hp+dt*30);continue}
  if(!q||dist(a,g.p)>257||g.p.y<95)continue;
  const dx=q.x+a.dir*(a.stage===1||a.stage===3?0:25)-a.x,dz=q.z+a.dir*(a.stage%2?25:0)-a.z,d=hypot(dx,dz);
  if(d<4){a.stage++;continue}
  a.yaw=atan2(dx,dz);a.x+=dx/d*dt*83;a.z+=dz/d*dt*83;
 }
 if(r.wave===1&&r.patients.some(a=>a.z<-435)){raid(g,api,2);api.tell('The last bridge is held. Cut through to the northern arch!','Linn')}
 if(r.patients.every(a=>a.stage===path.length&&a.rest<=0)&&r.raiders.every(e=>e.dead)){
  r.running=false;r.state.safe=true;openGate(g);engineer(g,api);api.bell();api.save();
  api.tell('Everyone’s across. Get Orren in front of the west spillway, then open it!','Linn · Crossing secure');
 }
}
// The shield takes reduced damage from the front. Blows up close build
// pressure even through the guard. A cross-current has the same effect.
function expose(e,api){
 Object.assign(e.gear,{phase:'slip',t:2.65,brace:0,footing:5.6});e.windT=0;e.atkTimer=2.65;
 api.burst(e.x,e.y+32,e.z,'#9feaf4',17);api.sound('wallbreak');
}
function hit(e,source,damage,api){
 const a=e.gear;
 if(!a||!(damage>0)||!source)return 1;
 if(a.phase==='slip')return 1.36;
 const dx=source.x-e.x,dz=source.z-e.z,d=hypot(dx,dz);
 if(d<123&&a.footing<=0){
  a.brace+=Math.min(1,damage/20);
  if(a.brace>=3){expose(e,api);return 1.36}
  return 1;
 }
 return dx*a.dx+dz*a.dz>0&&a.phase!=='recover'?.48:1;
}
function cue(e){
 const a=e.gear;
 if(a.phase==='slip')return {text:'Off balance · Strike now',safe:true};
 if(a.phase==='wind')return {text:a.bash?'Step back from the shield':'Sidestep the water jet'};
 if(a.phase==='guard')return {text:a.brace?'Break his guard · '+Math.ceil(3-a.brace)+' close hits':'Draw him to the west spillway'};
 return null;
}
function defend(g,e,dt,speed,api){
 const r=g.frontier,p=g.p,f=e.raider;
 const patient=f&&r.patients[f.patient];
 const target=patient&&(dist(e,patient)>345||!patient.rest&&dist(e,p)>108)?patient:p;
 const dx=target.x-e.x,dz=target.z-e.z,d=max(.1,hypot(dx,dz)),a=e.gear;
 e.lunge=max(0,e.lunge-dt);e.atkTimer=max(0,e.atkTimer-dt);
 if(f){
  f.cool-=dt;
  if(f.swing>0){
   f.swing-=dt;e.windT=max(0,f.swing);
   if(f.swing>0)return;
   f.cool=1.1;e.lunge=.28;
   if(dist(e,f.aim)>77||!api.clear(e,f.aim))return;
   if(f.aim===p)api.hurt(e.dmg,e.x,e.z,e);
   else if(!patient.rest){
    patient.hp-=api.tend?api.tend(patient,26,e):26;api.burst(patient.x,top+25,patient.z,'#f9ad70',5);
    if(patient.hp<=0){patient.hp=0;patient.rest=3;api.tell('I have them. Keep the soldiers off us.','Linn')}
   }
   return;
  }
  e.yaw=atan2(dx,dz);
  if(d>51&&dist(e,patient)<495)api.move(e,dx,dz,speed,dt,min(220,d));
  else if(d<=51&&f.cool<=0){f.aim=target;e.windMax=e.windT=f.swing=.63;e.teleX=dx/d;e.teleZ=dz/d}
  return;
 }
 a.t-=dt;a.footing=max(0,a.footing-dt);
 if(a.phase==='slip'||a.phase==='recover'){
  if(a.t<=0){a.phase='guard';a.t=.65}return;
 }
 if(a.phase==='guard'){
  if(p.z>-1038||abs(e.y-p.y)>57)return;
  e.yaw=atan2(dx,dz);a.dx=dx/d;a.dz=dz/d;
  if(d>92&&p.z<-1110)api.move(e,dx,dz,speed,dt,min(268,d));
  if(a.t<=0&&d<622){
   a.bash=d<138;a.phase='wind';a.t=e.windT=e.windMax=a.bash?.69:1.06;
   e.teleX=a.dx;e.teleZ=a.dz;
  }
  return;
 }
 if(a.phase==='wind'){
  e.windT=max(0,a.t);if(a.t>0)return;
  e.lunge=.4;
  if(a.bash){
   if(d<151&&dx*a.dx+dz*a.dz>-.14*d&&api.clear(e,p))api.hurt(e.dmg*1.15,e.x,e.z,e);
  }else{
   const along=dx*a.dx+dz*a.dz;
   r.jet={x:e.x,z:e.z,dx:a.dx,dz:a.dz,t:.43};
   if(along>0&&along<710&&abs(dx*a.dz-dz*a.dx)<45&&api.clear(e,p))api.hurt(e.dmg,e.x,e.z,e);
  }
  a.phase='recover';e.atkTimer=a.t=1.25;
 }
}
function step(g,dt,api){
 const r=g.frontier,p=g.p,s=r.state;
 if(p.dead)return;
 r.clock+=dt;
 if(r.flow>0&&!r.raised){
  r.flow=min(1,r.flow+dt*.45);const t=r.flow;
  const h=top*t*t*(3-2*t);
  Object.assign(p,{x:0,z:lift.z,y:h,vy:0,vx:0,vz:0,onGround:true});
  r.lift.h=h;
  if(t===1){r.raised=true;stair(g);g.lastSafe={...lift,y:top};api.bell()}
 }
 if(r.running)escort(g,dt,api);
 if(r.running)keepTogether(g);
 r.release=max(0,r.release-dt);r.tide=max(0,r.tide-dt);
 if(r.jet&&(r.jet.t-=dt)<=0)r.jet=null;
 const e=r.engineer;
 if(e&&!e.dead&&r.tide&&!r.washHit&&abs(e.z-wheel.z)<114&&e.x<-389+(1.5-r.tide)*820){
  expose(e,api);r.washHit=true;
 }
 if(e?.dead&&!s.won){
  s.won=true;r.jet=null;
  for(const a of r.patients)Object.assign(a,pt(171*a.dir,-1826,top),{yaw:0,hp:90});
  api.winAbbey();
 }
 g.cityDistrict=p.z<-1050?'Spillway Cloister':p.z<-547?'Hospice Bridge':p.z<-47?'Infirmary Roofs':p.z<301?'The High Mill':'Water Meadows';
 g.goalPos=guide(g)[0]||(!s.won&&s.safe?e:null);
}
function fallback(g,box){
 const r=g.frontier;
 box(0,-26,-436,4800,12,5500,'#407b7a');
 for(const o of r.posts)if(o!==r.gate||!r.state.safe)box(o.x,o.h*.5,o.z,o.w,o.h,o.d,'#63977c');
 for(const q of [start,west,east,ward,wheel,home])box(q.x,q.y+28,q.z,17,56,18,'#9d6c46','#ffcf69',.7);
 for(const q of r.patients)box(q.x,q.y+22,q.z,20,44,20,'#5ac5ac');
 if(r.tide)box(0,top+3,wheel.z,850,6,208,'#5adddf');
 if(r.jet)for(let i=0;i<710;i+=21)box(r.jet.x+r.jet.dx*i,top+35,r.jet.z+r.jet.dz*i,24,16,24,'#75e3fe');
}
const api={target,incline,shrines,missing,lesson,collect,build,step,interact,fallback,cue,defend,hit,tasks,objective,restore,record,unlocked,mill,start,west,east,lift,ward,wheel,home,name};
root.BFSpringfall=api;
if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
