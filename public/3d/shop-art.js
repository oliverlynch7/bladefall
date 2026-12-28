import * as T from './three.module.js';
import {workshop} from './bellbridge-art.js?v=2491';
const pi=Math.PI,oak='#633929',beam='#3c2931',brass='#eab352',cream='#ffe6b0',steel='#596077',stone='#9f8a76',glass='#fccb75';
const bookColors=['#c16042','#436482','#e6b568','#37806a','#823e5b'];
// Shop axes always face +Z. Local rotations carry windows and hanging pieces
// with their host building, even at the two opposing sides of the market.
export function premises(root,owned,city,label,at){
 const k=workshop(root,owned);
 for(const q of city.houses){
  const {x,z,yaw,w,d,id,locked}=q,c=locked?'#736e68':q.color;
  k.part.pivot=[x,z,yaw];
  const p=(t,u,y,v,...args)=>k.part(t,x+u,y,z+v,...args);
  const b=(...args)=>p('cube',...args),round=(...args)=>p('post',...args);
  const forge=id==='anvil',pets=id==='beastkeeper',fort=id==='drillmaster',ink=id==='library',silk=id==='keeper',inn=id==='emlyn';
  const h=ink?244:fort?223:pets?145:forge?161:silk?187:202,f=d*.5;
  const plaster=fort?'#acb2b9':forge?'#9b6e55':ink?'#d0c1a9':silk?'#ffdbbf':pets?'#e4e1af':'#eec99a';
  b(0,h/2,0,w,h,d,plaster);b(0,10,0,w+6,20,d+5,stone);
  for(const y of [24,122,h-4])b(0,y,0,w+6,8,d+6,fort?steel:beam);
  for(const side of [-1,1]){
   const X=side*(w/2-5);
   for(const v of [-f+5,f-5])b(X,h/2,v,14,h+4,14,beam);
   for(const j of [-1,0,1]){
    const v=j*d*.295;
    b(X+side*6,75,v,7,63,34,oak);b(X+side*10,76,v,4,48,24,locked?beam:'#628699');
    b(X+side*13,76,v,4,5,26,cream);
   }
   const u=side*w*.345;
   for(const y of h>180?[69,155]:[69]){
    b(u,y,f+1,38,52,6,beam);
    for(const a of [-1,1])for(const t of [-1,1])b(u+a*8,y+t*11,f+5,13,19,3,locked?oak:glass);
    b(u,y-28,f+7,45,6,14,oak);
    if(!locked&&y<100)for(let j=-2;j<=2;j++)p('leaf',u+j*7,y-19,f+10,12,12,10,pets||silk?j%2?c:'#7b9c39':oak);
   }
  }
  b(0,47,f+4,76,94,9,beam);
  for(let j=-3;j<=3;j++)b(j*9,45,f+10,8.5,87,6,locked?stone:j%2?oak:'#99512e');
  for(const u of [-34,34]){b(u,49,f+13,7,98,8,brass);p('orb',u*.25,39,f+15,5,5,5,brass)}
  b(0,2,f+24,84,4,38,stone);
  for(const y of [14,73])b(0,y,f+14,63,4,4,locked?steel:beam);
  if(locked)b(0,45,f+18,83,10,5,beam,0,0,.81);
  b(0,118,f+9,w*.91,27,10,c);
  for(const y of [102,134])b(0,y,f+9,w*.95,5,14,brass);
  at(x,z,yaw,()=>label(locked?q.name+' · Closed':q.name,0,118,f+16,Math.min(w*.89,168),locked?'#ceb896':'#ffeaac'));
  if(fort||ink){
   b(0,h+7,0,w+16,16,d+16,steel);
   if(fort){
    for(let j=-3;j<=3;j++)for(const s of [-1,1])b(j*w/7,h+26,s*f,18,24,15,stone);
    for(const s of [-1,1]){
     b(s*18,171,f+9,6,73,5,cream,0,0,s*.64);
     b(s*18,151,f+11,27,5,7,brass,0,0,s*.64);
     b(s*w*.36,h+61,0,5,122,5,brass);b(s*w*.36+17,h+96,0,33,39,4,c);
    }
    p('stone',0,172,f+16,45,53,14,c);b(0,173,f+23,14,14,4,brass,0,0,pi/4);
   }else{
    for(let i=0;i<8;i++)round(0,h+18+i*10,0,w*(.68-.009*i*i),12,w*(.68-.009*i*i),i%3?c:brass);
    p('tip',0,h+123,0,29,59,29,brass);p('orb',0,h+151,0,15,15,15,brass);
    p('ring',0,187,f+5,74,74,24,brass);p('orb',0,187,f+4,65,65,5,'#25799a');
    for(let i=0;i<8;i++)b(0,187,f+9,55,2,2,cream,0,0,i*pi/8);
   }
  }else{
   const rise=forge?42:silk?102:pets?66:81;
   for(let j=0;j<10;j++)b(0,h+(j+.5)*rise/10,0,w*(1-j/10),rise/10+.1,d-4,plaster);
   for(const s of [-1,1]){
    const a=-s*Math.atan2(rise,w/2),len=Math.hypot(w*.5,rise);
    b(s*w*.25,h+rise*.5,0,len+20,12,d+23,c,0,0,a);
    b(s*w*.25,h+rise*.5,f+12,len+22,14,5,beam,0,0,a);
    for(let i=1;i<7;i++)b(s*(w*i/14+3),h+rise*(1-i/7)+6,0,6,6,d+19,i===1?brass:c,0,0,a);
   }
   b(0,h+rise+5,0,15,10,d+26,brass);
   if(forge){
    for(const s of [-1,1]){
     const t=s<0?300:252;
     b(s*64,t/2,-32,42,t,42,'#7a5148');
     for(let i=0;i<4;i++)b(s*64,t-45+i*14,-32,49,6,49,i===3?brass:steel);
     if(!locked)p('orb',s*64,t+1,-32,33,5,33,'#ff921e',0,0,0,true);
    }
    b(0,h+8,f+4,57,14,9,beam);b(0,h-4,f+4,28,17,10,beam);
   }else if(pets){
    p('orb',0,h+17,f+4,32,22,10,c);
    for(let j=-1;j<=1;j++)p('orb',j*15,h+33-Math.abs(j)*4,f+4,11,13,9,c);
    for(const s of [-1,1])for(let i=0;i<8;i++)p('leaf',s*(w*.46-i*4),h-i*8,f+14,22,28,19,i%2?c:'#97ac49');
   }else if(silk){
    for(const s of [-1,1])p('ring',s*12,h+26,f+12,24,30,16,brass,0,0,-s*.39);
    for(const s of [-1,1])b(s*7,h+2,f+12,5,46,6,brass,0,0,s*.55);
   }else{
    for(let i=-5;i<=5;i++)b(i*w/12,98,f+24,w/12+.2,6,42,i%2?c:cream,.25);
    if(inn){
     b(-73,h+24,-24,38,159,41,oak);b(-73,h+100,-24,47,12,51,steel);
     p('orb',0,h+22,f+8,45,38,20,'#bd6b38');p('ring',0,h+37,f+9,36,32,19,brass);
    }else{
     round(0,h+rise+35,0,8,67,8,brass);b(20,h+rise+54,0,42,22,4,c);
     p('ring',0,h+28,f+8,44,44,16,cream);
     for(let i=0;i<4;i++)b(0,h+28,f+11,3,52,3,brass,0,0,i*pi/4);
    }
   }
  }
 }
 k.part.pivot=null;k.finish();
}

