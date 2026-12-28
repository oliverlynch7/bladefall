import * as T from './three.module.js';
import {makeCharacter} from './npc-character.js?v=2412a';
import {buildDeep} from './deep-art.js?v=2342';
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
  for(let i=0;i<18;i++){const a=i*2.4,r=450+i*48;part(new T.BoxGeometry(100+(i%3)*45,35,80),0,Math.sin(a)*r,-100+(i%4)*80,Math.cos(a)*r);}
  const soulGeo=new T.CapsuleGeometry(8,25,2,5);geos.push(soulGeo);souls=new T.InstancedMesh(soulGeo,materials[3],120);result.group.add(souls);const headGeo=new T.SphereGeometry(9,7,5);geos.push(headGeo);heads=new T.InstancedMesh(headGeo,materials[3],120);result.group.add(heads);
  sword=new T.Group();sword.position.set(80,75,30);result.group.add(sword);
  part(new T.BoxGeometry(14,80,13),4,0,0,0,sword);part(new T.BoxGeometry(150,20,26),1,0,42,0,sword);for(const x of [-62,62])part(new T.BoxGeometry(22,48,24),1,x,60,0,sword).rotation.z=x>0?-.35:.35;
  const shape=new T.Shape();shape.moveTo(-22,50);shape.lineTo(-33,210);shape.lineTo(0,285);shape.lineTo(33,210);shape.lineTo(22,50);shape.closePath();part(new T.ExtrudeGeometry(shape,{depth:10,bevelEnabled:false}),4,0,0,-5,sword);part(new T.BoxGeometry(8,170,12),5,0,140,0,sword);part(new T.OctahedronGeometry(18),1,0,-47,0,sword);
  tear=part(new T.PlaneGeometry(15,1800),5,0,500,-520);tear.visible=false;
  if(restored){
   // A glimpse of ordinary life returning through the opening; these are scenery, never rewards or NPC interactions.
   tear.material=materials[5].clone();materials.push(tear.material);tear.material.transparent=true;tear.material.opacity=.08;tear.material.depthWrite=false;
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
 active={root:result.group,gate,veil,sword,souls,heads,tear,restored,restoredBodies};result.counts.name=voidScene?(restored?'Aerth restored':'Abyssal Void'):'The King’s Hall';return result;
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
 if(a.sword){a.sword.visible=['charge','cut'].includes(e.akStage);a.sword.rotation.z=e.akStage==='cut'?-Math.min(1,(8-e.akClock)/2)*2.5:Math.sin(t)*.025;a.sword.position.y=75+(e.akCharge?.presses||0)*.6;}
 if(a.tear){a.tear.visible=e.akStage==='cut'||a.restored;a.tear.scale.x=e.akStage==='cut'?Math.max(1,(8-e.akClock)*9):70;}
 if(a.souls){const d=new T.Object3D();for(let i=0;i<120;i++){const angle=i*2.4,r=300+(i%17)*65;d.position.set(Math.sin(angle)*r,50+(i%11)*40+Math.sin(t*.7+i)*12+(a.restored?t%8*40:0),-250+Math.cos(angle)*r);d.scale.setScalar(a.restored?1.15:1);d.updateMatrix();a.souls.setMatrixAt(i,d.matrix);d.position.y+=29*d.scale.x;d.updateMatrix();a.heads.setMatrixAt(i,d.matrix);}a.souls.instanceMatrix.needsUpdate=true;a.heads.instanceMatrix.needsUpdate=true;}
}
