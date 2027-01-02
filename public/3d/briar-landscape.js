import * as T from './three.module.js';
import {campaignMaterial} from './campaign-materials.js?v=2187a';

// Static scenery shares a material batch per visible stretch of terrain.
export function landscape(seed){
 const ground=campaignMaterial('grass',{vertexColors:true,side:T.DoubleSide});
 const matte=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 const lit=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 const water=campaignMaterial('water',{vertexColors:true,side:T.DoubleSide});
 const groups=new Map(),geos=[],chunks=[],colors=new Map();
 const {sin,cos,PI,abs,max,min}=Math;

 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const tint=(c,v=1)=>{if(!colors.has(c))colors.set(c,new T.Color(c));return colors.get(c).clone().multiplyScalar(v)};
 let batch;
 function group(t){
  const id=Math.floor(t/520);
  if(!groups.has(id))groups.set(id,new Map());
  batch=groups.get(id);
 }
 function tri(a,b,c,col,mat=matte){
  if(!batch.has(mat))batch.set(mat,{p:[],c:[]});
  const d=batch.get(mat),v=typeof col==='string'?tint(col):col;
  d.p.push(...a,...b,...c);for(let i=0;i<3;i++)d.c.push(v.r,v.g,v.b);
 }
 function quad(a,b,c,d,col,mat){tri(a,b,c,col,mat);tri(a,c,d,col,mat)}
 function finish(target,parts){
  for(const [mat,d] of parts){
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(d.p,3));
   geo.setAttribute('color',new T.Float32BufferAttribute(d.c,3));geo.computeVertexNormals();
   const m=new T.Mesh(geo,mat);m.receiveShadow=mat!==lit;target.add(m);geos.push(geo);
  }
 }
 function box(x,y,z,w,h,d,c,mat){
  const a=[x-w/2,y-h/2,z-d/2],b=[x+w/2,a[1],a[2]],p=[b[0],a[1],z+d/2],q=[a[0],a[1],p[2]];
  const up=v=>[v[0],v[1]+h,v[2]],u=up(a),v=up(b),r=up(p),s=up(q);
  quad(u,s,r,v,c,mat);quad(a,u,v,b,c,mat);quad(b,v,r,p,c,mat);quad(p,r,s,q,c,mat);quad(q,s,u,a,c,mat);quad(a,b,p,q,c,mat);
 }
 // Tapered irregular rings let rocks, parapets, tree crowns and sails share the same batch.
 function drum(x,y,z,w,d,h,r,c,n=7,tilt=0,mat=matte){
  const at=(i,k)=>{const a=i*2*PI/n+.24;return [x+tilt*k+cos(a)*w*(k?r:1),y+h*k,z+sin(a)*d*(k?r:1)]};
  for(let i=0;i<n;i++){
   const a=at(i,0),b=at(i+1,0),u=at(i,1),v=at(i+1,1);
   const shade=typeof c==='string'?tint(c,.88+rand()*.22):c;
   quad(a,u,v,b,shade,mat);if(r>.01)tri(u,[x+tilt,y+h,z],v,c,mat);
  }
 }
 function beam(a,b,w,c){
  const l=new T.Vector3(...a),r=new T.Vector3(...b),d=r.clone().sub(l).normalize();
  const v=d.clone().cross(new T.Vector3(0,Math.abs(d.y)>.96?0:1,Math.abs(d.y)>.96?1:0)).normalize().multiplyScalar(w*.5);
  const u=d.clone().cross(v);
  const ring=p=>[[1,1],[1,-1],[-1,-1],[-1,1]].map(([i,j])=>p.clone().addScaledVector(v,i).addScaledVector(u,j).toArray());
  const pa=ring(l),pb=ring(r);
  for(let i=0;i<4;i++)quad(pa[i],pa[(i+1)%4],pb[(i+1)%4],pb[i],c);
 }
 const bark='#67412e',rail='#8b6040',wood='#b58352',iron='#354444',gold='#f6bb59',lamp='#fff1a3',cloth='#24857c';
 function light(x,y,z,h=95){
  box(x,y+h/2,z,7,h,7,bark);box(x,y+h-8,z,11,5,11,gold);
  box(x,y+h+12,z,19,24,19,gold,lit);box(x,y+h+12,z,11,21,21,lamp,lit);
  for(const dx of [-10,10])for(const dz of [-10,10])box(x+dx,y+h+12,z+dz,2,26,2,iron);
  drum(x,y+h+24,z,21,21,17,.15,iron,4);
  box(x,y+h,z,26,4,26,iron);
  quad([x,y+h-15,z],[x+22,y+h-17,z+2],[x+30,y+h-54,z+1],[x+4,y+h-48,z-1],cloth);
 }
 return {ground,matte,lit,water,groups,geos,chunks,rand,tint,group,tri,quad,finish,box,drum,beam,bark,rail,wood,iron,gold,lamp,cloth,light,separate(){return batch=new Map()}};
}
