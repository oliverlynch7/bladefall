(function(root){
'use strict';
// Each line is one area in story order. Plans are in game units, expressed as
// x z width depth footprint furnishing. Signed orientations face into the route.
// Keep identities in the original story order for rewards, dialogue and checkpoints.
const plans=[
 // Homefields. The village swells around a shared green and narrows at the race.
 `-56 413 742 552 greenwayS awningW
 96 -208 890 498 leavesE hedgeS
 -100 -823 800 600 shelfW cartE
 -735 -1100 520 478 spurN wellW
 174 -1680 935 712 millN crateW
 -998 -1642 908 895 greenwayW hedgeN
 1068 -1868 918 683 garden treeE
 -998 -2734 875 723 lensW rubbleW
 65 -2640 915 660 slipS postE
 1125 -2790 768 690 bellE millS
 207 -3452 852 576 aisleN postW
 -1750 -2440 558 527 crescentN treeE
 -273 -4340 882 672 fanS cartS
 -2300 -907 1290 1210 garden awningN
 -2380 -1760 1080 778 leavesW treeW
 2120 -724 1190 1052 greenwayE hedgeN
 2202 -1720 1120 883 bellS bellE`,
 // Black Woods. Switchbacks between the camp and the canopy.
 `-78 174 941 679 leavesS archE
 -86 -622 1090 764 cleftN rootsW
 -748 -1868 1160 1150 crescentW tentS
 914 -1660 1420 1255 leavesE treeS
 -1912 -2296 1080 1110 greenwayW rootsW
 58 -3122 1460 1020 garden crateE
 -31 -4437 1190 982 fanN archW`,
 // Hollow Canyon. Twin shoulders on the near bank and an exposed far rim.
 `-42 138 866 788 shelfW tentE
 60 -360 892 561 cleftN cairnW
 -1070 -1490 794 803 crescentW cartE
 887 -1160 624 556 spurE flagE
 -28 -2475 1060 808 hookN crateE
 62 -3186 774 434 spurS cairnE
 -508 -3928 1010 885 shelfW tentN
 -58 -4612 956 651 hullN archW`,
 // Lost Canyon. The west records shelf looks down on a double pen.
 `54 222 805 672 bowlS hoistW
 -696 -627 586 542 shelfW deskW
 72 -1880 2260 1420 bastionN cageW
 594 -3575 1150 895 cleftS cageE
 -78 -3972 990 827 fanN tentW
 -2220 -2355 727 637 spurW cageW
 -2028 -3590 1050 965 slipN crateN
 2310 -3320 1022 982 bowlE cairnE
 2025 -4332 854 593 shelfE hoistN
 76 -5032 926 728 lensN flagE`,
 // Ruined Keep. Outer work yards, high wall and double breach.
 `40 101 1050 980 bastionS cartW
 -314 -440 762 575 hookW tentW
 731 -1045 654 514 spurN flagE
 -21 -2170 1860 1480 pressN rubbleW
 1497 -2926 734 797 aisleE anvilN
 -1713 -1565 990 951 bellS bellW
 -1708 -1595 346 332 shelfE flagW
 -52 -3721 1220 925 slipS cageE
 692 -3686 621 532 bastionN hoistE
 -1520 -3600 964 852 hookW shieldW
 -48 -4535 887 672 lensS archE`,
 // Prison. Cross block and high reading gallery around a hollow lift shaft.
 `35 235 776 591 bellS cageE
 -32 -656 702 634 aisleE deskW
 -788 -958 860 620 hookW bedW
 748 -1098 732 778 hookE cageN
 -1071 -1926 791 670 choirN bedW
 -7 -1887 1108 392 gantryS hoistE
 -422 -2565 338 1168 aisleW flagN
 424 -2552 348 1154 aisleE cageS
 -15 -3162 1130 391 lensN hoistW
 58 -3470 918 707 bastionS bedE
 12 -4540 914 685 fanS shieldW
 29 -2940 901 978 pressS crateE`,
 // Frostfell. Windward snow spurs face the western sheltered ridge.
 `-38 234 908 802 spurS cartW
 -849 -767 736 597 bowlW tentW
 -2060 -1310 715 740 crescentW hoistS
 -69 -2014 828 668 cleftS tentW
 23 -2711 667 475 shelfE flagN
 1160 -3465 785 830 bowlN iceE
 -971 -3986 841 755 leavesE tentW
 -15 -4730 1060 682 lensN bellE
 -276 -5402 556 508 spurW iceW`,
 // Ice caves. Paired grates divide the pump room from the frozen galleries.
 `-39 207 787 828 hullS iceW
 23 -1377 927 682 cleftE iceE
 -1380 -2210 1150 738 bowlW deskW
 -2278 -2818 650 528 spurN tentN
 1488 -2450 625 771 shelfW iceE
 -48 -3500 1040 650 slipE hoistW
 -1395 -4190 616 522 hookE pipeE
 -1377 -5360 727 606 aisleS iceN
 14 -4860 860 804 lensN iceE
 32 -5483 908 505 fanN shieldW`,
 // Iron Halls. Warm receiving apron and a pair of cooler runways.
 `42 174 1244 958 slipN crateW
 -60 -1414 1070 781 gantryN pipeE
 -610 -1749 711 465 aisleW bedW
 -1854 -2598 867 939 pressW crateN
 1835 -3117 580 509 hookE anvilE
 21 -3532 1110 689 millE hoistW
 -8 -4066 892 722 gantryE pipeE
 -1288 -4500 800 755 pressN anvilW
 35 -5948 928 873 bellN archE`,
 // Furnace. The west loading bay and raised eastern control room face the core.
 `11 -830 876 1720 bellS flagE
 -1110 -1040 661 799 gantryE pipeW
 32 -2224 1200 706 aisleW deskW
 -969 -3385 828 1430 pressS crateE
 -1967 -3470 701 882 shelfW hoistW
 1342 -3655 750 1198 gantryW flagN
 2370 -3585 756 694 spurE cageE
 2080 -4920 766 728 slipS deskN
 26 -4898 1106 1140 controlsN pipeE
 -1115 -5298 550 466 hookW pipeW
 -41 -6530 975 908 bastionN archW`,
 // Coast. Spit, broken decking, hollow headland, tidal pool and burial beach.
 `-42 -397 981 1990 crescentE mastE
 -1560 -1801 581 601 slipE crateW
 -1452 -2345 534 558 hullN mastW
 1404 -1936 770 710 bowlS tentE
 2310 -1387 752 1590 shelfW rockE
 -1906 -1207 602 561 hookW hoistW
 -1314 -3410 885 767 hullW mastE
 -2155 -3600 785 756 cleftW bellW
 -48 -4080 741 572 garden stoneW`,
 // Headland. A sweeping approach to the switchback, sea arch and wind shelf.
 `48 172 848 1115 spurS mastW
 -311 -1690 848 769 shelfE chainW
 -2128 -2747 767 656 cleftS archW
 -2210 -3820 758 682 crescentW crateW
 -608 -4380 765 501 lensN rockE
 -1574 -4821 634 548 bowlW stoneW
 1246 -4510 576 544 spurE flagW
 271 -4690 805 634 fanN chainE`,
 // Sunspire. Gardens wrap around the waterworks, with two lock balconies.
 `62 35 1208 1370 fanN awningE
 -37 -1416 1132 873 garden basinW
 -1283 -954 623 934 aisleW pipeW
 1711 -1144 879 986 choirE treeN
 -1440 -2174 585 659 crescentW hedgeW
 720 -2276 642 471 millN basinE
 -1071 -2436 770 512 hookE vaseW
 1080 -2050 770 580 hookW vaseE
 -45 -3851 1328 983 lensN prismW
 41 -4494 920 578 bellN archE
 -1845 -3070 486 412 spurN stoneW`,
 // Sky Library. Folded wings around an open nave and a high recovery spur.
 `30 25 1091 1168 fanS vaseW
 -80 -1180 936 680 lensN deskE
 -1135 -1440 490 681 aisleE bookW
 1130 -1915 705 793 choirS bookE
 0 -2861 1170 1078 fanN deskW
 1528 -3653 681 765 shelfE bookW
 2454 -4393 472 436 hookE prismE
 -1310 -3980 993 765 aisleW vaseW
 -1497 -4620 671 552 bellN bookN
 27 -4814 1088 1114 bastionN archE
 1371 -4590 1200 1097 gantryW bookE
 -1945 -3860 415 425 spurW flagN
 -2772 -2850 646 561 crescentW crateW
 -3245 -3454 825 713 slipS hoistS
 -3694 -3622 710 671 bowlE treeW`,
 // Castle Gates. Broken stockade to western laundry, east depot and alarm court.
 `-30 540 788 607 hullS flagE
 -850 -1037 1026 714 hookW anvilW
 -1370 -1826 763 740 pressW basinW
 875 -1892 1198 1104 aisleE cartE
 38 -2737 1008 679 bellS bellE
 -850 -3225 530 717 slipN pipeW
 1872 -2535 785 928 gantryE crateE
 -44 -4520 1656 1680 bastionN shieldW
 50 -5548 842 624 choirN archE
 -1756 -3469 518 425 spurW flagW`,
 // Two turning flights. No room floor spans the gap to another storey.
 `-38 962 703 591 bellS shieldW
 977 4 613 573 hookE hoistE
 -46 -972 755 555 bastionS chainW
 -1330 -151 843 776 aisleW cageW
 34 962 707 591 hookW rubbleE
 32 -998 751 585 fanN chainE
 30 922 861 730 choirN flagW
 1408 -163 590 750 aisleE bedE
 1864 20 500 516 gantryW crateE
 -1672 361 539 506 lensW stoneW`
].map(block=>block.split('\n').map(line=>{
 const [x,z,w,d,shape,feature]=line.trim().split(' ');
 return {x:+x,z:+z,w:+w,d:+d,shape,feature}
}));

// Floor rectangles are adjacent strips. Open notches, raised wings and cut-outs
// remain real gaps where the site is suspended over a lower floor.
const shapes={
 // Village streets and forest clearings. Leave generous routes around the shoulders.
 greenway:[[4,46,0,13],[6,63,13,22],[15,89,22,32],[6,100,32,64],[0,90,64,76],[10,68,76,87],[44,72,87,100]],
 garden:[[30,70,0,12],[17,83,12,23],[6,94,23,35],[0,100,35,62],[6,94,62,77],[17,83,77,89],[30,70,89,100]],
 // The two remote switches send players along the sides of this platform.
 // Only the ends have open machinery bays. Keep the crosswalk flush on both sides.
 controls:[[0,21,0,22],[35,61,3,22],[78,100,0,22],[0,100,22,76],[0,37,76,99],[64,100,76,99]],
 mill:[[0,21,0,22],[35,61,3,22],[78,100,0,22],[0,100,22,41],[13,93,41,63],[0,100,63,76],[0,37,76,99],[64,100,76,99]],
 crescent:[[6,40,0,13],[0,63,13,23],[0,84,23,34],[13,94,34,48],[24,100,48,70],[11,96,70,83],[3,80,83,94],[0,45,94,100]],
 leaves:[[7,39,0,17],[65,92,3,17],[0,100,17,32],[11,94,32,49],[0,81,49,68],[17,95,68,81],[28,100,81,92],[47,77,92,100]],
 // Tapered promontories, leeward bowls and two-sided rock fractures.
 spur:[[48,70,0,12],[38,79,12,24],[23,86,24,35],[17,91,35,52],[8,100,52,69],[0,83,69,78],[9,61,78,91],[26,53,91,100]],
 shelf:[[3,38,0,9],[7,56,9,17],[0,72,17,29],[7,88,29,43],[20,99,43,58],[13,83,58,76],[36,91,76,88],[57,100,88,100]],
 bowl:[[12,46,0,15],[71,94,5,25],[3,58,15,25],[0,100,25,50],[6,87,50,73],[16,95,73,83],[24,81,83,92],[36,64,92,100]],
 cleft:[[0,26,0,25],[57,87,4,17],[50,100,17,25],[0,100,25,42],[9,83,42,63],[19,97,63,78],[0,42,78,93],[68,87,78,100]],
 // Masonry is laid in bays. The cross aisle gives access to each wing.
 bastion:[[0,26,0,21],[74,100,0,21],[0,100,21,36],[20,80,36,63],[0,100,63,78],[6,40,78,94],[53,93,78,100]],
 aisle:[[0,61,0,18],[0,83,18,31],[19,83,31,63],[0,100,63,81],[32,100,81,91],[32,62,91,100]],
 hook:[[4,96,0,17],[0,100,17,32],[0,69,32,54],[12,77,54,71],[29,100,71,85],[59,93,85,100]],
 bell:[[33,67,0,16],[23,77,16,32],[12,88,32,49],[4,96,49,69],[0,100,69,83],[23,77,83,92],[39,61,92,100]],
 // Service catwalks, freight slips, sheds and ship decks.
 slip:[[0,24,0,32],[41,62,0,32],[78,100,0,32],[0,100,32,56],[17,100,56,75],[17,60,75,100],[71,96,75,91]],
 press:[[26,70,0,21],[0,100,21,39],[13,87,39,60],[0,100,60,76],[8,36,76,94],[57,83,76,100]],
 gantry:[[0,90,0,17],[0,59,17,30],[11,93,30,44],[21,79,44,64],[4,100,64,79],[39,100,79,100]],
 hull:[[38,59,0,12],[26,71,12,23],[18,84,23,38],[9,91,38,56],[2,98,56,73],[0,100,73,88],[17,89,88,100]],
 // Library, palace and tower. A fan points inward to the next court.
 fan:[[8,42,0,10],[58,92,0,10],[0,100,10,30],[6,94,30,49],[17,83,49,65],[26,74,65,79],[33,67,79,100]],
 lens:[[36,64,0,12],[21,79,12,22],[12,88,22,34],[0,100,34,66],[12,88,66,78],[21,79,78,88],[36,64,88,100]],
 choir:[[16,43,0,20],[57,84,0,20],[0,100,20,36],[11,89,36,65],[0,100,65,82],[28,72,82,100]],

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
 const slots=/^(press|mill|bastion|split)/.test(room.shape)?[[.16,0],[-.16,0],[.36,-.2]]:[[.31,0],[.3,.22],[.29,-.21],[.23,-.27],[.34,.11]];
 const count=/^(split|green|channel|docks|field|press|bastion|choir|garden|mill|slip|bowl|crescent|fan|leaves)/.test(room.shape)?2:1;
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
  // A tent roof at the second landing raises it above the jump line.
  ||g.peaks?.campRidge?.some(q=>Math.abs(q.y-y)<123&&near(q,x,z,r))
  ||site.features.some(q=>gap(q,{x,z})<r+q.radius+44&&Math.abs(q.y-y)<115)
  ||g.walls.some(o=>near(o,x,z,r)&&o.h>y+30&&(o.y0||0)<y+100)
  ||g.obstacles.some(o=>o.kind==='col'&&near(o,x,z,r)&&o.h>y+20&&(o.y0||0)<y+100);
 for(const room of site.places)if(!room.banks)feature(site,room,crowded);
 for(const q of site.features){
  // The east cot otherwise covers Sly and seals off the chapel approach.
  if(g.prison&&q.kind==='bed'&&q.x===205&&q.z===-3470){q.x=328;q.z=-3352}
  // Storage belongs on the high walk. Each gap between presses is a
  // waiting space, too narrow for a crate and a player under a rising ram.
  if(g.prison&&q.kind==='crate'&&q.z===-2940){
   Object.assign(q,{x:q.x<0?2990:3210,y:218,z:-2737,side:true,dir:'N',radius:48});
  }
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
  // The hand-built banks already carry the rig. A solid room template
  // here would roof over Hugo and block both speech and the rope.
  if(old.banks){
   site.places.push({...next,...old,pieces:old.banks});continue;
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
   ['Hartsfoot',0,220,0,840,650,'leavesN','archE'],
   ['Antler snare',-1130,-245,28,761,625,'crescentW','rootsN'],
   ['Swine wallow',760,-625,0,835,670,'bowlE','treeE'],
   ['The hollow oak',-310,-1360,92,1028,750,'garden','rootsW'],
   ['High lodge',-1700,-2110,310,790,815,'bellW','tentW'],
   ['Violet marsh',490,-1860,24,823,740,'greenwayS','rootsE'],
   ['Firefly pools',1470,-2480,50,650,790,'cleftE','stoneN'],
   ['Thornheart den',-690,-3230,116,1300,1104,'leavesS','treeW'],
   ['The missing hunters',1070,-3870,164,783,593,'spurE','tentS'],
   ['Sunbreak',-320,-4600,180,710,680,'fanN','archW']
  ]},
 sunkenwash:{
  theme:'canyon',stone:'#956e44',mob:['dustjackal','sparkling'],guards:[1,2,4,5,7],
  quest:['washRelics','Recover the three Flood Relics','collect',120,'Flood Relic',[1,4,6]],
  gift:['washBells','Ring the three drowned warning bells','activate','floodwardenSeal','Drowned Bell',[2,5,8],'Follow the abandoned bell towers around the basin.'],
  loot:[2,7],roads:[[0,1,2,4,6,7,9],[0,3,5,8,7],[3,4,5],[6,8]],
  rooms:[
   ['Broken viaduct',0,182,0,770,700,'slipN','postE'],
   ['Mammoth bed',-1170,-350,70,945,899,'crescentW','cairnW'],
   ['First belfry',-1720,-1630,230,676,565,'bellN','bellW'],
   ['Recapture weir',840,-880,59,908,730,'gantryE','hoistE'],
   ['The dry canal',-510,-1540,32,785,1107,'hookN','stoneN'],
   ['Flood tower',1080,-1770,137,685,632,'spurE','bellE'],
   ['Drowned square',-1210,-2720,0,1110,900,'bowlW','cartW'],
   ['Ribcage',-150,-3690,30,968,750,'cleftN','rockW'],
   ['Lookout gong',1210,-3040,226,639,650,'shelfE','bellE'],
   ['Sluice outfall',1240,-4570,0,752,740,'hullE','archE']
  ]},
 oubliette:{
  theme:'dungeon',stone:'#55556b',mob:['revenant','bones'],guards:[1,3,4,6,7],
  quest:['prisonRecords','Recover the prisoners’ records','collect',150,'Prison Record',[1,4,7]],
  gift:['oubTestimony','Recover the three hidden witness testimonies','collect','witnessChain','Witness Testimony',[2,5,8],'Search the infirmary, the pit and the high witness stand.'],
  loot:[5,8],roads:[[0,1,3,4,6,7,9],[1,2,3],[4,5,6],[7,8,9]],
  rooms:[
   ['Lock bridge',0,220,0,690,770,'bastionN','flagE'],
   ['Intake desk',960,-490,75,799,704,'aisleE','deskW'],
   ['Sick ward',1720,-1700,113,800,804,'hookE','bedE'],
   ['Grating',390,-1510,145,685,842,'pressS','cageW'],
   ['Iron registry',-740,-1740,211,1070,845,'choirE','bookN'],
   ['The oubliette',-1890,-1750,92,769,712,'crescentW','cageW'],
   ['Chain hoist',-1470,-3090,238,822,825,'gantryW','hoistW'],
   ['The jailer’s walk',40,-3300,307,1106,747,'aisleN','chainW'],
   ['Witness stand',1420,-3670,451,635,770,'fanE','deskE'],
   ['The verdict',-50,-4750,357,812,750,'bellN','archW']
  ]},
 glaciervault:{
  theme:'frost',stone:'#689bb6',mob:['frostshell','frostling'],guards:[1,2,3,6],
  quest:['thermalCores','Restore the three thermal conduits','activate',180,'Thermal Core',[1,3,6]],loot:[2,5],
  roads:[[0,1,3,4,6,7],[0,2,3,5,6],[1,4]],
  rooms:[
   ['Glacier lip',0,228,0,880,650,'spurS','flagE'],
   ['Melt intake',-1270,-390,42,759,851,'cleftE','pipeW'],
   ['Rime steps',910,-840,161,782,680,'shelfN','iceN'],
   ['Warm spring',-110,-1630,120,1100,914,'bowlW','basinE'],
   ['Cold shelf',-1650,-2410,295,845,871,'spurW','iceN'],
   ['Observation lens',960,-2860,371,790,926,'lensN','prismE'],
   ['Deep reservoir',-740,-3540,175,1134,807,'crescentN','pipeW'],
   ['Steam chimney',530,-4610,318,676,811,'bellE','archE']
  ]},
 magmacore:{
  theme:'ember',stone:'#63362f',mob:['magmaskit','emberling'],guards:[1,3,4,6],
  quest:['coreValves','Stabilize the three core valves','activate',220,'Core Valve',[1,4,6]],loot:[2,5,7],
  roads:[[0,1,2,4,6,8],[1,3,5,6],[2,3],[6,7,8]],
  rooms:[
   ['Ash inlet',0,229,0,851,692,'slipS','pipeW'],
   ['Vent platform',910,-555,89,932,718,'pressE','pipeE'],
   ['Pouring arm',1570,-1490,309,691,852,'gantryE','hoistE'],
   ['Blackened anvil',85,-1550,161,785,810,'hookW','anvilS'],
   ['High pressure',760,-2640,463,798,798,'bellN','pipeN'],
   ['Slag trench',-1150,-1970,215,751,865,'shelfW','rubbleW'],
   ['Crucible lip',-395,-3450,542,1044,855,'crescentN','pipeW'],
   ['Quenching tower',-1730,-3930,376,688,802,'spurW','basinW'],
   ['Exhaust',-30,-5070,258,850,643,'fanN','archE']
  ]},
 reapersgate:{
  theme:'void',stone:'#473459',mob:['shadeling','blinkstalker'],guards:[1,2,4,6],
  quest:['reaperSeals','Break the three Reaper seals','activate',240,'Reaper Seal',[1,4,6]],loot:[2,5],
  roads:[[0,1,2,4,6,7],[1,3,4],[2,5,6],[4,5]],
  rooms:[
   ['Ferry landing',0,212,0,732,826,'hullN','mastE'],
   ['Breath',-80,-730,39,996,746,'shelfS','stoneW'],
   ['Ossuary',-1570,-1160,188,845,907,'hookW','chainN'],
   ['Graveyard',1430,-1440,173,829,858,'bastionE','stoneE'],
   ['Silence',220,-2200,317,1046,1010,'lensW','bellE'],
   ['Requiem choir',-1660,-2670,350,757,965,'choirS','bookW'],
   ['Crossing of souls',-690,-3600,508,957,853,'cleftN','chainE'],
   ['Reaper’s arch',900,-4430,477,852,746,'bellN','archN']
  ]},
 reliquary:{
  theme:'marble',stone:'#d5b37b',mob:['marblestatue','sunpriest'],guards:[1,2,4,6],
  quest:['sunKeys','Recover the three Sun Keys','collect',260,'Sun Key',[1,4,6]],loot:[2,3,5],
  roads:[[0,1,3,4,6,7],[0,2,4,5,6],[3,5]],
  rooms:[
   ['Temple steps',0,227,0,968,675,'fanS','vaseE'],
   ['Book of debts',1250,-535,94,987,773,'aisleE','deskE'],
   ['The scales',-1270,-890,171,869,862,'choirW','basinW'],
   ['Sun dial',1120,-1840,249,752,794,'lensE','prismE'],
   ['Coffer chamber',-140,-2130,285,968,881,'bastionW','crateW'],
   ['Eastern lens',905,-3100,426,914,858,'garden','prismE'],
   ['Prism lock',-1090,-3480,480,871,916,'hookW','prismW'],
   ['Votive court',90,-4620,505,890,705,'fanN','archN']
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
     // Stop at the first lip. A later finger of land can have
     // open water between it and the centre of a concave room.
     if(!o.pieces.some(([X,Z,W,D])=>Math.abs(x-X)<=W/2&&Math.abs(z-Z)<=D/2))break;
     edge=s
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
   Object.assign(e,{x,z,y:r.y,sx:x,sz:z,fieldPair:id+'-'+k,fieldBeat:j%2})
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
