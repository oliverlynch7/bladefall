import * as T from './three.module.js';
import {meadow} from './briar-sky.js?v=2409h';

// The harvest oaks are instanced. Baker's Row uses a merged mesh.
// Both layers must open the same sightline while keeping roots visible.
export function canopyMaterial(base,focus){
 const canopy=base.clone();
 canopy.transparent=true;
 canopy.onBeforeCompile=s=>{
  s.uniforms.briarFocus={value:focus};
  s.vertexShader='varying vec3 briarPos;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
   vec4 branch=vec4(transformed,1.);
   #ifdef USE_INSTANCING
    branch=instanceMatrix*branch;
   #endif
   briarPos=(modelMatrix*branch).xyz;`);
  s.fragmentShader='uniform vec3 briarFocus; varying vec3 briarPos;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   vec3 ray=briarFocus-cameraPosition, offset=briarPos-cameraPosition;
   float u=dot(offset,ray)/max(1.,dot(ray,ray));
   // Feather the cut into the surrounding leaves. Keep a clear center
   // even when multiple fruit and branch layers overlap in projection.
   float radius=mix(165.,43.,clamp(u,0.,1.));
   float opening=1.-smoothstep(.85*radius,1.15*radius,length(offset-u*ray));
   opening*=smoothstep(12.,32.,briarPos.y)*(1.-smoothstep(.88,.98,u));
   if(opening>.999)discard;
   diffuseColor.a*=1.-opening;`);
 };
 return canopy;
}

