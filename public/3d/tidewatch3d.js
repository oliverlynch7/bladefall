import {Group} from './three.module.js';
// Tidewatch. Each vessel has a clear quarterdeck for the player and camera.
// Both ride the same tide as the town, even past the end of the breakwater.
const oak='#6b3926',pitch='#34232b',trim='#e9b656',ivory='#fff2d4',blue='#226483',ochre='#da6b21';
function random(i){const n=Math.sin(i*18.69)*45983;return n-Math.floor(n);}
export function berth(id){
 return (k,at,label,open)=>{
  const {box,post,part,lamp}=k,east=id===6,x=east?2110:1510,c=east?ochre:blue;
  for(const s of [-1,1]){
   const px=x+s*103;
   for(let j=0;j<3;j++){
    const z=-616-j*69;
    post(px,42,z,15,85,15,oak);
    for(const y of [36,42,48,76])post(px,y,z,19,5,19,trim);
    if(!j)lamp(px,85,z,1.21);
    if(j)for(const y of [25,66])box(px,y,z+36,8,5,72,pitch);
   }
   post(px,164,-757,9,332,9,oak);
   part('tip',px,336,-757,23,27,23,trim);
   box(px+s*28,302,-757,73,5,5,trim);
   part('cloth',px+s*31,257,-754,48,86,57,open?c:'#836d62',0,-s*.28);
   box(px+s*32,261,-748,22,22,3,ivory,0,-s*.28,.785);
   for(let i=-2;i<=2;i++)box(px,12,-646+i*9,23,8,4,trim);
   if(!open)box(x,50,-709,192,13,12,oak,0,0,.47*s);
  }
  if(open){
   for(let i=0;i<13;i++)box(x,3,-756-i*7,103,5,6.85,i%2?'#b4743f':'#985134');
   for(const d of [-1,1])box(x+d*49,6,-800,6,6,104,trim);
  }
  at(x,-740,0,()=>label(east?(open?'Sunspire':'Passage closed'):(open?'Storm Coast':'Quay closed'),165,131,0,136,open?ivory:'#ccbeb6'));
  post(x+165,65,-743,8,129,8,oak);
 };
}
export function vessel(id){
 return k=>{
  const {box,part,post,lamp}=k,east=id===6,c=east?ochre:blue;
  const beam=east?99:77;
  // The forward hold narrows to a fine stem. Twin outrigger floats on the packet.
  for(let j=0;j<24;j++){
   const z=100-15*j,r=j/23,w=beam*(1-.25*Math.pow(1-r,10)-.89*Math.pow(r,4));
   box(0,-4,z,w*2,7,14.9,j%2?'#b77743':'#c3894f');
   for(let l=0;l<5;l++){
    const a=1-l*l*.029;
    box(0,-13-17*l,z,w*2*a,18,15.1,l===1?trim:l===2?c:l===3?oak:pitch);
   }
   for(const s of [-1,1]){
    box(w*s,10,z,9,31,16,c);box(w*s,26,z,10,4,16,trim);
    if(j%4===0){
     post(w*s,18,z,9,39,9,oak);post(w*s,37,z,10,4,10,trim);
     if(j!==8)lamp(w*s,40,z,.68);
     part('ring',(w+3)*s,-13,z,15,15,31,trim,0,Math.PI/2);
    }
   }
  }
  for(const s of [-1,1]){
   for(const z of [-87,-177])box(s*42,16,z,23,31,29,oak);
   if(east){
    for(const z of [53,-60,-152]){
     box(118*s,-10,z,92,11,16,trim,0,0,-s*.24);
     box(149*s,-47,z,12,76,14,pitch);
    }
    for(let j=0;j<19;j++){
     const h=Math.pow(Math.abs(j-9)/9,3);
     const z=74-j*15;
     box(149*s,-79+h*18,z,36-h*19,42,16,oak);
     box(149*s,-62+h*18,z,39-h*19,13,16,ochre);
     box(149*s,-53+h*18,z,27-h*18,5,16,trim);
    }
   }else{
    for(let i=0;i<4;i++)part('post',s*48,7,-73-i*27,21,32,21,'#584332',0,0,Math.PI/2);
   }
  }
  box(0,11,105,beam*1.52,26,7,oak);box(0,24,105,beam*1.55,5,9,trim);
  post(0,19,-245,18,99,18,oak);
  part('tip',0,74,-245,21,59,21,trim);
  // High, raked sails leave a view of the landfall over the bow.
  for(const s of (east?[-1,1]:[0])){
   const x=s*61,z=east?-115:-138,h=east?359:334,yaw=east?s*.38:-.21;
   post(x,h/2,z,11,h,11,oak);
   for(const y of [44,48,52,97,h-11])post(x,y,z,15,5,15,trim);
   for(const v of [-1,1])box(x+v*32,h*.48,z-28,3,h*.89,3,pitch,-.18,0,.21*v);
   for(let j=0;j<2;j++){
    const y=170+j*90,w=(east?117:219)-j*24;
    box(x,y+45,z,w+16,7,7,oak,0,yaw);
    part('cloth',x,y,z+6,w,86,209,east?(j?ivory:'#eda82e'):(j?c:'#fff3ce'),0,yaw);
    box(x,y+36,z+12,w*.98,7,6,trim,0,yaw);
    box(x,y,z+26,36,36,4,j?trim:c,0,yaw,.785);
    box(x,y,z+31,16,16,4,ivory,0,yaw,.785);
   }
   box(x+35,h-19,z,74,22,4,c,0,.14);
   part('tip',x,h+5,z,14,22,14,trim);
  }
 };
}

