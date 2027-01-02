/* Render the latest fixed-step movement smoothly without changing simulation or packets. */
(function(root){'use strict';
 let previous=null,step=null;
 // resolveSwing tests the committed cut for the first 156 ms. Show that
 // direction even if the player is already running the other way. Ease out
 // from the previous fixed pose so crossing +/-pi cannot flip the recovery.
 function swordPose(p,last){
  const a=p.weaponAction;
  if(!a||!Number.isFinite(a.duration)||a.charged||a.guarding||!(a.remaining>0)||p.charging||p.dodgeTimer>0||
     p.combatPose?.skill&&p.combatPose.remaining>0||p.cutId!==p.swingId||
     !Number.isFinite(p.cutYaw)||p.cutHand?.weapon!==p.weapon||
     !['sword','rapier','great'].includes(a.key)||a.key!==p.weapon?.arche)return null;
  const t=Math.min(1,Math.max(0,(a.duration-a.remaining-.156)/.16));
  if(t>=1)return null;
  const blend=t*t*(3-2*t),prior=last?.action===a?last:null;
  // Turn through the remaining fraction of the easing curve each tick.
  const from=prior?.yaw??p.cutYaw,weight=prior?.blend??0;
  const delta=Math.atan2(Math.sin(p.yaw-from),Math.cos(p.yaw-from));
  return {action:a,blend,yaw:from+delta*(blend-weight)/(1-weight)};
 }
 function capture(world){
  const p=world?.p;
  previous=p?{world,p,x:p.x,y:p.y,z:p.z,yaw:p.yaw,warp:p.warpSerial||0,stroke:swordPose(p,previous?.stroke)}:null;
 }
 function begin(world,alpha,enabled=true,eyeDt=null){
  const last=step;step=null;
  const p=world?.p,old=previous;
  if(!enabled||!p||old?.world!==world||old.p!==p||p.dead||p.downed||p.sitting||(p.warpSerial||0)!==old.warp)return ()=>{};
  const now={x:p.x,y:p.y,z:p.z,yaw:p.yaw};
  if(![old.x,old.y,old.z,old.yaw,now.x,now.y,now.z,now.yaw].every(Number.isFinite)||Math.hypot(now.x-old.x,now.y-old.y,now.z-old.z)>80)return ()=>{};
  const a=Math.max(0,Math.min(1,Number.isFinite(alpha)?alpha:1));
  p.x=old.x+(now.x-old.x)*a;p.y=old.y+(now.y-old.y)*a;p.z=old.z+(now.z-old.z)*a;
  const stroke=swordPose(p,old.stroke);
  const from=stroke&&stroke.action===old.stroke?.action?old.stroke.yaw:old.yaw;
  const to=stroke?.yaw??now.yaw;
  p.yaw=from+Math.atan2(Math.sin(to-from),Math.cos(to-from))*a;
  // Move the eye and weapon together over steps. Only filter the rendered
  // height on foot, never aim, jumping, landings, teleports or simulation.
  if(eyeDt!=null&&p.onGround&&!p.vy&&!p.climb&&!p.dragonRide&&!p.spectating){
   const y=p.y,graded=world.obstacles?.grades?.length>0,limit=graded?36:14;
   if(last?.p===p&&last.world===world&&last.warp===old.warp&&Math.abs(y-last.y)<=limit&&Math.hypot(p.x-last.x,p.z-last.z)<32){
    const offset=Math.max(graded?-18:-12,Math.min(12,last.eye-y));
    p.y+=offset*(1-follow(.30,eyeDt));
   }
   step={world,p,x:p.x,z:p.z,warp:old.warp,y,eye:p.y};
  }
  return ()=>Object.assign(p,now);
 }
 function follow(base,dt){return 1-Math.pow(1-base,Math.max(0,Math.min(.05,Number.isFinite(dt)?dt:1/60))*60);}
 // Soften only the actor crossing the eye. Fade the whole silhouette
 // together so the rear of a helmet never shows through its visor.
 function eyeVisibility(eye,e,shield=false){
  if(!eye||!e)return 1;
  const h=e.h||38,r=e.r||14;
  const offset=shield?r+5:0;
  const dx=eye.x-e.x-(shield?Math.sin(e.shieldYaw)*offset:0);
  const dz=eye.z-e.z-(shield?Math.cos(e.shieldYaw)*offset:0);
  const dy=Math.max(0,Math.abs(eye.y-(e.y||0)-h*.5)-h*(shield ? .33 : .4));
  const d2=dx*dx+dy*dy+dz*dz;
  const inner=shield?8:Math.min(12,r*.35),outer=shield?38:Math.min(48,r+21);
  if(!(d2<outer*outer))return 1;
  const t=Math.max(0,(Math.sqrt(d2)-inner)/(outer-inner));
  return t*t*(3-2*t);
 }
 const api={capture,begin,follow,eyeVisibility};root.BFRenderMotion=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
