/* Campaign Hollow Marksman: reachable nests, locked aim and one protected relocation. */
(function(root){'use strict';
const facing=root.BFEnemyFacing||(typeof require==='function'?require('./enemy-facing.js'):null);
const nests=[{x:-700,z:-450,y:140},{x:680,z:-1550,y:220}];
const paths={blind:[[-1190,-1170,0],[-810,-870,70],[-700,-450,140]],switchback:[[550,-1120,0],[378,-1450,76],[285,-1620,145],[450,-1800,200],[680,-1550,220]],west:[[0,650,0],[-485,510,0],[-1060,400,0],[-1050,150,0],[-1180,-185,70],[-1050,-450,140],[-700,-450,140]],east:[[0,650,0],[550,565,0],[890,388,0],[996,30,0],[790,-345,0],[1180,-850,0],[1210,-1200,116],[1030,-1535,220],[680,-1550,220]],lower:[[-1050,150,0],[-1490,10,0],[-1410,-610,0],[-1190,-1170,0],[-350,-1200,0],[120,-1380,0],[550,-1120,0],[1180,-850,0]],rear:[[1180,-850,0],[1450,-950,0],[1450,-1800,0],[900,-1920,0],[680,-1670,0]],exit:[[680,-1550,220],[470,-1840,220],[0,-1900,220]]};
const fields=['marksmanCrossing','markRider','markWinch','markRoll','markState','markClock','markMoved','markFromX','markFromZ','markFromY','markX','markZ','markY','markH','markTurns','markAttack','markExposed','markTacticDone','markCoverSeq','markScatter','markPierce','markBreaks','phase','y','yaw','untargetable'];
function enter(e,s,t){e.markState=s;e.markClock=t;}
// Flank on the usable part of each deck. Compare actual sight lines from both edges.
// The approach-side barricade and the support posts stay outside these landing lanes.
function vantage(e,p,cover){
 const n=nests[e.markMoved?1:0];
 const options=[[-207,-67],[0,-111],[204,-64],[-22,29]];
 let best=null,high=-Infinity;
 for(const [dx,dz] of options){
  const q={x:n.x+dx,z:n.z+dz,y:n.y,h:e.h};
  const length=Math.hypot(e.x-q.x,e.z-q.z);
  if(length<105)continue;
  const gap=Math.hypot(q.x-p.x,q.z-p.z);
  const score=(coverBlock(q,p,cover)?-850:0)+Math.min(440,gap)+.45*length;
  if(score>high){best=q;high=score;}
 }
 return best;
}
function step(e,dt,p,a){
 if(e.dead||e.hp<=0)return;
 dt=Math.min(.05,Math.max(0,dt));
 if(!e.markState){enter(e,'recover',1.8);e.markTurns=0;e.markMoved=false;}
 e.markClock=Math.max(0,e.markClock-dt);
 e.markAttack=Math.max(0,(e.markAttack||0)-dt);
 e.markExposed=Math.max(0,(e.markExposed||0)-dt);
 if(e.markState==='glide'||e.markState==='bound'){
  const glide=e.markState==='glide',u=1-e.markClock/(glide?2.4:.78);
  const n=glide?nests[1]:e.markTo;
  e.x=e.markFromX+(n.x-e.markFromX)*u;e.z=e.markFromZ+(n.z-e.markFromZ)*u;
  e.y=e.markFromY+(n.y-e.markFromY)*u+Math.sin(u*Math.PI)*(glide?180:63);
  if(!e.markClock){e.untargetable=false;enter(e,'recover',glide?2.1:.24);}
  return;
 }
 if(e.markState==='relocate'){
  if(!e.markClock){
   e.markFromX=e.x;e.markFromZ=e.z;e.markFromY=e.y;e.markMoved=true;e.phase=2;
   e.untargetable=true;a.reinforce();enter(e,'glide',2.4);
  }
  return;
 }
 if(!e.markMoved&&e.hp<=Math.ceil(e.maxHp*.55)){
  e.markAttack=e.markExposed=0;e.markSpoiled=false;
  enter(e,'relocate',1.1);a.tell('She’s crossing! Jump at the gold winch to follow her.');return;
 }
 if(e.markState==='aim'){
  e.yaw=Math.atan2(e.markX-e.x,e.markZ-e.z);
  if(!e.markClock){
   e.markAttack=.28;
   a.fire({x:e.markX,z:e.markZ,y:e.markY,h:e.markH});
   enter(e,'recover',e.markScatter?1.42:e.markMoved? .85:1.12);
  }
  return;
 }
 if(e.markClock||e.markAttack>0)return;
 const distance=Math.hypot(p.x-e.x,p.z-e.z);
 const pressed=distance<340&&Math.abs(e.y-p.y)<95;
 if(e.markTurns&&e.markShift!==e.markTurns){
  e.markShift=e.markTurns;
  if(e.markSpoiled||pressed||e.markTurns%2===0||coverBlock(e,p,a.cover)){
   e.markSpoiled=false;e.markTo=vantage(e,p,a.cover);
   if(e.markTo){
    e.markFromX=e.x;e.markFromZ=e.z;e.markFromY=e.y;
    e.yaw=Math.atan2(e.markTo.x-e.x,e.markTo.z-e.z);
    enter(e,'bound',.78);return;
   }
  }
 }
 facing.turn(e,p.x-e.x,p.z-e.z,dt);
 if(!facing.aligned(e,p,.035))return;
 const [dx,dz]=facing.forward(e);
 // A close arrival from the back stair catches the archer drawing a heavy bow.
 const flanked=pressed&&p.z<e.z-48&&!e.markExposed;
 if(flanked){e.markExposed=1.35;e.markSpoiled=true;}
 e.markScatter=pressed&&!flanked;
 e.markPierce=!pressed&&(e.markTurns%2===1||!!coverBlock(e,p,a.cover));
 e.markTurns++;e.markX=e.x+dx*distance;e.markZ=e.z+dz*distance;e.markY=p.y;e.markH=p.h||54;
 enter(e,'aim',flanked?1.35:pressed? .92:e.markPierce?1.43:1.12);a.cue();
}
function snapshot(e){return Object.fromEntries(fields.map(k=>[k,e[k]??0]));}
function build(a){const {G,seg,plat,col,spawn}=a;G._scapeTable='MARKSMAN_CROSSING';G.vertical=true;G.haz=null;G.spireRY=null;G.marksmanArena={walks:{},cover:[],supports:[],seen:false};
 const deck=(x,z,y,w,d,arenaWalk=false)=>{if(y)plat(x,z,y,w,d,{checkpoint:true,bridge:true,slab:16,arenaWalk});else seg(x,z,w,d);};
 for(const [x,z,y,w,d]of [[0,752,0,720,342],[-56,534,0,1130,210],[-700,-450,140,600,480],[680,-1550,220,650,520],[0,-1900,220,440,380],[-450,-1250,0,757,292],[-330,-1020,0,434,176],[680,-1670,0,300,450]])deck(x,z,y,w,d,true);
 for(const [id,p]of Object.entries(paths)){const out=[];for(let j=1;j<p.length;j++){const u=p[j-1],v=p[j],n=Math.ceil(Math.max(Math.hypot(v[0]-u[0],v[1]-u[1])/90,Math.abs(v[2]-u[2])/15));for(let k=0;k<=n;k++){const q=u.map((x,i)=>x+(v[i]-x)*k/n);deck(q[0],q[1],q[2],id==='rear'?210:280,id==='rear'?210:280,true);out.push(q);}}G.marksmanArena.walks[id]=out;}
 for(const n of nests)for(const dx of [-250,250])for(const dz of [-180,180]){const o=col(n.x+dx,n.z+dz,20,20,n.y);o.y0=-300;o.autoCol=true;G.marksmanArena.supports.push(o);}
 // Leave a lower walking lane outside the first east jump stone.
 // The inner corner alongside it is blocked by the overhead switchback.
 seg(212,-1140,260,156);
 // Step down from the east incline onto the lower trail beneath
 // the nest. This landing stays entirely over the existing trail.
 deck(1381,-924,38,146,148,true);
 // Optional broken-span jumps; the outside paths always provide a continuous alternative.
 for(const [x,z,y]of [[-490,220,40],[-500,40,70],[-530,-150,110],[250,-1200,65],[430,-1330,130]])deck(x,z,y,110,110);
 for(const [x,z,y,w,d,h]of [[-780,210,0,110,70,120],[800,200,0,110,70,125],[-1490,-760,0,85,110,125],[-350,-1080,0,140,70,135],[1080,-728,0,85,110,140],[-820,-330,140,100,65,90],[870,-1410,220,100,65,95],[-960,-834,70,92,76,132],[360,-1520,100,84,84,152]]){const o=col(x,z,w,d,y+h);o.y0=y;G.marksmanArena.cover.push(o);}
 for(const [x,z,h]of [[-1630,-400,470],[1650,-600,600],[-650,-1600,470],[150,-550,380]])plat(x,z,h,180,240,{canyonCliff:true});
 G.bounds={minX:-1700,maxX:1720,minZ:-2200,maxZ:1000};G.progressEnd=-2100;G.startPos={x:0,z:780};G.lastSafe={x:0,z:780,y:0};G.portalPos={x:0,z:-2000,y:220};G.goalPos={...G.portalPos};G.rooms=[{name:'The Last Crossing',x:0,z:-550,w:2700,d:3100,y:0,cleared:true,encounter:false,monsters:[]}];G.campaignLayout={revision:2004,zone:'hollow',area:-1};
 const e=spawn('archer',nests[0].x,nests[0].z,null);Object.assign(e,{marksmanCrossing:true,y:140,sx:nests[0].x,sz:nests[0].z,dropT:0,home:{x:0,z:-500,hw:1450,hd:1600}});e.shot={count:3,spread:.045,speed:760,size:6,color:'#edc78c',shape:'arrow',glow:1};G.boss=e;Object.assign(G.p,{x:0,z:780,y:0,vy:0,vx:0,vz:0,onGround:true});G.camYaw=Math.PI;G.camPitch=.12;
}
const cable=[{x:-486,z:-575,y:140},{x:482,z:-1406,y:220}];
function atCable(g){
 const p=g?.p,n=cable[0];
 return !!(g?.marksmanArena&&g.boss?.marksmanCrossing&&g.boss.markMoved&&p?.onGround&&!p.downed&&!p.dragonRide&&Math.abs(p.y-n.y)<16&&Math.hypot(p.x-n.x,p.z-n.z)<88);
}
function ride(g,dt,input){
 const room=g.marksmanArena,p=g.p;
 if(!room)return;
 if(p.dead||p.downed||p.hp<=0||p.dragonRide){room.ride=null;return}
 const [a,b]=cable;
 if(!room.ride){
  if(!input.jumpEdge||!atCable(g))return;
  room.ride={x:p.x,z:p.z,t:0};
 }
 input.jumpEdge=false;input.dodgeEdge=false;
 const s=room.ride;
 s.t=Math.min(1,s.t+dt/1.93);
 const u=s.t*s.t*(3-2*s.t),blend=Math.min(1,s.t*7);
 p.x=a.x+(b.x-a.x)*u+(s.x-a.x)*(1-blend);
 p.z=a.z+(b.z-a.z)*u+(s.z-a.z)*(1-blend);
 p.y=a.y+(b.y-a.y)*u+29*Math.min(1,s.t*7,(1-s.t)*7);
 p.vx=p.vy=p.vz=p.dodgeTimer=0;p.jumps=0;p.varJump=false;p.onGround=s.t>=1;
 if(p.onGround)room.ride=null;
}
function rig(g,bx,bar,t){
 const [a,b]=cable,ready=g.boss?.markMoved;
 // Pull back the far end while the camera follows the player off the pulley.
 const gap=g.p.y>180?Math.hypot(g.p.x-b.x,g.p.z-b.z):500;
 const visible=1-.21*Math.max(0,Math.min(1,(340-gap)/144));
 const gold=ready?'#ffd46b':'#937359';
 for(const n of cable){
  if(n===b&&gap<216)continue;
  for(const d of [-1,1]){
   bx(n.x+d*33,n.y+50,n.z,9,102,10,'#6a4831');
   bx(n.x+d*33,n.y+87,n.z,12,12,13,gold);
  }
  bx(n.x,n.y+101,n.z,87,9,16,'#6a4831');
  bx(n.x,n.y+95,n.z,22,20,22,gold,ready?'#edb039':null,.9);
  bx(n.x,n.y+3,n.z,83,6,52,'#815032');
  for(const d of [-1,1])bx(n.x,n.y+7,n.z+15*d,77,3,4,gold);
 }
 bar?.(a.x,a.y+95,a.z,a.x+(b.x-a.x)*visible,a.y+95+(b.y-a.y)*visible,a.z+(b.z-a.z)*visible,4,'#4f3425');
 if(ready)for(let j=0;j<7;j++){
  const f=(j+(t*.83)%1)/7;if(f>visible)continue;
  bx(a.x+(b.x-a.x)*f,a.y+95+(b.y-a.y)*f,a.z+(b.z-a.z)*f,8,8,8,gold,'#ffce55',.94);
 }
 if(g.marksmanArena.ride){
  const p=g.p;
  bx(p.x,p.y+69,p.z,24,9,15,'#ffc366');bx(p.x,p.y+60,p.z,5,16,5,'#674326');
 }
}
function draw(a,t){const {G,bx}=a;if(!G.marksmanArena)return;const e=G.boss;
 rig(G,bx,a.bar,t);
 for(const q of G.marksmanArena.supports)bx(q.x,(q.h-300)/2,q.z,20,q.h+300,20,'#69533b');
 for(const n of nests){
  // The second nest shares its left corner with the exit walkway.
  for(const x of n===nests[1]?[270]:[-270,270]){bx(n.x+x,n.y+60,n.z-170,18,120,18,'#6c5138');bx(n.x+x,n.y+120,n.z-170,28,10,28,'#bd9965');}
  for(const z of [-120,-65,0,65,120])bx(n.x,n.y+2,n.z+z,460,3,5,'#8d704d');}
 // The intact rear stair is overhead here; the shard is tucked under its back edge.
 for(const x of [550,810])bx(x,102,-1660,18,204,18,'#765b3e');
 for(const q of G.marksmanArena.cover){
  if(q.broken||q.quarry)continue;
  bx(q.x,q.h+3,q.z,q.w+8,6,q.d+8,q.hits?'#985633':'#d7b47d');
  for(const dx of [-20,20])bx(q.x+dx,q.h+7,q.z,7,3,24,'#9c815a');
  if(q.hits)for(const s of [-1,1])for(let i=0;i<4;i++)bx(q.x+(i%2?9:0),q.h-8-i*14,q.z+s*(q.d/2+1),6,17,5,'#392732');
 }
 if(e&&!e.dead&&e.markState==='aim'&&e.markPierce){
  const u=1-e.markClock/1.43;
  for(let i=0;i<5;i++)bx(e.x+Math.sin(e.yaw)*(32+i*6),e.y+e.h*.63,e.z+Math.cos(e.yaw)*(32+i*6),5+u*4,6,6,'#ffbd58','#ffda74',.95);
 }
 if(e&&!e.dead&&e.markState==='relocate')for(const x of [1110,1210])bx(x,3,-800,70,4,100,'#e0b574');
}
// Leave the barricade up long enough to catch the rest of the same volley.
function breakCover(e,arena,q){
 const i=arena.cover.indexOf(q);if(i<0)return;
 const state=e.markBreaks||0,bits=i*2;
 const n=Math.min(2,((state>>>bits)&3)+1);
 e.markBreaks=(state&~(3<<bits))|(n<<bits);
 if(n===2)q.breakAfter=.19;
}
function coverStep(e,arena,dt){
 if(!arena?.cover||!e.markBreaks)return;
 for(const [i,q]of arena.cover.entries()){
  if(q.quarry)continue;
  q.hits=(e.markBreaks>>>(2*i))&3;
  if(q.hits<2||q.broken)continue;
  if((q.breakAfter=(q.breakAfter??.19)-dt)>0)continue;
  q.h=(q.y0||0)+9;q.broken=true;
 }
}
function expose(e){e.markExposed=2.65;e.markCoverSeq=(e.markCoverSeq||0)+1;e.markTacticDone=true;}
// Segment against each upright slab. The first intersection along the arrow wins,
// regardless of which side of the gorge the shot came from.
function coverBlock(e,aim,cover=[]){
 return firstCover([e.x,e.y+(e.h||80)*.62,e.z],[aim.x,(aim.y||0)+(aim.h||54)*.5,aim.z],cover);
}
function intercept(pr,arena,dt){
 return firstCover([pr.x-pr.vx*dt,pr.y-pr.vy*dt,pr.z-pr.vz*dt],[pr.x,pr.y,pr.z],arena.cover,(pr.size||0)*.4);
}
function disrupt(e,arena,pr,q){
 // A volley can only exhaust a stone once. A stray shot from the first perch
 // cannot interrupt the protected crossing or spoil a new shot at the far nest.
 if(q.quarry)return false;
 if(!pr.markVolley||!e?.marksmanCrossing||e.dead||e.markStopped>=pr.markVolley)return false;
 e.markStopped=pr.markVolley;breakCover(e,arena,q);
 if(e.untargetable||e.markState==='relocate'||pr.markPerch!==!!e.markMoved)return false;
 expose(e);
 if(e.markState==='recover')e.markClock=Math.max(e.markClock,e.markExposed);
 return true;
}
function firstCover(a,b,cover,pad=0){
 let first,best=1;
 for(const q of cover){
  if(q.broken)continue;
  let lo=0,hi=1;
  for(const [i,min,max]of [[0,q.x-q.w/2-pad,q.x+q.w/2+pad],[1,q.y0||0,q.h],[2,q.z-q.d/2-pad,q.z+q.d/2+pad]]){
   const d=b[i]-a[i];
   if(Math.abs(d)<.0001){if(a[i]<min||a[i]>max){hi=-1;break;}}
   else{const x=(min-a[i])/d,y=(max-a[i])/d;lo=Math.max(lo,Math.min(x,y));hi=Math.min(hi,Math.max(x,y));}
   if(lo>hi)break;
  }
  if(lo<=hi&&hi>=0&&(!first||lo<best)){first=q;best=lo;}
 }
 return first;
}
root.BFMarksman={cable,ride,atCable,vantage,intercept,disrupt,build,step,snapshot,fields,paths,nests,draw,coverBlock,breakCover,coverStep,expose};if(typeof module!=='undefined')module.exports=root.BFMarksman;
})(typeof window!=='undefined'?window:globalThis);
