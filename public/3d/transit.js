// A journey is temporary presentation. Only the normal campaign entry
// commits a save. The rider remains at the station if the trip is canceled.
(function(root){
 'use strict';
 const routes={
  0:{title:'Harvest Road',action:'Walk to Briar Town',time:4.6,steps:['Bellbridge','The south gate','Briar Town']},
  1:{title:'Windward Road',action:'Take the west road',time:4.9,steps:['Bellbridge','Windward Gate','Hollow Canyon']},
  2:{title:'Shield Causeway',action:'Cross the causeway',time:4.8,steps:['Bellbridge','The shield towers','Ruined Keep']},
  3:{title:'The high lift',action:'Board lift',time:6.2,steps:['Bellbridge · North tower','Above the cloud line','Frostfell · Snowbound Peaks']},
  4:{title:'The Emberdeep line',action:'Board freight train',time:7.8,steps:['Bellbridge · Freight siding','Under the mountain','Emberdeep · Iron Halls'],home:{title:'The return train',time:2.8,steps:['The wheat valley','North viaduct','Bellbridge · Freight siding']}},
  5:{title:'The Grey Petrel',action:'Board the Grey Petrel',time:7,steps:['Tidewatch · Breakwater','Beyond the lighthouse','Storm Coast · Shipwreck Shore']},
  6:{title:'The Gilded Kite',action:'Board the Gilded Kite',time:7.4,steps:['Tidewatch · East berth','The sapphire strait','Sunspire · Palace harbor']},
  7:{title:'The last muster',action:'March with the column',time:8.2,steps:['Watchtower · Roll call','The shattered highway','Castle Duskmoor · Outer wall']}
 };
 // Return along the same crossing, in the opposite direction. Emberdeep
 // already has its own shorter section of track on the near side of the tunnel.
 for(const [id,title,via,land] of [
  [0,'The gates are open','The south gate','Bellbridge'],
  [1,'The smith returns','Windward Gate','Bellbridge'],
  [2,'The road home','Shield Causeway','Bellbridge'],
  [3,'The descent','Below the clouds','Bellbridge · North tower'],
  [5,'The Grey Petrel','Past the lighthouse','Tidewatch · West berth'],
  [6,'The Gilded Kite','Across the strait','Tidewatch · East berth'],
  [7,'The long road home','The shattered highway','Bellbridge · Watchtower']
 ])routes[id].home={title,time:id<3?4.6:id===7?6.8:id===3?5:6,steps:[id===0?'Beyond the Brute':routes[id].steps[2],via,land]};
 const clamp=x=>Math.max(0,Math.min(1,x));
 const smooth=x=>clamp(x)**2*(3-2*clamp(x));
 function roadHeight(z){return 72+Math.max(0,Math.min(136,(-z-1900)*.098));}
 function muster(g,m){
  if(!g.hubArt?.city||!g.gates.some(q=>q.zi===7&&!q.side&&q.open))return [];
  // The campaign has already secured the Keep, the laboratory and the furnace.
  // The two side stories change the company but never gate the road.
  const crew=[['grant','Grant',-51,-85],['martin','Martin',57,-82],['ellis','Professor Ellis',-86,15]];
  if(m.frontier?.drowned?.won)crew.push(['nessa','Nessa',83,31]);
  if(m.frontier?.abbey?.won)crew.push(['linn','Linn',22,-157]);
  return crew.map(([id,name,x,z],i)=>({id,name,standard:id==='grant',dx:x,dz:z,task:i===1?'build':'watch',x:463+(i%2?1:-1)*(i===4?92:74),y:72,z:-1720-Math.floor(i/2)*59}));
 }
 function column(g){
  const crew=g.hubArt?.city?.crew||[],r=g.transit;
  if(r?.id!==7)return crew;
  return crew.map(n=>{
   const z=r.pos.z+(r.inbound?-n.dz:n.dz);
   return {...n,x:r.pos.x+n.dx-13,z,y:roadHeight(z),march:true,walking:true,_yaw:r.inbound?0:Math.PI};
  });
 }
 function point(id,t,inbound=false){
  if(id<=2){
   const [x,z]=root.BFDepartures?.sites[id]||[[1160,2750],[-3860,-304],[-3340,2020]][id];
   const d=-238+630*(inbound?1-t:t);
   const y=-4*smooth((d-64)/66);
   return id===0?{x,y,z:z+d,yaw:inbound?Math.PI:0}:{x:x-d,y,z,yaw:inbound?Math.PI/2:-Math.PI/2};
  }
  if(inbound&&id!==4){
   const p=point(id,1-t);
   p.yaw=id===7||id===3?0:p.yaw+Math.PI;
   return p;
  }
  // Ramp out of the lower station before climbing above the far bank.
  const u=t-Math.sin(2*Math.PI*t)/(2*Math.PI)*.68;
  if(id===7){
   const walk=t-.09*Math.sin(2*Math.PI*t)/(2*Math.PI);
   const z=-1752-1260*walk;
   return {x:463,z,y:roadHeight(z),yaw:Math.PI};
  }
  if(id===5||id===6){
   // The heading is tangent to the course, including the turn out of port.
   const east=id===6;
   const x=east?2110+3190*u*u*(1.65-.65*u):1510+940*u*u+450*Math.sin(Math.PI*u)**2;
   const dx=east?3190*u*(3.3-1.95*u):1880*u+450*Math.PI*Math.sin(2*Math.PI*u);
   const z=east?-982-2880*u+640*u*u:-948-4040*u;
   const dz=east?-2880+1280*u:-4040;
   return {x,y:5,z,yaw:Math.atan2(dx,dz),u};
  }
  if(id===3){
   // Ease to a complete stop before the front rail drops.
   const d=smooth(t/.855);
   return {x:-463,z:-1808-1740*d,y:76+1500*d,yaw:Math.PI,gate:smooth((t-.855)/.055)};
  }
  if(id===4)return {x:0,z:-1828-(inbound?1340*(1-u):5640*u),y:116,yaw:inbound?0:Math.PI};
 }
 // Only the gate journey can queue this shot. Walk the rendered hero on
 // the level's existing approach. Keep the saved spawn and physics untouched.
 const entrances={
  1:{field:'cliffs',title:'Hollow Canyon',location:'Cliff Refuge',time:2.85},
  2:{field:'keep',title:'Ruined Keep',location:'Broken Walls',time:2.7},
  3:{field:'peaks',title:'Frostfell',location:'Snowbound Peaks',time:3.55}
 };
 // Mount the upper station over the narrow southern lip of Mountain Foot.
 const landing={x:-120,y:6,z:693};
 function approach(p,t,id){
  if(id===3){
   // Straight through the pulleys, then arc around the boulder at (-100,320).
   // Use the resolved spawn, which can differ from startPos after contouring.
   const u=clamp((t-.41)/.44),dx=p.x-landing.x,dz=landing.z-p.z;
   return {x:landing.x+dx*smooth(u),y:landing.y*(1-smooth((t-.49)/.15))+(p.y||0),
    z:landing.z-dz*t,yaw:Math.PI-Math.atan2(dx*6*u*(1-u)/.44,dz)};
  }
  if(id===2){
   // The tiled road runs between the two shield towers into the outer court.
   return {x:p.x,z:p.z+126*(1-t),y:p.y||0,yaw:Math.PI};
  }
  // Enter along the west lip of the refuge. The apparent road to the
  // south ends over the ravine, well before the edge of the backdrop.
  const u=1-t*(.66+.34*t);
  return {x:p.x-156*u*u,z:p.z+54*u,y:p.y||0,yaw:Math.atan2(312*u,-54)};
 }
 function queueArrival(g){
  const info=entrances[g?.zone];
  if(!info||g.area!==0||!g[info.field]||g.hub||g.transit||!g.p||g.p.dead||g.p.downed)return;
  g.transit={id:g.zone,arrival:true,t:0,pos:approach(g.p,0,g.zone),elapsed:0,stage:-1};
 }
 function enterArrival(g,disabled,done){
  const r=g?.transit;
  if(!r?.arrival||current)return false;
  const info=entrances[r.id];
  if(disabled||!info||g.zone!==r.id||g.area!==0||!g[info.field]||g.p.dead||g.p.downed){g.transit=null;return false;}
  r.commit=r.back=done;r.skippable=true;
  r.firstPerson=root.__BF3?.meta?.camMode==='fps';
  mount(g,r,info);return true;
 }
 function arrivalView(r,view,projection){
  const {x,z}=r.pos,u=smooth(r.t),v=r.firstPerson?0:smooth((r.t-.49)/.51);
  const keep=r.id===2;
  const hill=r.id===3;
  // From the path, watch the rider leave the car. Cut on the turn to follow
  // her up the trail, then blend to the real view below.
  const front=hill&&r.t<.44;
  const from=hill?(front?[-106+u*156,91+u*19,z-239]:[x+51-68*u,129+85*u,z+179]):keep?[x+119-176*u,93+126*u,z+196]:[x-198+226*u,105+119*u,z+204-51*u];
  const look=hill?(front?[x,54,z+12]:[x+35,49,z-64]):keep?[x-32-17*u,44,z-32+11*u]:[x+16-69*u,47,z-16-123*u];
  let fov=54;
  // Match the current live camera (including zoom, pitch and obstruction)
  // at handoff. The third row of the view matrix points back at the eye.
  if(v&&view&&projection){
   for(let i=0;i<3;i++){
    const base=4*i,eye=-(view[base]*view[12]+view[base+1]*view[13]+view[base+2]*view[14]);
    from[i]+=(eye-from[i])*v;look[i]+=(eye-220*view[base+2]-look[i])*v;
   }
   fov+=(360/Math.PI*Math.atan(1/projection[5])-fov)*v;
  }
  return {from,look,fov};
 }
 function camera(r,view,projection){
  if(!r||r.handoff)return;
  if(r.arrival)return arrivalView(r,view,projection);
  const {x,y,z}=r.pos;
  if(r.id===2&&r.inbound&&r.party){
   // Start alongside the head of the column and rise above the walkers
   // once the lead pair have crossed the shield towers.
   const f=smooth((r.t-.14)/.74),away=innerWidth<innerHeight?92:0;
   return {from:[x+174+away+91*f,y+71+102*f,z-89+130*f],
    look:[x-42-64*f,y+37,z+4],fov:54+6*f};
  }
  if(r.id===1&&r.inbound&&r.party){
   const f=smooth((r.t-.08)/.83),away=innerWidth<innerHeight?85:0;
   // Dolly backward inside the two gate towers. Lead with the hero and
   // the Smith, then rise to reveal the people following them.
   return {from:[x+186+away+63*f,y+81+88*f,z-54+83*f],look:[x-63-47*f,y+37,z+8],fov:54+5*f};
  }
  const portrait=innerHeight>innerWidth;
  if(r.id<=2){
   const u=smooth((r.t-.12)/.76),a=r.pos.yaw,s=Math.sin(a),c=Math.cos(a);
   // Stay under the gate lintel until the tracking camera clears the arch.
   const side=(r.id===2?-1:1)*(r.reduce?0:55-85*u);
   const back=portrait?196:160,up=86+24*u;
   return {from:[x-s*back+c*side,y+up,z-c*back-s*side],look:[x+s*38,y+46,z+c*38],fov:portrait?66:54};
  }
  if(r.id===7){
   const u=r.reduce?0:smooth((r.t-.14)/.36)*(1-smooth((r.t-.64)/.32));
   const side=103*u,d=r.inbound?-1:1;
   return {from:[x+side,y+119+38*u,z+d*(portrait?345:272)],look:[x,y+102+28*u,z-d*105],fov:portrait?65:59};
  }
  if(r.id===5||r.id===6){
   const east=r.id===6,u=r.pos.u;
   const pan=r.reduce?0:smooth((u-.035)/.21)*(1-smooth((u-.455)/.3));
   const a=r.pos.yaw-Math.PI,c=Math.cos(a),s=Math.sin(a);
   const dock=r.reduce?0:smooth((u-.52)/.37);
   const side=(east?-1:1)*pan*(portrait?330:397)-dock*(east?159:135),back=(east?281:235)-pan*139;
   const h=portrait?146:132;
   return {from:[x+c*side+s*back,y+h+pan*73+dock*44,z-s*side+c*back],look:[x-s*68-c*dock*48,y+72+pan*19,z-c*68+s*dock*48],fov:portrait?66:54};
  }
  if(r.id===4){
   const d=r.inbound?-1:1,lean=r.reduce||r.inbound?0:smooth((r.t-.19)/.08)*(1-smooth((r.t-.31)/.075));
   return {from:[x+lean*169,y+127+lean*32,z+d*(193-lean*82)],look:[x-lean*60,y+58,z-d*42],fov:portrait?60:53};
  }
  if(r.id===3){
   const sweep=r.reduce?0:smooth((r.t-.25)/.22)*(1-smooth((r.t-.61)/.23));
   const lift=r.inbound?-228:228;
   return {from:[x+365*sweep,y+89+sweep*99,z+lift*(1-sweep*.775)],look:[x-48*sweep,y+66,z-lift*.14],fov:portrait?58:51};
  }
 }
 let current=null,panel,owner;
 const allowed=(g,q)=>!!(g?.hubArt?.city&&!g.riftHall&&!g.sparringRoom&&!g.p?.dead&&!g.p?.downed&&q?.open&&!q.side&&routes[q.zi]&&g.gates.includes(q));
 const tripInfo=r=>r.arrival?entrances[r.id]:r.inbound?routes[r.id].home:routes[r.id];
 function close(r){
  if(r!==current)return;
  current=null;panel?.remove();panel=null;owner.transit=null;owner=null;
  removeEventListener('keydown',key,true);
  document.body.classList.remove('bf-aboard');
 }
 function cancel(){
  const r=current;
  if(!r||r.waiting)return;
  close(r);r.back();
 }
 function skip(){
  if(current?.skippable&&!current.waiting){current.skipped=true;current.elapsed=tripInfo(current).time;}
 }
 function key(e){
  if(!current||e.ctrlKey||e.metaKey||['F5','F11'].includes(e.code))return;
  if(['Escape','KeyQ'].includes(e.code)){e.preventDefault();cancel();}
  else if(e.code==='Space'&&!e.repeat){e.preventDefault();skip();}
  if(e.code!=='Tab'&&e.code!=='Enter')e.stopImmediatePropagation();
 }
 function start(g,gate,{repeat=false,reduce=false,inbound=false,skippable=repeat,back,commit}){
  if(current||!allowed(g,gate))return false;
  const id=gate.zi,trip=tripInfo({id,inbound});if(!trip)return false;
  const info={...trip};
  const party=inbound&&(id===1||id===2)&&g.homecoming?.zone===id&&g.homecoming.people?.length;
  const company=id===2&&party&&g.homecoming.people;
  if(company&&company.some(([name])=>name==='keeper')){
   const masons=company.some(([name])=>name==='keep_escape0');
   info.title=masons?'The Stylist and the masons return':'The Stylist returns';
  }
  return mount(g,{gate,id,t:0,elapsed:0,pos:point(id,0,inbound),inbound,repeat,reduce,skippable,commit,back,stage:-1,party},info);
 }
 function mount(g,r,info){
  owner=g;current=g.transit=r;
  const {skippable}=r,inbound=r.inbound||r.arrival;
  panel=document.createElement('aside');panel.id='bfJourney';
  panel.setAttribute('aria-label',info.title);
  if(entrances[r.id])panel.setAttribute('data-overland','');
  panel.innerHTML='<div><small></small><b></b></div><section>'+(skippable&&!inbound?'<button type="button" data-skip>Skip</button>':'')+'<button type="button" data-cancel>'+(inbound?'Skip':'Go back')+'</button></section><i></i>';
  panel.querySelector('small').textContent=info.title;
  panel.querySelector('[data-cancel]').onclick=cancel;
  if(skippable&&!inbound)panel.querySelector('[data-skip]').onclick=skip;
  document.body.appendChild(panel);document.body.classList.add('bf-aboard');
  addEventListener('keydown',key,true);step(g,0);return true;
 }
 function step(g,dt){
  const r=current;if(!r)return;
  if(owner!==g){close(r);return;}
  if(r.waiting||document.hidden)return;
  if(!r.arrival&&!allowed(g,r.gate))return cancel();
  const info=tripInfo(r);
  r.elapsed+=Math.max(0,dt);r.t=clamp(r.elapsed/info.time);
  r.pos=r.arrival?approach(g.p,r.t,r.id):point(r.id,r.t,r.inbound);const stage=r.t<.39?0:r.t<.76?1:2;
  if(r.stage!==stage){r.stage=stage;panel.querySelector('b').textContent=info.location||info.steps[stage];}
  panel.style.setProperty('--travel',r.t);
  let fade=r.arrival?1-smooth(r.t/.12):Math.max(1-smooth(r.t/.09),smooth((r.t-.915)/.085));
  if(r.firstPerson){
   // Cut under the fade so the camera never travels through the hero's head.
   r.handoff=r.t>=.85;
   fade=Math.max(fade,smooth((r.t-.71)/.12)-smooth((r.t-.87)/.13));
  }
  panel.style.setProperty('--curtain',r.reduce?0:fade);
  if(r.t===1){r.waiting=true;close(r);r.commit(!!r.skipped);}
 }
 // Guests can gather while the leader is deciding. The usual party
 // zone packet still handles entry, including guests without this route.
 let rally=null;
 function dismiss(){
  if(!rally)return;
  clearTimeout(rally.timer);rally.node.remove();rally=null;
 }
 function invite(g,id,valid,join){
  dismiss();
  if(!Number.isInteger(id)||!routes[id]||!g?.hubArt?.city||g.riftHall||g.sparringRoom)return;
  const gate=g.gates.find(q=>q.zi===id&&!q.side);
  const node=document.createElement('aside');node.id='bfRally';node.setAttribute('role','status');
  node.innerHTML='<span></span><button type="button">Regroup</button>';
  const note=node.querySelector('span'),button=node.querySelector('button');
  note.textContent='Party leader · '+routes[id].title;
  if(!allowed(g,gate)){button.hidden=true;note.textContent+=' · You’ll travel together.';}
  button.onclick=()=>{
   if(rally?.node!==node)return;
   if(!valid()||!allowed(g,gate))return dismiss();
   join(id);
   button.hidden=true;note.textContent='At the station · Waiting for the leader';
  };
  document.body.appendChild(node);
  rally={g,node,timer:setTimeout(dismiss,32000)};
 }
 function watch(g,active){
  if(rally&&(rally.g!==g||!active))dismiss();
 }
 const api={landing,queueArrival,enterArrival,roadHeight,muster,column,invite,dismiss,watch,routes,point,allowed,camera,start,step,cancel,skip,get current(){return current}};
 if(typeof module==='object')module.exports=api;else root.BFTransit=api;
})(globalThis);
