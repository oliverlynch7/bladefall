// Physical landmarks and journeys. The mission builders own their floors, events and gates.
// All coordinates are in plan order [east, south, height].
(function(root){
'use strict';
const maps=[
 ['The millrace','Help Thomas and the neighbors escape. Two lanes skirt the millpond.'],
 ['The hunters’ trail','Silence the signal so the Beastkeeper can lead the convoy to Bellbridge.'],
 ['High water','The canyon lift is across the chasm. Trace the freight line to its missing span.'],
 ['The hanging pens','Read the orders above the gate or take the rooftops around Ward.'],
 ['Siege of the ward','Reach Grant. The arrow tower overlooks the breach.'],
 ['The drowned cells','The prisoners are missing. Check the empty cells on the left at the bottom of the stairs.'],
 ['The white wall','Go left for camp. On the right, wait by the red flags until the snow passes.'],
 ['Under the mountain','Follow the blue seam into the laboratory. The lower passage circles behind it.'],
 ['The iron river','Free the workers to start the overhead freight line.'],
 ['The last shift','Choose your way into the works. Look for the pressure stacks above the cooling floor.'],
 ['The sunken fleet','Meet Otto on the sand. Dive at the blue buoy to reach the wreck or the rope cave.'],
 ['In the eye of the storm','The headland splits at the shackle. Follow the rising wind toward the palace.'],
 ['City of hanging gardens','Sister Grace shelters survivors at the fountain court.'],
 ['The turning stacks','Hugh guards the nave. The eastern stacks overlook the reading floor.'],
 ['The last drawbridge','Find Roland at the camp. The roof walk crosses between the two yards.'],
 ['The broken crown','Climb around the belfry. The two stair catches guard the way to the throne.']
];
const trunks=[
 [],[],['approach','lookout','shelves'],['records','arrival','west','east','exit'],
 ['arrival','arrow','west','east','exit'],['entry','west','east','hidden','exit','ringEast','ringWest'],
 ['climb','summit','camp','campReturn','cave'],['entry','laboratory','notes','descent','exit'],
 ['entry','floor','overhead','stores','machine','exit'],['entry','main','east','office','cooling','exit'],
 ['beach','wreck','lookout','cave'],['ascent','upper','squall'],['entry','water','eastBalcony','westGarden','mirror'],
 ['main','records','maintenance'],['landing','yard','supply','court'],['spiral']
];
const sceneId=['','','HollowCliffs','LostCanyon','BrokenWalls','Prison','Snowbound','IceCaves','IronHalls','GreatFurnace','ShipwreckShore','ThunderCliffs','PalaceCourtyard','SkyLibrary','CastleGates','LongAscent'];
const point=([x,z,y=0])=>({x,z,y});
const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const mix=(x,y,f)=>x+(y-x)*f;
function install(g){
 const i=g.zone*2+g.area,story=maps[i];
 if(g.area<0||!story||g.side||g.hub||g.voyage||g.trial||g.devKeep||g.devBriar)return;
 const source=root['BF'+sceneId[i]];
 const paths=i===15?{spiral:source.path}:i===0?Object.fromEntries((g.briarDistrict?.roads||[]).map(r=>[r.id,r.points])):i===1?g.blackWoods.paths:source.paths;
 const run=g.expedition={i,scene:g.enemies,story,paths,lines:[],fixtures:[],timber:[],rides:[],at:g.time,tracks:[]};
 const pad=(x,z,h,w,d=w,kind='deck')=>{
  const o={kind:'plat',x,z,h,w,d,slab:20,y0:h-20,checkpoint:true,expedition:kind};
  if(i===1){o.craftOwned=true;o.roadDeck=true;o.canopy=true;run.timber.push(o)}
  g.obstacles.push(o);return o;
 };
 function walk(ps,width,kind){
  for(let j=1;j<ps.length;j++){
   const a=ps[j-1],b=ps[j],n=Math.ceil(Math.max(Math.hypot(b[0]-a[0],b[1]-a[1])/77,Math.abs(a[2]-b[2])/12));
   for(let k=j===1?0:1;k<=n;k++)pad(...a.map((v,t)=>Math.round(mix(v,b[t],k/n))),width,width,kind);
  }
  run.lines.push({main:true,points:ps,kind});
 }
 function block(x,z,w,d,h,kind,y=0){
  g.obstacles.push({kind:'col',x,z,w,d,y0:y,h:y+h,invisible:true,expedition:kind});
  run.fixtures.push({x,z,w,d,h,kind,y});
 }
 function ride(label,kind,a,b,arch,flag,back=false){
  const r={label,kind,a:point(a),b:point(b),arch,flag,back};
  run.rides.push(r);
 }
 const landmark=(kind,x,z,y,size=1)=>run.fixtures.push({kind,x,z,y,size});
 for(const [id,points] of Object.entries(paths)){
  if(!Array.isArray(points)||points.length<2||!Array.isArray(points[0]))continue;
  const main=i<2||trunks[i].includes(id);
  if(main)run.lines.push({id,main,points:points.map(([x,z,y=0])=>[x,z,y])});
 }
 if(i===0){
  // Start above the valley. Two lanes around the millpond meet at the mill sill.
  const start={x:-1140,z:800,y:136};
  pad(-1140,800,136,360,230);
  walk([[-1140,800,136],[-790,816,82],[-528,840,38],[-260,770,0]],166,'croft');
  Object.assign(g.p,start,{vy:0});g.startPos={...start};g.lastSafe={...start};g.cam={...start};
  g.p.yaw=g.camYaw=Math.atan2(900,-140);
  block(30,-730,390,228,112,'pond');block(-215,-745,122,192,63,'reeds');
  // Across the valley, clear of the opening chase camera and its full orbit.
  landmark('windmill',718,315,0,1.15);
  g.obstacles.push({kind:'col',x:718,z:315,w:148,d:148,y0:0,h:255,invisible:true});
  landmark('windmill',1020,-790,0,.86);
  ride('Ride the mill cart','cart',[395,-2490,0],[-121,-3700,0],54,'briar.bridge');
 }else if(i===1){
  for(const [x,z,w,d,h]of [[66,-1260,585,655,206],[128,-2230,480,420,278],[117,-3800,368,384,271],[-1340,-790,420,275,173]])block(x,z,w,d,h,'roots');
  walk([[850,-1360,160],[1190,-1150,197],[1610,-1090,264],[1800,-1450,285],[1390,-1870,240]],139,'canopy');
  pad(1610,-1090,264,394,345);pad(1800,-1450,285,315,320);
  landmark('nest',1735,-974,264);landmark('nest',1930,-1520,285);landmark('nest',1360,-1990,240,.76);
  ride('Slide down the signal wire','line',[1430,-1830,240],[43,-3010,220],68);
  for(const ps of [paths[0],paths[2]]){
   for(let j=1;j<ps.length;j++){
    const a=ps[j-1],b=ps[j],yaw=Math.atan2(b[0]-a[0],b[1]-a[1]);
    for(let k=0;k<4;k++)run.tracks.push({x:mix(a[0],b[0],k/4),z:mix(a[1],b[1],k/4),yaw,side:k%2?1:-1})
   }
  }
 }else if(i===2){
  landmark('winch',-410,-4670,0,1.6);landmark('winch',-1290,-1410,0,.62);
  ride('Ride the ore sling','line',[854,-1230,150],[-1060,-1580,0],120);
 }else if(i===3){
  landmark('winch',-1620,-2360,0,1.3);
  ride('Ride the empty cage','cage',[1190,-507,285],[924,-1740,0],155);
 }else if(i===4){
  // Leave the scullery door and its camera approach clear.
  landmark('siege',460,265,0);
  // The west sally port opens with the existing gate.
  ride('Ambush the prison convoy','convoy',[-124,-2440,0],[-124,-3080,0],0,'rk.breach.done');
  ride('Grapple to the battlements','line',[610,-1990,0],[1120,-3180,144],200,'rk.breach.done');
 }else if(i===5){
  landmark('winch',-609,-3080,180);
  ride('Descend in the chain bucket','cage',[415,-3020,180],[0,-3160,0],45,null,true);
 }else if(i===6){
  // Backdrop only. Keep even the broad bases of the outer spires
  // behind the cave landing and its walk-through exit.
  landmark('summit',-785,-6040,735,1.4);landmark('summit',780,-5940,735,1);
  run.slide={time:0,phase:'quiet',hit:false};
 }else if(i===7){
  for(const q of [[-1150,-970,295],[340,-1110,200],[-2200,-3140,170],[870,-2030,114]])landmark('crystal',...q);
  ride('Follow the meltwater chute','chute',[-2020,-3040,193],[-402,-3430,176],58,'ic.notes');
 }else if(i===8){
  for(const q of [[-1430,-885,100],[1350,-2620,190],[850,-4360,100]])landmark('mill',...q);
  ride('Board the ingot crane','cage',[-490,-1720,100],[-1680,-2660,160],242,'ih.workers.safe',true);
 }else if(i===9){
  for(const q of [[-580,-5020,120],[1440,-4630,200],[620,-2780,90]])landmark('mill',...q,1.3);
  ride('Take the workers’ gantry','cage',[-940,-3930,120],[1290,-4000,260],259,'gf.evacuated',true);
 }else if(i===10){
  run.dive={x:-241,z:-576,y:30};
  landmark('beacon',-850,-1590,35,.93);landmark('beacon',600,-3060,30,1.2);
 }else if(i===11){
  landmark('beacon',1520,-830,213,1.4);
  ride('Catch the updraft','wind',[643,-1660,340],[492,-3400,650],345,null);
 }else if(i===12){
  for(const [x,z,y]of [[-990,-120,60],[945,-370,90],[-1560,-1300,88],[1690,-1780,190],[1500,-2600,240],[-1690,-2860,245]])landmark('spire',x,z,y);
  ride('Raise the fountain lift','lift',[139,-1490,200],[0,-2090,430],158,'pc.met',true);
 }else if(i===13){
  landmark('orrery',0,-2880,580,1.2);landmark('orrery',1100,-1890,540,.63);
  ride('Ride the book carrier','cage',[-1080,-1290,60],[1130,-2160,320],240,null,true);
 }else if(i===14){
  landmark('siege',40,20,40,1.6);landmark('siege',-1580,-1390,95,1.2);
  ride('Swing over the supply yard','line',[-1110,-2350,176],[1190,-1670,120],280,null,true);
 }else if(i===15){
  landmark('belfry',0,0,0,1);
 }

 g._obsDirty=true;
}
function seat(g,floor,resolve,o){
 for(let r=0;r<145;r+=19)for(let k=0;k<(r?12:1);k++){
  const x=o.x+r*Math.cos(k*.5236),z=o.z+r*Math.sin(k*.5236),y=floor(x,z,14,o.y+32);
  if(!Number.isFinite(y)||Math.abs(y-o.y)>38)continue;
  const n={x,y,z};resolve(n,16,y);if(gap(n,{x,z})>2)continue;
  if(g.storyObjects.some(a=>Math.abs((a.y||0)-y)<55&&gap(n,a)<64))continue;
  return n;
 }
}
function settle(g,floor,resolve,completed=false,book){
 const r=g.expedition;if(!r)return;
 root.BFRoadStories?.install(g,completed,o=>seat(g,floor,resolve,o),book);
 root.BFMarch?.install(r,o=>seat(g,floor,resolve,o),book);
 root.BFLostBell?.install(r,o=>seat(g,floor,resolve,o));
 root.BFHidden?.install(r,o=>seat(g,floor,resolve,o),completed);
 root.BFAfterlight?.install(g,r,o=>seat(g,floor,resolve,o),book,completed);
 for(const link of r.rides){
  const a=seat(g,floor,resolve,link.a),b=seat(g,floor,resolve,link.b);
  if(a&&b)Object.assign(link,{a,b});else link.off=true;
 }
 if(r.i===0){
  // The cart starts on the lowered bridge's far bank.
  for(const h of g.healpads)if(gap(h,g.p)<100)h.y=g.p.y;
 }
 if(g.crossroads){
  g.crossroads.paths=[...g.crossroads.paths.filter(p=>p.link),...r.lines];
 }
}
function valid(g){return g?.expedition?.scene===g?.enemies&&g?.expedition&&!g.voyage}
// Follow the walkable lines to the next bend. The story target remains intact for
// the journal. Keep the route graph out of save data and multiplayer snapshots.
const networks=new WeakMap();
function graph(r,bridge,yard){
 const nodes=[],connect=(a,b)=>{a.links.push(b);b.links.push(a)};
 const roads=yard?root.BFLostCanyon.yardLanes:r.lines.slice();
 // The lower sand goes around the diving current. Cross Tide pier on
 // its flat east side, clear of the last timber of the jumping shortcut.
 if(r.i===10){
  const i=roads.findIndex(l=>l.id==='beach');
  if(i!==-1)roads[i]={...roads[i],points:[[0,500,30],[0,-350,30],[-48,-770,30],[-365,-1090,30],[-520,-1470,30],[-475,-1620,30],[-350,-1790,38],[-340,-1900,59],[-340,-2140,60],[0,-2550,30]]};
 }
 if(r.i===2&&bridge)roads.push({points:[[0,-2450,0],[0,-3050,0]]});
 // Grant and the arrow post share a court south of the locked gate.
 if(r.i===4)roads.push({points:[[-300,-160,0],[-65,-165,0],[339,-170,20],[410,-220,23]]});
 if(r.i===7&&bridge)roads.push({points:[[0,-3780,180],[0,-4450,180]]});
 if(r.i===8&&bridge)roads.push({points:[[0,-4550,100],[0,-5060,100]]});
 // Keep the other palace paths out of the main-road decorations,
 // but give the guide a way back from all four balcony controls.
 if(r.i===12)for(const id of ['eastGarden','eastReturn','westBalcony']){
  if(r.paths?.[id])roads.push({id,points:r.paths[id]});
 }
 if(r.i===14){
  // The travel art follows the centerlines. The route to the brake
  // turns south of the bell post and passes the wagon on its east side.
  const set=(id,points)=>{const i=roads.findIndex(l=>l.id===id);if(i!==-1)roads[i]={id,points}};
  set('supply',[...r.paths.supply.slice(0,5),[1100,-1800,130],[1140,-2080,120],[875,-2250,160],[720,-2490,187],[455,-2570,190],[0,-2560,200],[0,-2780,200]]);
  set('yard',[...r.paths.yard.slice(0,7),[-300,-2580,200],[-180,-2600,200],[0,-2780,200]]);
  roads.push({id:'drain',points:[[0,-2780,200],[-224,-2840,200],[-454,-2910,200],[-700,-3000,110],[-960,-3430,100]]});
  for(const id of ['store','returnStore'])roads.push({id,points:r.paths[id]});
  if(bridge)roads.push({id:'bridge',points:r.paths.bridge});
 }
 for(const line of roads){
  const ps=line.points;
  let prev;
  for(let j=1;j<ps.length;j++){
   // The west stones are a jump route above a lower catch. Keep both
   // ends connected to the walking graph via the eastern switchback.
   if(r.i===11&&line.id==='upper'&&j===2){prev=null;continue}
   const a=ps[j-1],b=ps[j],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/88));
   for(let k=prev?1:0;k<=n;k++){
    const p=point(a.map((x,i)=>mix(x,b[i],k/n)));
    // The first road was originally surveyed in plan view, above the croft path.
    if(!r.i&&line.id==='villageMill'&&p.z>700)p.y=Math.max(0,(-p.x-260)*.154);
    p.line=line;p.links=[];
    if(prev)connect(prev,p);
    for(const q of nodes)if(q.line!==line&&Math.abs(p.y-q.y)<37&&gap(p,q)<104)connect(p,q);
    nodes.push(p);prev=p;
   }
  }
 }
 const g={bridge,nodes,yard};networks.set(r,g);return g;
}
function closest(nodes,o){
 let best,d=Infinity;
 for(const n of nodes){
  const cost=gap(o,n)+Math.abs(n.y-(o.y??0))*2.6;
  if(cost<d){best=n;d=cost}
 }
 return d<330?best:null;
}
function trace(g,end){
 g.goal=end;
 for(const n of g.nodes){n.next=null;n.d=Infinity}
 const queue=[end];end.d=0;
 while(queue.length){
  const n=queue.pop();
  for(const p of n.links){
   const d=n.d+gap(p,n)+Math.abs(p.y-n.y)*.6;
   if(p.d<=d)continue;
   p.d=d;p.next=n;
   if(!queue.includes(p))queue.push(p);
  }
 }
}
function guide(g,t){
 if(!t||!valid(g))return t;
 const r=g.expedition,p=g.p,f=g.storyState?.flags||{};
 // Authored short-range puzzle, jump and tower directions take precedence.
 if(r.active)return null;
 // A moving mechanism is not a route. Wait for the same conditions as interaction and collision.
 if(r.i===2&&g.cliffs){
  if(t.key==='hp.orders')return root.BFHollowCliffs.trailBend(g,t);
  if(f['hp.bridge']&&!g.cliffs.bridgeWalkable)return null;
  if(!f['hp.bridge']&&f['hp.weight.open']&&root.BFHollowCliffs.cartProgress(g)<1)return null;
 }
 if(r.i===14){
  // Keep the marker on the takeoff until the player reaches the drain,
  // then on each offset stone. The return is continuous only after release.
  const foot=p.onGround===false&&g.lastSafe?g.lastSafe:p;
  if(t.key==='cg.catch.west'&&g.castleGates?.drainSteps&&foot.x< -570&&foot.z< -2910&&foot.y<156){
   const stones=g.castleGates.drainSteps;
   // The second step is higher and offset to the west. A sideways
   // jump can land on its near edge at the same Z as the first.
   const second=foot.x< -890&&foot.y>=125;
   const n=second?2:foot.z< -3240?3:foot.x< -782&&foot.z< -3100?1:0;
   if(n===3)return t;
   const [x,z,y]=stones[n];
   return {...t,x,z,y,navLabel:n?'Jump to the next stone':'First drain stone',journeyVia:true};
  }
  if(t.key==='cg.bridge'&&p.z< -3060&&p.x< -600){
   const nearBrake=p.z< -3330;
   return {...t,x:nearBrake?-888:-700,z:nearBrake?-3310:-3000,y:110,navLabel:'Return walkway',journeyVia:true};
  }
  // After the alarm the west barricade lies between the patrol and
  // the court wheel. Round its nearer end before turning to the wheel.
  if(t.key==='cg.release'&&p.z< -4000&&p.z> -4975)
   return {...t,x:p.x< -590?-650:-176,z:-5040,y:280,journeyVia:true};
  if(f['cg.entry']&&p.z< -5060)return t;
 }
 if(r.i===15||t.journeyVia||gap(t,p)<310||t.clueId&&gap(p,t)<590)return t;
 const bridge=r.i===2?!!f['hp.bridge']:r.i===7?!!f['ic.lock.open']:r.i===8?!!(f['ih.cart']&&f['ih.line.open']):r.i===14?!!f['cg.bridge.open']:false;
 // Above the first bracket use the authored signal point, not a road underneath it.
 const yard=!!(r.i===3&&g.canyon&&f['lc.rescue']&&p.z< -1200&&root.BFLostCanyon?.yardLanes);
 if(yard&&(p.y>=45||t.y>=45))return t;
 let net=networks.get(r);
 if(!net||bridge!==net.bridge||yard!==net.yard)net=graph(r,bridge,yard);
 const end=closest(net.nodes,t),start=closest(net.nodes,p);
 if(!start||!end||end===start)return t;
 if(end!==net.goal)trace(net,end);
 if(!start.next)return t;
 let next=start,walked=0;
 // See the bend before crossing from the east return to the mirror stairs.
 // Looking two slabs ahead here cuts the corner below the raised terrace.
 const bend=r.i===12&&p.z< -3050&&p.x> -150&&t.clueId==='pc.mirrors';
 const sight=r.i===14&&p.z< -1200?182:bend?165:r.i===10&&start.line.id==='beach'?172:305;
 while(next.next&&walked<sight){
  const a=next.next,d=walked+gap(a,next);
  if(walked>98&&gap(start,a)<d*.92)break;
  next=a;walked=d;
 }
 if(gap(next,t)<122)return t;
 return {...t,x:next.x,y:next.y,z:next.z,navLabel:t.navLabel||t.name||t.label||'Follow the path',journeyVia:true};
}
function rideStep(g,dt,input,api){
 if(!valid(g))return false;
 const r=g.expedition,q=r.active,p=g.p;
 if(!q)return false;
 if(q.march)return root.BFMarch.ride(g,q,dt,input,api);
 if(p.dead||p.downed||p.hp<=0){r.active=null;return false}
 if(q.route.kind==='convoy'&&input&&api){
  if(!q.battle){q.from=q.route.a;g.camYaw=Math.atan2(q.to.x-q.from.x,q.to.z-q.from.z)}
  root.BFAction.convoy(g,q,input,api,dt);
 }
 q.t=Math.min(1,q.t+dt/q.duration);
 const f=q.t*q.t*(3-2*q.t),lift=Math.sin(f*Math.PI),a=q.from,b=q.to;
 Object.assign(p,{x:mix(a.x,b.x,f),z:mix(a.z,b.z,f),y:mix(a.y,b.y,f)+q.route.arch*lift+(q.battle?29:0)+(q.battle?.leap>0?Math.sin(q.battle.leap*Math.PI/.72)*54:0),
  vx:0,vz:0,vy:0,yaw:Math.atan2(b.x-a.x,b.z-a.z),onGround:false,invuln:.65});
 g.interact=null;
 if(q.t===1){if(q.battle){p.y=b.y;p.atkTimer=0}r.active=null;p.onGround=true;g.lastSafe={...b};p.jumps=0}
 return true;
}
function interact(g,api){
 if(!valid(g)||g.expedition.active||g.p.dead||!g.p.onGround||g.p.downed)return;
 const r=g.expedition,p=g.p,near=o=>gap(p,o)<94&&Math.abs(p.y-o.y)<53;
 if(r.dive&&near(r.dive))return {...r.dive,y:114,label:'Dive into the Sunken Fleet',act:api.dive};
 for(const route of r.rides){
  if(route.off)continue;
  const reverse=route.back&&near(route.b),from=reverse?route.b:route.a,to=reverse?route.a:route.b;
  if(!near(from))continue;
  return {...from,y:from.y+94,label:reverse?'Ride back':route.label,act(){
   if(!near(from)||r.active||!p.onGround)return;
   if(route.flag&&!g.storyState?.flags?.[route.flag]){api.notice('Mechanism locked',({4:'Hold the breach first.',7:'Recover Ellis’s notes.',8:'Get the workers to safety.',9:'Finish the evacuation.',12:'Talk to Grace in the fountain court.'})[r.i]||'Lower the mill crossing first.');return}
   if(g.enemies.some(e=>e.active&&e.hp>0&&!e.dead&&gap(p,e)<195&&Math.abs(p.y-e.y)<65)){api.notice('Under attack','Clear the landing first.');return}
   r.active={from:{x:p.x,y:p.y,z:p.z},to,route,t:0,duration:Math.max(1.5,gap(p,to)/640)};
   api.chime();
  }};
 }
}
function tick(g,dt,api){
 if(!valid(g))return;
 const r=g.expedition,p=g.p;
 // From the lower station there is no view of the avalanche run.
 // Introduce it at the bridge, before the upper trail splits. A save
 // already at the slide needs only the actual avalanche warning.
 if(!r.announced&&g.time-r.at>.85&&(!g.rescue||g.rescue.escaped)&&(!g.peaks||p.z< -2400)){
  r.announced=true;
  if(!g.peaks||p.z> -2700&&p.x<200)api.notice(...r.story,r);
 }
 const v=r.slide;if(!v)return;
 if(v.phase==='quiet'){
  // The fork is shared. Only a commitment to the east run breaks
  // the slab loose. Stay clear of the high path above the slide.
  if(p.x>715&&p.x<1570&&p.z< -2520&&p.z> -3800&&p.y>390&&p.y<596&&g.time>v.time){
   v.phase='warning';v.time=g.time;v.z=-4070;v.hit=false;
   api.notice('Avalanche','Stay behind the red flags until the snow passes.');
  }
 }else{
  const t=g.time-v.time;
  if(t>2.4)v.phase='running';
  v.z=-4070+Math.max(0,t-2.4)*495;
  if(v.phase==='running'&&!v.hit&&p.x>881&&p.x<1570&&Math.abs(p.z-v.z)<85&&p.onGround&&p.y>390&&p.y<596){
   v.hit=true;api.hit(0.095,1240,v.z-70,'Avalanche');
  }
  if(t>6.2){v.phase='quiet';v.time=g.time+11}
 }
}
const cleared=m=>!!(m?.beatNormal||m?.beatHardcore||m?.beatHitless||m?.zoneDone?.castle||m?.ngPlus>0);
root.BFExpedition={cleared,maps,install,settle,interact,rideStep,tick,guide,valid};
})(globalThis);
