import * as T from './three.module.js';
import {sculptClips} from './creature-motion.js?v=2485';

// Files contain a JSON line of absolute bind pivots followed by three packed meshes.
// Each vertex uses 20 bytes, each index two. Decode the cheapest level first.
const shared=new Map(),levelByEnemy=new WeakMap();
export function creatureFile(type){return 'enemy-assets/sculpt/'+type+'-1.bin'}
export function bodyHeight(e){return levelByEnemy.get(e)||e.h||38}
export function selectDetail(rec,e,distance,low,crowd){
 const m=rec.src.sculpt;if(!m)return;
 levelByEnemy.set(e,(e.h||38)*m.mult);
 const scale=Math.max(.48,Math.min(2.1,(e.h||38)*m.mult/64));
 // Keep facial features on a single large boss when its whole silhouette fills
 // the frame. Ordinary crowds, including Crownfall mobs, use the existing cutoffs.
 const giant=e.boss&&(e.h||38)*m.mult>=180&&!crowd;
 const dist=distance/(giant?Math.min(5.35,(e.h||38)*m.mult/64):scale);
 const levels=rec.src.levels;
 const near=low||crowd?0:260,far=low?(e.boss?275:115):crowd?195:485;
 // Hysteresis avoids swapping silhouettes each time the camera trembles near a cutoff.
 const tier=near&&dist<near+(rec.tier===0?35:0)?0:dist<far+(rec.tier===1?36:0)?1:2;
 if(tier!==rec.tier){
  rec.mesh.geometry=levels[tier]||rec.src.decode(tier);
  rec.tier=tier
 }
}
export async function loadCreature(id){
 if(shared.has(id))return shared.get(id);
 const p=read(id);shared.set(id,p);
 try{return await p}finally{shared.delete(id)}
}
async function read(id){
 const r=await fetch('./'+creatureFile(id)+'?v=2485');
 if(!r.ok)throw Error('Creature '+id+' HTTP '+r.status);
 const buffer=await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
 const bytes=new Uint8Array(buffer),start=bytes.indexOf(10)+1;
 const meta=JSON.parse(new TextDecoder().decode(bytes.subarray(0,start-1)));
 if(meta.id!==id||meta.lods.length!==3)throw Error('Unexpected creature '+id);
 const view=new DataView(buffer),levels=[];
 function decode(level){
  const [n,count]=meta.lods[level];
  let offset=start;for(let i=0;i<level;i++)offset+=meta.lods[i][0]*20+meta.lods[i][1]*2;
  const p=new Float32Array(n*3),normal=new Int8Array(n*3),color=new Uint8Array(n*3),bones=new Uint8Array(n*4),weights=new Uint8Array(n*4);
  for(let i=0;i<n;i++,offset+=20){
   for(let k=0;k<3;k++){
    p[i*3+k]=view.getInt16(offset+2*k,true)/12000;
    normal[i*3+k]=view.getInt8(offset+6+k);
    color[i*3+k]=linear[bytes[offset+9+k]]
   }
   for(let k=0;k<4;k++){
    bones[i*4+k]=bytes[offset+12+k];weights[i*4+k]=bytes[offset+16+k]
   }
  }
  const g=new T.BufferGeometry();
  for(const [key,arr,size,norm] of [['position',p,3,false],['normal',normal,3,true],['color',color,3,true],['skinIndex',bones,4,false],['skinWeight',weights,4,true]])
   g.setAttribute(key,new T.BufferAttribute(arr,size,norm));
  g.setIndex(new T.BufferAttribute(new Uint16Array(buffer.slice(offset,offset+2*count)),1));
  g.computeBoundingSphere();levels[level]=g;return g
 }
 const scene=new T.Group(),material=new T.MeshStandardMaterial({vertexColors:true,roughness:.69,metalness:.055,side:T.DoubleSide});
 const model=new T.SkinnedMesh(decode(2),material),bones=[];
 model.name='Sculpt_'+id;scene.add(model);
 for(const [key,parent,x,y,z] of meta.joints){
  const b=new T.Bone();b.name=key;b.position.set(x,y,z);
  if(parent>=0){const p=meta.joints[parent];b.position.sub(new T.Vector3(p[2],p[3],p[4]))}
  (bones[parent]||model).add(b);bones.push(b)
 }
 scene.updateMatrixWorld(true);model.bind(new T.Skeleton(bones));model.frustumCulled=false;
 scene.userData.remastered=true;
 const animations=sculptClips(meta);
 return {scene,sculpt:meta,animations,_revisedAnimations:animations,_nativeH:meta.height,_baseY:meta.base,decode,levels}
}
const linear=Uint8Array.from({length:256},(_,i)=>Math.round(255*(i/255)**2.2));
export function specialState(e,normal){
 if(e.marksmanCrossing&&normal.key==='markGlide')return {...normal,move:'glide'};
 const a=e.choir||e.captain||e.hook||e.gear;
 if(!a)return normal;
 const p=a.phase,t=a.time??a.timer??a.t;
 // A missed cut can leave hit false and a previous cut can leave it true after a shot.
 // The captain's last committed aim duration is retained through the reload.
 const move=e.choir?'toll':e.hook?(p==='sweep'?'sweep':'thrust'):e.gear?(a.bash?'bash':'beam'):(p==='aim'||p==='reload'&&e.windMax>.9?'volley':'sweep');
 if(e.captain&&p==='reload'&&move==='sweep'||e.gear&&p==='recover'&&t<.81)return {phase:'Recover',move,key:move,remaining:t};
 if(e.gear&&p==='recover')return {phase:'Attack',move,key:move,remaining:t-.81};
 if(e.hook&&p==='throw')return {phase:'Attack',move,key:move,remaining:Math.max(.08,((a.admiral?590:506)-a.reach)/780)};
 if(e.choir&&p==='inhale')return {phase:'Windup',move,key:move,remaining:t+.63};
 if(p==='wind'||p==='aim'||(p==='sweep'||p==='haul')&&e.windT>0)return {phase:'Windup',move,key:move,remaining:t};
 if(['wave','cut'].includes(p)||p==='reload'&&e.captain)return {phase:'Attack',move,key:move,remaining:t};
 if(['slip','reel','pin'].includes(p))return {phase:'Recover',move,key:move,remaining:t};
 return normal
}
