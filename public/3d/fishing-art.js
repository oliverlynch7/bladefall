// Rig-space hand targets, then world-space tackle driven by the solved wrists.
import * as T from './three.module.js';
const V=(x,y,z)=>new T.Vector3(x,y,z),up=V(0,1,0),mix=(a,b,u)=>a+(b-a)*u;
const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
function action(s){
 const p=s.phase,t=s.t,cast=p==='cast',reel=p==='reel',lift=p==='lift',prize=p==='prize';
 const wind=cast?Math.sin(Math.PI*smooth(t/.84)):0;
 const send=cast?smooth((t-.48)/.89):p==='seat'?0:1;
 const show=prize?1:lift?smooth((t-.52)/.83):0;
 const raise=lift?Math.sin(Math.PI*smooth(t/1.35)):0;
 const pull=reel?(s.pull?.56:0)+.44*s.tension:0;
 return {wind,send,show,raise,pull,reel,cast,lift,prize};
}
export function fishPose(s,turn,arm){
 const {wind,show,raise,pull,reel}=action(s),a=s.elapsed,cycle=reel&&s.held?1:0;
 const bob=Math.sin(a*2.2)*.02,heave=raise+wind;
 for(const side of ['R','L']){
  turn('UpperLeg'+side,-1.46,0,side==='R'?-.09:.09);
  turn('LowerLeg'+side,1.42);
 }
 turn('Torso',.11+.06*pull-.19*heave-.125*show+bob,-.13*wind);
 turn('Head',.19-.11*heave-.036*show+bob,-.10*show+.05*Math.sin(a*2),-.1*show);
 // Lower both elbows for deep-bodied species so the dorsal fin stays below the chin.
 const size=s.fish&&lengthOnScreen(s.fish),shape=s.fish?.species[6];
 const hold=1.52-(size||0)*[.001,.005,.0027,.0057][shape??0];
 const h=1.32+.38*heave+.1*pull+bob,z=.63-.24*heave+.07*pull;
 arm('R',[mix(-.27-.23*wind,-.36,show),mix(h,hold+bob,show),mix(z,.77,show)],[-.88,1.16,.06]);
 arm('L',[mix(.045-.22*wind,.36,show),mix(h-.08+.088*cycle*Math.sin(13*a),hold-.02+bob,show),
  mix(z+.012+.085*cycle*Math.cos(13*a),.69,show)],[.83,1.14,.12]);
}

