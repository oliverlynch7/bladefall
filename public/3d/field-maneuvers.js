/* Short, interruptible maneuvers between attacks. The host uses the same
   floor/collision motor as pursuit. Never move a wind-up or replace a hit. */
(function(root){
'use strict';
const plays={
 // The first raider and the boars' bespoke stalk retain their own introductions.
 'village-lane':'advance','millrace':'hold','granary-road':'hook',
 'forest-search':'ambush','signal-ground':'cross','rescue-clearing':'hunt',
 'cliff-hunt':'hunt','freight-landing':'wedge',
 'south-cage':'hold','north-cage':'hook','hidden-cage':'ambush',
 'arrow-gallery':'cross',workshop:'advance','key-post':'hold','bell-yard':'wedge',
 'cell-block':'hook','upper-landing':'hold','drain-branch':'ambush','lower-works':'wedge',
 'lower-snow':'hunt','lift-house':'relay','summit-approach':'cross',
 'cave-entry':'skate','scholar-cage':'hook',waterworks:'skate',
 'worker-gate':'wedge','west-handles':'cross','weapon-line':'relay','furnace-door':'advance',
 'worker-floor':'hold','east-gallery':'cross',office:'relay',
 'rudder-wreck':'ebb','sail-wreck':'hook','memorial-shore':'ebb',
 'first-climb':'cross','storm-climb':'ebb','upper-approach':'ambush',
 'west-court':'mirror','east-court':'mirror','garden-patrol':'wedge','palace-entry':'cross',
 'records-wing':'cross','orders-hall':'mirror','display-hall':'relay','scholar-exit':'ambush',
 'supply-post':'wedge','western-approach':'relay',storehouse:'hold','inner-approach':'advance',
 'first-landing':'hold','lower-bars':'cross',cells:'hook','middle-landing':'mirror',
 'upper-east':'ebb','upper-bars':'relay',summit:'wedge'
};
const sides={
 thornwood:['hunt','ambush'],sunkenwash:['hook','cross'],oubliette:['relay','hold'],
 glaciervault:['skate','hunt'],magmacore:['wedge','advance'],
 reapersgate:['ebb','ambush'],reliquary:['mirror','hold']
};
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const alive=q=>q&&q.hp>0&&!q.dead&&!q.downed;
const squads=new WeakMap();
function squad(g,key){
 let all=squads.get(g.enemies);
 if(!all){all=new Map();squads.set(g.enemies,all)}
 if(!all.has(key)){
  const members=g.enemies.filter(e=>(e.fieldPair||e.encounter)===key);
  all.set(key,{members,first:g.time,cycle:0});
 }
 return all.get(key);
}
// Return forward speed, lateral speed and an optional instruction to hold the
// original heading. Free intervals leave every attack and cooldown to normal AI.
function beat(play,t,back,ranged,side,range,partner){
 switch(play){
 case 'advance':if(t<.8&&!ranged&&range>220)return [.86,0];break;
 case 'hunt':
  if(t<1.06)return [.32,side*.96];
  if(t<1.68&&!ranged)return [1.29,-side*.22,true];break;
 case 'ambush':
  if(t<1.28&&back&&partner)return [.16,side*.93];
  if(t<2.1&&t>=1.28&&back)return [1.22,0];break;
 case 'wedge':
  if(t<1.32)return ranged?[.14,-side*.53]:[back?.79:1.08,back?side*.64:0];break;
 case 'hook':
  if(t<1.45&&back&&partner)return [.52,side*.94];
  if(t>=1.45&&t<2.2&&back&&!ranged)return [1.17,-side*.44];break;
 case 'hold':
  if(t<1.15&&partner&&ranged&&range<340)return [-.47,side*.67];
  if(t<.94&&!ranged&&range>235)return [1.12,0];break;
 case 'cross':
  if(t<1.25)return [ranged?0:.64,side*.89];
  if(t>2.6&&t<3.35&&ranged)return [0,-side*.84];break;
 case 'relay':
  if(!partner)break;
  if(t<.93)return back?[.04,side*.64]:[1.16,0];
  if(t<1.86)return back?[1.09,0]:[-.46,side*.66];break;
 case 'skate':if(t<1.52)return [1.04,side*.52,true];break;
 case 'ebb':
  if(t<.95&&range<355)return [-.81,side*.35];
  if(t>=.95&&t<2.17)return [1.19,-side*.23,true];break;
 case 'mirror':
  if(t<1.14&&partner)return [.49,side*.88];
  if(t>=1.14&&t<2.15&&partner)return [.8,-side*.72];break;
 }
}
function plan(g,e,p,clear,floor){
 const key=e.fieldPair||e.encounter;
 if(!key||!p||!alive(e)||!e.active||!alive(p)||e.boss||(e.ceKind&&e.ceState!=='hunt')||e.prisonFoe||
    e.immobile||e.fly||e.encReturning||e.guardPlanted||e.stunT>0||e.tauntT>0||e.petTauntT>0||
    e.shotReleaseT>0||e.meleeActive>0||e.meleeW>0||e.shotW>0||e.windT>0||e.chargeT>0||
    p.escortIndex!=null||root.BFCampaignElites?.dangerous(e)||e._command?.kind==='aid')return false;
 const play=e.fieldPair?sides[g.rooms421?.kind]?.[e.fieldBeat]:plays[key];
 const d=distance(e,p);
 if(!play||d<115||d>535||Math.abs(e.y-p.y)>55)return false;
 const team=squad(g,key);
 // One opening, one regroup when the line is wounded. No periodic orbit loop.
 if(!team.cycle&&g.time-team.first>4&&team.members.some(q=>q.hp<q.maxHp*.52)){
  team.first=g.time;team.cycle=1;
 }
 const t=g.time-team.first;
 if(t>3.35)return false;
 const ranged=e.ranged||e.encJob==='caster'||e.kind==='caster';
 const back=e.encJob==='runner'||team.members.indexOf(e)%2===1;
 const side=(back?1:-1)*(team.cycle?-1:1)*(key==='east-court'?-1:1);
 const partner=team.members.some(q=>q!==e&&alive(q)&&q.active&&Math.abs(q.y-e.y)<55&&distance(q,e)<485);
 const v=beat(play,t,back,ranged,side,d,partner);
 if(!v||!clear(e,p))return false;
 const u=(p.x-e.x)/d,w=(p.z-e.z)/d;
 let dx=u*v[0]+w*v[1],dz=w*v[0]-u*v[1];
 if(v[2]){
  if(e._fieldLock?.start!==team.first)e._fieldLock={start:team.first,dx,dz};
  ({dx,dz}=e._fieldLock);
 }
 const pace=Math.hypot(dx,dz);dx/=pace;dz/=pace;
 const x=e.x+dx*55,z=e.z+dz*55,y=floor(x,z,e.r||12,e.y+24);
 if(!Number.isFinite(y)||Math.abs(y-e.y)>24||!clear(e,{x,z,y}))return false;
 e.combatOrder=play;
 return {dx,dz,pace,goal:{x:e.x+dx*370,z:e.z+dz*370,y:e.y,hp:1}};
}
function order(g,e,p,dt,speed,move,clear,floor){
 if(e.ceKind||!(speed>0))return false;
 const action=plan(g,e,p,clear,floor);
 if(!action)return false;
 const {dx,dz,pace}=action,oldX=e.x,oldZ=e.z;
 move(e,dx,dz,speed*pace,dt,90);
 if(oldX===e.x&&oldZ===e.z)return false;
 return true;
}
const api={plays,sides,beat,plan,order};root.BFFieldManeuvers=api;
if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);
