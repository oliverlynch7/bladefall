// Rigid joint weights keep ink silhouettes crisp. One skinned vertex batch and
// its reverse hull share the same skeleton, including the small facial joints.
import * as T from './three.module.js';
const V=(...x)=>new T.Vector3(...x);
export const tone=(c,k)=>new T.Color(c).multiplyScalar(k);
const ball=new T.SphereGeometry(1,12,8),smooth=new T.SphereGeometry(1,28,18),cube=new T.BoxGeometry(2,2,2),jewel=new T.OctahedronGeometry(1);
const ring=new T.TorusGeometry(1,.095,6,28);
export function sketch(){
 const root=new T.Group(),model=new T.Group(),bones=[],pivots={},joints={},vertices=[],indices=[],colors=[],normals=[],weights=[],ids=[],rims=[];
 root.add(model);
 let index=0;
 function joint(name,parent,x,y,z){
  const b=new T.Bone();b.name=name;
  pivots[name]=V(x,y,z);b.position.copy(pivots[name]);
  if(parent)b.position.sub(pivots[parent]);
  (joints[parent]||model).add(b);joints[name]=b;index=bones.push(b)-1;
  return b;
 }
 function part(name){index=bones.indexOf(joints[name]);if(index===-1)throw Error(name);}
 function vertex(pt,n,c,r){
  vertices.push(pt.x,pt.y,pt.z);normals.push(n.x,n.y,n.z);colors.push(c.r,c.g,c.b);rims.push(r);
  ids.push(index,0,0,0);weights.push(1,0,0,0);
 }
 function shape(g,col,x,y,z,w,h,d,roll=0,yaw=0,pitch=0,r=.33){
  const c=new T.Color(col),base=vertices.length/3,q=new T.Quaternion().setFromEuler(new T.Euler(pitch,yaw,roll,'YXZ'));
  const p=V(),n=V(),s=V(w,h,d),o=V(x,y,z),a=g.attributes;
  for(let i=0;i<a.position.count;i++){
   vertex(p.fromBufferAttribute(a.position,i).multiply(s).applyQuaternion(q).add(o),n.fromBufferAttribute(a.normal,i).divide(s).normalize().applyQuaternion(q),c,r);
  }
  if(g.index)for(const i of g.index.array)indices.push(base+i);
  else for(let i=0;i<a.position.count;i++)indices.push(base+i);
 }
 // Loft closed rings in increasing height order, with optional offsets.
 function band(col,x,y,z,rows,r=.34,count=16){
  const c=new T.Color(col),base=vertices.length/3;
  for(let i=0;i<rows.length;i++){
   const [dy,w,d,dz=0,dx=0]=rows[i],a=rows[i?i-1:i],b=rows[Math.min(rows.length-1,i+1)];
   for(let k=0;k<count;k++){
    const angle=k*2*Math.PI/count,u=Math.sin(angle),v=Math.cos(angle);
    const n=V(u,(u*u*(a[1]-b[1])+v*v*(a[2]-b[2]))/Math.max(.01,b[0]-a[0]),v).normalize();
    vertex(V(x+dx+w*u,y+dy,z+dz+d*v),n,c,r);
    const j=base+i*count+k,l=base+i*count+(k+1)%count;
    if(i)indices.push(j-count,l-count,l,j-count,l,j);
   }
  }
  const end=base+(rows.length-1)*count;
  for(let k=1;k<count-1;k++)indices.push(base,base+k+1,base+k,end,end+k,end+k+1);
 }
 // Tapered strands, piping, chains, handles. Parallel transport avoids seams
 // and sudden twists at the ends of curls.
 function line(col,pts,radii,r=.19,steps=0){
  const path=pts.map(p=>V(...p)),points=steps?new T.CatmullRomCurve3(path).getPoints(steps):path;
  const base=vertices.length/3,c=new T.Color(col),count=8;
  let u;
  for(let i=0;i<points.length;i++){
   const t=points[Math.min(points.length-1,i+1)].clone().sub(points[Math.max(0,i-1)]).normalize();
   if(!u)u=Math.abs(t.z)<.9?V(0,0,1):V(1,0,0);
   const v=t.clone().cross(u).normalize();u=v.clone().cross(t).normalize();
   let rad=radii;
   if(Array.isArray(radii)){
    const f=i*(radii.length-1)/(points.length-1),a=Math.floor(f);
    rad=T.MathUtils.lerp(radii[a],radii[Math.min(a+1,radii.length-1)],f-a);
   }
   for(let k=0;k<count;k++){
    const w=k*2*Math.PI/count,n=u.clone().multiplyScalar(Math.cos(w)).addScaledVector(v,Math.sin(w));
    vertex(points[i].clone().addScaledVector(n,rad),n,c,Math.min(rad*.48,r));
    const j=base+i*count+k,l=base+i*count+(k+1)%count;
    if(i)indices.push(j-count,l-count,l,j-count,l,j);
   }
  }
  const end=base+(points.length-1)*count;
  for(let k=1;k<count-1;k++)indices.push(base,base+k+1,base+k,end,end+k,end+k+1);
 }
 function finish(profile){
  const g=new T.BufferGeometry();
  for(const [key,items,n] of [['position',vertices,3],['normal',normals,3],['color',colors,3],['skinWeight',weights,4],['rim',rims,1]])g.setAttribute(key,new T.Float32BufferAttribute(items,n));
  g.setAttribute('skinIndex',new T.Uint16BufferAttribute(ids,4));g.setIndex(indices);
  const sk=new T.Skeleton(bones),ink=new T.MeshBasicMaterial({color:profile.ghost?'#24556d':'#180e22',side:T.BackSide,toneMapped:false});
  ink.onBeforeCompile=s=>{s.vertexShader='attribute float rim;\n'+s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position+normal*rim;');};
  const paint=new T.MeshLambertMaterial({vertexColors:true,toneMapped:false});
  paint.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
   float key=dot(normal,normalize(vec3(-.45,.7,.65)));
   float edge=1.-max(0.,normal.z);
   float light=.38+.32*smoothstep(-.21,-.16,key)+.34*smoothstep(.31,.36,key)+.29*smoothstep(.78,.83,key);
   outgoingLight=diffuseColor.rgb*(light+.24*pow(edge,3.))*.89+min(outgoingLight,diffuseColor.rgb*1.45)*.11;
   #include <opaque_fragment>`);};
  if(profile.ghost){paint.transparent=true;paint.opacity=.86;ink.transparent=true;ink.opacity=.38;}
  model.updateMatrixWorld(true);sk.calculateInverses();
  for(const material of [ink,paint]){
   const mesh=new T.SkinnedMesh(g,material);mesh.name=profile.name+(material===ink?' · outline':' · color');
   // Conservative bounds include the crown, tools and chess reach.
   mesh.boundingSphere=new T.Sphere(V(0,53,0),92);mesh.bind(sk,new T.Matrix4());model.add(mesh);
  }
  model.scale.setScalar(.0291);root.name=profile.name;
  const stats={meshes:2,triangles:indices.length/3,joints:bones.length};
  return {root,profile,joints,nativeH:2.91,detail:{stats},face:{state:{}},dispose(){root.removeFromParent();g.dispose();sk.dispose();ink.dispose();paint.dispose();}};
 }
 return {joint,joints,part,band,line,oval:shape.bind(null,ball),round:shape.bind(null,smooth),box:shape.bind(null,cube),gem:shape.bind(null,jewel),ring:shape.bind(null,ring),finish};
}
