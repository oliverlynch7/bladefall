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
 const district=i=>[3,4,7].includes(i)?'Watchtower':i===5||i===6?'Tidewatch':'Bellbridge Market';
 const height=z=>Math.min(72,Math.max(0,(-z-650)/5));
 function build(g,m){
  const cleared=(n,id)=>!m.bellbridge||m.zoneMax>=n||!!m.zoneDone?.[id];
  const city=g.hubArt.city={beacons:m.zoneMax||0,watch:cleared(3,'keep'),port:cleared(5,'ember'),smith:cleared(2,'hollow'),rails:[],fixtures:[],plots:[]};
  g.hubLayout='bellbridge-'+[city.smith,city.watch,city.port].map(Number).join('');
  g.hubNpcs=g.hubNpcs.filter(n=>(n.id!=='anvil'||city.smith)&&(n.id!=='keeper'||city.watch));
  // The drill yard faces the north road. Keep the full width of the east street clear.
  Object.assign(g.hubNpcs.find(n=>n.id==='drillmaster'),{x:609,z:-289});
  g.gates=g.gates.filter(q=>{const [x,z]=gates[q.zi];Object.assign(q,{x:q.zi<3&&!q.open?-890:x,z,y:height(z),road:q.zi<3,district:district(q.zi)});
   return (z>=-650||city.watch)&&(x<920||city.port)});
  g.bounds={minX:-1180,maxX:city.port?2410:920,minZ:city.watch?-1900:-650,maxZ:1860};
  g.walls=[];
  function solid(x,z,w,d,h,id){g.walls.push({x,z,w,d,h,invisible:true,cameraSolid:id!=='parapet',hubFixture:id})}
  function floor(x,z,w,d){
   g.segments.push({x,z,w,d});g.rooms.push({x,z,w,d,monsters:[],encounter:false,cleared:true,citadel:true});
  }
  // South crossing, separate from the campaign and market. Keep mode unlocks intact.
  floor(0,1070,300,360);floor(0,1555,1560,610);
  for(const n of g.hubNpcs)if(n.district==='undercroft'){
   if(n.id==='arcade')Object.assign(n,{x:-638,z:1370});
   else n.z=1670-Math.floor(Math.abs(n.x)/4);
  }
  // Contiguous piers. Keep both banks visible even while their crossings are down.
  if(city.watch){floor(0,-830,370,360);floor(0,-1455,1520,890)}
  if(city.port){floor(1100,-88,360,232);floor(1845,-80,1130,1380)}
  // The paired flower beds frame the arrival, leaving a wide path to the Waystone.
  city.gardens=[];
  for(const s of [-1,1])for(const [dx,z,w,d] of [[168,210,79,87],[185,-207,88,74]]){
   const x=s*dx;
   city.gardens.push({x,z,w,d});solid(x,z,w,d,37,'flowerbed');
  }
  function rail(x,z,w,d){solid(x,z,w,d,390,'parapet');city.rails.push({x,z,w,d})}
  for(const s of [-1,1]){
   rail(s*552.5,-646,735,12);rail(s*182,-830,12,360);
   rail(s*472.5,-1015,575,12);rail(s*754,-1455,12,890);
   rail(1845,-80+s*684,1130,12);rail(1100,-88+s*99,360,16);
  }
  rail(0,-1894,1520,12);rail(2404,-80,12,1380);
  rail(1286,-487,12,566);rail(1286,319,12,582);
  // The western bridges open onto existing market streets.
  let cursor=-650;
  for(const gate of g.gates.filter(q=>q.road)){
   const z=gate.z;
   rail(-914,(cursor+z-68)/2,12,z-68-cursor);cursor=z+68;
   for(const side of [-1,1])solid(-911,z+side*74,50,30,231,'road-pier');
   if(gate.open){
    floor(-1050,z,260,142);
    for(const s of [-1,1])solid(-1050,z+s*68,260,13,430,'parapet');
    solid(-1187,z,14,158,460,'parapet');
   }else solid(-925,z,16,134,450,'parapet');
  }
  rail(-914,(cursor+890)/2,12,890-cursor);for(const sign of [-1,1]){
   rail(sign*535,884,770,12);rail(sign*144,1070,12,360);
   rail(sign*465,1256,630,12);rail(sign*774,1555,12,610);
  }
  rail(0,1854,1560,12);
  solid(-592,-225,20,65,90,'route-board');
  rail(914,-427,12,446);rail(914,459,12,862);
  if(!city.watch)solid(0,-641,372,20,450,'watch-repairs');
  if(!city.port)solid(911,-88,20,232,440,'bridge-winch');
  // Matching footprints for the occupied buildings, gardens, belfry and quay.
  function fixture(kind,x,z,w,d,h=280){
   city.fixtures.push({kind,x,z,w,d,h});solid(x,z,w,d,h+height(z),kind);
  }
  fixture('bell',0,-1370,242,168,498);
  fixture('beacon',2255,385,148,148,460);
  fixture('mill',-818,72,164,263);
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
  g.goalPos=g.gates.find(q=>q.open&&!q.done)||{x:0,z:30};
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
  const region=p.z<-655?'Watchtower':p.x>935?'Tidewatch':'Bellbridge Market';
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
