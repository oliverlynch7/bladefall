import {canopyMaterial} from './briar-vista.js?v=2535';
import {district,trail,clamp} from './chapter-art.js?v=2465';

let current;
const brick='#b36440',butter='#ffe0a0',red='#be3a27',dark='#562e27',oak='#a06132',iron='#334652',gold='#f5b23a',cream='#fff2cd';
function build(scene,g){
 const art=district(scene,'Baker’s Row'),{mesh,person}=art,a=g.bakery;
 const {x,z,w,end,y}=BFBakery.canvas;
 const row=mesh(({box,drum,gem,rail})=>{
  for(let i=-4;i<=4;i++){
   box(i%2?'#9b7861':'#8f6d60',x+i*27,17,520,26,36,22);
   box('#d0a77c',x+i*27,36,520,26.5,4,24);
   if(Math.abs(i)>2)for(let j=0;j<5;j++)gem(j%2?'#618445':'#82a436',x+i*27+Math.sin(j)*10,37+Math.cos(j)*5,536,17,14,16);
  }
  for(const s of [-1,1]){
   box(dark,x+s*65,105,z+1,8,64,8);box(butter,x+s*65,124,z,10,9,11);
   gem(gold,x+s*65,141,z,14,16,14);
   box(oak,x+s*64,28,end,8,56,8);box(gold,x+s*64,55,end,11,9,10);
   rail(oak,[x+s*65,123,z],[x+s*64,48,end],1.4);
   for(let i=0;i<11;i++){
    const t=(i+.5)/11;box([red,butter,'#1d858d'][i%3],x+s*65,111-t*75,z+(end-z)*t,1.5,22,16,.18);
   }
  }
  // Loaves cut on the diagonal, an oven in the west wall and a wheel of rye.
  box('#643e36',-665,32,522,34,64,91);box('#3c2522',-683,29,522,3,32,59);
  drum(brick,-674,57,522,91,21,42,0,0,Math.PI/2);
  box('#ff8d25',-685,17,522,4,5,49);
  for(let i=-2;i<=2;i++)gem(gold,-686,22,522+i*9,4,17+5*Math.sin(i),10);
  box(oak,-568,26,422,104,7,33);
  for(const dx of [-44,44])box(dark,-568+dx,13,422,6,26,24);
  for(let i=-2;i<=2;i++){
   gem('#d48028',-568+i*19,34,422,20,15,30,0,.26);
   for(const t of [-5,3])box(butter,-568+i*19,41,422+t,9,1.6,2,0,.5);
  }
  for(const [u,v] of [[-870,404],[-714,353],[-558,218],[-448,345]]){
   box('#74482c',u,4,v,65,9,47);
   for(let j=0;j<4;j++)for(let k=0;k<3;k++){
    const X=u-23+j*15,Z=v-15+k*15,Y=16+3*Math.sin(j*k);
    gem(j%2?'#608843':'#85ab42',X,Y,Z,20,19,17);
    gem([gold,cream,'#d95e47'][(j+k)%3],X+2,Y+9,Z,9,8,10);
   }
  }
 },0,0,0);
 const canvas=mesh(({box,drum})=>{
  for(let i=-4;i<=4;i++){
   box(i%2?butter:red,i*w/9,0,-.5,w/9,4,1);
   box(i%2?'#c17a37':'#95291d',i*w/9,-2,-.5,w/9,2,.999);
  }
 },x,y,z);
 canvas.rotation.x=-Math.atan2(y,z-end);
 const roll=mesh(({drum})=>{
  for(let i=-4;i<=4;i++)drum(i%2?cream:red,i*w/9,0,0,19,w/9,19,0,0,Math.PI/2);
  drum(dark,0,0,0,6,139,6,0,0,Math.PI/2);
 },x,y,z);
 const orchard=mesh(({gem,drum})=>{
  for(const [X,Z] of [[47,-324],[219,-327],[288,-148],[70,-116]]){
   if(X!==219)drum('#795139',X,47,Z,12,96,14);
   for(let i=0;i<6;i++){
    const u=X+Math.cos(i*1.04)*33,v=Z+Math.sin(i*1.04)*31;
    gem(i%2?'#7fa542':'#629043',u,100+Math.sin(i*9)*10,v,73,72,73);
    for(let j=0;j<3;j++)gem(j===1?'#ffaa2f':'#cc3c1c',u+Math.cos(j+i)*21,72+j*6,v+Math.sin(j+i)*26,11,13,11);
   }
  }
 });
 const focus=orchard.position.clone();
 orchard.material=canopyMaterial(orchard.material,focus);
 const ford=mesh(({box,gem})=>{
  // Recessed race with stepping boards on the existing crossing lines.
  box('#2e8290',152,2,-46,603,4,43);
  box('#56a7a4',-127,2,33,43,4,115);
  for(const s of [-1,1])for(let j=0;j<20;j++)box(j%2?'#8e7460':'#b59a7d',-133+j*30,3,-46+s*23,29,7,5);
  for(const u of [445])for(let j=-2;j<=2;j++)box(j%2?'#81532e':'#a96d38',u+j*14,8,-46,13.4,5,71);
  for(const u of [-91,119,352])for(let j=-2;j<=2;j++)gem('#92d5bf',u-j*6,4,-46+j*6,18,2,1.8);
  for(const dx of [-32,32])box(dark,387+dx,20,-55,9,40,11);
  box(dark,387,40,-56,79,10,9);
 });
 const wheel=mesh(({drum,box})=>{
  for(let i=0;i<12;i++){
   const t=i*Math.PI/6;
   box(i%3?oak:gold,-Math.sin(t)*31,Math.cos(t)*31,0,17,6,20,0,0,t);
   if(i<6)box(dark,0,0,0,4,61,5,0,0,t);
  }
  drum(gold,0,0,0,15,30,15,Math.PI/2);
 },387,39,-68);
 const boat=mesh(({box,drum})=>{
  box(oak,0,0,0,29,9,40);
  for(const dx of [-12,12])box(dark,dx,5,0,5,9,42);
  for(let j=-1;j<=1;j++)drum(cream,0,11,j*11,12,23,12,0,0,Math.PI/2);
  box(red,0,17,0,5,3,32);box(red,0,17,0,21,4,6);
 });
 const wagon=mesh(({box,drum,gem})=>{
  box(dark,0,32,0,86,9,142);
  for(const s of [-1,1]){
   for(let i=0;i<3;i++)box(i%2?oak:'#bf8641',s*43,43+i*11,0,7,10,143);
   for(const k of [-1,1]){
    box(iron,s*47,48,k*56,4,43,7);
    drum(dark,s*51,22,k*44,46,9,46,0,0,Math.PI/2);
    drum('#ba844c',s*51,22,k*44,36,11,36,0,0,Math.PI/2);
    drum(gold,s*51,22,k*44,13,15,13,0,0,Math.PI/2);
   }
   box(oak,0,50,s*66,86,28,8);
  }
  for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++)gem(i===0?red:butter,j*24,59,i*24,34,44,39);
  box(red,0,60,72,29,45,3);box(cream,0,62,74,7,22,2);box(cream,0,62,74,22,7,2.3);
 });
 const wraps=[-330,-265].map((x,i)=>mesh(({box})=>{
  box(i?cream:'#ccbe9e',0,0,0,29,5,20);box(red,0,3,0,5,2,15);box(red,0,3,0,15,2.3,5);
 },x,33,232));
 function tick(dt){
  const reduce=window.__BF3.meta.reduceMotion,p=g.p;
  const near=p.z>-1360;row.visible=near;orchard.visible=ford.visible=wheel.visible=near;
  focus.set(p.x,p.y+35,p.z);
  const fall=clamp(a.family==null?0:reduce?1:a.family*1.8);
  canvas.visible=near&&fall>0;canvas.scale.z=Math.max(.1,Math.hypot(y,z-end)*fall);
  roll.visible=near;roll.position.set(x,y+6-y*fall,z+(end-z)*fall);
  for(let i=0;i<3;i++){
   const start=[x-48+i*44,i===0?93:82,z+22+i*19],time=(a.family??0)-.47-i*.69;
   const q=trail([start,[x,y,z],[x+6,1,end],[-677,0,282],[-417,0,282],[-393-i*39,0,208+i*21,1.9]],time*140);
   if(time<=0)q.yaw=1.6;
   person('family'+i,['roadbaker','townkite','townskip'][i],q,dt,{expression:a.open?'h':'w',chat:!i&&(a.family!=null&&a.family<2||a.family>9&&a.family<12)?1:0},{prop:'none'});
  }
  const float=a.barge;
  wheel.rotation.z=float==null||reduce?0:float*.85;
  boat.visible=near&&float!=null;
  if(boat.visible){
   const q=trail([[356,9,-46],[-127,9,-46],[-127,9,74]],float*135);
   boat.position.set(q.x,q.y+(reduce?0:Math.sin(float*5)*.9),q.z);boat.rotation.y=q.yaw;
  }
  const f=g.storyState.flags;
  wagon.visible=p.z<-3080&&(!f['briar.depart']||a.wagon!=null);
  if(wagon.visible){
   const q=trail([[-367,160,-4127],[-209,160,-4146],[-209,160,-4348],[-220,160,-4496],[-278,160,-4577,-.23]],(a.wagon??0)*144);
   wagon.position.set(q.x,q.y,q.z);wagon.rotation.y=q.yaw;
  }
  for(let i=0;i<2;i++){
   const t=clamp(((a.beds??0)-i*.95-.4)/1.3),ease=reduce?Math.floor(t):t*t*(3-2*t);
   const x=-330+i*65;
   const q={x,y:26-19*ease,z:249-5*ease,yaw:0};
   const actor=person('patient'+i,i?'roadtrader':'roadmason',q,dt,{seated:ease,expression:ease>.5?'h':'w',chat:t>.6&&a.beds<4?1:0},{prop:'bandage',gesture:'care'});
   if(actor)actor.root.rotation.x=-Math.PI*.5*(1-ease);
   wraps[i].visible=near;wraps[i].position.z=224-32*ease;wraps[i].position.y=37-14*ease;
  }
 }
 return {...art,tick,a,dispose(){orchard.material.dispose();art.dispose()}};
}
export function syncBakery(scene,g,dt){
 if(current&&(current.a!==g?.bakery||current.root.parent!==scene)){current.dispose();current=null}
 if(!g?.bakery)return;
 current??=build(scene,g);
 current.tick(dt);
}
