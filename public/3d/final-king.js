/* Campaign finale only. Host owns phases and charge; clients render the same snapshot. */
(function(root){'use strict';
const facing=root.BFEnemyFacing||(typeof require==='function'?require('./enemy-facing.js'):null);
const pillars=[{x:-445,z:-190},{x:414,z:-125},{x:-345,z:348},{x:515,z:528}];
const fields=['finalKing','akStage','akClock','akState','akKind','akBeat','akSeq','akX','akY','akZ','akDX','akDZ','akBaseHP','akCharge','akSummoned','akGuardCount','akPillar','akLastStand','akBlades','akEnvSeq','akEnvPhase','phase','yaw','y','h','r','boss','kind','label','slamW','meleeActive','untargetable'];
const sweepReach=365;
const waveClearances=new WeakMap();
const combat=e=>e&&['fight1','fight2'].includes(e.akStage);
// These four conversations interrupt the scene wherever the party is.
// Leaving pauses the dialogue. The same leader can resume the saved
// line without walking back to a speaker or advancing the encounter.
const dialogues={
 intro:{npc:'abyss_king',line:'ak.king.offer',action:'Speak to the Abyss King'},
 recognition:{npc:'abyss_king',line:'ak.king.recognize',action:'Answer the Abyss King'},
 ian:{npc:'ian',line:'ak.ian.welcome',action:'Speak to Ian'},
 restored:{npc:'ian',line:'ak.ian.restored',action:'Say goodbye to Ian'}
};
const dialogue=e=>e?.finalKing&&Object.hasOwn(dialogues,e.akStage)?dialogues[e.akStage]:null;
const title=e=>e.phase===2?'The Abyss King, Awakened':'The Abyss King';
function objective(e){
 if(combat(e))return e.phase===1?'Defeat the half-infused King':'Defeat the fully infused King';
 return dialogue(e)?.action||({plunge:'Watch the Hollow Gate',collapse:'The binding is breaking',charge:'Charge Ian’s Blade',cut:'Cut the binding',home:'Return to Bellbridge'})[e.akStage]||'Face the Abyss King';
}
function resumeTargets(g,actor,leader,position,event){
 const speaker=dialogue(g.boss);
 if(!speaker||!leader||actor!==leader||event?.npc!==speaker.npc||event.finalStage!==g.boss.akStage||
    g.kingFinal.auto!==event.finalStage||!g.storyState?.cursors?.[speaker.npc]||g.storyState.conversation)return [];
 // Use only the host's current position. The normal story transaction
 // still checks actor, life, epoch and revision and restores the cursor.
 return [{id:speaker.npc,x:position.x,y:position.y,z:position.z}];
}
function build({G,plat,spawn}){for(const k of ['segments','obstacles','walls','deco','rooms','enemies','pickups','projectiles','qmarks','dens','chests','healpads','movers','pads','shockwaves','trails','crumbles','geysers','springs','spikefields','torches','gates','keys','doors','plates'])G[k]=[];
Object.assign(G,{kingFinal:{},boss:null,haz:null,npc:null,secret:null,secretTrigger:null,waystone:null,beam:null,collapse:[],optionalMissions:[],portal:null,bonusPortal:null,bonusActive:false,vertical:true,thorns:[],vents:[],phasers:[],debris:[],lights:[],spireRY:null,storyObjects:[],storyNpcs:[]});
const floor=(x,z,y,w,d)=>plat(x,z,y,w,d,{slab:32,checkpoint:true,arenaWalk:true});// A broken nave tapering to the throne with two staggered screens of pillars.
for(const [x,z,w,d] of [[0,952,1210,310],[0,647,1930,310],[-113,232,1704,530],[0,-159,1970,260],[105,-504,1700,446],[0,-864,1910,289],[0,-1125,1190,240],[0,-1394,812,305]])floor(x,z,0,w,d);
// Offset stairs make the galleries a through-route during the last stand.
for(const side of [-1,1])for(let i=0;i<=13;i++)floor(side*(655+407*i/13),side<0?160:-360,10*i,168,192);
for(const sign of [-1,1]){floor(sign*1062,-88,130,291,1215);floor(sign*988,sign*360,130,423,399);for(let i=0;i<=13;i++){floor(sign*(850+i*18),690-i*15,i*10,210,180);floor(sign*(850+i*18),-790+i*15,i*10,210,180);}}
for(const q of pillars)G.walls.push({...q,y0:0,w:90,d:90,h:230,courtWall:true,invisible:true});
G.rooms=[{name:'The King’s Hall',x:0,z:0,y:0,w:1900,d:2200,encounter:false,cleared:true,monsters:[]}];G.bounds={minX:-1300,maxX:1300,minZ:-1580,maxZ:1200};G.startPos={x:0,z:850,y:0};G.lastSafe={...G.startPos};G.goalPos={x:0,z:-650,y:0};G.portalPos=null;
const e=spawn('tyrant',0,-450,false);Object.assign(e,{finalKing:true,boss:true,kind:'boss',h:125,r:43,y:0,sx:0,sz:-450,active:true,dropT:0,immobile:true,role:null,spec:null,home:null,ranged:false,shot:null,label:'The Abyss King',phase:1,akStage:'intro',akClock:0,akState:'recover',akKind:'sweep',akBeat:0,akSeq:0,akBaseHP:e.maxHp,akCharge:null,akSummoned:false,untargetable:true});G.boss=e;Object.assign(G.p,{...G.startPos,vy:0,vx:0,vz:0,onGround:true});}
function startFight(e,phase){
 Object.assign(e,{akCounters:0,akPursuit:0,akEnvSeq:0,akEnvPhase:0,akSummoned:false,akBlades:[],akBladeId:0,akLastStand:false,akGuardCount:0,akPillar:-1,akSeq:e.akSeq||0,_bladeHit:0});
 e.phase=phase;e.akStage=phase===1?'fight1':'fight2';e.label=title(e);e.maxHp=Math.round(e.akBaseHP*(phase===2?1.15:1));e.hp=e.maxHp;e.akState='approach';e.akClock=3;e.akBeat=0;e.akSeq++;e.untargetable=false;e.x=0;e.z=-450;e.y=0;e.slamW=e.meleeActive=0;}
// Both clients use the host's five-second clock. Reuse the replicated aim
// fields for the takeoff point and heading while combat is suspended.
const clamp01=x=>Math.max(0,Math.min(1,x));
function ease(t){t=clamp01(t);return t*t*(3-2*t)}
function beginPlunge(e){
 if(e.akStage!=='recognition'||e.phase!==1)return;
 Object.assign(e,{akStage:'plunge',akClock:5,akX:e.x,akY:e.y||0,akZ:e.z,akDX:e.yaw||0,akState:'recover'});
}
function plungePose(e){
 const t=5-e.akClock,enter=clamp01((t-.46)/1.57),exit=clamp01((t-2.83)/1.633);
 const gateZ=-1350,behind=gateZ-229,turn=Math.atan2(-e.akX,gateZ-e.akZ)-e.akDX;
 const yaw=e.akDX+Math.atan2(Math.sin(turn),Math.cos(turn))*ease(t/.459);
 // The whole model clears the plane before its mesh changes. Hold inside
 // the opening while the light concentrates, then land at the combat start.
 if(t<2.5){
  e.x=e.akX*(1-enter);e.z=e.akZ+(behind-e.akZ)*enter;
  e.y=e.akY*(1-enter)+318*enter+175*4*enter*(1-enter);e.yaw=yaw;
 }else{
  e.x=0;e.y=274*(1-exit)+198*4*exit*(1-exit);e.z=behind+(-450-behind)*exit;e.yaw=0;
 }
}
function gateCamera(e,aspect,still){
 if(e?.akStage!=='plunge')return null;
 const t=5-e.akClock,u=ease((t-.25)/1.61),v=ease((t-3.11)/1.37);
 const lookX=e.akX*(1-u),lookZ=e.akZ*(1-u)-1300*u+841*v;
 const z=still?Math.max(183,e.akZ+702):Math.min(1044,lookZ+853+167*(1-u)-255*v);
 const x=still?0:lookX*.68+(lookX>0?-1:1)*254*(1-u)+167*v;
 const y=still?400:337+117*u-211*v;
 return {from:[x,y,z],look:still?[0,321,(-1350+e.akZ)*.5]:[lookX,164+253*u-246*v,lookZ],fov:Math.min(84,53+Math.max(0,1.14-aspect)*39)};
}
function lethal(e){e.akBlades=[];e.hp=1;e.dead=false;if(!combat(e))return;e.akStage=e.phase===1?'recognition':'collapse';e.akClock=e.phase===1?0:5;e.untargetable=true;e.slamW=e.meleeActive=0;e.akSeq++;}
// Physical decisions use current range and the previous commitment. Windups retain
// their original heading even when the target crosses behind the King.
const durations={sweep:1.32,rush:1.27,line:1.62,burst:1.56,wave:1.75};
function choose(e,p,blocked=false){
 const dx=p.x-e.x,dz=p.z-e.z,d=Math.hypot(dx,dz),last=e.akBeat?e.akKind:null;
 const far=d>=sweepReach+(p.r||16),awakened=e.phase===2;
 if(blocked||!far&&screened(e,p))return last==='line'?'burst':'line';
 if(!last&&!awakened&&e.akPursuit<5.4)return 'sweep';
 if(awakened&&p.y>95&&last!=='burst')return 'burst';
 if(d>920)return last==='line'||d>1435?'burst':'line';
 if(far){
  if(awakened&&d<560&&last!=='wave')return 'wave';
  if(last==='rush'||last==='burst')return 'line';
  return 'rush';
 }
 if(awakened&&last!=='wave'&&(last==='sweep'||last==='rush'||!last))return 'wave';
 if(last==='sweep'&&d>205)return 'rush';
 if(last==='sweep'||last==='wave'&&d>235)return 'line';
 if(last==='line'&&awakened)return 'burst';
 return 'sweep';
}
function obstruction(e,x,z){
 const reach=45+(e.r||43);
 return pillars.findIndex(q=>Math.abs(x-q.x)<reach&&Math.abs(z-q.z)<reach);
}
function fracture(e){
 if(e.akEnvSeq===e.akSeq&&e.akEnvPhase===e.phase)return false;
 e.akCounters=(e.akCounters||0)+1;e.akEnvSeq=e.akSeq;e.akEnvPhase=e.phase;return true;
}
function surge(e,dt,cue){
 // Sweep in short steps. A pillar stops the entire body before it can hit a player in cover.
 const distance=Math.min(e.akTravel,dt*1160);
 for(let i=0;i<distance;i+=8){
  const step=Math.min(8,distance-i),x=e.x+step*e.akDX,z=e.z+step*e.akDZ;
  const hit=obstruction(e,x,z);
  if(hit>=0){
   e.akPillar=hit;fracture(e);e.akTravel=0;e.akState='recover';e.akClock=2.7;e.meleeActive=0;
   cue('crash');return;
  }
  if(Math.abs(x)>778||z>855||z< -985){e.akTravel=0;return;}
  e.x=x;e.z=z;e.akTravel-=step;
 }
}
function blades(e,p,dt,cue){
 // A falling sword records one location. Both its model and impact read the same point.
 e.akBlades=(e.akBlades||[]).filter(b=>(b.left-=dt)>-.46);
 if(e.phase!==2||!e.akSummoned||e.hp>e.maxHp*.38)return;
 if(!e.akLastStand){e.akLastStand=true;e.akVolley=0;e.akBladeTime=.25;cue('crown');}
 e.akBladeTime-=dt;
 if(e.akBladeTime>0)return;
 if(!e.akVolley)e.akVolley=3;
 e.akBlades.push({x:p.x,y:p.y||0,z:p.z,left:1.38,id:++e.akBladeId});
 e.akBladeTime=--e.akVolley>0? .68:5.5;cue('blade');
}
function bladeHit(e,p,spent=e._bladeHit||0){
 if(!combat(e)||p.hp<=0||p.downed)return;
 return e.akBlades?.find(b=>b.left<=0&&b.left>=-.23&&b.id>spent&&
  Math.hypot(p.x-b.x,p.z-b.z)<81+(p.r||16)&&Math.abs(p.y-b.y)<119);
}
function step(e,dt,p,{adds=0,summon=()=>{},cue=()=>{}}={}){
 if(!combat(e))return;
 dt=Math.min(.05,Math.max(0,dt));e.akClock=Math.max(0,e.akClock-dt);
 e.slamW=e.akState==='wind'?e.akClock:0;e.meleeActive=e.akState==='strike'?e.akClock:0;
 e.akGuardCount=adds;
 if(e.phase===2&&!e.akSummoned&&(e.hp<=Math.ceil(e.maxHp*.55)||e.akBeat>=3&&(e.akState==='recover'||e.akState==='approach')&&!e.akClock)){
  e.akSummoned=true;e.akGuardCount=3;summon();
  if(e.akState==='approach'||e.akState==='recover'){e.akState='adds';e.akClock=1.85;}
 }
 blades(e,p,dt,cue);
 if(e.akState==='adds'){
  if(e.akClock)return;
  e.akState='approach';e.akClock=.28;return;
 }
 if(e.akState==='strike'){
  if(e.akKind==='rush'){surge(e,dt,cue);if(e.akState!=='strike'||e.akTravel>0)return;}
  else if(e.akClock)return;
  e.akState='recover';e.meleeActive=0;
  e.akClock=e.akEnvSeq===e.akSeq&&e.akEnvPhase===e.phase?2.6:e.akKind==='rush'?1.32:e.akLastStand? .78:e.phase===1?1.55:1.14;
  return;
 }
 if(e.akState==='wind'){
  if(e.akClock)return;
  e.akState='strike';e.akSeq++;e.akClock=e.akKind==='rush'?e.akTravel/1160:.32;
  e.slamW=0;e.meleeActive=e.akClock;cue('strike');return;
 }
 let blocked=false;
 const dx=p.x-e.x,dz=p.z-e.z,d=Math.hypot(dx,dz);
 if(e.akState==='approach'){
  e.akPursuit=(e.akPursuit||0)+dt;facing.turn(e,dx,dz,dt);
  if(d>facing.kingApproachRange&&facing.canAdvance(e,p)){
   const heading=facing.advanceHeading(e,dx,dz),stride=(e.phase===1?126:152)*dt;
   const x=Math.max(-760,Math.min(760,e.x+Math.sin(heading)*stride)),z=Math.max(-985,Math.min(850,e.z+Math.cos(heading)*stride));
   blocked=x===e.x&&z===e.z||obstruction(e,x,z)>=0;
   if(!blocked){e.x=x;e.z=z;}
  }
 }
 if(e.akClock)return;
 const move=choose(e,p,blocked);
 if(move==='sweep'&&Math.hypot(p.x-e.x,p.z-e.z)>=sweepReach+(p.r||16)||facing.pivoting(e)||!facing.aligned(e,p,move==='line'||move==='rush'? .055:.65)){
  e.akState='approach';return;
 }
 e.akPursuit=0;e.akPillar=-1;e.akBeat++;e.akKind=move;e.akState='wind';
 e.akClock=durations[move]*(e.akLastStand? .91:1);e.akX=p.x;e.akY=p.y||0;e.akZ=p.z;
 [e.akDX,e.akDZ]=facing.forward(e);
 e.akTravel=move==='rush'?Math.min(907,d+146):0;
 e.slamW=e.akClock;cue('wind');
}
function screened(e,p){
 const dx=p.x-e.x,dz=p.z-e.z,dd=dx*dx+dz*dz;
 if(!dd)return false;
 return pillars.some(q=>{
  const t=((q.x-e.x)*dx+(q.z-e.z)*dz)/dd;
  return t>0&&t<1&&Math.hypot(q.x-e.x-t*dx,q.z-e.z-t*dz)<48;
 });
}
function guardPosts(e,p){
 const spots=[];
 for(const [x,z] of [[-260,-350],[245,-350],[0,-640],[-175,260],[175,260],[0,540],[-665,60],[655,60]]){
  if(Math.hypot(x-p.x,z-p.z)<232||Math.hypot(x-e.x,z-e.z)<118)continue;
  spots.push({x,z});if(spots.length===3)break;
 }
 return spots;
}
function inAttack(e,p){if(!combat(e)||e.akState!=='strike'||p.hp<=0||p.downed)return false;const dx=p.x-e.x,dz=p.z-e.z,r=p.r||16,d=Math.hypot(dx,dz);if(e.akKind==='rush')return d<78+r&&!screened(e,p)&&p.y<99&&dx*e.akDX+dz*e.akDZ>=-26;
if(e.akKind==='burst')return Math.hypot(p.x-e.akX,p.z-e.akZ)<185+r&&Math.abs(p.y-e.akY)<90;if(e.akKind==='wave')return d<590+r&&p.y<80&&!(e.akSeq>0&&waveClearances.get(p)?.enemy===e&&waveClearances.get(p)?.seq===e.akSeq);if(e.akKind==='sweep')return d<sweepReach+r&&p.y<95&&(dx*e.akDX+dz*e.akDZ)>d*.3&&!screened(e,p);
const along=dx*e.akDX+dz*e.akDZ;if(along<0||along>1450||Math.abs(dx*e.akDZ-dz*e.akDX)>95+r||p.y>160)return false;return !beamCovered(e,p);}
function beamStop(e){
 let index=-1,length=1450;
 for(const [i,q] of pillars.entries()){
  const x=q.x-e.x,z=q.z-e.z,along=x*e.akDX+z*e.akDZ;
  if(along>0&&along<length&&Math.abs(x*e.akDZ-z*e.akDX)<80){length=along;index=i;}
 }
 return {index,length};
}
function beamCovered(e,p){
 const stop=beamStop(e);
 return stop.index>=0&&(p.x-e.x)*e.akDX+(p.z-e.z)*e.akDZ>stop.length;
}
function trackWaveJump(e,p){if(!combat(e)||e.akState!=='strike'||e.akKind!=='wave'||!(e.akSeq>0)||!p||p.hp<=0||p.dead||p.downed||p.busy||![p.x,p.y,p.z].every(Number.isFinite))return false;const airborne=p.onGround===false||p.jumping===true||p.vy>0||p.motion?.ground===false||p.motion?.vy>0;if(Math.hypot(p.x-e.x,p.z-e.z)>=590||!airborne||p.y<80||p.y>=240)return false;waveClearances.set(p,{enemy:e,seq:e.akSeq});return true;}
function environmentalCounter(e,players){if(!combat(e)||e.akState!=='strike'||e.akEnvSeq===e.akSeq)return false;
 const success=players.some(p=>{if(!p||p.hp<=0||p.dead||p.downed||p.busy||![p.x,p.y,p.z].every(Number.isFinite))return false;const dx=p.x-e.x,dz=p.z-e.z,along=dx*e.akDX+dz*e.akDZ;
  if(e.akKind==='line')return along>0&&along<1450&&Math.abs(dx*e.akDZ-dz*e.akDX)<=95+(p.r||16)&&p.y<=160&&beamCovered(e,p);
  return trackWaveJump(e,p);
 });if(success&&e.akKind==='line')e.akPillar=beamStop(e).index;
 return success&&fracture(e);
}

// A single well-timed strike from rest carries the weight of eight taps.
// The beat is shared, so extra players cannot multiply a pulse.
function pulse(c){
 const t=c.elapsed%1;
 return c.state==='charging'&&t>=.49&&t<=.87&&c.pulse!==Math.floor(c.elapsed);
}
function newCharge(failures=0){return {remaining:10,presses:0,target:60,failures,state:'ready',elapsed:0,seen:{},last:{}};}
function command(c,actor,cmd,crew){if(!c||!crew.includes(actor)||!Number.isSafeInteger(cmd.seq)||cmd.seq<=(c.seen[actor]||0))return false;c.seen[actor]=cmd.seq;
if(cmd.type==='start'&&['ready','failed'].includes(c.state)&&actor===crew[0]){Object.assign(c,{remaining:10,presses:0,state:'charging',elapsed:0,pulse:-1,last:{}});return true;}
if(cmd.type==='skip'&&c.state==='failed'&&c.failures>=5&&actor===crew[0]){c.state='won';return true;}
if(cmd.type!=='press'||c.state!=='charging'||c.elapsed-(c.last[actor]??-10)<.055)return false;const onBeat=pulse(c)&&c.elapsed-(c.last[actor]??-10)>=.4;
 if(onBeat)c.pulse=Math.floor(c.elapsed);
 c.last[actor]=c.elapsed;c.presses=Math.min(c.target,c.presses+(onBeat?8:1));if(c.presses>=c.target)c.state='won';return true;}
function chargeStep(c,dt){if(c.state!=='charging')return;c.elapsed+=Math.max(0,dt);c.remaining=Math.max(0,10-c.elapsed);if(c.remaining===0){c.failures++;c.state='failed';}}
function draw({G,bx,ring},t){
 const e=G.boss;if(!e?.finalKing||!combat(e))return;
 const wind=e.akState==='wind',strike=e.akState==='strike',kind=e.akKind;
 const gold='#ffcf75',ice='#c4f8ff',voidLight='#d1a0ff';
 // A sword hangs over each recorded footfall before it drops. Its tip and golden
 // sparks stay visible in overhead view. No damage volume is painted on the floor.
 for(const b of e.akBlades||[]){
  const u=Math.min(1,Math.max(0,b.left/.34)),y=b.y-11+u*u*105;
  for(let i=0;i<6;i++){
   const w=4+Math.min(13,i*4);
   bx(b.x,y+8+14*i,b.z,w,15,w*.75,'#55368d','#9a63fc',.9);
   bx(b.x,y+8+14*i,b.z,3,15,w*.75+2,ice,ice,.92);
  }
  bx(b.x,y+89,b.z,51,7,12,'#b17434',gold,.73);
  for(const side of [-1,1])bx(b.x+side*22,y+84,b.z,9,14,9,'#bf7d27',gold,.8);
  bx(b.x,y+89,b.z,13,13,16,'#59137b',voidLight,.9);
  bx(b.x,y+103,b.z,9,26,9,'#503071');bx(b.x,y+119,b.z,14,9,14,gold,gold,.9);
  const hit=Math.max(0,-b.left)*2;
  for(let j=0;j<7;j++){
   const a=j*2.4+t,r=14+hit*71;
   bx(b.x+Math.cos(a)*r,b.y+6+(j*9+t*86)%43+hit*37,b.z+Math.sin(a)*r,4,14,4,gold,gold,.92);
  }
 }
 if(kind==='burst'&&(wind||strike)){
  if(strike)bx(e.akX,e.akY+160,e.akZ,75,320,75,'#b290e2','#e6ceff',1);
  for(let i=0;i<18;i++){
   const a=i*2.4,r=(i%5)*26;
   bx(e.akX+Math.sin(a)*r,e.akY+(t*97+i*47)%144,e.akZ+Math.cos(a)*r,6,19,6,voidLight,voidLight,.8);
  }
 }
 if(strike&&kind==='wave')ring(e.x,35,e.z,420,'#d4b5fa',1);
 if(kind==='rush'&&(wind||strike)){
  for(let i=0;i<8;i++){
   const d=strike?-i*19:34+i*7;
   bx(e.x+d*e.akDX,57+i*2,e.z+d*e.akDZ,13,13,13,gold,ice,.85);
  }
 }
 const rebound=e.akState==='recover'&&e.akEnvSeq===e.akSeq&&e.akPillar>=0;
 if(kind==='line'&&strike||rebound){
  const q=pillars[e.akPillar],length=rebound?Math.hypot(q.x-e.x,q.z-e.z):beamStop(e).length;
  if(rebound){
   for(let j=0;j<10;j++){
    const a=j*2.4+t;
    bx(q.x+Math.sin(a)*55,25+(j*51+t*154)%212,q.z+Math.cos(a)*55,10,28,10,gold,ice,.95);
   }
  }
  for(let d=0;d<length;d+=rebound?34:39){
   const f=rebound?((d+t*645)%length)/length:d/length;
   if(rebound)bx(q.x+(e.x-q.x)*f,93+62*Math.sin(f*3.14),q.z+(e.z-q.z)*f,12,12,12,gold,ice,1);
   else bx(e.x+e.akDX*d,65,e.z+e.akDZ*d,55,93,55,'#a18acb','#d6bbff',.83);
  }
 }
}
const api={dialogue,title,objective,resumeTargets,beginPlunge,plungePose,gateCamera,pillars,fields,guardPosts,choose,bladeHit,beamStop,build,combat,startFight,lethal,step,inAttack,trackWaveJump,environmentalCounter,pulse,newCharge,command,chargeStep,draw,snapshot:e=>Object.fromEntries(fields.map(k=>[k,e[k]??0]))};root.BFFinalKing=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
