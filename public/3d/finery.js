// One pattern per slot, in player bind coordinates. The inventory uses the exact same surfaces.
import * as T from './three.module.js';
export function pattern(q,slot,{put,mat,side=0,robed=false,hat=false}){
 const level=q.tier,light=mat(q.tint,.38,.31,.16),edge=mat(q.trim,.74,.24,.03),base=mat('#233145',.57,.43),seam=mat('#101525',.28,.54);
 const etch=q.etch||0;
 const oval=(m,x,y,z,a,b,c,r=0)=>put(new T.SphereGeometry(1,16,10).scale(a,b,c),m,x,y,z,r);
 const cut=(m,x,y,z,a,b,c,r=0)=>put(new T.OctahedronGeometry(1).scale(a,b,c),m,x,y,z,r);
 const tube=(m,points,r)=>put(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),16,r,6,false),m);
 function gem(x,y,z,r){
  cut(edge,x,y,z,r*1.32,r*1.7,r*.45);cut(light,x,y,z+.65,r,r*1.28,r*.55);cut(mat('#fff6dd',.2,.3,.24),x-.3*r,y+.4*r,z+r*.55,.2*r,.35*r,.16*r)
 }
 if(slot==='chest'){
  const shell=(m,y,w,h,d,thick)=>{
   const xyz=[],index=[];
   for(let j=0;j<=6;j++)for(let i=0;i<=32;i++){
    const t=j/6,a=(i/32-.5)*2.86;
    xyz.push(Math.sin(a)*(w-1.7*t),y-t*h+Math.abs(Math.sin(a))*t*3.4,Math.cos(a)*(d-.85*t)+thick);
    let k=j*33+i;if(j&&i)index.push(k-34,k-33,k,k-34,k,k-1);
   }
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setIndex(index);g.computeVertexNormals();put(g,m);
  };
  shell(base,63.5,14.4,15.8,10.6,.7);
  for(let i=0;i<3;i++){
   const y=53+i*4.4;
   for(const s of [-1,1]){
    const chain=[[0,y-2.3,11.8],[s*6,y-.4,10.75],[s*11,y+2.5,7.1],[s*13,y+4.4,4.6]];
    tube(seam,chain,1.6);tube(i===1?light:edge,chain.map(([x,y,z])=>[x,y+.5,z+.49]),.89);
   }
  }
  gem(0,58.8,13,3.6+level*.19);
  for(let k=0;k<etch;k++)for(const s of [-1,1]){
   cut(edge,s*(6.3+k*2.4),62+k*1.3,12-k*1.55,1.2,3.3+k*.62,1.05,-s*.58);
   cut(light,s*(6.45+k*2.4),62.5+k*1.3,12.4-k*1.55,.62,2.76+k*.55,.96,-s*.58);
  }
  if(level>=2)for(const s of [-1,1])cut(light,9.3*s,61,10,1.2,4,1.4,-s*.54);
 }else if(slot==='helmet'){
  // A fitted circlet or reinforced hatband keeps the face, hair and class headpiece readable.
  const Y=hat?95:89.2,R=hat?14.4:12.1,Z=hat?1.1:3.4;
  const arc=(h,m,r)=>tube(m,Array.from({length:17},(_,i)=>{
    const a=(i/16-.5)*3.72;return [Math.sin(a)*R,Y+h-1.25*Math.cos(2*a),Z+Math.cos(a)*R]}),r);
  for(let k=0;k<etch;k++)for(const s of [-1,1])
   cut(k===2?light:edge,s*(2+k*2.4),Y+2,Z+R+.5-k*.62,.83,4.8-k*.79,.88,-s*.32);
  arc(0,base,1.88);arc(1.36,edge,.65);arc(-1.35,edge,.56);gem(0,Y-.9,Z+R+1.7,2.65);
  for(const s of [-1,1])for(let j=0;j<1+Math.min(2,level);j++)cut(j===0?light:edge,s*(6+j*2.5),Y+1+j*.6,Z+R-1.1-j*1.7,1.11,3.34+j,1.12,-s*.51);
 }else if(slot==='legs'){
  const x=side*7;
  for(let k=0;k<etch;k++)cut(edge,x+side*(1.6*k-1),robed?26+k*1.7:20+k*1.06,robed?18:12,.73,2.1,.67,-side*.56);
  if(robed){
   const u=side*.38;
   tube(edge,[[u*13,44,11],[u*15,34,14.7],[u*19,24,17.8],[u*21,16,20]],.75);
   cut(light,x,22,19,1.85,5.6,1.3,-side*.08);
   cut(edge,x+side*3,21,17,1,4.3,1,-side*.12);
  }else{
   oval(base,x,15.2,6,6.2,9.8,4.8);oval(edge,x,19.6,8,6,6.3,3.7);
   cut(light,x,16,11.2,4.9,8.4,1.9);cut(edge,x,12,12.3,.83,5.6,1);
   if(level>1)cut(edge,x+side*5,20,7,1.8,6.3,3,-side*.27);
  }
 }else if(slot==='amulet'){
  for(const s of [-1,1])tube(edge,[[s*8,66,6],[s*5,63.5,11],[0,59,14]],.54);
  gem(0,58,15.1,2.36);
  for(let k=0;k<etch;k++)for(const s of [-1,1])cut(light,s*(2.4+1.9*k),60+k*1.45,14-k*.9,.72,1.44,.61,-s*.45);
 }else if(slot==='ring'){
  put(new T.TorusGeometry(5.83,.98,8,24),edge,-16,38.5,4,0,Math.PI/2);
  gem(-16,38.5,10.26,1.44);
  for(let k=0;k<etch;k++)for(const s of [-1,1])cut(light,-16+2.3*s,37+k*1.5,9.4,.87,1.1,.9,s*.32);
 }
}
export function displayPattern(q,slot){
 const root=new T.Group();
 const put=(g,m,x=0,y=0,z=0,a=0,b=0,c=0)=>{const mesh=new T.Mesh(g,m);mesh.position.set(x,y,z);mesh.rotation.set(b,c,a);root.add(mesh)};
 const mat=(color,metalness,roughness,emissiveIntensity)=>new T.MeshStandardMaterial({color,metalness,roughness,emissive:color,emissiveIntensity,side:T.DoubleSide});
 for(const side of slot==='legs'?[1,-1]:[0])pattern(q,slot,{put,mat,side});
 const bounds=new T.Box3().setFromObject(root,true),size=bounds.getSize(new T.Vector3());
 root.position.copy(bounds.getCenter(new T.Vector3())).multiplyScalar(-1);
 const holder=new T.Group();holder.add(root);holder.userData.extent=Math.max(size.x,size.y,size.z);return holder;
}