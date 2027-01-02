import {buildUpperLift} from './transit3d.js?v=2550';
import {workshop} from './bellbridge-art.js?v=2458';
import {loadKit,ownKit} from './region-kits.js?v=2459';
import {updateLocalLights} from './scene-lights.js?v=2239';
import {craftReplacesDeco} from './campaign-craft-scene.js?v=2342';
import {upgradeCampaignKit} from './campaign-craft-kit.js?v=2342';
import {campaignMaterial} from './campaign-materials.js?v=2187a';
import {claimSurface} from './surface-regions.js?v=1972';
/* Frostfell: faceted opaque ice keeps the cave maze affordable in a browser. */
import * as THREE from './three.module.js';
import {GLTFLoader} from './jsm/loaders/GLTFLoader.js';
const kit=new Map(),dummy=new THREE.Object3D(),zero=new THREE.Matrix4().makeScale(0,0,0),CHUNK=360;
let pending,failed=false,active=null;
const hash=(x,z)=>{const v=Math.sin(x*12.9898+z*78.233)*43758.5453;return v-Math.floor(v)};
export const wantsFrost=w=>!failed&&w.zone==='frost'&&!w.hub&&!w.trial&&!w.arena&&!w.bonus&&new URLSearchParams(location.search).get('frostart')!=='0';
export const frostReady=()=>kit.size>=7;
export function loadFrost(){
  if(pending)return pending;
  pending=new Promise(resolve=>loadKit(new GLTFLoader(),'./frost-assets/frost-kit.glb',g=>{
    try{g.scene.updateMatrixWorld(true);g.scene.traverse(o=>{if(!o.isMesh)return;const geo=o.geometry.clone();geo.applyMatrix4(o.matrixWorld);const co=geo.attributes.color,mean=new THREE.Color(0,0,0);for(let i=0;i<co.count;i++){mean.r+=co.getX(i);mean.g+=co.getY(i);mean.b+=co.getZ(i)}mean.multiplyScalar(1/co.count);kit.set(o.name,{geo,mean,tri:(geo.index?.count||geo.attributes.position.count)/3});});if(!frostReady())throw Error('Incomplete Frostfell kit');upgradeCampaignKit(kit,'frost');}
    catch(e){failed=true;console.warn('[frost-art]',e)}resolve();
  },undefined,e=>{failed=true;console.warn('[frost-art] Original scenery fallback',e);resolve()}));return ownKit('frost',pending,()=>kit,()=>{kit.clear();pending=null;failed=false;});
}
const material=campaignMaterial('ice',{vertexColors:true,emissive:'#07111a'});
const snowMaterial=campaignMaterial('snow',{vertexColors:true}),woodMaterial=campaignMaterial('wood',{vertexColors:true}),rockMaterial=campaignMaterial('stone',{vertexColors:true});
const clothMaterial=campaignMaterial('cloth',{vertexColors:true}),metalMaterial=campaignMaterial('metal',{vertexColors:true}),plainMaterial=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8});
const crystalMaterial=campaignMaterial('ice',{vertexColors:true,emissive:'#10364c',roughness:.27});
function subtract(p,o){const a=Math.max(p.a,o.a),b=Math.min(p.b,o.b),c=Math.max(p.c,o.c),d=Math.min(p.d,o.d);if(a>=b||c>=d)return[p];return[{a:p.a,b:a,c:p.c,d:p.d},{a:b,b:p.b,c:p.c,d:p.d},{a,b,c:p.c,d:c},{a,b,c:d,d:p.d}].filter(q=>q.b-q.a>.05&&q.d-q.c>.05)}
export function buildFrost(scene,w){
  const outdoor=String(w.frostScene||'').startsWith('peaks:'),authored=!!w.frostScene;
  if(!kit.has('peakRock')){
    const install=(name,geo)=>{const col=new Float32Array(geo.attributes.position.count*3);col.fill(1);geo.setAttribute('color',new THREE.BufferAttribute(col,3));kit.set(name,{geo,mean:new THREE.Color(1,1,1),tri:(geo.index?.count||geo.attributes.position.count)/3});};
    install('drift',new THREE.IcosahedronGeometry(.5,0));install('barrel',new THREE.CylinderGeometry(.45,.4,1,10));install('peakRock',new THREE.CylinderGeometry(.43,.64,1,7,1));install('pine',new THREE.ConeGeometry(.5,1,7));install('trunk',new THREE.CylinderGeometry(.07,.10,1,6));
  }
  const root=new THREE.Group();root.name=outdoor?'Frostfell · Snowbound Peaks':w.frostScene==='officers'?'Frostfell · Officers’ Cavern':authored?'Frostfell · Deep Ice Caves':'Frostfell · The Crystal Labyrinth';
  const bins=new Map(),obstacles=new WeakSet(),walls=new WeakSet(),caps=new Map(),roofs=new Map(),fade=[],glows=[],bodies=new Set();let floors=0,target=null,source=null;
  function add(name,x,y,z,sx=1,sy=sx,sz=sx,color=null,rot=0,obstacle=null,finish=null){const cell=target||Math.floor(x/CHUNK)+','+Math.floor(z/CHUNK),key=cell+'|'+name+'|'+(finish||'');if(!bins.has(key))bins.set(key,{cell,name,finish,list:[]});bins.get(key).list.push({x,y,z,sx,sy,sz,color,rot,obstacle:obstacle||source});}
  function cap(o,top,isWall){
    const key=Math.round(top*10),laid=caps.get(key)||[];caps.set(key,laid);let pieces=[{a:o.x-o.w/2,b:o.x+o.w/2,c:o.z-o.d/2,d:o.z+o.d/2}];for(const old of laid)pieces=pieces.flatMap(p=>subtract(p,old));
    for(const p of pieces){const x=(p.a+p.b)/2,z=(p.c+p.d)/2,ww=p.b-p.a,dd=p.d-p.c;
      add('snow',x,top+.55,z,ww,1.2,dd,isWall?'#d7e8ed':w.frostScene==='officers'?'#91b5c4':outdoor?'#e1e6df':['#91bdd1','#a1cadb','#b3d5e2','#9ac4d7'][Math.floor(hash(x,z)*4)],0,isWall?o:null);floors++;laid.push(p);
      if(!outdoor&&!isWall&&ww>65&&dd>65&&hash(x,z)<.22)add('snow',x,top+1.3,z,Math.min(ww,dd)*.68,.3,1.1,'#6c9bb4',hash(z,x)*1.5);
    }
  }
  const surfaces=new Map();
  function surface(o,base,top){
    if(o.terrain||o.caveWall||o.kind==='col')return rawSurface(o,base,top);
    for(const part of claimSurface(surfaces,{...o,w:o.w||20,d:o.d||o.w||20},base+':'+top))rawSurface(part,base,top);
  }
  function rawSurface(o,base,top){
    const ww=o.w||20,dd=o.d||ww,h=Math.max(1,top-base),key=[o.x,o.z,ww,dd,base,top].join(',');if(bodies.has(key))return;bodies.add(key);
    add(o.caveWall?'wall':outdoor&&(o.mountainPath||o.terrain)?'cliffFace':'slab',o.x,base+h/2,o.z,ww,h,dd,o.caveWall?null:(w.frostScene&&o.c?'#806c52':'#52849f'),0,o.caveWall?o:null);cap({...o,w:ww,d:dd},top,!!o.caveWall);
    // Crystals grow on inaccessible wall crowns, not on the floor of the maze.
    if(o.caveWall&&hash(o.x,o.z)<.22)add('crystal',o.x,top+1,o.z,ww*.68,25+hash(o.z,o.x)*28,dd*.68);
  }
  for(const s of w.segments||[])if(!s.nofloor)surface(s,-22,0);
  const solids=(w.obstacles||[]).filter(o=>!o.autoCol&&!o.invisible&&!o.treeCol&&!o.pillarCol);
  const peakBodies=new Set();
  for(const o of solids){source=authored?o:null;const top=o.h||1,base=outdoor&&o.mountainPath?-120:(o.y0??(o.kind==='plat'?Math.min(0,top-16):0));surface(o,base,top);obstacles.add(o);
    if(outdoor&&o.corniceRidge){
      // Faceted native Frostfell stone breaks up the square silhouette of the
      // playable collision top. Keep the snow lip aligned to that top.
      // Hide the rock skirt and snow lip together with their landing.
      add('peakRock',o.x,top-39,o.z,o.w*1.25,83,o.d*1.22,'#677f8e',hash(o.z,o.x)*1.8);
      for(let j=0;j<5;j++){const a=j*2.4+hash(o.x,o.z)*3,dx=Math.cos(a)*o.w*.36,dz=Math.sin(a)*o.d*.34;
        add('drift',o.x+dx,top+3,o.z+dz,Math.min(51,o.w*.31),9+hash(dx,dz)*5,Math.min(47,o.d*.34),j%2?'#eef3ee':'#d1e3e8',a);
      }
    }
    if(outdoor&&(o.terrain||(o.mountainPath&&hash(o.x,o.z)<.13))){const peakKey=[o.x,o.z,o.w,o.d,top].join(',');if(peakBodies.has(peakKey))continue;peakBodies.add(peakKey);const h=Math.max(100,top+120);
      // Never swing the long axis of a cliff skirt onto an adjacent trail.
      // The straight slab already carries the full height of the wall.
      const narrow=o.terrain&&Math.max(o.w,o.d)>Math.min(o.w,o.d)*1.3;
      add('peakRock',o.x,top-h*.5-4,o.z,o.w*(narrow?.95:1.35),h,o.d*(narrow?.95:1.35),'#6e8490',narrow?0:hash(o.x,o.z)*2);}
  }source=null;
  for(const o of w.walls||[]){if(o.invisible)continue;surface({...o,caveWall:true},o.y0||0,(o.y0||0)+(o.h||1));walls.add(o);}
  for(const d of w.deco||[]){if(craftReplacesDeco(d,w))continue;source=authored?{...d,h:(d.y0||0)+(d.h||0)}:null;const ww=d.w||20,dd=d.d||ww,hh=d.h||20,y=d.y0||0,r=hash(d.x,d.z);
    if(d.kind==='officerBanner'){add('trunk',d.x,y+hh*.5,d.z,130,hh,130,'#515b61');add('slab',d.x,y+hh*.7,d.z+9,ww,hh*.5,5,'#263e4e',0,null,'cloth');add('slab',d.x,y+hh*.7,d.z+13,12,hh*.42,3,'#a8b8bd',0,null,'cloth');for(const dx of [-ww*.47,ww*.47])add('slab',d.x+dx,y+hh*.7,d.z+13,5,hh*.5,3,'#899aa3',0,null,'cloth');continue;}
    if(d.kind==='iceResearch'){
      add('slab',d.x,y+hh-6,d.z,ww,12,dd,'#8a775c',0,null,'wood');for(const dx of [-ww*.4,ww*.4])for(const dz of [-dd*.35,dd*.35])add('slab',d.x+dx,y+hh*.45,d.z+dz,9,hh*.9,9,'#665844',0,null,'wood');
      if(hh>90){for(let j=0;j<3;j++){add('slab',d.x,y+30+j*32,d.z,ww,5,dd,'#937b59',0,null,'wood');for(let k=0;k<5;k++)add('slab',d.x-ww*.35+k*ww*.16,y+42+j*32,d.z,ww*.11,20,dd*.6,k%2?'#837855':'#586f7b',0,null,'cloth');}}
      else{add('slab',d.x-ww*.18,y+hh+2,d.z,45,3,35,'#d3c8a5',0,null,'plain');add('barrel',d.x+ww*.25,y+hh+14,d.z,20,28,20,'#77abb7',0,null,'plain');add('barrel',d.x+ww*.25,y+hh+29,d.z,14,3,14,'#b9b59e',0,null,'metal');}continue;
    }
    if(d.kind==='mountainCamp'){
      for(const dx of [-40,40]){add('barrel',d.x+dx,y+24,d.z,38,48,38,'#7b6145');for(const dy of [9,37])add('barrel',d.x+dx,y+dy,d.z,40,5,40,'#47545b',0,null,'metal');}
      add('slab',d.x+10,y+9,d.z+70,130,14,30,'#877254',0,null,'wood');
      for(let j=0;j<7;j++){const a=j*Math.PI*2/7;add('drift',d.x+Math.cos(a)*28,y+5,d.z+135+Math.sin(a)*28,22,15,21,'#596c75',a);}add('drift',d.x,y+5,d.z+135,35,7,30,'#302d2a');continue;
    }
    if(d.kind==='mountainBoulder'){add('drift',d.x,y+hh*.35,d.z,ww,hh,dd,'#728792',r*3);add('drift',d.x-ww*.06,y+hh*.66,d.z,ww*.9,hh*.38,dd*.86,'#e1e6df',r*3);continue;}
    if(d.kind==='snowPine'){
      add('trunk',d.x,y+hh*.4,d.z,ww,hh*.8,dd,'#756348');
      for(let j=0;j<3;j++){add('pine',d.x,y+hh*(.45+j*.2),d.z,ww*(1-j*.2),hh*.55,dd*(1-j*.2),'#48686a');add('pine',d.x,y+hh*(.47+j*.2),d.z,ww*(.86-j*.18),hh*.51,dd*(.86-j*.18),'#d6e4df');}continue;
    }
    if(d.kind==='mountainAwning'){
      target='roof'+roofs.size;roofs.set(target,d);
      add('slab',d.x,y+hh/2,d.z,ww,hh,dd,d.c||'#ad9c7f',0,null,'wood');
      add('snow',d.x,y+hh+.5,d.z,ww,1,dd,'#e1e6df');
      target=null;continue;
    }
    if(d.kind==='caveroof'){
      target='roof'+roofs.size;roofs.set(target,d);add('roof',d.x,y+hh/2,d.z,ww,hh,dd);target=null;
      // Ice ribs echo the destination arch at a few narrow, low-floor passages.
      if(ww>160&&ww<420&&r<.18){const floor=solids.filter(o=>!o.caveWall&&Math.abs(o.x-d.x)<o.w/2&&Math.abs(o.z-d.z)<o.d/2).reduce((h,o)=>Math.max(h,o.h),0);if(floor<130)add('arch',d.x,y-45,d.z,ww/2,50,22,'#93c7dd');}
      continue;
    }
    if(solids.some(o=>o.x===d.x&&o.z===d.z&&o.w===ww&&o.d===dd&&Math.abs(o.h-y-hh)<3))continue;
    if(d.theme==='frost'||d.kind==='standstone'||d.kind==='tree'){
      if(d.lead===false)continue;
      if(hh>45){add('crystal',d.x,y,d.z,ww,hh/2.8,dd);if(r<.2)glows.push(new THREE.Vector3(d.x,y+hh*.45,d.z));}
      else add('rubble',d.x,y,d.z,ww,Math.min(hh,26),dd);
    }else if(d.kind==='rock')add('rubble',d.x,y,d.z,ww,hh,dd);
    else if(hh<4&&ww>60)continue;
    else{add('slab',d.x,y+hh/2,d.z,ww,hh,dd,d.kind==='mountainTimber'?(d.c||'#8a7355'):hh>40?'#447f9c':'#9bc9db',0,null,d.kind==='mountainTimber'?'wood':null);if(hh>18)add('snow',d.x,y+hh+.5,d.z,ww,1,dd);}
  }
  source=null;
  let snowCover=null;
  if(outdoor&&w.peaks){
    snowCover=new THREE.Group();snowCover.name='Buried cave · sliding cornice';
    const geo=new THREE.IcosahedronGeometry(1,1),colors=['#d9e9ed','#edf3ed','#bed7df','#e5f0ef'];
    for(const [j,dx,dy,dz,sx,sy,sz]of [[0,0,0,0,148,72,47],[1,-79,29,9,72,49,39],[2,80,20,-5,75,52,40],[3,3,55,12,92,36,35]]){
      const mesh=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({color:colors[j],flatShading:true}));mesh.position.set(dx,dy,dz);mesh.scale.set(sx,sy,sz);mesh.userData.rest=mesh.position.clone();mesh.castShadow=true;mesh.receiveShadow=true;snowCover.add(mesh);
    }
    const dust=new THREE.InstancedMesh(geo,snowCover.children[1].material,42);
    dust.frustumCulled=false;dust.visible=false;snowCover.add(dust);
    root.add(snowCover);
  }
  const groups=new Map();let triangles=0,instances=0;
  for(const {cell,name,finish,list} of bins.values()){
    if(!groups.has(cell)){const g=new THREE.Group();g.userData.cell=cell;g.userData.roof=roofs.get(cell)||null;groups.set(cell,g);root.add(g)}const rec=kit.get(name),m=new THREE.InstancedMesh(rec.geo,finish==='wood'?woodMaterial:finish==='cloth'?clothMaterial:finish==='metal'?metalMaterial:finish==='plain'?plainMaterial:finish==='stone'?rockMaterial:name==='crystal'?crystalMaterial:['snow','drift'].includes(name)?snowMaterial:['barrel','trunk'].includes(name)?woodMaterial:['peakRock','rubble'].includes(name)?rockMaterial:material,list.length),col=new THREE.Color();m.name='Frost '+name;
    for(let i=0;i<list.length;i++){const d=list[i];dummy.position.set(d.x,d.y,d.z);dummy.scale.set(d.sx,d.sy,d.sz);dummy.rotation.set(0,d.rot,0);dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix);col.set(d.color||'#ffffff');if(d.color){col.r/=Math.max(.015,rec.mean.r);col.g/=Math.max(.015,rec.mean.g);col.b/=Math.max(.015,rec.mean.b)}m.setColorAt(i,col);if(d.obstacle)fade.push({mesh:m,index:i,o:d.obstacle,matrix:dummy.matrix.clone(),hidden:false});}
    m.userData.artMatrices=m.instanceMatrix.array.slice();m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true;m.computeBoundingSphere();m.castShadow=name!=='snow'&&name!=='roof';m.receiveShadow=true;m.userData.tri=list.length*rec.tri;groups.get(cell).add(m);triangles+=m.userData.tri;instances+=list.length;
  }
  scene.traverse(o=>{if(o.isLight){if(o.userData._w3dOrig==null)o.userData._w3dOrig=o.intensity;o.intensity=o.userData._w3dOrig*(o.isAmbientLight?.72:.18)}});
  const oldFog=scene.fog;scene.fog=new THREE.Fog(outdoor?'#abcbdc':'#25485c',outdoor?800:500,outdoor?2400:2000);
  root.add(new THREE.HemisphereLight('#daf3ff','#506b8a',.55));
  const sun=new THREE.DirectionalLight('#d3edff',1.8);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-740,right:740,top:740,bottom:-740,near:1,far:2600});sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=1.4;sun.shadow.bias=-.0002;root.add(sun,sun.target);
  const lights=[0,1,2].map(()=>{const l=new THREE.PointLight('#5bc8ff',800,210,1.6);root.add(l);return l});
  const counts={frostArt:true,artObstacles:true,floorTiles:floors,totalTriangles:triangles,instances,chunks:groups.size,visibleTriangles:0,visibleDrawCalls:0};
  const owned=[],station=outdoor&&window.BFTransit?.landing?buildUpperLift(root,workshop,owned):null;
  active={station,root,groups,obstacles,walls,sun,counts,fade,glows,lights,snowCover};window.__FROST_ART_ACTIVE=true;
  root.userData.dispose=()=>{for(const item of owned)item.dispose?.();scene.fog=oldFog;sun.shadow.map?.dispose();if(active?.root===root)active=null;window.__FROST_ART_ACTIVE=false;};return {group:root,counts};
}
export function updateFrost(w){
  if(!active||!w.p)return;
  // The page shot crosses several visibility cells. Keep both ends loaded
  // throughout, even with the reduced gameplay draw distance.
  const paper=window.BFAerth?.shot?.focus;
  const a=active,insert=paper||(w.peaks||String(w.frostScene).startsWith('caves:'))&&window.BFHubDialogue?.active?.roadEye,p=insert||w.p,meta=window.__BF_META?.(),low=meta?.quality==='low',range=paper?1560:low?720:1080,fps=meta?.camMode==='fps';let tris=0,calls=0;
  a.station?.(w.p,w.eye);
  if(a.snowCover){
    const slide=window.BFSnowbound.breakaway(w.peaks,w.peaksTime??w.time,!!w.storyState?.flags?.['ff.reflect.open']);
    const bank=a.snowCover;
    bank.visible=slide<1&&!window.BFSnowbound.snowBlocksView(w);
    if(bank.visible){
      // The cable lets go of the upper bank first. Break the load into
      // tumbling pieces instead of translating the whole drift as a block.
      bank.position.set(-260,795,-5245);
      for(let i=0;i<4;i++){
        const lump=bank.children[i],start=lump.userData.rest;
        const u=Math.min(1,Math.max(0,(slide-[.16,.08,.12,0][i])*1.25));
        const fall=u*u,side=i===1?-1:1;
        lump.rotation.set(-.76*u,side*.31*u,side*-.83*u);
        lump.position.set(start.x+side*(89*u+106*fall),start.y+Math.sin(Math.PI*u)*13-184*fall,start.z+u*(43+12*i));
      }
      const cloud=bank.children[4];
      cloud.visible=slide>.2;
      if(cloud.visible){
        for(let j=0;j<cloud.count;j++){
          const t=Math.min(1,Math.max(0,(slide-.21-(j*17%31)*.01)*2.12));
          const r=(j%3?6:19)*Math.sin(Math.PI*t);
          dummy.position.set(j*83%218-108+(j%2?1:-1)*101*t,-23+Math.sin(t*Math.PI)*(50+j*9%78)-56*t*t,39+96*t);
          dummy.scale.set(r*1.34,r,r);dummy.rotation.set(t,j+t*2,j);
          dummy.updateMatrix();cloud.setMatrixAt(j,dummy.matrix);
        }
        cloud.instanceMatrix.needsUpdate=true;
      }
    }
  }
  for(const [cell,g] of a.groups){const roof=g.userData.roof,[cx,cz]=roof?[roof.x,roof.z]:cell.split(',').map(n=>(+n+.5)*CHUNK);g.visible=Math.hypot(cx-p.x,cz-p.z)<range+CHUNK*.72;
    if(g.visible&&roof&&!fps&&w.eye&&w.eye.y>roof.y0-30&&(!roof.underPlayerOnly||p.y<roof.y0-10)&&Math.abs(p.x-roof.x)<roof.w/2+180&&Math.abs(p.z-roof.z)<roof.d/2+230)g.visible=false;
    if(g.visible)for(const m of g.children){tris+=m.userData.tri;calls++}
  }
  const tunnel=w.frostScene==='officers'&&meta?.camMode==='far'&&window.BFFrostOfficers.underBridge(p);
  const below=w.peaks&&window.BFSnowbound?.underAnchor(p);
  for(const f of a.fade){
    const o=f.o;
    const underRoof=o.roofShard&&p.y<o.h-50&&Math.abs(p.x-o.x)<o.w/2+90&&Math.abs(p.z-o.z)<o.d/2+230;
    const deck=tunnel&&o.arenaWalk&&o.y0>p.y+41&&Math.abs(o.x-p.x)<o.w/2+238&&o.z-o.d/2<p.z+315;
    const hidden=deck||!!(below&&o.overCave)||underRoof||!insert&&w.peaks?.corniceFilm==null&&window.BFCameraOcclusion.blocks(w,o,o.y0??Math.min(0,o.h-18),o.h,window.__BF_META?.().camMode,8);if(hidden!==f.hidden){f.mesh.setMatrixAt(f.index,hidden?zero:f.matrix);f.mesh.instanceMatrix.needsUpdate=true;f.hidden=hidden;}}
  a.counts.visibleTriangles=tris;a.counts.visibleDrawCalls=calls;
  updateLocalLights(a,a.glows,p,300,800,low,false);
  const x=Math.round(p.x/250)*250,z=Math.round(p.z/250)*250,y=Math.round(p.y/200)*200,key=x+','+z+','+low+','+y;if(a.shadow!==key){a.sun.position.set(x-450,y+1200,z+500);a.sun.target.position.set(x,y,z);a.sun.target.updateMatrixWorld();a.shadow=key;window.__FROST_SHADOW_DIRTY=true;}
}
window.__frostObstacleDrawn=o=>!!active&&active.obstacles.has(o);
window.__frostWallDrawn=o=>!!active&&active.walls.has(o);
