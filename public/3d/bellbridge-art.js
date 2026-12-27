import {rigHarbor,finishMasonry} from './bellbridge-details.js?v=2457';
import {plantCity} from './bellbridge-gardens.js?v=2458';
// Bellbridge and the burning croft share timber, brass, banners and the city's bell silhouette.
import * as T from './three.module.js';
const tau=Math.PI*2,wood='#713e29',char='#42292b',gold='#efb153',slate='#375369',stone='#ada28b',cream='#ffe1ac',sea='#308483';
const rand=(x,z)=>{const n=Math.sin(x*12.99+z*71.28)*43214;return n-Math.floor(n)};
export function workshop(root,owned,focus=null){
 const batches=new Map(),stamp=new T.Object3D();
 const geometries={
  leaf:()=>new T.IcosahedronGeometry(.5,0),cube:()=>new T.BoxGeometry(),stone:()=>new T.DodecahedronGeometry(.5),
  bough:()=>new T.CylinderGeometry(.5,.5,1,7),
  post:()=>new T.CylinderGeometry(.5,.5,1,12),tip:()=>new T.ConeGeometry(.5,1,8),
  flare:()=>new T.CylinderGeometry(.3,.5,1,8),ring:()=>new T.TorusGeometry(.47,.03,6,32),
  bell:()=>new T.LatheGeometry([[.09,.5],[.26,.45],[.3,.38],[.33,.1],[.355,-.12],[.41,-.33],[.48,-.39],[.5,-.46],[.5,-.5],[.42,-.5],[.34,-.39],[.27,-.1],[.23,.26]].map(p=>new T.Vector2(...p)),32),
  flag:()=>new T.ConeGeometry(.5,1,4),
  cloth:()=>new T.PlaneGeometry(1,1,8,8)
 };
 function part(kind,x,y,z,w,h,d,color,rx=0,ry=0,rz=0,glow=false){
  const key=kind+Number(glow);
  if(!batches.has(key))batches.set(key,{kind,glow,items:[]});
  stamp.position.set(x,y,z);stamp.rotation.set(rx,ry,rz,'YXZ');stamp.scale.set(w,h,d);stamp.updateMatrix();
  batches.get(key).items.push([stamp.matrix.clone(),color]);
 }
 const box=(...a)=>part('cube',...a),post=(...a)=>part('post',...a);
 function finish(){
  for(const {kind,items,glow} of batches.values()){
   const geo=geometries[kind](),mat=glow?new T.MeshBasicMaterial():kind==='cube'||kind==='post'?new T.MeshLambertMaterial():new T.MeshStandardMaterial({roughness:.82,flatShading:true});
   if(focus&&(kind==='leaf'||kind==='flag'||kind==='bough')){
    // Cut a corridor through foreground foliage along the eye-to-hero line.
    // Change the scale of whole clusters so moving between views stays smooth.
    mat.onBeforeCompile=shader=>{
     shader.uniforms.cityFocus={value:focus};
     shader.vertexShader='uniform vec3 cityFocus;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vec3 point=(modelMatrix*instanceMatrix[3]).xyz;
      vec3 ray=cityFocus-cameraPosition;
      float t=dot(point-cameraPosition,ray)/max(dot(ray,ray),1.);
      float gap=length(point-cameraPosition-clamp(t,0.,1.)*ray);
      float r=length(instanceMatrix[0].xyz)*.53;
      float cover=(1.-smoothstep(38.+r,85.+r,gap))*smoothstep(57.,86.,point.y);
      transformed*=1.-cover*(1.-smoothstep(.78,.99,t));
     `);
    };
   }
   if(kind==='cloth'){
    const a=geo.attributes.position;
    for(let i=0;i<a.count;i++)a.setZ(i,(.25-a.getX(i)**2)*(.25-a.getY(i)**2)*3);
    geo.computeVertexNormals();mat.side=T.DoubleSide;
   }
   // Cull whole streets outside the view. Keep small shared details in one draw.
   const cells=new Map(),split=items.length>650;
   for(const item of items){
    const a=item[0].elements;
    const id=split?Math.floor(a[12]/800)*100+Math.floor(a[14]/800):0;
    if(!cells.has(id))cells.set(id,[]);
    cells.get(id).push(item);
   }
   const c=new T.Color();
   for(const cell of cells.values()){
    const m=new T.InstancedMesh(geo,mat,cell.length);
    cell.forEach(([matrix,col],i)=>{m.setMatrixAt(i,matrix);m.setColorAt(i,c.set(col))});
    m.castShadow=!glow&&(kind!=='leaf'||window.__BF_META?.().quality!=='low');
    m.receiveShadow=!glow;m.computeBoundingSphere();root.add(m);owned.push(m);
   }
   owned.push(geo,mat);
  }
 }
 function lamp(x,y,z,s=1){
  post(x,y,z,12*s,3*s,12*s,char);post(x,y+8*s,z,9*s,13*s,9*s,'#fff0a0',0,0,0,true);
  part('tip',x,y+18*s,z,16*s,9*s,16*s,wood);
  post(x,y+14*s,z,12*s,2.3*s,12*s,gold);post(x,y+23*s,z,3*s,5*s,3*s,gold);
  for(const a of [-1,1])for(const b of [-1,1])box(x+a*3.5*s,y+7*s,z+b*3.5*s,s,12*s,s,char);
 }
 function pennant(x,y,z,len,c){
  box(x,y,z,52,5,7,gold);
  box(x,y-len/2,z,43,len,3,c);
  for(const s of [-1,1]){
   box(x+s*18,y-len/2,z,2,len,4,gold);
   box(x+s*10,y-len+3,z,20,19,2,c,0,0,Math.PI/4);
  }
  box(x,y-len*.49,z,17,17,4,gold,0,0,Math.PI/4);
  box(x,y-len*.49,z,8,8,5,c,0,0,Math.PI/4);
 }
 function tower(x,y,z,r,h,roof=slate){
  post(x,y+h*.5,z,r*2,h,r*2,stone);
  for(const fy of [.08,.62,.91,1])post(x,y+h*fy,z,r*2.12,h*.04,r*2.12,'#e0c79f');
  for(let i=0;i<12;i++){
   const a=(i+.5)*tau/12;
   for(const j of [.38,.76])box(x+Math.sin(a)*r*.96,y+j*h,z+Math.cos(a)*r*.96,r*.19,h*.155,r*.12,char,0,a);
   box(x+Math.sin(a)*r*.995,y+.76*h,z+Math.cos(a)*r*.995,r*.1,h*.13,r*.066,'#ffe19c',0,a,0,true);
  }
  part('tip',x,y+h+r*.88,z,r*2.6,r*1.83,r*2.6,roof);
  part('tip',x,y+h+r*1.08,z,r*2.23,r*1.76,r*2.23,roof);
  post(x,y+h+2*r,z,5,r*.71,5,gold);box(x+r*.35,y+h+r*2.16,z,r*.7,r*.29,4,'#b54234');
 }
 function bell(x,y,z,k){
  const at=(q,a,b,r,h,color)=>part(q,x,y+a*k,z,b*k,h*k,r*k,color);
  at('bell',105,145,145,92,'#d0812e');
  at('post',144,86,86,8,gold);at('post',133,95,95,3,cream);
  at('post',89,111,111,5,'#f9b631');at('post',65,147,147,6,'#ffc551');
  at('post',59,123,123,5,'#6a3925');at('post',50,13,13,23,char);at('stone',39,28,28,25,gold);
  for(const s of [-1,1]){
   box(x+100*k*s,y+103*k,z,32*k,216*k,45*k,'#ece0c6');
   for(const h of [15,52,175,210])box(x+100*k*s,y+h*k,z,46*k,15*k,57*k,stone);
   box(x+65*k*s,y+178*k,z,14*k,93*k,25*k,wood,0,0,s*.84);
  }
  box(x,y+212*k,z,265*k,19*k,69*k,char);
  box(x,y+166*k,z,23*k,53*k,25*k,char);
  for(let i=0;i<3;i++){
   const w=(399-i*91)*k;
   part('tip',x,y+(269+i*44)*k,z,w,(109+i*26)*k,w,i===1?sea:slate,0,Math.PI/8);
   post(x,y+(221+i*42)*k,z,w*.88,5*k,w*.88,gold);
  }
  part('tip',x,y+455*k,z,37*k,90*k,37*k,gold);
 }
 return {box,part,post,pennant,lamp,finish,tower,bell};
}

export function installCityRoad(root,g){
 if(!root||!g||(!g.rescue&&!g.bruteArena)||g.hub||g.side||g.bossRush)return;
 const owned=[],art=new T.Group(),kit=workshop(art,owned);
 root.add(art);
 const {box,post,part,tower,pennant,bell,lamp}=kit;
 let tick;
 if(g.rescue){
  art.name='Briar · Thomas’s croft';
  // Batch each wall separately. Only the wall between the camera and the hero
  // drops to its sill, leaving the far wall, floor and exit in view.
  const walls=[],lintel=new T.Group();
  art.add(lintel);
  for(let i=0;i<18;i++)box(-1140,136.6,705+i*11.2,348,2,10.9,i%3===1?'#a5683d':'#935434');
  for(const s of [-1,1]){
   const z=800+s*101,wall=new T.Group(),side=workshop(wall,owned),{box}=side;
   walls.push(wall);art.add(wall);kit.box(-1140,141,z,354,10,9,wood);
   for(let i=0;i<18;i++){
    const x=-1305+i*19;
    if(i<7||i>10)box(x,193,z,18.7,114,9,i%3?'#9b573b':'#bc8150');
    else{
     box(x,152,z,18.7,32,8,wood);
     box(x,233,z,18.7,36,8,wood);
     box(x,192,z,3,48,4,char);
     box(x,192,z+s*4,19,47,2,'#ff9327',0,0,0,true);
    }
   }
   for(const y of [143,166,214,249])box(-1140,y,z-s*5,355,9,10,char);
   for(let i=0;i<5;i++){
    const x=-1304+i*82;
    box(x,199,z-s*10,13,128,15,wood);
    box(x,273,z-s*26,12,75,12,char,s*.71);
    box(x+24,219,z-s*13,7,66,7,char,0,0,-.76);
   }
   for(let i=0;i<15;i++)box(-1295+i*22,269,z-s*16,21.3,8,51+rand(s,i)*25,'#593837',s*.73);
   side.finish();
   kit.box(-965,204,800+s*75,14,136,50,wood);kit.box(-974,202,800+s*52,19,132,10,char);
   for(const x of [-1232,-1109]){
    post(x,157,800+s*76,31,41,31,wood);
    for(const y of [142,170,178])post(x,y,800+s*76,33,4,33,'#3b3941');
   }
  }
  const door=workshop(lintel,owned);
  door.box(-970,264,800,21,20,200,char);door.box(-984,250,800,6,6,112,gold);door.finish();
  const beam=new T.Mesh(new T.BoxGeometry(18,18,179),new T.MeshStandardMaterial({color:wood,roughness:.94}));
  owned.push(beam.geometry,beam.material);art.add(beam);
  const sparks=new T.InstancedMesh(new T.OctahedronGeometry(),new T.MeshBasicMaterial(),160);
  art.add(sparks);owned.push(sparks.material,sparks.geometry);
  const colors=['#f54412','#ff8a0d','#ffdb56','#ffe290'];
  const fires=Array.from({length:160},(_,i)=>{
   sparks.setColorAt(i,new T.Color(colors[i%4]));
   const j=i>>2;return {x:-1292+(j%10)*33,z:800+(j%2?1:-1)*(j<20?88:81),y:j<20?247:137,seed:rand(i,3),k:i%4};
  });
  sparks.frustumCulled=false;
  const ember=new T.PointLight('#ff6827',3000,267,1.6);ember.position.set(-1100,194,793);art.add(ember);
  const dummy=new T.Object3D(),hidden=new T.Matrix4().makeScale(0,0,0);
  tick=()=>{
   const r=g.rescue;if(!r)return;
   const eye=g.eye,p=g.p,inside=p.x<-892&&Math.abs(p.z-800)<127;
   const overhead=window.__BF3.meta.camMode==='far';
   walls[0].visible=!inside||overhead||!eye||eye.z>737;
   walls[1].visible=!inside||(!overhead&&(!eye||eye.z<863));
   lintel.visible=!inside||(!overhead&&(!eye||eye.x<-990||p.x>-953));
   const t=g.time*(window.__BF3.meta.reduceMotion?.25:1),f=r.escaped?1:Math.min(1,r.elapsed*1.95);
   beam.rotation.x=.23+f*1.26;beam.position.set(-1006,167+f*68,800-f*70);
   beam.visible=f<1;ember.intensity=1950+240*Math.sin(t*9);
   if(g.p.x>-425){sparks.visible=false;return}
   sparks.visible=true;
   fires.forEach(({x,y,z,k,seed},i)=>{
    const phase=(seed+t*.84)%1,b=k===3?1.65:11-k*2.4;
     if(!walls[z>800?1:0].visible){sparks.setMatrixAt(i,hidden);return}
    dummy.position.set(x+Math.sin(t*6+seed*17)*(k===3?10:3),y+(k===3?phase*103:12+6*k),z-k*(z>800?1:-1));
    dummy.rotation.set(.1,seed*5,Math.sin(phase*tau)*.16);dummy.scale.set(b,k===3?2:11+21*phase+b,b);dummy.updateMatrix();sparks.setMatrixAt(i,dummy.matrix);
   });sparks.instanceMatrix.needsUpdate=true;
  };
 }else{
  art.name='Bellbridge · Orchard Gate';
  for(const s of [-1,1]){
   tower(s*274,-6,-1120,123,362);tower(s*820,-6,-1270,105,302);
   for(let i=0;i<9;i++){
    const x=s*(415+i*112);
    box(x,110,-1260,112,268,107,'#8d8173');
    for(let j=0;j<2;j++)box(x+27-54*j,257,-1250,32,37,96,stone);
    box(x,230,-1250,112,15,120,stone);
   }
   box(s*154,147,-1110,80,300,96,stone);
   pennant(s*156,291,-1054,138,'#6b2632');
   for(const x of [148,240])lamp(s*x,16,-979,3.7);
  }
  box(0,287,-1110,393,78,99,stone);box(0,253,-1110,423,15,114,gold);
  bell(0,323,-1110,1.14);
  // A short, lit street fills the view beyond the raised portcullis.
  box(0,-1,-1192,238,4,232,'#c5b089');
  for(const s of [-1,1]){
   box(s*61,1.7,-1195,3,.6,230,gold);
   for(let i=0;i<3;i++){
    const z=-1146-i*61,x=s*(109-i*14);
    box(x,64,z,52,138,58,i%2?'#c59263':'#e5c691');
    box(x,133,z,69,17,61,slate);
    for(const off of [-21,0,21])box(x-s*27,60,z+off,3,121,4,wood);
    for(const h of [21,64,113])box(x-s*28,h,z,4,6,58,wood);
    for(const h of [39,88])box(x-s*27,h,z+11,2,22,12,'#ffe8a6',0,0,0,true);
   }
   lamp(s*74,0,-1150,1.92);
  }
  box(0,107,-1302,248,233,5,'#9bdcf3',0,0,0,true);
  tower(0,0,-1290,27,105);
  part('stone',0,45,-1233,23,53,23,'#58cdff',0,0,0,true);
  for(let i=-4;i<=4;i++)part('flag',i*19,147+i*i*.92,-1142,16,27,4,i%2?gold:'#196893',Math.PI);
  const gate=new T.Group();art.add(gate);
  const k=workshop(gate,owned);
  for(let i=-6;i<=6;i++)k.box(i*18,129,-1096,10,254,17,'#3e3435');
  for(const y of [22,130,239])k.box(0,y,-1096,236,12,23,wood);
  k.finish();
  tick=()=>{
   if(!g.portal)return;
   const t=g.gateWelcome?.elapsed;
   if(t==null)gate.position.y=Math.min(242,gate.position.y+(245-gate.position.y)*.1);
   else gate.position.y=242*(window.__BF3?.meta.reduceMotion?1:Math.min(1,t/1.9));
  };
 }
 kit.finish();tick();root.userData.cityTick=tick;
 const dispose=root.userData.dispose;
 root.userData.dispose=()=>{dispose?.();for(const o of owned)o.dispose()};
}

// The three bridges carry on across the river beyond the playable approaches.
// Open pairs of turrets leave the centreline clear in the overhead view.
function westernRoads(kit,city,gates,label,at,planted,house){
 const {box,part,post,lamp,tower,pennant}=kit;
 const tin='#7a888e',leaf='#64833c',corn='#ebaf43';
 const signs=[];
 const arches=['#bd4b30','#248592','#6b3b52'];
 // The market's survey board shares the Quartermaster's brass and oxblood.
 const b=window.BFDepartures.board;
 for(const s of [-1,1]){
  box(b.x,52,b.z+s*31,10,104,9,wood);
  box(b.x+1,94,b.z+s*31,12,6,12,gold);
 }
 box(b.x,69,b.z,8,57,62,char);box(b.x+5,69,b.z,3,46,54,'#e3ba76');
 for(let i=0;i<6;i++)box(b.x+7,53+i*6,b.z,1.6,1.5,21+i%3*6,wood);
 box(b.x,104,b.z,27,8,86,slate,0,0,-.15);
 at(b.x+10,b.z,Math.PI/2,()=>label('Roads',0,120,0,79));
 // Paired red lanterns and lateen sails identify the harbor mouth.
 for(const s of [-1,1]){
  post(1785+s*103,195,-862,13,561,13,wood);
  part('cloth',1785+s*103,366,-860,121,161,19,s===1?cream:'#b14126',0,s*.24,-.18);
  box(1785+s*103,433,-855,185,8,9,gold,0,0,-.18);
  box(1785+s*103,472,-862,44,20,4,'#c03326');
 }
 for(const g of gates.filter(v=>v.road)){
  const i=g.zi,z=g.z,color=arches[i];
  const base=['#ad7948','#b29d76','#79848f'][i];
  const roof=['#bb4334','#29707f','#55394b'][i];
  const zz=z+(i===2?-1:1)*72;
  // From the road and from across Market Street.
  at(-871,z,Math.PI/2,()=>signs.push(label(g.name,0,132,0,143,g.open?'#ffdb8b':'#bdbbad')));
  at(-804,zz+18,0,()=>label(['Harvest Road','Windward Road','Shield Causeway'][i],0,92,0,136));
  box(-805,43,zz+12,7,87,7,wood);
  box(-805,92,zz+12,133,23,9,char);
  for(const s of [-1,1])box(-875,132,z+s*79,7,12,21,char);
  for(let n=0;n<3;n++)for(const d of [-1,1])box(-820+n*34,2.2,z+d*8,21,1.5,6,g.open?gold:tin,0,-d*.79);
  for(const d of [-1,1]){
   const q=z+d*79;
   tower(-917,0,q,27,i===1?204:164,roof);
   box(-882,98,q,13,113,19,color);
   box(-875,79,q,4,18,18,gold,.785);
   box(-872,79,q,3,10,10,color,.785);
   lamp(-875,141,q,1.36);
   box(-888,133,q,40,7,8,char);
  }
  if(!g.open){
   for(let j=-4;j<=4;j++)box(-924,57,z+j*13,12,114,10,char);
   for(const h of [18,93])box(-918,h,z,7,13,131,wood);
   box(-913,58,z,8,11,138,gold,.5);box(-911,58,z,9,11,138,wood,-.5);
  }
  // Crossbeams die into the piers. Road beds and parapets continue off the map.
  box(-1540,-20,z,1240,33,147,char);
  for(let j=0;j<31;j++){
   const x=-940-j*40;
   box(x,-2,z,39.8,7,137,j%5===1?i===2?'#78828a':'#ceac77':base);
   if(i===0)for(const s of [-1,1])box(x,2.1,z+s*33,39.8,.8,6,'#845635');
   if(j%3===0){
    for(const s of [-1,1]){
     const pz=z+s*66;
     post(x,-48,pz,24,155,24,i===2?stone:wood);
     post(x,31,pz,25,8,25,cream);
     if(j<12&&!(j%6))lamp(x,35,pz,.78);
     if(i===1){
      post(x,79,pz,6,89,6,wood);
      part('cloth',x-25,107,pz,62,30,9,j%2?cream:color,0,.48,.12);
     }
     if(i===2&&j%6===0){
      tower(x,-33,pz+s*39,34,220,roof);
      pennant(x+24,161,pz+s*42,77,color);
     }
    }
   }
  }
  for(const s of [-1,1]){
   const q=z+s*67;
   for(const h of [12,26])box(-1530,h,q,1210,i===2?19:7,9,i===2?tin:wood);
   if(i===0){
    box(-1687,-57,z+s*114,930,98,81,'#81823b');
    for(let j=0;j<27;j++){
     const x=-1250-32*j;
     part('leaf',x,22,z+s*112,50,71,78,j%3?corn:'#edc068');
     if(j%4===0)post(x,13,z+s*97,6,70,7,wood);
     if(j%6===1){
      const pz=z+s*132;
      post(x,20,pz,9,78,9,wood);
      for(let t=0;t<4;t++)part('leaf',x+Math.cos(t*2)*18,65+(t%3)*21,pz+Math.sin(t*2)*16,58,61,60,t%2?'#819c2b':'#5a891d');
     }
     for(let k=0;k<4;k++){
      const px=x+7*k-11,pz=z+s*(82+5*(k%2)),h=42+rand(j,k)*24;
      post(px,h*.5,pz,2,h,2,'#b08826');
      part('bough',px,h,pz,6,16,6,k%2?corn:'#ffe397',0,0,.15);
     }
    }
   }
   if(i===1)for(let j=0;j<12;j++){
    const x=-1100-96*j,pz=z+s*84;
    part('stone',x,-24,pz,46,188,37,tin,0,j*.5,s*.1);
    box(x,43,pz,24,5,25,cream);
    box(x,21,pz,25,9,27,'#377887');
   }
  }
 }
 // A mill marks the first field, visible from the road before the crossing.
 post(-1493,84,-678,98,206,98,cream);
 part('tip',-1493,231,-678,137,98,137,'#b74a31');
 for(let i=0;i<4;i++){
  const a=i*Math.PI/2+.4;
  box(-1428,143+63*Math.cos(a),-678+63*Math.sin(a),9,127,7,wood,a);
  box(-1428,143+88*Math.cos(a),-678+88*Math.sin(a),5,85,31,'#fff2ca',a);
 }
 part('stone',-1424,143,-678,26,26,26,gold);
 box(-1466,143,-678,90,12,12,wood);
 for(const [x,z,r,h] of [[-1610,-810,550,155],[-2120,-664,684,290],[-2320,-113,554,190],[-2050,515,405,196]]){
  part('leaf',x,-76,z,r,h,r,'#83a742');part('stone',x,-185,z,r*1.03,220,r*1.03,'#806d59');
 }
 house(-1680,-58,-792,214,255,194,'#b74a31',cream);
 house(-1590,-59,206,266,239,281,slate);
 // The roads disappear into foothills. Leave the sea open toward Tidewatch.
 for(let j=0;j<11;j++){
  const z=-1160+j*213,x=-2340-rand(j,5)*247,h=282+rand(j,135)*260;
  part('leaf',x,-47,z,871,h,584,j%2?'#6a935c':'#829e56');
  part('stone',x-248,112,z,741,h+220,609,'#819999');
 }
 for(let j=0;j<9;j++){
  const x=-1420-j*105,z=j%2?-76:399,h=158+53*(j%3);
  post(x,h*.24,z,14,h*.76,14,wood);
  for(let i=0;i<3;i++)part('tip',x,h*(.33+i*.19),z,129-i*18,h*.52,123-i*18,i%2?'#3c7353':'#285942');
 }
 box(-1800,-52,-344,934,92,440,'#718a4c');
 box(-1880,-58,563,874,101,487,'#677d45');
 for(const s of [-1,1])tower(-1930,-45,570+s*130,75,355,'#58334a');
 // Once a traveller walks beneath the sign it can be between the chase camera
 // and the player. Fade the nearest plate before the lens crosses its plane.
 return p=>{for(const sign of signs){
  const d=Math.max(p.x+911,Math.abs(p.z-sign.position.z)-134);
  sign.material.opacity=Math.min(1,Math.max(0,d/56));sign.visible=d>0;
 }};
}

// Extend the existing GLB stalls, portals, trees, lights and upgrade kit.
// Collision and silhouettes consume the same measured plots.
export function buildCity(root,owned,city,label,at,planted,gates){
 const focus=new T.Vector3(0,40,500);
 const {box,post,part,pennant,tower,lamp,bell,finish}=workshop(root,owned,focus);
 function house(x,y,z,w,h,d,roof,wall='#f2cf94'){
  const e=h*.68,r=h*.32;
  box(x,y+e/2,z,w,e,d,wall);
  for(const s of [-1,1]){
   // A stepped timber gable under two overhanging tiled roof slopes.
   box(x+s*(w/4+4),y+e+r/2-4,z,Math.hypot(w*.5,r)+24,13,d+28,roof,0,0,-s*Math.atan2(r,w*.5));
   for(let i=0;i<6;i++){
    const t=(i+.5)/6;
    box(x,y+e+t*r,z,Math.max(4,w*(1-t)),r/6+.25,d,char);
    box(x+s*w*t*.5,y+e+r*(1-t)+5,z,5,7,d+26,rand(i,x)>.5?'#bd6d42':roof);
   }
   for(let i=0;i<3;i++){
    const xx=x+(i-1)*(w*.5-4),zz=z+(i-1)*(d*.5-4);
    box(xx,y+e/2,z+s*d*.5,11,e,9,wood);
    box(x+s*w*.5,y+e/2,zz,9,e,11,wood);
   }
   for(const level of [.26,.76]){
    const yy=y+e*level;
    for(const side of [-1,1]){
     const xx=x+side*w*.245,zz=z+side*d*.23;
     box(xx,yy,z+s*d*.5,41,51,9,wood);
     box(xx,yy,z+s*(d*.5+5),30,41,4,cream,0,0,0,true);
     box(xx,yy,z+s*(d*.5+8),4,42,3,char);
     box(xx,yy+3,z+s*(d*.5+8),33,4,3,char);
     box(xx,yy-26,z+s*(d*.5+6),47,6,16,wood);
     box(x+s*w*.5,yy,zz,10,52,39,wood);
     box(x+s*(w*.5+5),yy,zz,5,42,30,cream,0,0,0,true);
     box(x+s*(w*.5+7),yy,zz,5,4,32,char);
     box(x+s*(w*.5+7),yy,zz,5,42,4,char);
    }
   }
  }
  for(const l of [.03,.5,1])box(x,y+e*l,z,w+14,12,d+14,wood);
  box(x,y+h+4,z,14,13,d+28,wood);
  box(x+w*.23,y+h-20,z-d*.31,25,100,26,stone);box(x+w*.23,y+h+31,z-d*.31,34,9,32,char);
 }
 function ship(x,z,k){
  // Two billowed sails with hoops, stays, a painted sheer and a raised stern.
  for(let i=0;i<7;i++)box(x,-83+i*k*14,z,(147+i*14)*k,k*15,(484+i*26)*k,i===5?gold:i%2?wood:char);
  for(const s of [-1,1]){
   for(let i=0;i<4;i++)box(x,4+i*13*k,z+s*(331-i*12)*k,(154+i*20)*k,14*k,61*k,wood);
   box(x+s*114*k,21,z,9*k,24*k,540*k,wood);
   for(let j=-2;j<=2;j++)lamp(x+s*115*k,33,z+j*122*k,k*1.4);
  }
  for(const s of [-1,1]){
   const h=(s<0?476:393)*k,zz=z+s*121*k;
   post(x,h/2,zz,13*k,h,13*k,wood);
   for(const side of [-1,1])box(x+side*54*k,h*.48,zz,3,Math.hypot(h*.92,109*k),3,char,0,0,side*.25);
   for(const v of [.33,.71]){
    const w=(v<.4?295:229)*k;
    box(x,h*(v+.159),zz,w,11*k,10*k,wood,0,-.87);
    part('cloth',x,h*v,zz+7*k,w*.9,h*.33,336*k,v>.4?'#f6e4c4':'#e6c997',0,-.87);
   }
   box(x+68*k,h*.99,zz,131*k,38*k,4,sea);
  }
 }
 plantCity({box,post,part,lamp},city);
 // A real gap between decks. The raised market sits on stone piers above flowing water.
 box(0,-80,120,1838,155,1538,'#6d6963');
 box(0,-32,-1455,1518,202,889,'#79756d');
 box(1845,-49,-80,1127,91,1376,'#655144');
 box(0,-52,-830,361,94,360,stone);
 // Bridge decking, brass borders and an inlaid fan leading toward the doors.
 box(0,-58,1555,1558,111,609,'#4e4857');
 box(0,-37,1070,294,66,360,wood);
 for(let j=0;j<18;j++)box(0,-2,900+20*j,294,5,19.5,j%2?'#a46f47':'#98623f');
 for(let j=0;j<12;j++)for(let i=0;i<24;i++)box((i-11.5)*65,-1.4,1275+j*50,64.6,4,49.6,['#827988','#786f7d','#827984'][(i*31+j*19)%3]);
 for(const s of [-1,1]){
  box(s*108,1,1070,5,2,360,gold);
  for(const z of [906,1070,1235,1770]){
   const x=s*(z===1770?722:143);post(x,58,z,12,116,12,wood);lamp(x,123,z,1.1);
  }
  for(const x of [200,400,610]){
   const z=1610-Math.floor(x/4),dx=s*x;
   box(dx/2,1.35,(z+1290)/2,6,1.5,Math.hypot(dx,z-1290),gold,0,Math.atan2(dx,z-1290));
  }
 }
 box(0,1.42,1450,6,1.5,322,gold);
 for(const {x,z,w,d} of city.rails){
  const vert=w<d,n=Math.ceil(Math.max(w,d)/87),len=Math.max(w,d)/n;
  for(let j=0;j<n;j++){
   const a=(j-(n-1)/2)*len,xx=x+(vert?0:a),zz=z+(vert?a:0),y=window.BFBellbridge.height(zz),quay=xx>921;
   if(zz===-1894&&(Math.abs(xx)<98||Math.abs(xx-463)<155))continue;
   if(zz===-764&&(Math.abs(xx-1510)<109||Math.abs(xx-2110)<120))continue;
   box(xx,y+14,zz,vert?14:len-.5,29,vert?len-.5:14,quay?wood:stone);
   box(xx,y+30,zz,vert?18:len-.2,6,vert?len-.2:18,quay?'#cc9350':'#e0cb9f');
   if(j%2===0){
    box(xx,y+23,zz,25,52,25,quay?char:'#827b69');box(xx,y+49,zz,30,7,30,quay?wood:cream);
    if(j%4===0)lamp(xx,y+53,zz,1.28);
   }
  }
 }
 for(const q of city.fixtures){
  const {kind,x,z,w,d,h}=q,y=window.BFBellbridge.height(z);
  if(kind==='bell'){
   for(let j=0;j<4;j++)post(x,y+j*7,z,268-j*19,10,268-j*19,j%2?stone:cream);
   bell(x,y+26,z,1);
  }else if(kind==='guard')tower(x,y,z,w/2,h*.65,'#416874');
  else if(kind==='beacon'){
   post(x,137,z,156,280,156,cream);
   for(let j=0;j<3;j++)post(x,40+j*95,z,159,35,159,sea);
   post(x,274,z,200,18,200,wood);post(x,324,z,129,94,129,'#ffe590',0,0,0,true);
   for(let j=0;j<8;j++)post(x+74*Math.sin(j*tau/8),324,z+74*Math.cos(j*tau/8),7,94,7,wood);
   part('tip',x,442,z,224,151,224,sea);
   post(x,524,z,9,53,9,gold);
  }else{
   house(x,y,z,w,h,d,kind==='chapel'?slate:kind==='warehouse'?sea:'#9e422c',kind==='chapel'?'#c8d2c6':'#efc690');
   if(kind==='chapel')for(const s of [-1,1])tower(x,y,z+s*178,62,236);
  }
 }
 const wheel=new T.Group();wheel.position.set(-917,29,70);root.add(wheel);
 const wk=workshop(wheel,owned);
 for(let i=0;i<14;i++){
  const a=i*tau/14;
  wk.box(0,Math.sin(a)*93,Math.cos(a)*93,57,25,7,wood,-a);
  wk.box(0,Math.sin(a)*45,Math.cos(a)*45,12,9,93,char,-a);
 }
 for(const s of [-1,1])wk.part('ring',s*23,0,0,189,189,180,'#ab6a35',0,Math.PI/2);
 wk.finish();
 // Slate stairs climb between the guard towers. Shoring timbers come down after the rescue.
 for(let j=0;j<24;j++){
  box(0,3*j-1,-657.5-j*15,362,5,14.95,j%2?'#9ba3a1':'#aeb4aa');
  for(const s of [-1,1]){
   box(s*118,3*j+1.7,-657.5-j*15,5,.6,14.95,gold);
   box(s*132,3*j+1.72,-657.5-j*15,22,.6,14.95,'#1b5981');
  }
 }
 for(const s of [-1,1]){
  pennant(s*195,135,-552,85,'#264a80');
  pennant(s*478,90,549,64,'#a3402b');
 }
 if(!city.watch){
  for(let i=0;i<31;i++){
   const x=rand(i,33)*300-150;
   part('stone',x,12+rand(6,i)*61,-649+rand(i,12)*56,55+i%5*9,47+i%3*13,56,i%2?'#9b8875':'#786e60',i);
  }
  for(const s of [-1,1])box(0,68,-608,347,22,12,wood,0,0,s*.26);
 }
 if(!city.watch)at(0,-586,0,()=>label('Watchtower  ·  Stairs fallen',0,88,4,208));
 // Tidewatch. Wide drag chain and raised drawbridge become a continuous walkable pier.
 rigHarbor({box,post,part,lamp});
 finishMasonry({box,post,pennant,lamp},city);
  if(!city.port)for(let j=0;j<10;j++){
  box(939+j*4,7+j*17.5,-88,12,18,215,wood,0,0,-.22);
  box(1109+j*18,0,-88,17.6,3,218,j%2?'#ad7040':'#965737');
 }
 for(const z of [-211,36]){
  post(903,82,z,22,165,22,wood);lamp(903,164,z,1.5);
  for(const h of [25,68,140,157])post(903,h,z,25,6,25,gold);
  part('ring',890,116,z,43,43,45,gold,0,Math.PI/2);
  for(let j=0;j<13;j++)part('ring',912+j*10,105-j*7,z,17,14,19,char,0,j%2?.55:-.55);
 }
 if(!city.port)at(885,-88,-Math.PI/2,()=>label('Tidewatch  ·  Winch broken',0,111,2,182));
 ship(2604,-277,1);
 for(const [x,z] of [[-610,205],[-610,375]]){
  if(z===205?city.smith:city.watch)continue;
  box(x-22,57,z,48,114,119,char);
  for(let j=-3;j<=3;j++)box(x+5,55,z+j*17,11,106,16,wood);
  for(const side of [-1,1])box(x+12,55,z,8,12,139,'#bb7a47',side*.63);
  at(x+22,z,Math.PI/2,()=>label(z===205?'Forge  ·  Closed':'Stylist  ·  Closed',0,119,0,124));
 }
 for(const {x,z} of city.plots){
  const y=window.BFBellbridge.height(z);
  box(x,y+8,z,137,16,118,stone);box(x,y+16,z,126,6,107,'#53825d');
 }
 // Rows of half-timbered homes climb the far bank. Leave sightlines to the river and docks.
 for(let i=0;i<13;i++){
  const x=-1700+i*233,z=-2132-rand(i,6)*250;
  if(Math.abs(x+463)<310||Math.abs(x)<212||Math.abs(x-463)<271||x>857)continue;
  box(x,-60,z,255,118,223,'#645152');
  box(x,-1,z,264,7,231,'#caa772');
  for(const s of [-1,1])part('stone',x+s*73,-62,z-103,196,115,144,'#685953');
  house(x,0,z,190,200+rand(i,8)*244,180,i%2?slate:'#a54434');
  planted.push({x:x+110,z:z+14,y:0,h:240,variant:i%2});
 }
 const roadSigns=westernRoads({box,part,post,lamp,tower,pennant},city,gates,label,at,planted,house);
 // Gatehouses shelter each route. Their aprons use the material and colours of the road ahead.
 for(const g of gates){
  if(g.road||window.BFTransit.routes[g.zi])continue;
  const {x,z,y,zi}=g;
  const roof=['#b4492e','#d78442','#754534','#578ab6','#933729','#147790','#d2923d','#573864'][zi];
  for(const s of [-1,1]){
   // Masonry wings are behind the actual threshold, clear of each approach.
   box(x+s*76,y+74,z-63,25,147,40,zi===5?wood:stone);
   for(const h of [10,65,142])box(x+s*76,y+h,z-63,32,9,49,cream);
   part('tip',x+s*76,y+173,z-63,62,57,67,roof,0,Math.PI/4);
   lamp(x+s*76,y+94,z-36,1.2);
  }
  box(x,y+162,z-69,135,12,45,char);
  box(x,y+169,z-69,147,5,51,gold);
  if(!g.open)for(let j=-2;j<=2;j++)box(x+j*15,y+56,z-12,4,112,5,char);
  if(g.open&&!g.done){
   for(let i=0;i<3;i++)for(const s of [-1,1])
    box(x+9*s,y+1.6,z+121+i*22,23,.6,5,gold,0,-s*.55);
  }
 }
 // Wheat, apples and dyed canvas on the two market fronts.
 for(const [x,z,side,shade] of [[-610,-110,1,'#b7352b'],[609,-289,-1,'#275573']]){
  for(let i=0;i<9;i++){
   const c=i%2?cream:shade,zz=z+(i-4)*14;
   box(x+side*4,138,zz,83,5,13.95,c,0,0,-side*.26);
   box(x+side*44,121,zz,4,13,13.95,c);
  }
  for(const s of [-1,1]){
   post(x+side*16,17,z+60*s,28,34,28,wood);
   for(const h of [5,26,34])post(x+side*16,h,z+60*s,29,3,29,char);
   for(let j=0;j<11;j++){
    const a=j*2.45;
    if(s>0){
     box(x+side*16+Math.sin(a)*9,54,z+60*s+Math.cos(a)*8,2,41,2,gold,0,0,a*.017);
     part('stone',x+side*16+Math.sin(a)*9,72+Math.sin(j)*5,z+60*s+Math.cos(a)*8,5,19,5,cream);
    }else part('stone',x+side*16+Math.sin(a)*9,36+Math.sin(j)*4,z+60*s+Math.cos(a)*8,10,10,10,j%2?'#b73929':'#f77827');
   }
  }
 }
 // The dock gantries carry cargo above the quayside stacks.
 for(const [x,z] of [[1390,260],[1990,409],[2255,-475]]){
  for(const s of [-1,1]){
   box(x+54*s,82,z,15,164,15,wood);
   box(x+s*39,142,z,10,54,12,char,0,0,-s*.74);
   lamp(x+54*s,164,z,1.43);
  }
  box(x,157,z,169,14,16,wood);
  part('ring',x,148,z,26,26,24,gold);
  box(x,116,z,3,59,4,cream);
  for(let i=0;i<3;i++){
   const xx=x+(i-1)*30,yy=i===1?78:22;
   box(xx,yy,z,39,37,42,'#995b35');
   box(xx,yy,z+22,50,5,4,'#d69b54',0,0,.76);
   for(const s of [-1,1])box(xx,yy+15*s,z+22,40,4,5,'#de9a54');
  }
 }
 // Piers and arch stones at the waterline keep the decks grounded across the channel.
 for(const s of [-1,1])for(let j=0;j<5;j++){
  const x=s*(245+116*j);
  post(x,-9,-1002,67,188,67,'#7d837f');post(x,54,-1002,78,15,78,'#e5c795');
  if(j<4)for(let k=0;k<7;k++){
   const a=k*Math.PI/6;
   box(x+s*58+Math.cos(a)*53,Math.sin(a)*44,-995,21,26,44,stone,0,0,a);
  }
 }
 for(let i=0;i<13;i++){
  const z=-713+i*104;
  post(1282,-49,z,31,106,31,wood);post(1282,-12,z,33,6,33,char);
  box(1282,-34,z,17,107,18,wood,.7);
 }
 // Market bunting on two high tension wires, with deliberate gaps above the player's view.
 for(const z of [-184,307])for(let j=0;j<34;j++){
  const x=-630+j*38,y=209+Math.pow(x/630,2)*72;
  box(x,y,z,39,1.5,2,wood,0,0,x*.000265);
  if(j%2===0)part('flag',x,y-15,z,25,31,3,['#ca3921','#ffb425','#00919d','#ffe4a2','#295197'][j%5],0,0,Math.PI);
 }
 finish();
 return (t,p)=>{
  focus.set(p.x,(p.y||0)+41,p.z);roadSigns(p);
  if(!window.__BF3.meta.reduceMotion)wheel.rotation.x=-t*.48;
 };
}
