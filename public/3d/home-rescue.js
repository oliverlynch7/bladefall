// First journey only. Replays and established heroes keep the ordinary Homefields start.
window.BFHomeRescue=(()=>{
 const path=[[-950,808,118],[-790,816,82],[-528,840,38],[-260,770,0],[-95,612,0],[0,350,0]];
 function install(g,spawn){
  const father=g.storyNpcs.find(n=>n.id==='thomas');
  const escaped=!!g.storyState.flags['home.escaped'];
  const r=g.rescue={father,freed:escaped,escaped,step:0,guards:[],elapsed:0};
  // The croft pad sits above the road. High side walls stop a normal jump bypass.
  for(const z of [696,904])g.walls.push({x:-1141,z,w:354,d:15,h:388,invisible:true,cameraSolid:false});
  g.walls.push({x:-1314,z:800,w:14,d:221,h:388,invisible:true,cameraSolid:false});
  if(escaped){
   const safe={x:-89,y:0,z:575};
   Object.assign(g.p,safe,{yaw:Math.PI});g.camYaw=Math.PI;g.cam={...safe};g.lastSafe={...safe};g.startPos={...safe};
   return;
  }
  Object.assign(g.p,{x:-1235,z:800,yaw:Math.PI/2});g.camYaw=Math.PI/2;
  for(const a of [g.cam,g.startPos,g.lastSafe])Object.assign(a,{x:g.p.x,z:800,y:136});
  Object.assign(father,{x:-1049,z:826,y:136,task:true});
  g.walls.push({x:-995,z:800,w:18,d:216,h:390,invisible:true,cameraSolid:false,rescueBeam:true});
  for(const [x,z] of [[-82,551],[45,414]]){
   const e=spawn('grunt',x,z,false);
   if(!e)continue;
   Object.assign(e,{home:{x,z,hw:285,hd:260},dropT:.34,active:false,rescueGuard:true});
   r.guards.push(e);
  }
 }
 function live(r){return r.guards.filter(e=>!e.dead&&e.hp>0)}
 function goal(r){
  if(!r.freed)return 'Lift the fallen beam to free Thomas';
  if(r.step<4)return 'Escape the fire with your father';
  const left=live(r).length;
  return left?'Defend the neighbors · '+left+' left':'Follow Thomas to the village beds';
 }
 function target(r){
  if(!r.freed)return r.father;
  if(r.step>=4&&live(r).length)return live(r)[0];
  const [x,z,y]=path[Math.min(r.step,path.length-1)];return {x,z,y};
 }
 function interact(g,refresh){
  const r=g.rescue,n=r.father;
  if(r.freed||Math.hypot(g.p.x-n.x,g.p.z-n.z)>109)return null;
  return {x:n.x,z:n.z,y:n.y+85,label:'Lift the beam · Free Thomas',act(){
   if(r.freed||g.rescue!==r)return;
   r.freed=true;g.walls=g.walls.filter(w=>!w.rescueBeam);refresh();
  }};
 }
 function tick(g,dt,refresh,save){
  const r=g.rescue;if(!r||r.escaped||!r.freed)return;
  r.elapsed+=dt;
  const n=r.father,p=g.p,prev=r.step,remaining=live(r);
  n.walking=false;
  // Thomas guides the descent and waits by the bend until the attackers fall.
  if(r.elapsed>.46&&r.step<path.length&&!(r.step===5&&remaining.length)&&(g.bakery?.open||p.x>=n.x||Math.hypot(p.x-n.x,p.z-n.z)<400)){
   const [x,z,y]=path[r.step],dx=x-n.x,dz=z-n.z,d=Math.hypot(dx,dz),f=Math.min(1,dt*186/Math.max(1,d));
   n.walking=true;n._yaw=Math.atan2(dx,dz);
   n.x+=dx*f;n.z+=dz*f;n.y+=(y-n.y)*f;
   if(f===1)r.step++;
  }
  if(!n.walking)delete n._yaw;
  if(r.step===path.length&&!remaining.length&&p.x>-375&&p.z<710){
   r.escaped=true;g.storyState.flags['home.escaped']=true;
   g.storyState.revision++;save();refresh();
  }else if(prev!==r.step||r.last!==remaining.length){r.last=remaining.length;refresh()}
 }
 return {install,goal,interact,target,tick};
})();
