import * as T from './three.module.js';
// One draw per visible stretch. Ice veins, cornices, scree, flags and pines
// share vertex colours, with no repeating decal planes on the riding surface.
const material=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.77,flatShading:true});
const palette=new Map();
function shape(){
 const coords=[],colours=[];
 function tri(a,b,c,col){
  if(!palette.has(col))palette.set(col,new T.Color(col).toArray());
  const rgb=palette.get(col);coords.push(...a,...b,...c);colours.push(...rgb,...rgb,...rgb);
 }
 function panel(a,b,c,d,col,alt=col){tri(a,b,c,col);tri(a,c,d,alt);}
 function stone(x,y,z,w,h,d,col,taper=.5,lean=0,front=0,n=6){
  function pt(i,v){
   const a=2*Math.PI*i/n,k=v?taper:1;
   return [x+v*lean+w*k*Math.cos(a),y+v*h,z+v*front+d*k*Math.sin(a)];
  }
  for(let i=0;i<n;i++){
   panel(pt(i,0),pt(i,1),pt(i+1,1),pt(i+1,0),col);
   if(taper)tri([x+lean,y+h,z+front],pt(i+1,1),pt(i,1),col);
  }
 }
 function finish(){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(coords,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colours,3));g.computeVertexNormals();
  return new T.Mesh(g,material);
 }
 return {tri,panel,stone,finish};
}
const snow=0xe3f5ff,rock=0x254062,honey=0xffb746,red=0xff4d29,jade=0x047982;
function stretch(M,start){
 const {Z,FORK,JOIN,edges,height}=M;
 const {panel,tri,stone,finish}=shape();
 const hash=i=>{const v=Math.sin(i*133.7)*9742;return v-Math.floor(v);};
 function flag(x,y,z,side,hue){
  stone(x,y-17,z,3.5,96,3.5,0x4d3029,.72);
  stone(x,y+77,z,6,9,6,honey,.2);
  const dx=side*38;
  panel([x,y+75,z],[x+dx,y+68,z-10],[x+dx*.67,y+57,z-5],[x,y+45,z],hue);
  tri([x,y+45,z],[x+dx*.67,y+57,z-5],[x+dx,y+38,z-10],hue);
  tri([x+dx*.15,y+68,z-1],[x+dx*.45,y+60,z-3],[x+dx*.15,y+53,z-1],snow);
 }
 for(let s=start;s<Math.min(start+400,5420);s+=20){
  const fork=s>=FORK&&s<JOIN;
  for(const fast of (fork?[false,true]:[false])){
   function pos(t,u,offset=0,down=0){
    const k=fork?t:Math.abs(t-FORK)<.01?t-.001:t===JOIN?t+.001:t;
    const [l,r]=edges(k,fast),x=l+(r-l)*u;
    return [x+offset,height(k,x,fast)+2-down,Z-t];
   }
   const ice=!fork||fast;
   for(let i=0;i<10;i++){
    const a=i/10,b=a+.1,q=hash(s/260+i*79),even=(i===1||i===8);
    const col=ice?(even?0x66cbd9:q>.78?0x409dbc:0x3694b7):(even?0xcce7ef:0xa9cddf);
    panel(pos(s,a),pos(s,b),pos(s+20,b),pos(s+20,a),col,ice&&q>.74?0x51b3cd:col);
   }
   for(const side of [-1,1]){
    const inside=fork&&(fast?side<0:side>0),u=side<0?0:1;
    const width=t=>inside?Math.min(24,(edges(t,true)[0]-edges(t,false)[1])*.38):28;
    const rim=t=>pos(t,u,side*width(t),-width(t)*.35);
    const edge=fast?0xe98648:fork?0x519399:0xc1f4ff;
    panel(pos(s,u),rim(s),rim(s+20),pos(s+20,u),s%100<40?edge:snow);
    panel(rim(s),pos(s,u,side*width(s),370),pos(s+20,u,side*width(s+20),370),rim(s+20),rock,0x365879);
    if(s%200===0&&s<5360&&(!inside||width(s)>19))flag(...rim(s),side,fast?red:fork?jade:honey);
   }
  }
  if(s%100===0)for(const side of [-1,1]){
   const seed=s+side*135,r=hash(seed),x=edges(s,side===1)[side===1?1:0];
   const z=Z-s,y=height(s,x,side===1),h=150+r*370;
   if(s<4850){
    const base=x+side*(530+190*r);
    stone(base,y-480,z,322,h+425,273,rock,.38,side*94);
    stone(base+side*94,y+h-56,z,124,65+r*110,109,0x9ec8dd,.08,side*24);
    if(r>.45){
     const tx=x+side*(292+80*r);
     stone(tx,y-348,z,118,354,119,0x3d6482,.78);
     stone(tx,y-4,z,94,19,95,snow,.82);
     for(let k=0;k<3;k++){
      const w=62-k*14;
      stone(tx,y+14+k*41,z,w,86,w,0x124356,0);
      stone(tx,y+29+k*41,z,w*.9,76,w*.9,0xc8e7ef,0);
     }
    }else for(let i=0;i<3;i++)stone(x+side*(189+i*40),y-95,z+i*30,24+i*13,114+hash(seed+i)*95,42,i===1?0x57b9d9:0x7cdded,.05,side*(12+i*13));
   }
  }
 }
 const m=finish();m.userData.start=start;return m;
}
function archPart(side,i){
 const {stone,panel,finish}=shape(),c=i%2?0x3d9eb1:0x9eeafa;
 stone(0,0,0,31,54,39,c,.9,-side*i*4,0,7);
 stone(0,46,0,31,11,36,snow,.83,-side*5);
 for(let j=0;j<3;j++){
  const y=13*j+3,x=(j%2?5:-6);
  panel([x,y,39],[x+3,y,39],[-x+3,y+14,39],[-x,y+14,39],i===0?honey:0x16485d);
 }
 if(i>1)stone(0,6,0,13,-33,11,0x86eafa,0);
 const m=finish();m.rotation.z=side*i*.32;return m;
}
let run=null,group,sections,arch,spray;
export function syncSpillway(scene,g,reduced){
 const M=window.BFSpillway,r=g?.iceRun||null;
 if(run!==r){
  if(group){scene.remove(group);group.traverse(o=>o.geometry?.dispose());group=null;sections=arch=spray=null;}
  run=r;
  if(!r)return;
  group=new T.Group();group.name='Frostfell · Bellglass Run';scene.add(group);
  sections=[];arch=[];spray=[];
  for(let s=-400;s<M.END;s+=400){const m=stretch(M,s);group.add(m);sections.push(m);}
  for(const side of [-1,1])for(let i=0;i<4;i++){
   const m=archPart(side,i);
   m.userData={side,i,x:125+side*[107,103,84,45][i],y:M.height(M.ARCH,125,true)+[2,53,101,137][i]};
   group.add(m);arch.push(m);
  }
  for(let i=0;i<12;i++){
   const a=shape();a.stone(0,0,0,2.6,6,8,snow,0);const m=a.finish();group.add(m);spray.push(m);
  }
 }
 if(!r)return;
 const p=g.p;
 group.visible=r.active||p.z>120;
 if(!group.visible)return;
 for(const m of sections)m.visible=m.userData.start<r.s+2300&&m.userData.start>r.s-880;
 const passed=r.s-M.ARCH,crack=Math.max(0,(r.timer/M.WINDOW-.46)*1.85);
 for(const m of arch){
  const {side,i,x,y}=m.userData;
  const fall=r.broken?1-r.reset/.76:Math.min(1,Math.max(0,(passed-36)/190));
  m.visible=passed>-1880&&passed<150&&fall<.85;
  if(!m.visible)continue;
  const k=reduced?0:fall;
  m.position.set(x+side*(i*crack+44*k),y-235*k*k-i*crack*1.8,M.Z-M.ARCH-i*3);
  m.rotation.z=side*(i*.32+crack*.065+k*.6);
 }
 for(const [i,m]of spray.entries()){
  const u=(r.time*2.5+i/12)%1;m.visible=r.active&&!reduced&&!r.reset;
  if(m.visible)m.position.set(p.x+(i%2?1:-1)*(7+13*u)-p.vx*.2*u,p.y+5+u*36-13*u*u,p.z+9+u*85);
 }
}