// Only the occupied room owns meshes. Keep the street batches resident but hidden
// for a low-cost return, and release all interior buffers and materials on exit.
export function visit(a,w){
 const r=w.hubArt.room;
 if(a.room?.visit!==r){
  a.room?.release();a.room=null;a.root.visible=!r;
  if(r)a.room=interior(a.scene,r);
  window.__HUB_SHADOW_DIRTY=true;
 }
 if(!r)return false;
 a.room.tick(window.__BF3.G?.eye||w.p);return true;
}
function interior(scene,r){
 const root=new T.Group(),owned=[],walls=[];
 root.position.x=r.x;scene.add(root);
 const {id,color:c}=r,k=workshop(root,owned),{part:p,box:b,post:post,lamp}=k;
 const forge=id==='anvil',inn=id==='emlyn',books=id==='library',pets=id==='beastkeeper',silk=id==='keeper',dojo=id==='drillmaster';
 const floor=forge?'#80716b':books?'#936346':'#a66e49';
 const key=new T.DirectionalLight('#ffe2bd',1.98);key.position.set(30,360,200);root.add(key,key.target);
 root.add(new T.HemisphereLight('#ffeddd','#b8a5a6',1.29));
 for(let i=-9;i<=9;i++)for(let j=-3;j<=3;j++){
  b(j*139,-5,i*44,138,10,43,(i+j)%3?floor:forge?'#716367':'#935737');
 }
 b(0,-19,0,1510,23,1290,'#35282d');
 for(const [d,col,y] of [[281,beam,1],[265,brass,1.5],[258,c,2]])b(0,y,49,d,1,492-(281-d),col);
 for(let i=0;i<8;i++){
  b(0,3,64,5,1,89,brass,0,i*pi/8);
  b(0,3.3,64,4,1,52,cream,0,(i+.5)*pi/8);
 }
 p('ring',0,4,64,129,129,23,brass,pi/2);
 for(const s of [-1,1]){
  b(s*234,2,61,66,2,93,stone);b(s*234,4,61,59,2,85,c);
  for(let j=0;j<3;j++)b(s*234,5.5,40+j*19,48,1,3,brass);
 }
 for(let i=0;i<4;i++){
  const g=new T.Group();g.rotation.y=i*pi/2;root.add(g);
  const {box,post,part,finish}=workshop(g,owned),z=i%2?-379:-342;
  box(0,142,z,774,289,12,forge?'#866457':'#e9bf8d');
  for(const h of [26,153,271])box(0,h,z+8,772,16,16,beam);
  for(let j=-3;j<=3;j++){
   const u=j*111;
   box(u,145,z+12,13,291,16,oak);
   if(j<3&&j!==-1&&j!==0){
    box(u+55,124,z+9,76,126,17,beam);
    for(const s of [-1,1])for(const t of [-1,1])box(u+55+s*16,124+t*29,z+19,27,51,6,forge?'#ed9555':'#85c4c8',0,0,0,true);
    box(u+55,56,z+26,93,9,32,oak);
   }
   if(Math.abs(j)===1)box(u,229,z+16,12,118,19,beam,0,0,Math.sign(j)*.84);
  }
  if(i===2){
   box(0,81,z+10,124,161,15,beam);
   for(let j=-4;j<=4;j++)box(j*12,75,z+19,11,149,9,oak);
   for(const h of [23,107])box(0,h,z+26,112,7,8,brass);
   part('orb',29,61,z+32,9,9,9,brass);
  }else{
   box(0,160,z+17,106,166,6,c);box(0,148,z+23,48,48,6,brass,0,0,pi/4);
   box(0,148,z+28,34,34,5,beam,0,0,pi/4);
  }
  finish();walls.push({g,i});
 }
 // Each lintel has a trade emblem, visible from the entrance.
 for(const s of [-1,1]){
  const x=s*61;
  b(x,168,-306,6,206,7,brass);lamp(x,93,-296,1.42);
 }
 if(dojo||forge){
  for(const s of [-1,1]){
   b(0,158,-297+s*4,10,112,4,steel,0,0,s*.76);
   b(-s*36,121,-297+s*4,38,7,7,brass,0,0,s*.76);
  }
 }else if(pets){
  for(let j=-1;j<=1;j++)p('orb',j*24,184-9*Math.abs(j),-294,17,23,10,cream);
  p('orb',0,144,-294,44,33,11,cream);
 }else if(books){
  for(const s of [-1,1]){
   b(s*21,156,-295,41,62,7,cream,0,0,s*.16);
   for(let j=0;j<4;j++)b(s*21,144+8*j,-289,24,2,3,oak,0,0,s*.16);
  }
 }else if(silk){
  p('ring',0,162,-296,65,92,13,brass);p('orb',0,162,-293,54,80,9,'#8cd8e1');
 }else if(!inn){
  b(0,161,-296,5,92,4,brass);p('tip',18,167,-293,32,61,9,cream);b(0,127,-296,66,12,8,oak);
 }
 // Trade counter with a gap to go behind it on either side.
 b(0,19,-114,180,37,46,oak);b(0,40,-114,190,6,54,beam);
 b(0,20,-90,146,27,4,c);
 for(const u of [-70,70]){b(u,20,-87,4,39,4,brass);lamp(u,45,-114,.9)}
 b(0,44,-111,42,3,22,cream);b(13,46,-111,2,2,17,oak);
 function goods(x,y,z,n){
  for(let j=0;j<n;j++){
   const v=z+j*14,h=17+(j*7)%13;
   b(x,y+h/2,v,28,h,12,bookColors[j%5]);b(x,y+h-4,v,29,2,13,brass);
  }
 }
 function barrel(x,z){
  post(x,26,z,46,52,46,oak);
  for(const y of [5,42,53])post(x,y,z,48,4,48,y===53?oak:steel);
 }
 for(const s of [-1,1]){
  const x=s*309;
  b(x,19,0,95,37,461,oak);b(x,40,0,110,6,469,beam);
  if(books||inn||id==='quartermaster'){
   for(let j=0;j<4;j++){
    const y=45+j*43;
    b(x,y,-111,69,6,222,oak);
    if(books)goods(x-s*17,y+3,-204,14);
    else for(let l=0;l<7;l++){
     const z=-196+l*29,col=bookColors[(j+l)%5];
     post(x,y+14,z,17,23,17,col);post(x,y+27,z,8,9,8,brass);
    }
   }
   for(const z of [-221,-5])b(x,112,z,68,152,10,beam);
   if(books){
    p('orb',x,93,150,74,74,74,'#30788a');p('ring',x,93,150,88,88,16,brass,0,.6,.7);
    post(x,57,150,28,28,28,brass);
   }else for(const v of [139,198])barrel(x,v);
  }
  if(silk){
   for(const z of [-209,203])post(x,119,z,8,157,8,brass);
   post(x,191,0,8,429,8,brass,pi/2);
   for(let j=-4;j<=4;j++){
    const z=j*43;p('cloth',x,123,z,46,132,95,bookColors[(j+4)%5],0,s*pi/2);
    b(x,67,z,4,4,41,brass);
   }
  }
  if(pets){
   for(const z of [-148,93]){
    post(x,56,z,79,31,79,'#bd8548');p('orb',x,73,z,71,25,71,'#f2d475');
    for(const t of [-1,1])post(x+t*26,113,z-39,8,144,9,oak);
    b(x,169,z-37,87,8,46,oak);
    for(let j=0;j<6;j++)p('leaf',x+Math.cos(j*2)*24,176+j*3,z-37+Math.sin(j*2)*23,43,46,47,j%2?c:'#74953a');
    for(const t of [-1,1])p('tip',x-s*15,108,z+t*9,10,14,9,'#a85835');
    p('orb',x,89,z,47,28,43,'#bf7042');p('orb',x-s*14,96,z,28,23,26,'#ecab62');
    for(const t of [-1,1])p('orb',x-s*26,96,z+t*5,3,2,5,beam);
   }
  }
  if(forge||dojo){
   for(const z of [-180,-100,-20,60,140]){
    b(x,91,z,8,94,13,steel);b(x,141,z,7,6,43,brass);b(x,157,z,9,29,9,oak);
    p('orb',x,175,z,13,13,13,c);
   }
   if(dojo)for(const z of [-122,102]){
    post(x-s*29,91,z,85,15,85,oak,0,0,pi/2);
    for(const [j,col]of [cream,c,cream,c].entries())post(x-s*(38+j),91,z,74-j*17,3,74-j*17,col,0,0,pi/2);
   }
  }
  lamp(x-s*28,47,196,1.2);
 }
 if(inn){
  for(const s of [-1,1]){
   post(s*150,17,46,24,34,24,oak);post(s*150,37,46,85,8,85,oak);
   for(let i=-1;i<=1;i++){post(s*150+16*i,46,41,9,13,9,brass);post(s*150+16*i,54,41,9,3,9,cream)}
  }
  post(0,144,-261,99,13,99,oak);p('orb',0,165,-261,66,62,62,'#b9723e');p('ring',0,193,-260,53,58,19,brass);
 }else if(books){
  for(const s of [-1,1])for(const j of [-1,0,1]){
   b(172*s,98,-184+j*74,47,193,72,oak);
   for(let l=0;l<5;l++)goods(172*s-s*14,8+l*39,-205+j*74,4);
  }
 }else if(dojo){
  for(const s of [-1,1]){
   post(s*159,66,-239,16,130,16,oak);post(s*159,65,-239,44,68,44,'#e6b863');
   b(s*159,85,-239,88,12,16,oak);b(s*159,62,-239,17,17,49,c,0,0,.785);
  }
 }else if(pets||silk){
  for(const s of [-1,1]){
   if(silk){
    p('orb',s*160,85,-220,101,176,14,brass);p('orb',s*160,85,-212,90,166,12,'#98c4d0');
    p('tip',s*100,59,-225,66,102,66,s>0?'#892544':'#6371b3');
   }else{
    post(s*173,104,-228,24,211,24,oak);
    for(let j=0;j<12;j++)p('leaf',s*173+Math.cos(j*2)*48,172+j*5,-228+Math.sin(j*2)*47,112,94,103,j%2?c:'#99ae41');
   }
  }
 }
 if(forge){
  b(-140,26,-220,65,52,65,oak);b(-140,60,-220,91,16,38,steel);b(-140,73,-220,116,12,42,beam);
  b(146,147,-280,135,290,73,stone);b(146,49,-236,106,98,24,beam);
  for(let j=-3;j<=3;j++)p('tip',146+j*12,34,-218,23,44+(j*j*7)%52,37,j%2?'#ffb425':'#fc6a26',0,0,j*.1,true);
  const fire=new T.PointLight('#ff7024',4500,345,1.65);fire.position.set(146,72,-191);root.add(fire);
 }else if(inn||books){
  b(0,24,-257,197,48,57,oak);b(0,51,-257,205,7,66,beam);
  for(let i=-2;i<=2;i++){post(i*37,62,-254,24,16,24,cream);p('orb',i*37,72,-254,19,16,20,i%2?c:brass)}
 }
 // Side desk. Its gold book signals a second, optional interaction.
 b(280,52,61,57,20,66,oak);b(280,68,61,47,13,58,c);b(280,76,61,49,5,59,brass);
 k.finish();
 return {visit:r,tick(eye){
  const x=eye.x-r.x,z=eye.z;
  for(const {g,i}of walls)g.visible=[z>-310,x>-340,z<300,x<340][i];
 },release(){root.removeFromParent();for(const o of owned)o.dispose()}};
}
