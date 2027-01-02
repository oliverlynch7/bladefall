import * as T from './three.module.js';
import {armTo,aimBow,reapHold,safeSwing,setHold,holdSaber} from './weapon-grips.js?v=2435';
// Undo before AnimationMixer samples the next frame, even after cancellation/class changes.
export function restoreSkillPose(a){
 if(a.inkTrail)a.inkTrail.mesh.visible=false;
 for(const [b,q,p] of a.skillBones||[]){b.quaternion.copy(q);b.position.copy(p);}
 for(const [n,v] of a.skillWeapons||[])n.visible=v;
 a.skillBones=[];a.skillWeapons=[];
}
function placeFoot(root,upper,lower,foot,f){
  const pos=b=>b.getWorldPosition(new T.Vector3()),hip=pos(upper),knee=pos(lower),ankle=pos(foot),l1=hip.distanceTo(knee),l2=knee.distanceTo(ankle),delta=f.position.clone().sub(hip),dist=T.MathUtils.clamp(delta.length(),Math.abs(l1-l2)+.001,(l1+l2)*.999),dir=delta.normalize();
  const along=(l1*l1+dist*dist-l2*l2)/(2*dist),bend=root.localToWorld(new T.Vector3(f.side==='R'?-.2:.2,.55,.65)).sub(hip);bend.addScaledVector(dir,-bend.dot(dir)).normalize();
  const elbow=hip.clone().addScaledVector(dir,along).addScaledVector(bend,Math.sqrt(Math.max(0,l1*l1-along*along)));
  for(const [b,to] of [[upper,elbow],[lower,f.position]]){const q=b.getWorldQuaternion(new T.Quaternion()),axis=new T.Vector3(0,1,0).applyQuaternion(q),desired=new T.Quaternion().setFromUnitVectors(axis,to.clone().sub(pos(b)).normalize()).multiply(q);desired.premultiply(b.parent.getWorldQuaternion(new T.Quaternion()).invert());b.quaternion.copy(desired);b.updateMatrixWorld(true);}
  // These source rigs use independent Foot controls under Root, not children of LowerLeg.
  // Move that control too; rotating the shin alone leaves the shoe on the ground.
  if(foot.parent!==lower)foot.position.copy(foot.parent.worldToLocal(f.position.clone()));
  foot.quaternion.copy(f.rotation.clone().premultiply(foot.parent.getWorldQuaternion(new T.Quaternion()).invert()));foot.updateMatrixWorld(true);
  f.error=pos(lower).add(new T.Vector3(0,l2,0).applyQuaternion(lower.getWorldQuaternion(new T.Quaternion()))).distanceTo(f.position);
}
// In close views the torso follows the sightline. Preserve the run clip's
// foot lift, but redirect the stride along the actual movement vector.
function bowSteps(p,root,a){
 const yaw=a.bowYaw,speed=Math.hypot(p.vx||0,p.vz||0);
 if(!p.onGround||speed<=20)return;
 const sn=Math.sin(yaw),cs=Math.cos(yaw),forward=(p.vx*sn+p.vz*cs)/speed,sideways=(p.vx*cs-p.vz*sn)/speed;
 if(forward>.999)return;
 if(a.stepRoot!==root){
  a.stepRoot=root;
  a.steps=['L','R'].map(side=>({side,upper:root.getObjectByName('UpperLeg'+side),lower:root.getObjectByName('LowerLeg'+side),foot:root.getObjectByName('Foot'+side)}));
 }
 for(const {upper,lower,foot,side} of a.steps){
  if(!upper||!lower||!foot)continue;
  for(const bone of [upper,lower,foot])a.skillBones.push([bone,bone.quaternion.clone(),bone.position.clone()]);
  const hip=root.worldToLocal(upper.getWorldPosition(new T.Vector3()));
  const target=root.worldToLocal(foot.getWorldPosition(new T.Vector3())),swing=target.z-hip.z;
  // A narrower lateral stride with a wider stance keeps the boots apart.
  target.x+=sideways*.22*swing+(side==='L'?.12:-.12)*Math.abs(sideways);
  target.z=hip.z+swing*forward*(forward<0?.73:1);
  placeFoot(root,upper,lower,foot,{side,position:root.localToWorld(target),rotation:foot.getWorldQuaternion(new T.Quaternion())});
 }
}
export function applySkillPose(p,root,a){
 if(a.bowYaw!=null)bowSteps(p,root,a);
 const api=window.BFSkillMotion,pose=p.combatPose,d=api?.profiles[pose?.skill];
 if(!d||!(pose.remaining>0)||p.dead||p.downed||p.dragonRide||p.sitting||p.emote?.t<4||(p.dodgeTimer>0&&!pose.duringDodge))return null;
 a.skillBones??=[];a.skillWeapons??=[];
 const s=api.sample(d.id,1-pose.remaining/d.duration),weight=s.weight;
 if(weight<=0)return s;
 // Cache lookup only; never cache the pose. Shared clips may omit tracks on the next frame.
 if(a.skillRoot!==root){a.skillRoot=root;a.skillMap={};root.traverse(b=>{if(b.isBone)a.skillMap[b.name]=b;});}
 if(p.weapon?.art==='scythe'&&s.action==='harvest')s.turn=.55*Math.sin(Math.PI*(1-pose.remaining/d.duration));
 const saved=new Set(),bone=name=>a.skillMap[name],save=b=>{if(b&&!saved.has(b)){saved.add(b);a.skillBones.push([b,b.quaternion.clone(),b.position.clone()]);}return b;};
 const turn=(name,x=0,y=0,z=0)=>{const b=save(bone(name));if(b){b.rotateX(x*weight);b.rotateY(y*weight);b.rotateZ(z*weight);}};
 const arm=(side,target,hint,wristQ=null)=>{
  for(const n of ['Shoulder','UpperArm','LowerArm','Fist','Fist1','Fist2'])save(bone(n+side));
  armTo(root,side,root.localToWorld(new T.Vector3(...target)),root.localToWorld(new T.Vector3(...hint)),wristQ,weight);
 };
 const moving=Math.hypot(p.vx||0,p.vz||0)>20,feet=[];
 if(s.legs&&!moving&&p.onGround!==false){
  root.updateMatrixWorld(true);
  for(const side of ['L','R']){if(s.kick&&side==='R')continue;const f=bone('Foot'+side);if(f)feet.push({side,position:f.getWorldPosition(new T.Vector3()),rotation:f.getWorldQuaternion(new T.Quaternion())});}
 }
 if(s.kick){const f=bone('FootR'),hip=bone('UpperLegR'),knee=bone('LowerLegR');if(f&&hip&&knee){root.updateMatrixWorld(true);const h=hip.getWorldPosition(new T.Vector3()),k=knee.getWorldPosition(new T.Vector3()),start=f.getWorldPosition(new T.Vector3()),reach=h.distanceTo(k)+k.distanceTo(start),forward=root.localToWorld(new T.Vector3(0,0,1)).sub(root.localToWorld(new T.Vector3())).normalize(),target=h.clone().addScaledVector(forward,reach*.98);feet.push({side:'R',kick:true,position:start.lerp(target,s.kick*weight),rotation:f.getWorldQuaternion(new T.Quaternion())});}}
 turn('Torso',...s.torso);turn('Head',...s.head);
 const body=save(bone('Body'));if(body){body.position.addScaledVector(new T.Vector3(...s.body),weight);body.rotateY(s.turn);}
 if(s.legs&&!moving&&p.onGround!==false){for(const side of ['R','L']){turn('UpperLeg'+side,-.15*weight);turn('LowerLeg'+side,.25*weight);}}
 root.updateMatrixWorld(true);
 // Keep support feet where they were before the crouch. Lowering Body alone sinks feet
 // through the floor; rotating knees without this solve makes a slam slide backwards.
 for(const f of feet){
  const upper=save(bone('UpperLeg'+f.side)),lower=save(bone('LowerLeg'+f.side)),foot=save(bone('Foot'+f.side));if(!upper||!lower||!foot)continue;
  placeFoot(root,upper,lower,foot,f);
 }
 s.footError=feet.filter(f=>!f.kick).reduce((m,f)=>Math.max(m,f.error||0),0);
 // Solve in the turning character's frame. The grip and elbows must
 // travel around with the hips even at the back of a full revolution.
 if(body&&s.turn){body.rotateY(-s.turn);root.updateMatrixWorld(true)}
 const saber=s.action==='boarding'?root.getObjectByName('PirateSaber'):null,primary=saber?'L':'R';
 const grip=saber||root.getObjectByName('WeaponPalmGrip'),profile=grip?.userData.gripProfile;
 if(saber){s.right[0]*=-1;s.axis[0]*=-1;}
 if(s.bow&&profile?.kind==='pole'){s.axis=[0,.15,1];s.right=[-.32,1.5,.3+.4*Math.sin(Math.PI*(1-pose.remaining/d.duration))];s.support=true;}
 if(s.bow&&profile?.kind==='crossbow'){s.right=[-.18,1.40,.5-.08*Math.sin(Math.PI*(1-pose.remaining/d.duration))];s.support=true;}
 // Stow complete attachments, including pirate off-hand and stock weapon children. Never hide
 // hands, skins or class ornaments. Every visibility value is restored before the next frame.
 if(s.stow)root.traverse(n=>{if(n.userData?._weap||(!n.userData.classLookRoot&&!n.isBone&&n.parent?.isBone&&/^weapon[lr]$/i.test(n.parent.name))){a.skillWeapons.push([n,n.visible]);n.visible=false;}});
 let wristQ;
 if(grip&&!s.stow&&!(s.bow&&profile?.kind==='bow')){
  const wrist=bone('Fist'+primary);if(wrist){
   const direction=new T.Vector3(...s.axis).normalize(),frame=profile?.kind==='crossbow'
    ?new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3(0,.1,.995),new T.Vector3(0,.995,-.1),new T.Vector3(-1,0,0)))
    :new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),direction);
   const desired=root.getWorldQuaternion(new T.Quaternion()).multiply(frame),correction=desired.multiply(grip.getWorldQuaternion(new T.Quaternion()).invert());
   wristQ=correction.multiply(wrist.getWorldQuaternion(new T.Quaternion()));
  }
 }
 const phase=1-pose.remaining/d.duration;
 if(!s.stow&&grip&&(profile?.kind==='bow'||profile?.kind==='crossbow'||profile?.name==='Scythe'||profile?.support>0||grip.userData.inkWeapon)){
  for(const side of ['R','L'])for(const part of ['UpperArm','LowerArm','Fist','Fist1','Fist2'])save(bone(part+side));
  if(profile.name==='Scythe')reapHold(root,grip,a.inkBody,d.id,phase);
  else if(profile.kind==='bow'||profile.kind==='crossbow'){
   const cross=profile.kind==='crossbow',draw=s.bowDraw??(s.bow?Math.sin(Math.PI*Math.min(1,phase/.62)):0);
   aimBow(root,grip,a.inkBody,cross?1-Math.sin(Math.PI*phase):draw,s.bowLift||0,cross?phase<.32||phase>.9:draw>.025)
  }else{
   const axis=new T.Vector3(...s.axis);axis.y=Math.max(-.35,axis.y);axis.z=Math.max(-.12,axis.z);axis.normalize();

   const point=new T.Vector3(...s.right);point.z=Math.max(.44,point.z);
   safeSwing(root,grip,a.inkBody,point,axis,weight,profile.support>0);
   if(!profile.support)arm('L',s.left,[.78,1.34,.16])
  }
 }else{
  // The intrinsic pirate has a left saber and a right pistol, not a generic sword grip.
  if(s.pistol&&root.getObjectByName('PirateFlintlock')){
   const frame=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3(0,-1,0),new T.Vector3(0,0,1),new T.Vector3(-1,0,0)));
   wristQ=root.getWorldQuaternion(new T.Quaternion()).multiply(frame);s.right=[-.32,1.51,.72-.05*Math.sin(Math.PI*(1-pose.remaining/d.duration))];
  }
  arm(primary,s.right,[primary==='L'?.78:-.78,1.35,.12],wristQ);
  if(s.support&&profile?.support>0&&!s.stow){
   const target=grip.localToWorld(profile.supportPoint?new T.Vector3(...profile.supportPoint):new T.Vector3(profile.supportX||0,profile.support,0));root.worldToLocal(target);arm('L',target.toArray(),[.68,1.3,.18]);
  }else if(saber)arm('R',[-.46,1.10,.24],[-.78,1.3,.12]);else arm('L',s.left,[.78,1.34,.16]);
 }
 root.updateMatrixWorld(true);
 if(!s.stow){
  const blade=root.getObjectByName('PirateSaber');
  if(blade)holdSaber(root,blade,saber?weight:0,new T.Vector3(...s.axis),new T.Vector3(...s.right));
  const gun=root.getObjectByName('PirateFlintlock');
  if(gun)setHold(root,gun,a.inkBody,new T.Vector3(-.54,1.31+(s.pistol?.27*weight:0),.57+(s.pistol?.19*weight:0)),new T.Quaternion().setFromEuler(new T.Euler(.16-(s.pistol?.16*weight:0),-Math.PI/2,0,'YXZ')),null)
 }
 if(body&&s.turn){body.rotateY(s.turn);root.updateMatrixWorld(true)}
 followThrough(a,root,d,s,pose,grip,profile);
 if(a.local)window.HERO3D.skillAction={id:d.id,action:s.action,phase:1-pose.remaining/d.duration,weight,stowed:s.stow,footError:s.footError};
 return s;
}

