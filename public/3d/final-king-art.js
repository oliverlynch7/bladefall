import * as T from './three.module.js';
import {makeCharacter} from './npc-character.js?v=2412a';
import {buildDeep} from './deep-art.js?v=2342';
// One flowing silhouette per spirit. Keep the hands and trailing robe
// in the same batch, and a clear sightline down the middle to Ian.
function spiritRobe(){
 const pos=[],tri=[];
 function sweep(rows){
  const base=pos.length/3,n=7;
  rows.forEach(([x,y,z,w,d],i)=>{
   for(let k=0;k<n;k++){
    const u=k*Math.PI*2/n;
    pos.push(x+w*Math.cos(u),y,z+d*Math.sin(u));
    if(i){
     const a=base+(i-1)*n+k,b=base+(i-1)*n+(k+1)%n;
     tri.push(a,a+n,b,b,a+n,b+n);
    }
   }
  });
 }
 sweep([[-8,-34,-5,.1,.1],[0,-18,-4,5,4],[0,1,0,7,5],[0,12,0,11,6],[0,16,0,6,4],[0,19,0,3,3]]);
 for(const side of [-1,1])sweep([[side*24,-1,7,.4,.4],[side*19,0,5,2,2],[side*14,4,3,4,3],[side*10,12,0,4,4],[side*6,15,0,2,2]]);
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(tri);
 return geo;
}
let active=null;
export function buildFinalKing(scene,w){
 const voidScene=w.finalStage==='void'||w.finalStage==='restored',restored=w.finalStage==='restored';
 const result=buildDeep(scene,{...w,portalProfile:{name:'The King’s Hall',palette:['#696471','#6e6770','#5e5b68','#776e78'],fog:voidScene?'#100e20':'#272734',sky:voidScene?[.025,.018,.055]:[.12,.12,.18],sun:'#ded5e2',body:'#393946',lamp:'#e6ba79',hazard:['#171423','#473755'],sunGlow:[.03,.02,.04]}});
 result.group.traverse(o=>{if((voidScene&&o.isMesh)||(o.isInstancedMesh&&['castle ring','castle rune'].includes(o.name)))o.visible=false;});
 const geos=[],materials=[new T.MeshStandardMaterial({color:'#494350',roughness:.9}),new T.MeshStandardMaterial({color:'#b29666',metalness:.65,roughness:.45}),new T.MeshBasicMaterial({color:'#020106',side:T.DoubleSide}),new T.MeshBasicMaterial({color:restored?'#ffe0a2':'#a695d7',transparent:true,opacity:.7,depthWrite:false}),new T.MeshStandardMaterial({color:'#1e2029',metalness:.8,roughness:.4}),new T.MeshBasicMaterial({color:'#ffd183'})];
 const part=(geo,mat,x,y,z,parent=result.group)=>{geos.push(geo);const mesh=new T.Mesh(geo,materials[mat]);mesh.position.set(x,y,z);parent.add(mesh);return mesh;};
 let veil=null,gate=null,sword=null,souls=null,heads=null,tear=null;const restoredBodies=[];
 if(!voidScene){
  // Tall back and side walls; the camera-facing wall is cut away, with broken roof beams.
  for(const x of [-1280,1280]){part(new T.BoxGeometry(110,780,2300),0,x,350,-100);for(let z=-1050;z<1000;z+=330){part(new T.BoxGeometry(170,960,100),0,x,430,z);part(new T.BoxGeometry(190,32,130),1,x,810,z);}}
  part(new T.BoxGeometry(2650,860,90),0,0,400,-1500);
  for(const x of [-950,-700,700,950]){part(new T.BoxGeometry(35,530,28),1,x,440,-1445);part(new T.BoxGeometry(125,410,18),2,x,430,-1430);}
  for(const q of window.BFFinalKing.pillars){part(new T.BoxGeometry(90,230,90),0,q.x,115,q.z);part(new T.BoxGeometry(130,28,130),1,q.x,240,q.z);for(const y of [40,115,190])part(new T.BoxGeometry(98,10,98),1,q.x,y,q.z);}
  for(const x of [-900,900])for(const z of [-850,650]){part(new T.BoxGeometry(180,430,8),0,x,420,z);part(new T.BoxGeometry(195,16,25),1,x,645,z);}
  // One Gate: nested black layers create depth. No second friendly portal in the hall.
  gate=new T.Group();gate.position.set(0,420,-1350);result.group.add(gate);
  const frame=part(new T.TorusGeometry(330,28,6,48),0,0,0,0,gate);frame.scale.y=1.2;
  for(let i=0;i<6;i++){const disc=part(new T.CircleGeometry(310-i*7,48),2,0,0,-i*35,gate);disc.scale.y=1.2;}
  // One disc, in the Gate itself. The threads spiral inward as the King is
  // absorbed and spill out when he erupts back into the hall.
  const surface=new T.ShaderMaterial({
   uniforms:{clock:{value:0},charge:{value:0},surge:{value:0}},
   vertexShader:`varying vec2 coord;
   void main(){coord=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`uniform float clock,charge,surge;varying vec2 coord;
   void main(){
    float r=length(coord),a=atan(coord.y,coord.x+.00001),t=clock;
    float curl=a*5.+11.*r+t+1.2*sin(3.*a-7.*r-.7*t);
    float strands=pow(.5+.5*cos(curl),5.)+.6*pow(.5+.5*sin(curl*2.+a+3.*r),9.);
    float edge=smoothstep(.68,1.,r),vortex=charge*.73+.27*edge;
    float wave=1.-smoothstep(.005,.115,abs(r-surge));
    vec3 light=vec3(.34,.025,.96)*(.13+strands)*vortex*(.15+.85*r);
    light+=vec3(.58,.19,1.)*(pow(edge,7.)+.84*wave*charge);
    light+=vec3(.93,.67,1.)*charge*charge*(1.-smoothstep(.0,.66,r));
    gl_FragColor=vec4(vec3(.003,.001,.012)+light,1.);
    #include <colorspace_fragment>
   }`
  });
  materials.push(surface);
  veil=part(new T.CircleGeometry(309,64),materials.length-1,0,0,3,gate);veil.scale.y=1.2;
  for(let i=0;i<10;i++){const a=i*Math.PI/5;part(new T.BoxGeometry(18,48,15),1,Math.sin(a)*333,Math.cos(a)*390,12,gate).rotation.z=-a;}
 }else{
  part(new T.CylinderGeometry(850,740,42,12),4,0,-24,0);
  for(let i=0;i<18;i++){const a=i*2.4,r=450+i*48;const stone=part(new T.DodecahedronGeometry(1,0),0,Math.sin(a)*r,-100+(i%4)*80,Math.cos(a)*r);
   stone.scale.set(55+(i%3)*23,18+(i%4)*4,43);stone.rotation.set(Math.sin(a)*.6,a,.35*Math.cos(a));
  }
  const soulGeo=spiritRobe();geos.push(soulGeo);souls=new T.InstancedMesh(soulGeo,materials[3],120);result.group.add(souls);const headGeo=new T.SphereGeometry(6.6,7,5);geos.push(headGeo);heads=new T.InstancedMesh(headGeo,materials[3],120);result.group.add(heads);
  // This is Ian's temporary manifestation, separate from inventory.
  // Frame the core between the player and Ian, facing the charge camera.
  sword=new T.Group();sword.position.set(22,78,113);sword.rotation.order='YXZ';sword.rotation.y=.46;result.group.add(sword);
  const metal=c=>materials.push(new T.MeshStandardMaterial({color:c,metalness:.48,roughness:.39}))-1;
  const rim=metal('#9994ad'),iron=metal('#313044'),gold=metal('#d9aa58');
  const fire=materials.push(new T.MeshBasicMaterial({color:'#ff963e'}))-1;
  function forge(points,m,depth,z=0,bevel=1){
   const shape=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)));
   return part(new T.ExtrudeGeometry(shape,{depth,bevelEnabled:!!bevel,bevelSegments:1,bevelSize:bevel,bevelThickness:bevel}),m,0,0,z-depth/2,sword);
  }
  part(new T.CylinderGeometry(7,6,78,10),4,0,0,0,sword);
  for(let i=-3;i<=3;i++)part(new T.CylinderGeometry(7.5,7.5,3,10),1,0,i*10,0,sword);
  part(new T.OctahedronGeometry(17),gold,0,-48,0,sword);
  part(new T.OctahedronGeometry(8),fire,0,-48,12,sword);
  forge([[-21,45],[-32,198],[-27,222],[0,283],[27,222],[32,198],[21,45]],rim,9,0,2);
  forge([[-18,49],[-27,199],[-23,219],[0,274],[23,219],[27,199],[18,49]],4,14);
  forge([[-13,63],[-15,189],[0,248],[15,189],[13,63]],iron,2,9);
  forge([[-5,74],[-4,185],[0,235],[4,185],[5,74]],fire,2,12,0);
  for(const s of [-1,1]){
   const side=(p,m,d,z,b)=>forge(p.map(([x,y])=>[x*s,y]),m,d,z,b);
   side([[4,29],[53,27],[76,43],[86,81],[61,62],[56,48],[25,51],[10,62]],1,19,0,2.4);
   side([[13,39],[53,33],[70,45],[80,70],[64,57],[60,43],[27,46]],gold,2,12);
   side([[8,59],[26,88],[23,110],[9,77]],gold,3,11);
   for(let j=0;j<3;j++)side([[7,121+23*j],[19,137+23*j],[7,130+23*j]],fire,1,11,0);
  }
  forge([[-25,44],[0,18],[25,44],[0,85]],gold,22,2,2);
  forge([[-19,44],[0,25],[19,44],[0,75]],4,3,17);
  const jewel=part(new T.OctahedronGeometry(15),fire,0,45,20,sword);jewel.scale.y=1.55;
  sword.userData.core=materials[fire];
  // A split in the binding grows from the cut. Both ends taper
  // and the light disperses at the edges, even against a dark sky.
  if(!restored){
   const light=new T.ShaderMaterial({
    uniforms:{open:{value:0}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 v;uniform float open;
    void main(){
     float y=v.y, ends=sin(y*3.141593);
     float seam=.055*sin(13.*y)+.018*sin(52.*y)+.01*sin(104.*y);
     float x=abs(2.*v.x-1.-seam);
     float d=x/(.003+pow(max(0.,ends),.74)*(.035+.32*open));
     float ray=.6+.25*sin(y*124.+x*7.)+.15*sin(y*52.);
     float halo=exp(-d*1.45)*(.7+ray*.5);
     float lip=1.-smoothstep(.02,.12,abs(d-.53));
     vec3 col=vec3(1.,.47,.12)*halo+vec3(1.,.91,.57)*(lip+1.-smoothstep(.1,.68,d));
     gl_FragColor=vec4(col,smoothstep(0.,.08,ends)*(1.-smoothstep(.68,.97,x)));
    }`
   });
   materials.push(light);
   tear=part(new T.PlaneGeometry(930,1090),materials.length-1,0,465,-480);
   tear.visible=false;
  }
  if(restored){
   // A glimpse of ordinary life returning through the opening; these are scenery, never rewards or NPC interactions.
   part(new T.BoxGeometry(1100,28,450),0,0,-15,-740);
   for(const x of [-420,420]){part(new T.BoxGeometry(200,160,180),0,x,80,-850);part(new T.ConeGeometry(170,110,4),1,x,215,-850).rotation.y=Math.PI/4;part(new T.BoxGeometry(36,58,5),5,x,85,-758);}
   for(const [i,id] of ['lewis','beth','gus','mara','jack','otto'].entries()){
    const actor=makeCharacter(id);
    actor.root.scale.setScalar(64/actor.nativeH);actor.root.position.set(-240+i*96,0,-650+(i%2)*90);
    actor.root.rotation.y=i%2?-1.1:1.1;result.group.add(actor.root);restoredBodies.push(actor);
   }
  }
 }
 const previous=result.group.userData.dispose;result.group.userData.dispose=()=>{previous?.();for(const actor of restoredBodies)actor.dispose();geos.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());if(active?.root===result.group)active=null;};
 active={root:result.group,pose:new T.Object3D(),start:performance.now()/1000,gate,veil,sword,souls,heads,tear,restored,restoredBodies};result.counts.name=voidScene?(restored?'Aerth restored':'Abyssal Void'):'The King’s Hall';return result;
}
export function updateFinalKing(w){if(!active||!w.finalStage)return;const e=window.__BF3?.G?.boss,t=performance.now()/1000;if(!e)return;const a=active;
 if(a.restored){
  const dt=Math.min(.08,t-(a.lastTick??t));a.lastTick=t;
  for(const actor of a.restoredBodies)actor.tick(dt,{reduce:!!window.__BF3?.meta?.reduceMotion});
 }
 if(a.gate){const s=e.akStage==='collapse'?1+(5-e.akClock)*.14:1;a.gate.scale.setScalar(s);}
 if(a.veil){
  const u=a.veil.material.uniforms,d=5-e.akClock,plunge=e.akStage==='plunge';
  const still=!!window.__BF3?.meta?.reduceMotion;
  u.clock.value=still?0:plunge?d*2.4:t*.36;
  u.charge.value=plunge?Math.max(0,1-Math.abs(d-2.91)/1.82)*(still?.55:1):e.phase===2?.21:.014;
  u.surge.value=plunge&&!still?Math.abs(d-2.63)*.94:1.5
 }
 if(a.sword){
  const sword=a.sword,cut=e.akStage==='cut',elapsed=cut?8-e.akClock:0;
  const power=cut?1:(e.akCharge?.presses||0)/(e.akCharge?.target||60);
  const smooth=x=>{const k=Math.max(0,Math.min(1,x));return k*k*(3-2*k)};
  const lift=smooth(elapsed/.75),swing=smooth((elapsed-.68)/.74);
  sword.visible=(e.akStage==='charge'||cut)&&elapsed<2.65;
  sword.rotation.z=.38*lift-2.02*swing;
  sword.position.y=78+power*28+lift*46+swing*52;
  sword.position.x=22-swing*62;
  sword.scale.setScalar(1-smooth((elapsed-2.1)/.55));
  sword.userData.core.color.setRGB(1,.24+power*.64,.04+power*.48);
 }
 if(a.tear){
  const t=8-e.akClock;
  a.tear.visible=e.akStage==='cut'&&t>1;
  a.tear.scale.y=Math.min(1,Math.max(.01,(t-1)*1.4));
  a.tear.material.uniforms.open.value=Math.min(1,Math.max(0,(t-1)/4.6));
 }
 if(a.souls){
  const d=a.pose,still=!!window.__BF3?.meta?.reduceMotion;
  if(still&&a.still)return;
  a.still=still;
  const elapsed=still?0:t-a.start;
  for(let i=0;i<a.souls.count;i++){
   const angle=i*2.4,r=300+(i%17)*65,x=Math.sin(angle)*r,z=-250+Math.cos(angle)*r;
   // Keep the foreground and Ian's silhouette clear from both camera angles.
   d.position.set(x+(x<0?-1:1)*(z>0?370:150),50+(i%11)*40+Math.sin(elapsed*.7+i)*12+(a.restored?elapsed*(24+i%19):0),Math.min(z,360));
   d.rotation.y=-Math.sign(x)*(.2+(i%6)*.18);
   d.scale.setScalar((a.restored?1.08:.94)+(i%5)*.035);
   d.updateMatrix();a.souls.setMatrixAt(i,d.matrix);
   d.position.y+=24*d.scale.x;d.scale.y*=1.19;d.updateMatrix();a.heads.setMatrixAt(i,d.matrix);
  }
  a.souls.instanceMatrix.needsUpdate=true;a.heads.instanceMatrix.needsUpdate=true;
 }
}
