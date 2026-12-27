// Frostfell's spillway. Distances run north from the upper lip. The mesh, steering,
// fork and recovery points share this profile so low-detail clients get identical lines.
(function(root){
'use strict';
const Z=6320,END=5600,FORK=2000,JOIN=3600,ARCH=3180,WINDOW=3.12;
const gate={x:200,z:-5460,y:180};
const clamp=(n,l,h)=>Math.max(l,Math.min(h,n));
function ease(s,a,b){const u=clamp((s-a)/(b-a),0,1);return u*u*(3-2*u);}
function edges(s,fast=false){
 if(s<FORK){const x=-320*(ease(s,280,1120)-ease(s,1120,1960)),w=178+52*ease(s,1560,FORK);return [x-w,x+w];}
 if(s<=JOIN){
  const bend=ease(s,FORK,2720)-ease(s,2910,JOIN);
  return fast?[32+7*bend,230-19*bend]:[-230-320*bend,32-241*bend];
 }
 const x=345*(ease(s,3660,4470)-ease(s,4510,5400)),w=230-53*ease(s,JOIN,3980)-48*ease(s,4770,5390);
 return [x-w,x+w];
}
function center(s,fast){const [a,b]=edges(s,fast);return (a+b)/2;}
function height(s,x,fast){
 const d=Math.max(0,5400-s),base=.225*(d<320?d*d/640:d-160);
 if(s>=5400)return 0;
 const [a,b]=edges(s,fast),u=(2*x-a-b)/(b-a);
 const curve=fast&&s>=FORK&&s<=JOIN?0:clamp((center(s-50,fast)+center(s+50,fast)-2*center(s,fast))/6,-1,1);
 const weight=(1-ease(s,5100,5400))*ease(Math.min(Math.abs(s-FORK),Math.abs(s-JOIN)),0,200);
 return base+(u*u*15-curve*u*13)*weight;
}
function place(g,r){
 const p=g.p;p.x=r.x;p.y=height(r.s,r.x,r.fast);p.z=Z-r.s;
 p.yaw=Math.PI-Math.atan2(r.v,r.speed);p.skating={lean:r.v/360,duck:r.fast&&r.s<ARCH};
 p.vx=r.v;p.vz=-r.speed;p.vy=0;p.onGround=true;
}
function reset(g,r){
 const s=r.checkpoint;
 if(s<FORK)r.route=null;
 r.s=s;r.x=center(s);r.speed=225;r.v=0;r.reset=0;r.bad=0;r.timer=0;r.fast=false;r.broken=false;r.caught=false;r.front=s-485;
 place(g,r);g.cam={x:g.p.x,y:g.p.y,z:g.p.z};g.p.warpSerial=(g.p.warpSerial||0)+1;
}
function begin(g){
 if(!g.frostOfficers||g.iceRun||!g.p||g.p.downed)return false;
 g.interact=null;
 Object.assign(g.p,{climb:null,balance:null,charging:false,atkTimer:0,dodgeTimer:0,_headlongT:0,airCarry:0,combatPose:null});
 const r=g.iceRun={active:true,checkpoint:0,falls:0,time:0};
 reset(g,r);
 return true;
}
function step(g,dt,steer,brake){
 const r=g.iceRun;
 if(!r?.active)return;
 // Bound integration error when a device drops a frame crossing a fork.
 for(let rem=dt;rem>1e-7&&r.active;rem-=1/120){
  const d=Math.min(rem,1/120);r.time+=d;
  if(r.reset>0){r.reset-=d;if(r.reset<=0)reset(g,r);continue;}
  const s=r.s,split=s>=FORK&&s<JOIN;
  const target=(split?(r.fast?500:285):412)-Math.max(0,brake)*186+Math.max(0,-brake)*63;
  r.speed+=(target-r.speed)*(1-Math.exp(-2.45*d));r.s=Math.min(END,s+r.speed*d);
  if(s<FORK&&r.s>=FORK){r.fast=r.x>=32;r.route=r.fast?'arch':'shelf';}
  // The groove guides part of each bend. Its edges never capture the player.
  const hand=clamp(steer,-1,1),u=clamp((r.s-5000)/480,0,1);
  const a=Math.max(s<FORK?0:s<JOIN?FORK:JOIN+.01,s-35);
  const b=Math.min(s<FORK?FORK-.01:s<JOIN?JOIN:END,s+35);
  const drift=(center(b,r.fast)-center(a,r.fast))/(b-a)*r.speed;
  const mid=center(r.s,r.fast),draw=split&&!r.fast?.57:.40;
  const goal=hand*300*(1-.78*u)+drift*draw+(mid-r.x)*(.29+u*2);
  r.v+=(clamp(goal,-385,385)-r.v)*(1-Math.exp(-7.1*d));r.x+=r.v*d;
  const [lo,hi]=edges(r.s,r.fast);
  const over=r.x<lo||r.x>hi;
  r.bad=over?r.bad+d:0;
  if(r.fast&&r.s<ARCH+34){r.timer+=d;if(r.timer>WINDOW)r.broken=true;}
  // Reopen a safe gap at each bend, including after more than one fall.
  if(!r.returning){
   r.front+=350*d;
   r.caught=r.s<5340&&r.front>=r.s-22;
  }
  if(r.caught||r.bad>.105||r.broken){r.falls++;r.reset=.76;g.p.vx=g.p.vz=0;continue;}
  if(!over)for(const at of [830,1640,3680,4370,5000])if(s<at&&r.s>=at)r.checkpoint=at;
  place(g,r);
  if(r.s===END){
   r.active=false;g.p.skating=null;g.p.vz=-r.speed;g.p.glideOut=.68;
  }
 }
}
function near(p){return Math.abs(p.y-gate.y)<75&&Math.hypot(p.x-gate.x,p.z-gate.z)<113;}
function draw(bx){
 const {x,y,z}=gate;
 for(const side of [-1,1]){
  const dx=x+side*57;
  bx(dx,y+54,z,10,108,12,'#62432f');
  for(const k of [12,75,106])bx(dx,y+k,z,14,6,16,'#e5a355');
  bx(dx,y+89,z,17,19,17,'#91fbff',.88);
  bx(dx+side*16,y+59,z,25,27,4,side<0?'#158782':'#ea6339');
  bx(dx+side*15,y+60,z+3,5,16,2,'#fff4bb');
  for(let i=1;i<4;i++)bx(x+side*i*9,y+3,z+9*i,14,3,9,'#a2fafa',.55);
 }
 bx(x,y+103,z,110,8,10,'#a46530');bx(x,y+109,z,116,5,14,'#e8ffff');
}
const api={begin,step,near,draw,gate,edges,center,height,Z,FORK,JOIN,ARCH,WINDOW,END};
if(typeof module==='object')module.exports=api;else root.BFSpillway=api;
})(globalThis);
