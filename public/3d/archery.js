// Grounded releases and swept arrow contacts. No input is held for a later landing.
(function(root){
'use strict';
const types={
 shortbow:{air:true,delay:.054,run:.038,action:.23},
 bow:{air:false,delay:.107,run:.145,action:.42},
 crossbow:{air:false,delay:.064,run:.121,action:.49}
};
const kit=w=>w&&Object.hasOwn(types,w.arche)?types[w.arche]:null;
function allowed(p,w){const k=kit(w);return !k||k.air||p.onGround;}
function migrate(w){
 if(w.arche!=='bow'||w.bowEdition===2)return;
 // Old affixes, tempering and tier bonuses are already folded into these numbers.
 const short=w.name==='Cracked Shortbow';
 if(short)w.arche='shortbow';
 if(!short&&Number.isFinite(w.dmg))w.dmg=+(w.dmg*16/9).toFixed(1);
 if(Number.isFinite(w.cd))w.cd=+(w.cd*(short?.265:.54)/.30).toFixed(3);
 w.bowEdition=2;
}
function cancel(p){
 if(p.nocked){
   p.nocked=null;
   if(p.weaponAction?.key==='bow'||p.weaponAction?.key==='cross')p.weaponAction=null;
 }
}
function draw(p,w,running,charge=0){
 const k=kit(w);
 const delay=charge?.042:running?k.run:k.delay;
 p.nocked={w,running,charge,delay,warp:p.warpSerial};
 p.atkTimer=Math.max(.18,delay+.06);
 if(!k.air&&(running||charge||w.arche==='bow'))p.castPlantT=Math.max(p.castPlantT||0,delay+.038);
}
function step(p,dt){
 const n=p.nocked;
 if(!n)return;
 if(p.downed||p.dead||p.dodgeTimer>0||p.dragonRide||p.weapon!==n.w||p.warpSerial!==n.warp||
    p.combatPose?.skill&&p.combatPose.remaining>0||!allowed(p,n.w)){cancel(p);return;}
 n.delay-=dt;
 if(n.delay>1e-6)return;
 p.nocked=null;
 return n;
}
// The simulation consumes the arrow on the exact step that creates the
// projectile. Only local shots have this information. Replays use clip time.
function stringPose(p,action){
 const k=kit(p.weapon);
 if(!k||!action||action.remaining<=0||!(action.duration>0))return null;
 const cross=p.weapon.arche==='crossbow';
 if(action.key!==(cross?'cross':'bow'))return null;
 const phase=Math.max(0,1-action.remaining/action.duration);
 const n=p.nocked?.w===p.weapon?p.nocked:null;
 if(cross)return {phase,draw:n?1:Math.max(0,Math.min(1,(phase-.47)*2.45)),nocked:!!n||phase>.88};
 if(!n)return {phase,draw:0,nocked:false};
 const t=Math.max(0,Math.min(1,1-n.delay/(n.running?k.run:k.delay)));
 return {phase,draw:n.charge?1:.33+.45*Math.sin(t*Math.PI*.5),nocked:true};
}
function viewYaw(p,mode,yaw){
 if((mode!=='fps'&&mode!=='shoulder')||!Number.isFinite(yaw)||!kit(p.weapon))return null;
 if(p._portrait||p.dead||p.downed||p.sitting||p.dragonRide||p.dodgeTimer>0||p.emote?.t<4||
    p.climb||Number.isFinite(p.balance)||p.skating)return null;
 // Both rank-two shots use the same sightline as a basic attack.
 const pose=p.combatPose;
 if(pose?.skill&&pose.remaining>0&&pose.skill!=='r_volley'&&pose.skill!=='r_pierce')return null;
 return yaw;
}
// Ray against an upright box. Return a fraction of this frame, or Infinity.
function slab(x,z,y,dx,dz,dy,b,pad){
 const w=b.w*.5+pad,h=b.d*.5+pad,u=b.x-x,v=b.z-z;
 if(Math.abs(u)>w+Math.abs(dx)||Math.abs(v)>h+Math.abs(dz))return Infinity;
 const bottom=b.y0??-Infinity,top=b.h+(b.courtWall?b.y0||0:0);
 let lo=0,hi=1;
 if(dx){const a=(u-w)/dx,c=(u+w)/dx;lo=Math.max(lo,Math.min(a,c));hi=Math.min(hi,Math.max(a,c));}
 if(dz){const a=(v-h)/dz,c=(v+h)/dz;lo=Math.max(lo,Math.min(a,c));hi=Math.min(hi,Math.max(a,c));}
 if(dy){const a=(bottom-y)/dy,c=(top-y)/dy;lo=Math.max(lo,Math.min(a,c));hi=Math.min(hi,Math.max(a,c));}
 else if(y<bottom||y>=top)return Infinity;
 return lo<=hi?lo:Infinity;
}
function target(x,z,y,dx,dz,dy,e,pad){
 const ax=x-e.x,az=z-e.z,a=dx*dx+dz*dz,b=ax*dx+az*dz,r=pad+e.r,c=ax*ax+az*az-r*r;
 if(a<1e-7&&c>0)return Infinity;
 const d=b*b-a*c;
 if(d<0)return Infinity;
 const s=Math.sqrt(d);
 let lo=a>1e-7?Math.max(0,(-b-s)/a):0,hi=a>1e-7?Math.min(1,(-b+s)/a):1;
 if(dy){
  const low=(e.y-pad-y)/dy,high=(e.y+e.h+pad-y)/dy;
  lo=Math.max(lo,Math.min(low,high));hi=Math.min(hi,Math.max(low,high));
 }else if(y<e.y-pad||y>e.y+e.h+pad)return Infinity;
 return lo<=hi?lo:Infinity;
}
function barrier(g,x,z,y,dx,dz,dy,pad=0){
 let stop=Infinity;
 for(const list of [g.obstacles,g.walls,g.doors])if(list)for(const ob of list){
   if(!ob.open)stop=Math.min(stop,slab(x,z,y,dx,dz,dy,ob,pad));
 }
 return stop;
}
function trace(g,pr,dt,targets){
 const x=pr.startX??pr.x-pr.vx*dt,z=pr.startZ??pr.z-pr.vz*dt,y=pr.y-pr.vy*dt,
   dx=pr.x-x,dz=pr.z-z,dy=pr.y-y;
 pr.startX=pr.startZ=null;
 const stop=Math.min(barrier(g,x,z,y,dx,dz,dy,pr.size*.4),dy<0&&pr.y< -4?Math.max(0,(-4-y)/dy):Infinity);
 const hits=[];
 for(const e of targets){
   if(e.dead||!e.active||pr.hitSet.includes(e))continue;
   const t=target(x,z,y,dx,dz,dy,e,pr.size);
   if(t<stop)hits.push({e,t});
 }
 const at=t=>({x:x+dx*t,z:z+dz*t,y:y+dy*t});
 hits.sort((a,b)=>a.t-b.t);
 return {hits,stop,at};
}
root.BFArchery={kit,allowed,migrate,draw,step,cancel,trace,barrier,stringPose,viewYaw};
if(typeof module!=='undefined')module.exports=root.BFArchery;
})(globalThis);
