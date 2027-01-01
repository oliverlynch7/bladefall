/* Optional voyages. The campaign scene and the original coastal dive never
   share a map, checkpoint or completion flag with the sunken capital. */
(function(root){
'use strict';
const {min,max,hypot,abs,sin,cos,atan2,PI}=Math;
const near=(a,b,r)=>hypot(a.x-b.x,a.z-b.z)<r;
const point=(x,z,y=0)=>({x,z,y});
const dock=point(987,319),pier=point(0,866,96),drum=point(494,-386,96),
 skiff=point(-567,220,96),court=point(0,-1500),home=point(0,-1850);
const name='The Drowned Kingdom';
function restore(data){
 const d=data?.drowned;
 return {...(root.BFIsles?{isles:root.BFIsles.restore(data?.isles)}:{}),...(root.BFMarsh?{marsh:root.BFMarsh.restore(data?.marsh)}:{}),...(root.BFSpringfall?{abbey:root.BFSpringfall.restore(data?.abbey)}:{}),drowned:{drained:d?.drained===true||d?.won===true,ringer:d?.ringer===true,won:d?.won===true}};
}
function record(meta){
 if(!meta.frontier?.drowned)meta.frontier=restore(meta.frontier);
 return meta.frontier.drowned;
}
// The same mooring drives the Journal, drum, interaction and safe return.
function eastQuay(g,meta){
 const drumX=dock.x+68;
 g.hubArt.eastQuay={...dock,id:'drowned',name:'Chain ferry',drumX,lit:record(meta).won};
 g.walls.push({x:drumX-5,z:dock.z,w:58,d:192,h:74,invisible:true,hubFixture:'chain-drum'});
}
// Identical coordinates drive collision, navigation and the art pass.
function build(g,m,api){
 const state=record(m);
 const r=g.frontier={id:'drowned',passage:'DOWNRIVER · CHAIN FERRY',state,water:state.drained?-13:81,drain:0,walks:[],streets:[],
  posts:[],arches:[],barges:[],clock:0,falls:0,warning:0,hooks:[],lower:false};
 function high(x,z,w,d,kind='roof',h=96){
  const ob={x,z,w,d,h,kind:'plat',surface:kind,checkpoint:kind==='roof'||kind==='pier'};
  g.obstacles.push(ob);r.walks.push(ob);return ob;
 }
 function low(x,z,w,d,kind='street'){
  const s={x,z,w,d,surface:kind};r.streets.push(s);return s;
 }
 function block(x,z,w,d,h,kind){
  const o={x,z,w,d,h,invisible:true,frontierProp:kind};r.posts.push(o);g.walls.push(o);
 }
 high(0,820,345,226,'pier');high(0,599,154,216,'planks');
 high(0,318,384,346);high(-296,306,208,117,'planks');high(-535,234,270,300);
 high(273,255,162,138,'planks');high(484,197,260,322);high(468,-72,130,216,'planks');
 high(468,-345,324,330);
 for(const x of [-134,134]){block(x,413,32,32,185,'bollard');block(x,203,40,40,256,'spire')}
 for(const [x,z,h] of [[-618,341,212],[389,305,220],[573,99,175],[574,-444,288],[372,-233,193]])block(x,z,40,40,h,'spire');
 // Two stone slipways on the original stair footprints. Retain the individual
 // masonry blocks for cover and the fallback renderer. A shared profile keeps
 // feet on one plane all the way from the roof to the street in either direction.
 function slipway(across,upper,center){
  const run=264,width=116,profile=[[upper,96],[upper-run,0]];
  for(let i=0;i<11;i++){
   const along=upper-12-i*24;
   const o=across?high(along,center,24,width,'stair',88-i*8):high(center,along,width,24,'stair',88-i*8);
   Object.assign(o,{deckProfile:profile,across,marketSlope:true});
  }
 }
 slipway(true,306,-375);
 slipway(false,84,-514);
 root.BFWalkGrades?.build(g);
 low(0,-257,1420,814);
 block(-215,-278,164,174,430,'tower');
 for(const x of [-381,381])block(x,-578,132,118,245,'house');
 for(const [x,z] of [[-120,-40],[141,-104],[-271,-472],[195,-535]])block(x,z,40,40,138,'column');
 // Two shallow barrel vaults. The failing one always leaves the other route.
 low(0,-703,524,78);
 r.arches=[low(-125,-878,191,272,'arch'),low(125,-878,191,272,'arch')];
 low(0,-1055,524,82);
 low(0,-1526,1160,860,'court');
 for(const x of [-410,410])for(const z of [-1212,-1815])block(x,z,64,64,185,'column');
 for(const x of [-190,190])block(x,-1520,54,54,172,'anchor');
 for(const dir of [-1,1]){
  const hull={x:dir*478,z:-1518+dir*164,w:146,d:118,h:27,kind:'plat',surface:'barge',side:dir};
  r.barges.push(hull);
 }
 // Isolated side mode. Leave all story and trial portal triggers empty.
 Object.assign(g,{areaName:name,vertical:true,bounds:{minX:-810,maxX:810,minZ:-2050,maxZ:1060},
  startPos:{...pier},lastSafe:{...pier},goalPos:{...court},progressEnd:-1956,portal:null,portalPos:null,killGoal:0,haz:null,
  camYaw:PI,camPitch:.12,cityDistrict:'The Chain Landing'});
 Object.assign(g.p,pier,{vx:0,vz:0,vy:0,yaw:PI,onGround:true,invuln:1.5});
 Object.assign(g.cam,pier);
 r.guard=state.drained?null:hookFoe(g,api,false);
 if(!state.won){
  api.spawn('revenant',500,167,96,205,24);
  api.spawn('caster',474,-292,96,142,22);
 }
 if(state.drained)openStreets(g,api);
 return r;
}
function hookFoe(g,api,admiral){
 const e=admiral?api.spawn('siegeknight',0,-1575,0,11800,68):api.spawn('sentinel',0,297,96,875,38);
 Object.assign(e,{label:admiral?'ADMIRAL VOSS':'CHAIN WARDEN',role:null,spec:null,kind:'walk',r:admiral?29:21,h:admiral?87:57,
  boss:admiral,elite:!admiral,speed:admiral?100:76,hook:{admiral,phase:'watch',timer:.4,cycle:0},yaw:0});
 g.frontier.hooks.push(e);if(admiral)g.boss=e;
 return e;
}
function openStreets(g,api){
 const r=g.frontier;if(r.lower)return;
 r.lower=true;r.water=-13;g.segments.push(...r.streets);g.obstacles.push(...r.barges);
 if(!r.state.won){
  api.spawn('revenant',-84,-402,0,245,28);
  api.spawn('caster',227,-617,0,162,22);
  api.spawn('bones',-130,-629,0,216,26);
  r.admiral=hookFoe(g,api,true);
 }
}
// A bearing to the wheel from the landing cuts straight across open water.
// Use roof corners, the two landings and the streets revealed by the tide.
// Arches are a player choice until the bell or the collapse gives a clue.
const highBends=[[0,795],[0,443],[0,288],[-219,298],[-515,295],[-514,130],[244,245],[468,238],[468,-336]];
const streetBends=[[-514,-217],[-514,-406],[-107,-412],[-51,-141],[16,-375],[16,-600],[125,-696]];
const span=(a,b)=>hypot(a.x-b.x,a.z-b.z);
function clearWalk(r,a,b){
 const dx=b.x-a.x,dz=b.z-a.z,n=Math.ceil(span(a,b)/7);
 if(!n)return true;
 let h=a.y,prior;
 for(let i=1;i<=n;i++){
  const x=a.x+dx*i/n,z=a.z+dz*i/n;
  if(r.posts.some(o=>abs(x-o.x)<o.w/2+21&&abs(z-o.z)<o.d/2+21))return false;
  if(r.clearance&&!r.clearance(x,z,Math.min(15,i*3,(n-i+1)*3)))return false;
  let y=-Infinity;
  const deck=r.walks.find(o=>abs(x-o.x)<=o.w/2&&abs(z-o.z)<=o.d/2);
  if(deck){
   if(!deck.marketSlope)y=deck.h;
   else if(r.lower)y=root.BFWalkGrades.top(deck,x,z);
  }else if(r.lower&&r.streets.some(o=>o!==r.arches?.[0]&&abs(x-o.x)<=o.w/2&&abs(z-o.z)<=o.d/2))y=0;
  // A diagonal shortcut off the last tread still makes the player fall.
  // Insist that the route crosses the end, never the side, of each slope.
  const ramp=deck?.marketSlope?deck:null;
  if(i>1&&!!prior!==!!ramp){
   const o=ramp||prior,[[high],[low]]=o.deckProfile;
   const outside=o.across?x-(ramp?dx/n:0):z-(ramp?dz/n:0);
   if(outside>low&&outside<high)return false;
  }
  if(!Number.isFinite(y)||abs(h-y)>(i===1?5:3.5))return false;
  h=y;prior=ramp;
 }
 return abs(h-b.y)<7;
}
function bearings(r){
 const bends=highBends.map(([x,z])=>point(x,z,96));
 if(r.lower)bends.push(...streetBends.map(([x,z])=>point(x,z)));
 if(r.state.won||r.broken||r.rang)bends.push(point(125,-1057));
 if(r.state.won)bends.push(point(0,-1240),point(0,-1730),point(338,-1710),point(-338,-1710));
 return bends;
}
function plan(r,bends,goal){
 const open=bends.map(q=>({...q,left:Infinity})),plan=[];
 open.push({...goal,left:0});
 // Distances to this fixed stop only change when the objective changes.
 while(open.length){
  open.sort((a,b)=>b.left-a.left);
  const q=open.pop();if(!Number.isFinite(q.left))break;
  plan.push(q);
  for(const n of open){
   const cost=span(q,n)+q.left;
   if(cost<n.left&&clearWalk(r,q,n))n.left=cost;
  }
 }
 return plan;
}
function target(g){
 const r=g.frontier,s=r.state,p=g.p;
 let goal,label;
 if(s.won){
  if(!r.admiral||p.z>=-740)return null;
  goal=home;label='Lantern ferry';
 }else if(r.guard&&!r.guard.dead){
  if(span(p,r.guard)<365)return null;
  goal=point(0,297,96);label='Chain Warden';
 }else if(!s.drained){
  goal=drum;label='East sluice';
 }else if(!r.lower||p.z<=-1050)return null;
 else if(r.rang||r.broken){goal=point(125,-1100);label='East arch'}
 else {
  if(p.z< -663)return null;
  goal=point(0,-700);label='Twin arches';
 }
 if(span(p,goal)<36)return null;
 return waypoint(r,p,goal,label);
}
// A static stop can reuse the whole plan. Rebuild when a moving
// objective (a stranded patient or a raider) leaves its last marker.
function waypoint(r,p,goal,label,bends){
 let route=r.route;
 if(route?.label!==label||span(route.goal,goal)>38)
  route=r.route={label,goal:point(goal.x,goal.z,goal.y),plan:plan(r,bends||bearings(r),goal)};
 if(route.from&&span(p,route.from)<8&&abs(p.y-route.from.y)<5)return route.next;
 if(p.onGround===false)return route.next||null;
 let best=null,cost=Infinity;
 for(const q of route.plan){
  if(q.left>=cost)break;
  const d=span(p,q),len=d+q.left;
  // Prefer the farther bend on almost identical paths to avoid pointing
  // back to a corner the character has already started rounding.
  if((q.left&&d<17)||len>=cost-12||!clearWalk(r,p,q))continue;
  best=q;cost=len;
 }
 route.from=point(p.x,p.z,p.y);
 route.next=best?{x:best.x,z:best.z,y:best.y,navLabel:label}:null;
 return route.next;
}
function objective(g){
 const r=g.frontier,s=r.state;
 if(s.won){
  if(!r.admiral)return ['Explore the Drowned Kingdom','Return by the north ferry or the south bell'];
  return g.p.z<-740?['Return to Bellbridge','Board the lantern ferry at the north quay']:['Return to Bellbridge','Ring the bell at the south landing'];
 }
 if(r.guard&&!r.guard.dead)return ['Defeat the Chain Warden','Dodge his hook or hide behind a stone post'];
 if(!s.drained)return ['Open the east sluice',s.ringer?'The bell ringer is safe':'Optional · Cut the skiff loose to the west'];
 if(!r.lower)return ['Watch the water fall','Wait for the street to clear'];
 if(g.p.y>70)return ['Reach the sunken market',g.p.z>440?'Cross the roofs to either stone slope':'Follow the stone slope down'];
 if(g.p.z>-600)return ['Cross the sunken market',s.ringer?'Find the twin arches north of the bell tower':'Optional · Save the bell ringer on the west roof'];
 if(g.p.z>-1050)return ['Cross the twin arches',r.broken?'Take the east arch':r.rang?'Two bells · East is safe':'Watch for falling stone'];
 return ['Defeat Admiral Voss','Dodge the iron hook or ride a barge'];
}
function tasks(g){
 const s=g.frontier.state;
 return [{title:'Save Nessa · western rooftop',done:s.ringer},
  {title:'Drain the market · eastern sluice',done:s.drained},
  {title:'Claim the ship lantern · Admiral Voss',done:s.won}];
}
function cue(e){
 const a=e.hook;
 if(a.phase==='pin')return {text:'Anchor caught · Close in',safe:true};
 if(a.phase==='haul')return {text:'Barge moving · Jump aboard or clear the water'};
 if(a.phase==='sweep')return {text:'Back away from the sweep'};
 return null;
}
function interact(g,api){
 const p=g.p,r=g.frontier;
 function choice(q,label,act,range=93){
  if(!near(p,q,range)||abs(p.y-q.y)>50)return null;
  return {...q,y:q.y+55,label,act};
 }
 if(!r)return g.hubArt?.city?choice(dock,'Chain ferry to the Drowned Kingdom',api.board,110):null;
 const s=r.state;
 return choice(pier,'Ring bell to return to Bellbridge',api.leave,112)||
  (!s.ringer&&choice(skiff,'Cut the bell ringer’s boat loose',()=>{
   if(s.ringer)return;
   s.ringer=true;r.castoff=r.clock;api.save();
   api.tell(s.won?'Thank you! I can sail home now.':'Two bells mean take the east arch. I’ll warn you.','Nessa · Bell ringer');
  },105))||
  (!s.drained&&choice(drum,r.guard&&!r.guard.dead?'Sluice locked · Defeat the Chain Warden':'Turn the sluice wheel',()=>{
   if(s.drained||r.guard&&!r.guard.dead)return;
   s.drained=true;r.drain=3.2;api.save();api.sound('wallbreak');api.tell('The water is draining. Take the stone path down to the market.','The sluice');
  },110))||
  (s.won&&choice(home,'Take the ferry to Bellbridge',api.leave,148))||null;
}
// Deliberately committed casts. The target bearing locks while the arm winds up.
// Both cover and the player are tested against the moving hook, never a radius decal.
function cast(e,p,kind,time){
 const a=e.hook,angle=atan2(p.x-e.x,p.z-e.z);
 Object.assign(a,{phase:kind,timer:time,angle,reach:0,catch:null});
 e.yaw=angle;e.windMax=time;e.windT=time;e.teleX=sin(angle);e.teleZ=cos(angle);
}
function recover(e,t){
 Object.assign(e.hook,{phase:'recover',timer:t,reach:0,catch:null});
 e.windT=0;e.atkTimer=t;
}
function hookAI(g,e,dt,speed,api){
 const a=e.hook,r=g.frontier,p=g.p,dx=p.x-e.x,dz=p.z-e.z,d=hypot(dx,dz);
 if(e.dead)return;
 a.timer-=dt;e.lunge=max(0,e.lunge-dt);e.atkTimer=max(0,e.atkTimer-dt);
 if(a.phase==='watch'){
  e.yaw=atan2(dx,dz);
  if(a.admiral&&p.z>-1050&&d>590)return;
  if(abs(p.y-e.y)>75||d>690)return;
  if(d>(a.admiral?496:420)&&a.timer<=0&&!(a.admiral&&a.cycle%3===1)){
   if(a.admiral?p.z<-1060:p.z<746)api.move(e,dx,dz,speed,dt,min(260,d));
   return;
  }
  if(a.timer<=0){
   const barge=a.admiral&&a.cycle%3===1;
   const close=d<102&&!barge;
   if(barge){
    a.hull=r.barges.reduce((b,v)=>abs(v.z-p.z)<abs(b.z-p.z)?v:b);
    cast(e,a.hull,'haul',1.04);
   }else cast(e,p,close?'sweep':'wind',close?.64:a.admiral?.86:1.06);
   a.cycle++;
  }else if(d>75&&(a.admiral?p.z<-1060:p.z<746))api.move(e,dx,dz,speed,dt,min(275,d));
  return;
 }
 e.yaw=a.angle;
 if(a.phase==='recover'||a.phase==='pin'){
  if(a.timer<=0){a.phase='watch';a.timer=a.admiral?.75:1.05;a.reach=0;}
  return;
 }
 if(a.phase==='throw'){
  const stop=a.admiral?590:506,reach=min(stop,a.reach+dt*780);
  for(let t=a.reach;t<=reach;t+=6){
   const x=e.x+t*e.teleX,z=e.z+t*e.teleZ;
   if(r.posts.some(o=>abs(x-o.x)<o.w/2+5&&abs(z-o.z)<o.d/2+5)){
    a.phase='pin';a.timer=2.15;a.reach=t;api.sound('wallbreak');api.burst(x,e.y+31,z,'#ffe497',10);return;
   }
   if(hypot(p.x-x,p.z-z)<(p.r||10)+12&&abs(e.y+8-p.y)<35){
    api.hurt(e.dmg,e.x,e.z,e);recover(e,1.08);return;
   }
  }
  a.reach=reach;
  if(reach>=stop){a.phase='pin';a.timer=1.4;}
  return;
 }
 e.windT=max(0,a.timer);
 if(a.timer>0)return;
 e.lunge=.38;
 if(a.phase==='wind'){a.phase='throw';a.reach=8;return;}
 if(a.phase==='haul'){
  const b=a.hull;
  r.haul={hull:b,from:b.x,age:0,hit:false};
  api.sound('wallbreak');recover(e,1.68);return;
 }
 if(a.phase==='sweep'&&d<122&&dx*e.teleX+dz*e.teleZ>-.12*d&&abs(p.y-e.y)<48&&api.clear(e,p))api.hurt(e.dmg*1.17,e.x,e.z,e);
 recover(e,.8);
}
function step(g,dt,api){
 const r=g.frontier,p=g.p;if(!r||p.dead)return;
 r.clock+=dt;
 const s=r.state;
 if(r.drain>0){
  r.drain=max(0,r.drain-dt);
  const f=r.drain/3.2;r.water=-13+94*f*f*(3-2*f);
  if(!r.drain)openStreets(g,api);
 }
 g.cityDistrict=p.z<-1096?'The Royal Court':p.z<-656?'Twin Arches':p.z>607?'The Chain Landing':p.y>70?'The Roofs':'The Sunken Market';
 if(s.won)g.goalPos=p.z<-740?home:pier;
 else if(r.guard&&!r.guard.dead)g.goalPos=r.guard;
 else if(!s.drained)g.goalPos=drum;
 else if(p.z>-1050)g.goalPos=r.rang||r.broken?r.arches[1]:r.streets[1];
 else g.goalPos=r.admiral||court;
 if(!r.lower)return;
 if(p.z<-448&&p.z>-1000&&s.ringer&&!s.won&&!r.rang){
  r.rang=true;r.echo=.48;api.bell();
  api.tell('Two bells! Take the east arch. The west one is falling.','Nessa · East arch');
 }
 if(r.echo>0){r.echo-=dt;if(r.echo<=0)api.bell();}
 if(p.z<-684&&p.z>-1040&&!r.broken&&!r.warning&&!s.won){
  r.warning=1.19;
  api.burst(-125,16,-811,'#f0ce99',12);
 }
 if(r.warning>0){
  r.warning-=dt;
  if(r.warning<=0){
   r.broken=true;g.segments=g.segments.filter(o=>o!==r.arches[0]);
   g.shake=max(g.shake,6);api.sound('wallbreak');
  }
 }
 if(r.broken){
  r.falls=min(1.4,r.falls+dt);
  // The normal floor margin can write a checkpoint just off the bank
  // even after the arch is gone. Keep both approaches on their own side.
  const q=g.lastSafe;
  if(q&&q.x<=0&&q.z< -724&&q.z> -1033)
   g.lastSafe=q.z<=-1014?point(-125,-1055):point(106,-697);
 }
 if(r.haul){
  const h=r.haul,b=h.hull;
  const rider=p.onGround&&abs(p.y-b.h)<3&&abs(b.x-p.x)<b.w/2+4&&abs(b.z-p.z)<b.d/2+4;
  h.age+=dt;
  const x=h.from*cos(PI*min(1,h.age/1.86));
  if(rider)p.x+=x-b.x;
  b.x=x;
  if(!h.hit&&!rider&&abs(b.x-p.x)<b.w/2+12&&abs(b.z-p.z)<b.d/2+10&&p.y<b.h-4){
   h.hit=true;api.hurt(r.admiral.dmg,b.x,b.z,r.admiral);
  }
  if(h.age>=1.86)r.haul=null;
 }
 if(r.admiral?.dead&&!s.won){
  s.won=true;r.haul=null;
  api.win();
 }

}
// Low-detail renderer still needs the same hazards and action landmarks.
function fallback(g,box){
 const r=g.frontier;
 if(!r)return;
 box(0,r.water-6,-450,5400,10,5400,'#206075');
 for(const o of r.posts)box(o.x,o.h*.5,o.z,o.w,o.h,o.d,'#60758b');
 for(const q of [pier,!r.state.drained&&drum,!r.state.ringer&&skiff,r.state.won&&home]){
  if(!q)continue;
  box(q.x,q.y+22,q.z,9,44,10,'#69462e');
  box(q.x,q.y+46,q.z,16,14,16,'#d49e50','#ffe9b6',.8);
 }
 for(const e of r.hooks)if(!e.dead){
  const len=e.hook.reach||24;
  for(let i=12;i<len;i+=14)box(e.x+i*e.teleX,e.y+28,e.z+i*e.teleZ,8,6,8,'#deb05d');
  box(e.x+len*e.teleX,e.y+25,e.z+len*e.teleZ,15,28,14,'#ffd684');
 }
}
const api={restore,record,eastQuay,build,interact,target,waypoint,tasks,cue,objective,step,hookAI,fallback,dock,pier,skiff,drum,home,name};
root.BFFrontier=api;
if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
