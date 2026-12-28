import {streets} from './city-life.js?v=2487';
// Bellbridge's outer wards. Surface patches follow the exact play-space leases
// from bellbridge.js, so locked roads and slopes remain visually continuous.
import * as T from './three.module.js';
const {sin,cos,PI,hypot}=Math;
const hash=(i,j=0)=>{const v=sin(i*341.17+j*67.9)*29843.23;return v-Math.floor(v)};
const cream='#ffe5b1',wood='#693c28',iron='#3c3842',gold='#edb95c',lime='#eacb9c',slate='#355577',brick='#a9402d';
function streetSurface(root,owned,city){
 // One atlas for all the contiguous streets. Its markings are baked into
 // the paving rather than hovering just above it.
 const canvas=document.createElement('canvas'),low=window.__BF_META?.().quality==='low';
 const span=5200,dy=4440,res=low?2048:4096;
 canvas.width=res;canvas.height=Math.round(res*dy/span);
 const c=canvas.getContext('2d',{alpha:false});
 c.scale(res/span,canvas.height/dy);c.translate(3520,1920);
 function tile(name){
  const b=document.createElement('canvas');b.width=512;b.height=512;
  const t=b.getContext('2d'),stone=name==='stone';
  t.fillStyle=stone?'#8c7d6b':'#83944d';t.fillRect(0,0,512,512);
  if(stone)for(let j=0;j<32;j++)for(let i=-1;i<16;i++){
   const x=i*32+j%2*16,y=j*16;
   t.fillStyle=['#bda57f','#cbb491','#af9879','#bba887','#b39e80'][Math.floor(hash((i+16)%16,j)*5)];
   t.beginPath();t.roundRect(x,y,31,15,1.8);t.fill();
   t.fillStyle='#ffedbb54';t.fillRect(x+1,y,29,1.2);
  }
  for(let j=0;j<13000;j++){
   t.fillStyle=j%2?(stone?'#77584429':'#4457323f'):(stone?'#fff7cb2f':'#e6e67642');
   t.fillRect(hash(j,4)*512,hash(j,3)*512,1+hash(j,2)*6,1+hash(j,6)*3);
  }
  return c.createPattern(b,'repeat');
 }
 const rock=tile('stone'),grass=tile('meadow');
 c.fillStyle=grass;c.fillRect(-3520,-1920,span,dy);
 for(const a of city.parcels){
  if(['lane','grade','heights'].includes(a.kind)){
   c.fillStyle=rock;c.fillRect(a.x-a.w/2,a.z-a.d/2,a.w,a.d);
   c.fillStyle=a.kind==='heights'?'#4054784f':'#f0bc8113';c.fillRect(a.x-a.w/2,a.z-a.d/2,a.w,a.d);
  }
 }
 function road(points,w,col){
  c.lineJoin=c.lineCap='round';
  c.beginPath();for(const [x,z]of points)c.lineTo(x,z);
  for(const [k,color]of [[w+16,'#554733'],[w+12,'#e3ce99'],[w,rock],[w-10,col],[w-17,rock],[w-17,'#e4b5722f']]){
   c.lineWidth=k;c.strokeStyle=color;c.stroke();
  }
 }
 road([[-3500,-304],[-2200,-304],[-1250,-304],[-897,-304]],192,'#286d91');
 road([[-2005,-304],[-2005,460],[-2005,1310],[-1870,1640],[-1870,2020],[-2920,2020]],166,'#8d4430');
 road([[1160,2520],[1160,1090],[1160,790],[921,727]],158,'#ab7133');
 road([[-2900,-302],[-2900,515],[-2920,1080],[-2670,1410],[-2650,2019]],96,'#935633');
 road([[-2890,471],[-2020,471],[-987,501]],103,'#725239');
 road([[-1702,-300],[-1702,-1265],[-929,-1265]],157,'#355882');
 road([[-1910,1904],[-730,1904],[1110,1970]],112,'#a47548');
 for(const a of city.blocks){
  c.save();c.translate(a.x,a.z);c.scale(a.w,a.d);
  const shade=c.createRadialGradient(0,0,.4,0,0,.87);
  shade.addColorStop(0,'#2e2117bf');shade.addColorStop(1,'#342c2100');
  c.fillStyle=shade;c.fillRect(-1,-1,2,2);c.restore();
 }
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 const geo=new T.BufferGeometry(),positions=[],uv=[],idx=[];
 for(const a of city.parcels){
  if(['market','court','courtBridge','bell','steps','quay','gangway'].includes(a.kind))continue;
  const n=positions.length/3;
  for(const j of [-1,1])for(const i of [-1,1]){
   const x=a.x+i*a.w/2,z=a.z+j*a.d/2;
   positions.push(x,window.BFBellbridge.height(z)+.8,z);uv.push((x+3520)/span,1-(z+1920)/dy);
  }
  idx.push(n,n+2,n+1,n+1,n+2,n+3);
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();
 const mat=new T.MeshLambertMaterial({map}),floor=new T.Mesh(geo,mat);floor.receiveShadow=true;floor.name='Bellbridge streets';root.add(floor);owned.push(map,mat,geo);
}
function range(root,owned){
 // Sawtooth snow line, narrow arêtes and a glacial saddle above the lift.
 const pos=[],col=[],faces=[],tint=new T.Color();
 const n=112;
 for(let j=0;j<=22;j++)for(let i=0;i<=n;i++){
  const x=i*91-7100+hash(i,j)*65,z=-1910-j*128-hash(j,i)*72;
  const crest=620+500*cos(x*.002)+740*Math.abs(sin(x*.003+2))*Math.abs(cos(x*.0016))+660*Math.pow(Math.max(0,cos((x+485)*.002)),4);
  const h=35+Math.max(0,Math.min((j-1)/10,1))*Math.max(400,crest)+j*(14+hash(i,j)*19);
  const gap=Math.min(1,Math.max(0,(Math.abs(x+463)-100)/410)),valley=Math.min(1,Math.abs(x)/280,Math.abs(x-500)/335);
  const y=h*(.36+.64*gap)*(.035+.965*valley);
  pos.push(x,y,z);tint.set(y>920+hash(i,4)*217?'#fff7e6':y>468?'#7789a0':y>270?'#566576':'#537653').multiplyScalar(.74+hash(i,j)*.42);
  col.push(tint.r,tint.g,tint.b);
  if(i<n&&j<22){const k=j*(n+1)+i;faces.push(k,k+1,k+n+1,k+1,k+n+2,k+n+1)}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(faces);g.computeVertexNormals();
 const mat=new T.MeshStandardMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide});
 const m=new T.Mesh(g,mat);m.name='Frostfell foothills';root.add(m);owned.push(g,mat);
 return m;
}
export function coastalCity(root,owned,city,kit,gates,label,at,planted,house){
 const {box,post,tower,part,lamp}=kit;
 streetSurface(root,owned,city);
 const mountains=range(root,owned);
 const neighbors=streets(root,owned,city,kit,label,at);
 const signs=[];
 const roadposts=[[-1090,-412,1],[-1650,-412,1],[-2290,-412,1],[-2930,-412,1],[-1910,365,2],[-1910,765,2],[-1910,1340,2],[-2074,2142,2],[1263,1310,0],[1263,1770,0],[1263,2150,0]];
 for(const [x,z,i]of roadposts){
  const c=[gold,'#0f65ab','#a42e30'][i];
  post(x,82,z,10,164,10,wood);
  box(x,153,z,19,6,19,gold);
  lamp(x,173,z,.9);
  const w=i===1?5:45,d=i===1?45:5;
  box(x,109,z,w,71,d,c);box(x,124,z,w+1,4,d+1,gold);
  for(const side of [-1,1])box(x+(i===1?0:13)*side,70,z+(i===1?13:0)*side,i===1?5:18,16,i===1?18:5,c);
 }
 const geo=new T.BufferGeometry(),vertices=[];
 for(const x of [-1,1])vertices.push(0,0,14,15*x,0,-4,15*x,0,-12,0,0,14,15*x,0,-12,0,0,4);
 geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
 const mat=new T.MeshBasicMaterial({color:'#ffe486',side:T.DoubleSide,transparent:true,opacity:.88,depthWrite:false});
 const marks=new T.InstancedMesh(geo,mat,10),aim=new T.Object3D();
 marks.frustumCulled=false;marks.name='Follow the road';root.add(marks);owned.push(geo,mat,marks);
 function guide(p){
  const g=window.__BF3.G;
  marks.visible=!!(g?.departure&&!g.transit&&g.hubArt?.city===city&&window.__BF3.meta.objectiveArrows!==false);
  if(!marks.visible)return;
  window.BFDepartures.target(g);
  const lead=g.cityGuide?.next;
  let from=p,n=0,at=89;
  for(let to=lead;to&&n<10;to=to.next){
   const dx=to.x-from.x,dz=to.z-from.z,d=hypot(dx,dz);
   for(;at<d&&n<10;at+=74){
    const x=from.x+dx*at/d,z=from.z+dz*at/d;
    aim.position.set(x,hill(z)+5,z);aim.rotation.set(z<-650&&z>-1010?.198:0,Math.atan2(dx,dz),0);
    aim.updateMatrix();marks.setMatrixAt(n++,aim.matrix);
   }
   at-=d;from=to;
  }
  marks.count=n;marks.instanceMatrix.needsUpdate=true;
 }
 const hill=z=>window.BFBellbridge.height(z);
 // Foundation planes stop at the tidal channel. All land approaches continue
 // visibly past the playable gate. Leave room at sea for the working vessels.
 for(const a of city.parcels){
  if(!['lane','heights','orchard','harvest','bridge'].includes(a.kind))continue;
  const h=hill(a.z)+121;
  box(a.x,h/2-123,a.z,a.w-.5,h,a.d-.5,a.kind==='bridge'?'#8a785e':'#71604e');
 }
 box(-5560,-104,-120,4110,190,8400,'#82944b');
 box(-2890,-127,3940,9300,230,2890,'#8ea64c');
 box(-1350,-105,-2530,4840,194,1230,'#6f8947');
 box(-3090,-97,1970,470,182,1090,'#93a654');
 box(-3200,-115,-1250,1000,204,1240,'#768d43');
 box(-2590,-120,2360,6820,203,260,'#799149');
 box(1350,-116,2350,250,200,599,'#7e9a46');
 for(let j=0;j<225;j++){
  const s=j%3,x=s===0?-3910-hash(j,25)*2020:s===1?-3750+hash(j,6)*5520:-3290+hash(j,12)*3400,
   z=s===0?-2090+hash(j,17)*5340:s===1?2770+hash(j,5)*1830:-2060-hash(j,17)*520;
  if(Math.abs(x+463)<336||Math.abs(x)<270||Math.abs(x-470)<190||Math.abs(x-1160)<173||Math.abs(z+304)<178||Math.abs(z-2020)<122)continue;
  const h=115+hash(j,13)*295;
  if(j%4===1){
   box(x,h*.29-50,z,165,h*.68,178,['#d4b179','#a89979','#dcd0a6'][j%3]);
   part('flag',x,h*.63-30,z,284,h*.34,285,j%3?brick:slate,0,.785);
  }else{
   post(x,h*.18-32,z,19,h*.55,19,wood);
   for(let k=0;k<3;k++)part('tip',x,h*(.4+k*.17)-28,z,h*(.68-k*.11),h*.61,h*(.68-k*.11),['#27624d','#467852','#638544'][k]);
  }
 }
 for(const [x,z]of [[-3200,-105],[-2850,395],[-2240,413],[-1502,606],[-1580,1360],[-1590,1680],[-955,1880],[875,2180],[1330,2160],[-1590,-1400]])planted.push({x,y:hill(z),z,h:207,variant:1});
 for(let i=0;i<city.blocks.length;i++){
  const a=city.blocks[i],{x,y,z,w,h,d}=a;
  const roof=[slate,brick,'#87523e','#ab572e','#37696c'][i%5];
  if(a.deck){
   box(x,a.deck/2-5,z,w,a.deck-10,d,wood);
   box(x,a.deck-5,z,w+8,10,d+8,'#ba8955');
   for(const side of [-1,1]){
    for(const u of [-1,0,1])box(x+u*w*.45,a.deck/2,z+side*d*.5,9,a.deck,12,iron);
    box(x,a.deck-15,z+side*d*.5,w,10,10,gold);
   }
  }else house(x,y,z,w,h,d,roof,a.style==='barn'?'#bc774b':i%3?'#f1d59d':'#deb180');
  const face=z<-400||z>1200&&z<1700?1:-1,front=z+face*(d*.5+6);
  box(x,y+36,front,39,71,7,wood);
  for(const s of [-1,1])box(x+s*21,y+35,front+face*3,6,73,8,iron);
  post(x,y+71,front+face*4,48,11,48,wood,PI/2);
  for(let j=-3;j<=3;j++)box(x+j*12,y+91,front+face*12,11.9,6,39,j%2?'#f9c879':roof,face*.29);
  box(x,y+4,front+face*9,62,9,24,'#d7bd94');
  box(x+11,y+34,front+face*5,4,5,4,gold);
 }
 for(const {x,z,h}of city.cargo){
  box(x,h/2,z,82,h,73,wood);
  for(const side of [-1,1])box(x+side*21,h/2,z,9,h+2,74,gold);
 }
 const vault=[];
 for(let j=0;j<5;j++){
  const v=920+71*j;
  for(const side of [-1,1]){
   post(-2855+side*155,64,v,19,128,19,'#695052');lamp(-2855+side*146,86,v,.65);
  }
  const geo=new T.BoxGeometry(338,19,71),mat=new T.MeshLambertMaterial({color:'#615765'});
  const m=new T.Mesh(geo,mat);m.position.set(-2855,126,v);vault.push(m);root.add(m);owned.push(geo,mat);
 }
 box(-2971,29,1080,55,58,93,wood);post(-2970,67,1080,22,22,22,gold);
 for(const [x,y,z]of [[-2290,170,669],[-2971,66,1080]]){
  part('bell',x,y+29,z,41,47,41,gold);
  for(const s of [-1,1])post(x+s*32,y+31,z,9,62,9,wood);
  box(x,y+63,z,85,9,12,wood);
 }
 at(-2855,871,PI,()=>signs.push(label('West vault',0,134,0,154)));
 // Arcades under the long river bridges and stone capstones.
 for(const x of [-2005,1163])for(const side of [-1,1]){
  const xx=x+side*(x>0?227:195);
  for(let j=0;j<3;j++){
   const z=950+j*120;
   post(xx,-54,z-60,32,117,32,'#887b71');
   for(let a=0;a<=10;a++)box(xx,-68+sin(a*PI/10)*54,z+cos(a*PI/10)*55,17,24,19,a%2?'#c5ae87':'#d2b687',a*PI/10);
  }
 }
 for(const [x,z]of [[-2140,858],[-1850,858],[990,863],[1340,863],[-1901,1280],[1030,1280],[-2940,456],[-1840,420],[-1180,425],[-2170,1960],[-1610,1810]]){
  post(x,59,z,9,119,9,iron);post(x,10,z,18,19,18,wood);lamp(x,116,z,1.66);
 }
 for(const gate of gates.filter(g=>g.road)){
  const {x,z,zi,open}=gate,vertical=zi===0,color=[gold,'#126ca4','#a02b26'][zi];
  const local=(a,b)=>[x+(vertical?a:-b),z+(vertical?b:a)];
  const wall=(a,b,y,w,d,h,c)=>{const [u,v]=local(a,b);box(u,y,v,vertical?w:d,h,vertical?d:w,c)};
  for(const s of [-1,1]){
   const [u,v]=local(s*156,0);tower(u,0,v,55,267,zi===2?'#652a37':slate);
   wall(s*151,-55,138,51,7,145,color);
   for(const k of [-1,1])wall(s*151+k*21,-60,138,4,5,147,gold);
   wall(s*152,-61,120,21,6,21,cream);
   for(let n=0;n<6;n++)wall(s*(108-n*8),0,127+n*9,17,49,34,stoneColor(n));
  }
  wall(0,0,197,274,54,52,wood);wall(0,0,228,303,71,14,slate);
  if(!open)for(let n=-7;n<=7;n++)wall(n*14,0,77,11,16,155,iron);
  at(x,z,vertical?PI:PI/2,()=>signs.push(label(gate.name,0,195,32,223,open?'#ffe49c':'#cbb9b4')));
  // The road continues into the background beyond the change of scene.
  for(let j=0;j<16;j++){
   const a=j<3?0:sin((j-3)*.21)*j*28;
   wall(a,190+j*126,-6.5,194,141,5,j%2?'#b39469':'#c4a879');
   if(j%2===0)for(const sign of [-1,1]){const [u,v]=local(a+sign*120,190+j*126);post(u,12,v,13,45,13,wood)}
  }
 }
 function stoneColor(i){return i%2?'#d6bea1':'#e4c796'}
 return (t,p)=>{
  for(const cap of vault)cap.visible=hypot(p.x+2855,p.z-1060)>457;
  neighbors(t,p);guide(p);
  mountains.visible=!window.__BF3.G?.transit;
  for(const sign of signs){
   const d=hypot(p.x-sign.position.x,p.z-sign.position.z);
   sign.material.opacity=Math.max(0,Math.min(1,(d-60)/86,(1510-d)/335));sign.visible=sign.material.opacity>.01;
  }
 };
}
