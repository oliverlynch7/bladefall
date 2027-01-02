/* Shared, allocation-free camera slab tests. Floors beneath the player stay solid. */
(()=>{'use strict';
function entry(ax,ay,az,bx,by,bz,minX,maxX,minY,maxY,minZ,maxZ,near,far,epsilon){
 let d=bx-ax;if(Math.abs(d)<epsilon){if(ax<minX||ax>maxX)return Infinity;}else{const a=(minX-ax)/d,b=(maxX-ax)/d;near=Math.max(near,Math.min(a,b));far=Math.min(far,Math.max(a,b));if(near>far)return Infinity;}
 d=by-ay;if(Math.abs(d)<epsilon){if(ay<minY||ay>maxY)return Infinity;}else{const a=(minY-ay)/d,b=(maxY-ay)/d;near=Math.max(near,Math.min(a,b));far=Math.min(far,Math.max(a,b));if(near>far)return Infinity;}
 d=bz-az;if(Math.abs(d)<epsilon){if(az<minZ||az>maxZ)return Infinity;}else{const a=(minZ-az)/d,b=(maxZ-az)/d;near=Math.max(near,Math.min(a,b));far=Math.min(far,Math.max(a,b));if(near>far)return Infinity;}
 return near<=far?near:Infinity;
}
function blocks(world,o,bottom,top,mode,pad=4){
 const p=world?.p,e=world?.eye||world?.cam;if(!p||!e||mode==='fps'||!Number.isFinite(top)||top<=(p.y||0)+12)return false;
 const width=o.w||10,depth=o.d||width,minX=o.x-width/2-pad,maxX=o.x+width/2+pad,minZ=o.z-depth/2-pad,maxZ=o.z+depth/2+pad;
 if(Math.max(e.x,p.x)<minX||Math.min(e.x,p.x)>maxX||Math.max(e.z,p.z)<minZ||Math.min(e.z,p.z)>maxZ)return false;
 return entry(e.x,e.y??60,e.z,p.x,(p.y||0)+30,p.z,minX,maxX,bottom,top,minZ,maxZ,.02,.97,.0001)!==Infinity;
}
function constrain(world,target,desired,overhead=false){
 let nearest=1;const pad=7,ax=target.x,ay=target.y,az=target.z,bx=desired.x,by=desired.y,bz=desired.z;
 const rayMinX=Math.min(ax,bx),rayMaxX=Math.max(ax,bx),rayMinZ=Math.min(az,bz),rayMaxZ=Math.max(az,bz);
 const groups=[world.walls,world.obstacles,world.doors,world.cameraSolids];
 for(let group=0;group<groups.length;group++)for(const o of groups[group]||[]){
  if(group===2&&o.open||o.cameraSolid===false||o.disabled||!(o.w>0)||!(o.d>0))continue;
  // A high door frame that cuts away with its awning should not pull
  // the overhead camera inside. Shoulder and physical sweeps stay solid.
  if(overhead&&o.overheadCutaway)continue;
  // Snowbound already cuts away these overhangs when walking below.
  // A hidden slab must not shorten the boom at the winch or cave.
  if(overhead&&world.frostOfficers&&o.arenaWalk&&o.y0>ay+7&&window.BFFrostOfficers.underBridge(world.p))continue;
  if(overhead&&(o.roofShard||o.overCave)&&world.p?.y<o.h-50)continue;
  const bottom=o.y0||0,top=o.h??96;if(top<=ay-24)continue;
  const minX=o.x-o.w/2-pad,maxX=o.x+o.w/2+pad,minY=bottom-pad,maxY=top+pad,minZ=o.z-o.d/2-pad,maxZ=o.z+o.d/2+pad;
  if(rayMaxX<minX||rayMinX>maxX||rayMaxZ<minZ||rayMinZ>maxZ)continue;
  // Starting inside a collider must not pin the camera to the character.
  if(ax>=minX&&ax<=maxX&&ay>=minY&&ay<=maxY&&az>=minZ&&az<=maxZ)continue;
  const hit=entry(ax,ay,az,bx,by,bz,minX,maxX,minY,maxY,minZ,maxZ,0,nearest,1e-6);
  if(hit!==Infinity)nearest=Math.min(nearest,Math.max(0,hit-.015));
 }
 return {x:ax+(bx-ax)*nearest,y:ay+(by-ay)*nearest,z:az+(bz-az)*nearest,fraction:nearest};
}
// A low obstacle immediately behind an overhead hero can retract the normal
// diagonal boom into their head. Try steeper rays at the same height before
// accepting that close-up. Each candidate still passes the identical wall,
// door and ceiling test; this never makes geometry or actors see-through.
function confinedOverview(world,target,desired){
 const normal=constrain(world,target,desired),minRise=76;
 if(normal.y-target.y>=minRise)return {...normal,steep:false};
 let best=normal,steep=false,ray=desired;
 for(const amount of [.75,.5,.25,0]){
  const candidate={x:target.x+(desired.x-target.x)*amount,y:desired.y,z:target.z+(desired.z-target.z)*amount};
  const safe=constrain(world,target,candidate);
  if(safe.y>best.y+1){best=safe;steep=true;ray=candidate;}
  if(safe.y-target.y>=minRise)break;
 }
 // Return the desired ray separately: callers may ease its safe fraction but
 // must not apply a previous ray's fraction to a newly steeper view.
 return {...best,steep,ray,look:{x:best.x,y:target.y-8,z:Math.min(target.z-4,best.z-4)}};
}
function smooth(t){t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);}

// For the ordinary north-up follow view, swing on an arc with a constant
// radius. Begin lifting at the sides of a blocker, before the centre ray hits.
// A roof or a deliberately short interior view still needs a confined boom.
function overview(world,target,desired,last,dt=0){
 const dx=desired.x-target.x,dz=desired.z-target.z,dy=desired.y-target.y;
 if(world.cameraSolids?.length||world.escape||world.endless||world.sparringRoom||world.colossusArena||dz<150||dy<80)
  return confinedOverview(world,target,desired);
 const radius=Math.hypot(dx,dy,dz),base=Math.atan2(dy,dz);
 // Preview only the side we are walking into. A parallel wall beside the
 // hero must not pull the view up as its near corner goes past.
 const heading=last?.mode==='far'&&dt>0&&Number.isFinite(last.x)
  ?(target.x-last.x)/dt:0;
 let want=0,minimum=0;
 for(const group of [world.walls,world.obstacles,world.doors]){
  for(const o of group||[]){
   if((group===world.doors&&o.open)||o.disabled||o.cameraSolid===false||!(o.w>0&&o.d>0))continue;
   const top=(o.h??96)-target.y;
   if(top<=-24)continue;
   // When looking back up a flight, the next planks are above the hero
   // but connected to their feet. Lift over them like a continuous slope.
   if((o.y0||0)>target.y+7&&(!o.deckProfile||target.y<window.BFWalkGrades.top(o,target.x,target.z)))continue;
   const front=o.z-o.d*.5-7-target.z;
   if(front>dz+110||front<=-o.d-14)continue;
   const side=Math.abs(o.x-target.x)-o.w*.5-7;
   const clearance=Math.max(0,front);
   // Account for lateral follow lag at the wall, not at the camera.
   const direction=Math.sign(o.x-target.x);
   const gap=side-Math.max(0,dx*direction)*Math.min(1,(front+o.d+14)/dz);
   const preview=Math.min(130,Math.max(0,direction*heading*.54,-direction*dx*3));
   if(gap>preview)continue;
   const rise=top+12;
   if(rise<=0||rise*dz<=clearance*dy)continue;
   const angle=Math.atan2(rise,clearance)-base;
   const lead=gap<=0?1:smooth((preview-gap)/Math.max(1,preview*.78));
   // Approach tall walls before their near face reaches the lens.
   const weight=lead*smooth(1+front/Math.min(72,o.d+14))*smooth((dz+110-front)/85);
   want=Math.max(want,angle*weight);
   if(front>=0&&front<=dz&&gap<=0)minimum=Math.max(minimum,angle);
  }
 }
 const prev=last?.mode==='far'?last.lift:null;
 // Critically damped return: both position and speed ease out of a corner.
 let lift=want,speed=0;
 if(prev!=null){
  const up=want>prev,rate=up?36:10,decay=Math.exp(-rate*dt);
  const v=up?Math.max(0,last.speed||0):Math.min(0,last.speed||0);
  const step=(v+rate*(prev-want))*dt;
  lift=want+(prev-want+step)*decay;
  speed=(v-rate*step)*decay;
  if(lift<minimum){lift=minimum;speed=0;}
  else if(up?lift>want:lift<want){lift=want;speed=0;}
 }
 if(lift<.0005)return {...constrain(world,target,desired,true),steep:false,lift:0,speed};
 const reach=Math.max(0,Math.tan(Math.PI/2-base-lift));
 const y=radius/Math.hypot(1,reach,reach*dx/dz),scale=y*reach/dz;
 const ray={x:target.x+dx*scale,y:target.y+y,z:target.z+dz*scale};
 // The final solid sweep remains authoritative for overhangs and moving objects.
 const safe=constrain(world,target,ray,true);
 return {...safe,steep:true,lift,speed,ray,look:{x:safe.x,y:desired.y-270,z:target.z-4+(dz-330)*scale}};
}

// The gate frames and cover in the trials are native boxes. Match the
// sightline cut on the stone without hiding posts on the other side of a room.
function foregroundAlpha(p,o){
 const dz=o.z-p.z,depth=(o.d||o.w)*.5;
 const gap=Math.max(0,dz-depth),side=Math.max(0,Math.abs(o.x-p.x)-o.w*.5);
 const rise=(o.h??96)-(p.y||0);
 const cut=smooth((dz+depth-2)/14)*smooth((rise-6)/20)
          *smooth((66-side)/42)*smooth((rise*1.32+26-gap)/66);
 return 1-.90*cut;
}
window.BFCameraOcclusion={blocks,constrain,overview,foregroundAlpha};})();
