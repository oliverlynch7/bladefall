/* Main-story destinations only: never reveal optional shards or puzzle answers. */
(function(root){'use strict';
function trialMentor(g){
 const f=g?.storyState?.flags;
 if(!g?.trial||!g.riftMentor||!f?.['trial.proved']||f['trial.taught'])return null;
 const n=(g.storyNpcs||[]).find(n=>n.id===g.riftMentor&&!n.hidden&&!n.dead&&Number.isFinite(n.x)&&Number.isFinite(n.z));
 return n?{...n,navLabel:'Speak to your mentor'}:null;
}
const tracked=new WeakMap();
function target(g,aimYaw){
 if(g?.rescue&&!g.rescue.escaped)return window.BFHomeRescue.target(g.rescue);
 if(g?.trial)return trialMentor(g);
 if(g?.devBriar)return window.BFBriarBeta?.navigation()||null;
 if(g?.frontier?.id==='isles')return root.BFIsles.target(g);
 if(g?.frontier?.id==='marsh')return root.BFMarsh.target(g);
 if(g?.frontier?.id==='abbey')return root.BFSpringfall.target(g);
 if(g?.frontier?.id==='drowned')return root.BFFrontier.target(g);
 if(!g||g.hub||g.trial||g.side||g.voyage)return null;
 if(g.escape||g.delve||g.endless||g.bossRush)return g.portal?{...g.portal,navLabel:'Exit portal'}:null;
 if(g.arena||g.bonusActive)return null;
 if(g.kingFinal&&!root.BFFinalKing.combat(g.boss))return null;
 const s=g.storyState||{},f=s.flags||{},i=s.items||{},q=s.quests||{};
 const obj=k=>(g.storyObjects||[]).find(o=>o.key===k),npc=k=>(g.storyNpcs||[]).find(o=>o.id===k);
 const nearest=a=>{
  const range=o=>Math.hypot(o.x-g.p.x,o.z-g.p.z),best=a.filter(Boolean).sort((a,b)=>range(a)-range(b))[0],prev=tracked.get(g);
  if(prev&&a.includes(prev)&&range(prev)<range(best)+84)return prev;
  tracked.set(g,best);return best;
 };
 const exit=()=>g.portal||g.goalPos;
 const first=rows=>{for(const [done,key]of rows)if(!f[done])return key[0]==='@'?npc(key.slice(1)):obj(key);return exit();};
 let t;
 if(g.colossusArena&&g.area<0)return root.BFFurnaceColossus.target(g,nearest);
 if(g.marbleArena?.nave)return root.BFMarbleGuardian.target(g);
 if(g.area<0){t=g.marbleArena&&f['mc.defeated']&&!f['mc.answer']?npc('sunspire_orb'):g.boss&&!g.boss.dead?g.boss:exit();}
 else switch(g.zone+':'+g.area){
 case '0:0':t=!f['thomas.ready']?npc('thomas'):!f['mara.healing']?(q['briar.supplies']!=='active'?npc('mara'):(i.tangle_root||0)<3||(i.dressings||0)<1?nearest((g.storyObjects||[]).filter(o=>!f['event.'+o.key]&&(/root/.test(o.key)&&(i.tangle_root||0)<3||/dressing/.test(o.key)&&(i.tangle_root||0)>=3&&(i.dressings||0)<1))):npc('mara')):q['briar.escape']!=='active'&&!f['briar.depart']?npc('mara'):first([['briar.water','briar.water'],['briar.jam','briar.jam'],['briar.bridge','briar.bridge'],['briar.depart','briar.depart']]);break;
 case '0:1':t=!f['woods.ready']?npc('lewis'):!f['woods.signal']?nearest([obj('woods.signal.crank'),obj('woods.signal.cable')]):g.blackWoods?.bend?root.BFLanternBend.guide(g):exit();break;
 case '1:0':
  t=first([['hp.trail','@caleb'],['hp.bridge','hp.bridge.clue'],['hp.descent','hp.lift']]);
  if(root.BFHollowCliffs?.followingCloth(f,g.p)&&obj('hp.orders'))t={...obj('hp.orders'),navLabel:'Wagon orders'};
  break;
 case '1:1':t=root.BFLostCanyon?.destination(g);break;
 case '2:0':t=root.BFBrokenWalls?.destination(g);break;
 case '2:1':t=root.BFPrison?.destination(g);break;
 case '3:0':t=first([['ff.part','ff.part'],['ff.heater','ff.heater'],['ff.reflect.open','ff.reflect.clue'],['ff.cave','ff.cave']]);break;
 case '3:1':
  if(g.portal&&g.qs?.['ic.caves'])t=g.portal;
  else if(!f['ic.free'])t=obj('ic.free');
  else if(!f['ic.ellis.met']&&!f['ic.notes'])t=npc('ellis');
  else t=first([['ic.notes','ic.notes'],['ic.ellis.lead','@ellis'],['ic.lock.open','ic.lock.clue']]);
  break;
 case '4:0':t=first([['ih.flint.met','@flint'],['ih.workers.safe','ih.workers'],['ih.handles','ih.handles'],['ih.cart','ih.cart'],['ih.line.open','ih.plate']]);break;
 case '4:1':{
  const k=g.furnace?.remote||g.furnace;
  if(!f['gf.access'])t=f['gf.alarm']?obj('gf.gate'):npc('pike');
  else if(!f['gf.martin.met'])t=npc('martin');
  else if(f['gf.evacuated']){
   if(!f['gf.cool.open']&&k?.pedalHeld&&root.BFGreatFurnace?.onCoolingPedal(g.p))return null;
   t=!f['gf.cool.open']?{x:0,z:-5150,y:120,navLabel:'Hold the cooling pedal'}:first([['gf.writings','gf.writings'],['gf.route','@martin']]);
  }
  else if(!f['gf.passage'])t=obj('gf.passage');
  else if(f['gf.quiet']&&!f['gf.transport'])t=obj('gf.transport');
  else if(k?.escortActive){
   // The last wave can be anywhere along the walk, including back at the bell.
   const e=k.escortT>=root.BFGreatFurnace?.ESCORT_SECONDS&&nearest((g.enemies||[]).filter(e=>e.furnaceEscortWave&&!e.dead&&e.hp>0));
   t=e?{x:e.x,z:e.z,y:e.y,navLabel:'Defeat the attackers'}:nearest((g.ironWorkers||[]).filter(n=>n.hp>0))||obj('gf.evac.call');
  }else{
   t=obj('gf.evac.call');
   if(t&&k?.escortRetryT>0)t={...t,navLabel:'Workers regrouping'};
  }
  break;
 }
 case '5:0':{
  const task=root.BFShipwreckShore.objective(s,g);
  t=task==='otto'?npc('otto'):obj('sc.'+task);
  break;
 }
 case '5:1':t=first([['tc.approach','tc.approach']]);break;
 case '6:0':t=!f['pc.met']?npc('grace'):!f['pc.clamp']?obj('pc.clamp'):!f['pc.court']?obj('pc.water'):!f['pc.west']&&!f['pc.east']?nearest(['west','east'].flatMap(k=>['lower','upper'].map(route=>obj('pc.'+k+'.'+route)))):first([['pc.light.open','pc.mirror.note'],['pc.ready','pc.enter']]);break;
 case '6:1':t=first([['sl.access','@hugh'],['sl.ready','sl.release']]);break;
 case '7:0':{
  const k=root.BFCastleGates.next(s);
  if(k==='road')t=g.castleGates?.column&&!f['cg.signal']?root.BFColumn.target(g):exit();
  else t=k==='roland'||k==='cross'?npc(k):obj('cg.'+k);
  // Do not flash the locked wheel between successive guard waves.
  if(k==='release'&&g.castleGates){
   const a=g.castleGates.remote||root.BFCastleGates.status(g);
   if(a.wave<3&&!a.remaining)return null;
  }
  break;
 }
 case '7:1':t=root.BFLastHall?.guide(g)||first([['la.lower','la.lower'],['la.upper','la.upper'],['la.summit','la.summit']]);break;
 }
 // While the bridge turns the tracker says to wait. An arrow across
 // open air would send the player off the moving platform.
 if(g.library?.dial&&g.p.z>650)return root.BFGallery.guide(g);
 if(g.zone===5&&g.area===1&&g.thunder){
  if(g.thunder.ride)return null;
  const landing=root.BFPilotage.arrival(g);
  if(landing)return landing;
  if(t?.key==='tc.approach'&&g.p.y<270)t={...t,navLabel:'Eastern steps'};
  if(t===g.portal&&t)t={...t,navLabel:'Hydra ledges'};
 }
 if(g.hydraArena&&g.area<0){
  if(g.hydraArena.freed&&g.portal)return root.BFHydra.climb(g);
  const joint=root.BFHydra.focus(g);
  if(joint)t={x:joint.x,z:joint.z,y:joint.y,navLabel:'Break the chain'};
 }
 if(g.shift&&g.zone===4&&g.area===1&&f['gf.route']&&f['gf.evacuated']&&f['gf.cool.open']){
  const p=g.p;
  // The works and the conveyor have separate walk graphs until the
  // crossing rises. Route across the factory first, then aim over each gap.
  if(p.z> -5000||p.z> -6000&&Math.abs(p.x)>465)return {x:0,z:-5360,y:120,navLabel:'Cooled bridge'};
  const via=(z,y,navLabel)=>({x:0,z,y,navLabel,journeyVia:true});
  if(p.z> -5310||p.z> -5450&&Math.abs(p.x)>140)return via(-5390,120,'Cooled bridge');
  if(p.y<80&&p.z> -6200)return null;
  if(p.z> -5604)return via(-5690,164,'Jump the first gap');
  if(p.z> -5876)return via(-5950,220,'Jump the second gap');
  if(p.z> -6030)return via(-6190,260,'Reach the conveyor');
  if(!f['gf.junction']){
   if(!f['gf.counter'])return via(-6340,260,'Reach the conveyor');
   if(!f['gf.order'])return nearest([obj('gf.horn'),obj('gf.reverse')].filter(Boolean))||via(-6440,260,'Hold the junction');
   return root.BFShift.onBelt(p)?null:via(-6440,260,'Return to the conveyor');
  }
  // The raised path is the center of the belt, not the old side walk.
  if(p.z> -6360)return via(-6464,260,'Ember Colossus');
  if(g.portal)return {...g.portal,navLabel:'Ember Colossus',journeyVia:true};
 }
 // Match the officer shown by the combat HUD, even after the original
 // boss object (the sorcerer) has been defeated. Keep the exit separate.
 if(g.frostOfficers&&g.area<0&&!g.portal){
  const live=(g.enemies||[]).filter(e=>e.frostOfficer&&!e.dead&&e.hp>0);
  if(!live.length)return null;
  const current=live.find(q=>q.frostOfficer===g.frostOfficers.hudRole);
  const e=current||root.BFBossTactics?.focus(g,live[0],aimYaw)||nearest(live);
  return {x:e.x,y:e.y,z:e.z,frostOfficer:e.frostOfficer,navLabel:e.label};
 }
 // A player on the ice under the officers' bridge must reach the foot
 // of the central ramp before following the marker to the upper exit.
 if(g.frostOfficers&&g.area<0&&g.portal&&g.p.y<128){
  const p=g.p;
  if(root.BFFrostOfficers.underBridge(p))return {...g.portal,y:0,navLabel:'Lower gate'};
  if(p.y<24&&(p.z< -90||Math.abs(p.x)>150))return {x:0,z:205,y:0,navLabel:'Climb the center ramp'};
  if(Math.abs(p.x)<165&&p.z> -428)return {x:0,z:-488,y:160,navLabel:'Follow the ridge up'};
 }
 if(g.frostOfficers&&g.area<0&&g.portal)return {...g.portal,navLabel:'North gate'};
 // Continuing waves block these exits until the final hostile falls.
 if(g.area<0&&g.boss?.dead&&!g.portal&&(g.bruteArena||g.marksmanArena)){
  const a=nearest((g.enemies||[]).filter(o=>!o.dead&&o.hp>0));
  if(a)return {x:a.x,z:a.z,y:a.y||0,navLabel:'Clear the last guards'};
 }
 if(g.zone===0&&g.area===0&&t?.key==='briar.dressings'&&g.p&&Number.isFinite(g.p.x)&&Number.isFinite(g.p.z)){
  const dx=Math.abs(g.p.x-t.x);
  if(dx>121&&g.p.z<t.z+166)return {x:t.x-146,z:t.z+220,y:0,navLabel:'Shop entrance'};
  if(dx>45&&g.p.z>=t.z+166)return {x:t.x,z:t.z+183,y:0,navLabel:'Open shop door'};
 }
 if(g.zone===0&&g.area===0&&t?.id==='mara'&&g.p.x>320&&g.p.z< -106&&i.dressings){
  return {x:440,z:-78,y:0,navLabel:'Leave through the shop door'};
 }
 // Clues are optional. Point at the whole control bank, never
 // at the correct answer (or the next input of an authored solution).
 const bank=(pattern,label)=>{
  const a=(g.storyObjects||[]).filter(o=>pattern.test(o.key));
  return a.length?{x:a.reduce((n,o)=>n+o.x,0)/a.length,z:a.reduce((n,o)=>n+o.z,0)/a.length,y:a.reduce((n,o)=>n+(o.y||0),0)/a.length,navLabel:label}:null;
 };
 const puzzles={
  'hp.bridge.clue':[/^hp\.cart\.push$/,'Loaded cart'],
  'ff.reflect.clue':[/^ff\.reflect\.3$/,'Cornice ledges'],
  'ic.lock.clue':[/^ic\.lock\.\d+$/,'Water controls'],
  'ih.plate':[/^ih\.line\.\d+$/,'Machine controls']
 };
 // The centre of the triangle is empty. Lead to the incoming beam,
 // then leave the terrace clear. Never chase the next correct handle.
 if(t?.key==='pc.mirror.note'){
  const start=obj('pc.mirror.0'),p=g.p;
  if(start){
   if(p&&Math.abs(p.y-start.y)<42&&p.z<=start.z+86&&Math.abs(p.x)<=Math.abs(start.x)+150)return null;
   t={x:start.x-54,z:start.z+28,y:start.y,clueId:'pc.mirrors',navLabel:'Follow the sunbeam'};
  }
 }
 const puzzle=t&&puzzles[t.key];if(puzzle){const key=t.key;t=bank(...puzzle)||t;t={...t,clueId:({'hp.bridge.clue':'hp.bridge','kd.lift.note':'kd.lift','ff.reflect.clue':'ff.reflect','ic.lock.clue':'ic.lock','ih.plate':'ih.order'})[key]};}
 if(g.zone===0&&g.area===0&&g.briarMill?.owner&&!f['briar.water'])t={...BFBriarJourney.PLATE,y:0,navLabel:'Mill pressure plate'};
 if(g.zone===1&&g.area===0&&!f['hp.bridge']&&f['hp.weight.open'])t=obj('hp.brake.right')||t;
 if(g.zone===3&&g.area===1&&!f['ic.lock.open']&&((f['ic.free']&&f['ic.ellis.lead'])||root.BFIceCaves?.atControls?.(s,g.p))){
  const level=i['ic.lock.level']||0,key=level>=3||f['ic.lock.frozen']&&level!==2?'ic.lock.reset':f['ic.lock.frozen']?'ic.lock.3':level<2?'ic.lock.1':'ic.lock.2',o=obj(key);
  if(o)t={...o,clueId:'ic.lock',navLabel:key==='ic.lock.1'?'Spring pump':key==='ic.lock.2'?'Floating platform':key==='ic.lock.reset'?'Overflow sluice':'Far drain'};
 }
 if(g.zone===4&&g.area===0&&f['ih.workers.safe']&&f['ih.cart']&&!f['ih.line.open']){
  const z=g.iron?.sledZ??-3780,behind=Math.abs(g.p.x)<90&&g.p.z>=z+48&&g.p.z<=z+120;
  t={x:0,z:behind?z:z+100,y:100,clueId:'ih.order',navLabel:behind?'Push toward the gear':'Behind the scrap sled'};
 }
 // Only point to guards that actually block this required interaction.
 const guards={
  'briar.depart':e=>g.briarDistrict&&e.briarGuard,
  'hp.lift':e=>!f['hp.quiet']&&e.cliffGuard, 'kd.free':e=>e.prisonGuard==='cells', 'ic.free':e=>e.iceGuard,
  'ih.workers':e=>e.ironGuard, 'sc.sail':e=>e.shoreLookout, 'cg.coat':e=>e.castleGuard==='supply', 'cg.release':e=>e.castleWave, 'gf.gate':e=>e.furnaceGate,
  'gf.writings':e=>e.furnaceOffice, 'sl.release':e=>e.libraryGuard==='main',
  'la.summit':e=>e.ascentGuard==='summit'
 };
 if(t?.key==='hp.lift'&&!f['hp.quiet']&&g._cliffGuards>0&&!g.enemies?.some(e=>e.cliffGuard&&!e.dead&&e.hp>0))t={x:-450,z:-3740,y:0,navLabel:'Lookout patrol'};
 if(t?.key==='briar.depart'&&g.briarDistrict?.oldStone){
  const squad=(g.enemies||[]).filter(e=>!e.dead&&e.hp>0&&e.briarGuard);
  const guard=nearest(squad);
  return root.BFOldStone.guide(g,guard?{x:guard.x,z:guard.z,y:guard.y,navLabel:'Clear the guards'}:t,squad);
 }
 const guard=t&&guards[t.key];if(guard){const e=nearest((g.enemies||[]).filter(e=>!e.dead&&e.hp>0&&guard(e)));if(e)t={x:e.x,z:e.z,y:e.y||0,navLabel:'Clear the guards'};}
 t=root.BFCampaignJourney?.guide(g,t)||t;
 return t&&Number.isFinite(t.x)&&Number.isFinite(t.z)?t:null;
}
function keyCode(e){if(e.code&&e.code!=='Unidentified')return e.code;const k=e.key||'';return /^[a-z]$/i.test(k)?'Key'+k.toUpperCase():/^\d$/.test(k)?'Digit'+k:k===' '?'Space':k;}
root.BFPartyNavigation={target,keyCode,trialMentor};
})(window);
