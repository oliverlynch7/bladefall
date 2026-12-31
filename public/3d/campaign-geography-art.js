import * as T from './three.module.js';
import {campaignMaterial} from './campaign-materials.js?v=2187a';
// Navigation inlay follows the authored primary route and the real floor below.
// It stops at gaps; it never implies a bridge or changes collision.
let active=null,iceGrades=null;
function addGrades(parent,w){
 const strips=w.obstacles?.grades;if(!strips?.length||w.hub||w.trial)return;
 const positions=[],colors=[],uv=[];
 const arena=strips.some(r=>r.lo.arenaWalk),zone=w.geography?.zone||w.zone;
 const road=strips.some(r=>r.box),ice=w.frostScene==='officers';
 const finishes={outskirts:['soil','#a48e65'],hollow:['stone','#ce9656'],keep:['flagstone','#928779'],
  frost:w.area?['ice','#a2c8dd']:['snow','#e1e6df'],ember:['metal','#7e7065'],
  abyss:w.area?['stone','#918b82']:['wood','#a27b53'],palace:['marble','#cbb89a'],castle:['flagstone','#575268']};
 const [finish,tint]=ice?['snow','#91b5c4']:w.marksmanCrossing?['wood','#9a8058']:finishes[zone]||['stone','#a88a72'];
 const base=new T.Color(road?tint:({outskirts:'#968663',hollow:'#bd8657',keep:'#8d8782',frost:'#a5c7d9',ember:'#75655b',abyss:'#928877',palace:'#cfb48b',castle:'#76717c'})[w.geography?.zone||w.zone]||'#a88a72');
 for(const r of strips){
  const draw=(p,q,v,light)=>{
   const n=new T.Vector3().subVectors(new T.Vector3(...q),new T.Vector3(...p)).cross(new T.Vector3(...v).sub(new T.Vector3(...p)));
   for(const h of n.y<0?[p,v,q]:[p,q,v]){positions.push(...h);colors.push(base.r*light,base.g*light,base.b*light);uv.push(h[0]/145,h[2]/145)}
  };
  if(r.box){
   for(const poly of window.BFWalkGrades.faces(r)){
    for(const v of poly)v[1]+=1.8;
    for(let i=2;i<poly.length;i++)draw(poly[0],poly[i-1],poly[i],1);
   }
   continue
  }
  const xyz=(a,b,h)=>r.axis==='x'?[a,h,b]:[b,h,a];
  const low=r.base+1.8,high=low+r.rise;
  const a=xyz(r.start,r.left,low),b=xyz(r.start,r.right,low),c=xyz(r.end,r.right,high),d=xyz(r.end,r.left,high);
  draw(a,b,c,1);draw(a,c,d,1);
  draw(a,d,xyz(r.end,r.left,low),.68);draw(b,c,xyz(r.end,r.right,low),.68)
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();
 // The short sloping faces share the frost cap finish. Soften the
 // repeating hard normal breaks where the slope meets a flat tread.
 if(ice){
  const n=geo.getAttribute('normal'),v=new T.Vector3();
  for(let i=0;i<n.count;i++){
   v.fromBufferAttribute(n,i);v.y+=2;v.normalize();n.setXYZ(i,v.x,v.y,v.z);
  }
 }
 const opts={vertexColors:true,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1};
 const mat=ice?campaignMaterial(finish,opts):road?campaignMaterial(finish,{...opts,emissive:base,emissiveIntensity:.04,detailStrength:.85}):arena?campaignMaterial(({frost:'ice',ember:'metal',palace:'marble',hollow:'wood',castle:'flagstone'})[zone]||'stone',
  {...opts,emissive:base,emissiveIntensity:.24,detailStrength:.67}):new T.MeshLambertMaterial(opts);
 const mesh=new T.Mesh(geo,mat);if(ice)iceGrades=mesh;mesh.name='Walkable grades';mesh.receiveShadow=true;parent.add(mesh);
 const dispose=parent.userData.dispose;parent.userData.dispose=()=>{dispose?.();if(iceGrades===mesh)iceGrades=null;geo.dispose();mat.dispose()}
}
export function attachGeographyArt(parent,w){
 addGrades(parent,w);
 window.__CAMPAIGN_GEOGRAPHY_ART=null;const geo=w.geography;if(!geo||geo.zone!=='palace'||w.hub||w.trial||w.side||w.endless||w.delve||w.bonus||w.arena||w.briarBeta||w.devKeep||w.shipScene==='voyage'||['void','restored'].includes(w.finalStage))return;
 const root=new T.Group();root.name='Campaign route inlay';parent.add(root);
 const palette={outskirts:'#9f9267',hollow:'#ba916b',keep:'#948064',frost:'#b4d6de',ember:'#9d825b',abyss:'#bbac87',palace:'#93b8be',castle:'#978893'};
 const regal=['keep','palace','castle','ember'].includes(geo.zone),material=campaignMaterial(regal?'marble':'soil',{color:palette[geo.zone],roughness:1,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
 const geometry=new T.BoxGeometry(1,1,1),bins=new Map(),dummy=new T.Object3D();let samples=0;
 const height=(x,z,yRef=Infinity)=>{
  let h=-Infinity;
  for(const s of w.segments||[])if(!s.nofloor&&Math.abs(x-s.x)<s.w/2-4&&Math.abs(z-s.z)<s.d/2-4)h=0;
  for(const o of w.obstacles||[])if(o.kind==='plat'&&!o.shelfCatch&&o.h<=yRef+20&&Math.abs(x-o.x)<o.w/2-4&&Math.abs(z-o.z)<o.d/2-4)h=Math.max(h,o.h);
  return h;
 };
 // Keep tower flights and optional puzzle paths visually distinct from the main inlay.
 if(!(geo.zone==='castle'&&geo.area===1))for(const r of geo.routes)for(let i=1;i<r.points.length;i++){
  const a=r.points[i-1],b=r.points[i],length=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(length/34),yaw=Math.atan2(b[0]-a[0],b[1]-a[1]);
  for(let k=0;k<n;k++){
   const t=(k+.5)/n,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t,yRef=Number.isFinite(a[2])&&Number.isFinite(b[2])?a[2]+(b[2]-a[2])*t:Infinity,y=height(x,z,yRef);
   if(!Number.isFinite(y))continue;
   // Do not paint a long stripe over a room's furniture or up a staircase face.
   if((w.obstacles||[]).some(o=>o.kind!=='plat'&&o.h>y+5&&(o.y0||0)<y+50&&Math.abs(x-o.x)<o.w/2+48&&Math.abs(z-o.z)<o.d/2+20))continue;
   const key=Math.floor(x/500)+','+Math.floor(z/500);if(!bins.has(key))bins.set(key,[]);
   // Twin inset bands keep the floor material visible, including its stair edges.
   for(const side of [-1,1]){dummy.position.set(x+Math.cos(yaw)*side*50,y+3.4,z-Math.sin(yaw)*side*50);dummy.rotation.set(0,yaw,0);dummy.scale.set(regal?12:23,.8,length/n*.86);dummy.updateMatrix();bins.get(key).push(dummy.matrix.clone());}samples++;
  }
 }
 const groups=[];
 for(const [cell,matrices]of bins){const mesh=new T.InstancedMesh(geometry,material,matrices.length);matrices.forEach((m,i)=>mesh.setMatrixAt(i,m));mesh.computeBoundingSphere();mesh.receiveShadow=true;mesh.name='Inlaid route';root.add(mesh);groups.push({cell,mesh});}
 const prior=parent.userData.dispose;parent.userData.dispose=()=>{prior?.();geometry.dispose();material.dispose();for(const q of groups)q.mesh.dispose();if(active?.root===root)active=null;};active={root,groups};window.__CAMPAIGN_GEOGRAPHY_ART={samples,drawCalls:groups.length};updateGeographyArt(w);
}
export function updateGeographyArt(w){
 if(iceGrades)iceGrades.visible=window.__BF_META?.().camMode!=='far'||!window.BFFrostOfficers.underBridge(w.p);
 if(!active||!w.p)return;for(const q of active.groups){const [x,z]=q.cell.split(',').map(v=>(+v+.5)*500);q.mesh.visible=Math.hypot(x-w.p.x,z-w.p.z)<1250;}}
