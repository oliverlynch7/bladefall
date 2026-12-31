/* Campaign-only tactical defenses. Direct hits, companions and status damage share one mitigation rule. */
(function(root){'use strict';
const live=e=>e&&!e.dead&&e.hp>0;
// The central officer can still ward the starting ledge. Drawing the shield
// down the far side of the ridge breaks the line sooner than on level ice.
function wardLinked(shield,caster){
 if(!shield||!caster)return false;
 const dz=Math.abs(shield.z-caster.z);
 return Math.hypot(shield.x-caster.x,dz)<=1000&&
  (dz<=415||Math.abs((shield.y||0)-(caster.y||0))<100);
}
function behind(e,p){
 if(!p)return false;
 const dx=p.x-e.x,dz=p.z-e.z;
 return dx*Math.sin(e.yaw||0)+dz*Math.cos(e.yaw||0)<-.15*Math.hypot(dx,dz);
}
function parry(e,src){
 if(!e?.fallenDuel||!src||e.fallState!=='thrust'||!(e.fallClock>0&&e.fallClock<=.24)||!closeEnough(e,src))return false;
 const dx=src.x-e.x,dz=src.z-e.z,d=Math.hypot(dx,dz);
 if(d>174||dx*e.fallDX+dz*e.fallDZ<.55*d)return false;
 e.fallSeq=(e.fallSeq||0)+1;e.fallState='stagger';e.fallClock=1.65;e.fallAttack=0;e.riposte=e.fallSeq;return true;
}
// Armor mitigates hits. A counter changes the fight, never spends a hidden damage budget.
// The only health thresholds are one-off story transitions, shared by all damage sources.
function rule(G,e,src,kind='direct',guardSrc=src){
 const r={factor:1,floor:0,hint:'',label:'',seconds:0};
 if(!live(e)||e._peer||e.bot||e.practice||e.dummy)return r;
 const rear=kind==='direct'&&behind(e,guardSrc),close=closeEnough(e,src);
 function armor(factor,label,hint,time=0){
  Object.assign(r,{factor,label,hint,seconds:Math.max(0,time||0)});
 }
 if(e.bruteOrchard){
  const cracked=e.bruteStaggers>0;
  if(e.bruteState==='stagger')armor(2.4,'PLATE SHATTERED','Strike the broken shoulder',e.bruteClock);
  else if(rear&&cracked)armor(1.65,'BLIND SIDE','Keep behind his bad shoulder');
  else if(cracked)armor(.72,'CRACKED ARMOR','Circle behind him for a heavier hit');
  else armor(rear? .5:.18,'IRON PLATE','Bait his charge into a cart or stone to break the plate');
 }
 else if(e.marksmanCrossing){
  const drawn=e.markState==='aim';
  if(!e.markMoved)r.floor=.55;
  if(e.markExposed>0)armor(1.85,'BOW DISRUPTED','Close the distance or return fire',e.markExposed);
  else if(close&&drawn&&rear)armor(1.65,'BLIND SIDE','Hit her from behind to spoil the shot');
  else if(close)armor(drawn?1:1.45,'ON THE PERCH','Stay on her flank as she moves');
  else armor(e.markState==='bound'? .88:.48,'HIGH GROUND','Draw her fire into stone or climb to her perch');
 }
 else if(e.fallenDuel){
  if(e.fallState==='stagger')armor(2.6,e.riposte===e.fallSeq?'RIPOSTE':'BLADE CAUGHT','Strike before he recovers',e.fallClock);
  else if(rear)armor(1.5,'FLANK','Stay behind his sword arm');
  else if(e.fallState==='recover')armor(1,'OFF BALANCE','Keep up the pressure');
  else armor(.34,'BLADE GUARD','Parry his thrust with a late hit or sidestep near a pillar');
 }
 else if(e.frostOfficer){
  const shield=(G.enemies||[]).find(q=>q.frostOfficer==='shield'&&live(q));
  const linked=wardLinked(shield,e);
  if(e.frostOfficer==='caster'){
   if(linked)armor(.16,'WARD LINK','Separate them across the ridge or defeat the shield');
   else armor(e.offState==='wind'?1.75:1.1,'ISOLATED','Strike the caster as the ice rises');
  }else if(e.frostOfficer==='shield'){
   if(rear)armor(1.75,'BLIND SIDE','Hold this angle to bypass the shield');
   else armor(.17,'SHIELD FRONT','Wait for the shield to turn, then flank it');
  }else if(e.offState==='recover'&&e.offSeq)armor(1.75,'OVEREXTENDED','Chase down the spear',e.offClock);
  else armor(.86,'SPEAR','Sidestep the rush and follow through');
 }
 else if(e.furnaceColossus){
  if(e.fcHot>0&&guardSrc&&Math.sign(guardSrc.x-e.x)===(e.fcSide||-1)){
   armor(e.fcExposed>0?2.45:2.08,'HOT ELBOW','Strike the glowing side',e.fcHot);
  }
  else if(e.fcExposed>0)armor(2.15,'BRITTLE JOINTS','Strike the cooled joints',e.fcExposed);
  else if(e.fcHot>0)armor(1.42,'OPEN JOINT','Hit from the glowing side',e.fcHot);
  else if(e.fcTipped&&e.fcSplit)armor(.96,'CRACKED PLATING','Hit the elbow after a heavy swing');
  else if(e.fcSplit||e._fcCool)armor(.72,'SPLIT PLATING',e.fcValveCd>0?'Keep hitting the split armor as it reheats':'Turn another valve to quench the joints');
  else armor(.14,'MOLTEN PLATING','Turn a valve or lure a slam onto one');
 }
 else if(e.marbleGuardian){
  if(e.mcBrace>0&&!e.mcCracked)armor(1,'THE BROKEN NAVE',G.marbleArena?.nave?.rider?'Jump between the ivory grips':G.p.z>1670&&e.mcAge<14&&!G.storyState?.flags?.['mc.scholars']?'Shield the scholars on either roof':'Climb west or take the middle stairs');
  else if(e.mcCracked&&e.mcExposed>7)armor(2,'CROWN SPLIT','Aim for the broken seal',e.mcExposed);
  else if(e.mcExposed>0)armor(2,'REFLECTED','The deflected hammer shattered a seal',e.mcExposed);
  else if(e.mcFractures>0&&guardSrc?.y>=135&&kind==='direct')armor(1.65,'CROWN IN REACH','Hit the fractured crown from the upper gallery');
  else if(e.mcFractures>0)armor(Math.min(1.35,.52+e.mcFractures*.28),'BROKEN SEALS','Each reflected blow deepens the cracks');
  else armor(.12,'SEALED MARBLE','Face a screen toward the hammer and shelter behind it');
 }
 else if(e.hydraChain){
  const h=G.hydraArena;
  if(!h||h.freed)return r;
  const active=h.head===e.hydraIndex;
  const snag=h.state==='recover'&&h.seq>0&&h.kind==='bite'&&Math.abs(h.y-e.y)<90&&Math.hypot(h.x-e.x,h.z-e.z)<155;
  if(snag)armor(2.85,'JAMMED CHAIN','The jaw caught the shackle. Strike now',h.clock);
  else if(active&&h.state==='recover'&&h.seq>0)armor(2.5,'PALE JOINT','Break this restraint while the neck rests',h.clock);
  else if(!active&&h.second?.head!==e.hydraIndex)armor(1.1,'SLACK CHAIN','Cut this restraint while another head attacks');
  else armor(.34,'TAUT CHAIN','Move to a different chain as this neck pulls');
 }
 else if(e.finalKing){
  if(e.phase===2&&!e.akSummoned)r.floor=.55;
  const broken=e.akEnvPhase===e.phase&&e.akEnvSeq>0;
  const shaken=broken&&e.akEnvSeq===e.akSeq&&e.akState==='recover'&&e.akClock>0;
  if(shaken)armor(2.15,'CROWN FRACTURED','Strike the King while he reels',e.akClock);
  else if(rear&&close)armor(1.55,'BLIND SIDE','Stay behind his blade');
  else if(e.akLastStand)armor(1,'SHATTERED CROWN','Keep moving as the blades fall');
  else if(e.akGuardCount>0)armor(.38,'ROYAL ESCORT','Lead the guards into his attacks or take them down');
  else if(broken)armor(Math.min(1,.64+.12*(e.akCounters||1)),'WEAKENED WARD','His ward stays cracked for this form');
  else armor(e.phase===2? .32:.4,'ROYAL WARD',e.phase===2?'Leap over the wave or catch his beam on a pillar':'Lead his rush or beam into a pillar');
 }
 if(e.mcBrace>0&&e.untargetable){r.factor=0;r.transition=true;return r;}
 if(r.hint&&(e.untargetable||r.floor&&e.hp<=Math.ceil(e.maxHp*r.floor))){
  r.factor=0;r.transition=true;r.seconds=0;r.label=e.marksmanCrossing?'CROSSING':'REINFORCEMENTS';
  r.hint=e.marksmanCrossing?'Follow her cable from the west perch or take the east trail':'The royal guard is entering the hall';
 }
 return r;
}
function closeEnough(e,src){return src&&Math.abs((src.y||0)-(e.y||0))<95&&Math.hypot(src.x-e.x,src.z-e.z)<340;}
function focus(G,e,yaw){
 if(!e?.frostOfficer||!G?.p)return e;
 let best=e,score=Infinity;const p=G.p,angle=Number.isFinite(yaw)?yaw:p.yaw||0;
 for(const q of G.enemies||[]){if(!q.frostOfficer||!live(q))continue;const dx=q.x-p.x,dz=q.z-p.z,d=Math.hypot(dx,dz),dot=d>1?(dx*Math.sin(angle)+dz*Math.cos(angle))/d:1;
  // Beyond the close fighting range, distance should not keep the
  // nearest officer selected when looking directly at another one.
  const value=Math.min(d,340)*.35+Math.acos(Math.max(-1,Math.min(1,dot)))*180;if(value<score){score=value;best=q;}
 }return best;
}
// This view reads the damage rule; it never starts, extends or resets an opening.
function view(G,e,src){
 const r=rule(G,e,src);if(!r.hint)return null;
 const state=r.transition?'transition':r.factor>1?'open':r.factor<.5?'guarded':'active';
 return {state,label:r.label,hint:r.hint,seconds:r.seconds};
}
function damage(G,e,src,dmg,kind='direct',guardSrc=src){
 if(!live(e)||!Number.isFinite(dmg)||dmg<=0)return 0;
 const r=rule(G,e,src,kind,guardSrc);
 if(!r.hint)return dmg;
 if(!r.factor)return 0;
 const n=Math.min(e.hp-Math.ceil(e.maxHp*r.floor),Math.max(1,Math.round(dmg*r.factor)));
 if(e.marksmanCrossing&&n>0&&kind==='direct'&&closeEnough(e,src)){
  e.markTacticDone=true;
  if(e.markState==='aim'&&behind(e,guardSrc)&&!src.pet){
   e.markState='recover';e.markClock=1.45;e.markExposed=1.45;e.markAttack=0;e.markSpoiled=true;
  }
 }
 return n;
}

// Phase cues describe the active attack, while the existing tactic line explains the arena.
function cue(G,e,keys={}){
 if(!live(e))return null;
 const jump=keys.jump||'Space',dodge=keys.dodge||'Right click',out=(text,safe=false)=>({text,safe});
 const r=rule(G,e,G.p);if(r.transition&&!root.BFMarksman?.atCable(G)&&!G.marksmanArena?.ride)return out(r.hint);
 if(e.marksmanCrossing){
  if(G.marksmanArena?.ride)return out('Riding the crossing cable');
  if(root.BFMarksman?.atCable(G))return out(jump+' · Ride the cable to the far nest');
  if(e.markState==='aim')return out(e.markScatter?'Fan shot — roll past the bow':e.markPierce?'Heavy bolt — put stone in its path':'Bow drawn — cross her sightline or take cover');
  if(e.markState==='bound')return out('Watch her landing and cut her off');
  if(e.markState==='relocate')return out('She is taking the cable to the east nest');
  return null;
 }
 if(e.fallenDuel){if(e.fallState==='feint')return out('Feint — wait for the real sweep');if(e.fallState==='thrust')return out('Sidestep or strike as his arm snaps forward');if(e.fallState==='sweep')return out('Sweep — '+dodge+' to move behind the blade');if(e.fallState==='stagger')return out('Blade caught — attack now',true);if(e.fallState==='recover')return out('Advance before he regains his footing');}
 if(e.frostOfficer){
  const team=(G.enemies||[]).filter(q=>q.frostOfficer&&live(q));
  const attack=team.find(q=>q.offState==='strike')||team.find(q=>q.offState==='wind');
  if(attack)return out(attack.frostOfficer==='shield'?'Shield wave — '+jump+' to jump':attack.frostOfficer==='spear'?'Spear rush — sidestep the lane':'Ice rising — keep moving');
  if(team.length>1)return out(team.some(q=>q.frostOfficer==='shield')?'Split the officers on the ramps and flank the shield':'Use the ramps to separate the officers');
  return out(r.hint,true);
 }
 if(e.furnaceColossus){
  // An open joint doesn't stop a hammer, a vent or a sweep.
  if(['wind','strike'].includes(e.fcState))return out(e.fcKind==='sweep'?'Wide sweep — '+dodge+' behind the Colossus':e.fcKind==='vents'?'Vents erupting — move away from the steam':'Hammer raised — keep moving');
  if(e.fcHot>0)return out('Hot elbow · strike from the '+(e.fcSide===1?'east':'west'),true);
  if(e.fcExposed>0)return out('Cooled armor — attack the joints',true);
  if(e.fcValveCd>0)return null;
  return out('Turn a valve or bait a slam onto it');
 }
 if(e.marbleGuardian){if(e.mcBrace>0&&!e.mcCracked)return out(G.marbleArena?.nave?.rider?'Brace when the fingers curl':'West roofs · central stairs');if(e.mcExposed>0)return out('Armor seal broken — attack now',true);if(['wind','strike'].includes(e.mcState))return out(e.mcKind==='hammer'?'Heavy strike — stand behind a screen facing the boss':e.mcKind==='sweep'?'Low sweep — '+jump+' to jump':'Falling stone — dodge the impact');return out('Turn a screen toward the boss');}
 if(e.hydraChain){const h=G.hydraArena;if(!h||h.freed)return null;if(h.second?.state==='wind')return out('Second head lunging — step aside');if(h.state==='recover')return out(h.seq>0?'Strike the pale joint or trapped chain':'Cut a slack chain on either side',true);return out(h.kind==='blast'?'Water blast — get behind a stone block':h.kind==='sweep'?'Neck sweep — climb onto the high ledges':'Bait the bite onto a chain, then dodge');}
 if(e.finalKing){
  if(!['fight1','fight2'].includes(e.akStage))return null;
  if(e.akState==='adds')return out('Royal guards — draw them across his blade');
  if(e.akState==='wind'||e.akState==='strike'){
   return out(({line:'Royal beam — take cover at a pillar',rush:'Lance lowered — sidestep beside a pillar',wave:'Ground wave — '+jump+' to jump',burst:'Void burst — leave the rising sparks',sweep:'Blade sweep — '+dodge+' behind him'})[e.akKind]);
  }
  if(e.akBlades?.length)return out('Falling swords — move away from their tips');
 }
 return null;
}

function snapshot(e){const out={};for(const key of ['riposte','offLast','offRescue','offLoss','fcHeat','fcBreak','mcFractures','markScatter','markBreaks','bruteBreaks','bruteMiss','bruteClub','bruteCleave','_fcCool','akEnvSeq','akEnvPhase','akCounters','markCoverSeq'])if(e[key]!=null)out[key]=e[key];return out;}
root.BFBossTactics={wardLinked,parry,rule,damage,cue,snapshot,view,focus};if(typeof module!=='undefined')module.exports=root.BFBossTactics;
})(typeof window!=='undefined'?window:globalThis);
