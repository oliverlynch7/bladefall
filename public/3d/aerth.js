// Visual events live outside the save and the network snapshot. Simulation owns every hit.
(function(root){
'use strict';
const $=id=>document.getElementById(id),clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>(x=clamp(x),x*x*(3-2*x));
const themes={
 orchard:['#ffb456','Orchard breaker','Root and ruin','wood'],
 archer:['#8fdfc6','Beyond the crossing','Deadeye','feather'],
 warden:['#cc9fee','Keeper of chains','Oath forsaken','blade'],
 frost:['#98e8ff','The northern watch','Whiteout','ice'],
 colossus:['#ff8953','Heart of the forge','Meltdown','cinder'],
 hydra:['#76ebbb','From the depths','Many mouths','scale'],
 marble:['#fcda8d','Stone sentinel','Living marble','stone'],
 sorcerer:['#9abaff','Weaver of storms','Stormbound','bolt'],
 king:['#d6a0ff','The last throne','Crown of night','crown'],
 captain:['#ffcf77','Deck of the Windlass','Crosswind','feather'],
 choir:['#9debd8','Voices in the reeds','Echoes in the chapel','stone'],
 engineer:['#b2eac2','Warden of the stolen springs','Break the siege','stone'],
 admiral:['#76e1d9','Keeper of the drowned court','Break the moorings','stone'],
 brute:['#ffc28b','Siegebreaker','Fury unbound','stone'],
 prison:['#ec977c','In the deep cells','Chains broken','blade']
};
for(const [key,[color,title,turn,form]] of Object.entries(themes))themes[key]={key,color,title,turn,form};
function theme(e){
 return themes[e.captain?'captain':e.choir?'choir':e.gear?.phase&&e.label?.includes('ORREN')?'engineer':e.hook?.admiral?'admiral':e.finalKing||/tyrant|king/.test(e.type)?'king':e.hydraChain?'hydra':e.marbleGuardian?'marble':e.frostOfficer?'frost':e.bruteOrchard?'orchard':e.marksmanCrossing?'archer':e.fallenDuel?'warden':e.furnaceColossus?'colossus':e.prisonFoe?'prison':e.type]||themes.brute;
}
let world,area,player,shot,queue=[],lastDodge=-1,stageStart=0,completed=false,sceneKey='',lastCombat=0,stageKills=0,evades=0;
const events=[],seen=new WeakMap(),dead=new WeakSet();
const now=()=>performance.now()*.001;
function emit(g,o){
 if(!g)return;
 if(events.length>=52)events.shift();
 events.push({...o,g,at:now()});
}
function hit(g,e,src,el,crit,block,meta){
 lastCombat=now();
 const a=g.p?.weapon?.art||'',kind=block?'guard':/fire|flame|burn/.test(el)?'fire':/ice|frost|cold/.test(el)?'frost':/light|storm|shock|volt/.test(el)?'bolt':
 /hammer|mace|maul|fist|club|gauntlet/.test(a)?'crush':/bow|spear|lance|gun|dagger/.test(a)?'pierce':/staff|orb|wand|book/.test(a)?'arcane':'cut';
 const color=({guard:'#91c7ff',fire:'#ff8e46',frost:'#85edff',bolt:'#b6adff',crush:'#ffa96e',pierce:'#fff3bc',arcane:'#87cfff',cut:'#ddf4ff'})[kind];
 const yaw=e.hitYaw||0,r=(e.r||18)*.65;
 emit(g,{type:'hit',kind,color,crit:!!crit&&!block,x:e.x-r*Math.sin(yaw),z:e.z-r*Math.cos(yaw),y:e.y||0,h:(e.h||44)*.55,yaw,life:/fire|frost/.test(kind)?2.35:.48});
}
function evade(g){
 if(!g||!(g.p.dodgeTimer>=.065)||g.p.hp<=0||now()-lastDodge<.46)return false;
 lastDodge=lastCombat=now();evades++;
 if(!root.__BF3?.MP?.active)root.BFHearth?.evade(g);
 if(root.__BF3?.isCampaignAdventure?.()&&!root.__BF3.MP?.active)root.BFArts?.signal(g,root.__BF3.meta,'evade');
 if(root.__BF3?.isCampaignAdventure?.())root.BFDeeds?.earn(g,root.__BF3.meta,'dodge',root.__BF3.persist);
 const {x,y,z,yaw}=g.p;
 emit(g,{type:'dodge',x,y,z,yaw,color:'#81fff0',life:.54});return true;
}
// Use the final blow itself. No replay copy of the enemy and no second kill event.
// Duration, closing line and camera angle belong to this encounter.
const endings={
 orchard:[2.15,'The blockade breaks',.28,3.8],
 archer:[2.16,'The prisoners can cross',-.54,2.65],
 warden:[1.98,'The prisoners can go home',.4,2.82],
 frost:[1.85,'The mountain pass is clear',-.37,3.15],
 colossus:[2.32,'The furnace falls silent',.34,2.68],
 marble:[2.36,'The stone guardian falls',-.22,2.52]
};
// Hold a clear view of the blade across the hall. Choose the side
// before the shot, so a nearby pillar cannot force a mid-fall reversal.
function duelAngle(g,b,yaw){
 const span=Math.max(165,3.12*b.h)*Math.max(1,innerHeight/innerWidth);
 for(const offset of [1.27,-1.27,1.84,-1.84,2.5,-2.5,Math.PI,.79,-.79]){
  const a=yaw+offset,x=b.x+Math.sin(a)*span,z=b.z+Math.cos(a)*span;
  if(!root.BFFallen.blocked(b.x,b.z,x,z,11))return a;
 }
 return yaw+Math.PI;
}
function kill(g,e,label){
 if(dead.has(e))return;dead.add(e);
 stageKills++;
 const boss=e.boss||e.hydraChain;
 emit(g,{type:boss?'break':'end',color:boss?theme(e).color:'#ffdaa2',x:e.x,y:e.y||0,z:e.z,h:e.h||46,yaw:e.hitYaw||0,life:boss?2.1:.64,form:theme(e).form});
 if(boss&&!g.bossRush&&!g.sparringRoom&&!g.training&&!g.arena&&!(g.enemies||[]).some(q=>q!==e&&(q.boss||q.hydraChain)&&!q.dead&&q.hp>0)){
  const api=root.__BF3;
  if(api?.isCampaignAdventure?.()&&!api.MP?.active&&!api.meta?.reduceMotion&&!root.matchMedia?.('(prefers-reduced-motion: reduce)').matches&&g.p.hp>0&&
     !e.hydraChain&&!e.finalKing&&!g.kingFinal&&!g._curtain&&$('aerthCinema')){
   g._curtain=true;
   const th=theme(e),node=$('aerthCinema');
   const ending=g.area===-1&&endings[th.key];
   shot={g,b:e,th,ending,victory:true,start:now(),length:ending?ending[0]:.63,yaw:Math.atan2(g.p.x-e.x,g.p.z-e.z)};
   if(ending&&e.fallenDuel&&g.fallenArena&&g.sortie?.area===-1&&root.BFFallen){
    shot.duel=duelAngle(g,e,shot.yaw);
    if(root.BFHomecoming?.survivors(g,api.meta).length){
     shot.after=4.25;
     shot.side=g.storyState.flags['kd.larder']?-1:1;
    }
   }
   node.querySelector('small').textContent=shot.duel!=null?'Ruined Keep':th.title;
   node.querySelector('strong').textContent=shot.duel!=null?'The release hall is clear':ending?.[1]||({wood:'The orchard stands',feather:'The pass lies open',blade:'The watch ends',ice:'The ice breaks',cinder:'The forge falls silent',stone:'The seal gives way'})[th.form]||'The road opens';
   node.style.setProperty('--theme',th.color);node.hidden=false;document.body.classList.add('ae-filming');
  }
  // The two harbor trips already present the final result with their payout.
  if(!e.choir&&!e.captain)finish(g,label||e.label||'Victory',theme(e).color);
 }
}
function finish(g,title,color='#f3d394'){
 if(completed||g!==world||g.hub)return;
 completed=true;
 const secs=Math.floor(Math.max(0,(g.time||0)-stageStart));
 award(g,'Area cleared',title,[stageKills+' defeated',evades?evades+' perfect dodges':'',Math.floor(secs/60)+'m '+secs%60+'s'].filter(Boolean).join('   ·   '),color,.8);
}
// The same world object survives campaign room changes. Only the directions
// belong to one visit. Rewards and the area-clear result can cross the door.
function expired(q,g){
 const visit=q?.visit;
 if(!visit)return false;
 // A new call can replace one already on screen as well as a queued one.
 if(typeof visit==='function')return g!==q.g||!visit(g);
 if(g.expedition!==visit)return true;
 const f=g.storyState?.flags;
 return !!(visit.i===3&&(f?.['lc.orders']||f?.['lc.entry']||f?.['lc.gate.fight'])||
           visit.i===4&&f?.['rk.help']||visit.i===5&&f?.['kd.hidden']);
}
function award(g,tag,title,note,color,delay=0,visit=null){
 if(!g||!title)return;
 queue=queue.filter(q=>q.g===g&&q.title!==title);
 if(queue.length>=8)queue.shift();
 queue.push({g,tag,title,note,color,visit,show:now()+delay});
}
// A fast departure can outpace a result waiting behind a gear reveal.
// Only pass the text across the transition, never the original award action.
function pendingNote(g,title){
 return queue.find(q=>q.g===g&&q.title===title&&!expired(q,g))?.note;
}
function wreck(g,point,color='#daaa72'){
 emit(g,{type:'wreck',x:point.x,y:point.y||0,z:point.z,life:.74,color,h:23});
}
function ascend(g,cid,rank){
 const p=g.p;
 const color=root.BFClassLooks?.catalog?.[cid]?.[rank>=10?2:rank>=5?1:0]?.accent||'#ffd67c';
 emit(g,{type:'turn',x:p.x,y:p.y||0,z:p.z,color,h:80,life:1.8});
 if(rank===5||rank===10){
  const look=root.BFClassLooks?.catalog?.[cid]?.[rank===10?2:1];
  award(g,rank===10?'Mastery · Rank 10':'Ascension · Rank 5',look?.name||'Class attire unlocked','Visit the wardrobe to wear it.',color,.45);
 }
}
function drop(g,o,tier,col,x,y,z){
 if(tier>=4)award(g,'Legendary discovery',o.name,'',col,.2);
 if(tier>=2)emit(g,{type:'treasure',x,y,z,life:1.55,color:col,h:tier*17});
}
function mark(g,tag,title,note,color){
 const host=$('aerthGift');host.replaceChildren();
 // Keep the postmaster's captions above the flashing windows. Leave
 // the top of the screen to the boss bar during the actual fight.
 const sailing=g.frontierId==='marsh'||g.frontierId==='isles';
 host.classList.toggle('road-dispatch',sailing?(!g.boss?.active||g.boss.dead):tag==='New dispatch'||(g.canyon&&title===g.expedition?.story?.[0]));
 for(const [t,txt] of [['small',tag],['strong',title],['span',note]])if(txt){const c=document.createElement(t);c.textContent=txt;host.append(c)}
 host.style.setProperty('--gift',color);host.hidden=false;
}
function mount(){
 const wrap=document.createElement('div');wrap.id='aerthCinema';
 wrap.innerHTML='<div class="ae-title"><small></small><strong></strong></div><button id="aerthSkip" type="button">Skip  ·  Space  ›</button>';
 wrap.hidden=true;document.body.append(wrap);
 const gift=document.createElement('div');gift.id='aerthGift';gift.hidden=true;gift.setAttribute('role','status');document.body.append(gift);
 $('aerthSkip').onclick=stop;
 root.addEventListener('keydown',e=>{
  const modal=$('aeInspect');
  if(modal?.open){
   if(['Escape','KeyQ','KeyB'].includes(e.code)){e.stopImmediatePropagation();e.preventDefault();modal.close()}
   return;
  }
  if(shot&&!e.repeat&&['Escape','Enter','Space','KeyE'].includes(e.code)){e.stopImmediatePropagation();e.preventDefault();stop()}},true);
}
function stop(){
 if(!shot)return;
 if(shot.haul&&shot.g.iceCaves===shot.haul){
  // Gameplay is held during a local shot. Finish on the safe bank
  // whether it ran to the end or the player skipped.
  shot.haul.rescueT=root.BFIceCaves.climbTime;
  root.BFIceCaves.actors(shot.g,shot.g.storyState);
 }
 if(shot.peak){
  shot.peak.corniceDone=true;delete shot.peak.corniceFilm;
 }
 if(shot.veil){
  // Only the natural finish fades back. Skip releases the scene instantly.
  const veil=shot.veil;
  if(shot.fadeBack&&veil.animate){
   const fade=veil.animate([{opacity:1},{opacity:0}],{duration:210,fill:'both'});
   fade.onfinish=fade.oncancel=()=>veil.remove();
  }else veil.remove();
 }
 shot=null;$('aerthCinema').hidden=true;document.body.classList.remove('ae-filming');
}
function begin(g,b,phase,name){
 const th=theme(b),node=$('aerthCinema');
 shot={g,b,phase,th,start:now(),length:phase?1.28:2.15,yaw:Math.atan2(g.p.x-b.x,g.p.z-b.z)};
 node.querySelector('small').textContent=phase?name:th.title;
 node.querySelector('strong').textContent=phase?(b.phase>=3?'Last stand':th.turn):name;
 node.style.setProperty('--theme',th.color);node.hidden=false;document.body.classList.add('ae-filming');
}
// Use the normal skip controls and simulation hold for the two city reveals.
function cityScene(g,meta,title,b,kind){
 if(!g?._bellWar||meta.reduceMotion||root.matchMedia?.('(prefers-reduced-motion: reduce)').matches||root.__BF3?.MP?.active||root.BF_LOADING?.active)return;
 if(!$('aerthCinema'))mount();
 stop();
 const node=$('aerthCinema');
 shot={g,b,kind,th:{form:'banner'},start:now(),length:kind==='landing'?2.65:1.95,yaw:Math.atan2(g.p.x-b.x,g.p.z-b.z)};
 node.querySelector('small').textContent=kind==='landing'?'Siege of Bellbridge  ·  The eastern quay':'Siege of Bellbridge  ·  Last guard';
 node.querySelector('strong').textContent=title;
 node.style.setProperty('--theme','#ffcf82');node.hidden=false;document.body.classList.add('ae-filming');
}
// The release is already committed. The film owns only its presentation
// time, so loading a save and receiving a party update never replay it.
function revealCornice(g,meta,mp,impact){
 const peak=g?.peaks;
 if(!peak||peak.corniceDone||!g.storyState?.flags?.['ff.reflect.open'])return false;
 if(meta.reduceMotion||root.matchMedia?.('(prefers-reduced-motion: reduce)').matches){
  peak.corniceDone=true;return false;
 }
 if(mp||shot||root.BF_LOADING?.active||document.hidden)return false;
 if(!$('aerthCinema'))mount();
 const node=$('aerthCinema');
 peak.corniceFilm=0;
 shot={g,b:g.p,th:{form:'ice'},kind:'cornice',peak,start:now(),length:3.35,impact};
 return openIceShot(node);
}
// The paper is optional. Only a new reading can take the camera, and
// only while Ellis is still captive. No cinematic state enters the save.
function readTrail(g,meta,mp){
 if(!g.iceCaves||mp||shot||g.storyState.flags['ic.free']||document.hidden||
    root.BF_LOADING?.active||meta.reduceMotion||root.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return false;
 if(!$('aerthCinema'))mount();
 shot={g,b:g.p,th:{form:'ice'},kind:'paper',focus:{x:-710,y:366,z:-1650},start:now(),length:4.35};
 return openIceShot($('aerthCinema'));
}
function rescueHugo(g,meta,mp){
 if(!g.iceCaves||mp||shot||document.hidden||root.BF_LOADING?.active||meta.reduceMotion||
    root.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return false;
 if(!$('aerthCinema'))mount();
 shot={g,b:g.p,th:{form:'ice'},kind:'haul',haul:g.iceCaves,focus:{x:1450,y:120,z:-2610},start:now(),length:root.BFIceCaves.climbTime+.32};
 return openIceShot($('aerthCinema'));
}
function followHugo(t){
 const lift=ease((t-.57)/1.9),land=ease((t-2.32)/1.15);
 return {from:[1322-22*lift+90*land,172+18*lift+10*land,-2570-96*lift+30*land],
  look:[1450,84+60*lift-8*land,-2620+120*land],fov:43+6*land};
}
function followTrail(age){
 // Start above the papers, turn into the tunnel, settle on the prisoner.
 const travel=ease((age-.78)/3.13),raise=Math.sin(Math.PI*travel);
 const pan=ease((age-.38)/2.22);
 return {from:[-119-1109*travel+148*raise,380+190*raise-5*travel,-946-1134*travel-147*raise],
  look:[-121-1209*pan,249+95*pan,-1019-1211*pan],fov:54-13*travel};
}
function openIceShot(node){
 const veil=shot.veil=document.createElement('div');
 veil.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:1399;background:#112131;opacity:0';
 document.body.append(veil);
 node.querySelector('small').textContent='';
 node.querySelector('strong').textContent='';
 node.hidden=false;document.body.classList.add('ae-filming');
 return true;
}
function followCornice(age){
 // Stay outside the west edge of the rock shelf as the cable falls.
 const down=ease((age-.44)/1.39),settle=ease((age-1.78)/1.57);
 return {from:[-325-113*down+141*settle,1077-226*down-26*settle,-5057+50*down+23*settle],
  look:[-181-64*down-15*settle,1003-211*down+8*settle,-5195-51*down-62*settle],fov:39+13*down-7*settle};
}
// This second shot runs on the presentation clock. Keep the death
// clip at its original speed and let Space end both beats in one press.
function hold(g){return !!shot&&shot.g===g&&now()-shot.start<shot.length+(shot.after||0)&&(shot.victory||!shot.b.dead)}
function camera(g,eye){
 if(!hold(g))return;
 const {b,phase,th,start,length,yaw}=shot,t=clamp((now()-start)/length),s=ease(t);
 const h=Math.max(54,b.h||80),wide=th.form==='feather'||th.form==='blade',low=['stone','wood','cinder'].includes(th.form);
 if(shot.kind==='haul')return followHugo(t*length);
 if(shot.kind==='paper')return followTrail(t*length);
 if(shot.kind==='cornice')return followCornice(shot.peak.corniceFilm);
 if(shot.kind==='landing'){
  return {from:[1450+s*125,229-s*133,-252+s*93],look:[1764+85*s,36,-112],fov:55-7*s};
 }
 if(shot.kind==='enemy'){
  return {from:[b.x+196-44*s,118-68*s,b.z+96-56*s],look:[b.x,68,b.z],fov:49};
 }
 if(!shot.victory&&!phase&&(b.marksmanCrossing||b.frostOfficer||b.furnaceColossus||b.fallenDuel)){
  const giant=b.furnaceColossus,flank=b.marksmanCrossing?-.39:b.fallenDuel?.28:.15;
  const a=yaw+flank*(1-s),r=(giant?3.1:2.9)*h*(1-.18*s);
  const y=b.y||0;
  return {from:[b.x+Math.sin(a)*r,y+h*(giant?.26+.3*s:b.marksmanCrossing?1.9-1.04*s:1.26-.77*s),b.z+Math.cos(a)*r],
   look:[b.x,y+h*(giant?.38+.25*s:.58),b.z],fov:51-6*s};
 }
 if(shot.release){
  const f=ease(g.sortie.rescue/shot.after),d=shot.side;
  return {from:[d*(306-250*f),76+40*f,-398+24*f],look:[d*(460-251*f),42,-534-54*f],fov:51+6*f};
 }
 if(shot.duel!=null){
  const a=shot.duel,r=(165+15*s)*Math.max(1,innerHeight/innerWidth);
  return {from:[b.x+Math.sin(a)*r,(b.y||0)+h*(1.23+.37*s),b.z+Math.cos(a)*r],
   look:[b.x,(b.y||0)+h*(.62-.31*ease(t*1.35)),b.z],fov:46};
 }
 if(shot.ending){
  const [, ,side,distance]=shot.ending,giant=b.furnaceColossus||b.marbleGuardian;
  const a=yaw+side*(1-.68*s),r=Math.max(162,h*(distance+.38*s))*Math.max(1,innerHeight/innerWidth);
  return {from:[b.x+Math.sin(a)*r,(b.y||0)+h*(giant?.84+.58*s:b.marksmanCrossing?2.36-.58*s:1.16+.38*s),b.z+Math.cos(a)*r],
   look:[b.x,(b.y||0)+h*((b.bruteOrchard?.82:.62)-.33*ease(t*1.32)),b.z],fov:51+4*s};
 }
 if(shot.victory){
  const a=yaw+.41-.32*s,r=Math.max(153,h*(2.52+s*.46))*Math.max(1,innerHeight/innerWidth);
  return {from:[b.x+Math.sin(a)*r,(b.y||0)+h*(1.2+.22*s),b.z+Math.cos(a)*r],
   look:[b.x,(b.y||0)+h*(.57-.28*s),b.z],fov:48+4*s};
 }
 if(b.bruteOrchard){
  // Players deliberately line up behind a cart. Clear the intact cart on the way
  // in, and keep the camera on one flank of the broken axle on the phase cut.
  const a=yaw+(phase?-.84+.46*s:-.37+.63*s);
  const r=h*(phase?1.96+.44*s:3.26-1.28*s)*Math.max(1,innerHeight/innerWidth);
  const y=b.y||0;
  return {from:[b.x+Math.sin(a)*r,y+h*(phase?1.04+.17*s:1.84-1.28*s),b.z+Math.cos(a)*r],
   look:[b.x,y+h*(.49+.125*s),b.z],fov:46};
 }
 if(g.hydraArena){
  return {from:[-128+s*248,685-100*s,1010-162*s],look:[0,238,-336],fov:51};
 }
 if(g.marbleArena){
  return {from:[-608-s*120,382-105*s,695-s*270],look:[b.x,(b.y||0)+h*.59,b.z],fov:44};
 }
 const a=yaw+(wide?1.22:.68)*(s-.56)*(phase?-1:1),d=h*(phase?1.85+s*.45:2.62-s*.71)*Math.max(1,innerHeight/innerWidth);
 const look=[b.x,(b.y||0)+h*(.46+.18*s),b.z],from=[b.x+Math.sin(a)*d,(b.y||0)+h*(low?.24+.18*s:1.1-.34*s),b.z+Math.cos(a)*d];
 // Approach over the shoulder on the first meeting, then cut to a low reverse on the turn.
 const p=g.p,span=Math.hypot(p.x-b.x,p.z-b.z);
 if(!phase&&span>100&&span<660){
  const u=1-ease((t-.12)/.33),sx=Math.sin(yaw),sz=Math.cos(yaw);
  const shoulder=[p.x+sx*94+sz*44,(p.y||0)+74,p.z+sz*94-sx*44];
  for(let i=0;i<3;i++)from[i]+=(shoulder[i]-from[i])*u;
 }
 return {from,look,fov:47};
}
let talk,lastLine,talkAt,partner;
function dialogue(f,active,p,eye,by,h,reduce){
 partner=null;
 if(!active||reduce||!p||!h||innerWidth<700||active.n?.id==='sunspire_orb')return;
 if(talk!==active||lastLine!==active.lineId){talk=active;lastLine=active.lineId;talkAt=now()}
 const d=Math.hypot(f.x-p.x,f.z-p.z),t=now()-talkAt;
 if((d>215||d<16)&&!['ian','abyss_king'].includes(active.n.id))return;
 const k=String(lastLine||active.n.id),side=(k.charCodeAt(k.length-1)%2?1:-1);
 // Script the physical action described in Thomas's recorded replies. All offsets are
 // render-only and owned by this line, never by the save or co-op character.
 const mend=/^briar\.thomas\.(protect|afraid|joke)$/.test(k);
 const go=k==='briar.thomas.ready';
 // Match the gesture to the spoken recording. On a muted device the same beat
 // plays against the dialogue clock. Never move quest targets or party avatars.
 const speaking=root.BFPerformance?.sample(active.n.id),at=speaking?.line===k?speaking.t:t;
 const king=active.n.id==='abyss_king',ian=active.n.id==='ian',family=/\.ian\.(family|father|legacy)/.test(k);
 const handoff=/\.ian\.blade$/.test(k),rage=/king\.plunge/.test(k),shock=/king\.recognize/.test(k);
 const appeal=/beth\.first|ruth\.first|\.mara\.first|rose\.hello|woods\.|father|family/.test(k);
 const journey=/\.(plan|trail|ready|go|rescue|guide|escape|send|accepted|depart|work|direction|farewell)$/.test(k);
 const cue=ease((at-.18)/.69)*(1-ease((at-3.5)/.93));
 const facing=Math.atan2(f.dx,f.dz);
 if(king){
  const a=shock?-.26:rage?.29:.17;
  const u=ease(f.blend)*ease(at/.85);
  const span=h*(rage?1.8:shock?1.12:1.31);
  eye.x+=(f.x+Math.sin(facing+a)*span-eye.x)*u;
  eye.y+=(by+h*(rage?.34:shock?.86:.61)-eye.y)*u;
  eye.z+=(f.z+Math.cos(facing+a)*span-eye.z)*u;
  partner={active,yaw:facing+Math.PI,beat:cue,gesture:shock?'fear':rage?'command':'offer'};
  return [f.x,by+h*(rage?.69:.775),f.z];
 }
 if(ian||journey&&!go&&!mend||appeal&&!mend){
  const reach=handoff?ease((at-.26)/1.3):0;
  const reverse=active.n.id==='mara'?-1:1,sx=-f.dz*reverse,sz=f.dx*reverse;
  const travel=journey?ease(at/2.9)*Math.min(48,d*.49):0;
  const nx=f.x+sx*travel,nz=f.z+sz*travel;
  const dist=d+(Math.min(d,handoff?55:89)-d)*ease(at/.89);
  const x=nx+f.dx*dist,z=nz+f.dz*dist;
  const turn=journey?1.19*ease(at/.6):0;
  partner={active,x,z,nx,nz,reach:0,walk:!!travel&&at<2.77,yaw:facing+Math.PI-turn,nYaw:facing+turn,beat:cue,gesture:handoff?'blade':appeal||family?'heart':journey?'guide':'offer',bow:family?cue:0};
  if(handoff)partner.sword={x:(x+nx)/2,z:(z+nz)/2,y:by+h*.62,phase:reach,dx:sx,dz:sz};
  const u=ease(f.blend),close=family?ease((at-1.03)/1.61):0,span=(Math.max(119,dist*1.47)-close*42);
  const cx=nx+f.dx*dist*(.46-.31*close),cz=nz+f.dz*dist*(.46-.31*close);
  eye.x+=(cx+sx*span*.92+f.dx*span*(.37+.35*close)-eye.x)*u;
  eye.z+=(cz+sz*span*.92+f.dz*span*(.37+.35*close)-eye.z)*u;
  eye.y+=(by+h*(.86+.08*close)-eye.y)*u;
  return [cx,by+h*(.69+.09*close),cz];
 }
 if(mend||go){
  const close=ease((t-.12)/.88),near=go?41:32;
  const advance=go?ease(t/2.35):0,travel=advance*42;
  const rightX=-f.dz,rightZ=f.dx;
  const fx=f.x+rightX*travel,fz=f.z+rightZ*travel;
  const dist=go?near:d+(near-d)*close;
  const X=fx+f.dx*dist,Z=fz+f.dz*dist,Y=by+h*.66;
  const centerX=(fx+X)*.5,centerZ=(fz+Z)*.5;
  const walk=go&&t<2.32;
  const reach=mend?ease((t-.5)/.7)*(1-ease((t-3.25)/.62)):0;
  const turn=go?ease(t/.45)*(1-ease((t-2)/.6)):0;
  partner={active,x:X,z:Z,nx:fx,nz:fz,reach,walk,turn,go,
   yaw:Math.atan2(-f.dx,-f.dz)+turn*1.38,nYaw:Math.atan2(f.dx,f.dz)-turn*1.41};
  const span=go?113:Math.max(94,dist*1.24);
  eye.x=centerX+rightX*span+f.dx*span*.34;eye.z=centerZ+rightZ*span+f.dz*span*.34;eye.y=Y+h*.23;
  return [centerX,Y,centerZ];
 }
 // Hold the reverse angle throughout a shelter reply. When the two
 // actors stand too close to fit a staff between them, frame Heath alone.
 if(k.startsWith('ff.heath.')||k.startsWith('ic.ellis.')||k.startsWith('ic.hugo.')){
  if(d>=44)partner={active,yaw:Math.atan2(f.x-p.x,f.z-p.z)};
  return;
 }
 const personal=/thomas|mara|father|mother/.test(k+' '+active.n.id);
 const first=lastLine==='briar.thomas.first';
 const u=(first?1:1-ease((t-(personal?1.32:.78))/.65))*ease(f.blend);
 if(u>.72&&active.n.id!=='abyss_king')partner={active,yaw:Math.atan2(f.x-p.x,f.z-p.z)};
 const r=(personal?1.06:.96)*Math.max(99,d*1.22),offset=side*(1-u)*Math.sin(Math.min(t*.72,1.57))*h*.16;
 const x=(p.x+f.x)*.5+side*f.dz*r+f.dx*.47*r,z=(p.z+f.z)*.5-side*f.dx*r+f.dz*.47*r;
 eye.x+=(x-eye.x)*u+offset*f.dz;eye.z+=(z-eye.z)*u-offset*f.dx;eye.y+=(by+h*.79-eye.y)*u;
 return [f.x+(p.x-f.x)*.37*u,by+h*(.715-.1*u),f.z+(p.z-f.z)*.37*u];
}
let giftUntil=0;
function frame(g,live,mp,meta,zone){
 if(!$('aerthCinema'))mount();
 if(!root.BFHubDialogue?.active){partner=null;talk=null}
 const time=now(),body=document.body,reduce=!!meta?.reduceMotion||root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 if(g!==world||g?.area!==area||player!==g?.p||zone!==sceneKey){
  stop();world=g;area=g?.area;player=g?.p;sceneKey=zone;lastCombat=lastDodge=-10;giftUntil=0;
  queue=queue.filter(q=>q.g===g);events.length=0;completed=false;stageStart=g?.time||0;stageKills=evades=0;
 }
 for(let i=events.length-1;i>=0;i--)if(events[i].g!==g||time-events[i].at>events[i].life)events.splice(i,1);
 body.classList.toggle('ae-still',!!reduce);
 const ready=live&&g?.p&&!root.BF_LOADING?.active&&!document.hidden;
 if(shot?.veil)shot.fadeBack=ready&&!mp&&!reduce&&time-shot.start>=shot.length&&(!shot.peak||g.peaks===shot.peak);
 if(!ready||mp||reduce||!hold(g)||(shot?.peak&&g.peaks!==shot.peak))stop();
 if(shot?.veil){
  const elapsed=time-shot.start;
  shot.veil.style.opacity=String(Math.max(1-ease(elapsed/.19),ease((elapsed-shot.length+.26)/.26)));
  if(shot.peak)shot.peak.corniceFilm=elapsed;
  if(shot.haul&&shot.haul===g.iceCaves){
   shot.haul.rescueT=elapsed;
   root.BFIceCaves.actors(g,g.storyState);
  }
  if(shot.impact&&elapsed>=1.62){shot.impact();shot.impact=null}
 }
 if(shot?.after&&time>=shot.start+shot.length){
  if(!shot.release){
   shot.release=true;
   shot.ending=null; // release the actual boss rig before following the survivors
   const node=$('aerthCinema');
   const f=g.storyState.flags;
   node.querySelector('small').textContent=f['kd.larder']?'West larder':f['kd.chapel']?'East chapel':'Release Hall';
   node.querySelector('strong').textContent='All four made it out.';
   node.style.setProperty('--theme','#ffcf82');
  }
  g.sortie.rescue=time-shot.start-shot.length;
 }
 if(!ready){$('aerthGift').hidden=true;body.classList.remove('ae-combat');return}
 const b=g.boss,engaged=b&&!b.dead&&b.hp>0&&(b.active||$('bosshpwrap')?.classList.contains('on'))&&!g.hub;
 const fight=!!engaged||time-lastCombat<4||g.p.hurtFlash>0||(g.enemies||[]).some(e=>e.active&&!e.dead&&Math.hypot(e.x-g.p.x,e.z-g.p.z)<360);
 body.classList.toggle('ae-combat',!!fight);
 if(engaged){
  const th=theme(b),bar=$('bosshpwrap');
  if(bar&&bar.dataset.crest!==th.key){bar.dataset.crest=th.key;bar.style.setProperty('--boss',th.color)}
  const rank=b.finalKing?(b.phase||1):b.phase>=3?3:b.hp<=b.maxHp*.48||b.phase>=2?2:1,old=seen.get(b)||0;
  const committed=b.windT>0||b.lunge>0||b.slamW>0||b.shotW>0||b.meleeW>0||b.meleeActive>0||
   ['wind','strike','aim','thrust','sweep','charge'].some(s=>[b.fcState,b.mcState,b.markState,b.offState,b.fallState,b.akState,b.bruteState,g.hydraArena?.state].includes(s));
  // Present an arena entrance once. Phase effects can play in combat, but should
  // never freeze a charge, the crossing cable or the King's fight after dialogue.
  const arena=b.bruteOrchard||b.marksmanCrossing||b.fallenDuel||b.frostOfficer||b.furnaceColossus||b.hydraChain||b.marbleGuardian||b.finalKing;
  const entrance=rank===1&&!old&&!b.finalKing&&b.hp===b.maxHp&&(g.time||0)-stageStart<2;
  if(rank>old&&!shot&&!committed&&(!b.finalKing||['fight1','fight2'].includes(b.akStage))&&!(g.p.dodgeTimer>0)&&!b.untargetable&&!(b.dropT>0)&&Math.hypot(b.x-g.p.x,b.z-g.p.z)<(b.marksmanCrossing?1600:1300)){
   seen.set(b,rank);
   if(rank>=2)emit(g,{type:'turn',x:b.x,y:b.y||0,z:b.z,color:th.color,form:th.form,h:b.h||80,life:2.5});
   if((!arena||entrance)&&!mp&&!reduce&&!(g.kingFinal&&b.akStage==='fight2')&&!g.bossRush&&!g.sparringRoom&&!g.training&&!g.arena&&!g.bonusActive&&!g._tutorialSafe&&!g.devKeep&&!g.p.downed&&g.p.hp>0&&!(g.p.dodgeTimer>0)&&(!g.kingFinal||['fight1','fight2'].includes(b.akStage))){
    begin(g,b,rank>1,b.finalKing?b.label:g.area===-1&&g.areaName?g.areaName:b.label||th.title);
   }
  }
 }
 const gift=$('aerthGift');
 if(queue.length&&queue.some(q=>expired(q,g)))queue=queue.filter(q=>!expired(q,g));
 if(expired(gift._current,g)){giftUntil=0;gift.hidden=true;gift._current=null}
 const blocked=shot||root.BFFieldFocus?.busy(g)||root.BFProgressCelebration?.presenting;
 if(blocked){
  if(!gift.hidden&&time<giftUntil&&gift._current?.g===g)queue.unshift(gift._current);
  gift.hidden=true;giftUntil=0;return;
 }
 if(time>giftUntil){
  gift.hidden=true;
  if(!shot&&queue.length&&queue[0].show<=time){
   // The story and directions occupy the same screen space. Leave the next
   // notice queued until the first-visit line has finished fading.
   const card=$('storycard');
   if(g._arrivalLine||card?.classList.contains('show')||(card?.textContent&&Number(root.getComputedStyle(card).opacity)>.03))return;
   const q=queue.shift();if(q.g===g){gift._current=q;mark(g,q.tag,q.title,q.note,q.color);giftUntil=time+3.05}
  }
 }else gift.hidden=!!shot;
}
// Paint in the live map transform. Keep labels and glyphs upright as the compass turns.
const paths=new Map();
function landmarks(g,c,xy,turn){
 c.save();
 const brush=(fill,d)=>{c.fillStyle=fill;if(!paths.has(d))paths.set(d,new Path2D(d));c.fill(paths.get(d))};
 function place(pt,kind){
  if(!pt||!Number.isFinite(pt.x)||!Number.isFinite(pt.z))return;
  const [x,y]=xy(pt);
  if(Math.hypot(x,y)>143||Math.hypot(x,y)<14)return;
  c.save();c.translate(x,y);c.rotate(-turn);c.shadowBlur=3;c.shadowColor='#06151a';
  if(kind==='mill'){
   brush('#ecd698','M-7 10L-5 -3L0 -10L5 -3L8 10Z');c.fillStyle='#6e4330';c.fillRect(-2,3,4,7);
   c.rotate(.68+(g.storyState?.flags?.['briar.water']?g.time*.5:0));
   for(let k=0;k<4;k++){brush('#fcdfa4','M0 0L-3 -12L1 -13L1 0Z');c.rotate(Math.PI/2)}
  }else if(kind==='gate'){
   brush('#aaccce','M-11 9V-10H-7V-5H-4V-9H4V-5H7V-10H11V9H4V3Q0 -5 -4 3V9Z');
  }else if(kind==='heal'){
   brush('#082b22','M-5 -12H5V-5H12V5H5V12H-5V5H-12V-5H-5Z');
   brush('#70ffa2','M-3 -10H3V-3H10V3H3V10H-3V3H-10V-3H-3Z');
  }else{
   brush('#f9deb0','M-8 8L-8 -1L0 -9L8 -1L8 8Z');brush('#bf5f3b','M-12 -1L0 -12L12 -1L8 0L0 -7L-8 0Z');
   c.fillStyle=kind==='aid'?'#b93632':'#514237';if(kind==='aid'){c.fillRect(-5,0,10,3);c.fillRect(-1.5,-4,3,11)}else c.fillRect(-2,1,4,7);
  }
  c.restore();
 }
 if(g.briarDistrict){
  place({x:436,z:-220},'aid');place({x:210,z:-1740},'mill');place({x:-1460,z:-790},'home');
  place({x:195,z:-2020},'gate');place({x:-2500,z:-545},'home');
 }
 for(const q of g.healpads||[])place(q,'heal');
 for(const n of g.storyNpcs||[])if(!n.hidden&&!n.dead&&n.id!=='abyss_king'){
  const [x,y]=xy(n);if(Math.hypot(x,y)>142||Math.hypot(x,y)<12)continue;
  c.save();c.translate(x,y);c.rotate(-turn);brush('#081e2b','M-7 7Q-7 0 0 0Q7 0 7 7ZM-5 -4A5 5 0 1 1 5 -4A5 5 0 0 1 -5 -4');brush('#a4e2de','M-5 6Q-5 1 0 1Q5 1 5 6ZM-3 -4A3 3 0 1 1 3 -4A3 3 0 0 1 -3 -4');c.restore()
 }
 c.restore();
}
// Keep the earned chest in the world but reveal it after the fall.
function shownChests(g){
 return (shot?.ending||shot?.release)&&shot.g===g?g.chests.filter(ch=>!ch.enemyReward||ch.dropReadyAt<=g.time):g.chests;
}
root.BFAerth={shownChests,cityScene,revealCornice,readTrail,rescueHugo,award,pendingNote,landmarks,frame,theme,events,hit,evade,kill,finish,drop,wreck,ascend,hold,camera,dialogue,stop,get shot(){return shot},get partner(){return partner?.active===root.BFHubDialogue?.active?partner:null},get zone(){return sceneKey}};
})(window);
