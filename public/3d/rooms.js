(function(root){
'use strict';
// Each line is one area in story order. Plans are in game units, expressed as
// x z width depth footprint furnishing. Signed orientations face into the route.
// Keep identities in the original story order for rewards, dialogue and checkpoints.
const plans=[
 // Homefields. The village swells around a shared green and narrows at the race.
 `-56 413 742 552 green awningW
 96 -208 890 498 bendE hedgeS
 -100 -823 800 600 bankW cartE
 -735 -1100 520 478 pointN wellW
 174 -1680 935 712 docks crateW
 -998 -1642 908 895 field hedgeN
 1068 -1868 918 683 forkS treeE
 -998 -2734 875 723 quay rubbleW
 65 -2640 915 660 channel postE
 1125 -2790 768 690 pointE millS
 207 -3452 852 576 spine postW
 -1750 -2440 558 527 green treeE
 -273 -4340 882 672 crown cartS
 -2300 -907 1290 1210 bendW awningN
 -2380 -1760 1080 778 forkE treeW
 2120 -724 1190 1052 bankE hedgeN
 2202 -1720 1120 883 pointS bellE`,
 // Black Woods. Switchbacks between the camp and the canopy.
 `-78 174 941 679 pointS archE
 -86 -622 1090 764 forkN rootsW
 -748 -1868 1160 1150 bendE tentS
 914 -1660 1420 1255 bankE treeS
 -1912 -2296 1080 1110 channel rootsW
 58 -3122 1460 1020 green crateE
 -31 -4437 1190 982 crown archW`,
 // Hollow Canyon. Twin shoulders on the near bank and an exposed far rim.
 `-42 138 866 788 bendW tentE
 60 -360 892 561 forkN cairnW
 -1070 -1490 794 803 bankW cartE
 887 -1160 624 556 pointE flagE
 -28 -2475 1060 808 quay crateE
 62 -3186 774 434 pointS cairnE
 -508 -3928 1010 885 bendW tentN
 -58 -4612 956 651 docks archW`,
 // Lost Canyon. The west records shelf looks down on a double pen.
 `54 222 805 672 crown hoistW
 -696 -627 586 542 bendW deskW
 72 -1880 2260 1420 split cageW
 594 -3575 1150 895 forkS cageE
 -78 -3972 990 827 bankW tentW
 -2220 -2355 727 637 pointW cageW
 -2028 -3590 1050 965 bendE crateN
 2310 -3320 1022 982 channel cairnE
 2025 -4332 854 593 bankE hoistN
 76 -5032 926 728 spine flagE`,
 // Ruined Keep. Outer work yards, high wall and double breach.
 `40 101 1050 980 crown cartW
 -314 -440 762 575 bendW tentW
 731 -1045 654 514 pointN flagE
 -21 -2170 1860 1480 split rubbleW
 1497 -2926 734 797 bankE anvilN
 -1713 -1565 990 951 green bellW
 -1708 -1595 346 332 pointE flagW
 -52 -3721 1220 925 docks cageE
 692 -3686 621 532 forkS hoistE
 -1520 -3600 964 852 bendW shieldW
 -48 -4535 887 672 spine archE`,
 // Prison. Cross block and high reading gallery around a hollow lift shaft.
 `35 235 776 591 pointS cageE
 -32 -656 702 634 bendE deskW
 -788 -958 860 620 bankW bedW
 748 -1098 732 778 bendW cageN
 -1071 -1926 791 670 green bedW
 -7 -1887 1108 392 channel hoistE
 -422 -2565 338 1168 bendE flagN
 424 -2552 348 1154 bendW cageS
 -15 -3162 1130 391 spine hoistW
 58 -3470 918 707 forkN bedE
 12 -4540 914 685 crown shieldW
 29 -2940 901 978 split crateE`,
 // Frostfell. Windward snow spurs face the western sheltered ridge.
 `-38 234 908 802 bendE cartW
 -849 -767 736 597 pointW tentW
 -2060 -1310 715 740 bankW hoistS
 -69 -2014 828 668 quay tentW
 23 -2711 667 475 pointS flagN
 1160 -3465 785 830 forkN iceE
 -971 -3986 841 755 bendE tentW
 -15 -4730 1060 682 crown bellE
 -276 -5402 556 508 bankW iceW`,
 // Ice caves. Paired grates divide the pump room from the frozen galleries.
 `-39 207 787 828 pointS iceW
 23 -1377 927 682 split iceE
 -1380 -2210 1150 738 bankW deskW
 -2278 -2818 650 528 bendW tentN
 1488 -2450 625 771 forkS iceE
 -48 -3500 1040 650 quay hoistW
 -1395 -4190 616 522 pointW pipeE
 -1377 -5360 727 606 green iceN
 14 -4860 860 804 channel iceE
 32 -5483 908 505 crown shieldW`,
 // Iron Halls. Warm receiving apron and a pair of cooler runways.
 `42 174 1244 958 docks crateW
 -60 -1414 1070 781 bankW pipeE
 -610 -1749 711 465 bendW bedW
 -1854 -2598 867 939 forkS crateN
 1835 -3117 580 509 pointE anvilE
 21 -3532 1110 689 split hoistW
 -8 -4066 892 722 channel pipeE
 -1288 -4500 800 755 bendE anvilW
 35 -5948 928 873 spine archE`,
 // Furnace. The west loading bay and raised eastern control room face the core.
 `11 -830 876 1720 spine flagE
 -1110 -1040 661 799 bendE pipeW
 32 -2224 1200 706 green deskW
 -969 -3385 828 1430 channel crateE
 -1967 -3470 701 882 bankW hoistW
 1342 -3655 750 1198 bendW flagN
 2370 -3585 756 694 pointE cageE
 2080 -4920 766 728 forkS deskN
 26 -4898 1106 1140 split pipeE
 -1115 -5298 550 466 pointN pipeW
 -41 -6530 975 908 crown archW`,
 // Coast. Spit, broken decking, hollow headland, tidal pool and burial beach.
 `-42 -397 981 1990 bankW mastE
 -1560 -1801 581 601 bendE crateW
 -1452 -2345 534 558 pointN mastW
 1404 -1936 770 710 forkS tentE
 2310 -1387 752 1590 channel rockE
 -1906 -1207 602 561 pointW hoistW
 -1314 -3410 885 767 docks mastE
 -2155 -3600 785 756 bendW bellW
 -48 -4080 741 572 green stoneW`,
 // Headland. A sweeping approach to the switchback, sea arch and wind shelf.
 `48 172 848 1115 pointS mastW
 -311 -1690 848 769 bankE chainW
 -2128 -2747 767 656 forkS archW
 -2210 -3820 758 682 bendW crateW
 -608 -4380 765 501 green rockE
 -1574 -4821 634 548 pointW stoneW
 1246 -4510 576 544 bendE flagW
 271 -4690 805 634 crown chainE`,
 // Sunspire. Gardens wrap around the waterworks, with two lock balconies.
 `62 35 1208 1370 crown awningE
 -37 -1416 1132 873 green basinW
 -1283 -954 623 934 bendW pipeW
 1711 -1144 879 986 bankE treeN
 -1440 -2174 585 659 pointW hedgeW
 720 -2276 642 471 forkN basinE
 -1071 -2436 770 512 bendE vaseW
 1080 -2050 770 580 bendW vaseE
 -45 -3851 1328 983 split prismW
 41 -4494 920 578 spine archE
 -1845 -3070 486 412 pointN stoneW`,
 // Sky Library. Folded wings around an open nave and a high recovery spur.
 `30 25 1091 1168 green vaseW
 -80 -1180 936 680 bankW deskE
 -1135 -1440 490 681 bendE bookW
 1130 -1915 705 793 forkS bookE
 0 -2861 1170 1078 split deskW
 1528 -3653 681 765 pointE bookW
 2454 -4393 472 436 bendE prismE
 -1310 -3980 993 765 bankW vaseW
 -1497 -4620 671 552 pointN bookN
 27 -4814 1088 1114 spine archE
 1371 -4590 1200 1097 channel bookE
 -1945 -3860 415 425 pointW flagN
 -2772 -2850 646 561 bankW crateW
 -3245 -3454 825 713 docks hoistS
 -3694 -3622 710 671 green treeW`,
 // Castle Gates. Broken stockade to western laundry, east depot and alarm court.
 `-30 540 788 607 pointS flagE
 -850 -1037 1026 714 bendW anvilW
 -1370 -1826 763 740 bankW basinW
 875 -1892 1198 1104 forkN cartE
 38 -2737 1008 679 docks bellE
 -850 -3225 530 717 channel pipeW
 1872 -2535 785 928 bendE crateE
 -44 -4520 1656 1680 split shieldW
 50 -5548 842 624 crown archE
 -1756 -3469 518 425 pointW flagW`,
 // Two turning flights. No room floor spans the gap to another storey.
 `-38 962 703 591 pointS shieldW
 977 4 613 573 bendE hoistE
 -46 -972 755 555 forkS chainW
 -1330 -151 843 776 bankW cageW
 34 962 707 591 bendW rubbleE
 32 -998 751 585 pointN chainE
 30 922 861 730 crown flagW
 1408 -163 590 750 channel bedE
 1864 20 500 516 bendW crateE
 -1672 361 539 506 green stoneW`
].map(block=>block.split('\n').map(line=>{
 const [x,z,w,d,shape,feature]=line.trim().split(' ');
 return {x:+x,z:+z,w:+w,d:+d,shape,feature}
}));

// Floor rectangles are adjacent strips. Open notches, raised wings and cut-outs
// remain real gaps where the site is suspended over a lower floor.
const shapes={
 green:[[14,86,0,15],[0,100,15,84],[18,82,84,100]],
 bend:[[0,68,0,28],[0,100,28,74],[29,100,74,100]],
 bank:[[22,100,0,19],[0,100,19,61],[11,100,61,79],[28,87,79,100]],
 point:[[36,64,0,10],[20,80,10,21],[9,91,21,33],[0,100,33,100]],
 fork:[[0,39,0,28],[61,100,0,28],[0,100,28,81],[22,80,81,100]],
 spine:[[28,72,0,19],[8,92,19,34],[0,100,34,66],[8,92,66,81],[28,72,81,100]],
 field:[[0,78,0,26],[0,100,26,79],[12,85,79,100]],
 docks:[[0,23,0,17],[32,65,0,17],[76,100,0,17],[0,100,17,83],[18,89,83,100]],
 quay:[[12,93,0,18],[0,100,18,65],[0,32,65,100],[32,73,65,84],[73,100,65,100]],
 crown:[[0,23,0,16],[34,66,0,16],[77,100,0,16],[0,100,16,76],[16,84,76,100]],
 split:[[14,86,0,15],[0,100,15,33],[0,38,33,64],[38,62,33,64],[62,100,33,64],[0,100,64,86],[22,78,86,100]],
 channel:[[0,83,0,17],[0,100,17,40],[12,88,40,64],[0,100,64,85],[21,100,85,100]]
};
function outline(room){
 const {x,z,w,d,shape}=room,id=shape.replace(/[EWNS]$/,''),dir=shape.slice(-1);
 return shapes[id].map(([l,r,t,b])=>{
  if(dir==='S')[l,r,t,b]=[100-r,100-l,100-b,100-t];
  if(dir==='W')[l,r,t,b]=[t,b,100-r,100-l];
  if(dir==='E')[l,r,t,b]=[100-b,100-t,l,r];
  return [x+w*(l+r-100)/200,z+d*(t+b-100)/200,w*(r-l)/100,d*(b-t)/100]
 })
}
const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),near=(o,x,z,r)=>Math.abs(o.x-x)<(o.w||0)/2+r&&Math.abs(o.z-z)<(o.d||0)/2+r;
function footprint(site,room,lay){
 room.pieces=outline(room);
 for(const [x,z,w,d] of room.pieces)lay(x,z,room.y,w,d);
 site.places.push(room);
}
function feature(site,room,crowded){
 const {x,z,y,w,d,feature}=room,kind=feature.slice(0,-1),dir=feature.slice(-1),side=dir==='S'||dir==='N';
 const outward=dir==='S'||dir==='E'?1:-1;
 const large=['cart','desk','cage','hedge','bed','crate','shield','book','rubble','chain'].includes(kind);
 const radius=Math.min(large?74:53,Math.min(w,d)*.122);
 const slots=room.shape==='split'?[[.16,0],[-.16,0],[.36,-.2]]:[[.31,0],[.3,.22],[.29,-.21],[.23,-.27],[.34,.11]];
 const count=['split','green','channel','docks','field'].includes(room.shape)?2:1;
 for(let i=0;i<count;i++){
  for(const [a,b]of slots){
   const u=a*outward*(i?-1:1),v=b*(i?-1:1);
   const X=Math.round(x+w*(side?v:u)),Z=Math.round(z+d*(side?u:v));
   if(!room.pieces.some(([cx,cz,W,D])=>Math.abs(cx-X)<W/2&&Math.abs(cz-Z)<D/2)||crowded(X,Z,y,radius))continue;
   const f={x:X,z:Z,y,dir,kind,side,radius};
   site.features.push(f);break;
  }
 }
}
function furnish(g,site,spare){
 const fixed=[g.p,g.startPos,g.portalPos,...g.storyObjects||[],...g.storyNpcs||[],...g.enemies,...g.chests,...g.healpads,...g.pickups||[],...spare].filter(Boolean);
 const lines=g.expedition?.lines||site.lines||[];
 const clear=[];
 for(const {points}of lines)for(let j=1;j<points.length;j++){
  const a=points[j-1],b=points[j],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/53);
  for(let k=0;k<=n;k++)clear.push({x:a[0]+(b[0]-a[0])*k/n,z:a[1]+(b[1]-a[1])*k/n,y:(a[2]||0)+((b[2]||0)-(a[2]||0))*k/n})
 }
 const crowded=(x,z,y,r)=>fixed.some(q=>Math.abs(y-(q.y??q.y0??0))<100&&Math.hypot(x-q.x,z-q.z)<r+86)
  ||clear.some(q=>Math.abs(y-q.y)<82&&Math.hypot(x-q.x,z-q.z)<r+47)
  ||site.features.some(q=>gap(q,{x,z})<r+q.radius+44&&Math.abs(q.y-y)<115)
  ||g.walls.some(o=>near(o,x,z,r)&&o.h>y+30&&(o.y0||0)<y+100)
  ||g.obstacles.some(o=>o.kind==='col'&&near(o,x,z,r)&&o.h>y+20&&(o.y0||0)<y+100);
 for(const room of site.places)feature(site,room,crowded);
 for(const q of site.features){
  const r=q.radius,flat=['bed','crate','desk','cart','rubble','hedge','shield','book','anvil','basin','chain'].includes(q.kind);
  q.h=flat?Math.round(r*.82):Math.round(r*2.05);
  const w=r*(flat?1.75:1),d=r*(flat?.87:1);
  q.w=q.side?w:d;q.d=q.side?d:w;
  g.obstacles.push({kind:flat?'plat':'col',x:q.x,z:q.z,y0:q.y,h:q.y+q.h,w:q.w,d:q.d,roomProp:q.kind,invisible:true});
 }
 g._obsDirty=true
}
function create(g,kind){return g.rooms421={scene:g.enemies,kind,zone:g.zone,features:[],places:[],lines:[]}}
function install(g,seg,plat){
 const run=g.expedition;if(!run)return;
 const {i}=run,site=create(g,'campaign');
 const recipe=plans[i];
 if(g.rooms.length!==recipe.length)throw Error('Room plans for '+i+' expected '+recipe.length+' rooms, got '+g.rooms.length);
 // Replace the flat room mass, preserving scripted moving lifts, quest gates,
 // destructibles, passage treads, hand-aligned stairs and their event IDs.
 const prior=g.rooms.map(r=>({...r}));
 const owns=(o,q)=>o.x===q.x&&o.z===q.z&&o.w===q.w&&o.d===q.d&&(o.h||0)===(q.y||0);
 const remove=o=>!prior.some(r=>owns(o,r));
 g.segments=g.segments.filter(remove);
 g.obstacles=g.obstacles.filter(o=>o.kind!=='plat'||o.moving||o.phase||remove(o));
 const restore=[];
 for(const [j,old]of prior.entries()){
  const next={...recipe[j],name:old.name,y:old.y||0};
  if(i===2&&j===3)next.y=150;

  const floor=(x,z,h,w,d)=>{
   const special={roomPlan:j,district:old.name};
   if(!h&&(i<7||i===10))seg(x,z,w,d,{...special,meadow:i<=1});
   else plat(x,z,h,w,d,{slab:i===5?24:30,checkpoint:true,...special,shoreTimber:i===10&&(j===1||j===2),iceCaveFloor:i===7,prisonLayer:old.layer,mountainPath:i===6})
  };
  // Never bridge an interactable sluice or the cargo-lift hole.
  if(i===14&&j===5){
   next.shape='docks';next.x=-935;next.w=398;next.d=390;next.z=-3420
  }
  footprint(site,next,floor);
  const {x,z,y,w,d}=next;
  Object.assign(g.rooms[j],{x,z,y,w,d});
  // Narrow landings at the edge still need a place to stand.
  for(const e of [...g.storyNpcs,...g.storyObjects,...g.chests,...g.healpads,...g.enemies,g.portalPos,g.startPos]){
   if(!e||Math.abs((e.y||0)-y)>5||!near(old,e.x,e.z,5)||next.pieces.some(([X,Z,W,D])=>Math.abs(e.x-X)<W/2&&Math.abs(e.z-Z)<D/2))continue;
   if(e.fly||e.moving||e.iceGuard||e.key?.startsWith('sl.shelf')||e.key==='ic.lock.2')continue;
   if(!restore.some(q=>gap(q,e)<56&&Math.abs((q.y||0)-y)<10)){restore.push(e);floor(e.x,e.z,y,135,135)}
  }
 }
 furnish(g,site,[...run.rides.flatMap(r=>[r.a,r.b]),run.dive]);
}


