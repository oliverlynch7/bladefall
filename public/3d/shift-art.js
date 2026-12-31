import * as T from './three.module.js';
import {district,clamp} from './chapter-art.js?v=2465';

let active;
const iron='#352e36',brass='#eeab49',rim='#883d22',heat='#ffe57d',coal='#1c1d2a',sky='#87f4ed';
function crank(a,x,y,z,clr){
 a.mesh(({box,drum})=>{
  drum(iron,0,16,0,27,32,27);drum(clr,0,32,0,32,6,32);
  box(coal,0,41,0,8,15,11);
 },x,y,z);
 return a.mesh(({drum,box})=>{
  drum(brass,0,15,0,4,34,4);box(clr,0,32,0,21,9,9);
 },x,y+42,z);
}
function siding(a,g,k){
 const {mesh,person}=a;
 mesh(({drum,box,rail})=>{
  box(iron,-1440,149,-1604,434,18,352);
  for(const z of [-1742,-1784])box(iron,-1748,147,z,1360,19,17);
  for(let x=-2400;x<-1070;x+=58)box(rim,x,157,-1763,15,6,90);
  for(const z of [-1742,-1784])box(brass,-1748,161,z,1360,5,5);
  for(const x of [-806,-846]){
   const z=x===-806?-1674:-1891,y=x===-806?114:102;
   drum(iron,x,y+9,z,36,19,36);
   drum(brass,x,y+32,z,21,35,21);
   for(let i=0;i<(x===-806?1:2);i++){
    const dx=x+(x===-806?0:i?11:-11);
    drum(rim,dx,y+61,z,13,49+i*13,13);
    drum(heat,dx,y+77+i*6,z,17,9,17);
    rail(brass,[dx,y+77+i*6,z],[dx-37,y+67,z+14],2);
    drum(sky,dx-37,y+61,z+14,6,19,6);
   }
  }
 });
 const gate=mesh(({box,rail})=>{
  for(const x of [-2040,-1110]){
   box(iron,x,186,-1710,26,281,25);
   box(rim,x,295,-1710,45,23,45);
   box(brass,x,259,-1710,34,9,34);
   rail(iron,[x,243,-1710],[x+(x===-1110?-104:104),337,-1710],8);
  }
  box(iron,-1575,334,-1710,1023,20,25);
  for(let i=0;i<17;i++)box(i%2?coal:brass,-1950+i*46,335,-1695,30,17,6,0,0,.42);
 });
 gate.position.z=385;
 const spur=mesh(({box,rail})=>{
  for(const [i,b] of k.boards.entries()){
   const {x,h,z}=b;
   box(iron,x,h-10,z,91,15,174);
   for(let j=-1;j<=1;j++)box(i%2?'#885638':'#70442d',x+j*26,h-2,z,24,5,168);
   for(const d of [-70,70]){
    box(brass,x,h,z+d,78,3,4);
    if(i%2===0){
     box(iron,x,h+15,z+d,8,32,9);box(sky,x,h+33,z+d,9,7,10);
     if(i>0)rail(brass,[x,h+28,z+d],[x+164,h+13,z+d+72],2);
    }
   }
  }
 });
 const train=mesh(({box,drum,gem})=>{
  for(let i=0;i<4;i++){
   const x=-i*159;
   box(iron,x,22,0,157,18,70);
   for(const dx of [-45,45])drum(iron,x+dx,14,0,26,88,26,Math.PI/2);
   for(const z of [-34,34]){
    box(rim,x,50,z,138,43,6);box(brass,x,73,z,142,5,8);
    for(const dx of [-48,0,48])box(iron,x+dx,51,z*1.12,8,48,4);
   }
   if(!i){
    drum(iron,x,50,0,63,124,63,0,0,Math.PI/2);drum(iron,x+31,81,0,22,48,22);
    drum(brass,x+31,104,0,31,9,31);box(iron,x-47,94,0,46,34,60);
    box(heat,x-45,96,0,33,16,63);box(rim,x-47,115,0,61,9,85);
   }else for(let j=0;j<5;j++)gem(j%3?coal:'#f85c12',x-47+22*j,62+j%2*7,j%2?12:-8,46,43,50);
  }
 },0,163,-1763);
 // Hide a foreground load only where it cuts across the view of the bridge.
 const eye=new T.Vector3(),aim=new T.Vector3(),segment=new T.Line3(eye,aim),sample=new T.Vector3();
 function blocks(x,z,w,top){
  if(!eye.z||Math.abs(eye.z-aim.z)<.001)return false;
  const t=(z-eye.z)/(aim.z-eye.z);
  if(t<-.1||t>1.1)return false;
  segment.at(clamp(t),sample);return sample.y<top+34&&Math.abs(sample.x-x)<w+32;
 }
 return (dt,cam)=>{
  eye.setFromMatrixPosition(cam.matrixWorld);aim.set(g.p.x,g.p.y+41,g.p.z);
  const f=g.storyState.flags;
  gate.visible=!blocks(-1575,-1325,518,350);
  spur.visible=k.open===true;
  train.position.x=window.BFShift.track(f,k);
  train.visible=!blocks(train.position.x-233,-1763,325,286);
  person('whistler','iron_worker2',k.open?{x:-866,y:101,z:-1778,yaw:1.45}:null,dt,
   {work:k.signal>0&&k.signal<2?.87:.14},{coat:'apron',cloth:'#40666f',prop:'hammer'});
 };
}
function belt(a,g,k){
 const {mesh}=a;
 const horn=mesh(({rail,drum})=>{
  rail(iron,[0,0,0],[0,92,0],7);
  for(let i=0;i<7;i++){
   const r=11+i*i*.93;
   drum(i===6?heat:brass,-i*5,89+i*6,0,r,10,r,0,0,.78);
  }
  drum(iron,-33,129,0,41,6,41,0,0,.78);
  drum(heat,-35,131,0,17,7,17,0,0,.78);
 },-201,260,-6320);
 const lever=crank(a,171,260,-6380,sky);
 mesh(({box,drum,rail})=>{
  box(iron,0,249,-6860,850,20,208);
  box(coal,0,260,-6464,202,4,645);
  for(const s of [-1,1]){
   box(brass,s*102,262,-6464,6,5,648);
   for(let i=0;i<18;i++)drum(rim,s*111,264,-6157-i*36,13,19,13,0,0,Math.PI/2);
   const x=s*368;
   box(iron,x,359,-6779,41,417,62);
   for(let j=0;j<4;j++)box(rim,x,283+j*80,-6779,51,25,70);
   rail(iron,[x,384,-6779],[x*.45,562,-6779],14);
   box(heat,x,437,-6743,18,78,10);
  }
  box(iron,0,553,-6779,807,33,62);
  for(let j=0;j<15;j++)box(j%2?rim:brass,j*47-337,553,-6745,34,24,9,0,0,.35);
 });
 const strips=mesh(({box})=>{
  for(let i=-3;i<=3;i++)for(const s of [-1,1])box(brass,s*35,0,i*76,75,2,10,0,s*.43);
 });
 return ()=>{
  const f=g.storyState.flags,r=f['gf.reverse'];
  horn.rotation.z=f['gf.horn']?1.38:0;
  lever.rotation.z=r?-.87:.87;
  strips.rotation.y=r?Math.PI:0;
  strips.position.set(0,264,-6464+(k.t*94%76-38)*(r?-1:1));
 };
}
// Short return pipe along the west rail. Keep the sightline above the
// horizontal section free for a player walking behind the cooled pipe.
function returnPipe(a,k){
 const {x,y,z}=window.BFFurnaceColossus.pipe;
 const steel='#394754';
 a.mesh(({drum})=>{
  for(const sign of [-1,1]){
   const at=sign*45;
   drum(coal,at,5,0,44,10,44);
   drum(rim,at,11,0,41,4,41);
   drum(steel,at,20,0,30,16,30);
   for(let i=0;i<6;i++){
    const t=i*Math.PI/3;
    drum(brass,at+17*Math.cos(t),14,17*Math.sin(t),4,4,4);
   }
   // Curved elbow, with flush banded joints at the straight union.
   const pivot=sign*25;
   for(let i=0;i<6;i++){
    const t=(i+.5)*Math.PI/12;
    drum(steel,pivot+sign*20*Math.cos(t),24+20*Math.sin(t),0,30,9,30,0,0,sign*t);
   }
   for(const d of [16,24])drum(d===24?rim:brass,sign*d,44,0,36,5,36,0,0,Math.PI/2);
  }
  drum(iron,0,44,0,30,53,30,0,0,Math.PI/2);
  drum(brass,0,44,14,19,7,19,Math.PI/2);
  drum(coal,0,44,18,15,3,15,Math.PI/2);
 },x,y,z);
 const glow=a.mesh(({drum})=>{
  drum('#ffffff',0,44,21,10,3,10,Math.PI/2);
  for(const s of [-1,1])drum('#ffffff',9*s,44,0,31,5,31,0,0,Math.PI/2);
 },x,y,z);
 const mat=glow.material.clone();glow.material=mat;k.pipeArt=true;
 const drop=a.dispose;a.dispose=()=>{delete k.pipeArt;mat.dispose();drop()};
 let last;
 return cooled=>{
  if(last===cooled)return;
  last=cooled;
  mat.color.set(cooled?'#86ddf4':'#ff9835');
  mat.emissive.set(cooled?'#165575':'#ce3708');
 };
}
function forge(a,g,k){
 const coolPipe=returnPipe(a,k);
 const {mesh}=a,e=g.boss;
 const pads=k.deck.map(p=>mesh(({box,drum})=>{
  box(iron,0,-8,0,63,15,188);
  for(let i=-3;i<=3;i++)box(i%2?rim:'#975536',0,-2,i*26,60,6,22);
  for(const s of [-1,1]){
   box(brass,s*25,2,0,6,3,184);
   drum(iron,0,-11,88*s,14,68,14,0,0,Math.PI/2);
  }
 },p.x,p.h,p.z));
 const pin=mesh(({drum,box})=>{
  drum(iron,0,.5,0,22,1,22);drum(brass,0,.29,0,30,.5,30);
  drum(rim,0,.37,0,34,.12,34);box(heat,0,.3,0,6,.38,32);
 });
 const joint=mesh(({gem,drum})=>{
  gem('#ff6423',0,0,0,104,109,102);
  for(const s of [-1,1]){
   drum(rim,0,s*29,0,80,16,80);
   drum(brass,0,s*35,0,82,5,82);
   drum(heat,0,s*20,0,100,8,100);
   drum(heat,32*s,0,0,37,27,37,0,0,Math.PI/2);
  }
  drum(heat,0,0,0,103,13,103);
 });
 const fire=joint.material.clone();
 fire.emissive.setHex(0xf53502);joint.material=fire;
 const drop=a.dispose;a.dispose=()=>{fire.dispose();drop()};
 const crane=g.storyObjects.find(o=>o.key==='fc.bucket');
 let lever,ladle,slag,cable;
 if(crane){
  lever=crank(a,crane.x,crane.y,crane.z,heat);
  mesh(({box,rail})=>{
   box(iron,-873,310,-330,42,418,50);
   rail(rim,[-873,362,-330],[-604,503,-330],16);
   box(iron,-446,512,-330,930,31,54);
   box(brass,-446,493,-330,930,9,44);
  });
  cable=mesh(({box})=>{box(coal,0,.5,0,17,1,8);box(brass,0,.6,0,20,.13,11)});
  ladle=mesh(({drum,box})=>{
   drum(iron,0,0,0,99,76,99);
   for(const s of [-1,1]){
    drum(brass,0,s*31,0,104,9,104);
    box(rim,0,18,s*51,21,67,10);
   }
   drum('#ff5915',0,38,0,93,9,93);
   drum(heat,0,43,0,68,4,68);
  });
  slag=mesh(({drum})=>{drum('#ff8327',0,-.5,0,24,1,24);drum(heat,0,-.47,6,16,.91,16)});
 }
 const vec=new T.Vector3(),up=new T.Vector3(0,1,0);
 return ()=>{
  coolPipe(!!e.dead);
  pads.forEach((m,i)=>m.position.y=k.deck[i].h);
  const bones=window.BFField?.joints.get(e),elbow=bones?.forearmL;
  const stress=window.BFFurnaceColossus.load(e);
  const left=e.fcSide!==1;
  if(elbow)elbow.getWorldPosition(vec);
  else vec.set(left?-109:109,173,-328);
  joint.visible=!!(!e.dead&&e.fcHot>0);
  joint.position.copy(vec);
  if(elbow)elbow.getWorldQuaternion(joint.quaternion);
  pin.visible=!!(!e.dead&&stress>.01);
  if(pin.visible){
   const p=k.deck[left?0:3];
   pin.position.set(p.x,p.h,p.z);
   const end=vec.clone().sub(pin.position);
   pin.scale.y=end.length()*Math.min(1,stress*2.4);
   pin.quaternion.setFromUnitVectors(up,end.normalize());
  }
  if(!crane)return;
  const t=e.fcPour||0,u=clamp(Math.min((2.55-t)/.94,t/.7)),tip=clamp(Math.min((1.63-t)/.34,(t-.7)/.29));
  lever.rotation.z=e.fcTipped?-.88:.66;
  ladle.position.set(-760+(vec.x+714)*u,408-48*u,-330+(vec.z+330)*u);
  ladle.rotation.z=-tip*1.92;
  cable.position.copy(ladle.position);cable.scale.y=494-ladle.position.y;
  slag.visible=tip>.59;
  slag.position.copy(ladle.position);slag.position.x+=45;
  slag.scale.y=(ladle.position.y-vec.y)*clamp((tip-.59)*3.6);
 };
}
export function syncShift(scene,g,dt,cam){
 const k=g?.shift||g?.colossusArena;
 if(active&&(active.k!==k||active.art.root.parent!==scene)){active.art.dispose();active=null}
 if(!k||g.zone!==4||g.hub||g.side||g.trial||g.bossRush||g.arena)return;
 if(!active){
  const art=district(scene,'Emberdeep · Shift change');
  active={k,art,tick:(k.deck?forge:k.area?belt:siding)(art,g,k)};
 }
 active.tick(dt,cam);
}
