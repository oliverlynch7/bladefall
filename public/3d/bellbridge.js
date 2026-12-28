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
  g.bounds={minX:-4970,maxX:city.port?2410:2300,minZ:city.watch?-3380:-650,maxZ:3940};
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
  land(-4020,-560,-3050,110,'harvest');
  land(-3050,890,-2660,1250,'orchard');
  land(-2200,890,-1810,1250,'bridge');
  land(-150,890,150,1250,'courtBridge');
  land(920,610,1510,890);
  land(936,890,1390,1250,'bridge');
  land(-2860,1250,-780,2250,'orchard');
  land(-780,1250,780,1860,'court');
  land(-780,1860,780,2250);
  land(780,1250,1620,2250);
  land(780,2250,1480,2890,'harvest');
  land(-760,-1900,760,-1010,'bell',city.watch);
  land(-181,-1010,181,-650,'steps',city.watch);
  land(-760,-1010,-181,-650,'grade',city.watch);
  land(181,-1010,760,-650,'grade',city.watch);
  land(-2700,-1900,-760,-1010,'heights',city.watch);
  land(-2700,-1010,-760,-650,'grade',city.watch);
  land(920,-204,1280,28,'gangway',city.port);
  land(1280,-770,2410,610,'quay',city.port);

  // Follow the outer ridge and the coast in bands, stitched to the original
  // approaches. No band crosses the river, the winch or the watch repair line.
  const fan=(x1,x2,z1,z2,west,east,kind,open=true)=>{
   for(let i=0;i<west.length;i++){
    const a=z1+Math.round(i*(z2-z1)/west.length),b=z1+Math.round((i+1)*(z2-z1)/west.length);
    land(x1-west[i],a,x2+east[i],b,kind,open);
   }
  };
  const zero=()=>Array(10).fill(0);
  fan(-3050,-3050,110,890,[1230,1500,1650,1790,1880,1920,1920,1900,1840,1790],zero(),'meadow');
  land(-4240,-110,-4020,110,'meadow');

  land(-4830,890,-3050,1090,'meadow');
  land(-4630,1090,-3050,1250,'meadow');
  fan(-2860,-2860,1250,2250,[1650,1550,1430,1270,1225,1220,1200,1190,1175,1150],zero(),'meadow');
  land(-3980,2250,780,2500,'meadow');
  fan(-1600,0,2500,3940,[2350,2260,2150,2010,1870,1700,1490,1310,1030,700],[705,670,500,285,110,-80,-230,-422,-660,-1000],'meadow');
  fan(1620,1620,1250,2250,zero(),[180,360,500,600,641,680,661,520,408,220],'strand');
  fan(-2200,-960,-3380,-1900,[482,787,1000,1187,1380,1500,1590,1645,1700,1740],[40,158,219,305,391,422,433,407,393,300],'heights',city.watch);
  land(-3940,-1900,-2700,-1010,'heights',city.watch);
  land(-3050,-1010,-2700,-650,'grade',city.watch);
  land(920,28,1100,610,'strand');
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
    if((axis===0&&at===-4020)||(axis===1&&at===2890))continue;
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
  // Space each frontage independently of house dimensions. Staggered groups
  // leave cross streets, open views over the river and a broad approach to each gate.
  function frontage(z,xs,face,style='house'){
   for(const [i,x]of xs.entries()){
    const n=Math.abs(Math.round(x/11+z/7)),w=143+n%22,d=146+n%17;
    const h=style==='barn'?154+n%63:168+n%119,y=height(z);
    const deck=style==='barn'&&z===669?124+i*23:0;
    city.blocks.push({x,z,y,w,d,h,style,face,deck});
    solid(x,z,w+8,d+8,deck||h+y+14,'burgh');
    if(deck)g.walls.at(-1).stand=true;
   }
  }
  frontage(-532,[-2760,-2370,-1510],1);
  frontage(-12,[-2730,-2310,-1525],-1);
  frontage(257,[-2530,-1580],1);
  frontage(669,[-2720,-2505,-2290],-1,'barn');
  frontage(697,[-1490],-1);
  frontage(1445,[-2490,-1340],-1,'barn');
  frontage(1705,[-2270,-1110],1);
  frontage(2160,[-1380],-1,'barn');
  frontage(2170,[-567,-160,534],-1);
  frontage(-1660,[-2680,-2190,-1320],1);
  frontage(-1380,[-2430],-1);
  // Rotate the façades around the commons. Approximate turned walls with
  // three short solids instead of enclosing a diagonal home in a huge box.
  city.arcades=[];
  function cottage(x,z,yaw,w=170,d=152,style='villa'){
   const y=height(z),h=160+Math.abs(Math.round(x*7+z))%129;
   city.blocks.push({x,y,z,w,d,h,style,yaw,face:1});
   const a=Math.cos(yaw),b=Math.sin(yaw);
   for(const k of [-1,0,1])solid(x+k*w*a/3,z-k*w*b/3,Math.abs(w*a/3)+Math.abs(d*b),Math.abs(d*a)+Math.abs(w*b/3),y+h,'burgh')
  }
  for(let i=0;i<5;i++){
   const t=2.84-i*.62;
   cottage(-3940+765*Math.cos(t),720-457*Math.sin(t),t-1.57,126,122);
  }
  for(const [x,z,yaw] of [
   [-4670,914,.23],[-4350,1240,.13],[-3270,862,-.42],
   [-3990,1415,.7],[-3530,1520,.43],[-3070,1580,-.17],[-3720,2330,-.51],
   [-816,2550,-.27],[300,2440,.53],[905,1520,.27],[903,1925,-.25],
   [1670,1380,-.59],[1990,1640,-.33],[1860,2050,.22],
   [-3520,-1450,1.16],[-3120,-1300,.47]
  ])cottage(x,z,yaw);
  for(let i=0;i<9;i++){
   const a=i*.305+.345;
   cottage(-1740+1770*Math.cos(a),2530+1070*Math.sin(a),a+1.57,155,140);
  }
  if(city.watch)for(let i=0;i<9;i++){
   const a=.25+i*.331;
   cottage(-2080+1370*Math.cos(a),-1820-1240*Math.sin(a),a-1.57,145,132);
  }
  for(const [x,z] of [[-3940,736],[-1682,2980],[-1805,-2200]]){
   if(z<0&&!city.watch)continue;
   city.arcades.push({x,z,y:height(z)});
   solid(x,z,126,126,height(z)+(z<0?237:z>2000?200:97),'well');
  }
  city.streetTrees=[[-3160,-86],[-2750,349],[-2240,405],[-1718,659],[-1720,1380],[-895,1710],[-1797,-1474],[-2575,2863],[-766,3010],[-3830,1704],[-1150,-2520],[-2645,-2674],[-2356,-2112],[-1055,781],[-1210,-1123]];
  city.stalls=[[-3550,1020],[-4290,1000],[-1180,2490],[1630,1820]];
  for(const [x,z]of city.stalls)solid(x,z,124,48,99,'stall');
  city.cargo=[];
  for(const [x,z,h]of [[-2960,814,38],[-2864,818,78],[-2768,826,110]]){
   city.cargo.push({x,z,h});solid(x,z,82,73,h,'cargo');g.walls.at(-1).stand=true;
  }
  solid(-1095,27,260,13,173,'inn');
  for(const s of [-1,1]){
   solid(-1095+128*s,165,9,283,130,'inn');
   solid(-1095+87*s,241,55,104,51,'inn-table');
  }
  solid(-1095,82,180,132,76,'inn-counter');
  city.gardens=[];
  for(const x of [-305,305]){
   const z=210,w=79,d=87;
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
  for(const side of [-1,1]){
   fixture('chapel',side*661,-1360,176,390,314);
   fixture('guard',side*196,-593,72,91,205);
   fixture('guard',side*478,510,65,64,139);
  }
  for(const [x,z] of [[-364,-1370],[364,-1370],[1590,106],[2110,-222]]){
   city.plots.push({x,z});solid(x,z,132,116,height(z)+82,'garden');
  }
  city.cranes=[[1390,260],[2045,409],[2255,-475]];
  for(const [x,z] of city.cranes)solid(x,z,124,48,172,'gantry');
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
  const region=p.x<-3060&&p.z>108?'Lantern Market':p.z>2470?'Orchard Green':p.z<-1900?'High Crescent':p.z<-655?(p.x<-790?'High Ward':'Watchtower'):p.z>910?(p.x<-780?'Shieldfields':p.x>780?'Briar Gate':'Challenge Court'):p.x>935&&p.z<610?'Tidewatch':p.x<-950?'Windward Ward':'Bellbridge Market';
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
 // Shared northern limit keeps the mountain skirt beyond the curved ridge.
 function foothill(x){
  const ridge=Math.min(1,Math.max(0,(-x-331)/518),Math.max(0,(x+4230)/1060));
  return -1930-ridge*1610;
 }
 return {build,height,visitors,tick,news,district,foothill};
})();
