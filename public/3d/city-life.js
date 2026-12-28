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
 walk(1131,2180,1131,1305,'bundle',42);
 walk(1168,2180,1168,1305,'child',42,.69,1.2);
 walk(1086,1300,1086,2090,'guard',55,1.13);
 walk(1058,1310,1058,2020,'dog',55,.9,1);
 walk(1160,810,575,810,'bundle',44);
 walk(365,650,-245,650,'child',94,.66);
 walk(365,609,-245,609,'dog',94,.84,-.8);
 walk(-399,347,-399,-185,'woman',37);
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
 walk(393,310,393,-188,'child',76,.69,0,8);
 walk(364,310,364,-188,'dog',76,1,.7,8);
 // The Lantern Market trades by daylight. Its round well doubles as the
 // stage for the evening drum circle. Patrols change with the same clock.
 for(const {x,z,y} of c.arcades){
  if(z>2000){
   // Old cider orchard, ringed by a low timber bench.
   post(x,y+14,z,153,27,153,oak);post(x,y+27,z,162,8,162,'#e3ae6a');
   post(x,y+92,z,44,158,44,'#57302a');
   for(let j=0;j<9;j++){
    const a=j*2.4,r=36+j*6,h=y+222-j*7;
    part('leaf',x+cos(a)*r,h,z+sin(a)*r,152,127,146,['#436c38','#87a342','#719844'][j%3]);
    for(const k of [-1,1])part('leaf',x+cos(a+k*.35)*(r+45),h-45,z+sin(a+k*.35)*(r+45),16,18,16,k<0?'#d83821':'#efae28');
   }
   continue;
  }
  if(z<0){
   // The High Crescent observatory's brass armillary.
   post(x,y+15,z,148,30,148,'#877886');post(x,y+51,z,74,66,74,coal);post(x,y+86,z,118,12,118,brass);
   post(x,y+54,z,77,7,77,brass);post(x,y+92,z,89,6,89,coal);
   part('orb',x,y+167,z,75,75,75,'#1486a2');
   part('ring',x,y+167,z,151,151,91,brass);
   part('ring',x,y+167,z,127,127,72,linen,.51,PI/2);
   part('ring',x,y+167,z,108,108,55,brass,1.21,.6);
   post(x,y+169,z,5,163,5,brass);
   part('orb',x,y+249,z,14,14,14,'#ffda79',0,0,0,true);
   for(let i=-1;i<=1;i++)part('ring',x,y+167+i*18,z,i?71:81,i?71:81,26,brass,PI/2);
   for(let j=0;j<12;j++){
    const a=j*PI/6;
    part('stone',x+71*sin(a),y+167+71*cos(a),z,8,9,9,'#ffeab0',0,0,-a);
    part('stone',x+52*sin(a),y+91,z+52*cos(a),6,5,6,'#ffeab0');
   }
   continue;
  }
  for(const [r,h,dy,col] of [[164,9,4,oak],[151,18,16,'#a88c66'],[144,14,29,'#f2cd8e'],[122,5,37,'#338e9b'],[43,37,54,brass],[88,12,77,linen],[74,6,85,blue]])post(x,y+dy,z,r,h,r,col);
  part('stone',x,y+100,z,22,34,22,'#72e6e4',0,0,0,true);
  for(let j=0;j<8;j++){
   const a=PI*j/4;
   part('stone',x+sin(a)*62,y+40,z+cos(a)*62,14,11,14,'#ffe2b0')
  }
 }
 for(const [x,z]of c.stalls){
  for(const s of [-1,1])post(x+58*s,52,z,6,104,6,oak);
  for(let j=-5;j<6;j++)box(x+j*12,98,z,12,5,79,j%2?linen:blue,.19);
  box(x,30,z,124,10,44,oak);
  for(let n=0;n<16;n++)part('leaf',x+(n%8-3.5)*13,39,z+Math.floor(n/8)*11,13,13,13,n%3?brass:'#c24939');
  lamp(x+58,110,z);
  walk(x,z+37,x,z+37,'seller',40);
 }
 walk(-3010,679,-3560,788,'cart',48);
 walk(-3780,943,-3620,1124,'woman',47);
 walk(-4210,655,-4150,943,'child',85,.73);
 walk(-4240,657,-4195,941,'dog',85,.8,.21);
 walk(-3914,857,-3914,857,'drum',37);
 walk(-3830,916,-3830,916,'crowd');
 walk(-3950,956,-3950,956,'crowd');
 walk(-2030,2507,-1760,2669,'child',82,.72);
 walk(-2035,2521,-1767,2688,'dog',82,.82);
 walk(-2436,2368,-1594,2477,'bundle',43);
 walk(-1990,-1885,-1330,-2084,'watch',39,1.12,0,3);
 walk(1740,79,1740,316,'fish',45,1,0,5);
 walk(1722,222,1722,222,'angler',45,1,0,5);
 walk(-920,-222,-388,-207,'watch',59,1.12);
 walk(-450,669,400,669,'crowd',45);
 walk(-283,678,-283,678,'drum');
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
   const v=1325+j*415;
   for(const d of [-1,1])box(781+d*25,44,v,9,104,82,'#ecd5ae',0,0,d*.55);
   post(781,47,v-44,6,94,6,oak);
  }
 }else{
  load(-1364,0,-104,5,'goods');load(-2475,0,-126,4,'goods');
 }
 if(stage>=3)for(const u of [-925,-1240,-1570,-1850]){post(u,169,-1019,12,195,12,oak);pennant(u,257,-1019,68,blue)}
 if(stage>=4)load(261,72,-1740,5,'ore');
 if(stage>=5)load(1398,0,324,4,'ore');
 if(stage>=6)load(1780,0,345,6,'fish');
 if(stage>=7)for(const u of [288,565]){post(u,164,-1260,10,184,10,oak);pennant(u,247,-1260,96,'#ab3329')}
 // Celebrate the victory on the face of the gallery. Hanging pennants
 // across the bridge at shoulder-camera height could hide the player.
 if(stage>=8)for(let j=-8;j<=8;j++){
  const x=j*57;
  part('flag',x,156,1749,29,42,5,[blue,brass,'#dc493a'][Math.abs(j)%3],PI);
 }
 return animatePeople(root,owned,actors,stage,roof);
}
function animatePeople(root,owned,actors,stage,roof){
 const mat=new T.MeshLambertMaterial(),temp=new T.Object3D(),local=new T.Object3D(),col=new T.Color();
 // Let passersby fade at the lens when the shoulder camera backs through
 // a crowd. Screen-door coverage preserves opaque depth and batch order.
 mat.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <clipping_planes_fragment>',`
   #include <clipping_planes_fragment>
   float townFade=smoothstep(42.,93.,length(vViewPosition));
   if(townFade<1. && townFade<fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584)))))discard;
  `);
 };
 const batches=[new T.SphereGeometry(.5,8,6),new T.CylinderGeometry(.41,.5,1,9),new T.BoxGeometry(),new T.TorusGeometry(.44,.06,5,13)].map(geo=>{
  const m=new T.InstancedMesh(geo,mat,actors.length*22);m.frustumCulled=false;m.name='Bellbridge neighbors';root.add(m);owned.push(geo,m);return m;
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
   const dark=window.BFHomecoming.night>.4;
   if(unlock>stage||((job==='watch'||job==='crowd'||job==='drum')&&!dark)||dark&&['angler','fish','cart','child','seller'].includes(job))return;
   if(job==='watch')job='guard';
   if(job==='crowd')job='woman';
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
   if(skirt){
    if(i%3===0)draw(0,0,y+39,-10,17,17,14,hair);
    else if(i%3===1)for(const s of [-1,1])draw(0,10*s,y+22,-5,12,23,16,hair);
    else draw(1,0,y+36,-2,37,5,34,brass);
   }
   if(job==='seller')draw(1,0,y+38,-1,32,11,29,linen);
   if(job==='drum'){
    draw(1,0,y-8,18,28,21,28,'#9c4529');draw(1,0,y+3,18,28,2,28,linen);
    for(const j of [-1,1])draw(1,j*8,y+9+sin(8*t)*j*5,14,2,24,2,brass,-1.22+j*.45*cos(t*8))
   }
   if(job==='fish'){draw(2,0,y-9,17,38,14,25,oak);for(const j of [-1,1])draw(0,j*8,y,17,12,8,26,'#7fbfc2')}
   if(job==='angler'){draw(1,14,y+24,22,3,114,3,oak,.47);draw(1,14,31,48,1,172,1,linen)}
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
