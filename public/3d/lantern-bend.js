/* Lantern Bend. The river, terrain triangles, footsteps and wayfinding sample
   the same cross sections. Units are northward distance from the shelter. */
(function(root){
 'use strict';
 const rows=root.BFLanternRows||(typeof require==='function'&&require('./lantern-bend-data.js'));
 const start=-4840,end=rows.at(-1)[0],bridge=2770,rail=83,step=10;
 const clamp=(n,a,b)=>Math.max(a,Math.min(n,b));
 function shape(t){
  const i=Math.max(1,rows.findIndex(r=>r[0]>=t)),a=rows[i-1],b=rows[i],span=b[0]-a[0],u=(t-a[0])/span;
  const prev=rows[Math.max(0,i-2)],next=rows[Math.min(i+1,rows.length-1)];
  const smooth=u*u*(3-2*u),ease=k=>a[k]+(b[k]-a[k])*smooth;
  const tangent=(l,r)=>(r[1]-l[1])/(r[0]-l[0]);
  const x=ease(1)+span*u*(1-u)*((1-u)*tangent(prev,b)-u*tangent(a,next));
  return [x,ease(2),ease(3),ease(4),ease(5)];
 }
 const sections=Array.from({length:end/step+1},(_,i)=>shape(i*step));
 function section(t){
  const f=clamp(t,0,end)/step,i=Math.min(sections.length-2,Math.floor(f)),a=sections[i],b=sections[i+1];
  const lerp=k=>a[k]+(b[k]-a[k])*(f-i);
  return {x:lerp(0),w:lerp(1),gap:lerp(2),west:lerp(3),east:lerp(4)};
 }
 function point(t,side,across=.50){
  const a=section(t);
  return {x:a.x+side*(a.gap+(a.w-a.gap)*across),z:start-t,y:side>0?a.east:a.west};
 }
 function height(x,z,r=0){
  const t=start-z;
  if(t<0||t>end+r)return -Infinity;
  const a=section(t),d=x-a.x;
  if(Math.abs(d)>a.w+r)return -Infinity;
  if(Math.abs(t-bridge)>rail+r&&Math.abs(d)+r<a.gap)return -Infinity;
  return d>=0?a.east:a.west;
 }
 // Slide along the visible banks. Keep an actor already crossing the timber
 // span on the deck until their feet reach the opposite bank.
 function bank(p,r){
  const t=start-p.z;
  if(t<0)return;
  const a=section(t),d=p.x-a.x,edge=Math.max(8,r*.72);
  p.z=Math.max(p.z,start-end+edge);
  if(Math.abs(t-bridge)<rail+50&&Math.abs(d)<a.gap-1){
   p.z=start-clamp(t,bridge-rail+edge,bridge+rail-edge);return;
  }
  const inner=Math.abs(t-bridge)<=rail-edge||!a.gap?0:a.gap+Math.min(edge,a.gap*.4);
  p.x=a.x+(d<0?-1:1)*clamp(Math.abs(d),inner,a.w-edge);
 }
 const landing=point(1660,-1,.075),exit=point(6100,0);
 function install(g,spawn){
  g.blackWoods.bend=true;
  g.bounds.minZ=start-end-30;
  g.progressEnd=exit.z;g.portalPos={...exit};g.goalPos={...exit};
  // Narrow tiles are only for the map. The actual banks are continuous.
  for(let t=0;t<end;t+=80){
   const a=section(t+40),gap=Math.abs(t+40-bridge)<rail?0:a.gap;
   for(const sign of [-1,1])g.segments.push({x:a.x+sign*(gap+a.w)/2,z:start-t-40,w:a.w-gap,d:82,lantern:true,nofloor:true});
  }
  g.storyObjects.push({...landing,key:'woods.ferry',kind:'mooring',label:'Cast off the ferry',range:116,blockedText:'Silence the horn at the camp first.'});
  // Each bank has its own approach. The high trail gives a sightline on
  // the ranged lookout, the low road leads past the family ferry.
  for(const [type,t,side,u] of [['grunt',1170,-1,.4],['grunt',1420,-1,.63],['caster',1580,1,.62],['flyer',2130,1,.5],['thornboar',3560,-1,.5],['thornboar',3790,-1,.64],['grunt',3890,1,.55],['caster',5260,0,.5],['grunt',5490,-1,.45]]){
   const v=point(t,side,u),e=spawn(type,v.x,v.z,false);
   Object.assign(e,{woodsEncounter:true,riverGuard:true,sy:v.y,y:v.y,authoredStorey:true});
  }
  g.healpads.push({...point(4860,-1,.49),r:32,charge:1,_acc:0});
 }
 function guide(g){
  const p=g.p,t=start-p.z;
  if(t< -1170)return {x:p.x<0?-530:414,z:-3820,y:0,navLabel:'North shelter',journeyVia:true};
  if(t< -490)return {x:0,z:-4490,y:0,navLabel:'North shelter',journeyVia:true};
  if(t>5710)return g.portal||exit;
  const a=section(t),sign=p.x<a.x?-1:1;
  if(Math.abs(t-bridge)<=rail&&Math.abs(p.x-a.x)<a.gap){
   const crossing=point(bridge,sign);
   return {...crossing,navLabel:'Footbridge',journeyVia:true};
  }
  const ahead=t<0?60:t<520?685:Math.min(6080,t+335),b=section(ahead);
  const lane=b.gap>0?sign:0;
  return {...point(ahead,lane),navLabel:t<520?'Lantern Bend':t<4370?(sign<0?'Ferry bank':'High road'):'Bellbridge road',journeyVia:true};
 }
 const contains=(g,z)=>g.zone===0&&g.area===1&&z<=start;
 const api={contains,start,end,bridge,rail,section,point,height,bank,landing,exit,install,guide};
 root.BFLanternBend=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
