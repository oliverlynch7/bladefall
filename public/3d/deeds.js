// Earned per save. Gear identities and the campaign checkpoint stay in their own systems.
(function(root){
'use strict';
const quests={
 warrior:['Iron Resolve','#e7aa55','close','Strike from close range',15,'crush'],
 paladin:['Dawn Oath','#ffd689','kill','Defeat foes',8,'holy'],
 berserker:['Blood Rush','#ff8554','close','Strike from close range',18,'crush'],
 reaper:['Last Harvest','#c998ff','kill','Defeat foes',9,'shadow'],
 ninja:['Silent Step','#a6bdea','dodge','Perfectly dodge an attack',2,'shadow'],
 bladedancer:['Silver Refrain','#80e4cf','close','Strike from close range',14,'cut'],
 monk:['Still Water','#66ebde','close','Strike from close range',12,'holy'],
 pirate:['Powder Trail','#ffc78a','far','Hit from a distance',10,'fire'],
 ranger:['Hawk’s Eye','#9fe996','far','Hit from a distance',12,'pierce'],
 beastmaster:['Pack Bond','#c8ed87','kill','Defeat foes',7,'holy'],
 skylancer:['Falling Star','#8de1fc','close','Strike from close range',12,'lightning'],
 mage:['Prism Heart','#8ad6ff','far','Hit from a distance',12,'ice'],
 necromancer:['Soul Lantern','#95f8be','kill','Defeat foes',8,'corrupt'],
 warlock:['Eclipse','#da8efd','hit','Land hits',22,'shadow'],
 stormcaller:['Thunderhead','#8bb6ff','hit','Land hits',19,'lightning'],
 pyromancer:['Wildfire','#ff9758','hit','Land hits',19,'fire'],
 chronomancer:['Borrowed Time','#f2dd82','dodge','Perfectly dodge an attack',2,'arcane']
};
const trophies=[
 ['outskirts','The Brute','Splintered shoulder plate','#ebb747'],
 ['hollow','Hollow Marksman','Broken longbow','#81cbb3'],
 ['keep','Fallen Knight','Notched blade','#c89aff'],
 ['frost','Frost Officers','Three winter spears','#98dfff'],
 ['ember','Ember Colossus','Cooled furnace heart','#ff8952'],
 ['abyss','Chained Sea Hydra','Shattered restraint','#65ddc3'],
 ['palace','Marble Colossus','Shard of the sun screen','#ffe28b'],
 ['castle','Abyss King','Fragment of the crown','#bca6ff']
];
const clamp=(n,m)=>Math.min(m,Math.max(0,Number.isFinite(n)?Math.floor(n):0));
function read(raw){
 const species=Object.fromEntries(Object.entries(raw?.species||{}).filter(([id,n])=>/^[a-z][a-z0-9_-]{0,40}$/.test(id)&&Number.isInteger(n)&&n>0).slice(0,140).map(([id,n])=>[id,clamp(n,99999)]));
 const data={species,siegeWon:raw?.siegeWon===true,barrelClaims:clamp(raw?.barrelClaims,65535),returnWatches:clamp(raw?.returnWatches,65535),sealed:clamp(raw?.sealed,255),fracture:clamp(raw?.fracture,8),tide:clamp(raw?.tide,31),march:clamp(raw?.march,255),legends:root.BFLegends?.read(raw?.legends),returned:['bethBrother','walter','ellis','roadbaker'].filter(id=>Array.isArray(raw?.returned)&&raw.returned.includes(id)),traces:[...new Set(Array.isArray(raw?.traces)?raw.traces.filter(n=>Number.isInteger(n)&&n>=0&&n<32):[])],road:root.BFRoad?.read(raw?.road),refuge:root.BFRefuge?.read(raw?.refuge),attire:root.BFAttire?.read(raw?.attire),paths:{},relics:[],secrets:Array.from(new Set(Array.isArray(raw?.secrets)?raw.secrets.filter(i=>Number.isInteger(i)&&i>=0&&i<8):[])),golden:clamp(raw?.golden,9999)};
 for(const [id,q] of Object.entries(quests)){
  const s=raw?.paths?.[id];
  if(s)data.paths[id]={first:clamp(s.first,q[4]),second:clamp(s.second,3),cleared:!!s.cleared};
 }
 if(Array.isArray(raw?.relics))data.relics=raw.relics.filter(v=>typeof v==='string'&&v.length<96).slice(0,60);
 return data;
}
const eligible=g=>g&&!g.trial&&!g.side&&!g.arena&&!g.bonusActive&&!g.delve&&!g.hub&&!g.sparringRoom&&!g.bossRush&&!g.endless;
function progress(meta){
 const data=meta.fieldBook||(meta.fieldBook=read()),id=meta.classId;
 if(!Object.hasOwn(quests,id))return;
 return data.paths[id]||(data.paths[id]={first:0,second:0,cleared:false});
}
function earn(g,meta,what,save){
 if(!eligible(g))return;
 const s=progress(meta),q=quests[meta.classId];
 if(!s||s.cleared)return;
 let text;
 if(s.first<q[4]){
  if(what!==q[2])return;
  if(++s.first===q[4])text=root.BFArts?root.BFArts.paths[meta.classId][0]+' three times.':'Next, defeat three foes.';
 }else if(s.second<3){
  if(what!==(root.BFArts?'signature':'kill'))return;
  if(++s.second===3)text='Now finish a regional boss encounter.';
 }else if(what==='clear'){
  s.cleared=true;text=q[0]+' mastered.';
 }
 if(text){root.BFAerth?.award(g,s.cleared?'Class legend earned':'Class quest',q[0],text,q[1],.28);save?.()}
}
function onHit(g,m,e,save){
 const p=g.p;
 earn(g,m,'hit',save);
 earn(g,m,Math.hypot(p.x-e.x,p.z-e.z)<=165?'close':'far',save);
}
function record(g,m,o){
 if(eligible(g))root.BFAttire?.collect(m,o);
 if(!eligible(g)||!['legendary','mythic'].includes(o?.rarity)||!o.name)return;
 const book=m.fieldBook||(m.fieldBook=read());
 if(!book.relics.includes(o.name)&&book.relics.length<60)book.relics.push(String(o.name).slice(0,95));
}
function mark(g,e){
 if(e._picked||!Number.isInteger(e.mid)||e.boss||e.elite||e.dummy||e.bot||e.practice||e.hydraChain||e.prisonFoe||e.immobile||e.homeRaid||e.orchardHandler||e.kind==='goblin'||e.type==='mimic')return;
 e._picked=true;
 const hash=Math.imul((e.mid*37+g.zone*141+g.area*213+(Number(g.runSeed)||0))|0,2654435761)>>>0;
 if(hash%19===7)e._gilded=true;
}
function kill(g,m,e,save){
 if(!e.boss&&!e.dummy&&!e.practice&&!e.hydraChain)earn(g,m,'kill',save);
 if(e._gilded){
  const b=m.fieldBook||(m.fieldBook=read());
  b.golden++;
  if(!m.cosmetics?.['trail:sunmote']){
   m.cosmetics={...m.cosmetics,'trail:sunmote':1};
   root.BFAerth?.award(g,'Rare trophy','Sunmote Trail','Available from the Keeper.','#ffc767',.32);
  }
  save();
 }
}
// Grant effects on confirmed contact only. The tentative multiplier is applied before
// the campaign defense rule so a relic cannot damage a closed ward or skip a phase.
function prepare(g,m,e){
 const p=g.p,w=p.weapon,q=quests[m.classId],earned=m.fieldBook?.paths?.[m.classId]?.cleared;
 const legendary=['legendary','mythic'].includes(w?.rarity);
 if(!q||root.BFArts&&!legendary||(!legendary&&!earned)||!eligible(g)||e.dummy||e.practice||e._peer||e.bot||!w)return;
 if(g._rhythm?.w!==w||g._rhythm?.id!==m.classId)g._rhythm={w,id:m.classId,n:0,at:-5};
 const beat=g._rhythm;
 if(g.time-beat.at<.145)return;
 const ready=beat.n===3;
 return {beat,ready,legendary,earned,bonus:ready?(earned&&legendary?1.19:legendary?1.14:1.22):1};
}
function confirm(g,m,e,proc,api){
 if(!proc)return;
 const {beat,ready,legendary}=proc;
 beat.n=(beat.n+1)%4;beat.at=g.time;
 if(!ready)return;
 const [name,color,,,,el]=quests[m.classId],p=g.p;
 const type=p.weapon?.sch==='mag'?'magic':p.weapon?.cls;
 g._flare={el,until:g.time+.42,at:g.time,x:e.x,y:(e.y||0)+(e.h||42)*.57,z:e.z,color,kind:type};
 if(legendary){
  if(type==='melee')p.hp=Math.min(api.cap,p.hp+Math.max(1,Math.round(api.cap*.018)));
  else if(type==='ranged')p.atkCd=Math.max(0,(p.atkCd||0)-.14);
  else api.mana(p,5,false);
 }
 api.text(e.x,(e.y||0)+(e.h||42)+29,e.z,proc.earned?name:legendary?'LEGENDARY':'',color,true);
}
root.BFDeeds={read,quests,trophies,earn,onHit,kill,mark,prepare,confirm,record};
if(typeof module!=='undefined')module.exports=root.BFDeeds;
})(globalThis);
