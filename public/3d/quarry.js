// The Last Crossing. One counterweighted shuttle, two real arrow blockers.
// The host owns the ratchet and the brake. An interrupted ride never pulls
// a player back onto the shuttle.
(function(root){
 const clamp=t=>Math.max(0,Math.min(1,Number(t)||0));
 const ease=t=>t*t*(3-2*t);
 function layout(t,r){
  const f=ease(clamp(t)),d=clamp(r)**1.7;
  return {x:-241+209*f,z:689,y:6,loads:[
   {x:-539+390*f-211*d,z:515-742*d,y:6-203*d},
   {x:407-198*f,z:512,y:5}
  ]};
 }
 function install(g){
  const room=g.marksmanArena;
  const q=room.quarry={loads:[],planks:[],car:layout(0,0)};
  q.platform={kind:'plat',x:q.car.x,z:q.car.z,h:q.car.y,y0:0,w:105,d:82,slab:6,invisible:true};
  g.obstacles.push(q.platform);
  for(const [i,v] of q.car.loads.entries()){
   const o={kind:'col',x:v.x,z:v.z,w:148,d:68,h:112,y0:0,invisible:true,quarry:i+1};
   q.loads.push(o);room.cover.push(o);g.obstacles.push(o);
  }
  for(let i=0;i<16;i++){
   const h=7+9*i;
   q.planks.push({kind:'plat',x:-302-i*11,z:376-i*40,w:128,d:41,h,y0:h-13,slab:13,invisible:true,quarryStair:true});
  }
  g._obsDirty=true;
 }
 function near(g,p){
  const q=g.marksmanArena?.quarry,e=g.boss;
  return !!(q&&e?.marksmanCrossing&&!e.dead&&!e.markWinch&&p&&!p.downed&&!p.dead&&!p.dragonRide&&
   (p.onGround!==false)&&Math.abs(p.y-q.car.y)<36&&Math.hypot(p.x-q.car.x,p.z-q.car.z)<96);
 }
 function start(g,p,id){
  if(!id||!near(g,p))return false;
  const e=g.boss;e.markWinch=.0001;e.markRider=id;
  return true;
 }
 function interact(g,start){
  const q=g.marksmanArena?.quarry;
  if(!near(g,g.p))return;
  return {x:q.car.x,y:70,z:q.car.z,button:'RIDE',label:'Ride the quarry winch',service:'Line the brake up with her arrow',act:start};
 }
 function spoil(e){
  e.markSpoiled=true;e.markShift=-1;
 }
 function block(g,e,c,pr,dt){
  if(!c.quarry||!pr.markVolley||!e?.marksmanCrossing||e.dead)return;
  // Sample where the bolt crosses the brake beam. A hit on a wheel or a
  // shot into the other load only gives cover. Further volleys can retry.
  if(c.quarry!==1||e.markRoll||e.markWinch!==1)return;
  const t=Math.max(0,Math.min(dt,Math.abs(pr.vz)>.001?(pr.z-(c.z-Math.sign(pr.vz)*c.d/2))/pr.vz:0));
  const x=pr.x-pr.vx*t,y=pr.y-pr.vy*t;
  if(Math.abs(x-c.x)>47||y<19||y>108)return;
  e.markRoll=.001;e.markStopped=pr.markVolley;spoil(e);
  return true;
 }
 function step(g,dt,input,host,id,players,notice){
  const q=g.marksmanArena?.quarry,e=g.boss,p=g.p;
  if(!q||!e||e.dead)return false;
  if(!q.greeted&&p.z>465&&e.active){
   q.greeted=true;notice('Winch on the left. Draw her arrow into the red brake.');
  }
  let t=clamp(e.markWinch),r=clamp(e.markRoll);
  if(host&&t>0&&t<1){
   const next=clamp(t+dt/1.85),v=layout(next,0);
   const jam=players.some(a=>a.y<110&&v.loads.some((c,i)=>Math.abs(a.z-c.z)<34+(a.r||16)&&
    Math.abs(a.x-c.x)<75+(a.r||16)&&Math.abs(a.x-c.x)<Math.abs(a.x-q.loads[i].x)));
   if(!jam){
    t=e.markWinch=next;
    if(t===1)spoil(e);
   }else if(!q.stalled){q.stalled=true;notice('Step clear of the quarry rails.')}
  }
  if(host&&r>0&&r<1)r=e.markRoll=clamp(r+dt/1.42);
  let seated=false;
  if(t){
   q.car=layout(t,r);
   if(!q.left&&id===e.markRider){
    if(p.dead||p.downed||p.dragonRide||p.hurtFlash>0||p.dodgeTimer>0||input.jumpEdge||input.dodgeEdge||
       Math.hypot(p.x-q.car.x,p.z-q.car.z)>120||Math.abs(p.y)>42)q.left=true;
    else{
     const f=Math.min(t*7,1);q.origin??={x:p.x,y:p.y,z:p.z};
     p.x=q.origin.x+(q.car.x-q.origin.x)*f;p.z=q.origin.z+(q.car.z-q.origin.z)*f;
     p.y=q.origin.y+(q.car.y-q.origin.y)*f;p.vx=p.vy=p.vz=0;p.jumps=0;p.onGround=true;seated=true;
     if(t===1)q.left=true;
    }
   }
   if(t!==q.last||r!==q.lastRoll){
    q.platform.x=q.car.x;
    for(const [i,c] of q.loads.entries()){
     const v=q.car.loads[i];c.x=v.x;c.z=v.z;c.y0=v.y-6;c.h=v.y+106;
     if(!i&&r>.17&&!c.broken){
      c.broken=true;g.obstacles=g.obstacles.filter(o=>o!==c);
     }
    }
    q.last=t;q.lastRoll=r;g._obsDirty=true;
   }
   if(r>=1&&!q.bridge){
    q.bridge=true;g.obstacles.push(...q.planks);g._obsDirty=true;
    notice('The west stairs dropped. Take the gold boards up to her perch.');
    if(host){
     e.markExposed=2.65;e.markTacticDone=true;e.markCoverSeq=(e.markCoverSeq||0)+1;
     if(e.markState==='recover')e.markClock=Math.max(e.markClock,e.markExposed);
    }
   }
  }
  return seated;
 }
 root.BFQuarry={layout,install,start,near,interact,block,step};
 if(typeof module!=='undefined')module.exports=root.BFQuarry;
})(globalThis);