function landfall(k,east){
 const {part,box,post,lamp}=k;
 // Work in deck coordinates at the last knot of each route.
 const end=window.BFTransit.point(east?6:5,1),a=end.yaw-Math.PI;
 const c=Math.cos(a),s=Math.sin(a),P=(x,z)=>[end.x+x*c+z*s,end.z-x*s+z*c];
 const block=(x,y,z,w,h,d,col,ry=0)=>{const [X,Z]=P(x,z);box(X,y,Z,w,h,d,col,0,a+ry);};
 const col=(x,y,z,w,h,color)=>{const [X,Z]=P(x,z);post(X,y,Z,w,h,w,color);};
 const light=(x,y,z,m)=>{const [X,Z]=P(x,z);lamp(X,y,Z,m);};
 const edge=east?195:117;
 const dark=east?'#84441e':'#403035',pale=east?'#ffd69a':'#aa8963';
 for(let i=0;i<24;i++)block(-edge-49,2,81-i*17,122,11,16.6,i%2?oak:'#9e5b32');
 for(let j=0;j<6;j++){
  const z=71-j*70;
  for(const d of [0,108]){
   col(-edge-d,1,z,16,227,dark);
   col(-edge-d,102,z,21,14,trim);col(-edge-d,70,z,18,8,trim);
   if(j%2===0)light(-edge-d,115,z,1.33);
  }
  block(-edge-54,-37,z,156,24,21,oak);
 }
 for(let j=0;j<7;j++)block(-edge-155,20+j*7,-280-j*23,326,25,24,pale);
 for(let i=0;i<9;i++){
  const z=-252+i*34;
  block(-edge-86,26,z,36,38,32,i%2?dark:oak);
  block(-edge-86,35,z,37,5,34,trim);
 }
 if(east){
  // A market stair under the palace, beside the forecourt's sun gate.
  for(let j=0;j<13;j++)block(-102,3+j*11,-355-j*25,663,32,26,j%2?ivory:'#e5c49a');
  block(-112,15,-726,889,244,322,'#c68655');
  block(-112,141,-730,910,20,332,ivory);
  for(let j=-4;j<=4;j++){
   const x=j*103-107;
   col(x,252,-574,32,203,ivory);
   for(const y of [161,187,331,355])col(x,y,-574,47,12,trim);
   if(j%2===0)light(x,151,-504,1.67);
   if(j!==4){
    block(x+52,314,-574,77,16,22,'#2f8687');
    block(x+52,269,-574,42,83,5,ochre);
    block(x+52,245,-571,47,8,7,trim);
   }
  }
  block(-107,371,-575,899,29,83,ivory);
  block(-107,395,-575,914,17,96,trim);
  for(let i=0;i<3;i++){
   const x=-107+(i-1)*284,[X,Z]=P(x,-635);
   post(X,439,Z,230,82,230,ivory);
   part('leaf',X,501,Z,268,205,268,i===1?trim:'#219398');
   part('tip',X,614,Z,42,139,42,trim);
  }
 }else{
  for(let j=0;j<29;j++){
   const [x,z]=P(-570+j*41,-565+random(j+17)*136);
   part('stone',x,-71,z,270,215,282,j%2?'#63595a':'#747079',0,j);
   if(j<11){
    part('tip',x,88,z,103,178,99,'#254747');
    part('tip',x,157,z,82,131,84,'#316059');
   }
  }
  block(-232,148,-325,19,284,19,oak);
  block(-232,280,-325,259,17,27,oak);
  block(-232,295,-325,278,8,28,trim);
  col(-119,216,-325,5,144,pitch);
  block(-119,143,-325,54,56,56,oak);
  for(const y of [123,165])block(-119,y,-325,56,7,58,trim);
  for(let i=0;i<4;i++)light(-298+i*54,98,-474,2.3);
 }
}

