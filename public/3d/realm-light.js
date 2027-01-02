import {country,weather} from './far-country.js?v=2487';
import * as T from './three.module.js';
// Zenith, horizon, distant ridge, near ridge, light, air, drifting motes.
const sets={
 castle:'211644 9780dc 514890 191333 b8bffa 8378be ffd4af',
 coast:'0d2044 80aebb 415a75 142844 ffc781 73a2ae d0faff',
 meadow:'386fb1 ffe3a6 877f93 214c46 ffd291 d4c29e fff19a',
 woods:'0e2141 9bd0aa 3d7982 0d3238 ccfdeb 62998a cefe78',
 canyon:'804774 ffbe68 c36d52 612e39 ffb763 d49369 ffdb89',
 ruins:'1a2550 ff9d83 805572 23243c ffa55a 957486 ffb26e',
 crypt:'080d23 437576 244454 101229 73ffdc 416571 80fbe8',
 ice:'080f39 699bda 475c99 182c66 92eaff 82a6db eaffff',
 lava:'210e29 ff5517 b42924 280e22 ff7c1a b0412c ff972b',
 void:'0c0529 7634a6 462282 150d37 d598ff 6949a5 e4b5ff',
 sun:'3566ab fff0c0 d59179 785576 ffe19b eac89f fff5c5',
 haven:'314889 ffb68a a46876 403557 ffd491 e6a388 ffd27b'
};

