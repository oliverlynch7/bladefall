import {yard} from './frontier-art.js?v=2443';
const {PI,cos,sin,max,min}=Math;
const blue='#2c657e',aqua='#4bbaa8',wine='#9c3440',brick='#bc6346',gold='#da9b46',
 lamp='#ffdd86',pine='#503439',oak='#916044',tan='#d4a368',linen='#efe2be',fern='#56824c',
 coal='#292937',tile='#507986',stone='#978b84',silver='#b6c5c1';
function station(k,x,z){
 k.box(oak,x,16,z,62,32,31,0,'wood');
 k.box(tan,x,33,z,66,4,36,0,'wood');
 k.flag(x,28,z+17,blue,23,22);
 k.person(x-12,0,z-14,brick,coal,1.22);k.post(gold,x-12,54,z-14,21,7);
 k.box(linen,x-5,36,z+7,24,1,17,.12);
 k.post(wine,x-1,37,z+12,6,2);
 k.post(pine,x+23,50,z-5,5,99);
 k.part('post','metal',gold,x+23,88,z,35,4,35,PI/2);
 k.part('post','wood',pine,x+23,88,z+2.4,30,2,30,PI/2);
 for(let s of [-1,1]){
  k.box(lamp,x+23+s*7,87,z+4,4,11,2,0,'glow');
  k.rope(lamp,[x+23+s*10,92,z+4],[x+23,98,z+4],4,'glow');
 }
 k.lamp(x-27,31,z-5,.86);
}
function site(k,id,c){
 const {part,post,box,rope,person,lamp:light}=k;
 const paint={balcony:wine,garden:fern,workshop:brick,charts:blue,market:'#914f88',stage:'#246b72'}[id];
 for(let d of [-1,1]){
  post(stone,d*52,10,0,23,20,'masonry');
  post(gold,d*52,19,0,21,3);
 }
 box(pine,0,7,0,114,13,56,0,'wood');
 box(tan,0,15,0,119,4,58,0,'wood');
 if(id==='garden'){
  box(fern,0,19,0,105,6,43,0,'grass');
  for(let s of [-1,1]){
   const x=47*s;rope(pine,[x,16,0],[x-3,70,-8],8);
   for(let j=0;j<7;j++){
    const u=x+cos(j*3)*10,v=-10+sin(j*3)*10,y=66+j*5;
    part('rock','grass',[fern,'#879d58','#74b172'][j%3],u,y,v,44,32,32);
    part('bead','cloth',j%2?brick:'#ffb67c',u,y-6,v+15,8);
   }
  }
  for(let i=0;i<20;i++){
   const x=-51+i*5;
   part('bead','cloth',[linen,brick,'#e4829b'][i%3],x,24+3*sin(i*2),18+cos(i)*3,7);
  }
  if(c.patients){
   person(-13,20,11,aqua,oak,1.05);person(13,20,10,gold,pine,1.12);
   rope(linen,[-22,47,18],[-8,37,19],3);
   post(linen,13,62,14,17,3);
  }else light(0,21,0,.9);
  return;
 }
 if(id==='balcony'){
  for(let s of [-1,1]){
   post(oak,s*36,45,0,7,60,'wood');
   part('post','wood',pine,s*36,70,0,47,11,47,PI/2);
   for(let j=0;j<3;j++)part('post','cloth',j===1?linen:wine,s*36,70,6+j*1.4,39-j*14,2,39-j*14,PI/2);
   post(gold,s*36,29,0,11,5);
   post(stone,s*52,32,18,12,35,'masonry');
  }
  box(pine,0,48,18,115,5,6,0,'wood');k.flag(0,51,21,wine,27,29);
  for(let d of [-1,1])rope(silver,[d*20,67,1],[-d*14,28,3],4);
  return;
 }
 for(const x of [-54,54])post(pine,x,55,-16,7,90,'wood');
 if(id==='stage'){
  box(wine,0,61,-21,103,81,4,0,'cloth');
  for(let j=0;j<11;j++){
   const x=-45+9*j,h=38+28*(1+cos(j*.97))*.5;
   post(j%2?tan:gold,x,29+h*.5,-16,7,h);
  }
  box(gold,0,101,-18,118,5,10);
  person(-26,16,3,blue,coal,1.24);person(24,16,3,wine,oak,1.18);
  part('bead','wood',tan,-29,38,14,25,28,11);
  rope(pine,[-24,43,14],[-4,67,14],6);part('bead','metal',pine,-29,39,19,9);
  post(brick,25,31,19,25,28);post(linen,25,45,19,26,4);
  for(let s of [-1,1])light(s*51,15,14,1.2);
  return;
 }
 if(id==='charts'){
  box(pine,0,64,-13,106,81,9,0,'wood');
  box(linen,0,63,-7,96,69,4,0,'cloth');
  for(let j=0;j<8;j++){
   const x=cos(j*2.5)*32,z=sin(j)*19;
   part('rock','grass',j%2?blue:fern,x,61+z,-4,20,13,3,0,0,j*.83);
   part('bead','metal',wine,x,63+z,-1,4);
  }
  post(oak,0,29,12,18,30,'wood');post(tan,0,43,12,58,6);
  part('bead','metal',blue,0,60,12,27);
  part('ring','metal',gold,0,60,12,38,38,38,0,.68);
  for(let x of [-42,42])light(x,16,14,1.22);
  return;
 }
 for(let j=0;j<9;j++){
  part('box','cloth',j%2?paint:linen,14*j-56,87,0,14,6,71,.19);
  box(j%2?paint:linen,14*j-56,76,34,14,11,3,0,'cloth');
 }
 box(oak,0,27,11,106,22,29,0,'wood');box(gold,0,39,11,108,3,30);
 person(-13,16,-9,paint,pine,1.15);
 if(id==='workshop'){
  box(coal,12,49,10,21,17,18);box(silver,12,59,10,37,5,17);
  part('cap','metal',silver,36,59,10,9,15,15,0,0,-PI/2);
  for(let j=0;j<4;j++)box(j%2?gold:silver,-34+j*2,43+6*j,12,18,5,9,.24);
  if(c.smith){
   post(coal,-14,66,-9,25,6);
   rope(tan,[-18,49,9],[6,55,15],3);box(pine,7,55,16,8,11,8);
  }
 }else{
  for(let j=0;j<7;j++){
   const x=j*14-43,y=46+j%3*4;
   part('urn','metal',[wine,blue,fern][j%3],x,y,12,12,y-36,12);
   post(lamp,x,y+8,12,6,5);
  }
  for(let d of [-1,1])light(d*53,28,23,1.11);
 }
}

// Only build components for purchased sites. No scene reload on a purchase.
export function buildGuild(root,city){
 const G=window.BFGuild,{node,kit,batch}=yard(root),plots=new Map();
 const ground=node();station(kit(ground),G.desk.x,G.desk.z);
 batch();
 function refresh(world){
  const mode=window.__BF_META?.()?.camMode;
  for(const id of city.built){
   let plot=plots.get(id);
   if(!plot){
    const job=G.jobs.find(q=>q.id===id);if(!job)continue;
    const model=node(root,job.x,0,job.z);
    site(kit(model),id,city);batch();
    plots.set(id,plot={job,model,block:G.footprint(job)});
   }
   const {job,model,block}=plot,k=G.rise(city,id);
   const hide=world&&window.BFCameraOcclusion?.blocks(world,block,0,106,mode,10);
   model.visible=!hide;
   model.position.y=k===1?0:-109*(1-k)*(1-k);
  }
 }
 refresh();
 root.userData.guildTick=refresh;
}