// Side adventures use their own graphs. A branch is an ordered set of room
// numbers. Two routes may cross in plan view at different elevations.
const sides={
 thornwood:{
  theme:'forest',stone:'#374633',mob:['thornboar','sporeback'],guards:[1,2,3,5,7],
  gift:['thornMemories','Recover the lost hunters’ memories','collect','thornheartCharm','Hunter Memory',[1,4,6,8],'Look for violet marks beneath the antlers, at the treehouse and beyond the pools.'],
  loot:[4,6,8],roads:[[0,1,3,4,7,9],[0,2,3,5,7],[5,6,8,7],[1,2]],
  rooms:[
   ['Hartsfoot',0,220,0,840,650,'forkN','archE'],
   ['Antler snare',-930,-307,28,761,625,'bankW','rootsN'],
   ['Swine wallow',543,-790,0,835,670,'bendE','treeE'],
   ['The hollow oak',-471,-1524,92,1028,750,'green','rootsW'],
   ['High lodge',-1380,-2480,310,790,815,'docks','tentW'],
   ['Violet marsh',310,-2115,24,823,740,'field','rootsE'],
   ['Firefly pools',1260,-2620,50,650,790,'pointE','stoneN'],
   ['Thornheart den',-360,-3490,116,1300,1104,'split','treeW'],
   ['The missing hunters',927,-3860,164,783,593,'bendW','tentS'],
   ['Sunbreak',-1060,-4550,180,710,680,'pointN','archW']
  ]},
 sunkenwash:{
  theme:'canyon',stone:'#956e44',mob:['dustjackal','sparkling'],guards:[1,2,4,5,7],
  quest:['washRelics','Recover the three Flood Relics','collect',120,'Flood Relic',[1,4,6]],
  gift:['washBells','Ring the three drowned warning bells','activate','floodwardenSeal','Drowned Bell',[2,5,8],'Follow the abandoned bell towers around the basin.'],
  loot:[2,7],roads:[[0,1,2,4,6,7,9],[0,3,5,8,7],[3,4,5],[6,8]],
  rooms:[
   ['Broken viaduct',0,182,0,770,700,'quay','postE'],
   ['Mammoth bed',-995,-585,70,945,899,'bankW','cairnW'],
   ['First belfry',-1710,-1390,230,676,565,'pointW','bellW'],
   ['Recapture weir',592,-1022,59,908,730,'docks','hoistE'],
   ['The dry canal',-608,-1817,32,785,1107,'channel','stoneN'],
   ['Flood tower',906,-2054,137,685,632,'crown','bellE'],
   ['Drowned square',-952,-2963,0,1110,900,'split','cartW'],
   ['Ribcage',88,-3830,30,968,750,'green','rockW'],
   ['Lookout gong',887,-2995,226,639,650,'pointE','bellE'],
   ['Sluice outfall',1120,-4610,0,752,740,'spine','archE']
  ]},
 oubliette:{
  theme:'dungeon',stone:'#55556b',mob:['revenant','bones'],guards:[1,3,4,6,7],
  quest:['prisonRecords','Recover the prisoners’ records','collect',150,'Prison Record',[1,4,7]],
  gift:['oubTestimony','Recover the three hidden witness testimonies','collect','witnessChain','Witness Testimony',[2,5,8],'Search the infirmary, the pit and the high witness stand.'],
  loot:[5,8],roads:[[0,1,3,4,6,7,9],[1,2,3],[4,5,6],[7,8,9]],
  rooms:[
   ['Lock bridge',0,220,0,690,770,'spine','flagE'],
   ['Intake desk',620,-665,75,799,704,'bendE','deskW'],
   ['Sick ward',1490,-1330,113,800,804,'docks','bedE'],
   ['Grating',500,-1650,145,685,842,'channel','cageW'],
   ['Iron registry',-517,-1960,211,1070,845,'split','bookN'],
   ['The oubliette',-1840,-2191,92,769,712,'green','cageW'],
   ['Chain hoist',-1180,-3190,238,822,825,'bankW','hoistW'],
   ['The jailer’s walk',-125,-3500,307,1106,747,'forkS','chainW'],
   ['Witness stand',1114,-3980,451,635,770,'pointE','deskE'],
   ['The verdict',-174,-4741,357,812,750,'crown','archW']
  ]},
 glaciervault:{
  theme:'frost',stone:'#689bb6',mob:['frostshell','frostling'],guards:[1,2,3,6],
  quest:['thermalCores','Restore the three thermal conduits','activate',180,'Thermal Core',[1,3,6]],loot:[2,5],
  roads:[[0,1,3,4,6,7],[0,2,3,5,6],[1,4]],
  rooms:[
   ['Glacier lip',0,228,0,880,650,'pointS','flagE'],
   ['Melt intake',-1090,-522,42,759,851,'quay','pipeW'],
   ['Rime steps',604,-1046,161,782,680,'bendE','iceN'],
   ['Warm spring',-337,-1749,120,1100,914,'green','basinE'],
   ['Cold shelf',-1330,-2610,295,845,871,'bankW','iceN'],
   ['Observation lens',647,-2920,371,790,926,'forkS','prismE'],
   ['Deep reservoir',-458,-3771,175,1134,807,'split','pipeW'],
   ['Steam chimney',351,-4728,318,676,811,'crown','archE']
  ]},
 magmacore:{
  theme:'ember',stone:'#63362f',mob:['magmaskit','emberling'],guards:[1,3,4,6],
  quest:['coreValves','Stabilize the three core valves','activate',220,'Core Valve',[1,4,6]],loot:[2,5,7],
  roads:[[0,1,2,4,6,8],[1,3,5,6],[2,3],[6,7,8]],
  rooms:[
   ['Ash inlet',0,229,0,851,692,'forkN','pipeW'],
   ['Vent platform',673,-670,89,932,718,'channel','pipeE'],
   ['Pouring arm',1400,-1649,309,691,852,'bankE','hoistE'],
   ['Blackened anvil',237,-1884,161,785,810,'green','anvilS'],
   ['High pressure',436,-2675,463,798,798,'pointE','pipeN'],
   ['Slag trench',-908,-2451,215,751,865,'bendW','rubbleW'],
   ['Crucible lip',-507,-3611,542,1044,855,'docks','pipeW'],
   ['Quenching tower',-1547,-4152,376,688,802,'pointW','basinW'],
   ['Exhaust',-213,-5086,258,850,643,'spine','archE']
  ]},
 reapersgate:{
  theme:'void',stone:'#473459',mob:['shadeling','blinkstalker'],guards:[1,2,4,6],
  quest:['reaperSeals','Break the three Reaper seals','activate',240,'Reaper Seal',[1,4,6]],loot:[2,5],
  roads:[[0,1,2,4,6,7],[1,3,4],[2,5,6],[4,5]],
  rooms:[
   ['Ferry landing',0,212,0,732,826,'quay','mastE'],
   ['Breath',-336,-795,39,996,746,'spine','stoneW'],
   ['Ossuary',-1312,-1498,188,845,907,'bendW','chainN'],
   ['Graveyard',1140,-1620,173,829,858,'field','stoneE'],
   ['Silence',174,-2486,317,1046,1010,'green','bellE'],
   ['Requiem choir',-1476,-2925,350,757,965,'docks','bookW'],
   ['Crossing of souls',-369,-3695,508,957,853,'split','chainE'],
   ['Reaper’s arch',633,-4511,477,852,746,'pointN','archN']
  ]},
 reliquary:{
  theme:'marble',stone:'#d5b37b',mob:['marblestatue','sunpriest'],guards:[1,2,4,6],
  quest:['sunKeys','Recover the three Sun Keys','collect',260,'Sun Key',[1,4,6]],loot:[2,3,5],
  roads:[[0,1,3,4,6,7],[0,2,4,5,6],[3,5]],
  rooms:[
   ['Temple steps',0,227,0,968,675,'crown','vaseE'],
   ['Book of debts',1025,-795,94,987,773,'bendE','deskE'],
   ['The scales',-953,-1114,171,869,862,'bankW','basinW'],
   ['Sun dial',871,-1984,249,752,794,'pointE','prismE'],
   ['Coffer chamber',-276,-2298,285,968,881,'split','crateW'],
   ['Eastern lens',655,-3182,426,914,858,'green','prismE'],
   ['Prism lock',-738,-3557,480,871,916,'forkN','prismW'],
   ['Votive court',-141,-4657,505,890,705,'docks','archN']
  ]}
};


