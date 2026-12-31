/* Iron Halls: two industrial approaches and a worker-safe shutdown. */
(function(root){'use strict';
const paths={
  entry:[[0,320,100],[-180,-80,100],[-525,-380,100],[-854,-478,100],[-956,-755,100],[-802,-958,100],[-478,-1010,100],[-180,-1150,100],[0,-1400,100]],
  floor:[[0,-1400,100],[-710,-1700,100],[-780,-2310,100],[-460,-2560,100],[-310,-2950,100],[0,-3520,100]],
  overhead:[[0,-1400,100],[340,-1570,148],[710,-1610,185],[1040,-1770,255],[900,-2320,300],[900,-2510,300],[660,-2830,235],[600,-3150,177],[0,-3520,100]],
  stores:[[-710,-1700,100],[-1070,-1340,138],[-1510,-1510,160],[-1820,-2070,160],[-1730,-2770,160],[-1350,-3110,135],[-860,-3130,100],[-310,-2950,100]],
  blank:[[900,-2320,300],[1390,-2440,360],[1890,-2280,375],[2060,-2680,400],[1870,-3170,400],[1430,-3440,318],[1010,-3470,253],[600,-3150,177]],
  machine:[[0,-3520,100],[220,-3830,100],[225,-4020,100],[220,-4330,100],[220,-4470,100],[0,-4550,100]],
  mold:[[-310,-2950,100],[-680,-3420,100],[-900,-4110,100],[-1200,-4570,100]],
  exit:[[0,-5060,100],[430,-5230,140],[360,-5550,180],[390,-5950,180],[0,-6140,180]],
  transfer:[[-1730,-2770,160],[-1320,-2450,245],[-900,-2320,300],[-140,-2320,300],[440,-2460,300]]
};
const f=(s,id)=>!!s.flags[id],ready=s=>f(s,'ih.line.open')&&f(s,'ih.cart');
function quest(s,G){
 if(ready(s))return G?.p?.z<=-5050?'Follow the ramp to the Great Furnace':'Cross the cart bridge to the Great Furnace';
 if(!f(s,'ih.flint.met'))return 'Speak to Flint in the receiving yard';
 if(!f(s,'ih.workers.safe')){
  const left=G?.iron?(G.iron.remote?.guards??guardCount(G)):null;
  return left==null?'Clear the station guards':left?'Defeat the station guards ('+left+' left)':'Open the shelter beside the workers';
 }
 if(!f(s,'ih.handles'))return 'Find the insulated handles in the western stores';
 if(!f(s,'ih.cart'))return 'Fit the handles to the cart brake near Jack';
 return BFIronMachinery.task(G,s);
}
function guardCount(G){
 let left=0;
 for(const e of G.enemies)if(e.ironGuard&&!e.dead&&e.hp>0)left++;
 return left;
}
function status(G){return {guards:guardCount(G),clock:G.iron.clock,workersT:G.iron.workersT,sledZ:G.iron.sledZ,sledHitCycle:G.iron.sledHitCycle??null};}
const available=(key,G,remote)=>key!=='ih.workers'||!(remote?.guards??guardCount(G));
function build({G,seg,plat,spawn,ground}){
 for(const k of ['segments','obstacles','walls','deco','rooms','enemies','pickups','projectiles','qmarks','dens','chests','healpads','movers','pads','shockwaves','trails','crumbles','geysers','springs','spikefields','torches','gates','keys','doors','plates'])G[k]=[];
 Object.assign(G,{haz:null,canyonWind:null,thorns:[],vents:[],phasers:[],debris:[],lights:[],npc:null,secret:null,secretTrigger:null,waystone:null,dashSign:null,beam:null,collapse:[],optionalMissions:[],_midSeq:0,portal:null,bonusPortal:null,bonusActive:false,vertical:true});
 G.iron={ground,clock:0,workersT:0,walks:{},steam:0,sledZ:BFIronMachinery.startZ};G.areaName='Emberdeep · Iron Halls';G.campaignLayout={revision:2011,zone:'ember',area:0};
 const floor=(x,z,y,w,d)=>plat(x,z,y,w,d,{slab:28,checkpoint:true});
 for(const [id,p]of Object.entries(paths)){const walk=[];for(let j=1;j<p.length;j++){const a=p[j-1],b=p[j],n=Math.ceil(Math.max(Math.hypot(b[0]-a[0],b[1]-a[1])/90,Math.abs(b[2]-a[2])/14));for(let i=0;i<=n;i++){const q=a.map((v,k)=>v+(b[k]-v)*i/n);floor(q[0],q[1],q[2],id==='blank'?180:260,id==='blank'?180:260);walk.push(q);}}G.iron.walks[id]=walk;}
 for(const [name,x,z,y,w,d]of [['Receiving Yard',0,200,100,1150,850],['Worker Station',0,-1400,100,950,750],['Worker Shelter',-600,-1730,100,600,420],['Western Stores',-1790,-2630,160,780,800],['Seized Work',1840,-3120,400,450,470],['Service Cart',0,-3520,100,1000,640],['Machine Controls',0,-4080,100,850,650],['Casting Floor',-1240,-4520,100,680,660],['Furnace Approach',0,-5940,180,850,750]]){floor(x,z,y,w,d);G.rooms.push({name,x,z,y,w,d,monsters:[],encounter:false,cleared:true});}
 floor(100,-2450,60,1800,1700);
 // Narrow service ledges form a loop back from the seized work, with a safe catch floor.
 for(let i=0;i<5;i++)floor(1750-i*160,-3500-i*35,400-i*42,110,110);
 floor(1300,-3580,80,1250,700);for(let i=0;i<10;i++)floor(780-i*65,-3580,80+i*2,130,170);
 for(const [x,z,y,w,d,h]of [[-680,200,50,100,1100,400],[680,200,50,100,1100,500],[-650,-710,100,100,400,330],[380,-1150,100,100,580,280],[-1030,-2400,100,100,760,440],[400,-2290,80,150,950,510],[-2250,-2600,100,120,1100,520],[2220,-3080,100,100,760,600],[-500,-3650,80,90,150,420],[-500,-4370,80,90,170,420],[520,-4200,60,90,1000,550],[-1620,-4550,40,80,900,510],[-580,-5940,80,130,1000,650],[580,-5940,80,130,1000,650]])G.walls.push({x,z,y0:y,w,d,h,caveWall:true});
 for(const [x,z,y,w,h]of [[-370,-200,100,150,270],[520,-1430,100,170,450],[-800,-2300,100,140,390],[-1920,-2880,160,160,230],[1300,-2060,80,250,650],[-280,-3970,100,150,400],[-1480,-4420,100,130,380],[380,-5900,180,120,500]])G.deco.push({theme:'ember',x,z,y0:y,w,d:w,h});
 for(const [kind,x,z,y,w,d,h]of [['forgeRack',-420,330,100,160,65,110],['forgeBench',170,120,100,210,95,62],['forgeRack',-1880,-2410,160,190,70,110],['forgeBench',1770,-3070,400,170,70,58],['forgePipe',-320,-2140,100,95,550,200],['forgePipe',-1220,-4180,100,100,360,180],['forgeRack',220,-5980,180,180,60,110]])G.deco.push({kind,x,z,y0:y,w,d,h});
 for(const [x,z,y,w,h]of [[0,-430,100,650,430],[0,-1400,100,940,570],[0,-3470,100,920,640],[0,-5960,180,850,620]])G.deco.push({kind:'forgeFrame',x,z,y0:y,w,d:65,h});
 for(const [x,z,y]of [[-420,0,100],[400,350,100],[-1800,-2490,160],[-1980,-2770,160],[-680,-1820,100],[300,-3670,100]])G.deco.push({kind:'forgeCrates',x,z,y0:y,w:95,d:80,h:70});
 for(const [x,z,y]of [[-430,-1080,100],[660,-2530,60],[-2020,-2370,160],[-260,-4220,100],[350,-5780,180]])G.deco.push({kind:'forgeLamp',x,z,y0:y,w:30,d:30,h:140});
 G.storyNpcs=[{id:'flint',name:'Flint',x:-120,z:160,y:100},{id:'jack',name:'Jack',x:-220,z:-3550,y:100}];G.ironWorkers=[0,1,2].map(i=>({id:'iron_worker'+i,name:'Worker',x:-653,z:-1495-i*68,y:100}));
 const obj=(key,label,x,z,y,kind)=>({key,label,x,z,y,kind});G.storyObjects=[obj('ih.workers','Open the worker shelter',-535,-1500,100,'shelter'),obj('ih.handles','Take the insulated handles',-1870,-2680,160,'handles'),obj('ih.cart','Fit the handles to the brake',-165,-3660,100,'cart'),obj('ih.blank','Recover Flint’s blade blank',1870,-3200,400,'blade'),obj('ih.plate','Read the machine plate',225,-4020,100,'plate'),obj('ih.mold','Open the cooled casting mold',-1310,-4710,100,'mold'),obj('ih.return','Lower the return steps',1110,-3740,80,'steps')];
 floor(0,-4090,100,900,960);
 G.iron.sledCollider={kind:'col',x:0,z:BFIronMachinery.startZ,w:132,d:88,h:180,ironSled:true,invisible:true};G.obstacles.push(G.iron.sledCollider);
 for(const [x,z,y]of [[300,100,100],[-640,-1810,103],[-898,-3130,100],[220,-3880,100]])G.healpads.push({x,z,y,r:31,charge:1,_acc:0});
 for(const [type,x,z,y,guard]of [['grunt',0,-650,100],['grunt',-90,-1420,100,true],['caster',200,-1550,100,true],['grunt',-290,-1710,100,true],['magmaskit',-680,-2150,100],['grunt',-650,-2730,100],['emberling',-1540,-2080,150],['grunt',-1900,-2650,160],['magmaskit',-1320,-3100,120],['caster',1010,-1970,280],['grunt',350,-2550,300],['emberling',1800,-2920,400],['grunt',-160,-3780,100],['caster',170,-4050,100],['magmaskit',-980,-4360,100],['grunt',130,-5620,170]]){const e=spawn(type,x,z,false);e.y=y;e.ironGuard=!!guard;}
 for(const d of G.deco)d.c=d.c||'#685744';for(const w of G.walls)w.c='#443d36';
 G.bounds={minX:-2440,maxX:2410,minZ:-6450,maxZ:850};G.progressEnd=-6250;G.startPos={x:0,z:390,y:100};G.lastSafe={...G.startPos};G.portalPos={x:0,z:-6200,y:180};G.goalPos={...G.portalPos};Object.assign(G.p,{...G.startPos,vy:0});
}
// Wait on the dry side of the molten channel. File past the crane
// before turning into the shelter, on the same clock for host and guests.
function actors(G,s){
 const safe=f(s,'ih.workers.safe'),t=safe?Math.min(1,G.iron.workersT/5):0;
 for(const [i,n]of G.ironWorkers.entries()){
  const distance=395*t+i*68,turn=Math.max(0,distance-395);
  n.z=-1495-Math.min(395,distance);
  n.x=-653+80*Math.max(0,Math.min(1,(distance-145)/105))+turn;
  n.walking=safe&&t<1;
  n._yaw=n.walking?(turn?Math.PI/2:Math.PI):!safe?Math.PI/2:0;
  // The turnout includes flat treads as well as graded faces. Cache
  // only settled positions, after the area's walk surfaces are built.
  if(G.iron.ground&&G.obstacles.grades&&n._shelterT!==t){
   const h=G.iron.ground(n.x,n.z,0,118);
   if(Number.isFinite(h))n.y=h;
   n._shelterT=t;
  }
 }
}
function sync({G,state:s,plat,openWay,toast,sound}){const k=G.iron;BFIronMachinery.sync(G,s);
 // Retire obsolete prompts only. Discovered notes stay in the Journal.
 if(f(s,'ih.workers.safe'))root.BFJournalNotice?.queue.dismiss('ih.main');
 if(f(s,'ih.flint.met')&&available('ih.workers',G,k.remote))root.BFJournalNotice?.queue.dismiss('inspect.ih.workers');
 if(f(s,'ih.handles'))root.BFJournalNotice?.queue.dismiss('inspect.ih.cart');
 if(f(s,'ih.line.open'))for(const id of ['ih.order','inspect.ih.mold'])root.BFJournalNotice?.queue.dismiss(id);
 const note=s.notes?.['ih.order'];if(note){note.title='Stop the weapon line';note.text='Push the scrap sled from behind along the track. The floor flashes before the hammer falls. If it hits the sled, wait for the strike and push again. Jam the drive gear to stop the line.';}
 if(f(s,'ih.cart')&&!k.cart){k.cart=true;k.cartVisual=0;for(let i=0;i<=9;i++)plat(0,-4430-i*70,100,270,150,{slab:28,checkpoint:true});}
 if(f(s,'ih.return')&&!k.return){k.return=true;for(let i=0;i<=9;i++)plat(1110-i*70,-3740,80+i*2,180,190,{slab:25,checkpoint:true});}
 for(const [id,msg]of [['ih.workers.safe','The workers are heading to safety.'],['ih.handles','Insulated handles found. Take them to Jack’s cart.'],['ih.cart','The cart now spans the gap.'],['ih.plate','Push the scrap sled from behind. The floor flashes before the hammer falls.'],['ih.line.open','The weapon line has stopped. The casting molds are cool.'],['ih.blank','Flint’s blade blank recovered. Return it to him in the receiving yard.'],['ih.mold','The mold opens. A Rift Shard was caught beneath the scrap.'],['ih.return','Return steps lowered to the service-cart junction.']])if(f(s,id)&&!k[id]){k[id]=true;toast?.(msg);}
 actors(G,s);if(ready(s)){G.qs['ih.halls']=1;openWay();}}
function phase(clock,i){const t=(clock+i*2.5)%5.5;return {warn:t>=2.6&&t<4,hit:t>=4&&t<4.35,t};}
function tick({G,state:s,host,players,complete,toast,hurt},dt){const k=G.iron;k.clock+=dt;k.steam=Math.max(0,k.steam-dt);if(k.cart&&k.cartVisual<1)k.cartVisual=Math.min(1,k.cartVisual+dt/1.4);if(f(s,'ih.workers.safe'))k.workersT=Math.min(5,k.workersT+dt);actors(G,s);BFIronMachinery.tick({G,state:s,host,players,complete,toast,hurt},dt);const p=G.p;if(!f(s,'ih.line.open'))for(let i=0;i<2;i++){const h=phase(k.clock,i),seq=Math.floor((k.clock+i*2.5)/5.5);if(h.hit&&Math.abs(p.x-900)<100&&Math.abs(p.z-(-2190-i*320))<75&&Math.abs(p.y-300)<30&&k['hit'+i]!==seq){k['hit'+i]=seq;hurt?.(Math.max(5,p.maxHp*.09),{x:900,z:-2190-i*320,name:'forge hammer'});}}}
function apply(G,p,s){G.iron.remote=p;G.iron.clock=p.clock;G.iron.workersT=p.workersT;if(Number.isFinite(p.sledZ)&&Math.abs(p.sledZ-G.iron.sledZ)>180)G.iron.sledZ=p.sledZ;BFIronMachinery.place(G);actors(G,s);}
const shards=s=>f(s,'ih.mold')?[{id:'ED-01',x:-1310,z:-4710,y:100}]:[];
function draw({G,state:s,bx,ring},t){const k=G.iron,stopped=f(s,'ih.line.open');BFIronMachinery.draw(G,s,bx,ring);
 // Two presses only on the optional overhead route. Mechanical lamps and floor outlines share timing.
 for(let i=0;i<2;i++){const z=-2190-i*320,h=phase(k.clock,i),height=stopped?180:h.hit?18:h.warn?150:180;if(!root.BFCampaignCraft?.has('forge-press-'+i)){for(const x of [770,1030])bx(x,435,z,22,270,30,'#373d40');bx(900,576,z,290,30,100,'#746855');bx(900,300+height,z,190,40,125,'#777a76');bx(900,485+height*.25,z,25,140,25,'#505a5e');}if(!stopped&&(h.warn||h.hit)){for(const x of [800,1000])bx(x,305,z,5,3,150,h.hit?'#ffb960':'#f6d383');for(const dz of [-75,75])bx(900,305,z+dz,200,3,5,'#f6d383');}bx(1050,355,z,14,14,14,stopped?'#93b895':h.warn?'#ffd576':'#a55324');}
 for(const o of G.storyObjects){if(o.kind==='shift'||root.BFCampaignObjects?.drawn(o))continue;if(o.returnObject)continue;const y=o.y;if(o.kind==='cart'){bx(o.x,y+13,o.z,50,26,40,'#343d40');for(const dx of [-16,16])bx(o.x+dx,y+48,o.z,9,68,11,'#788485');bx(o.x,y+78,o.z,48,8,16,f(s,'ih.cart')?'#eac786':'#26383c');if(f(s,'ih.cart'))for(const dx of [-18,18])bx(o.x+dx,y+88,o.z,10,20,12,'#d6ad63');}
 else if(o.kind==='handles'){if(f(s,'ih.handles'))continue;bx(o.x,y+30,o.z,70,55,45,'#675344');for(const dx of [-18,0,18]){bx(o.x+dx,y+64,o.z,9,40,9,'#ceae6f');bx(o.x+dx,y+86,o.z,18,8,15,'#717c80');}}
 else if(o.kind==='blade'){if(f(s,'ih.blank'))continue;bx(o.x,y+23,o.z,100,40,55,'#59463a');bx(o.x,y+46,o.z,72,5,15,'#bfc5ba');}
 else if(o.kind==='plate'){bx(o.x,y+35,o.z,12,70,12,'#48423a');bx(o.x,y+75,o.z,115,52,8,'#c3b391');bx(o.x-35,y+74,o.z+6,36,6,3,'#333c3b');bx(o.x+17,y+74,o.z+6,36,6,3,'#333c3b');bx(o.x-36,y+88,o.z+6,14,14,3,'#695440');bx(o.x+34,y+88,o.z+6,23,14,3,'#333c3b');}
 else if(o.kind==='mold'){bx(o.x,y+20,o.z,140,40,90,'#4e4e4b');bx(o.x+(f(s,'ih.mold')?90:0),y+44,o.z,145,9,95,'#777368');}
 else {bx(o.x,y+28,o.z,45,56,38,'#54534b');bx(o.x,y+60,o.z,68,7,12,'#bda077');}}
 // The cart visibly rolls from its brake post into the crossing, then unfolds its deck.
 const roll=k.cart?Math.min(1,k.cartVisual||0):0,ease=roll*roll*(3-2*roll),cx=0,cz=-3590-1160*ease,deck=200+400*Math.max(0,(roll-.65)/.35);bx(cx,99,cz,240,8,deck,'#545a5a');for(const dx of [-108,108]){bx(cx+dx,120,cz,12,42,deck+12,'#a79676');bx(cx+dx,143,cz,19,6,deck+12,'#d1b77a');for(const dz of [-deck*.36,deck*.36])bx(cx+dx*1.12,105,cz+dz,25,28,38,'#252c30');}const ties=Math.max(2,Math.round(deck/95));for(let j=0;j<=ties;j++)bx(cx,105,cz-deck*.45+j*deck*.9/ties,215,5,13,j%2?'#6e7370':'#848582');
 for(let j=0;j<5;j++){const z=-3770-j*125;bx(-340,155,z,45,45,90,'#493c31');bx(-340,181,z,26,5,65,stopped?'#7d6550':'#e29b50');}if(k.steam>0)for(let j=0;j<4;j++)bx(0,190+j*25,-4250,40+j*20,20,35+j*15,'#bdc0b7','#bdc0b7',k.steam*.35);
 for(const n of G.storyNpcs){if(n.id==='flint'?!f(s,'ih.flint.reward'):!f(s,'ih.cart')){bx(n.x,n.y+83+Math.sin(t*2)*2,n.z,5,13,5,'#e3cb8b');bx(n.x,n.y+72,n.z,5,4,5,'#e3cb8b');}}
}
const api={paths,quest,ready,status,available,build,sync,tick,phase,apply,actors,shards,draw};root.BFIronHalls=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
