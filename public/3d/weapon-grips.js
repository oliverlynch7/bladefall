import {presenceFor,shapePresence} from './weapon-style.js?v=2030';
import * as THREE from './three.module.js';
// Handle sections measured from the actual asset geometry, in source coordinates.
// These replace body-dependent bounding-box pivots. One asset has one grip and one physical size.
export const WEAPON_GRIPS={
  Sword: {anchor:[-0.00287, 0, 0],length:1.2,kind:'melee',support:0},
  Sword_2: {anchor:[-0.00958, 0, 0],length:1.2,kind:'melee',support:0},
  Sword_Golden: {anchor:[-0.00134, 0, 0],length:1.2,kind:'melee',support:0},
  Claymore: {anchor:[0,.45,0],length:1.6,kind:'heavy',supportX:0.000000,support:.18},
  Axe_Small: {anchor:[0.00152, -0.55, 0],length:0.9,kind:'melee',support:0},
  Axe: {anchor:[0.0014, -0.75, 0],length:1.3,kind:'melee',support:0},
  Axe_Double: {anchor:[0.61025, -1.25, 0],length:1.5,kind:'heavy',supportX:-0.010377,support:0.32},
  Axe_Double_Golden: {anchor:[0.00418, -0.2, 0],length:1.5,kind:'heavy',supportX:0.001666,support:0.32},
  Hammer_Small: {anchor:[-0.00516, -0.3, 0],length:1.1,kind:'melee',support:0},
  Hammer_Double: {anchor:[0.01758, -0.65, 0],length:1.45,kind:'heavy',supportX:-0.001386,support:0.32},
  Hammer_Double_Golden: {anchor:[0.00997, -0.28, 0],length:1.45,kind:'heavy',supportX:0.002588,support:0.32},
  Dagger: {anchor:[-0.004, -0.1, 0],length:0.64,kind:'dagger',support:0},
  Dagger_2: {anchor:[0.00729, 0.05, 0],length:0.66,kind:'dagger',support:0},
  Dagger_Golden: {anchor:[-0.00243, -0.05, 0],length:0.64,kind:'dagger',support:0},
  Bow_Wooden: {anchor:[-0.02744, 0, 0],length:1.25,kind:'bow',stringX:-0.239873,stringHalf:0.586005,support:0},
  Bow_Wooden2: {anchor:[-0.00056, 0, 0],length:1.25,kind:'bow',stringX:-0.239875,stringHalf:0.586005,support:0},
  Bow_Evil: {anchor:[-0.00262, 0, 0],length:1.3,kind:'bow',stringX:-0.238394,stringHalf:0.582393,support:0},
  Bow_Golden: {anchor:[-0.00436, 0, 0],length:1.25,kind:'bow',stringX:-0.239875,stringHalf:0.586005,support:0},
  Spear: {anchor:[-0.00166, 1.1, 0],length:2.1,kind:'pole',supportX:-0.006963,support:0.32},
  Scythe: {anchor:[0.02988, 0, -1e-05],length:2.05,kind:'pole',supportX:-0.015939,support:0.32},
  Staff_Wizard:{anchor:[0,0,0],length:1.95,axis:'z',kind:'staff',support:0},
  Staff_Cleric:{anchor:[0,0,0],length:1.05,axis:'z',kind:'staff',support:0},
  Sword_Knight:{anchor:[0,0,0],length:1.3,kind:'melee',support:0},
};
// Palm centers relative to WeaponR; left centers are relative to Fist1L.
export const PALMS={
  Warrior:{right:[-.09,.022,-.048],left:[.069,.004,-.048]},
  Ranger:{right:[-.07,.035,-.045],left:[.049,.017,-.045]},
  Wizard:{right:[-.07,.035,-.049],left:[.049,.017,-.049]},
  Cleric:{right:[-.07,.035,-.061],left:[.049,.017,-.061]},
  Rogue:{right:[-.07,.04,-.06],left:[.049,.022,-.06]},
};
export function attachGrip(actor,rig,body,name,content){
  const profile=WEAPON_GRIPS[name],palm=PALMS[body]||PALMS.Warrior;
  const box=new THREE.Box3().setFromObject(content),size=box.getSize(new THREE.Vector3());
  const scale=profile.length/(profile.axis==='z'?size.z:size.y);
  // Shift the handle center to zero BEFORE rotating/scaling its geometry.
  const geometry=new THREE.Group();geometry.add(content);content.position.fromArray(profile.anchor).multiplyScalar(-1);
  if(profile.axis==='z')geometry.rotation.x=-Math.PI/2;
  if(profile.kind==='bow')geometry.rotation.y=Math.PI;
  geometry.scale.setScalar(scale);
  const presence=presenceFor(name,profile);geometry.updateMatrixWorld(true);
  // Cached source geometry stays untouched. Protect the grip in final rig units, not source units.
  content.traverse(mesh=>{if(!mesh.isMesh)return;const transform=mesh.matrixWorld.clone(),inverse=transform.clone().invert(),g=mesh.geometry.clone(),a=g.attributes.position,v=new THREE.Vector3();let lo=Infinity,hi=-Infinity;const head=new Uint8Array(a.count);
    for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i).applyMatrix4(transform);lo=Math.min(lo,v.y);hi=Math.max(hi,v.y);head[i]=v.y>.20?1:0;shapePresence(v,presence);v.applyMatrix4(inverse);a.setXYZ(i,v.x,v.y,v.z);}
    g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();mesh.geometry=g;mesh.userData.gripGeometryOwned=true;mesh.userData.elementSurface=lo>.20||(lo+hi)*.5>.45;
    if(profile.kind==='staff'&&g.attributes.uv){const uv=g.attributes.uv,indices=g.index,triangles=[];for(let i=0;i<(indices?.count||a.count);i+=3){const ids=[0,1,2].map(k=>indices?indices.getX(i+k):i+k);if(ids.reduce((n,j)=>n+head[j],0)<2)continue;for(const j of ids)triangles.push(uv.getX(j),uv.getY(j));}mesh.userData.elementUvTriangles=triangles;}
  });
  const grip=new THREE.Group();grip.name='WeaponPalmGrip';grip.userData._weap=true;
  grip.userData.gripProfile={name,...profile};grip.userData.presence=presence;grip.position.fromArray(palm.right);grip.rotation.z=Math.PI/2;
  grip.add(geometry);
  if(profile.kind==='bow'){
    content.traverse(o=>{if(o.name==='White')o.visible=false;});
    const stringHalf=presence.start+(profile.stringHalf-presence.start)*presence.grow;
    const string=new THREE.Line(new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(profile.stringX,-stringHalf,0),new THREE.Vector3(profile.stringX,0,0),new THREE.Vector3(profile.stringX,stringHalf,0)
    ]),new THREE.LineBasicMaterial({color:'#e8dcc1'}));
    string.name='BowString';string.userData._weap=true;string.userData.signaturePart=true;grip.add(string);
  }
  rig.bone.add(grip);if(rig.stock)rig.stock.visible=false;
  actor._weap=grip;actor._weapGrip=null;actor.fit={name,anatomical:true};
  return {name,anatomical:true,length:profile.length,body};
}

