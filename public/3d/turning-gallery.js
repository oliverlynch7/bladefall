/* The south observatory. Moving stones are the floors sampled by physics.
   They rotate in open air above the reading room, outside the inner walls. */
(function(root){
'use strict';
const Z=1520,H=216,Q=Math.PI/2;
const clamp=t=>Math.max(0,Math.min(1,t));
const count=g=>g.storyState?.items?.['sl.dial']||0;
const inside=(p,b)=>Math.abs(p.y-b.h)<3&&Math.abs(p.x-b.x)<=b.w*.5+5&&Math.abs(p.z-b.z)<=b.d*.5+5;
const pos=(r,a)=>({x:r*Math.cos(a),z:Z-r*Math.sin(a)});
function install(g){
 const f=g.storyState?.flags||{},n=count(g);
 const k=g.library.dial={t:0,angle:n*Q,from:n*Q,n,age:0,stones:[],wings:[],seen:new Set()};
 function floor(x,z,h,w,d,group='paving'){
  const o={kind:'plat',x,z,h,w,d,slab:19,y0:h-19,invisible:true,dial:group};
  g.obstacles.push(o);k.stones.push(o);return o;
 }
 function add(key,label,x,z,y=H){
  g.storyObjects.push({key,label,x,z,y,kind:'observatory',range:95});
 }
 // Abutting sloped sections share one height line per flight. DeckProfile
 // runs from positive to negative Z, including on the library side.
 function flight(x0,x1,z0,z1,y0,y1,w,n,group){
  const profile=[[z0,y0],[z1,y1]],d=(z0-z1)/n;
  for(let i=0;i<n;i++){
   const a=y0+(y1-y0)*i/n,b=y0+(y1-y0)*(i+1)/n;
   const o=floor(x0+(x1-x0)*(i+.5)/n,z0-(i+.5)*d,Math.max(a,b),w,d,group);
   o.deckProfile=profile;
   o.y0=Math.min(a,b)-14;
  }
 }
 g.bounds.maxZ=Math.max(g.bounds.maxZ,2670);
 floor(0,2460,120,597,347,'stair');
 flight(0,0,2286.5,1873.5,120,H,237,9,'stair');
 flight(0,0,905,553,H,120,231,9,'stair');
 floor(0,970,H,240,130);
 floor(0,1743,H,216,261);
 // A fixed core inside the turning drum is the only stationary walk.
 floor(0,Z,H,322,322,'core');
 for(const side of [-1,1]){
  for(let i=0;i<6;i++){
   const r=side*(186+i*64),q=pos(r,k.angle);
   const b=floor(q.x,q.z,H,96,96,'wing');b.r=r;k.wings.push(b);
  }
  floor(side*666,Z,H,253,308,'moon');
  // Two moon staircases meet behind the open chart under the south walk.
  // Centre the upper end on the recall pedestal. Leave a shoulder
  // of paving on the inside of the bend in both travel directions.
  flight(side*447,side*655,2088.5,1674,56,H,179,10,'study');
  floor(side*286,2186,56,475,195,'study');
  add(side<0?'sl.call.west':'sl.call.east','Recall the moon gallery',side*647,Z);
 }
 floor(0,2186,56,311,280,'study');
 add('sl.atlas','Read the hidden atlas',0,2206,56);
 add('sl.rotate','Turn the gallery toward the sun',0,Z);
 add('sl.call.north','Recall the sun gallery',0,928);
 k.entrance=k.stones.filter(o=>o.dial==='stair'&&o.z>Z);
 // A missed jump is caught below and returned to the near bank.
 floor(0,Z,12,1770,1480,'net');
 g._obsDirty=true;
 if(!f['sl.access']&&!f['sl.ready']&&!n){
  g.startPos={x:0,z:2531,y:120};
  Object.assign(g.p,g.startPos,{vx:0,vy:0,vz:0,onGround:true});
  g.camYaw=Math.PI;g.lastSafe={...g.startPos};
 }
}
function show(g,o){
 if(o.kind!=='observatory')return true;
 const k=g.library?.dial;
 if(!k||k.t>0)return false;
 if(o.key==='sl.atlas')return !g.storyState.flags['sl.atlas'];
 if(o.key==='sl.rotate'){
  o.label=k.n%2?'Turn to the two moons · hidden study':'Turn to the sun · Sky Library';return true;
 }
 return o.key==='sl.call.north'?!(k.n%2):!!(k.n%2);
}
function hint(g,key,msg){
 const s=g._siege,k=g.library.dial;
 if(!s||k.seen.has(key))return;k.seen.add(key);
 s.cue={who:'Ione · Royal astronomer',msg,until:s.age+5.1};
}
function tick(g,dt){
 const k=g.library?.dial;
 if(!k)return;
 const p=g.p,n=count(g);
 k.age+=dt;
 // The study has a low ceiling. Fade the upper walk and keep an invisible
 // ceiling from forcing the shoulder camera into the book. Footing stays solid.
 const alpha=p.y<106&&p.z>1900?clamp((Math.abs(p.x)-230)/185):1;
 if(alpha!==k.entranceAlpha){
  k.entranceAlpha=alpha;
  for(const o of k.entrance)o.cameraSolid=alpha===1;
 }
 if(n!==k.n){
  k.from=k.angle;k.n=n;k.t=1.95;
  hint(g,'turn'+n,n%2?'When the bridge stops, cross toward the sun door.':'Both moons lead to my study beneath the stairs.');
 }
 if(k.t>0){
  k.t=Math.max(0,k.t-dt);
  const u=1-k.t/1.95,a=k.from+(n*Q-k.from)*u*u*(3-2*u);
  const carry=p.onGround&&Math.abs(p.y-H)<3&&
   (Math.hypot(p.x,p.z-Z)<147||k.wings.some(b=>inside(p,b)));
  if(carry){
   const x=p.x,z=p.z-Z,c=Math.cos(a-k.angle),s=Math.sin(a-k.angle);
   p.x=x*c+z*s;p.z=Z-x*s+z*c;
  }
  for(const b of k.wings)Object.assign(b,pos(b.r,a));
  k.angle=a;g._obsDirty=true;
 }
 if(p.z>703&&p.onGround&&p.y<20){
  const q=p.z<1060?{x:0,z:960,y:H}:{x:0,z:1580,y:H};
  Object.assign(p,q,{vy:0,vx:0,vz:0});Object.assign(g.cam,q);
  hint(g,'caught','The net caught you. Check the bridge before crossing.');
 }
 if(p.z>1600&&p.z<2110&&p.y>125)hint(g,'entry','The moons lead down to my study. Turn the dial to reach the sun door.');
 if(g.storyState.flags['sl.atlas']&&p.z>1900)hint(g,'atlas','The giant bears its crown on a broken seal. Climb from the left hand, or turn its hammer back.');
}
function guide(g){
 const k=g.library?.dial,p=g.p;
 if(!k||p.z<650||k.t)return null;
 const target=(x,z,y,label)=>({x,z,y,navLabel:label,journeyVia:true});
 if((p.y<=85&&p.z>1940)||(Math.abs(p.x)>383&&p.z>1630)){
  const side=p.x<0?-1:1;
  if(Math.abs(p.x)<399)return target(side*448,2150,56,'Moon stairs');
  return target(side*680,1540,H,'Moon balcony');
 }
 const obj=key=>g.storyObjects.find(o=>o.key===key);
 if(p.z<=1040)return target(0,510,120,'Sky Library');
 // Line up on the balcony before crossing. A diagonal from the
 // stairs clips the edge of the narrow span and drops onto the net.
 if(Math.abs(p.x)>=521){
  if(k.n%2)return obj(p.x<0?'sl.call.west':'sl.call.east');
  if(Math.abs(p.z-Z)>24)return target(Math.sign(p.x)*647,Z,H,'Moon bridge');
 }
 if(Math.abs(p.x)>148||p.z>1790)return target(0,Z,H,'The astronomer’s dial');
 if(!(k.n%2))return obj('sl.rotate');
 return target(0,936,H,'Cross beneath the sun');
}
const api={install,show,tick,guide,pos,H,Z};
root.BFGallery=api;
if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
