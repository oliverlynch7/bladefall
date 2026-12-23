/* Campaign Hollow Marksman: reachable nests, locked aim and one protected relocation. */
(function(root){'use strict';
const facing=root.BFEnemyFacing||(typeof require==='function'?require('./enemy-facing.js'):null);
const nests=[{x:-700,z:-450,y:140},{x:680,z:-1550,y:220}];
const paths={west:[[0,650,0],[-485,510,0],[-1060,400,0],[-1050,150,0],[-1180,-185,70],[-1050,-450,140],[-700,-450,140]],east:[[0,650,0],[550,565,0],[890,388,0],[996,30,0],[790,-345,0],[1180,-850,0],[1210,-1200,116],[1030,-1535,220],[680,-1550,220]],lower:[[-1050,150,0],[-1490,10,0],[-1410,-610,0],[-1190,-1170,0],[-350,-1200,0],[120,-1380,0],[550,-1120,0],[1180,-850,0]],rear:[[1180,-850,0],[1450,-950,0],[1450,-1800,0],[900,-1920,0],[680,-1670,0]],exit:[[680,-1550,220],[470,-1840,220],[0,-1900,220]]};
const fields=['marksmanCrossing','markState','markClock','markMoved','markFromX','markFromZ','markFromY','markX','markZ','markY','markH','markTurns','markAttack','markExposed','markTacticDone','markCoverSeq','markWindowSeq','markWindowTurn','phase','y','yaw','untargetable'];
function enter(e,s,t){e.markState=s;e.markClock=t;}
function step(e,dt,p,a){if(e.dead||e.hp<=0)return;dt=Math.min(.05,Math.max(0,dt));if(!e.markState){enter(e,'recover',1.8);e.markTurns=0;e.markMoved=false;}e.markClock=Math.max(0,e.markClock-dt);e.markAttack=Math.max(0,(e.markAttack||0)-dt);e.markExposed=Math.max(0,(e.markExposed||0)-dt);
 if(e.markState==='glide'){const t=1-e.markClock/2.4,n=nests[1];e.x=e.markFromX+(n.x-e.markFromX)*t;e.z=e.markFromZ+(n.z-e.markFromZ)*t;e.y=e.markFromY+(n.y-e.markFromY)*t+Math.sin(t*Math.PI)*180;if(!e.markClock){e.untargetable=false;enter(e,'recover',3.2);}return;}
 const n=nests[e.markMoved?1:0];e.x=n.x;e.z=n.z;e.y=n.y;
 if(e.markState==='relocate'){if(!e.markClock){e.markFromX=e.x;e.markFromZ=e.z;e.markFromY=e.y;e.markMoved=true;e.phase=2;e.untargetable=true;a.reinforce();enter(e,'glide',2.4);}return;}
 if(e.markState==='aim'){e.yaw=Math.atan2(e.markX-e.x,e.markZ-e.z);if(!e.markClock){e.markAttack=.28;a.fire({x:e.markX,z:e.markZ,y:e.markY,h:e.markH});enter(e,'recover',e.markExposed>0?4:e.markMoved?1.45:1.8);}return;}
 if(!e.markMoved&&e.hp<=Math.ceil(e.maxHp*.55)){enter(e,'relocate',1.5);a.tell('She is moving to the rear nest. Guards are coming up the east path!');return;}
 if(e.markClock||e.markAttack>0)return;
 facing.turn(e,p.x-e.x,p.z-e.z,dt);
 if(facing.aligned(e,p,.08)){const distance=Math.hypot(p.x-e.x,p.z-e.z),[dx,dz]=facing.forward(e);e.markScatter=!!(e.markMoved&&distance<330&&Math.abs(p.y-e.y)<95);
  e.markTurns++;e.markX=e.x+dx*distance;e.markZ=e.z+dz*distance;e.markY=p.y;e.markH=p.h||54;enter(e,'aim',e.markScatter?1.05:1.25);a.cue();}
}
function snapshot(e){return Object.fromEntries(fields.map(k=>[k,e[k]??0]));}
function build(a){const {G,seg,plat,col,spawn}=a;G._scapeTable='MARKSMAN_CROSSING';G.vertical=true;G.haz=null;G.spireRY=null;G.marksmanArena={walks:{},cover:[],supports:[],seen:false};
 const deck=(x,z,y,w,d)=>{if(y)plat(x,z,y,w,d,{checkpoint:true,bridge:true,slab:16});else seg(x,z,w,d);};
 for(const [x,z,y,w,d]of [[0,752,0,720,342],[-56,534,0,1130,210],[-700,-450,140,600,480],[680,-1550,220,650,520],[0,-1900,220,440,380],[-450,-1250,0,757,292],[-330,-1020,0,434,176],[680,-1670,0,300,450]])deck(x,z,y,w,d);
 for(const [id,p]of Object.entries(paths)){const out=[];for(let j=1;j<p.length;j++){const u=p[j-1],v=p[j],n=Math.ceil(Math.max(Math.hypot(v[0]-u[0],v[1]-u[1])/90,Math.abs(v[2]-u[2])/15));for(let k=0;k<=n;k++){const q=u.map((x,i)=>x+(v[i]-x)*k/n);deck(q[0],q[1],q[2],id==='rear'?210:280,id==='rear'?210:280);out.push(q);}}G.marksmanArena.walks[id]=out;}
 for(const n of nests)for(const dx of [-250,250])for(const dz of [-180,180]){const o=col(n.x+dx,n.z+dz,20,20,n.y);o.y0=-300;o.autoCol=true;G.marksmanArena.supports.push(o);}
 // Optional broken-span jumps; the outside paths always provide a continuous alternative.
 for(const [x,z,y]of [[-490,220,40],[-500,40,70],[-530,-150,110],[250,-1200,65],[430,-1330,130]])deck(x,z,y,110,110);
 for(const [x,z,y,w,d,h]of [[-780,210,0,110,70,120],[800,200,0,110,70,125],[-1490,-760,0,85,110,125],[-350,-1080,0,140,70,135],[1080,-728,0,85,110,140],[-820,-330,140,100,65,90],[870,-1410,220,100,65,95]]){const o=col(x,z,w,d,y+h);o.y0=y;G.marksmanArena.cover.push(o);}
 for(const [x,z,h]of [[-1630,-400,470],[1650,-600,600],[-650,-1600,470],[150,-550,380]])plat(x,z,h,180,240,{canyonCliff:true});
 G.bounds={minX:-1700,maxX:1720,minZ:-2200,maxZ:1000};G.progressEnd=-2100;G.startPos={x:0,z:780};G.lastSafe={x:0,z:780,y:0};G.portalPos={x:0,z:-2000,y:220};G.goalPos={...G.portalPos};G.rooms=[{name:'The Last Crossing',x:0,z:-550,w:2700,d:3100,y:0,cleared:true,encounter:false,monsters:[]}];G.campaignLayout={revision:2004,zone:'hollow',area:-1};
 const e=spawn('archer',nests[0].x,nests[0].z,null);Object.assign(e,{marksmanCrossing:true,y:140,sx:nests[0].x,sz:nests[0].z,dropT:0,home:{x:0,z:-500,hw:1450,hd:1600}});e.shot={count:3,spread:.045,speed:760,size:6,color:'#edc78c',shape:'arrow',glow:1};G.boss=e;Object.assign(G.p,{x:0,z:780,y:0,vy:0,vx:0,vz:0,onGround:true});G.camYaw=Math.PI;G.camPitch=.12;
}
function draw(a,t){const {G,bx}=a;if(!G.marksmanArena)return;const e=G.boss;
 for(const q of G.marksmanArena.supports)bx(q.x,(q.h-300)/2,q.z,20,q.h+300,20,'#69533b');
 for(const n of nests){for(const x of [-270,270]){bx(n.x+x,n.y+60,n.z-170,18,120,18,'#6c5138');bx(n.x+x,n.y+120,n.z-170,28,10,28,'#bd9965');}for(const z of [-120,-65,0,65,120])bx(n.x,n.y+2,n.z+z,460,3,5,'#8d704d');}
 // The intact rear stair is overhead here; the shard is tucked under its back edge.
 for(const x of [550,810])bx(x,102,-1660,18,204,18,'#765b3e');
 for(const q of G.marksmanArena.cover){bx(q.x,q.h+3,q.z,q.w+8,6,q.d+8,'#d7b47d');for(const dx of [-20,20])bx(q.x+dx,q.h+7,q.z,7,3,24,'#9c815a');}
 if(e&&!e.dead&&e.markExposed>0)for(let i=0;i<12;i++){const a=i*Math.PI/6+t*1.5;bx(e.x+Math.cos(a)*48,e.y+5,e.z+Math.sin(a)*48,10,3,10,'#a6edb5','#6acf92',.85);}

 if(e&&!e.dead&&e.markState==='relocate')for(const x of [1110,1210])bx(x,3,-800,70,4,100,'#e0b574');
}
// The last volley still hits the barricade. Collapse it after the arrows have arrived.
function breakCover(e,arena,q){
 const i=arena.cover.indexOf(q);if(i<0)return;
 const state=e.markBreaks||0,bits=i*2;
 const n=Math.min(2,((state>>>bits)&3)+1);
 e.markBreaks=(state&~(3<<bits))|(n<<bits);
 if(n===2)q.breakAfter=Math.max(.15,Math.hypot(q.x-e.x,q.z-e.z)/(e.shot?.speed||760)+.12);
}
function coverStep(e,arena,dt){
 if(!arena?.cover||!e.markBreaks)return;
 for(const [i,q]of arena.cover.entries()){
  q.hits=(e.markBreaks>>>(2*i))&3;
  if(q.hits<2||q.broken)continue;
  if((q.breakAfter=(q.breakAfter??.8)-dt)>0)continue;
  q.h=(q.y0||0)+9;q.broken=true;
 }
}
function expose(e){e.markExposed=4;e.markCoverSeq=(e.markCoverSeq||0)+1;e.markWindowSeq=(e.markWindowSeq||0)+1;e.markWindowTurn=e.markTurns||0;e.markTacticDone=true;}
function coverBlock(e,aim,cover=[]){
 const a=[e.x,e.y+(e.h||80)*.62,e.z],b=[aim.x,(aim.y||0)+(aim.h||54)*.5,aim.z];
 return cover.find(q=>{let lo=0,hi=1;for(const [i,min,max]of [[0,q.x-q.w/2,q.x+q.w/2],[1,q.y0||0,q.h],[2,q.z-q.d/2,q.z+q.d/2]]){const d=b[i]-a[i];if(Math.abs(d)<.0001){if(a[i]<min||a[i]>max)return false;}else{const x=(min-a[i])/d,y=(max-a[i])/d;lo=Math.max(lo,Math.min(x,y));hi=Math.min(hi,Math.max(x,y));if(lo>hi)return false;}}return lo>0&&lo<1;});
}
root.BFMarksman={build,step,snapshot,fields,paths,nests,draw,coverBlock,breakCover,coverStep,expose};if(typeof module!=='undefined')module.exports=root.BFMarksman;
})(typeof window!=='undefined'?window:globalThis);
