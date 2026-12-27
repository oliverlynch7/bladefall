// Signatures use confirmed combat events. No combat timers or object references enter a save.
(function(root){
'use strict';
const paths={
 mage:['Mix two elements','Hit the same enemy with different elements within 5s. Alternate basic attacks and spells. Ice slows, fire splashes and lightning chains.','Widen the reaction and restore 6 mana.'],
 reaper:['Spend a soul','Fallen foes leave souls. Reap or charge a scythe throw to spend up to three on a stronger hit that heals you.','Spend souls for a brief shield as well.'],
 ranger:['Land a perfect draw','Release a longbow when the gold glint flashes. With auto-attack or another weapon, hit just after dodging. A precise hit deals extra damage.','Precision also shortens your dodge recovery.'],
 warrior:['Land a riposte','Dodge an incoming blow, then counter within two seconds for a crushing hit.','The counter shields you.'],
 paladin:['Invoke sanctuary','Follow a successful skill with a close strike to restore health.','Gain a ward and mend a nearby pet.'],
 berserker:['Unleash fury','Land three rapid hits below 80% life, or five at full strength. The last one restores health.','Extend fury through longer pauses.'],
 ninja:['Chain a shadow strike','Switch victims within 1.6s or slip past a blow and strike again to gain a shadow hit.','Each chain also hastens your next dodge.'],
 bladedancer:['Complete a dance','Cut, dodge, then cut again within three seconds to send a silver arc through nearby foes.','The arc reaches farther and restores mana.'],
 monk:['Finish a three-beat flurry','Land three hits in rhythm, each 0.2 to 1 second apart. The last strike restores mana.','The flurry also recovers your first skill.'],
 pirate:['Follow a shot up close','Shoot from a distance then close in and hit within four seconds to fire scattered shot.','Each salvo readies your weapon sooner.'],
 beastmaster:['Strike with your companion','Attack just after your companion acts. Alternate hits shorten its recovery. A dodge can signal the pack too.','Your companion recovers health when you coordinate.'],
 skylancer:['Dive from above','Land an attack as you fall to launch a burst on impact.','Widen the burst and cushion your landing with a ward.'],
 necromancer:['Raise a fallen enemy','Land a skill or charged strike after a kill to raise its echo. Bowmen shoot, guards protect, beasts rush into combat.','Echoes fight for longer.'],
 warlock:['Collect a blood debt','After spending life on a skill, hit a foe within four seconds to drain health.','Your debt can be collected twice.'],
 stormcaller:['Chain lightning','Strike two enemies within 2s to arc back to nearby targets. Against a lone foe, alternate spells and basic attacks.','Chain to two extra targets.'],
 pyromancer:['Vent the furnace','Build heat with three hits and spend it with a spell or charged strike to erupt in flame.','The eruption refunds mana.'],
 chronomancer:['Turn back time','Dodge, then land a hit within 2s to anchor your position. Dodge again at the anchor’s glint within 7s to recall health, position and part of your last cooldown.','Restore more lost life and recover more cooldown.']
};
const relics={
 hammer:['Kilnheart','Five contacts heat the head. The next blow erupts in molten rock.','#ff7733'],
 bow:['Windglass','A precise shot splinters toward two nearby foes.','#9ff6e9'],
 spell:['Starwell','Alternate a spell with a basic hit to restore mana and loose a star.','#b3b5ff'],
 blade:['Oathsteel','A close hit after dodging grants a short ward and cleaves.','#ffd578'],
 shot:['Broadside','Every third distant hit scatters shrapnel.','#ffbd72']
};
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const golden=w=>w&&(w.lineage||['legendary','mythic'].includes(w.rarity))&&!w.ians&&!w.intrinsic;
const kind=w=>w?.relic&&Object.hasOwn(relics,w.relic)?w.relic:w?.art==='hammer'?'hammer':w?.art==='bow'?'bow':w?.sch==='mag'?'spell':w?.cls==='ranged'?'shot':'blade';
function set(p){const counts={};for(const a of Object.values(p.gear||{}))if(a?.type&&a.defense!=null)counts[a.type]=(counts[a.type]||0)+1;return Object.keys(counts).find(k=>counts[k]>=3)}
function detail(w,p){
 if(!w)return '';
 if(w.type&&w.defense!=null){
  const count=Object.values(p?.gear||{}).filter(a=>a?.type===w.type&&a.defense!=null).length;
  return 'Set '+count+'/3 · '+(sets[w.type]||'Signature restores mana.');
 }
 const id=kind(w);
 return golden(w)?relics[id][0]+'  ◆  '+relics[id][1]+'  ·  '+stage(w):'';
}
const sets={might:'Signature deals splash damage.',swift:'Signature hastens dodge.',mystic:'Signature restores 8 mana.',vigor:'Signature heals 3%.',sanguine:'Signature steals life.',keen:'Signature sharpens the next attack.',haste:'Signature speeds up your skills.',warding:'Signature adds a ward.'};
function stage(w){return (w.deeds||0)>=50?'Awakened':(w.deeds||0)>=15?'Kindled '+w.deeds+'/50':'Dormant '+(w.deeds||0)+'/15'}
const states=new WeakMap();
function state(g,m){
 let s=states.get(g);if(!s||s.owner!==g.p||s.id!==m.classId||s.enemies!==g.enemies||s.area!==g.area||s.zone!==g.zone){
  s={id:m.classId,area:g.area,zone:g.zone,enemies:g.enemies,owner:g.p,last:-10,dodge:-10,evade:-10,pet:-10,proc:-1,cast:-10,stacks:0,souls:0,heat:0,fx:[],next:-10};
  states.set(g,s);g._artState=s;
 }
 return s;
}
function ward(p,h){p.shieldHp=Math.max(p.shieldHp||0,h);p.shieldT=Math.max(2.8,p.shieldT||0)}
function haste(p,t){p.dodgeCdT=Math.max(0,(p.dodgeCdT||0)-t)}
function decide(g,m,e,el,shot){
 if(e._peer||e.dummy||e.practice||e.bot||e._iansSplash||g._artChild||!Object.hasOwn(paths,m.classId))return;
 const p=g.p,s=state(g,m),now=g.time,d=dist(e,p),id=s.id,spell=!!(g._desig||shot?.desig||shot?.precision),gap=now-s.last;
 if(s.next>now&&s.target===e)return;
 const known=!!m.fieldBook?.paths?.[id]?.cleared;
 const school=spell?(el&&el!==p.weapon?.el?el:(p.weapon?.el==='ice'?'fire':'ice')):(el||p.weapon?.el||'lightning');
 const switched=s.target&&s.target!==e,paired=gap<2&&(switched||spell!==s.spell);
 const quick=now-s.dodge<1.45,dodged=now-s.evade<2,near=d<=165;
 const perfect=shot?.precision||quick&&(m.autoAttack||p.weapon?.art!=='bow'||p.weapon?.arche==='shortbow');
 let trigger=false,scale=1;
 switch(id){
  case 'mage':trigger=s.target===e&&gap<5&&s.school!==school;break;
  case 'reaper':trigger=s.souls>0&&spell;scale+=trigger?.11*s.souls:0;break;
  case 'ranger':trigger=perfect;scale+=trigger?(e.staggerT>0||e.stunT>0||e.hp<e.maxHp*.35?.38:.22):0;break;
  case 'warrior':trigger=dodged;scale+=trigger?.33:0;break;
  case 'paladin':trigger=near&&now-s.cast<3.5;break;
  case 'ninja':trigger=switched&&gap<1.6||dodged;break;
  case 'berserker':trigger=gap<(known?2.8:1.6)&&s.stacks>=(p.hp<p.maxHp*.8?2:4);break;
  case 'monk':trigger=gap>=.2&&gap<=1&&s.stacks>=2;break;
  case 'bladedancer':trigger=s.dodge>=s.last&&s.last>=0&&gap<3;break;
  case 'pirate':trigger=near&&now-(s.shot??-10)<4;break;
  case 'beastmaster':trigger=quick||now-s.pet<2;break;
  case 'skylancer':trigger=!p.onGround&&p.vy<0;break;
  case 'necromancer':trigger=!!s.corpse&&spell&&now-s.corpse.t<10;break;
  case 'warlock':trigger=s.blood>0&&now-s.cast<4;break;
  case 'stormcaller':trigger=paired;break;
  case 'pyromancer':trigger=s.stacks>=3&&spell;break;
  case 'chronomancer':trigger=now-s.dodge<=2&&!s.anchor&&p.onGround&&!(p.dodgeTimer>0)&&now-(s.recall??-10)>7;break;
 }
 trigger=!!trigger&&now-s.proc>.37;
 if(trigger)scale+=known?.24:.11;
 const w=p.weapon,k=kind(w);
 const power=golden(w)&&now-(s.spark??-9)>.42&&(k==='hammer'?s.gear===w&&s.heat>=5:k==='bow'?perfect:k==='spell'?paired&&!switched:k==='blade'?quick&&near:!near&&s.gear===w&&s.heat>=2);
 return {s,trigger,scale:scale+(power?.16:0)+(s.edge?.25:0),spell,school,near,gap,known,k,power,now,w};
}
function fx(s,now,a,b,color,kind='arc'){
 if(s.fx.length>=18)s.fx.shift();
 s.fx.push({x:a.x,y:(a.y||0)+(a.h||48)*.57,z:a.z,X:b.x,Y:(b.y||0)+(b.h||48)*.57,Z:b.z,t:now,color,kind});
}
function celebrate(g,m,s,api,at,label){
 const q=root.BFDeeds.quests[s.id],col=q[1];
 root.BFDeeds.earn(g,m,'signature',api.save);
 api.text(at.x,(at.y||0)+(at.h||44)+22,at.z,label||q[0],col,true);
 fx(s,g.time,g.p,at,col,s.id);
 s.flash=g.time;s.color=col;
 const p=g.p;
 switch(set(p)){
  case 'warding':ward(p,.05*api.cap);break;
  case 'haste':if(p.skillCd)p.skillCd.forEach((cd,i)=>p.skillCd[i]=Math.max(0,cd-.3));break;
  case 'keen':s.edge=true;break;
  case 'might':api.splash(at,120,2,.16,col);break;
  case 'swift':haste(p,.45);break;
  case 'sanguine':case 'vigor':api.heal(.03);break;
  case undefined:break;
  default:api.mana(8);
 }
}
function land(g,m,e,r,api){
 if(!r)return;
 const {s,trigger,spell,school,near,gap,known,k,power,now,w}=r,p=g.p,id=s.id;
 s.edge=false;const same=gap<.14;
 if(golden(w)&&!same){
  w.deeds=Math.min(50,(w.deeds||0)+1);
  if([15,50].includes(w.deeds))api.text(p.x,p.y+80,p.z,stage(w),'#ffcb72',true);
  if(s.gear!==w){s.heat=0;s.gear=w}
  if(!power&&(k==='hammer'||k==='shot'&&!near))s.heat=Math.min(5,s.heat+1);
 }
 if(power){
  s.heat=0;s.spark=now;
  const [name,,c]=relics[k];api.text(e.x,e.y+e.h+34,e.z,name,c,true);
  if(k==='spell')api.mana(5);
  if(k==='blade')ward(p,api.cap*.06);
  fx(s,now,p,e,c,k);
  api.splash(e,k==='hammer'?175:215,k==='hammer'?5:2,(k==='hammer'?.45:.25)+(w.deeds>=50?.1:0),c);
 }
 if(!same){
  const chain=id==='monk'?gap>=.2&&gap<=1:gap<(known?2.8:1.6)||id==='pyromancer';
  s.stacks=chain?Math.min(5,s.stacks+1):1;
 }
 if(!near)s.shot=now;
 Object.assign(s,{last:now,next:now+.13,spell,school,target:e});
 if(!trigger)return;
 s.proc=now;s.stacks=0;s.evade=-10;
 let label;
 switch(id){
  case 'mage':
   label=school==='ice'?'Flash freeze':school==='fire'?'Steam burst':'Arc surge';
   if(school==='ice'&&!e.boss)e.slowT=Math.max(e.slowT||0,1.65);
   if(school!=='ice')api.splash(e,(school==='fire'?135:210)+(known?60:0),school==='fire'?4:2,.36,school==='fire'?'#ff944b':'#96ddff');
   if(known)api.mana(6);break;
  case 'reaper':api.heal(.025*s.souls);if(known)ward(p,api.cap*.035*s.souls);s.souls=0;break;
  case 'ranger':if(known)haste(p,.5);label='Perfect draw';break;
  case 'warrior':if(known)ward(p,api.cap*.08);break;
  case 'paladin':s.cast=-10;api.heal(.045);if(known){ward(p,.06*api.cap);api.mend?.()}break;
  case 'ninja':if(known)haste(p,.52);break;
  case 'berserker':api.heal(.05);break;
  case 'monk':api.mana(8);if(known&&p.skillCd)p.skillCd[0]=Math.max(0,p.skillCd[0]-.7);break;
  case 'bladedancer':s.dodge=-10;api.splash(e,known?185:125,4,.34,'#a2fbec');if(known)api.mana(5);break;
  case 'pirate':s.shot=-10;api.splash(e,142,3,.45,'#ffb965');if(known)p.atkCd=0;break;
  case 'beastmaster':s.pet=s.dodge=-10;if(g.pet){g.pet.atkT=g.pet.healT=.04;if(known)g.pet.hp=Math.min(g.pet.maxHp||1,(g.pet.hp||0)+5)}break;
  case 'skylancer':api.splash(e,known?188:130,4,.48,'#b4f7ff');if(known)ward(p,api.cap*.05);break;
  case 'necromancer':{
   const c=s.corpse;s.corpse=null;
   api.raise(c,known?12:8);if(c.guard)ward(p,api.cap*.08);break;
  }
  case 'warlock':s.blood--;api.heal(.045);break;
  case 'stormcaller':api.splash(e,260,known?4:2,.37,'#b59dff');break;
  case 'pyromancer':api.splash(e,175,6,.52,'#ff862d');if(known)api.mana(8);break;
  case 'chronomancer':s.anchor={x:p.x,y:p.y,z:p.z,hp:p.hp,t:now,cd:p.skillCd?.slice()};api.text(p.x,p.y+76,p.z,'Dodge to recall','#ffe398',true);return;
 }
 celebrate(g,m,s,api,e,label);
}
function signal(g,m,type,q,api){
 if(!g?.p||!paths[m.classId]||g._artChild)return;
 const s=state(g,m),t=g.time,p=g.p;
 if(type==='kill'){
  if(!q||q.dummy||q.practice||q.bot||q._peer||q.boss||q.hydraChain)return;
  if(s.id==='reaper'){s.souls=Math.min(3,s.souls+1);fx(s,t,q,p,'#d5a3ff','soul')}
  if(s.id==='necromancer')s.corpse={t,x:q.x,z:q.z,type:q.type,h:q.h,ranged:q.ranged||q.kind==='caster'||q.type==='archer',guard:q.role==='shielder'||q.briarRole==='guard'||q.campaignRole==='guard',rush:q.kind==='charger'||q.type==='dustjackal'};
 }else if(type==='cast'){s.cast=t;s.skill=q;s.blood=m.fieldBook?.paths?.warlock?.cleared?2:1}
 else if(type==='pet'||type==='evade')s[type]=t;
 else if(type==='dodge'){
  s.dodge=t;
  const a=s.anchor;if(!a||s.id!=='chronomancer'||t-a.t>7)return;
  if(!api.safe(a)){s.anchor=null;api.text(p.x,p.y+72,p.z,'Anchor obstructed','#f3c881',true);return}
  const known=m.fieldBook?.paths?.chronomancer?.cleared;
  fx(s,t,p,a,'#f8d280','recall');
  Object.assign(p,{x:a.x,y:a.y,z:a.z,vx:0,vy:0,vz:0,dodgeTimer:0,onGround:true,hp:Math.max(p.hp,Math.min(api.cap,a.hp,p.hp+api.cap*(known?.25:.15)))});
  if(p.skillCd&&s.skill!=null)p.skillCd[s.skill]=Math.max(0,p.skillCd[s.skill]-(known?3:1.5));
  s.anchor=null;s.recall=t;s.dodge=-10;celebrate(g,m,s,api,p);
 }
}
function tick(g,m){
 const s=state(g,m),t=g.time;
 if(s.anchor&&t-s.anchor.t>7)s.anchor=null;
 if(s.fx.length)s.fx=s.fx.filter(f=>t-f.t<.54);
 const p=g.p;s.glint=m.classId==='ranger'&&p.charging&&p.weapon?.art==='bow'&&precision(p.chargeAmt);
}
function precision(x){return x>=.78&&x<=.995}
root.BFArts={paths,detail,stage,kind,signal,tick,precision,decide,land,state,fx,relics};
if(typeof module!=='undefined')module.exports=root.BFArts;
})(globalThis);
