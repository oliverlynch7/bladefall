import {kingPerformer} from './mob3d.js?v=2471';
import {npcEntries,npcSceneKey,waystationScene} from './npc-roster.js?v=2309';
import * as T from './three.module.js';
import {makeCharacter} from './npc-character.js?v=2557';
import {CAST,canonical} from './npc-personas.js?v=2458';
const records=new Map(),visible=new Set();
let group,currentWorld=null,currentScene='';

export function buildNpcActor(id,standard=false){return makeCharacter(id,standard);}

function entriesFor(g){
 if(g._bellWar)return window.BFBellWar.people(g);
 if(g._visit){
  const {n,lot}=g._visit;
  if(n)return [n];
  if(lot.id==='emlyn'){
   const x=g.hubArt.room.x,ids={bren:'martin',nell:'roadtrader',tess:'grace',orin:'iron_worker0',kit:'roadcook',sela:'ellis'};
   const guests=g.hubArt.room.allies.filter(id=>CAST[ids[id]]).map((id,i)=>({id:ids[id],instance:'guest-'+id,x:x+(i%2?1:-1)*197,z:100-128*Math.floor(i/2),task:'meal',_yaw:i%2?-1.3:1.3}));
   return [{id:'emlyn',x,z:-165,task:'shop'},...guests];
  }
  return [];
 }
 const entries=npcEntries(g,{campaign:!!window.__BF3?.isCampaignAdventure?.(),thomasPose:waystationScene(g)?window.BFSocial?.npcPose('thomas'):null});
 if(g.expedition&&window.BFMarch)entries.push(...window.BFMarch.company(g));
 if(g.hubArt?.city?.crew?.length)entries.push(...window.BFTransit.column(g));
 if(g.hubArt?.city?.foreman)entries.push(g.hubArt.city.foreman);
 if(g.arena){
  const station=g.hubNpcs?.find(n=>n.id==='arenamaster');
  if(station)entries.push({...station,x:station.x+68,y:g.arenaSpawn?.y||0,z:station.z-22});
 }
 for(const n of g.storyNpcs||[]){
  if(!n.hidden&&!n.dead&&(n.id==='sunspire_orb'||n.id==='abyss_king'))entries.push(n);
 }
 if(g._wild?.folk&&g._wild.scene===g.enemies&&!g.hub)entries.push(...g._wild.folk);
 const resident=window.BFExpedition?.valid(g)&&g.expedition.trace?.actor;
 if(resident)entries.push({...resident,instance:'settler-'+resident.id});
 return entries.filter(n=>CAST[canonical(n.id)]);
}
function heightOf(g,p){
 if(p.id==='sunspire_orb')return 136;
 if(p.id==='abyss_king')return 125;
 return (g.hub&&['quartermaster','drillmaster','keeper','beastkeeper','anvil'].includes(p.id)?(p.id==='quartermaster'?80:74):p.id==='shade'?55:58)*p.height;
}
export function syncNpcs(scene,dt){
 const g=window.__BF3?.G,key=npcSceneKey(g);
 visible.clear();
 if(g!==currentWorld||key!==currentScene){
  for(const r of records.values())r.dispose();
  records.clear();currentWorld=g;currentScene=key;
 }
 if(!g){if(group)group.visible=false;window.__npcArtStats={actors:0,pending:0,ids:[]};return;}
 if(!group){group=new T.Group();group.name='Waystation citizens';}
 group.visible=true;if(group.parent!==scene)scene.add(group);
 const entries=entriesFor(g),keys=new Set(entries.map(n=>n.instance||n.id)),now=performance.now();
 for(const [id,r] of records)if(!keys.has(id)){r.dispose();records.delete(id);}
 const active=window.BFHubDialogue?.active;
 const reduced=!!window.__BF3?.meta?.reduceMotion;
 for(const n of entries){
  const key=n.instance||n.id;let r=records.get(key);
  if(!r){r=buildNpcActor(n.id,n.standard);group.add(r.root);records.set(key,r);r.chessAnim={};}
  const chess=waystationScene(g)?window.BFSocial?.npcPose(n.id):null;
  window.__restoreChessNpc?.(r.chessAnim);
  let x=n.x+(['shade','sunspire_orb','abyss_king','arenamaster'].includes(n.id)?0:n.x<0?-13:13),z=n.z+(n.id==='anvil'?22:0),h=heightOf(g,r.profile);
  if(g._visit||g._bellWar||n.id==='hugo'){x=n.x;z=n.z}
  // Keep the speech controller and its camera/label anchors. The loaded combat
  // rig performs these lines in person, including the split across his face.
  if(n.id==='abyss_king'){
   r.root.visible=!kingPerformer(g.boss);
   if(!r.root.visible)h=g.boss.h*1.54
  }
  const tour=window.BFHubTour?.focusId===n.id?window.BFHubTour.camera():null;
  const focus=active&&canonical(active.n.id)===canonical(n.id);
  const scenePartner=focus&&window.BFAerth?.partner;
  const viewer=tour||(focus?active.a.player():g.p);
  const audience=active&&!focus&&!chess&&!n.walking&&active.n&&Math.hypot(active.n.x-x,active.n.z-z)<305;
  const face=audience?Math.atan2(active.n.x-x,active.n.z-z):Math.atan2((viewer?.x??x)-x,(viewer?.z??z+1)-z);
  const delta=r.visualAt==null?.016:Math.min(.1,Math.max(0,(now-r.visualAt)/1000));
  // Small errands stay inside the interaction footprint. Story blocking and chess always take priority.
  let chat=0,alarm=0,lookAt=null;
  const perform=!chess&&!tour&&!focus&&!active&&!reduced&&!n.walking&&window.__BF3?.mode==='play'&&!['abyss_king','sunspire_orb','shade','arenamaster'].includes(n.id);
  const dist=Math.hypot(g.p.x-n.x,g.p.z-n.z),pace=(g.time||0)+n.id.length*1.82;
  const danger=perform&&(g.enemies||[]).find(e=>e.active&&!e.dead&&e.hp>0&&Math.hypot(e.x-x,e.z-z)<245);
  const assist=g._assist?.from?.id===n.id&&perform?g._assist:null;
  const throwing=assist&&!reduced?Math.max(0,1-Math.abs(g.time-assist.at-.32)/.32):0;
  if(throwing)lookAt=assist.target;
  else if(danger){alarm=1;lookAt=danger}
  else if(perform&&dist>112){
   const other=entries.find(q=>q!==n&&q.id!==n.id&&Math.hypot(q.x-x,q.z-z)<305&&!q.hidden);
   if(other&&g.time%16<4){lookAt=other;chat=Math.max(0,Math.sin((g.time%16)*Math.PI/4))}
  }
  const errands=perform&&!n.task&&!danger&&!lookAt&&dist>108&&!['anvil','smith','keeper'].includes(n.id);
  const progress=Math.min(1,Math.max(0,(Math.sin(pace*.64)-.17)*2.1));
  const goal=errands?progress*Math.min(1,(dist-108)/60)*(n.id==='mara'?21:15):0;
  const step=delta*25;
  r.errand=!perform?0:(r.errand||0)+Math.max(-step,Math.min(step,goal-(r.errand||0)));
  x-=r.errand;z+=r.errand*.24;
  const walking=Math.abs(x-(r.lastX??x))>.09&&perform;
  const facing=lookAt?Math.atan2(lookAt.x-x,lookAt.z-z):walking?Math.atan2(x-r.lastX,z-r.lastZ):face;
  let turn=facing-r.root.rotation.y;
  const yaw=r.root.rotation.y+Math.atan2(Math.sin(turn),Math.cos(turn))*Math.min(1,delta*6);
  const moving=chess?!!chess.walking:n.haul?false:n.march||!!(n.walking||r.lastX!=null&&Math.hypot(r.lastX-x,r.lastZ-z)>.05)&&window.__BF3?.mode==='play';
  r.visualAt=now;r.lastX=x;r.lastZ=z;
  r.root.scale.setScalar(h/r.nativeH);
  r.root.position.set(chess?.x??x,n.id==='abyss_king'?(g.boss?.y??0):(chess?.y??n.y??0),chess?.z??z);
  r.root.rotation.y=chess?.yaw??(tour||focus?face:n._yaw??(perform?yaw:face));
  if(scenePartner&&scenePartner.nx!=null){
   r.root.position.x=scenePartner.nx;r.root.position.z=scenePartner.nz;
   r.root.rotation.y=scenePartner.nYaw;
  }
  const voice=window.BFPerformance?.sample(n.id);
  const working=g.hubArt?.city&&!g._visit&&perform&&!danger&&dist>57;
  const work=!working?0:n.id==='anvil'?window.BFHomecoming.hammer(g.time):n.id==='quartermaster'? .5+.5*Math.sin(g.time*3):0;
  if(working&&n.id==='anvil')r.root.rotation.y=2.36;
  // Let the speaker finish listening before they gesture. Keep the
  // gesture clock tied to this line even while gameplay is paused.
  let gesture=scenePartner?.gesture,beat=scenePartner?.beat||0;
  if((g.peaks||g.iceCaves)&&focus&&!scenePartner?.gesture&&!reduced&&!active.heroVoice&&!active.routeStopped){
   const line=active.lineId;
   const age=(now-active.routeAt)/1000;
   if(line==='ff.heath.first'||line==='ic.ellis.first'||line==='ic.ellis.guilt')gesture='heart';
   if(line==='ic.ellis.wait')gesture=g.storyState.flags['ic.notes']?'offer':'guide';
   if(line==='ic.ellis.water'||line==='ic.ellis.lead'||line==='ic.hugo.wait'||line==='ic.hugo.remind')gesture='guide';
   if(line==='ic.hugo.first')gesture='fear';
   if(line==='ic.hugo.thanks')gesture='offer';
   if(line==='ff.nell.soup')gesture='offer';
   if(line==='ff.nell.trail'||line==='ff.nell.lift'||line==='ff.heath.prepare')gesture='guide';
   if(gesture&&age>0&&age<1.6)beat=Math.sin(Math.PI*age/1.6);
  }
  r.tick(delta,{work,haul:n.haul,sceneBeat:beat,action:gesture,meal:n.task==='meal',throwing,moving:!!scenePartner?.walk||moving,mend:scenePartner?.reach||(n.task==='build'?.6:0),send:scenePartner?.go&&!scenePartner.walk?1:0,chat,alarm,focus:!!focus,voice,expression:focus&&window.BFPerformance?.expression(active.lineId),reduce:reduced});
  if(chess){r.root.updateMatrixWorld(true);window.__poseChessNpc?.(chess,r.root,r.chessAnim);}
  r.labelWorld=g;r.labelAnchor={x:r.root.position.x,y:r.root.position.y+h*(r.profile.hat==='crown'?1.16:1.04),z:r.root.position.z};
  r.height=h;visible.add(key);
 }
 const map=fn=>Object.fromEntries([...records].map(([id,r])=>[id,fn(r)]));
 window.__npcArtStats={actors:records.size,pending:0,ids:[...visible],walkClips:map(r=>r.profile.id==='sunspire_orb'?null:'Walk'),
  costumes:map(r=>({name:r.profile.name,detail:r.profile.detail,...r.detail.stats})),faces:map(r=>r.face.state)};
}
window.__npc3dDrawn=id=>currentWorld===window.__BF3?.G&&currentScene===npcSceneKey(currentWorld)&&visible.has(id==='smith'?'anvil':id);
window.__npcTalkHeight=id=>window.__npc3dDrawn(canonical(id))?records.get(canonical(id))?.height:null;
window.__npc3dAnchor=id=>{const r=records.get(id==='smith'?'anvil':id);return r&&r.labelWorld===window.__BF3?.G&&visible.has(id==='smith'?'anvil':id)?r.labelAnchor:null;};
