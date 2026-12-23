// Only the host combines confirmed attacks. Clients receive a short event history
// on the normal scene snapshot and cannot prescribe a bonus, kill or reward.
(function(root){
'use strict';
const kinds={mage:'arc',stormcaller:'arc',pyromancer:'arc',warlock:'shade',reaper:'shade',necromancer:'shade',ninja:'shade',ranger:'shot',pirate:'shot',beastmaster:'shot',paladin:'ward',monk:'ward',chronomancer:'ward',warrior:'edge',bladedancer:'edge',berserker:'edge',skylancer:'edge'};
const effects={
 tempest:['Thunderhead','#a6daff',1.21],veil:['Nightfall','#d5afff',1.18],light:['Sanctuary','#ffda96',1.12],
 pin:['Crossfire','#7bedd5',1.16],edge:['Twin blades','#ffb788',1.18],breach:['Pincer strike','#ffe37e',1.28]
};
const marks=new WeakMap();
function valid(p,g){
 return !!p&&p.hp>0&&!p.dead&&!p.downed&&!p.spectating&&(p.last??0)<1.3&&(p===g.p||p.area===g.area&&p.zone===g.zone)&&Number.isFinite(p.x)&&Number.isFinite(p.z)
}
function route(g,e,src,party,id,cid,skill){
 if(!party.host_()||party.pvp||!e.active||e.dead||e.dummy||e.bot||e.practice||!Object.hasOwn(kinds,cid)||!id||!Number.isInteger(e.mid))return;
 const p=id===party.myId?g.p:party.peers[id];
 if(!valid(p,g)||p!==g.p&&(p.cid!==cid||p.id!==id)||Math.hypot(p.x-e.x,p.z-e.z)>1250||Math.abs(p.y-e.y)>400)return;
 const a=marks.get(e),now=g.time,prior=a&&(a.id===party.myId?g.p:party.peers[a.id]);
 let k;
 if(a&&a.id!==id&&a.world===g.enemies&&now-a.at>=0&&now-a.at<2.25&&(a.skill||skill)&&valid(prior,g)&&(prior===g.p||prior.id===a.id&&prior.cid===a.cid)&&now>=(e._linkUntil||0)){
  const X=p.x-e.x,Z=p.z-e.z,x=prior.x-e.x,z=prior.z-e.z;
  const flank=(x*X+z*Z)/Math.max(1,Math.hypot(x,z)*Math.hypot(X,Z))<-.2;
  const pair=[kinds[cid],kinds[a.cid]];
  if(e.boss||e.frostOfficer||e.hydraChain){if(flank)k='breach'}
  else k=pair.includes('ward')?'light':pair.includes('arc')?'tempest':pair.includes('shade')?'veil':pair.includes('shot')?'pin':'edge';
 }
 return {id,cid,at:now,skill,world:g.enemies,prior:a?.id,k,scale:k?effects[k][2]:1};
}
function commit(g,e,r){
 if(!r)return;
 const prev=marks.get(e);
 if(!r.k||prev?.id!==r.prior){
  if(!prev||r.skill||r.at-prev.at>2.25||!prev.skill)marks.set(e,r);
  return;
 }
 marks.delete(e);e._linkUntil=g.time+2.4;
 if(!e.boss&&!e.frostOfficer&&!e.hydraChain&&e.hp>0){
  if(r.k==='pin'||r.k==='tempest')e.slowT=Math.max(e.slowT||0,r.k==='pin'?2.1:1);
  if(r.k==='veil')e.exposed=Math.max(.95,e.exposed||0);
 }
 const event={n:g._duetSerial=(g._duetSerial||0)+1,t:g.time,a:r.prior,b:r.id,k:r.k,x:e.x,z:e.z,y:e.y+e.h*.55,finish:e.hp<=0};
 const list=g._links||(g._links=[]);list.push(event);if(list.length>8)list.shift();return event;
}
function snapshot(g){
 const w=g._wild;
 return {t:g.time,events:(g._links||[]).filter(x=>g.time>=x.t&&g.time-x.t<1.35),plates:w?.place?.kind==='pair'?[0,1].map(i=>Math.max(0,(w.flags[i]||0)-g.time)):null,
 done:!!w?.done,broken:g._brittle?.map((o,i)=>o.broken?i:-1).filter(i=>i>=0)};
}
function consume(g,ev,party,api){
 if(!ev||!Number.isSafeInteger(ev.n)||ev.n<=(g._seenDuet||0)||!Object.hasOwn(effects,ev.k)||![ev.x,ev.y,ev.z].every(x=>Number.isFinite(x)&&Math.abs(x)<1e5))return;
 g._seenDuet=ev.n;
 const [name,color]=effects[ev.k];
 g._duet={...ev,t:g.time,color,name};
 if(ev.a===party.myId||ev.b===party.myId){
  if(ev.k==='light'&&valid(g.p,g))api.heal(.04);
  if(ev.k==='edge'&&valid(g.p,g))api.mana(5);
  api.progress();
 }
 api.feedback(ev,name,color);
}
function receive(g,msg,party,api){
 if(!msg||!Number.isFinite(msg.t)||!party.guest()||party.pvp)return;
 for(const ev of (msg.events||[]).slice(-8))consume(g,ev,party,api);
 const w=g._wild;
 if(w){
  w.offset=msg.t-g.time;
  if(w.place?.kind==='pair'&&Array.isArray(msg.plates)){w.done=!!msg.done;w.flags=msg.plates.slice(0,2).map(v=>g.time+Math.min(3.2,Math.max(0,+v||0)))}
 }
 for(const i of (msg.broken||[]).slice(0,20)){
  const q=Number.isInteger(i)&&g._brittle?.[i];if(q&&!q.broken){q.broken=true;q.at=g.time;root.BFAerth?.wreck(g,q,'#c09970')}
 }
}
root.BFDuet={route,commit,consume,receive,snapshot,kinds,effects};
if(typeof module!=='undefined')module.exports=root.BFDuet;
})(globalThis);