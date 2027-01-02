import * as T from './three.module.js';
import {mergeGeometries} from './jsm/utils/BufferGeometryUtils.js';
import {makeCharacter} from './npc-character.js?v=2463';
import {persona} from './npc-personas.js?v=2458';

// One draw per rigid cluster. Keep scripted performers and GPU allocations
// local to the lifetime of the district, even if loadArea reuses the game.
export const clamp=t=>Math.min(1,Math.max(0,t));
export function trail(points,distance){
 for(let i=1;i<points.length;i++){
  const [x,y,z]=points[i-1],[u,v,w]=points[i],n=Math.hypot(u-x,v-y,w-z);
  if(n&&distance<n){
   const t=clamp(distance/n);
   return {x:x+t*(u-x),y:y+t*(v-y),z:z+t*(w-z),yaw:Math.atan2(u-x,w-z),moving:t>0};
  }
  distance-=n;
 }
 const [x,y,z,yaw=0]=points.at(-1);return {x,y,z,yaw,moving:false,done:true};
}
export function district(scene,name){
 const root=new T.Group(),actors=new Map(),owned=[];
 root.name=name;scene.add(root);
 const ink=new T.MeshLambertMaterial({vertexColors:true});
 function mesh(build,x=0,y=0,z=0,parent=root){
  const parts=[];
  function shape(geo,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
   if(geo.index){const t=geo.toNonIndexed();geo.dispose();geo=t}
   geo.deleteAttribute('uv');
   const colors=new Float32Array(geo.attributes.position.count*3),color=new T.Color(c);
   for(let i=0;i<colors.length;i+=3)color.toArray(colors,i);
   geo.setAttribute('color',new T.BufferAttribute(colors,3));
   geo.scale(w,h,d);geo.rotateX(rx);geo.rotateZ(rz);geo.rotateY(ry);geo.translate(x,y,z);parts.push(geo);
  }
  const box=(...a)=>shape(new T.BoxGeometry(),...a);
  const gem=(...a)=>shape(new T.DodecahedronGeometry(.5,0),...a);
  const drum=(...a)=>shape(new T.CylinderGeometry(.5,.5,1,12),...a);
  function rail(c,a,b,r){
   const u=new T.Vector3(...a),v=new T.Vector3(...b),l=u.distanceTo(v),mid=u.clone().lerp(v,.5);
   if(!l)return;
   const geo=new T.CylinderGeometry(r,r,l,7);
   geo.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.sub(u).normalize()));
   shape(geo,c,mid.x,mid.y,mid.z,1,1,1);
  }
  build({box,gem,drum,rail});
  const geo=mergeGeometries(parts,false);
  for(const a of parts)a.dispose();
  owned.push(geo);
  const m=new T.Mesh(geo,ink);m.position.set(x,y,z);m.receiveShadow=true;parent.add(m);return m;
 }
 function person(key,id,p,dt,pose={},costume={}){
  let actor=actors.get(key);
  const reduce=!!window.__BF3?.meta?.reduceMotion,player=window.__BF3?.G?.p;
  // A ranged kill may put the player at the far end of the hall.
  const focus=p?.onCamera?window.__BF3?.G?.eye:player;
  if(!p||focus&&Math.hypot(p.x-focus.x,p.z-focus.z)>940){if(actor)actor.root.visible=false;return}
  if(!actor){
   actor=makeCharacter(id,false,{...persona(id),...costume});
   const small=id.startsWith('town');
   actor.root.scale.setScalar((small?43:61)*actor.profile.height/actor.nativeH);
   if(small)actor.joints.Head.scale.multiplyScalar(1.12);
   actors.set(key,actor);root.add(actor.root);actor.root.name=name+'-'+key;
  }
  const obj=actor.root;
  obj.visible=true;obj.position.set(p.x,p.y+1,p.z);
  const yaw=p.yaw||0,delta=yaw-obj.rotation.y;
  obj.rotation.y=actor.shown?obj.rotation.y+Math.atan2(Math.sin(delta),Math.cos(delta))*Math.min(1,dt*10):yaw;
  actor.shown=true;actor.tick(dt,{reduce,moving:!!p.moving,...pose});return actor;
 }
 function dispose(){for(const a of actors.values())a.dispose();root.removeFromParent();for(const g of owned)g.dispose();ink.dispose()}
 return {mesh,person,root,dispose};
}
