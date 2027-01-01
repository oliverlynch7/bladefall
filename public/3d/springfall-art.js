import * as T from './three.module.js';
import {yard} from './frontier-art.js?v=2443';
const {PI,cos,sin,abs,ceil}=Math;
const stone='#d9bb8e',ivory='#fff0cd',slate='#416275',teal='#197f76',herb='#6ea363',
 dark='#364455',cedar='#724131',oak='#b16c38',brass='#deaa52',glow='#ffdf92',aqua='#64d9d5';
const rnd=i=>{const n=sin(3.24*i+21)*4291;return n-Math.floor(n)};
function cross(a,x,y,z,w){
 a.box(ivory,x,y,z,w,4,2);a.box(ivory,x,y,z+.3,4,w,2);
}
export function buildMiller(root,q){
 const {kit,batch}=yard(root),a=kit(root),{x,z}=q;
 a.person(x,0,z,teal,'#ac6941',1.1);
 a.part('post','cloth',stone,x,51,z,25,3,25);a.part('taper','cloth',stone,x,55,z,16,8,16);
 a.post(cedar,x-29,38,z,5,76,'wood');a.flag(x-29,76,z,teal,27,42);
 a.lamp(x-29,72,z,.89);
 for(let j=0;j<3;j++)a.part('taper','cloth',q.flow?ivory:'#ad8865',x-49-j*16,12,z+3*j,21,24,21);
 batch();
}
export function buildAbbey(r){
 const root=new T.Group(),{kit,node,batch}=yard(root),a=kit(root),{box,post,part,rope,lamp,flag}=a;
 root.name='Springfall';
 const s=r.state,points=window.BFSpringfall;
 // Chalk cliffs, sedges, meadows and a distant blue-green horizon.
 box('#3d9eaa',0,-25,-500,9000,12,8700,0,'water');
 for(let i=0;i<330;i++){
  const x=rnd(i+404)*3320-1660,z=rnd(i+777)*3950-2300;
  box(i%4?'#63babc':'#92d4cb',x,-18.65,z,8+rnd(i)*52,.4,1+rnd(i+62)*3,0,'water');
 }
 function tree(x,y,z,k=1,blossom=false){
  rope(cedar,[x,y,z],[x+5*k,y+86*k,z-6*k],16*k);
  for(let i=0;i<7;i++){
   const t=i*2.4,dx=cos(t)*39*k,dz=sin(t)*36*k,dy=(73+i*6)*k;
   rope(cedar,[x,y+41*k,z],[x+dx,y+dy,z+dz],6*k);
   const col=(blossom?['#e09180','#f7c29f','#e8a895','#ffdac1']:['#4a8462','#7eab56','#a7c655','#598d46'])[i%4];
   part('rock','grass',col,x+dx,y+dy,z+dz,72*k,65*k,68*k,t,.4);
  }
 }
 for(let j=0;j<72;j++){
  const sign=j%2?1:-1,z=-2350+j*51,x=sign*(970+rnd(j)*382),h=175+rnd(j+58)*388;
  part('rock','stone','#819183',x,h*.3-63,z,430,h*1.45,495,0,j*.02,.04);
  part('rock','grass','#659553',x,h-.17*h-18,z,370,h*.37,420,0,j*.02,.04);
  for(let k=0;k<3;k++){
   const tall=126+rnd(k+j)*158;
   part('cap','grass',k%2?'#386455':'#2b6157',x+k*64-78,h+tall*.25-21,z+53,tall*.4,tall,tall*.4);
  }
 }
 // Layered limestone cut into walkable slabs. Continuous edges share one height.
 function floor(q,b){
  const {x,z,w,d,h=0,surface:k}=q,isLawn=k==='meadow'||k==='garden',tile=k==='roof';
  if(k==='stair'){
   // The ramp is built while hidden, before the lift creates collision.
   const [[hi,rise],[lo]]=points.incline,slope=rise/(hi-lo),scale=Math.hypot(1,slope);
   const mid=(x-lo)*slope,pitch=Math.atan(slope);
   const slab=(c,offset,height,len,thick,width,side,finish)=>
    b.part('box',finish,c,x+offset-height*slope/scale,mid+offset*slope+height/scale,z+side,len*scale,thick,width,0,0,pitch);
   b.box(slate,x,mid*.5-10,z,w-.7,mid+1,d-.7);
   slab(stone,0,-7,w,14,d,0,'flagstone');
   slab(ivory,-9,.12,1.4,.28,d-18,0,'marble');
   for(const side of [-49,49]){
    slab(teal,0,.55,w,1.2,9,side,'masonry');
    slab(brass,0,1.29,w-2,.4,2.5,side,'metal');
   }
   return;
  }
  if(isLawn){
   b.box('#927b59',x,-22,z,w,33,d,0,'soil');
   b.box(herb,x,-3,z,w,6,d,0,'grass');
   for(let i=0;i<(w+d)/10;i++){
    const px=x+(rnd(i+x)-.5)*(w-10),pz=z+(rnd(i-z)-.5)*(d-9);
    for(let j=0;j<3;j++)b.part('cap','grass',j===2?'#a7c14e':'#599350',px+4*j,3,pz,3,7+rnd(i)*5,3,0,0,(1-j)*.36);
    if(i%2)b.part('rock','cloth',i%5?'#ffdf97':'#f7a4ac',px,8,pz,5,5,5);
   }
   return;
  }
  if(k==='bridge'){
   const len=Math.max(w,d),count=ceil(len/137);
   for(let j=0;j<count;j++)b.post(stone,x+(w>d?len:0)*((j+.5)/count-.5),h*.5-27,z+(d>w?len:0)*((j+.5)/count-.5),66,h+34,'masonry');
  }else b.box(stone,x,h*.5-32,z,w-5,h+38,d-6);
  b.box(tile?'#995346':ivory,x,h-9,z,w,12,d,0,'marble');
  const nx=ceil(w/(tile?49:72)),nz=ceil(d/(tile?25:58));
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
   const c=tile?['#b65b47','#ce7850','#c3664c']:k==='path'?['#b6946d','#c39e7d','#d9b585']:['#d9c5a3','#cfb999','#e5d2b2'];
   b.box(c[(j*7+i+(i*j)%3)%3],x-w/2+w*(i+.5)/nx,h-1.5,z-d/2+d*(j+.5)/nz,w/nx-.85,3,d/nz-.81,0,tile?'stone':'flagstone');
  }
  if(k==='bridge')for(const side of [-1,1]){
   const u=w>d?0:(w-6)*.5*side,v=d>w?0:(d-6)*.5*side;
   b.box(oak,x+u,h+4,z+v,u?6:w,8,v?6:d,0,'wood');
   for(const l of [-1,1]){
    const xx=x+u+(u?0:w/2*l),zz=z+v+(v?0:d/2*l);
    b.post(cedar,xx,h+13,zz,8,26);b.lamp(xx,h+24,zz,.54);
   }
  }
 }
 for(const q of [...r.walks,...r.streets])if(q.surface!=='stair'&&q!==r.stairPad)floor(q,a);
 const steps=node(),b=kit(steps);
 for(let i=1;i<=15;i++)floor({x:-78-20*i,z:84,w:20,d:108,h:128-8*i,surface:'stair'},b);
 floor({x:-436,z:117,w:96,d:134,surface:'path'},b);
 // Open arcades, steep copper dormers and ochre cut-stone piers.
 function arcade(x,y,z,w,n){
  for(let j=0;j<=n;j++){
   const xx=x+j*w;box(stone,xx,y+73,z,26,203,58);box(ivory,xx,y+120,z,37,14,71);
   if(j<n){
    for(let k=0;k<11;k++){
     const t=PI*(k+.5)/11;
     part('box','marble',k===5?brass:ivory,xx+w*.5+cos(t)*w*.49,y+90+sin(t)*w*.5,z,23,w*.15,52,0,0,t);
    }
    box(stone,xx+w*.5,y+162,z,w,32,56);
    box(teal,xx+w*.5,y+181,z,w,9,46);
   }
  }
 }
 function tower(x,y,z,h,w){
  box(stone,x,y+h/2,z,w,h,w);
  for(let j=0;j<3;j++){
   const dy=y+(j+1)*h/3;
   box(ivory,x,dy,z,w+10,12,w+10);
   for(const side of [-1,1]){
    const xx=x+side*w*.2;
    box(slate,xx,dy-h*.15,z+w*.5,22,h*.17,6);
    box(glow,xx,dy-h*.15,z+w*.5+3,12,h*.14,2,0,'glow');
    part('cap','marble',ivory,xx,dy-h*.056,z+w*.5,31,22,15);
   }
  }
  part('cap','metal',teal,x,y+h+83,z,w*1.49,172,w*1.49);
  part('cap','metal',brass,x,y+h+156,z,w*.39,51,w*.39);
  post(brass,x,y+h+194,z,4,68);flag(x+22,y+h+212,z,'#bd513b',47,64);
 }
 for(const [x,z,h,w] of [[-687,-63,202,177],[610,22,213,150],[-570,-1150,348,144],[595,-981,281,127],[-301,-2059,409,181],[301,-2059,409,181],[0,-2117,513,191]])tower(x,-30,z,h,w);
 arcade(-576,-31,-411,122,7);arcade(-540,88,-1992,120,9);
 for(const side of [-1,1]){
  for(let j=0;j<5;j++)tree(side*(570+rnd(j)*151),-19,-615-j*301,.82+rnd(j)*.33,j%2===0);
  for(let j=0;j<6;j++){
   const x=side*476,z=-1139-j*148;
   post(stone,x,141,z,43,360,'marble');post(ivory,x,319,z,63,19,'marble');
   part('cap','metal',teal,x,366,z,73,82,73);post(brass,x,409,z,9,33);
   flag(x,284,z+29,j%2?teal:'#ba5646',39,104);
  }
  box(stone,side*479,282,-1512,40,46,763);
 }
 for(const o of r.posts){
  const {x,z,h}=o;
  if(o.abbeyProp==='tree')tree(x,0,z,.87,x<0);
  if(o.abbeyProp==='finial'||o.abbeyProp==='pillar'){
   const w=o.w;post(stone,x,(128+h)*.5,z,w,h-128,'marble');
   for(const y of [137,h-13,h-4])post(ivory,x,y,z,w+8,7,'marble');
   lamp(x,h,z,1.1);
  }
 }
 // Break up the straight water line into chalk banks, flowers and reeds.
 for(const q of r.streets.filter(o=>o.surface==='meadow'||o.surface==='garden')){
  for(let j=0;j<88;j++){
   const edge=j%4,sign=edge<2?1:-1,t=rnd(j+q.x)-.5,sz=13+22*rnd(q.z+j);
   const x=q.x+(edge%2?sign*q.w*.5:q.w*t),z=q.z+(edge%2?q.d*t:sign*q.d*.5);
   part('rock','stone',j%2?'#927d66':'#a0926f',x,-13,z,sz+17,20,sz+15,0,t);
   part('rock','grass',j%3?'#7caa5e':'#5d9348',x,-6,z,sz+15,10,sz,0,t);
   if(j%3&&abs(x+134)>88){
    for(let m=0;m<4;m++)part('cap','grass',m===1?'#d1c462':'#78a34c',x+3*m-4,4,z+2*m,4,22+9*rnd(j+m),5,.23,0,.5-m*.34);
   }
  }
 }
 for(let j=0;j<12;j++){
  const x=-134+sin(j*.55)*19;
  part('rock','flagstone',j%2?'#d3bc8a':'#c69f73',x,-.45,929-j*22,58+rnd(j)*18,3.7,24+rnd(j)*8,0,sin(j)*.27);
 }
 for(const x of [-278,-42]){
  for(let j=0;j<4;j++){
   const z=701+j*60;post(cedar,x,13,z,6,30,'wood');
   if(j!==3)rope(oak,[x,19,z],[x,19,z+60],5);
  }
 }
 // A thread of glazed tile leads the evacuation across the roofs.
 function trim(x,z,w,d,c=teal,y=128.55){
  box(c,x,y,z,w,1,d,0,'marble');
 }
 for(const [x,z,w,d] of [[118,-215,447,41],[370,-472,41,522],[172,-719,386,41],[0,-895,41,300]]){
  for(const dir of [-1,1]){
   const u=w<d?dir*29:0,v=w<d?0:dir*29;
   trim(x+u,z+v,w<d?5:w,w<d?d:5);trim(x+u*1.28,z+v*1.28,w<d?2:w,w<d?d:2,brass);
  }
 }
 function medallion(x,z,radius){
  const ring=(rad,c,y)=>part('ring','metal',c,x,y,z,rad*2,rad*2,9,PI/2);
  ring(radius,brass,129);ring(radius*.74,teal,129);
  for(let j=0;j<8;j++){
   const t=j*PI/4;
   part('box','marble',j%2?teal:brass,x+cos(t)*radius*.49,129.12,z+sin(t)*radius*.49,radius*.19,1.2,radius*.19,0,-t+PI/4);
  }
  part('box','marble',ivory,x,129,z,radius*.33,1,radius*.33,0,PI/4);
 }
 for(const [x,z] of [[365,-216],[367,-724],[0,-717]])medallion(x,z,54);
 medallion(0,-1490,160);
 // The northern floor is scored by the old flood channel beneath the mosaic.
 for(const dir of [-1,1]){
  for(let j=-11;j<=11;j++){
   const x=j*39,z=-1490+dir*111;
   trim(x,z,37,9,'#537981');trim(x,z+dir*11,37,3,brass);
   if(j%3===0)part('box','marble',ivory,x,129.55,z,7,1,7,0,PI/4);
  }
  trim(dir*418,-1490,12,845,teal);
  for(const z of [-1148,-1835])trim(dir*212,z,387,6,teal);
 }
 // Herb troughs and fresh bedding give the infirmary a different silhouette.
 function herbs(x,y,z,n){
  box('#9d6150',x,y+7,z,n*10,15,18);box('#efbd82',x,y+15,z,n*10+4,6,21);
  for(let j=0;j<n;j++){
   const xx=x+10*(j-(n-1)*.5),k=rnd(x+j);
   part('rock','grass',j%2?'#456f47':'#8da645',xx,y+19,z,18,10+k*22,17,0,k,k);
   part('rock','cloth',j%3?'#f4b479':'#df7185',xx+3,y+27+k*7,z+4,6,6,6);
  }
 }
 for(const [x,z,n] of [[-126,-87,8],[113,-332,9],[473,-789,5],[475,-125,8],[-94,-828,11],[419,-1286,6],[-423,-1291,7],[416,-1735,7],[-419,-1735,8]])herbs(x,128,z,n);
 for(const x of [-126,-70,81,137]){
  box(cedar,x,135,-18,42,15,65,0,'wood');box(ivory,x,146,-18,40,7,61,0,'cloth');box(teal,x,150,-5,41,4,36,0,'cloth');
  box(cedar,x,135,-348,42,15,55,0,'wood');box(ivory,x,146,-348,40,7,52,0,'cloth');
 }
 for(const [x,z] of [[-420,-702],[-642,631]]){
  const y=z<0?128:0;
  herbs(x,y,z-72,13);
  for(const dir of [-1,1]){post(ivory,x+dir*69,y+46,z-51,22,98,'marble');lamp(x+dir*69,y+97,z-51,.88)}
  medallionGarden(x,y,z);
 }
 function medallionGarden(x,y,z){
  part('ring','marble',ivory,x,y+6,z,105,105,116,PI/2);
  post('#46b9bc',x,y+3,z,90,6,'water');post(stone,x,y+16,z,18,34,'marble');
  part('taper','marble',ivory,x,y+35,z,28,13,28,PI);
  part('bead','glow',aqua,x,y+52,z,10,20,10);
 }
 for(const column of r.posts.filter(o=>o.abbeyProp==='pillar')){
  for(let i=0;i<11;i++)part('rock','grass',i%3?'#4f985f':'#83ad4b',column.x+19*cos(i*.48),267-10*i,column.z+19*sin(i*.48),16,24,15,0,i*.42);
 }
 // Twin brass regulators and the raised aqueduct feeding the wheel.
 const streams=node(),race=node(),flow=kit(streams),jet=kit(race);
 for(const q of [points.west,points.east,points.wheel]){
  const {x,z,y}=q;
  post(dark,x,y+25,z,12,50);a.wheel(x,y+46,z,26);lamp(x+30,y,z,.94);
  box(slate,x,y+4,z,68,8,29);
 }
 for(let j=0;j<21;j++){
  const x=-502+j*44,y=21-j*.78;
  if(j%3===0)box(stone,x,y-29,485,24,59,43);
  for(const dz of [-22,22])box(stone,x,y,485+dz,44,22,9);
  box(dark,x,y-7,485,44,6,36);
  flow.box(j%4?aqua:'#a3e4d8',x,y+2,485,44,5,36,0,'water');
 }
 // Cage suspension sits outside the standing area. The return stair only
 // opens when the cage reaches its upper stop.
 const lift=node(root,0,0,83),c=kit(lift);
 for(let j=0;j<11;j++)c.box(j%2?oak:'#9b5b33',-80+j*16,-6,0,15.5,12,118,0,'wood');
 for(const sign of [-1,1])for(const dz of [-50,50]){
  const x=sign*83;
  c.post(brass,x,14,dz,12,28);c.post(cedar,x,59,dz,6,92,'wood');c.lamp(x,97,dz,.68);
  post(dark,x,115,83+dz,2,230);
 }
 const fly=node(root,205,99,48),f=kit(fly);
 for(let j=0;j<16;j++){
  const t=j*PI/8;
  f.part('box','wood',j%2?cedar:oak,92*cos(t),92*sin(t),0,12,38,48,0,0,t);
  f.rope(cedar,[0,0,0],[92*cos(t),92*sin(t),0],8);
  f.part('bead','metal',brass,86*cos(t),86*sin(t),25,9);
 }
 for(const dz of [-20,20])f.part('ring','wood',cedar,0,0,dz,185,185,185);
 f.post(dark,0,0,0,26,26);f.part('bead','metal',brass,0,0,27,34);
 box(stone,206,63,-6,88,182,52);
 for(let i=0;i<10;i++)jet.box(i%2?'#52bebb':aqua,282+i*2,225-i*25,46,39,27,31,0,'water');
 jet.box('#5eb8b4',216,-7,72,200,9,55,0,'water');
 const gate=node(root,0,128,-1048),bars=kit(gate);
 for(let j=-5;j<=5;j++)bars.post(dark,j*18,68,0,9,136);
 for(const y of [21,84,133])bars.box(cedar,0,y,0,211,12,18);
 for(const side of [-1,1]){
  box(stone,side*115,193,-1048,34,193,56);lamp(side*115,289,-1048,1.15);
  flag(side*115,246,-1017,teal,37,70);
 }
 // A recognizable shelter on both visits. Bedrolls turn into tended beds.
 const hospice=node(),h=kit(hospice);
 for(const side of [-1,1]){
  const x=side*176;
  for(let i=-1;i<=1;i++){
   h.box(cedar,x+i*45,140,-1886,34,23,64,0,'wood');
   h.box(ivory,x+i*45,155,-1886,32,7,60,0,'cloth');
   h.box(teal,x+i*45,160,-1874,33,4,34,0,'cloth');
  }
  h.flag(x,253,-1930,teal,68,88);cross(h,x,216,-1926,24);
  h.lamp(x+84,128,-1860,1.5);
 }
 function marker(x,y,z){
  post(oak,x,y+42,z,7,84,'wood');flag(x,y+83,z,teal,39,45);lamp(x,y+83,z,.7);
 }
 marker(-191,0,883);
 // Park the hospice carriage beyond the north lip, clear of the
 // patients and their beds. Its lanterns light only after the rescue.
 h.box(stone,0,110,-1938,124,36,36,0,'marble');
 h.box(cedar,0,151,-1935,94,11,37,0,'wood');
 h.box(oak,0,164,-1935,91,18,36,0,'wood');
 for(const side of [-1,1]){
  for(const z of [-1954,-1916]){
   h.wheel(30*side,143,z,13);
   h.post(cedar,39*side,184,z,4,54,'wood');
  }
  h.box(teal,side*35,193,-1915,12,36,3,0,'cloth');
  h.lamp(48*side,171,-1928,.67);
  h.part('box','cloth',teal,side*24,217,-1935,52,5,50,0,0,-side*.23);
 }
 h.box(cedar,0,223,-1935,4,4,52,0,'wood');
 h.box(ivory,0,184,-1935,57,7,17,0,'cloth');
 h.box(teal,0,165,-1916,20,20,3);
 cross(h,0,165,-1914,15);
 const people=r.patients.map((p,i)=>{
  const q=node(),b=kit(q);
  b.person(0,0,0,i?'#9a5a34':'#9281ba',i?'#754737':'#d2b47f');
  b.post(ivory,0,40,0,17,4,'cloth');b.box(ivory,0,24,10,17,5,6);
  return q;
 });
 const nurse=node(),n=kit(nurse);
 n.person(0,0,0,teal,ivory,1.09);n.part('bead','cloth',ivory,0,45,-5,23,23,23);
 n.box(teal,0,49,7,15,9,3);cross(n,0,49,10,9);
 const shield=node(),sh=kit(shield);
 sh.part('post','metal',dark,0,0,0,64,10,64,PI/2);
 sh.part('ring','metal',brass,0,0,6,61,61,61);
 sh.part('ring','metal',brass,0,0,7,29,29,29);
 for(let j=0;j<12;j++){
  const t=j*PI/6;
  sh.part('box','metal',brass,32*cos(t),32*sin(t),0,10,10,15,0,0,t);
  sh.rope(brass,[9*cos(t),9*sin(t),8],[23*cos(t),23*sin(t),8],4);
 }
 sh.part('bead','glow',aqua,0,0,10,15);
 const surge=node(),sp=kit(surge),spray=node(),mist=kit(spray);
 for(let k=0;k<19;k++){
  sp.box(k%2?aqua:'#55b7c6',0,0,(k-9)*11,171,9+rnd(k)*11,11,0,'water');
  sp.part('rock','glow','#c3ffed',82-rnd(k)*22,18+rnd(k+4)*12,(k-9)*11,15,12,12);
  mist.part('rock','glow',k%3?aqua:ivory,rnd(k)*16-8,0,35+k*36,14,16,44);
 }
 const sprayFall=node(),foam=kit(sprayFall);
 for(let j=0;j<28;j++)foam.part('rock','glow',j%3?'#acf5e8':ivory,235+rnd(j)*93,4+rnd(j+81)*28,29+42*rnd(j+35),11,9,9);
 batch();
 root.userData.animateFrontier=()=>{
  const t=r.clock;
  gate.visible=!s.safe;hospice.visible=s.won;streams.visible=s.west;race.visible=s.water;
  sprayFall.visible=s.water;sprayFall.position.y=sin(t*9)*6;
  steps.visible=r.raised;lift.position.y=r.lift.h;
  fly.rotation.z=s.water?-t*.93:0;
  const patient=r.patients.find(p=>p.rest>0)||r.patients[1];
  nurse.position.set(s.won?77:r.running?patient.x-22:s.safe?0:-45,128,s.won?-1810:r.running?patient.z+36:s.safe?-915:-218);
  nurse.rotation.y=r.running?patient.yaw:0;nurse.rotation.x=patient.rest?.57:0;
  people.forEach((q,i)=>{
   const p=r.patients[i];q.position.set(p.x,p.y+(r.running&&!p.rest?abs(sin(t*7+i))*2.6:0),p.z);
   q.rotation.y=p.yaw;q.scale.y=p.rest?.62:1;
  });
  const e=r.engineer;
  shield.visible=!!e&&!e.dead;
  if(shield.visible){
   const g=e.gear,down=g.phase==='slip',wind=g.phase==='wind';
   shield.position.set(e.x+g.dx*32,e.y+(down?8:wind?55:35),e.z+g.dz*32);
   shield.rotation.set(down?1.53:wind?-.28:0,Math.atan2(g.dx,g.dz),t*(wind?4.6:.58),'YXZ');
  }
  surge.visible=r.tide>0;surge.position.set(-467+820*(1.5-r.tide),138,-1490);
  spray.visible=!!r.jet;
  if(r.jet){spray.position.set(r.jet.x,164,r.jet.z);spray.rotation.y=Math.atan2(r.jet.dx,r.jet.dz);spray.scale.y=r.jet.t*2.35}
 };
 return root;
}
