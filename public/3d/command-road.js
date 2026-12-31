/* The last road to the tower. The court still resolves through Roland
   and Cross or the challenge bell. Neither route requires an active Ally. */
(function(root){
'use strict';
const flags=g=>g.storyState?.flags||{};
const quiet=g=>flags(g)['cg.disguise']&&!flags(g)['cg.alarm'];
const reached=g=>!!flags(g)['cg.entry'];
const done=g=>!!flags(g)['cg.signal'];
const place=(x,z)=>({x,z,y:280});
const key=g=>g?.castleGates?.column;
const banners=[[-354,-6070],[354,-6070],[-318,-6812],[353,-7110]];
const covers=[[-261,-5990,107,65],[-92,-6360,173,56],[283,-6490,114,72],[-318,-6812,134,66],[195,-6986,150,61],[353,-7110,120,64]];
function install(g,m){
 const k=g.castleGates.column={
  time:0,wave:0,count:0,roads:[],crew:!!(m.frontier?.abbey?.safe||m.allyBook?.joined?.includes('sela')),lost:false
 };
 function floor(x,z,w,d){
  const b={kind:'plat',x,z,h:280,w,d,slab:38,y0:242,checkpoint:true,invisible:true,signalRoad:true};
  g.obstacles.push(b);k.roads.push(b);
 }
 floor(0,-6060,657,400);
 floor(60,-6420,818,320);
 floor(-61,-6750,952,340);
 floor(40,-7183,932,526);
 floor(0,-7543,540,194);
 floor(0,-7782,847,284);
 for(const [x,z,w,d] of covers)g.walls.push({x,z,w,d,y0:280,h:80,stand:false,invisible:true,courtWall:true,relayCover:true});
 g.walls.push({x:0,z:-7540,w:589,d:36,h:387,y0:280,invisible:true,courtWall:true,relayGate:true});
 g.storyObjects.push({key:'cg.signal',x:-186,y:280,z:-7310,kind:'signal',label:'Sever the command relay',blockedLabel:'Take down the signal guard first'});
 g.bounds.minZ=-8000;g.progressEnd=-7800;g.goalPos={...g.portalPos,...place(0,-7800)};g.portalPos={...g.goalPos};
 g._obsDirty=true;
}
const live=e=>!e.dead&&e.hp>0;
const line=g=>g.enemies.filter(e=>e.relayCompany&&live(e));
function sync(g){
 const k=key(g);if(!k||!done(g))return;
 g.walls=g.walls.filter(w=>!w.relayGate);
}
function show(g,o){return o.key!=='cg.signal'||!!key(g)&&reached(g)&&!done(g)}
function available(g){return !!key(g)&&reached(g)&&!done(g)&&key(g).wave===3&&key(g).count===0}
function ready(g){return !key(g)||done(g)}
function quest(g){
 const k=key(g);
 if(!k||!reached(g))return;
 if(done(g))return 'Follow the broken standard to the tower';
 if(!k.wave)return quiet(g)?'March under the west banner beyond the inner gate':'Take the causeway through the inner gate';
 if(available(g))return 'Sever the red signal at the north end of the causeway';
 if(k.count)return (k.wave===1?'Clear the vanguard':k.wave===2?'Break the reserve':'Defeat the signal guard')+' · '+k.count+' remaining';
 return 'Follow the west parapet to the command relay';
}
function target(g){
 const k=key(g);if(!k||!reached(g)||done(g))return;
 const p=g.p;
 // The wheel sits on a shallow ledge. Return to the center before
 // passing under the arch, clear of the drop beside the west pillar.
 if(p.z> -5250&&p.z< -4950&&Math.abs(p.x)>144)
  return {...place(0,-5100),journeyVia:true,navLabel:'Center of the gate'};
 if(p.z> -5710)return {...place(0,-5830),navLabel:'Through the gate'};
 const closest=line(g).sort((a,b)=>Math.hypot(p.x-a.x,p.z-a.z)-Math.hypot(p.x-b.x,p.z-b.z))[0];
 if(closest)return {...place(closest.x,closest.z),navLabel:'Signal guard'};
 // Stay east of the first two barricades, then turn west past them.
 if(p.z> -6410)return {...place(98,-6490),navLabel:'Causeway'};
 if(p.z> -6630)return {...place(-139,-6720),navLabel:'West parapet'};
 return available(g)?g.storyObjects.find(o=>o.key==='cg.signal'):null;
}
const ranks=[
 [['grunt',-170,-6136],['siegeknight',58,-6180],['grunt',206,-6258],['caster',134,-6450]],
 [['grunt',-182,-6587],['royalarcanist',-320,-6694],['grunt',124,-6730],['caster',42,-6715]],
 [['siegeknight',-118,-7010],['grunt',241,-7125],['royalarcanist',-270,-7190],['caster',50,-7320]]
];
function wave(g,k,j,api){
 k.wave=j;k.clear=0;
 const spare=k.crew&&j===3;
 const units=ranks[j-1];
 for(const [type,x,z] of spare?units.slice(0,-1):units){
  const e=api.spawn(type,x,z,false);
  Object.assign(e,{x,y:280,z,sx:x,sz:z,relayCompany:j,aggro:999,active:true,dropT:0});
 }
 k.count=line(g).length;
 api.toast([null,quiet(g)?'West banner accepted. Their reserve is marching away.':'Cut through the vanguard. The south arch is open behind you.',
 'Their reserve has turned onto the bridge.',spare?'The rescued crews hold the east stair. Break the signal guard!':'The signal guard is making a last stand.'][j]);
}
function tick(g,dt,api){
 const k=key(g);if(!k||!reached(g))return;
 if(done(g)){
  if(!k.lost){k.lost=true;sync(g);api.toast('The relay falls. The columns are turning back.')}
  k.out=(k.out||0)+dt;return;
 }
 if(!api.party)return;
 const party=api.party.filter(p=>p&&p.hp>0&&!p.dead&&!p.downed);
 const front=Math.min(...party.map(p=>p.z));
 if(front> -5710&&!k.wave)return;
 k.time+=dt;
 if(!k.wave){wave(g,k,1,api);return}
 const army=line(g);k.count=army.length;
 // Never strand a rank on the moat floor. Reset the same soldier at
 // its post with its current health and no second loot or XP budget.
 for(const e of army)if(e.y<195||e.z< -7520||e.z> -5590){
  Object.assign(e,{x:e.sx,y:280,z:e.sz,vy:0,vx:0,vz:0,hurtKbX:0,hurtKbZ:0,chargeT:0});
 }
 if(k.count||k.wave===3)return;
 k.clear+=dt;
 if(k.clear<1.55)return;
 if(k.wave===1&&!quiet(g)){if(front< -6070)wave(g,k,2,api)}
 else if(front< -6540)wave(g,k,3,api);
}
function wire(g){
 const {time,wave,count,crew}=key(g);return {time,wave,count,crew};
}
function apply(g,d){if(d&&key(g))Object.assign(key(g),{time:d.time,wave:d.wave,count:d.count,crew:d.crew})}
const api={install,show,available,ready,quest,target,sync,tick,wire,apply,banners,covers,quiet,done,reached};
root.BFColumn=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