// Root-local history keeps ribbons attached when the camera or network origin moves.
const trailLength=10;
export function disposeSkillTrail(a){
 const v=a?.inkTrail;if(!v)return;
 v.mesh.removeFromParent();v.mesh.geometry.dispose();v.mesh.material.dispose();delete a.inkTrail
}
function followThrough(a,root,d,s,pose,grip,profile){
 if(!a.mixer||window.__BF3?.meta?.particles===false||window.__BF3?.meta?.reduceMotion)return;
 const q=1-pose.remaining/d.duration;
 if(!a.inkTrail){
  const geometry=new T.BufferGeometry(),pos=new T.BufferAttribute(new Float32Array(2*trailLength*6),3),rgb=new T.BufferAttribute(new Float32Array(pos.array.length),3);
  const ix=[];
  for(let j=0;j<2;j++)for(let i=0;i<trailLength-1;i++){const k=(j*trailLength+i)*2;ix.push(k,k+1,k+2,k+1,k+3,k+2)}
  geometry.setAttribute('position',pos);geometry.setAttribute('color',rgb);geometry.setIndex(ix);
  const mesh=new T.Mesh(geometry,new T.MeshBasicMaterial({side:T.DoubleSide,transparent:true,vertexColors:true,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false}));
  mesh.frustumCulled=false;mesh.renderOrder=4;mesh.name='Skill follow through';
  a.inkTrail={mesh,pos,rgb,paths:[[],[]],color:new T.Color(),hot:new T.Color()}
 }
 const v=a.inkTrail,theme=window.BF_COMBAT_ART?.themes[d.cls]||['#74ceff','#fff6db'];
 if(v.mesh.parent!==root)root.add(v.mesh);
 if(v.id!==d.id||pose.serial!==v.serial||q<v.phase||q-v.phase>.32){v.paths[0].length=v.paths[1].length=0}
 v.id=d.id;v.phase=q;v.serial=pose.serial;
 const inverse=new T.Matrix4().copy(root.matrixWorld).invert();
 for(let j=0;j<2;j++){
  const path=v.paths[j],b=a.skillMap[s.kick&&j===0?'FootR':j?'FistL':'FistR'];
  if(!b)continue;
  const anchor=new T.Vector3().setFromMatrixPosition(b.matrixWorld).applyMatrix4(inverse);
  const armed=!j&&grip&&profile&&!s.stow&&!s.bow&&!s.kick;
  const tip=armed?new T.Vector3(0,Math.min(1.16,profile.length*.72),0).applyMatrix4(grip.matrixWorld).applyMatrix4(inverse):anchor.clone().add(new T.Vector3(j?.065:-.065,.105,.035));
  const inner=armed?tip.clone().lerp(anchor,.27):anchor;
  if(!path.length||path[0].tip.distanceToSquared(tip)>.00004)path.unshift({tip,inner,q});
  while(path.length>trailLength||path.length&&q-path.at(-1).q>.22)path.pop();
  if(!path.length)path.push({tip,inner,q});
  for(let i=0;i<trailLength;i++){
   const k=(j*trailLength+i)*2,point=path[Math.min(i,path.length-1)],strength=(1-i/trailLength)**2;
   v.pos.setXYZ(k,...point.tip.toArray());v.pos.setXYZ(k+1,...point.inner.toArray());
   v.rgb.setXYZ(k,...v.hot.set(theme[1]).multiplyScalar(strength).toArray());v.rgb.setXYZ(k+1,...v.color.set(theme[0]).multiplyScalar(.42*strength).toArray())
  }
 }
 v.mesh.visible=true;v.mesh.material.opacity=.69*s.weight;
 v.pos.needsUpdate=v.rgb.needsUpdate=true
}
