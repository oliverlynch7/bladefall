import * as T from './three.module.js';
export const v=(...a)=>new T.Vector3(...a),tau=Math.PI*2;
const up=v(0,1,0);
export const sat=t=>Math.min(1,Math.max(0,t)),step=(a,b,x)=>{const t=sat((x-a)/(b-a));return t*t*(3-2*t)};
export function kit(){
 const mats=new Map();
 function mat(c){
  if(typeof c==='object')return c;
  if(!mats.has(c)){
   const lit=c[0]==='+',metal=c[0]==='!',color=lit||metal?c.slice(1):c;
   mats.set(c,new T.MeshStandardMaterial({color,metalness:metal?.38:.018,roughness:metal?.335:.68,side:T.DoubleSide,emissive:color,emissiveIntensity:lit?.56:metal?.057:0}))
  }
  return mats.get(c)
 }
 function group(p,x=0,y=0,z=0,rz=0,rx=0,ry=0){
  let o=new T.Group();o.position.set(x,y,z);o.rotation.set(rx,ry,rz);p.add(o);return o
 }
 function mesh(p,m,g,x=0,y=0,z=0,rz=0,rx=0,ry=0){
  const o=new T.Mesh(g,mat(m));o.position.set(x,y,z);o.rotation.set(rx,ry,rz);p.add(o);return o
 }
 function egg(p,m,x,y,z,a,b,c,...rot){return mesh(p,m,new T.SphereGeometry(1,14,10).scale(a,b,c),x,y,z,...rot)}
 function tube(p,m,pts,r,closed=false,n=9){return mesh(p,m,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>v(...a)),closed),Math.max(12,Math.round(pts.length*1.32)),r,n,closed))}
 function ring(p,m,x,y,z,r,r2,...q){return mesh(p,m,new T.TorusGeometry(r,r2,8,28),x,y,z,...q)}
 function patch(p,m,fn,w=28,h=16,wrap=false){
  const g=new T.PlaneGeometry(1,1,w,h),a=g.attributes.position;
  for(let j=0;j<=h;j++)for(let i=0;i<=w;i++)a.setXYZ(j*(w+1)+i,...fn(i/w,j/h));
  g.computeVertexNormals();
  if(wrap){const n=g.attributes.normal;for(let j=0;j<=h;j++){const l=j*(w+1),r=l+w,b=v().fromBufferAttribute(n,l).add(v().fromBufferAttribute(n,r)).normalize();n.setXYZ(l,b.x,b.y,b.z);n.setXYZ(r,b.x,b.y,b.z)}}
  return mesh(p,m,g)
 }
 function horn(p,m,pts,flat=1,groove=0,n=16,h=20){
  let path=new T.CatmullRomCurve3(pts.map(a=>v(...a.slice(0,3)))),frames=path.computeFrenetFrames(h,false);
  return patch(p,m,(u,k)=>{
   let a=u*tau,i=Math.round(k*h),ix=k*(pts.length-1),l=Math.floor(ix),r=T.MathUtils.lerp(pts[l][3],pts[l+1]?.[3]||0,ix-l)*(1+groove*Math.sin(9*Math.PI*k)*(1-k));
   return path.getPoint(k).addScaledVector(frames.normals[i],r*Math.cos(a)).addScaledVector(frames.binormals[i],flat*r*Math.sin(a)).toArray()
  },n,h,true)
 }
 function rod(p,m,a,b,r,r2=r){
  const x=v(...a),y=v(...b),o=mesh(p,m,new T.CylinderGeometry(r2,r,y.distanceTo(x),16));
  o.position.copy(x).lerp(y,.5);o.quaternion.setFromUnitVectors(up,y.sub(x).normalize());return o
 }
 function loop(p,m,x,y,z,a,b,r,f=0){
  return tube(p,m,Array.from({length:36},(_,i)=>[x+Math.sin(tau*i/36)*a,y-Math.cos(tau*i/36)*f,z+Math.cos(tau*i/36)*b]),r,true)
 }
 function band(p,m,x,y,z,a,b,h,f=0,taper=0){
  const fn=(u,k)=>{const ang=tau*u,W=1+taper*(.5-k);return [x+W*a*Math.sin(ang),y+(k-.5)*h-f*Math.cos(ang),z+W*b*Math.cos(ang)]};
  patch(p,m,fn,44,5,true);
  for(let k of [0,1])tube(p,m,Array.from({length:36},(_,i)=>fn(i/36,k)),.012,true);
  return fn
 }
 return {mat,mesh,group,egg,tube,ring,patch,horn,rod,loop,band}
}
export async function anatomy(data,spec,weights){
 const count=data.n,bin=atob(data.mesh),bytes=Uint8Array.from(bin,c=>c.charCodeAt(0));
 const buf=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
 const coords=Float32Array.from(new Int16Array(buf,0,3*count),q=>q/5100),col=new Uint8Array(buf,6*count,3*count);
 const linear=Float32Array.from(col,n=>(n/255)**2.2);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(coords,3));g.setAttribute('color',new T.BufferAttribute(linear,3));
 g.setIndex(new T.BufferAttribute(new Uint16Array(buf.slice(count*9)),1));g.computeVertexNormals();
 const o=new T.SkinnedMesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.79,side:T.DoubleSide}));
 o.frustumCulled=false;
 const joints={},bones=[],place={},ids={},offset={};
 for(const [name,parent,xyz] of spec){
  let b=new T.Bone();b.name=name;b.position.copy(v(...xyz).sub(place[parent]||v()));
  (joints[parent]||o).add(b);place[name]=v(...xyz);joints[name]=b;ids[name]=bones.length;bones.push(b);offset[name]=new T.Group();offset[name].position.copy(place[name]).negate();b.add(offset[name])
 }
 let indices=new Uint16Array(4*count),skin=new Float32Array(4*count);
 for(let i=0;i<count;i++){
  const mix=weights(coords[3*i],coords[3*i+1],coords[3*i+2]);let total=0,ix=4*i;
  for(const [id,w] of Object.entries(mix))if(w>0){const f=Math.min(1-total,w);if(f>0){indices[ix]=ids[id];skin[ix++]=f;total+=f}}
  if(ix>4*i+4||ix===4*i+4&&total<.99999)throw Error('More than four influences at '+i);
  if(total<.99999){indices[ix]=0;skin[ix]=1-total}
 }
 g.setAttribute('skinIndex',new T.BufferAttribute(indices,4));g.setAttribute('skinWeight',new T.BufferAttribute(skin,4));
 o.updateMatrixWorld(true);o.bind(new T.Skeleton(bones));o.normalizeSkinWeights();
 const root=new T.Group();root.add(o);return {root,joints,offset,body:o}
}
