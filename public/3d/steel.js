// Sword handling. The collision loop still owns target selection, cover and damage.
(function(root){
'use strict';
const spell={shape:'arc',reach:75,arc:2.52,advance:23,guard:'Guard',cone:.64,duration:.28,recover:.68};
const weapons={
 sword:{shape:'arc',reach:78,arc:2.85,advance:23,guard:'Guard',cone:.48,duration:Infinity,recover:.58},
 rapier:{shape:'thrust',reach:126,width:9,advance:34,guard:'Point guard',cone:.91,duration:.32,recover:.46},
 great:{shape:'arc',reach:91,arc:2.38,advance:25,guard:'Brace',cone:.35,duration:.65,recover:.92}
};
function kit(w){return w?.art==='spellblade'?spell:w&&Object.hasOwn(weapons,w.arche)?weapons[w.arche]:null}
function shape(w,base,run){
 const m=kit(w)||base;
 if(!run)return m;
 return {...m,reach:m.reach+(m.advance||24),offset:(m.offset||40)+22,
   arc:w.arche==='great'?1.13:Math.min(m.arc||0,1.7)};
}
function touches(m,x,z,yaw,r){
 const fx=Math.sin(yaw),fz=Math.cos(yaw),along=x*fx+z*fz;
 if(m.shape==='thrust')return along>=0&&along<=m.reach+r&&Math.abs(x*fz-z*fx)<=m.width+r;
 const d=Math.hypot(x,z);
 return d<=m.reach+r&&along>=d*Math.cos(m.arc*.5);
}
function nextEdge(p,w,now){
 return w.art==='spellblade'&&p.cutHand?.weapon===w&&now<p.cutHand.until&&!p.cutHand.back;
}
function point(p,w,yaw,now,running){
 const k=kit(w);
 if(!k)return;
 const linked=!running&&(w.arche==='sword'||w.art==='spellblade')&&p.cutHand?.weapon===w&&now<p.cutHand.until;
 p.cutHand={weapon:w,until:now+Math.max(.72,(p.atkCd||0)+.32),back:linked&&!p.cutHand.back};
 p.cutYaw=yaw;p.cutId=p.swingId;
 if(w.arche==='great'){
   p.castPlantT=Math.max(p.castPlantT||0,running?.2:.16);
   if(running)p.atkCd=Math.max(p.atkCd,.68);
 }
}
function aim(p,w,t,yaw,running){
 if(running)return p.yaw;
 if(w.arche==='rapier'||!t)return yaw;
 const a=Math.atan2(t.x-p.x,t.z-p.z),gap=Math.atan2(Math.sin(a-yaw),Math.cos(a-yaw));
 return Math.abs(gap)>1.41?yaw:yaw+Math.max(-.22,Math.min(.22,gap));
}
function focus(p){
 if(p.weapon?.art!=='staff'||!p.charging){p.focusWard=false;p.wardSpent=false;return;}
 p.focusWard=!p.wardSpent&&p.chargeAmt>=.22&&p.chargeAmt<=.92;
}
function absorb(p,dmg,by){
 if(!(p.focusWard&&p.charging&&p.weapon?.art==='staff'&&(by?.src||by?.pvp||by?.projectile))||
    by.unblockable||by.reflected||dmg<=1)return 0;
 p.focusWard=false;p.wardSpent=true;
 return Math.min(dmg*.5,(p.maxHp||100)*.12);
}
function relax(p){if(p.weaponAction?.guarding)p.weaponAction=null;p.weaponGuard=false;p.guardAge=0;p.guardHeld=false;p.bracedYaw=null;}
function guard(p,input,dt,locked){
 const m=kit(p.weapon);
 p.guardRecovery=Math.max(0,(p.guardRecovery||0)-dt);
 const winding=p.weapon?.arche==='great'&&p.charging;
 if(!m||locked||!p.onGround||p.dodgeTimer>0||p.dead||p.downed||p.recoverT>0||p.sitting||
    p.combatPose?.skill&&p.combatPose.remaining>0){
   relax(p);return false;
 }
 if(winding){
   p.bracedYaw??=p.yaw;
   p.yaw=p.bracedYaw;
   p.castPlantT=Math.max(p.castPlantT||0,.055);
 }else p.bracedYaw=null;
 const manual=!!input.guard&&!p.attackHeld;
 const holding=manual||winding;
 p.guardAge=holding?(p.guardHeld?(p.guardAge||0)+dt:0):0;
 p.guardHeld=holding;
 p.weaponGuard=holding&&p.guardAge<m.duration&&!(p.guardRecovery>0)&&!(p.atkCd>0)&&!(p.atkTimer>0);
 return manual;
}
function intercept(p,sx,sz,by){
 const m=kit(p.weapon);
 if(!m||!p.weaponGuard||!p.onGround||p.guardRecovery>0||p.atkCd>0||p.dodgeTimer>0||
    !(by?.src||by?.projectile||by?.pvp)||by.reflected||by.unblockable)return false;
 const dx=sx-p.x,dz=sz-p.z,d=Math.hypot(dx,dz);
 if(!(d>.001)||dx*Math.sin(p.yaw)+dz*Math.cos(p.yaw)<d*m.cone)return false;
 p.weaponGuard=false;p.guardRecovery=m.recover;
 return true;
}
// The same lockout covers Weapon Master, charge hits and guest hits. Never
// extend a phase transition or an existing vulnerability window.
function stagger(e,now,time,protectedPhase=false){
 if(!e||e.dead||e.dummy||e._peer||e.immobile&&!e.boss||protectedPhase||!(time>0))return 0;
 const boss=e.boss||e.hydraChain;
 if(boss&&(e.bladeResistUntil>now||e.stunT>0||e.staggerT>0||e.invuln>0))return 0;
 if(boss)e.bladeResistUntil=now+8;
 const duration=boss?Math.min(time,.32):time;
 e.stunT=Math.max(e.stunT||0,duration);
 return duration;
}
const api={kit,nextEdge,focus,absorb,shape,touches,point,aim,guard,relax,intercept,stagger};
root.BFSteel=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