function biome(w,g){
 if(w.escape)return ['ruins','crypt','lava'][(Math.max(1,w.floor)-1)%3]||'crypt';
 if(g.sparringRoom)return 'ruins';
 if(g.riftHall)return 'void';
 if(w.hub)return 'haven';
 if(w.bonus)return 'sun';
 if(w.arena)return w.arenaLava?'lava':g.arenaMap==='parkour'?'castle':'ruins';
 if(w.trial)return ({warrior:'ruins',ranger:'woods',mage:'ice',ninja:'haven',paladin:'sun',pyromancer:'lava',reaper:'void',berserker:'canyon',pirate:'coast',chronomancer:'sun',necromancer:'crypt'})[g.trial]||'castle';
 if(w.endless)return 'void';
 if(w.bossRush)return ['woods','crypt','canyon','ice','lava','void','castle'][g.brIdx]||'castle';
 if(w.delve)return ({plains:'meadow',forest:'woods',badlands:'canyon',canyon:'canyon',ruins:'ruins',dungeon:'crypt',frost:'ice',volcano:'lava',void:'void',marble:'sun',apex:'castle'})[w.theme]||'crypt';
 if(w.side)return ['woods','canyon','crypt','ice','lava','void','sun'][g.zone];
 if(w.finalStage==='void')return 'void';
 if(w.finalStage==='restored')return 'haven';
 if(g.zone===0)return g.area===1?'woods':'meadow';
 if(g.zone===2)return g.area===0?'ruins':'crypt';
 return ['meadow','canyon','ruins','ice','lava','coast','sun','castle'][g.zone]||'haven';
}
function paint(key,p,seed){
 const c=document.createElement('canvas'),W=c.width=4096,H=c.height=2048,g=c.getContext('2d');
 seed=seed||1;
 const random=()=>((seed=seed*16807%2147483647)/2147483647);
 const [zen,sky,far,near,sun]=p;
 const woods=['meadow','woods','haven'].includes(key),night=['ice','void','crypt','woods','lava','ruins','castle'].includes(key);
 function gradient(y,h,...cols){const a=g.createLinearGradient(0,y,0,y+h);cols.forEach((v,i)=>a.addColorStop(i/(cols.length-1),v));g.fillStyle=a;g.fillRect(0,y,W,h)}
 function halo(x,y,r,col){let a=g.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,col);a.addColorStop(1,col.slice(0,7)+'00');g.fillStyle=a;g.fillRect(x-r,y-r,r*2,r*2)}
 function poly(col,...pts){g.fillStyle=col;g.beginPath();for(const [x,y] of pts)g.lineTo(x,y);g.closePath();g.fill()}
 function disc(x,y,r,col){g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,7);g.fill()}
 gradient(0,1140,zen,zen,zen,sky);gradient(1139,910,sky,near,zen);
 if(night){
 for(let i=0;i<3900;i++){let x=random()*W,y=random()*1010;g.globalAlpha=random();disc(x,y,.4+random()**8*1.4,'#fffdfa')}g.globalAlpha=1;
 }
 if(key==='ice'||key==='void'){
 for(let i=0;i<3;i++)for(let x=0;x<W;x+=2){
 const y=895-40*i+44*Math.sin(x*Math.PI/256+i)+30*Math.cos(x*Math.PI/512+i*.5);
 const h=105+random()*90;let a=g.createLinearGradient(0,y-h,0,y+18);const tint=key==='ice'?(i===1?'#9d8cff':'#44ffce'):(i===0?'#f054cc':'#855aff');
 a.addColorStop(0,tint+'00');a.addColorStop(.88,tint+'66');a.addColorStop(1,tint+'00');g.fillStyle=a;g.fillRect(x,y-h,2,h+18)}
 }
 if(!['crypt','lava'].includes(key)){
 const x=1845,y=932;
 halo(x,y,245,sun+'bb');halo(x,y,102,'#fff7e6aa');
 disc(x,y,key==='void'?61:36,'#fff9d8');
 if(key==='void'){disc(x,y,58,'#160e31');g.strokeStyle='#ffe7ff';g.lineWidth=3;g.beginPath();g.ellipse(x,y,100,11,-.31,0,7);g.stroke()}
 if(!night)for(let i=0;i<105;i++){let x=random()*W,y=750+random()*231;for(let n=0;n<9;n++){g.fillStyle='#fff5e82a';g.fillRect(x+random()*110,y+random()*15,random()*100,2+random()*7)}}
 }
 for(let j=0;j<3;j++){
 const col=j===0?far:near,base=1045+108*j;
 g.globalAlpha=j===0?.65:j===1?.78:1;
 for(let x=-300;x<W+260;){
 let width=58+random()*158,h=55+random()*135,y=base-h+37*Math.sin(x*.012);
 if(key==='coast'){
 poly(col,[x-20,base+100],[x+width*.2,y+75],[x+width*.33,y],[x+width*.55,y+39],[x+width,base+100]);
 if(random()<.22){g.fillStyle='#d7c4ad';g.fillRect(x+width*.33-5,y-46,10,56);halo(x+width*.33,y-45,40,'#ffcd74ee');disc(x+width*.33,y-46,4,'#fff1b0')}
 }else if(key==='canyon'){
 const s=width*.28;poly(col,[x,base+100],[x+s,y+60],[x+s*1.1,y],[x+width-s,y],[x+width-s*.8,y+62],[x+width,base+100]);
 g.fillStyle=sun+'66';g.fillRect(x+s*1.1,y,width-s*2.1,6);
 for(let i=0;i<4;i++){g.fillStyle='#41133733';g.fillRect(x+s*1.1,y+13+i*16,width-s*2.1,5)}
 }else if(key==='void'||key==='crypt'){
 const a=width*.3;poly(col,[x,y],[x+a,y-40],[x+width*.72,y-20],[x+width*.48,y+h]);poly('#120d2780',[x,y],[x+a,y-40],[x+width*.48,y+h]);poly(sun+'99',[x,y],[x+a,y-40],[x+width*.72,y-20],[x+a,y-34]);
 }else{
 let mid=x+width*.48;
 poly(col,[x-40,base+80],[mid,y],[x+width+40,base+80]);
 poly('#0a11284d',[mid,y],[mid-12,y+h*.5],[x+width,base+80],[x+width+40,base+80]);
 if(key==='ice'||key==='meadow')poly('#e1faffbb',[mid,y],[mid+width*.2,y+h*.35],[mid+7,y+h*.19],[mid-6,y+h*.36],[mid-10,y+h*.23],[mid-width*.25,y+h*.43]);
 if(key==='lava'){halo(mid,y,90,'#ff571999');for(let k=0;k<3;k++){g.strokeStyle=k?'#ff6b24':'#ffe17b';g.lineWidth=2;g.beginPath();g.moveTo(mid,y);for(let l=1;l<11;l++)g.lineTo(mid+(k-1)*l*4+random()*9,y+h*l*.095);g.stroke()}}
 if(woods&&j>0)for(let q=0;q<18;q++){let t=random(),a=x+t*width,b=y+Math.abs(t-.48)*h*2-12,r=12+random()*25;for(let n=0;n<3;n++)poly(col,[a,b-r+n*12],[a-6-n*4,b-6+n*13],[a+6+n*4,b-6+n*13])}
 if(['ruins','sun','haven','castle'].includes(key)){
 for(let n=-2;n<3;n++){
 let tx=mid+20*n,ty=y+Math.abs(n)*22-35-random()*51;
 g.fillStyle=col;g.fillRect(tx,ty,21,base+30-ty);g.fillRect(tx-2,ty,25,5);
 if(key==='ruins'){for(let k=0;k<3;k++)g.fillRect(tx+k*8,ty-6,5,8)}
 else poly(key==='sun'?'#ebae56':col,[tx-3,ty],[tx+10,ty-30],[tx+24,ty]);
 g.fillStyle=sun;for(let k=0;k<3;k++)g.fillRect(tx+6,ty+10+k*19,3,8)
 }}
 }
 x+=width*.72;
 }
 g.globalAlpha=1;
 if(key!=='void')gradient(base-100,190,sky+'00',sky+'77',far);
 }
 if(key!=='void')gradient(1180,868,near+'00',near,zen,zen);
 if(key==='coast'){
 gradient(1058,990,'#5e95a9','#25435f','#112440','#081932');
 for(let j=0;j<2100;j++){g.fillStyle='#b9eeff36';g.fillRect(random()*W,1058+random()**2*430,random()*76,1+random()*2)}
 }
 gradient(960,155,p[5]+'00',p[5]+'66',p[5]);
 gradient(1114,934,p[5],near,zen);
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=T.RepeatWrapping;return tex;
}
// At sky depth, a single unlit draw. A ring of fluted blue ice pinches
// into a dark ceiling and falls away below the shelf into turquoise haze.
// Mirror the same seam at both ends rather than wrapping a painted horizon.
function iceVault(seed){
 const pos=[],colors=[],tint=new T.Color(1,1,1);
 const random=()=>((seed=seed*16807%2147483647)/2147483647);
 const samples=104;
 const bands=[[0,1,'#081525'],[.53,1.12,'#102742'],[.83,.68,'#163b52'],
  [.74,.39,'#216074'],[.93,.28,'#588ea2'],[1,.03,'#36718b'],
  [.85,-.18,'#164362'],[.64,-.57,'#0c3047'],[.41,-.82,'#0a1e34'],[0,-1,'#06132b']];
 function column(i){
  const a=i*Math.PI*2/samples,fold=.78+.22*random(),light=.66+.28*Math.cos(a*6)+random()*.56;
  return bands.map(([r,y,c],j)=>{
   const rad=r*(fold+.14*random()),angle=a+.044*Math.sin(j*1.42+a*5),height=y+(r?(random()-.5)*.14:0);
   return {point:[Math.sin(angle)*rad,height,Math.cos(angle)*rad],
    color:new T.Color(c).multiplyScalar(r?light:1)};
  });
 }
 function face(a,b,c){
  const gain=.77+.4*random();
  for(const v of [a,b,c]){
   pos.push(...v.point);
   colors.push(v.color.r*gain,v.color.g*gain,v.color.b*gain);
  }
 }
 const first=column(0);
 let last=first;
 for(let i=1;i<=samples;i++){
  const next=i===samples?first:column(i);
  for(let j=1;j<bands.length;j++){
   if(j>1)face(last[j-1],last[j],next[j-1]);
   if(j<bands.length-1)face(next[j-1],last[j],next[j]);
  }
  // Suspended ice teeth. Draw in front of the adjoining facets only.
  if(i%4!==0){
   const a=last[3],b=next[3],d=.16+random()*.27;
   face(a,b,{point:a.point.map((n,k)=>k===1?n-d:n*.95+b.point[k]*.05),
    color:new T.Color(i%5?'#6294aa':'#a7e3e7')});
  }
  last=next;
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 const mat=new T.ShaderMaterial({side:T.DoubleSide,vertexColors:true,depthWrite:false,uniforms:{tint:{value:tint}},
  vertexShader:`varying vec3 ice;void main(){ice=color;vec4 q=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=q.xyww;}`,
  fragmentShader:`varying vec3 ice;uniform vec3 tint;void main(){gl_FragColor=vec4(ice*tint,1.);
   #include <colorspace_fragment>
  }`});
 const mesh=new T.Mesh(geo,mat);
 mesh.frustumCulled=false;mesh.renderOrder=-100;mesh.name='Deep ice · vault';
 return {mesh,tint,tick(){},dispose(){geo.dispose();mat.dispose()}};
}
function addSky(key,p,seed){
 const map=paint(key,p,seed);
 const m=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{tint:{value:new T.Color(1,1,1)},pan:{value:map},time:{value:0}},
 vertexShader:'varying vec3 dir;void main(){dir=position;vec4 q=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=q.xyww;}',
 fragmentShader:`varying vec3 dir;uniform vec3 tint;uniform sampler2D pan;uniform float time;
 void main(){vec3 n=normalize(dir);vec2 uv=vec2(.5+atan(-n.x,-n.z)/6.283185,.5+asin(n.y)/3.141593);
 #ifdef CURTAIN
 float k=smoothstep(.53,.60,uv.y);uv.x+=k*.014*sin(time*.19+uv.x*45.);
 #endif
 gl_FragColor=texture2D(pan,uv)*vec4(tint,1.);
 #include <colorspace_fragment>
 }`,defines:['ice','void'].includes(key)?{CURTAIN:1}:{}});
 const mesh=new T.Mesh(new T.SphereGeometry(1,48,24),m);mesh.frustumCulled=false;mesh.renderOrder=-100;
 return {mesh,tint:m.uniforms.tint.value,tick(t){m.uniforms.time.value=t},dispose(){map.dispose();mesh.geometry.dispose();m.dispose()}}
}
// Patch only scenery materials. Shared materials are restored when the map is released.
function surfaces(root,key,p){
 const seen=new Map(),ice=key==='ice',fire=key==='lava',polished=['sun','ice','void','crypt'].includes(key);
 root.traverse(o=>{
 const m=o.material;
 if(!o.isMesh||!(m?.isMeshLambertMaterial||m?.userData?.campaignSurface)||seen.has(m))return;
 const old=m.onBeforeCompile,cache=m.customProgramCacheKey;
 seen.set(m,()=>{m.onBeforeCompile=old;m.customProgramCacheKey=cache;m.needsUpdate=true});
 const prior=cache.call(m);m.customProgramCacheKey=()=> 'realms3-'+key+prior;
 m.onBeforeCompile=function(s,r){
 old.call(this,s,r);s.uniforms.toneRealm={value:new T.Color(p[4])};
 s.vertexShader='varying vec3 posRealm;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
 vec4 realm=vec4(transformed,1.);
 #ifdef USE_INSTANCING
 realm=instanceMatrix*realm;
 #endif
 posRealm=(modelMatrix*realm).xyz;`);
 s.fragmentShader=`uniform vec3 toneRealm;varying vec3 posRealm;
 float rn(vec2 p){vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 float field(vec2 p){vec2 a=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(rn(a),rn(a+vec2(1,0)),f.x),mix(rn(a+vec2(0,1)),rn(a+vec2(1)),f.x),f.y);}
 `+s.fragmentShader.replace('#include <opaque_fragment>',`
 vec2 uv=posRealm.xz+vec2(.51,.83)*posRealm.y;
 // Suppress detail finer than the pixel footprint. Preserve the mean tone
 // instead of letting the grain toggle as a distant wall crosses a pixel.
 vec2 footprint=fwidth(uv);
 float span=max(footprint.x,footprint.y);
 float coarse=mix(field(uv*.038),.5,smoothstep(.5,1.4,span*.038));
 float fine=mix(field(uv*.35),.5,smoothstep(.35,1.,span*.35));
 float grain=mix(rn(floor(uv*1.65)),.5,smoothstep(.25,1.,span*1.65));
 float seam=abs(coarse+.12*fine-.49);
 outgoingLight*=.76+.28*coarse+.13*fine+.08*grain;
 vec3 eye=normalize(cameraPosition-posRealm);
 float farFade=1.-smoothstep(250.,1050.,length(cameraPosition-posRealm));
 float rim=pow(1.-max(dot(normal,normalize(vViewPosition)),0.),3.);
 outgoingLight+=toneRealm*(.012+.048*rim);
 ${polished?'outgoingLight+=toneRealm*(.035+.17*coarse)*pow(max(0.,dot(reflect(-eye,vec3(0,1,0)),normalize(vec3(.24,.36,-.87)))),9.);':''}
 ${ice?'outgoingLight+=vec3(.21,.55,.7)*.32*(1.-smoothstep(.002,.013,seam))*farFade;':''}
 ${fire?'outgoingLight+=vec3(1.,.16,.012)*(1.-smoothstep(.006,.026,seam))*smoothstep(.46,.82,field(uv*.012))*farFade;':''}
 #include <opaque_fragment>`);
 };
 m.needsUpdate=true;
 });
 return ()=>seen.forEach(f=>f())
}
function drift(key,p){
 const count=key==='ice'?500:215,coords=new Float32Array(count*3),geo=new T.BufferGeometry();
 const speeds={coast:-88,ice:-31,canyon:-4,lava:36,void:7,meadow:-9,sun:-13,haven:-6},speed=speeds[key]||4;
 const wind=key==='coast'?38:key==='canyon'?75:key==='ice'?22:8;
 for(let i=0;i<coords.length;i++)coords[i]=Math.random()*1200;
 const pos=new T.BufferAttribute(coords,3);geo.setAttribute('position',pos);
 const m=new T.PointsMaterial({color:p[6],transparent:true,opacity:key==='canyon'?.55:.84,size:key==='ice'?2.6:1.95,depthWrite:false,blending:T.AdditiveBlending});
 const mesh=new T.Points(geo,m);mesh.frustumCulled=false;
 let last=0;
 function tick(t,a){const dt=Math.min(.05,t-last);last=t;
 for(let i=0;i<coords.length;i+=3){
 coords[i]+=dt*(wind+Math.sin(t+i)*9);coords[i+1]+=speed*dt;coords[i+2]+=dt*7*Math.cos(t+i);
 for(let j=0;j<3;j++){const min=j===0?a.x-610:j===1?(a.y||0)-65:a.z-610,len=j===1?385:1220;coords[i+j]=min+((coords[i+j]-min)%len+len)%len}
 }pos.needsUpdate=true}
 return {mesh,tick,dispose(){geo.dispose();m.dispose()}}
}

