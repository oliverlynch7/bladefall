// Bellbridge is the Waystation. Progress is derived from banked campaign clears.
// Heroes from before this opening already had access to the whole Waystation.
window.BFBellbridge=(()=>{
 const news=[
  'The gates are open. Thomas and the neighbors reached Bellbridge. The Beastkeeper has led the animals to the market pens.',
  'The Smith came home with the prisoners. The forge is lit again in Bellbridge Market.',
  'The Stylist is back at work. With the Smith’s tools, the freed masons have shored up the watchtower stairs. The high road to Frostfell is open.',
  'The patrol has cleared the canyon. Foreman Bram has reopened the freight line behind the Watchtower bell.',
  'New iron from the furnace has replaced the broken winch. The harbor bridge is down. Take ship for Storm Coast.',
  'The shipping lanes are clear. The Sunspire ferry sails from Tidewatch.',
  'From the watchtower the sentries have marked a way to Castle Duskmoor.'
 ];
 const gates=window.BFDepartures.sites;
 const district=i=>[3,4,7].includes(i)?'Watchtower':i===5||i===6?'Tidewatch':['Briar Gate','Windward Ward','Shieldfields'][i];
 const height=z=>Math.min(72,Math.max(0,(-z-650)/5));
 function build(g,m){
  const cleared=(n,id)=>!m.bellbridge||m.zoneMax>=n||!!m.zoneDone?.[id];
  const city=g.hubArt.city={beacons:m.zoneMax||0,watch:cleared(3,'keep'),port:cleared(5,'ember'),smith:cleared(2,'hollow'),rails:[],fixtures:[],plots:[]};
  city.chapter=m.zoneDone?.castle||m.ngPlus>0?8:Math.min(7,Math.max(1,m.zoneMax||0));
  g.hubLayout='bellbridge-'+city.chapter+'-'+[city.smith,city.watch,city.port].map(Number).join('');
  g.hubNpcs=g.hubNpcs.filter(n=>(n.id!=='anvil'||city.smith)&&(n.id!=='keeper'||city.watch));
  // The drill yard faces the north road. Keep the full width of the east street clear.
  Object.assign(g.hubNpcs.find(n=>n.id==='drillmaster'),{x:609,z:-289});
  // One shoreline, three inland roads, one river. Terrain and its collision
  // share these parcels. Edges disappear wherever two walkable parcels touch.
  g.gates=g.gates.filter(q=>!q.side).filter(q=>{
   const [x,z]=gates[q.zi];Object.assign(q,{x,z,y:height(z),road:q.zi<3,district:district(q.zi)});
   return q.zi<3||([5,6].includes(q.zi)?city.port:city.watch);
  });
  g.bounds={minX:-3490,maxX:city.port?2410:1620,minZ:city.watch?-1900:-650,maxZ:2500};
  g.walls=[];g.segments=[];g.rooms=[];
  function solid(x,z,w,d,h,id){g.walls.push({x,z,w,d,h,invisible:true,cameraSolid:id!=='parapet',hubFixture:id})}
  const parcels=city.parcels=[];
  function land(x1,z1,x2,z2,kind='lane',open=true){
   const a={x:(x1+x2)/2,z:(z1+z2)/2,w:x2-x1,d:z2-z1,kind};
   parcels.push({...a,open});
   if(open){g.segments.push(a);g.rooms.push({...a,monsters:[],encounter:false,cleared:true,citadel:true});}
  }
  land(-920,-650,920,890,'market');
  land(-3050,-650,-920,890);
  land(-3490,-560,-3050,110,'harvest');
  land(-3050,890,-2660,1250,'orchard');
  land(-2200,890,-1810,1250,'bridge');
  land(-150,890,150,1250,'courtBridge');
  land(920,610,1510,890);
  land(936,890,1390,1250,'bridge');
  land(-2860,1250,-780,2250,'orchard');
  land(-780,1250,780,1860,'court');
  land(-780,1860,780,2250);
  land(780,1250,1620,2250);
  land(780,2250,1480,2500,'harvest');
  land(-760,-1900,760,-1010,'bell',city.watch);
  land(-181,-1010,181,-650,'steps',city.watch);
  land(-760,-1010,-181,-650,'grade',city.watch);
  land(181,-1010,760,-650,'grade',city.watch);
  land(-2700,-1900,-760,-1010,'heights',city.watch);
  land(-2700,-1010,-760,-650,'grade',city.watch);
  land(920,-204,1280,28,'gangway',city.port);
  land(1280,-770,2410,610,'quay',city.port);
  for(const n of g.hubNpcs)if(n.district==='undercroft'){
   if(n.id==='arcade')Object.assign(n,{x:-638,z:1370});
   else n.z=1670-Math.floor(Math.abs(n.x)/4);
  }
  const edges=city.edges=[];
  const bounds=a=>[a.x-a.w/2,a.z-a.d/2,a.x+a.w/2,a.z+a.d/2];
  for(const a of g.segments)for(let axis=0;axis<2;axis++)for(const dir of [-1,1]){
   const b=bounds(a),j=1-axis,k=axis+(dir>0?2:0),at=b[k];
   let parts=[[b[j],b[j+2]]];
   for(const c of g.segments){
    const r=bounds(c);
    if(r[(k+2)%4]!==at)continue;
    parts=parts.flatMap(([l,h])=>[[l,Math.min(h,r[j])],[Math.max(l,r[j+2]),h]]).filter(([l,h])=>h>l);
   }
   for(const [l,h]of parts){
    const mid=(l+h)/2,x=axis?mid:at,z=axis?at:mid,w=axis?h-l:12,d=axis?12:h-l;
    edges.push({x,z,w,d});
    solid(x,z,w,d,460,'parapet');
    if((axis===0&&at===-3490)||(axis===1&&at===2500))continue;
    city.rails.push({x,z,w,d});
   }
  }
  for(const q of g.gates.filter(g=>g.road)){
   const south=q.zi===0;
   for(const sign of [-1,1])solid(q.x+(south?sign*156:0),q.z+(south?0:sign*156),98,98,336,'road-pier');
   if(!q.open)solid(q.x,q.z,south?216:16,south?16:216,296,'closed gate');
  }
  // Property footprints are shared by the street builder and the house kit.
  city.blocks=[];
  function row(x,z,cols,rows,step=243,style='house'){
   for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
    const dx=x+i*step,dz=z+j*step,n=Math.abs(Math.round(dx/11+dz/7)),w=step*(.66+(n%6)*.023),d=step*.75;
    const h=style==='barn'?154+n%63:184+n%157;
    const y=height(dz);
    city.blocks.push({x:dx,z:dz,y,w,d,h,style});
    const deck=style==='barn'&&z===669;
    const top=deck?124+i*23:h+y+14;
    solid(dx,dz,w+8,d+8,top,'burgh');
    if(deck){city.blocks.at(-1).deck=top;g.walls.at(-1).stand=true}

   }
  }
  row(-2850,-530,5,1,204);row(-1390,-530,2,1,214);
  row(-2790,-38,4,2,215);row(-1590,27,2,2,239);
  row(-2720,669,3,1,215,'barn');row(-1520,692,2,1,212);
  row(-2450,1460,2,2,225,'barn');row(-1500,1470,2,2,208);
  row(-1340,2105,2,1,196,'barn');
  row(-607,2125,4,1,193);row(565,2125,2,1,194);
  row(981,1490,1,3,222);row(1475,1530,1,3,225);
  row(-2510,-1670,3,2,246);row(-1490,-1690,2,1,245);
  city.cargo=[];
  for(const [x,z,h]of [[-2960,814,38],[-2873,802,78],[-2774,790,110]]){
   city.cargo.push({x,z,h});solid(x,z,82,73,h,'cargo');g.walls.at(-1).stand=true;
  }
  solid(-1095,27,260,13,173,'inn');
  for(const s of [-1,1]){
   solid(-1095+128*s,165,9,283,130,'inn');
   solid(-1095+87*s,241,55,104,51,'inn-table');
  }
  solid(-1095,82,180,132,76,'inn-counter');
  city.gardens=[];
  for(const s of [-1,1])for(const [dx,z,w,d] of [[168,210,79,87],[185,-207,88,74]]){
   const x=s*dx;
   city.gardens.push({x,z,w,d});solid(x,z,w,d,37,'flowerbed');
  }
  solid(-592,-225,20,65,90,'route-board');
  if(!city.watch)solid(0,-641,372,20,450,'watch-repairs');
  if(!city.port)solid(911,-88,20,232,450,'bridge-winch');

  // Matching footprints for the occupied buildings, gardens, belfry and quay.
  function fixture(kind,x,z,w,d,h=280){
   city.fixtures.push({kind,x,z,w,d,h});solid(x,z,w,d,h+height(z),kind);
  }
  fixture('bell',0,-1370,242,168,498);
  fixture('beacon',2255,385,148,148,460);
  fixture('mill',-818,72,164,263);solid(-917,71,61,193,143,'waterwheel');
  fixture('warehouse',1500,449,283,231);
  fixture('warehouse',1800,488,243,196);
  for(const side of [-1,1]){
   fixture('chapel',side*661,-1360,176,390,314);
   fixture('house',side*804,395,177,207);
   if(side<0)fixture('house',side*809,-132,155,138,205);
   fixture('guard',side*196,-593,72,91,205);
   fixture('guard',side*478,510,65,64,139);
  }
  for(const [x,z] of [[-364,-1370],[364,-1370],[1590,106],[2110,-222]]){
   city.plots.push({x,z});solid(x,z,132,116,height(z)+82,'garden');
  }
  for(const [x,z] of [[1390,260],[1990,409],[2255,-475]])solid(x,z,124,48,172,'gantry');
  for(const [x,z] of [[-594,-110],[593,-289]])for(const s of [-1,1])solid(x,z+s*60,26,26,48,'barrel');
  for(const x of [540,680])solid(x,1518,35,49,155,'crownfall');
  if(!city.smith)solid(-610,205,99,116,160,'shutter');
  if(!city.watch)solid(-610,375,99,116,160,'shutter');
  g.departure=g.gates.find(q=>q.open&&!q.done);
  g.goalPos=g.departure||{x:0,z:30};
 }
 function visitors(g,m){
  g.bellbridgeVisit=null;
  if(!m.bellbridge||g.area!==1||g.zone>2||m.zoneMax>g.zone)return;
  const flag=['woods.signal','lc.north','kd.free'][g.zone];
  g.bellbridgeVisit={flag,announced:!!g.storyState?.flags?.[flag]};
  if(g.zone===0)g.bellbridgeVisit.path=[[185,-3290],[340,-3520],[610,-3880],[180,-4220],[0,-4610]];
 }
 function tick(g,dt,toast){
  const visit=g.bellbridgeVisit;
  if(visit){
   if(!visit.announced&&g.storyState?.flags?.[visit.flag]){
    visit.announced=true;
    toast(['Signal down · The Beastkeeper can lead the animals out.', 'North escort safe · The Smith is heading home to relight the forge.', 'The Stylist and the stoneworkers are free. They can repair the high road.'][g.zone]);
   }
   if(visit.announced&&visit.path?.length){
    const n=g.storyNpcs.find(n=>n.id==='beastkeeper');
    if(n){
     const [x,z]=visit.path[0],dx=x-n.x,dz=z-n.z,f=Math.min(1,122*dt/Math.max(1,Math.hypot(dx,dz)));
     n._yaw=Math.atan2(dx,dz);n.walking=true;n.x+=dx*f;n.z+=dz*f;
     if(f===1){visit.path.shift();if(!visit.path.length){n.walking=false;n.hidden=true}}
    }
   }
   return;
  }
  const c=g.hubArt.city,p=g.p;
  const region=p.z<-655?(p.x<-790?'High Ward':'Watchtower'):p.z>910?(p.x<-780?'Shieldfields':p.x>780?'Briar Gate':'Challenge Court'):p.x>935&&p.z<610?'Tidewatch':p.x<-950?'Windward Ward':'Bellbridge Market';
  if(region!==g.cityDistrict){
   g.cityDistrict=region;document.getElementById('stagetag').textContent=region.toUpperCase()+' · WAYSTATION';
  }
  const near=!c.watch&&p.z<-475&&Math.abs(p.x)<170?'watch':!c.port&&p.x>751&&Math.abs(p.z+88)<130?'port':
   !c.smith&&Math.hypot(p.x+610,p.z-205)<138?'smith':!c.watch&&Math.hypot(p.x+610,p.z-375)<138?'stylist':'';
  if(near&&g._cityHint!==near)toast({
   watch:'Stairs collapsed · Free the masons in Ruined Keep to rebuild the high road.',
   port:'Winch broken · Bring iron back from Emberdeep to lower the bridge.',
   smith:'Forge cold · Find the Smith among the prisoners in Hollow Canyon.',
   stylist:'Shop shuttered · The Stylist was taken to Ruined Keep.'
  }[near]);
  g._cityHint=near;
 }
 return {build,height,visitors,tick,news,district};
})();
