import * as T from './three.module.js';
// Bounded shared batches: clean silhouettes and directional wakes, never striped spheres.
const CAP=768,root=new T.Group(),pose=new T.Object3D(),tint=new T.Color(),forward=new T.Vector3(0,0,1),direction=new T.Vector3();
root.name='Projectile art';
const cone=new T.ConeGeometry(1,2,10);cone.rotateX(Math.PI/2);
const shaft=new T.CylinderGeometry(.32,.65,2,16);shaft.rotateX(Math.PI/2);
const geometries={round:new T.SphereGeometry(1,20,14),shaft,gem:new T.OctahedronGeometry(1),seed:new T.IcosahedronGeometry(1,1),tip:cone,bar:new T.BoxGeometry(1,1,1),ring:new T.TorusGeometry(1,.065,6,24)};
const batches={};
for(const [name,geometry] of Object.entries(geometries)){
 const material=new T.MeshBasicMaterial({color:0xffffff,transparent:name==='ring',opacity:name==='ring'?.65:1,depthWrite:name!=='ring',toneMapped:false});
 // Fixed faceted shading stays readable in dark arenas without needing a light per shot.
 material.onBeforeCompile=shader=>{shader.vertexShader='varying vec3 artNormal;\n'+shader.vertexShader;shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nartNormal=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*normal);');shader.fragmentShader='varying vec3 artNormal;\n'+shader.fragmentShader;shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>','outgoingLight*=0.65+0.35*max(0.0,dot(normalize(artNormal),normalize(vec3(-0.4,0.8,0.6))));\n#include <opaque_fragment>');};
 const mesh=new T.InstancedMesh(geometry,material,CAP);mesh.name='Projectile '+name;mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(mesh);batches[name]={mesh,n:0};
}