function light(k,x,z){
 const {part,post,box}=k;
 for(let i=0;i<14;i++)part('stone',x+Math.cos(i*2.4)*118,-42,z+Math.sin(i*2.4)*144,179,171,180,'#495563',0,i);
 post(x,43,z,217,96,217,'#6e675d');
 for(let j=0;j<5;j++){
  const w=154-9*j;
  post(x,97+j*58,z,w,58,w,j%2?'#bc4334':ivory);
 }
 for(let i=0;i<12;i++){
  const a=i*Math.PI/6;
  post(x+Math.sin(a)*92,392,z+Math.cos(a)*92,5,41,5,oak);
  if(i%2===0){
   post(x+Math.sin(a)*58,410,z+Math.cos(a)*58,8,91,8,pitch);
   box(x+Math.sin(a)*64,219,z+Math.cos(a)*64,17,27,16,oak,0,a);
  }
 }
 part('ring',x,408,z,194,194,98,trim,Math.PI/2);
 post(x,372,z,214,16,214,pitch);post(x,455,z,154,11,154,trim);
 post(x,414,z,97,78,97,'#ffe5a4',0,0,0,true);
 part('tip',x,495,z,190,94,190,'#a7382e');
 post(x,538,z,12,57,12,trim);
}
function cliffs(k){
 const {part,post,box}=k;
 // Broken sea gate, pine stacks and the spars of the wreck.
 for(let j=0;j<31;j++){
  const x=1760+random(j+17)*3120,z=-5920-random(j+1)*1535,h=165+random(j+9)*627;
  part('bough',x,h*.38-65,z,442,h,463,j%3?'#344358':'#445062');
  part('leaf',x,h*.82-69,z,487,h*.24,497,'#3c655d');
  for(let i=0;i<6;i++)part('tip',x+Math.sin(i*2.4)*141,h*.88-16,z+Math.cos(i*2.4)*154,99,245,99,'#1e4049');
 }
 for(const s of [-1,1]){
  for(let i=0;i<7;i++){
   const x=3010+s*(515+i*128);
   part('stone',x,67,-5960+i*29,273,370,301,'#576776',0,i);
  }
  part('bough',3010+s*307,227,-5795,217,594,241,'#6e8890');
  box(3010+s*306,450,-5795,249,22,236,'#af966c');
 }
 for(let j=-8;j<=8;j++){
  const a=j*Math.PI/16;
  box(3010+Math.sin(a)*312,191+Math.cos(a)*315,-5795,68,105,129,j===0?trim:'#96a5a7',0,0,-a);
 }
 post(2880,70,-5175,17,382,17,pitch,0,0,.43);
 for(let i=0;i<3;i++)box(2843-26*i,128+i*49,-5174,241-i*38,12,11,oak,0,0,.42);
 for(let i=0;i<12;i++)box(2880+i*18,-33,-5178,17,88+random(i)*70,25,oak,.17,0,.38);
}
function sunspire(k){
 const {part,post,box}=k;
 // Outlying sandstone needles frame a route toward a pale cliff city.
 for(let i=0;i<36;i++){
  const x=6240+random(i)*1240,z=-4970+random(i+18)*3020,h=242+random(i+27)*461;
  part('flare',x,h*.41-61,z,610,h,582,i%3?'#c6753c':'#985235',0,i);
  post(x,h*.91-47,z,383,24,387,'#fbc87f');
  for(let n=0;n<3;n++){
   const dx=x+Math.cos(n*2.4)*94,dz=z+Math.sin(n*2.4)*90,H=93+random(i+n)*162;
   post(dx,h*.91+H*.5-46,dz,119,H,119,ivory);
   post(dx,h*.91+H-49,dz,127,19,127,trim);
   part('leaf',dx,h*.91+H-29,dz,145,133,145,n?'#28a4a2':'#ed9628');
   part('tip',dx,h*.91+H+51,dz,22,106,22,trim);
  }
 }
 for(const s of [-1,1]){
  const x=5820+s*173,z=-3503+s*485;
  post(x,97,z,146,409,146,ivory);
  for(const h of [17,55,276])post(x,h,z,161,18,161,trim);
  part('tip',x,383,z,195,158,195,'#158e94');
  part('cloth',x-91,178,z,76,145,100,ochre,0,Math.PI/2);
 }
}
export function sailing(root,k,r,parts,workshop){
 const east=r.id===6;
 const {part,post,box,lamp}=k;
 const far=new Group();root.add(far);
 const skyline=workshop(far,parts);
 if(east)sunspire(skyline);else {light(k,1160,-2110);cliffs(skyline);}
 landfall(skyline,east);
 // The outside edge of the shipping lane. Keep the middle of the channel open.
 for(let i=0;i<12;i++){
  const p=window.BFTransit.point(r.id,.15+i*.052),x=p.x+(east?1:-1)*Math.cos(p.yaw)*208,z=p.z-(east?1:-1)*Math.sin(p.yaw)*208;
  post(x,-83,z,35,29,35,east?ochre:blue);
  post(x,-64,z,12,37,12,ivory);
  lamp(x,-49,z,.83);
 }
 if(east)for(let i=0;i<10;i++){
  const x=3360+i*136,z=-3340-i*85,h=297+random(i*1.3)*412;
  skyline.part('flare',x,h*.5-102,z,326,h,318,i%3?'#c0794a':'#874e40');
  skyline.post(x,h-91,z,211,32,211,'#edb06e');
  skyline.post(x,h-132,z,213,19,213,'#f3bb83');
  if(i%2)skyline.part('tip',x,h+19,z,59,207,59,trim);
 }
 if(!east){
  for(let j=0;j<24;j++){
   const x=1843+random(j)*2984;
   skyline.part('leaf',x,465+random(j*3)*401,-5132-random(4+j)*1198,1890,361,1444,j%3?'#58667b':'#47516b');
  }
 }
 skyline.finish();
 const materials=new Set();
 for(const mesh of far.children){
  mesh.castShadow=false;mesh.material.transparent=true;
  materials.add(mesh.material);
 }
 return v=>{
  // The distant coast clears the haze as the boat leaves the bay.
  const t=Math.min(1,Math.max(0,(v.pos.u-.27)/.29));
  far.visible=t>0;
  for(const mat of materials)mat.opacity=t*t*(3-2*t);
 };
}
export function seaLight(a,r){
 const v=r.pos,east=r.id===6,d=Math.min(1,v.u*3.6);
 a.tide.sea.value.set(v.x,v.z,v.yaw,(east?1:-1)*d);
 a.key.intensity*=(1-d*(east?.14:.55));
 if(!east)a.key.color.setRGB(1-.45*d,.88-.19*d,.76+.24*d);
 a.scene.fog?.color.setRGB(...(east?[1,.75,.43]:[.39,.57,.71]));
}
