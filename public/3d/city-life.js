// Ambient residents are scenery. They never compete with interact prompts,
// pathfinding or party simulation. One dynamic batch per silhouette primitive.
import * as T from './three.module.js';
const {sin,cos,PI,hypot}=Math;
const brass='#e5ad57',oak='#744227',coal='#362c38',linen='#ffebc5',blue='#28607e';
export function streets(root,owned,c,k,label,at){
 const {box,post,lamp,part,pennant}=k;
 const stage=c.chapter,actors=[];
 function walk(x,z,u,v,job,pace=48,scale=1,delay=0,unlock=0){
  actors.push({x,z,u,v,job,pace,scale,delay,unlock,dist:hypot(u-x,v-z),yaw:Math.atan2(u-x,v-z)});
 }
 // Refugees arrive from the south. Clear room along the arrow path and on the bridge.
 walk(1212,2180,1212,1305,'bundle',42);
 walk(1214,2180,1214,1305,'child',42,.69,1.2);
 walk(1102,1300,1102,2090,'guard',55,1.13);
 walk(1157,1310,1157,2020,'dog',55,.9,1);
 walk(1160,810,575,810,'bundle',44);
 walk(365,650,-245,650,'child',94,.66);
 walk(365,609,-245,609,'dog',94,.84,-.8);
 walk(-308,347,-308,-185,'woman',37);
 walk(-66,-74,-364,-74,'guard',45,1.05);
 walk(-34,302,320,302,'woman',35,.95);
 walk(-1190,385,-1190,385,'baker');
 walk(-1078,99,-1078,99,'host',48,1.19);
 walk(-1520,-372,-2980,-372,'guard',41);
 walk(-1909,-264,-2800,-264,'cart',53,1,0,2);
 walk(-2840,-215,-1150,-215,'bundle',46,1,3,2);
 walk(-1650,-364,-1020,-364,'smith',52,1.09,-3,2);
 walk(-1925,70,-1925,1130,'guard',46,1.07,0,2);
 walk(-2064,140,-2064,1190,'child',75,.7,0,2);
 walk(-2064,140,-2064,1190,'dog',75,.87,.76,2);
 walk(-2460,2090,-1845,2090,'cart',48,.95,0,2);
 walk(-478,-1071,-1460,-1071,'smith',39,1,0,3);
 walk(70,-589,70,-1180,'guard',44,1,0,3);
 walk(-252,-1520,-252,-1130,'woman',44,1,0,3);
 walk(181,-1615,181,-1140,'bundle',47,1,0,4);
 walk(1460,-32,868,-32,'bundle',41,1,0,5);
 walk(1660,-340,1660,276,'sailor',45,1.06,0,5);
 walk(1970,284,1970,-415,'cart',53,1,0,6);
 walk(2155,-72,1745,-72,'woman',45,1.02,0,6);
 walk(450,-1080,450,-1550,'guard',50,1.17,0,7);
 walk(388,-1080,388,-1550,'guard',50,1.11,0,7);
 walk(289,310,289,-188,'child',76,.69,0,8);
 walk(263,310,263,-188,'dog',76,1,.7,8);
 // The Copper Kettle is an open front coaching inn. A cutaway roof keeps
 // the counter visible when entering from either camera height.
 const x=-1095,z=165;
 box(x,1.6,z,256,2,280,oak);
 box(x,4,z+40,123,1,171,'#963738');
 for(const s of [-1,1]){
  box(x+s*55,5,z+40,3,1,166,brass);box(x+s*128,62,z,7,125,280,'#9b5936');
  for(const v of [-131,0,132])post(x+s*124,87,z+v,16,176,16,coal);
  lamp(x+s*116,92,319,1.1);
  box(x+s*93,44,241,35,9,104,oak);
  for(const j of [-1,1]){
   post(x+s*94,54,241+j*23,8,16,8,linen);post(x+s*65,16,241+j*23,24,32,24,oak);
  }
 }
 box(x,85,27,260,170,13,'#975234');box(x,25,135,180,50,26,oak);
 for(const y of [81,115,147]){
  box(x,y,44,211,6,25,coal);
  for(let j=0;j<11;j++){
   const u=x-87+j*17;
   post(u,y+11,44,10,17,10,[blue,'#58582e','#ae4227'][(j+y)%3]);post(u,y+21,44,5,9,5,brass);
  }
 }
 for(let j=0;j<11;j++)box(x-120+j*24,164,296,24,8,90,j%2?linen:blue,.22);
 at(x,343,0,()=>label('Copper Kettle',0,182,0,201));
 const capGeo=new T.BoxGeometry(295,17,256),capMat=new T.MeshLambertMaterial({color:'#296579'});
 const roof=new T.Mesh(capGeo,capMat);roof.position.set(x,181,z-25);root.add(roof);owned.push(capGeo,capMat);
 // Freight at the point of use helps a player see which industries have recovered.
 function load(x,y,z,n,type){
  for(let j=0;j<n;j++){
   const u=x+j%3*39,v=y+19+Math.floor(j/3)*37;
   box(u,v,z,36,36,36,type==='ore'?'#555667':'#aa6231');
   for(const s of [-1,1])box(u+s*11,v,z,5,38,38,type==='ore'?brass:'#633320');
   if(type==='fish')part('stone',u,v+22,z,33,16,16,'#91b9c7');
  }
 }
 if(stage<2){
  for(let j=0;j<3;j++){
   const v=1530+j*220;
   for(const d of [-1,1])box(823+d*25,44,v,9,104,82,'#ecd5ae',0,0,d*.55);
   post(823,47,v-44,6,94,6,oak);
  }
 }else{
  load(-1390,0,-127,5,'goods');load(-2390,0,-148,4,'goods');
  for(const u of [-1250,-1460,-2580,-2750])for(let j=0;j<9;j++)box(u+j*12,77,-154,12,5,63,j%2?linen:'#9e3732',-.25);
 }
 if(stage>=3)for(const u of [-925,-1240,-1570,-1850]){post(u,169,-1019,12,195,12,oak);pennant(u,257,-1019,68,blue)}
 if(stage>=4)load(261,72,-1740,5,'ore');
 if(stage>=5)load(1398,0,324,4,'ore');
 if(stage>=6)load(1780,0,345,6,'fish');
 if(stage>=7)for(const u of [288,565]){post(u,164,-1260,10,184,10,oak);pennant(u,247,-1260,96,'#ab3329')}
 if(stage>=8)for(const v of [-335,479,746])for(let j=-16;j<=16;j++){
  const h=151+j*j*.22;
  box(j*24,h,v,27,3,3,oak,0,0,j*.018);
  part('tip',j*24,h-14,v,18,28,8,[blue,brass,'#dc493a'][Math.abs(j)%3],PI);
 }
 return animatePeople(root,owned,actors,stage,roof);
}
function animatePeople(root,owned,actors,stage,roof){
 const mat=new T.MeshLambertMaterial(),temp=new T.Object3D(),local=new T.Object3D(),col=new T.Color();
 const batches=[new T.SphereGeometry(.5,8,6),new T.CylinderGeometry(.41,.5,1,9),new T.BoxGeometry(),new T.TorusGeometry(.44,.06,5,13)].map(geo=>{
  const m=new T.InstancedMesh(geo,mat,actors.length*16);m.frustumCulled=false;m.name='Bellbridge neighbors';root.add(m);owned.push(geo,m);return m;
 });
 owned.push(mat);
 function draw(i,x,y,z,w,h,d,color,rx=0,ry=0,rz=0){
  const m=batches[i];local.position.set(x,y,z);local.rotation.set(rx,ry,rz);local.scale.set(w,h,d);
  local.updateMatrix();local.matrix.premultiply(temp.matrix);m.setMatrixAt(m.count,local.matrix);m.setColorAt(m.count++,col.set(color));
 }
 let last=-10;
 return (t,p)=>{
  const meta=window.__BF3.meta,low=meta.quality==='low';
  roof.visible=hypot(p.x+1095,p.z-140)>427;
  if(t>=last&&t-last<(low?.047:.027))return;
  last=t;
  for(const m of batches)m.count=0;
  actors.forEach(({x,z,u,v,job,pace,scale,delay,unlock,dist,yaw},i)=>{
   if(unlock>stage)return;
   const span=dist/pace,period=span+2.7,phase=(t+delay+period*(i*.37%1+2))%(2*period),f=Math.min(1,(phase%period)/Math.max(span,.01));
   const a=phase<period?f:1-f,turn=dist?yaw+(phase>=period?PI:0)+PI*Math.min(1,Math.max(0,(phase%period-span-.6)/1.4)):0;
   x+=(u-x)*a;z+=(v-z)*a;
   const range=hypot(x-p.x,z-p.z);
   if(range>(low?865:1480))return;
   if(job!=='host'&&range<76&&Math.abs(p.y-window.BFBellbridge.height(z))<42){
    // Move to the player's side rather than blinking out of existence.
    const cross=(p.x-x)*cos(turn)-(p.z-z)*sin(turn),ease=1-range/76;
    const push=(cross>0?-1:1)*ease*43;
    x+=push*cos(turn);z-=push*sin(turn);
   }
   const walk=f<1&&dist>0,step=walk?sin((phase%period)*pace*.119):0,bob=walk?Math.abs(step)*2:sin(t*2+i)*.5;
   temp.position.set(x,window.BFBellbridge.height(z)+2,z);temp.rotation.y=turn;temp.scale.setScalar(scale);temp.updateMatrix();
   if(job==='dog'){
    draw(0,0,15+bob,0,16,19,33,oak);draw(0,0,26+bob,15,18,19,20,oak);draw(0,0,24+bob,24,12,9,11,linen);
    for(const s of [-1,1]){
     draw(0,s*9,29+bob,12,7,14,9,coal);draw(0,s*4,28+bob,23,3,3,3,coal);
     for(const d of [-1,1])draw(1,s*5,8,d*11+s*d*step*4,5,15,5,coal,s*d*step*.4);
    }
    draw(1,3*sin(7*t),24,-16,4,23,4,oak,-.66,0,sin(7*t)*.5);return;
   }
   const guard=job==='guard',skirt=['woman','host'].includes(job),apron=['host','smith','baker'].includes(job);
   const cloth=guard?blue:apron?'#933727':['#375367','#42857a','#a44b29','#6e4d72','#8d6729'][i%5];
   const skin=['#8c5036','#edac77','#693d2e','#c58963'][i%4],hair=[coal,oak,'#cc8734','#42241c'][i%4];
   const y=43+bob;
   draw(0,0,1,0,39,.7,29,'#574639');
   draw(1,0,y-4,0,skirt?38:28,skirt?44:26,22,cloth);draw(0,0,y+7,0,30,25,22,guard?'#617586':cloth);
   draw(1,0,y-1,0,29,6,23,oak);draw(2,0,y,11,6,5,3,brass);
   if(apron)draw(2,0,y,11,17,32,2,linen);
   draw(0,0,y+26,1,24,26,23,skin);draw(0,0,y+32,-2,27,21,26,guard?'#6c8096':hair);
   draw(1,0,y+15,0,23,6,24,guard?brass:linen);
   if(guard||job==='baker')draw(1,0,y+32,0,30,4,28,guard?brass:linen);
   if(skirt)draw(0,0,y+33,-11,16,16,14,hair);
   for(const s of [-1,1]){
    draw(0,s*4,y+26,11,2.6,4,2,coal);
    draw(1,s*7,18,s*step*6,10,26,12,coal,s*step*.54);
    draw(0,s*7,6+Math.max(0,s*step*5),s*step*13+2,12,12,18,oak);
    draw(0,s*15,y,-s*step*5,11,27,12,cloth,-s*step*.51,0,s*.18);
    draw(0,s*18,y-12,-s*step*11,8,10,9,skin);
   }
   if(guard){draw(1,20,45,5,3,89,3,oak);draw(0,20,93,5,7,19,7,linen);draw(0,-18,y,8,23,32,9,brass);draw(0,-18,y,10,19,27,9,blue)}
   if(job==='bundle')draw(0,0,y+4,-13,27,34,24,'#9c653d');
   if(job==='cart'){
    draw(2,0,21,-52,45,5,53,oak);
    for(const s of [-1,1]){
     draw(2,s*19,27,-38,4,5,83,oak,.18);
     draw(3,s*24,16,-53,34,34,34,coal,0,PI/2);
     draw(2,s*24,16,-53,4,31,3,brass,-a*dist/16);
     draw(2,s*11,35,-53,21,26,34,'#b6773b');
    }
   }
  });
  for(const m of batches){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;}
 };
}
