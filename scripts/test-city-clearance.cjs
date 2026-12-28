// Each footprint includes the overhang, not just the walk collision box.
// Project both shapes onto each local axis. A positive gap separates them.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const R=require('../public/3d/departures.js');
const ctx={window:{BFDepartures:R}};
vm.runInNewContext(fs.readFileSync(require.resolve('../public/3d/houses.js'),'utf8'),ctx);
vm.runInNewContext(fs.readFileSync(require.resolve('../public/3d/bellbridge.js'),'utf8'),ctx);
const {sin,cos,abs}=Math;
const extent=(o,t)=>abs(cos(t-o.yaw))*o.w/2+abs(sin(t-o.yaw))*o.d/2;
function gap(a,b){
 return Math.max(...[a.yaw,b.yaw,a.yaw+Math.PI/2,b.yaw+Math.PI/2].map(t=>
  abs((b.x-a.x)*cos(t)-(b.z-a.z)*sin(t))-extent(a,t)-extent(b,t)));
}
function plan(stage){
 const g={hubArt:{},hubNpcs:[{id:'drillmaster'}],p:{},gates:R.routes.map((z,i)=>({zi:i,open:i<=stage,done:i<stage}))};
 ctx.window.BFBellbridge.build(g,{zoneMax:stage,bellbridge:true,zoneDone:{}});
 const city=g.hubArt.city,lots=[];
 function lot(id,x,z,w,d,yaw=0){lots.push({id,x,z,w,d,yaw})}
 for(const [i,q] of city.blocks.entries()){
  const {x,z,w,d,style,yaw=0}=q,id=(q.deck?'deck':style)+i;
  // Turning an end house can strand its back corner over a stepped bank.
  for(const k of [-1,0,1])for(const t of [-1,0,1]){
   const px=x+k*w*cos(yaw)/2+t*d*sin(yaw)/2,pz=z-k*w*sin(yaw)/2+t*d*cos(yaw)/2;
   assert(city.parcels.some(r=>abs(r.x-px)<=r.w/2&&abs(r.z-pz)<=r.d/2),id+' crosses a bank');
  }
  lot(id,x,z,w+40,d+28,yaw);
  if(q.deck)continue;
  // Drawn awnings and projecting lintels extend farther than the eaves.
  const side=q.face,front=side*(d/2+20);
  lot(id,x+sin(yaw)*front,z+cos(yaw)*front,88,40,yaw);
 }
 for(const f of city.fixtures){
  const {kind:id,x,z,w,d}=f;
  if(id==='guard')lot(id,x,z,w*1.3,w*1.3);
  else if(id==='beacon')lot(id,x,z,224,224);
  else if(id==='bell')lot(id,x,z,399,399);
  else lot(id,x,z,w+40,d+28)
 }
 for(const g of R.sites.slice(0,3))for(const s of [-156,156]){
  lot('turret',g[0]+(g[0]>0?s:0),g[1]+(g[0]>0?0:s),143,143);
 }
 for(const o of city.arcades)lot('landmark',o.x,o.z,175,175);
 for(const o of g.walls.filter(o=>o.hubFixture==='stall'))lot('stall',o.x,o.z,136,84);
 for(const [x,z]of city.streetTrees)lot('tree',x,z,148,148);
 for(const o of city.houses)lot(o.id,o.x,o.z,o.w+26,o.d+26,o.yaw);
 for(const q of city.cargo)lot('crate',q.x,q.z,82,73);
 for(const q of city.plots)lot('planter',q.x,q.z,137,118);
 for(const q of g.walls.filter(o=>o.hubFixture==='gantry'))lot('crane',q.x,q.z,170,48);
 lot('wheel',-917,70,60,208);
 for(const s of [-1,1])lot('signal',463+s*161,-1802,60,144);
 for(const o of lots){
  const depth=extent(o,Math.PI*.5),width=extent(o,0);
  for(let i=0;i<=8;i++)assert(o.z-depth>ctx.window.BFBellbridge.foothill(o.x-width+width*i/4),o.id+' crosses the mountain skirt');
 }
 return lots;
}
// Leave room for two passing players between residential frontages,
// including awnings. The short jump between freight decks is intentional.
const dwelling=o=>/^(house|villa|barn)\d+$/.test(o.id);
const conflicts=new Set();
for(let stage=1;stage<=8;stage++){
 const lots=plan(stage);
 for(let i=0;i<lots.length;i++)for(let j=0;j<i;j++){
  const a=lots[i],b=lots[j],d=gap(a,b);
  if(a.id===b.id&&/\d$/.test(a.id))continue;
  const minimum=dwelling(a)&&dwelling(b)?80:7;
  if(d<minimum&&!(a.id==='wheel'&&b.id==='mill'))conflicts.add([a,b].map(o=>o.id+'('+Math.round(o.x)+','+Math.round(o.z)+')').join(' <> ')+' clearance '+Math.floor(d));
 }
}
for(const s of conflicts)console.error(s);
assert.equal(conflicts.size,0);
console.log('Bellbridge checks include '+plan(8).length+' footprints at full build and all eight opening stages.');