// Bone rotations are sampled from animation afresh, then this layer is applied once.
export function restoreGripPose(A){
  if(A.gripPoseApplied)for(const [bone,q] of A.gripPoseBase||[])bone.quaternion.copy(q);
  A.gripPoseApplied=false;
}
export function captureGripPose(root,A){
  if(A.gripPoseRoot!==root){
    A.gripPoseRoot=root;A.gripPoseBase=[];
    for(const part of ['Shoulder','UpperArm','LowerArm','Fist','Fist1','Fist2'])for(const side of ['L','R']){
      const bone=root.getObjectByName(part+side);if(bone)A.gripPoseBase.push([bone,bone.quaternion.clone()]);
    }
  }
  for(const [bone,q] of A.gripPoseBase)q.copy(bone.quaternion);
  A.gripPoseApplied=true;
}
export function armTo(root,side,target,hint,wristQ,weight){
  const upper=root.getObjectByName('UpperArm'+side),lower=root.getObjectByName('LowerArm'+side),wrist=root.getObjectByName('Fist'+side);
  if(!upper||!lower||!wrist)return;
  root.updateMatrixWorld(true);
  const pos=b=>b.getWorldPosition(new THREE.Vector3()),s=pos(upper),e=pos(lower),w=pos(wrist);
  const l1=s.distanceTo(e),l2=e.distanceTo(w),delta=target.clone().sub(s),dist=THREE.MathUtils.clamp(delta.length(),Math.abs(l1-l2)+.001,(l1+l2)*.995),dir=delta.normalize();
  const along=(l1*l1+dist*dist-l2*l2)/(2*dist),bend=hint.clone().sub(s);bend.addScaledVector(dir,-bend.dot(dir)).normalize();
  const elbow=s.clone().addScaledVector(dir,along).addScaledVector(bend,Math.sqrt(Math.max(0,l1*l1-along*along)));
  for(const [bone,to] of [[upper,elbow],[lower,target]]){
    const q=bone.getWorldQuaternion(new THREE.Quaternion()),axis=new THREE.Vector3(0,1,0).applyQuaternion(q);
    const desired=new THREE.Quaternion().setFromUnitVectors(axis,to.clone().sub(pos(bone)).normalize()).multiply(q);
    desired.premultiply(bone.parent.getWorldQuaternion(new THREE.Quaternion()).invert());bone.quaternion.slerp(desired,weight);bone.updateMatrixWorld(true);
  }
  if(wristQ){const q=wristQ.clone().premultiply(wrist.parent.getWorldQuaternion(new THREE.Quaternion()).invert());wrist.quaternion.slerp(q,weight);}
  root.updateMatrixWorld(true);
}
export function poseWeaponGrip(p,root,A,body,dt){
  const grip=root.getObjectByName('WeaponPalmGrip'),profile=grip?.userData.gripProfile;
  if(!profile){
   const gun=root.getObjectByName('PirateFlintlock');
   if(gun&&!p.dead){
    const frame=new THREE.Quaternion().setFromEuler(new THREE.Euler(.16,-Math.PI/2,0,'YXZ'));
    setHold(root,gun,body,new THREE.Vector3(-.54,1.31,.57),frame,null);
    const saber=root.getObjectByName('PirateSaber');
    if(saber)holdSaber(root,saber)
   }
   return
  }
  const thrown=!!(p.throwHideT>0&&p.throwHideArche===p.weapon?.arche);
  grip.visible=!thrown;
  const bow=profile.kind==='bow',cross=profile.kind==='crossbow';
  if(thrown||p.dead)return;
  A.inkBody=body;
  if(!thrown&&!p.dead&&(bow||cross||profile.name==='Scythe')){
    if(profile.name==='Scythe')reapHold(root,grip,body);
    else{
     const charge=Math.max(0,Math.min(1,p.chargeAmt||0));
     aimBow(root,grip,body,cross?1:charge,charge*.05,cross||charge>.03)
    }
    return
  }
  // Always start from the same carry pose. Action layers blend over this
  // frame, including the first and last samples of a skill.
  carry(root,grip,body)
}
// All distances are rig metres. Cache the authored geometry in its own joint space.
// Never include a spell trail, nocked projectile or moving string in the rigid hull.
const fits=new WeakMap(),up=new THREE.Vector3(0,1,0);
function bounds(group){
 let box=fits.get(group);
 if(!box){
  group.updateWorldMatrix(true,true);
  box=new THREE.Box3();
  const inv=group.matrixWorld.clone().invert(),m=new THREE.Matrix4(),p=new THREE.Vector3();
  group.traverse(o=>{
   if(!o.isMesh||o.userData.weaponGlowAura||o.parent.name==='NockedArrow'||o.parent.name==='CrossbowBolt')return;
   const a=o.geometry.attributes.position;m.multiplyMatrices(inv,o.matrixWorld);
   for(let i=0;i<a.count;i++)box.expandByPoint(p.fromBufferAttribute(a,i).applyMatrix4(m))
  });
  fits.set(group,box)
 }
 return box
}
// The base head group follows the animated head. A change of hat, tier or
// body creates a new group, so its dimensions can never leak into another look.
function headSize(root){
 const hat=root.getObjectByName('Head')?.children.find(o=>o.userData.classLookBone==='Head');
 if(!hat)return .52;
 const box=bounds(hat);
 return Math.max(.49,Math.min(1.05,Math.max(-box.min.x,box.max.z)*hat.scale.x))
}
function carry(root,grip,body){
 const p=grip.userData.gripProfile,heavy=p.support>0,size=bounds(grip);
 const tall=size.max.y>1.35,staff=p.kind==='staff'&&tall;
 const brim=headSize(root),spread=Math.max(.18,brim+size.max.x-.55);
 const point=heavy?new THREE.Vector3(-.18,1.43,.73):new THREE.Vector3(staff?-.76:-.64,1.40,.64);
 const pitch=heavy?.24:staff?.04:.23;
 const roll=heavy?-1.20:staff?Math.min(.55,spread*.72):.26;
 const frame=new THREE.Quaternion().setFromEuler(new THREE.Euler(pitch,0,roll,'ZXY'));
 setHold(root,grip,body,point,frame,heavy?new THREE.Vector3(p.supportX||0,p.support,0):null)
}
// A palm is free to roll around a round handle. Turn the knuckles out from
// the forearm without rotating the blade, sliding the grip or scaling a limb.
function fitFrame(root,grip,point,frame,support){
 const profile=grip.userData.gripProfile,kind=profile?.kind;
 const range=kind==='bow'||kind==='crossbow'||!profile;
 const local=name=>root.worldToLocal(root.getObjectByName(name).getWorldPosition(new THREE.Vector3()));
 const head=local('Head'),chest=local('Torso');
 const dip=THREE.MathUtils.clamp(chest.y-1.54,-.38,.12);
 const lean=THREE.MathUtils.clamp(head.z-.08,0,.43);
 if(!range){
  const size=bounds(grip),shaft=up.clone().applyQuaternion(frame);
  const base=shaft.clone();
  const width=headSize(root),staff=kind==='staff'&&size.max.y>1.2;
  // Long tools carried down at one's side need room on BOTH ends.
  point.y=Math.max(point.y,support?1.53:1.42)+dip*.78;
  point.z=Math.max(point.z,support?.76:.72)+lean*.70;
  const shoulder=local('UpperArmR');
  if(!support)point.x=Math.max(point.x,shoulder.x-.61);
  const reach=Math.max(.5,Math.min(size.max.y,head.y+.36-point.y));
  const radius=width+Math.min(.27,size.max.x)+.07;
  if(staff){
   point.x=Math.min(point.x,-.62);
   shaft.x=Math.min(shaft.x,-.41);
  }

  const tail=-size.min.y;
  if(shaft.y>0&&point.y+size.max.y*shaft.y>head.y-.14){
   const x=point.x+reach*shaft.x-head.x;
   const depth=Math.sqrt(Math.max(0,radius*radius-x*x));
   shaft.z=Math.max(shaft.z,Math.min(.75,(depth+head.z-point.z)/reach))
  }
  if(staff){
   shaft.z=Math.min(.17,shaft.z);
  }else if(profile.name!=='Scythe'){
   const wide=profile.name.startsWith('Hammer')||profile.name.startsWith('Axe');
   if(support)point.x=THREE.MathUtils.clamp(point.x,-.29,.06);
   if(wide||kind==='heavy'){
    point.z+=.07;
    shaft.x-=.50*THREE.MathUtils.smoothstep(width,.71,.85)*THREE.MathUtils.smoothstep(-point.x,.34,.59);
    // Carry the broad end around the head, not through the far shoulder.
    shaft.x+=.45*THREE.MathUtils.smoothstep(-shaft.y,.05,.55);
   }
   if(tail>.20||wide||kind==='heavy'){
    // Ease the arc forward past a pauldron, then limit how far the
    // pommel can rotate back toward the chest on the follow-through.
    const forwardLimit=(wide||kind==='heavy') ? .49 : .62;
    const z=THREE.MathUtils.clamp(shaft.z,.14,Math.min(forwardLimit,(point.z-.48)/tail));
    const planar=Math.hypot(shaft.x,shaft.y);
    if(planar<.15)shaft.y+=.15-planar;
    shaft.z=z*Math.hypot(shaft.x,shaft.y)/Math.sqrt(1-z*z);
   }
  }
  const pole=profile.kind==='pole';
  if(pole){
   // Keep the back end of a pole away from the belt during a lunge,
   // and clear the face when turning the spear down for a dive.
   if(profile.name==='Scythe')shaft.x+=.52*THREE.MathUtils.smoothstep(width,.64,.85);
   const planar=Math.hypot(shaft.x,shaft.y);
   shaft.z=Math.min(.40*planar,shaft.z);
   if(shaft.y<0){shaft.x+=Math.min(.58,-shaft.y);shaft.z*=Math.max(.05,1+shaft.y)}
   point.z+=.065
  }
  shaft.normalize();
  frame.premultiply(new THREE.Quaternion().setFromUnitVectors(base,shaft));
 }
 else{
  point.y+=dip;
  point.z+=lean*.69;
  if(kind==='crossbow')point.y-=.015+lean*.60;
  if(kind==='bow')point.x-=lean*.25;
  if(!profile){point.x=Math.min(-.66,point.x);point.z=Math.max(.76,point.z)}
 }
 // Local X already points along the line of fire on ranged weapons.
 let rightRoll=0,leftRoll=0;
 if(kind==='bow'){rightRoll=-.58;leftRoll=2.68}
 else if(kind==='crossbow'){rightRoll=-.46;leftRoll=2.97}
 else if(!profile)rightRoll=.45;
 else if(profile.name==='Scythe'){rightRoll=.38;leftRoll=2.65}
 else{
  const forward=new THREE.Vector3(0,0,1).applyQuaternion(frame.clone().invert());
  const roll=Math.atan2(forward.x,Math.max(.04,forward.z));
  const axis=up.clone().applyQuaternion(frame);
  const sweep=THREE.MathUtils.smoothstep(axis.x,.1,.58);
  const broad=profile.name.startsWith('Axe')||profile.name.startsWith('Hammer');
  const chop=!broad&&!support?THREE.MathUtils.smoothstep(-axis.y,.35,.77):0;
  if(!support&&!broad)point.z+=.065*sweep;
  rightRoll=1.60-roll+(broad?.91:kind==='heavy'?1.05:0)*sweep-1.52*chop;
  leftRoll=1.60+roll
 }
 grip.rotation.set(0,rightRoll,Math.PI/2,'ZYX');
 return leftRoll
}

