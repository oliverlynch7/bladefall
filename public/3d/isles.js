// The Windlass. Distances are in world units, deck roll in radians.
(function(root){
'use strict';
const {sin,cos,tan,atan2,PI,hypot,min,max,abs}=Math;
const clamp=(x,a,b)=>min(b,max(a,x)),dist=(p,q)=>hypot(p.x-q.x,p.z-q.z);
const pt=(x,z,y=0)=>({x,y,z}),name='Shattered Isles',dock=pt(1846,-680);
const start=pt(-450,970),rook=pt(-528,846),home=pt(-595,1005),trim=pt(500,174,68);
const lines=[[pt(-403,786),pt(240,328,68)],[pt(348,60,68),pt(108,-350,108)]];
const moor=pt(0,-648,108),work=pt(-159,-500,108),board=pt(0,-1015,108);
const unlocked=m=>m.zoneMax>=5||!!m.zoneDone?.ember;
function restore(s){
 const won=s?.won===true,charted=won||s?.charted===true,trimmed=charted||s?.trimmed===true;
 return {rigged:trimmed||s?.rigged===true,trimmed,charted,won};
}
function record(m){m.frontier||={};return m.frontier.isles||=restore()}
function height(s,x){return s.h+(s.roll?tan(s.roll)*(x-s.x):0)}
function build(g,m,api){
 const state=record(m);
 const r=g.frontier={id:'isles',state,clock:0,passage:'OFFSHORE PACKET · THE OUTER REACHES',
  walks:[],streets:[],water:-220,line:[0,0],pier:0,blocks:[],weights:[],ride:null,shots:[]};
 function isle(x,z,h,w,d,isle){
  const s={x,z,h,w,d,isle,nofloor:true};g.segments.push(s);r.streets.push(s);return s;
 }
 isle(-450,925,0,416,370,'haven');
 isle(363,198,68,448,374,'garden');
 isle(0,-484,108,498,352,'loft');
 r.ship=isle(0,-1350,108,792,890,'ship');r.ship.roll=0;
 for(const side of [-1,1]){
  r.weights.push({...pt(290*side,-1158,108),side,cut:false});
  for(const mast of [false,true]){
   const offset=mast?side*145:side*206;
   const z=mast?-1496:side<0?-1250:-1392,w=mast?44:80;
   const wall={x:offset,z,w,d:w,y0:108,h:mast?368:181,cameraSolid:false,invisible:true};
   r.blocks.push({offset,z,mast,wall,speed:0,broken:false});g.walls.push(wall);
  }
 }
 r.rope={x:0,y:317,z:-787,dx:0,dz:-1,length:210,rest:-.65};g.ropes=[r.rope];r.angle=r.rope.rest;
 Object.assign(g,{vertical:true,areaName:name,startPos:{...start},lastSafe:{...start},goalPos:rook,cityDistrict:'Packet landing',
  bounds:{minX:-816,maxX:812,minZ:-1940,maxZ:1245},progressEnd:-1795,portal:null,portalPos:null,killGoal:0,haz:null,camYaw:PI,camPitch:.13});
 Object.assign(g.p,start,{vx:0,vz:0,vy:0,yaw:PI,onGround:true,invuln:1.4});Object.assign(g.cam,start);
 if(!state.won){
  const e=api.spawn('siegeknight',0,-1416,108,3330,31);
  Object.assign(e,{label:'CAPTAIN SABLE',r:22,h:83,kind:'walk',boss:true,role:null,spec:null,speed:146,yaw:0,
    active:false,captain:{phase:'pace',t:.9,foot:0,step:0}});
  g.boss=r.captain=e;
 }
 return r;
}
function goal(r){
 if(r.pier===3)return r.state.won?r.pickup:r.captain;
 if(r.state.won)return [home,lines[1][0],work][r.pier];
 return [r.state.rigged?lines[0][0]:rook,r.state.trimmed?lines[1][0]:trim,moor][r.pier];
}
function tasks(g){
 const s=g.frontier.state;
 return [{title:'Rig the garden ferry',done:s.rigged},{title:'Trim the crosswind sail',done:s.trimmed},
  {title:'Reach the kite loft',done:s.charted},{title:'Take the Windlass',done:s.won}];
}
function objective(g){
 const r=g.frontier,s=r.state;
 if(r.ride)return r.ride.miss?['Caught in a downdraft','Return to the windlass and turn the sail']:['Follow the updraft','Glider bound for '+['Packet Landing','High Gardens','Kite Loft'][r.ride.to]];
 if(s.won)return ['The Windlass is ours',r.pier===1?'Ride to the loft for the express':'Look for Rook’s gold pennant to sail home'];
 if(r.pier===0)return !s.rigged?['Help Rook mend the rig','Find the sailmaker by the amber kite']:['Ride the amber kite','Fly to the suspended gardens'];
 if(r.pier===1)return !s.trimmed?['Catch the crosswind','Turn the brass wheel by the east windsock']:['Ride the blue kite','Fly to the loft on the far island'];
 if(r.pier===2)return g.grip?['Release on the upswing','Jump as the rope rises towards the stern']:['Board the Windlass','Grab the rope at the north lip. Swing forward and jump.'];
 const a=r.captain.captain;
 return ['Defeat Captain Sable',a.phase==='slip'?'Strike while she’s off balance':r.weights.some(b=>!b.cut)?'Cut a yellow ballast rope to roll cargo into her':'Break her line of fire with cargo or a mast'];
}
function interact(g,api){
 const p=g.p,r=g.frontier;
 function use(q,label,act,range=82){
  if(q&&dist(p,q)<range&&abs(p.y-q.y)<45)return {...q,y:q.y+53,label,act};
 }
 if(!r)return g.hubArt?.packetBoat?use(dock,'Sailmaker Rook · '+name,api.packet,107):null;
 if(r.ride||g.grip||!p.onGround||p.dead)return null;
 const s=r.state;
 if(r.pier===3){
  if(s.won)return use(r.pickup,'Rook’s express · Bellbridge',api.leave,119);
  for(const b of r.weights){
   if(b.cut)continue;
   const a=use(b,'Cut '+(b.side>0?'starboard':'port')+' ballast',()=>{
    if(b.cut||s.won||dist(p,b)>84)return;
    b.cut=true;b.fall=0;
    r.target=b.side*.132;api.sound('wallbreak');
    api.tell('Loose cargo rolls downhill. Draw Sable into its path.','Ballast dropped');
   });
   if(a)return a;
  }
  return null;
 }
 const leave=use(home,'Packet to Bellbridge',api.leave,83);
 if(leave)return leave;
 if(!s.rigged)return use(rook,'Rook · Rig the garden ferry',()=>{
  if(s.rigged)return;
  s.rigged=true;api.bell();api.save();
  api.tell('That amber wing will carry you up. At the gardens, turn the blue kite into the crosswind.','Rook · Sailmaker');
 },103);
 if(r.pier===2){
  const out=use(work,s.won?'Rook’s express · Bellbridge':'Loft tender · Bellbridge',api.leave,76);
  if(out)return out;
 }
 if(!s.trimmed){
  const a=use(trim,'Turn sail into the crosswind',()=>{
   if(s.trimmed)return;
   s.trimmed=true;api.bell();api.save();
   api.tell('The blue wing caught the wind. Follow its tail to the launch.','Garden windlass');
  },79);if(a)return a;
 }
 for(const [i,ends] of lines.entries()){
  const from=r.pier,to=from===i?i+1:i;if(from<i||from>i+1)continue;
  const a=use(ends[from-i],['Return to the landing',i?'Return to the gardens':'Fly to the gardens',s.trimmed?'Fly to the loft':'Launch across the wind'][to],()=>{
   if(r.ride||p.dead||!p.onGround||from!==r.pier)return;
   const miss=i===1&&!s.trimmed;
   r.ride={i,from,to,a:pt(p.x,p.z,p.y),start:ends[from-i],end:ends[to-i],t:0,miss};
   g.interact=null;
  },74);
  if(a)return a;
 }
 return null;
}
function ride(g,dt,api){
 const r=g.frontier,c=r.ride,p=g.p,{i,from,to,a,start:u,end:v,miss}=c;
 c.t=min(1,c.t+dt/(i?2.72:3.34));
 const t=clamp((c.t-.12)/.88,0,1),launch=min(1,c.t/.12),k=miss?.44*sin(PI*t):t*t*(3-2*t);
 const z=a.z+(u.z-a.z)*launch+(v.z-u.z)*k,x=a.x+(u.x-a.x)*launch+(v.x-u.x)*k+(miss?151*sin(t*PI):0);
 const y=u.y+(v.y-u.y)*k+sin(t*PI)*(miss?44-113*t:122);
 Object.assign(p,{x,y,z,yaw:atan2(v.x-u.x,v.z-u.z),vx:0,vy:0,vz:0,onGround:true});
 Object.assign(g.cam,{x,y,z});r.line[i]=from===i?k:1-k;
 if(c.t===1){
  r.ride=null;r.pier=miss?from:to;g.lastSafe={...(miss?u:v)};
  Object.assign(p,g.lastSafe);
  if(miss)api.tell('A side gust pushed us back. Turn the brass wheel on the east bank.','Rook · Safe landing');
  else if(to===2&&!r.state.charted){
   r.state.charted=true;api.bell();api.save();
   api.tell('Sable stole our cargo ship. Grab the line, swing forward and jump when you start to rise.','Kite loft · Rook');
  }
 }
 return true;
}
function reset(g,api){
 const r=g.frontier,p=g.p;
 const q=[start,pt(365,222,68),pt(0,-565,108),{...board,x:r.ship.x}][r.pier];
 if(g.grip)root.BFTraversal.drop(g);
 Object.assign(p,q,{onGround:true,vx:0,vy:0,vz:0,jumps:0,airCarry:0,warpSerial:(p.warpSerial||0)+1,invuln:.68});
 g.lastSafe={...q};Object.assign(g.cam,q);
 api.tell(r.pier===2?'Hold forward and jump just as the rope starts to rise.':'You caught a safety line.','Back on deck');
}
function cue(e){
 const a=e.captain;
 if(a.phase==='slip')return {text:'Lost footing · strike now',safe:true};
 if(a.phase==='aim')return {text:'Pistol raised · move or take cover'};
 if(a.phase==='wind')return {text:'Cutlass drawn · sidestep'};
 return null;
}
function slip(e,amount){
 const a=e.captain;
 a.t=amount;a.phase='slip';e.windT=e.lunge=0;
}
function collide(r,ob,q){
 const d=ob.wall,x=q.x-d.x,z=q.z-d.z,edge=d.w/2+q.r;
 if(abs(x)>=edge||abs(z)>=edge||q.y>d.h)return;
 if(ob.speed&&abs(ob.speed)>99&&q.captain&&ob.hitAt!==r.target){
  ob.hitAt=r.target;slip(q,2.2);
  q.hp=max(1,q.hp-Math.round(q.maxHp*.19));q.hitFlash=.28;
 }
 if(abs(x)>abs(z)&&abs(d.x-r.ship.x)+edge<361)q.x=d.x+Math.sign(x||1)*edge;
 else q.z=d.z+Math.sign(z||1)*edge;
}
function drift(g,dt){
 const r=g.frontier,p=g.p,s=r.ship,e=r.captain,last=s.x;
 s.x=24*sin(r.clock*.44);s.roll+=( (r.state.won?0:r.target||0)-s.roll)*(1-Math.exp(-2.3*dt));
 const dx=s.x-last;
 if(p.onGround&&r.pier===3)p.x+=dx-sin(s.roll)*161*dt;
 if(e&&!e.dead){
  e.x+=dx;
  const a=e.captain;
  a.foot+=(s.roll-a.foot)*(1-Math.exp(-2.65*dt));
  e.x-=(s.roll-a.foot)*dt*913;
  if(abs(s.roll-a.foot)>.042&&a.turn!==r.target){a.turn=r.target;slip(e,1.28)}
 }
 r.pickup=pt(s.x,-1696,s.h);
 for(const b of r.weights){
  b.x=s.x+290*b.side;b.y=height(s,b.x);
  if(b.cut)b.fall+=dt;
 }
 for(const ob of r.blocks){
  if(ob.broken)continue;
  if(!ob.mast){
   ob.speed+=dt*(-sin(s.roll)*1770-ob.speed*.68);
   ob.offset+=ob.speed*dt;
   if(abs(ob.offset)>323){ob.speed=0;ob.offset=clamp(ob.offset,-323,323)}
  }
  const w=ob.wall;w.x=s.x+ob.offset;w.y0=height(s,w.x);w.h=w.y0+(ob.mast?260:75);
  if(e&&!e.dead)collide(r,ob,e);
  if(r.pier===3)collide(r,ob,p);
 }
 if(e&&!e.dead){
  e.x=clamp(e.x,s.x-355,s.x+355);e.z=clamp(e.z,-1742,-982);e.y=height(s,e.x);
 }
 if(p.onGround&&r.pier===3)p.y=height(s,p.x);
}
function shots(g,dt,api){
 const r=g.frontier,p=g.p,e=r.captain;
 for(const q of r.shots){
  for(let t=dt;t>0&&q.life>0;){
   const h=min(t,.012);t-=h;q.life-=h;
   q.x+=q.dx*h*755;q.z+=q.dz*h*755;q.y+=q.dy*h*755;
   const block=r.blocks.find(b=>!b.broken&&dist(b.wall,q)<b.wall.w*.64+5&&q.y<b.wall.h);
   if(block){
    q.life=0;api.burst(q.x,q.y,q.z,'#ffd689',13);
    if(block.mast){
     block.broken=true;g.walls=g.walls.filter(w=>w!==block.wall);
     api.sound('wallbreak');api.tell('The crates can still stop a shot. Keep moving.','Mast splintered');
    }
   }else if(dist(q,p)<p.r+13&&abs(q.y-p.y-24)<34){
    q.life=0;api.hurt(e.dmg,q.x,q.z,e);
   }
  }
 }
 r.shots=r.shots.filter(q=>q.life>0);
}
function defend(g,e,dt,speed,api){
 const r=g.frontier,a=e.captain,p=g.p,d=max(1,dist(p,e));
 if(r.pier!==3||p.dead)return;
 e.vx=e.vz=e.kx=e.kz=0;a.t-=dt;
 if(a.phase==='pace'){
  e.yaw=atan2(p.x-e.x,p.z-e.z);
  if(a.t<=0){
   a.phase=d<158?'wind':'aim';e.windMax=a.t=a.phase==='wind'?.68:1.04;
   a.dx=sin(e.yaw);a.dz=cos(e.yaw);a.dy=(p.y+25-e.y-46)/d;
  }else if(d>72){
   const ang=e.yaw+clamp(a.foot*3.6,-.62,.62);
   e.x+=sin(ang)*speed*dt;e.z+=cos(ang)*speed*dt;
   a.step+=speed*dt*.054;
  }
 }else if(a.phase==='aim'&&a.t<=0){
  r.shots.push({...pt(e.x,e.z,e.y+46),dx:a.dx,dz:a.dz,dy:a.dy,life:1.4});
  api.burst(e.x,e.y+46,e.z,'#ffd481',8);api.sound('wallbreak');
  a.phase='reload';a.t=.49;
 }else if(a.phase==='wind'&&a.t<=0){
  a.phase='cut';a.hit=false;a.t=.28;
 }else if(a.phase==='cut'){
  e.x+=a.dx*330*dt;e.z+=a.dz*330*dt;
  if(!a.hit&&d<105&&p.y-e.y<68&&(p.x-e.x)*a.dx+(p.z-e.z)*a.dz> -12&&api.clear(e,p)){
   a.hit=true;api.hurt(e.dmg*1.18,e.x,e.z,e);
  }
  if(a.t<=0){a.phase='reload';a.t=.62}
 }else if(a.t<=0){a.phase='pace';a.t=e.hp<e.maxHp*.45?.83:1.18}
 e.windT=a.phase==='aim'||a.phase==='wind'?a.t:0;e.lunge=a.phase==='cut'?a.t:0;
}
function step(g,dt,api){
 const r=g.frontier,p=g.p;
 if(p.dead)return false;
 r.clock+=dt;
 r.angle=g.grip?.q??root.BFTraversal?.resting(g,r.rope)??r.rope.rest;
 if(p.onGround&&!r.ride){
  const i=r.streets.findIndex(s=>abs(p.x-s.x)<s.w*.5+6&&abs(p.z-s.z)<s.d*.5+6);
  if(i>0&&(!r.state.rigged||i>1&&!r.state.trimmed||i>2&&!r.state.charted))reset(g,api);
  else if(i>=0)r.pier=i;
 }
 if(r.pier===3&&!r.state.won&&r.captain.dead){
  r.state.won=true;r.shots=[];api.winIsles();
 }
 drift(g,dt);
 if(r.ride)return ride(g,dt,api);
 if(r.shots.length&&!g._freezeT)shots(g,dt,api);
 g.cityDistrict=['Packet Landing','High Gardens','Kite Loft','The Windlass'][r.pier];
 g.goalPos=goal(r);
 return false;
}
function fallback(g,box){
 const r=g.frontier;
 for(const s of r.streets)for(let i=-7;i<=7;i++){
  const x=s.x+s.w/15*i;
  box(x,height(s,x)-8,s.z,s.w/15,16,s.d,s.isle==='garden'?'#91ac68':'#a66743');
 }
 for(const a of [rook,trim,work,...lines.flat(),...r.weights.filter(b=>!b.cut)])box(a.x,a.y+23,a.z,19,46,19,'#fdc155');
 for(const q of r.shots)box(q.x,q.y,q.z,15,15,15,'#ffaf51');
}
const api={name,dock,start,rook,trim,moor,home,work,board,lines,unlocked,restore,record,build,interact,objective,tasks,step,cue,defend,reset,height,fallback};
root.BFIsles=api;
if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
