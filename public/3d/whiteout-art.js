import {district,clamp} from './chapter-art.js?v=2465';
let active;
const snow='#e1f8ff',fir='#113544',ice='#80ccde',dark='#222338',oak='#723b2a',rope='#45292d',brass='#efa346',trim='#ffe6a1',red='#c53219',amber='#ff6819',green='#158187';
function beacon({box,drum,gem},x,y,z,angle=0){
 box(oak,x,y+39,z,6,85,6);drum(brass,x,y+77,z,9,13,9);
 gem(trim,x,y+88,z,13,15,13);
 const rag=(c,offset,h,w,sz)=>box(c,x+Math.cos(angle)*offset,y+h,z-Math.sin(angle)*offset,w,sz,4,0,angle);
 rag(red,13,58,22,31);rag(amber,30,69,22,10);rag(amber,30,47,22,10);rag(trim,9,58,6,34);
}
function shelter({box,rail,gem},x,y,z,width){
 for(const s of [-1,1]){
  const a=x+s*width;
  box(oak,a,y+47,z,11,98,12);
  rail(oak,[a,y+88,z],[x,y+140,z],6);
  box(snow,x+s*width*.5,y+119,z,width*1.16,13,102,0,0,-s*.43);
  box(green,x+s*width*.5,y+108,z,width*1.16,9,114,0,0,-s*.43);
  gem(brass,a,y+73,z+17,19,31,19);gem(trim,a,y+72,z+19,15,23,20);
 }
 box(red,x,y+103,z+57,31,34,5,0,0,.78);box(trim,x,y+103,z+61,15,15,4,0,0,.78);
}
function ridge({person,mesh},g,k){
 const W=window.BFWhiteout;
 mesh(parts=>{
  const {box,rail,drum,gem}=parts;
  for(const [i,[x,z,y]] of W.marks.entries()){
   const prev=W.marks[i-1];
   if(prev){
    const [a,b,h]=prev,mid=[(x+a)/2,(h+y)/2+17,(z+b)/2];
    rail(dark,[x,y+33,z],mid,3.6);rail(dark,mid,[a,h+33,b],3.6);
    for(let j=1;j<6;j++){
     const u=j/6;box(j===3?amber:dark,x+(a-x)*u,y+(h-y)*u+17,z+(b-z)*u,9,12,9,0,.6);
    }
   }
   beacon(parts,x,y,z,Math.PI+(i<2?-.95:0));
  }
  for(const x of [-2147,-1922]){
   // Packed canvas, a brass stake and a tag for the destination.
   box(oak,x,238,-1123,54,35,45);
   drum(x< -2000?amber:green,x,264,-1123,22,64,22,0,0,1.57);
   for(const dx of [-19,19]){
    box(brass,x+dx,240,-1123,6,42,48);drum(dark,x+dx,264,-1123,26,5,26,0,0,1.57);
   }
   drum(rope,x-15,283,-1134,5,44,5);gem(trim,x-15,305,-1134,9,14,9);
  }
  for(const x of [-2270,-2005]){
   for(const side of [-1,1]){
    box(side>0?red:amber,x+side*37,257,-1262,111,8,157,0,0,-side*.79);
    rail(fir,[x+side*86,221,-1182],[x,300,-1186],3.7);
   }
   box(snow,x,301,-1262,21,8,161);
   box(dark,x,245,-1305,76,51,6);
  }
  // West house bell with a swinging clapper.
  for(const s of [-1,1])box(oak,-2024+s*38,283,-1127,8,128,10);
  box(oak,-2024,346,-1127,98,10,15);
 });
 const bell=mesh(({drum,gem})=>{
  drum(brass,0,-18,0,31,31,31);drum(trim,0,-36,0,42,8,42);
  drum(rope,0,-4,0,17,10,17);gem(dark,0,-44,0,14,17,14);
 },-2024,342,-1127);
 const screens=[[-2332,220,-1350],[-299,740,-4750]].map(([x,y,z],j)=>mesh(({box,rail,gem})=>{
  for(let i=0;i<5;i++){
   const h=104+10*Math.cos(i);
   box(oak,x,y+h/2,z+i*73,9,h,9);gem(brass,x,y+h+5,z+i*73,13,16,13);
   rail(rope,[x,y+h-6,z+i*73],[x-54,y+1,z+i*73-21],2.2);
   if(i<4){
    box(i%2?fir:green,x,y+49,z+i*73+37,6,84,72);
    box(trim,x+3,y+64,z+i*73+37,5,7,73);
    box(amber,x+3,y+79,z+i*73+37,5,10,73);
   }
  }
  if(!j)for(let i=0;i<5;i++)gem(i%2?amber:trim,-2179+i*8,244,-1377,22,30+11*(i%3),28);
 }));
 return (dt,reduced)=>{
  const f=g.storyState.flags,camp=f['ff.stay.camp'],ridge=f['ff.stay.ridge'];
  bell.rotation.z=reduced||!k.last||f['ff.staked']?0:.45*Math.sin((k.age-k.last)*14)*(1-clamp((k.age-k.last)/1.2));
  screens[0].visible=!!camp;screens[1].visible=!!ridge;
  for(let i=0;i<2;i++){
   const p=ridge?{x:-228,y:740,z:-4600+65*i,yaw:1.6}:{x:(camp?-2240:-2076)+i*94,y:220,z:camp?-1352:-1185,yaw:camp?3:0};
   person('scout'+i,i?'iron_worker1':'iron_worker0',p,dt,{expression:f['ff.staked']?'h':'w',work:f['ff.staked']?.4:0},
    {hat:'hood',coat:'wool',cloth:i?'#b64824':'#1b596a',prop:i?'bandage':'pick'});
  }
 };
}
function sleigh({box,rail,gem}){
 for(const s of [-1,1]){
  box(oak,s*28,4,0,6,8,113);
  rail(brass,[s*28,5,-52],[s*28,24,-74],3);
  for(const z of [-35,35])box(fir,s*28,12,z,7,19,7);
  box(brass,s*31,36,0,6,14,97);
 }
 box(red,0,22,0,67,11,110);
 for(let j=0;j<4;j++)box(oak,0,30,-39+j*25,61,7,23);
 gem(trim,0,46,46,45,30,24);
}
function departure({mesh,person,root},g){
 const sled=mesh(sleigh,304,179,-5522);
 sled.rotation.y=-.28;
 return dt=>{
  root.visible=!!g.portal&&g.p.z<-4450;
  if(root.visible)for(let i=0;i<2;i++)person(i,i?'iron_worker1':'iron_worker0',{x:280+i*39,y:180,z:-5420,yaw:-1.2},dt,{expression:'w'},{hat:'hood',coat:'wool',cloth:i?'#b64824':'#1b596a',prop:'bandage'});
 };
}
function race({person,mesh},g){
 const W=window.BFWhiteout,M=window.BFSpillway;
 const base=mesh(parts=>{
  shelter(parts,-245,0,797,95);
  for(const dx of [-55,55]){
   const {rail}=parts;
   let last=[-245+dx,97,797];
   for(let i=1;i<=24;i++){
    const t=i/24,next=[-245*(1-t)-215*Math.sin(t*Math.PI)+dx,97+M.height(0,0)*t+340*Math.sin(t*Math.PI),797*(1-t)+M.Z*t];
    rail(dark,last,next,3);last=next;
   }
  }
 });
 const siding=mesh(parts=>{
  shelter(parts,226,0,783,94);
  for(const [x,y,z] of [[226,0,706],[620,180,-564]]){
   for(let i=0;i<6;i++)parts.box(i%2?fir:oak,x,y+2,z-45+17*i,114,5,16);
   for(const side of [-1,1]){
    parts.box(oak,x+side*46,y+19,z-49,12,40,14);
    parts.box(brass,x+side*46,y+39,z-49,16,7,19);
   }
  }
  const {rail,box}=parts;
  for(const s of [-1,1]){
   let last=[226+s*26,9,711];
   for(let i=1;i<=32;i++){
    const t=i/32,next=[226+s*26+394*t+215*Math.sin(Math.PI*t),8+180*Math.min(1,t*1.7),711-1275*t];
    rail(s>0?brass:oak,last,next,4);
    if(i%3===0)box(fir,next[0],next[1]*.5,next[2],9,next[1],10);
    last=next;
   }
  }
 });
 const exit=mesh(parts=>shelter(parts,736,180,-716,83));
 const car=mesh(({box,rail})=>{
  box(oak,0,-7,0,125,12,126);
  for(const dx of [-54,54]){
   box(brass,dx,24,0,10,36,118);
   rail(dark,[dx,3,0],[dx,96,0],4);box(dark,dx,96,0,13,17,35);
  }
 });
 const taxi=mesh(sleigh);
 const team=mesh(sleigh);
 const clouds=Array.from({length:3},(_,j)=>mesh(({gem})=>{
  for(let i=0;i<12;i++){
   const x=(i-5.5)*51,h=66+41*Math.sin(i*3+j);
   gem(i%3?0xdef7ff:0x90cbea,x,h*.34,35*Math.sin(2*i),122,h*1.72,139);
   gem(snow,x+15,h+5,37*Math.cos(i),68,63,67);
   gem(ice,x-7,124+28*Math.cos(i+j),40,15,22,34);
  }
 }));
 return (dt,reduced)=>{
  const f=g.storyState?.flags||{},r=g.iceRun,p=g.p;
  const escaped=g.frostOfficers.escaped||f['ff.escape'],rear=g.frostOfficers.flank||f['ff.flank'];
  const up=r?.transit==='lift',flanking=r?.transit==='flank';
  base.visible=!!escaped&&!!g.portal;
  siding.visible=!!rear;exit.visible=!!rear&&Math.hypot(p.x-736,p.z+716)>308;
  car.visible=up||base.visible&&!r?.active;
  if(car.visible)car.position.set(...(up?[p.x,p.y,p.z]:[-245,0,752]));
  taxi.visible=flanking;if(flanking){taxi.position.set(p.x,p.y-33,p.z);taxi.rotation.y=p.yaw+Math.PI}
  const sliding=r?.active&&!r.transit;
  const escaping=sliding&&!r.returning;
  const leader=escaping&&r.s<M.END-510;
  team.visible=!!leader;
  if(leader){
   const s=Math.min(5400,r.s+216),x=M.center(s,false)-46;
   team.position.set(x,M.height(s,x,false),M.Z-s);
   team.rotation.y=-Math.atan2(M.center(s+6,false)-M.center(s-6,false),12);
  }
  for(let i=0;i<2;i++){
   const pose=leader?{x:team.position.x+(37*i-23)*Math.sin(team.rotation.y),y:team.position.y+9,z:team.position.z+(37*i-23)*Math.cos(team.rotation.y),yaw:team.rotation.y+Math.PI}:escaped?{x:-452-59*i,y:0,z:778,yaw:2.7}:null;
   person('crew'+i,i?'iron_worker1':'iron_worker0',pose,dt,{seated:leader?1:0,expression:leader?'w':'h'},{hat:'hood',coat:'wool',cloth:i?'#b64824':'#1b596a',prop:'bandage'});
  }
  for(const [j,m] of clouds.entries()){
   const s=escaping?r.front-j*78:0;
   m.visible=!!escaping&&s>=0&&s<5200&&r.s-s<1010;
   if(m.visible){
    const x=M.center(s,r.fast);
    m.position.set(x,M.height(s,x,r.fast)+j*47,M.Z-s);
    m.rotation.x=reduced?0:Math.sin(r.time*7+j)*.19;
   }
  }
 };
}
export function syncWhiteout(scene,g,dt){
 const k=g?.peaks?.line||g?.frostOfficers||g?.iceCaves;
 if(active&&(active.k!==k||active.art.root.parent!==scene)){active.art.dispose();active=null}
 if(!k||g.zone!==3||g.hub||g.side||g.trial||g.bossRush||g.arena)return;
 if(!active){
  const art=district(scene,'Frostfell · High rescue');
  active={k,art,tick:(g.peaks?.line?ridge:g.iceCaves?departure:race)(art,g,k)};
 }
 active.tick(dt,!!window.__BF3?.meta?.reduceMotion);
}