const impacts=[];
window.__inkImpact=(world,pr)=>{
 if(pr.owner!=='player'||world!==window.__BF3?.G||window.__BF3.meta?.particles===false)return;
 if(impacts.length>=24)impacts.shift();
 impacts.push({world,start:world.time,c:colors[pr.fxClass]||pr.color||'#fcdea2',s:Math.min(14,pr.size||6),_artRotation:new T.Quaternion(),_artPosition:new T.Vector3(pr.x,pr.y,pr.z)})
};
function contact(world,time,low){
 for(let j=impacts.length-1;j>=0;j--){
  const hit=impacts[j],q=(time-hit.start)/.31;
  if(hit.world!==world||!(q>=0&&q<1)){impacts.splice(j,1);continue}
  const radius=hit.s*(.45+2.7*Math.sqrt(q)),k=1-q;
  part('round',hit,0,0,0,hit.s*k,hit.s*k,hit.s*k,'#fff6d3');
  if(window.__BF3?.meta?.reduceMotion)continue;
  for(let i=0;i<(low?3:7);i++){
   const a=6.283*i/(low?3:7);
   part('gem',hit,radius*Math.cos(a),radius*Math.sin(a)-q*q*6,Math.sin(3*a)*radius*.7,k*hit.s*.52,k*.85,k*.9,i%2?hit.c:'#fff1cf',a)
  }
 }
}
let drawn=new WeakSet();const thrown=new Map();
const colors={mage:'#ae87ff',pyromancer:'#ff762c',necromancer:'#80dcac',warlock:'#bc5bcb',chronomancer:'#f1c475',stormcaller:'#70d9ff',paladin:'#ffe5a0',reaper:'#b18ae4',ninja:'#d96879',ranger:'#a9dda0',pirate:'#e6b76c',skylancer:'#a4e5f5'};
const supported=new Set(['orb','runeorb','fireball','glob','light','spark','shard','lance','arrow','bolt','cannonball','spellEdge']);
const throws=new Set(['axe','scythespin','javelin','dagger']);
function part(kind,pr,x,y,z,sx,sy,sz,color,roll=0,yaw=0){
 const b=batches[kind];if(b.n>=CAP)return;
 pose.position.set(x,y,z).applyQuaternion(pr._artRotation).add(pr._artPosition);
 pose.quaternion.copy(pr._artRotation);if(roll)pose.rotateZ(roll);if(yaw)pose.rotateY(yaw);
 pose.scale.set(sx,sy,sz);pose.updateMatrix();b.mesh.setMatrixAt(b.n,pose.matrix);b.mesh.setColorAt(b.n,tint.set(color));b.n++;
}
function release(record){record.cancelled=true;if(record.model){record.model.removeFromParent();record.model.userData.disposeProjectile?.();}}
export function syncProjectiles(scene){
 drawn=new WeakSet();const g=window.__BF3?.G;if(root.parent!==scene)scene.add(root);for(const b of Object.values(batches))b.n=0;
 const live=new Set(g?.projectiles||[]),low=window.__BF3?.meta.quality==='low',limit=low?40:120,time=g?.time||0;let count=0,weapons=0;
 for(const [pr,record] of thrown){if(record.model)record.model.visible=false;if(!live.has(pr)){release(record);thrown.delete(pr);}}
 for(const pr of live){
  if(count>=limit)continue;
  direction.set(pr.vx||0,pr.vy||0,pr.vz||0);if(direction.lengthSq()<.001)direction.set(0,0,1);direction.normalize();
  pr._artRotation=pr._artRotation||new T.Quaternion();pr._artRotation.setFromUnitVectors(forward,direction);
  pr._artPosition=pr._artPosition||new T.Vector3();pr._artPosition.set(pr.x,pr.y,pr.z);
  if(throws.has(pr.shape)&&pr.weapon){
   let record=thrown.get(pr);
   if(!record&&thrown.size<(low?12:24)&&window.__makeThrownWeapon){record={cancelled:false,model:null};thrown.set(pr,record);window.__makeThrownWeapon(pr.weapon).then(model=>{if(!model)return;if(record.cancelled){model.userData.disposeProjectile?.();return;}record.model=model;root.add(model);}).catch(()=>{});}
   if(record?.model){const model=record.model;model.visible=true;model.position.copy(pr._artPosition);model.quaternion.copy(pr._artRotation);
    if(pr.shape==='axe')model.rotateX((pr.spin||time*9));
    if(pr.shape==='scythespin'){model.rotateX(Math.PI/2);model.rotateY((pr.spin||time*9));}
    drawn.add(pr);weapons++;count++;continue;
   }
  }
  if(!supported.has(pr.shape))continue;
  const skill=!!pr.fxSkill,cls=pr.fxClass,shape=pr.shape,s=Math.max(2,Math.min(28,pr.size||7));
  const c=skill?(colors[cls]||pr.color||'#acbfff'):(pr.color||'#acbfff');
  const bright=tint.set(c).lerp(new T.Color('#fff8e7'),.62).getStyle();
  const isArrow=shape==='arrow'||shape==='bolt'||(skill&&cls==='ranger'),isStar=skill&&cls==='ninja';
  if(!low&&pr.owner==='player'&&window.__BF3?.meta?.particles!==false&&!window.__BF3?.meta?.reduceMotion){
   const curl=cls==='stormcaller'?1.9:cls==='chronomancer'?.42:1;
   for(let j=0;j<5;j++){
    const angle=time*8*curl+j*.82,radius=(isArrow?.34:.92)*s*(1-.12*j);
    part('gem',pr,radius*Math.cos(angle),radius*Math.sin(angle),-s*(1.4+j*.85),s*.105,s*.105,s*(.83-.105*j),j%2?c:bright)
   }
   if(skill&&!isArrow&&!isStar)part('ring',pr,0,0,-s*.65,s*1.14,s*1.14,s*.35,bright,time*4,.38)
  }
  if(shape==='spellEdge'){
   for(let i=-5;i<=5;i++){
    const u=i/5,w=1-Math.abs(u)*.72;
    part('gem',pr,i*3.6,i*1.05,-11*u*u,3.82,w*1.9,3.1*w,c,.27,.95*u);
    if(!low)part('gem',pr,i*3.6,i*1.05,1.7-11*u*u,3.8,w*.78,1.25*w,'#fff7e1',.27,.95*u);
   }
  }
  else if(isStar){for(let k=0;k<4;k++)part('gem',pr,0,0,0,s*.34,s*.16,s*1.5,k%2?bright:'#c5d4df',0,time*16+k*Math.PI/2);}
  else if(isArrow){
   part('bar',pr,0,0,-3,.94,.94,23,'#edb354');
   part('gem',pr,0,0,9,2.8,2.8,5.6,skill?bright:'#75ffb4');
   for(let k=0;k<2;k++)part('gem',pr,0,0,-11,2.65,.46,4.3,skill?c:'#397e72',k*Math.PI/2);
  }
  else if(shape==='cannonball'){part('seed',pr,0,0,0,s,s,s,'#333e4c');part('bar',pr,0,s*.6,-s*.5,s*.16,s*.16,s*.8,'#f4b85c');}
  else if(skill&&cls==='mage'){
   if(pr.fxSkill==='m_beam'){part('shaft',pr,0,0,-s*.5,s*.45,s*.45,s*4.8,bright);for(let k=0;k<2;k++)part('ring',pr,0,0,-s*(1+k),s*.5,s*.5,s*.3,c);}
   else{part('round',pr,0,0,0,s*.72,s*.72,s*.92,c);part('round',pr,0,0,s*.5,s*.36,s*.36,s*.6,bright);for(let k=0;k<3;k++){const a=time*5+k*2.094;part('round',pr,Math.cos(a)*s*.85,Math.sin(a)*s*.85,-s*.45,s*.16,s*.16,s*.23,bright);}}
  }else if(skill&&cls==='chronomancer'){
   part('gem',pr,0,0,0,s*.35,s*.35,s*1.7,bright);
   for(let k=0;k<2;k++){part('ring',pr,0,0,-k*s*.8,s*(.85+k*.3),s*(.85+k*.3),s*.7,c);const a=time*3+k*Math.PI;part('gem',pr,Math.cos(a)*s,Math.sin(a)*s,-k*s*.8,s*.18,s*.18,s*.35,bright);}
  }else if(skill&&cls==='warlock'){
   part('seed',pr,0,0,0,s*.55,s*.55,s*1.3,'#251c39');
   for(let k=0;k<3;k++){const a=k*2.094+time*2;part('gem',pr,Math.cos(a)*s*.7,Math.sin(a)*s*.7,-s*.4,s*.18,s*.24,s*1.5,c,a);}
  }else if(shape==='fireball'||cls==='pyromancer'){
   part('seed',pr,0,0,s*.2,s*.75,s*.75,s,c);part('gem',pr,0,0,s*.7,s*.38,s*.38,s*.65,'#ffe6a3');
   for(let k=0;k<3;k++){const a=k*2.094;part('gem',pr,Math.cos(a)*s*.35,Math.sin(a)*s*.35,-s,s*.3,s*.3,s*(1.1+.2*Math.sin(time*12+k)),'#d84d23');}
  }else if(shape==='lance'||shape==='shard'||shape==='spark'||cls==='stormcaller'){
   part('gem',pr,0,0,0,s*.32,s*.32,s*2.2,c);part('gem',pr,0,0,s*.6,s*.13,s*.13,s*1.55,bright);
   if(shape==='spark'||cls==='stormcaller')for(let k=0;k<2;k++)part('bar',pr,(k?1:-1)*s*.35,0,-s*.5,s*.25,s*.12,s*1.6,c,(k?1:-1)*.5);
  }else if(shape==='light'||cls==='paladin'){
   part('gem',pr,0,0,0,s*.45,s*.45,s*1.45,bright);part('bar',pr,0,0,-s*.3,s*1.8,s*.16,s*.25,c);part('ring',pr,0,0,-s*.8,s*.75,s*.75,s*.75,c);
  }else{
   part('seed',pr,0,0,0,s*.75,s*.75,s*(shape==='glob'?.85:1.15),cls==='warlock'||pr.el==='void'?'#29223d':c);part('gem',pr,0,0,s*.55,s*.3,s*.3,s*.7,bright);
   if(skill)for(let k=0;k<2;k++)part('gem',pr,(k?1:-1)*s*.75,0,-s*.6,s*.18,s*.3,s,c);
  }
  if(!isArrow&&!isStar&&shape!=='cannonball')for(let k=0;k<(low?1:3);k++){const a=time*2+k*2.094;part('gem',pr,Math.sin(a)*s*.22,Math.cos(a)*s*.22,-s*(2+k*.35),s*(.16-k*.035),s*(.16-k*.035),s*(1.65-k*.15),k?c:bright);}
  drawn.add(pr);count++;
 }
 contact(g,time,low);
 let calls=0;for(const b of Object.values(batches)){b.mesh.count=b.n;b.mesh.visible=b.n>0;if(b.n){calls++;b.mesh.instanceMatrix.needsUpdate=true;if(b.mesh.instanceColor)b.mesh.instanceColor.needsUpdate=true;}}
 window.__projectileArtStats={count,weaponModels:weapons,batches:calls,instances:Object.fromEntries(Object.entries(batches).map(([k,b])=>[k,b.n])),pendingWeapons:thrown.size};
}
window.__projectile3dDrawn=pr=>drawn.has(pr);
