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
function captain(root,kit,node){
 const rig=node(root),waist=node(rig,0,35),body=kit(waist);
 const coat='#902c42',trim='#f4b446',skin='#b96549';
 body.part('urn','cloth',onyx,0,7,0,31,27,19);
 body.part('taper','cloth',coat,0,-4,-2,39,27,23);
 body.part('taper','metal',iron,0,0,0,34,7,25);
 body.box(trim,0,0,13,8,6,2);
 for(const side of [-1,1]){
  body.part('box','cloth',coat,side*11,-14,-11,14,29,6,.42,0,side*.17);
  body.rope(trim,[side*15,20,6],[side*5,5,11],4);
  body.part('bead','metal',brass,side*18,18,0,19,11,20);
  for(let j=-1;j<=1;j++)body.post(trim,side*24,12,j*5,3,10);
  for(let i=0;i<3;i++)body.part('bead','metal',trim,6*side,3+4*i,11,2.8);
 }
 body.part('bead','cloth',ivory,0,17,8,16,14,11);
 body.part('rock','metal',sea,0,17,15,7,9,5);
 body.part('bead','wood',skin,0,29,1,26,26,25);
 body.part('bead','cloth',onyx,0,33,-7,29,28,22);
 for(const d of [-1,1]){
  body.part('bead','cloth',onyx,d*12,26,1,7,20,9);
  body.part('bead','metal',iron,d*5,30,12,6,5,3);
  body.part('box','metal',onyx,d*5,33,12,9,2,2,0,0,d*.35);
  body.part('bead','glow',light,d*5,30,13.2,2.6,3,1);
  body.part('ring','metal',trim,d*14,21,5,5,9,7);
  body.part('urn','cloth',onyx,d*13,41,2,27,8,37,0,.17*d,.28*d);
  body.part('post','metal',trim,d*12,45,3,29,2,38,0,.17*d,.28*d);
 }
 body.box(iron,0,24,12,6,1.5,1.5);
 body.post(onyx,0,42,0,32,19);
 body.part('taper','cloth',onyx,0,45,12,29,19,12,.18);
 body.part('box','metal',trim,0,46,19,9,9,3,0,0,PI/4);
 body.part('bead','cloth',silk,-21,52,-4,12,35,8,.34,0,.81);
 const arms=[],legs=[];
 for(const d of [-1,1]){
  const leg=node(rig,d*8,28,0),b=kit(leg);legs.push(leg);
  b.post(iron,0,-7,0,12,15);b.post(pine,0,-18,0,11,16);
  b.post(brass,0,-13,0,13,4);b.part('bead','wood',onyx,0,-25,3,13,9,21);
  const arm=node(waist,d*19,16,0),a=kit(arm);arms.push(arm);
  a.post(coat,0,-10,0,12,18);a.post(trim,0,-20,0,13,6);a.part('bead','wood',pine,0,-26,0,11);
  if(d===1){
   a.box(pine,0,-26,0,7,9,19);a.post(iron,0,-39,4,8,29);
   a.post(brass,0,-53,4,10,4);
  }else{
   a.post(trim,0,-30,0,18,3);a.part('ring','metal',trim,0,-22,1,18,16,15);
   for(let j=0;j<8;j++)a.part('box','metal',j===7?light:'#dcebef',0,-35-j*6,j*j*.18,3,8,7-j*.47,-j*.055);
  }
 }
 const muzzle=node(arms[1],0,-56,4),spark=kit(muzzle);
 spark.part('bead','glow',light,0,0,0,13);
 for(let i=0;i<3;i++)spark.part('box','glow','#fff4af',0,0,0,31,2,2,0,i*PI/3);
 return (r,e,t)=>{
  rig.visible=!!e&&!e.dead;
  if(!rig.visible)return;
  const a=e.captain,slip=a.phase==='slip',aim=a.phase==='aim',swing=a.phase==='cut',wind=a.phase==='wind';
  rig.position.set(e.x,e.y,e.z);rig.rotation.y=e.yaw;
  muzzle.visible=aim;
  muzzle.scale.setScalar(.22+min(1,1.05-a.t)*.96);
  muzzle.rotation.y=t*3;
  waist.position.y=35+(slip?-12:sin(t*4)*1.3);
  waist.rotation.z=-a.foot*2+(slip?.37*sin(t*10):0);
  waist.rotation.x=slip?.62:wind?-.23:swing?.41:.04;
  waist.rotation.y=wind?-.69:swing?.94-a.t*4:aim?-.17:0;
  const stride=a.phase==='pace'?sin(a.step)*.48:0;
  legs[0].rotation.x=stride+.15;legs[1].rotation.x=-stride-.15;
  arms[1].rotation.x=aim?-PI*.5-a.dy-min(.38,max(0,a.t-.57)):a.phase==='reload'?-a.t*3.3:-.46+stride;
  arms[1].rotation.z=slip?1.4:.12;
  arms[0].rotation.z=wind?-.41:swing?-.22:-.61;
  arms[0].rotation.x=wind?-2.75:swing?-1-a.t*5.2:slip?-.51:-1.02-stride;
 };
}
export function buildIsles(r){
 const I=window.BFIsles,root=new T.Group(),{kit,node,batch}=yard(root),a=kit(root);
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
 for(let i=0;i<5;i++){
  const x=-217,z=-620+i*53;
  a.post(pine,x,180,z,7,144);a.post(pine,x+75,161,z,6,106);
  a.part('box','cloth',i%2?silk:ivory,x+30,230,z,122,6,53,0,0,-.38);
  a.post(wood,x+34,126,z,27,36);a.post(ivory,x+34,145,z,29,8);
 }
 for(let j=0;j<4;j++)wing(a,213,200+j*42,-600+j*54,j%2?sea:silk,.65);
 for(let i=0;i<2;i++)for(const q of I.lines[i]){
  for(let k of [-1,1]){
   a.box(pine,q.x+k*45,q.y+.8,q.z,6,2,94,0,'wood');
   lantern(q.x+k*47,q.y,q.z-41);
  }
  a.part('ring','metal',light,q.x,q.y+1,q.z,68,68,8,PI/2);
 }
 const ferries=I.lines.map((_,i)=>{
  const gild=node(),f=kit(gild),sail=node(gild);
  f.box(pine,0,-7,0,76,12,76,0,'wood');
  for(let j=-1;j<=1;j++)f.box(brass,0,-1,j*23,76,1,7,0,'metal');
  wing(kit(sail),0,110,0,i?cobalt:brass,1);return {gild,sail};
 });
 // A stationary gantry spans the channel. Both masts on the ship can break
 // without taking away the boarding line or the route home.
 for(const d of [-1,1]){
  const p=[d*93,108,-621],q=[d*67,317,-787];
  a.rope(pine,p,q,14);a.rope(brass,[d*132,108,-571],q,3);
  a.flag(q[0],q[1],q[2],silk,36,92);
 }
 a.rope(pine,[-103,317,-787],[103,317,-787],13);
 const line=node(root,0,317,-787),cable=kit(line);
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
  const k=kit(q);sailor(k,0,0,0);k.post(iron,35,61,0,5,122);k.flag(35,122,0,brass,39,65);
 }
 const act=captain(root,kit,node);
 batch();r.hasCaptainArt=true;
 const dispose=root.userData.dispose;
 root.userData.dispose=()=>{r.hasCaptainArt=false;dispose()};
 root.userData.animateFrontier=world=>{
  const t=r.clock,mode=window.__BF_META?.()?.camMode,steady=window.__BF_META?.()?.reduceMotion;
  cloud.position.x=steady?0:sin(t*.047)*246;
  line.rotation.x=r.angle;
  express.visible=pickup.visible=r.state.won;
  wind.rotation.y=r.state.trimmed?.98:0;
  ferries.forEach(({gild,sail},i)=>{
   const [a,b]=I.lines[i],v=r.line[i],fly=r.ride?.i===i;
   gild.visible=!!i||r.state.rigged;
   const x=a.x+(b.x-a.x)*v,y=a.y+(b.y-a.y)*v,z=a.z+(b.z-a.z)*v;
   const p=world.p;
   if(fly&&p)gild.position.set(p.x,p.y,p.z);
   else gild.position.set(x,y,z);
   gild.rotation.y=Math.atan2(a.x-b.x,a.z-b.z)+(i&&!r.state.trimmed?1.18:0);
   sail.rotation.z=fly?.14*sin(r.ride.t*twopi):steady?0:.052*sin(t*2);
   sail.visible=!(mode==='far'&&fly)&&!window.BFCameraOcclusion?.blocks(world,{x,z,w:145,d:76},y+92,y+136,mode,10);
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
  act(r,r.captain,t);
 };
 return root;
}