function side(g,id,ctx,kit){
 const s=sides[id],site=create(g,id),{seg,plat,finish,elite,loot,mission,optional,update}=kit;
 const floor=(x,z,h,w,d)=>h?plat(x,z,h,w,d,{slab:34,checkpoint:true,terrace:true}):seg(x,z,w,d,{district:id});
 for(const [name,x,z,y,w,d,shape,feature]of s.rooms){
  const r={name,x,z,y,w,d,shape,feature,monsters:[],cleared:true,encounter:false};
  g.rooms.push(r);footprint(site,r,floor)
 }
 const rooms=site.places,start=rooms[0],exit=rooms.at(-1);
 for(const [ri,seq]of s.roads.entries()){
  const points=seq.map(i=>[rooms[i].x,rooms[i].z,rooms[i].y]);
  site.lines.push({main:ri===0,points});
  for(let j=1;j<seq.length;j++){
   const a=rooms[seq[j-1]],b=rooms[seq[j]],len=gap(a,b),width=ri===0?227:166;
   // Meet the lip of each irregular platform at its actual elevation.
   function lip(o,end){
    let edge=0;
    for(let s=0;s<.49;s+=.0125){
     const x=o.x+(end.x-o.x)*s,z=o.z+(end.z-o.z)*s;
     if(o.pieces.some(([X,Z,W,D])=>Math.abs(x-X)<=W/2&&Math.abs(z-Z)<=D/2))edge=s
    }
    return edge
   }
   const from=lip(a,b),to=1-lip(b,a);
   const n=Math.ceil(Math.max(Math.abs(a.y-b.y)/9,len*(to-from)/76));
   for(let k=0;k<=n;k++){
    const t=from+(to-from)*k/n,y=Math.round(a.y+(b.y-a.y)*k/n);
    floor(a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t,y,width,width)
   }
  }
 }
 g.crossroads={id:'side'+g.zone,steps:[],beds:[],paths:site.lines};
 for(const [j,k]of s.guards.entries()){
  const r=rooms[k];
  for(const [t,mob]of s.mob.entries()){
   const x=r.x+(t?119:-123),z=r.z+(j%2?-65:87),e=ctx.mkMonster(mob,x,z,r);
   Object.assign(e,{x,z,y:r.y,sx:x,sz:z})
  }
 }
 function leader(n,type,name){
  const r=rooms[n],e=ctx.mkMonster(type,r.x,r.z,r);
  elite(e);Object.assign(e,{x:r.x,z:r.z,y:r.y,sx:r.x,sz:r.z,name});return e
 }
 if(id==='thornwood'){
  leader(3,'toxling','Briar Cantor');leader(4,'sporeback','Keeper of the Lodge');
  const e=leader(7,'toxling','The Thornheart');e.maxHp=e.hp=Math.round(e.hp*2.4);
  g.sideGuardian=e;g.sideTask='Track and defeat the Thornheart';g.sideTaskDone=false
 }
 if(id==='sunkenwash')leader(8,'dustjackal','The Floodline Scavenger');
 if(id==='oubliette')leader(7,'revenant','The Nameless Jailer');
 for(const n of s.loot){const r=rooms[n];g.chests.push(loot({x:r.x-125,z:r.z+63,y:r.y,bob:0,opened:false},ctx.rnd))}
 for(const spec of [s.quest,s.gift]){
  if(!spec)continue;
  const [key,title,type,reward,name,where,hint]=spec,main=spec===s.quest;
  if(main)mission(key,title,type,where.length,reward);
  else if(!optional(key,title,type,where.length,reward,{hint}))continue;
  for(const i of where){
   const r=rooms[i];g.pickups.push({x:r.x,z:r.z,y0:r.y+16,bob:ctx.rnd()*3,placed:true,localItem:{id:key,name}})
  }
 }
 furnish(g,site,[]);
 finish(ctx,{sx:start.x,sz:start.z,sy:0,gx:exit.x,gz:exit.z,decoCol:s.stone,decoTheme:s.theme,decoTall:440});
 g.portal=null;g.portalPos.y=exit.y;g.goalPos.y=exit.y;update()
}


