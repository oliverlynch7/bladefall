// The board and the streets share one plan. Distances are world units.
// Departures reference the existing gate objects. No new progression flags.
(function(root){
 'use strict';
 const board={x:-592,z:-225};
 const sites=[[1160,2750],[-3860,-304],[-3340,2020],[-463,-1760],[0,-1760],[1510,-640],[2110,-640],[463,-1760]];
 const roads=sites.slice(0,3).map(p=>p[1]);
 const routes=[
  ['Harvest Road','Cross Bell Bridge south of the market. Follow the sheaves home.','Open the city gate.'],
  ['Windward Road','Take the avenue west past the mill. Follow the blue flags to Windward Gate.','Break the Brute’s blockade at the city gate.'],
  ['Shield Causeway','Head west to the red shields. Cross the stone bridge and turn right.','Free the prisoners in Hollow Canyon to reopen the causeway.'],
  ['High lift','Take the stairs north. Turn left at the bell.','Free the masons in Ruined Keep to rebuild the high road.'],
  ['Freight siding','Climb the north stairs. Foreman Bram waits on the far side of the bell.','The mountain patrol must clear Frostfell for the freight crew.'],
  ['Tidewatch pier','Take the eastern bridge and turn north. The Grey Petrel flies blue flags at the first pier.','Bring iron from Emberdeep to mend the harbor winch.'],
  ['Sunspire berth','The Gilded Kite flies ochre flags at the far pier, east of the Grey Petrel.','Clear Storm Coast so the Sunspire crew can sail again.'],
  ['Duskmoor muster','Take the high stairs. Turn right at the bell and join the column beneath the red pennants.','Free Sunspire so the sentries can find a road to the castle.']
 ];
 function list(g,zones){
  const rows=sites.map(([x,z],i)=>{
   const gate=g.gates.find(q=>!q.side&&q.zi===i);
   const [title,guide,lock]=routes[i];
   return {x,z,i,title,guide,lock,name:zones[i].name,open:!!gate?.open,done:!!gate?.done,gate};
  });
  const next=rows.find(q=>q.open&&!q.done);if(next)next.next=true;
  return rows;
 }
 function arrive(g,i){
  if(!g?.hubArt?.city||i<0||i>7||!g.gates.some(q=>q.zi===i&&q.open&&!q.side))return;
  const [x,z]=sites[i],harbor=i===5||i===6;
  const p=i===0?{x,z:z-244,y:0}:i<3?{x:x+238,z,y:0}:{x,y:harbor?0:72,z:harbor?-487:-1600};
  // Step off the freight siding on the harbor side of the Watchtower.
  // Its bell roof fills the overhead camera when arriving on the centerline.
  if(i===4)p.x+=232;
  Object.assign(g.p,p,{yaw:i===0?Math.PI:i<3?Math.PI/2:0,vx:0,vz:0,vy:0,onGround:true});
  g.cam={...p};g.camYaw=g.p.yaw;g.camPitch=.16;g.lastSafe={...p};
 }
 function crossing(g){
  if(!g?.hubArt?.city)return;
  const gate=g.gates.find(q=>q.road&&q.open&&(q.zi===0?g.p.z>q.z-3&&Math.abs(g.p.x-q.x)<106:g.p.x<q.x+3&&g.p.x>q.x-152&&Math.abs(g.p.z-q.z)<106));
  if(!gate){if(g.roadCrossed&&distance(g.p,g.roadCrossed)>120)g.roadCrossed=null;return;}
  if(g.roadCrossed||g.p.dead||g.p.downed)return;
  g.roadCrossed=gate;return gate;
 }
 function pin(g,i){
  const q=g.gates.find(o=>o.zi===i&&o.open&&!o.side);if(!q)return false;
  g.departure=q;return true;
 }
 // Crownfall is a local stop. Use the north side of its arch for the
 // walk, and its actual trigger for the last marker. Never add a chapter.
 function outside(g){
  return !!g?.hubArt?.city&&!g._visit&&!g._bellWar&&!g.riftHall&&!g.sparringRoom;
 }
 function court(g){
  if(outside(g))return g.hubArt.approaches?.find(a=>a.id==='crownfall');
 }
 function markCourt(g,meta,party){
  const stop=court(g);
  if(!stop||party||!root.BFExpedition.cleared(meta))return false;
  g.departure=g.departure===stop?null:stop;
  g.cityGuide=null;
  return true;
 }
 // Marking another optional destination should still restore the
 // original road on arrival or cancellation.
 function ferry(g){if(outside(g))return g.hubArt.eastQuay}
 function packet(g){if(outside(g))return g.hubArt.packetBoat}
 function mail(g){if(outside(g))return g.hubArt.mailBoat}
 function mill(g){if(outside(g))return g.hubArt.westMill}
 function academy(g){
  if(outside(g))return g.hubArt.approaches?.find(a=>a.id==='drillmaster');
 }
 function optionalStop(g,q){
  return !!q&&(q===ferry(g)||q===packet(g)||q===mail(g)||q===mill(g)||q.id==='drillmaster'&&q===academy(g));
 }
 function clearStop(g,stop){
  if(!optionalStop(g,stop)||g.departure!==stop)return;
  g.departure=g.beforeTrip||null;
  g.beforeTrip=null;g.cityGuide=null
 }
 function markStop(g,party,stop){
  if(party||!optionalStop(g,stop))return false;
  if(g.departure===stop)clearStop(g,stop);
  else{
   if(!optionalStop(g,g.departure))g.beforeTrip=g.departure;
   g.departure=stop;g.cityGuide=null;
  }
  return true
 }
 // The same destination can be approached from several streets. Route via
 // crossings and corners with a clear walking line, including the return trip.
 const signs=new WeakMap();
 function visible(g,a,b,pad=31){
  const dx=b.x-a.x,dz=b.z-a.z;
  for(const w of g.walls){
   const x=w.x-a.x,z=w.z-a.z,u=w.w*.5+pad,v=w.d*.5+pad;
   if(Math.abs(x-dx*.5)>u+Math.abs(dx)*.5||Math.abs(z-dz*.5)>v+Math.abs(dz)*.5)continue;
   // The segment normal is the third separating axis of a box and a line.
   if(Math.abs(x*dz-z*dx)<=u*Math.abs(dz)+v*Math.abs(dx))return false;
  }
  return true;
 }
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
 // Windward Road is the signed way west. Favor that stretch over the
 // warehouse alley when both are close. Keep the alley for nearby walkers.
 function walkCost(gate,a,b,d=distance(a,b)){
  if(gate.id==='drowned'||gate.id==='marsh'||gate.id==='isles'){
   // The food stalls have passable awnings but hide the player and arrows.
   // Approach from the blue avenue, with the south path still available.
   if((a.x<264)!==(b.x<264)){
    const z=a.z+(b.z-a.z)*(264-a.x)/(b.x-a.x);
    if(z>264&&z<600)return d+570;
   }
   if(Math.abs(a.z+63)<75&&Math.abs(b.z+63)<75)return d*.58;
  }
  const signed=gate.zi===1&&Math.abs(a.z-gate.z)<80&&Math.abs(b.z-gate.z)<80;
  return signed ? d*.80 : d;
 }
 function streetPlan(g,gate){
  const market='Bellbridge Market',north='Watchtower stairs',bridge='Market bridge';
  const points=[{x:gate.x,z:gate.z+(gate.road||gate.id==="crownfall"||optionalStop(g,gate)?0:81),left:0}];
  const sign=(x,z,label)=>points.push({x,z,label,left:Infinity});
  for(const [x,z] of [[1160,2430],[1160,2110],[1160,1410],[1160,748],[820,735],[477,734],[243,685],[0,513],[0,1004],[0,1450],[0,1930],[1157,2000],[-1720,1930],[-1900,1380],[-2005,800],[-2005,432],[-2005,-304],[-1100,-304],[-2830,-304],[-1900,2020],[-2420,2020],[-2950,427],[-1050,427],[-885,724],[-1920,-1140],[-860,-1140]])
   sign(x,z,z>900&&x>770?'Bell Bridge':x<-1750&&z>250?'Shield Causeway':x<-950?'Windward Road':market);
  for(const [x,z]of [[-2980,469],[-3210,603],[-3700,900],[-4130,650],[-4550,764],[-4100,1100],[-3550,1105],[-2990,1345],[-2908,1771],[-3190,1965],[-3150,2413],[-2480,2399],[-1880,2610],[-1350,2860],[-1720,3220],[-2610,3020],[-435,2315],[10,2290],[1740,1976],[1924,1726]]){
   sign(x,z,z>2260?'Orchard Green':x>1620?'South bank':'Lantern Market')
  }
  if(g.hubArt.city.watch)for(const [x,z] of [[-1742,-1520],[-1790,-1966],[-1683,-2440],[-2320,-2760],[-3110,-2370],[-2380,-2260],[-3020,-1860],[-2910,-1210],[-1230,-2080]])sign(x,z,'High Crescent');
  if(gate.id==='drillmaster'){
   sign(161,116,market);sign(161,-143,market);sign(448,-131,'Academy');
  }
  if(gate.id==='abbey'){
   sign(0,119,market);sign(-226,119,'West mill');sign(-354,119,'West mill');
  }
  if(gate.id==='drowned'){
   sign(818,-63,market);sign(818,231,'East quay');
   sign(358,356,market);sign(767,354,'East quay');
  }
  if(gate.id==='crownfall'){
   sign(0,1345,'Challenge Court');sign(514,1355,'Crownfall');
  }
  // Clear the market flowerbed, supply table and west lamp before
  // turning along the paved side of the Quartermaster's forecourt.
  if(gate.zi===1){
   sign(-140,135,market);sign(-140,-148,market);
   sign(-207,-425,market);sign(-557,-426,'Windward Road');sign(-888,-304,'Windward Road');
  }
  sign(-756,-304,'Windward Road');
  for(const z of [-451,-258,4,301,608])sign(-346,z,market);
  sign(-668,-308,market);sign(-665,-510,market);sign(-645,576,market);
  for(const x of [-398,-97,97,398,693])sign(x,-63,market);
  sign(0,-95,market);sign(0,142,market);sign(0,-513,north);
  sign(0,360,market);sign(0,-380,market);
  if(g.hubArt.city.watch){
   sign(0,-610,north);sign(0,-1080,north);
   for(const side of [-1,1]){
    sign(side*227,-1170,'High landing');
    sign(side*227,-1560,'Pass the bell');
   }
  }
  if(g.hubArt.city.port){
   sign(817,-88,bridge);sign(1370,-88,bridge);
   sign(1730,-414,bridge);sign(1510,-416,'Tidewatch pier');sign(1870,-88,'Tidewatch');
   sign(1900,-440,'Sunspire berth');
   if(gate.id==='isles')sign(1846,-420,'North pier');
   if(gate.id==='marsh')sign(2275,-88,'Mail landing');
  }
  // Build distances back from the gate only once per pin in this city.
  const open=new Set(points);
  const reachable=[];
  while(open.size){
   let best;
   for(const a of open)if(a.left<(best?.left??Infinity))best=a;
   if(!best)break;
   open.delete(best);reachable.push(best);
   for(const a of open){
    const length=best.left+walkCost(gate,a,best);
    if(length<a.left&&visible(g,a,best)){a.left=length;a.next=best}
   }
  }
  signs.set(gate,reachable);return reachable;
 }
 function target(g){
  const q=g?.departure;if(!q||!g.hubArt?.city)return null;
  const local=q.id==='crownfall'&&q===court(g),trip=optionalStop(g,q);
  if(!local&&!trip&&(!g.gates.includes(q)||!q.open))return null;
  const p=g.p,points=signs.get(q)||streetPlan(g,q);
  const cached=g.cityGuide;
  if(cached&&cached.q===q&&distance(p,cached)<7)return cached.answer;
  let next=null,cost=Infinity;
  // A player against the court rail stands exactly 13 units clear.
  // Leave a unit for turning away instead of falling back across the rail.
  for(const padding of (local||trip?[21,12]:[21,13])){
   for(const a of points){
    if(a.left>=cost)break;
    const d=distance(p,a);
    if(a.left&&d<9)continue;
    const length=walkCost(q,p,a,d)+a.left;
    if(length>=cost||!visible(g,p,a,padding))continue;
    next=a;cost=length;
   }
   if(next)break;
  }
  const school=q.id==='drillmaster'&&q===academy(g);
  const name=local?'Crownfall':school?'Lionguard Academy':q.name||routes[q.zi][0];
  if((local||school)&&(!next||!next.left)){
   const answer={x:q.tx,z:q.tz,y:5,navLabel:name};
   g.cityGuide={x:p.x,z:p.z,q,answer,next};
   return answer;
  }
  const answer=!next||!next.left&&(q.road||distance(p,q)<93)?{...q,navLabel:name}:
   {x:next.x,z:next.z,y:root.BFBellbridge.height(next.z)+46,navLabel:name};
  g.cityGuide={x:p.x,z:p.z,q,answer,next};
  return answer;
 }
 const pinXY=(x,z)=>[(x+3490)/13+21,(z+1900)/12.5+21];
 function map(rows,g,focus){
  const p=g.p;
  const dot=(x,z,r,c)=>'<circle cx="'+x+'" cy="'+z+'" r="'+r+'" fill="'+c+'"/>';
  const tag=(x,y,str,col,size=15)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" font-size="'+size+'" fill="'+col+'">'+str+'</text>';
  const seal='#f9ca72',blue='#91dbd0',paper='#efe6c8';
  const [px,py]=pinXY(p.x,p.z);
  const marks=rows.map(q=>{
   const [x,y]=pinXY(q.x,q.z),hot=q.i===focus;
   return '<g>'+dot(x,y,hot?14:11,hot?seal:q.open?blue:'#798990')+dot(x,y,hot?11:9,'#0d2431')+tag(x,y+4,q.i+1,hot?seal:paper,12)+'</g>';
  }).join('');
  const parcels=g.hubArt.city.parcels.map(r=>{
   const [x,y]=pinXY(r.x-r.w/2,r.z-r.d/2);
   const c=!r.open?'#213036':r.kind==='bridge'||r.kind==='gangway'?'#ac875c':r.z<-649?'#364654':r.x>1250?'#324c4c':r.z>890?'#41493a':'#514839';
   return '<rect x="'+x+'" y="'+y+'" width="'+(r.w/13+.6)+'" height="'+(r.d/12.5+.6)+'" fill="'+c+'"/>';
  }).join('');
  const choose=rows[focus],line=[];
  if(choose?.open){
   const view={...g,departure:choose.gate};target(view);line.push([px,py]);
   for(let a=view.cityGuide?.next;a;a=a.next)line.push(pinXY(a.x,a.z));
   line.push(pinXY(choose.x,choose.z));
  }
  return `<svg viewBox="0 0 496 410" role="img" aria-label="Bellbridge street plan. North is up. The gold diamond marks your position.">
   <defs><pattern id="current" width="38" height="19" patternUnits="userSpaceOnUse"><path d="M0 9q9-6 19 0t19 0" fill="none" stroke="#3f8192" stroke-opacity=".33"/></pattern></defs>
   <rect width="496" height="410" rx="10" fill="#0a293a"/><rect width="496" height="410" fill="url(#current)"/>
   <path d="M0 0H407L407 21 392 61 403 103 390 133 406 175 384 209 390 242 401 265 412 303 410 326 440 380 460 410H0Z" fill="#243835" stroke="#48645b" stroke-width="2"/>
   <path d="M8 72 53 21 68 40 92 7 133 68 150 43 164 58 194 17 220 54M300 38 320 10 338 37 349 24 368 50" fill="#314645" stroke="#67817d" stroke-width="2"/>
   <path d="M73 33 92 7 109 32 95 24 90 27 86 22ZM181 34 194 17 206 34 192 28Z" fill="#b1c9be"/>
   <g transform="translate(107 89) scale(.765 .661)">
   ${parcels}
   <path d="M60 149 Q59 213 18 241 T41 296 Q84 333 41 345 Q42 373 135 387 T192 404 Q227 398 290 350 M135 331 Q125 377 159 403 M380 343 Q466 327 428 281" fill="none" stroke="#b39c77" stroke-width="5"/>
   ${g.hubArt.city.watch?'<path d="M156 147 Q138 52 167 5 C86 -58 6 27 66 60 Q105 84 156 64" fill="none" stroke="#a5b4bd" stroke-width="5"/>':''}

   <path d="M-8 149H290V58H254V27M290 58V27M290 58H325V27M290 149V170H451V61M406 170V61M290 170V299M290 232H378V393M136 149V335H33" stroke="#a89062" opacity=".72" fill="none" stroke-width="7" stroke-linejoin="round"/>
   <polyline points="${line.join(' ')}" fill="none" stroke="#75e7ff" stroke-width="3" stroke-dasharray="6 3"/>
   ${tag(278,108,'WATCHTOWER',paper)}${tag(273,211,'MARKET',paper)}
   ${tag(427,199,'TIDEWATCH',paper)}${tag(290,278,'Challenge Court',paper)}
   ${tag(136,127,'Windward',paper)}${tag(147,310,'Shieldfields',paper)}${tag(438,275,'N',paper,15)}
   ${tag(8,215,'Lantern Market',paper,14)}${tag(145,371,'Orchard Green',paper,14)}${tag(130,32,'High Crescent',paper,14)}
   <path d="M438 281l-8 27 8-6 8 6z" fill="#eac487"/>
   ${marks}<path d="M0 -9L8 0 0 9 -8 0Z" transform="translate(${px} ${py})" fill="#ffca59" stroke="#251f19" stroke-width="2"/>
   </g>
   ${tag(364,395,'◆   Your position',seal,13)}
  </svg>`;
 }
 function show(el,g,zones,resume){
  const rows=list(g,zones);
  const draw=i=>{
   const q=rows[i];if(!q)return;
   const card=el;
   card.querySelector('.pass-chart').innerHTML=map(rows,g,i);
   for(const b of card.querySelectorAll('[data-road]'))b.setAttribute('aria-pressed',String(+b.dataset.road===i));
   card.querySelector('.pass-title').textContent=q.title;
   card.querySelector('.pass-note').textContent=q.open?q.guide:q.lock;
   const mark=card.querySelector('#roadPin');
   mark.disabled=!q.open;mark.textContent=q.open?'Mark '+q.name:'Route closed';
   mark.onclick=()=>{if(q.open&&pin(g,i))resume(q.title);};
  };
  for(const b of el.querySelectorAll('[data-road]'))b.onclick=()=>draw(+b.dataset.road);
  draw(g.departure?.zi??rows.find(q=>q.next)?.i??0);
  el.querySelector('[aria-pressed=true]')?.focus({preventScroll:true});
 }
 function html(g,zones){
  const buttons=list(g,zones).map(q=>`<button data-road="${q.i}"><i>${q.i+1}</i><span>${q.name}</span><small>${q.next?'Next':q.done?'Return':q.open?'Open':'Closed'}</small></button>`).join('');
  return `<div class="card pass-card"><p class="ovkicker">Quartermaster’s office</p><h2 class="ovh">Roads out of Bellbridge</h2>
  <div class="pass-layout"><div class="pass-chart"></div><div class="pass-list">${buttons}</div></div>
  <div class="pass-info" aria-live="polite"><b class="pass-title"></b><span class="pass-note"></span></div>
  <div class="pass-actions"><button class="bigbtn ghost" id="backBtn">Back</button><button class="bigbtn" id="roadPin"></button></div></div>`;
 }
 const api={court,markCourt,ferry,packet,mail,mill,academy,optionalStop,markStop,clearStop,board,roads,sites,routes,list,arrive,crossing,pin,target,html,show};
 if(typeof module==='object')module.exports=api;else root.BFDepartures=api;
})(globalThis);