// A weapon target describes the grip, not the wrist. Solve in the character's
// coordinate system, including the palm-to-socket offset on every body.
export function setHold(root,grip,body,point,frame,support){
 const v=(...a)=>new THREE.Vector3(...a),q=()=>new THREE.Quaternion();
 const get=n=>root.getObjectByName(n),R=get('FistR'),L=get('FistL'),f=get('Fist1L');
 if(!R||!L||!f)return;
 get('Fist1R')?.quaternion.identity();if(support)f.quaternion.identity();
 root.updateMatrixWorld(true);
 const roll=fitFrame(root,grip,point,frame,support);grip.updateMatrixWorld(true);
 const world=o=>o.getWorldPosition(v()),quat=o=>o.getWorldQuaternion(q());
 const desired=quat(root).multiply(frame),delta=desired.clone().multiply(quat(grip).invert());
 const wristQ=delta.clone().multiply(quat(R)),offset=world(grip).sub(world(R)).applyQuaternion(delta);
 const target=root.localToWorld(point).sub(offset),hint=root.localToWorld(v(-.88,1.19,.08));
 const orient=desired.clone().multiply(q().setFromAxisAngle(up,roll)).multiply(q().setFromAxisAngle(v(0,0,1),Math.PI/2));
 const palm=v(...(PALMS[body]||PALMS.Warrior).left).add(f.position).multiply(L.getWorldScale(v())).applyQuaternion(orient);
 const upper=get('UpperArmL'),lower=get('LowerArmL');
 let other;
 for(let i=0;i<5;i++){
  armTo(root,'R',target,hint,wristQ,1);
  if(!support)return;
  other=grip.localToWorld(support.clone()).sub(palm);
  const a=world(upper),b=world(lower),reach=(a.distanceTo(b)+b.distanceTo(world(L)))*.979;
  const vec=other.clone().sub(a);if(vec.length()<=reach)break;
  target.add(a.add(vec.setLength(reach)).sub(other))
 }
 armTo(root,'L',other,root.localToWorld(v(.87,1.26,.03)),orient,1);
 root.updateMatrixWorld(true);
 grip.userData.supportError=world(L).distanceTo(other)/root.getWorldScale(v()).x
}
// The saber is anchored to Fist1L, not the right-hand weapon socket.
export function holdSaber(root,saber,weight=0,axis,point){
 const v=(...a)=>new THREE.Vector3(...a),q=()=>new THREE.Quaternion();
 const palm=v(.62,1.38,.59),dir=v(.40,.72,.56).normalize();
 if(weight){palm.lerp(point,weight);dir.lerp(axis,weight).normalize()}
 palm.x=Math.max(.41,palm.x);palm.z=Math.max(.60,palm.z);
 dir.z=Math.max(.32,dir.z);dir.normalize();
 const hand=root.getObjectByName('FistL');
 saber.rotation.set(0,-1.52,-Math.PI/2,'ZYX');
 root.getObjectByName('Fist1L')?.quaternion.identity();root.updateMatrixWorld(true);
 const rotation=root.getWorldQuaternion(q()).multiply(q().setFromUnitVectors(up,dir)).multiply(saber.getWorldQuaternion(q()).invert());
 const offset=saber.getWorldPosition(v()).sub(hand.getWorldPosition(v())).applyQuaternion(rotation);
 armTo(root,'L',root.localToWorld(palm).sub(offset),root.localToWorld(v(.88,1.23,.06)),rotation.multiply(hand.getWorldQuaternion(q())),1)
}
const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
export function aimBow(root,grip,body,draw,lift=0,nocked=true){
 const v=(...a)=>new THREE.Vector3(...a),profile=grip.userData.gripProfile;
 const cross=profile.kind==='crossbow',load=Math.max(0,Math.min(1,draw));
 const pitch=cross?.025+lift:-.05+lift*.4,co=Math.cos(pitch),si=Math.sin(pitch);
 const frame=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(v(0,si,co),v(0,co,-si),v(-1,0,0)));
 if(!cross)frame.premultiply(new THREE.Quaternion().setFromAxisAngle(v(0,0,1),.74));
 const x=cross?.35-.38*load:profile.stringX-.14*load;
 const str=grip.getObjectByName(cross?'CrossbowString':'BowString');
 if(str){const a=str.geometry.attributes.position;a.setX(1,x);if(!cross)a.setY(1,.208);a.needsUpdate=true;str.frustumCulled=false}
 const arrow=grip.getObjectByName(cross?'CrossbowBolt':'NockedArrow');
 if(arrow){arrow.visible=nocked;if(!cross)arrow.position.set(x,.208,0)}
 const center=cross?v(-.12,1.57,.86):v(-.32-.045*load,1.64+.06*load+lift*.24,.91+.045*load);
 setHold(root,grip,body,center,frame,cross?v(...profile.supportPoint):v(x,.208,0))
}
export function scytheFrame(tilt=.04,angle=.38){
 return new THREE.Quaternion().setFromEuler(new THREE.Euler(tilt,-1.08,-angle,'ZXY'))
}
// Keep the centerline outside the head and chest. Work in rig space so this
// also applies to scaled previews, peers, and the inventory mirror.
export function safeSwing(root,grip,body,point,axis,weight,support){
 const V=THREE.Vector3,profile=grip.userData.gripProfile;
 const inv=root.matrixWorld.clone().invert();
 const start=grip.getWorldPosition(new V()).applyMatrix4(inv);
 const initial=root.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(grip.getWorldQuaternion(new THREE.Quaternion()));
 axis.normalize();
 const end=new THREE.Quaternion().setFromUnitVectors(new V(0,1,0),axis);
 const frame=initial.slerp(end,weight),pos=start.lerp(point,weight);
 setHold(root,grip,body,pos,frame,support?new V(profile.supportX||0,profile.support||.26,0):null)
}
export function reapHold(root,grip,body,id='',phase=0){
 const q=Math.max(0,Math.min(1,phase)),attack=ease(q/.24),rest=1-ease((q-.68)/.32),power=attack*rest;
 const sweep=(ease((q-.14)/.48)*2-1)*power;
 let angle=.38,tilt=.04,x=-.24,y=1.25,z=.52;
 switch(id){
 case 'x_reap':angle+=1.14*sweep;x+=.23*sweep;y+=.19*power;break;
 case 'x_cleave':angle+=.92*sweep;tilt+=.32*power;z+=.18*power;break;
 case 'x_step':angle-=.83*power;y-=.23*power;x-=.16*power;break;
 case 'x_wraith':angle-=.42*power;y+=.33*power;break;
 case 'x_pull':case 'x_bind':tilt+=.42*power;z+=.22*(1-ease((q-.3)/.35))*power;angle+=.49*power;break;
 case 'x_siphon':angle+=.99*sweep;y+=.23*power;break;
 case 'x_vortex':angle+=.57*Math.sin(q*6.283)*power;y+=.25*power;break;
 case 'throw':angle+=.65*sweep;tilt+=.57*power;z+=.19*power;break;
 default:angle+=.3*sweep;y+=.14*power
 }
 const frame=scytheFrame(tilt,angle);
 setHold(root,grip,body,new THREE.Vector3(x,y,z),frame,new THREE.Vector3(0,.32,0))
}
