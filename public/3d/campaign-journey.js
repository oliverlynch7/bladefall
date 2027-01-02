/* Sparse in-world destination signs; never reveal puzzle solutions or secrets. */
(function(root){'use strict';
const areas={
 '3:0':{api:'BFSnowbound',theme:'frost',roads:['climb','liftHouse','summit','camp','cave'],signs:[]},
 '3:1':{api:'BFIceCaves',theme:'frost',roads:['entry','laboratory','west','descent','channels','exit'],signs:[]},
 '4:0':{api:'BFIronHalls',theme:'ember',roads:['entry','floor','stores','machine','mold','exit'],signs:[]},
 '4:1':{api:'BFGreatFurnace',theme:'ember',roads:['entry','main','transport','east','office','cooling','exit'],signs:[]},
 '5:0':{api:'BFShipwreckShore',theme:'coast',roads:['beach','wreck','lookout','cave','rose'],signs:[]},
 '5:1':{api:'BFThunderCliffs',theme:'coast',roads:['ascent','upper','arch','cave','tide'],signs:[]},
 '6:0':{api:'BFPalaceCourtyard',theme:'palace',roads:['entry','water','westGarden','eastGarden','eastBalcony','westBalcony','mirror'],signs:[]},
 '6:1':{api:'BFSkyLibrary',theme:'palace',roads:['main','maintenance','records','shelves','display','archive'],signs:[]},
 '7:0':{api:'BFCastleGates',theme:'castle',roads:['landing','yard','supply','court','store'],signs:[]},
 '7:1':{api:'BFLongAscent',theme:'castle',roads:[],signs:[]}
};
const entry=g=>g&&!g.hub&&!g.trial&&!g.side&&!g.endless&&!g.delve&&!g.voyage&&!g.bonusActive&&!g.arena&&!g.bossRush&&!g.sprintFun&&!g.devKeep&&!g.devBriar?areas[g.zone+':'+g.area]:null;
function install(g){const a=entry(g);if(!a)return;g.obstacles=g.obstacles.filter(o=>o.journeySign===undefined);g.journeySigns=a.signs.map((s,i)=>{
 const [x,z,y,title,detail]=s;const floors=g.obstacles.filter(o=>o.kind==='plat'&&Math.abs(x-o.x)<=o.w/2&&Math.abs(z-o.z)<=o.d/2&&Math.abs(o.h-y)<45);
 const height=floors.length?Math.max(...floors.map(o=>o.h)):y;
 g.obstacles.push({kind:'col',x,z,y0:height,w:14,d:14,h:height+130,invisible:true,journeySign:i});return {x,z,y:height,title,detail};
 });}
function nearestStep(g,points,goalIndex){let best=Infinity,index=0;for(let i=0;i<=goalIndex;i++){const q=points[i],d=Math.hypot(q[0]-g.p.x,q[1]-g.p.z)+Math.abs(q[2]-g.p.y)*4;if(d<best){best=d;index=i;}}return {index,d:best};}
function trailTurn(p,t,choose,reach=390){
 let best=Infinity,turn=null;
 function follow(path,navLabel,exit){
  for(let i=1;i<path.length;i++){
   const [a,b,h]=path[i-1],[x,z,y]=path[i],dx=x-a,dz=z-b;
   const u=Math.max(0,Math.min(1,((p.x-a)*dx+(p.z-b)*dz)/(dx*dx+dz*dz)));
   const d=Math.hypot(p.x-a-u*dx,p.z-b-u*dz,(p.y-h-u*(y-h))*1.5);
   if(d>=best)continue;
   best=d;
   const advance=(1-u)*Math.hypot(dx,dz)<56;
   const step=advance?(path[i+1]||exit):path[i];
   turn=step?{...t,x:step[0],z:step[1],y:step[2],journeyVia:true,navLabel}:null;
  }
 }
 choose(follow);
 return best<reach?turn:null;
}
// On the west fork the nearest main switchback can be across a ravine.
// Project onto the walk the hero has actually taken. Only point at the
// jumping line after stepping beyond the bank, never at the hidden cache.
function westTrail(p,t,roads){
 const {liftHouse,basin,pier,rim,sheltered,climb}=roads;
 const cutting=p.x< -2550&&p.x> -3190&&p.z< -170&&p.z> -430;
 return trailTurn(p,t,follow=>{
  if(cutting){
   follow([basin[2],...root.BFSnowbound.floes,basin.at(-1)],'Jump to the next ice ledge',rim[1]);
   return;
  }
  follow(climb,'Climb to Heath’s shelter');
  follow(liftHouse,'Follow the trail to Heath');
  follow(sheltered,'Return to the switchbacks',climb[10]);
  follow(basin,'Walk around the ice basin',rim[1]);
  follow([pier[2],pier[1],pier[0]],'Leave the lift along the flags',rim[1]);
  follow(rim,'Follow the rim to Heath',liftHouse[7]);
 },cutting?Infinity:390);
}
// On the far bank the summit is visible across the void. Stay on the
// route the player chose instead of pointing through the glacier.
function upperTrail(g,t,roads,f){
 const p=g.p;
 const via=([x,z,y],navLabel)=>({...t,x,z,y,navLabel,journeyVia:true});
 const slide=g.expedition?.slide;
 if(p.x>715&&p.x<=881&&p.z< -2520&&p.z> -3200&&p.y<510&&
    (slide?.phase==='warning'||slide?.phase==='running'&&slide.z<p.z+125)){
  return via([836,-2916,466],'Wait behind the flags');
 }
 const camp=g.peaks.campRidge;
 if(camp&&p.x< -400&&p.z< -3250&&p.z> -3950&&p.y>=602){
  const nearest=camp[nearestStep(g,camp.map(q=>[q.x,q.z,q.y]),camp.length-1).index];
  if(Math.hypot(nearest.x-p.x,nearest.z-p.z)<205){
   const next=camp[camp.indexOf(nearest)+1];
   if(next)return via([next.x,next.z,next.y],'Hold jump to reach the next ledge');
   if(!f['ff.camp.open'])return via([-500,-3530,810],'Release the survey rig');
   if(!f['ff.cache'])return via([-671,-3593,810],'Open the chest');
   return via([-880,-3780,580],'Drop back to camp');
  }
 }
 if(p.x<425&&p.z< -2900&&(p.x< -390||p.z> -4100)){
  const back=p.z< -3950||p.x< -1090;
  const line=back?roads.campReturn:roads.camp;
  const {index}=nearestStep(g,line,line.length-1);
  const a=line[index],b=line[index+1]||roads.campReturn[1];
  const before=(p.x-a[0])*(b[0]-a[0])+(p.z-a[1])*(b[1]-a[1])<0;
  const step=before&&Math.hypot(p.x-a[0],p.z-a[1])>90?a:b;
  return via(step,back||step===roads.campReturn[1]?'Follow the west rim to the summit':'Climb through the camp');
 }
 const ledges=root.BFSnowbound.icefall;
 if(ledges&&p.x>1150&&p.x<1335&&p.z< -4060&&p.z> -4410&&p.y>612){
  const next=p.z> -4140?ledges[0]:p.z> -4290?ledges[1]:roads.summit.at(-4);
  return via(next,'Jump across the icefall');
 }
 return null;
}
function guide(g,t){if(!t||!entry(g))return t;const f=g.storyState?.flags||{},p=g.p;
 if(g.zone===4&&g.area===0&&g.iron&&p&&f['ih.line.open']&&f['ih.cart']){
  // The drive stays solid. Step clear on either side, pass the teeth,
  // then meet the center of the narrow deck before the floor ends.
  const side=p.x<0?-1:1;
  const via=(x,z,navLabel)=>({...t,x,z,y:100,journeyVia:true,navLabel});
  if(p.z<=-4190&&p.z> -4500&&Math.abs(p.x)<420){
   if(p.z> -4330&&Math.abs(p.x)<113)return via(side*155,-4300,'Go around the sled');
   return via(side*148,-4540,'Pass the gear');
  }
  if(p.z<=-4500&&p.z> -4990&&Math.abs(p.x)<420){
   if(Math.abs(p.x)>125)return via(0,-4550,'Cart bridge');
   return via(0,-5060,'Cross the cart bridge');
  }
  return {...t,navLabel:p.z> -4190?'Return to the cart bridge':'Great Furnace'};
 }
 if(g.zone===4&&g.area===1&&g.furnace&&p){
  if(f['gf.access']&&!f['gf.martin.met']&&p.z> -1670)return {...t,x:0,z:-1750,y:120,navLabel:'Cross the gatehouse'};
  if(f['gf.martin.met']&&!f['gf.passage']&&p.x> -590)return {...t,x:-700,z:-2700,y:120,navLabel:'Factory floor'};
  if(f['gf.transport']&&!f['gf.evacuated']&&p.x< -1300){
   if(p.x< -1550&&p.z> -3930)return {...t,x:-1780,z:-4080,y:220,navLabel:'South end of the chain walk'};
   return {...t,x:-900,z:-4120,y:137,navLabel:'Turn toward the work bell'};
  }
  if(f['gf.passage']&&f['gf.quiet']&&!f['gf.transport']&&p.z> -3170){
   if(p.x> -1290&&p.z< -2790)return {...t,x:-1140,z:-2680,y:134,navLabel:'Transport walkway'};
   if(p.x> -1380)return {...t,x:-1480,z:-2600,y:165,navLabel:'Chain house walk'};
   if(p.x> -1820)return {...t,x:-1920,z:-2720,y:220,navLabel:'Chain house turn'};
   return {...t,x:-1950,z:-3320,y:220,navLabel:'Transport brake'};
  }
 }
 // Keep the compass on the mountain switchbacks and off the drops between floors.
 if(g.zone===3&&p&&g.area===0&&g.peaks){
  // The cave prompt is directly under the lip. Lead past the edge before
  // aiming back at the doorway, or the compass stops on the high shelf.
  if(f['ff.reflect.open']&&t.key==='ff.cave'&&p.y>900&&p.z>t.z-35){
   return {...t,z:t.z-70,y:g.peaks.corniceRidge?.at(-1)?.y??p.y,navLabel:'Step down to the cave',journeyVia:true};
  }
  const roads=root.BFSnowbound?.paths;
  if(roads?.basin&&!f['ff.part']&&p.x< -1050&&p.z> -2460){
   const step=westTrail(p,t,roads);
   if(step)return step;
  }
  const ascent=!f['ff.part']&&p.y<361,upper=f['ff.heater']&&!f['ff.reflect.open']&&p.y<726;
  if(roads?.camp&&f['ff.heater']&&!f['ff.reflect.open']){
   const step=upperTrail(g,t,roads,f);
   if(step)return step;
  }
  if(roads&&(ascent||upper)){
   const path=ascent?roads.climb:roads.summit;
   const n=nearestStep(g,path,path.length-1);
   if(n.d<675&&n.index<path.length-1){
    const next=path[n.index+1],here=path[n.index];
    const projected=(p.x-here[0])*(next[0]-here[0])+(p.z-here[1])*(next[1]-here[1]);
    // Height selects the correct road. On that road use horizontal distance
    // so climbing a sloped corner cannot send the compass back a step.
    const [x,z,y]=Math.hypot(p.x-here[0],p.z-here[1])>160&&projected<0?here:next;
    const navLabel=ascent?'Climb to Heath’s shelter':p.z> -2510?'Cross the bridge':'Follow the ridge to the summit';
    return {...t,x,z,y,navLabel};
   }
  }
 }
 if(g.zone===3&&g.area===1&&g.iceCaves){
  if(!f['ic.free']&&p.z> -2080&&root.BFIceCaves?.paths){
   const {entry,laboratory,west}=root.BFIceCaves.paths;
   // Keep the short route at the page. Commit to the long route only once
   // the player actually turns west. Leave Hugo's lower trail alone.
   const turn=trailTurn(p,t,follow=>{
    follow(entry,'Descend through the ice gallery',laboratory[1]);
    follow(laboratory,'Approach the laboratory');
    if(p.x< -276)follow(west,'Follow the high shelf to the laboratory');
   },245);
   if(turn)return turn;
  }
  // The road graph joins both the lower pack trail and the lab descent.
  // Meet it on the dry side of the hoist, then pass the gap beside the pump.
  if(t.key==='ic.lock.1'){
   if(p.z> -3440||p.x< -230||(p.x< -115&&p.z> -3715))return {...t,x:-60,z:-3510,y:180,navLabel:'Follow the tunnel to the waterworks'};
   if(p.z> -3790)return {...t,x:-60,z:-3810,y:180,navLabel:'Approach the pump'};
  }
  if(t.key==='ic.lock.2'&&p.z> -3985){
   // The first part of a standing jump accelerates slowly. Point across
   // only when there is enough range to land, even from a dead stop.
   if(p.z> -3895||Math.abs(p.x)>40)return {...t,x:0,z:-3906,y:180,navLabel:'Move to the edge'};
   return {...t,navLabel:'Jump to the float'};
  }
 }
 // Do not point straight through two revolutions of the tower. Each landing
 // shares X/Z with another floor, so height must select the correct flight.
 if(g.zone===7&&g.area===1&&(['la.lower','la.upper','la.summit'].includes(t.key)||t.navLabel==='Clear the guards')){
  const {path,gaps}=root.BFLongAscent;
  const goal=t.key==='la.lower'?60:t.key==='la.upper'?180:240;
  // Only steer toward a broken step from this circuit. Keep the far
  // lip selected throughout a jump, even above another flight.
  const foot=p.onGround===false&&g.lastSafe?g.lastSafe:p;
  for(const i of gaps){
   if(i>=goal)continue;
   const [a,b,h]=path[i];
   if(Math.hypot(foot.x-a,foot.z-b)>225||Math.abs(foot.y-h)>95)continue;
   const [x,z,y]=path[i+1],shelf=Math.abs(foot.x-a)<116&&Math.abs(foot.z-b)<116&&Math.abs(foot.y-h+70)<3;
   // Walk out onto the last intact slab on the longer crossing.
   // A short, steep jump needs a closer takeoff than a shallow one.
   const before=foot.z*a-foot.x*b>=0,reach=y-h>15?127:150;
   if(shelf||before&&Math.hypot(x-foot.x,z-foot.z)<=reach)
    return {...t,x,z,y,navLabel:shelf?'Jump back up':'Jump the gap',journeyVia:true};
   if(before){
    const [u,v,w]=path[i-1],advance=Math.hypot(x-u,z-v)>=reach ? .24 : 0;
    return {...t,x:u+advance*(a-u),z:v+advance*(b-v),y:w+advance*(h-w),navLabel:'Broken steps ahead',journeyVia:true};
   }
  }
  // The upper handle branches east, back along the approach. Inside
  // its landing a nearest-stair lookup would keep turning us around.
  if(Math.abs(p.y-t.y)<18&&Math.hypot(p.x-t.x,p.z-t.z)<435)return t;
  const n=nearestStep(g,path,goal);
  if(n.d<330&&n.index<goal-3){
   let i=Math.min(goal,n.index+3);
   if(gaps.includes(i))i++;
   const [x,z,y]=path[i];
   return {...t,x,z,y,navLabel:'Follow the rising stair',journeyVia:true};
  }
 }
 if(g.zone===3&&g.area===0&&t.clueId==='ff.reflect'&&!f['ff.reflect.open']&&p.y<925){const route=[[0,-4720,740],...(g.peaks?.corniceRidge||[]).map(q=>[q.x,q.z,q.y])],n=nearestStep(g,route,route.length-1),q=route[Math.min(route.length-1,n.index+1)];return {...t,x:q[0],z:q[1],y:q[2],navLabel:'Climb the cornice ledges',journeyVia:true};}
 // The lower lock sits above an undercroft. From the wheel, following
 // the objective directly cuts the corner beneath the garden walk.
 if(g.zone===6&&g.area===0&&p&&['pc.west.lower','pc.west.upper'].includes(t.key)&&g.court?.walks?.westGarden&&p.y<224&&p.x< -640){
  const path=g.court.walks.westGarden;
  // Keep the lower fork stable when the balcony above becomes closer in X/Z.
  const bend=p.z> -1510?1:p.z> -1705&&p.x> -1410?2:p.z> -2090?3:0;
  if(bend){
   const [x,z,y]=path[bend];
   return {...t,x,z,y,journeyVia:true,navLabel:bend===1?'Climb from the waterworks':'Follow the west garden walk'};
  }
 }
 // The library's upper reading hall cannot be reached through its locked
 // doorway. The original Hugh/service-passage choice stays available.
 if(g.zone===6&&g.area===1&&!f['sl.access']&&p.y<140&&p.x<-500){const o=g.storyObjects.find(o=>o.key==='sl.maintenance');if(o)return {...o,navLabel:'Service latch'};}
 return t;
}
root.BFCampaignJourney={areas,entry,install,guide};
if(typeof module!=='undefined')module.exports=root.BFCampaignJourney;
})(typeof window!=='undefined'?window:globalThis);
