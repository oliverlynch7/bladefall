import {district,trail,clamp} from './chapter-art.js?v=2465';
const honey='#bf8230',gold='#ffd06c',ivory='#fff1c2',milk='#feeecf',tile='#c66a47',red='#924336',blue='#234074',cyan='#46dacf',ink='#222947',sky='#5698bb',clay='#b59978';
let active;
function build({mesh,person},g,k){
 const {impact}=window.BFNave;
 function floor({box,drum,rail},b,x,y,z){
  const {w,d,nave}=b,roof=['door','roof','crossing'].includes(nave);
  if(b.deckProfile){
   // Local lift panels are tilted each frame. Fixed flights bake into the court.
   const [lo,hi]=b.deckProfile;
   const moving=nave==='lift',slope=moving?0:(hi[1]-lo[1])/(hi[0]-lo[0]);
   const a=-Math.atan(slope),c=Math.cos(a),s=Math.sin(a);
   if(!moving)y=(hi[1]+lo[1])/2;
   function strip(color,dx,width,level,thick){
    const t=level-thick/2;
    box(color,x+dx,y+c*t,z+s*t,width,thick,d/c,a);
   }
   strip(roof?red:clay,0,w,-1,21);
   strip(roof?tile:milk,0,w-2,0,4);
   for(const side of [-1,1]){
    strip(roof?red:honey,side*(w/2-16),22,1,2);
    strip(gold,side*(w/2-16),4,1.6,1);
    if(roof)box('#b9a284',x+side*(w/2-55),y-232,z,83,390,d-24);
   }
   const n=Math.round(d/(roof?27:48));
   for(let i=1;i<n;i++){
    const v=d*(i/n-.5);
    box(roof?'#e49863':'#d09c50',x,y+slope*v+.35,z+v,w-44,1.2,3,a);
   }
   return;
  }
  box(clay,x,y-23,z,w-6,34,d-7);
  box(roof?red:ivory,x,y-8,z,w,14,d);
  box(roof?tile:milk,x,y-2,z,w-5,4,d-3);
  if(roof){
   for(let i=1;i<d/24;i++)box('#d8845b',x,y+.7,z-d/2+i*24,w-8,1.5,3);
   for(const s of [-1,1]){
    const ax=x+s*(w/2-19);
    box(red,ax,y+1,z,28,2,d);
    box(gold,ax,y+2,z,4,2,d);
   }
   for(const sign of [-1,1]){
    const a=x+sign*(w/2-55);
    box('#b9a284',a,y-227,z,83,395,d-20);
    box(honey,a,y-51,z,92,14,d-19);
    box(ink,a+sign*42,y-172,z,6,160,d*.43);
   }
  }else{
   for(const side of [-1,1])box(honey,x+side*(w/2-14),y,z,9,3,d);
   box(gold,x,y-8,z+d/2,Math.max(24,w-8),6,4);
  }
 }
 const court=mesh(api=>{
  const {box,drum,rail,gem}=api;
  for(const b of k.stone)if(!['break','lift'].includes(b.nave))floor(api,b,b.x,b.h,b.z);
  // Bell towers form a long diagonal sightline to the broken left aisle.
  for(const side of [-1,1]){
   for(let i=0;i<5;i++){
    const x=side*(i%2?814:997),z=1050+360*i,h=i%2?361:568;
    drum(clay,x,h*.5-250,z,274,h+500,274);
    drum(ivory,x,h,z,296,38,296);
    drum(blue,x,h+59,z,188,105,188);
    for(let j=0;j<8;j++){
     const a=j*Math.PI/4;
     drum(ivory,x+103*Math.sin(a),h+68,z+103*Math.cos(a),19,111,19);
    }
    drum(honey,x,h+129,z,247,17,247);gem(i%2?red:sky,x,h+174,z,255,211,255);
    drum(gold,x,h+272,z,9,118,9);gem(gold,x,h+331,z,34,73,34);
   }
   const x=side*372;
   for(const z of [1676,1896]){
    drum(ink,x,224,z,16,170,16);drum(gold,x,284,z,26,10,26);gem(cyan,x,320,z,26,49,26);
    rail(gold,[x,291,z],[side*32,291,z],3);
    box(blue,x-side*25,236,z,45,96,8);gem(cyan,x-side*25,233,z+5,29,61,12);
   }
   const ax=side*310;
   box(blue,ax,166,1790,45,42,45);drum(gold,ax,188,1790,60,9,60);
   rail(ink,[ax,192,1790],[ax+side*17,220,1790],6);gem(cyan,ax+side*17,220,1790,23,26,23);
   for(const z of [2255,1570]){
    drum(blue,side*422,151,z,52,158,52);drum(gold,side*422,232,z,68,15,68);
    gem(ivory,side*422,262,z,41,68,41);
   }
  }
  // Physical route markings: stepped triangles and a climbing hand.
  for(const [x,z,h] of [[0,1518,146],[-382,1492,146],[-482,812,192],[-380,517,192]]){
   for(const s of [-1,1])rail(ivory,[x+s*34,h+4,z+18],[x,h+4,z-15],4);
  }
  for(const z of [930,591,463]){
   const x=-579;
   drum(ivory,x,257,z,44,148,44);drum(gold,x,335,z,60,12,60);gem(cyan,x,368,z,34,59,35);
  }
 });
 const lifts=k.lower.map(b=>mesh(api=>floor(api,b,0,0,0),0,b.h,b.z));
 const breakage=Array.from({length:5},(_,i)=>mesh(({box,gem})=>{
  box(clay,0,-12,0,36,23,133);box(ivory,0,-4,0,36,8,131);box(gold,0,-6,63,34,4,10);
  gem(clay,3,-14,-7,36,32,28);
 },-377+i*37,192,279));
 const awning=mesh(({box,rail})=>{
  for(let i=0;i<17;i++){
   const x=i*42-336;
   box(i%2?sky:blue,x,0,0,42,8,235);box(i%2?cyan:gold,x,-17,119,40,36,5);
  }
  rail(gold,[-355,1,0],[355,1,0],4);
 },0,290,1786);
 const rocks=Array.from({length:8},(_,i)=>mesh(({gem})=>gem(i%2?clay:milk,0,0,0,32+i*4,54,41),i*40-145,854,1730+(i%3)*55));
 const palm=mesh(({gem,drum,box})=>{
  gem('#d4ccaf',0,0,0,191,116,135);
  for(const x of [-54,54])box(honey,x,16,0,11,84,83);
  gem(gold,0,57,0,56,25,62);gem(cyan,0,71,0,29,14,34);
 });
 const fingers=[-1.5,-.5,.5,1.5].map(i=>mesh(({box,gem})=>{
  box(clay,0,-10,25,38,37,53,.34);gem(milk,0,-5,24,53,53,82);
  box(honey,0,-19,51,39,38,8,.34);gem(ivory,0,-31,61,43,49,52);
 }));
 const grips=Array.from({length:6},(_,i)=>mesh(({gem,box,rail})=>{
  // Chased bands and wedge-shaped mounts fasten each grip to a plate.
  for(const s of [-1,1]){
   rail(honey,[s*28,31,-20],[s*10,-6,-93],7);
   rail(milk,[s*24,32,-14],[s*12,23,-105],10);
  }
  gem(clay,0,12,-66,89,73,116);
  gem(milk,0,24,-45,100,43,74);box(blue,0,23,-19,76,32,15);
  box(honey,0,36,-17,87,10,22);box(ivory,0,39,-9,78,6,12);
  for(const s of [-1,1])gem(gold,s*34,33,-9,16,21,17);
  gem(cyan,0,22,-8,29,22,16);
  if(i===5)for(let j=-2;j<=2;j++)gem(j===0?cyan:gold,j*17,49,-24,20,95-19*Math.abs(j),24);
 }));
 const pointer=mesh(({gem,rail})=>{
  gem(cyan,0,0,0,14,30,14);
  for(const s of [-1,1])rail(ivory,[s*12,-5,0],[0,-17,0],3);
 });
 return (dt,reduce)=>{
  const e=g.boss,P=window.BFNave.pose(e),age=k.age,r=k.rider,yes=g.storyState?.flags?.['mc.scholars'];
  const approach=g.p.z>-580;
  court.visible=approach;awning.visible=approach&&!!yes;
  lifts.forEach((o,i)=>{
   const b=k.lower[i],h=b.deckProfile[0][1],rise=b.deckProfile[1][1]-h;
   o.position.y=h+rise/2;
   o.rotation.x=Math.atan2(rise,b.d);
   o.scale.z=Math.hypot(1,rise/b.d);
  });
  breakage.forEach((o,i)=>{
   const t=clamp((age-impact-i*.032)/.87);
   o.position.y=192-t*t*246;o.rotation.x=t*(i-2)*.59;o.visible=t<1;
  });
  rocks.forEach((o,i)=>{
   const t=age-5-i*.6;
   o.visible=t>0&&t<(yes?1.27:1.54);o.rotation.x=t*1.7;o.position.y=1103-493*t*t;
  });
  for(let j=0;j<4;j++){
   const z=1528-j*27;
   const path=[[j%2?78:-81,146,z],[j%2?201:-199,146,1790],[j%2?251:-252,133,2050],[j%2?226:-216,102,2356],[0,102,2620]];
   const q=trail(path,yes?Math.max(0,age-(k.safeAt??=age)-j*.62)*151:0);
   if(!yes){q.yaw=Math.PI*.2;q.x+=j<2?-29:29;if(age>=14){q.yaw=Math.PI;q.z-=Math.min(1,age-14)*97;q.moving=true}}
   person('scholar'+j,j%2?'grace':'hugh',q.done||!yes&&age>15?null:q,dt,{work:yes?0:.6,expression:'h'},{cloth:j%2?blue:'#84442e',coat:'robe',hat:'hood',prop:'book'});
  }
  const hold=e.mcBrace>.01&&!e.dead;
  palm.visible=hold;palm.position.set(...P.palm);palm.scale.setScalar(e.mcBrace||.01);
  fingers.forEach((m,i)=>{
   m.visible=hold;m.position.set(P.palm[0]+(i-1.5)*39,P.palm[1]-7,P.palm[2]+36);
   m.scale.setScalar(e.mcBrace||.01);m.rotation.x=P.curl*1.14;
  });
  grips.forEach((m,i)=>{
   m.visible=hold&&age>impact-.25;m.scale.setScalar(e.mcBrace||.01);m.position.set(...P.grips[i]);
  });
  pointer.visible=hold&&!r?.exit&&age>impact;
  if(pointer.visible){
   const i=r?Math.min(r.i+1,5):0;
   pointer.position.set(...P.grips[i]);pointer.position.y+=76+(reduce?0:Math.sin(age*3)*5);pointer.position.z+=8;
  }
 };
}
export function syncNave(scene,g,dt){
 const k=g?.marbleArena?.nave;
 if(active&&(active.k!==k||active.art.root.parent!==scene)){active.art.dispose();active=null}
 if(!k||g.zone!==6||g.area>=0||g.hub||g.side)return;
 if(!active){
  const art=district(scene,'Sunspire · The broken nave');
  active={k,art,tick:build(art,g,k)};
 }
 active.tick(dt,!!window.__BF3?.meta?.reduceMotion);
}
