const tau=Math.PI*2,wood='#713e29',char='#42292b',gold='#efb153',stone='#ada28b',cream='#ffe1ac';
// The mooring posts, cargo rigs, knots and coils use the locked quay footprint.
export function rigHarbor({box,post,part,lamp}){
 const rope='#dda760',iron='#34404b';
 const line=(x,y,z,X,Y,Z,w,c)=>{
  const dx=X-x,dy=Y-y,dz=Z-z,d=Math.hypot(dx,dy,dz);
  part('post',(x+X)*.5,(y+Y)*.5,(z+Z)*.5,w,d,w,c,Math.acos(dy/d),Math.atan2(dx,dz));
 };
 function barrel(x,z,k){
  for(const h of [5,21,37])post(x,h*k,z,h===21?37*k:34*k,h===21?20*k:12*k,35*k,'#9b5325');
  for(const h of [6,32,41])post(x,k*h,z,38*k,4*k,38*k,iron);
  post(x,44*k,z,31*k,k,31*k,'#e7ab62');
 }
 for(const z of [-182,6]){
  for(let i=0;i<=4;i++){
   const x=929+i*84;
   post(x,28,z,21,59,21,wood);
   for(let j=0;j<5;j++)post(x,41+j*3,z,24,2.7,24,j%2?rope:'#b87a3b');
   post(x,58,z,25,7,25,iron);post(x,63,z,22,3,22,gold);
   if(i%2===0)lamp(x,65,z,1.55);
   if(i>0)for(let j=0;j<5;j++){
    const y=f=>43-13*Math.sin(f*Math.PI);
    line(x-j*16.8,y(j/5),z,x-(j+1)*16.8,y((j+1)/5),z,5,rope);
   }
  }
 }
 // Coil hawsers at the quay edge and on the working dock.
 for(const [x,z] of [[1320,-349],[1330,173],[1840,592],[2130,606],[2373,151],[2373,-104]]){
  barrel(x,z,.95);
  for(let j=0;j<4;j++)part('ring',x,46+j*3.3,z,35,35,51,rope,Math.PI/2);
  for(let j=0;j<3;j++){
   const v=27+8*j;
   part('ring',x+26,4,z-27,v,v,58,rope,Math.PI/2);
  }
 }
 for(const [x,z] of [[2620,-277],[1714,-1014]]){
  for(const s of [-1,1])for(let i=0;i<9;i++){
   const zz=z-250+i*62;
   box(x+s*116,23,zz,8,30,6,gold);
   part('ring',x+s*112,-12,zz,26,26,56,gold,0,Math.PI/2);
  }
  for(const s of [-1,1]){
   line(x,351,z-105,x+s*110,26,z-239,4,wood);
   line(x,260,z+120,x+s*111,31,z+258,4,wood);
  }
 }
 // The lighthouse has a masonry foot, copper portholes and a gallery
 // below the lantern. Each window sits on a flat of the twelve-sided tower.
 const bx=2255,bz=385;
 for(const [y,r,h,c] of [[8,179,16,'#706758'],[18,168,9,'#ae9f85'],[59,165,4,gold],[113,160,6,stone],[154,165,4,gold],[247,166,9,wood],[264,180,10,gold],[286,204,7,iron],[362,157,6,iron],[380,182,10,gold]]){
  post(bx,y,bz,r,h,r,c);
 }
 for(let i=0;i<12;i++){
  const a=(i+.5)*tau/12,dx=Math.sin(a),dz=Math.cos(a);
  box(bx+dx*96,303,bz+dz*96,4,34,4,iron,0,a);
  box(bx+dx*95,320,bz+dz*95,52,5,4,wood,0,a);
  box(bx+dx*83,246,bz+dz*83,8,52,8,wood,.45,a);
  if(i%2)continue;
  for(const y of [84,189]){
   box(bx+dx*76,y,bz+dz*76,23,37,5,wood,0,a);
   box(bx+dx*80,y,bz+dz*80,16,32,4,'#ffe28a',0,a,0,true);
   box(bx+dx*82,y,bz+dz*82,3,33,3,iron,0,a);
   box(bx+dx*82,y+3,bz+dz*82,18,3,3,iron,0,a);
   box(bx+dx*79,y-21,bz+dz*79,29,6,13,stone,0,a);
  }
 }
 // Distant boats stay off the navigation plane.
 for(const [x,z,a] of [[1910,843,1.5],[2590,375,.65],[688,-824,1.33],[1090,307,-.3],[-735,1120,.25]]){
  for(let j=0;j<4;j++)part('flare',x,-83+j*6,z,70+j*3,10,148+j*7,j===3?gold:wood,Math.PI,a);
  post(x,-7,z,5,128,5,char);
  part('cloth',x+27*Math.cos(a),10,z-27*Math.sin(a),55,74,168,cream,0,a);
 }
}
export function finishMasonry({box,post,pennant,lamp},city){
 // A segmented stone arch, with a proud keystone at the crown.
 function arch(x,y,z,r,d,trim,thick){
  for(let i=0;i<13;i++){
   const a=(i+.5)*Math.PI/13,t=i===6?thick*1.35:thick;
   box(x+r*Math.cos(a),y+r*Math.sin(a),z,t,(r+thick*.25)*.239,i===6?d+6:d,i===6?gold:i%2?cream:trim,0,0,a);
  }
 }
 for(const s of [-1,1]){
  // Long blue standards flank the bell, visible against the sky from the gate.
  const x=s*104;
  for(const h of [132,250,310]){
   post(x,h,-1370,53,13,53,stone);post(x,h+7,-1370,56,3,56,gold);
  }
  pennant(x,278,-1337,123,'#1a5185');
  lamp(x,323,-1341,1.55);
  for(const z of [-654,-979]){
   const y=z===-654?0:70;
   post(s*165,y+30,z,42,61,42,stone);post(s*165,y+62,z,51,10,51,cream);
   lamp(s*165,y+68,z,2.72);
  }
  // Detailing beneath the signal tower roofs.
  for(const [x,z] of [[s*196,-593],[s*478,510]]){
   for(const yy of [101,111])post(x,yy,z,83,5,83,yy===101?stone:gold);
   for(let j=0;j<8;j++){
    const a=j*tau/8;
    box(x+Math.cos(a)*39,119,z+Math.sin(a)*39,12,20,12,cream,0,-a);
   }
  }
 }
 arch(0,219,-1346,85,20,'#dfbe80',18);
 // Eaves and roof slats on the pitched towpath buildings.
 for(const q of city.fixtures){
  if(!['house','mill','warehouse','chapel'].includes(q.kind))continue;
  const {x,z,w,h,d}=q,y=window.BFBellbridge.height(z),e=h*.68;
  for(const s of [-1,1]){
   const f=x+s*(w*.5+9);
   for(const a of [-1,1])box(f,y+e*.36,z+a*d*.245,7,Math.hypot(e*.28,d*.42),8,wood,a*s*.88);
   box(f,y+e*.97,z,13,11,d+30,char);
   for(const a of [-1,1])for(let i=0;i<4;i++){
    const p=x+w*(.11+i*.103)*a;
    box(p,y+h-(.11+i*.103)*.64*h-19,z+s*(d/2+5),8,31,8,'#c99862');
   }
  }
 }
 // Lintels and deep reveals around the challenge doors.
 for(let i=-2;i<=2;i++){
  const x=i*200;
  arch(x,92,739,72,28,'#c29971',19);
  for(const s of [-1,1]){
   const a=x+78*s;
   box(a,48,739,17,97,28,stone);
   for(const h of [10,78,92])box(a,h,739,21,11,33,h===78?gold:cream);
   lamp(a,81,718,1.15);
  }
 }
 for(const {x,z} of city.gardens)if(z>0){
  for(let i=-3;i<=3;i++)box(x+10*i,22,z+46,9,6,2,i%2?gold:cream);
 }
}
