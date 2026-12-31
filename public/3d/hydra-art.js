import {hydraAttackPose} from './hydra-attack-motion.js?v=2339';
import * as T from './three.module.js';
// Smooth live centre lines follow combat targets. Each neck is one reusable surface.
export function createHydra(parent){
 const root=new T.Group();root.name='Hydra articulated body';parent.add(root);const geos=new Set(),mats=[],necks=[];
 const mat=c=>{const m=new T.MeshStandardMaterial({color:c,roughness:.75,metalness:c==='#829997'?.6:0,flatShading:false});mats.push(m);return m;};
 const skin=mat('#346a6c'),belly=mat('#91b1a2'),ridge=mat('#193e4a'),iron=mat('#829997'),eye=mat('#e3ca76'),tooth=mat('#d9d2aa'),scale=mat('#497d79'),shadow=mat('#102d36');
 eye.emissive=new T.Color('#9d7836');eye.emissiveIntensity=.45;
 const make=(g,m,p=root)=>{geos.add(g);const o=new T.Mesh(g,m);p.add(o);return o;};
 const ell=(x,y,z,a,b,c,m,p=root)=>{const o=make(new T.SphereGeometry(1,16,10),m,p);o.position.set(x,y,z);o.scale.set(a,b,c);return o;};
 ell(0,-50,-940,360,220,540,skin);for(let i=0;i<8;i++){const fin=make(new T.ConeGeometry(45,140,4),ridge);fin.position.set(0,110-i*9,-650-i*95);fin.rotation.x=-.35;}
 for(const side of [-1,1])for(let j=0;j<5;j++){const plate=ell(side*(250-j*19),60-j*9,-1150+j*145,92,24,125,scale);plate.rotation.z=side*.27;}
 const low=window.__BF3?.meta?.quality==='low',rings=low?19:32,sides=low?12:20;
 const neckMat=mat('#ffffff');neckMat.vertexColors=true;neckMat.side=T.DoubleSide;
 function surface(profile,m,p){
  const g=new T.BufferGeometry(),pos=[],index=[];
  for(let j=0;j<profile.length;j++){
   const [z,y,w,h]=profile[j];
   for(let k=0;k<sides;k++){
    const a=k*2*Math.PI/sides;
    pos.push(w*Math.cos(a),y+h*Math.sin(a),z);
    const n=j*sides+k,b=j*sides+(k+1)%sides;
    if(j)index.push(n-sides,b-sides,b,n-sides,b,n)
   }
  }
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(index);g.computeVertexNormals();return make(g,m,p)
 }
 function spine(p){
  const o=surface(Array.from({length:rings+1},(_,i)=>[i,0,1,1]),neckMat,p),g=o.geometry;
  const colors=[];
  for(let j=0;j<=rings;j++)for(let k=0;k<sides;k++){
   const side=Math.sin(k*2*Math.PI/sides);
   const c=skin.color.clone().lerp(belly.color,T.MathUtils.smoothstep(-side,.24,.83)).lerp(ridge.color,Math.max(0,side)*.51);
   const rows=j/rings*29,crest=Math.max(0,side);
   c.lerp(scale.color,crest*.64*(.5+.5*Math.cos(rows+Math.sin(k*2.4))));
   c.multiplyScalar(.942+.128*Math.cos(rows*2.6+.8*Math.sin(k*2.41)));colors.push(c.r,c.g,c.b)
  }
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));o.frustumCulled=false;
  const X=new T.Vector3(),Y=X.clone(),Z=X.clone(),a=g.attributes.position,n=g.attributes.normal;
  a.setUsage(T.DynamicDrawUsage);n.setUsage(T.DynamicDrawUsage);
  return (x,y,z,i,t,open)=>{
   const amp=184+i*13;
   for(let j=0;j<=rings;j++){
    const u=j/rings,wave=Math.sin(Math.PI*u),theta=t*1.7+i*2.2;
    const dx=wave*Math.sin(theta+u*3)*29;
    const r=66-24*u+6*Math.cos(2*Math.PI*u)+open*12*Math.exp(-((u-.879)**2)*110);
    Z.set(x+29*(Math.PI*Math.cos(Math.PI*u)*Math.sin(theta+u*3)+3*wave*Math.cos(theta+u*3)),y-20+Math.PI*amp*Math.cos(u*Math.PI),z+850).normalize();
    X.set(Z.z,0,-Z.x);if(X.lengthSq()<.001)X.set(1,0,0);X.normalize();Y.crossVectors(Z,X);
    for(let k=0;k<sides;k++){
     const angle=k*Math.PI*2/sides,c=Math.cos(angle),b=Math.sin(angle),ix=j*sides+k;
     const nx=c*X.x+b*Y.x,ny=b*Y.y,nz=c*X.z+b*Y.z;
     const dorsal=1+wave*Math.max(0,b)**16*(.21+.16*Math.cos(9*Math.PI*u));
     n.setXYZ(ix,nx,ny,nz);a.setXYZ(ix,x*u+dx+r*nx*dorsal,20+(y-20)*u+wave*amp+r*ny*dorsal,-850+(z+850)*u+r*nz*dorsal)
    }
   }
   a.needsUpdate=n.needsUpdate=true
  }
 }
 // Rigid details move together. Bake the colour into vertices instead of a draw per tooth.
 function fuse(group){
  const positions=[],normals=[],colors=[],idx=[];
  for(const o of [...group.children]){
   if(!o.isMesh||o.material===eye)continue;
   o.updateMatrix();const g=o.geometry.clone().applyMatrix4(o.matrix),a=g.attributes,offset=positions.length/3;
   for(let j=0;j<a.position.count;j++){
    positions.push(a.position.getX(j),a.position.getY(j),a.position.getZ(j));
    const ny=a.normal.getY(j),z=a.position.getZ(j),x=a.position.getX(j);
    normals.push(a.normal.getX(j),ny,a.normal.getZ(j));
    const tint=o.material.color.clone();
    if(o.material===skin||o.material===scale){
     tint.lerp(ridge.color,.35*(.5+.5*Math.sin(.182*z+.069*x))).lerp(belly.color,Math.max(0,-ny)*.65)
    }
    tint.multiplyScalar(.97+.23*ny+.048*Math.cos(z*.38+x*.31));
    colors.push(tint.r,tint.g,tint.b)
   }
   for(let j=0;j<g.index.count;j++)idx.push(g.index.getX(j)+offset);
   group.remove(o);g.dispose();geos.delete(o.geometry);o.geometry.dispose()
  }
  const g=new T.BufferGeometry();
  for(const [key,list] of [['position',positions],['normal',normals],['color',colors]])g.setAttribute(key,new T.Float32BufferAttribute(list,3));
  g.setIndex(idx);make(g,neckMat,group)
 }
 fuse(root);
 const linkGeo=new T.TorusGeometry(15,4,5,8),linkPose=new T.Object3D();geos.add(linkGeo);
 const upright=new T.Vector3(0,1,0),tangent=new T.Vector3();
 const bronze=mat('#b2733c'),gunmetal=mat('#27343b');
 function shackle(g){
  const base=new T.Group();g.add(base);
  const bright=mat('#eec071');
  const foot=make(new T.CylinderGeometry(41,51,17,8),gunmetal,base);foot.position.y=9;
  const band=make(new T.CylinderGeometry(43,46,6,8),bronze,base);band.position.y=14;
  const eye=make(new T.TorusGeometry(26,9,7,16),bright,base);
  eye.scale.y=1.25;eye.position.y=41;eye.rotation.x=-.28;
  const pin=make(new T.CylinderGeometry(9,9,81,10),gunmetal,base);
  pin.rotation.z=Math.PI/2;pin.position.y=39;
  for(const side of [-1,1])ell(side*38,39,0,8,13,13,bronze,base);
  base.remove(eye);fuse(base);base.add(eye);base.name='Chain anchor';
  return {base,bright};
 }
 for(let i=0;i<3;i++){
 const g=new T.Group();root.add(g);const segs=spine(g);
 const head=new T.Group();head.name='Hydra head '+i;g.add(head);
 const jaw=new T.Group();jaw.position.set(0,-13,5);head.add(jaw);jaw.name='Hydra lower jaw '+i;jaw.rotation.x=.07;
 surface([[-91,4,1,1],[-75,11,51,39],[-48,17,72,53],[-9,19,79,59],[29,15,75,57],[54,11,68,47],[87,6,57,37],[123,5,53,29],[152,8,52,32],[176,6,47,28],[193,5,26,19],[198,3,1,1]],skin,head);
 surface([[-25,-4,2,2],[0,-7,48,21],[39,-19,62,23],[83,-17,51,22],[129,-14,47,19],[162,-11,39,17],[184,-9,24,12],[191,-8,1,1]],belly,jaw);
 ell(0,-1,99,46,9,82,shadow,jaw);
 for(const s of [-1,1]){
  ell(s*57,32,55,19,17,31,ridge,head);ell(s*60,34,72,13,12,19,eye,head);
  ell(s*59,34,90,3.7,9,2.4,shadow,head);
  ell(s*56,38,91,2.3,2.4,1.8,tooth,head);
  const brow=ell(s*51,49,36,23,13,47,scale,head);brow.rotation.z=s*.345;brow.rotation.y=-s*.357;
  const horn=surface([[0,0,19,17],[34,9,17,14],[70,27,11,9],[106,62,5,5],[134,91,1,1]],tooth,head);
  horn.position.set(s*48,49,-21);horn.rotation.y=Math.PI-s*[.91,.39,.64][i];
  horn.scale.y=[.76,1.48,1.12][i];
  // One crown, a pair of swept ear fans and a scarred horn identify the three heads.
  if(i===2&&s===1)horn.scale.set(.925,.48,.64);
  if(i===0)for(let j=0;j<3;j++){
   const ray=surface([[0,0,11,8],[39,18,15,9],[89,24-j*19,8,6],[118,7-j*18,.5,.5]],j===1?tooth:scale,head);
   ray.position.set(s*59,22-j*6,8);ray.rotation.y=Math.PI-s*(1.32-.216*j)
  }
  const lip=surface([[-1,0,4,4],[31,2,7,5],[79,3,6,5],[118,3,2,2]],ridge,head);
  lip.position.set(s*53,-9,62);lip.rotation.y=-s*.143;
  for(let j=0;j<4;j++){
   const plate=ell(s*(19+8*j),52+6*j,68-j*23,15,7,26,scale,head);
   plate.rotation.z=-s*.47;plate.rotation.x=.331
  }
  const nostril=ell(s*25,29,175,11,8,17,shadow,head);nostril.rotation.y=s*.32;
  for(let j=0;j<5;j++){
   const scute=ell(s*(48+j*3),10+j*5,105-j*26,12,9+j,20,scale,head);
   scute.rotation.x=.29;scute.rotation.y=-s*.19
  }
  for(let j=0;j<6;j++){
   const z=45+j*24,t=make(new T.ConeGeometry(j===4?9:6,j===4?46:29,9),tooth,head);
   t.rotation.x=Math.PI;t.position.set(s*(55-j*3.1),-23,z);
   const tip=make(new T.ConeGeometry(4,22,8),tooth,jaw);tip.position.set(s*(49-j*2),0,z+9)
  }
  for(let j=0;j<4;j++){
   const fin=make(new T.ConeGeometry(17,82-j*7,9),j%2?ridge:scale,head);
   fin.position.set(s*(72+j*4),29-15*j,-47-j*4);fin.rotation.set(-1.03,0,-s*.74)
  }
 }
 for(let j=0;j<5;j++){
  const height=(i===1?126:61)-j*9;
  const fin=make(new T.ConeGeometry(17,height,8),i===1?tooth:ridge,head);
  fin.position.set(0,54+height*.323,-67+j*29);fin.rotation.x=-.48
 }
 fuse(head);fuse(jaw);
 const cuff=make(new T.TorusGeometry(59,10,6,12),iron,g);cuff.material=iron.clone();mats.push(cuff.material);cuff.rotation.x=Math.PI/2;const links=new T.InstancedMesh(linkGeo,iron,88);g.add(links);
 links.frustumCulled=false;links.instanceMatrix.setUsage(T.DynamicDrawUsage);
 necks.push({g,segs,head,jaw,cuff,links,lock:shackle(g),pose:null,previousTime:null});}
 const jet=make(new T.CylinderGeometry(1,1,1,8),new T.MeshBasicMaterial({color:0x9adee9,transparent:true,opacity:.78,depthWrite:false}));mats.push(jet.material);jet.name='Hydra water jet';jet.visible=false;
 function update(G){const h=G.hydraArena;if(!h)return;const t=h.elapsed;jet.visible=h.state==='strike'&&h.kind==='blast'&&!h.freed;
 root.position.z=-h.retreat*2100;root.position.y=-h.retreat*370;
 const focus=window.BFHydra.focus(G);
 necks.forEach((n,i)=>{const anchor=window.BFHydra.heads[i],broken=(h.broken||[]).includes(i);
 const target=hydraAttackPose(h,i,anchor);let {x,y,z}=target;const active=h.head===i&&!h.freed;
 const chain=G.enemies.find(e=>e.hydraChain&&e.hydraIndex===i&&!e.dead&&e.hp>0);
 // Leave the stationary link visible under a resting jaw. A lunging
 // neck still reaches its actual bite or sweep position.
 const moving=active&&h.state!=='recover'||h.second?.head===i;
 if(chain&&!moving){z-=162;y+=63}
 // The combat target moves instantly, but the visible neck must follow an arc.
 // A short, time-corrected settle keeps a bite from teleporting across the arena.
 const elapsed=n.previousTime==null ? .05 : Math.max(0,Math.min(.05,t-n.previousTime));n.previousTime=t;
 const approach=1-Math.exp(-elapsed*(active&&h.state==='strike'?15:8));
 if(!n.pose)n.pose=new T.Vector3(x,y,z);else n.pose.lerp(new T.Vector3(x,y,z),approach);
 x=n.pose.x;y=n.pose.y;z=n.pose.z;
 n.head.position.copy(n.pose);n.head.rotation.y=target.yaw;
 n.jaw.rotation.x+=(.07+target.open*.52-n.jaw.rotation.x)*Math.min(1,approach*1.7);
 n.head.rotation.x+=(target.pitch-n.head.rotation.x)*Math.min(1,approach*1.3);
 const sway=window.__BF3?.meta?.reduceMotion?0:Math.sin(t*1.76+i*2.14);
 n.head.rotation.z=.039*sway+(active?.075*target.open:0);
 n.segs(x,y,z,i,t,target.open);
 n.cuff.position.set(x,y-65,z-12);n.cuff.visible=n.links.visible=!broken;
 n.lock.base.visible=!!chain&&!h.freed;
 if(!broken){
  const rule=chain&&window.BFBossTactics?.rule(G,chain,G.p);
  const weak=rule?.factor>2,lit=chain&&chain===focus&&rule?.factor>1;
  const hue=weak?'#fff9c0':lit?'#ffc260':'#ba8247';
  n.lock.bright.color.set(hue);n.lock.bright.emissive.set(weak?'#fff399':lit?'#ef8010':'#291405');
  n.lock.bright.emissiveIntensity=lit?1.16+.15*sway:.38;
  n.cuff.material.color.set(weak?'#f0efc8':'#829997');
  const a=chain||anchor;n.lock.base.position.set(a.x,a.y,a.z);
  const dx=a.x-x,dy=a.y+39-(y-65),dz=a.z-z+12;
  const distance=Math.hypot(dx,dy,dz),sag=Math.min(46,distance*.14);
  const count=n.links.count=Math.min(88,Math.max(2,Math.round(distance/23)));
  for(let j=0;j<count;j++){
   const u=(j+.5)/count;
   linkPose.position.set(x+dx*u,y-65+dy*u-sag*Math.sin(u*Math.PI),z-12+dz*u);
   tangent.set(dx,dy-sag*Math.PI*Math.cos(u*Math.PI),dz).normalize();
   linkPose.quaternion.setFromUnitVectors(upright,tangent);
   if(j%2)linkPose.rotateY(Math.PI/2);
   linkPose.updateMatrix();n.links.setMatrixAt(j,linkPose.matrix)
  }
  n.links.instanceMatrix.needsUpdate=true
 }
 });
 if(jet.visible){
  const a=window.BFHydra.heads[h.head],dir=new T.Vector3(h.x-a.x,0,h.z-a.z).normalize();let length=2200;
  for(let d=20;d<2200;d+=20)if(window.BFHydra.blocked({x:a.x+dir.x*d,z:a.z+dir.z*d},a)){length=d;break;}
  const head=necks[h.head].head;head.updateWorldMatrix(true,false);
  const start=root.worldToLocal(head.localToWorld(new T.Vector3(0,-6,170))),end=new T.Vector3(a.x+dir.x*length,180,a.z+dir.z*length),delta=end.clone().sub(start);
  jet.position.copy(start).add(end).multiplyScalar(.5);jet.scale.set(50,delta.length(),50);jet.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());
 }

 }
 function dispose(){for(const n of necks)n.links.dispose();for(const g of geos)g.dispose();for(const m of mats)m.dispose();root.removeFromParent();}
 return {root,update,dispose};
}
