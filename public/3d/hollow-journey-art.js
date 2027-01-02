import * as T from './three.module.js';
import {craftBuilder} from './campaign-craft-models.js?v=2342';
import {campaignMaterial} from './campaign-materials.js?v=2187a';

// Build both edges from the same samples that support the travelling hero.
// One continuous cap replaces the stair-stepped sides of overlapping squares.
function windShelf(root,cliffs,geos,mats){
 const points=cliffs.shelf,positions=[],colors=[],indices=[];
 const bands=[[0,1.4,0xc09259],[.79,1.4,0xc69a61],[1,0,0xae7947],[1.01,-14,0x976337],
  [.94,-29,0x7a442d],[.95,-67,0xb8744b],[.87,-110,0x81543a],[.91,-130,0x9d6343],[.83,-244,0x643c32],[.92,-460,0x583d3a]];
 const span=bands.length;
 for(const side of [-1,1]){
  for(let i=0;i<points.length;i++){
   const [x,z]=points[i],p=points[Math.max(0,i-1)],q=points[Math.min(points.length-1,i+1)];
   const len=Math.hypot(q[0]-p[0],q[1]-p[1]),nx=(q[1]-p[1])/len,nz=(p[0]-q[0])/len;
   const radius=130*(Math.abs(nx)+Math.abs(nz))-Math.abs(nx*nz)*23;
   for(let k=0;k<span;k++){
    const [width,h,tint]=bands[k],flare=Math.sin(x*.016+z*.041+k*.7)*Math.min(9,2*k);
    const distance=side*(radius*width+flare),v=positions.length/3;
    positions.push(x+nx*distance,h+(h<0?7*Math.sin((x+z)*.007+k*.3):0),z+nz*distance);
    const c=new T.Color(tint).multiplyScalar(.97+.05*Math.sin(x+z+k));colors.push(c.r,c.g,c.b);
    if(i&&k)indices.push(v-span-1,v-span,v,v-span-1,v,v-1);
   }
  }
 }
 const geo=new T.BufferGeometry(),mat=new T.MeshStandardMaterial({side:T.DoubleSide,flatShading:true,roughness:1,vertexColors:true});
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 geo.setIndex(indices);geo.computeVertexNormals();
 const mesh=new T.Mesh(geo,mat);mesh.name='Wind-carved sandstone';mesh.receiveShadow=true;
 root.add(mesh);geos.push(geo);mats.push(mat);
}

