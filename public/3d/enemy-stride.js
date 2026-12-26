/* Species-specific footwork. All travel uses the game's floor, obstacle and facing code.
   Only advance the gait clock during a free step. A stun, attack or brace still plants feet. */
(function(root){
'use strict';
const profiles={
  guard:{height:1.48,width:1.07,period:1.06,reach:15,wind:.84,recovery:1.18},
  runner:{height:.81,width:.96,period:.94,reach:6,wind:.51,recovery:.73},
  hunter:{height:1.18,width:1.03,period:1.1},
  ram:{height:1.24,width:1.08,period:.66},
  weave:{height:1.23,width:.86,period:1.8},
  mortar:{height:1.04,width:1.2,period:1.4},
  hop:{height:1.06,width:1.1,period:.77,reach:5,wind:.58},
  stalk:{height:1.11,width:.92,period:1.45,reach:9,wind:.62},
  trudge:{height:1.19,width:1.09,period:1.14,reach:9,wind:.75},
  wing:{height:.87,width:1.23,period:1.35}
};
const family={
  guard:['sentinel','siegeknight','marblestatue','frostshell'],
  runner:['bones','emberling','toxling'],
  hunter:['revenant','dustjackal','magmaskit'],
  ram:['thornboar','charger'],
  weave:['caster','royalarcanist','sunpriest'],
  mortar:['cragspitter','frostlobber'],
  hop:['slime','slimelet'],
  stalk:['blinkstalker','shadeling'],
  trudge:['sporeback','frostling'],
  wing:['flyer','sparkling','galewisp']
};
const styles=Object.fromEntries(Object.entries(family).flatMap(([name,types])=>types.map(type=>[type,name])));
function prepare(e){
 const style=styles[e.type],p=profiles[style];
 if(!p||e.boss||e.dummy||e.stride||e.prisonFoe||e.ceKind)return;
 e.stride=style;
 e.h=Math.round(e.h*p.height);
 // Keep existing navigation radii. Give small blades and big arms matching contact and wind-up distances.
 if(e.kind==='walk')e.meleeReach=p.reach;
 e.stepClock=(e.mid*.381966)%1;
 e.stepSide=e.mid%2?1:-1;
}
function wind(e){return profiles[e.stride]?.wind||.65}
function recovery(e){return profiles[e.stride]?.recovery||.9}
function step(e,x,z,d,speed,dt,clear,move){
 const s=e.stride,p=profiles[s];
 if(!p||e.ceKind||e.role==='exploder'||e.frostOfficer||e.briarRole||e.markScatter)return false;
 if(speed<=0||e.meleeW>0||e.meleeActive>0||e.shotW>0)return true;
 const a=e.stepClock=(e.stepClock+dt/p.period)%1,side=e.stepSide;
 function go(forward,lateral,pace){
  const dx=x*forward-z*lateral,dz=z*forward+x*lateral,px=e.x,pz=e.z;
  move(e,dx,dz,speed*pace,dt,lateral||forward<0?68:d,e.role==='shielder');
  if(lateral&&px===e.x&&pz===e.z){
   e.stepSide=-side;
   if(d>105)move(e,x,z,speed,dt,d);
  }
 }
 // No circling through doorframes, no kiting an unseen target.
 if(!clear||d>368){go(1,0,1);return true}
 switch(s){
  case 'guard':
  case 'trudge':
   go(1,0,.4+1.2*Math.sin(a*Math.PI*2)**2);break;
  case 'runner':
   // Cut in from one side, then close the final gap in two quick steps.
   if(e.role==='shielder'||e.role==='flanker')return false;
   go(1,d>93&&d<265?side*.83:0,a<.24||a>.37&&a<.66?1.69:.38);break;
  case 'hop':
   if(a<.68)go(1,0,2.31*Math.sin(a*Math.PI/.68));break;
  case 'stalk':
   go(1,d>92?1.15*side*Math.sin(a*Math.PI*2):0,a<.68?.7:1.84);break;
  case 'hunter':
   // After a missed rush, peel off and line up from a new angle.
   if(e.atkTimer>.28&&d<224)go(d<91?-.7:.2,side,1.02);
   else go(1,d>210?side*.62:0,1.12);
   break;
  case 'ram':go(1,0,.64+.72*Math.abs(Math.sin(a*Math.PI*2)));break;
  case 'weave':
   // The spell and its release use the same planted pose and the same locked aim.
   if(e.shotReleaseT>0||e.shootT<.24&&d<320)break;
   if(d<154)go(-1,side*.38,1.25);
   else if(d>298)go(1,0,1);
   else go((d-236)/97,side,1.08);
   break;
  case 'mortar':
   if(d>338)go(1,0,1);
   else if(d<114&&e.shootT>.55)go(-1,0,.86);
   break;
  default:return false;
 }
 return true;
}
// Called after the clip and additive acting layer, before the existing rig reset next frame.
function pose(rec,e,speed,reduce){
 const s=e.stride,p=profiles[s];
 if(!p||e.ceKind||e.frostOfficer||e.briarRole||e.markScatter)return;
 const obj=rec.root,a=rec.acting;
 obj.scale.x*=p.width;obj.scale.z*=p.width;
 if(reduce||e.stunT>0||e.dead)return;
 const gait=e.stepClock||0,cycle=gait*2*Math.PI;
 const moving=rec.cur==='Move'?Math.min(1,speed/Math.max(1,e.speed)):0;
 const sway=Math.sin(cycle)*moving,w=a.strength||0;
 function tilt(name,x,y=0,z=0){
  const bone=a.bones[name];if(!bone)return;
  if(!a.applied){for(const [b,q] of a.saved)q.copy(b.quaternion);a.applied=true}
  bone.rotateX(x);bone.rotateY(y);bone.rotateZ(z);
 }
 if(s==='guard'||s==='trudge'){
  obj.rotation.z+=sway*.055;
  obj.position.y+=Math.abs(sway)*1.7;
  tilt('body',.08*moving-.14*w,-.18*moving,.04*sway);
  if(s==='guard')tilt('armL',-.24*moving,0,.09*w);
 }else if(s==='runner'||s==='stalk'){
  tilt('body',.26*moving-.1*w,.12*sway,-.13*moving*e.stepSide);
  tilt('head',-.18*moving,-.09*sway);
  tilt('armR',.22*moving,0,-.25*moving);
  obj.position.y+=Math.abs(sway)*2;
 }else if(s==='hunter'||s==='ram'){
  const load=e.windT>0?w:0,rush=e.chargeT>0?1:0;
  obj.scale.y*=1-.14*load;
  tilt('body',.31*load+.22*rush+.1*moving);
  tilt('head',-.18*load-.14*rush);
  obj.rotation.z+=.09*sway*(1-rush);
 }else if(s==='weave'){
  obj.position.y+=2+1.9*Math.sin(cycle);
  tilt('body',-.09*w,.16*e.stepSide*moving,-.1*e.stepSide*moving);
  tilt('armL',-.22*w,0,.26*w);tilt('armR',-.22*w,0,-.26*w);
 }else if(s==='mortar'){
  obj.scale.y*=1-.15*w;obj.rotation.x-=.17*w;
 }else if(s==='hop'){
  const arc=gait<.68&&moving?Math.sin(Math.PI*gait/.68):0;
  obj.position.y+=arc*e.h*.47;
  obj.scale.y*=1+.17*arc-.2*w;obj.scale.x*=1-.09*arc+.1*w;
 }else if(s==='wing')obj.rotation.z+=sway*.2;
}
const api={prepare,wind,recovery,step,pose};
root.BFEnemyStride=api;
if(typeof module!=='undefined')module.exports=api;
})(globalThis);
