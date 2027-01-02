/* Lost Canyon: a holding basin, rescue routes and visibly changing world state. */
(function(root){
 'use strict';
 const paths={
  arrival:[[0,330,220],[276,242,220],[340,61,220],[302,-174,220],[150,-347,208],[0,-420,192],[0,-650,128],[0,-960,60],[-300,-1110,25],[-450,-1450,0]],
  records:[[0,330,220],[-300,90,204],[-295,-318,185],[-624,-414,165],[-680,-650,120],[-380,-650,120],[0,-650,128]],
  roof:[[245,-260,220],[725,-240,265],[1190,-480,285],[1290,-935,218],[1020,-1330,150],[820,-1520,80],[650,-1770,0]],
  west:[[-450,-1450,0],[-1070,-1720,0],[-950,-2100,0],[-1320,-2380,0],[-1000,-2800,0],[-960,-3240,0],[-320,-3710,0],[0,-3900,0]],
  east:[[650,-1770,0],[1140,-2040,0],[1140,-2450,0],[860,-2690,0],[1260,-3140,0],[1000,-3550,0],[850,-3750,0],[600,-4050,0],[0,-3900,0]],
  northEvac:[[850,-3750,0],[600,-4050,0],[100,-4150,0]],
  oldCage:[[-1070,-1720,0],[-1650,-1840,50],[-2200,-2125,90],[-2060,-2590,90],[-1500,-2780,40],[-1000,-2800,0]],
  freight:[[-1500,-2780,40],[-1700,-3130,0],[-2200,-3480,0],[-2300,-3830,0]],
  cave:[[1140,-2450,0],[1760,-2300,0],[2080,-2490,0],[2200,-3050,0],[2400,-3420,0]],
  return:[[2400,-3420,0],[2500,-3980,100],[2050,-4360,220],[1250,-4500,180],[600,-4380,60],[0,-4400,0]],
  exit:[[0,-3900,0],[0,-4560,0],[-330,-4760,0],[-290,-5020,0],[0,-5180,0]]
};
 // Navigation follows the walkable edges of the pens. The cliff roads alone
 // meet only at the shelter, so tracing them from the south lock sends the
 // player around the entire ravine to reach the adjacent scaffold.
 const yardLanes=[
  [[-440,-1450],[-390,-1750],[-540,-1890],[-780,-1985],[-988,-1900]],
  [[-390,-1750],[260,-1710],[640,-1810],[725,-2110],[980,-2220],[1040,-2320]],
  [[-440,-1450],[-1070,-1720],[-988,-1900],[-1070,-2230],...paths.west.slice(3)],
  [[1040,-2320],[1110,-2480],[875,-2710],[1110,-2980],[950,-3180],[665,-3250],[640,-3415]],
  [[665,-3250],[850,-3350],[850,-3750],[600,-4050],[0,-3900]],
  [[665,-3250],[425,-3330],[420,-3710],[0,-3900]]
 ].map(points=>({points:points.map(([x,z])=>[x,z,0])}));
 const cages={south:{x:-780,z:-2120,y:0},north:{x:640,z:-3550,y:0},extra:{x:-2200,z:-2300,y:90}};
 const alarmJumps=[[990,-2320,0],[865,-2400,58],[750,-2490,116],[635,-2505,174],[525,-2440,180],[395,-2490,180],[280,-2580,180]];
 const signalPosts=[[-520,-1690],[-490,-2450],[-780,-2780],[1050,-2740],[910,-3300]];
 const signs=[]; // Terrain, architecture and quest guidance carry navigation here.
 const gatePosts=[[-100,-620],[125,-520],[-70,-330]],northSpacing=68;
 const freightJumps=[[-1510,-2790,40],[-1625,-2900,70],[-1740,-3010,100],[-1855,-3120,130],[-1970,-3230,160],[-2085,-3340,190],[-2200,-3450,220],[-2320,-3560,230]];
 const railPath=[[-2280,-3830],[-2280,-3480],[-1750,-3480],[-1750,-3100]];
 // Clear the doorway before turning: the companion stands beside the leader
 // and swings behind them on an eastward turn. Both need room outside the bars.
 const NORTH_ROUTE=[[640,-3550],[640,-3300],[850,-3350],[850,-3750],[600,-4050],[100,-4150]];
 const NORTH_SECONDS=20,NORTH_HP=110;
 // Both walkers share a clock. Giving each a lane avoids swinging the
 // second walker across the road when the first turns through a corner.
 const partner=[[640+northSpacing,-3550],[708,-3364],[789,-3391],[789,-3720],[560,-3990],[87,-4083]];
 const distances=[0];
 for(const [i,p] of NORTH_ROUTE.slice(1).entries())distances.push(distances[i]+Math.hypot(p[0]-NORTH_ROUTE[i][0],p[1]-NORTH_ROUTE[i][1]));
 const northLength=distances.at(-1);
 function northAt(t,second=false){
  const lane=second?partner:NORTH_ROUTE,d=Math.max(0,Math.min(1,t/NORTH_SECONDS))*northLength;
  let i=1;while(i<lane.length-1&&d>distances[i])i++;
  // Round off the last and first 56 units of adjoining legs. Integrate
  // the linear blend of their velocities for continuous position and yaw.
  const r=56,k=d<distances[i-1]+r?i-1:d>distances[i]-r?i:0;
  if(k>0&&k<lane.length-1){
   const a=lane[k-1],b=lane[k],c=lane[k+1],prev=distances[k]-distances[k-1],next=distances[k+1]-distances[k];
   const x=(b[0]-a[0])/prev,z=(b[1]-a[1])/prev,u=(c[0]-b[0])/next,v=(c[1]-b[1])/next;
   const delta=d-distances[k],blend=(delta+r)/(2*r),offset=r*blend*blend;
   return {x:b[0]+x*delta+(u-x)*offset,z:b[1]+z*delta+(v-z)*offset,yaw:Math.atan2(x+(u-x)*blend,z+(v-z)*blend)};
  }
  const a=lane[i-1],b=lane[i],u=(d-distances[i-1])/(distances[i]-distances[i-1]);
  return {x:a[0]+(b[0]-a[0])*u,z:a[1]+(b[1]-a[1])*u,yaw:Math.atan2(b[0]-a[0],b[1]-a[1])};
 }
 function cartAt(t){
  let remaining=Math.max(0,Math.min(1,t))*1260;
  for(let i=1;i<railPath.length;i++){
   const a=railPath[i-1],b=railPath[i],length=Math.hypot(b[0]-a[0],b[1]-a[1]);
   if(remaining<=length)return {x:a[0]+(b[0]-a[0])*remaining/length,z:a[1]+(b[1]-a[1])*remaining/length};
   remaining-=length;
  }
  return {x:railPath[3][0],z:railPath[3][1]};
 }
 function ready(s){return ['lc.rescue','lc.south','lc.north','lc.alarm','lc.escape'].every(k=>s.flags[k]);}
 function quest(s,G){
  const f=s.flags,c=G?.canyon?.remote||G?.canyon,count=G?(G.canyon?.remote?G._canyonGuards:guards(G)):null;
  if(!f['lc.entry'])return f['lc.gate.fight']?(count?.gate?'Defeat the gate guards · '+count.gate+' left':'Open the front gate'):f['lc.orders']?'Show the shift orders to Captain Ward':requestedOrders(s)?'Follow the upper walk west to the records desk':'Speak to Ward · records west, service walk east';
  if(!f['lc.rescue'])return 'Speak to Ruth by the south yard';
  if(f['lc.north.open']&&!f['lc.north']){
   if(!c?.northActive)return c?.northRetryT>0?'Prisoners recovering · return to the north cage':'Return to the north cage to restart the escort';
   const progress=Math.min(100,Math.floor((c.northT||0)/NORTH_SECONDS*100));
   return (c.northWaiting==='follow'?'Stay near the prisoners so they can move':c.northWaiting==='fight'?'Defeat the pursuers to clear their path':'Protect both prisoners on the way to the shelter')+' · '+progress+'%';
  }
  if(f['lc.alarm.called']&&!f['lc.alarm'])return 'Climb the east scaffold and cut the signal cable';
  if(!f['lc.south']||!f['lc.north'])return 'Free the prisoners · '+Number(!!f['lc.south'])+' / 1 south · '+Number(!!f['lc.north'])+' / 1 north';
  return !f['lc.alarm']?'Climb the east scaffold and cut the signal cable':!f['lc.escape']?'Open the escape gate beyond the shelter':'Follow the road to the last crossing';
 }
 function status(G){const c=G.canyon;return {northActive:!!c.northActive,northT:c.northT||0,northWave:c.northWave||0,northRetryT:c.northRetryT||0,northHp:[...(c.northHp||[NORTH_HP,NORTH_HP])],northHitT:c.northHitT||0,northWaiting:c.northWaiting||'',northPursuers:(G.enemies||[]).filter(e=>e.canyonEscortWave&&!e.dead&&e.hp>0).length};}
 function requestedOrders(s){return s.cursors?.ward?.trail?.includes('lc.ward.rules')}
 // The open pen still has bars along both sides and the back. Go through
 // the opening when inside, and keep a moving escort on the walk outside.
 function northTurn(p,t){
  if(!t||Math.abs(p.x-640)>390||Math.abs(p.z+3550)>445)return t;
  // Allow 30 units beyond the bars for feet and for turning at speed.
  const side=q=>q.x<505?-1:q.x>775?1:0;
  const end=q=>q.z< -3675?-1:q.z> -3425?1:0;
  const turn=(x,z)=>({x,z,y:0,journeyVia:true,navLabel:t.navLabel||t.label});
  const a=side(p),b=end(p),c=side(t),d=end(t);
  if(!a&&!b){
   if(p.z< -3645)return turn(p.x,-3800);
   if(Math.abs(p.x-640)>105)return turn(p.x<640?432:848,p.z);
   return turn(640,-3300);
  }
  if(!c&&!d)return northTurn(p,turn(640,-3340));
  if(a&&a===c||b&&b===d)return t;
  // Turn well clear of the corner before following the next side.
  if(a&&d)return turn(640+a*208,-3550+d*250);
  if(b&&c)return turn(640+c*208,-3550+b*250);
  const sx=a||c||Math.sign(p.x+t.x-1280)||1;
  const sz=b||d||Math.sign(p.z+t.z+7100)||1;
  return turn(640+sx*208,-3550+sz*250);
 }
 function destination(G){
  const f=G.storyState?.flags||{},c=G.canyon?.remote||G.canyon,obj=k=>G.storyObjects.find(o=>o.key===k),npc=id=>G.storyNpcs.find(n=>n.id===id);
  const nearest=a=>a.filter(Boolean).sort((a,b)=>Math.hypot(a.x-G.p.x,a.z-G.p.z)-Math.hypot(b.x-G.p.x,b.z-G.p.z))[0];
  const enemies=(G.enemies||[]).filter(e=>!e.dead&&e.hp>0),guarded=(group,fallback)=>{const e=nearest(enemies.filter(e=>e.canyonGuard===group));return e?{x:e.x,z:e.z,y:e.y||0,navLabel:'Clear the '+group+' guards'}:G.canyon?.remote&&G._canyonGuards?.[group]>0?{...fallback,navLabel:'Clear the '+group+' guards'}:fallback;};
  const signal=()=>G.p.y<45?{x:990,z:-2320,y:0,navLabel:'Signal scaffold · climb here'}:obj('lc.alarm');
  // Ward and the records desk are opposite one another across a drop.
  // Guide both legs along the elevated walk, then through the open gate.
  const {x,z}=G.p||{},west={journeyVia:true,x:-420,z:-380,y:180,navLabel:'West walk'},landing={journeyVia:true,x:-55,z:-310,y:220,navLabel:'Lift landing'};
  if(!f['lc.entry']){
   const survey=root.BFSurvey?.guide(G);if(survey)return survey;
   if(f['lc.gate.fight'])return guarded('gate',obj('lc.gate'));
   if(!f['lc.orders']&&requestedOrders(G.storyState)){
    if(x> -205&&z< -430)return landing;
    if(x> -340)return west;
    return {...obj('lc.orders'),journeyVia:true};
   }
   if(f['lc.orders']&&x< -280&&z< -435)return west;
   if(f['lc.orders']&&x< -128)return landing;
   const ward=npc('ward');
   return f['lc.orders']&&ward?{...ward,journeyVia:true}:ward;
  }
  if(!f['lc.rescue']){
   if(Math.abs(x)<260&&z> -1240)return {x:0,z:-1370,y:10,navLabel:'Through the holding gate'};
   return npc('ruth');
  }
  if(f['lc.north.open']&&!f['lc.north']){
   if(!c?.northActive)return northTurn(G.p,{...obj('lc.cage.north'),navLabel:'Return to the north cage'});
   const n=nearest((G.canyonPrisoners||[]).filter(n=>n.group==='north'||n.follow==='north'));
   const enemy=nearest(enemies.filter(e=>e.canyonEscortWave));
   const near=n&&Math.hypot(n.x-x,n.z-z)<500;
   const aim=enemy&&near?{x:enemy.x,z:enemy.z,y:enemy.y||0,navLabel:'Protect the prisoners'}:
    n&&{...n,navLabel:near?'Follow the prisoners':'Rejoin the prisoners'};
   return northTurn(G.p,aim);
  }
  if(f['lc.alarm.called']&&!f['lc.alarm'])return signal();
  // The north cage is across a ravine. Return along the scaffold before turning north.
  if(G.p.y>=45&&f['lc.alarm']&&f['lc.south']&&!f['lc.north']&&z< -2140&&z> -2930&&x> -280){
   if(x<910&&z> -2770)return {journeyVia:true,x:980,z:-2410,y:0,navLabel:'Descend the signal scaffold'};
   if(x>530&&z> -2840)return {journeyVia:true,x:1000,z:-2910,y:0,navLabel:'Follow the east ledge'};
  }
  if(!f['lc.south']||!f['lc.north']){
   const o=nearest(['south','north'].filter(k=>!f['lc.'+k]).map(k=>obj('lc.cage.'+k)));
   if(!o)return null;
   const goal=guarded(o.guardGroup,o);
   return o.guardGroup==='north'?northTurn(G.p,goal):goal;
  }
  return !f['lc.alarm']?signal():!f['lc.escape']?obj('lc.escape'):G.portal||G.goalPos;
 }
 function escortLive(G){return G.enemies.some(e=>e.canyonEscortWave&&!e.dead&&e.hp>0);}
 function target(G,e,fallback){const c=G.canyon?.remote||G.canyon;if(!c?.northActive||G.storyState?.flags['lc.north']||!(e.canyonEscort||e.canyonAlarm))return fallback;let chosen=null,best=e.canyonEscort?820:480;for(const n of G.canyonPrisoners||[]){if(n.group!=='north'&&n.follow!=='north'||n.hp<=0)continue;const d=Math.hypot(n.x-e.x,n.z-e.z);if(d<best){chosen=n;best=d;}}return chosen||fallback;}
 function hitEscort(G,e){const n=target(G,e,null),c=G.canyon;if(!n||e._canyonHitSerial===e.meleeSerial||Math.abs((e.y||0)-n.y)>85||Math.hypot(e.x-n.x,e.z-n.z)>e.r+(n.r||18)+40)return false;e._canyonHitSerial=e.meleeSerial;c.northHp[n.escortIndex]=Math.max(0,c.northHp[n.escortIndex]-Math.max(13,Math.round((e.dmg||10)*1.05)));n.hp=c.northHp[n.escortIndex];c.northHitT=.38;return true;}
 function build(a){const {G,seg,plat,solid,spawn}=a;
  for(const k of ['segments','obstacles','walls','deco','rooms','enemies','pickups','projectiles','qmarks','dens','chests','healpads','movers','crumbles','geysers','springs','spikefields','torches','gates','keys','doors','plates'])G[k]=[];
  Object.assign(G,{haz:null,canyonWind:null,thorns:[],vents:[],phasers:[],debris:[],lights:[],npc:null,secret:null,secretTrigger:null,waystone:null,dashSign:null,beam:null,collapse:[],optionalMissions:[],_midSeq:0,portal:null,vertical:true});
  G.canyon={revision:2194,walks:{},paths,signs,cages,freightJumps,alarmJumps,signalLamps:[],cartT:0,gateSpawned:false,alarmSpawned:false,alarmWave:0,prisoners:{},seen:{},northActive:false,northT:0,northWave:0,northRetryT:0,northHp:[NORTH_HP,NORTH_HP],northHitT:0,northWaiting:''};G.canyonPrisoners=[];
  G.areaName='Hollow Canyon · Lost Canyon';G.campaignLayout={revision:2006,experience:{title:'Lost Canyon',objectives:['Enter the holding yard','Free the prisoners','Open their escape route']}};
  const rooms=[['Lift Landing',0,220,750,650,220],['Gate Records',-650,-630,480,480,120],['South Holding Yard',0,-1920,2200,1350,0],['North Cages',640,-3540,900,820,0],['Ruth’s Shelter',0,-3990,900,720,0],['Old Cage',-2200,-2300,580,570,90],['Freight Store',-2050,-3580,900,900,0],['Hidden Canyon Floor',2350,-3310,850,900,0],['High Return',2000,-4380,720,480,220],['Last Crossing Approach',0,-5000,780,680,0]];
  for(const [name,x,z,w,d,y]of rooms){G.rooms.push({name,x,z,w,d,y,monsters:[],encounter:false,cleared:true});if(y)plat(x,z,y,w,d,{checkpoint:true});else seg(x,z,w,d);}
  function route(p,width=300,jumps=false){const out=[];for(let j=1;j<p.length;j++){const u=p[j-1],v=p[j],jump=jumps&&j===2,n=Math.ceil(Math.max(Math.hypot(v[0]-u[0],v[1]-u[1])/(jump?150:110),Math.abs(v[2]-u[2])/18));for(let k=0;k<=n;k++){const q=u.map((x,i)=>x+(v[i]-x)*k/n);if(q[2]>0)plat(q[0],q[1],q[2],jump?95:width,jump?95:width,{checkpoint:true});else seg(q[0],q[1],width,width);out.push(q);}}return out;}
  for(const [id,p]of Object.entries(paths))G.canyon.walks[id]=route(p,id==='roof'?210:id==='oldCage'?260:360,id==='roof');
  G.canyon.walks.alarm=alarmJumps;
  for(const q of G.canyon.walks.roof.filter(q=>q[0]>=600&&q[0]<=1050&&q[1]>=-950&&q[1]<=-540))plat(q[0],q[1],q[2]-85,180,180,{slab:18});
  plat(0,-2550,180,520,380,{slab:18,checkpoint:true});
  // The prison is spread around a large rock spine. Circling either side is a real route choice.
  for(const [x,z,w,d,h]of [[-520,70,170,620,480],[520,80,180,620,530],[-1050,-650,190,580,440],[350,-850,170,550,460],[-1450,-1780,210,650,530],[100,-3190,420,590,550],[-450,-3060,210,400,410],[1440,-3250,170,600,530],[-2600,-3490,230,900,600],[-1900,-4070,400,160,400],[2740,-3240,220,800,550],[2820,-4210,230,700,660],[-650,-4620,210,570,580],[600,-5110,210,500,610]])plat(x,z,h,w,d,{canyonCliff:true});
  // Combat can put a player on the yard side of the holding gate. Let
  // either side reach its handle. Only the cleared gate owns this control.
  const block=(id,x,z,y,w,d,h=170)=>G.obstacles.push({kind:'col',x,z,y0:y,h:y+h,w,d,invisible:true,lcBlock:id,
   interactionKey:id==='gate'?'lc.gate':undefined});
  block('gate',0,-940,70,400,28);block('wagon',1420,-2460,0,40,340);block('rail',-2280,-3830,0,330,22);block('escape',0,-4610,0,400,28);
  for(const [id,c]of Object.entries(cages)){
   block(id,c.x,c.z+95,c.y,170,15,140);
   for(const [x,z,w,d]of [[c.x,c.z-95,226,12],[c.x-105,c.z,12,190],[c.x+105,c.z,12,190]])G.obstacles.push({kind:'col',x,z,y0:c.y,h:c.y+150,w,d,invisible:true,cageWall:id});
  }
  for(const s of signs)G.obstacles.push({kind:'col',x:s.x,z:s.z,y0:s.y||0,h:(s.y||0)+138,w:18,d:18,invisible:true,canyonSign:true});
  // Small shelters, wheels and rails have clear usable space around them.
  for(const [x,z]of [[-570,-1670],[890,-1830],[-760,-2700],[1150,-3170],[-350,-4070]])solid(x,z,0,100,62,80,'#6f5239');
  for(const x of [-220,220])for(const z of [-3940,-4220])solid(x,z,0,14,130,14,'#775b3c');
  G.deco.push({x:0,z:-4090,y0:130,w:500,h:16,d:340,c:'#587a72',nocol:true,craftHidden:true});
  // Side cave walls stay outside its walkable center; ceiling is rendered separately.
  for(const z of [-2340,-2580])solid(1580,z,0,440,145,55,'#a27b4f');
  G.obstacles.push({kind:'plat',x:1580,z:-2460,y0:143,h:159,w:440,d:300,invisible:true});
  // The arrival lift, supply tents and abandoned personal belongings give each yard a purpose.
  const detail=(x,z,y,w,h,d,c)=>{const o={x,z,y0:y,w,h,d,c,kind:'campdetail',nocol:true};G.deco.push(o);return o;};
  // The signal's irregular service brackets demand jumps; the east yard below catches misses.
  for(const [i,[x,z,y]]of alarmJumps.entries()){
   if(!i)continue;
   const width=[0,124,110,132,104,118,124][i];
   plat(x,z,y,width,width,{slab:18,checkpoint:true,cargoBracket:true,alarmClimb:true});
   detail(x,z,y+2,width-10,4,width-10,'#9b7750');
   for(const side of [-1,1])detail(x+side*(width/2-5),z,y+7,6,5,width-10,'#d0b280');
   if(i===2||i===4||i===6){detail(x+width/2-10,z-width/2+12,y+7,7,58,7,'#6f593f');detail(x+width/2-10,z-width/2+12,y+58,46,7,6,'#b39361');}
  }
  // A proper signal winch crowns the landing; colored beacons let the yard read its state.
  for(const x of [-100,100])solid(x,-2680,180,20,178,20,'#6c5440');
  detail(0,-2680,358,225,16,24,'#c9a774');
  detail(0,-2600,181,92,58,76,'#624b3a').craftHidden=true;
  detail(0,-2600,239,64,18,96,'#b59461').craftHidden=true;
  G.obstacles.push({kind:'col',x:0,z:-2600,y0:180,h:276,w:130,d:85,invisible:true,signalWinch:true});
  G.canyon.signalLamps.push(detail(0,-2680,378,54,22,30,'#97846d'));G.canyon.signalLamps.at(-1).craftHidden=true;
  G.canyon.signalLamps.push(detail(0,-2666,293,108,55,7,'#97846d'));G.canyon.signalLamps.at(-1).craftHidden=true;
  for(const [x,z]of signalPosts){const start=G.deco.length;detail(x,z,1,16,130,16,'#654c37');detail(x,z,131,78,8,12,'#c8a26c');detail(x,z-6,106,53,26,6,'#75534b');G.canyon.signalLamps.push(detail(x,z,139,32,25,27,'#97846d'),detail(x,z-10,91,70,42,6,'#97846d'));for(const d of G.deco.slice(start))d.craftHidden=true;}
  detail(0,330,222,430,4,350,'#98784e');
  for(const x of [-215,215])for(const z of [155,505])detail(x,z,220,15,150,15,'#6b5139');detail(0,155,368,450,16,20,'#b39768');
  for(const [x,z,y]of [[-320,-90,220],[-910,-700,120],[760,-1950,0],[-1200,-2500,0],[310,-4150,0],[2470,-3180,0]]){
   detail(x,z,y,64,32,48,'#71533c');detail(x+60,z+15,y,48,25,38,'#a58b61');detail(x+15,z-60,y+2,82,6,36,'#6f8980');for(const dx of [-23,23])detail(x+dx,z,y+33,5,3,49,'#b19a70');detail(x,z,y+35,59,3,4,'#b19a70');
  }
  for(const [x,z]of [[-680,-1770],[780,-2160]]){for(const dx of [-100,100])for(const dz of [-75,75])detail(x+dx,z+dz,0,12,105,12,'#776044');detail(x,z,106,225,8,180,'#53646b').craftHidden=true;detail(x,z-65,18,150,5,35,'#8f754e');}
  for(const [x,z,y]of [[-220,-900,70],[1180,-1950,0],[-2460,-2300,90]]){detail(x,z,y,10,170,10,'#65523e');detail(x+32,z,y+105,58,55,4,'#595264');detail(x+32,z+3,y+120,9,30,3,'#b5a188');}
  // An optional jump route climbs the existing freight road to the brake above the sealed store.
  // The road below catches misses, and each deck is within the normal jump envelope.
  for(const [i,[x,z,y]]of freightJumps.entries()){
   if(i)plat(x,z,y,112,112,{slab:18,checkpoint:true,freightClimb:true});
   detail(x,z,y-18,112,16,112,'#876846');
   for(const dx of [-46,46]){detail(x+dx,z,y-21,9,8,112,'#c8a772');if(i)solid(x+dx,z,0,9,y-20,9,'#6f543c');}
   if(i)for(const dz of [-46,46])detail(x,z+dz,y-21,112,7,8,'#ad8c5a');
   if(i){detail(x+44,z-37,y+2,6,55,6,'#725c42');detail(x+47,z-32,y+28,42,24,5,i===freightJumps.length-1?'#d2a457':'#5a9a98');}
  }
  G.storyNpcs=[{id:'ward',name:'Captain Ward',x:-90,z:-750,y:140},{id:'ruth',name:'Ruth',x:-440,z:-1450,y:0}];
  const o=(key,label,x,z,y=0,kind='lever')=>({key,label,x,z,y,kind});
  G.storyObjects=[o('lc.orders','Take the shift orders',-650,-650,150,'orders'),o('lc.force','Pull the locked gate chain',50,-860,90,'chain'),o('lc.gate','Open the front gate',80,-880,85),o('lc.side','Lower the side ladder',820,-1520,80,'rope'),
   ...Object.entries(cages).map(([id,c])=>({...o('lc.cage.'+id,'Release the '+(id==='extra'?'old':id)+' cage',c.x,c.z+135,c.y,'lock'),guardGroup:id,blockedLabel:'Drive off the cage guards first',blockedText:'The guards are too close to the cage door.'})),
   o('lc.alarm','Cut the alarm cable',0,-2500,180,'winch'),o('lc.escape','Open the escape gate',90,-4520,0,'chain'),o('lc.wagon','Unload the blocking wagon',1350,-2460,0,'wagon'),o('lc.water','Fill a clean water flask',2200,-3040,0,'water'),
   o('lc.rail.clue','Inspect the loaded cart',-2280,-3770,0,'cart'),o('lc.rail.release','Release the high freight brake',-2350,-3580,230,'brake'),o('lc.cache','Open the cave coin coffer',2350,-3310,0,'chest')];
  for(const [x,z]of [[450,-1750],[-650,-3260],[320,-4050],[2240,-3250]])G.healpads.push({x,z,y:0,r:32,charge:1,_acc:0});
  const roster=[['grunt',-720,-1920,'south'],['caster',-1080,-2140,'south'],['grunt',710,-3320,'north'],['grunt',900,-3610,'north'],['grunt',-2020,-2240,'extra'],['caster',-2380,-2390,'extra'],['galewisp',400,-2570,null],['dustjackal',2320,-3180,null],['cragspitter',2540,-3700,null]];
  for(const [type,x,z,group]of roster){const e=spawn(type,x,z,false);if(group)e.canyonGuard=group;if(e.kind!=='fly')e.y=group==='extra'?90:0;}
  G.bounds={minX:-2880,maxX:3010,minZ:-5500,maxZ:660};G.progressEnd=-5450;G.portalPos={x:0,z:-5250,y:0};G.goalPos={...G.portalPos};G.startPos={x:0,z:330};G.lastSafe={x:0,z:330,y:220};Object.assign(G.p,{x:0,z:330,y:220,vy:0});
 }
 function guards(G){const result={gate:0,south:0,north:0,extra:0};for(const e of G.enemies||[])if(e.canyonGuard&&!e.dead&&e.hp>0)result[e.canyonGuard]++;return result;}
 function available(key,G,s,counts=guards(G)){if(key==='lc.gate')return !!s.flags['lc.gate.fight']&&!counts.gate;if(key==='lc.rail.release')return !s.flags['lc.rail.open'];const group=key.startsWith('lc.cage.')&&key.slice(8);return !group||!counts[group];}
 function sync(a){const {G,state:s,seg,openWay,spawn,host,toast}=a,f=s.flags,c=G.canyon;if(!c)return;
  const open={gate:f['lc.entry'],wagon:f['lc.wagon'],rail:f['lc.rail.open'],escape:f['lc.escape'],south:f['lc.south'],north:f['lc.north.open']||f['lc.north'],extra:f['lc.extra']};
  G.obstacles=G.obstacles.filter(o=>!o.lcBlock||!open[o.lcBlock]);
  if(f['lc.north']){c.northActive=false;c.northT=NORTH_SECONDS;c.northRetryT=0;}
  if(f['lc.gate.fight']&&!c.gateSpawned){c.gateSpawned=true;if(host&&!f['lc.entry']){for(const [x,z]of gatePosts){const e=spawn('grunt',x,z,false);const y=Math.max(0,...G.obstacles.filter(o=>o.kind==='plat'&&Math.abs(x-o.x)<o.w/2&&Math.abs(z-o.z)<o.d/2).map(o=>o.h));Object.assign(e,{canyonGuard:'gate',x,z,y,sx:x,sz:z,sy:y,authoredStorey:true,active:true,dropT:0,role:null,roleCol:null});}}}
  const gate=G.storyObjects.find(o=>o.key==='lc.gate');if(gate)Object.assign(gate,{blockedLabel:f['lc.gate.fight']?'Clear the gate guards first':'Gate locked · speak to Ward',blockedText:f['lc.gate.fight']?'Defeat the guards on the approach, then use this handle.':'Ward accepts shift orders from the west desk. The chain and high service walk offer other ways in.'});
  const counts=guards(G);
  for(const group of ['south','north']){const cage=G.storyObjects.find(o=>o.key==='lc.cage.'+group);if(cage)cage.blockedText=counts[group]?'The guards are too close to the cage door. Defeat them first.':'Speak to Ruth beside the south yard first. She will help arrange the escape.';}
  const escape=G.storyObjects.find(o=>o.key==='lc.escape');if(escape)escape.blockedText=!f['lc.south']?'Free the south cage group before opening the escape gate.':!f['lc.north']?'Guide both north prisoners to the shelter before opening the escape gate.':!f['lc.alarm']?'The alarm still controls this gate. Climb the east scaffold and cut its cable.':'The escape gate is ready.';
  // Refresh older saved guidance too. The alarm is required, and the north
  // prisoners need the player's protection rather than an off-screen escort.
  const rescueNote=s.notes?.['lc.rescue'];if(rescueNote)rescueNote.text=f['lc.escape']?'The prisoners reached shelter and the escape gate is open. Follow the road to the last crossing.':'Free the south cage group. Protect both north prisoners on their walk to shelter. Cut the alarm cable on the east scaffold, then open the escape gate. Cutting the cable first prevents alarm patrols.';
  if(f['lc.alarm.called']&&!f['lc.alarm']&&!c.alarmSpawned){c.alarmSpawned=true;c.alarmAt=G.time+2.5;toast('Signal fires flare across the yard. Cut the high cable to stop more guards!');}
  if(f['lc.alarm']){c.alarmAt=0;if(!c.seen['lc.alarm']){c.seen['lc.alarm']=true;toast(f['lc.alarm.called']?'The signal goes dark. No more guards can answer it.':'The signal cable is cut. The cages can open quietly.');}}
  for(const lamp of c.signalLamps)lamp.c=f['lc.alarm']?'#79bd9d':f['lc.alarm.called']?'#f8b35a':'#97846d';
  if(f['lc.south']&&f['lc.north']&&!c.shortcut){c.shortcut=true;seg(-590,-3080,270,1060,{bridge:true});toast('Both cage groups are free. The prisoners have laid a shortcut beside the rock spine.');}
  if(f['lc.south']&&f['lc.north']){const ruth=G.storyNpcs.find(n=>n.id==='ruth');Object.assign(ruth,{x:40,z:-3950,y:0});}
  if(f['lc.rail.open']&&!c.cartOpen){c.cartOpen=true;c.cartT=c.initialSync?0:1;}
  c.initialSync=true;
  for(const [id,cell]of Object.entries(cages)){
   if(!c.prisoners[id]){const n={id:'canyon_'+id,name:id==='extra'?'Freed worker':'Prisoner',x:cell.x-25,z:cell.z,y:cell.y,group:id};c.prisoners[id]=n;G.canyonPrisoners.push(n,{...(id==='north'&&G.bellbridgeVisit?{id:'anvil',name:'The Smith'}:{id:n.id+'_b',name:'Prisoner'}),x:n.x+45,z:n.z+25,y:n.y,follow:id});if(id==='north')for(const [i,p]of [n,G.canyonPrisoners.at(-1)].entries())Object.assign(p,{escortIndex:i,r:18,h:105,hp:NORTH_HP,maxHp:NORTH_HP});}
   const n=c.prisoners[id];if(id!=='north'&&f['lc.'+id]&&!n.route){n.route=id==='south'?[[cell.x,cell.z,cell.y],[-950,-2500,0],[-1000,-2800,0],[-943,-3220,0],[-430,-3650,0],[-142,-3830,0],[-142,-4060,0]]:[[cell.x,cell.z,cell.y],[-2000,-2600,90],[-1500,-2780,40],[-1000,-2800,0],[-1030,-3240,0],[-441,-3720,0],[-60,-3800,0],[137,-3850,0],[137,-3995,0]];n.route.splice(1,0,[cell.x,cell.z+175,cell.y],[cell.x+170,cell.z+175,cell.y],[cell.x+170,cell.z-170,cell.y]);n.step=1;n.walking=true;}
  }
  actors(G,s,host?null:c.remote);
  for(const [key,message]of [['lc.entry','The holding yard is open. Find Ruth beside the south cages.'],['lc.wagon','The cave passage is clear. A lower trail loops around the prison.'],['lc.rail.open','The freight cart rolls aside, revealing a hidden store.']])if(f[key]&&!c.seen[key]){c.seen[key]=true;toast(message);}
  if(ready(s)){G.qs['lc.rescue']=1;openWay();}
 }
 function actors(G,s,remote){
  const c=remote||G.canyon,done=s.flags['lc.north'],t=done?NORTH_SECONDS:c.northActive?c.northT||0:0;
  for(const n of G.canyonPrisoners||[]){
   if(n.group!=='north'&&n.follow!=='north')continue;
   const i=n.escortIndex||0,p=northAt(t,i===1);
   n.x=p.x;n.z=p.z;n.y=0;n._yaw=p.yaw;
   n.walking=!!c.northActive&&!done&&c.northWaiting!=='fight'&&c.northWaiting!=='follow';
   n.hp=c.northHp?.[i]??NORTH_HP;n.maxHp=NORTH_HP;
  }
 }
 function tick(a,dt){const {G,spawn,host}=a,c=G.canyon;if(!c)return;
  if(c.cartOpen)c.cartT=Math.min(1,c.cartT+dt/2.8);
  const flags=G.storyState?.flags||{};
  if(!flags['lc.alarm.called']||flags['lc.alarm'])c.alarmAt=0;
  if(host&&G.enemies.some(e=>e.canyonAlarm&&e.dead&&Number.isFinite(e.defeatedAt)&&G.time-e.defeatedAt>4))G.enemies=G.enemies.filter(e=>!e.canyonAlarm||!e.dead||!Number.isFinite(e.defeatedAt)||G.time-e.defeatedAt<=4);
  if(c.alarmAt&&G.time>=c.alarmAt){
   if(!host)c.alarmAt=0;
   else {
    const alive=G.enemies.filter(e=>e.canyonAlarm&&!e.dead&&e.hp>0).length;
    const yard=(a.players||[G.p]).filter(p=>p&&p.hp>0&&!p.downed&&p.x>-1300&&p.x<1350&&p.z< -1370&&p.z> -3780);
    const candidates=yard.flatMap(p=>signalPosts.map(post=>({p,post,d:Math.hypot(post[0]-p.x,post[1]-p.z)}))).filter(q=>q.d>190&&q.d<920).sort((u,v)=>u.d-v.d);
    if(alive<4&&candidates.length){
     const [x,z]=candidates[0].post,types=c.alarmWave%2?['grunt','sentinel']:['grunt','grunt'];
     for(let i=0;i<Math.min(types.length,4-alive);i++){
      const e=spawn(types[i],x+(i?62:-40),z+(i?-32:38),false);
      Object.assign(e,{canyonAlarm:true,patrolGroup:'canyon.signal',label:types[i]==='sentinel'?'Signal sentinel':'Alarm guard',active:true,dropT:0,stunT:0.25,meleeReach:22});
      if(types[i]==='grunt'){e.role=null;e.roleCol=null;} // The opening patrol must pressure the cage, not randomly flank or explode.
     }
     c.alarmWave++;c.alarmAt=G.time+16;
     if(c.alarmWave>1)a.toast?.('Another signal patrol reaches the holding yard.');
    }else c.alarmAt=G.time+3;
   }
  }
  if(host&&flags['lc.north.open']&&!flags['lc.north']){
   c.northHitT=Math.max(0,c.northHitT-dt);
   if(c.northActive&&c.northHp.some(h=>h<=0)){
    c.northActive=false;c.northRetryT=2.5;c.northT=0;c.northWave=0;
    for(const e of G.enemies)if(e.canyonEscortWave)e.dead=true;
    a.toast?.('A north prisoner fell. The group retreats to the open cage. Return to guide them again.');
   }
   if(c.northRetryT>0){c.northRetryT=Math.max(0,c.northRetryT-dt);if(c.northRetryT===0)c.northHp.fill(NORTH_HP);}
   if(!c.northActive&&c.northRetryT<=0&&(a.players||[G.p]).some(p=>p&&p.hp>0&&!p.downed&&Math.hypot(p.x-cages.north.x,p.z-cages.north.z)<340)){
    c.northActive=true;c.northT=0;c.northWave=0;c.northHp.fill(NORTH_HP);
    a.toast?.(flags['lc.alarm']?'The north group is moving. Stay close and guard both prisoners.':'The north group is moving. The signal is still active; guard both prisoners.');
   }
   if(c.northActive){
    const at=northAt(c.northT),near=(a.players||[G.p]).some(p=>p&&p.hp>0&&!p.downed&&Math.hypot(p.x-at.x,p.z-at.z)<620);
    c.northWaiting=!near?'follow':escortLive(G)?'fight':'moving';
    if(c.northWaiting==='moving')c.northT=Math.min(NORTH_SECONDS,c.northT+dt);
    const wave=c.northT>=12.2?2:c.northT>=4?1:0;
    if(wave>c.northWave&&spawn){
     c.northWave=wave;const [x,z]=wave===1?[1040,-3480]:[890,-3880],quiet=!!flags['lc.alarm'];
     for(let i=0;i<(quiet?1:2);i++){const e=spawn('grunt',x+(wave===1?-70:75)*i,z-55*i,false);if(!e)continue;Object.assign(e,{canyonEscort:true,canyonEscortWave:wave,active:true,dropT:0,stunT:.25,meleeReach:22,label:'North pursuer',role:null,roleCol:null});}
     a.toast?.(wave===1?'Pursuers at the east bend! Defend the prisoners.':'Pursuers near Ruth’s shelter! Keep the path clear.');
    }
    if(c.northT>=NORTH_SECONDS&&!escortLive(G))a.complete?.('lc.north.complete');
   }
  }
  for(const n of G.canyonPrisoners){if(n.group==='north'||n.follow==='north')continue;if(n.follow){const leader=c.prisoners[n.follow];Object.assign(n,{x:leader.x+45,z:leader.z+25,y:leader.y,walking:leader.walking,_yaw:leader._yaw});continue;}if(!n.walking)continue;const p=n.route[n.step],dx=p[0]-n.x,dz=p[1]-n.z,d=Math.hypot(dx,dz),q=Math.min(1,dt*100/Math.max(1,d));n.x+=dx*q;n.z+=dz*q;n.y=a.height?a.height(n.x,n.z,12):n.y+(p[2]-n.y)*q;n._yaw=Math.atan2(dx,dz);if(d<4){n.step++;if(n.step>=n.route.length)n.walking=false;}}
  actors(G,G.storyState,host?null:c.remote);
 }
 function shards(s){return s.flags['lc.rail.open']?[{id:'HP-04',x:-2280,z:-3890,y:0}]:[];}
 function visualKey(s){return ['lc.entry','lc.wagon','lc.rail.open','lc.south','lc.north.open','lc.north','lc.extra','lc.escape','lc.alarm.called','lc.alarm'].map(k=>Number(!!s.flags[k])).join('');}
 function draw(a,t){const {G,state:s,bx}=a,f=s.flags;if(!G.canyon)return;
  for(const [id,c]of Object.entries(cages)){if(root.BFCampaignCraft?.has('cage-back-'+id))continue;const open=f['lc.'+id]||id==='north'&&f['lc.north.open'];for(const dx of [-105,105])for(const dz of [-95,95])bx(c.x+dx,c.y+75,c.z+dz,14,150,14,'#68563d');for(const dz of [-95,95])bx(c.x,c.y+150,c.z+dz,226,12,18,'#94744a');for(let i=-3;i<=3;i++){bx(c.x+i*27,c.y+70,c.z-95,7,140,7,'#635e53');if(!open&&!root.BFCampaignCraft?.has('cage-door-'+id))bx(c.x+i*27,c.y+70,c.z+95,7,140,7,'#635e53');}for(const dx of [-105,105])for(let i=-2;i<=2;i++)bx(c.x+dx,c.y+70,c.z+i*30,7,140,7,'#635e53');}
  const gates=[['lc.entry',0,-940,70,390],['lc.escape',0,-4610,0,390],['lc.rail.open',-2280,-3830,0,320]];
  for(const [flag,x,z,y,w]of gates){if(root.BFCampaignCraft?.has('canyon-gate-'+flag))continue;for(const dx of [-w/2,w/2])bx(x+dx,y+90,z,18,180,18,'#73543b');bx(x,y+184,z,w+24,16,20,'#ab895b');if(!f[flag]&&flag!=='lc.rail.open')for(let j=0;j<9;j++)bx(x-w/2+20+j*(w-40)/8,y+80,z,10,160,10,'#73644b');}
  for(const o of G.storyObjects){if(root.BFCampaignObjects?.drawn(o)||o.kind==='wagon'&&root.BFCampaignCraft?.has('holding-wagon'))continue;const y=o.y||0;
   if(o.kind==='orders'){bx(o.x,y+27,o.z,95,54,65,'#7f5937');bx(o.x,y+56,o.z,58,3,40,'#e3cfaa');for(let k=0;k<4;k++)bx(o.x,y+59,o.z-12+k*7,34,2,2,'#584e40');}
   else if(o.kind==='lock'){if(!f['lc.'+o.key.slice(8)]&&!(o.key==='lc.cage.north'&&f['lc.north.open'])){bx(o.x,y+54,o.z-15,22,28,10,'#bb985e');bx(o.x,y+73,o.z-15,15,12,8,'#6a6253');}}
   else if(o.kind==='wagon'&&!root.BFCampaignCraft?.has('holding-wagon')){const x=f['lc.wagon']?1550:1420,z=f['lc.wagon']?-2290:-2460;bx(x,40,z,150,55,170,'#795632');for(const dx of [-83,83])for(const dz of [-55,55])bx(x+dx,24,z+dz,12,48,48,'#433d32');if(!f['lc.wagon'])for(const dx of [-35,35])bx(x+dx,92,z,54,52,120,'#b19767');}
   else if(o.kind==='water'){bx(o.x,9,o.z,120,18,95,'#766e56');bx(o.x,20,o.z,100,3,75,'#739b9a');if(!f['lc.water'])bx(o.x+44,34,o.z+20,13,26,13,'#acaf93');}
   else if(o.kind==='chest'){bx(o.x,26,o.z,90,52,58,'#8a683e');bx(o.x,f['lc.cache']?77:54,o.z,94,12,60,'#bd9b5c');}
   else if(o.kind==='winch'){if(root.BFCampaignCraft?.has('canyon-signal-winch'))continue;bx(0,y+30,-2600,100,60,65,'#826849');bx(0,y+65,-2600,116,15,18,'#b7925c');if(!f['lc.alarm'])bx(0,y+105,-2640,3,105,3,'#d5c295');}
   else if(o.kind==='brake'){if(!f['lc.rail.open']){bx(o.x,o.y+18,o.z,48,36,42,'#68513c');bx(o.x,o.y+44,o.z,28,15,34,'#c49d60');bx(o.x+15,o.y+65,o.z,8,40,8,'#d9bc80');bx(o.x+30,o.y+83,o.z,39,7,7,'#d9bc80');bx(o.x,o.y+37,o.z-26,43,21,5,'#d6b776');}}
   else if(o.kind!=='cart'){bx(o.x,y+25,o.z,16,50,16,'#745334');bx(o.x,y+52,o.z,50,7,12,'#c7a777');}
  }
  // Ties and paired rails trace the cart's actual route away from the store doorway.
  for(let i=1;i<railPath.length;i++){
   const p=railPath[i-1],q=railPath[i],alongX=p[1]===q[1],n=Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])/40);
   for(let k=0;k<=n;k++){
    const x=p[0]+(q[0]-p[0])*k/n,z=p[1]+(q[1]-p[1])*k/n;
    bx(x,3,z,alongX?12:80,5,alongX?80:12,'#927448');
    for(const side of [-25,25])bx(x+(alongX?0:side),7,z+(alongX?side:0),alongX?43:5,5,alongX?5:43,'#b2a280');
   }
  }
  const {x:cx,z:cz}=cartAt(G.canyon.cartT||0);
  bx(cx,37,cz,278,58,102,'#665439');bx(cx,72,cz,274,12,105,'#a58b5e');
  for(const dx of [-120,120])bx(cx+dx,61,cz,12,65,108,'#b28f5c');
  for(const dx of [-88,0,88])bx(cx+dx,97,cz,77,42,82,'#776348');
  for(const dx of [-25,25])for(const dz of [-42,42])bx(cx+dx,15,cz+dz,16,30,17,'#403a32');
  for(let i=0;i<9;i++){const u=i/8;bx(-2350+70*u,210-100*u,-3580-250*u,5,5,5,f['lc.rail.open']?'#b19d73':'#dcc18d');}
  bx(1580,151,-2460,440,16,300,'#b18d5f');
  if(!root.__CANYON_JOURNEY_ART)for(const [x,z]of signalPosts){const lit=f['lc.alarm.called']&&!f['lc.alarm'];bx(x,141,z,54,12,18,lit?'#ffb85e':f['lc.alarm']?'#91cbaa':'#9b876a');if(lit)bx(x,158+Math.sin(t*5+x)*5,z,20,22,20,'#ffe09a');}
  for(const n of G.storyNpcs){const on=n.id==='ruth'?!f['lc.rescue']||f['lc.extra']&&!f['lc.reward']:!f['lc.entry'];if(on){const c=n.id==='ruth'&&f['lc.extra']?'#ace0b5':'#e6c483';bx(n.x,n.y+84,n.z,5,13,5,c);bx(n.x,n.y+73,n.z,5,4,5,c);}}
 }
 const api={build,sync,tick,draw,guards,available,quest,destination,ready,shards,visualKey,paths,yardLanes,freightJumps,alarmJumps,signalPosts,signs,gatePosts,northSpacing,northRoute:NORTH_ROUTE,cartAt,northAt,status,actors,target,hitEscort};root.BFLostCanyon=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