// The scraps are torn from the same bolt as the cloth on the wreck.
// They point down the lower road, including where it doubles back.
function prisonerRoad(root,game,geos,mats){
 windShelf(root,game.cliffs,geos,mats);
 const waypoints=[
  [-40,-371,-.9],[-515,-607,-1.9],[-983,-715,-.6],[-1036,-168,.23],
  [-1115,371,-.68],[-1635,587,-1.5],[-2210,643,-2.28],[-2640,235,-2.3],
  [-3022,-418,2.72],[-2580,-726,1.39],[-1856,-699,1.5],[-1639,-964,2.15],[-1198,-1439,-.4]
 ];
 const kit=craftBuilder('hollow'),scraps=[],parts=new T.Group();
 root.add(parts);
 const canvas=new T.MeshStandardMaterial({side:T.DoubleSide,color:0xfff8ed,emissive:0x756859,roughness:1});
 mats.push(canvas);
 for(const [x,z,angle] of waypoints){
  const h=69+(scraps.length*17)%28;
  kit.rod([x,-4,z],[x,h+8,z],4,'wood',2.7);
  kit.cyl(x,h-7,z,5,13,'#ead8b4');
  for(const k of [-1,1])kit.ball(x+k*5,4,z+3*k,6,'#9f7451',1.24,.88,1.42);
  const geo=new T.BufferGeometry(),index=[];
  const positions=new T.BufferAttribute(new Float32Array(17*2*3),3);
  for(let i=0;i<32;i+=2)index.push(i,i+1,i+2,i+1,i+3,i+2);
  geo.setAttribute('position',positions);geo.setIndex(index);
  geo.boundingSphere=new T.Sphere(new T.Vector3(24,-6,0),48);
  geos.push(geo);
  const cloth=new T.Mesh(geo,canvas);cloth.position.set(x,h,z);cloth.rotation.y=Math.PI/2-angle;
  parts.add(cloth);scraps.push(cloth);
 }
 // The escaped prisoner's trail begins in a spill of broken freight.
 for(const [x,z] of [[-2140,506],[-2815,-669]]){
  kit.wheel(x,32,z,31);
  kit.rod([x-8,20,z-30],[x+54,4,z+10],6,'wood',3);
  for(let i=0;i<4;i++)kit.box(x+30+i*14,4+i%2*2,z-21+i*12,10,7,48-i*5,'wood',.06,i*.51);
 }
 // Continue the mesa below the playable ledge. The old refuge only
 // showed its upper face, before the road turned behind it.
 kit.cyl(-1600,-208,50,327,443,'#874e36',438,0,0,10);
 kit.cyl(-1600,-97,50,354,28,'#ae7146',361,0,0,10);
 kit.cyl(-1600,-246,50,394,58,'#9e6341',406,0,0,10);
 // A lower row of pinnacles closes the view under the distant skyline.
 for(let i=0;i<8;i++){
  const h=220+110*Math.sin(4*i)+38*i;
  kit.cyl(-3820-102*Math.sin(8*i),h/2-390,640-i*331,82+19*(i%3),h+780,'#985d44',276,0,0,8);
 }
 for(const p of kit.finish()){
  const m=new T.Mesh(p.geo,p.material);geos.push(p.geo);m.castShadow=true;m.receiveShadow=true;parts.add(m);
 }

 // Layers of weathered sandstone wrap the arch. Its feet sit outside the
 // walkable road. Remove the overhang if the gameplay camera crosses it.
 const arch=new T.Group(),stone=new T.MeshStandardMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide,roughness:1});
 arch.position.set(-2786,0,53);arch.rotation.y=.94;parts.add(arch);mats.push(stone);
 const strata=[[-490,169,154],[5,183,123],[54,197,105],[92,208,92],[100,218,93],[166,200,83],[180,193,86],[220,187,85],[255,163,91],[287,118,99],[313,61,108],[328,0,110],[383,0,103],[398,0,96],[419,0,72]];
 const colors=[0x935639,0xc38b58,0xb57a4b,0xe3b475,0xab663f,0xe0a66a,0xc68a5a,0xaf7046,0xcf9157,0xb87550,0xd49759,0xba7a51,0xf0be79,0xc4915f];
 const blocks=[];
 for(const side of [-1,1])for(const [lo,hi] of [[0,6],[6,strata.length-1]]){
  const pos=[],rgb=[],idx=[],n=12;
  for(let j=lo;j<hi;j++){
   const color=new T.Color(colors[j]);
   for(const level of [j,j+1]){
    const [y,l,r]=strata[level],edge=336+13*Math.sin(level*.8+side)-Math.max(0,level-10)*11;
    for(let i=0;i<n;i++){
     const a=2*Math.PI*i/n,bulge=.95+.07*Math.sin(i*1.87+level*.47);
     const x=l===0&&i>=4&&i<=8?0:l+(edge-l)*(.5+.5*Math.cos(a))*bulge;
     pos.push(side*x,y+6*Math.sin(a*2+level*.4),r*Math.sin(a)*bulge);
     rgb.push(color.r,color.g,color.b);
    }
   }
   for(let i=0;i<n;i++){
    const a=(j-lo)*2*n+i,b=(j-lo)*2*n+(i+1)%n;
    idx.push(a,b,a+n,a+n,b,b+n);
    if(j===hi-1&&hi===strata.length-1&&i>0&&i<n-1)idx.push(a+n-i,a+n,b+n);
   }
  }
  const geo=new T.BufferGeometry();
  for(const [id,arr] of [['position',pos],['color',rgb]])geo.setAttribute(id,new T.Float32BufferAttribute(arr,3));
  geo.setIndex(idx);geo.computeVertexNormals();geos.push(geo);
  const m=new T.Mesh(geo,stone);m.receiveShadow=true;arch.add(m);blocks.push({m,side,top:lo>0});
 }
 let prior=-1;
 return focus=>{
  const t=window.__BF3.meta.reduceMotion||document.body.classList.contains('ae-still')?0:Math.floor(performance.now()/50)/20;
  for(const cloth of scraps){
   const d=Math.hypot(focus.x-cloth.position.x,focus.z-cloth.position.z);
   const enter=!cloth.visible;cloth.visible=d<990;
   if(!cloth.visible||(!enter&&t===prior))continue;
   const a=cloth.geometry.attributes.position;
   for(let i=0;i<=16;i++){
    const u=i/16,v=5*u-t*4+cloth.position.x*.01;
    for(let j=0;j<2;j++)a.setXYZ(i*2+j,58*u-(j?11:0)*u**8,(j?-19:0)-u*10+4*u*Math.sin(v),u*(6*Math.cos(v)+j*2));
   }
   a.needsUpdate=true;cloth.geometry.computeVertexNormals();
  }
  prior=t;
  arch.visible=Math.hypot(focus.x-arch.position.x,focus.z-arch.position.z)<1550;
  if(!arch.visible)return;
  const eye=game.eye;
  for(const b of blocks){
   const r=b.top?110:247,x=arch.position.x+.59*r*b.side,z=arch.position.z-.81*r*b.side;
   b.m.visible=!eye||!window.BFCameraOcclusion?.blocks(game,{x,z,w:b.top?388:182,d:b.top?388:182},b.top?170:0,b.top?430:190,window.__BF3.meta.camMode,6);
  }
 };
}

