import * as T from './three.module.js';
import {buildDeep} from './deep-art.js?v=2342';
// One stone run per flight. Build the paving, coping, and brass broken
// edges on the same two triangles as collision, including on the bends.
function stoneFlights(spans){
 const xyz=[],rgb=[];
 const ink=new Map();
 function face(a,b,c,d,color){emit([a,b,c,a,c,d],color)}
 function emit(vertices,color){
  if(!ink.has(color))ink.set(color,new T.Color(color));
  const tint=ink.get(color);
  for(const v of vertices){xyz.push(...v);rgb.push(tint.r,tint.g,tint.b)}
 }
 for(const [i,{a,b,c,d,start,end}] of spans.entries()){
  const at=(u,v,h)=>a.map((n,k)=>n+(u>=v?u*(b[k]-n)+v*(c[k]-b[k]):u*(c[k]-d[k])+v*(d[k]-n))+(k===1?h:0));
  // Tile corners alone would bridge the twist of a bend and sink
  // through the mortar. Cut each tile at the shared diagonal first.
  function tile(left,right,near,far,h,color){
   const corners=[[left,near],[right,near],[right,far],[left,far]];
   for(const side of [-1,1]){
    const poly=[];
    for(let i=0;i<4;i++){
     const [u,v]=corners[i],[x,y]=corners[(i+1)%4];
     const s=side*(u-v),t=side*(x-y);
     if(s>=0)poly.push(at(u,v,h));
     if(s*t<0){
      const m=u+(x-u)*s/(s-t);
      poly.push(at(m,m,h));
     }
    }
    for(let i=2;i<poly.length;i++)emit([poly[0],poly[i-1],poly[i]],color);
   }
  }
  face(at(0,0,-24),at(0,1,-24),at(1,1,-24),at(1,0,-24),'#383549');
  for(const u of [0,1]){
   for(const [lo,hi,tint] of [[-24,-7,'#514c60'],[-7,-3,'#b29463'],[-3,2,'#514c60']])
    face(at(u,0,lo),at(u,1,lo),at(u,1,hi),at(u,0,hi),tint);
  }
  // Thin mortar and alternating joints break up the long climb.
  tile(0,1,0,1,1.6,'#423e52');
  const seams=[.084,i%2?.36:.52,i%2?.67:.916,.916];
  for(let j=1;j<seams.length;j++){
   if(seams[j]===seams[j-1])continue;
   tile(seams[j-1]+.003,seams[j]-.003,.014,.986,2,['#797081','#716a7e','#83798a','#776f80'][(i+j*3)%4]);
  }
  for(const u of [0,.916]){
   tile(u,u+.084,.023,.977,2.3,'#9990a0');
   tile(u+.033,u+.051,0,1,2.8,'#d0ab6b');
  }
  if(start||end){
   const v=start?0:1;
   face(at(0,v,-24),at(1,v,-24),at(1,v,2),at(0,v,2),'#78604c');
   tile(0,1,start?0:.79,start?.21:1,3,'#eabe6c');
   for(const u of [.09,.24,.39,.54,.69,.84])tile(u,u+.054,start?.045:.83,start?.17:.955,3.6,'#604a45');
  }
 }
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
 geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
 geometry.computeVertexNormals();
 return new T.Mesh(geometry,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.83}));
}
export function buildLongAscent(scene,w){
 const result=buildDeep(scene,{...w,portalProfile:{name:'Castle Duskmoor · Long Ascent',palette:['#655f6b','#696370','#625d68','#706875'],fog:'#252937',sky:[.12,.14,.20],sun:'#dcd4e2',body:'#373a47',lamp:'#deb179',hazard:['#202631','#414c63'],sunGlow:[.03,.02,.04]}});
 result.group.traverse(o=>{if(o.isInstancedMesh&&['castle ring','castle rune'].includes(o.name))o.visible=false;});
 const geos=[],mats=[new T.MeshStandardMaterial({color:'#6d6472',roughness:.8}),new T.MeshStandardMaterial({color:'#b79869',metalness:.55,roughness:.5}),new T.MeshStandardMaterial({color:'#323843',metalness:.4,roughness:.7})];
 const part=(g,m,x,y,z)=>{geos.push(g);const mesh=new T.Mesh(g,mats[m]);mesh.position.set(x,y,z);result.group.add(mesh);return mesh;};
 const stone=stoneFlights(window.BFLongAscent.spans);
 result.group.add(stone);
 // A cutaway tower shell gives the climb weight without putting a roof in the camera.
 for(let i=0;i<18;i++){const a=Math.PI*.5+i*Math.PI/17,x=Math.sin(a)*1430,z=Math.cos(a)*1430;if(z>-800)continue;
  part(new T.BoxGeometry(105,2350,115),0,x,1020,z).rotation.y=a;
  for(let y=150;y<2300;y+=500){part(new T.BoxGeometry(245,100,85),0,x,y,z).rotation.y=a;part(new T.BoxGeometry(260,18,100),1,x,y+61,z).rotation.y=a;}
 }
 // Keep the masonry ribs on the camera's far side of the shaft. The near-side
 // ribs otherwise cut across the player and the catch gates on both north turns.
 const inner=window.BFLongAscent.shaftRadius-72;
 for(let i=0;i<20;i++){const a=i*Math.PI/10,x=Math.sin(a)*inner,z=Math.cos(a)*inner;
  if(z<80)continue;
  part(new T.BoxGeometry(42,2200,48),0,x,950,z).rotation.y=a;
  for(let turn=0;turn<2;turn++){const y=i/20*1000+turn*1000-38;part(new T.BoxGeometry(45,38,154),0,Math.sin(a)*(inner+50),y,Math.cos(a)*(inner+50)).rotation.y=a;}
 }
 // Low room walls keep the workers and service puzzles visible from the play camera.
 for(const [cx,cz,y,width]of [[1390,-480,250,470],[-1420,-520,750,580],[-1650,535,1800,440]]){
  for(let row=0;row<5;row++)for(let col=0;col<7;col++){
   // The linen-room rack starts through a broken bay, not behind a solid wall.
   if(cx===1390&&col>=3&&col<=5)continue;
   const x=cx-width/2+(col+.5)*width/7+(row%2?14:0);part(new T.BoxGeometry(width/7-3,35,28),0,x,y+row*38+18,cz);
  }
  part(new T.BoxGeometry(width+40,15,44),1,cx,y+201,cz);
  for(const dx of [-width*.36,width*.36]){part(new T.BoxGeometry(16,98,16),2,cx+dx,y+100,cz+22);part(new T.CylinderGeometry(10,18,24,8,1,true),1,cx+dx,y+157,cz+22);}
 }
 // A back and side wall give the optional rack a believable service bay. The
 // climb now reads against masonry instead of floating in the open tower void.
 for(let row=0;row<10;row++)for(let col=0;col<10;col++){
  const x=1350+(col+.5)*70+(row%2?18:0),y=270+row*40;
  part(new T.BoxGeometry(68,38,32),0,x,y,-715);
 }
 for(let row=0;row<10;row++)for(let col=0;col<5;col++){
  const z=-680+(col+.5)*82+(row%2?12:0),y=270+row*40;
  part(new T.BoxGeometry(30,38,79),0,2070,y,z);
 }
 for(const x of [1350,1710,2050]){
  part(new T.BoxGeometry(30,460,50),2,x,475,-695);
  part(new T.BoxGeometry(54,26,70),1,x,714,-695);
 }
 part(new T.BoxGeometry(780,22,65),1,1700,690,-695);
 for(const [x,y]of [[1470,355],[1870,520]]){
  part(new T.BoxGeometry(15,110,16),2,x,y,-665);
  part(new T.CylinderGeometry(11,20,26,8,1,true),1,x,y+62,-665);
 }
 // Fallen stone edges make the rack entrance readable while leaving its center clear.
 for(const [x,z,y,w]of [[1350,-460,265,48],[1565,-457,266,38]]){
  part(new T.BoxGeometry(w,25,46),0,x,y,z).rotation.z=x<1450?-.18:.14;
  part(new T.BoxGeometry(w*.72,18,35),1,x,y+21,z-8).rotation.z=x<1450?.25:-.22;
 }
 // Legion cloth and iron bands break up the tall stone without hiding the stairs.
 for(const [x,z,y]of [[-450,-1390,750],[450,-1390,1750]]){
  const cloth=new T.MeshStandardMaterial({color:'#643f4b',roughness:1,side:T.DoubleSide});mats.push(cloth);
  part(new T.BoxGeometry(175,390,6),mats.length-1,x,y,z);part(new T.BoxGeometry(190,18,25),1,x,y+202,z);part(new T.BoxGeometry(15,160,9),1,x,y+10,z+6);part(new T.BoxGeometry(70,12,9),1,x,y+43,z+6);
 }
 // The service lift has a real vertical guide shaft and chain, not an instant teleporter.
 for(const x of [1315,1525])part(new T.BoxGeometry(18,1130,18),2,x,750,-170);
 for(let y=280;y<1330;y+=65){const m=part(new T.TorusGeometry(12,3,5,10),1,1505,y,-170);m.scale.y=1.7;m.rotation.y=(Math.round(y/65)%2)*Math.PI/2;}
 for(const y of [320,1320])part(new T.TorusGeometry(37,6,5,16),1,1510,y,-170);
 // Bell-shaped lamps punctuate the safe landings without filling the stairs with particles.
 for(const [x,z,y]of [[0,940,0],[940,0,250],[0,-940,500],[-940,0,750],[0,940,1000],[0,-940,1500],[0,940,2000]]){part(new T.CylinderGeometry(14,27,31,10,1,true),1,x+160,y+160,z);part(new T.BoxGeometry(12,150,12),2,x+160,y+75,z);}
 // Batch repeated architecture so the tower does not add a draw call per brick or chain link.
 const batches=new Map();for(const mesh of [...result.group.children])if(mesh.isMesh&&!mesh.isInstancedMesh&&geos.includes(mesh.geometry)){mesh.updateMatrix();const key=mesh.geometry.type+JSON.stringify(mesh.geometry.parameters)+mesh.material.uuid;if(!batches.has(key))batches.set(key,[]);batches.get(key).push(mesh);}
 let extraTriangles=0;for(const meshes of batches.values()){const first=meshes[0],inst=new T.InstancedMesh(first.geometry,first.material,meshes.length);meshes.forEach((m,i)=>{inst.setMatrixAt(i,m.matrix);result.group.remove(m);});inst.instanceMatrix.needsUpdate=true;result.group.add(inst);extraTriangles+=(first.geometry.index?.count||first.geometry.attributes.position.count)/3*meshes.length;}
 result.counts.customTriangles=extraTriangles+stone.geometry.attributes.position.count/3;result.counts.customDrawCalls=batches.size+1;
 const dispose=result.group.userData.dispose;result.group.userData.dispose=()=>{dispose?.();stone.geometry.dispose();stone.material.dispose();geos.forEach(g=>g.dispose());mats.forEach(m=>m.dispose());};result.counts.name='Long Ascent';return result;
}
