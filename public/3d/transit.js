// A journey is temporary presentation. Only the normal campaign entry
// commits a save. The rider remains at the station if the trip is canceled.
(function(root){
 'use strict';
 const routes={
  3:{title:'The high lift',action:'Board lift',time:6.2,steps:['Bellbridge · North tower','Above the cloud line','Frostfell · Snowbound Peaks']}
 };
 const clamp=x=>Math.max(0,Math.min(1,x));
 const smooth=x=>clamp(x)**2*(3-2*clamp(x));
 function point(id,t){
  // Ramp out of the lower station before climbing above the far bank.
  const u=t-Math.sin(2*Math.PI*t)/(2*Math.PI)*.68;
  if(id===3)return {x:-463,z:-1808-1740*u,y:76+1500*u,yaw:Math.PI};
 }
 function camera(r){
  if(!r)return;
  const {x,y,z}=r.pos;
  const portrait=innerHeight>innerWidth;
  if(r.id===3){
   const sweep=r.reduce?0:smooth((r.t-.32)/.19)*(1-smooth((r.t-.68)/.25));
   const lift=228;
   return {from:[x+365*sweep,y+89+sweep*99,z+lift-sweep*177],look:[x-48*sweep,y+66,z-32],fov:portrait?58:51};
  }
 }
 let current=null,panel,owner;
 const allowed=(g,q)=>!!(g?.hubArt?.city&&!g.riftHall&&!g.sparringRoom&&!g.p?.dead&&!g.p?.downed&&q?.open&&!q.side&&routes[q.zi]&&g.gates.includes(q));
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
  if(current?.repeat&&!current.waiting)current.elapsed=routes[current.id].time;
 }
 function key(e){
  if(!current||e.ctrlKey||e.metaKey||['F5','F11'].includes(e.code))return;
  if(['Escape','KeyQ'].includes(e.code)){e.preventDefault();cancel();}
  else if(e.code==='Space'&&!e.repeat){e.preventDefault();skip();}
  if(e.code!=='Tab'&&e.code!=='Enter')e.stopImmediatePropagation();
 }
 function start(g,gate,{repeat=false,reduce=false,back,commit}){
  if(current||!allowed(g,gate))return false;
  const id=gate.zi,info=routes[id];
  owner=g;const r=current=g.transit={gate,id,t:0,elapsed:0,pos:point(id,0),repeat,reduce,commit,back,stage:-1};
  panel=document.createElement('aside');panel.id='bfJourney';
  panel.setAttribute('aria-label',info.title);
  panel.innerHTML='<div><small></small><b></b></div><section>'+(repeat?'<button type="button" data-skip>Skip ride</button>':'')+'<button type="button" data-cancel>Go back</button></section><i></i>';
  panel.querySelector('small').textContent=info.title;
  panel.querySelector('[data-cancel]').onclick=cancel;
  if(repeat)panel.querySelector('[data-skip]').onclick=skip;
  document.body.appendChild(panel);document.body.classList.add('bf-aboard');
  addEventListener('keydown',key,true);step(g,0);return true;
 }
 function step(g,dt){
  const r=current;if(!r)return;
  if(owner!==g){close(r);return;}
  if(r.waiting||document.hidden)return;
  if(!allowed(g,r.gate))return cancel();
  const info=routes[r.id];
  r.elapsed+=Math.max(0,dt);r.t=clamp(r.elapsed/info.time);
  r.pos=point(r.id,r.t);const stage=r.t<.39?0:r.t<.76?1:2;
  if(r.stage!==stage){r.stage=stage;panel.querySelector('b').textContent=info.steps[stage];}
  panel.style.setProperty('--travel',r.t);
  if(r.t===1){r.waiting=true;close(r);r.commit();}
 }
 const api={routes,point,allowed,camera,start,step,cancel,skip,get current(){return current}};
 if(typeof module==='object')module.exports=api;else root.BFTransit=api;
})(globalThis);
