import * as T from './three.module.js';
import {armTo,PALMS,setHold,scytheFrame} from './weapon-grips.js?v=2408c';
export function restoreReaperPose(a){for(const [b,q,p]of a.reaperBones||[]){b.quaternion.copy(q);b.position.copy(p);}a.reaperBones=[];}
export function applyReaperPose(p,root,a,body,dt,override){
 if(a.local)window.HERO3D.reaperCombo=null;
 const api=window.BFReaperCombo,hit=p.swingCombo|0,grip=root.getObjectByName('WeaponPalmGrip'),profile=grip?.userData.gripProfile;
 const blocked=!api||p.weapon?.art!=='scythe'||!profile||hit<0||hit>2||p.dead||p.downed||p.dodgeTimer>0||p.combatPose?.remaining>0||p.throwHideT>0||p.chargeAmt>.04||p.dragonRide||p.sitting||p.emote?.t<4;
 if(blocked){api?.clear(p.peerId||'local');a.reaperAttack=null;return null;}
 let state=a.reaperAttack;
 if(override==null){
  if(p.atkTimer>0&&a.reaperLastSerial!==p.swingId){a.reaperLastSerial=p.swingId;state=a.reaperAttack={serial:p.swingId,hit,elapsed:Math.max(0,api.active[hit]-p.atkTimer)};}
  if(!state)return null;if(p.atkTimer>0)state.elapsed=Math.max(state.elapsed,api.active[state.hit]-p.atkTimer);else state.elapsed+=Math.max(0,dt||0);if(state.elapsed>=api.durations[state.hit]){a.reaperAttack=null;return null;}
 }
 const s=api.sample(override==null?state.hit:hit,override==null?state.elapsed/api.durations[state.hit]:override),weight=s.weight;
 if(weight<=0)return s;
 a.reaperBones??=[];const saved=new Set(),save=b=>{if(b&&!saved.has(b)){saved.add(b);a.reaperBones.push([b,b.quaternion.clone(),b.position.clone()]);}return b;},bone=n=>root.getObjectByName(n);
 // Turn the complete visual rig, not the gameplay root or just the shoulders.
 // This node also carries the skin, so feet, armor and weapon share the pivot.
 const armature=hit===2?save(bone('CharacterArmature')):null;
 if(armature)armature.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),s.spin));
 const hint=v=>{const c=Math.cos(s.spin),sn=Math.sin(s.spin);return root.localToWorld(new T.Vector3(v[0]*c+v[2]*sn,v[1],v[2]*c-v[0]*sn));};
 for(const part of ['Torso','Head']){const b=save(bone(part)),angles=part==='Torso'?s.torso:s.head;if(b){b.rotateX(angles[0]*weight);b.rotateY(angles[1]*weight);b.rotateZ(angles[2]*weight);}}
 for(const part of ['Shoulder','UpperArm','LowerArm','Fist','Fist1','Fist2'])for(const side of ['L','R'])save(bone(part+side));
 const right=bone('FistR'),left=bone('FistL'),fingersR=bone('Fist1R'),fingersL=bone('Fist1L');if(!right||!left)return null;
 fingersR?.quaternion.identity();fingersL?.quaternion.identity();root.updateMatrixWorld(true);
 const frame=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3(...s.x),new T.Vector3(...s.axis),new T.Vector3(...s.z)));
 // Interpolate the complete tool frame. Blending isolated wrist bones can
 // roll the blade backwards during recovery, particularly after the spin.
 const pickup=T.MathUtils.smoothstep(s.q,0,.19);
 const blend=pickup*weight;
 const hold=scytheFrame().slerp(frame,blend);
 const center=new T.Vector3(-.24,1.25,.52).lerp(new T.Vector3(...s.grip),blend);
 setHold(root,grip,body,center,hold,new T.Vector3(profile.supportX||0,profile.support,0));
 s.actualGrip=root.worldToLocal(grip.getWorldPosition(new T.Vector3())).toArray();s.gripAdjustment=new T.Vector3(...s.actualGrip).distanceTo(new T.Vector3(...s.grip));
 api.publish(p.peerId||'local',s.hit,s.actualGrip.map((v,i)=>v-s.grip[i]),{x:p.x||0,y:p.y||0,z:p.z||0,yaw:p.yaw||0});
 s.supportError=grip.userData.supportError||0;
 if(a.local)window.HERO3D.reaperCombo={hit:s.hit,phase:s.q,supportError:s.supportError,recovery:s.q>.73};return s;
}
