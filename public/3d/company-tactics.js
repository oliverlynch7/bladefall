/* Coordinated movement uses the ordinary nav motor and never replaces a committed attack. */
(function(root){
'use strict';
const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const ranged=e=>e.kind==='caster'||e.campaignRole==='caster'||e.briarRole==='hex'||e.ranged;
const shield=e=>e.role==='shielder'||e.campaignRole==='guard'||e.briarRole==='guard';
const assassin=e=>e.role==='flanker'||e.campaignRole==='runner'||e.briarRole==='runner';
const healthy=e=>e.active&&!e.dead&&e.hp>0&&!e.downed;
const mobile=e=>healthy(e)&&!(e.stunT>0)&&!e.encReturning&&!e.guardPlanted&&(!e.ceState||e.ceState==='hunt')&&!root.BFCampaignElites.dangerous(e);
const allowed=e=>healthy(e)&&!e.legendGuardian&&!e.boss&&!e.dummy&&!e.practice&&!e.bot&&!e.elite&&!e.immobile&&!e.prisonFoe&&!e.kingAdd&&!e.escort&&!e.encReturning&&!e.campaignElite&&!e.hydraChain&&!e.escortTarget&&['walk','caster','charger'].includes(e.kind);
function update(g,clear){
 if(g._companyAt>g.time&&g._companyScene===g.enemies)return;
 g._companyAt=g.time+.23;g._companyScene=g.enemies;
 const army=g.enemies.filter(allowed);
 const near=(e,a,n)=>e!==a&&gap(e,a)<n&&Math.abs(e.y-a.y)<54&&clear(e,a);
 for(const e of army){
  e._leader=false;e._command=null;e._bodyguard=null;
  if(!mobile(e))continue;
  const allies=army.filter(a=>near(e,a,405)).sort((a,b)=>gap(e,a)-gap(e,b));
  if(!allies.length)continue;
  const pick=allies.find(a=>a.role==='healer')||allies.find(shield);
  if(e.hp<.35*e.maxHp&&pick&&!e._soughtAid){
   e._soughtAid=true;e._callUntil=g.time+2.5;e._helper=pick.mid;
  }
  if(e._callUntil>g.time){
   const aid=allies.find(a=>a.mid===e._helper);
   if(aid){e._command={kind:'aid',x:aid.x,z:aid.z,until:g.time+.32};if(gap(e,aid)<83)e._callUntil=0;continue}
  }
  const troop=[e,...allies],captain=troop.length>=3?troop.filter(q=>shield(q)||ranged(q)).sort((a,b)=>a.mid-b.mid)[0]:null;
  if(captain===e)e._leader=true;
  if(shield(e)){
   const ally=allies.find(q=>ranged(q)||q._callUntil>g.time);
   if(ally)e._command={kind:'interpose',x:ally.x,z:ally.z,until:g.time+.32};
  }else if(ranged(e)){
   const guard=allies.find(a=>shield(a)&&mobile(a)&&gap(e,a)<170);
   if(guard)e._bodyguard=guard.mid;
  }else if(assassin(e)&&captain&&healthy(captain)){
   const phase=(g.time+captain.mid*.8)%5.7;
   if(phase<1.45||phase>4.82)e._command={kind:phase<1.45?'pincer':'break',side:e.mid%2?1:-1,until:g.time+.32};
  }
 }
}
function order(g,e,p,floor){
 const a=e._command;if(!a||a.until<g.time||!mobile(e)||p.escortIndex!=null)return;
 const range=gap(e,p);if(range<65&&a.kind!=='break'&&a.kind!=='aid'||range>550)return;
 let x=a.x,z=a.z;
 if(a.kind==='interpose'){
  const d=gap(a,p)||1;if(d<120||range<105)return;
  x+=(p.x-x)*90/d;z+=(p.z-z)*90/d;
 }else if(a.kind!=='aid'){
  const u=(p.x-e.x)/(range||1),v=(p.z-e.z)/(range||1),back=a.kind==='break';
  x=e.x+(back?-112:70)*u+v*a.side*109;z=e.z+(back?-112:70)*v-u*a.side*109;
 }
 const d=Math.hypot(x-e.x,z-e.z);if(d<32)return;
 const f=Math.min(1,55/d),y=floor(e.x+(x-e.x)*f,e.z+(z-e.z)*f,e.r||12,e.y+25);
 if(!Number.isFinite(y)||Math.abs(y-e.y)>26)return;
 return {kind:a.kind,goal:{x,z,y:e.y,hp:1}};
}
function guard(g,e,src){
 if(e._bodyguard==null||!healthy(e)||!src||!Number.isFinite(src.x)||!Number.isFinite(src.z))return;
 const a=g.enemies.find(q=>q.mid===e._bodyguard);
 if(!a||!mobile(a)||!shield(a)||Math.abs(a.y-e.y)>52||gap(a,e)>174)return;
 const d=gap(e,src)||1,ux=(src.x-e.x)/d,uz=(src.z-e.z)/d,x=a.x-e.x,z=a.z-e.z,along=x*ux+z*uz;
 if(along>16&&along<d-14&&Math.abs(x*uz-z*ux)<(a.r||15)+20&&Math.sin(a.yaw)*ux+Math.cos(a.yaw)*uz>.28)return a;
}
root.BFCompany={update,order,guard};
})(globalThis);