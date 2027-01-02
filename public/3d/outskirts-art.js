import {loadKit,ownKit} from './region-kits.js?v=2459';
import {buildBriarJourneyArt} from './briar-journey-art.js?v=2409h';
import {craftReplacesDeco} from './campaign-craft-scene.js?v=2342';
import {upgradeCampaignKit} from './campaign-craft-kit.js?v=2342';
import {loadBriarTrees,briarTreesReady,campaignTreesReady,buildCampaignTrees} from './briar-trees.js?v=2182f';
import {campaignMaterial} from './campaign-materials.js?v=2187a';
import {claimBox,claimSurface} from './surface-regions.js?v=2426';
import {buildWoodsRootArt} from './woods-root-art.js?v=2154';
import {buildWoodsSignalArt} from './woods-signal-art.js?v=2181b';
/* Outskirts: original Blender kit, fitted to the game's existing geometry.
   No gameplay mutation. Static scenery is instanced in spatial chunks. */
import * as THREE from './three.module.js';
import {GLTFLoader} from './jsm/loaders/GLTFLoader.js';
const kit=new Map();let pending=null,failed=false;
const CHUNK=400,white=new THREE.Color('white'),dummy=new THREE.Object3D();
const hash=(x,z)=>{const n=Math.sin(x*12.9898+z*78.233)*43758.5453;return n-Math.floor(n)};
let active=null;
export function wantsOutskirts(w){return !failed && new URLSearchParams(location.search).get('outskirtsart')!=='0' && w.zone==='outskirts'&&!w.hub&&!w.trial&&!w.arena&&!w.bonus;}
export function outskirtsReady(){return kit.size>=11&&briarTreesReady();}
export function loadOutskirts(){
  if(pending)return pending;
  pending=new Promise((resolve,reject)=>loadKit(new GLTFLoader(),'./outskirts-assets/outskirts-kit.glb',g=>{
    g.scene.updateMatrixWorld(true);g.scene.traverse(o=>{if(!o.isMesh)return;const geo=o.geometry.clone();geo.applyMatrix4(o.matrixWorld);geo.computeBoundingBox();let mean=new THREE.Color(0,0,0);const co=geo.attributes.color;for(let i=0;i<co.count;i++){mean.r+=co.getX(i);mean.g+=co.getY(i);mean.b+=co.getZ(i)}mean.multiplyScalar(1/co.count);kit.set(o.name,{geo,mean,tri:(geo.index?.count||geo.attributes.position.count)/3});});
    if(kit.size!==10){failed=true;resolve();return;}
    // Seven-sided grassy banks: 14 triangles each, shared and instanced at the valley edge.
    const geo=new THREE.ConeGeometry(.5,1,7,1,false).toNonIndexed();geo.translate(0,.5,0);
    const colors=[],mean=new THREE.Color(0,0,0),p=geo.attributes.position;
    for(let i=0;i<p.count;i++){const c=new THREE.Color(p.getY(i)>.1?'#7c8651':'#676f43');colors.push(c.r,c.g,c.b);mean.add(c);}
    mean.multiplyScalar(1/p.count);geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geo.computeBoundingBox();
    kit.set('bank',{geo,mean,tri:p.count/3});upgradeCampaignKit(kit,'briar');resolve();
  },undefined,e=>{failed=true;console.warn('[outskirts-art] asset unavailable; using original scenery',e);resolve();})).then(()=>loadBriarTrees());return ownKit('outskirts',pending,()=>kit,()=>{kit.clear();pending=null;failed=false;});
}
function makeGrain(){const c=document.createElement('canvas');c.width=c.height=128;const ctx=c.getContext('2d'),im=ctx.createImageData(128,128);for(let i=0;i<128*128;i++){const v=205+Math.floor(hash(i,55)*50);im.data.set([v,v,v,255],i*4)}ctx.putImageData(im,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;return t;}
const grain=makeGrain();const material=new THREE.MeshLambertMaterial({vertexColors:true,map:grain});
const finishes=Object.fromEntries(['stone','masonry','wood','soil','grass'].map(kind=>[kind,campaignMaterial(kind,{vertexColors:true})]));
const materialKinds={brick:'masonry',tile:'stone',timber:'wood',palisade:'wood',crate:'wood',rubble:'stone'};
function builder(root){
  const bins=new Map(),structures=[],lamps=[];let destination=null;
  function add(name,x,y,z,sx=1,sy=sx,sz=sx,color=null,rot=0,finish=null){
    const cell=destination||`${Math.floor(x/CHUNK)},${Math.floor(z/CHUNK)}`;
    const surface=finish||materialKinds[name]||null,key=cell+'|'+name+'|'+surface;if(!bins.has(key))bins.set(key,{cell,name,surface,list:[]});
    bins.get(key).list.push({x,y,z,sx,sy,sz,color,rot});
  }
  function solid(o,c='#726754',wood=false){
    const w=o.w||20,d=o.d||w,b=o.y0||0,h=o.kind==='plat'?Math.max(1,o.h-b):(o.h||1),top=b+h;
    const body=Math.max(.4,h-(!wood&&h>=18?1.2:.6));
    add(wood?'timber':'tile',o.x,b+body/2,o.z,Math.max(1,w-.8),body,Math.max(1,d-.8),wood&&w>100&&d>80?'#988362':c);
    if(h<18)return;
    const rows=Math.min(7,Math.max(1,Math.round(h/17))),rh=h/rows;
    if(wood){
      for(const side of [-1,1]){
        add('timber',o.x+side*(w/2-3),b+h/2,o.z,6,h,d+1,'#413325');
        add('timber',o.x,b+h*.28,o.z+side*d/2,w,5,3,'#33281e');
        add('timber',o.x,b+h*.76,o.z+side*d/2,w,5,3,'#33281e');
      }
      return;
    }
    for(let row=0;row<rows;row++){
      for(const side of [-1,1])for(const axis of [0,1]){
        const length=axis?d:w,cols=Math.max(1,Math.ceil(length/29)),bw=length/cols;
        for(let i=0;i<cols;i++){
          const u=-length/2+(i+.5)*bw,shade=['#8c8067','#96896f','#827962','#a09175'][Math.floor(hash(o.x+i+row*17,o.z+side)*4)];
          add('brick',o.x+(axis?side*(w/2-.8):u),b+(row+.5)*rh,o.z+(axis?u:side*(d/2-.8)),axis?2:bw-.7,rh-.7,axis?bw-.7:2,shade);
        }
      }
    }
    add('tile',o.x,top-.6,o.z,Math.max(1,w-.4),1.2,Math.max(1,d-.4),'#9a8a6b');
  }
  return {add,solid,lamps,structures,
    structure(o,fn){destination='s'+structures.length;structures.push({id:destination,o});fn();destination=null},
    finish(){const groups=new Map();let triangles=0,instances=0;
      for(const {cell,name,surface,list} of bins.values()){
        let g=groups.get(cell);if(!g){g=new THREE.Group();g.name='Outskirts '+cell;g.userData.cell=cell;groups.set(cell,g);root.add(g)}
        const rec=kit.get(name),m=new THREE.InstancedMesh(rec.geo,finishes[surface]||material,list.length);
        const col=new THREE.Color();
        for(let i=0;i<list.length;i++){const d=list[i];dummy.position.set(d.x,d.y,d.z);dummy.scale.set(d.sx,d.sy,d.sz);dummy.rotation.set(0,d.rot,0);dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix);
          if(d.color){col.set(d.color);col.r/=Math.max(.015,rec.mean.r);col.g/=Math.max(.015,rec.mean.g);col.b/=Math.max(.015,rec.mean.b);}else col.copy(white);m.setColorAt(i,col)}
        m.matrixAutoUpdate=false;m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true;m.computeBoundingSphere();m.frustumCulled=true;m.castShadow=!['tile','grass','crop'].includes(name);m.receiveShadow=true;m.userData.tri=rec.tri*list.length;g.add(m);triangles+=m.userData.tri;instances+=list.length;
      }
      for(const s of structures){s.group=groups.get(s.id);if(s.group)s.group.userData.obstacle=s.o}
      for(const g of groups.values()){
        const ob=g.userData.obstacle,a=ob?null:g.userData.cell.split(',').map(Number);
        g.userData.rangeBounds=ob?{x:ob.x,z:ob.z,r:Math.max(ob.w||10,ob.d||10)*.6}:{x:(a[0]+.5)*CHUNK,z:(a[1]+.5)*CHUNK,r:CHUNK*.72};
      }
      return {groups:[...groups.values()],structures,triangles,instances,lamps};
    }};
}
const covers=(s,x,z,margin=0)=>Math.abs(x-s.x)<=s.w/2+margin&&Math.abs(z-s.z)<=s.d/2+margin;
import {homefields} from './briar-vista.js?v=2426';
export function buildOutskirts(scene,w){
  const matureTrees=[];const root=new THREE.Group();root.name='Outskirts authored art';const B=builder(root),add=B.add;
  const woods=w.area===1||w.side||(w.delve&&w.theme==='forest'),boss=w.area<0,segs=(w.segments||[]).filter(s=>!s.nofloor&&s.w>8&&s.d>8),paths=segs.filter(s=>s.path);
  const journey=!!window.__BF3?.G?.briarJourney&&!w.side&&!w.delve&&!w.briarBeta&&!boss;
  const soil=woods?'#657246':boss?'#7c8150':'#80984f';let floors=0,roads=0;
  const done=[],surfaces=new Map();
  for(const s of segs.flatMap(s=>claimSurface(surfaces,s))){
    const tile=s.geography?180:s.meadow&&!s.path?72:36;
    const nx=Math.ceil(s.w/tile),nz=Math.ceil(s.d/tile),dx=s.w/nx,dz=s.d/nz;
    for(let ix=0;ix<nx;ix++)for(let iz=0;iz<nz;iz++){
      const x=s.x-s.w/2+(ix+.5)*dx,z=s.z-s.d/2+(iz+.5)*dz;
      if(done.some(r=>x-dx/2>=r.x-r.w/2&&x+dx/2<=r.x+r.w/2&&z-dz/2>=r.z-r.d/2&&z+dz/2<=r.z+r.d/2))continue;
      const road=!journey&&(s.path||paths.some(p=>covers(p,x,z))||(w.bruteOrchard&&Math.abs(x-Math.sin(z*.004)*110)<105)),r=hash(x,z);
      const c=road?['#b6a278','#b9a67b','#b29e74','#beaa7e'][Math.floor(r*4)]:(w.bruteOrchard?['#71754b','#70734b','#74764e','#6e734b'][Math.floor(r*4)]:soil);
      add(road&&!s.meadow?'brick':'tile',x,.45,z,road&&!s.meadow?dx-.5:dx,2,road&&!s.meadow?dz-.5:dz,c,0,road?'soil':'grass');floors++;if(road)roads++;
      const millWater=journey&&!woods&&x>55&&x<425&&z<-2020&&z>-2310;
      if(!road&&!millWater&&r<.055){add('grass',x,2,z,25,25+hash(z,x)*12,25,woods?'#777344':null,r*6.28)}
      if(!road&&r>.982)add('rubble',x,1.8,z,18,10,18,null,r*6.28);
    }
    done.push(s);
  }
  // Chunked edging follows actual segment bounds; crossings and bridges stay open.
  for(const s of segs.filter(s=>s.district&&!s.meadow)){
    for(const side of [-1,1])for(let z=s.z-s.d/2+18;z<s.z+s.d/2;z+=38){
      const x=s.x+side*(s.w/2-7);if(segs.some(o=>o!==s&&covers(o,x+side*16,z,12)))continue;
      add('brick',x,5,z,13,10,35,'#625b4b');
      if(hash(x,z)<.30)add('grass',x-side*18,2,z,28,32,28,woods?'#777546':null);
    }
  }
  const obstacles=new WeakSet(),deco=w.deco||[],platformSurfaces=new Map();
  for(const o of w.obstacles||[]){
    if(o.autoCol||o.treeCol||o.pillarCol||o.invisible||o.h<=0)continue;
    // A structure deco is the visible owner of this matching collider.
    if(o.structure||o.craftOwned){obstacles.add(o);continue;}
    // A taller base can share its top with a wider decorative stone sleeve.
    // Keep only the exposed stem beneath that sleeve.
    if(o.kind==='col'){
      const sleeve=deco.find(d=>d.kind==='standstone'&&d.lead!==false&&d.x===o.x&&d.z===o.z&&d.w>=o.w&&d.d>=o.d&&d.y0>0&&d.y0+d.h===o.h);
      if(sleeve){B.solid({...o,h:sleeve.y0+1});obstacles.add(o);continue;}
    }
    if(o.orchardStair){B.solid(o,'#8b704c',true);obstacles.add(o);continue;}
    const pieces=o.kind==='plat'?claimSurface(platformSurfaces,o,'top:'+o.h):[o];
    B.structure(o,()=>{for(const o of pieces){if(o.earth){
      const base=o.y0||0,h=o.h-base;
      add('cliffFace',o.x,base+h/2,o.z,o.w-.8,h,o.d-.8,'#665b40');
      add('tile',o.x,o.h+.4,o.z,o.w,1.5,o.d,o.path?'#a3916c':'#777747');
    }else B.solid(o,woods?'#67694f':'#756950',!!(o.root||o.canopy||o.interior));}});
    obstacles.add(o);
  }
  // Granary roof trim stays on the exterior, but the open barn aisle must not be
  // hidden by an overhead camera looking through its southern frame.
  const granaryRoof=deco.filter(d=>d.granaryRoof);
  if(granaryRoof.length)B.structure({granaryRoof:true,x:1150,z:90,w:570,d:510,h:280},()=>{
    for(const d of granaryRoof.filter(d=>!craftReplacesDeco({craftHidden:d.w!==80},w)))add('timber',d.x,(d.y0||0)+d.h/2,d.z,d.w,d.h,d.d||d.w,d.c);
  });
  const fixtures=[];
  for(const d of deco){if(craftReplacesDeco(d,w))continue;
    if(d.granaryRoof)continue;
    const kind=d.kind;if(d.lead===false||(kind==='tree'&&d.lead!==true))continue;
    const y=d.y0||0,ww=d.w||8,hh=d.h||1,dd=d.d||ww,r=hash(d.x,d.z);
    if(kind==='tree'){
      const h=(d.trunkH||0)+hh+30,base=y-(d.trunkH||0),sc=h/3.5;
      matureTrees.push({x:d.x,y:base,z:d.z,h,w:Math.max(ww,sc*1.9),variant:woods?1:r>.82?1:0,rotation:r*6.28});
      if(!campaignTreesReady())add('tree',d.x,base,d.z,sc,sc,sc,null,r*6.28);
      // Dark, sparse crowns in the woods retain its canopy identity.
      if(w.bruteOrchard&&!campaignTreesReady())for(let k=0;k<4;k++)add('brick',d.x+Math.cos(k*1.6)*24,base+h*.72+(k%2)*14,d.z+Math.sin(k*1.6)*24,65,38,62,['#566936','#687b3e','#748448','#5c713b'][k],r*2);
      if(woods&&!campaignTreesReady())for(let k=0;k<3;k++)add('brick',d.x+(k-1)*23,base+h*.67+Math.abs(k-1)*9,d.z,44,25,48,['#343d2b','#434932','#515337'][k],r*2);
      continue;
    }
    if(kind==='corn'){if(d.lead!==true)continue;const sc=(d.cropH||hh)/1.13;add('crop',d.x,y,d.z,sc,sc,sc,null,r*6.28);continue;}
    if(kind==='lantern'){
      const sc=(d.lampH||47)/3.8,base=y-(d.postH||0);add('lantern',d.x,base,d.z,sc,sc,sc);B.lamps.push(new THREE.Vector3(d.x,base+sc*3.1,d.z));continue;
    }
    if(kind==='standstone'||kind==='pillar'||kind==='column'){B.solid({...d,y0:y,kind:'col'},'#676656');continue;}
    if(kind==='bank'){add('bank',d.x,y,d.z,ww*1.6,hh,dd*1.5,d.c,r*6.28);continue;}
    if(kind==='rock'||kind==='grave'){add('rubble',d.x,y,d.z,ww,Math.max(14,hh)*2,dd);continue;}
    if(kind==='fence'){add('palisade',d.x,y,d.z,ww/1.9,hh/3,dd/.5);continue;}
    if(kind==='skipflower')continue;
    if(kind==='flower'||(d.theme==='plains'&&hh<22&&ww<20)){add('grass',d.x,y,d.z,24,30,24,null,r*6.28);continue;}
    // Keep explicitly colored gameplay marks, water, signs, and authored mill parts.
    const c=new THREE.Color(d.c||soil),timber=c.r>c.g*1.2&&c.g>c.b*1.12;
    if(ww>150&&dd>100&&hh>=20&&hh<=35&&y>60&&timber){
      B.structure({...d},()=>{
        add('timber',d.x,y+hh/2,d.z,ww,hh,dd,'#49372b');
        const nx=Math.ceil(ww/25),nz=Math.ceil(dd/28);
        for(let ix=0;ix<nx;ix++)for(let iz=0;iz<nz;iz++){const x=d.x-ww/2+(ix+.5)*ww/nx,z=d.z-dd/2+(iz+.5)*dd/nz;add('brick',x,y+hh-1,z,ww/nx-.8,3,dd/nz-.8,['#69503a','#745a3e','#806449'][Math.floor(hash(x,z)*3)]);}
        for(const sign of [-1,1])add('timber',d.x,y+hh*.4,d.z+sign*(dd/2-.5),ww+2,7,4,'#9c7d50');
      });
    }else if(ww>55&&dd>45&&hh>32){
      const o={...d};B.structure(o,()=>B.solid(o,d.c,timber));
    }else{
      // Seat decorative footings on the finished meadow, retaining the authored top.
      const seat=d.nocol&&y===0&&hh>3&&segs.some(s=>s.meadow&&Math.abs(s.x-d.x)+ww/2<=s.w/2&&Math.abs(s.z-d.z)+dd/2<=s.d/2)?1.45:0;
      claimBox(fixtures,d.x,y+(hh+seat)/2,d.z,ww,Math.max(.8,hh-seat),dd,
        (...part)=>add(timber?'timber':'tile',...part,d.c||soil));
    }
  }
  if(w.bruteOrchard){
    // Fruit crowns distinguish this orchard from the bare woodland kit.
    for(const d of deco.filter(d=>d.kind==='tree'))for(let i=0;i<7;i++){
      const a=i*2.4,r=25+hash(d.x+i,d.z)*24;add('tile',d.x+Math.cos(a)*r,d.y0+18+hash(d.z+i,d.x)*25,d.z+Math.sin(a)*r,7,8,7,'#ae633c',a);
    }

  }
  const state=B.finish();root.userData.art=state;state.journey=buildBriarJourneyArt(w);if(state.journey)root.add(state.journey);state.matureTrees=buildCampaignTrees(matureTrees);if(state.matureTrees)root.add(state.matureTrees);
  const rootSteps=(w.obstacles||[]).filter(o=>o.woodsRootPerch);
  if(rootSteps.length){state.rootTrail=buildWoodsRootArt(rootSteps);root.add(state.rootTrail);window.__WOODS_ROOT_3D_ACTIVE=true;}
  state.signalCanopy=buildWoodsSignalArt(w.obstacles||[]);
  if(state.signalCanopy){root.add(state.signalCanopy);state.signalPerches=(w.obstacles||[]).filter(o=>o.woodsSignalPerch||o.woodsSignalDeck);window.__WOODS_SIGNAL_3D_ACTIVE=true;}
  // Lights affect only this zone and are restored by the outer world's clear function.
  scene.traverse(o=>{if(o.isLight){if(o.userData._w3dOrig==null)o.userData._w3dOrig=o.intensity;o.intensity=o.userData._w3dOrig*(o.isAmbientLight?.65:.24)}});
  state.oldFog=scene.fog;scene.fog=new THREE.Fog(woods?'#3f6560':'#93b8cc',650,2300);
  root.add(new THREE.HemisphereLight('#d6eaff','#70844d',.6));
  const key=new THREE.DirectionalLight(0xffd2a0,woods?1.75:2.0);key.position.set(-600,1000,600);key.castShadow=true;key.shadow.mapSize.set(1024,1024);Object.assign(key.shadow.camera,{left:-650,right:650,top:650,bottom:-650,near:1,far:2600});key.shadow.normalBias=1.2;key.shadow.bias=-.0001;root.add(key,key.target);state.key=key;
  state.points=[0,1,2].map(()=>{const l=new THREE.PointLight(0xffb44e,900,150,1.6);root.add(l);return l});
  state.scene=scene;state.obstacles=obstacles;state.stats={outskirtsArt:true,floorTiles:floors,roadTiles:roads,tree:deco.filter(d=>d.kind==='tree'&&d.lead===true).length,totalTriangles:state.triangles,instances:state.instances,chunks:state.groups.length,drawCalls:state.groups.reduce((n,g)=>n+g.children.length,0),visibleTriangles:0,visibleDrawCalls:0,artObstacles:true};
  if(state.signalCanopy){state.signalTriangles=state.signalCanopy.children.reduce((n,m)=>n+(m.geometry?.attributes.position.count||0)/3,0);state.stats.totalTriangles+=state.signalTriangles;state.stats.drawCalls+=state.signalCanopy.children.length;}
  if(journey&&!woods&&window.__BF3.G.briarDistrict)state.vista=homefields(scene,root,w,state);
  active=root;root.userData.dispose=()=>{state.vista?.dispose();scene.fog=state.oldFog;key.shadow.map?.dispose();state.journey?.userData.dispose();state.matureTrees?.userData.dispose();state.rootTrail?.userData.dispose();state.signalCanopy?.userData.dispose();if(active===root)active=null};
  return {group:root,counts:state.stats};
}
export function updateOutskirts(w){
  if(!active)return;const st=active.userData.art,p=w.p;if(!p)return;
  const low=window.__BF_META?.().quality==='low',distance=low?700:1050;
  const focus=window.BFHubDialogue?.active?.roadEye||p;
  st.journey?.userData.tick(w);
  let tris=0,calls=0;
  for(const g of st.groups){const {x,z,r}=g.userData.rangeBounds,ob=g.userData.obstacle;
    g.visible=Math.hypot(x-focus.x,z-focus.z)<distance+r;
    if(ob?.granaryRoof&&p.x>875&&p.x<1425&&p.z>-355&&p.z<310)g.visible=false;
    if(g.visible&&ob){const base=ob.y0||0,top=ob.kind==='plat'?ob.h:base+(ob.h||0);if(window.BFCameraOcclusion.blocks(w,ob,base,top,window.__BF_META?.().camMode,5))g.visible=false;}
    if(g.visible)for(const m of g.children){tris+=m.userData.tri||0;calls++}
  }
  if(st.signalCanopy){st.signalCanopy.visible=st.signalPerches.some(o=>Math.hypot(o.x-focus.x,o.z-focus.z)<1200);if(st.signalCanopy.visible){tris+=st.signalTriangles;calls+=st.signalCanopy.children.length;}}
  if(st.matureTrees){const t=st.matureTrees.userData.tick(w);tris+=t.triangles;calls+=t.calls;}
  st.stats.visibleTriangles=tris;st.stats.visibleDrawCalls=calls;
  const nearest=st.nearestLamps||(st.nearestLamps=[null,null,null]),dist=st.nearestDistances||(st.nearestDistances=[0,0,0]);
  nearest.fill(null);dist.fill(250*250);
  for(const v of st.lamps){const d=(v.x-p.x)**2+(v.y-(p.y||0))**2+(v.z-p.z)**2;
    for(let i=0;i<3;i++)if(d<dist[i]){for(let j=2;j>i;j--){dist[j]=dist[j-1];nearest[j]=nearest[j-1];}dist[i]=d;nearest[i]=v;break;}
  }
  // Keep the shader light count stable. Hiding a lamp changes NUM_POINT_LIGHTS
  // and compiles a new material variant when crossing between districts.
  st.points.forEach((l,i)=>{l.visible=true;l.intensity=nearest[i]?900:0;if(nearest[i])l.position.copy(nearest[i]);});
  st.vista?.tick(w,low);
  const sx=Math.round(p.x/300)*300,sz=Math.round(p.z/300)*300;
  const shadowKey=sx+','+sz+','+low;
  if(st.shadowKey!==shadowKey){st.key.position.set(sx-(st.vista?810:600),st.vista?830:1000,sz+(st.vista?410:600));st.key.target.position.set(sx,0,sz);st.key.target.updateMatrixWorld();st.shadowKey=shadowKey;window.__OUTSKIRTS_SHADOW_DIRTY=true;}
  window.__OUTSKIRTS_ACTIVE=true;
}
export function outskirtsObstacleDrawn(o){return !!active&&active.visible&&active.userData.art.obstacles.has(o)}
window.__outskirtsObstacleDrawn=outskirtsObstacleDrawn;
