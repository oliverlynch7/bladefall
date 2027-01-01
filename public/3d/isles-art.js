import * as T from './three.module.js';
import {yard} from './frontier-art.js?v=2443';
const {sin,cos,PI,abs,max,min}=Math;
const twopi=PI*2,ivory='#f4e6b8',silk='#dc523c',brass='#d59537',light='#ffdf79',cobalt='#197390',sea='#1d9a95',
 stone='#b5937a',wood='#8c5437',pine='#633f39',iron='#2a2c43',jade='#599950',onyx='#172035',rose='#e9707c';
const rand=i=>{const n=sin(i*379.17)*6951;return n-Math.floor(n)};
function sailor(k,x,y,z){
 k.person(x,y,z,sea,'#6d3731',1.27);k.post(iron,x,y+58,z,28,4);
 k.part('taper','cloth',brass,x,y+63,z,21,9,19);
 k.rope(ivory,[x-13,y+44,z+6],[x+9,y+26,z+10],4);
 k.part('ring','metal',light,x,y+32,z+13,8,8,8);
}
export function buildPacket(root,q){
 const {kit,batch}=yard(root),a=kit(root),{x,z,won}=q;
 sailor(a,x,0,z);
 a.ship(x,-23,z-207,156,260,true);
 if(won)a.flag(x,158,z-207,sea,42,62);
 a.post(pine,x-43,59,z,6,118);a.flag(x-44,117,z,sea,38,59);
 for(let i=0;i<3;i++){
  a.box(wood,x+43+i*9,8+i*12,z,59,11,26,.2*i,'wood');
  a.rope(brass,[x+39+i*9,14+i*12,z-13],[x+39+i*9,14+i*12,z+13],3);
 }
 batch();
}
// Ribbed silk over a bowed spar. The suspended keel stays below the camera line.
function wing(k,x,y,z,color,scale){
 for(const d of [-1,1]){
  const corner=[x+103*d*scale,y+18*scale,z+39*scale];
  k.rope(brass,[x,y,z-59*scale],corner,3);
  k.rope(ivory,[x+d*32*scale,y-110*scale,z+22*scale],corner,1.7);
  k.rope(ivory,[x+d*32*scale,y-110*scale,z-26*scale],[x,y,z-59*scale],1.7);
  for(let i=0;i<11;i++){
   const t=(i+.5)/11;
   k.part('box','cloth',[0,1,7,10].includes(i)?ivory:color,x+t*100*d*scale,y+scale*(18*t+6*sin(PI*t)),z+(-3+44*t)*scale,
    10.2*scale,2.3*scale,(116-107*t)*scale,0,0,d*(.18+.19*cos(PI*t)));
  }
  for(let i=0;i<5;i++)k.part('box','cloth',i===3?light:color,x+(88+5*sin(i))*d*scale,y+(12-i*6)*scale,z+(54+i*18)*scale,8*scale,2*scale,20*scale,.32,0,d*.23);
 }
 k.rope(pine,[x,y,z-63*scale],[x,y,z+64*scale],4);
}
export function buildIsles(r){
 const I=window.BFIsles,root=new T.Group(),{kit,node,batch,own}=yard(root),a=kit(root);
 const deck=node(),dk=kit(deck),cloud=node(),sky=kit(cloud);
 // The upper atmosphere is open. Fragments of the port and moving cloud banks
 // sit below the flight paths so players can judge distances in the far camera.
 a.box('#77c3d0',0,-436,-350,12200,12,12200,0,'glow');
 for(let i=0;i<94;i++){
  const x=rand(i)*4100-2050,z=rand(i+117)*5050-2860;
  for(let j=0;j<5;j++)sky.part('bead','snow',j%2?'#f9f8ea':'#dae9f7',x+91*j,-270+rand(431*i+j)*125,z+rand(i-j)*160,257+rand(i+j)*290,122+55*j%96,224);
 }
 for(let i=0;i<41;i++){
  const x=(i%2?1:-1)*(782+rand(i)*1080),z=-2520+rand(i+87)*3870,y=rand(i+43)*498-103,v=104+rand(i+37)*295;
  a.part('rock','stone',stone,x,y-v*.31,z,v*1.13,v*.87,v*1.1,0,i);
  a.part('post','masonry',jade,x,y+v*.09,z,v,24,v);
  for(let j=0;j<5;j++){
   const X=x+cos(i+j)*v*.36,Z=z+sin(i+j)*v*.36;
   a.part('rock','stone',j%2?'#6f5d58':stone,X,y-v*.38,Z,v*.46,v*(.92+rand(j+i)),v*.43,0,j);
   a.part('rock','grass',j%2?jade:'#387451',X,y+v*.16,Z,v*.39,v*(.28+.24*rand(j+i)),v*.33,0,i);
  }
  if(i%3===0){
   a.post(stone,x,y+107,z,74,215,'masonry');a.post(ivory,x,y+195,z,94,46,'stone');
   for(let h=0;h<9;h++)a.post(iron,x+cos(h*.698)*45,196+y,z+sin(h*.698)*45,14,28);
   a.part('cap','cloth',silk,x,y+246,z,109,108,109);a.flag(x,y+322,z,sea,47,72);
  }
 }
 function lantern(x,y,z){a.post(pine,x,y+27,z,7,58);a.lamp(x,y+53,z,1.1,light)}
 for(const {x,y,z} of [I.rook,I.work,I.home])lantern(x-33,y,z);
 for(const s of r.streets){
  const {x,h:y,z,w,d,isle}=s;
  if(isle==='ship')continue;
  const grass=isle==='garden';
  for(let j=0;j<24;j++){
   const t=j*twopi/24;
   const xx=x+sin(t)*w*.4,zz=z+cos(t)*d*.4;
   a.part('rock','stone',j%3?stone:'#785049',xx,y-83,zz,136,112+rand(j+7)*49,133,0,t);
   a.part('cap','masonry','#866056',xx*.68+x*.32,y-164,zz*.68+z*.32,124,183+rand(j+3)*146,115,PI,t);
  }
  a.box(pine,x,y-28,z,w,43,d,0,'wood');
  for(let j=0;j<26;j++)a.box(grass?['#8cb35c','#92b565'][j%2]:['#b27745','#ba8558','#b97b4c'][j%3],x,y-5,z+d*((j+.5)/26-.5),w,10,d/26-.29,0,grass?'grass':'wood');
  for(let k of [-1,1]){
   const xx=x+k*(w*.5-6);
   a.box(brass,xx,y-3,z,11,8,d,0,'metal');
   for(let j=0;j<6;j++)a.post(pine,xx,y+4,z+d*(j/6-.42),10,42);
  }
 }
 // Broken quay, garden stair and kite loft.
 sailor(a,I.rook.x,0,I.rook.z);
 a.ship(-601,-20,1179,135,219,true);
 for(let i=0;i<16;i++){
  const u=i%8,v=i<8?1:-1,X=-450+v*(168+rand(i)*12),Z=780+u*37;
  a.box(i%2?pine:wood,X,6,Z,68+rand(i)*36,12,23,rand(i)*.29,'wood');
  a.post(iron,X,13,Z,6,4);
 }
 for(const d of [-1,1]){
  const x=-450+d*104;
  a.post(pine,x,33,1050,13,113);
  a.flag(x,79,1051,sea,34,64);
  for(let j=0;j<5;j++)a.box(wood,x+d*9*j,11+(j%2)*14,1020+j*3,25,20,28,.35*j,'wood');
 }
 for(let j=0;j<15;j++)a.rope(brass,[-523+7*j,1,932-6*j],[-486+7*j,1,932-6*j],2);
 for(let j=0;j<9;j++){
  const x=-540-7*j,z=809+21*j;
  a.part('rock','grass',jade,x,6,z,40,20,21);
  a.part('bead','cloth',ivory,x,15,z,9);
 }
 for(let i=0;i<9;i++){
  const x=-625+i%3*35,z=768+Math.floor(i/3)*28;
  a.post(wood,x,-12,z,20,143-i*7,'wood');a.post(brass,x,53-i*3.5,z,23,4);
 }
 a.rope(pine,[-310,0,865],[-275,181,799],12);a.flag(-282,162,803,silk);
 function tree(x,y,z,s){
  a.rope(pine,[x,y,z],[x+11,y+71*s,z],12*s);
  for(let j=0;j<5;j++){
   let X=x+cos(j*4)*34*s,Z=z+sin(j*4)*32*s,Y=y+(78+7*j)*s;
   a.rope(wood,[x+6,y+37*s,z],[X,Y,Z],5*s);
   a.part('rock','stone',[jade,'#598441','#83a947',rose,'#eea090'][j],X,Y,Z,81*s,51*s,77*s);
  }
 }
 tree(173,68,93,1.24);tree(204,68,43,.93);tree(558,68,82,1.02);
 for(let i=0;i<190;i++){
  let x=155+409*rand(i),z=30+325*rand(i+431);
  if(abs(x-342)+abs(z-188)<96)continue;
  a.part('rock','stone',jade,x,71,z,16,11+rand(i)*14,15);
  if(i%4)a.part('bead','cloth',[rose,light,ivory][i%3],x,79+rand(i)*6,z,9,6,9);
 }
 for(let j=0;j<15;j++){
  const t=j/14;a.part('rock','stone','#dac4a4',274+89*t+sin(t*PI)*54,67,299-214*t,55,6,29,0,t);
 }
 const wind=node(root,I.trim.x,68,I.trim.z),w=kit(wind);
 w.post(pine,0,45,0,10,90);w.wheel(0,39,12,32);
 for(let j=0;j<6;j++)w.part('taper','cloth',j%2?ivory:cobalt,8+j*12,84-j*2,0,31-j*3,14,31-j*3,0,0,-1.72);
 // The open side of the workshop faces the landing. Leave the middle
 // bay clear for Rook and keep the eaves west of his boarding point.
 const workshop=node(),stall=kit(workshop),eaves={x:-222,z:-514,w:56,d:265};
 for(let i=0;i<5;i++){
  const x=-241,z=-620+i*53;
  stall.post(pine,x,178,z,6,140);
  if(i!==2)stall.post(pine,x+38,165,z,6,114);
  stall.part('box','cloth',i%2?silk:ivory,x+19,233,z,61,6,53,0,0,-.55);
  if(i!==2){
   stall.post(wood,x+18,126,z,27,36);
   stall.post(ivory,x+18,145,z,29,8);
  }
 }
 for(let j=0;j<4;j++)wing(a,213,200+j*42,-600+j*54,j%2?sea:silk,.65);
 for(let i=0;i<2;i++)for(const q of I.lines[i]){
  for(let k of [-1,1]){
   a.box(pine,q.x+k*45,q.y+.8,q.z,6,2,94,0,'wood');
   lantern(q.x+k*47,q.y,q.z-41);
  }
  a.part('ring','metal',light,q.x,q.y+1,q.z,68,68,8,PI/2);
 }
 // A single bowed canopy per glider. The outside stays carry the load
 // clear of the rider, with enough headroom even at full bank.
 const ferries=I.lines.map((_,i)=>{
  const gild=node(),f=kit(gild),sail=node(gild),k=kit(sail);
  f.box(pine,0,-8,0,76,10,76,0,'wood');
  for(let j=-2;j<=2;j++)f.box(wood,j*15,-3,0,14,5,76,0,'wood');
  const crown=i?148:180,lead=i?0:21;
  const cloth=i?'#2279c3':'#f99018',hem=i?'#163d78':'#ae4021',pos=[],colors=[];
  for(const d of [-1,1]){
   const edge=(u,v)=>[d*101*u,crown-26*u*u+9*sin(PI*v)*(1-u),-68-lead+94*u+v*(112-91*u)];
   const bands=[0,.075,.24,.53,.62,.88,1];
   for(let j=0;j<bands.length-1;j++){
    const u=bands[j],w=bands[j+1];
    k.rope(brass,edge(u,0),edge(w,0),3);
    k.rope(hem,edge(u,1),edge(w,1),2);
    for(let n=0;n<8;n++){
     const v=n/8,t=(n+1)/8,c=new T.Color([hem,ivory,cloth,ivory,cloth,hem][j]);
     const a=edge(u,v),b=edge(w,v),l=edge(u,t),r=edge(w,t);
     for(const p of [a,l,b,b,l,r]){pos.push(...p);colors.push(c.r,c.g,c.b)}
     if(j===3)k.rope(light,a,l,1.5);
    }
   }
   f.box(brass,35*d,-4,0,5,9,78,0,'metal');
   k.rope(ivory,[35*d,0,-32],edge(.62,0),1.7);
   k.rope(ivory,[35*d,0,32],edge(1,1),1.7);
   k.rope(brass,edge(1,0),edge(1,1),3);
   k.rope(hem,edge(1,1),[d*106,crown-29,70-lead],5,'cloth');
   k.rope(light,[d*106,crown-29,70-lead],[d*107,crown-28,80-lead],4,'cloth');
  }
  k.rope(pine,[0,crown,-71-lead],[0,crown,47-lead],4);
  const geom=own(new T.BufferGeometry());
  geom.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geom.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geom.computeVertexNormals();
  sail.add(new T.Mesh(geom,own(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))));
  return {gild,sail,crown};
 });
 // A stationary gantry spans the channel. Both masts on the ship can break
 // without taking away the boarding line or the route home.
 const gantry=node(),beam=kit(gantry),rigBounds={x:0,z:-775,w:188,d:80};
 for(const d of [-1,1]){
  const p=[d*93,108,-621],q=[d*67,317,-787];
  beam.rope(pine,p,q,14);beam.rope(brass,[d*132,108,-571],q,3);
  beam.flag(q[0],q[1],q[2],silk,36,92);
 }
 beam.rope(pine,[-103,317,-787],[103,317,-787],13);
 const line=node(gantry,0,317,-787),cable=kit(line);
 cable.post(brass,0,-105,0,5,210);
 cable.post(ivory,0,-202,0,8,24);
 cable.part('ring','metal',light,0,-210,0,25,25,25);
 for(let i=-1;i<=1;i++)cable.post(iron,0,-188+i*6,0,8,3);
 for(let j=-24;j<=24;j++){
  dk.box(['#9d5d40','#b9794f','#ae6d4b'][abs(j)%3],0,-6,j*890/49,792,12,890/49-.35,0,'wood');
  if(j%4===0)for(let d of [-1,1])dk.post(brass,d*366,.2,j*890/49,6,.8);
 }
 for(let j=0;j<6;j++)dk.box(j===1?brass:pine,0,-23-j*23,0,797-j*41,24,918-j*39,0,'wood');
 for(let d of [-1,1]){
  dk.box(iron,d*389,1,0,16,18,890,0,'wood');
  for(let x of [235,240,353])dk.box(x===240?iron:brass,d*x,1,0,4,1,889,0,'metal');
  for(let j=-5;j<6;j++){
   dk.post(iron,d*389,7,j*85,16,40);
   dk.post(brass,d*389,30,j*85,19,6);
   if(j%3===0)dk.lamp(d*389,30,j*85);
  }
  for(let j of [-1,1]){
   const x=d*501,z=j*288;
   dk.rope(wood,[d*381,-7,z],[x,53,z],18);
   dk.part('bead','cloth',silk,x,122,z,139,149,265);
   for(let i of [-1,0,1]){
    const w=i?110:151;
    dk.part('ring','metal',brass,x,122,z+i*81,w,w+8,56);
    dk.rope(iron,[x,58,z+i*81],[d*376,-63,z+i*53],3);
   }
  }
 }
 for(let s of [-1,1]){
  for(let z=-399;z<=399;z+=133){
   dk.box(iron,0,.45,z,690,.7,2);
   for(let x of [57,178,255])dk.post(brass,s*x,1,z,4,1);
  }
  for(let i=0;i<4;i++){
   const v=i*PI/4+(s>0?PI:0);
   dk.part('rock','metal',i%2?pine:brass,cos(v)*181,.7,sin(v)*181,12,3,12);
  }
 }
 dk.part('ring','metal',brass,0,2,0,345,345,13,PI/2);
 for(let i=0;i<8;i++){
  const v=i*PI/4;
  dk.part('cap','metal',i%2?iron:brass,sin(v)*77,1,cos(v)*77,37,i%2?52:103,2,PI/2,v);
 }
 const items=r.blocks.map(b=>{
  const q=node(deck,b.offset,0,b.z+1350),k=kit(q);
  if(b.mast){
   k.post(pine,0,132,0,39,264,'wood');
   for(const y of [15,36,175,253])k.post(brass,0,y,0,44,9);
   for(let d of [-1,1])k.rope(brass,[d*211,2,-192],[0,220,0],3);
   k.box(pine,0,218,0,176,8,9);
   k.flag(0,218,6,iron,117,109);
  }else{
   k.box(wood,0,37,0,76,74,76,0,'wood');
   for(let d of [-1,1]){
    k.box(iron,d*26,37,0,9,77,80,0,'metal');
    k.box(brass,0,37+d*29,0,79,5,81,0,'metal');
    k.part('box','metal',light,0,37,d*39,21,21,3,0,0,.78);
   }
  }
  return q;
 });
 const weights=r.weights.map(b=>{
  const q=node(deck,b.side*290,0,192),k=kit(q);
  k.post(iron,0,41,0,12,82);k.wheel(0,38,11,23);k.flag(0,94,0,brass,32,39);
  const bag=node(q,b.side*134,-15,0),a=kit(bag);
  a.part('urn','metal',iron,0,0,0,49,66,49);a.post(brass,0,4,0,51,9);
  a.rope(light,[-b.side*134,85,0],[0,24,0],5);
  return {q,bag};
 });
 const shots=[node(),node()];
 for(const q of shots){
  kit(q).part('bead','glow',light,0,0,0,16);
  kit(q).part('cap','glow',silk,0,0,-19,12,42,12,-PI/2);
 }
 const express=node(deck,0,0,-346),pickup=node(root,I.work.x,I.work.y,I.work.z);
 for(const q of [express,pickup]){
  const k=kit(q),loft=q===pickup,x=loft?-15:35,z=loft?-50:0;
  sailor(k,loft?-28:0,0,0);k.post(iron,x,61,z,5,122);k.flag(x,122,z,brass,39,65);
 }
 // Sable now uses the shared combat renderer.
 batch();
 root.userData.animateFrontier=world=>{
  const t=r.clock,mode=window.__BF_META?.()?.camMode,steady=window.__BF_META?.()?.reduceMotion;
  cloud.position.x=steady?0:sin(t*.047)*246;
  // Keep the whole rig visible during the jump. On deck the hanging
  // cable can fall directly between the player and the overhead camera.
  gantry.visible=r.pier!==3||!window.BFCameraOcclusion?.blocks(world,rigBounds,103,328,mode,12);
  line.rotation.x=r.angle;
  workshop.visible=!window.BFCameraOcclusion?.blocks(world,eaves,201,252,mode,4);
  express.visible=pickup.visible=r.state.won;
  const turn=!r.state.trimmed?0:steady||r.trimAt==null?1:min(1,(t-r.trimAt)*1.8);
  const trim=turn*turn*(3-2*turn);
  wind.rotation.y=.98*trim;
  ferries.forEach(({gild,sail,crown},i)=>{
   const [a,b]=I.lines[i],v=r.line[i],fly=r.ride?.i===i;
   gild.visible=!!i||r.state.rigged;
   const x=a.x+(b.x-a.x)*v,y=a.y+(b.y-a.y)*v,z=a.z+(b.z-a.z)*v;
   const p=world.p;
   if(fly&&r.ride.t>.12&&p)gild.position.set(p.x,p.y,p.z);
   else gild.position.set(x,y,z);
   gild.rotation.y=Math.atan2(a.x-b.x,a.z-b.z)+(i?1.18*(1-trim):0);
   sail.rotation.z=steady?0:fly?.074*sin(r.ride.t*twopi):.024*sin(t*2);
   sail.visible=fly||!window.BFCameraOcclusion?.blocks(world,{x,z,w:166,d:90},y+crown-33,y+crown+9,mode,9);
  });
  deck.position.set(r.ship.x,108,-1350);deck.rotation.z=r.ship.roll;
  items.forEach((q,j)=>{
   const b=r.blocks[j],w=b.wall;
   q.visible=!b.broken&&!window.BFCameraOcclusion?.blocks(world,w,w.y0,w.h,mode,b.mast?22:10);
   q.position.x=b.offset/cos(r.ship.roll);
  });
  weights.forEach(({q,bag},j)=>{
   const b=r.weights[j];q.visible=!r.state.won;
   bag.visible=!(b.fall>.85);
   bag.position.y=-15-620*(b.fall||0)**2;
   q.scale.y=b.cut?.27:1;
  });
  shots.forEach((q,i)=>{
   const s=r.shots[i];q.visible=!!s;
   if(s){q.position.set(s.x,s.y,s.z);q.rotation.y=Math.atan2(s.dx,s.dz)}
  });

 };
 return root;
}
