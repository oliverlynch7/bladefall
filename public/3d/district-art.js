import * as T from './three.module.js';
import {claimBox} from './surface-regions.js?v=2426';
// Timber/stone, trim, foliage, fabric, flowers and edge light.
const swatches={
 haven:'6a382e e2a955 4d923e 197d83 ff8b53 fff299',woods:'3e2e34 8c6950 217467 306e51 c99ef8 dbff7b',
 meadow:'6a4930 c88341 71973b 902f34 ffd267 fff2a2',canyon:'834332 d38c52 788446 1b9398 f57d46 ffd48a',
 ruins:'444053 b59979 657443 973341 ce794b ffa25a',crypt:'343144 6d838a 33635d 243856 71d9ae 90fff1',
 ice:'385477 83b1cb 428688 21619c e6faff 89edff',lava:'392936 9f6047 60313d 983324 ff8228 ffc252',
 coast:'553e36 b78654 448065 22699a f9faf1 76edea',sun:'a0643c f4c371 659447 1b8193 f397a6 fff4b8',
 castle:'382c52 997b74 4b4766 77274f b892ed e3b1ff',void:'2c2345 8265b5 564284 593575 c688ff a9f4ff'
};
const flags=['#82b747','#e99744','#be5360','#65cfee','#e04424','#1aa495','#ecc358','#9659cb'];
const artPath=(x,y,z)=>new T.Vector3(x,y,z);
export function buildDistrict(root,g,w,route,key,sky,seed){
 const group=new T.Group();group.name='District • '+key;root.add(group);
 // The finale deliberately removes the ground under the cast.
 if(w.finalStage==='void'||w.finalStage==='restored')return {rooms:1,instances:0,tick(){},dispose(){}};
 let tideTick=null;
// The ship and its hazards use metres in a scaled group. Keep the real
 // obstacle transform, and advect only the surface pattern with the voyage.
 if(g.voyage)root.traverse(o=>{
  if(o.geometry?.type!=='PlaneGeometry'||o.geometry.parameters.width!==400)return;
  const mat=o.material,flow={value:0},seconds={value:0};
  mat.onBeforeCompile=s=>{
   s.uniforms.flow=flow;s.uniforms.seconds=seconds;
   s.vertexShader='varying vec2 tide;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n tide=position.xy;');
   s.fragmentShader='varying vec2 tide;uniform float flow,seconds;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
    vec2 q=tide+vec2(0.,flow);
    float t=seconds;
    q.y+=1.55*sin(q.x*.17+t*.28)+.84*cos(q.y*.38+q.x*.25-t*.17)+.28*sin(q.x*1.36+q.y*.24);
    float roll=sin(.45*q.y+.45*sin(.77*q.x+t*.28)+t*.41);
    float bank=sin(dot(q,vec2(.165,.29))+sin(q.x*.2)+t*.51);
    float v=sin(dot(q,vec2(.32,2.3))+sin(.74*q.x+.4*t)*1.7+t*.47);
    float w=sin(q.y*4.7+sin(q.x*2.7+t*.5)+q.x*.52-t*.63);
    float crest=smoothstep(1.25,1.86,v+w)*smoothstep(-.3,.9,roll);
    outgoingLight=mix(vec3(.009,.087,.155),vec3(.015,.325,.338),.46+.13*roll+.18*bank);
    outgoingLight+=vec3(.22,.48,.51)*crest+vec3(.005,.019,.03)*v;
    #include <opaque_fragment>`);
  };
  mat.needsUpdate=true;
  tideTick=t=>{flow.value=g.voyage?.distance||0;seconds.value=t}
 })

 const low=window.__BF_META?.().quality==='low',rnd=()=>((seed=seed*16807%2147483647)/2147483647);
 let [dark,trim,green,cloth,bloom,fire]=swatches[key].split(' ').map(c=>'#'+c);
 if(w.trialLook){cloth=w.trialLook.cloth;trim=w.trialLook.trim;fire=w.trialLook.accent}
 if(w.escape){cloth=['#85332f','#194751','#87351f'][w.floor-1];fire=['#ffbd57','#8cffff','#ffa034'][w.floor-1]}
 const plants=['woods','meadow','haven','coast','sun','canyon','ruins'].includes(key);
 const materials=[new T.MeshStandardMaterial({roughness:.84,flatShading:true}),new T.MeshBasicMaterial(),new T.MeshLambertMaterial({flatShading:true})];
 const geo={beam:new T.BoxGeometry(),crag:new T.DodecahedronGeometry(1,0),tile:new T.CylinderGeometry(.51,.53,1,8),spire:new T.ConeGeometry(.56,1,7),gem:new T.OctahedronGeometry(1),leaf:new T.IcosahedronGeometry(1,0)};
 const batches=new Map(),tmp=new T.Object3D(),aim=new T.Vector3(),up=new T.Vector3(0,1,0);
 // Only cut tall foreground dressing. Collision and distant silhouettes are retained.
 materials[0].onBeforeCompile=s=>{
  s.uniforms.focusDistrict={value:aim};
  s.vertexShader='varying vec3 vistaWorld;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n vistaWorld=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;');
  s.fragmentShader='varying vec3 vistaWorld;uniform vec3 focusDistrict;\n'+s.fragmentShader.replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
   vec3 f=focusDistrict-cameraPosition,p=vistaWorld-cameraPosition;
   float u=dot(p,f)/max(1.,dot(f,f));
   if(u<.94&&length(p-f*u)<mix(110.,36.,clamp(u,0.,1.)))discard;`);
 };
 function put(k,c,x,y,z,a,b,d,rot=0,m=0,board=null){
  if(!Number.isFinite(x+y+z+a+b+d)||Math.min(a,b,d)<=0)return;
  tmp.position.set(x,y,z);tmp.scale.set(a,b,d);
  if(rot.isQuaternion)tmp.quaternion.copy(rot);else if(Array.isArray(rot))tmp.rotation.set(...rot);else tmp.rotation.set(0,rot,0);
  tmp.updateMatrix();
  // Sloped boards keep the horizontal footprint used by collision, including their trim.
  if(board?.deckPitch){
   const m=tmp.matrix.elements;
   if(board.across)m[1]=a*board.deckPitch;else m[9]=d*board.deckPitch;
   m[13]+=board.deckPitch*(board.across?x-board.x:z-board.z);
  }
  const id=k+'/'+m+'/'+Math.floor((z+550)/1750);
  if(!batches.has(id))batches.set(id,{k,m,items:[]});
  batches.get(id).items.push([tmp.matrix.clone(),new T.Color(c)])
 }
 function rod(a,b,r,c,m=0){
  const dv=b.clone().sub(a),mid=a.clone().lerp(b,.5);
  put('beam',c,mid.x,mid.y,mid.z,r,dv.length(),r,new T.Quaternion().setFromUnitVectors(up,dv.normalize()),m)
 }
 const solids=[],stone=(...a)=>put('crag',...a);
 function box(color,x,y,z,w,h,d,rot=0,m=0){
  if(rot)return put('beam',color,x,y,z,w,h,d,rot,m);
  claimBox(solids,x,y,z,w,h,d,(...part)=>put('beam',color,...part,0,m));
 }
 const glow=[];
 function lamp(x,y,z,color=fire){
  put('tile',dark,x,y+8,z,17,4,17);put('tile',trim,x,y-9,z,16,4,16);
  box(color,x,y,z,10,15,10,0,1);put('spire',trim,x,y+14,z,18,10,18);glow.push(x,y,z)
 }
 function cluster(x,y,z,s=1){
  if(plants){
   for(let j=0;j<6;j++){
    const a=j*2.4,r=s*(6+rnd()*8),dx=Math.cos(a),dz=Math.sin(a);
    put('leaf',j%3?green:'#88a74b',x+r*dx,y+r*.65,z+r*dz,r*.6,r*1.35,r*.64,[dz*.8,a,dx*.8],2);
    if(j%2===0)put('leaf',j===2?bloom:'#ffe19b',x+r*1.5*dx,y+r*1.78,z+r*1.5*dz,r*.39,r*.38,r*.4,a,2)
   }
  }else{
   // Preserve the random sequence when a verge crosses the spawn lane.
   const angle=rnd()*4,start=g.startPos;
   if(start&&Math.abs(x-start.x)<82&&Math.abs(z-start.z)<235)return;
   stone(dark,x,y+4,z,19*s,11*s,19*s,angle);
   for(let j=-1;j<=1;j++)put('gem',j===0?fire:trim,x+10*j*s,y+12*s,z,6*s,(j?15:26)*s,6*s,[j*.3,0,j*-.35],j?0:1)
  }
 }
 function tree(x,y,z,h){
  put('tile',dark,x,y+h*.36,z,h*.14,h*.74,h*.14);
  if(key==='ice'||key==='woods'){
   for(let j=0;j<4;j++){
    const a=h*(.66-.098*j),v=y+h*(.41+j*.185);
    put('spire',j%2?green:'#184545',x,v,z,a,h*.54,a,j);
    if(key==='ice')put('spire','#e5f9ff',x,v+h*.07,z,a*.81,h*.43,a*.81,j)
   }
  }else for(let j=0;j<9;j++){
   const a=j*2.4,s=h*(.22+rnd()*.12);
   const X=x+Math.sin(a)*h*.19,Z=z+Math.cos(a)*h*.19,Y=y+h*(.65+j*.035);
   if(j<4)rod(artPath(x,y+h*.29,z),artPath(X,Y,Z),h*.06,dark);
   stone(j<3?green:j<6?'#91aa44':key==='sun'?'#f3a18a':'#d7ad36',X,Y,Z,s,s*.83,s,a)
  }
 }
 function pennant(x,y,z,c,h=106){
  put('tile',dark,x,y+h*.5,z,6,h,6);put('spire',trim,x,y+h+6,z,12,18,12);
  box(trim,x,y+h-5,z,52,4,5);
  for(let j=-2;j<=2;j++){
   const len=52-6*Math.abs(j);
   box(Math.abs(j)===2?trim:c,x+j*8,y+h-7-len*.5,z,8,len,2.4)
  }
  box('#ffe0a0',x,y+h-26,z+1.6,13,13,1.5,[0,0,.785]);
  box(c,x,y+h-26,z+3,7,7,1.5,[0,0,.785])
 }
 // Each material family has a different silhouette at its route junctions.
 function landmark(x,y,z,index){
  const v=index%3;
  if(key==='woods'||key==='meadow'){
   for(let j=0;j<4;j++)stone(j%2?green:dark,x+Math.sin(j*7)*18,y+8,z+Math.cos(j*7)*16,19,13,15,j);
   put('tile',dark,x,y+37,z,23,76,23);box(trim,x,y+66,z,61,7,8);
   for(const s of [-1,1]){put('spire',v?cloth:bloom,x+s*22,y+80,z,27,24,27);lamp(x+s*22,y+51,z)}
  }else if(key==='ice'||key==='void'||key==='crypt'){
   for(let j=-1;j<=1;j++){
    const h=j?50+10*v:105;
    put('gem',j?trim:bloom,x+j*20,y+h*.43,z,14,h*.66,14,[.15,j,j*-.33]);
    put('gem',fire,x+j*20,y+h*.46,z+12,3,h*.32,3,[.15,j,j*-.33],1)
   }
   put('tile',dark,x,y+6,z,65,12,65);glow.push(x,y+48,z)
  }else if(key==='lava'){
   put('tile',dark,x,y+32,z,46,64,46);for(const k of [7,40,60])put('tile',trim,x,y+k,z,54,6,54);
   for(let j=-2;j<=2;j++)put('gem',j%2?bloom:fire,x+j*6,y+72,z,7,18+8*Math.cos(j),8,[0,0,-j*.16],1);
   glow.push(x,y+77,z)
  }else if(key==='canyon'){
   for(let j=0;j<5;j++)stone(j%2?'#bd693d':trim,x+Math.sin(j)*4,y+j*14+7,z,37-4*j,14,28-3*j,.9*j);
   lamp(x,y+80,z)
  }else if(key==='coast'){
   for(const s of [-1,1]){put('tile',dark,x+s*15,y+28,z,14,56,14);put('tile',trim,x+s*15,y+44,z,17,9,17)}
   box(dark,x,y+55,z,64,7,12);lamp(x,y+66,z);
   put('tile',cloth,x,y+20,z+15,32,37,32,0);
   for(const h of [8,32])put('tile',dark,x,y+h,z+15,34,4,34)
  }else{
   const h=65+v*14;
   for(const [a,b,d,c] of [[6,12,48,dark],[h*.5,h,25,key==='sun'?'#f7e1b6':dark],[h,10,42,trim],[h+8,7,32,dark]])put('tile',c,x,y+a,z,d,b,d,.38);
   lamp(x,y+h+20,z);
   if(index%2===0)pennant(x+26,y,z-12,cloth,h+52)
  }
 }
 // Seat the deck just inside its collision footprint. The steps overlap by
 // one unit, leaving a continuous surface after this quarter-unit inset.
 const deckColor=key==='ice'?'#8caac5':key==='sun'?'#e3c39c':key==='lava'?'#58454a':key==='castle'?'#70678b':['crypt','void'].includes(key)?'#615b75':'#9c6c48';
 for(const [i,o] of (route?.steps||[]).entries()){
  const {x,z,w:W,d:D,h,across}=o;
  const plank=o.deckPitch?(c,x,y,z,w,h,d,angle,m)=>put('beam',c,x,y,z,w,h,d,angle,m,o):box;
  const top=h+.25;
  plank(i%2?deckColor:new T.Color(deckColor).multiplyScalar(.86),x,top-6.5,z,W-.5,13,D-.5,0,2);
  if(['coast','woods','meadow','canyon'].includes(key)){
   // Board joints sit on the mesh, not on a second floating plane.
   for(let n=1;n<Math.ceil((across?W:D)/17);n++){
    const offset=(across?-W:-D)/2+n*17;
    plank(dark,x+(across?offset:0),top+.28,z+(across?0:offset),across?1:W-12,.5,across?D-12:1,0,2)
   }
  }else if(i%3===0)plank(trim,x,top+.33,z,12,.56,12,.785,2);
  for(const side of [-1,1]){
   const X=x+(across?0:side*(W/2-6.5)),Z=z+(across?side*(D/2-6.5):0);
   plank(trim,X,top+.8,Z,across?W-2:8,1.6,across?8:D-2);
   if(i%4===1)plank('#92f6cc',X,top+2,Z,across?15:5,1,across?5:15,0,1);
   if(i%8===3){
    // The pier is braced to the underside, never across the walking lane.
    put('tile',dark,X,h-35,Z,10,66,10);
    rod(artPath(X,h-62,Z),artPath(x,h-9,z),7,dark);
    put('tile',trim,X,h-67,Z,13,7,13);
    box(dark,X,h-8,Z,17,19,17);lamp(X,h+12,Z)
   }
  }
 }
 // Paint inset way markers only on supported stone or ground. Never span gaps.
 const surfaces=[...(g.segments||[]).map(s=>({...s,h:0})),...g.obstacles.filter(o=>o.kind==='plat'&&!o.roadDeck&&!o.phase&&!o.moving)];
 function floor(x,z,y,tol=32){
  let best,delta=tol;
  for(const q of surfaces){
   if(Math.abs(q.h-y)>delta||Math.abs(q.x-x)>q.w*.5-5||Math.abs(q.z-z)>q.d*.5-5)continue;
   best=q.h;delta=Math.abs(q.h-y)
  }
  return best
 }
 for(const path of route?.paths||[]){
  if(path.link||!path.main&&!g.hub)continue;
  for(let i=1;i<path.points.length;i++){
   const [x,z,y]=path.points[i-1],[X,Z,Y]=path.points[i],dx=X-x,dz=Z-z;
   const n=Math.ceil(Math.hypot(dx,dz)/(g.hub?56:103)),a=Math.atan2(dx,dz);
   for(let j=0;j<n;j++){
    const t=(j+.5)/n,xx=x+dx*t,zz=z+dz*t,yy=floor(xx,zz,y+(Y-y)*t);
    if(yy==null)continue;
    if(g.hub){
     for(const side of [-1,1])box(trim,xx+side*32*Math.cos(a),2.2,zz-side*32*Math.sin(a),3,1,Math.hypot(dx,dz)/n*.91,a,2)
    }else{
     for(const side of [-1,1]){
      const ox=side*Math.cos(a)*6,oz=-side*Math.sin(a)*6;
      box(trim,xx+ox,yy+3.4,zz+oz,5,1.2,16,a-side*.86,2)
     }
    }
   }
  }
 }
 // The Waystation. Twin planted courts, a market colonnade, a training yard and eight banners.
 if(g.hub&&!g.sparringRoom){
  for(const o of route?.beds||[]){
   box(dark,o.x,17,o.z,o.w,34,o.d);
   box(trim,o.x,32,o.z,o.w+4,5,o.d+4);box(green,o.x,37,o.z,o.w-4,9,o.d-4);
   for(let j=-2;j<=2;j++)for(const s of [-1,1])cluster(o.x+j*23,39,o.z+s*24,.8);
   if(o.z<100)tree(o.x,39,o.z,153);else for(const s of [-1,1])lamp(o.x+s*47,62,o.z)
  }
  for(const gate of g.gates||[])if(!gate.side&&!gate.road&&!window.BFTransit?.routes[gate.zi]){
   const x=gate.x,z=gate.z;
   pennant(x-76,1+(gate.y||0),z-12,flags[gate.zi]||cloth,152);
   for(const s of [-1,1])cluster(x+s*69,2+(gate.y||0),z-16,.85)
  }
  if(g.riftHall){
   for(const n of g.hubNpcs.filter(n=>Math.abs(n.x)>200)){
    const c=flags[['briar','hollow','keep','frost','ember','storm','sunspire','duskmoor'].indexOf(n.id.slice(5))]||fire;
    for(const s of [-1,1]){
     put('gem',c,n.x,145,n.z+s*73,12,31,12,0,1);glow.push(n.x,145,n.z+s*73)
    }
   }
  }else{
   for(const s of [-1,1])for(const z of [-315,525]){
    if(g.hubArt?.city&&s<0)continue;
    const inset=z>0?403:300,A=artPath(s*inset,153,z),B=artPath(s*765,191,z);
    for(const x of [s*inset,s*765])put('tile',dark,x,(Math.abs(x)===inset?77:96),z,8,Math.abs(x)===inset?154:192,8);
    const point=t=>{const q=A.clone().lerp(B,t);q.y-=32*Math.sin(t*Math.PI);return q};
    for(let k=0;k<15;k++){
     rod(point(k/15),point((k+1)/15),2,dark);
     const q=point((k+.5)/15);put('spire',[cloth,'#dea13b','#d55148','#fff0bf'][k%4],q.x,q.y-16,z,26,33,3,[0,0,Math.PI])
    }
   }
   if(!g.hubArt?.city)for(const s of [-1,1])for(const z of [-310,590])tree(s*800,26,z,247)
  }
 }
 const anchors=(g.escape?.plan?.rooms||g.rooms||[]).filter(r=>Number.isFinite(r.x+r.z+r.w+r.d));
 const bounds=w.bounds;
 if(!anchors.length&&bounds&&!w.bonus&&!g.voyage){
  const {minX,maxX,minZ,maxZ}=bounds;
  anchors.push({x:(minX+maxX)/2,z:(minZ+maxZ)/2,w:maxX-minX,d:maxZ-minZ,y:g.startPos?.y||0})
 }
 const avoid=[...(g.storyObjects||[]),...(g.storyNpcs||[]),...(g.healpads||[]),...(g.chests||[]),...(g.plates||[]),...(g.keys||[]),...(g.doors||[]),...(g.gates||[]),g.portalPos,g.startPos].filter(Boolean);
 const clear=(x,z)=>!avoid.some(o=>Math.hypot(o.x-x,o.z-z)<100);
 // Populate each room's shoulders. The middle of the room stays open for combat.
 if(!g.hub&&!w.bonus&&!g.voyage||g.sparringRoom)for(const [i,r] of anchors.entries()){
  const h=r.y||0,extent=Math.max(1,Math.min(r.w,r.d));
  for(let j=0;j<(low?8:16);j++){
   const angle=(j+rnd()*.34)*2.4,xx=r.x+Math.cos(angle)*r.w*.445,zz=r.z+Math.sin(angle)*r.d*.445,y=floor(xx,zz,h);
   if(y==null||!clear(xx,zz))continue;
   if(j%5===0&&!w.escape)cluster(xx,y+1,zz,Math.min(1,extent/520));
   else stone(j%2?trim:dark,xx,y+1,zz,5+rnd()*10,2+rnd()*3,4+rnd()*7,angle,2)
  }
  for(const side of [-1,1]){
   // Leave clearance for the full pennant crossbar and the inset trial walls.
   const x=r.x+side*(r.w/2-(w.trial?46:26)),z=r.z+(i%2?1:-1)*(r.d/2-32),y=floor(x,z,h);
   if(y==null||!clear(x,z)||extent<200)continue;
   if(w.trial||w.delve||w.escape||w.arena||w.bossRush||w.endless||g.sparringRoom){
    if(side===1)pennant(x,y,z,cloth,101);else if(w.escape){put('tile',dark,x,y+39,z,24,78,24);lamp(x,y+84,z)}else landmark(x,y,z,i);
   }else if(i%2===0||side===-1)landmark(x,y,z,i);
   if(plants&&!w.escape)cluster(x-side*23,y,z+18)
  }
 }
 // Frame course checkpoints, never touch a moving or crumbling landing.
 if(w.bonus)for(const [i,r] of (w.course||[]).entries()){
  if(i%6||!Number.isFinite(r.x+r.z))continue;
  for(const s of [-1,1])pennant(r.x+105*s,(r.y??r.h??0)-40,r.z,i%12?cloth:trim,136)
 }
 // Horizon architecture beyond the bounds. Only the skyline varies with the biome.
 if(bounds&&!g.voyage&&!g.hubArt?.city){
  const {minX,maxX,minZ,maxZ}=bounds;
  const castle=['haven','castle','sun','ruins','crypt'].includes(key);
  for(let i=0;i<64;i++){
   const span=i%32<16?maxX-minX:maxZ-minZ;
   // Reserve a full bay for the widest tower trim, even around compact arenas.
   const bays=castle?Math.max(1,Math.min(16,Math.floor(span/180))):16;
   const jitter=rnd(),s=i<32?1:-1,h=170+rnd()*420;
   if(i%16>=bays)continue;
   const slack=Math.max(0,1-170*bays/span);
   const offset=castle ? .5+(jitter-.5)*Math.min(.43,slack) : jitter*.43;
   const t=(i%16+offset)/bays;
   const x=i%32<16?minX+t*(maxX-minX):(s>0?minX-205:maxX+205);
   const z=i%32<16?(s>0?minZ-235:maxZ+235):minZ+t*(maxZ-minZ);
   // Bellglass Run comes down through the southern skyline.
   if(g.iceRun&&key==='ice'&&z>maxZ&&Math.abs(x)<435)continue;
   const base=Math.max(0,...anchors.filter(r=>Math.hypot(r.x-x,r.z-z)<1400).map(r=>r.y||0))-86;
   if(castle){
    const v=i%3?dark:trim;
    box(v,x,base+h/2,z,154,h,154);
    for(const y of [h-8,h-57])box(trim,x,base+y,z,168,12,168);
    if(key!=='ruins')put('spire',cloth,x,base+h+80,z,210,180,210,.39);
    for(let j=-1;j<=1;j++)box(fire,x+j*31,base+h-35,z+78,10,21,3,0,1)
   }else if(key==='void'){
    put('gem',dark,x,base+h*.56,z,135,h*.6,135,[.1,rnd(),.25]);put('gem',bloom,x,base+h*.6,z+109,16,h*.4,12,[0,0,.25])
   }else if(['meadow','woods'].includes(key)){
    tree(x,base,z,h);tree(x+65,base,z-55,h*.78)
   }else{
    stone(dark,x,base-100,z,191,h*.82,181,t);
    if(key==='canyon')for(let k=0;k<4;k++)put('tile',k%2?trim:dark,x,base+k*h*.18,z,250-22*k,h*.21,230-20*k);
    if(key==='ice')put('spire','#d1f4ff',x,base+h*.69,z,248,h*.56,242);
    if(key==='lava')put('gem',bloom,x,base+h*.29,z+132,10,h*.3,16,[0,0,.15],1)
   }
  }
 }
// Insets on either side of a doorway stay visible even when its gate is down.
 // The jambs of trial chambers carry the colours of the class.
 for(const m of window.BFCrossroads.thresholds(g)){
  const {x,z,dx,dz}=m,rot=Math.atan2(dx,dz),c=m.neutral?trim:m.main?'#efbb62':'#67d3bf';
  for(const side of [-1,1]){
   box(c,x+side*dz*31,.69,z-side*dx*31,3,1,44,rot,2);
   if(!m.neutral)box(c,x+side*dz*7,1.1,z-side*dx*7,5,1.3,20,rot-side*.9,2)
  }
  if(!m.neutral){
   const a=x+dz*73,b=z-dx*73;
   box(dark,a,39,b,9,78,9);lamp(a,86,b,c);
   box(c,a,46,b,12,8,12);
  }else box(c,x,1,z,11,1,11,rot+.785,2)
 }
 // Point the player toward the first fork using a pair of verge landmarks.
 // Only use the margin of a broad existing walkable surface.
 const entrances=[],spots=[];
 if(route&&!g.hub)for(const path of route.paths){
  if(!path.main&&!path.link)continue;
  for(let j=1;j<path.points.length;j++){
   const [x,z,y]=path.points[j-1],[X,Z,Y]=path.points[j],len=Math.hypot(X-x,Z-z);
   const dx=(X-x)/len,dz=(Z-z)/len;
   if(len<55)continue;
   for(const s of [-1,1]){
    for(let d=30+rnd()*55;d<len;d+=47+rnd()*38){
     const inset=s*(74+46*rnd()),a=x+dx*d+inset*dz,b=z+dz*d-inset*dx;
     const h=floor(a,b,y+(Y-y)*d/len,17);
     if(h==null||!clear(a,b))continue;
     spots.push([a,b,h]);
     if(entrances.some(q=>Math.hypot(q[0]-a,q[1]-b)<410)||d>180)continue;
     if(path.link||j===1&&path.points[0][1]>-100){
      if(!path.link&&plants&&key!=='canyon'){
       cluster(a,h,b,1.2);
       if(key==='woods')for(let q=0;q<4;q++){
        const l=8+rnd()*12,v=a+25*rnd(),u=b+22*rnd();
        put('tile','#ffe7c2',v,h+l*.5,u,5,l,5);
        put('leaf',q%2?'#e47654':bloom,v,h+l,u,l*.58,l*.33,l*.58)
       }
      }else if(path.link){
       put('tile',dark,a,h+16,b,18,32,18);
       lamp(a,h+38,b,'#8ef7ce')
      }else cluster(a,h,b,1.12);
      entrances.push([a,b]);
     }
    }
   }
  }
 }
 // Soft bands of grass and flowers around paths. Cliff edges carry frost shards,
 // low basalt scree, or shards of coloured tile. One draw call for the whole field.
 const clock={value:0},used=[];
 if(!g.hub&&!w.bonus&&!g.voyage&&!w.escape&&!w.trial&&key!=='sun'&&!w.arena){
  const stalks=plants&&!w.arena,xyz=[],rgb=[],bend=[];
  for(const r of anchors){
   const h=r.y||0;
   const amount=Math.min(140,Math.ceil((r.w+r.d)/13));
   for(let i=0;i<amount;i++){
    const theta=rnd()*6.283,rho=.27+rnd()*.22;
    const x=r.x+Math.cos(theta)*r.w*rho,z=r.z+Math.sin(theta)*r.d*rho;
    const y=floor(x,z,h,16);
    if(y!=null&&clear(x,z))spots.push([x,z,y])
   }
  }
  const palette=({
   woods:['#387157','#5f953e','#87be66','#aaaf51'],meadow:['#6f892b','#91af37','#c4cc54','#799e47'],
   coast:['#619477','#a1b15f','#b3bb7f','#77994f'],ice:['#eefbff','#a7d8f5','#8ab4de','#bde6fe'],
   canyon:['#8d9331','#b38a38','#c49f40','#bbb158'],sun:['#699643','#b4bb48','#95b437','#508754']
  }[key]||[dark,trim,plants?green:dark,plants?'#a4ae43':trim]).map(v=>new T.Color(v));
  const tip=new T.Color(bloom);
  for(const [a,b,h] of spots){
   if(g.peaks&&window.BFSnowbound?.onDeck(a,b))continue;
   if(low&&rnd()<.65||xyz.length>225000)continue;
   if(route?.steps.some(o=>Math.abs(o.h-h)<22&&Math.abs(o.x-a)<o.w/2+25&&Math.abs(o.z-b)<o.d/2+25))continue;
   const scale=(.6+rnd()*.75)*(stalks?1:key==='ice'?.83:.44);
   const count=stalks?18:7;
   for(let i=0;i<count;i++){
    const theta=rnd()*6.283,r=rnd()*(stalks?27:19);
    const x=a+Math.cos(theta)*r,z=b+Math.sin(theta)*r,y=h+.32;
    const H=scale*(4+rnd()*14),W=(stalks?1.5:3)+rnd()*2;
    const dx=W*Math.sin(theta),dz=W*Math.cos(theta),lean=H*.45;
    xyz.push(x-dx,y,z-dz,x+dx,y,z+dz,x+lean*Math.cos(theta),y+H,z-lean*Math.sin(theta));
    const col=palette[Math.floor(rnd()*palette.length)],top=stalks&&rnd()<.038?tip:col;
    for(let j=0;j<2;j++)rgb.push(col.r*.47,col.g*.47,col.b*.47);
    rgb.push(top.r*1.2,top.g*1.2,top.b*1.2);bend.push(0,0,stalks?H:0)
   }
  }
  if(xyz.length){
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
   geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
   geo.setAttribute('sway',new T.Float32BufferAttribute(bend,1));
   const mat=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true});
   mat.onBeforeCompile=s=>{
    s.uniforms.gust=clock;
    s.vertexShader='uniform float gust;attribute float sway;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed.x+=sway*.22*sin(gust*1.6+position.z*.021+position.x*.011);')
   };
   group.add(new T.Mesh(geo,mat));used.push(geo,mat)
  }
 }

 let instances=0;
 for(const {k,m,items} of batches.values()){
  const batch=new T.InstancedMesh(geo[k],materials[m],items.length);
  items.forEach(([mat,color],i)=>{batch.setMatrixAt(i,mat);batch.setColorAt(i,color)});
  batch.castShadow=!low&&m===0;batch.receiveShadow=m!==1;
  batch.computeBoundingSphere();group.add(batch);instances+=items.length
 }
 if(glow.length){
  const c=document.createElement('canvas');c.width=c.height=48;
  const ctx=c.getContext('2d'),grad=ctx.createRadialGradient(24,24,0,24,24,24);
  grad.addColorStop(0,'#fff9');grad.addColorStop(.32,'#ffffff44');grad.addColorStop(1,'#fff0');ctx.fillStyle=grad;ctx.fillRect(0,0,48,48);
  const map=new T.CanvasTexture(c),m=new T.PointsMaterial({map,size:83,color:fire,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
  const b=new T.BufferGeometry();b.setAttribute('position',new T.Float32BufferAttribute(glow,3));group.add(new T.Points(b,m));used.push(map,m,b)
 }
 return {rooms:anchors.length,instances,tick(t,p){clock.value=t;tideTick?.(t);aim.set(p.x,p.y+32,p.z)},dispose(){for(const res of [...materials,...Object.values(geo),...used])res.dispose()}}
}
