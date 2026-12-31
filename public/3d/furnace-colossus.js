/* Ground-accessible cooling valves; shared locked warnings and hit geometry. */
(function(root){'use strict';
const facing=root.BFEnemyFacing||(typeof require==='function'?require('./enemy-facing.js'):null);
const valves=[[-350,80],[350,80],[0,-790]];
const paths={quenchWest:[[-350,100,0],[-545,-63,60],[-790,-250,120]],quenchEast:[[350,100,0],[590,-80,60],[790,-250,120]],west:[[-400,720,0],[-830,610,74],[-852,132,120],[-790,-250,120],[-920,-650,170],[-700,-850,220],[0,-1030,220]],east:[[400,720,0],[567,465,62],[854,266,120],[790,-250,120],[594,-574,171],[700,-850,220],[0,-1030,220]],stations:[[-350,100,0],[0,300,0],[350,100,0]],rear:[[-350,100,0],[-400,-650,0],[0,-760,0],[400,-650,0],[350,100,0]]};
const fields=['furnaceColossus','fcState','fcClock','fcKind','fcSeq','fcX','fcZ','fcY','fcDX','fcDZ','fcExposed','fcValveCd','fcVent','fcHot','fcSplit','fcBrace','fcSide','fcPour','fcTipped','fcRepair','_fcHealed','fcBeat','yaw','y','h','r','boss','kind','label','slamW','atkT'];
const alive=e=>e&&!e.dead&&e.hp>0;
function build({G,seg,plat,spawn}){
 G.colossusArena={relieved:!!G.storyState?.flags['gf.pressure']};G.haz=null;G.vertical=true;G._scapeTable='FURNACE_COLOSSUS';for(const [x,z,w,d]of [[0,1040,943,460],[0,650,2100,320],[0,200,1840,580],[0,-380,2200,580],[0,-841,1780,342],[0,-1180,1070,336]])seg(x,z,w,d);
 for(const p of Object.values(paths))for(let j=1;j<p.length;j++){const a=p[j-1],b=p[j],n=Math.ceil(Math.max(Math.hypot(b[0]-a[0],b[1]-a[1])/80,Math.abs(b[2]-a[2])/12));for(let i=0;i<=n;i++)plat(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n,a[2]+(b[2]-a[2])*i/n,250,250,{slab:24,checkpoint:true,arenaWalk:true});}
 for(const sign of [-1,1]){plat(sign*807,-175,120,367,802,{slab:24,checkpoint:true,arenaWalk:true});}
 plat(0,-1030,220,1100,320,{slab:30,checkpoint:true,arenaWalk:true});
 for(const [x,z,w,d,h]of [[-1190,-80,80,2820,880],[1190,-80,80,2820,950],[0,-1460,2460,90,1000]])G.walls.push({x,z,y0:0,w,d,h,caveWall:true,c:'#3f3530'});
 for(const side of [-1,1])for(const z of [900,0,-900])G.deco.push({kind:'forgeFrame',x:side*980,z,y0:0,w:190,d:80,h:680,c:'#564639'});
 G.deco.push({kind:'forgeFrame',x:0,z:-1200,y0:220,w:1400,d:85,h:920,c:'#675442'});
 // Optional hot-iron shortcuts over safe ground. The valve approaches stay solid.
 for(const side of [-1,1])for(let i=0;i<3;i++)(G.crumbles||=[]).push({
  x:side*(495+i*96),z:152+i*27,w:92,d:98,h:35+i*33,foundry:true,state:0,timer:0,respawn:0,fallY:0,jit:0
 });
 // Recessed hot machinery is scenery, not an unannounced damage floor.
 for(const x of [-1090,1090])G.deco.push({kind:'forgePipe',x,z:-380,y0:0,w:130,d:1800,h:320,c:'#624834'});
 G.rooms=[{name:'The Colossus Furnace',x:0,z:-80,y:0,w:2260,d:2650,monsters:[],cleared:true,encounter:false}];
 G.storyNpcs=[];G.storyObjects=valves.map(([x,z],i)=>({key:'fc.valve.'+i,label:'Turn the cooling valve',blockedLabel:'Cooling tank refilling',blockedText:'The cooling tank is refilling. Try another attack window shortly.',x,z,y:0,range:112}));
 G.bounds={minX:-1120,maxX:1120,minZ:-1390,maxZ:1260};G.startPos={x:0,z:990,y:0};G.lastSafe={...G.startPos};G.portalPos={x:0,z:-1030,y:220};G.goalPos={...G.portalPos};G.progressEnd=-1310;
 const e=spawn('colossus',0,-330,null);Object.assign(e,{furnaceColossus:true,boss:true,kind:'boss',h:360,r:135,y:0,sx:0,sz:-330,active:true,dropT:0,immobile:true,role:null,spec:null,home:null,label:'Ember Colossus',fcState:'recover',fcClock:2,fcSeq:0,fcExposed:0,fcValveCd:0,fcRepair:false,fcBeat:0,fcVent:!G.colossusArena.relieved});e._fcCool=G.storyState?.items['fc.cool']||0;G.boss=e;
 Object.assign(G.p,{...G.startPos,vy:0,vx:0,vz:0,onGround:true});G.camYaw=Math.PI;G.camPitch=.15;
}

// The controls share the height of the finished walkway. A valve can
// be operated from either side of its approach, including the lower floor.
function settle(g,floor){
 for(const o of g.storyObjects){
  const h=floor(o.x,o.z,0,o.y+50);
  if(Number.isFinite(h))o.y=h;
 }
}
function repairing(g){
 return alive(g.boss)&&g.boss.fcRepair&&(g.boss._fcHealed||0)<g.boss.maxHp*.08;
}
function crew(g){return repairing(g)?g.enemies.filter(o=>o.furnaceRepair&&alive(o)):[]}
// Don't swing the destination away from the valve on the walk in
// when a missed hammer briefly opens the elbow far outside melee range.
function approaching(g){
 const {p,boss:e}=g;
 return !e._fcCool&&!e.fcTipped&&p.z> -120&&Math.hypot(p.x-e.x,p.z-e.z)>420;
}
function quest(g){
 const e=g.boss;
 if(!alive(e))return 'Follow either ramp up to the exit';
 const guards=crew(g).length;
 if(guards)return 'Stop the repairs · '+guards+' guard'+(guards>1?'s':'')+' left';
 if(e.fcPour>1.18)return 'Watch the bucket · get ready to strike';
 if(e.fcHot>0&&!(e.fcExposed>0)&&!approaching(g))return 'Attack the glowing elbow from the '+(e.fcSide===1?'east':'west');
 if(e.fcExposed>0)return 'Armor cooled · strike the pale joints';
 if(e.fcValveCd>0)return 'Keep attacking · valves refill in '+Math.ceil(e.fcValveCd)+' s';
 return 'Turn a cooling valve to expose the Colossus';
}
// Use the ramps that meet the raised ring. The rear deck is also a roof
// above a walkable lower floor, so Z alone cannot identify the exit.
function exitTarget(g){
 const {x,z,y}=g.p,side=x>0?1:-1,u=Math.abs(x);
 const via=(x,z,y)=>({x:x*side,z,y,navLabel:'Upper walkway',journeyVia:true});
 if(y>=205&&z< -785)return {...g.portal,navLabel:'Upper exit',journeyVia:true};
 if(y>=137&&z< -460&&u>440&&(side>0?u<738:u>760||z< -594))return via(700,-850,220);
 if(y>=104&&u>550&&z< -170){
  // Stay on the landing until clear of its unsupported inner corner.
  if(z< -422&&side>0&&u>738)return via(698,-453,135);
  if(z< -422&&side<0&&u<765&&z> -598)return via(802,-453,150);
  return side>0?via(594,-574,171):via(920,-650,170);
 }
 if(z>220){
  if(u>500&&y>=44){
   if(z>345)return side>0?via(854,266,120):via(852,132,120);
   return via(790,-250,120);
  }
  if(u>650&&z>355&&y<42)return via(565,780,0);
  if(u>380)return via(255,z>=490?553:338,0);
  return via(350,100,0);
 }
 if((y>65&&u>525)||(y>36&&z<125&&z> -207&&u>375))return via(790,-250,120);
 if(z< -125&&y<60){
  // Leave the moving arm boards along the outside before crossing the
  // lower lane. Their height must never switch the target to a high ramp.
  if(z> -450&&z< -206&&u>=370)return via(465,-545,0);
  if(z< -244&&u>196)return via(95,-510,0);
  return via(98,40,0);
 }
 return via(545,-63,60);
}
function target(g,nearest){
 const e=g.boss;
 if(!alive(e))return g.portal?exitTarget(g):null;
 const guard=nearest(crew(g));
 if(guard)return {...guard,navLabel:'Stop the repairs'};
 if((e.fcHot>0&&!approaching(g))||e.fcExposed>0||e.fcValveCd>0||e.fcPour>1.18)return e;
 const valve=nearest(g.storyObjects.filter(o=>o.key.startsWith('fc.valve.')));
 if(!valve||(Math.hypot(valve.x-g.p.x,valve.z-g.p.z)<valve.range&&Math.abs(valve.y-g.p.y)<=65))return null;
 return {...valve,navLabel:'Cooling valve'};
}
function rig(g){
 const arena=g.colossusArena;
 arena.deck=[];
 // A triangular bearer turns under each set of three linked planks.
 for(const side of [-1,1])for(let i=0;i<3;i++){
  const h=30+i*7;
  const plank={x:side*(242+i*64),z:-330,w:64,d:190,kind:'plat',slab:14,h,y0:h-14,invisible:true,hotDeck:true,base:h};
  g.obstacles.push(plank);arena.deck.push(plank);
 }
 if(g.storyState?.flags['gf.gantry']){
  g.storyObjects.push({key:'fc.bucket',x:-798,y:120,z:-186,label:'Swing the slag bucket over the elbow',kind:'bucket',range:119});
 }
 g._obsDirty=true;
}
function pour(e,s){
 if(!alive(e)||!s.flags['fc.bucket']||e.fcTipped)return;
 e.fcTipped=true;e.fcPour=2.55;
}
const sat=t=>Math.min(1,Math.max(0,t));
function load(e){
 if(!alive(e))return 0;
 if(e.fcPour>0&&e.fcPour<1.3)return sat((1.3-e.fcPour)*6)*sat(e.fcPour*3);
 if(e.fcKind==='vents')return 0;
 if(e.fcState==='wind')return .45*sat((1.37-e.fcClock)*1.4);
 if(e.fcState==='strike')return .45+.55*sat((.45-e.fcClock)*10);
 return sat((e.fcBrace||0)/.83);
}
function flex(g){
 const arena=g.colossusArena;
 if(!arena?.deck||!g.boss)return;
 const e=g.boss,p=g.p,stress=load(e);
 let carrier=null;
 for(const plank of arena.deck){
  const old=plank.h,toward=Math.sign(plank.x)===(e.fcSide||-1);
  const y=plank.base-stress*(toward?1:.14)*(19-(Math.abs(plank.x)-242)*.077);
  if(p.onGround&&Math.abs(p.y-old)<1.5&&Math.abs(p.x-plank.x)<33&&Math.abs(p.z-plank.z)<96)carrier=y;
  plank.h=y;plank.y0=y-14;
 }
 if(carrier!=null)p.y=carrier;
}
function loadArm(e,dt,a){
 e.fcBrace=Math.max(0,(e.fcBrace||0)-dt);
 e.fcHot=Math.max(0,(e.fcHot||0)-dt);
 if(!(e.fcPour>0))return;
 const before=e.fcPour;
 e.fcPour=Math.max(0,before-dt);
 if(before>1.18&&e.fcPour<=1.18){
  e.fcHot=7.5;e.fcSide=Math.cos(e.yaw||0)>=0?-1:1;e.fcBrace=.96;e.fcSplit=true;
  e.fcState='recover';e.fcClock=3.7;e.slamW=0;e.atkT=0;
  a.cue?.('bucket');
 }
}
function available(G,key){return alive(G.boss)&&(key==='fc.bucket'?!!G.storyState?.flags['gf.gantry']&&!G.boss.fcTipped:!(G.boss.fcValveCd>0));}
function cool(e,count,cue){if(!alive(e)||!count||count===(e._fcCool||0))return;e._fcCool=count;e.fcHeat=0;e.fcExposed=8;e.fcValveCd=14;e.fcState='recover';e.fcClock=2;e.slamW=0;cue?.('cool');}
function step(e,dt,p,a){if(!alive(e))return;dt=Math.min(.05,Math.max(0,dt));e.fcClock=Math.max(0,e.fcClock-dt);e.fcExposed=Math.max(0,e.fcExposed-dt);e.fcValveCd=Math.max(0,e.fcValveCd-dt);e.atkT=Math.max(0,(e.atkT||0)-dt);loadArm(e,dt,a);
 if(!e.fcRepair&&e.hp<e.maxHp*.55){e.fcRepair=true;a.repair?.();}
 // One limited crew can repair at most eight percent of maximum health in total.
 if(e.fcRepair&&(e._fcHealed||0)<e.maxHp*.08&&a.enemies.some(q=>q.furnaceRepair&&alive(q))){const d=Math.min(e.maxHp*.003*dt,e.maxHp*.08-(e._fcHealed||0));e.hp=Math.min(e.maxHp,e.hp+d);e._fcHealed=(e._fcHealed||0)+d;}
 if(e.fcClock)return;
 if(e.fcState==='recover'){
  facing.turn(e,p.x-e.x,p.z-e.z,dt);if(!facing.aligned(e,p))return;
  e.fcBeat++;e.fcSide=Math.cos(e.yaw||0)>=0?-1:1;e.fcKind=e.fcBeat%3===0?'sweep':e.fcBeat%3===1?'slam':'vents';e.fcState='wind';e.fcClock=e.fcKind==='sweep'?1.8:1.5;e.fcX=p.x;e.fcZ=p.z;e.fcY=p.y;[e.fcDX,e.fcDZ]=facing.forward(e);e.slamW=e.fcClock;a.cue?.('wind');return;
 }
 if(e.fcState==='wind'){e.fcState='strike';e.fcClock=.45;e.fcSeq++;e.slamW=0;e.atkT=.45;a.cue?.('strike');return;}
 // A slam into the valve housing vents the tank, even while it refills.
 if(e.fcKind==='slam'&&Math.abs(e.fcY)<70&&valves.some(([x,z])=>Math.hypot(x-e.fcX,z-e.fcZ)<126)){
  e.fcHeat=0;e.fcSplit=true;e.fcValveCd=0;e.fcExposed=Math.max(e.fcExposed,4.5);
  e.fcState='recover';e.fcClock=3.1;a.cue?.('quench');return;
 }
 if(e.fcKind!=='vents'){
  e.fcBrace=.88;e.fcHot=Math.max(e.fcHot||0,e.fcKind==='sweep'?3.5:2.8);e.fcSplit=true;
 }
 if(!e.fcExposed&&e._fcCool){
  e.fcHeat=(e.fcHeat||0)+1;
  if(e.fcHeat>=2){
   e.fcBreak=(e.fcBreak||0)+1;e.fcValveCd=0;e.fcHeat=0;
   e.fcExposed=3.6;e.fcState='recover';e.fcClock=3.6;a.cue?.('overheat');return;
  }
 }
 e.fcState='recover';e.fcClock=e.fcExposed>0?2.4:1.8;
}
function inAttack(e,p){if(!alive(e)||e.fcState!=='strike'||p.hp<=0||p.downed)return false;const r=p.r||16;
 if(e.fcKind==='slam')return Math.abs(p.y-e.fcY)<80&&Math.hypot(p.x-e.fcX,p.z-e.fcZ)<145+r;
 if(e.fcKind==='vents')return Math.abs(p.y-e.fcY)<80&&(Math.hypot(p.x-e.fcX,p.z-e.fcZ)<110+r||(e.fcVent&&Math.hypot(p.x-e.fcX-280,p.z-e.fcZ)<110+r));
 const dx=p.x-e.x,dz=p.z-e.z,d=Math.hypot(dx,dz);return p.y<70&&d<760+r&&(dx*e.fcDX+dz*e.fcDZ)>Math.cos(1.6)*d;
}
// Behind the pipe on the west end of the existing upper landing. The
// old pocket lay over open air beyond the edge of the floor.
const pipe={x:-457,z:-1032,y:220};
function shards(G){return G.boss?.dead?[{id:'ED-05',x:pipe.x+48,z:pipe.z-100,y:pipe.y}]:[];}
function draw({G,bx,ring},t){const e=G.boss;if(!e?.furnaceColossus)return;
 if(!root.__aerthStage?.(G))for(const o of G.storyObjects||[]){if(o.kind==='bucket')continue;const ready=available(G);bx(o.x,o.y+30,o.z,60,60,55,'#555d5b');for(let j=0;j<8;j++){const a=j*Math.PI/4;bx(o.x+Math.cos(a)*29,o.y+70+Math.sin(a)*29,o.z,12,12,8,ready?'#8bdbe2':'#9b7957');}bx(o.x,o.y+70,o.z,50,6,7,'#bbd5cf');if(e.fcExposed>0){const d=Math.hypot(e.x-o.x,e.z-o.z);for(let j=0;j<8;j++){const u=j/8;bx(o.x+(e.x-o.x)*u,35+u*60,o.z+(e.z-o.z)*u,14,9,14,'#91c9cd','#b8e8e8',.55);}}}
 // Pale joint bands communicate the actual damage window on the same model.
 if(e.fcExposed>0){for(const s of [-1,1])for(let i=0;i<6;i++)bx(e.x+s*72+Math.sin(t*5+i)*12,60+(i*18+t*63)%90,e.z,8,15,8,'#b6f3ed','#94def2',.7);}
 if(alive(e)&&e.fcState==='strike'&&e.fcKind!=='sweep'){
  for(const dx of e.fcKind==='vents'&&e.fcVent?[0,280]:[0]){
   const radius=e.fcKind==='slam'?145:110;
   for(let j=0;j<12;j++){const a=j*2.4,r=radius*Math.sqrt(j/12);bx(e.fcX+dx+Math.cos(a)*r,e.fcY+60,e.fcZ+Math.sin(a)*r,16,120,16,'#ffb665','#ff8133',.85);}
  }
 }
 // Victory cools the concealed pipe pocket instead of placing a shard on the main exit.
 if(!G.colossusArena.pipeArt){
  for(const x of [-38,38])bx(pipe.x+x,pipe.y+22,pipe.z,32,44,32,'#655044');
  bx(pipe.x,pipe.y+40,pipe.z,108,24,26,e.dead?'#64868b':'#b67840');
 }
}
// Lift the sightline over the big shoulders on the way to the rear
// valve. Keep north fixed and the hero clear of both bars at the front.
function overview(x,y,z,bossZ,portrait,blend){
 const ease=n=>sat(n)**2*(3-2*sat(n)),mix=ease(blend);
 const dz=bossZ-z,rear=ease((dz+182)/442)*(1-ease((Math.abs(x)-180)/560));
 const lead=124*Math.tanh(dz/340),zoom=(portrait?1.45:1)*(1+.18*ease(Math.abs(dz)/700));
 const tx=x*(1-.22*mix),tz=z+lead*mix;
 const height=670+343*rear,back=830-508*rear;
 return {eye:{x:tx,y:y+296+(height*zoom-296-.2*y)*mix,z:tz+330+(back*zoom-330)*mix},
  look:[tx,y+26+(89-80*rear-.24*y)*mix,tz-4-24*mix]};
}
const api={paths,fields,pipe,build,overview,settle,quest,target,rig,flex,load,pour,available,cool,step,inAttack,shards,draw,snapshot:e=>Object.fromEntries(fields.map(k=>[k,e[k]??0]))};root.BFFurnaceColossus=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
