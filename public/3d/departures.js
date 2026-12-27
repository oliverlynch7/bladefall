// The board and the streets share one plan. Distances are world units.
// Departures reference the existing gate objects. No new progression flags.
(function(root){
 'use strict';
 const board={x:-592,z:-225},roads=[-529,-304,570];
 const sites=roads.map(z=>[-1110,z]).concat([[-463,-1760],[0,-1760],[1510,-640],[2110,-640],[463,-1760]]);
 const routes=[
  ['Harvest Road','Beyond the mill, follow the wheat sheaves home.','Open the city gate.'],
  ['Windward Road','Follow the blue cloth past the milestones.','Break the Brute’s blockade at the city gate.'],
  ['Shield Causeway','Head south past the forge to the red shields.','Free the prisoners in Hollow Pass to reopen the causeway.'],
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
  if(!g?.hubArt?.city||i<0||i>7||i>=3&&!g.gates.some(q=>q.zi===i&&q.open&&!q.side))return;
  const west=i<roads.length;
  const harbor=i===5||i===6;
  const p=west?{x:-753,y:0,z:roads[i]}:{x:sites[i][0],y:harbor?0:72,z:harbor?-487:-1600};
  Object.assign(g.p,p,{yaw:west?Math.PI/2:0,vx:0,vz:0,vy:0,onGround:true});
  g.cam={...p};g.camYaw=g.p.yaw;g.camPitch=.16;g.lastSafe={...p};
 }
 function crossing(g){
  if(!g?.hubArt?.city)return;
  if(g.p.x>-1050)g.westCrossed=false;
  if(g.p.x>-1144||g.westCrossed||g.p.dead||g.p.downed)return;
  const gate=g.gates.find(q=>q.road&&q.open&&Math.abs(q.z-g.p.z)<73);
  if(!gate)return;
  g.westCrossed=true;return gate;
 }
 function pin(g,i){
  const q=g.gates.find(o=>o.zi===i&&o.open&&!o.side);if(!q)return false;
  g.departure=q;return true;
 }
 function target(g){
  const q=g?.departure;if(!q||!g?.hubArt?.city||!g.gates.includes(q))return null;
  const p=g.p,i=q.zi;
  const go=(x,z,navLabel)=>({x,z,y:root.BFBellbridge.height(z)+46,navLabel});
  if(i!==5&&i!==6&&p.x>980)return go(825,-88,'Market bridge');
  if(![3,4,7].includes(i)&&p.z<-655)return go(0,-520,'Market stairs');
  if(q.road){
   if(p.x>-651)return go(-695,q.z,routes[i][0]);
   if(Math.abs(p.z-q.z)>63)return go(-707,q.z,routes[i][0]);
  }else if(i===5||i===6){
   if(p.x<820)return go(858,-88,'Tidewatch bridge');
   if(p.x<1335)return go(1380,-88,'Tidewatch bridge');
  }else{
   if(p.z>-610)return go(0,-642,'Watchtower stairs');
   if(p.z>-1020)return go(0,-1080,'High landing');
   if(p.z>-1500)return go(i===3?-225:225,-1535,'Pass the bell');
  }
  return {...q,navLabel:routes[i][0]};
 }
 const pinXY=(x,z)=>[(x+1300)/8+14,(z+2090)/8+10];
 function map(rows,p,focus){
  const dot=(x,z,r,c)=>'<circle cx="'+x+'" cy="'+z+'" r="'+r+'" fill="'+c+'"/>';
  const tag=(x,y,str,col,size=12)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" font-size="'+size+'" fill="'+col+'">'+str+'</text>';
  const seal='#f9ca72',blue='#91dbd0',paper='#efe6c8';
  const [px,py]=pinXY(p.x,p.z);
  const marks=rows.map(q=>{
   const [x,y]=pinXY(q.x,q.z),hot=q.i===focus;
   return '<g>'+dot(x,y,hot?14:11,hot?seal:q.open?blue:'#798990')+dot(x,y,hot?11:9,'#0d2431')+tag(x,y+4,q.i+1,hot?seal:paper,12)+'</g>';
  }).join('');
  const land=(x,z,w,d,c)=>{const [a,b]=pinXY(x,z);return '<rect x="'+a+'" y="'+b+'" width="'+w/8+'" height="'+d/8+'" rx="5" fill="'+c+'" stroke="#b19361" stroke-width="1.5"/>'};
  return `<svg viewBox="0 0 496 410" role="img" aria-label="Bellbridge street plan. North is up. The gold diamond marks your position.">
   <defs><pattern id="current" width="38" height="19" patternUnits="userSpaceOnUse"><path d="M0 9q9-6 19 0t19 0" fill="none" stroke="#3f8192" stroke-opacity=".33"/></pattern></defs>
   <rect width="496" height="410" rx="10" fill="#0a293a"/><rect width="496" height="410" fill="url(#current)"/>
   ${land(-920,-650,1840,1540,'#3d3e37')}${land(-760,-1900,1520,890,'#273947')}${land(1280,-770,1130,1380,'#274346')}
   <path d="M176 147v46M287 260h63" stroke="#a7824f" stroke-width="24"/>
   <path d="M176 148v46M287 260h63" stroke="#382e23" stroke-width="17"/>
   <g stroke="#947e58" stroke-width="7" stroke-linecap="round" fill="none">
    <path d="M119 51v55h115V51M176 51V76M176 106v118M176 232v119M88 224H266M88 205v137M86 260h265l15-18v-51M350 260h90V191"/>
    ${roads.map(z=>'<path d="M38 '+pinXY(0,z)[1]+'H93"/>').join('')}
   </g>
   ${dot(176,100,19,'#132835')}${dot(176,100,9,seal)}${dot(176,275,12,'#81cbd0')}${dot(176,275,7,'#0b293b')}
   ${tag(176,141,'WATCHTOWER',paper)}${tag(188,239,'MARKET',paper)}
   ${tag(406,297,'TIDEWATCH',paper)}${tag(170,345,'South court',paper)}
   ${tag(90,279,'Supplies',seal,11)}${tag(403,82,'N',paper,15)}
   <path d="M403 90l-9 35 9-7 9 7z" fill="#eac487"/>
   ${marks}<path d="M0 -9L8 0 0 9 -8 0Z" transform="translate(${px} ${py})" fill="#ffca59" stroke="#251f19" stroke-width="2"/>
   ${tag(248,398,'◆   Your position',seal,13)}
  </svg>`;
 }
 function show(el,g,zones,resume){
  const rows=list(g,zones);
  const draw=i=>{
   const q=rows[i];if(!q)return;
   const card=el;
   card.querySelector('.pass-chart').innerHTML=map(rows,g.p,i);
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
 const api={board,roads,sites,routes,list,arrive,crossing,pin,target,html,show};
 if(typeof module==='object')module.exports=api;else root.BFDepartures=api;
})(globalThis);