import {buildDistrict} from './district-art.js?v=2455';
export function dress(scene,root,w){
 const g=window.__BF3?.G;
 if(!g||g.devBriar||g.devKeep)return;
 if(g.briarDistrict&&!w.bonus&&!g.voyage){
  const p=sets.meadow.split(' ').map(v=>'#'+v),skyline=country(root,'meadow',p,817);
  const climate=weather(scene,root,'meadow',p,817,null,skyline,false);
  const before=root.userData.dispose,state={key:'meadow',horizon:skyline.triangles};window.__BFRealms=state;
  root.userData.dispose=()=>{climate.dispose();skyline.dispose();before?.()};
  return world=>{if(world.p)climate.tick(g.time||0,world.p,g,null,state)};
 }
 const key=biome(w,g),p=sets[key].split(' ').map(s=>'#'+s);
 const route=w.bonus||g.voyage||g.sparringRoom?null:g.crossroads;
 const id=route?.id||w.escape||g.trial||g.areaName||key;
 let seed=527;for(const ch of String(id))seed=(seed*31+ch.charCodeAt(0))%2147483647;
 const dark=w.area===1&&!w.side&&!w.trial&&!w.hub;
 if(dark&&key==='ice')Object.assign(p,{0:'#061835',1:'#488bbe',5:'#4683ad'});
 if(dark&&key==='canyon')Object.assign(p,{0:'#3d3162',1:'#ff9863',5:'#bf735c'});
 if(dark&&key==='sun')Object.assign(p,{0:'#2d2386',1:'#ffbfbc',5:'#b7a3d5'});
 if(dark&&key==='coast')Object.assign(p,{0:'#111337',1:'#88b3cb',5:'#6389b1'});
 if(dark&&key==='lava')Object.assign(p,{0:'#30091f',1:'#ff8430',5:'#952d22'});
 if(w.trialLook){p[4]=w.trialLook.accent;p[6]=w.trialLook.accent}
 const riverTown=!!w.hubArt?.city;
 const enclosed=key==='ice'&&(g.iceCaves||g.frostOfficers);
 if(enclosed)p[5]='#38677f';
 const restore=surfaces(root,key,p),sky=riverTown?null:enclosed?iceVault(seed):addSky(key,p,seed);
 const air=enclosed?null:drift(key,p);
 const oldFog=scene.fog;
 if(!riverTown&&!g.voyage&&w.finalStage!=='void'&&w.finalStage!=='restored')scene.fog=new T.Fog(p[5],w.hub?850:550,w.hub?2600:key==='crypt'?1850:2600);
 root.traverse(o=>{
  if(o.isDirectionalLight){o.color.lerp(new T.Color(p[4]),.22);o.intensity*=1.11}
 });
 if(sky)root.add(sky.mesh);
 const hills=sky&&!enclosed&&!['crypt','void'].includes(key)?country(root,key,p,seed):null;
 if(air)root.add(air.mesh);
 const extras=ornament(root,w,key,p),district=buildDistrict(root,g,w,route,key,p,seed),before=root.userData.dispose;
 const state={key,id,route,horizon:hills?.triangles||0,rooms:district.rooms,instances:district.instances,links:route?.steps.length||0};
 const climate=weather(scene,root,key,p,seed,sky,hills,riverTown);
 window.__BFRealms=state;
 root.userData.dispose=()=>{
  climate.dispose();hills?.dispose();restore();scene.fog=oldFog;sky?.dispose();air?.dispose();extras.dispose();district.dispose();
  if(window.__BFRealms===state)window.__BFRealms=null;
  before?.()
 };
 return world=>{
  const t=window.__BF_META?.().reduceMotion?0:(g.time||0);
  extras.tick(t);sky?.tick(t);if(world.p){climate.tick(t,world.p,g,air,state);if(air?.mesh.visible)air.tick(t,world.p);district.tick(t,world.p)}
 }
}
// Details follow existing props, leaving the floor and collision map alone.
function ornament(root,w,key,p){
 const boxes=[],gems=[],light=[];
 const cube=(x,y,z,a,b,d,c,angle=0)=>boxes.push([x,y,z,a,b,d,c,angle]);
 const glow=(x,y,z)=>light.push(x,y,z);
 const gen=new T.Object3D();
 const gold='#e2ab57';
 for(const q of w.deco){
 if(q.lead===false)continue;
 const {x,z}=q,y=q.y0||0,h=q.h||20,a=q.w||20,b=q.d||a;
 const k=Math.abs(Math.sin(x*31+z*23));
 if(q.kind==='tree'&&q.lead&&q.trunkH&&['meadow','woods'].includes(key)){
 const height=(q.trunkH||0)+h+30,base=y-(q.trunkH||0),top=base+height*.92;
 const leaf=key==='woods'?['#133535','#155148','#22675b','#337967']:['#677834','#909137','#b9a637','#cd8a34'];
 for(let j=0;j<11;j++){
 const phi=j*2.4+k,rad=j<8?height*.18:height*.065,size=height*(.15+.105*Math.abs(Math.sin(j+x)));
 cube(x+Math.cos(phi)*rad,top+height*((j<8?-.14:.02)+.08*Math.sin(j*23)),z+Math.sin(phi)*rad,size,size*.72,size,leaf[j%4],phi)
 }
 }
 if(q.kind==='lantern'){
 const top=key==='meadow'||key==='woods'?y-(q.postH||0)+(q.lampH||47)*.82:y+h*.84;
 glow(x,top,z)
 }
 if(key==='sun'&&q.kind==='column'){
 const base=y-(q.pillarH||0),top=y+h;
 for(const [yy,sz,thick,c] of [[base+6,1.18,7,gold],[base+16,1.04,3,'#965733'],[top-8,1.16,6,gold],[top-19,1.06,4,gold]]){
 cube(x,yy,z,a*sz,thick,b*sz,c)}
 if(top-base>90){for(const sign of [-1,1]){cube(x,top-44,z+sign*b*.515,a*.45,42,2,'#216576');cube(x,top-66,z+sign*b*.52,a*.47,3,2,gold)}}
 }
 if(['ice','void','lava'].includes(key)&&h>42&&a<115&&k>.4&&(q.kind==='rock'||q.kind==='standstone'||q.theme==='void'||q.theme==='frost'||q.theme==='volcano'||q.theme==='ember')){
 const tip=y+h*.92;
 for(let j=-1;j<2;j++)gems.push([x+j*a*.18,tip,z+Math.sin(j)*b*.12,6,Math.min(44,h*.34)*(j?.7:1),6,j?p[4]:p[6],j*.31]);
 glow(x,tip+6,z)
 }
 }
 const parts=[];
 for(const [data,type] of [[boxes,0],[gems,1]]){
 if(!data.length)continue;
 const mesh=new T.InstancedMesh(type?new T.OctahedronGeometry(1):new T.BoxGeometry(),type?new T.MeshBasicMaterial():new T.MeshLambertMaterial(),data.length);
 data.forEach(([x,y,z,sx,sy,sz,c,a],i)=>{gen.position.set(x,y,z);gen.scale.set(sx,sy,sz);gen.rotation.set(0,type?0:a,type?a:0);gen.updateMatrix();mesh.setMatrixAt(i,gen.matrix);mesh.setColorAt(i,new T.Color(c))});
 mesh.receiveShadow=true;root.add(mesh);parts.push(mesh)
 }
 let mat;
 if(light.length){
 const c=document.createElement('canvas');c.width=c.height=96;const g=c.getContext('2d'),grad=g.createRadialGradient(48,48,0,48,48,48);
 grad.addColorStop(0,'#ffffffff');grad.addColorStop(.13,'#ffffffaa');grad.addColorStop(.42,'#ffffff39');grad.addColorStop(1,'#ffffff00');g.fillStyle=grad;g.fillRect(0,0,96,96);
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(light,3));
 mat=new T.PointsMaterial({map:new T.CanvasTexture(c),color:['meadow','woods','haven','ruins','sun'].includes(key)?'#ffb650':p[4],size:128,blending:T.AdditiveBlending,transparent:true,depthWrite:false,fog:false});
 const o=new T.Points(geo,mat);root.add(o);parts.push(o)
 }
 return {tick(t){if(mat)mat.opacity=.71+.07*Math.sin(t*5)+.08*Math.sin(t*9)},dispose(){mat?.map.dispose();for(const o of parts){o.geometry.dispose();o.material.dispose()}}}
}
