import * as T from './three.module.js';
import {stabilizeWorld} from './scenery-stability.js?v=2432';
import {paintLegends} from './legend-effects.js?v=2423f';
// Regional silhouettes use shared instanced geometry. Static buildings only rebuild at a scene change.
const {sin,cos,PI}=Math,turn=2*PI,at=new T.Object3D(),color=new T.Color(),up=new T.Vector3(0,1,0),d=new T.Vector3();
const shapes={box:new T.BoxGeometry(1,1,1),beam:new T.CylinderGeometry(.5,.5,1,8),spire:new T.ConeGeometry(.5,1,8),orb:new T.IcosahedronGeometry(.5,1),rock:new T.DodecahedronGeometry(.5),ring:new T.TorusGeometry(.47,.03,6,30)};
const paint=new T.MeshStandardMaterial({roughness:.88,flatShading:true});
const bright=new T.MeshBasicMaterial({toneMapped:false});
const night='#272b43',birch='#efd4a1',gold='#e9a655',wood='#784638',blue='#3c6a77',fire='#ff853b';
let active,land,live,batches;
// Static instances share draw calls. Record the tower as one cutaway and
// the long sling in short spans, restoring each installed matrix verbatim.
let cover;
const zero=new T.Matrix4().makeScale(0,0,0);
function cutaway(x,z,w,d,base,top,pad){
 cover={x,z,w,d,base,top,pad,hidden:false,parts:[]};
 land.cutaways.push(cover);
}
function revealRoute(g){
 if(!land.cutaways?.length)return;
 const mode=window.__BF_META?.()?.camMode;
 for(const q of land.cutaways){
  const hide=!!window.BFCameraOcclusion?.blocks(g,q,q.base,q.top,mode,q.pad);
  if(hide===q.hidden)continue;
  for(const p of q.parts){
   if(!p.matrix){p.matrix=new T.Matrix4();p.mesh.getMatrixAt(p.index,p.matrix)}
   p.mesh.setMatrixAt(p.index,hide?zero:p.matrix);p.mesh.instanceMatrix.needsUpdate=true;
  }
  q.hidden=hide;
 }
}
function emit(shape,c,x,y,z,w,h,b,a=0,tilt=0,glow=false,align){
 const k=shape+Number(glow);
 let batch=batches[k];
 if(!batch){
  const m=new T.InstancedMesh(shapes[shape],glow?bright:paint,shape==='box'||shape==='orb'?880:300);
  m.frustumCulled=false;m.count=0;m.instanceMatrix.setUsage(T.DynamicDrawUsage);batches.group.add(m);batch=batches[k]=m;
 }
 if(batch.count>=batch.instanceMatrix.count)return;
 at.position.set(x,y,z);at.scale.set(w,h,b);
 if(align)at.quaternion.setFromUnitVectors(up,align);else at.rotation.set(0,a,tilt,'YXZ');
 if(cover)cover.parts.push({mesh:batch,index:batch.count});
 at.updateMatrix();batch.setMatrixAt(batch.count,at.matrix);batch.setColorAt(batch.count++,color.set(c));
}
function box(...args){emit('box',...args)}
function line(c,x,y,z,X,Y,Z,w,glow=false){
 d.set(X-x,Y-y,Z-z);const l=d.length();if(l<.1)return;emit('beam',c,x/2+X/2,y/2+Y/2,z/2+Z/2,w,l,w,0,0,glow,d.normalize())
}
function update(batch){for(const m of batch.group.children){m.visible=m.count>0;if(m.visible){m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}}}
function tower(f){
 const {kind:k,x,z,y,size:s}=f;
 const put=(sh,c,h,w,l=w,b=w,i=0,j=0,a=0,t=0,hot=false)=>emit(sh,c,x+i*s,y+h*s,z+j*s,w*s,l*s,b*s,a,t,hot);
 if(k==='summit'){
  for(let i=0;i<9;i++){
   const h=420+(i%3)*125+sin(i*5)*128;
   for(const [n,c]of [[1,'#617e9f'],[.55,'#a5c7d4'],[.29,'#fffaff']])put('spire',c,h*(1-n/2)-80,n*535,h*n,n*482,(i-4)*184,-170-i%2*120,i*.7);
  }
 }else if(k==='crystal'){
  for(let i=-2;i<3;i++){
   const h=185+cos(i*12.9)*93;
   put('beam',i%2?'#39799f':'#63bec8',h*.25,66,h*.8,55,i*65,40*sin(i*7),0,-i*.22);
   put('spire','#94f7f4',h*.77,70,h*.28,60,i*65+i*20,40*sin(i*7),0,-i*.22,true);
  }
 }else if(k==='winch'||k==='siege'){
  const high=k==='winch'?485:208;
  for(const a of [-1,1]){
   for(const b of [-1,1])put('box',wood,high*.48,24,high,24,a*85,b*68);
   for(let j=0;j<(k==='winch'?4:2);j++)put('box','#af7950',j*109+69,12,203,20,0,a*69,0,a*.98);
   put('box','#b8332a',high-55,43,144,4,a*68,85);
   put('box',gold,high-80,21,21,6,a*68,88,0,.785);
  }
  put('box',night,high,227,35,205);put('spire','#664154',high+83,311,137,309);
  put('beam',gold,high+142,13,172);
  if(k==='siege'){put('box',wood,156,27,350,32,0,100,0,-.79);put('rock',night,294,76,80,76,121,100)}
 }else if(k==='belfry'){
  for(let j=0;j<5;j++){
   const h=j*477;put('beam',night,h,1120,72);put('beam',gold,h+32,1090,14);
   for(let i=0;i<8;i++){
    const a=turn*i/8;put('box','#51475f',h+230,92,463,100,485*sin(a),485*cos(a),a);
    put('box','#ad3036',h+253,65,277,14,546*sin(a),546*cos(a),a);
    put('box',gold,h+332,25,25,15,547*sin(a),547*cos(a),a,.785);
   }
  }
  put('spire','#382a47',2398,1330,950);put('spire',gold,2857,135,255);
 }else if(k==='mill'){
  for(let j=-1;j<2;j++){
   const h=j===0?610:362;
   put('beam','#743d35',h*.5,105,h,105,j*135);
   for(let n=0;n<6;n++)put('beam',n===5?fire:night,h*(.16*n+.16),120,25,120,j*135,0,0,0,n===5);
   put('beam',fire,h,82,25,82,j*135,0,0,0,true);
  }
  put('ring',gold,241,249,249,180,0,78);
 }else{
  const nest=k==='nest',pal=k==='spire',light=k==='beacon',h=nest?110:pal?435:light?354:215,rad=nest?156:pal?234:152;
  if(nest)put('beam','#54382a',-141,67,342);
  put('beam',nest?wood:pal?'#f2cc91':birch,h/2,rad,h);
  for(let j=0;j<(light?4:2);j++)put('beam',light?'#993b38':gold,h*(j+.4)/(light?4:2),rad+7,light?41:12);
  put('beam',pal?'#f9eac0':wood,h,rad*1.15,22);
  put('beam',light?'#ffd270':night,h+35,rad*.81,62,rad*.81,0,0,0,0,light);
  for(let j=0;j<8;j++){
   let a=j*PI/4;
   put('box',gold,h+32,10,68,10,rad*.41*sin(a),rad*.41*cos(a));
   put('box',pal?'#6e605e':'#ffd98a',h*.67,22,48,6,rad*.47*sin(a),rad*.47*cos(a),a,0,!pal);
  }
  put('spire',nest?'#597f4b':light?'#89283c':blue,h+118,rad*1.4,128);
  put('spire',gold,h+189,24,102);
  if(pal)put('orb','#35979a',h+79,rad*1.06,150);
 }
}
function bridges(r){
 // Board the steps and wind rope handrails between branch forks.
 for(const [i,p] of r.timber.entries()){
  const {x,z,h,w,d}=p,wide=w>250;
  const n=wide?13:5,dz=d/n;
  for(let j=0;j<n;j++)
   box(['#905332','#a66b3b','#bf8352','#935738'][(i+j*3)%4],x,h-5,z+(j+.5-n/2)*dz,w+11,12,dz-.55);
  if(wide){
   for(const j of [-1,1])for(const k of [-1,1]){
    const X=x+j*w*.36,Z=z+k*d*.37;
    line(wood,X,h-8,Z,X,0,Z,23);
    line('#69402a',X,h-105,Z,x+j*w*.17,h,Z,16)
   }
  }else if(i%4===1)line('#593629',x,h-8,z,x,0,z,24);
 }
 for(const l of r.lines)if(l.kind==='canopy'){
  for(let j=1;j<l.points.length;j++){
   const a=l.points[j-1],b=l.points[j],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz),n=Math.ceil(len/135);
   for(const k of [-1,1]){
    let prev;
    for(let t=0;t<=n;t++){
     const u=t/n,x=a[0]+dx*u-k*dz*63/len,z=a[1]+dz*u+k*dx*63/len,h=a[2]+(b[2]-a[2])*u;
     if(r.timber.some(q=>q.w>250&&Math.abs(x-q.x)<q.w*.49&&Math.abs(z-q.z)<q.d*.49)){prev=null;continue}
     line(wood,x,h-10,z,x,h+54,z,8);
     line(gold,x,h+41,z,x,h+49,z,10);
     if(prev)line('#dfbd85',...prev,x,h+40,z,4);
     prev=[x,h+40,z]
    }
   }
  }
 }
}
// Furnish each room using the same instances as the district scenery.
// Local +Z is the front, toward the interior.
function furnish421(site){
 const tint=['#537857','#996742','#61617b','#4fa2b1','#ba4824','#387580','#d09c42','#712d35'][site.zone]||'#637977';
 const stone=['#847660','#ad764a','#66667a','#95c5d9','#524654','#627577','#ded0ab','#55546a'][site.zone];
 for(const q of site.features){
  const {x,y,z,radius:r,kind:k}=q,angle=({W:PI/2,E:-PI/2,S:PI,N:0})[q.dir];
  const part=(shape,c,u,v,h,w,l,d,yaw=0,tilt=0,shine=false)=>emit(shape,c,x+r*(u*cos(angle)+v*sin(angle)),y+r*h,z+r*(v*cos(angle)-u*sin(angle)),w*r,l*r,d*r,angle+yaw,tilt,shine);
  const b=(...p)=>part('box',...p),c=(...p)=>part('beam',...p);
  const brass='#e6ad56',ink='#323044',cloth='#ebd7a4',ash='#40373a',oak='#925737',fern='#39734c';
  switch(k){
   case 'tree':case 'roots':
    c(wood,0,0,1.04,.65,2.08,.73);
    for(const j of [-1,1]){
     b(wood,j*.34,0,1.5,.27,1.4,.3,0,-j*.5);
     part('rock',j<0?'#21473c':fern,j*.59,0,2.45,1.84,1.51,1.84);
     b(wood,j*.41,0,.31,.24,1,.52,0,j*.86)
    }
    part('rock','#518858',0,0,3.18,2.31,1.89,2.41);break;
   case 'ice':case 'prism':case 'rock':case 'stone':case 'cairn':case 'rubble':
    for(let i=-1;i<2;i++){
     const a=i===0?1:.65,h=(k==='rubble'?.8:1.97)*a;
     part(k==='prism'||k==='ice'?'spire':'rock',k==='prism'?'#5ef6ec':k==='ice'?'#7edbef':i===1?ash:stone,i*.44,i*.1,h*.45,.68,h,.84,i*.41,-i*.25);
    }
    if(k==='stone'||k==='prism')b(brass,0,.35,1,.5,.11,.07);
    break;
   case 'awning':case 'tent':case 'arch':case 'hoist':case 'bell':case 'mill':
    for(const j of [-1,1]){
     b(wood,j*.48,0,1.04,.17,2.05,.21);
     b(brass,j*.48,0,.25,.21,.15,.29);
     b(j<0?tint:cloth,j*.4,0,2.21,.97,.12,1.35,0,-j*.48)
    }
    b(oak,0,0,1.89,1.53,.18,.25);
    if(k==='bell'||k==='hoist'){
     c(ink,0,0,1.5,.1,.81,.1);
     c(brass,0,0,1.12,.6,.58,.6);
     c(brass,0,0,.88,.8,.16,.8);
     part('orb',ink,0,0,.7,.23,.24,.23)
    }else if(k==='mill'){
     for(let i=0;i<4;i++){const a=i*PI/2+.5;b(cloth,.57*sin(a),.8,1.81+.57*cos(a),.28,1.01,.08,0,-a)}
    }else if(k!=='arch'){b(tint,0,-.47,1.06,.99,1.72,.14);b(wood,0,.21,.5,1.23,.16,.74)}
    break;
   case 'book':case 'desk':case 'crate':case 'cart':case 'bed':case 'shield':
    b(oak,0,0,.36,1.7,.7,.82);
    for(const i of [-1,1]){
     b(ash,i*.67,0,.38,.09,.76,.89);
     if(k==='cart')part('ring',ink,i*.59,.46,.32,.68,.68,.63)
    }
    if(k==='desk'||k==='book')for(let j=0;j<7;j++)b([ink,tint,cloth,'#923636'][j%4],j*.18-.5,0,.83,.14,.43,.31,0,j===2?.38:0);
    if(k==='bed'){b(tint,0,0,.76,1.67,.16,.85);b(cloth,.56,0,.89,.43,.2,.75)}
    if(k==='shield')for(const j of [-1,0,1])part('rock',j?brass:tint,j*.52,.48,.47,.52,.81,.19);
    if(k==='crate')b(brass,0,.43,.38,.07,1.15,.07,0,.98);
    break;
   case 'hedge':case 'basin':case 'vase':
    c(stone,0,0,.24,1.12,.47,1.12);
    if(k==='vase'){part('orb',tint,0,0,1.05,1.28,1.61,1.28);c(brass,0,0,1.8,.84,.25,.84)}
    if(k==='basin')c('#57cacc',0,0,.5,.99,.06,.99);
    if(k==='hedge')for(const j of [-1,0,1])part('rock',j?fern:'#63a545',j*.49,0,.55,.81,.76,.91);
    break;
   case 'chain':case 'cage':
    for(const i of [-1,1])b(wood,0,0,i<0?.14:k==='chain'?.76:1.88,1.26,.17,.99);
    for(let i=-2;i<=2;i++)b(ink,i*.24,.33,.93,.09,k==='chain'?.69:1.9,.09);
    break;
   case 'mast':case 'flag':
    c(wood,0,0,1.63,.17,3.26,.17);
    b(wood,0,0,2.69,1.96,.09,.1);
    for(let i=-1;i<2;i++)b(i?tint:cloth,i*.45,.1,2.16,.45,1.03-.2*Math.abs(i),.09);
    b(brass,0,.16,2.22,.27,.27,.09,0,.77);break;
   case 'anvil':
    b(wood,0,0,.26,.87,.5,.61);b(ink,0,0,.69,1.63,.33,.8);break;
   case 'pipe':
    for(let i=-1;i<2;i++){
     const h=2.15-i*.37;
     c(ink,i*.38,0,h/2,.38,h,.38);
     c(brass,i*.38,0,h,.42,.14,.42);
     c('#ff8e33',i*.38,0,h+.09,.29,.06,.29,0,0,true)
    }
  }
 }
}
// A small still life at each settlement. Its footprint is outside the collision
// map so the two versions of a route have identical network geometry.
function roadside(t,time,animate){
 if(!t)return;
 const {i,x,y,z,cleared:up}=t;
 const c=['#388373','#519461','#bb6f42','#8b5d45','#34708b','#5284a6','#5697c8','#7bcfde','#c06133','#eb924c','#449ea9','#4999ba','#7f9655','#ba7646','#af4749','#835bad'][i];
 const pine=up?'#bb7946':'#67473b',iron=up?'#799298':'#493d42',sail=up?c:'#8b5749',edge=up?'#ffe0a0':'#ac8961';
 const B=(color,u,v,w,a,b,h,tilt=0)=>box(color,x+u,y+v,z+w,a,b,h,0,tilt);
 const S=(col,u,v,w,a,b,h)=>emit('orb',col,x+u,y+v,z+w,a,b,h);
 const L=(col,u,v,w,U,V,W,r)=>line(col,x+u,y+v,z+w,x+U,y+V,z+W,r);
 if(animate){
  if(up&&[4,6,7,8,11].includes(i)){
   for(let j=0;j<4;j++){
    const a=(time*.46+j*.25)%1;
    S(i===11||i===7?'#95f6ff':'#ffe5a9',sin(time*2+j)*5,54+a*28,-5,3*(1-a),4,3*(1-a));
   }
  }
  if(up&&[0,2,3,5,9,12,13,14].includes(i))for(let j=0;j<4;j++)B(j%2?edge:c,-27+j*6,75+sin(time*2+j*.4)*1.5,-12,6.4,12-j*2,1.8);
  if(!up)emit('orb','#ffd88a',x,y+62+3*sin(time*2),z,3.4,6,3.4,0,0,true);
  return;
 }
 // Broken planking, scarf joints and patch plates.
 for(let j=-2;j<=2;j++)B(j%2?pine:wood,0,up?5:4+Math.abs(j),j*8,78-2*Math.abs(j),4,7.7,up?0:.08*sin(j));
 const post=(u,h)=>{B(pine,u,h*.5,-13,5,h,6);B(iron,u,h-7,-13,6,5,7)};
 if([0,2,3,5,9,12,13,14].includes(i)){
  post(-31,up?87:38);post(31,up?73:52);
  B(pine,0,up?70:33,-14,74,5,6,up?0:.35);
  for(const u of [-26,26])B(pine,u,17,8,5,25,6);
  B(edge,0,29,0,68,5,31,up?0:-.13);
  if(!up){B('#702c35',25,35,-12,16,24,2,.1);B('#d49c6a',25,35,-10,8,8,2,.785);L(iron,-34,3,23,-12,18,5,2)}
  else {L(wood,-30,47,-13,-12,69,-13,4);L(wood,30,47,-13,12,69,-13,4)}
 }
 if([0,2,10].includes(i)){
  if(i!==10)for(const u of [-22,22]){
   const h=up?18:u<0?11:18;
   emit('ring',wood,x+u,y+h,z+17,27,27,10,0,0);
   for(let j=0;j<3;j++)B(edge,u,h,17,26,2,2,j*PI/3);
   S(iron,u,h,18,7,7,5);
  }
  if(i===0){for(let j=0;j<4;j++)S(up?'#e8a44e':'#eedbb4',-20+j*11,up?35:30-j*5,up?5:19,14,up?8:14,10);B(wood,22,38,0,15,7,6);B(wood,28,44,0,5,10,5,.2)}
  if(i===2){for(let j=0;j<3;j++)B(up?['#579995',birch,c][j]:iron,0,35+j*5,0,35,5,20);L(wood,30,16,7,52,5,7,4)}
  if(i===10){
   for(const v of [-8,8]){B(pine,0,13,v,54,11,3);for(const k of [-1,1])B(edge,k*31,19,v,21,9,3,k*.6)}
   L(wood,-8,13,1,up?-8:28,up?78:34,1,3);
   if(up)for(let j=0;j<7;j++)B(j===0?birch:c,8-j*2.2,33+j*6,0,30-j*4.4,6.4,2);
   else B(birch,17,11,15,27,3,15,.16);
  }
 }else if(i===1||i===15){
  post(-29,78);post(29,78);B(wood,0,74,-12,69,7,6);
  if(i===1)for(const k of up?[-1,0,1]:[1]){L(edge,k*21,71,-11,k*21,49,-6,2);B(sail,k*21,42,-5,16,21,12);B(edge,k*21,43,2,16,3,2)}
  else{L(birch,-11,72,-10,-11,up?12:56,-10,4);emit('spire',gold,x+9,y+56,z-10,26,26,26);S(iron,9,40,-10,6,8,6);S(iron,-10,14,6,21,15,20)}
 }else if(i===4||i===6){
  for(const u of [-1,1]){L(pine,u*38,5,6,0,70,6,4);B(sail,u*20,up?40:29,-7,up?74:44,4,52,u*1.04)}
  for(let j=-1;j<=1;j++){S(iron,j*17,12,16,15,11,13);if(up)S('#fcb763',j*17,16,16,12,4,11)}
  if(!up)L(iron,-12,8,15,10,58,15,2);
 }else if([7,8,11].includes(i)){
  for(let j=0;j<4;j++)B(iron,0,11+j*7,0,34-j*3,7,31-j*2,j===3&&!up?.25:0);
  for(const u of [-12,12])B(pine,u,48,0,4,up?31:11,6);
  B(edge,0,up?64:39,0,31,5,28,up?0:-.28);
  if(up)emit('orb',i===8?'#ffa236':'#7de9ff',x,y+49,z,18,24,18,0,0,true);
  else for(let j=0;j<6;j++)B(c,j*10-27,8,17+4*sin(j),6,3,3,j);
 }else if(i===12){
  for(const u of [-18,10]){S('#b8593d',u,38,3,23,21,21);for(let j=0;j<(up?6:1);j++){const a=(j-2)*.54;L('#4f7241',u,44,3,u+14*sin(a),56+14*cos(a),3,2);S('#91bd54',u+14*sin(a),56+14*cos(a),3,9,10,6)}}
 }else if(i===13||i===14){
  for(let j=0;j<(up?8:2);j++){const u=-22+j*6;B([sail,edge,wood][j%3],u,44,0,5,23+5*sin(j),13,up?0:.35);B(gold,u,38,7,4,2,1)}
  B(birch,19,32,11,20,2,12);S('#9d283b',19,34,12,5,2,5);
 }else{
  for(let j=0;j<5;j++){B(iron,-18+j*9,35,0,3,4,16,j*.24);B(edge,-18+j*9,35,6,6,4,3)}
  if(i===3)for(let j=0;j<9;j++)B(birch,j*5-18,up?67:27+j*1.8,-10,1.4,7,2,.22);
  if(i===9)B(sail,0,up?52:41,-9,50,16,3,up?0:.33);
 }
}
function scenery(r){
 roadside(r.trace,0,false);
 if(r.timber.length)bridges(r);
 for(const f of r.fixtures){
  const {x,y,z,w,d,h,kind}=f;
  if(!w){
   if(kind==='winch'&&r.i===2)cutaway(x,z,228*f.size,205*f.size,y,y+700*f.size,14);
   if(kind!=='orrery')tower(f);
   cover=null;continue;
  }
  if(kind==='pond'){
   box('#388389',x,1,z,w,3,d);
   for(let j=0;j<19;j++)box('#95d4ba',x+sin(j*8)*145,3,z+cos(j*5)*88,10+j%3*17,1.5,2);
  }
  for(let i=0;i<18;i++){
   const a=i*turn/18,dx=x+w*.465*sin(a),dz=z+d*.46*cos(a);
   emit('rock',i%2?'#574a41':'#7f7457',dx,kind==='pond'?13:32,dz,w*.25,kind==='pond'?48:90,d*.24,a);
   if(kind==='pond'||kind==='reeds')for(let j=0;j<3;j++)box(j%2?'#8e9c42':'#627337',dx+7*j,26,dz,4,39+sin(j*i)*14,4,0,cos(a)*.23);
   if(kind==='roots'&&i%3===0){
    const px=x+(dx-x)*.65,pz=z+(dz-z)*.65;
    line(wood,px,173,pz,dx,16,dz,52);
    emit('rock','#46613d',dx,63,dz,97,80,102);
   }
  }
  if(kind==='roots'){
   emit('beam','#553b38',x,244,z,w*.59,531,d*.54);
   for(let j=0;j<7;j++)emit('rock',j%2?'#3b6a46':'#4d7f47',x+cos(j)*147,430+sin(j*8)*82,z+sin(j)*134,311,202,347,j);
  }
 }
 for(const t of r.tracks){
  const x=t.x+t.side*14*cos(t.yaw),z=t.z-t.side*14*sin(t.yaw);
  box('#d3a16c',x,4,z,7,3,20,t.yaw);
  for(let j=-1;j<=1;j+=2)box('#ead8a5',x+j*6*cos(t.yaw),4,z-j*6*sin(t.yaw),7,3,9,t.yaw+j*.54);
 }
 for(const q of r.rides)if(!q.off&&q.kind!=='convoy'){
  const {a,b,kind:k}=q;
  if(k==='chute'||k==='lift'||k==='wind'){
   const stone=k==='lift'?'#e4c48c':'#6897ab';
   for(const n of [a,b]){
    emit('beam',stone,n.x,n.y+3,n.z,145,8,145);
    emit('beam','#42677c',n.x,n.y+8,n.z,125,4,125);
    for(let j=0;j<6;j++){
     const u=j*PI/3;
     box('#a4fcea',n.x+sin(u)*43,n.y+12,n.z+cos(u)*43,6,3,19,u,0,true)
    }
   }
   if(k==='lift')for(const j of [-1,1]){
    emit('beam','#d6c59d',a.x+j*85,a.y+112,a.z,26,220,26);
    emit('spire',gold,a.x+j*85,a.y+242,a.z,42,57,42);
   }
   continue
  }
  for(const n of [a,b]){
   box('#725043',n.x,n.y+3,n.z,102,7,102);
   for(const j of [-1,1]){
    box(wood,n.x+j*53,n.y+53,n.z,9,110,9);
    emit('orb','#ffcd65',n.x+j*53,n.y+112,n.z,15,22,15,0,0,true);
   }
   box(gold,n.x,n.y+106,n.z,119,7,9);
  }
  if(!['wind','chute','lift'].includes(k)){
   let last;
   for(let i=0;i<=28;i++){
    const u=i/28,p=[a.x+(b.x-a.x)*u,a.y+(b.y-a.y)*u+105+q.arch*sin(u*PI),a.z+(b.z-a.z)*u];
    if(last){
     if(r.i===2)cutaway((last[0]+p[0])/2,(last[2]+p[2])/2,Math.abs(last[0]-p[0])+6,
      Math.abs(last[2]-p[2])+6,Math.min(last[1],p[1])-16,Math.max(last[1],p[1])+16,18);
     line('#513934',...last,...p,5);cover=null;
    }
    last=p;
   }
  }
 }
}
function motion(r,g,t){
 roadside(r.trace,window.__BF3?.meta?.reduceMotion?0:t,true);
 for(const f of r.fixtures){
  const {x,y,z,kind:k,size:s}=f;
  if(k==='windmill'){
   const h=y+s*187,yaw=z>0?-1.18:-.46;
   const blade=(c,u,v,d,w,l,b,a)=>box(c,x+s*(u*cos(yaw)+d*sin(yaw)),h+s*v,z+s*(d*cos(yaw)-u*sin(yaw)),w*s,l*s,b*s,yaw,-a);
   for(let j=0;j<4;j++){
    const a=t*.65+j*PI*.5;
    blade(wood,sin(a)*84,cos(a)*84,98,8,176,10,a);
    blade('#f7db9e',sin(a)*110,cos(a)*110,103,33,113,5,a);
   }
   blade(wood,0,0,82,24,24,60,0);
   blade(gold,0,0,113,27,27,9,0);
  }
  if(k==='mill')for(let j=0;j<15;j++){
   const u=(j*.37+t*.45)%1;
   emit('orb',j%3?'#ffcb75':'#ff6946',x+sin(t+4*j)*35,y+(610+u*140)*s,z+cos(j*3+t)*35,5,13,5,0,0,true);
  }
  if(k==='orrery'){
   for(let j=0;j<3;j++)emit('ring',j===0?gold:'#62cbd6',x,y,z,235*s,235*s,190*s,t*.52+j*1.05,.8,true);
   emit('orb','#ffe493',x,y,z,82*s,82*s,82*s,0,0,true)
  }
 }
 if(r.dive){
  const {x,y,z}=r.dive,H=y+66+sin(t*2)*6;
  for(const j of [-1,0,1])emit('beam',j?'#20c7bd':'#ffeda1',x-45,H+j*19,z,43,19,43);
  emit('orb','#94fff6',x-45,H+34,z,30,35,30,0,0,true);
  for(let j=0;j<14;j++){const a=(t*.47+j/14)%1;emit('orb','#6dfff8',x+sin(j*3)*35,H+a*75,z+cos(j*2)*25,6,6,6,0,0,true)}
 }
 for(const q of r.rides)if(!q.off&&q.kind!=='convoy'){
  const {x,y,z}=q===r.active?.route?g.p:q.a;
  if(q===r.active?.route){
   if(q.kind==='lift'||q.kind==='chute'){
    emit('beam',q.kind==='lift'?gold:'#8aecff',x,y-5,z,113,12,113);
    emit('beam',q.kind==='lift'?birch:'#b2f7ff',x,y,z,96,8,96)
   }
   if(q.kind==='line'){
    const yaw=g.p.yaw;
    box('#ad6f3a',x,y+101,z,45,8,8,-yaw);
    line(gold,x,y+104,z,x,y+48,z,4);
    box('#392731',x,y+51,z,38,5,6,-yaw)
   }
  }
  if(q.kind==='wind'||q.kind==='lift'||q.kind==='chute'){
   for(let j=0;j<30;j++){
    const a=t*3+j,u=(t*.66+j*.19)%1;
    emit('orb','#9ffde0',x+sin(a)*54,y+u*150,z+cos(a)*54,5,13,5,0,0,true)
   }
  }else if(q.kind==='cage'||q.kind==='cart'){
   box(wood,x,y+3,z,98,6,78);
   for(const j of [-1,1]){
    box('#573633',x+46*j,y+14,z,6,20,78);
    box('#e6ba72',x+46*j,y+23,z,8,4,79);
    if(q.kind==='cart')for(const k of [-1,1])emit('beam','#4a3437',x+50*j,y+4,z+25*k,23,6,23,0,PI*.5)
   }
   for(const j of [-1,1])for(const l of [-1,1])line(gold,x+46*j,y,z+l*34,x,y+105,z,4)
  }
 }
 if(r.slide&&r.slide.phase!=='quiet'){
  const v=r.slide,quiet=window.__BF3?.meta?.reduceMotion;
  const age=g.time-v.time,loose=v.phase==='running';
  // The snow breaks along the whole face, then sheds fragments in
  // its wake. Hold the front at the lip until the warning expires.
  for(let j=0;j<42;j++){
   const u=(j*67)%153,z=v.z-u,x=899+j*71%649;
   const drift=quiet?0:sin(t*7+j);
   const h=552-(z+3250)*.14;
   const scale=loose?1:Math.min(1,.22+age*.37);
   const size=(71+j*13%39)*scale;
   emit('rock',j%3?'#a8d7ed':'#f3fcff',x,h+drift*18,z,size*1.3,size,size*1.45,quiet?j:t+j,quiet?0:t*4);
   if(loose){
    const spray=(j*37%24)/24;
    emit('orb',j%2?'#d0ecfa':'#f2fcff',x+drift*14,h+40+spray*83,z-u*.4,27+u*.36,18+u*.39,24+u*.28);
    emit('rock','#e6faff',x+drift*21,h+51+spray*128,z+32,11,9,12,j,drift);
   }
  }
 }
}
// One world-space sign for the new gate, shared across Waystation visits.
let crownSign;
function crownLabel(scene,show){
 if(!show){if(crownSign)crownSign.visible=false;return}
 if(!crownSign){
  const panel=document.createElement('canvas');panel.width=512;panel.height=96;
  const ctx=panel.getContext('2d');
  ctx.fillStyle='#201324';ctx.fillRect(14,6,484,84);
  ctx.strokeStyle='#d8a661';ctx.lineWidth=4;ctx.strokeRect(18,10,476,76);
  ctx.font='bold 54px Georgia';ctx.textAlign='center';ctx.fillStyle='#ffdf9d';
  ctx.fillText('CROWNFALL',256,68);
  const map=new T.CanvasTexture(panel);map.colorSpace=T.SRGBColorSpace;
  crownSign=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false,toneMapped:false}));
  crownSign.scale.set(157,29.44,1);
 }
 if(crownSign.parent!==scene)scene.add(crownSign);
 crownSign.visible=true
}
// Test each post against the segment from the hero to the current camera.
// A close approach from the market puts the arch in the foreground.
function courtGate(scene,g,meta,t){
 const on=window.BFExpedition.cleared(meta),c=on?'#ffbf55':'#88899f';
 const stop=window.BFDepartures.court(g),x=stop?.tx??610,z=stop?.tz??710;
 const p=g.p,eye=g.eye;
 if(!p||!eye)return;
 const dx=eye.x-p.x,dz=eye.z-p.z,dist=dx*dx+dz*dz;
 function clearance(px,reach,height,base=0){
  const u=dist?Math.max(0,Math.min(1,((px-p.x)*dx+(z-p.z)*dz)/dist)):0;
  const offset=Math.hypot(p.x+dx*u-px,p.z+dz*u-z);
  const lower=p.y+8+(eye.y-p.y-8)*u;
  const upper=p.y+74+(eye.y-p.y-74)*u;
  const n=Math.max(0,Math.min(1,Math.max((offset-reach)/44,(lower-height)/54,(base-upper)/26)));
  return n*n*(3-2*n);
 }
 const near=Math.hypot(x-p.x,z-p.z);
 const top=clearance(x,85,207,150);
 if(near>202&&top>.02){
  crownLabel(scene,true);
  crownSign.position.set(x,237,z);
  crownSign.material.opacity=Math.min(1,(near-202)/155)*top;
 }
 const drift=meta.reduceMotion?0:t;
 for(const j of [-1,1]){
  const a=x+j*70,k=.18+.82*clearance(a,50,219);
  box(night,a,76*k,z,35,152*k,49);
  for(const h of [13,135])box(gold,a,h*k,z,42,12*k,55);
  emit('spire',birch,a+j*5,177*k,z,39,85*k,38,0,-j*.31*k);
  for(const s of [-1,1]){
   box('#872536',a,78*k,z+s*25,25,92*k,4);
   box(c,a,79*k,z+s*28,13,13*k,3,0,PI/4,true);
  }
 }
 const y=155;
 if(top>.04){
  for(let i=-1;i<=1;i++){
   const h=(i?38:58)*top;
   emit('spire',gold,x+i*27,y+h*.5,z,28*top,h,21,0,-i*.42);
   emit('orb',c,x+i*27+sin(i*.42)*h*.5,y+h,z,9*top,9*top,9*top,0,0,true)
  }
  box(gold,x,y,z,94*top,11*top,19);
  box('#af263c',x,y+4,z,19*top,19*top,22,0,PI/4,true)
 }
 // Draw the arch in short sections so only the part crossing the
 // hero's silhouette thins out. Reuse the city's instanced beam batch.
 for(let i=0;i<32;i++){
  const a=i*turn/32,b=a+turn/32;
  const X=x+sin(a)*60,Y=75+cos(a)*75;
  const k=clearance(X,23,Y+13,Y-13);
  if(k<.04)continue;
  line(night,X,Y,z,x+sin(b)*60,75+cos(b)*75,z,10*k);
  line(c,x+sin(a)*54,75+cos(a)*68,z,x+sin(b)*54,75+cos(b)*68,z,4*k,true);
  if(!(i%4))box(gold,X,Y,z,13*k,13*k,13*k,0,PI/4-a);
 }
 if(on)for(let j=0;j<18;j++){
  const u=(drift*.4+j/18)%1;
  emit('orb',j%2?c:'#ffe9ad',x+sin(j*6.83)*54,7+u*128,z-15,3,6,3,0,0,true)
 }
}
export function paintJourney(scene,g,t){
 const api=window.BFExpedition;if(!api)return;
 const hub=g.hub&&!g.riftHall&&!g.sparringRoom&&!g.arena;
 crownLabel(scene,false);
 const r=api.valid(g)?g.expedition:null;
 if(!land){land={group:new T.Group()};live={group:new T.Group()}}
 for(const b of [land,live])if(b.group.parent!==scene)scene.add(b.group);
 const site=g.rooms421?.scene===g.enemies?g.rooms421:null;
 const identity=r?.trace||site||r;
 land.group.visible=!!identity;live.group.visible=!!r||hub||g.legendState?.scene===g.enemies;
 if(identity!==active){
  land.surfaces?.dispose();
  active=identity;batches=land;land.cutaways=[];for(const m of land.group.children)m.count=0;
  if(r)scenery(r);
  if(site)furnish421(site);
  update(land);
  land.surfaces=stabilizeWorld(land.group)
 }
 if(r)revealRoute(g);
 if(!live.group.visible)return;
 batches=live;for(const m of live.group.children)m.count=0;
 if(r)motion(r,g,t);
 paintLegends(g,r,t,{emit,line,box},!!window.__BF3?.meta?.reduceMotion);
 if(hub&&!g._visit&&!g._bellWar)courtGate(scene,g,window.__BF3.meta,t);
 update(live)
}