function dispose(g){
 const owned=new Set();
 g.traverse(o=>{if(o.geometry)owned.add(o.geometry);if(o.material)owned.add(o.material)});
 for(const q of owned)q.dispose();
 g.removeFromParent();
}
function mesh(g,geo,material,x=0,y=0,z=0){
 const m=new T.Mesh(geo,material);m.position.set(x,y,z);g.add(m);return m;
}
function paint(color,shine=.2){
 return new T.MeshStandardMaterial({color,roughness:.44,metalness:shine});
}
function glow(color){return new T.MeshBasicMaterial({color,toneMapped:false})}
function oval(g,m,x,y,z,a,b,c){
 const o=mesh(g,new T.SphereGeometry(1,16,10),m,x,y,z);o.scale.set(a,b,c);return o;
}
function shaft(g,m,r=.5,tip=r){
 return mesh(g,new T.CylinderGeometry(tip,r,1,9),m);
}
function span(m,a,b){
 const d=b.clone().sub(a);
 m.position.lerpVectors(a,b,.5);m.scale.y=Math.max(.001,d.length());
 m.quaternion.setFromUnitVectors(up,d.normalize());
}
function stroke(g,points,width,m){
 const curve=new T.CatmullRomCurve3(points.map(p=>V(...p)));
 return mesh(g,new T.TubeGeometry(curve,12,width,6,false),m);
}
// Cross sections follow an ogival nose, broad shoulders, narrow tail stock.
// A second swept surface forms the ribbed web between fin rays.
function fishModel(f){
 const g=new T.Group(),[,,,back,belly,fin,shape,pattern]=f.species;
 const dark=new T.Color(back),pale=new T.Color(belly),accent=new T.Color(fin);
 const height=[.125,.197,.097,.16][shape],depth=height*.59;
 const geometry=new T.BufferGeometry(),pos=[],colors=[],idx=[],segments=36,bands=48;
 const profile=u=>Math.sqrt(Math.max(0,Math.sin(Math.PI*u)))*(1.33-.84*u)+.22*smooth((u-.69)/.31);
 for(let i=0;i<=bands;i++){
  const u=i/bands,r=profile(u);
  for(let j=0;j<=segments;j++){
   const a=j*Math.PI*2/segments,y=Math.cos(a),z=Math.sin(a);
   pos.push(-.49+.87*u,y*height*r,z*depth*r);
   const c=pale.clone().lerp(dark,smooth((y+.62)/1.22));
   if(u>.215&&u<.91){
    const shine=Math.cos((u*29+.25*(j%2))*Math.PI*2)*Math.sin(j*2.6);
    if(pattern===1)c.lerp(dark,smooth((Math.sin(39*u-1.6*y)-.28)*2)*smooth(y+.62)*.89);
    if(pattern===2&&y>-.36&&Math.cos(37*u+Math.sin(y*11)*1.55)*Math.sin(10*y)>.38)c.lerp(accent,.93);
    if(pattern===3)c.lerp(accent,smooth(1-Math.abs(y-.18+.12*Math.sin(u*11))*4));
    c.lerp(pale,.052+.052*shine);
    if(Math.abs(y-.02)<.08)c.lerp(pale,.45);
   }
   colors.push(c.r,c.g,c.b);
   if(i&&j){const n=i*(segments+1)+j;idx.push(n-segments-2,n-segments-1,n,n-segments-2,n,n-1)}
  }
 }
 geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3));geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));geometry.setIndex(idx);geometry.computeVertexNormals();
 mesh(g,geometry,new T.MeshStandardMaterial({vertexColors:true,roughness:.26,metalness:.21,side:T.DoubleSide}));
 const web=new T.MeshStandardMaterial({color:fin,roughness:.34,metalness:.19,side:T.DoubleSide});
 const ray=paint(accent.clone().lerp(pale,.45)),ink=paint(dark.clone().multiplyScalar(.45)),iris=paint(0xffcb4b),white=glow(0xfffcea),black=glow(0x091626);
 function fan(root,base,edge){
  const a=[],indices=[];
  for(let i=0;i<edge.length;i++){
   const t=i/(edge.length-1),p=V(...base[0]).lerp(V(...base[1]),t),q=V(...edge[i]);
   a.push(...p.toArray(),...q.toArray());
   if(i){const j=i*2;indices.push(j-2,j-1,j,j,j-1,j+1)}
   const rib=shaft(root,ray,.004,.0015);span(rib,p,q);
  }
  const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(a,3));geom.setIndex(indices);geom.computeVertexNormals();mesh(root,geom,web);
 }
 const tail=g.userData.tail=new T.Group();tail.position.x=.315;g.add(tail);
 const sweep=shape===3?.29:shape===2?.215:.19;
 fan(tail,[[0,-.04,0],[0,.04,0]],[[sweep,-.16,0],[.159,-.097,.012],[.125,-.026,.016],[.117,0,.015],[.133,.04,.012],[.158,.104,0],[sweep,.178,0]]);
 const sail=shape===3||shape===2;
 fan(g,[[-.24,height*.68,0],[.21,height*.29,0]],[[-.193,height+.048,0],[-.136,height+(sail?.156:.092),0],[-.04,height+.058,0],[.042,height+(sail?.101:.021),0],[.122,height*.97,0],[.22,height*.61,0]]);
 for(const k of [-1,1]){
  fan(g,[[-.216,-.007,depth*k*.89],[-.17,-.035,depth*k*.68]],[[-.043,-.037,depth*k*1.32],[-.095,-height*.72,depth*k*1.19],[-.104,-height*.96,depth*k*.88],[-.165,-height*.79,depth*k*.73]]);
  fan(g,[[.069,-height*.62,0],[.194,-height*.43,0]],[[.116,-height*.96,.02*k],[.226,-height*1.03,.01*k],[.235,-height*.59,0]]);
  const ex=-.366,ey=height*.2,ez=depth*k*.83;
  oval(g,ink,ex,ey,ez,.044,.045,.015);oval(g,iris,ex,ey,ez+.008*k,.038,.039,.015);
  oval(g,black,ex-.004,ey+.001,ez+.016*k,.027,.028,.013);
  oval(g,white,ex-.011,ey+.013,ez+.028*k,.009,.009,.004);
  stroke(g,[[-.288,height*.61,depth*k*.76],[-.243,.002,depth*k*1.027],[-.29,-height*.67,depth*k*.76]],.006,ink);
  stroke(g,[[-.484,-height*.10,depth*k*.24],[-.45,-height*.26,depth*k*.53],[-.406,-height*.23,depth*k*.71]],.006,ink);
  if(shape===3||f.tier===4)stroke(g,[[-.432,-height*.43,depth*k*.41],[-.301,-height*1.28,.1*k],[.019,-height*1.39,.09*k]],.005,ray);
 }
 if(shape===2)oval(g,ink,-.512,.012,0,.116,.012,.013);
 return g;
}

