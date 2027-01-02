/* The west road is continuous in both directions. The two contour lines own
   the visible edge, the walking surface and the lower and upper approaches. */
(function(root){
 'use strict';
 const plan=root.BFOldStonePlan||(typeof require==='function'&&require('./old-stone-data.js'));
 const [center,south,north,span]=plan.span, edge=4790;
 const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
 const starts=plan.roads.map(a=>a[0][0]);
 const table=plan.roads.map(rows=>Array.from({length:(edge-rows[0][0])/10+1},(_,j)=>{
  const t=rows[0][0]+j*10;
  let i=1;while(i+1<rows.length&&rows[i][0]<t)i++;
  const a=rows[i-1],b=rows[i],u=(t-a[0])/(b[0]-a[0]),f=u*u*(3-2*u);
  const lerp=k=>a[k]+(b[k]-a[k])*f;
  const prev=rows[Math.max(i-2,0)],next=rows[Math.min(i+1,rows.length-1)];
  const slope=(l,r)=>(r[1]-l[1])/(r[0]-l[0]);
  return {z:lerp(1)+(b[0]-a[0])*u*(1-u)*((1-u)*slope(prev,b)-u*slope(a,next)),w:lerp(2),y:lerp(3)};
 }));
 function road(i,t){
  const data=table[i],k=clamp((t-starts[i])/10,0,data.length-1),j=Math.min(data.length-2,Math.floor(k));
  const a=data[j],b=data[j+1],f=k-j;
  return {x:-t,y:a.y+(b.y-a.y)*f,z:a.z+(b.z-a.z)*f,w:a.w+(b.w-a.w)*f};
 }
 // Leave the old valley floor alone beneath the raised cart approach.
 const outside=(x,z)=>x<-3090||x<=-2280&&z< -2820||x< -1380&&z< -3985;
 const arm=z=>z< -3780?1:0;
 function height(x,z,r=0){
  const t=-x;
  if(Math.abs(t-center)<=span+r&&z<=south&&z>=north)return 220;
  const i=arm(z),p=road(i,t);
  return t<=edge+r&&Math.abs(z-p.z)<=p.w+r?p.y:-Infinity;
 }
 function constrain(p,r){
  if(!outside(p.x,p.z))return;
  const t=-p.x,margin=Math.max(6,r*.78);
  const i=arm(p.z),a=road(i,t);
  if(t<2420&&Math.abs(a.z-p.z)>a.w+60)return;
  p.x=Math.max(p.x,-edge+margin);
  if(Math.abs(t-center)<span+48&&p.z<south&&p.z>north){
   if(Math.abs(a.z-p.z)>a.w-4){
    p.x=clamp(p.x,-center-span+margin,-center+span-margin);return;
   }
   if(Math.abs(t-center)<span-margin)return;
  }
  p.z=clamp(p.z,a.z-a.w+margin,a.z+a.w-margin);
 }
 const path=[[178,-2300],[42,-2485],[12,-2640],[-133,-2730],[-380,-2720],[-665,-2680],[-950,-2690],[-1170,-2680],[-1400,-2670],[-1630,-2740],[-1870,-2890],[-2080,-2990]];
 for(let t=2280;t<center;t+=105){const a=road(0,t);path.push([a.x,a.z])}
 const first=path.length;
 for(let z=south;z>north;z-=120)path.push([-center,z]);
 const last=path.length;
 for(let t=center;t>560;t-=105){const a=road(1,t);path.push([a.x,a.z])}
 path.push([-568,-4220],[-405,-4220],[-210,-4180]);
 const nearest=(x,z)=>{
  let best=Infinity,k=0;
  for(let j=0;j<path.length;j++){const [a,b]=path[j],d=(a-x)**2+(b-z)**2;if(d<best){best=d;k=j}}
  return k;
 };
 function guide(g,target,guards){
  const p=g.p;
  if(!p||!g.storyState?.flags?.['briar.bridge']||g.storyState.flags['briar.depart'])return target;
  const i=nearest(p.x,p.z);
  if(!guards.length){
   if(p.x> -590||p.z> -3300&&p.x> -2200)return target;
  }else{
   if(p.z> -2280)return {x:180,z:-2320,y:0,navLabel:'Mill crossing',journeyVia:true};
   if(p.x> -450&&p.z< -3180&&p.z> -4000)
    return {x:100,z:-4040,y:160,navLabel:'West road',journeyVia:true};
   if(p.x> -460&&p.z<=-4000)return {x:-542,z:-4220,y:160,navLabel:'West road',journeyVia:true};
   if(p.x>350&&p.z>=-3180)return {x:29,z:-2700,y:0,navLabel:'Flooded Hamlet',journeyVia:true};
   if(p.x< -3920&&Math.hypot(p.x-target.x,p.z-target.z)<660)return target;
  }
  const destination=guards.length?nearest(target.x,target.z):path.length-1;
  let step=destination>i?1:-1;
  if(i===destination)return target;
  let k=i+step;
  while(k!==destination&&Math.hypot(p.x-path[k][0],p.z-path[k][1])<169)k+=step;
  const [x,z]=path[k],y=outside(x,z)?height(x,z):z< -4000?160:0;
  return {x,z,y,navLabel:!guards.length?'Wagon gate':k<9?'Flooded Hamlet':'Old stone bridge',journeyVia:true};
 }
 function install(g){
  if(!g.briarDistrict||g.zone!==0||g.area!==0||g.briarDistrict.oldStone)return;
  g.briarDistrict.oldStone=true;
  g.bounds.minX=-4870;g.bounds.minZ=-5210;
  const sign=g.briarJourney.signs.find(q=>q.z===-2740);
  if(sign)sign.rows=['OLD STONE BRIDGE  ←','WAGON GATE  ↑','WINDMILL RISE  →'];
  g.obstacles.push({kind:'plat',x:-966,z:-4220,h:160,y0:132,w:858,d:149,slab:28,checkpoint:true,invisible:true,oldStone:true});
  const mark=(x,z,w,d)=>g.segments.push({x,z,w,d,oldStone:true,nofloor:true});
  for(const i of [0,1])for(let t=starts[i];t<edge;t+=70){
   const a=road(i,t+35);mark(a.x,a.z,72,a.w*2);
  }
  mark(-center,(south+north)/2,span*2,south-north);
 }
 function deploy(g){
  if(!g.briarDistrict?.oldStone)return;
  const list=g.enemies.filter(e=>e.briarGuard);
  for(let i=0;i<list.length;i++){
   const e=list[i],[x,z]=plan.guards[i%plan.guards.length],y=height(x,z);
   Object.assign(e,{x,y,z,sx:x,sy:y,sz:z,encHome:{x,y,z},authoredStorey:true});
   const slot=g.patrolWork?.slots?.find(q=>q.mid===e.mid);if(slot)Object.assign(slot,{x,y,z});
  }
 }
 const api={road,starts,plan,edge,span,center,north,south,install,deploy,guide,height,constrain,outside};
 root.BFOldStone=api;
 if(typeof module!=='undefined')module.exports=api;
})(globalThis);
