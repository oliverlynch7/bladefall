/* Bellbridge prestige is attached to a slot, so either skill remains viable.
   Descriptions and runtime effects share the same values. */
(function(root){
'use strict';
const haste=(pct,t)=>({haste:[pct,t]}),power=(pct,t)=>({power:[pct,t]}),speed=(pct,t)=>({speed:[pct,t]});
const book={
 warrior:[
  ['True Edge',{cd:12,aim:24}],['Follow Through',{...haste(21,4),trim:[0,2]}],
  ['Hold the Line',{ward:9,cd:10}],['Last Salvo',{...power(24,5),heal:6}]],
 ranger:[
  ['Hawk Eye',{cd:12,far:27}],['Wind Runner',{...speed(19,4),dodge:2}],
  ['Ambush',{...power(20,4),trim:[0,2]}],['Open Season',{...haste(27,6),mana:12}]],
 mage:[
  ['Refraction',{cd:14,mana:4}],['Afterimage',{ward:7,...speed(16,3)}],
  ['Deep Well',{mana:14,trim:[1,3]}],['Astral Crown',{...power(22,6),trim:[0,5]}]],
 healer:[
  ['Aftercare',{mend:6}],['Haven',{cd:16,mana:6}],
  ['First Light',{cd:14,trim:[0,2]}],['Vigil',{ward:10,others:3}]],
 pyromancer:[
  ['Kindling',{cd:10,...haste(16,3)}],['Heat Haze',{...speed(18,4),ward:6}],
  ['Flashpoint',{aim:26,mana:8}],['Wildfire',{...power(26,4),trim:[2,5]}]],
 reaper:[
  ['Red Harvest',{heal:3,aim:15}],['Ghost Walk',{...speed(20,4),trim:[0,2]}],
  ['Grave Chain',{ward:8,...haste(18,4)}],['Ferryman',{heal:8,others:2}]],
 paladin:[
  ['Dawnsteel',{aim:20,ward:4}],['Bastion',{heal:4,ward:6}],
  ['Pilgrim’s Rest',{mana:12,trim:[1,3]}],['High Noon',{...power(23,5),ward:10}]],
 necromancer:[
  ['Grave Dust',{cd:17,mana:5}],['Bone Tithe',{ward:7,trim:[0,2]}],
  ['Ossuary',{ward:9,heal:3}],['Midnight Court',{others:4,mana:10}]],
 ninja:[
  ['First Blood',{aim:25,cd:8}],['Silk Step',{dodge:3,...haste(18,3)}],
  ['Black Lotus',{...power(24,3),trim:[1,2]}],['Nightfall',{...speed(20,5),...haste(28,5)}]],
 berserker:[
  ['Blood Price',{heal:3,low:30}],['Stampede',{...haste(19,4),ward:6}],
  ['Finish the Fight',{low:35,trim:[0,3]}],['Undying',{heal:11,...power(18,5)}]],
 pirate:[
  ['Dead Reckoning',{far:25,mana:4}],['Sea Legs',{dodge:2,trim:[0,3]}],
  ['Black Powder',{...power(18,5),...speed(14,4)}],['Full Broadside',{others:3,...haste(21,5)}]],
 chronomancer:[
  ['Second Hand',{cd:18,trim:[1,1]}],['Borrowed Time',{dodge:2,trim:[2,3]}],
  ['Pendulum',{...haste(26,4),mana:8}],['Rewind',{others:6}]],
 monk:[
  ['Iron Palm',{aim:18,mana:4}],['Empty Hand',{ward:6,dodge:2}],
  ['Seven Winds',{...haste(20,4),trim:[0,2]}],['Clear Mind',{heal:7,mana:18,...power(15,5)}]],
 stormcaller:[
  ['Forked Sky',{far:22,cd:11}],['Tailwind',{...speed(17,4),trim:[0,2]}],
  ['Thunderhead',{ward:7,...power(17,4)}],['Supercell',{...haste(24,5),others:3}]],
 warlock:[
  ['Blood Ink',{heal:2,cd:15}],['Crimson Pact',{ward:6,mana:10}],
  ['Dark Passage',{heal:5,...speed(15,4)}],['Soul Furnace',{heal:6,...power(28,5)}]],
 skylancer:[
  ['Lift Off',{air:30,cd:10}],['Cloudbreak',{ward:8,air:25}],
  ['Jetstream',{...haste(17,4),trim:[0,3]}],['Skyfall',{...power(20,5),others:3}]],
 bladedancer:[
  ['Opening Measure',{ward:4,trim:[1,2]}],['Quickstep',{dodge:2,...haste(23,3)}],
  ['Mirror Dance',{...power(19,4),trim:[0,2]}],['Curtain Call',{ward:10,others:4}]],
 beastmaster:[
  ['Pack Rhythm',{...haste(19,3),mana:4}],['Watchdog',{ward:7,pack:10}],
  ['Wild Heart',{heal:5,pack:15}],['Call of the Wild',{...power(22,6),trim:[0,4]}]]
};
const valid=i=>Number.isInteger(i)&&i>=0&&i<4;
const rank=i=>2+i*2;
function marks(cs){
 const v=cs?.prestige;
 return Number.isInteger(v)&&v>0&&v<=15?v:0;
}
const has=(cs,i)=>valid(i)&&!!(marks(cs)&1<<i);
const active=(cs,i)=>has(cs,i)&&cs.rank>=rank(i);
const earned=cs=>marks(cs)?10:cs?.rank||1;
const count=cs=>[0,1,2,3].filter(i=>has(cs,i)).length;
function reset(cs,id,i,previous){
 if(!book[id]?.[i]||!valid(i)||cs?.rank!==10||previous!==marks(cs)||has(cs,i))return false;
 Object.assign(cs,{prestige:previous|1<<i,rank:1,xp:0,sub:null,ch:{},training:1,v2:1});
 return true;
}
function describe(id,i){
 const [name,a]=book[id][i],text=[];
 if(a.mend)text.push('Mend also protects each injured recipient from the next hit for 3s, up to '+a.mend+'% of their health');
 if(a.cd)text.push(a.cd+'% shorter cooldown');
 if(a.aim)text.push('aim directly at a foe for +'+a.aim+'% skill power');
 if(a.far)text.push('aim beyond 240 units for +'+a.far+'% skill power');
 if(a.air)text.push('cast airborne for '+a.air+'% shorter cooldown');
 if(a.low)text.push('below half health, cut the cooldown by '+a.low+'%');
 if(a.mana)text.push('restore '+a.mana+' mana');
 if(a.heal)text.push('heal '+a.heal+'% of max health');
 if(a.pack)text.push('heal your living pet for '+a.pack+'%');
 if(a.ward)text.push('gain a shield worth '+a.ward+'% of max health for 4s');
 if(a.trim)text.push('recharge skill '+(a.trim[0]+1)+' by '+a.trim[1]+'s');
 if(a.others)text.push('recharge every other skill by '+a.others+'s');
 if(a.dodge)text.push('recharge dodge by '+a.dodge+'s');
 for(const [stat,label] of [['power','power'],['speed','move speed'],['haste','attack speed']]){
  if(a[stat])text.push('+'+a[stat][0]+'% '+label+' for '+a[stat][1]+'s');
 }
 const d=text.join(' · ');return {name,detail:d.charAt(0).toUpperCase()+d.slice(1)};
}

// A timed bonus belongs to a single class in one encounter. Switching
// classes, loading a save or travelling never stores a buff in the hero.
const timers=new WeakMap();
function factor(p,g,id,stat){
 const t=timers.get(p);
 if(!t||t.g!==g||t.id!==id)return 1;
 const buff=t[stat];return buff&&buff.until>g.time?1+buff.pct*.01:1;
}
function prepare(g,id,cs,i,maxHP,target,yaw){
 if(!active(cs,i)||!book[id])return null;
 const p=g.p,[name,a]=book[id][i];
 let power=1,rate=1-(a.cd||0)/100;
 if(a.low&&p.hp<maxHP*.5)rate*=1-a.low*.01;
 if(a.air&&!p.onGround)rate*=1-a.air*.01;
 if(a.aim||a.far){
  const reach=a.far?670:['warrior','monk','reaper'].includes(id)?135:420;
  const e=target(reach);
  if(e&&!e.dead){
   const x=e.x-p.x,z=e.z-p.z,d=Math.hypot(x,z);
   if(a.far&&d>240)power+=a.far*.01;
   if(a.aim&&d>0&&(x*Math.sin(yaw)+z*Math.cos(yaw))>.952*d)power+=a.aim*.01;
  }
 }
 return {a,p,id,i,name,rate,power,maxHP};
}
function finish(g,cast,cd,mana){
 if(!cast||cast.p!==g.p)return cd;
 const {a,p,id,i,maxHP,rate}=cast;
 if(p.dead||p.downed||!(p.hp>0))return cd*rate;
 if(a.mana)mana(a.mana);
 if(a.heal)p.hp=Math.max(p.hp,Math.min(maxHP,p.hp+Math.round(a.heal*.01*maxHP)));
 const pet=g.pet;
 if(a.pack&&pet&&pet.hp>0&&!pet.dead)pet.hp=Math.min(pet.maxHp,pet.hp+Math.round(a.pack*.01*pet.maxHp));
 if(a.ward){
  p.shieldHp=Math.max(p.shieldHp||0,Math.round(maxHP*a.ward*.01));
  p.shieldT=Math.max(p.shieldT||0,4);
 }
 if(a.dodge)p.dodgeCdT=Math.max(0,(p.dodgeCdT||0)-a.dodge);
 for(let j=0;j<4;j++)if(i!==j&&p.skillCd[j]>0){
  const reduction=a.others||(a.trim?.[0]===j?a.trim[1]:0);
  p.skillCd[j]=Math.max(0,p.skillCd[j]-reduction);
 }
 if(a.power||a.haste||a.speed){
  let t=timers.get(p);
  if(!t||t.g!==g||t.id!==id){t={g,id};timers.set(p,t)}
  for(const stat of ['power','haste','speed'])if(a[stat]){
   const [pct,seconds]=a[stat];t[stat]={pct,until:g.time+seconds};
  }
 }
 return cd*rate;
}
const api={book,rank,marks,count,has,active,earned,reset,describe,prepare,finish,factor};
root.BFPrestige=api;
if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
