// World units, seconds. All traversal decisions are made locally during the movement step.
(function(root){
'use strict';
const {min,max,abs,hypot,sin,cos}=Math;
const clamp=(x,a,b)=>max(a,min(b,x)),ease=x=>(x=clamp(x,0,1),x*x*(3-2*x));
const reach=(p,o,pad=0)=>abs(p.x-o.x)<=o.w/2+pad&&abs(p.z-o.z)<=o.d/2+pad;
function free(p){
 return !p.dead&&!p.downed&&!p.sitting&&!p.dragonRide&&!(p.dodgeTimer>0||p.chargeDash>0||p.recoverT>0||
  p.hurtFlash>0||p.atkTimer>0||p.castPlantT>0||p.combatPose?.remaining>0||p.stunT>0||p._slipT>0||p.chargeAmt>0);
}
function clearance(g,o,x,z,foot,p){
 for(const list of [g.obstacles,g.walls,g.doors])if(list)for(const b of list){
  if(b===o||b.open||b.h+(b.courtWall?b.y0||0:0)<=foot+2||b.y0>=foot+max(56,p.h||44))continue;
  if(abs(b.x-x)<b.w*.5+p.r&&abs(b.z-z)<b.d*.5+p.r)return false;
 }
 return true;
}
// Check after horizontal collision. Only a jump that has already fallen below a walkable
// top can be caught. A brush along a wall, ordinary step or walk off the end never qualifies.
function miss(g,mx,mz){
 const p=g.p;
 if(p.onGround||!p.jumps||p.vy>=-35||p.vy< -630||!free(p)||g.grip||g.time<p.dropUntil||
    g.arena||g.marksmanArena||g.voyage||g.bonusActive||g.sprintFun||g.devKeep||g.trial||
    hypot(mx,mz)<.48||!Number.isFinite(p.y))return false;
 for(const o of g.obstacles){
  if(o.kind!=='plat'||o.structure||o.autoCol||o.gate||o.phase||o.beam||o.noGrab||o.terrain||
     (o.invisible&&!o.lip)||o.h-p.y<3||o.h-p.y>39||min(o.w,o.d)<p.r*2+4)continue;
  const ax=o.w*.5,az=o.d*.5,dx=p.x-o.x,dz=p.z-o.z;
  const sx=abs(dx)-ax,sz=abs(dz)-az;
  const nx=sx>=0?-Math.sign(dx):0,nz=sz>=0?-Math.sign(dz):0;
  if(abs(nx)+abs(nz)!==1||max(sx,sz)>p.r+5||max(sx,sz)<p.r-2||min(sx,sz)>-p.r||
    mx*nx+mz*nz<.48||mx*nx+mz*nz<hypot(mx,mz)*.78||p.vx*nx+p.vz*nz<54)continue;
  const span=max(sx,sz)+p.r+3,x=p.x+nx*span,z=p.z+nz*span;
  if(!clearance(g,o,x,z,o.h,p)||!clearance(g,o,p.x,p.z,o.h,p)||!clearance(g,o,p.x,p.z,p.y,p))continue;
  g.grip={type:'ledge',o,nx,nz,x,z,sx:p.x,sz:p.z,sy:p.y,warp:p.warpSerial,t:0,speed:hypot(p.vx,p.vz)};
  p.vx=p.vy=p.vz=0;p.yaw=Math.atan2(nx,nz);p.climb={type:'ledge',q:0,height:o.h-p.y};
  return true;
 }
 return false;
}
function clear(g){
 const p=g.p,a=g.grip;
 if(a?.type==='rope')a.r.returning={q:a.q,w:a.w,time:g.time};
 g.grip=null;p.climb=null;p.dropUntil=g.time+.26;p.varJump=false;
}
function drop(g){
 clear(g);g.p.vy=min(-35,g.p.vy);g.p.onGround=false;
}
function ledge(g,a,mx,mz,dt){
 const p=g.p,o=a.o;
 if((a.t<.16&&mx*a.nx+mz*a.nz<.32)||!g.obstacles.includes(o)||!clearance(g,o,a.x,a.z,o.h,p)){
   drop(g);return;
 }
 a.t+=dt;
 const q=min(1,a.t/.36),reach=ease((q-.46)/.54);
 p.y=a.sy+(o.h-a.sy)*ease(q/.64)+sin(q*Math.PI)*3;
 p.x=a.sx+(a.x-a.sx)*reach;p.z=a.sz+(a.z-a.sz)*reach;
 p.climb.q=q;p.climb.height=o.h-p.y;
 if(q>=1){
  const speed=min(160,a.speed*.67);p.vx=a.nx*speed;p.vz=a.nz*speed;p.vy=0;p.onGround=true;p.jumps=0;clear(g);
 }
}
function bob(r,q=r.rest){return {x:r.x+r.dx*r.length*sin(q),y:r.y-r.length*cos(q),z:r.z+r.dz*r.length*sin(q)}}
function resting(g,r){
 const a=r.returning;if(!a)return r.rest;
 const t=g.time-a.time;
 if(t>1.25)return r.rest;
 return r.rest+((a.q-r.rest)*cos(4*t)+(a.w+4*(a.q-r.rest))*sin(4*t)/4)*Math.exp(-4*t);
}
function near(p,r){
 const b=bob(r);
 return free(p)&&hypot(p.x-b.x,p.z-b.z)<35&&abs(p.y+42-b.y)<29;
}
function grab(g,r){
 const p=g.p;
 if(g.grip||g.time<p.dropUntil||abs(resting(g,r)-r.rest)>.045||!near(p,r))return false;
 const speed=clamp(p.vx*r.dx+p.vz*r.dz,0,310);
 g.grip={type:'rope',r,warp:p.warpSerial,t:0,q:r.rest,w:speed*cos(r.rest)/r.length,sx:p.x,sy:p.y,sz:p.z};
 p.climb={type:'rope',q:r.rest};p.yaw=Math.atan2(r.dx,r.dz);
 p.onGround=false;p.varJump=false;p.vx=p.vy=p.vz=0;
 return true;
}
function swing(g,a,mx,mz,dt,launch){
 const p=g.p,r=a.r;
 a.t+=dt;
 const drive=clamp(mx*r.dx+mz*r.dz,-1,1);
 // Integrate on a short bounded step even if a touch device misses a frame.
 for(let left=dt;left>1e-7;){
   const h=min(left,1/120);left-=h;
   a.w+=h*((drive*285*cos(a.q)-1100*sin(a.q))/r.length-.16*a.w);
   a.q+=a.w*h;
   if(abs(a.q)>1.22){a.q=clamp(a.q,-1.22,1.22);a.w*=-.25;}
 }
 const b=bob(r,a.q),weight=ease(a.t/.115);
 p.x=a.sx+(b.x-10*r.dx-a.sx)*weight;p.y=a.sy+(b.y-42-a.sy)*weight;p.z=a.sz+(b.z-10*r.dz-a.sz)*weight;
 p.climb.q=a.q;
 if(launch||a.release){
   const along=r.length*a.w*cos(a.q);
   p.vx=r.dx*along;p.vz=r.dz*along;p.vy=clamp(290+r.length*a.w*sin(a.q),60,488);
   p.jumps=1;p.airCarry=max(1,min(370,abs(along)));clear(g);
 }
}
function step(g,mx,mz,input,dt){
 const p=g.p,a=g.grip;
 if(p.onGround)p.airCarry=0;
 if(!a)return false;
 if(!p.climb||!free(p)||p.warpSerial!==a.warp||input.dodgeEdge){drop(g);return false;}
 const launch=input.jumpEdge;input.jumpEdge=false;input.attackEdge=false;
 if(a.type==='ledge')ledge(g,a,mx,mz,dt);
 else swing(g,a,mx,mz,dt,launch);
 return true;
}
function balance(g){
 const p=g.p;
 if(p.onGround)p.airCarry=0;
 p.balance=null;
 if(!p.onGround||!free(p)||!g.beams)return;
 for(const b of g.beams)if(abs(p.y-b.h)<2&&reach(p,b,p.r*.45)){
  const side=b.w<b.d?(p.x-b.x)/(.5*b.w)*cos(p.yaw):-(p.z-b.z)/(.5*b.d)*sin(p.yaw);
  p.balance=clamp(side,-1,1);break;
 }
}
function interaction(g){
 const p=g.p;
 if(g.grip?.type==='rope')return {button:'RELEASE',label:'Let go',service:'Launch as the rope rises',act:()=>{if(g.grip)g.grip.release=true}};
 if(g.grip)return null;
 if(g.ropes&&!(g.time<p.dropUntil))for(const r of g.ropes)if(abs(resting(g,r)-r.rest)<=.045&&near(p,r)){
  return {button:'GRAB',label:'Grab rope',service:'Press again or jump to release',act:()=>grab(g,r)};
 }
 if(g.practiceRun&&p.onGround&&p.y<6&&abs(p.x-422)<62&&p.z<225&&p.z> -547){
  const checkpoint=p.z>75?0:p.z> -315?1:2;
  return {button:'RETRY',label:['Retry jump','Retry swing','Retry beam'][checkpoint],service:'Training lane',act:()=>{
   if(g!==root.__BF3?.G||!p.onGround||p.y>6)return;
   Object.assign(p,{x:422,y:checkpoint===0?36:108,z:[343,76,-275][checkpoint],yaw:Math.PI,vx:0,vy:0,vz:0,jumps:0,onGround:true});
   p.warpSerial=(p.warpSerial||0)+1;
  }};
 }
 return null;
}

function rig(g){
 const posts=[];
 function deck(z,d,h,w=86,beam=false){
  const o={kind:'plat',x:422,z,w,d,h,invisible:true,y0:h-12,lip:!beam,beam};
  posts.push(o);g.obstacles.push(o);return o;
 }
 deck(311,134,36);deck(67,114,108);deck(-292,96,108);
 g.beams=[deck(-400,120,108,21,true)];deck(-500,80,108);
 g.ropes=[{x:422,y:317,z:-117,dx:0,dz:-1,length:210,rest:-.65}];
 g.practiceRun=posts;
}
function hint(g,key){
 const p=g.p;
 if(!g.practiceRun||abs(p.x-422)>65||p.z>404||p.z< -552||g.trainState?.active)return '';
 if(g.grip?.type==='ledge')return 'Keep moving forward to climb. Release to drop.';
 if(g.grip?.type==='rope')return 'As you swing up, press '+key('jump')+' or '+key('interact')+' to launch.';
 if(p.z>124)return 'Run north and hold '+key('jump')+' at the brass stripe. Keep moving to catch the edge.';
 if(p.y<10)return 'Walk back or retry from the last deck.';
 if(p.z> -200)return 'At the rope, press '+key('interact')+' to grab. Jump as you swing up.';
 if(p.z> -452)return 'Cross the narrow timber at your own pace.';
 return 'Crossing complete. Drop down to return to the ring.';
}
function draw(g,t,d){
 if(!g.practiceRun)return;
 const {bx,pushM,mv,rotX,rotY,rotZ,popM}=d;
 const iron='#283748',oak='#885136',gold='#f4bb59',pine='#ba8052',teal='#308083',mint='#8cefd2';
 // Padded landing strips on the walkable floor mark the way back.
 for(const [z,n] of [[184,4],[-115,8],[-400,4]]){
   for(let i=0;i<n;i++)bx(422,1.55,z+(i-(n-1)*.5)*29,83,3,28,i%2?'#425d62':'#3b535e');
   for(const side of [-1,1])bx(422+side*36,3.4,z,3,1,n*29,'#b2c4a8');
 }
 // The lower route stays open beneath each deck.
 for(const o of g.practiceRun){
  const {x,y0,z,h,w,d}=o;
  if(z===67&&g.grip?.type==='rope'&&g.p.z<0&&g.p.z> -128&&g.eye?.z>z-d/2&&g.p.y<h-7&&abs(g.p.x-x)<w)continue;
  bx(x,h-8,z,w,9,d,iron);
  if(o.beam){
   bx(x,h-2,z,w,5,d,pine);bx(x,h+.7,z,3,1,d-2,gold);
   for(let i=-1;i<=1;i++)bx(x,h-5,z+i*47,w+2,12,6,iron);
   continue;
  }
  for(let j=0;j<6;j++)bx(x,h-2,z+d*((j+.5)/6-.5),w,4.6,d/6-.8,j%2?oak:pine);
  for(const side of [-1,1]){
   bx(x+side*(w/2-3),h,z,6,4,d,teal);
   for(const end of [-1,1]){
    const a=x+side*(w/2-6),b=z+end*(d/2-7);
    bx(a,y0*.5,b,9,y0,10,oak);bx(a,7,b,12,14,12,iron);
    bx(a,h-8,b,13,14,14,iron);bx(a,h,b,10,4,10,gold);
   }
  }
  bx(x,h+.86,z-d/2+10,w-22,1.2,5,gold,gold,.24);
  if(z===67||z===-292)bx(x,h-4,z+d/2,w-22,7,3,mint,mint,.38);
  const sign=z< -450;
  for(const side of [-1,1]){
   pushM();mv(x+side*8,h+1,z);rotY(side*.65);bx(0,0,0,5,1,23,sign?gold:mint);popM();
  }
 }
 const r=g.ropes[0],a=g.grip?.type==='rope'?g.grip:null;
 const q=a?a.q:resting(g,r);
 // Bellbridge harbor crane, ratchet drum and rope handle.
 bx(532,155,r.z,17,309,20,oak);
 for(let j=0;j<4;j++)bx(532,20+88*j,r.z,21,13,24,iron);
 // Cut the overhead boom away as the camera passes behind it.
 const occluding=g.p.z<r.z-60&&g.p.z>r.z-246&&abs(g.p.x-r.x)<80&&g.eye?.y>r.y;
 if(!occluding){
 bx(480,328,r.z,158,17,19,pine);bx(480,338,r.z,164,4,23,iron);
 pushM();mv(507,296,r.z);rotZ(.78);bx(0,0,0,10,78,14,oak);popM();
 for(const j of [-1,1]){
   pushM();mv(422+8*j,317,r.z);
   for(let i=0;i<6;i++){rotX(Math.PI/6);bx(0,0,0,6,29,6,i%2?gold:oak);}
   popM();
 }
 }
 pushM();mv(r.x,r.y,r.z);rotX(q);
 // Trim only the near end while the first-person camera is at the handle.
 const handle=bob(r,q),trim=d.firstPerson&&g.eye&&hypot(handle.x-g.eye.x,handle.z-g.eye.z,handle.y-g.eye.y)<22;
 const visibleLength=r.length-(trim?36:0);
 bx(0,-visibleLength*.5,0,3.6,visibleLength,3.6,'#ffcc78');
 if(trim){popM();return;}
 for(let j=0;j<5;j++)bx(0,-r.length+7+5*j,0,5,2,5,j%2?teal:iron);
 bx(0,-r.length,0,28,5,5,oak);for(const j of [-1,1])bx(13*j,-r.length,0,5,7,7,mint,mint,.36);
 popM();
}
function valid(c){
 if(!c||!['rope','ledge'].includes(c.type)||!Number.isFinite(c.q))return null;
 return {type:c.type,q:clamp(c.q,-1.22,1.22),height:clamp(Number(c.height)||0,-4,40)};
}
const api={rig,bob,resting,interaction,grab,miss,step,balance,draw,hint,valid,drop};
root.BFTraversal=api;
if(typeof module!=='undefined')module.exports=api;
})(globalThis);
