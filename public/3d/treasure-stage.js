import * as T from './three.module.js';
const grades={common:['#ded8bf',4],uncommon:['#87f5a2',8],rare:['#59c6ff',12],epic:['#ce8aff',18],legendary:['#ffbf46',28]};
const active=[],vaults=new Map();
function release(root){
 const assets=new Set();
 root.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.geometry)assets.add(o.geometry);if(o.material)for(const m of [o.material].flat())assets.add(m)});
 for(const a of assets)a.dispose();
 root.removeFromParent();
}
// No claims or inventory writes here. A queued result may outlive the room.
window.__bfFoundTreasure=(world,ch,item,grade)=>{
 if(!world?.p||window.__BF3.meta.reduceMotion)return;
 active.push({world,site:world.enemies,ch,item,grade,at:world.time});
 if(active.length>4){const old=active.shift();if(old.root)release(old.root)}
};
function reward(scene,a,model){
 const [color,n]=grades[a.grade]||grades.common;
 const root=a.root=new T.Group(),ch=a.ch;
 root.position.set(ch.x,(ch.y||0)+8,ch.z);scene.add(root);
 const item=a.item.weapon&&model(a.item.weapon);
 if(item){root.add(item);a.model=item}
 const pieces=a.shower=new T.InstancedMesh(new T.OctahedronGeometry(),new T.MeshBasicMaterial({color}),n);
 pieces.frustumCulled=false;root.add(pieces);
 const tier=a.style=n;
 if(tier>=12){
  const beam=a.beam=new T.Mesh(new T.CylinderGeometry(6,21,1,9),new T.MeshBasicMaterial({color,transparent:true,opacity:.31,blending:T.AdditiveBlending,depthWrite:false}));
  root.add(beam);
 }
}
const stamp=new T.Object3D();
function reveal(a,v){
 const n=a.style,k=Math.min(1,v*6,(1-v)*4);
 if(a.model){
  a.model.scale.setScalar((53+n)*k/a.model.userData.extent);
  a.model.rotation.set(.15,Math.PI*(1-(1-v)**3)*2.13,-.64);
  a.model.position.y=26+55*(1-(1-v)**4)+Math.sin(v*10)*4;
 }
 if(a.beam){a.beam.scale.y=140*k;a.beam.position.y=70*k;a.beam.material.opacity=(1-v)*.28}
 for(let i=0;i<n;i++){
  const angle=i*2.4+(n===18?7*v:n===28?2*v:0),u=v*(1+i%4*.12);
  const r=n===28?15+v*66:n===18?33+Math.cos(i*4+v*8)*11:6+v*(30+i%4*6);
  const lift=n===28?Math.sin(Math.min(1,u)*2.6)*102:n===18?u*98:Math.sin(Math.min(1,u)*3.14)*(26+n*3);
  stamp.position.set(Math.cos(angle)*r,lift+12+i%5*4,Math.sin(angle)*r);
  stamp.scale.set(2*k,(n>=12?5:2)*k,2*k);stamp.rotation.z=n===28?angle:angle*v;
  stamp.updateMatrix();a.shower.setMatrixAt(i,stamp.matrix);
 }
 a.shower.instanceMatrix.needsUpdate=true;
}
// Open on the approach side and overhead. The chamber dresses only the
// existing final landing, preserving the timed route, jumps and return exit.
function vault(scene,ch,g){
 const room=new T.Group();scene.add(room);room.position.set(ch.x,ch.y||0,ch.z);
 const material=new Map(),block=new T.BoxGeometry(),gem=new T.OctahedronGeometry(.5);
 const color=grades[ch.rarity]?.[0]||'#f5c863',brass='#e8ba60',navy='#20354c';
 function add(geo,x,y,z,w,h,d,c,lit=false){
  if(!material.has(c))material.set(c,lit?new T.MeshBasicMaterial({color:c}):new T.MeshLambertMaterial({color:c}));
  const m=new T.Mesh(geo,material.get(c));m.position.set(x,y,z);m.scale.set(w,h,d);room.add(m);return m;
 }
 const sprint=ch.bonus,R=sprint?91:62;
 const beams=[];
 for(const side of [-1,1]){
  for(const back of (sprint?[-1,1]:[-1])){
   const x=side*R,z=back*(R-10);
   add(block,x,45,z,13,90,13,navy);
   for(const y of [9,22,74,92])add(block,x,y,z,17,5,17,brass);
   beams.push(add(gem,x,110,z,20,31,20,color,true));
   add(block,x,54,z+7,3,29,2,color,true);
  }
  if(sprint){
   add(block,side*R,13,0,10,24,142,navy);
   add(block,side*R,25,0,12,4,142,brass);
   add(block,side*49,1,4,4,.6,176,brass);
   for(let i=0;i<8;i++)add(gem,side*(62+8*Math.sin(i*5)),3,-51+12*i,13,7,10,i%2?brass:color);
  }
 }
 if(sprint){
  add(block,0,126,-81,199,12,19,navy);
  add(block,0,133,-81,202,4,23,brass);
  add(gem,0,127,-68,42,48,10,brass);
  add(gem,0,127,-62,24,30,5,color,true);
  const runner=add(block,0,.6,4,92,.48,176,'#5f243d');runner.receiveShadow=true;
 }
 return {room,g,beams};
}
export function treasureStage(scene,g,model){
 for(let i=active.length-1;i>=0;i--){
  const a=active[i],v=g?(g.time-a.at)/2.15:2;
  if(g!==a.world||g.enemies!==a.site||v>=1||v<0||window.__BF3.meta.reduceMotion){
   if(a.root)release(a.root);active.splice(i,1);continue;
  }
  if(!a.root)reward(scene,a,model);
  reveal(a,v);
 }
 for(const [ch,v] of vaults){
  if(g!==v.g||!g.chests?.includes(ch)||v.room.parent!==scene){release(v.room);vaults.delete(ch)}
 }
 for(const ch of g?.chests||[]){
  if(!(g.bonusActive&&ch.bonus||ch.rewardKey?.includes(':excursion:')))continue;
  if(!vaults.has(ch))vaults.set(ch,vault(scene,ch,g));
  const {room,beams}=vaults.get(ch);
  room.visible=Math.hypot(ch.x-g.p.x,ch.z-g.p.z)<880;
  if(room.visible)for(const q of beams)q.rotation.y=window.__BF3.meta.reduceMotion?0:g.time;
 }
}
