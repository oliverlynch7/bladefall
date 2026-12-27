import {district,clamp} from './chapter-art.js?v=2465';
const slate='#47435c',steel='#817990',black='#211f33',rib='#9a8891',brass='#bf8440',gold='#ffcc65',red='#b12738',flame='#ff6145',violet='#9b6dce',blue='#22516f',aqua='#72e9ee';
let active;
function build({mesh,person},g,k){
 const C=window.BFColumn;
 function flag({rail,box,gem},x,y,z,c,r){
  rail(brass,[x,y,z],[x,y+241,z],5);
  gem(gold,x,y+246,z,17,38,17);
  rail(gold,[x-42,y+227,z],[x+42,y+227,z],4);
  box(c,x,y+170,z,76,116,5);
  for(const s of [-1,1]){
   box(brass,x+s*34,y+170,z,5,116,8);
   box(c,x+s*23,y+109,z,27,40,5,0,0,-s*.23);
   gem(r,x,y+172,z+s*4,39,70,6);
   gem(c,x,y+172,z+s*7,17,40,3);
  }
 }
 const stone=mesh(a=>{
  const {box,rail,gem,drum}=a;
  for(const {x,z,w,d} of k.roads){
   box(black,x,222,z,w-6,82,d-10);
   box(slate,x,270,z,w,20,d);
   for(let j=0;j<d/50;j++)box(steel,x,280,z-d/2+18+j*49,w-24,1.5,3);
   for(const s of [-1,1]){
    const xx=x+s*(w/2-9);
    box(brass,xx,280,z,8,3,d-16);
    box(rib,xx,266,z,26,24,d-20);
    box(black,xx,12,z,97,470,180);
    box(steel,xx,198,z,141,36,209);
    for(const side of [-1,1]){
     const zz=z+side*(d/2-47);
     box(slate,xx,292,zz,40,64,46);box(steel,xx,330,zz,49,17,56);
     gem(flame,xx,357,zz,19,48,21);
    }
   }
  }
  // A continuous pale inset points home between the offset barricades.
  for(let j=0;j<33;j++)for(const s of [-1,1]){
   rail('#c6babc',[59+s*11,284,-5870-j*55],[59,284,-5857-j*55],2.4);
  }
  for(const [x,z,w,d] of C.covers){
   box(slate,x,319,z,w,78,d);
   for(let i=0;i<3;i++)box(steel,x,293+i*26,z,w+2,4,d+2);
   for(const s of [-1,1])box(brass,x+s*w*.32,319,z,9,78,d+5);
   box(rib,x,355,z,w+7,10,d+6);
  }
  for(const [x,z] of C.banners.slice(2))flag(a,x,360,z,red,gold);
  // Outer roads run below the playable causeway.
  for(const s of [-1,1]){
   box(black,s*822,117,-6740,432,80,3210);
   for(const x of [641,1000])box(steel,s*x,158,-6740,23,34,3200);
   for(let j=0;j<6;j++){
    const x=s*(1140+(j%2)*200),z=-5640-j*471;
    drum(slate,x,142,z,316,953,316);drum(black,x,612,z,384,56,384);
    for(let r=0;r<8;r++){
     const t=r*Math.PI/4;
     box(steel,x+149*Math.cos(t),658,z+149*Math.sin(t),66,69,66,0,-t,0);
     box(brass,x+154*Math.cos(t),425,z+154*Math.sin(t),14,105,14);
    }
    gem(red,x,687,z,303,390,303);gem(flame,x,895,z,31,86,31);
   }
   box(black,s*362,551,-7913,343,1170,236);
   for(let i=0;i<5;i++){
    box(slate,s*345,661+i*112,-7782,263,47,58);
    box(violet,s*334,655+i*112,-7750,29,31,8);
   }
   flag(a,s*262,350,-7766,red,gold);
  }
  box(slate,0,694,-7900,480,222,211);
  for(let i=0;i<6;i++)box(black,0,316+i*50,-7944,430,50,65);
  drum(black,-186,313,-7310,157,71,157);drum(brass,-186,350,-7310,169,19,169);
 });
 const standard=[red,blue].map(c=>mesh(a=>{
  for(const [x,z] of C.banners.slice(0,2))flag(a,x,277,z,c,c===red?gold:aqua);
  for(const z of [-5930,-6070,-6210])a.box(c,0,282,z,97,1.7,139);
 }));
 const signal=mesh(({box,drum,rail,gem})=>{
  drum(steel,0,170,0,31,350,31);
  for(const s of [-1,1]){
   rail(gold,[s*62,231,0],[0,366,0],6);
   box(red,s*58,156,0,67,155,6);box(gold,s*58,231,0,84,8,9);
   gem(gold,s*58,171,4,38,59,6);
  }
  gem(flame,0,381,0,89,153,89);gem(gold,0,450,0,30,84,30);
 },-186,359,-7310);
 const gate=mesh(({box,gem})=>{
  for(let i=-6;i<=6;i++){
   box(black,i*42,168,0,17,354,25);gem(brass,i*42,16,0,32,66,37);
  }
  for(let i=0;i<3;i++)box(steel,0,81+i*112,0,588,23,33);
 },0,280,-7540);
 // Merge the distant ranks by moveable layer: three draws per column.
 const fronts=[-1,1].map(s=>{
  const parts=[0,1,-1].map(leg=>mesh(({box,gem,rail})=>{
   for(let i=-1;i<=1;i++)for(let j=0;j<12;j++){
    const x=78*i,z=(j-5.5)*94;
    if(leg){
     box(black,x+leg*9,16,z,13,32,15);box(steel,x+leg*9,5,z+5,15,11,21);
    }else{
     gem(slate,x,47,z,51,59,35);box(red,x,44,z-14,34,52,6);
     gem(steel,x,76,z,34,35,30);gem(red,x,91,z-7,12,26,30);box(flame,x,76,z+15,16,3,4);
     rail(brass,[x+21,21,z-7],[x+21,113,z+10],2.4);
     gem(rib,x+21,121,z+11,10,28,10);gem(red,x-15,42,z+19,41,59,12);
    }
   }
  },s*823,158,-6760));
  return (t,turn)=>{
   for(let j=0;j<3;j++){
    const m=parts[j];m.rotation.y=turn*Math.PI;
    m.position.z=-7980+t*149;
    m.position.y=158+(j?0:Math.sin(t*14)*2);
    if(j)m.position.z+=(j===1?1:-1)*Math.sin(t*7)*10;
   }
  };
 });
 return dt=>{
  const q=C.quiet(g),out=k.out||0;
  stone.visible=true;signal.rotation.x=clamp(out/.84)*1.48;gate.position.y=280+clamp(out/.8)*464;
  standard[0].visible=!q;standard[1].visible=!!q;
  fronts.forEach((f,i)=>f((k.time+i*4.7+(out?Math.min(2,out):0))%17,clamp(out*1.5)));
  if(k.crew&&C.reached(g))for(const j of [0,1]){
   person('flank'+j,j?'grace':'hugh',{x:406,y:280,z:-6980-j*60,yaw:1.56},dt,{work:.84,expression:'h'},{cloth:blue,hat:'hood',coat:'robe',prop:j?'staff':'sword'});
  }
 };
}
export function syncCommandRoad(scene,g,dt){
 const k=g?.zone===7&&g?.area===0&&!g.hub&&!g.side&&g.castleGates?.column;
 if(active&&(active.k!==k||active.art.root.parent!==scene)){active.art.dispose();active=null}
 if(!k||g.p.z> -3450)return;
 if(!active){
  const art=district(scene,'Duskmoor · The signal guard');
  active={k,art,tick:build(art,g,k)};
 }
 active.tick(dt);
}