function build(scene,s){
 const root=new T.Group(),rod=new T.Group(),float=new T.Group();
 root.name='Bellbridge angling';root.add(rod,float);scene.add(root);
 const fill=new T.DirectionalLight(0xffefdb,.68);fill.position.set(32,38,70);
 root.add(fill);
 const dark=paint(0x302639),cork=paint(0xe9aa5b),brass=paint(0xffbb46,.4),milk=glow(0xfff5d3);
 const wood=paint(0xaa6f47),inlay=paint(0x9ddfee),thread=glow(0xfff6ce);
 const shafts=Array.from({length:12},(_,i)=>shaft(rod,i===0?cork:i%3===1?inlay:wood,1.18-.061*i,1.14-.061*i));
 const reel=new T.Group();rod.add(reel);
 const spool=shaft(reel,dark,2.24);span(spool,V(-1.4,0,0),V(1.4,0,0));
 for(const k of [-1,1]){
  const ring=shaft(reel,brass,2.65);span(ring,V(k*1.4,0,0),V(k*1.73,0,0));
 }
 const handle=shaft(reel,brass,.27);span(handle,V(1.8,0,0),V(1.8,2.9,0));
 oval(reel,dark,2.5,2.9,0,1.17,.6,.6);
 const line=Array.from({length:11},()=>shaft(rod,thread,.185));
 const red=glow(0xff5231);
 oval(float,red,0,3.2,0,3.8,5.5,3.8);
 oval(float,milk,0,1.5,0,3.96,2.35,3.96);
 const stem=shaft(float,dark,.55);span(stem,V(0,6,0),V(0,13,0));
 oval(float,milk,0,11,0,1,.84,1);oval(float,red,0,13,0,1.2,1.98,1.2);
 const foam=new T.MeshBasicMaterial({color:0xc7ffff,transparent:true,opacity:.76,depthWrite:false,side:T.DoubleSide});
 const ripples=Array.from({length:3},()=>mesh(root,new T.RingGeometry(.91,1,48),foam));
 const beads=Array.from({length:22},(_,i)=>oval(root,i%3===0?milk:foam,0,0,0,.58,1.2,.58));
 const sparks=Array.from({length:24},(_,i)=>mesh(root,new T.OctahedronGeometry(1),i%3?glow(0xffdc75):milk));
 return {s,root,rod,wood,inlay,shafts,reel,line,float,ripples,beads,sparks};
}
function lengthOnScreen(f){
 const shape=f.species[6];
 return Math.min([42,36,41,35][shape],23+f.cm*.137+f.tier*1.42);
}
let kit=null;
export function syncAngling(scene,wrap,s){
 if(kit&&(kit.s!==s||kit.root.parent!==scene)){dispose(kit.root);kit=null}
 if(!s)return;
 const right=wrap.getObjectByName('FistR'),left=wrap.getObjectByName('FistL');
 if(!right||!left)return;
 wrap.updateMatrixWorld(true);
 const r=right.getWorldPosition(V()),l=left.getWorldPosition(V());
 kit??=build(scene,s);
 const {root,rod,shafts,reel,line,float,ripples,beads,sparks}=kit;
 const {wind,show,raise,pull,send,reel:playing,lift,prize}=action(s);
 const {x,z}=window.BFReel.chair,t=s.t,p=s.phase,a=s.elapsed;
 const stage=window.BFReel.rods[(s.paid?s.before:s.level).rod];
 kit.wood.color.set(stage[2]);kit.inlay.color.set(stage[3]);
 const snap=p==='bite',jerk=p==='reel'&&s.pull,drift=playing||snap;
 const reach=s.reach||0,load=p==='seat'?0:1;
 const target=V(x+Math.sin(a*(drift?3:.8))*(drift?14:4),-84,z+181-72*reach+Math.cos(a*1.6)*3);
 const bob=Math.sin(3*a)*1.1;
 const splash=lift?smooth(t/1.16):0;
 const angle=.32+1.58*wind+.62*raise+.17*pull+bob*.016;
 const direction=V(.035-.67*wind,Math.sin(angle),Math.cos(angle)).normalize();
 const seat=smooth(s.elapsed/.65);
 rod.visible=seat>.06&&show<.99;
 const base=r.clone().addScaledVector(direction,-7);
 const bend=1.3+11*pull+4.5*wind+3*raise;
 let tip=base;
 for(let i=0;i<shafts.length;i++){
  const u=(i+1)/shafts.length;
  const end=base.clone().addScaledVector(direction,(i?12+52*(i/11):12)*seat*(1-show));
  end.y-=bend*u*u*u*(1-show);
  span(shafts[i],tip,end);tip=end;
 }
 reel.position.copy(r).addScaledVector(direction,1.8);reel.position.y-=2.35;reel.position.x+=1.8;
 reel.scale.setScalar(seat*(1-show));if(playing&&s.held)reel.rotation.x=a*13;
 const bobber=tip.clone().lerp(target,p==='lost'?1-smooth(t/.55):send);
 bobber.y+=send*(1-send)*193+(snap?-6+Math.sin(18*t)*3:jerk?-3:bob);
 const hands=r.clone().lerp(l,.5);hands.y+=2.8;hands.z-=.06;
 const prizePos=target.clone().lerp(hands,splash||Number(prize));
 prizePos.y+=Math.sin(Math.PI*splash)*66;
 if(lift)bobber.copy(prizePos);
 float.position.copy(bobber);float.rotation.z=drift?.38*Math.sin(a*16):Math.sin(a*2)*.14;
 float.visible=!!load&&send>.03&&!prize&&!lift&&p!=='lost';
 let last=tip;
 for(let i=0;i<line.length;i++){
  const u=(i+1)/line.length,end=tip.clone().lerp(bobber,u);
  end.y-=Math.sin(u*Math.PI)*(playing||lift?1:5)*send;
  span(line[i],last,end);line[i].visible=send>.02&&show<.55&&(p!=='lost'||t<.55);last=end;
 }
 const water=send>.99&&!prize&&p!=='lost';
 ripples.forEach((o,i)=>{
  o.visible=water&&(!lift||t<.9);
  const wave=(a*(drift?1.36:.63)+i/3)%1;
  o.position.set(target.x,-84.9+i*.12,target.z);
  o.rotation.x=-Math.PI/2;o.scale.setScalar((4+wave*(drift?19:12))*(1-smooth((wave-.91)/.09)));
 });
 beads.forEach((o,i)=>{
  const u=(t+i*.009)%(.57+i*.008),d=2.399*i;
  o.visible=water&&(i<10||!s.reduced)&&(jerk||snap||i>2&&(lift||p==='wait')&&t<.7);
  if(!o.visible)return;
  o.position.set(target.x+Math.cos(d)*(5+u*23),-84+Math.sin(u*4.75)*(6+Math.sin(i*7)*4+(lift?17:5)),target.z+Math.sin(d)*(5+u*23));
 });
 const f=s.fish;
 if(kit.catch&&(!f||kit.f!==f)){dispose(kit.catch);kit.catch=null}
 if(lift||prize){
  if(!kit.catch){kit.f=f;kit.catch=fishModel(f);root.add(kit.catch)}
  const o=kit.catch;
  const size=lengthOnScreen(f);
  o.position.copy(prizePos);o.scale.setScalar(size);
  o.rotation.set(.05,-.095-.41*(1-show),-.05+.07*Math.sin(a*3)-1.17*(1-show)+.32*(1-show)*Math.sin(19*t));
  o.userData.tail.rotation.y=Math.sin(a*(prize?5:18))*(prize?.1:.4);
 }
 sparks.forEach((o,i)=>{
  const u=(t-.015*i)/(1.1+i%4*.25);
  o.visible=prize&&!s.reduced&&u>0&&u<1&&i<8+4*f.tier;
  if(!o.visible)return;
  const v=2.4*i;
  const side=Math.cos(v);
  o.position.copy(hands).add(V(side*(14+18*u)+Math.sign(side)*7,Math.sin(v)*(7+15*u)+u*15,-7));
  const scale=Math.sin(u*Math.PI)*(.38+.12*f.tier);
  o.scale.set(scale,scale*2.32,scale);o.rotation.y=t*4;
 });
}
