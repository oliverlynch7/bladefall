/* Ruined Keep part one: protect the escaping prisoners through the breach. */
(function(root){'use strict';
const paths={
  arrival:[[0,450,0],[-265,370,0],[-362,199,0],[-250,11,0],[-357,-229,0],[-305,-430,0],[0,-640,0],[0,-1100,0],[0,-1450,0]],
  arrow:[[0,450,0],[285,335,0],[370,45,0],[410,-220,23],[805,-346,48],[855,-570,106],[850,-800,150],[700,-1050,150]],
  west:[[0,-1450,0],[-415,-1790,0],[-540,-2010,0],[0,-2130,0],[0,-2540,0],[-620,-2660,0],[0,-3000,0]],
  east:[[0,-1450,0],[650,-1800,0],[640,-2140,0],[732,-2490,0],[370,-2880,0],[0,-3000,0]],
  exit:[[0,-3000,0],[-390,-3210,0],[-320,-3650,0],[0,-3920,0],[0,-4530,0]],
  wall:[[650,-2480,0],[786,-2780,72],[1030,-2910,110],[1024,-3180,144],[650,-3650,200],[300,-3660,200],[0,-3650,200]],
  workshop:[[700,-1750,0],[1210,-1560,0],[1450,-1575,0],[1450,-2375,0],[1450,-2680,0],[1492,-2954,0]],
  bell:[[-650,-1800,0],[-1300,-1900,0],[-1850,-1850,110],[-1850,-1400,220],[-1550,-1400,320],[-1700,-1600,320]],
  oldwall:[[-1850,-1850,110],[-2180,-2300,170],[-2100,-2920,170],[-1750,-3240,80],[-1480,-3500,80]],
  chamber:[[0,-3000,0],[-650,-3080,0],[-1050,-3400,80],[-1480,-3500,80]],
  battlement:[[700,-1050,150],[1070,-1130,172],[1130,-1640,200],[890,-1970,210],[1024,-2520,164],[1024,-3180,144]],
  sally:[[-305,-430,0],[-860,-400,0],[-1080,-660,0],[-1210,-1150,0],[-1590,-1230,88],[-1800,-1500,170],[-1850,-1850,110]]
};
const ESCORT_HP=90;
// The prisoners and the walkable planks read the same heights. The centre
// span of the second profile already exists as the stone Siege Gallery.
const ramps=[
 {x:438,w:308,profile:[[-1252,60],[-1450,60],[-1658,0]]},
 {x:0,w:418,profile:[[-1860,0],[-1972,36],[-2088,36],[-2196,0]],gallery:true}
];
const crossing=[[0,438,-1358],[3.7,438,-1654],[7.8,146,-1812],[10,65,-1972],[13.3,68,-2235],[17.6,55,-2588],[19,1,-2686],[21.8,-246,-2712],[24,-428,-2795],[26,-501,-2933],[28,-465,-3080],[30,-333,-3176]];
function crossingHeight(x,z){
 for(const {x:cx,w,profile} of ramps){
  if(Math.abs(x-cx)>w/2||z>profile[0][0])continue;
  for(let j=1;j<profile.length;j++){
   const [a,h]=profile[j-1],[b,end]=profile[j];
   if(z>=b)return h+(end-h)*(z-a)/(b-a);
  }
 }
 return 0;
}
// Time-based cubic interpolation keeps turns smooth on both the host and
// guests without sending three additional transforms over the network.
function crossingPoint(t,i=1){
 const r=crossing,last=r.length-1;
 let j=0;
 while(j<last-1&&r[j+1][0]<t)j++;
 const a=r[j],b=r[j+1],before=r[Math.max(0,j-1)],after=r[Math.min(last,j+2)];
 const dt=b[0]-a[0],u=Math.min(1,Math.max(0,(t-a[0])/dt)),v=1-u;
 function axis(c){
  const m=dt*(b[c]-before[c])/(b[0]-before[0]),n=dt*(after[c]-a[c])/(after[0]-a[0]);
  return [a[c]+(b[c]-a[c])*u*u*(1+2*v)+u*v*(v*m-u*n),
   6*u*v*(b[c]-a[c])+v*(1-3*u)*m+u*(3*u-2)*n];
 }
 const [cx,dx]=axis(1),[cz,dz]=axis(2);
 const x=cx+(i-1)*53,z=cz+(i===1?-24:15);
 return {x,z,y:crossingHeight(x,z),_yaw:Math.atan2(dx,dz)};
}

const towers=[[-540,420,0],[540,420,0],[-930,-2640,0],[930,-2640,0],[-1860,-3750,80],[420,-4360,0]];
const latchReady=clock=>{let t=clock%5;if(t<0)t+=5;return t>.15&&t<2.25;};
// One definition for the warning and the actual spawn, including its side and height.
function waveEntry(wave,flank=-1){const time=[0,1.5,11,21][wave]||0,side=wave%2?flank:-flank,z=Math.max(-2900,Math.min(-1850,-1650-time/30*1250-250));return {side,z,x:side*430};}
function warning(k){if(!k||k.retryT>0||k.away>.1)return null;const wave=(k.waves||0)+1,at=[0,1.5,11,21][wave];return at!=null&&k.elapsed>=at-1.5&&k.elapsed<at?{wave,...waveEntry(wave,k.flank)}:null;}
// Read the local route from position. Choosing another entrance or helping a
// co-op partner never records a separate objective or unlocks the gate.
function kitchenRoute(g,f){
 const {x,y,z}=g.p,via=(x,z,y,navLabel)=>({x,z,y,navLabel,journeyVia:true});
 if(!f['rk.arrow']){
  if(y>=315&&x< -292&&z> -1130&&z< -830&&(z<=-874||x> -645)){
   const winch=g.storyObjects.find(o=>o.key==='rk.inside');
   if(winch)return {...winch,navLabel:winch.label,journeyVia:true};
  }
  if(x< -505&&z< -330&&z> -970){
   if(z> -485||z> -548&&x> -672)return via(-727,-511,3,'Go past the hearth to the stairs');
   return via(-727,-908,333,'Climb the scullery stairs');
  }
 }else if(f['rk.gate']&&x< -68&&y>5&&z< -555&&z> -1284){
  if(z> -850&&x< -640)return via(-727,-908,333,'Climb the scullery stairs');
  if(z> -976&&(x< -396||z> -946))return via(-378,-963,333,'Cross to the inner stairs');
  return via(-210,-1284,0,'Go down the stairs to the breach bell');
 }
}
function gateRoute(g,f){
 if(!g?.sortie||!f['rk.help']||f['rk.breach.start'])return;
 const cart=g.sortie.cart;
 if(!f['rk.arrow']&&!f['rk.ram']&&g.p.y<50){
  const ram=g.storyObjects.find(o=>o.key==='rk.ram');
  if(ram&&Math.hypot(g.p.x-ram.x,g.p.z-ram.z)<ram.range)
   return {...ram,navLabel:ram.label,journeyVia:true};
 }
 // Once the ram stops, its wheels still block the shortest line to the bell.
 if(cart&&f['rk.arrow']){
  const {x,y,z}=g.p,dx=x-cart.x,dz=z-cart.z;
  if(y<50&&Math.abs(dx)<200&&dz> -cart.d/2-20&&dz<400){
   const behind=dz>cart.d/2&&Math.abs(dx)<cart.w/2+36;
   return {x:cart.x+(dx>20?135:-135),y:0,z:cart.z+(behind?110:-107),
    navLabel:'Go around the ram',journeyVia:true};
  }
 }
 return kitchenRoute(g,f);
}
function destination(G){
 const f=G.storyState?.flags||{},k=G.keep?.remote||status(G),p=G.p,ob=key=>G.storyObjects.find(o=>o.key===key),near=a=>a.filter(Boolean).sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0];
 const guards=group=>near(G.enemies.filter(e=>e.keepGuard===group&&!e.dead&&e.hp>0));
 if(!f['rk.help'])return G.storyNpcs.find(n=>n.id==='grant');
 const via=gateRoute(G,f);if(via)return via;
 if(!f['rk.arrow']&&G.sortie){
  if(f['rk.ram']&&p.x<345&&p.x>-280)return {x:44,z:root.BFKeepSiege.ramZ(G.sortie)+88,y:0,navLabel:'Push from behind the ram'};
 }
 if(!f['rk.arrow']){if(p.y<100&&p.z<=-870)return {x:267,z:p.z< -1030?-970:-730,y:0,navLabel:'Return around the arrow post'};
 if(p.y<100&&p.x>=695&&p.z<=-235)return {x:852,z:-640,y:118,navLabel:'Climb to the arrow post'};
 if(p.y<100)return {x:850,z:-350,y:28,navLabel:'Stairs to the arrow post'};const e=guards('arrow');return e?{x:e.x,z:e.z,y:e.y,navLabel:'Clear the arrow-post guards'}:ob('rk.arrow');}
 if(!f['rk.gate'])return ob('rk.gate');
 if(!f['rk.breach.start'])return ob('rk.breach');
 if(!f['rk.breach.done']){
  if(k.elapsed>=30){const e=guards('breach');if(e)return {x:e.x,z:e.z,y:e.y,navLabel:'Clear the remaining attackers'};}
  // Lead defenders to the open end of the ramp instead of the pen rails.
  if((k.retryT>0||k.elapsed<3.5)&&Math.hypot(p.x-438,p.z+1658)>250)
   return {x:438,y:0,z:-1658,navLabel:'Meet the prisoners at the east ramp'};
  const {x,y,z}=crossingPoint(k.retryT>0?0:k.elapsed||0);
  if(k.retryT>0||k.away>0)return {x,y,z,navLabel:'Regroup with the prisoners'};
  return Math.hypot(p.x-x,p.z-z)>360?{x,y,z,navLabel:'Protect the escaping group'}:null;
 }
 if(!f['rk.cells']){
  const wheel=ob('rk.wheel');
  // Follow the low entry and round the tower before turning east. The
  // upper walk overlaps these stairs, so height alone flips the marker
  // between the top landing and the wheel as the player moves across it.
  const stair=(x,z,y)=>({x,z,y,journeyVia:true,navLabel:'Battlement stairs to the gate wheel'});
  if(p.x>300&&p.x<670&&p.z<=-2400&&p.z> -2700)return stair(712,-2470,33);
  if(p.x>600&&p.z<=-2400&&p.y>=32){
   if(p.z> -2740&&p.x>960&&p.y>=140)return stair(1024,-2780,160);
   if(p.z> -2740)return stair(786,-2780,72);
   if(p.z> -2850||p.x<965&&p.y<120)return stair(1030,-3045,144);
   if(p.z> -3140)return stair(1030,-3180,160);
  }
  if(p.y>120&&p.x>350)return wheel;
  const key=ob('rk.key'),approach={x:760,z:-2700,y:60,navLabel:'Battlement stairs · gate wheel'};
  // The west road leads to the guards. The straight-line distance to the
  // eastern stair foot used to advertise the wheel while walking west.
  if(p.x>300&&near([key,approach])===approach)return approach;
  const e=guards('post');return e?{x:e.x,z:e.z,y:e.y,navLabel:'Guard post · jail key'}:key;
 }
 return G.portal||G.goalPos;
}
const live=(G,group)=>(G.enemies||[]).filter(e=>e.keepGuard===group&&!e.dead&&e.hp>0).length;
function status(G){const k=G.keep||{};return {flank:k.flank,clock:k.clock,elapsed:k.elapsed,away:k.away,waves:k.waves,escortHp:[...(k.escortHp||[ESCORT_HP,ESCORT_HP,ESCORT_HP])],retryT:k.retryT||0,escortHitT:k.escortHitT||0,arrow:live(G,'arrow'),post:live(G,'post'),breach:live(G,'breach'),trial:live(G,'trial'),trialSpawned:k.trialSpawned,trialWarn:k.trialWarn||0};}
function available(key,G,remote){const s=remote||status(G);if(key==='rk.arrow')return !s.arrow;if(key==='rk.key')return !s.post;if(key==='rk.timing')return latchReady(s.clock);return true;}
function ready(s){return s.flags['rk.breach.done']&&s.flags['rk.cells'];}
function quest(s,k,g){
 const f=s.flags,via=gateRoute(g,f);if(via)return via.navLabel;
 return !f['rk.help']?'Speak to Grant in the outer court':!f['rk.arrow']&&f['rk.ram']?'Walk behind the ram · stay by the crossbar':!f['rk.arrow']&&f['rk.sapper']?'Choose a breach · ram, scullery stairs or arrow post':!f['rk.arrow']?'Clear the upper arrow post'+(k?.arrow>0?' · '+k.arrow+' guards remain':' and cut its bow cord'):!f['rk.gate']?'Open Grant’s side gate below the arrow post':!f['rk.breach.start']?'Ring the breach bell when you are ready':!f['rk.breach.done']?(k?.retryT>0?'Regroup at the east ramp · the crossing restarts':k?.away>.1?'Return to the prisoners':(k?.elapsed||0)>=30?'Clear the remaining attackers · '+(k?.breach||0)+' left':'Protect all three prisoners · '+Math.floor(k?.elapsed||0)+' / 30 seconds'):!f['rk.cells']?'Open the dungeon gate: guard-post key or east battlement wheel':'Go through the dungeon gate and down to the cells';}

function target(G,e,fallback){
 if(!e.keepEscort||!G.storyState?.flags?.['rk.breach.start']||G.storyState.flags['rk.breach.done']||(G.keep?.remote||G.keep)?.retryT>0)return fallback;
 let chosen=null,dist=900;
 for(const n of G.keepPrisoners||[]){if((n.hp||0)<=0)continue;const d=Math.hypot(n.x-e.x,n.z-e.z);if(d<dist){dist=d;chosen=n;}}
 return chosen||fallback;
}
function hitEscort(G,e){
 const n=target(G,e,null),k=G.keep;
 if(!n||!k||e._escortHitSerial===e.meleeSerial||Math.abs((e.y||0)-n.y)>85||Math.hypot(e.x-n.x,e.z-n.z)>e.r+(n.r||18)+40)return false;
 e._escortHitSerial=e.meleeSerial;k.escortHp[n.escortIndex]=Math.max(0,k.escortHp[n.escortIndex]-Math.max(14,Math.round((e.dmg||10)*1.1)));n.hp=k.escortHp[n.escortIndex];k.escortHitT=.35;
 return true;
}
function build(a){const {G,seg,plat,solid,spawn}=a;for(const k of ['segments','obstacles','walls','deco','rooms','enemies','pickups','projectiles','qmarks','dens','chests','healpads','movers','pads','shockwaves','trails','crumbles','geysers','springs','spikefields','torches','gates','keys','doors','plates'])G[k]=[];Object.assign(G,{haz:null,canyonWind:null,thorns:[],vents:[],phasers:[],debris:[],lights:[],npc:null,secret:null,secretTrigger:null,waystone:null,dashSign:null,beam:null,collapse:[],optionalMissions:[],_midSeq:0,portal:null,bonusPortal:null,bonusActive:false,vertical:true});
G.keep={clock:0,elapsed:0,away:0,waves:0,escortHp:[ESCORT_HP,ESCORT_HP,ESCORT_HP],retryT:0,escortHitT:0,trialSpawned:false,walks:{},paths};G.keepPrisoners=[0,1,2].map(i=>({id:'keep_escape'+i,name:'Freed prisoner',escortIndex:i,x:-340-i*48,z:-1650,y:0,r:18,h:105,hp:ESCORT_HP,maxHp:ESCORT_HP}));
G.areaName='Ruined Keep · Broken Walls';G.campaignLayout={revision:2195,zone:'keep',area:0};
for(const [name,x,z,w,d,y]of [['Outer Wall',0,150,900,900,0],['Grant’s Corner',-260,-450,700,450,0],['Arrow Post',700,-1000,530,470,150],['Breach Court',0,-2150,1650,1400,0],['Seized Workshop',1430,-2930,620,660,0],['Old Bell Tower',-1680,-1600,850,900,0],['Bell Lookout',-1700,-1600,260,270,320],['Prison Gate',0,-3710,1100,850,0],['Upper Wheel',650,-3650,480,480,200],['Sealed Chamber',-1480,-3630,860,780,80],['Cell Stairs',0,-4510,780,650,0]]){G.rooms.push({name,x,z,w,d,y,encounter:false,cleared:true,monsters:[]});if(y)plat(x,z,y,w,d,{checkpoint:true});else seg(x,z,w,d);}
for(const [name,p]of Object.entries(paths)){
 const out=[];
 for(let j=1;j<p.length;j++){
  const u=p[j-1],v=p[j],jump=name==='bell'&&j>=2;
  const n=Math.ceil(Math.max(Math.hypot(v[0]-u[0],v[1]-u[1])/(jump?140:95),Math.abs(v[2]-u[2])/(jump?42:16)));
  for(let i=0;i<=n;i++){
   const q=u.map((x,k)=>x+(v[k]-x)*i/n),width=name==='bell'?(jump?90:155):name==='oldwall'?210:330;
   if(q[2]){
    // Separate the raised stones from the yard floor in physics and in
    // the Keep's surface deduplication. Both routes are playable.
    const span=name==='battlement'&&q[1]<-1150&&q[1]>-2320;
    plat(q[0],q[1],q[2],width,width,span?{checkpoint:true,slab:29,bridge:true,prisonLayer:'east-span'}:{checkpoint:true});
   }else seg(q[0],q[1],width,width);
   out.push(q);
  }
 }
 G.keep.walks[name]=out;
}
// Fortress walls frame broad gaps. The eastern arrow-post wall supports the 150-high post from
// below; rising through its floor would let actors walk there while falsely blocking their shots.
for(const [x,z,w,d,h]of [[-530,-900,430,80,240],[530,-900,430,80,138],[-370,-2240,300,85,170],[370,-2240,300,85,170],[-870,-2290,70,550,230],[870,-2290,70,550,210],[-560,-3830,80,430,230],[560,-4010,80,350,220],[-1950,-3650,70,850,250]])solid(x,z,0,w,h,d,'#4c524b');
const block=(id,x,z,y,w,d,h)=>G.obstacles.push({kind:'col',x,z,y0:y,h:y+h,w,d,invisible:true,keepBlock:id});block('gate',0,-930,0,440,24,180);block('cells',0,-4100,0,450,24,220);block('workshop',1450,-2770,0,300,20,150);block('chamber',-1050,-3400,80,28,310,160);
for(const [x,z,y]of [[-510,80,0],[530,90,0],[540,-1145,150],[-1740,-1470,320],[860,-3820,200],[-1760,-3780,80]]){G.deco.push({x,z,y0:y,w:60,h:140,d:60,c:'#65665c',theme:'ruins'});}
for(const [x,z]of [[-570,-1850],[570,-2450],[-160,-3550],[1260,-3150]])solid(x,z,0,90,55,60,'#49392e');
G.storyNpcs=[{id:'grant',name:'Grant',x:-260,z:-440,y:0},{id:'felix',name:'Felix',x:700,z:-1750,y:0}];
const o=(key,label,x,z,y=0,kind='lever')=>({key,label,x,z,y,kind});G.storyObjects=[o('rk.arrow','Cut the arrow-post bow cord',730,-1030,161,'bow'),o('rk.gate','Open Grant’s side gate',0,-830,0,'gate'),o('rk.breach','Ring the breach bell',-210,-1850,0,'bell'),o('rk.key','Take the jail key',-320,-3650,0,'key'),o('rk.wheel','Turn the dungeon gate wheel',650,-3650,200,'wheel'),{...o('rk.timing','Release the latch while the notch is green',1356,-2700,0,'timing'),range:128},o('rk.tools','Take Felix’s tools',1500,-3020,0,'tools'),o('rk.wall','Unbar the chamber from the old wall',-1730,-3310,80,'bar'),o('rk.trial','Lift the sealed chamber’s shield',-1440,-3520,80,'shield')];
// Keep the middle of the doorway open, with solid supports that do
// not block interaction with the mechanism or the picks themselves.
G.obstacles.push(
 {kind:'col',x:730,z:-1030,w:90,d:112,y0:161,h:224,invisible:true,interactionKey:'rk.arrow'},
 {kind:'col',x:1356,z:-2700,w:76,d:48,h:82,invisible:true,interactionKey:'rk.timing'},
 {kind:'col',x:1500,z:-3020,w:68,d:52,h:51,invisible:true,interactionKey:'rk.tools',keepBlock:'toolCrate'}
);
for(const [x,z,y]of [[-300,-1450,0],[320,-3340,0],[2270,-1975,140]])G.healpads.push({x,z,y,r:32,charge:1,_acc:0});
for(const [type,x,z,y,group]of [['caster',660,-980,150,'arrow'],['grunt',850,-950,150,'arrow'],['grunt',-340,-3580,0,'post'],['caster',-520,-3770,0,'post'],['grunt',1250,-2190,0,'workshop'],['grunt',-1350,-1850,0,'tower'],['bones',-2120,-2630,170,'wall']]){const e=spawn(type,x,z,false);e.y=y;e.keepGuard=group;}
// Match the existing decorative towers; their narrow footprints stay off the authored paths.
for(const [x,z,y]of towers)G.obstacles.push({kind:'col',x,z,y0:y,w:112,d:112,h:y+268,invisible:true,keepTower:true});
G.bounds={minX:-2440,maxX:2460,minZ:-4900,maxZ:680};G.progressEnd=-4800;G.startPos={x:0,z:450};G.lastSafe={x:0,z:450,y:0};G.portalPos={x:0,z:-4630,y:0};G.goalPos={...G.portalPos};Object.assign(G.p,{x:0,z:450,y:0,vy:0});
}
function sync(a){const {G,state:s,openWay}=a,f=s.flags,k=G.keep;if(!k)return;k.flank=f['rk.battered']?1:-1;const opened={gate:f['rk.gate'],cells:f['rk.cells'],workshop:f['rk.workshop'],chamber:f['rk.chamber'],toolCrate:f['rk.tools']};G.obstacles=G.obstacles.filter(o=>!o.keepBlock||!opened[o.keepBlock]);if(f['rk.gate'])Object.assign(G.storyNpcs.find(n=>n.id==='grant'),{x:-180,z:f['rk.breach.done']?-3100:-1760,y:0});if(ready(s)){G.qs['rk.keep']=1;openWay();}}
function tick(a,dt){const {G,state:s,host,spawn,complete,toast,players}=a,k=G.keep;if(!k)return;k.clock+=dt;if(!host){if(k.remote){k.remote.clock=k.clock;k.remote.trialWarn=Math.max(0,(k.remote.trialWarn||0)-dt);}return;}const f=s.flags;
k.escortHp ||= [ESCORT_HP,ESCORT_HP,ESCORT_HP];k.escortHitT=Math.max(0,(k.escortHitT||0)-dt);
if(f['rk.breach.start']&&!f['rk.breach.done']){
 if(k.retryT<=0&&k.escortHp.some(h=>h<=0)){
  k.retryT=3;k.elapsed=0;k.away=0;k.waves=0;
  for(const e of G.enemies)if(e.keepGuard==='breach')e.dead=true;
  toast('A prisoner was hurt. Regroup at the east ramp.');
 }
 if(k.retryT>0){k.retryT=Math.max(0,k.retryT-dt);if(k.retryT===0)k.escortHp.fill(ESCORT_HP);}
 else {
  const lead=crossingPoint(k.elapsed);
  const inside=players.some(p=>p.hp>0&&!p.downed&&(Math.hypot(p.x,p.z+2150)<800||Math.hypot(p.x-lead.x,p.z-lead.z)<420));k.away=inside?0:k.away+dt;
  if(k.away>4&&(k.elapsed>0||k.waves>0)){k.away=0;k.elapsed=0;k.waves=0;k.escortHp.fill(ESCORT_HP);k.retryT=2;for(const e of G.enemies)if(e.keepGuard==='breach')e.dead=true;toast('The group pulled back. Rejoin them at the east ramp.');}
  else if(inside){
   k.elapsed=Math.min(30,k.elapsed+dt);const wave=k.elapsed>=21?3:k.elapsed>=11?2:k.elapsed>=1.5?1:0;
   if(wave>k.waves){k.waves=wave;const {side,z:entryZ}=waveEntry(wave,k.flank);
    for(let i=0;i<(wave===1?3:2);i++){const e=spawn(i===1?'caster':'grunt',side*(360+i*70),entryZ-i*32,false);e.keepGuard='breach';e.keepEscort=i!==1;e.active=true;e.dropT=0;}
    toast('Attackers at the '+(side<0?'west':'east')+' gap! Protect the group.');
   }
   if(k.elapsed>=30&&!live(G,'breach'))complete('rk.breach.complete');
  }
 }
}
if(f['rk.trial.start']&&!f['rk.trial.done']&&!k.trialSpawned){k.trialSpawned=true;k.trialWarn=1.5;toast('The chamber guards are waking. Make room to dodge.');}if(k.trialWarn>0){k.trialWarn-=dt;if(k.trialWarn<=0)for(const [i,type]of ['siegeknight','caster','grunt','caster'].entries()){const e=spawn(type,-1720+i*160,-3770,false);e.y=80;e.keepGuard='trial';e.active=true;e.dropT=0;}}else if(k.trialSpawned&&!f['rk.trial.done']&&!live(G,'trial'))complete('rk.trial.complete');
}
function actors(G,s,remote){
 const k=remote||G.keep,t=s.flags['rk.breach.done']?30:k.retryT>0?0:k.elapsed||0;
 for(const [i,n]of G.keepPrisoners.entries()){
  Object.assign(n,crossingPoint(t,i));
  n.walking=t>0&&t<30&&!k.away;
  n.hp=(k.escortHp||[])[i]??ESCORT_HP;n.maxHp=ESCORT_HP;
 }
}
function shards(s){return [{id:'RK-01',x:-1710,z:-1640,y:320},...(s.flags['rk.trial.done']?[{id:'RK-02',x:-1470,z:-3890,y:80}]:[])];}
function draw(a,t){const {G,state:s,bx,remote}=a;if(!G.keep)return;const f=s.flags,k=remote||G.keep;for(const [id,x,z,y,w,h]of [['gate',0,-930,0,440,180],['cells',0,-4100,0,450,220],['workshop',1450,-2770,0,300,150]]){for(const dx of [-w/2,w/2])bx(x+dx,y+h/2,z,18,h,20,'#565b50');bx(x,y+h,z,w+20,14,25,'#b5a17c');if(!f['rk.'+(id==='gate'?'gate':id)]&&!root.BFCampaignCraft?.has('keep-portcullis-'+id))for(let i=0;i<10;i++)bx(x-w/2+20+i*(w-40)/9,y+h/2,z,8,h,8,'#50574e');}
if(!f['rk.chamber']){for(let i=0;i<9;i++)bx(-1050,160,-3540+i*35,8,160,8,'#50574e');bx(-1050,244,-3400,24,16,330,'#b5a17c');}
for(const o of G.storyObjects){if(o.kind==='sortie')continue;if(root.__KEEP_JOURNEY_ART?.objects?.has(o.key))continue;if(root.BFCampaignObjects?.drawn(o))continue;if(o.returnObject)continue;const y=o.y;if(o.kind==='timing'){bx(o.x,y+30,o.z,70,60,65,'#665943');const phase=(k.clock||0)%5,green=latchReady(k.clock||0);bx(o.x+Math.sin(phase*Math.PI*.4)*25,y+66,o.z,12,10,12,green?'#93ccad':'#bd9270');}
else if(o.kind==='tools'){if(!f['rk.tools']){bx(o.x,y+18,o.z,65,36,35,'#87704f');for(let j=0;j<4;j++)bx(o.x-22+j*14,y+43,o.z,5,23,5,'#d4ceab');}}
else if(o.kind==='bell'){for(const dx of [-45,45])bx(o.x+dx,y+70,o.z,12,140,12,'#755e42');bx(o.x,y+140,o.z,110,12,16,'#ae9267');bx(o.x,y+108,o.z,40,40,30,'#b5a374');bx(o.x,y+82,o.z,65,12,42,'#9a8050');}
else if(o.kind==='shield'){bx(o.x,y+24,o.z,45,48,38,'#636554');if(!f['rk.trial.start']){bx(o.x,y+65,o.z,48,60,9,'#967c4b');bx(o.x,y+62,o.z+6,34,48,5,'#4a354c');bx(o.x,y+61,o.z+10,7,38,4,'#c7af78');}}else if(o.kind==='wheel'){bx(o.x,y+45,o.z,16,90,16,'#635440');for(const [dx,dy]of [[0,30],[0,-30],[30,0],[-30,0]])bx(o.x+dx,y+75+dy,o.z,dx?10:48,dy?10:48,8,'#b29e79');}else if(o.kind==='bow'){bx(o.x,y+32,o.z,110,12,16,'#75613e');bx(o.x,y+25,o.z,18,50,65,'#5b5041');if(!f['rk.arrow'])bx(o.x,y+39,o.z+15,105,2,2,'#cfbf92');}else{bx(o.x,y+20,o.z,60,40,45,'#696a58');bx(o.x,y+44,o.z,35,8,12,'#b8ad87');}}
if(f['rk.breach.start']&&!f['rk.breach.done']&&!root.__KEEP_JOURNEY_ART){const alert=warning(k);if(alert)bx(alert.x,4,alert.z,160,5,90,'#d4ab68');}
if(k.trialWarn>0)for(let i=0;i<4;i++)bx(-1720+i*160,84,-3770,75,5,75,'#bc9074');
for(const n of G.storyNpcs){const active=n.id==='grant'?!f['rk.help']||f['rk.gate']&&!f['rk.breach.start']:!f['rk.felix.returned'];if(active){bx(n.x,n.y+86,n.z,5,15,5,'#ddc185');bx(n.x,n.y+74,n.z,5,4,5,'#ddc185');}}
}
root.BFBrokenWalls={build,sync,tick,status,available,actors,ramps,crossingPoint,ready,quest,shards,draw,target,hitEscort,paths,destination,latchReady,warning,waveEntry,towers};if(typeof module!=='undefined')module.exports=root.BFBrokenWalls;
})(typeof window!=='undefined'?window:globalThis);