// Trials use the hall wall/door renderer and the same equipment escrow as before.
// (0,0) is the training apron. Each path starts there. A lower-case step marks
// a jumping shortcut, never the sole approach to a room or to the exit.
const halls={
 warrior:['NNNEE','NWNE','NENW'],                   // shield wall with two flanking bays
 ranger:['NWNNW','NEENWW','NNw'], // long firing lane
 mage:['NWNEEN','NENW','NWWN','NEENW'],             // central reading court
 berserker:['NWNNEEE','NENNW','NNw'],
 ninja:['NEENWWNW','NWNNEE','NNw','NEnW','NEENN'], // roof crossings over the two courts
 pyromancer:['NNWN','NWWNEE','NEENWNW','NEnW'],
 reaper:['NWWNNEE','NEENWW','NNn'],
 paladin:['NNN','NWNNES','NENNW','NWWN','NEEN','NNw','NNe'], // nave, transept, two chapels
 pirate:['NWNEEEN','NEENWNW','NWWN','NNW','NENw'],
 chronomancer:['NWNENES','NENWNWS','NWWNE','NEENW','NNn'],
 necromancer:['NWWNNEEEE','NEENWW','NWN','NEN','NNn']
};
function trialPlan(cid,origin){
 const routes=halls[cid];if(!routes)return null;
 const cells=new Map(),edges=new Map(),key=([x,z])=>x+'_'+z;
 const cell=(x,z)=>{const k=x+'_'+z;if(!cells.has(k))cells.set(k,[x,z]);return cells.get(k)};
 const delta={N:[0,1],E:[1,0],S:[0,-1],W:[-1,0]};
 for(const route of routes){
  let a=cell(origin,0);
  for(const step of route){
   const [dx,dz]=delta[step.toUpperCase()],b=cell(a[0]+dx,a[1]+dz);
   const id=[key(a),key(b)].sort().join('|');
   if(!edges.has(id)||step===step.toUpperCase())edges.set(id,Object.assign([a,b],{jump:step===step.toLowerCase()}));
   a=b
  }
 }
 const links=[...edges.values()];
 function size(c,goal){
  const x=c[0]-origin,z=c[1],ways=links.filter(e=>e.includes(c));
  if(goal)return [488,440];
  if(!x&&!z)return [462,422];
  const long=ways.every(e=>e[0][0]===e[1][0]),wide=ways.every(e=>e[0][1]===e[1][1]);
  if(ways.length>=3)return [490,438];
  if(ways.length===1)return long?[474,357]:[375,430];
  if(long)return [366,440];if(wide)return [490,343];
  return (x+z)%2?[458,393]:[414,427]
 }
 return {order:[...cells.values()],edges:links,size}
}
// Leave a full lane in the axis of each entrance. Cover on the outside
// shoulders lets a player circle a pack without backing into a sealed door.
function hallCover(g,r){
 const x=r.w*.29,z=r.d*.28,flip=(r.gx+r.gz)%2?1:-1;
 const sets=[
  [[-x,z,61,53,85],[x,-z,61,53,85]],
  [[x,z,98,56,27],[-x,z,98,56,27]],
  [[x,-z,60,93,103],[-x,z,66,64,29]],
  [[-x,-z,70,67,28],[x,-z,50,50,95],[x,z,50,50,95]]
 ];
 const k=(g.trial.length+3*r.gx+r.gz+r.deg)%sets.length;
 for(const [dx,dz,w,d,h]of sets[k]){
  const cx=r.x+dx*flip,cz=r.z+dz;
  if([...g.enemies,...g.chests,...g.healpads,...g.geysers].some(o=>Math.abs(cx-o.x)<w/2+33&&Math.abs(cz-o.z)<d/2+33))continue;
  g.obstacles.push({x:cx,z:cz,w,d,h,kind:h>50?'col':'plat',trialCover:true})
 }
}

root.BFRooms={plans,sides,install,side,outline,trialPlan,hallCover};
})(globalThis);
