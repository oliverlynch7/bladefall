import * as T from './three.module.js';
import {campaignMaterial} from './campaign-materials.js?v=2187a';
const {PI,sin,cos,abs,max,min}=Math,TAU=PI*2;
const ice='#8ae9db',foam='#d1fbec',gold='#deaa5a',light='#ffdd94',iron='#34384a',copper='#a66d48',
 stone='#818b98',chalk='#beb9a5',slate='#343e56',tile='#366776',wood='#955a39',oak='#5f3830',silk='#bc4835';
const hash=i=>{const x=sin(i*3.725+4.4)*3191.849;return x-Math.floor(x)};
const v=(x,y,z)=>new T.Vector3(x,y,z);
// Every rigid cluster owns one instance draw per geometry and material pair.
// Reuse the campaign surfaces and keep the water, vessels and cables independent.
export function yard(root){
 const trash=new Set(),geo={},mat={},pending=new Map(),temp=new T.Object3D();
 const own=o=>{trash.add(o);return o};
 const getGeo=k=>geo[k]||=own(({
  box:()=>new T.BoxGeometry(),post:()=>new T.CylinderGeometry(.5,.5,1,12),
  cap:()=>new T.CylinderGeometry(.06,.5,1,8),taper:()=>new T.CylinderGeometry(.36,.5,1,10),
  urn:()=>new T.CylinderGeometry(.5,.35,1,14),bead:()=>new T.SphereGeometry(.5,14,10),
  ring:()=>new T.TorusGeometry(.45,.046,6,20),rock:()=>new T.DodecahedronGeometry(.5,0),
  bell:()=>new T.LatheGeometry([[0,.51],[.18,.5],[.32,.38],[.35,.04],[.42,-.29],[.5,-.4],[.48,-.46],[.4,-.46],[.27,-.19],[0,.1]].map(a=>new T.Vector2(...a)),20)
 })[k]());
 const getMat=k=>mat[k]||=own(k==='glow'?new T.MeshBasicMaterial({toneMapped:false}):campaignMaterial(k,{detailStrength:.63,bumpStrength:.032}));
 function add(q,shape,finish,c,x,y,z,w,h=w,d=w,rx=0,ry=0,rz=0){
  if(!pending.has(q))pending.set(q,new Map());
  const map=pending.get(q),key=shape+':'+finish;
  if(!map.has(key))map.set(key,{shape,finish,items:[]});
  temp.position.set(x,y,z);temp.scale.set(w,h,d);temp.rotation.set(rx,ry,rz,'YXZ');temp.updateMatrix();
  map.get(key).items.push([temp.matrix.clone(),new T.Color(c)]);
 }
 function kit(q){
  const part=(...a)=>add(q,...a),box=(c,x,y,z,w,h,d,ry=0,k='masonry')=>part('box',k,c,x,y,z,w,h,d,0,ry);
  const post=(c,x,y,z,w,h,k='metal')=>part('post',k,c,x,y,z,w,h,w);
  const rope=(c,a,b,r=2,k='wood')=>{
   const u=v(...a),dir=v(...b).sub(u),l=dir.length(),m=u.addScaledVector(dir,.5);
   const rot=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(v(0,1,0),dir.normalize()),'YXZ');
   part('post',k,c,m.x,m.y,m.z,r,l,r,rot.x,rot.y,rot.z);
  };
  function lamp(x,y,z,s=1,c=light){
   post(iron,x,y+13*s,z,3*s,26*s);
   for(const a of [22,35])post(gold,x,y+a*s,z,13*s,3*s);
   part('post','glow',c,x,y+29*s,z,9*s,13*s,9*s);part('cap','metal',iron,x,y+40*s,z,17*s,9*s,17*s);
   for(const dx of [-4,4])box(iron,x+dx*s,y+29*s,z+3*s,1.2*s,14*s,1.2*s);
  }
  function flag(x,y,z,c,w=34,h=91){
   box(gold,x,y,z,w+9,2.3,3);box(c,x,y-h*.43,z,w,h*.86,2);
   for(const a of [-1,1]){box(gold,x+a*(w/2-2),y-h*.41,z+1.3,1.5,h*.82,1);
    part('box','masonry',c,x+a*w*.21,y-h*.85,z,w*.53,w*.56,2,0,0,a*.52)}
   part('box','metal',light,x,y-h*.41,z+1.6,w*.38,w*.38,1,0,0,PI*.25);
  }
  function person(x,y,z,coat,head,k=1){
   const skin='#cd8c66';
   for(const d of [-1,1]){
    post(iron,x+4*d*k,y+7*k,z,6*k,14*k);
    rope(coat,[x+d*8*k,y+29*k,z],[x+d*11*k,y+20*k,z+4*k],6*k);
    part('bead','wood',skin,x+11*d*k,y+19*k,z+4*k,5*k);
   }
   part('taper','masonry',coat,x,y+20*k,z,22*k,23*k,16*k);
   post(oak,x,y+22*k,z,19*k,3*k);post(gold,x,y+30*k,z,19*k,2*k);
   part('bead','wood',skin,x,y+38*k,z,15*k,17*k,15*k);
   part('bead','wood',head,x,y+42*k,z-2*k,18*k,12*k,18*k);
   for(const d of [-1,1]){
    part('bead','metal',iron,x+3*d*k,y+38*k,z+6.8*k,1.5*k,2.4*k,1.8*k);
    part('bead','wood',head,x+7*d*k,y+37*k,z+1*k,4*k,10*k,8*k);
   }
  }
  function wheel(x,y,z,r){
   part('ring','metal',gold,x,y,z,r*2,r*2,r*2);
   for(let j=0;j<5;j++){const a=PI*j/5,dx=cos(a)*r*1.14,dy=sin(a)*r*1.14;
    rope(wood,[x-dx,y-dy,z],[x+dx,y+dy,z],r*.11);}
   part('bead','metal',gold,x,y,z,r*.44);
  }
  function ship(x,y,z,w,d,sail=false){
   for(let j=0;j<11;j++){
    const a=(j-5)/5,half=w*(.49-.28*a*a),zz=z+a*d*.45;
    box(j%2?wood:'#a66c44',x,y-4,zz,half*2,8,d*.089,0,'wood');
    box(oak,x,y-15,zz,half*1.85,16,d*.09,0,'wood');
    for(const s of [-1,1]){
     box(slate,x+s*half,y+1+a*a*7,zz,7,18,d*.096,s*a*.49,'wood');
     box(gold,x+s*half,y+10+a*a*7,zz,7,2,d*.093,s*a*.49,'metal');
    }
   }
   if(sail){
    post(oak,x,y+65,z,6,134,'wood');post(gold,x,y+135,z,7,8);
    box(wood,x,y+115,z,w*1.18,4,5,0,'wood');
    for(let j=0;j<9;j++){
     const a=(j-4)/4;
     part('box','masonry',j===1||j===7?silk:'#dcc691',x,y+76+a*36,z+14*(1-a*a),w*(.86+a*.12),10,3,-a*.68);
    }
    for(const d1 of [-1,1])rope(chalk,[x,y+125,z],[x,y+9,z+d1*d*.43],1.4);
   }
  }
  return {part,box,post,rope,lamp,flag,wheel,person,ship};
 }
 function batch(){
  for(const [q,set] of pending)for(const {shape,finish,items} of set.values()){
   const mesh=new T.InstancedMesh(getGeo(shape),getMat(finish),items.length);
   items.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)});
   mesh.computeBoundingSphere();q.add(mesh);
  }
  pending.clear();
 }
 function node(parent=root,x=0,y=0,z=0){const q=new T.Group();parent.add(q);q.position.set(x,y,z);return q}
 const before=root.userData.dispose;
 root.userData.dispose=()=>{before?.();for(const x of trash)x.dispose();trash.clear()};
 return {kit,batch,node,own};
}
export function buildFerry(root,q){
 if(!q)return;
 // The eastern strip is walking ground through x=1100. Moor lengthwise in
 // the 180-unit channel, with the waterline at -86 on either bridge state.
 const {kit,node,batch}=yard(root),base=node(root,q.x,0,q.z),a=kit(base);
 base.name='East quay';
 const hull=node(base,203,-74,0);hull.name='Chain ferry';
 const vessel=kit(hull);
 vessel.ship(0,0,0,94,186,true);
 vessel.lamp(0,1,69,1.25,q.lit?ice:light);
 for(const side of [-1,1]){
  vessel.post(oak,-32,9,side*43,7,17,'wood');
  vessel.post(gold,-32,18,side*43,8,3);
 }
 // Boards meet the stone pavement. Keep the existing continuous rail.
 for(let i=-7;i<=7;i++){
  const z=16*i;
  a.box([wood,copper,'#aa704a'][Math.abs(i)%3],16,1.13,z,164,1.35,15.4,0,'wood');
  for(const x of [-57,88])a.post(iron,x,1.9,z,1.9,.45)
 }
 for(const x of [-63,93])a.box(oak,x,2.1,0,5,1.3,239,0,'wood');
 // The chain passes over the rail, then drops to the two mooring posts.
 const drum=node(base,q.drumX-q.x,2,0);drum.rotation.y=PI/2;
 const rig=kit(drum);
 for(const side of [-1,1]){
  rig.post(oak,side*31,30,0,12,60,'wood');rig.post(gold,side*31,58,0,15,5);
  rig.lamp(side*31,61,0,1.08,q.lit?ice:light);
  rig.rope(iron,[side*19,49,0],[side*19,54,55],4,'metal');
  rig.rope(iron,[side*19,54,55],[side*43,-58,103],4,'metal');
  rig.part('bead','metal',gold,side*19,54,55,7);
  rig.rope(oak,[side*19,28,0],[side*19,54,55],6)
 }
 rig.part('post','wood',wood,0,31,0,44,58,44,0,0,PI/2);
 for(let i=-4;i<=4;i++)rig.part('ring','metal',iron,i*4,31,0,49,49,49,0,PI/2);
 rig.wheel(0,33,-26,25);
 const boatman=node(drum,78,0,-6);boatman.rotation.y=PI;
 kit(boatman).person(0,0,0,tile,slate,1.14);
 rig.post(wood,-83,62,0,7,124,'wood');rig.flag(-83,120,-2,q.lit?tile:silk,34,65);
 batch();
}
function river(group,own){
 const material=own(new T.ShaderMaterial({
 uniforms:{clock:{value:0}},
 vertexShader:`varying vec3 sea;
 void main(){vec4 w=modelMatrix*vec4(position,1.);sea=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:`uniform float clock;
 varying vec3 sea;
 float h(vec2 x){return fract(sin(dot(x,vec2(34.7261,21.287)))*14754.371);}
 float n(vec2 p){
 vec2 u=fract(p),i=floor(p);u=u*u*(3.-2.*u);
 return mix(mix(h(i),h(i+vec2(1.,0.)),u.x),mix(h(i+vec2(0.,1.)),h(i+1.),u.x),u.y);}
 void main(){
 vec2 p=sea.xz;
 float a=n(p*vec2(.005,.014)+clock*vec2(.03,.098));
 float b=n(p*vec2(.027,.068)+a*.75-clock*.24);
 float c=sin(p.y*.32+5.*a+3.*b+clock*.6);
 vec3 water=mix(vec3(.009,.051,.091),vec3(.038,.324,.35),a*.81+b*.22);
 water+=vec3(.07,.14,.15)*smoothstep(.89,1.,c)*b;
 water+=vec3(.35,.48,.41)*smoothstep(.64,.83,b)*smoothstep(.75,.99,c);
 float mist=smoothstep(750.,2350.,distance(cameraPosition,sea));
 gl_FragColor=vec4(mix(water,vec3(.16,.29,.32),mist),1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`
 }));
 const mesh=new T.Mesh(own(new T.PlaneGeometry(15000,15000)),material);
 mesh.rotation.x=-PI/2;group.add(mesh);return mesh;
}
export function buildKingdom(r){
 const group=new T.Group();group.name='Drowned Kingdom';
 const {kit,batch,node,own}=yard(group),water=river(group,own);
 const a=kit(group),{part,box,rope,lamp,post,flag}=a;
 const edge=tile,planks=['#946043','#88583c','#a7754f','#99694c'],tiles=['#929899','#71878c','#8e9291','#809098','#7e8c90'];
 function floor(q,o){
  const {x,z,w,d,h=0,surface:k}=o,plank=k==='planks'||k==='pier',b=kit(q);
  if(k==='stair'){
   // Measure the face from the same two landings as collision. Offset the
   // slab along its normal so the *top* ends flush with both landings.
   const [[end,top],[start,base]]=o.deckProfile;
   const slope=(top-base)/(end-start),scale=Math.hypot(1,slope),pitch=Math.atan(slope);
   const along=o.across,mid=base+((along?x:z)-start)*slope;
   const face=(c,t,height,len,thick,width,side,finish)=>{
    const a=t-height*slope/scale;
    b.part('box',finish,c,x+(along?a:side),mid+t*slope+height/scale,z+(along?side:a),
     along?len*scale:width,thick,along?width:len*scale,along?0:-pitch,0,along?pitch:0);
   };
   b.box(slate,x,mid*.5-10,z,w-.6,mid+1,d-.6);
   face(chalk,0,-7,24,14,116,0,'flagstone');
   face(stone,-11.5,.14,.88,.26,99,0,'masonry');
   for(const s of [-1,1]){
    face(slate,0,.66,24,1.34,9,53*s,'masonry');
    face(copper,0,1.53,21,.48,2.4,53*s,'metal');
   }
   return;
  }
  b.box(plank?oak:slate,x,h-16,z,w-.5,26,d-.5);
  const nx=plank?1:Math.ceil(w/49),nz=Math.ceil(d/(plank?17:39)),tw=w/nx,td=d/nz;
  const pal=plank?planks:tiles;
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
   const m=hash(x*4+z+47*i+j),px=x-w/2+(i+.5)*tw,pz=z-d/2+(j+.5)*td;
   b.box(pal[Math.floor(m*pal.length)],px,h-2.1,pz,tw-.85,4.2,td-.81,0,plank?'wood':'flagstone');
  }
  for(const s of [-1,1]){
   const xx=x+s*(w/2-6);
   b.box(plank?wood:chalk,xx,h+1,z,10,2,d-.6,0,plank?'wood':'flagstone');
   if(plank)for(let i=0;i<=3;i++){
    b.post(oak,xx,h-24,z+(i/3-.5)*(d-10),9,80,'wood');
    b.post(gold,xx,h+12,z+(i/3-.5)*(d-10),9.5,3);
   }
   if(k==='roof'){
    b.box(tile,x,h-63,z,w-7,90,d-8,0,'masonry');
    b.box('#ad8359',x,h-21,z,w+3,5,d+2,0,'metal');
    for(let i=0;i<4;i++){const xx=x+(.375-i*.25)*w;
     b.box(slate,xx,h-58,z+s*(d/2-2),26,46,5);
     b.box('#e4a35b',xx,h-57,z+s*(d/2+1),5,32,2,0,'glow');
    }
   }
  }
  if(k==='arch')for(const s of [-1,1])b.box(gold,x+s*70,h+1.14,z,3,2,d-1);
 }
 for(const o of r.walks)floor(group,o);
 const falling=node();
 for(const o of r.streets)floor(o===r.arches[0]?falling:group,o);
 function spire(q,x,y,z,r,h){
  const b=kit(q);
  b.part('cap','metal',slate,x,y+h*.49,z,r*2,h,r*2);
  b.part('cap','metal',tile,x,y+h*.58,z,r*1.73,h*.83,r*1.73);
  b.post(gold,x,y+h,z,r*.1,h*.33);b.part('bead','glow',light,x,y+h*1.16,z,r*.16);
 }
 function lighthouse(x,z,h,k=1,tilt=0){
  const q=node(group,x,0,z);q.rotation.z=tilt;q.scale.setScalar(k);
  const b=kit(q);
  b.part('taper','masonry','#788492',0,h*.5,0,164,h,164);
  for(let j=0;j<7;j++)b.post(j%3===1?copper:chalk,0,j*h/7+6,0,171-j*6,6);
  for(let j=0;j<8;j++){
   const t=TAU*j/8,X=cos(t),Z=sin(t);
   b.box(slate,68*X,h*.57,68*Z,21,h*.45,18,PI/2-t);
   b.box(ice,72*X,h*.61,72*Z,8,h*.29,15,PI/2-t,'glow');
   b.post(chalk,67*X,h+45,67*Z,13,108);
  }
  b.post(slate,0,h,0,182,14);b.post(gold,0,h+8,0,186,5);
  b.part('bell','metal',gold,0,h+49,0,80,82,80);
  b.part('bead','metal',iron,0,h+7,0,18);
  b.post(chalk,0,h+101,0,172,13);spire(q,0,h+104,0,105,159);
  b.flag(0,h-8,84,silk,49,116);
 }
 function ruin(x,z,w,h,d,roof,face=1){
  const b=kit(group);b.box(stone,x,h*.5-11,z,w,h+18,d);
  for(let i=0;i<4;i++)b.box(i===3?gold:chalk,x,h*i/3,z,w+7,7,d+7);
  for(const s of [-1,1]){
   b.box('#556770',x+s*w*.41,h*.51,z+d*.5*face,w*.1,h,15);
   b.box('#394655',x+s*w*.18,h*.54,z+(d*.5+1)*face,w*.2,h*.52,4);
   b.box(light,x+s*w*.18,h*.56,z+(d*.5+4)*face,w*.05,h*.36,2,0,'glow');
  }
  b.part('cap','metal',roof,x,h+w*.34,z,w*1.44,w*.7,d*1.46,0,.38);
 }
 for(const o of r.posts){
  const {x,z,h}=o;
  if(o.frontierProp==='tower'){lighthouse(x,z,238,1,-.126);continue}
  if(o.frontierProp==='house'){ruin(x,z,o.w,h-84,o.d,tile);continue}
  const top=o.frontierProp==='spire'?h-64:h,y=z>0||z>-500&&x>350?96:0;
  const w=o.w;
  post(slate,x,y+9,z,w*1.21,18);
  part('taper','masonry',stone,x,(top+y)/2,z,w,top-y,w);
  for(const off of [17,26,top-y-17,top-y-3])post(off===26||off===top-y-3?gold:chalk,x,y+off,z,w*1.12,6);
  if(o.frontierProp==='spire')spire(group,x,top,z,w*.8,61);
  else lamp(x,top,z,1.05,ice);
 }
 // The dry market is detailed even before it emerges. Deep houses surround
 // the traverse without introducing invisible collision along the roofs.
 for(let i=0;i<65;i++){
  const s=i%2?-1:1,t=Math.floor(i/2),x=s*(860+hash(i+2)*340),z=1170-t*112;
  if(t%8===1)lighthouse(x,z,170+hash(i)*300,.8+hash(i+5)*.46,s*.07);
  else ruin(x,z,110+hash(i+23)*110,60+hash(i*1.1)*207,110,hash(i+6)>.62?'#735045':tile);
 }
 for(const s of [-1,1]){
  for(let k=0;k<4;k++){
   const x=s*(364+k*141);ruin(x,-2094,132,167+k*26,149,slate);
   ruin(x,1153,133,125+(k%2)*58,132,tile,-1);
  }
  lighthouse(s*243,-2108,309,1.15);
  for(let k=0;k<7;k++){
   const z=-1175-121*k;post(stone,s*587,66,z,56,159);
   post(chalk,s*587,144,z,64,9);spire(group,s*587,150,z,46,82);
   if(k%2)flag(s*572,140,z+33,silk,45,103);
  }
  for(const z of [745,518,110,-164])lamp(s*(z>350?67:58)+(z<200?468:0),96,z,1.08);
  lamp(s*216,0,-703,1.3,ice);lamp(s*216,0,-1055,1.3,ice);
  for(let j=0;j<10;j++){
   const t=j*.05*TAU,pos=sin(t)*185*s,h=cos(t)*185;
   part('box','flagstone',j%2?copper:slate,pos,1,-1516+h,54,1.7,15,0,s*t);
  }
 }
 for(const [x,z] of [[-311,-151],[125,-415],[-567,-461],[335,-90],[607,-535],[-502,-654],[342,-550]]){
  for(let j=0;j<10;j++)part('rock','masonry',j%3===0?'#408064':'#657d5b',x+44*hash(x+j),4,z+25*hash(z+j),13,8+hash(j)*14,13,0,sin(j));
 }
 const vessels=node();vessels.name='Chain Landing vessels';
 for(const [x,z,h] of [[-230,640,82],[286,735,70],[-713,527,100],[697,423,74]]){
  const q=node(vessels,x,h-81,z);q.rotation.set(.19,x*.01,-.33);
  kit(q).ship(0,0,0,105,182,true);
 }
 // Weather, masonry joints and tide marks unify the upper and lower visits.
 // A strip of water sits across each paved shipping slip. Both barges are
 // shallow-draft craft that can cross these lanes at low tide.
 function plank(x,y,z,w,d,ry=0){box(wood,x,y,z,w,4,d,ry,'wood')}
 function cask(x,y,z,s){
  part('taper','wood','#76472e',x,y+16*s,z,29*s,33*s,29*s);
  for(const h of [5,25])post('#394356',x,y+h*s,z,(30-h*.21)*s,4*s);
  post('#be8250',x,y+33*s,z,22*s,2*s,'wood');
 }
 function moss(x,y,z,w,d,n){
  for(let i=0;i<n;i++){
   const k=x*2+z+i*7,xx=x+w*(hash(k)-.5),zz=z+d*(hash(k+4)-.5);
   part('rock','masonry',i%3?i%2?'#526252':'#467060':'#758658',xx,y+1.1,zz,9+hash(k+7)*24,4+hash(k+11)*7,8+hash(k+10)*18,0,k);
   if(i%6===2)part('bead','glow',i%2?ice:light,xx,y+7,zz,4);
  }
 }
 for(const o of r.posts){
  const x=o.x,z=o.z,w=o.w,y=z>0||z>-500&&x>350?96:0;
  const rr=o.frontierProp==='tower'?89:w*.6;
  part('post','masonry','#454f4d',x,y+.41,z,rr*2.55,.78,rr*2.6);
  for(let i=0;i<8;i++){
   const t=TAU*i/8;
   moss(x+cos(t)*rr,y,z+sin(t)*rr,rr*.65,rr*.48,5);
  }
 }
 for(const [x,z] of [[-134,413],[134,413],[389,305],[573,99],[372,-233]]){
  const s=x>0?1:-1;flag(x,164,z+24,silk,22,54);cask(x+28*s,96,z,1);
 }
 // Rope rails, amber guide lights, copper roof seams, shingles and gutters.
 for(const o of r.walks){
  const {x,z,w,d,surface:k}=o;
  if(k==='roof'){
   for(const s of [-1,1]){
    const zz=z+s*(d*.5-11);
    box(slate,x,97.2,zz,w-25,2.3,10);
    box(gold,x,98.6,zz,w-28,1.2,2);
    for(let i=1;i<7;i++)box('#b08453',x+(i/7-.5)*w,97.5,z,1.6,2.6,d-32);
    for(let i=0;i<6;i++){
     const k=x+z+i,xx=x+(hash(k)-.5)*(w-19);
     part('box','masonry','#497b63',xx,86,zz+s*13,3+hash(k*3)*9,7+hash(k*4)*44,8,0,.12,.08);
    }
    moss(x-23*s,96,zz,w*.6,20,22);
   }
   for(const dx of [-19,-13,13,19])box('#785c44',x+dx,98.2,z,2,1,d-23);
   for(let j=0;j<4;j++)part('box','metal',j%2?copper:gold,x+sin(PI/2*j)*24,99,z+cos(PI/2*j)*24,35,1.4,6,0,j*PI/2);
  }else if(k==='planks'||k==='pier'){
   const across=w>d;
   for(const s of [-1,1])for(let j=0;j<3;j++){
    function link(f){return [x+(across?(f/3-.5)*(w-10):s*(w/2-6)),116-(f%1)*13,z+(across?s*(d/2-6):(f/3-.5)*(d-10))]}
    rope('#c6a673',link(j),link(j+.5),2.6);rope('#a88558',link(j+.5),link(j+1),2.6);
   }
  }
 }
 for(const s of [-1,1]){
  cask(s*135,96,739,1.17);cask(s*117,96,757,.84);
  post(oak,s*145,158,725,7,131,'wood');
  flag(s*145,213,735,tile,30,71);
  rope(chalk,[s*145,210,725],[s*69,112,602],2.2);
  const z=-1518+164*s;
  box('#315761',0,1.14,z,1142,1.6,126,0,'metal');
  for(const sign of [-1,1]){
   box('#b39661',0,2.3,z+sign*63,1142,2,4,0,'metal');
   for(let i=0;i<21;i++){
    const xx=i*54-540;box('#b5a991',xx,2.08,z+sign*73,52,3.2,13);
    if(i%3===0)box('#5e655d',xx,4,z+sign*73,15,2,12);
   }
  }
  for(let i=0;i<145;i++){
   const xx=(hash(i+11*s)-.5)*1106,zz=z+(hash(i+13)-.5)*119;
   box(i%5?'#588781':ice,xx,2.52,zz,hash(i+5)*24+4,.23,1.6,.18*sin(i),'metal');
  }
  for(let i=0;i<15;i++){
   const zz=-1150-i*52,xx=s*550;
   box(slate,xx,2.04,zz,27,3.28,51);box(copper,xx,4,zz,12,2,43);
   if(i%4===0)moss(xx,3,zz,24,44,9);
  }
  cask(s*478,0,-1776,1.35);cask(s*435,0,-1744,1.12);
  flag(s*410,155,-1178,silk,48,97);
  flag(s*410,155,-1782,silk,48,97);
  // Striped fish stalls and their empty baskets sit against the flooded shops.
  const x=s*381;
  for(const d of [-1,1])post(oak,x+61*d,42,-472,6,84,'wood');
  for(let j=-4;j<=4;j++)part('box','masonry',j%2?'#a44f40':'#d2b788',x+j*16,85,-491,15.9,3,65,.26);
  for(let j=-4;j<=4;j++)box(j%2?'#b85943':'#d7b881',x+j*16,69,-460,15.8,17,3);
  plank(x,29,-483,123,32);cask(x+44,0,-490,.9);cask(x-40,0,-470,.8);
  for(let j=-1;j<2;j++)part('urn','wood','#b5895f',x+18*j,38,-481,18,15,16);
 }
 for(let j=0;j<8;j++){
  const t=j*PI/4,k=j%2?73:104;
  part('box','metal',j%2?'#978352':'#bf8848',44*sin(t),2.47,-1516+44*cos(t),9,1.62,k,0,t);
  part('box','metal',light,111*sin(t),2.41,-1516+111*cos(t),14,1.8,14,0,t+.785);
 }
 post(slate,0,2,-1516,38,4);post(gold,0,4,-1516,26,2);
 // Market tiles have a broken waterline where the current left shells and silt.
 for(let j=0;j<106;j++){
  const x=(hash(j+86)-.5)*1330,z=-636+hash(j)*743;
  part('rock','flagstone',j%2?'#5c6a65':'#acaa91',x,1,z,4+10*hash(z),3,5+hash(j+7)*13,0,j);
 }
 for(const [x,z] of [[-322,124],[-410,-93],[150,-106],[266,-510],[620,-573],[-301,-324],[-340,-325],[335,167],[551,37],[-156,-570]])moss(x,0,z,83,52,28);
 // A belt of floating foam follows the water level. Clusters range from
 // splinters of rafters to reeds collecting against the lee of each building.
 const flotsam=node(),wash=kit(flotsam);
 for(const o of r.walks){
  if(o.surface!=='roof'&&o.surface!=='pier')continue;
  for(const s of [-1,1])for(let i=0;i<42;i++){
   const n=hash(i+o.z+s*9),z=o.z+(n-.5)*o.d,x=o.x+s*(o.w/2+4+hash(i+o.x)*21);
   wash.part('rock','metal',i%6===1?'#9bcbb1':'#568b7a',x,.8,z,4+hash(i+7)*16,1.9,4+hash(i+11)*13,0,z);
   if(i%7===0)wash.box(foam,x+6,1,z,16*n,1.1,1.3,-.06,'glow');
  }
 }
 const wake=node(),suds=kit(wake);
 for(let j=0;j<66;j++)suds.part('bead','glow',j%3?foam:ice,(hash(j)-.5)*44,hash(141+j)*16,(hash(111+j)-.5)*111,3+hash(j+10)*6,3,4);
 // Moored return ferry, rescue skiff, bronze wheel and counterweight gate.
 kit(vessels).ship(69,11,1041,112,176,true);
 // Hang the passage bell off the fixed pier, clear of the arrival lane.
 const frame=node(group,-114,96,940),bell=kit(frame);
 for(const side of [-1,1]){
  bell.box(oak,side*29,0,1,11,10,42,0,'wood');
  bell.post(wood,side*29,34,1,9,72,'wood');
  bell.post(gold,side*29,57,1,11,5);
 }
 bell.box(oak,0,72,1,79,10,14,0,'wood');
 bell.post(iron,0,64,1,7,16);
 bell.part('bell','metal',gold,0,42,1,40,39,40);
 bell.part('bead','metal',iron,0,22,1,10);
 bell.rope(chalk,[0,22,1],[0,9,-8],3);
 bell.lamp(-29,77,1,.8);
 const skiff=node(vessels,-724,7,190),crew=kit(skiff);skiff.name='Nessa';
 crew.ship(0,0,0,84,132);crew.person(0,0,2,silk,'#482738',1.1);crew.lamp(-20,0,-22,.88);
 const tie=node(group,-556,110,225);kit(tie).rope(gold,[0,0,0],[0,0,1],4);
 post(wood,-556,103,225,8,25);
 const wheel=node(group,494,137,-418);kit(wheel).wheel(0,0,0,40);
 for(const s of [-1,1]){
  post(slate,494+s*65,158,-435,19,132);
  post(gold,494+s*65,215,-435,21,6);
  lamp(494+s*65,224,-435,1.2);
  rope('#c6aa73',[494+s*19,130,-428],[494+s*65,210,-435],3);
 }
 box(wood,494,200,-435,149,11,14);
 const gate=node(group,494,120,-471);
 for(let i=-4;i<=4;i++)kit(gate).box(iron,i*14,0,0,10,148,12);
 // Moor the ship outside the north wall of the playable court. The
 // lanterns frame the boarding spot and leave the actual approach open.
 const ferry=node(group,0,0,-2061);ferry.name='Lantern ferry';
 const boat=kit(ferry);
 boat.ship(0,0,0,120,184,true);boat.lamp(0,4,56,1.6,ice);
 for(const s of [-1,1]){
  boat.post(wood,s*57,13,116,11,46,'wood');
  boat.post(copper,s*57,30,116,12,4);
  boat.lamp(s*57,36,116,1.22,ice);
  boat.rope(chalk,[s*57,27,116],[s*26,12,82],2.5);
 }
 boat.box(oak,0,-3,97,53,6,27,0,'wood');
 for(let j=0;j<5;j++)boat.box(wood,0,.38,86+5*j,52,1,4.6,0,'wood');
 const hulls=r.barges.map(b=>{const q=node();const t=kit(q);q.rotation.y=PI/2;t.ship(0,0,0,110,152);
  t.post(wood,0,23,-37,7,56);t.flag(0,52,-37,silk,32,46);t.lamp(0,0,42,.94);return q});
 const warning=node(group,125,0,-857);
 for(let j=-2;j<=2;j++)for(const d of [-1,1])kit(warning).box(ice,d*10,2,j*44,28,1.4,4,-d*.64,'glow');
 const hooks=new Map();
 function hook(e){
  if(hooks.has(e))return hooks.get(e);
  const q=node(),b=kit(q),end=node(q),c=kit(end),chain=node(q);
  c.post(gold,0,0,0,6,42);c.part('ring','metal',gold,0,23,0,13,13,13);
  for(const s of [-1,1]){
   c.rope(copper,[0,-15,0],[14*s,-7,0],6,'metal');
   c.rope(light,[14*s,-7,0],[17*s,5,0],5,'metal');
  }
  kit(chain).rope(gold,[0,0,0],[0,0,1],2.5,'metal');
  if(e.boss){
   b.part('taper','metal',tile,0,0,-9,59,62,35);
   for(let j=0;j<8;j++)b.part('cap','metal',gold,cos(j*PI/4)*16,48,sin(j*PI/4)*16,8,18,8);
   b.post(gold,0,41,0,37,6);
  }
  batch();const rec={q,end,chain};hooks.set(e,rec);return rec;
 }
 batch();
 group.userData.animateFrontier=()=>{
  const t=r.clock;
  vessels.position.y=water.position.y=r.water;water.material.uniforms.clock.value=t;
  flotsam.position.y=r.water+.51*sin(t*2.2);flotsam.visible=r.water>0;
  wake.visible=!!r.haul;
  if(r.haul){const {hull,from}=r.haul;wake.position.set(hull.x+Math.sign(from)*64,6+sin(t*13)*2,hull.z);}
  skiff.visible=!r.state.ringer||r.castoff!=null&&t-r.castoff<3.7;
  if(skiff.visible){
   const f=r.state.ringer?max(0,t-r.castoff):0;
   skiff.position.set(-724,7+sin(t*2)*1.5,190-f*(60+68*f));skiff.rotation.z=.042*sin(t*1.8);
   if(!r.state.ringer){
    const end=v(skiff.position.x+36,r.water+skiff.position.y+9,skiff.position.z+18);
    tie.scale.z=tie.position.distanceTo(end);tie.lookAt(end)
   }
  }
  tie.visible=!r.state.ringer;
  wheel.rotation.z=r.drain*2.7;gate.position.y=r.water+39;
  warning.visible=r.rang===true;
  falling.position.set(r.warning>0?sin(t*38)*4:0,-185*r.falls*r.falls,0);
  falling.visible=r.falls<.7;
  ferry.visible=r.state.won;
  hulls.forEach((q,i)=>{const b=r.barges[i];q.visible=r.lower;q.position.set(b.x,b.h,b.z)});
  for(const e of r.hooks){
   const {q,chain,end}=hook(e),a=e.hook;
   q.visible=!e.dead;if(!q.visible)continue;
   q.position.set(e.x,e.y+e.h*.53,e.z);q.rotation.y=e.yaw;
   const throwNow=['pin','throw'].includes(a.phase);
   const len=throwNow?a.reach:a.phase==='haul'?Math.hypot(e.x-a.hull.x,e.z-a.hull.z)*(1-a.timer/1.04):21;
   const lift=e.windT>0?min(1,(1-e.windT/e.windMax)*1.8):0;
   end.position.set(throwNow?0:23,lift*39+3,len);end.rotation.z=lift*1.2+e.lunge*4;
   chain.visible=len>23;chain.scale.z=max(.01,len);
  }
 };
 return group;
}
