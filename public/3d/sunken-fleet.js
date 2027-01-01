import * as T from './three.module.js';
import {armTo} from './weapon-grips.js?v=2408c';
const {sin,cos,PI,abs,hypot}=Math,TAU=PI*2;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function sunkenFleet(api){
 const {scene,cam,piece,group,rig,header,keys,mark,held,edges,bind,button,chime,announce}=api;
 let seed=37265;
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
 const geo=group(),stone='#476c78',sand='#b8b488',timber='#895640',bronze='#d09754',ink='#283c4c',foam='#8efce1';
 const put=(...a)=>piece(geo,...a);
 const lights=new T.HemisphereLight('#bafffb','#637096',2.1),sun=new T.DirectionalLight('#ffefc4',2.15);
 sun.position.set(470,900,480);scene.add(lights,sun);
 const water=new T.Color('#156678');scene.background=water;scene.fog=new T.FogExp2(water,.00112);
 const hero=rig(api.actor,api.scale),p=hero.pivot.position;
 hero.pivot.rotation.y=Math.PI;
 const arms=['UpperArmR','UpperArmL','LowerArmR','LowerArmL'].map(n=>hero.model.getObjectByName(n)).filter(Boolean).map(b=>[b,b.quaternion.clone()]);
 hero.play(api.clips.Walk||api.clips.Run||api.clips.Idle,.5);p.set(0,396,860);
 // The seafloor is a shallow bowl punctured by the nave and the wreck's keel.
 put('box',sand,0,-54,-200,3700,100,3600);
 put('box','#6ce4e1',0,745,0,5300,8,5300,0,0,0,true,.55);
 for(let i=0;i<330;i++){
  const a=rnd()*TAU,r=1560+240*rnd(),h=360+680*rnd();
  put('rock',i%2?'#285563':'#315667',sin(a)*r,h*.32-90,cos(a)*r-300,180+390*rnd(),h,420,a);
  put('rock',i%2?'#528998':'#6798a4',(rnd()-.5)*2500,-25,(rnd()-.5)*2300,80+rnd()*120,58+95*rnd(),130,a)
 }
 const walls=[];
 function wall(c,x,y,z,w,h,d){walls.push({x,y,z,w,h,d});return put('box',c,x,y,z,w,h,d)}
 function gate(x,y,z,s){
  for(const j of [-1,1]){
   const X=x+142*j*s;
   wall(stone,X,y+130*s,z,57*s,264*s,65*s);
   for(const n of [14,205,252])put('box',n===205?bronze:ink,X,y+n*s,z,78*s,24*s,86*s);
   put('orb',foam,X,y+170*s,z+38*s,19*s,37*s,20*s,0,0,0,true);
   put('box',stone,x+j*83*s,y+298*s,z,192*s,55*s,74*s,-j*.48);
  }
  put('box',bronze,x,y+331*s,z,55*s,55*s,92*s,.785);
  put('box',foam,x,y+331*s,z+48*s,26*s,26*s,7*s,.785,0,0,true)
 }
 gate(0,0,-710,1.25);gate(0,0,-1140,1.09);gate(50,0,340,.96);
 for(const k of [-1,1])for(let j=0;j<6;j++){
  const x=k*(383+sin(j)*70),z=260-234*j,h=168+112*(1+sin(j*2.53+k));
  put('tube',stone,x,h/2,z,65,h,65);for(const v of [0,h])put('tube',bronze,x,v,z,83,22,83);
  put('rock','#39786c',x,h+15,z,87,25,89)
 }
 // Split hull, with a real opening between the ribs and a flooded lower deck.
 const X=-802,Z=-170;
 for(let i=-5;i<=5;i++){
  const z=Z+i*85,w=196-abs(i)**2*3.7;
  if(i!==1)wall(timber,X,62,z,w*1.6,16,83);
  for(const a of [-1,1]){
   if(a===1&&Math.abs(i-1)<2)continue;
   const x=X+w*a;wall('#70463a',x,124,z,21,134,79);
   put('box',bronze,x,190,z,28,17,84);
   put('box',timber,x+5*a,171,z,27,222+sin(i)*55,14,a*.19);
   put('tube',ink,x+17*a,134,z,39,10,39,PI/2);
  }
 }
 for(const j of [-1,1]){
  const z=Z+j*254;wall(ink,X,288,z,25,442,25);put('box',timber,X,465,z,346,13,13);
  for(let i=-4;i<=4;i++)put('box',i%3?'#ccafa0':'#bf7161',X+i*31,390+sin(i*3)*18,z+cos(i*.35)*37,32,142-35*sin(i*3),8,0,i*.09);
  for(const l of [-1,1])put('box',ink,X+l*83,339,z,4,358,4,-l*.5)
 }
 // The grotto is entered through two actual openings below the overhang.
 wall('#305869',791,350,-268,571,141,735);
 for(const x of [510,1080])for(const z of [-507,12])wall(stone,x,162,z,95,328,125);
 for(let i=0;i<24;i++)put('cone',i%2?'#51928c':'#468792',565+rnd()*485,252,-600+610*rnd(),44,rnd()*122,45,PI);
 for(let n=0;n<96;n++){
  const x=rnd()*2450-1225,z=rnd()*2290-1250;
  if(abs(x)<230||abs(x-790)<240&&abs(z+260)<350||abs(x-X)<200&&abs(z-Z)<440)continue;
  const h=65+rnd()*175,c=['#ef7661','#bd63a8','#efae52','#f196a4','#9459a4'][n%5];
  put('rock','#35636c',x,16,z,145,85,145);
  for(let j=-2;j<=2;j++){
   const u=h*(1-abs(j)*.23);
   put('tube',c,x+j*21,44+u*.5,z,14,u,14,-j*.21);
   for(const k of [-1,1]){
    const tx=x+j*(21+u*.095),ty=45+u;
    put('tube',c,tx+k*11,ty+7,z,8,42,8,-k*.63);
    put('orb',n%3===0?'#ffbe70':c,tx+k*23,ty+23,z,12,15,12,0,0,0,true)
   }
   put('cone','#379276',x+j*29,70,z+45,27,h,19,-j*.3)
  }
 }
 for(let j=0;j<19;j++)put('cone','#81fff7',-1100+j*123,513,-990+rnd()*1500,90+rnd()*165,930,124,-.34,0,0,true,.045);
 api.pack(geo);
 const fish=[];
 for(let i=0;i<37;i++){
  const root=group(),c=['#ff9c53','#66f5d6','#ffd052','#8dceff'][i%4];
  piece(root,'orb',c,0,0,0,32,15,8);piece(root,'fin',c,-19,0,0,19,14,5,-PI*.5);
  piece(root,'orb',ink,9,2,3,3);fish.push(root)
 }
 // A ray banks through the nave. Its wake moves the swimmer, never the camera.
 const ray=group(),wings=[];
 piece(ray,'ball','#1d4355',0,0,0,124,41,229);
 piece(ray,'cone','#32657c',0,-4,178,13,245,12,0,0,PI*.5);
 for(const a of [-1,1]){
  const fin=group(0,0,0,ray);wings.push(fin);
  piece(fin,'fin','#22546c',a*97,0,22,162,231,28,-a*PI/2,PI/2,0);
  piece(fin,'ball','#305d6c',a*71,1,18,185,20,120,0,-a*.44);
  for(let n=0;n<4;n++)piece(fin,'ball',foam,a*(56+n*19),11,29+n*6,6,3,6,0,0,0,true);
  piece(ray,'orb',foam,a*32,7,-75,12,9,18,0,0,0,true)
 }
 const bubbles=[];for(let i=0;i<86;i++)bubbles.push(piece(scene,'orb',foam,0,0,0,4,5,4,0,0,0,true,.53));
 const points=[
  ['Ship’s bell',-784,168,-149,'wreck'],['Pearl grotto',789,131,-279,'cave'],['Temple heart',0,127,-954,'treasure']
 ].map(([name,x,y,z,id],i)=>{
  const center=group(x,y,z),c=['#ffba52','#8cfff6','#fa83ce'][i];
  piece(center,'ring',c,0,0,0,84,84,84,0,0,0,true);
  piece(center,'orb',c,0,0,0,38,50,38,0,0,0,true);
  piece(center,'tube',c,0,211,0,8,375,8,0,0,0,true,.3);
  return {name,center,c,id,found:false}
 });
 const tour=api.record.reef===true;
 // The bell wakes the drowned crew. Follow them under the stern to return the lost lantern.
 const ghosts=[-1,1,0].map((side,i)=>{
  const a=group();
  piece(a,'orb','#bcfff8',0,24,0,21,24,23,0,0,0,true,.82);
  const sea='#7deedd',coat='#418ba4',cord='#f4da84';
  piece(a,'orb',coat,0,1,0,32,35,23,0,0,0,true,.68);
  piece(a,'tube',ink,0,34,0,26,6,25,-.09);
  piece(a,'orb',coat,0,37,0,i===1?34:26,12,27,-.1,0,0,true,.8);
  piece(a,'box',cord,0,34,13,6,4,3,0,0,0,true);
  piece(a,'tube',ink,0,-8,0,28,5,21);
  for(const s of [-1,1]){
   piece(a,'orb',ink,s*4,24,10,4,6,3);
   piece(a,'orb','#afffff',s*4,24,11.5,1.5,2,1.5,0,0,0,true);
   piece(a,'box',sea,s*6,9,10,4,18,4,-s*.65,0,0,true,.82);
   piece(a,'tube',coat,s*17,3,0,8,23,9,s*.52,0,0,true,.72);
   piece(a,'tube',sea,s*22,-1,7,6,22,6,0,0,1.33,true,.68);
   piece(a,'orb',sea,s*22,1,17,8,8,8,0,0,0,true,.89);
   piece(a,'cone',sea,s*7,-24,0,15,35,14,Math.PI+s*.16,0,0,true,.35);
  }
  for(const y of [5,-2,-7])piece(a,'ball',cord,0,y,12,3,3,3,0,0,0,true);
  piece(a,'ring',bronze,22,-3,17,8,11,8);
  piece(a,'tube','#ffd58c',22,-12,17,8,12,8,0,0,0,true);
  for(const h of [-19,-6])piece(a,'tube',ink,22,h,17,11,3,11);
  return a;
 });
 const lantern=group(X,116,Z+380);
 piece(lantern,'ring',bronze,0,32,0,22,26,22);
 piece(lantern,'orb','#80ffec',0,4,0,26,35,26,0,0,0,true);
 for(let j=0;j<6;j++)piece(lantern,'tube',bronze,15*sin(j*PI/3),4,15*cos(j*PI/3),3,34,3);
 piece(lantern,'cone',bronze,0,28,0,30,13,30);
 for(const h of [-14,23])piece(lantern,'tube',ink,0,h,0,37,7,37);
 let haunted=false,reunited=!!api.meta.fieldBook?.legends?.owned?.includes('anchor'),wokeAt=0;
 const clock={value:0};
 // Animated light ripples over the sand, masonry and hull.
 for(const m of new Set(geoMaterials())){
  if(!m.isMeshLambertMaterial)continue;
  m.onBeforeCompile=s=>{
   s.uniforms.seaTime=clock;
   s.vertexShader='varying vec3 bed;\n'+s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n\n#ifdef USE_INSTANCING\n bed=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;\n#else\n bed=(modelMatrix*vec4(transformed,1.)).xyz;\n#endif\n');
   s.fragmentShader='varying vec3 bed; uniform float seaTime;\n'+s.fragmentShader.replace('#include <opaque_fragment>', 'vec2 st=bed.xz*.053+bed.y*.003;float l=sin(st.x+seaTime+cos(st.y))+sin(st.y-seaTime*.7+sin(st.x))+sin(st.x*.67+st.y*.79+seaTime*.52);outgoingLight+=vec3(.09,.38,.36)*pow(1.-abs(sin(l*.59)),14.);\n#include <opaque_fragment>');
  };
 }
 function geoMaterials(){return scene.children.filter(o=>o.isInstancedMesh).map(o=>o.material)}
 api.room.position=()=>[p.x,p.y,p.z];
 let yaw=0,pitch=.23,wake=0;
 const exits=points.filter(q=>q.id!=='treasure');
 const exitName=q=>q.id==='wreck'?'Rudder':'Cave';
 let remaining=points.slice(),goal=remaining[0];
 const leave=api.room.querySelector('.leave');
 leave.textContent='Esc · Surface at Otto’s';
 const help=document.createElement('span');
 help.className='swimHelp';help.textContent='WASD · Swim     Drag or Z / C · Look';
 keys.append(help);
 bind(button(keys,'Space · Rise'),'Space');
 bind(button(keys,'Q · Dive'),'KeyQ');bind(button(keys,'Shift · Swim fast'),'ShiftLeft');
 const interact=button(api.room,'',e=>{if(!e.detail)edges.add('KeyE')});
 interact.className='reefAction';interact.hidden=true;bind(interact,'KeyE');
 // Never send a diver back to a collected light. After the last one, the
 // default exit works anywhere. R can still locate either local shortcut.
 function switchGoal(){
  const list=remaining.length?remaining:exits;
  if(list.length<2)return;
  goal=list[(list.indexOf(goal)+1)%list.length];chime()
 }
 const cycle=button(keys,'R · Next light',switchGoal);
 function takeLight(q,t){
  q.found=true;chime();
  remaining=points.filter(n=>!n.found);
  if(!remaining.includes(goal))goal=remaining[0];
  cycle.hidden=remaining.length===1;
  if(!remaining.length)cycle.textContent='R · Find exits';
  if(q.id==='wreck'&&!reunited){
   haunted=true;wokeAt=t;
   announce('Optional · Follow the crew to the lantern under the stern.',5)
  }else if(!remaining.length){
   announce(tour?'All three lights restored.':'Tideglass ready. Surface anywhere to claim your gold.',4)
  }else{
   announce(q.name+' lit · Swim to '+goal.name+'.',3)
  }
 }
 const vec=new T.Vector3(),lo=new T.Color('#123451'),hi=new T.Color('#2298a8');
 function surf(dest){api.returnTo(dest,remaining.length===0);api.finish()}
 function guide(current,prompt,beside){
  const left=remaining.length,count=points.length-left;
  const exit=prompt?.found&&prompt.id!=='treasure';
  const take=prompt&&!prompt.found;
  const action=beside?'Return the lantern':take?'Take light':exit?'Surface at '+exitName(prompt).toLowerCase():'';
  if(action){
   if(interact.hidden)interact.hidden=false;
   const text='E · '+action;
   if(interact.textContent!==text)interact.textContent=text;
   interact.classList.toggle('shortcut',!!(exit&&left))
  }else if(!interact.hidden)interact.hidden=true;
  const label=goal&&(left?goal.name:exitName(goal)+' exit');
  const pos=goal?.center.position;
  const tag='STORM COAST   /   '+Math.round((726-p.y)/10)+' m deep'+(current?'   /   Eastward current':'');
  const progress=count+' / 3 lights · ';
  const status=left?label+' · '+Math.round(p.distanceTo(pos)/10)+'\u00a0m':
   tour?'Dive complete':'Surface to claim your gold';
  header(tag,'The Sunken Fleet',progress+status,count/points.length);
  const warning=left&&count?'Surfacing resets these lights':'';
  if(leave.dataset.note!==warning)leave.dataset.note=warning;
  if(!goal||goal===prompt){
   if(mark.textContent)mark.textContent='';
   return
  }
  const dy=Math.round((pos.y-p.y)/10);
  const dest=vec.copy(pos).applyMatrix4(cam.matrixWorldInverse);
  const rear=dest.z>=-cam.near,right=dest.x>=0;
  if(!rear)dest.applyMatrix4(cam.projectionMatrix);
  const edge=rear||abs(dest.x)>.76;
  const x=edge?(right?88:12):50+50*dest.x;
  const y=rear?48:clamp(44-50*dest.y,30,64);
  // Keep the swimmer and the local E prompt clear as the camera turns.
  mark.style.left='clamp(min(31vw, 135px), '+x+'%, 100% - min(31vw, 135px))';
  mark.style.top=Math.min(y,34+abs(x-50)*1.65)+'%';
  const depth=abs(dy)<4?'same depth':abs(dy)+' m '+(dy>0?'up':'down');
  const text=(edge&&!right?'◀  ':'')+label+' · '+(rear?'turn around':depth)+(edge&&right?'  ▶':'');
  if(mark.textContent!==text)mark.textContent=text;
  mark.style.color=goal.c
 }
 announce(tour?'Collect all three lights again in one dive.':'Collect all three lights in one dive for gold.',5);
 return {look(dx,dy){yaw-=dx*.005;pitch=clamp(pitch+dy*.004,-.49,1.1)},step(dt,t,x,z){
  clock.value=t;if(edges.has('KeyR'))switchGoal();
  yaw+=dt*((held.has('KeyZ')?1:0)-(held.has('KeyC')?1:0))*1.6;
  const v=+held.has('Space')-held.has('KeyQ'),lv=Math.max(1,hypot(x,z,v)),speed=(held.has('ShiftLeft')?362:212)/lv;
  const dx=(x*cos(yaw)+z*sin(yaw))*speed,dz=(z*cos(yaw)-x*sin(yaw))*speed;
  const current=abs(p.z+553)<128&&p.y<275&&abs(p.x)<594?79:0;
  const before=p.clone();
  p.x=clamp(p.x+(dx+current)*dt,-1200,1200);p.z=clamp(p.z+dz*dt,-1280,1140);p.y=clamp(p.y+v*speed*dt,61,660);
  for(const o of walls){
   const a=Math.abs(p.x-o.x)-o.w/2-14,b=Math.abs(p.z-o.z)-o.d/2-14,c=Math.abs(p.y-o.y)-o.h/2-18;
   if(Math.max(a,b,c)>=0)continue;
   if(c>=a&&c>=b)p.y=before.y;else if(a>=b)p.x=before.x;else p.z=before.z
  }
  if(dx||dz)hero.pivot.rotation.y=Math.atan2(dx,dz);
  hero.model.rotation.x=.74+.47*Math.min(1,hypot(dx,dz)/210)-v*.5+.04*sin(t*4);
  for(const [b,q]of arms)b.quaternion.copy(q);
  hero.mixer.update(dt);hero.model.position.y=4*sin(t*3)-11;
  hero.pivot.updateMatrixWorld(true);
  for(const [b,q]of arms)q.copy(b.quaternion);
  for(const side of [-1,1]){
   const a=3.6*t+side*PI/2;
   const loc=(x,y,z)=>hero.pivot.localToWorld(new T.Vector3(x*side,y,z));
   armTo(hero.model,side>0?'R':'L',loc(14+5*sin(a),5+12*sin(a),23+24*cos(a)),loc(25,5,18),null,.86)
  }
  water.copy(lo).lerp(hi,p.y/660);scene.fog.density=.00106-.00039*p.y/660;
  const camVector=vec.set(sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch));
  let length=249;
  for(let i=45;i<length;i+=12){
   if(walls.some(o=>abs(p.x+camVector.x*i-o.x)<o.w*.5+8&&abs(p.z+camVector.z*i-o.z)<o.d*.5+8&&abs(p.y+camVector.y*i-o.y)<o.h*.5+11)){
    length=i-10;break
   }
  }
  cam.position.copy(p).addScaledVector(camVector,length);cam.position.y=clamp(cam.position.y,32,705);
  cam.lookAt(p.x-39*sin(yaw),p.y+13,p.z-39*cos(yaw));cam.updateMatrixWorld();
  fish.forEach((q,i)=>{
   const a=t*.32+i*.17+(i>18?PI:0),b=i%6;
   q.position.set(710*cos(a),235+sin(t*2+i)*15+55*b,-300+650*sin(a)+b*64);
   q.rotation.y=-a-PI/2+.21*sin(t*10+i)
  });
  bubbles.forEach((q,i)=>{
   if(i<14)q.position.set(p.x+sin(i*5)*14,p.y+(t*98+i*17)%119,p.z+cos(i*3)*17);
   else q.position.set(sin(i*9.1)*987,(i*147+t*68)%723,cos(i*2.9)*1050);
  });
  ray.position.set(565*sin(t*.23),330+90*cos(t*.55),-310+590*cos(t*.23));ray.rotation.y=PI/2-t*.23;
  wings[0].rotation.z=sin(t*3)*.45;wings[1].rotation.z=-wings[0].rotation.z;
  wake-=dt;if(ray.position.distanceTo(p)<133&&wake<0){p.y=Math.min(660,p.y+39);wake=5;announce('The great ray’s wake lifts you.',1.3)}
  let prompt=null;
  for(const q of points){
   q.center.rotation.y=t*1.36;q.center.rotation.z=sin(t*.91)*.3;
   q.center.scale.setScalar(q.found?.64:1+.09*sin(t*2));
   if(p.distanceTo(q.center.position)<102)prompt=q
  }
  const beside=haunted&&!reunited&&p.distanceTo(lantern.position)<93;
  lantern.visible=haunted&&!reunited;
  ghosts.forEach((a,i)=>{
   a.visible=lantern.visible;
   const v=clamp((t-wokeAt-i*.45)/5,0,1);
   a.position.set(X+Math.sin(t+i*2)*18+(i-1)*71,173+11*sin(t*2+i),Z+36+236*v+i*19);
   a.rotation.y=Math.atan2(p.x-a.position.x,p.z-a.position.z)
  });
  if(beside&&edges.has('KeyE')){
   if(api.haunt?.()){reunited=true;chime();announce('The crew can rest. You recovered the Drowned Bell.',4)}
  }else if(prompt&&edges.has('KeyE')){
   if(!prompt.found){
    takeLight(prompt,t)
   }else if(prompt.id!=='treasure'){surf(prompt.id);return}
  }
  guide(current,prompt,beside&&!reunited);
 },surface:()=>surf('shore')}
}