// Only Homefields owns this pass. Distances and decoration use the live road network.
export function homefields(scene,root,w,st){
 const game=window.__BF3.G,plan=game.briarDistrict,sky=meadow(scene,root);
 const model=new T.Group();model.name='Homefields • harvest';root.add(model);
 const low=window.__BF_META?.().quality==='low';
 const sun=st.key;
 sun.color.set('#ffdfac');sun.intensity=2.25;
 sun.shadow.mapSize.setScalar(low?512:1536);
 sun.shadow.normalBias=.85;
 root.children.find(c=>c.isHemisphereLight)?.color.set('#bbdcff');
 let seed=72931;
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
 const bins=new Map(),tmp=new T.Object3D(),up=new T.Vector3(0,1,0);
 const geo={stone:new T.DodecahedronGeometry(1,0),leaf:new T.IcosahedronGeometry(1,0),box:new T.BoxGeometry(),log:new T.CylinderGeometry(.48,.55,1,9),cap:new T.ConeGeometry(.5,1,8),disk:new T.PlaneGeometry()};
 const matte=new T.MeshStandardMaterial({roughness:.87,flatShading:true}),lit=new T.MeshBasicMaterial({color:0xffdb84});
 // Clip nearby foreground branches in the camera-to-hero corridor only.
 const focus=new T.Vector3();
 const canopy=canopyMaterial(matte,focus);
 function stamp(k,c,x,y,z,a,b,d,rot=0,mat=matte){
  tmp.position.set(x,y,z);tmp.scale.set(a,b,d);
  if(rot.isQuaternion)tmp.quaternion.copy(rot);else if(Array.isArray(rot))tmp.rotation.set(...rot);else tmp.rotation.set(0,rot,0);
  tmp.updateMatrix();
  if(k==='stone'&&y>60&&mat===matte)mat=canopy;
  const id=[k,mat.id,Math.floor((z+350)/1250)].join('/');
  if(!bins.has(id))bins.set(id,{k,mat,list:[]});
  bins.get(id).list.push([tmp.matrix.clone(),new T.Color(c)])
 }
 const box=(...args)=>stamp('box',...args),rock=(...args)=>stamp('stone',...args);
 function beam(c,a,b,r,mat=matte){
  const from=new T.Vector3(...a),to=new T.Vector3(...b),delta=to.clone().sub(from),m=from.lerp(to,.5);
  stamp('log',c,m.x,m.y,m.z,r,delta.length(),r,new T.Quaternion().setFromUnitVectors(up,delta.normalize()),mat)
 }
 const wood='#754028',bark='#583529',brass='#efa54b',cream='#ffe4a4',red='#b73629',teal='#207c79';
 const canvas=document.createElement('canvas');canvas.width=canvas.height=64;
 const ctx=canvas.getContext('2d'),grad=ctx.createRadialGradient(32,32,0,32,32,32);
 grad.addColorStop(0,'#fff');grad.addColorStop(.46,'#ffffff89');grad.addColorStop(1,'#ffffff00');ctx.fillStyle=grad;ctx.fillRect(0,0,64,64);
 const spot=new T.CanvasTexture(canvas);
 const shade=new T.MeshBasicMaterial({map:spot,depthWrite:false,transparent:true,opacity:.58,polygonOffset:true,polygonOffsetFactor:-1});
 const light=new T.MeshBasicMaterial({map:spot,depthWrite:false,transparent:true,opacity:.6,blending:T.AdditiveBlending});
 const shadow=(x,z,a,b)=>stamp('disk','#34242b',x,3,z,a,b,1,[-Math.PI/2,0,0],shade);
 function lantern(x,y,z){
  box(wood,x,y+8,z,14,4,14);box(brass,x,y-8,z,13,3,13);box('#fff8cf',x,y,z,10,14,10,0,lit);
  stamp('disk','#ffbe58',x,y,z+4,62,62,1,0,light);
  st.lamps.push(new T.Vector3(x,y,z))
 }
 function tree(x,z,h){
  const trunk=h*.78;
  stamp('log',bark,x,trunk/2,z,30,trunk,30,0,canopy);
  shadow(x,z,h*1.75,h*1.42);
  const palette=rnd()<.33?['#a85e25','#d88822','#e9ad33','#f3cc48']:['#35592e','#548039','#84a534','#bfca41'];
  for(let i=0;i<6;i++){
   const ang=i*2.4,dx=Math.cos(ang),dz=Math.sin(ang);
   beam(wood,[x,4,z],[x+dx*31,3,z+dz*31],13);
   const X=x+dx*h*.32,Y=trunk+h*(.07+rnd()*.19),Z=z+dz*h*.32;
   beam(bark,[x,trunk*.49,z],[X,Y,Z],16,canopy);
   for(let j=0;j<7;j++){
    const s=(j===0?.36:.16+rnd()*.14)*h;
    rock(palette[j%4],X+(rnd()-.5)*55,Y+(j%4)*14,Z+(rnd()-.5)*58,s,s*.83,s*.88,rnd()*6)
   }
  }
  rock(palette[2],x,h*1.22,z,h*.48,h*.42,h*.5,1.5);
  for(let i=0;i<7;i++)rock(i%2?'#588043':'#83a645',x+rnd()*60-30,13,z+rnd()*60-30,20,19,20,i)
 }
 function roof(x,y,z,w,d,c){
  for(const s of [-1,1]){
   const a=[0,0,-s*.49];
   box(bark,x+s*w*.23,y,z,w*.59,8,d+7,a);
   for(let j=0;j<4;j++)box(j%2?c:'#a64229',x+s*w*(j+.5)*.124,y+4+w*(1.5-j)*.065,z,w*.16,6,d,a)
  }
  box(wood,x,y+w*.14,z,12,9,d+16)
 }
 function well(x,z){
  shadow(x,z,149,133);
  for(let i=0;i<12;i++){
   const a=i*Math.PI/6;
   for(let j=0;j<3;j++)box(['#77777b','#aa9781','#d4bc94'][j],x+Math.sin(a+j*.25)*33,7+10*j,z+Math.cos(a+j*.25)*33,18,10,11,a+j*.25)
  }
  stamp('log','#36848a',x,21,z,58,9,58);
  for(let s of [-1,1])box(wood,x+32*s,53,z,8,106,9);
  beam(wood,[x-45,68,z],[x+45,68,z],9);
  beam('#ecb065',[x,68,z],[x,39,z],1.6);
  stamp('log',wood,x,40,z,14,14,14);
  roof(x,103,z,100,80,'#d06436');lantern(x-32,75,z+11)
 }
 for(const v of plan.landmarks){
  const {kind,x,z,h}=v;
  if(kind==='oak')tree(x,z,h);
  if(kind==='well')well(x,z);
  if(kind==='hay'){
   shadow(x,z,v.w*1.6,v.d*1.6);
   for(let j=0;j<3;j++){
    const a=v.w*(1-.175*j);
    box(j===1?'#ca802c':'#ebb340',x,12+j*21,z,a,21,v.d-j*8);
    for(const s of [-1,1]){
     box(wood,x+a*s*.29,12+j*21,z,4,22,v.d-j*8+2);
     const depth=v.d-j*8;
     for(let n=0;n<22;n++){
      const u=Math.sin(n*43+j)*.42,t=(n*13%21)/21,straw=n%2?'#ffcf64':'#b16c2f';
      box(straw,x+a*u,j*21+4+t*16,z+s*(depth*.5+.45),a*.14,1,1.1,[0,0,u*.35]);
      box(straw,x+s*(a*.5+.45),j*21+4+t*16,z+depth*u,1.2,1,depth*.19,[u*.42,0,0])
     }
    }
   }
  }
 }
 // A red-cross awning beside Mara, and matching cloth over both clinic doors.
 const west=matte.clone(),south=matte.clone();
 function cross(x,y,z,mat=matte){
  box(cream,x,y,z,46,53,4,0,mat);box(red,x,y,z+3,10,36,4,0,mat);box(red,x,y,z+4,32,10,4,0,mat)
 }
 for(const x of [-353,-242])for(const z of [171,278])stamp('log',wood,x,54,z,6,108,6);
 for(let i=0;i<9;i++)box(i%2?red:cream,-358+i*15,107,225,15,5,124,[.085,0,0]);
 // Timbered bays, sill boxes and a lit shelf frame the entrance from the garden.
 for(const z of [-318,-122])box(bark,326,82,z,11,164,11);
 for(const z of [-292,-148]){
  for(const y of [16,99,156])box(wood,326,y,z,10,8,49);
  box(teal,325,72,z,10,43,32);
  for(const j of [-1,1])box('#ffda8d',319,72,z+j*7,3,30,10);
  box(wood,316,44,z,23,15,43);
  for(let j=0;j<7;j++){
   rock('#699441',309,54,z-15+j*5,7,7,7,j);
   rock(j%2?cream:red,306,59,z-15+j*5,4,4,4,j)
  }
 }
 box(bark,530,57,-223,6,114,127);
 for(const z of [-283,-163])box(wood,519,57,z,16,114,7);
 for(const y of [38,82]){
  box(wood,521,y,-223,17,6,119);
  for(let j=0;j<7;j++){
   stamp('log',[teal,red,brass][j%3],518,y+12,-269+j*15,9,19,9);
   stamp('log',cream,518,y+23,-269+j*15,6,5,6)
  }
 }
 for(const z of [-270,-170]){
  box(bark,330,56,z,11,112,10);box(brass,330,15,z,13,8,12);
  lantern(312,82,z)
 }
 box(bark,328,109,-220,16,12,138,0,west);
 for(let i=0;i<9;i++)box(i%2?red:cream,311,118,-276+i*14,56,5,14,[0,0,.21],west);
 box(cream,325,150,-220,5,52,46,0,west);box(red,321,150,-220,5,36,10,0,west);box(red,320,150,-220,5,10,32,0,west);
 cross(-353,108,289);cross(440,144,-106,south);
 for(let i=0;i<9;i++)box(i%2?red:cream,376+i*16,119,-98,16,4,42,[.24,0,0],south);
 for(const v of w.deco.filter(o=>o.kind==='craft'&&o.model==='cottage')){
  shadow(v.x,v.z,v.w*1.8,v.d*1.8);
  lantern(v.x-37,65,v.z+v.d*.5+12)
 }
 // Pennants and flower stalls frame the village entrance and point to the farm gate.
 function garland(x,z,span,y){
  for(const s of [-1,1]){
   const X=x+s*span*.5;
   stamp('log',wood,X,y*.5,z,9,y,9);stamp('cap',brass,X,y+5,z,17,16,17);
   lantern(X,y-35,z+9)
  }
  const at=u=>[x+(u-.5)*span,y-23*Math.sin(u*Math.PI),z];
  for(let i=0;i<15;i++){
   beam(wood,at(i/15),at((i+1)/15),1.8);
   const [X,Y]=at((i+.5)/15);
   stamp('cap',[red,cream,teal,brass][i%4],X,Y-12,z,span/18,25,2,[0,0,Math.PI])
  }
 }
 garland(0,287,334,170);garland(108,-521,271,174);
 for(const [x,z] of [[-132,355],[206,-114],[-215,-356],[276,-468],[-27,-1390],[423,-1810],[-106,-2700]]){
  stamp('log',wood,x,47,z,6,94,6);lantern(x,97,z)
 }
 // Raised yard. The Legion's red standards frame the two defensive screens.
 for(const [x,z] of [[401,-3400],[-37,-3590]]){
  stamp('log',bark,x,155,z,7,150,7);stamp('cap',brass,x,239,z,14,26,14);
  box(wood,x,223,z,61,5,5);
  for(let j=0;j<7;j++){
   const len=56+6*(3-Math.abs(j-3));
   box(j===0||j===6?brass:'#962b29',x+(j-3)*7,222-len/2,z,7,len,3);
  }
  box(brass,x,194,z+2,20,20,3,[0,0,.785]);box('#661e22',x,194,z+4,10,10,2,[0,0,.785])
 }
 // Roof the existing gate stones. Sleeves keep the distant lights attached at low detail.
 for(const x of [-370,-50]){
  // The gate columns themselves belong to the stone builder.
  for(const y of [183,346,379])box(wood,x,y,-4450,45,14,45);
  stamp('cap',teal,x,406,-4450,77,50,77);lantern(x,270,-4427)
 }
 box(wood,-210,355,-4450,360,25,32);
 box(brass,-210,344,-4432,345,4,4);
 for(const side of [-1,1]){
  beam(bark,[-210+159*side,287,-4450],[-210+83*side,357,-4450],16);
  const x=-210+90*side;
  box(bark,x,218,-4240,16,116,17);box(brass,x,263,-4240,22,7,23);
  stamp('cap',teal,x,290,-4240,40,32,40);lantern(x,249,-4224);
  verge(x+21*side,160,-4231)
 }
 box(teal,-210,352,-4424,48,48,6,[0,0,.785]);
 box(brass,-210,352,-4420,27,27,5,[0,0,.785]);
 box(wood,-210,352,-4416,13,13,4,[0,0,.785]);
 // Low planting around the elevated landings leaves all three stair entries clear.
 function verge(x,y,z){
  stamp('disk','#453528',x,y+1.1,z,87,64,1,[-Math.PI/2,0,0],shade);
  for(let j=0;j<9;j++){
   const a=j*2.4,dx=Math.cos(a),dz=Math.sin(a),h=8+j*1.6;
   stamp('leaf',['#738834','#4a723c','#a1ae3d'][j%3],x+dx*17,y+h*.43,z+dz*14,9,h,7,[dz*.73,0,-dx*.73]);
   if(j%4===0)stamp('leaf',j===0?'#ffc34c':'#fff0b9',x+dx*22,y+h,z+dz*20,3.4,3,3,j)
  }
 }
 for(const [cx,y,cz,w,d] of [[230,80,-3490,720,600],[-210,160,-4350,760,620]]){
  for(const side of [-1,1]){
   for(let j=0;j<11;j++){
    const x=cx+side*(w/2-34-9*Math.cos(j*17)),z=cz+(j-5)*47;
    if(y===160&&side===-1&&Math.abs(z+4220)<98)continue;
    if(y===80&&z>-3370||y===160&&side===1&&z>-4150)continue;
    verge(x,y,z);
    rock(j%2?'#938878':'#786f64',x+side*16,y+5,z,16+j%3*4,10+j%4*3,20,j)
   }
   for(let j=-5;j<=5;j++){
    const x=cx+j*56,z=cz+side*(d/2-28);
    if(y===80&&(x<260||side>0&&x>395)||y===160&&side>0&&x>-210)continue;
    verge(x,y,z)
   }
  }
 }
 for(const [x,z] of [[-44,-3570],[29,-3570],[397,-3379],[291,-3418]])verge(x,80,z);
 // Fragmented flagstone and cart ruts lead into the uphill turn.
 for(let i=0;i<27;i++){
  const u=i/26,x=190+56*Math.sin(u*4.4),z=-3205-u*558;
  for(const side of [-1,1]){
   box('#886443',x+side*41,80.7,z,5,1.1,22,-.39*Math.cos(u*4.4));
   const a=i*41+side*23;
   rock(i%2?'#a19573':'#b8a37c',x+side*(65+41*Math.sin(a)),81,z+Math.cos(a)*9,10+i%4*3,2,9+i%5,a)
  }
 }
 for(let i=0;i<25;i++){
  const x=-1700+i*145;
  rock(i%2?'#496b4e':'#62804b',x,-54,-4990-88*Math.cos(i*4),244,310+125*Math.sin(i*8),215,i)
 }
 // Ridgeline visible beyond the quest road, always outside the playable segments.
 for(let i=0;i<120;i++){
  const a=i*2.4,x=i%2?3170+180*rnd():-3220-230*rnd(),z=1000-rnd()*5700;
  rock('#476244',x<0&&z< -2120?x-2170:x,0,z,260,290+rnd()*290,310,a)
 }
 for(let i=0;i<35;i++)rock(i%2?'#536d46':'#37604b',-2600+i*158,-40,1360+125*rnd(),235,260+rnd()*180,225,i);
 const avoid=w.obstacles.filter(o=>o.h>10&&(o.y0||0)<10);
 const trails=game.briarJourney.paths.flatMap(r=>r.points.slice(1).map((b,i)=>[r.points[i],b,r.width*.5]));
 function distance(x,z){
  let best=999;
  for(const [a,b,r]of trails){
   if(Math.min(a[1],b[1])>z+180||Math.max(a[1],b[1])<z-180)continue;
   const u=b[0]-a[0],v=b[1]-a[1],t=Math.min(1,Math.max(0,((x-a[0])*u+(z-a[1])*v)/(u*u+v*v||1)));
   best=Math.min(best,Math.hypot(x-a[0]-t*u,z-a[1]-t*v)-r)
  }
  return best
 }
 const field=[],tints=[],color=new T.Color();
 for(let i=0;i<(low?6000:17600);i++){
  const x=(rnd()-.5)*(i%3?1850:5350),z=885-rnd()*(i%3?2870:4900);
  if(z< -2050&&z> -2310||!w.segments.some(q=>!q.nofloor&&Math.abs(q.x-x)<q.w/2&&Math.abs(q.z-z)<q.d/2))continue;
  if((x>320&&x<558&&z< -100&&z> -340)||(x>55&&x<540&&z< -1500&&z> -2310))continue;
  if(avoid.some(q=>Math.abs(q.x-x)<q.w/2&&Math.abs(q.z-z)<q.d/2))continue;
  const dist=distance(x,z);
  if(dist< -11){
   if(rnd()<.135&&z>-2020)rock(rnd()>.4?'#c09869':'#c7ae87',x,2.2,z,4+rnd()*8,1+rnd()*1.2,3+rnd()*4,rnd()*3);
   continue
  }
  const height=(dist<12?5:9)+rnd()*12,k=Math.sin(x*.014)+Math.cos(z*.02);
  color.set(k>.8?'#a8bd3a':k<-.6?'#437237':'#709d37');
  for(let j=0;j<5;j++){
   const X=x+rnd()*17,Z=z+rnd()*17,Y=height*(.45+rnd()*.55),dx=rnd()*5-2.5,dz=rnd()*5-2.5;
   field.push(X-dx,1,Z-dz,X+dx,1,Z+dz,X+4,Y,Z+1);
   for(const f of [.45,.59,1.46])tints.push(color.r*f,color.g*f,color.b*f)
  }
  if(rnd()<.055&&z>-2060){
   const col=['#fffbd9','#ffc042','#eee1ff','#ee8353'][i%4];
   for(let j=0;j<3;j++)stamp('leaf',col,x+rnd()*12,height*.78,z+rnd()*12,3,2.8,3,j)
  }
 }
 const grassGeo=new T.BufferGeometry();
 grassGeo.setAttribute('position',new T.Float32BufferAttribute(field,3));grassGeo.setAttribute('color',new T.Float32BufferAttribute(tints,3));grassGeo.computeVertexNormals();
 const wind={value:0},grass=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 grass.onBeforeCompile=s=>{
  s.uniforms.wind=wind;
  s.vertexShader='uniform float wind;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n transformed.x+=position.y*.19*sin(wind+position.z*.027+position.x*.014);')
 };
 const blades=new T.Mesh(grassGeo,grass);blades.receiveShadow=true;model.add(blades);
 for(const {k,mat,list} of bins.values()){
  const mesh=new T.InstancedMesh(geo[k],mat,list.length);
  list.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)});
  mesh.receiveShadow=mat===matte||mat===canopy||mat===west||mat===south;
  mesh.castShadow=mesh.receiveShadow&&k!=='leaf';
  mesh.computeBoundingSphere();model.add(mesh)
 }
 const footShade=shade.clone();footShade.color.set('#251d2b');footShade.opacity=.82;
 const contact=new T.Mesh(geo.disk,footShade);contact.rotation.x=-Math.PI/2;model.add(contact);
 const spark=st.points[2];
 return {
  tick(world,qualityLow){
   const time=window.__BF_META?.().reduceMotion?0:game.time||0;
   sky.tick(time,world.p);wind.value=time*1.9;
   const v=world.p;focus.set(v.x,v.y+35,v.z);
   west.visible=!game.clinicCovers?.[1].cut;south.visible=!game.clinicCovers?.[2].cut;
   contact.visible=v.y<30;contact.position.set(v.x,3.25,v.z);contact.scale.set(68,49,1);
   if(!qualityLow){
    const pr=game.projectiles?.find(o=>Number.isFinite(o.x)&&Number.isFinite(o.z)&&Math.hypot(o.x-v.x,o.z-v.z)<480);
    if(pr){spark.color.set(pr.col&&/^#[0-9a-f]{6}$/i.test(pr.col)?pr.col:'#ffab55');spark.intensity=5200;spark.position.set(pr.x,(pr.y||15)+17,pr.z)}
    else spark.color.setHex(0xffb44e)
   }
  },
  dispose(){
   sky.dispose();for(const g of Object.values(geo))g.dispose();
   for(const r of [grassGeo,grass,matte,canopy,lit,shade,footShade,light,spot])r.dispose()
  }
 }
}
