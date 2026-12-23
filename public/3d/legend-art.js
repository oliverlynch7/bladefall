import * as T from './three.module.js';
// The reliquary shares a single renderer across selections, disposing the old scene on exit.
let stop;
export function exhibit(canvas,item,reduced){
 stop?.();if(!canvas.isConnected)return;
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true});
 renderer.setSize(420,354,false);
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(32,420/354,.1,30),root=new T.Group();
 scene.add(root,new T.HemisphereLight(0xfff4dc,0x7676bd,2.3));
 const key=new T.DirectionalLight(0xffecd2,3.4);key.position.set(3,4,4);scene.add(key);
 const rim=new T.DirectionalLight(item.color,4);rim.position.set(-4,3,-3);scene.add(rim);
 camera.position.set(0,.55,6.5);camera.lookAt(0,0,0);
 const dark='#293247',gold='#edb65f',edge='#fff0c1',gem=item.color;
 function piece(shape,c,x,y,w,h=w,ang=0,z=0,b=w){
  const geo=shape==='band'?new T.TorusGeometry(.43,.068,8,40):shape==='point'?new T.ConeGeometry(.5,1,7):shape==='jewel'?new T.OctahedronGeometry(.56):shape==='stud'?new T.CylinderGeometry(.5,.5,1,14):new T.BoxGeometry(1,1,1);
  const obj=new T.Mesh(geo,new T.MeshStandardMaterial({color:c,roughness:.36,metalness:c===gem?.2:.52,emissive:c===gem?c:0,emissiveIntensity:.43,flatShading:true}));
  obj.position.set(x,y,z);obj.rotation.z=ang;obj.scale.set(w,h,b);root.add(obj);return obj;
 }
 const hoop=(c,y,w,h=w,z=0,x=0)=>piece('band',c,x,y,w,h,0,z,w);
 const spike=(x,y,h,a=0,c=gem)=>piece('point',c,x,y,.32,h,a);
 const seal=(x,y,s,z=.35)=>{piece('jewel',gold,x,y,s*1.16,s*1.38,0,z);piece('jewel',gem,x,y,s,s*1.24,0,z+.09)};
 function arc(start,end,r,c,w=.12,x=0,y=0){
  const pts=Array.from({length:17},(_,i)=>{const a=start+(end-start)*i/16;return new T.Vector3(x+r*Math.cos(a),y+r*Math.sin(a),0)});
  const m=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),24,w,9,false),new T.MeshStandardMaterial({color:c,metalness:.36,roughness:.39}));root.add(m);
 }
 switch(item.id){
 case 'knuckle':
  for(const side of [-1,1]){
   const x=side*.62;
   piece('stud',dark,x,-.56,.82,.87);piece('stud',gold,x,-.93,.94,.16);
   piece('box',dark,x,.14,.96,.83,0,0,.69);
   for(let i=-1;i<=1;i++){piece('box',gold,x+.31*i,.59,.27,.55-.12*Math.abs(i),0,0,.57);piece('point',edge,x+i*.31,.92,.21,.24);}
   piece('box',gold,x-side*.41,.1,.29,.58,-side*.3,.24,.31);seal(x,.07,.49,.37);
  }break;
 case 'boot':case 'wing':case 'quiver':
  if(item.id==='quiver'){
   piece('stud',dark,0,-.28,1,1.6);for(const y of [-1,.29,.53])piece('stud',gold,0,y,1.08,.12);
   for(let i=-1;i<=1;i++){piece('box',edge,i*.28,.84,.08,.87,-i*.12);spike(i*.33,1.15,.46,-i*.12)}
  }else{
   if(item.id==='boot'){piece('box',dark,0,-.2,.83,1.54);piece('box',gold,.28,-1,1.35,.29,0,0,.88)}
   for(const s of [-1,1])for(let i=0;i<5;i++)piece('jewel',i%2?gold:gem,s*(.48+i*.118),i*.29-.6,.34,1.21,-s*.77,0,.32);
  }seal(0,-.12,.68,.55);break;
 case 'key':case 'anchor':case 'anvil':
  if(item.id==='anvil'){piece('box',dark,0,.38,2.1,.69);piece('box',gold,0,.73,2.21,.13);piece('stud',dark,0,-.3,.87,1);piece('stud',gold,0,-.88,1.6,.23);seal(0,.29,.52,1.06);break}
  hoop(gold,.82,.94);piece('stud',edge,0,-.44,.18,1.82);piece('box',dark,0,.13,1.19,.2);
  if(item.id==='key')for(const y of [-.83,-1.2])piece('box',gold,.25,y,.55,.15);
  else {arc(3.24,6.19,1,gold,.11,0,-.27);for(const s of [-1,1])spike(s,-.27,.56,-.35*s)}
  seal(0,.83,.43,0);break;
 case 'glass':case 'eye':case 'ward':
  if(item.id==='glass'){
   for(const s of [-1,1]){piece('point',gem,0,s*.51,.95,1,s===1?Math.PI:0);piece('stud',gold,0,s*1.06,1.46,.16);piece('stud',dark,s*.64,0,.13,2.1)}
   hoop(gold,0,1.82,2.51,-.1);
  }else if(item.id==='eye'){hoop(edge,0,2.58,1.37);hoop(gold,0,2.11,1.04);piece('jewel',gem,0,0,.94,1.3);piece('jewel',dark,0,0,.34,.76,0,.41)}
  else {piece('jewel',gold,0,0,2.03,2.62,0,0,.75);piece('jewel',dark,0,0,1.85,2.38,0,.07,.79);seal(0,0,.94,.34)}break;
 case 'fang':case 'horn':
  for(let i=0;i<17;i++){const a=i*.122;piece('stud',i<4?gold:item.id==='fang'?edge:i%3?dark:gem,.6-Math.sin(a)*1.22,1.14+(Math.cos(a)-1)*1.64,.79-.043*i,.29,a+Math.PI/2)}
  if(item.id==='horn')hoop(gold,.08,1.01,1.11,0,.49);
  seal(.13,.92,.56);break;
 case 'heart':case 'mask':case 'shell':
  if(item.id==='heart'){for(const s of [-1,1])piece('jewel',gem,s*.36,.02,1.25,2.2,-s*.49);for(let i=-1;i<=1;i++)spike(.45*i,1.05,.73,-.23*i,gold);seal(0,-.23,.48,.56)}
  if(item.id==='mask'){piece('jewel',dark,0,0,1.97,2.45);for(const s of [-1,1]){piece('box',gem,s*.39,.16,.61,.13,s*.21,.78,.1);spike(s*.7,.71,1.1,-s*.57,gold)}seal(0,-.47,.45,.66)}
  if(item.id==='shell'){for(let i=-4;i<=4;i++)piece('jewel',i%2?edge:gem,.23*i,.3-.052*i*i,.44,1.91,-i*.25);seal(0,-.75,.7)}
  break;
 default:
  if(item.id==='chain'){for(let i=-2;i<=2;i++)hoop(i%2?gold:gem,.45*i,.64,.96,.12*(i%2),.27*i).rotation.y=i%2?1.05:0;break}
  if(['crystal','crown'].includes(item.id)){
   piece('stud',gold,0,-.61,2.05,.31);for(let i=0;i<9;i++){let a=i*Math.PI*2/9;spike(.84*Math.cos(a),.13,1.62-(i%2)*.52,-Math.cos(a)*.21,item.id==='crystal'?gem:dark).position.z=.84*Math.sin(a)}seal(0,-.45,.72,.93);break;
  }
  hoop(gold,0,1.89);hoop(dark,0,1.58);seal(0,0,1.04,0);
  for(let i=0;i<12;i++){let a=i*Math.PI/6;spike(Math.cos(a),Math.sin(a),i%2?.43:.78,a-Math.PI/2+(item.id==='briar'?.74:0),item.id==='briar'?gem:edge)}
 }
 let frame,closed=false;
 function draw(t){
  if(!canvas.isConnected){dispose();return}
  root.rotation.y=reduced?.22:Math.sin(t*.00092)*.65;
  root.position.y=reduced?0:.07*Math.sin(t*.002);renderer.render(scene,camera);
  frame=requestAnimationFrame(draw);
 }
 function dispose(){if(closed)return;closed=true;cancelAnimationFrame(frame);root.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});renderer.dispose();renderer.forceContextLoss();stop=null}
 stop=dispose;draw(performance.now());
}
