/* Storm Coast. The signal and rescue pass through normal story authority.
   The seated pilot helps with hull repairs. Neither choice needs a dive. */
(function(root){
'use strict';
const flags=g=>g.storyState?.flags||{};
const clock=g=>(g.shore?.remote||g.shore)?.clock||0;
const clamp=x=>Math.max(0,Math.min(1,x));
const light=[1816,433,-2178],range=673;
const path=[[2370,0,-1680],[2390,0,-1190],[2230,0,-690],[1970,0,-425],[1370,64,-340],[850,100,-650],[480,70,-450],[312,45,-380]];
function sweep(t,inner){
 // One broad pass per bearing in each eight-second tide. Distinct tall
 // and forked cages stay readable without sound or red/green perception.
 const phase=(t%8)/8,turn=-Math.cos(phase*2*Math.PI);
 const target=inner?.64:-.64,delta=target-turn;
 return {turn,delta,open:Math.abs(delta)<=.49,high:phase>=.5,tide:Math.sin(phase*Math.PI*2)};
}
function install(g){
 const s=g.shore;
 s.lamp={stairs:[],walk:0,running:0,started:false,last:''};
 for(let j=0;j<7;j++){
  const x=1596+35*j,z=-2072-j*18,h=350+j*10;
  const plank={x,z,h,w:52,d:135,kind:'plat',slab:14,y0:h-14,invisible:true};
  s.lamp.stairs.push(plank);g.obstacles.push(plank);
 }
 g.obstacles.push({x:1826,z:-2180,h:410,w:182,d:214,kind:'plat',y0:391,slab:19,invisible:true});
 const post=(key,label,x,z,y,range=103)=>g.storyObjects.push({key,label,x,z,y,range,kind:'chart'});
 post('sc.outer','Flash the tall reef marker',1812,-2180,410);
 post('sc.inner','Flash the forked marker',1812,-2180,410);
 post('sc.line','Cast the lifeline · guide the pilot on foot',2327,-1784,0,94);
 post('sc.refuge','Meet the pilot at the blue flag',472,-444,70,119);
 g._obsDirty=true;
}
function show(g,o){
 if(o.kind!=='chart')return true;
 const f=flags(g);
 if(!g.shore?.lamp||g.voyage||f['sc.pilot'])return false;
 if(o.key==='sc.refuge')return !!f['sc.line'];
 if(f['sc.line'])return false;
 if(o.key==='sc.line')return true;
 const inner=!!f['sc.outer'];
 if(o.key!==(inner?'sc.inner':'sc.outer'))return false;
 o.blockedText='Watch the light. Flash when the beam touches the '+(inner?'forked':'tall')+' marker.';
 return true;
}
function valid(key,g){
 if(!['sc.inner','sc.outer'].includes(key))return true;
 return sweep(clock(g),key==='sc.inner').open;
}
function hint(g,key,msg,hold=3){
 const l=g.shore.lamp,s=g._siege;
 if(l.last===key||!s)return;
 l.last=key;s.cue={who:'Pilot’s chart',msg,until:s.age+hold};
}
function tick(g,dt){
 if(!g.shore?.lamp||g.voyage)return;
 const l=g.shore.lamp,p=g.p,f=flags(g);
 if(f['sc.pilot']){
  if(!l.running)hint(g,'home',f['sc.inner']?'Both marks lit. The pilot has the safe channel.':'Crew safe. The pilot will call the reefs on the crossing.',5);
  l.running+=dt;return;
 }
 if(f['sc.line']){
  // Escort progress follows the player's actual progress along the dry trail.
  // Climbing out early is harmless. The rescue completes at the last post.
  let distance=0;
  for(let i=1;i<path.length;i++){
   const [x,y,z]=path[i-1],u=path[i][0]-x,v=path[i][2]-z,n=Math.hypot(u,v);
   const k=clamp(((p.x-x)*u+(p.z-z)*v)/(n*n));
   if(Math.hypot(x+u*k-p.x,z+v*k-p.z)<271&&Math.abs(p.y-y)<160)l.walk=Math.max(l.walk,distance+k*n-64);
   distance+=n;
  }
  hint(g,'foot','Follow the dry trail to the blue flag below the lookout.',6);return;
 }
 if(p.y>=325&&Math.hypot(p.x-1812,p.z+2180)<535){
  const inner=!!f['sc.outer'],s=sweep(clock(g),inner);
  if(Math.hypot(p.x-1812,p.z+2180)>102)hint(g,'rise','Climb the brass steps to signal the pilot. Or reach the crew on foot by the rope.',5);
  else{
   const mark=inner?'forked':'tall';
   hint(g,mark+s.open+(s.high?'high':'low'),s.open?'Flash now · '+mark+' marker':'Wait for the '+mark+' marker · '+(s.high?'ebb tide':'rising tide'),4.3);
  }
 }else if(Math.hypot(p.x-2327,p.z+1784)<331&&p.y<75)hint(g,'crew','A stranded pilot! Cast the line by the rope and lead the crew home.',5);
 else l.last='';
}
// Stop at the last plank before turning. At the seaward corner the
// narrow landing is offset from the sandy center of the room.
function arrival(g){
 const k=g?.thunder?.landing,p=g?.p;
 if(!k||!p||p.z<300||p.y>125||g.area!==1)return null;
 const a=k.side*p.x;
 if(a<80)return null;
 const marker=(x,z,y,navLabel)=>({x,z,y,navLabel,journeyVia:true});
 if(a>310){
  for(let i=k.planks.length-1;i>=0;i--){
   const q=k.planks[i];
   if(a-k.side*q.x>60)return marker(q.x,q.z,q.h,k.side===1?'Follow the red flags':'Follow the blue flags');
  }
 }
 if(a>238||a>155&&p.z>426)return marker(k.side*218,405,40,k.side===1?'End of the pier':'Cave mouth');
 if(p.z>334)return marker(k.side*55,352,40,'Abe’s landing');
 return null;
}
function land(g,spawn){
 const n=g.qs?.['sc.landing'];
 if(n!==1&&n!==2)return;
 const side=n===2?1:-1;
 const k=g.thunder.landing={side,planks:[],boulders:[]};
 // A cave to the west, an exposed broken pier to the east. Both routes
 // rejoin the landing at the foot of Abe's climb, clear of the lift dock.
 for(let j=0;j<=13;j++){
  const x=side*(228+j*76),z=441+Math.sin(j*.54)*144,h=40+(side>0?Math.round(Math.sin(j*Math.PI/13)*54):0);
  const o={x,z,h,w:104,d:252,y0:h-23,slab:23,kind:'plat',invisible:true,pilotDeck:true};
  g.obstacles.push(o);k.planks.push(o);
 }
 // One height profile runs across the full widths of the overlapping
 // boards. The top under the player's center matches the drawn slope.
 if(side>0){
  const deckProfile=k.planks.map(o=>[o.x,o.h]).reverse();
  for(const o of k.planks)Object.assign(o,{deckProfile,across:true});
 }
 for(const [i,offset] of (side===1?[[6,-83]]:[[3,91],[6,-86],[9,80]])){
  const p=k.planks[i],o={x:p.x,z:p.z+offset,y0:p.h,h:p.h+(side===1?68:121),w:83,d:75,kind:'col',invisible:true};
  g.obstacles.push(o);k.boulders.push(o);
 }
 for(const [i,type] of (side>0?[[4,'caster'],[7,'grunt'],[9,'grunt']]:[[5,'slime']])){
  const {x,z,h}=k.planks[i],e=spawn(type,x,z,false);
  Object.assign(e,{y:h,sx:x,sz:z,dropT:0,landing:true});
 }
 const end=k.planks.at(-1);
 g.startPos={x:end.x,y:end.h,z:end.z};
 g.lastSafe={...g.startPos};Object.assign(g.p,g.startPos,{vx:0,vz:0,vy:0});
 const ahead=k.planks.at(-3);
 g.camYaw=g.p.yaw=Math.atan2(ahead.x-end.x,ahead.z-end.z);g._obsDirty=true;
}
const api={install,sweep,tick,show,valid,land,arrival,light,range,path,clock};
root.BFPilotage=api;
if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
