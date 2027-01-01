import {district,clamp} from './chapter-art.js?v=2465';
const onyx='#241e35',iron='#504461',ash='#978498',gold='#d19949',light='#ffe7a7',royal='#6b2047',ice='#8df3f5',violet='#c07aff',voidInk='#120e20';
let active;
function build({mesh},g,k){
 const {pillars,H,impact}=window.BFLastHall;
 function tile({box,rail},b,x,y,z){
  const {w,d,hall}=b;
  if(b.deckProfile){
   const [[z0,base],[z1,top]]=b.deckProfile,dy=top-base,L=Math.hypot(d,dy),pitch=Math.atan2(dy,d),mid=base+dy/2;
   box(onyx,x,mid-15,z,w,22,L,pitch);
   box(iron,x,mid-5,z,w,10,L,pitch);
   for(let i=1;i<7;i++)box(ash,x,base+dy*i/7+.65,z0-d*i/7,w-22,1.8,4,pitch);
   for(const s of [-1,1])box(light,x+s*(w/2-7),mid+1,z,10,3,L,pitch);
   return;
  }
  box(onyx,x,y-19,z,w-1,32,d-1);
  box(hall==='fracture'?royal:iron,x,y-6,z,w-1,12,d-1);
  for(let i=1;i<d/56;i++)box(ash,x,y+.42,z-d/2+i*56,w-13,.88,2);
  for(let s of [-1,1]){
   box(hall==='lower'||hall==='return'?light:gold,x+s*(w/2-18),y+.83,z,7,2,d-1);
   box(ash,x+s*(w/2-7),y-14,z,14,19,d-3);
  }
  if(hall==='fracture')for(const s of [-1,1])rail(gold,[0,2,-32],[s*44,2,24],2.7);
 }
 const court=mesh(a=>{
  const {box,gem,drum,rail}=a;
  for(const b of k.floor)if(b.hall!=='fracture')tile(a,b,b.x,b.h,b.z);
  for(const [x,z] of pillars){
   drum(onyx,x,H+103,z,87,209,87);
   drum(iron,x,H+123,z,76,119,76);
   for(const y of [7,49,182,218])drum(gold,x,H+y,z,99,13,99);
   gem(ice,x,H+123,z-39,31,67,22);gem(ice,x,H+123,z+39,31,67,22);
   gem(ash,x,H+248,z,76,72,76);
  }
  for(let i=0;i<7;i++)for(const s of [-1,1]){
   const z=1645+i*322,x=s*583;
   box(onyx,x,H-240,z,156,1500,170);
   box(iron,x,H+264,z,186,73,186);
   for(const y of [41,224,430])box(gold,x,H+y,z,191,17,193);
   rail(iron,[x,H+320,z],[x-s*93,H+477,z],36);
   box(royal,x-s*83,H+131,z,30,189,99);
   gem(gold,x-s*101,H+137,z,19,78,49);
   if(i<6){
    box(voidInk,x+s*75,H+105,z+161,80,637,277);
    for(let j=-1;j<=1;j++){
     const h=j?205:304;
     box('#ab6bcf',x+s*32,H+112,z+161+j*41,12,h,31);
     gem('#ffd4ac',x+s*21,H+141,z+161+j*41,12,56,18);
    }
   }
   if(i<5){
    box(royal,291*s,H+1,1756+i*238,92,2,236);
    for(const d of [-1,1])rail(light,[291*s,H+3,1779+i*238],[291*s+d*19,H+3,1730+i*238],3);
   }
  }
  for(const s of [-1,1]){
   for(let i=0;i<4;i++){
    const x=s*(158+i*88),y=H+379-i*61;
    box(onyx,x,H+146,3671,110,810,82);
    box(gold,x,y,3612,67,12,17);
    gem(violet,x,y-123,3613,42,207,49);
   }
   box(onyx,s*99,H+43,3220,72,89,46);
   gem(ice,s*99,H+115,3220,24,53,24);
  }
  box(onyx,0,H+498,3650,308,78,104);
  for(let s=-1;s<=1;s++)gem(gold,s*54,H+508,3591,53,s?113:175,37);
 });
 const rubble=k.slabs.map(q=>mesh(a=>tile(a,q,0,0,0),q.x,q.h,q.z));
 const latch=mesh(({box,rail,gem})=>{
  box(gold,0,55,0,218,13,16);box(royal,0,46,0,42,42,34);
  rail(light,[0,61,0],[0,95,-24],6);gem(ice,0,95,-24,23,29,22);
 },0,H,3220);
 const ray=mesh(({box,rail,gem})=>{
  for(let j=-2;j<=2;j++){
   rail(j===0?light:violet,[0,124,3450],[j*69,37,1746],j===0?19:11);
   if(Math.abs(j)<2)rail(violet,[j*69,37,1746],[j*83,22,1340],8);
  }
  gem(light,0,71,2226,166,178,125);
 },0,H,0);
 const charge=mesh(({gem,rail})=>{
  gem(violet,0,0,0,99,95,91);gem(light,0,0,-19,65,64,70);
  for(let i=0;i<8;i++)rail(light,[0,0,0],[Math.sin(i*.785)*103,Math.cos(i*.785)*103,0],3);
 },0,H+140,3417);
 const blade=mesh(({box,gem,rail})=>{
  gem(violet,0,92,0,55,190,35);gem(light,0,87,0,34,179,39);
  box(gold,0,168,0,103,13,18);box(onyx,0,197,0,17,68,17);
  gem(ice,0,230,0,28,33,28);
  for(const s of [-1,1])rail(gold,[s*46,161,0],[s*53,185,0],5);
 });
 const shadow=mesh(({gem})=>gem(voidInk,0,0,0,78,4,34));
 return ()=>{
  const a=k.age;
  const high=g.p.y>1150;
  court.visible=high;
  for(let i=0;i<6;i++){
   const q=rubble[i],f=clamp((a-impact-i*.024)/.84);
   q.visible=high&&f<1&&(!k.broken||a>0);
   q.position.y=H-316*f*f;q.rotation.x=f*(i%2?.7:-.78);q.rotation.z=f*(i%3-1)*1.65;
  }
  latch.visible=!g.storyState?.flags?.['la.crossed']&&high;
  ray.visible=a>=impact&&a<impact+.42&&high;
  charge.visible=a>.1&&a<impact&&high;
  charge.scale.setScalar(.26+clamp(a/impact)*1.66);
  if(!window.__BF3.meta.reduceMotion)charge.rotation.z=a*1.62;
  blade.visible=shadow.visible=k.seq>0&&k.left>-.38&&high&&latch.visible;
  if(blade.visible){
   blade.position.set(k.x,H-18+clamp(k.left/.56)*173,k.z);
   shadow.position.set(k.x,H+4,k.z);
  }
 };
}
export function syncLastHall(scene,g){
 const k=g?.area===1&&g.zone===7&&!g.side&&!g.hub&&g.ascent?.hall;
 if(active&&(active.k!==k||active.art.root.parent!==scene)){active.art.dispose();active=null}
 if(!k||g.p.y<1100&&!active)return;
 if(!active){const art=district(scene,'Duskmoor · Command hall');active={k,art,tick:build(art,g,k)}}
 active.tick();
}
