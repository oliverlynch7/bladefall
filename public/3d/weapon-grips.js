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
    setHold(root,gun,body,new THREE.Vector3(-.43,1.23,.47),frame,null)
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
  const heavy=profile.support>0,staff=profile.kind==='staff',hammer=profile.name.startsWith('Hammer');
  const point=new THREE.Vector3(heavy?-.17:-.47,heavy?1.22:1.09,heavy?.48:.40);
  const frame=new THREE.Quaternion().setFromEuler(new THREE.Euler(hammer?.68:staff?.18:.36,0,heavy?-.62:.13,'ZXY'));
  setHold(root,grip,body,point,frame,heavy?new THREE.Vector3(profile.supportX||0,profile.support,0):null)
}
// A weapon target describes the grip, not the wrist. Solve in the character's
// coordinate system, including the palm-to-socket offset on every body.
export function setHold(root,grip,body,point,frame,support){
 const v=(...a)=>new THREE.Vector3(...a),q=()=>new THREE.Quaternion();
 const get=n=>root.getObjectByName(n),R=get('FistR'),L=get('FistL'),f=get('Fist1L');
 if(!R||!L||!f)return;
 get('Fist1R')?.quaternion.identity();if(support)f.quaternion.identity();
 root.updateMatrixWorld(true);
 const world=o=>o.getWorldPosition(v()),quat=o=>o.getWorldQuaternion(q());
 const desired=quat(root).multiply(frame),delta=desired.clone().multiply(quat(grip).invert());
 const wristQ=delta.clone().multiply(quat(R)),offset=world(grip).sub(world(R)).applyQuaternion(delta);
 const target=root.localToWorld(point).sub(offset),hint=root.localToWorld(v(-.88,1.19,.08));
 const orient=desired.clone().multiply(q().setFromAxisAngle(v(0,0,1),grip.userData.gripProfile?.kind==='crossbow'?-Math.PI/2:Math.PI/2));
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
const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
export function aimBow(root,grip,body,draw,lift=0,nocked=true){
 const v=(...a)=>new THREE.Vector3(...a),profile=grip.userData.gripProfile;
 const cross=profile.kind==='crossbow',load=Math.max(0,Math.min(1,draw));
 const pitch=.045+lift,co=Math.cos(pitch),si=Math.sin(pitch);
 const frame=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(v(0,si,co),v(0,co,-si),v(-1,0,0)));
 const x=cross?.35-.38*load:profile.stringX-.21*load;
 const str=grip.getObjectByName(cross?'CrossbowString':'BowString');
 if(str){const a=str.geometry.attributes.position;a.setX(1,x);a.needsUpdate=true;str.frustumCulled=false}
 const arrow=grip.getObjectByName(cross?'CrossbowBolt':'NockedArrow');
 if(arrow){arrow.visible=nocked;if(!cross)arrow.position.set(x,.012,0)}
 const center=cross?v(-.10,1.33,.475):v(-.10-.045*load,1.46+.15*load+lift*.32,.62+.105*load);
 setHold(root,grip,body,center,frame,cross?v(...profile.supportPoint):v(x,0,0))
}
export function scytheFrame(tilt=.04,angle=.38){
 return new THREE.Quaternion().setFromEuler(new THREE.Euler(tilt,-1.08,-angle,'ZXY'))
}
// Keep the centerline outside the head and chest. Work in rig space so this
// also applies to scaled previews, peers, and the inventory mirror.
export function safeSwing(root,grip,body,point,axis,weight,support){
 const V=THREE.Vector3,profile=grip.userData.gripProfile;
 const inv=root.matrixWorld.clone().invert(),at=n=>root.getObjectByName(n).getWorldPosition(new V()).applyMatrix4(inv);
 const start=grip.getWorldPosition(new V()).applyMatrix4(inv);
 const initial=root.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(grip.getWorldQuaternion(new THREE.Quaternion()));
 axis.normalize();
 const end=new THREE.Quaternion().setFromUnitVectors(new V(0,1,0),axis);
 const frame=initial.slerp(end,weight),shaft=new V(0,1,0).applyQuaternion(frame);
 const pos=start.lerp(point,weight);
 const long=profile.kind==='staff'||profile.kind==='pole';
 const rear=long?.58:.18,front=long?1.4:Math.min(1.36,profile.length);
 for(const [center,radius] of [[at('Torso'),.35],[at('Head'),.39]]){
  const along=THREE.MathUtils.clamp(center.clone().sub(pos).dot(shaft),-rear,front);
  const near=pos.clone().addScaledVector(shaft,along).sub(center);
  const gap=radius*radius-near.x*near.x-near.y*near.y;
  if(gap>0&&near.z<Math.sqrt(gap)&&near.z>-.55)pos.z+=Math.sqrt(gap)-near.z
 }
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
