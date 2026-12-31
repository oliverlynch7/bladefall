/* Shared warning and damage shapes. The animal never has a killable body. */
(function(root){'use strict';
const heads=[{x:-550,z:-250,y:120},{x:0,z:-520,y:120},{x:550,z:-250,y:120}],covers=[{x:-330,z:140,w:130,d:140},{x:330,z:140,w:130,d:140}];
const live=G=>G.enemies.filter(e=>e.hydraChain&&!e.dead&&e.hp>0);
function build({G,plat,spawn,attackDamage}){
 G.hydraArena={clock:2,state:'recover',kind:'bite',head:0,seq:0,beat:0,revision:0,elapsed:0,x:0,z:0,y:120,freed:false,retreat:0,broken:[],totalHp:0,attackDamage};G.haz=null;G.boss=null;G.vertical=true;G.npc=null;G.secret=null;G.storyNpcs=[];G.storyObjects=[];
 for(const k of ['segments','obstacles','walls','deco','rooms','enemies','pickups','projectiles','healpads','chests','qmarks','dens','movers','pads','shockwaves','trails','crumbles','geysers','springs','spikefields','torches','keys','doors','plates'])G[k]=[];
 const floor=(x,z,h,w,d,extra)=>plat(x,z,h,w,d,{slab:35,checkpoint:true,...extra});
 // A trident-shaped causeway with sheltered slips between the three chains.
 for(const [x,z,w,d]of [[0,593,860,345],[0,330,360,204],[0,154,1170,194],[0,-249,252,756],[0,-522,535,367],[-172,-123,298,180]] )floor(x,z,120,w,d);
 for(const side of [-1,1]){
  floor(side*526,473,120,565,176);floor(side*610,210,120,410,410);
  floor(side*550,-182,120,479,431);floor(side*429,-404,120,338,166);
  floor(side*798,-165,120,227,278);
  // The low reef joins all three shackles. It remains in sweep range.
  floor(side*301,-395,120,220,194);
  floor(side*188,-475,120,175,176);
 }
 // Raised rear crescent offers another response to the low sweep.
 const crescent=[[680,240],[465,120]];
 for(const side of [-1,1])for(let i=0;i<=15;i++)floor(side*(780-i*18),550+i*14,120+i*8,160,170,
  {deckProfile:crescent,hydraClimb:true,arenaWalk:true,invisible:true});
 floor(-54,788,240,1250,198);floor(104,918,240,756,150);for(const p of covers)G.walls.push({...p,y0:120,h:170,c:'#58747a',hydraCover:true});
 // Keep the old stair footprint. Match the flat reef and meet the pass
 // just before its collision lip, with no change to the jump stones.
 const deckProfile=[[-185,120],[-962,340]];
 for(const side of [-1,1])for(let i=0;i<=22;i++)floor(side*(860-i*25),-200-i*42,120+i*10,180,180,
  {deckProfile,hydraClimb:true,arenaWalk:true,invisible:true});
 G.hydraArena.flankJumps=[];for(const side of [-1,1]){const path=[[side*510,760,240],[side*680,650,250],[side*800,490,260],[side*820,290,270],[side*820,90,280],[side*750,-100,260],[side*620,-250,220]];const steps=[path[0]];for(let j=1;j<path.length;j++){const a=path[j-1],b=path[j],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/150);for(let i=1;i<=n;i++)steps.push(a.map((v,k)=>v+(b[k]-v)*i/n));}G.hydraArena.flankJumps.push(steps);for(const q of steps)floor(...q,75,85,{flankStone:true});}
 floor(0,-1140,340,900,320);
 G.rooms=[{name:'The Hydra Ledges',x:0,z:100,y:120,w:1700,d:1750,cleared:true,encounter:false,monsters:[]}];
 G.bounds={minX:-1100,maxX:1100,minZ:-1430,maxZ:1080};G.startPos={x:0,z:510,y:120};G.lastSafe={...G.startPos};G.portalPos={x:0,z:-1140,y:340};G.goalPos={...G.portalPos};G.progressEnd=-1300;
 heads.forEach((p,i)=>{const e=spawn('grunt',p.x,p.z,false),hp=Math.round(e.maxHp*3.5);Object.assign(e,{...p,h:95,r:42,hp,maxHp:hp,boss:false,hydraChain:true,hydraIndex:i,kind:'walk',active:true,dropT:0,immobile:true,speed:0,role:null,spec:null,shot:null,ranged:false,home:null,label:'Neck restraint '+(i+1),xp:0,atkTimer:99999});if(i===0)G.boss=e;G.hydraArena.totalHp+=hp;});
 Object.assign(G.p,{...G.startPos,vy:0,vx:0,vz:0});
}
function step(G,dt,p,cue){const h=G.hydraArena;if(!h)return;dt=Math.min(.05,Math.max(0,dt));h.elapsed+=dt;h.revision++;if(h.freed){h.retreat=Math.min(1,h.retreat+dt/5);return;}
 const alive=live(G);if(!alive.length){h.second=null;h.freed=true;h.state='free';h.clock=0;cue?.('free');return;}
 // A freed head cannot finish an attack. The next living neck takes over after a short respite.
 if(!alive.some(e=>e.hydraIndex===h.head)){
  h.head=alive[0].hydraIndex;h.clock=.85;h.state='recover';h.second=null;
 }
 // A second neck winds up as the first retreats. It bites the position it saw,
 // not the player's new position. This attack never selects the vulnerable chain.
 if(h.second){
  const q=h.second;q.clock=Math.max(0,q.clock-dt);
  if(!alive.some(e=>e.hydraIndex===q.head))h.second=null;
  else if(!q.clock){
   if(q.state==='wind'){q.state='strike';q.clock=.45;cue?.('strike')}
   else h.second=null;
  }
 }
 h.clock=Math.max(0,h.clock-dt);if(h.clock)return;
 if(h.state==='recover'){// Bait the nearest living jaw. The other necks retain their alternating attacks.
  const dist=q=>Math.hypot(q.x-p.x,q.z-p.z);
  const e=h.beat%3===0?alive.reduce((a,b)=>dist(b)<dist(a)?b:a):alive[h.beat%alive.length];h.head=e.hydraIndex;h.kind=['bite','sweep','blast'][h.beat++%3];h.state='wind';h.clock=h.kind==='blast'?2:1.6;h.x=p.x;h.z=p.z;h.y=p.y;cue?.('wind');}
 else if(h.state==='wind'){h.state='strike';h.clock=.45;h.seq++;cue?.('strike');}
 else{
  h.state='recover';h.clock=3.4;cue?.('rest');
  if(h.seq%2===0&&alive.length>1){
   const other=alive.find(e=>e.hydraIndex!==h.head);
   h.second={seq:h.seq,state:'wind',kind:'bite',head:other.hydraIndex,clock:1.6,x:p.x,y:p.y,z:p.z};
   cue?.('wind');
  }
 }
}
// A chain is a fixed combat target even when its neck lunges across the reef.
// Prefer a trapped or resting link, then a nearby slack one. Never change aim or armor here.
function focus(G){
 const h=G.hydraArena;if(!h||h.freed)return null;
 let best=null,rank=-1,dist=Infinity;
 for(const e of live(G)){
  const value=root.BFBossTactics?.rule(G,e,G.p).factor??(e.hydraIndex===h.head?2:1);
  const d=G.p?Math.hypot(e.x-G.p.x,e.z-G.p.z):0;
  if(value>rank||value===rank&&d<dist){best=e;dist=d;rank=value}
 }
 return best;
}
// Follow the reef to the foot of a side ramp. The high pass is above
// open water from the middle shackle, even when the exit is visible.
function climb(G){
 const p=G.p,side=p.x<0?-1:1,x=Math.abs(p.x),z=p.z;
 const via=(u,v,y,navLabel)=>({x:side*u,z:v,y,navLabel,journeyVia:true});
 if(p.y>=330&&z<=-980)return {...G.portal,navLabel:'High pass'};
 if(z<=-120&&p.y>=145&&x>290)
  return via(365,-1030,340,'Climb the outer path');
 if(x>754&&z<=-95&&z>-310)return via(812,-313,156,'Climb the outer path');
 if(z>680&&p.y>160&&x<480)return via(515,744,240,'High ledge');
 if(z>643&&p.y>160&&x<562)return via(511,624,209,'Down to the reef');
 if(z>466&&p.y>120)return via(755,445,120,'Down to the reef');
 // Return from the rear refuge through the paved strip. Cut across
 // only at its wide end, beyond the two holes beside the bridge.
 if(z>558)return via(Math.min(x,346),495,120,'Lower landing');
 if(z>=378&&x>180&&x<489)return via(577,489,120,'Outer ledge');
 if(z>250&&x<=180)return via(0,144,120,'Center walk');
 if(z>=405)return via(588,349,120,'Outer ledge');
 if(z>225&&x>180&&x<410)return via(62,236,120,'Center walk');
 if(z>0&&x<280&&x>98)return via(0,144,120,'Center walk');
 if(x<300&&z< -464)return via(187,-405,120,'Low reef');
 if(p.x< -123&&p.x>=-323&&z>=-214&&z<=-31)return via(65,-123,120,'Center walk');
 if(x<190&&z>-335)return via(0,-405,120,'Low reef');
 if(z>-294&&x<476)return via(610,-122,120,'Outer ledge');
 if(x<476)return via(548,-399,120,'Low reef');
 if(z< -204||z> -45)return via(612,-119,120,'Outer ledge');
 return via(848,-146,120,'Foot of the climb');
}
function exposed(G,e){const h=G.hydraArena;return !!e&&!e.dead&&e.hp>0&&!!h&&!h.freed&&h.state==='recover'&&h.head===e.hydraIndex&&(h.seq||0)>0&&(!root.BFBossTactics||root.BFBossTactics.rule(G,e,G.p).factor>0);}
function lineDistance(p,a,b){const dx=b.x-a.x,dz=b.z-a.z,l=dx*dx+dz*dz,u=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/(l||1)));return Math.hypot(p.x-a.x-u*dx,p.z-a.z-u*dz);}
function blocked(p,a){return covers.some(c=>{const dx=p.x-a.x,dz=p.z-a.z;let lo=0,hi=1;for(const [v,d,min,max]of [[a.x,dx,c.x-c.w/2,c.x+c.w/2],[a.z,dz,c.z-c.d/2,c.z+c.d/2]]){if(Math.abs(d)<.001){if(v<min||v>max)return false;}else{const t1=(min-v)/d,t2=(max-v)/d;lo=Math.max(lo,Math.min(t1,t2));hi=Math.min(hi,Math.max(t1,t2));if(lo>hi)return false;}}return lo<1&&hi>0;});}
function secondHit(h,p){
 const q=h?.second;
 return !!q&&!h.freed&&q.state==='strike'&&!p.downed&&p.hp>0&&Math.hypot(p.x-q.x,p.z-q.z)<118+(p.r||16)&&Math.abs(p.y-q.y)<100;
}
function inAttack(G,p){const h=G.hydraArena;if(!h||h.freed||h.state!=='strike'||p.downed||p.hp<=0)return false;const r=p.r||16;
 if(h.kind==='bite')return Math.hypot(p.x-h.x,p.z-h.z)<150+r&&Math.abs(p.y-h.y)<110;
 if(h.kind==='sweep')return Math.abs(p.x)<820+r&&p.z>-230-r&&p.z<420+r&&p.y<215;
 const a=heads[h.head],dx=h.x-a.x,dz=h.z-a.z,len=Math.hypot(dx,dz)||1,b={x:a.x+dx/len*2200,z:a.z+dz/len*2200};return Math.abs(p.y-120)<100&&lineDistance(p,a,b)<75+r&&!blocked(p,a);
}
function snapshot(G,epoch){return {epoch,...G.hydraArena,chains:G.enemies.filter(e=>e.hydraChain).map(e=>({i:e.hydraIndex,hp:e.hp,maxHp:e.maxHp,dead:e.dead}))};}
function apply(G,s,epoch){if(!G.hydraArena||!s||s.epoch!==epoch||!Number.isFinite(s.revision)||s.revision<G.hydraArena.revision)return false;const {chains,epoch:_,...state}=s;Object.assign(G.hydraArena,state);for(const e of G.enemies)if(e.hydraChain&&(s.broken||[]).includes(e.hydraIndex)){e.dead=true;e.hp=0;}for(const q of chains||[]){const e=G.enemies.find(e=>e.hydraChain&&e.hydraIndex===q.i);if(e){e.hp=q.hp;e.maxHp=q.maxHp;e.dead=q.dead;}}return true;}
function draw({G,bx,ring},t){const h=G.hydraArena;if(!h||h.freed)return;const col=h.state==='strike'?'#e7faff':'#e8ba62';
 if(h.state==='strike'&&h.kind==='bite')for(let i=0;i<10;i++)bx(h.x+Math.sin(i*2.4)*i*10,h.y+18,h.z+Math.cos(i*2.4)*i*10,9,35,9,col);
 for(const e of live(G))if(exposed(G,e))for(let j=0;j<5;j++)bx(e.x+Math.cos(j*2)*16,e.y+40+(j*11+t*50)%52,e.z,4,8,4,'#e5f4c4');
}
const api={build,step,focus,climb,exposed,inAttack,secondHit,snapshot,apply,draw,heads,covers,blocked,live};root.BFHydra=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
