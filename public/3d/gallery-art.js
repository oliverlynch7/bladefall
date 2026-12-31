import {district} from './chapter-art.js?v=2465';
const stone='#ece0bb',gold='#e1ac4f',silver='#bbcdda',ink='#273459',shade='#162746',amber='#ffed94',tide='#64e2dd';
let active;
// A brass sun and two crescent inlays identify the same routes from above
// and from the player's eye level. The long shadow turns with the bridge.
function sun({drum,gem,rail},x,y,z){
 drum(gold,x,y,z,92,11,92,Math.PI*.5);
 drum(amber,x,y,z+6,74,10,74,Math.PI*.5);
 for(let i=0;i<16;i++){
  const a=i*Math.PI/8,r=i%2?59:77;
  rail(gold,[x+47*Math.sin(a),y+47*Math.cos(a),z],[x+r*Math.sin(a),y+r*Math.cos(a),z],i%2?3:5);
 }
 gem('#fff5ae',x,y,z+9,45,45,16);
}
function moon({rail,gem},x,y,z){
 let last;
 for(let i=-8;i<=8;i++){
  const a=i*.264,q=[x,y+46*Math.sin(a),z+46*Math.cos(a)];
  if(last)rail(i%2?silver:tide,q,last,13-Math.abs(i)*1.31);
  last=q;
 }
 gem(tide,x,y+3,z-5,14,28,14);
}
function build(a,g,k){
 const {mesh,person}=a,{H,Z}=window.BFGallery;
 const steps=k.stones.filter(p=>p.dial!=='core'&&p.dial!=='wing');
 // Split the upper walk from the study so the overhead camera can
 // see the player and the book when they pass underneath.
 const upper=p=>p.dial==='stair'&&p.z>Z;
 function paving(p,{box,rail,gem}){
  const {x,z,h,w,d,dial}=p;
  if(dial==='net'){
   for(let i=-9;i<=9;i++){
    rail('#685556',[x+i*95,h,z-735],[x+i*95,h,z+735],3);
    rail('#a99773',[x-882,h,z+i*81],[x+882,h,z+i*81],3);
   }
   return;
  }
  if(!p.deckProfile){
   box(ink,x,h-12,z,w,15,d);box(dial==='study'?silver:stone,x,h-3,z,w-3,6,d-2);
   box(gold,x,h,z+d/2-6,w*.96,3,6);
   return;
  }
  const [[z0,y0],[z1,y1]]=p.deckProfile;
  const pitch=(y1-y0)/(z1-z0),y=y0+pitch*(z-z0),angle=-Math.atan(pitch);
  const c=Math.cos(angle),s=Math.sin(angle);
  // Project each trim band on the same plane sampled by player collision.
  function band(color,dx,width,depth,thick,level){
   const r=level-thick/2;
   box(color,x+dx,y+c*r,z+s*r,width,thick,depth/c,angle);
  }
  const study=dial==='study';
  band(ink,0,w,d,14,0);
  band(study?silver:stone,0,w-13,d,4,.55);
  for(const side of [-1,1]){
   band(gold,side*(w/2-10),5,d,3,1.3);
   band(study?ink:'#86603e',side*(w/2-19),3,d,2,1.1);
  }
  band(study?'#8496ad':'#c8b588',0,w-44,2,1,.9);
 }
 const entrance=mesh(api=>{
  const {drum,box,rail,gem}=api;
  for(const p of steps)if(upper(p))paving(p,api);
  drum(ink,0,122,2434,179,7,179);
  drum(gold,0,127,2434,115,7,115);
  for(let j=0;j<12;j++){
   const t=j*Math.PI/6;
   box(gold,87*Math.sin(t),128,2434+87*Math.cos(t),8,4,44,0,t);
  }
  for(const s of [-1,1]){
   rail(gold,[s*135,184,2260],[s*135,278,1795],3);
   for(let j=0;j<7;j++){
    const v=1798+j*77,t=H-j*15;
    drum(ink,s*136,t+20,v,18,77,18);
    gem(tide,s*136,t+69,v,22,36,22);
   }
  }
 });
 // One independent material for the overhead cutaway. Keep its lifetime
 // tied to the district, including repeated loads of the same room.
 const shadeMaterial=entrance.material.clone();
 entrance.material.addEventListener('dispose',()=>shadeMaterial.dispose());
 entrance.material=shadeMaterial;
 shadeMaterial.transparent=true;
 const stonework=mesh(api=>{
  const {box,drum,rail,gem}=api;
  for(const p of steps)if(!upper(p))paving(p,api);
  // The library facade stands on the north abutment. The near terrace
  // carries a map of the fork in the route, repeated on the real dial.
  box('#524d69',0,-138,424,1235,505,277);
  box(gold,0,108,562,1218,19,38);
  for(const s of [-1,1]){
   for(let j=0;j<3;j++){
    const x=s*(221+143*j);
    box('#51678b',x,312,601,119,403,38);
    box(ink,x,309,624,91,346,23);
    box('#f2ccb3',x,320,637,60,228,7);
    for(const u of [-1,0,1])box(gold,x+u*26,320,643,5,250,6);
    for(const y of [164,287,404,473])box(gold,x,y,641,109,12,11);
    gem(gold,x,501,622,63,95,43);
    for(let q=0;q<11;q++)gem(q%3?'#40675d':'#76a488',x+53+9*Math.sin(2*q),213-q*14,640,31,40,35);
   }
   for(const [x,z,y] of [[261,2384,120],[168,1807,216],[225,903,216]]){
    drum(ink,s*x,y-48,z,48,228,48);drum(gold,s*x,y+50,z,63,15,63);
    gem(amber,s*x,y+87,z,34,61,34);
   }
  }
  drum(ink,0,H-28,Z,358,48,358);
  drum(gold,0,H-49,Z,368,12,368);
  for(const side of [-1,1]){
   const x=side*750;
   for(const dz of [-94,94]){
    drum(ink,x,32,Z+dz,102,329,102);
    drum(gold,x,165,Z+dz,109,21,109);
   }
   drum(ink,x,H+54,Z,35,109,35);
   drum(gold,x,H+109,Z,49,14,49);
   moon(api,x,H+166,Z);
   for(const j of [-1,1]){
    const y=H-5;
    rail(ink,[side*610,y,Z+j*134],[side*783,y+33,Z+j*134],5);
   }
   for(let i=0;i<15;i++){
    const t=i*.46;
    gem(i%3?'#476658':'#81aa7c',side*(748+14*Math.cos(t)),H-6-i*9,Z+127+Math.sin(t)*12,29,26,33);
   }
   for(let i=0;i<4;i++){
    const u=side*(974+113*Math.sin(i*3)),v=Z-820+558*i;
    const h=435+Math.cos(i)*159;
    drum(ink,u,-36,v,182,710,182);drum(gold,u,276,v,218,37,218);
    drum(stone,u,266+h*.5,v,126,h,126);
    for(const d of [-.4,.4])drum(gold,u,266+h*(.5+d),v,157,23,157);
    drum(ink,u,266+h,v,199,58,199);gem(gold,u,327+h,v,83,136,83);
    box(i%2?'#4e5aa1':'#207085',u-side*80,162+h,v,4,230,90);
   }
   const sx=side*162;
   drum(ink,sx,177,824,62,306,62);drum(stone,sx,307,824,49,285,49);
   for(const y of [175,407,450])drum(gold,sx,y,824,74,21,74);
   rail(gold,[sx,432,824],[0,494,824],9);
  }
  sun(api,0,493,836);
  for(const s of [-1,1]){
   drum(ink,83*s,73,2142,17,32,17);
   gem(tide,83*s,98,2142,16,22,16);
  }
  for(const s of [-1,1]){
   box(ink,106*s,85,2283,66,56,25);
   for(let i=0;i<7;i++)box(i%3?gold:'#407491',106*s-24+i*8,101,2269,6,28+i,13);
  }
  // The atlas lies open to a star chart, facing the walk beneath the bridge.
  box('#714835',0,65,2138,72,18,41);
  box(gold,0,76,2138,79,5,48);
  box(ink,0,79,2138,77,3,46);
  for(const s of [-1,1]){
   box('#f3dfa9',s*17,83,2138,34,5,41,0,0,s*.09);
   for(let i=0;i<4;i++)box('#ac8355',s*17,86.1,2126+i*7,19,1,1,0,0,s*.09);
   gem(tide,22*s,88,2142,7,4,8);
  }
  box('#a6382f',0,85,2146,3,2,34);
 });
 const wheel=mesh(({box,drum,rail,gem})=>{
  drum(ink,0,-4,0,381,19,381);drum(gold,0,4,0,357,5,357);
  drum('#324977',0,7,0,341,4,341);drum(gold,0,9,0,83,5,83);
  for(let j=0;j<48;j++){
   const t=j*Math.PI/24,s=Math.sin(t),c=Math.cos(t);
   box(j%3?silver:amber,s*151,10,c*151,5,3,j%3?9:28,0,t);
   if(!(j%3)){
    const x=[s*46,11,c*46],y=[s*124,11,c*124];
    rail(j%2?gold:amber,x,y,2.4);
    gem(j%2?silver:tide,s*119,11,c*119,15,8,15);
   }
  }
  for(const side of [-1,1]){
   for(let i=0;i<6;i++){
    const x=side*(186+i*64);
    box(ink,x,-12,0,64,18,104);
    box(i%2?'#afbcd0':stone,x,-1,0,62,7,94);
    gem(ink,x,2,0,28,5,28);
    for(const edge of [-49,49]){
     box(gold,x,2,edge,64,7,7);
     if(i%2){drum(ink,x,13,edge,7,40,7);gem(tide,x,37,edge,10,17,10)}
    }
   }
  }
  // Flush compass rose. A standing spindle hid the hero at the interact point.
  drum(shade,0,10,0,70,4,70);
  drum(gold,0,12,0,46,3,46);
  drum(ink,0,14,0,35,3,35);
  gem(amber,0,16,0,24,5,24);
  for(let i=0;i<8;i++){
   const t=i*Math.PI/4;
   gem(i%2?silver:gold,Math.sin(t)*30,13,Math.cos(t)*30,6,3,11,0,t);
  }
 },0,H-5,Z);
 const pointer=mesh(({box,gem})=>{
  box('#121d3d',80,0,0,117,2,10);
  gem(amber,137,0,0,23,6,16);
 },0,H+9,Z);
 return (dt,reduce)=>{
  wheel.rotation.y=k.angle;
  pointer.rotation.y=k.angle+(reduce?0:Math.sin(k.age*.87)*.095);
  stonework.visible=g.p.z> -560;wheel.visible=pointer.visible=stonework.visible;
  const fade=k.entranceAlpha??1;
  shadeMaterial.opacity=fade*fade*(3-2*fade);
  entrance.visible=stonework.visible&&fade>0;
  person('ione','grace',{x:81,y:H,z:1756,yaw:.93+Math.cos(k.age*.7)*.59},dt,
   {work:k.t?.87:.11,expression:'h'},{cloth:'#314999',coat:'robe',hat:'hood',prop:'book'});
 };
}
export function syncGallery(scene,g,dt){
 const k=g?.library?.dial;
 if(active&&(active.k!==k||active.art.root.parent!==scene)){active.art.dispose();active=null}
 if(!k||g.zone!==6||g.area!==1||g.side||g.hub)return;
 if(!active){
  const art=district(scene,'Sunspire · The turning gallery');
  active={k,art,tick:build(art,g,k)};
 }
 active.tick(dt,!!window.__BF3?.meta?.reduceMotion);
}
