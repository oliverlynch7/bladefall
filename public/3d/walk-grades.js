// Joined campaign treads and landings use the same surface for drawing and physics.
// Side walks and arena stairs retain their authored single-axis connections.
window.BFWalkGrades=(()=>{
 const byHigh=new WeakMap(),roadWorld=new WeakMap(),checked=new WeakSet();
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
  const member=obs.find(o=>roadWorld.has(o));
  if(member){const g=roadWorld.get(member);if(g.obstacles===obs)return build(g)}
  if(!obs.some(o=>byHigh.has(o)))return;
  const keep=new Set(obs),pairs=[];
  for(const hi of obs){
   const a=byHigh.get(hi);
   if(a&&keep.has(a.lo))pairs.push(a);
   else if(a)byHigh.delete(hi)
  }
  return attach(obs,pairs)
 }
 // Main roads are overlapping decks. At a bend either face of a deck can
 // be approached, including across a room landing from a different generator.
 // Continue its top down over the lower deck, never beyond its footprint.
 // The run for the largest supported step must fit on the approach deck.
 // A steeper connecting face keeps the apron off the next lower storey.
 const stepLimit=50;
 function road(o){
  // Snowbound rooms have tapered ends built from thin adjacent slices.
  // They are part of the landing, even when narrower than a normal road.
  // The siding has its own rail art. Grade the apron but leave the separate moving machinery alone.
  if(o.shiftApron)return true;
  // Both library landings include narrow slices at the foot of the grade.
  const landing=o.roomPlan!=null&&(o.mountainPath||o.district==='Library door'||o.district==='Keeper desk'||o.district==='Bell post'||o.district==='Gate court');
  return o.kind==='plat'&&(o.checkpoint||o.stairs||o.path)&&(landing||o.w>=82&&o.d>=82)&&
   !(o.nocol||o.invisible||o.jumpOnly||o.bridge||o.moving||o.mover||o.phase||o.crumbles||o.water||o.interior||
     o.freightClimb||o.alarmClimb||o.shelfJump||o.shelfCatch||o.cargoBracket||o.canyonCliff||
     o.roofShard||o.campRidge||o.corniceRidge||o.tideRock||o.tideThreshold||o.thunderCatch||
     o.bethBeam||o.returnSupplyLedge||o.iceServiceLedge||o.gateLanding||o.courtCatch||
     o.liftDock||o.castleBridge||o.castleCatch||o.vaultRack||o.roomProp||o.autoCol);
 }
 function bounds(o){
  return {x0:o.x-o.w/2,x1:o.x+o.w/2,z0:o.z-o.d/2,z1:o.z+o.d/2,h:o.h||0,o}
 }
 function intersection(a,b){
  const x0=Math.max(a.x0,b.x0),x1=Math.min(a.x1,b.x1);
  if(x1-x0<.001)return;
  const z0=Math.max(a.z0,b.z0),z1=Math.min(a.z1,b.z1);
  if(z1-z0>=.001)return {x0,x1,z0,z1}
 }
 // Partition once when the room loads. Overlapping treads must not emit
 // coplanar faces or blend the same patch twice.
 function outside(a,b){
  const q=intersection(a,b);
  if(!q)return [a];
  const out=[];
  if(a.x0<q.x0)out.push({...a,x1:q.x0});
  if(a.x1>q.x1)out.push({...a,x0:q.x1});
  if(a.z0<q.z0)out.push({...q,z0:a.z0,z1:q.z0});
  if(a.z1>q.z1)out.push({...q,z0:q.z1,z1:a.z1});
  return out
 }
 function surface(b,x,z){
  return b.h-b.pitch*Math.max(0,b.x0-x,x-b.x1,b.z0-z,z-b.z1)
 }
 function under(a,x,z){
  if(x<a.minX||x>a.maxX||z<a.left||z>a.right)return false;
  for(const q of a.pieces)if(x>=q.x0&&x<=q.x1&&z>=q.z0&&z<=q.z1)return true;
  return false
 }
 // The four sloping faces meet along the 45-degree corner bisectors.
 // Cut each face to the same rectangles used by the collision sampler.
 function faces(a){
  const b=a.box,polys=[];
  const planes=[([x])=>b.x0-x,([x])=>x-b.x1,([,z])=>b.z0-z,([,z])=>z-b.z1];
  for(const q of a.pieces){
   const corners=[[q.x0,q.z0],[q.x1,q.z0],[q.x1,q.z1],[q.x0,q.z1]];
   for(const f of planes){
    let poly=corners;
    for(const other of planes){
     if(other===f||!poly.length)continue;
     const next=[];
     let from=poly.at(-1),u=f(from)-other(from);
     for(const to of poly){
      const v=f(to)-other(to);
      if(u*v<0){const t=u/(u-v);next.push([from[0]+(to[0]-from[0])*t,from[1]+(to[1]-from[1])*t])}
      if(v>=0)next.push(to);
      from=to;u=v
     }
     poly=next
    }
    if(poly.length>2)polys.push(poly.map(([x,z])=>[x,surface(b,x,z),z]))
   }
  }
  return polys
 }
 function roads(g,eligible,defaultPitch,ice=false){
  // In the officers' cavern and the forge, short treads end at the same
  // corner. Finish the sloping face over solid ground, never over a void.
  const defaultJoin=ice?96:stepLimit;
  const obs=g.obstacles,ramps=[],decks=obs.filter(eligible).map(bounds);
  const supports=decks.concat((g.segments||[]).filter(o=>!o.isle&&!o.water&&!o.mover&&!o.nofloor&&!o.jumpOnly).map(bounds));
  const seen=new Map();
  for(const b of decks){
   // At the chain walk, Tide pier and lookout the supporting deck
   // changes halfway up the slope. Finish the face on overlapping
   // supports without raising the player's step or spanning empty space.
   const coast=g.expedition?.i===10&&g.shore&&
    (b.o.shoreTimber&&b.h<=130||b.o.district==='Occupied lookout');
   // On the west return a second support starts under the sloping face.
   // End the steeper patrol and library joins before the next floor boundary.
   // These are maximum support differences, never player step allowances.
   const seam=b.o.courtJoin;
   const service=b.o.libraryService;
   // The bell platform overlaps a lower tread by 60 units. Finish its
   // grade inside the existing apron, before the first broken stone.
   const bell=g.expedition?.i===14&&b.o.district==='Bell post';
   // The rampart descends onto two overlapping levels of the wagon road.
   const join=b.o.rampartFoot?100:bell?90:service?80:seam==='garden'?85:seam==='patrol'||b.o.chainReturn||coast?75:defaultJoin;
   // The short drop beside the vestibule must finish on the first service landing.
   const pitch=b.o.rampartFoot?0.4:bell||service||b.o.geography==='vestibule-floor'?0.5:seam==='patrol'?0.65:b.o.district==='Library door'?0.56:defaultPitch;
   const reach=join/pitch;
   b.pitch=pitch;if(ice)b.ice=true;
   const key=[b.x0,b.x1,b.z0,b.z1,b.h].join('/');
   if(seen.has(key)){
    const a=seen.get(key);
    if(a)byHigh.set(b.o,a);
    continue
   }
   const blocked=[b],lower=[];
   for(const s of supports){
    const rise=b.h-s.h;
    if(s===b||rise>join||rise< -join)continue;
    // Only the lowest part of a ramp meets the lake. Leave the passage
    // beneath the high shelf and the two cliff faces untouched.
    if(ice&&s.h===0&&rise>60)continue;
    if(rise<=0){
     if(s.x0<b.x1+reach&&s.x1>b.x0-reach&&s.z0<b.z1+reach&&s.z1>b.z0-reach)blocked.push(s);
     continue
    }
    const dx=Math.min(b.x1,s.x1)-Math.max(b.x0,s.x0),dz=Math.min(b.z1,s.z1)-Math.max(b.z0,s.z0);
    if(dx<0||dz<0||Math.max(dx,dz)<46)continue;
    lower.push(s)
   }
   const pieces=[];
   for(const s of lower.sort((a,b)=>b.h-a.h)){
    const d=(b.h-s.h)/pitch;
    const region=intersection(s,{x0:b.x0-d,x1:b.x1+d,z0:b.z0-d,z1:b.z1+d});
    if(!region)continue;
    let add=[region];
    for(const cut of blocked){
     add=add.flatMap(r=>outside(r,cut));
     if(!add.length)break
    }
    pieces.push(...add);blocked.push(s)
   }
   if(!pieces.length){seen.set(key,null);continue}
   const a={box:b,hi:b.o,lo:lower[0].o,pieces,axis:'rim',minX:Math.min(...pieces.map(q=>q.x0)),maxX:Math.max(...pieces.map(q=>q.x1)),left:Math.min(...pieces.map(q=>q.z0)),right:Math.max(...pieces.map(q=>q.z1))};
   seen.set(key,a);byHigh.set(b.o,a);ramps.push(a)
  }
  return ramps
 }
 function build(g){
  const arena=g.area<0&&!g.side;
  if((!g.side&&!g.geography)||g.hub||g.trial)return;
  const ramps=[];
  for(const o of g.obstacles)byHigh.delete(o);
  // The Crossing has two high landings and diagonal approaches over a
  // lower trail. Only the fixed walkways join. Skip the jumping stones,
  // counterweight, temporary planks, supports and breakable cover.
  const ice=arena&&!!g.frostOfficers;
  const crossing=arena&&g.marksmanArena;
  const forge=arena&&!!g.colossusArena,marble=arena&&!!g.marbleArena;
  const joined=ice||crossing||forge||marble||(g.expedition&&g.area>=0&&!g.side&&g.expedition.i<15);
  // The lookout landing includes 71-unit slices. Include these and
  // only the low part of Tide pier that crosses the walking beach.
  const shore=g.expedition?.i===10&&g.shore&&!arena&&!g.side;
  const deck=(ice||crossing||forge||marble)?o=>o.kind==='plat'&&o.arenaWalk:
   shore?o=>road(o)||o.kind==='plat'&&(o.roomPlan!=null||o.roadDeck&&o.h<=85):road;
  if(joined){
   for(const o of g.obstacles)if(deck(o))roadWorld.set(o,g);
   // The steepest switchback rises 14 in a run of 34. Meet each
   // tread within that run instead of extending across the lower trail.
   ramps.push(...roads(g,deck,ice ? .85 : (crossing||forge||marble) ? .5 : .36,ice||forge||marble));
   if(ice)g.frostOfficers.rampHeight=(x,z)=>sample(g,x,z,Infinity);
  }
  // Keep the original straight strips on the narrow watch, orchard and
  // granary stairs as well as areas outside the main network.
  let prev=null;
  for(const o of g.obstacles){
   const eligible=(!joined||o.stairs||o.granaryStair||o.orchardStair)&&!o.jumpOnly&&(!arena||o.arenaWalk)&&o.kind==='plat'&&!o.invisible&&!o.nocol&&!o.freightClimb&&!o.alarmClimb&&!o.shelfJump&&!o.shelfCatch&&(!o.bridge||o.arenaWalk)&&!o.crumbles&&!o.water&&!o.mover&&!o.cargoBracket&&(o.checkpoint||o.stairs||o.path);
   const a=prev;prev=eligible?o:null;
   if(!a||!prev||(joined&&road(a)&&road(o))||a.w!==o.w||a.d!==o.d||a.h===o.h)continue;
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
  return attach(g.obstacles,ramps)
 }
 // A short approach margin permits a grounded character to walk onto a slope.
 function height(o,x,z){
  if(o.stairSpan)return window.BFLongAscent.surface(o.stairSpan,x,z);
  if(o.deckProfile){
   const line=o.deckProfile,at=o.across?x:z;
   for(let i=1;i<line.length;i++){
    const [a,h0]=line[i-1],[b,h1]=line[i];
    if(at>=b)return h0+(h1-h0)*Math.max(0,(at-a)/(b-a));
   }
   return line[line.length-1][1];
  }
  if(o.deckPitch){
   const extent=(o.across?o.w:o.d)/2;
   const at=o.across?x-o.x:z-o.z;
   return o.h+o.deckPitch*Math.max(-extent,Math.min(extent,at));
  }
  const a=byHigh.get(o);if(!a)return o.h;
  // In the footprint margin the capsule touches the sloping side before
  // the center reaches the slab. Do not pull it straight up to the flat top.
  if(a.box)return a.box.ice||under(a,x,z)?surface(a.box,x,z):o.h;
  const side=a.side==='z'?z:x;
  if(side<a.left||side>a.right)return o.h;
  const travel=a.sign*((a.axis==='x'?x:z)-a.start);
  return travel>=a.run?o.h:a.base+a.rise*Math.max(0,travel/a.run)
 }
 function sample(g,x,z,foot){
  const ramps=g.obstacles?.grades?.rows.get(Math.floor(z/192));if(!ramps)return -Infinity;
  let h=-Infinity;
  for(const a of ramps){
   if(a.box){
    if(under(a,x,z)){const y=surface(a.box,x,z);if(y<=foot+5)h=Math.max(h,y)}
    continue;
   }
   const side=a.side==='z'?z:x;if(side<a.left||side>a.right)continue;
   const t=a.sign*((a.axis==='x'?x:z)-a.start);
   if(t<0||t>a.run)continue;
   const y=a.base+a.rise*t/a.run;
   if(y<=foot+5)h=Math.max(h,y);
  }
  return h
 }
 return {build,ensure,top:height,sample,faces}
})();
