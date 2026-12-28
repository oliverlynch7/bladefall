// Bevel the exposed riser between two successive treads of the same walk.
// Both the physics sampler and the render mesh consume this exact strip.
// Never span open space or connect surfaces just because their projections touch.
window.BFWalkGrades=(()=>{
 const byHigh=new WeakMap(),checked=new WeakSet();
 // Opening a gate can replace the obstacle list. Keep only surviving pairs.
 function attach(obs,ramps){
  const rows=new Map();
  for(const a of ramps){
   const z0=a.axis==='z'?Math.min(a.start,a.end):a.left,z1=a.axis==='z'?Math.max(a.start,a.end):a.right;
   for(let k=Math.floor(z0/192);k<=Math.floor(z1/192);k++){
    if(!rows.has(k))rows.set(k,[]);
    rows.get(k).push(a)
   }
  }
  Object.defineProperty(ramps,'rows',{value:rows});
  Object.defineProperty(obs,'grades',{value:ramps,configurable:true});
  checked.add(obs);return ramps
 }
 function ensure(obs){
  if(!obs||checked.has(obs))return obs?.grades;
  checked.add(obs);
  if(!obs.some(o=>byHigh.has(o)))return;
  const keep=new Set(obs),pairs=[];
  for(const hi of obs){
   const a=byHigh.get(hi);
   if(a&&keep.has(a.lo))pairs.push(a);
   else if(a)byHigh.delete(hi)
  }
  return attach(obs,pairs)
 }
 function build(g){
  const arena=g.area<0&&!g.side;
  if((!g.side&&!g.geography)||g.hub||g.trial)return;
  const ramps=[];
  for(const o of g.obstacles)byHigh.delete(o);
  let prev=null;
  for(const o of g.obstacles){
   const eligible=(!arena||o.arenaWalk)&&o.kind==='plat'&&!o.invisible&&!o.nocol&&!o.freightClimb&&!o.alarmClimb&&!o.shelfJump&&!o.shelfCatch&&(!o.bridge||o.arenaWalk)&&!o.crumbles&&!o.water&&!o.mover&&!o.cargoBracket&&(o.checkpoint||o.stairs||o.path);
   const a=prev;prev=eligible?o:null;
   if(!a||!prev||a.w!==o.w||a.d!==o.d||a.h===o.h)continue;
   const [lo,hi]=a.h<o.h?[a,o]:[o,a],rise=hi.h-lo.h;
   const dx=hi.x-lo.x,dz=hi.z-lo.z,along=Math.abs(dx)>Math.abs(dz);
   const axis=along?'x':'z',side=along?'z':'x',span=along?hi.w:hi.d,width=along?hi.d:hi.w;
   const sign=Math.sign(hi[axis]-lo[axis]),run=Math.abs(hi[axis]-lo[axis]);
   if(rise>36||run<12||run>135||rise/run>.55||run>span||Math.abs(hi[side]-lo[side])>width*.58)continue;
   const start=lo[axis]-sign*span/2,end=hi[axis]-sign*span/2;
   const left=Math.max(hi[side],lo[side])-width/2,right=Math.min(hi[side],lo[side])+width/2;
   if(right-left<46)continue;
   const ramp={lo,axis,side,sign,start,end,left,right,base:lo.h,rise,run};
   byHigh.set(hi,ramp);ramps.push(ramp)
  }
  attach(g.obstacles,ramps)
 }
 // A short approach margin permits a grounded character to walk onto a slope.
 function height(o,x,z){
  const a=byHigh.get(o);if(!a)return o.h;
  const side=a.side==='z'?z:x;
  if(side<a.left||side>a.right)return o.h;
  const travel=a.sign*((a.axis==='x'?x:z)-a.start);
  return travel>=a.run?o.h:a.base+a.rise*Math.max(0,travel/a.run)
 }
 function sample(g,x,z,foot){
  const ramps=g.obstacles?.grades?.rows.get(Math.floor(z/192));if(!ramps)return -Infinity;
  let h=-Infinity;
  for(const a of ramps){
   const side=a.side==='z'?z:x;if(side<a.left||side>a.right)continue;
   const t=a.sign*((a.axis==='x'?x:z)-a.start);
   if(t<0||t>a.run)continue;
   const y=a.base+a.rise*t/a.run;
   if(y<=foot+5)h=Math.max(h,y);
  }
  return h
 }
 return {build,ensure,top:height,sample}
})();
