// Regional diversions share the campaign's reward ledger. No alternate quest gates.
(function(root){
'use strict';
const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),clamp=x=>Math.max(0,Math.min(1,x));
const openAir=(z,a)=>a===0&&[0,1,2,3,5,6,7].includes(z)||a===1&&[0,1,5].includes(z);
const palette=['#ffc35c','#71ebff','#a69bf4','#66ddff','#ff8735','#74ffda','#ffd682','#d399ff'];
function make(g,m){
 const data=root.BFExcursions[g.zone],p=g.p;
 const w={zone:g.zone,area:g.area,clock:0,sky:openAir(g.zone,g.area),folk:[],scene:g.enemies,next:0,flags:[],seed:g.runSeed};
 if(!data||g.area!==0)return w;
 const [x,z,y,title,kind,story]=data;
 w.place={x,y,z,title,kind,story,color:palette[g.zone]};
 w.key='legacy:'+g.zone;
 w.found=!!m.fieldBook?.secrets?.includes(g.zone);
 w.stage=0;w.home=g.rescue?{x:-171,y:0,z:644}:{x:p.x+106,y:p.y,z:p.z};
 w.animal={x:x+78,y,z:z+42};
 w.trader=g.rescue?{id:'roadtrader',x:-198,y:0,z:553}:{id:'roadtrader',x:p.x-94,y:p.y,z:p.z-126};
 // Keep the trader and her short walk on the other side of the refuge from Caleb.
 if(g.zone===1&&g.cliffs)Object.assign(w.trader,{x:217,y:0,z:125});
 if(g.peaks)Object.assign(w.trader,{x:-79,y:4,z:211});
 w.tradeX=w.trader.x;
 return w;
}
function weather(w,t,reduced){
 w.clock=t;
 const hour=(t/25+9)%24,day=.5+.5*Math.cos((hour-13)*Math.PI/12);
 const storm=w.sky&&[0,1,2,5].includes(w.zone)?clamp((Math.sin(t*.029+w.zone*3-1.25)-.4)*1.8):0;
 w.hour=hour;w.night=w.sky?clamp((.65-day)*1.82):0;
 w.dusk=w.sky?clamp(1-Math.abs(day-.51)*6):0;
 w.rain=storm;w.flash=storm>.75&&!reduced?clamp(1-(t%15.6)*2.1)*.34:0;
}
function schedule(g,w,m,t){
 const village=g.zone===0&&g.area===0,rest=w.hour<6||w.hour>20;
 w.folk.length=0;
 if(!w.place)return;
 const u=w.trader;
 if(!rest&&[0,1,3,5,6].includes(g.zone)){
  if(gap(g.p,u)>100)u.x=w.tradeX+Math.sin(t*.19)*21;
  w.folk.push({...u,task:'trade',walking:gap(g.p,u)>100});
 }
 if(w.resettled&&!village&&!rest){
  const a=w.home;
  for(let i=0;i<2;i++)w.folk.push({id:i?'roadcook':'roadmason',x:a.x+69+i*52,y:a.y,z:a.z-34,walking:false,task:i?'meal':'build'});
 }
 if(!village)return;
 const meal=w.hour>11.5&&w.hour<13.5||w.hour>17&&w.hour<19;
 const cycle=(t%38)/38,route=clamp(Math.sin(cycle*Math.PI*2)*1.22+.4);
 const home=clamp((w.hour-19)/1.2)+clamp((7-w.hour)/1.2);
 const recovering=!!m.zoneDone?.outskirts;
 w.repaired=recovering;
 if(!rest){
  const tasks=[['roadbaker',118,235,96,17],['roadmason',213,-210,250,-74],['roadcook',-55,204,-81,14]];
  tasks.forEach(([id,x,z,X,Z],i)=>{
   const a=clamp((meal?.54:i===1?1-route:route)*(1-clamp(home)));
   const walking=!meal&&a>.01&&a<.99;
   w.folk.push({id,x:x+(X-x)*a,y:0,z:z+(Z-z)*a,walking,task:meal?'meal':walking?'walk':i===1?'build':'chat'});
  });
 }
}
function solve(g,w,api){
 if(w.done||w.found&&!api.party)return;
 w.done=true;w.stage=3;
 api.reward(w);api.say(w.place.title,w.found?'The seal opens for your companions.':'The seal opens. Collect the cache at the marker.',w.place.color);
}
function tick(g,m,api){
 let w=g._wild;
 if(!w||w.scene!==g.enemies||w.area!==g.area||w.zone!==g.zone||w.seed!==g.runSeed)w=g._wild=make(g,m);
 const t=g.time,p=g.p;
 weather(w,api.guest?t+(w.offset||0):t,m.reduceMotion);
 if(w.next>t)return;
 w.next=t+.09;schedule(g,w,m,w.clock);
 if(!w.place)return;
 w.party=api.party;
 root.BFRefuge?.memo(g,m,api);
 const q=w.place,d=gap(p,q);
 if(w.foe&&w.foe.dead&&!w.done)solve(g,w,api);
 if(api.party&&q.kind!=='pair')return;
 if(!w.found&&m.fieldBook?.secrets?.includes(g.zone)){w.found=true;w.visit=true;api.say(q.title,'Explore the arch or ride back at the blue pennant.',q.color)}
 if(w.found&&d<110&&Math.abs(p.y-q.y)<28)w.visit=true;
 const critter=w.animal;
 if(q.kind==='fox'&&!w.found&&!w.done){
  const phase=w.stage===0?0:w.stage===1?1:2;
  const X=q.x+[72,-79,7][phase],Z=q.z+[39,27,-48][phase];
  critter.x+=Math.sign(X-critter.x)*Math.min(Math.abs(X-critter.x),12);
  critter.z+=Math.sign(Z-critter.z)*Math.min(Math.abs(Z-critter.z),12);
  if(d<180&&p.atkTimer>0){w.fled=t+1.6;w.stage=0}
 }
 if(q.kind==='pair'&&!w.done&&(!w.found||api.party)){
  const on=(a,s)=>a.hp>0&&!a.dead&&!a.downed&&Math.abs(a.y-q.y)<30&&Math.hypot(a.x-q.x-s*111,a.z-q.z)<42;
  const crew=[p,...(api.peers||[]).filter(v=>v.hp>0&&v.last<1&&!v.spectating&&v.zone===g.zone&&v.area===g.area)];
  for(let i=0;i<2;i++)if(crew.some(a=>on(a,i*2-1)))w.flags[i]=t+3.2;
  if(w.flags[0]>t&&w.flags[1]>t&&!api.guest)solve(g,w,api);
 }
 if(q.kind==='falls'&&w.rung>t&&Math.abs(p.x-q.x)<62&&p.z<q.z-16&&p.z>q.z-112&&Math.abs(p.y-q.y)<55)solve(g,w,api);
}
function interaction(g,m,api){
 const w=g._wild,p=g.p;if(!w?.place||w.area!==g.area||w.zone!==g.zone||w.scene!==g.enemies||!p.onGround||p.dragonRide||p.dead)return;
 const q=w.place,t=g.time,d=gap(p,q);
 function action(at,label,act,r=88){
  if(gap(p,at)>r||Math.abs(p.y-at.y)>44||!api.clear(p,at))return;
  return {x:at.x,y:at.y+64,z:at.z,label,act:()=>{if(g._wild!==w||gap(p,at)>r+9||p.dead||p.downed||!api.clear(p,at))return;act()}};
 }
 if(!api.party&&w.resettled){
  const n=w.folk.filter(n=>n.id==='roadcook'||n.id==='roadmason').sort((a,b)=>gap(p,a)-gap(p,b))[0];
  if(n&&gap(n,p)<46){
   const known=root.BFRefuge.state(m).pages.includes(g.zone),cook=n.id==='roadcook';
   return action(n,cook?'Visit the cook':'Talk to the mason',()=>{
    let line=cook?'We kept a place for you. Sit a moment.':'We can rebuild now. This was a dangerous road before you came.';
    if(known)line=cook?'I heard you rescued a page. Keep it safe. Those names matter.':'You found the old room. I’ll shore up the walls. There may be more records out there.';
    if(cook&&!w.fed&&!g.enemies.some(e=>e.active&&!e.dead&&gap(p,e)<245)&&p.hp<api.limit()){
     p.hp=Math.min(api.limit(),p.hp+Math.ceil(api.limit()*.25));w.fed=true;line+=' A hot meal restores some of your strength.';
    }
    api.say((cook?'The cook':'The mason')+' · '+(m.heroName||'traveller'),line,q.color);
   },46);
  }
 }
 if(!api.party&&w.folk.some(n=>n.id==='roadtrader')&&gap(p,w.trader)<78){
  if(g.peaks)return action(w.trader,'Talk to Nell',()=>api.shop(w),78);
  const name=m.zoneDone?.outskirts?'Briar’s champion':p.weapon?.rarity==='legendary'?'Relic bearer':'Traveller';
  return action(w.trader,name+(p.hp>=p.maxHp?' · Ask Nell for a clue':' · Nell’s field kitchen'),()=>api.shop(w),78);
 }
 if(api.party&&q.kind!=='pair')return;
 if(!api.party&&!w.found&&gap(p,w.home)<72)return action(w.home,'Read the trail marker',()=>api.say(q.title,q.story+' '+(q.x<0?'Look west':'Look east')+' of the main road.',q.color));
 if(w.found){
  if(api.party||!w.visit||g.enemies.some(e=>e.active&&!e.dead&&gap(p,e)<270))return;
  const at=d<90?q:w.home,to=at===q?w.home:q;
  return action(at,at===q?'Ride back to the trailhead':'Ride to '+q.title,()=>api.go(to));
 }
 if(w.done||d>245)return;
 if(q.kind==='fox'){
  if(w.fled>t||w.delay>t||p.atkTimer>0||Math.abs(w.animal.x-q.x-[72,-79,7][w.stage])>10)return;
  return action(w.animal,['Offer an open hand','Follow the fox','Unfasten the gilded pouch'][w.stage],()=>{
   if(w.stage>=2)solve(g,w,api);else{w.stage++;w.delay=t+1.3;api.say('Quiet paws','Keep your weapon lowered and follow the fox.',q.color)}
  },64);
 }
 if(q.kind==='pair')return action(q,'Read the paired stones',()=>api.say(q.title,'Stand on both stones together or dash between them before the first fades.',q.color));
 if(q.kind==='falls'){
  const bell=action({...q,z:q.z+68},'Sound the hidden bell',()=>{
   w.rung=g.time+6;api.say(q.title,'Slip through the water while the bell rings.',q.color)
  });
  if(bell&&w.rung>t)bell.trail={prompt:'Walk through the waterfall now',move:true};
  return bell;
 }
 if(q.kind==='duel'&&!w.foe)return action(q,'Challenge '+q.title,()=>{w.foe=api.duel(q);api.say(q.title,q.story,q.color)});
}
// Let the camera see the people already at the arrival point. Leave
// discoveries, party logic and rewards to the first real gameplay tick.
function preview(g,m){
 const w=g._wild=make(g,m);
 weather(w,g.time,m.reduceMotion);schedule(g,w,m,g.time);
}
// A personal conversation, like the existing solo-only field kitchen.
// Selecting a meal is the confirmation. Opening or leaving never spends gold.
function mountainKitchen(g,w,price,kit){
 const known=w.found||w.done;
 const f=g.storyState.flags;
 const choices=[];
 const hungry=kit.hungry();
 if(hungry&&kit.gold()>=price)choices.push({id:'soup',text:'A bowl for '+price+' gold, please.'});
 if(!f['ff.heater'])choices.push({id:'trail',text:'Where do I find Heath?'});
 choices.push(known?{id:'embers',text:'I lit both stones by the lift.'}:{id:'lift',text:'Where do the orange flags lead?'});
 const lines={
  hello:{text:hungry?(kit.gold()<price?'Soup costs '+price+' gold. Directions are free.':'You’re shivering. I’ve got hot soup, if you want some.'):'Mind the ice by the bend. I lost a whole pot of soup there yesterday.',choices},
  trail:{text:'At the scratched sign, head straight uphill. Heath keeps the shelter by the bridge.'},
  lift:{text:'To the old lift, west of the tents. Run over both stones before the first one goes dark.'},
  embers:{text:'Both? I had to get a friend to stand on the other one.'},
  soup:{text:'Careful, it’s hot. Can you feel your fingers again?'},
  empty:{text:'Let’s leave that bowl for the next climber.'}
 };
 for(const c of choices)c.next='ff.nell.'+c.id;
 const nodes={};
 for(const [id,v] of Object.entries(lines)){
  const options=v.choices||choices.filter(c=>c.id!==id);
  nodes['ff.nell.'+id]={...v,choices:options,voice:{speaker:'roadtrader',gender:'female'}};
 }
 const asked=new Set();
 function turn(id='ff.nell.hello',lastChoice=''){
  const node=nodes[id];
  return {npc:w.trader.id,lineId:id,text:node.text,lastChoice,choices:node.choices.filter(c=>!asked.has(c.id)&&
    (c.id!=='soup'||kit.hungry()&&kit.gold()>=price))};
 }
 function choose(line,answer){
  const c=nodes[line]?.choices.find(o=>o.id===answer);
  if(!c||asked.has(answer))return;
  asked.add(answer);
  if(answer==='soup'&&(!kit.hungry()||kit.gold()<price||!kit.serve(price)))return turn('ff.nell.empty');
  return turn(c.next,c.text);
 }
 return {nodes,turn,choose};
}
root.BFWild={mountainKitchen,make,tick,weather,interaction,preview};
if(typeof module!=='undefined')module.exports=root.BFWild;
})(globalThis);
