import {familiars} from './familiars.js';
import {shade} from './occlusion.js';
import {faces,proportion} from './regalia.js';
import {fauna} from './fauna.js';
import {roster,sculpt} from './cast.js';
import {MeshoptSimplifier as simplify} from 'meshoptimizer';
import * as T from './three.module.js';
import {readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {gzipSync} from 'node:zlib';
const bosses=new Set('brute archer warden officer-shield officer-spear sorcerer colossus marblecolossus king tyrant voss engineer choir sable prison_bell prison_maw prison_unbound'.split(' '));
const names={base:'root',chest:'body',arm:'armR',guard:'armL'};
// Store one indexed skinned mesh per distance. Collapse split vertices on the same material first.
function flatten(model,id){
 const {root,shape,tool,mult,scale}=model;
 root.updateMatrixWorld(true);
 const lit=[],pos=[],normal=[],attributes=[],weights=[],indices=[],joint=[],colors=[],bones=[],joints=[],seen=new Map();
 const S=new T.Vector3(...scale),P=new T.Vector3(),N=new T.Vector3();
 root.traverse(o=>{
  if(!o.isBone)return;
  const p=o.getWorldPosition(P);if(shape==='knight')proportion(id,p,o.name);p.multiply(S);
  joints.push([names[o.name]||o.name,bones.indexOf(o.parent),...p.toArray()]);bones.push(o)
 });
 let lo=Infinity,hi=-Infinity;
 root.traverse(o=>{
  if(!o.isMesh)return;
  const rigid=!o.isSkinnedMesh;
  let b=o;while(b&&!b.isBone)b=b.parent;
  const bone=bones.indexOf(b),g=o.geometry,a=g.attributes,index=g.index;
  const start=new Int32Array(a.position.count);
  if(index?.count===0)return;
  const c=o.material.color,nm=new T.Matrix3().getNormalMatrix(o.matrixWorld);
  for(let i=0;i<a.position.count;i++){
   P.fromBufferAttribute(a.position,i).applyMatrix4(o.matrixWorld);
   if(shape==='knight')proportion(id,P,rigid?b.name:o.skeleton.bones[a.skinIndex.getX(i)].name);
   P.multiply(S);
   N.fromBufferAttribute(a.normal,i).applyMatrix3(nm).divide(S).normalize();
   const rgb=a.color?new T.Color().fromBufferAttribute(a.color,i):c.clone();
   if(rigid&&!a.color){
    const glow=o.material.emissiveIntensity;
    // Bake the light and shade along seams and lower edges into the existing color attribute.
    const tone=.894+.298*N.y+.093*Math.sin(6*P.y+.74*N.z)+.036*Math.sin(17*P.x+3*P.y);
    rgb.multiplyScalar(glow>.21?1+glow:tone+glow);
    if(shape==='knight'&&glow<.21){
     const highlight=Math.pow(Math.max(0,.393*N.x+.412*N.y+.822*N.z),12);
     rgb.addScalar(.064*highlight)
    }
   }
   // Bind-space split stays attached to his face, jewels and clothing through
   // weapon swings. Keep the seams lit even in static inventory captures.
   if(id==='king'||id==='tyrant'){
    const {x,y,z}=P,full=id==='tyrant',seam=x+.03*Math.sin(11*y+z*3)+.017*Math.sin(21*y);
    if((full||seam<0)&&(a.color||!(o.material.emissiveIntensity>.21))){
     const val=.37*rgb.r+.5*rgb.g+.13*rgb.b;
     const phase=11*y+5*z+3*Math.sin(4*x+8*z)+1.2*Math.sin(y*10-9*x);
     const glow=Math.pow(.5+.5*Math.cos(phase),34)*(full?.48:.269);
     rgb.setRGB(.021+val*.293+glow,.008+val*.102+glow*.342,.058+val*.604+glow*1.72)
    }
    if(!full&&Math.abs(seam)<.021)rgb.setRGB(.741,.289,1)
   }
   const key=rigid?[P.x,P.y,P.z].map(x=>Math.round(1e5*x)).join(',')+':'+bone+':'+rgb.getHex():null;
   if(key&&seen.has(key)){start[i]=seen.get(key);continue}
   const idx=start[i]=pos.length/3;if(key)seen.set(key,idx);
   lo=Math.min(lo,P.y);hi=Math.max(hi,P.y);
   pos.push(P.x,P.y,P.z);normal.push(N.x,N.y,N.z);
   lit.push(o.material.emissiveIntensity>.21);
   colors.push(rgb.r,rgb.g,rgb.b);
   attributes.push(rgb.r,rgb.g,rgb.b,N.x,N.y,N.z);
   if(o.name==='bowstring'&&Math.abs(P.y-1.127)<.031){joint.push(bones.findIndex(b=>b.name==='nock'),0,0,0);weights.push(1,0,0,0)}
   else if(rigid){if(bone<0)throw Error(id+' unbound');joint.push(bone,0,0,0);weights.push(1,0,0,0)}
   else for(let k=0;k<4;k++){joint.push(bones.indexOf(o.skeleton.bones[a.skinIndex.array[4*i+k]]));weights.push(a.skinWeight.array[4*i+k])}
  }
  for(let i=0;i<(index?.count??start.length);i++)indices.push(start[index?index.getX(i):i])
 });
 if(id!=='brute'&&id!=='thornboar')shade(pos,normal,indices,colors,attributes,lit);
 // Anchor the marble guardian's wrist and soles in the climb encounter's existing joint space.
 let unit=id==='marblecolossus'?1/3.17:1/(hi-lo),sx=id==='marblecolossus'?1.205:1;
 for(let i=0;i<pos.length;i++)pos[i]*=unit*(i%3===0?sx:1);
 for(const j of joints)for(let i=2;i<5;i++)j[i]*=unit*(i===2?sx:1);
 if(!pos.every(Number.isFinite)||!colors.every(Number.isFinite))throw Error(id+' invalid vertex');
 return {header:{id,shape,tool,mult,joints,base:lo*unit,height:(hi-lo)*unit,lods:[]},pos:Float32Array.from(pos),normal,attributes:Float32Array.from(attributes),indices:Uint32Array.from(indices),weights,joint,colors}
}
function pack(m,count){
 const [idx]=simplify.simplifyWithAttributes(m.indices,m.pos,3,m.attributes,6,[.018,.018,.018,.004,.004,.004],null,Math.min(m.indices.length,3*count),.17);
 const [map,n]=simplify.compactMesh(idx);
 if(n>=65535||n<50)throw Error('Bad vertex count '+n);
 const out=Buffer.alloc(20*n+2*idx.length);
 for(let i=0;i<map.length;i++){
  if(map[i]===0xffffffff)continue;
  const p=20*map[i];
  for(let k=0;k<3;k++){
   out.writeInt16LE(Math.round(m.pos[3*i+k]*12000),p+2*k);
   out.writeInt8(Math.round(m.normal[3*i+k]*127),p+6+k);
   out[p+9+k]=Math.round(Math.min(1,m.colors[3*i+k])**(1/2.2)*255)
  }
  let total=0;
  for(let k=0;k<4;k++){
   out[p+12+k]=m.joint[4*i+k];
   const w=Math.min(255-total,k===3?255-total:Math.round(255*m.weights[4*i+k]));
   out[p+16+k]=w;total+=w
  }
 }
 for(let i=0;i<idx.length;i++)out.writeUInt16LE(idx[i],n*20+i*2);
 m.header.lods.push([n,idx.length]);return out
}
export async function bake(cache,out,only){
 await simplify.ready;
 const data={};
 for(const name of [...new Set(Object.values(faces).map(f=>f[0])),...fauna,...familiars,...'soldier veil skull titan imp wolf lion spirit gel'.split(' ')])data[name]=JSON.parse(readFileSync(join(cache,name+'.json')));
 for(const id of roster){
  if(only.length&&!only.includes(id))continue;
  const m=flatten(await sculpt(id,data),id);
  const heavy=bosses.has(id)||id==='pet_sunwing',levels=heavy?[18300,6750,2850]:[9300,3250,1320];
  const parts=levels.map(n=>pack(m,n));
  const head=Buffer.from(JSON.stringify(m.header)+'\n');
  const bytes=gzipSync(Buffer.concat([head,...parts]),{level:9});
  writeFileSync(join(out,id+'-1.bin'),bytes);
  console.log(id,m.header.lods.map(q=>q[1]/3).join('/'),bytes.length)
 }
}
