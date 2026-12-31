import * as T from './three.module.js';
import {clamp,district,trail} from './chapter-art.js?v=2465';

let active;
const iron='#183341',brass='#e4a24d',oak='#724428',linen='#e9e1be',aqua='#54e4cb',gold='#ffe394',blue='#176b9e';
function flag({drum,box},x,y,z,c){
 drum(oak,x,y+61,z,6,128,6);drum(brass,x,y+126,z,9,8,9);
 for(let i=0;i<5;i++)box(i===1?linen:c,x+5+10*i,y+102+Math.sin(i)*3,z+Math.cos(i)*5,11,33-i*3,5,0,.24*Math.sin(i));
}
function launch({box,rail,gem},big=false){
 for(let i=-4;i<=4;i++){
  const w=97-i*i*3.1;
  box(i%2?'#875240':'#9f6c46',0,8,i*24,w,19,25);
  for(const s of [-1,1]){
   box(blue,s*w*.47,17,i*24,9,32,26);box(linen,s*w*.47,34,i*24,11,4,25);
  }
  if(i%2===0)box('#603e2d',0,25,i*24,w-6,9,10);
 }
 rail(oak,[0,12,0],[0,big?242:118,0],4);
 if(big){
  rail(brass,[-72,205,0],[72,205,0],3);
  for(let j=-4;j<=4;j++)box(j===-2?blue:linen,j*14,144,29-j*j*1.7,15,118,7,0,j*.2);
 }
 for(const s of [-1,1]){
  rail(brass,[0,106,0],[0,27,s*99],1.5);
  gem(aqua,s*25,39,68,12,17,12);
 }
}
function signal(a,g,l){
 const {mesh,person}=a,C=window.BFPilotage;
 const x=1825,z=-2318,y=535;
 mesh(api=>{
  const {box,drum,rail}=api;
  for(const p of l.stairs){
   box(oak,p.x,p.h-4,p.z,38,10,131);
   box(brass,p.x-16,p.h,p.z,5,4,131);
   for(const sign of [-1,1])drum(iron,p.x,p.h+18,p.z+sign*62,6,47,6);
  }
  for(const s of [-1,1])rail(brass,[1596,383,-2072+s*62],[1806,443,-2180+s*62],2);
  drum(iron,1827,397,-2178,218,24,218);drum(brass,1827,410,-2178,215,4,215);
  drum('#536976',1827,413,-2178,210,3,210);
  drum(iron,x,249,z,111,326,111);rail(brass,[1825,362,z],[1826,405,-2178],17);
  drum(oak,1893,425,-2178,21,31,21);
  box(iron,1893,446,-2178,34,11,86,0,0,-.24);
  for(let i=0;i<5;i++)box(i===1?gold:i===3?aqua:brass,1893,452,-2210+16*i,15,4,7,0,0,-.24);
  drum(linen,x,444,z,85,66,85);drum("#c25034",x,483,z,76,38,76);
  drum(iron,x,501,z,110,13,110);drum(brass,x,507,z,95,8,95);
  drum('#ffe285',x,y,z,50,51,50);
  for(const dx of [-24,24])for(const dz of [-24,24])drum(iron,x+dx,y,z+dz,7,63,7);
  drum(iron,x,565,z,103,9,103);drum('#977352',x,575,z,81,15,81);drum(iron,x,587,z,60,13,60);
  flag(api,x,588,z,blue);
  flag(api,459,72,-486,blue);
  drum(oak,2295,21,-1794,16,50,16);
  for(let i=0;i<4;i++)drum(i%2?linen:brass,2295,16+i*9,-1794,38-i,7,38-i);
 });
 const tip=t=>[x+C.range*Math.cos(t*.64+.23),z+C.range*Math.sin(t*.64+.23)];
 const cages=[-.64,.64].map((t,i)=>{
  const [u,v]=tip(t);
  mesh(({gem,drum,rail})=>{
   gem('#395566',u,80,v,171,409,160);
   drum(iron,u,262,v,44,97,44);
   for(let j=0;j<3;j++)drum(j%2?linen:blue,u,278+j*21,v,48,21,48);
   if(i)for(const s of [-1,1])rail(brass,[u,317,v],[u,378,v+s*33],8);
   else drum(brass,u,348,v,16,65,16);
  });
  return mesh(({gem})=>{if(i)for(const s of [-1,1])gem(aqua,0,0,s*33,44,53,44);else gem(gold,0,0,0,51,80,51)},u,376,v);
 });
 const beam=mesh(({rail})=>{rail(gold,[0,0,0],[C.range,-159,0],7)},x,y,z);
 const glint=new T.MeshBasicMaterial({color:gold,transparent:true,opacity:.53,depthWrite:false});
 const release=a.dispose;a.dispose=()=>{glint.dispose();release()};beam.material=glint;
 const needle=mesh(({box})=>box(gold,0,0,0,27,7,4),1893,460,-2178);
 const ship=mesh(api=>launch(api,true));
 const crew=[[2620,-43,-1740],[2580,-39,-1140],[2540,-35,-625],[2390,-22,-260],[2070,-8,-252]];
 return (dt,reduce)=>{
  const f=g.storyState.flags,s=C.sweep(C.clock(g),!!f['sc.outer']);
  const afloat=!f['sc.line'],saved=!!f['sc.pilot'];
  needle.position.z=-2178+s.turn*35;needle.visible=!saved&&afloat;
  beam.visible=afloat&&!saved;beam.rotation.y=-s.turn*.64-.23;
  glint.opacity=s.open?.92:.48;
  const moment=clamp((l.running||0)/8);
  const at=trail(crew,moment*1915);
  const landing={x:2620,y:-43,z:-1740,yaw:.11};
  const loc=afloat?at:landing;
  ship.position.set(loc.x,loc.y+(reduce?0:s.tide*5),loc.z);ship.rotation.y=loc.yaw+(afloat?0:.41);
  ship.rotation.z=afloat?0:-.29;
  for(let i=0;i<2;i++){
   const lit=f[i?'sc.inner':'sc.outer'];
   cages[i].scale.setScalar(lit?1.37:i===Number(!!f['sc.outer'])&&s.open?1.22:.8);
   const ashore={x:348+i*73,y:43+i*21,z:-434+i*48,yaw:-1.36};
   const onDeck={x:loc.x+Math.sin(loc.yaw)*(i?60:-60),z:loc.z+Math.cos(loc.yaw)*(i?60:-60),y:loc.y+21,yaw:loc.yaw};
   const walker=trail(C.path,Math.max(0,l.walk-61*i));
   person('pilot'+i,i?'iron_worker1':'otto',saved&&(!afloat||moment>=1)?ashore:afloat?onDeck:walker,dt,{expression:saved?'h':'w'},{hat:i?'wrap':'hood',cloth:i?'#565273':'#247495',prop:i?'bandage':'book'});
  }
 };
}
// Lay each board on the actual deck profile. The two adjacent
// footprints overlap for 28 units at a bend. Give that part one top.
function landingDeck({box,drum},k){
 const cave=k.side<0,boards=k.planks;
 const span=(a,b,lo,hi,z,depth,index)=>{
  const pitch=b?(b.h-a.h)/(b.x-a.x):0;
  const mid=(lo+hi)*.5,x=a.x+mid*k.side,h=a.h+(x-a.x)*pitch;
  const angle=Math.atan(pitch),width=(hi-lo)/Math.cos(angle);
  const wood=['#a87649','#a97852','#905d3e','#b78859'];
  const slate=['#516a72','#587583','#53717b','#526878'];
  const part=(c,y,w,t,d)=>box(c,x,h+y,z,w,t,d,0,0,angle);
  part(cave?'#344c5a':iron,-14,width,20,depth);
  part((cave?slate:wood)[index%4],-2,width-1,6,depth-2);
  if(!cave)for(const s of [-1,1]){
   box(brass,x,h+2,z+s*(depth/2-13),width-1,2,5,0,0,angle);
   drum(iron,x,h+3,z+s*(depth/2-19),4,2,4);
  }
 };
 for(const [i,a] of boards.entries()){
  const b=boards[i+1];
  if(!i)span(a,null,-a.w/2,0,a.z,a.d,0);
  if(!b){span(a,null,0,a.w/2,a.z,a.d,1);break}
  const run=Math.abs(b.x-a.x),edge=run-b.w/2;
  span(a,b,0,edge,a.z,a.d,3*i+1);
  span(a,b,edge,a.w/2,(a.z+b.z)/2,a.d+Math.abs(b.z-a.z),3*i+2);
  span(a,b,a.w/2,run,b.z,b.d,3*i+3);
 }
}
// Aim the swallowtail inland. The gold edging remains legible against
// both pale water and dark stone, including when viewed down the lane.
function landingFlag({drum,box,rail},p,cave){
 const x=p.x,y=p.h,z=p.z-112,dir=cave?1:-1,c=cave?'#25aaff':'#f44932';
 drum(iron,x,y+11,z,17,24,17);drum(oak,x,y+76,z,6,147,6);
 drum(brass,x,y+145,z,12,14,12);drum(gold,x,y+154,z,8,7,8);
 for(let j=0;j<8;j++){
  const dx=dir*(6+j*9),u=x+dx,v=y+106+Math.sin(.94*j)*3,w=z+Math.sin(.86*j)*5+Math.abs(dx)*.36;
  const h=j<6?48:48-12*(j-5);
  box(j===1?linen:c,u,v,w,10,h,6,0,-dir*.38);
  for(const s of [-1,1])box(gold,u,v+s*h/2,w,10,3,7,0,-dir*.38);
 }
 for(const side of [-1,1])for(const d of [-1,1])
  rail(linen,[x+dir*29,y+106+d*13,z+15+side*5],[x+dir*45,y+103,z+14+side*5],3.3);
}
function arrival(a,g,k){
 const {mesh}=a,cave=k.side===-1;
 const shelters=[];
 mesh(api=>{
  const {drum,rail,gem}=api;
  landingDeck(api,k);
  for(const [i,p] of k.planks.entries()){
   const {x,h,z}=p;
   if(cave){
    // Keep the rock face behind the path. A low near lip leaves
    // the walking surface and the patrol visible from above.
    for(const s of [-1,1]){
     const u=z+s*182;
     gem(i%2?'#395574':'#345462',x,s>0?-25:11,u,121,s>0?146:219,99);
     if(i%3===1){
      const y=s>0?24:65;
      gem('#497581',x,y-8,u,92,s>0?61:170,91);
      for(let j=0;j<4;j++)gem(j%2?'#71c4c7':'#7ee2c3',x+16*j-32,y+17+7*j,u-22*s,20,45,18);
     }
    }
   }else for(const s of [-1,1]){
    drum(oak,x,h*.5-23,z+s*116,12,h+129,12);
    drum(brass,x,h+36,z+s*116,14,6,14);
    if(i>0){
     const prev=k.planks[i-1];
     rail(linen,[x,h+32,z+s*116],[prev.x,prev.h+32,prev.z+s*116],2.2);
    }
   }
  }
 });
 if(cave)for(let j=4;j<=10;j++){
  const p=k.planks[j];
  const m=mesh(({gem})=>{
   for(const s of [-1,1])gem('#314458',p.x,157,p.z+224*s,132,462,103);
   gem('#405a68',p.x,364,p.z,243,189,555);
   for(const s of [-1,1])gem(j%2?'#4b7174':'#35556c',p.x,292,p.z+s*135,82,152,67);
  });
  shelters.push({m,p});
 }
 mesh(api=>{
  const {box,gem}=api;
  for(const b of k.boulders){
   if(cave)gem('#3c6470',b.x,b.y0+42,b.z,96,161,85);
   else{box(oak,b.x,b.y0+33,b.z,83,66,74);for(const dx of [-30,30])box(iron,b.x+dx,b.y0+35,b.z,8,66,78)}
  }
  for(const i of [1,5,9,12])landingFlag(api,k.planks[i],cave);
 });
 if(cave)for(const i of [1,7,12]){
  const p=k.planks[i];
  const m=mesh(({rail,drum})=>{
   for(const s of [-1,1])rail(iron,[p.x,p.h,p.z+s*146],[p.x,p.h+221,p.z+s*146],11);
   rail(iron,[p.x,p.h+220,p.z-152],[p.x,p.h+220,p.z+152],13);
   drum(brass,p.x,p.h+191,p.z+104,17,21,17);drum(gold,p.x,p.h+174,p.z+104,21,24,21);
  });
  shelters.push({m,p});
 }
 const berth=k.planks.at(-1);
 const vessel=mesh(api=>launch(api,true),berth.x+k.side*48,4,berth.z+229);
 vessel.rotation.y=Math.PI*.5*k.side;
 return ()=>{
  const elevated=!['shoulder','fps'].includes(window.__BF3.meta.camMode);
  vessel.visible=!elevated||Math.abs(g.p.x-berth.x)>300;
  for(const {m,p} of shelters){
   const eye=g.eye;
   const inside=eye&&Math.abs(eye.x-p.x)<120&&Math.abs(eye.z-p.z)>92;
   m.visible=elevated?Math.abs(g.p.x-p.x)>550:!inside;
  }
 };
}
export function syncPilotage(scene,g,dt){
 const k=!g?.voyage&&(g?.shore?.lamp||g?.thunder?.landing);
 if(active&&(active.k!==k||active.art.root.parent!==scene)){active.art.dispose();active=null}
 if(!k||g.zone!==5||g.hub||g.side||g.trial||g.arena||g.bossRush)return;
 if(!active){
  const art=district(scene,'Storm Coast · The pilot’s chart');
  active={k,art,tick:(g.shore?.lamp?signal:arrival)(art,g,k)};
 }
 active.tick(dt,!!window.__BF3?.meta?.reduceMotion);
}
