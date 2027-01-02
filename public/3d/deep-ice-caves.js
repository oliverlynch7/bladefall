/* Deep Ice Caves: authored rescue, waterworks and optional climbing routes. */
(function(root){'use strict';
const paths={
  entry:[[0,300,340],[195,78,320],[105,-220,295],[-95,-444,272],[-48,-620,254],[180,-720,240],[-120,-1040,240],[0,-1400,240]],
  laboratory:[[0,-1400,240],[-430,-1500,240],[-540,-1750,270],[-850,-1860,300],[-1350,-2250,300]],
  // The low crossing ended inside the dividing wall. The upper shelf turns
  // back past the wreck above it, then descends behind the laboratory.
  west:[[-120,-1040,240],[-510,-1110,257],[-727,-1000,285],[-815,-675,334],[-754,-324,373],[-946,-58,411],[-1410,111,462],[-1735,36,492],[-1920,-216,505],[-2110,-502,486],[-2070,-949,456],[-1790,-1240,412],[-1750,-1550,369],[-1915,-1770,333],[-1740,-2240,300],[-1350,-2250,300]],
  notes:[[-1350,-2250,300],[-1740,-2240,300],[-2230,-2430,245],[-2250,-2800,210],[-1890,-3240,180],[-1260,-3460,140],[-810,-3520,150],[-360,-3480,180]],
  descent:[[-1350,-2250,300],[-905,-2460,300],[-590,-2630,245],[-310,-2850,197],[-493,-3170,172],[-360,-3480,180],[0,-3500,180],[0,-3780,180]],
  hugo:[[0,-1400,240],[530,-1480,180],[1080,-1150,152],[1490,-1530,100],[1230,-2020,100],[1450,-2410,100]],
  rope:[[1672,-2450,100],[1672,-2860,100],[1510,-3060,124],[1450,-3280,140],[800,-3500,140],[0,-3500,180]],
  lookout:[[1490,-1530,100],[1790,-1320,140],[2060,-1040,188],[2430,-1000,241],[2620,-1290,282],[2450,-1670,310],[2310,-1960,287],[2480,-2310,270],[2510,-2680,238],[2130,-2740,215],[2115,-2950,192],[1940,-3180,170],[1450,-3280,140]],
  channels:[[-360,-3480,180],[-860,-3710,116],[-1270,-3880,80],[-1350,-4300,80]],
  lower:[[-1350,-4960,80],[-1350,-5310,80]],
  waterfall:[[800,-3500,140],[1620,-3740,200],[2020,-4200,290],[1680,-4650,380],[1300,-4900,440],[1050,-4900,440]],
  ledge:[[1050,-4900,440],[940,-5080,470],[740,-5140,500],[540,-5100,520]],
  recovery:[[1050,-4900,360],[850,-4730,300],[550,-4720,230],[0,-4860,180]],
  exit:[[0,-4450,180],[0,-4860,180],[220,-5100,180],[0,-5460,180]]
};
// The side-channel reward is reached by climbing around the spill mouth, not toggling pipe switches.
const serviceLedges=[[-1600,-4290,95,190],[-1760,-4405,125,132],[-1680,-4530,155,118],[-1540,-4620,185,138],[-1360,-4555,215,160]];
const flag=(s,k)=>!!s.flags[k];
// The pack can be recovered on the west trail before reaching the guards.
// Keep old cleared checkpoints open. A new rescue must actually free Ellis.
const ready=(s,g)=>flag(s,'ic.ellis.lead')&&flag(s,'ic.lock.open')&&(flag(s,'ic.free')||!!g?.qs?.['ic.caves']);
// If someone starts pumping on a detour, help them finish the crossing
// before pointing back to the rescue. Leaving the controls restores the quest.
function atControls(s,p){
 return !!(s.items?.['ic.lock.level']&&p&&Math.abs(p.x)<320&&p.z< -3570&&p.z> -4650&&!flag(s,'ic.lock.open'));
}
function quest(s,g){
 const p=g?.p;
 if(ready(s,g))return 'Reach the north cavern — three Legion officers guard the exit';
 if(!atControls(s,p)){
  if(!flag(s,'ic.free')){
   if(p&&Math.hypot(p.x+1330,p.z+2230)<625){
    const guards=(g.iceCaves?.remote||status(g)).guards;
    return guards?'Defeat the guards holding Ellis · '+guards+' left':'Open the lock beside Professor Ellis';
   }
   return 'Reach the hidden laboratory and release Ellis';
  }
  if(!flag(s,'ic.ellis.met')&&!flag(s,'ic.notes'))return 'Speak to Professor Ellis in the laboratory';
  if(!flag(s,'ic.notes'))return 'Follow the loose pages west to Ellis’s pack';
  if(!flag(s,'ic.ellis.lead'))return 'Bring the sealed notes back to Ellis';
 }
 const level=s.items['ic.lock.level']||0,frozen=flag(s,'ic.lock.frozen');
 if(p&&(p.z> -3240||p.x< -780))return 'Follow the tunnel down to the waterworks';
 if(level>=3||frozen&&level!==2)return 'Release excess water at the near sluice';
 if(frozen)return 'Cross the frozen sheet and open the far drain';
 if(level===0)return 'Use the pump to raise the float to the middle marks';
 if(level===1)return 'Pump again to reach the middle marks';
 return p&&p.z< -3985&&p.y>130?'Turn the freeze valve on the float':'Jump to the float and freeze the channel';
}
function status(G){return {guards:G.enemies.filter(e=>e.iceGuard&&!e.dead&&e.hp>0).length,rescueT:G.iceCaves.rescueT};}
function available(key,G,remote){
 if(key==='ic.free')return !(remote||status(G)).guards;
 const s=G.storyState||{},level=s.items?.['ic.lock.level']||0,frozen=!!s.flags?.['ic.lock.frozen'];
 if(key==='ic.lock.1')return !frozen&&level<3;
 if(key==='ic.lock.2')return !frozen&&level===2;
 if(key==='ic.lock.reset')return level>=3||frozen&&level!==2;
 return true;
}
function build({G,seg,plat,solid,spawn}){
 for(const k of ['segments','obstacles','walls','deco','rooms','enemies','pickups','projectiles','qmarks','dens','chests','healpads','movers','pads','shockwaves','trails','crumbles','geysers','springs','spikefields','torches','gates','keys','doors','plates'])G[k]=[];
 Object.assign(G,{haz:null,canyonWind:null,thorns:[],vents:[],phasers:[],debris:[],lights:[],npc:null,secret:null,secretTrigger:null,waystone:null,dashSign:null,beam:null,collapse:[],optionalMissions:[],_midSeq:0,portal:null,bonusPortal:null,bonusActive:false,vertical:true});
 G.iceCaves={walks:{},rescueT:0,water:0,sideWater:0,wet:0,channelDrop:0,channelKnown:false};G.areaName='Frostfell · Deep Ice Caves';G.campaignLayout={revision:2010,zone:'frost',area:1};
 const floor=(x,z,y,w,d,extra)=>plat(x,z,y,w,d,{slab:24,checkpoint:true,iceCaveFloor:true,...extra});
 for(const [id,p]of Object.entries(paths)){const walk=[];for(let j=1;j<p.length;j++){const a=p[j-1],b=p[j],n=Math.ceil(Math.max(Math.hypot(b[0]-a[0],b[1]-a[1])/(id==='ledge'?145:85),Math.abs(b[2]-a[2])/(id==='ledge'?35:13)));for(let k=0;k<=n;k++){const q=a.map((v,i)=>v+(b[i]-v)*k/n);floor(q[0],q[1],q[2],id==='ledge'?100:id==='channels'?200:270,id==='ledge'?100:id==='channels'?200:270,{jumpOnly:id==='ledge'});walk.push(q);}}G.iceCaves.walks[id]=walk;}
 const rooms=[['Cave Mouth',0,240,340,720,700],['Crystal Junction',0,-1400,240,780,600],['Hidden Laboratory',-1350,-2240,300,1050,650],['Fallen Research Pack',-2250,-2820,200,540,430],['Broken Ice Shelf',1450,-2490,100,560,650],['Waterworks',0,-3570,180,860,700],['Lower Controls',-1350,-4210,80,590,430],['Sealed Channel',-1350,-5320,80,620,560],['North Junction',0,-4790,180,740,860],['Officer Approach',0,-5470,180,760,450]];
 for(const [name,x,z,y,w,d]of rooms){G.rooms.push({name,x,z,y,w,d,monsters:[],encounter:false,cleared:true});if(name==='Broken Ice Shelf'){
   // Three banks around a sunken pocket. The through trail and the
   // explorer's route follow the right bank, never the ice below him.
   const banks=G.rooms.at(-1).banks=[[x,-2360,560,390],[1260,-2695,180,280],[1635,-2695,190,280]];
   for(const [u,v,w,d]of banks)floor(u,v,y,w,d);
   floor(1445,-2695,42,190,280,{checkpoint:false});
   // A standard jump rises 36. Two broken footholds give a player
   // who falls in a way out either side of Hugo before the rescue.
   floor(1495,-2748,71,94,92,{checkpoint:false});
   floor(1445,-2574,70,190,38,{checkpoint:false});
  }else floor(x,z,y,w,d);}
 floor(2480,-2310,270,314,265);
 for(const [x,z,y,w]of serviceLedges)floor(x,z,y,w,w,{checkpoint:false,iceServiceLedge:true});
 // True cave walls and a few high roofs frame rooms; the renderer handles camera occlusion.
 for(const [x,z,y,w,d,h]of [[-540,200,200,260,850,540],[530,40,200,280,800,600],[-420,-680,70,170,480,620],[610,-990,100,300,320,650],[-1430,-760,100,850,250,600],[-2320,-1710,150,340,750,550],[-1580,-2810,70,550,200,730],[-540,-2220,150,240,480,610],[1920,-2340,0,260,930,740],[1020,-2410,0,220,480,670],[-860,-3180,0,350,380,680],[-1970,-4040,0,320,900,850],[-1950,-5250,0,360,650,860],[600,-4120,0,280,820,780],[-550,-4770,0,200,780,820],[2540,-4240,0,330,850,870],[2050,-4980,100,400,650,930],[-590,-5540,0,230,580,830]])G.walls.push({x,z,y0:y,w,d,h,caveWall:true});
 for(const [x,z,y,w,d]of [[0,220,900,900,660],[-1350,-2240,950,1150,800],[1450,-2490,900,770,660],[0,-3570,1080,950,700],[-1350,-5310,950,840,600]])G.deco.push({kind:'caveroof',x,z,y0:y,w,d,h:65,c:'#86b9cb'});
 for(const [x,z,y,w,h]of [[-350,-1440,240,60,130],[280,-1300,240,50,95],[-1860,-2430,300,70,180],[1700,-2560,100,65,150],[-1630,-4180,80,80,150],[2100,-4440,340,65,120],[210,-4800,180,55,135]])G.deco.push({theme:'frost',x,z,y0:y,w,d:w,h,c:'#81b5cc'});
 for(let i=0;i<8;i++)G.deco.push({theme:'frost',x:1800+i*29,z:-4540+(i%3)*17,y0:20,w:47,d:62,h:450-i*22,c:i%2?'#8bc7d4':'#b3dfe7'});
 // Workbenches and shelves are placed off the two lab approaches.
 for(const [x,z,w,d,h]of [[-1220,-2420,210,85,48],[-1580,-2420,180,65,50],[-1660,-2080,200,45,125]])G.deco.push({kind:'iceResearch',x,z,y0:300,w,d,h,c:'#796b55'});
 const obj=(key,label,x,z,y,kind='lever')=>({key,label,x,z,y,kind});
 G.storyNpcs=[{id:'ellis',name:'Professor Ellis',x:-1330,z:-2230,y:300},{id:'hugo',name:'Hugo',x:1450,z:-2625,y:42,range:285,task:'stranded'}];
 G.storyObjects=[obj('ic.pages','Read the dropped research page',-80,-1020,240,'paper'),obj('ic.free','Release Professor Ellis',-1210,-2210,300,'lock'),obj('ic.notes','Recover the sealed notes',-2250,-2820,210,'pack'),obj('ic.lock.clue','Read the waterworks plate',-170,-3670,180,'plate'),obj('ic.hugo.find','Call down to the explorer',1430,-2450,100,'call'),obj('ic.hugo.brace','Brace the winch',1320,-2525,100,'brace'),obj('ic.rope','Take the spare rope',2480,-2310,270,'rope'),obj('ic.hugo.rope','Lower the rope',1560,-2525,100,'rope'),obj('ic.channel.clue','Read the lower channel marks',-1430,-4210,80,'plate'),obj('ic.channel.plug','Release the hanging spill plug',-1292,-4560,215,'plugPin')];
 for(const [i,name,x,z]of [[1,'Pump water into the float',-160,-3850],[2,'Freeze the channel from the float',85,-4110],[3,'Open the far drain gate',120,-4500]])G.storyObjects.push({...obj('ic.lock.'+i,name,x,z,180,['fill','freeze','drain'][i-1]),blockedText:i===1?'The channel is frozen. Open the far drain to clear it.':i===2?'Raise the float to the middle bank marks before freezing.':'Cross the ice sheet to reach the far drain.'});
 G.storyObjects.push({...obj('ic.lock.reset','Release excess water',130,-3840,180,'drain'),blockedText:'Use this sluice if the float rises above the middle marks.'});
 // A real floating work platform and temporary sheet turn the water puzzle into a crossing.
 G.iceCaves.float={iceFloat:true,x:0,x0:0,z:-4095,w:210,d:210,h:0,px:0,py:0,amp:0,sp:0,ph:0};
 G.iceCaves.sheet={iceSheet:true,x:0,x0:0,z:-4290,w:220,d:260,h:-80,px:0,py:-80,amp:0,sp:0,ph:0};
 G.movers.push(G.iceCaves.float,G.iceCaves.sheet);
 for(const [x,z,y]of [[190,-1280,240],[-990,-2300,300],[230,-3450,180],[140,-4750,201]])G.healpads.push({x,z,y,r:31,charge:1,_acc:0});
 for(const [type,x,z,y,guard]of [['frostling',320,-628,256],['frostling',200,-1380,240],['frostling',-2070,-949,456],['grunt',-1250,-2310,300,true],['caster',-1570,-2300,300,true],['grunt',-1100,-2100,300,true],['frostling',-2120,-2620,220],['frostling',1100,-2010,100],['frostling',1530,-2060,100],['frostlobber',2020,-3140,170],['grunt',-100,-3500,180],['caster',140,-3680,180],['frostling',-1310,-4130,80],['frostling',1800,-4000,255],['frostlobber',1750,-4530,350],['grunt',120,-5020,180]]){const e=spawn(type,x,z,false);e.y=y;e.iceGuard=!!guard;}
 seg(0,-4200,500,640,{icePool:true});seg(-1350,-4680,400,590,{icePool:true});
 G.bounds={minX:-2660,maxX:2750,minZ:-5800,maxZ:700};G.progressEnd=-5610;G.startPos={x:0,z:300,y:340};G.lastSafe={...G.startPos};G.portalPos={x:0,z:-5550,y:180};G.goalPos={...G.portalPos};Object.assign(G.p,{...G.startPos,vy:0});
}
// Walk out on the same ice the player uses. The junction landing is
// beside the approach, clear of the pump, healing pad and return path.
const wayOut=[[1450,-2500,100],[1530,-2420,100],...paths.rope.slice(0,-1),[531,-3440,154]];
const climbTime=3.7;
function bankHeight(x,z,y){
 const floor=root.__BF3?.floorAt?.(x,z,0,y+28);
 return Number.isFinite(floor)&&Math.abs(floor-y)<28?floor:y;
}
function actors(G,s){
 const h=G.storyNpcs.find(n=>n.id==='hugo');if(!h)return;
 if(!flag(s,'ic.hugo.free')){
  Object.assign(h,{x:1450,z:-2625,y:42,task:'stranded',range:285,walking:false,_yaw:0,available:true,haul:null});
  return;
 }
 const t=G.iceCaves.rescueT;
 h.range=112;h.available=t>=climbTime;
 if(!h.available){
  const ease=u=>{u=Math.min(1,Math.max(0,u));return u*u*(3-2*u)};
  const a=ease((t-.65)/.84),b=ease((t-1.54)/.85),over=ease((t-2.35)/1.1);
  Object.assign(h,{task:'climb',walking:false,_yaw:0,x:1450,
   y:42+32*a+36*b-10*over,z:-2625+125*over,
   haul:{weight:ease((t-.32)/.45)*(1-over),pull:a+b}});
  return;
 }
 h.haul=null;h.task='return';
 let left=Math.max(0,(t-climbTime-.6)*155);
 for(let i=1;i<wayOut.length;i++){
  const [x,z,y]=wayOut[i-1],[u,v,w]=wayOut[i],length=Math.hypot(u-x,v-z);
  if(left<length){
   const m=left/length;
   const a=x+(u-x)*m,b=z+(v-z)*m;
   Object.assign(h,{x:a,z:b,y:bankHeight(a,b,y+(w-y)*m),walking:left>0,_yaw:Math.atan2(u-x,v-z)});
   return;
  }
  left-=length;
 }
 const [x,z,y]=wayOut.at(-1);
 Object.assign(h,{x,y:bankHeight(x,z,y),z,walking:false,_yaw:undefined});
}
function rescueHint(f){
 if(f['ic.hugo.reward'])return 'Hugo is safe';
 if(f['ic.hugo.free'])return 'Talk to Hugo on the way to the waterworks';
 if(!f['ic.hugo.brace'])return 'Brace the winch on the left of the broken shelf';
 return f['ic.rope']?'Lower the rope on the right side of the winch':'Follow the orange flags up to the spare rope';
}
function sync({G,state:s,plat,openWay,toast,sound}){const k=G.iceCaves,f=s.flags;if(!k)return;
 // Retire instructions as their job ends. The original notes stay in the Journal.
 const dismiss=id=>root.BFJournalNotice?.queue.dismiss(id);
 if(f['ic.free']&&!k['ic.free.seen']){dismiss('ic.pages');dismiss('inspect.ic.free')}
 if(f['ic.notes']&&!k['ic.notes.seen'])dismiss('ic.notes.quest');
 if(!k.pumping&&(s.items['ic.lock.level']||f['ic.lock.open'])){
  k.pumping=true;dismiss('ic.emberdeep');dismiss('ic.lock');
 }
 if(f['ic.lock.open']){
  if(!k['ic.lock.open.seen'])dismiss('ic.lock');
  else if((f['ic.free']&&!k['ic.free.seen'])||(f['ic.notes']&&!k['ic.notes.seen']))dismiss('ic.lock.open');
 }
 if(!k.rescueKnown){
  k.rescueKnown=true;
  // On a restored room there is no new rope drop to replay.
  if(f['ic.hugo.free']&&!k.remote)k.rescueT=30;
 }
 if(f['ic.hugo.brace'])dismiss('ic.hugo');
 if(f['ic.hugo.free']||f['ic.rope'])dismiss('ic.hugo.quest');
 if(!k.channelKnown){k.channelKnown=true;k.channelDrop=f['ic.channel.open']?1:0;}
 if(s.notes['ic.lock'])s.notes['ic.lock'].text="The middle marks meet both banks. Pump until the float reaches them, jump aboard, freeze the water, then cross to the drain on the far bank. Draining at the wrong height clears the channel safely.";if(s.notes['ic.channel']){s.notes['ic.channel'].title='The hanging spill plug';s.notes['ic.channel'].text='Spring water is spilling into the basin. Climb the service ledges along the west wall and release the stone plug above the spill. The water will reach the chiller and freeze a path to the side chamber.';}
 for(const [id,x,z,y,w,d]of [['ic.lock.open',0,-4180,180,270,730],['ic.channel.open',-1350,-4680,80,250,680]])if(f[id]&&!k[id]){k[id]=true;plat(x,z,y,w,d,{slab:26,checkpoint:true,iceBridge:true});}
 for(const [id,msg]of [['ic.pages','A boot print smears the page. “Ellis, west laboratory.”'],['ic.free',f['ic.notes']?f['ic.lock.open']?'Ellis is safe. The way north is open.':'Ellis is safe. Ask about the notes or go to the waterworks.':'Ellis is free. Speak to him before leaving the laboratory.'],['ic.notes',!f['ic.free']?'Notes recovered. The Legion still has Ellis in the laboratory.':f['ic.ellis.lead']?'The shipments come from Emberdeep. Ask Ellis about his work or continue north.':'Sealed notes recovered. Show them to Ellis for the next lead.'],['ic.lock.clue','Pump until the float meets the middle marks, then cross it to reach the freeze valve. The drain is on the far bank.'],['ic.channel.clue','The spring drains through an open spill. Climb the west service ledges to release the hanging stone plug.'],['ic.hugo.brace',f['ic.rope']?'Winch ready. Lower the rope on the right.':'Winch ready. Follow the orange flags to the rope.'],['ic.rope',f['ic.hugo.found']?'Take the rope back to Hugo.':'The rope fits the winch at the broken shelf.'],['ic.hugo.free','Hugo is safe. Talk to him on the way to the waterworks.'],['ic.lock.open',!f['ic.free']?'The bridge holds. Free Ellis in the laboratory.':!f['ic.ellis.lead']?'The bridge holds. Recover Ellis’s notes before leaving.':'The main ice crossing is stable. The north cavern is open.'],['ic.channel.open','The plug diverts the spring to the chiller. The side channel freezes into a path.']])if(f[id]&&!k[id+'.seen']){k[id+'.seen']=true;toast?.(msg);}
 actors(G,s);if(ready(s,G)){G.qs['ic.caves']=1;openWay();}
}
function tick({G,state:s,host,toast},dt){const k=G.iceCaves;if(flag(s,'ic.hugo.free'))k.rescueT=Math.min(30,k.rescueT+dt);actors(G,s);
 const level=s.items['ic.lock.level']||0,main=flag(s,'ic.lock.open')?0:level*88,side=flag(s,'ic.channel.open')?0:52;k.water+=(main-k.water)*Math.min(1,dt*2);k.sideWater+=(side-k.sideWater)*Math.min(1,dt*2);if(flag(s,'ic.channel.open'))k.channelDrop=Math.min(1,k.channelDrop+dt*1.25);k.float.h=flag(s,'ic.lock.open')?180:k.water+8;k.sheet.h=flag(s,'ic.lock.open')?180:flag(s,'ic.lock.frozen')?level*88+8:-80;
 const p=G.p,wet=p.hp>0&&!p.downed&&p.y<35&&((Math.abs(p.x)<295&&p.z<-3810&&p.z>-4540)||(p.x>-1840&&p.x<-1050&&p.z<-4310&&p.z>-5000));k.wet=wet?k.wet+dt:0;
 if(k.wet>1){const side=p.x<-600;Object.assign(p,{x:side?-1350:0,z:side?-4200:-3620,y:side?80:180,vy:0,vx:0,vz:0,onGround:true});k.wet=0;toast?.('The safety steps bring you back to the dry controls.');}
}
function apply(G,p,s){G.iceCaves.remote=p;G.iceCaves.rescueT=p.rescueT||0;actors(G,s);}
function shards(s){return [...(flag(s,'ic.channel.open')?[{id:'FF-04',x:-1350,z:-5400,y:80}]:[]),{id:'FF-05',x:540,z:-5100,y:520}];}
function draw({G,state:s,bx},t){const k=G.iceCaves;if(!k)return;const f=s.flags;
 // Basins have opaque floors, a visible changing waterline and dry controls.
 for(const [x,z,width,h,step,done]of [[0,-4200,450,k.water,s.flags['ic.lock.frozen']?2:0,f['ic.lock.open']],[-1350,-4680,360,k.sideWater,0,f['ic.channel.open']]]){if(!done){bx(x,4+h,z,width,5,570,step===2?'#9cdae5':'#28576a');for(let i=0;i<5;i++)bx(x-width*.35+i*width*.17,8+h,z+(step===2?0:Math.sin(t+i)*5),30,2,160,'#568fa2');}for(const dx of [-width/2,width/2])bx(x+dx,32,z,14,64,590,'#648c9a');}
 // Fixed depth marks align with the banks; water/ice changes independently of button order.
 for(const x of [-226,226])bx(x,136,-4070,10,272,15,'#648c9a');
 for(let i=1;i<=3;i++){bx(-226,i*88+4,-4070,20,7,95,i===2?'#ffe6a0':'#8aa6b0');bx(226,i*88+4,-4070,20,7,95,i===2?'#ffe6a0':'#8aa6b0');}
 const diverted=!!f['ic.channel.open'],cyan='#7ee0ed',dry='#49636d';
 // The spring is always running. Dropping the plug shuts the spill and lights the chiller feed.
 bx(-1510,88,-4320,18,12,210,cyan);bx(-1350,88,-4410,330,12,18,cyan);
 bx(-1350,86,-4530,18,12,230,diverted?dry:cyan);bx(-1190,88,-4550,18,12,280,diverted?cyan:dry);
 bx(-1190,92,-4680,60,18,60,diverted?'#e0fbff':dry);bx(-1350,83,-4660,110,5,80,diverted?'#253d49':cyan);
 for(const [x,z,y,w]of serviceLedges){for(const dx of [-w*.36,w*.36])bx(x+dx,y+5,z-w*.42,12,7,17,'#ead29a');bx(x,y+5,z+w*.42,w-18,5,8,'#a7dce0');}
 const drop=diverted?k.channelDrop:0,plugY=250-164*drop,plugZ=-4720;
 bx(-1350,plugY,plugZ,104,54,88,'#81949e');bx(-1350,plugY+29,plugZ,90,8,80,'#c9dce0');
 for(const dx of [-65,65])bx(-1350+dx,324,plugZ,14,70,16,'#5e7280');bx(-1350,363,plugZ,160,11,24,'#a9bdbe');
 if(!diverted)for(let i=0;i<5;i++)bx(-1350,287+i*13,plugZ,7,9,7,'#c6b788');
 for(const o of G.storyObjects){if(root.BFCampaignObjects?.drawn(o))continue;if(['fill','freeze','drain'].includes(o.kind)&&root.BFCampaignCraft?.has('waterworks-base-'+G.storyObjects.filter(q=>['fill','freeze','drain'].includes(q.kind)).indexOf(o)))continue;const y=o.kind==='freeze'?(k.float?.h??o.y):o.y;
  if(o.kind==='plugPin'){if(diverted)continue;bx(o.x,y+22,o.z,38,44,38,'#637987');bx(o.x,y+49,o.z,50,8,44,'#c6ab72');bx(o.x,y+61,o.z,9,20,8,'#e3ca8c');bx(o.x+14,y+68,o.z,38,6,7,'#efd99e');}
  else if(['fill','freeze','drain'].includes(o.kind)&&!root.BFCampaignCraft?.has('waterworks-base-'+G.storyObjects.filter(q=>['fill','freeze','drain'].includes(q.kind)).indexOf(o))){bx(o.x,y+26,o.z,52,52,48,'#596f75');bx(o.x,y+59,o.z,56,10,54,'#bab79a');const count=['fill','freeze','drain'].indexOf(o.kind)+1;for(let i=0;i<count;i++)bx(o.x-12+i*12,y+31,o.z+26,5,25,3,'#efe4b9');bx(o.x,y+78,o.z,8,30,8,'#a8864d');if(o.kind==='fill'){bx(o.x-38,y+36,o.z,15,72,15,'#8b9c9e');bx(o.x-24,y+76,o.z,43,12,15,'#8b9c9e');bx(o.x-2,y+66,o.z,12,20,12,'#629fb5');}else if(o.kind==='freeze'){for(const dx of [-14,0,14])bx(o.x+dx,y+86-Math.abs(dx)*.6,o.z,8,40-Math.abs(dx),8,'#c5e8f0');}else{bx(o.x,y+86,o.z,62,7,12,'#a8864d');for(const dx of [-27,27])bx(o.x+dx,y+78,o.z,7,23,12,'#a8864d');}}
  else if(o.kind==='paper'||o.kind==='plate'){bx(o.x,y+30,o.z,14,60,14,'#665644');bx(o.x,y+65,o.z,92,48,8,'#c9c1a2');for(let i=0;i<3;i++)bx(o.x,y+53+i*10,o.z+6,61-i*10,3,2,'#4b5660');}
  else if(o.kind==='pack'){if(!f['ic.notes']){bx(o.x,y+20,o.z,58,40,43,'#796553');bx(o.x,y+42,o.z,34,5,28,'#ddd0ac');bx(o.x,y+46,o.z,11,4,9,'#a84f3f');}}
  else if(o.kind==='rope'){if(o.key==='ic.rope'&&f['ic.rope'])continue;for(let i=0;i<6;i++)bx(o.x,y+6+i*4,o.z,42-i%2*8,4,30+i%2*8,'#bcaa7b');}
  else {bx(o.x,y+24,o.z,45,48,35,'#59717a');bx(o.x,y+51,o.z,65,8,12,'#bdac80');}
 }
 // The rescue rig is built once in the cave art. Only the line and
 // Hugo move with the rescue clock.
 if(!f['ic.free']&&!root.__FROST_ART_ACTIVE){for(const dx of [-22,22])bx(-1330+dx,326,-2230,9,12,10,'#59626b');bx(-1330,325,-2217,40,5,5,'#879399');}
 // The frozen waterfall bends around the ledges; narrow shelves remain visible.
 // Faceted waterfall crystals are instanced by the Frostfell renderer.
 for(const [x,z,y]of [[-20,-650,290],[-560,-1680,270],[-1000,-2120,300]])for(let j=0;j<3;j++)bx(x+j*15,y+3,z+j*22,14,2,20,'#d4cfb8');
 if(root.BFAerth?.shot?.kind==='haul'||root.BFAerth?.shot?.kind==='paper'||root.BFHubDialogue?.active)return;
 for(const n of G.storyNpcs){if(n.id==='ellis'?!f['ic.ellis.lead']:(f['ic.hugo.found']&&!f['ic.hugo.reward'])){bx(n.x,n.y+83+Math.sin(t*2)*2,n.z,5,13,5,f['ic.notes']||f['ic.hugo.free']?'#b8e2b2':'#e3cb8b');bx(n.x,n.y+72,n.z,5,4,5,'#e3cb8b');}}
}
const api={build,paths,serviceLedges,ready,atControls,quest,status,available,sync,tick,actors,apply,shards,draw,climbTime,rescueHint,wayOut};root.BFIceCaves=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