// The trade road follows authored ground routes. Its surface is visual only;
// the ravine, elevated shelves and optional jumps retain their real collision.
export function buildHollowJourneyArt(w){
 const g=window.__BF3?.G,canyon=w.area===1,c=canyon?g?.canyon:g?.cliffs;
 if(!c?.paths||!c.signs||w.zone!=='hollow'||![0,1].includes(w.area)||w.hub||w.trial||w.side||w.delve||w.endless||w.marksmanCrossing)return null;
 const root=new T.Group();root.name=canyon?'Lost Canyon service roads':'Winding Cliffs freight road';
 const ownedGeo=[],ownedMat=[],textures=[],signs=[],lines=[],cells=new Set(),samples=new Map(),step=24;
 const routes=canyon?['west','east','northEvac','exit','freight','cave'].map(id=>({points:c.paths[id],width:['west','east','exit'].includes(id)?180:110})).concat([{points:[[0,-1450,0],[-450,-1450,0],[-780,-1980,0]],width:160}]):[{points:c.paths.approach,width:190},{points:c.paths.lookout,width:185},{points:c.paths.alcoves,width:106},
  {points:[[0,-2450,0],[0,-2600,0]],width:180}];
 for(const path of routes)for(let i=1;i<path.points.length;i++){
  const a=path.points[i-1],b=path.points[i],dx=b[0]-a[0],dz=b[1]-a[1],length2=dx*dx+dz*dz;
  if(length2<1||a[2]!==0||b[2]!==0)continue;
  const line={a,dx,dz,length2,r:path.width/2};lines.push(line);
  for(let x=Math.floor((Math.min(a[0],b[0])-line.r-step)/step);x<=Math.ceil((Math.max(a[0],b[0])+line.r+step)/step);x++)
   for(let z=Math.floor((Math.min(a[1],b[1])-line.r-step)/step);z<=Math.ceil((Math.max(a[1],b[1])+line.r+step)/step);z++)cells.add(x+','+z);
 }
 const sample=(x,z)=>{
  const key=x+','+z;if(samples.has(key))return samples.get(key);
  let distance=2,rut=0;
  for(const l of lines){const t=Math.max(0,Math.min(1,((x-l.a[0])*l.dx+(z-l.a[1])*l.dz)/l.length2)),d=Math.hypot(x-l.a[0]-t*l.dx,z-l.a[1]-t*l.dz);distance=Math.min(distance,d/l.r);if(l.r>80)rut=Math.max(rut,Math.max(0,1-Math.abs(d-34)/8));}
  const value={edge:Math.max(0,Math.min(1,(1-distance)/.32)),rut};samples.set(key,value);return value;
 };
 const positions=[],colors=[],uv=[],sand=new T.Color('#c49b67'),road=new T.Color('#967142'),wheel=new T.Color('#78583b');
 for(const cell of cells){
  const [ix,iz]=cell.split(',').map(Number),x=ix*step,z=iz*step,cx=x+step/2,cz=z+step/2;
  if(!canyon&&cz<-2650&&cz>-3075)continue; // No visual shortcut across the locked freight ravine.
  if(!(w.segments||[]).some(o=>!o.nofloor&&Math.abs(cx-o.x)<o.w/2&&Math.abs(cz-o.z)<o.d/2))continue;
  if((w.obstacles||[]).some(o=>!o.invisible&&!o.nocol&&o.h>3&&(o.kind==='plat'?o.h-(o.slab||o.h+1):(o.y0||0))<3&&Math.abs(cx-o.x)<o.w/2+8&&Math.abs(cz-o.z)<o.d/2+8))continue;
  const points=[[x,z],[x+step,z],[x,z+step],[x+step,z+step]].map(([x,z])=>({x,z,...sample(x,z)}));
  if(points.every(p=>p.edge===0))continue;
  for(const n of [0,2,1,1,2,3]){const p=points[n],color=sand.clone().lerp(road,p.edge).lerp(wheel,p.rut*p.edge*.28);positions.push(p.x,2.4,p.z);colors.push(color.r,color.g,color.b);uv.push(p.x/130,p.z/130);}
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();ownedGeo.push(geo);
 const mat=campaignMaterial('soil',{vertexColors:true,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});ownedMat.push(mat);
 const pathMesh=new T.Mesh(geo,mat);pathMesh.name='Joined, worn freight road';pathMesh.receiveShadow=true;root.add(pathMesh);
 for(const s of c.signs){
  const n=new T.Group(),b=craftBuilder('hollow');n.position.set(s.x,s.y||0,s.z);root.add(n);signs.push(n);
  // Keep the post behind both label faces; coplanar wood obscures center letters.
  b.box(0,66,0,14,132,10,'wood');b.box(0,9,0,25,18,25,'stone');
  b.box(0,111,0,176,68,10,'dark');for(const y of [78,144])b.box(0,y,0,181,6,12,'wood');
  for(const x of [-85,85])b.box(x,111,0,6,68,12,'wood');
  for(const y of [82,139])for(const x of [-79,79])b.ball(x,y,7,2,'metal');
  // A strip of the same teal cloth marks this freight route in the landscape.
  b.box(0,70,10,17,17,2,'#437e7b');
  for(const part of b.finish()){ownedGeo.push(part.geo);const mesh=new T.Mesh(part.geo,part.material);mesh.castShadow=true;mesh.receiveShadow=true;n.add(mesh);}
  const canvas=document.createElement('canvas');canvas.width=640;canvas.height=224;const ctx=canvas.getContext('2d');ctx.fillStyle='#352a20';ctx.fillRect(0,0,640,224);ctx.textAlign='center';ctx.textBaseline='middle';
  for(let i=0;i<s.rows.length;i++){ctx.font='bold '+(i===0?34:29)+'px sans-serif';ctx.fillStyle=i===0?'#f6d98b':'#fff1d5';ctx.fillText(s.rows[i],320,44+i*69,610);}
  const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;textures.push(tex);
  const labelMat=new T.MeshBasicMaterial({map:tex,toneMapped:false});ownedMat.push(labelMat);const board=new T.PlaneGeometry(163,59);ownedGeo.push(board);
  for(const side of [-1,1]){const label=new T.Mesh(board,labelMat);label.position.set(0,111,side*7);label.rotation.y=side===1?0:Math.PI;n.add(label);}
 }
 const signals=[],cables=[];
 if(canyon){
  // A fitted lantern cage makes each authored signal post readable at rest and
  // while calling guards. Emissive cores add no extra scene lights.
  const coreGeo=new T.IcosahedronGeometry(12,0);ownedGeo.push(coreGeo);
  for(const cut of [false,true]){
   const n=new T.Group(),b=craftBuilder('hollow');root.add(n);cables.push({node:n,cut});
   const spans=cut?[[[0,350,-2680],[12,303,-2672]],[[0,235,-2600],[-8,270,-2598]]]:[[[0,350,-2680],[0,235,-2600]]];
   for(const [a,z]of spans)b.rod(a,z,2.4,'light');
   for(const part of b.finish()){ownedGeo.push(part.geo);const mesh=new T.Mesh(part.geo,part.material);mesh.castShadow=true;n.add(mesh);}
  }
  for(const [x,z,y,post]of [...window.BFLostCanyon.signalPosts.map(([x,z])=>[x,z,155,true]),[0,-2680,378,false]]){
   const n=new T.Group(),b=craftBuilder('hollow');n.position.set(x,0,z);root.add(n);
   if(post){b.box(0,8,0,29,16,29,'stone');b.box(0,70,0,14,130,14,'wood');b.box(0,128,0,77,7,13,'light');b.box(0,97,7,48,28,4,'cloth');}
   b.cyl(0,y-20,0,22,7,'metal');b.cyl(0,y+22,0,0,17,'metal',26);
   for(const dx of [-16,16])for(const dz of [-12,12])b.rod([dx,y-18,dz],[dx,y+15,dz],2.5,'gold');
   b.ring(0,y-16,0,19,2,'metal',Math.PI/2);b.ring(0,y+13,0,19,2,'metal',Math.PI/2);
   for(const part of b.finish()){ownedGeo.push(part.geo);const mesh=new T.Mesh(part.geo,part.material);mesh.castShadow=true;n.add(mesh);}
   const lightMat=new T.MeshBasicMaterial({color:'#70695b',toneMapped:false});ownedMat.push(lightMat);const core=new T.Mesh(coreGeo,lightMat);core.position.y=y;n.add(core);signals.push({node:n,core});
  }
 }
 const trail=canyon?null:prisonerRoad(root,g,ownedGeo,ownedMat);
 const state={root,pathMesh,signs,signals,cables,triangles:positions.length/9},key=canyon?'__CANYON_JOURNEY_ART':'__HOLLOW_JOURNEY_ART';window[key]=state;
 root.userData.tick=world=>{
  trail?.(window.BFHubDialogue?.active?.roadEye||world.p);
  for(const s of signs)s.visible=Math.hypot(s.position.x-world.p.x,s.position.z-world.p.z)<1150;
  const f=g.storyState?.flags||{},lit=f['lc.alarm.called']&&!f['lc.alarm'];
  for(const cable of cables)cable.node.visible=cable.cut===!!f['lc.alarm'];
  for(const s of signals){s.node.visible=Math.hypot(s.node.position.x-world.p.x,s.node.position.z-world.p.z)<1200;s.core.material.color.set(f['lc.alarm']?'#6bc59d':lit?'#ffb146':'#70695b');s.core.scale.setScalar(lit?1+.13*Math.sin(g.time*5):.8);}
 };
 root.userData.dispose=()=>{for(const x of ownedGeo)x.dispose();for(const x of ownedMat)x.dispose();for(const x of textures)x.dispose();if(window[key]===state)window[key]=null;};
 return root;
}
