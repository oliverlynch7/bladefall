/* Springfall's support discipline. A cast belongs to one world and one
   caster. Each character owns their health, including in a party. */
(function(root){
'use strict';
const {min,max,round,cos,sin,hypot}=Math;
const active=(id,n,cd,role,d)=>({id,n,cd,role,d,fx:id});
const benefit=(id,n,role,d)=>({id,n,role,d,icon:icon(id)});
const skill=(slot,a,b)=>({kind:'skill',slot,a,b}),passive=(a,b)=>({kind:'passive',a,b});
const art={
 mend:'M12 4v16M4 12h16 M5 6l1-1M18 19l1-1',
 echo:'M8 5v12m-6-6h12m4 1v9m-4-4h8M15 3q6 1 6 6',
 shelter:'M12 2L3 6v5q1 7 9 11 8-4 9-11V6ZM12 7v9M8 11h8',
 cloak:'M3 8q5-1 9-6 4 5 9 6l-2 12-7-3-7 3ZM8 10h8m-4-3v7',
 radiant:'M13 2l-2 7 9 3-9 2 2 8-5-8-6-2 6-2ZM18 5l2-2m-2 16 2 2',
 line:'M3 20 20 3m-7 1 7-1-1 7M8 6l-5 5m15 5-5 5',
 sanctuary:'M3 20h18M5 17V9l7-6 7 6v8m-7-8v7m-3-4h6',
 march:'M6 22V3q3 3 7 1t8 1v10q-4-3-8-1t-7-1m7-6v5m-2-3h4',
 seed:'M12 21V7m0 8C6 15 3 11 3 5c6 0 9 4 9 10Zm0-3q0-9 9-9-1 9-9 9Z',
 well:'M12 2C9 7 4 10 4 14a8 8 0 1 0 16 0c0-4-5-7-8-12Zm0 8v8m-4-4h8'
};
function icon(id){
 const key=id.replace(/^hl_/,''),path=art[key]||art[({innate:'well',cap:'march',grace:'seed',spring:'well',resolve:'shelter',alms:'echo',beacon:'radiant',path:'line',linger:'sanctuary',vigil:'cloak'})[key]]||art.mend;
 return '<svg viewBox="0 0 24 24" width="30" height="30" style="max-width:100%;max-height:100%;vertical-align:middle;filter:drop-shadow(0 1px 2px #093f41)" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#126061" stroke="#d8af62"/><path fill="none" stroke="#fff1b6" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" d="'+path+'"/></svg>';
}
const tree={disp:'Healer',icon:icon('hl_mend'),
 innate:{name:'Springwater',d:'Take 10% less damage. Light bolts strengthen as your health fills. Useful healing and absorbed blows build up to three sparks, one per cast.'},
 cap:{name:'Keeper of the Wellspring',d:'Mend and Sanctuary restore 12% more health. Radiant Strike consumes at most two sparks while using the strength of all three.'},
 r2:skill(0,active('hl_mend','Mend',6,'Focused healing','Heal 20% now and 6% over three seconds. Face an injured friend within 390 to direct it. Otherwise heal yourself.'),
  active('hl_echo','Echoing Mend',7,'Nearby healing','Heal 14% now and 6% over three seconds. A second wounded friend nearby receives half.')),
 r3:passive(benefit('hl_grace','Gentle Hands','Recovery','Mend restores an extra 4% of maximum health on contact.'),benefit('hl_spring','Clear Spring','Mana','Gain 6 mana when a useful cast earns a spark.')),
 r4:skill(1,active('hl_shelter','Shelter',10,'Single ward','Protect yourself or a friend you face for four seconds. Absorb up to 24% of their health on the next hit.'),
  active('hl_cloak','Shared Shelter',11,'Linked wards','Ward yourself and one nearby friend for up to 15% each. Each ward lasts four seconds or one hit.')),
 r5:passive(benefit('hl_resolve','Resolve','Protection','Shelter absorbs an additional 4% of maximum health.'),benefit('hl_alms','Alms','Healing','When your own ward breaks, recover 4% of your health after surviving the hit.')),
 r6:skill(2,active('hl_radiant','Radiant Strike',5,'Light bolt','Fire a heavy bolt. Each spark adds 45% damage. Works with no sparks.'),
  active('hl_line','Piercing Light',6,'Piercing line','A shorter ray crosses up to four foes. Each spark adds 35% damage.')),
 r7:passive(benefit('hl_beacon','Bright Ember','Damage','Radiant Strike hits 15% harder.'),benefit('hl_path','Safe Passage','Efficiency','Mend and Shelter cost 25% less mana.')),
 r8:skill(3,active('hl_sanctuary','Sanctuary',22,'Stationary refuge','Raise a refuge for seven seconds. Heal those inside for 4% each second. Refuges cannot stack.'),
  active('hl_march','Marching Banner',23,'Mobile refuge','Carry a banner for seven seconds. You and nearby friends recover 3% each second. Refuges cannot stack.')),
 r9:passive(benefit('hl_linger','Afterglow','Duration','The refuge lasts two seconds longer.'),benefit('hl_vigil','Vigil','Coverage','Extend the refuge by 55 units.'))
};
const spells=[2,4,6,8].flatMap(i=>[tree['r'+i].a,tree['r'+i].b]);
const icons=Object.fromEntries(spells.map(s=>[s.id,icon(s.id)]));
const costs={hl_mend:21,hl_echo:24,hl_shelter:22,hl_cloak:26,hl_radiant:17,hl_line:21,hl_sanctuary:42,hl_march:45};
const range=390;
// Party avatars ease toward their last position. Support checks use the
// reported position so a fast approach does not leave a friend out of range.
const px=a=>a.tx??a.x,pz=a=>a.tz??a.z;
const distance=(a,b)=>hypot(px(a)-px(b),pz(a)-pz(b),(a.ty??a.y??0)-(b.ty??b.y??0));
const alive=a=>!!a&&!a.dead&&!a.downed&&!a.spectating&&!a._pvpDead&&a.hp>0;
const style=(hp,cap)=>.68+.14*max(0,min(1,hp/max(1,cap)));
function state(g){
 if(g.care?.owner!==g.p)g.care={owner:g.p,sparks:0,hots:[],wards:new Map(),lining:new Map(),zones:new Map(),wounds:new Map(),casts:new Map(),lastPulse:new Map(),serial:0};
 return g.care;
}
function harm(g,target,dmg,by){
 if(!target||!(dmg>0)||by===target||by?.self||by?.src===target||by?.owner==='player')return;
 const h=state(g);h.wounds.set(target,(h.wounds.get(target)||0)+dmg);
}
function allies(g){
 return [g.ally,...(g.frontier?.running?g.frontier.patients:[])].filter(a=>alive(a)&&!a.rest);
}
function earn(g,api,key,from){
 const h=state(g),cast=h.casts.get(key);
 if(!cast||cast.until<g.time||!cast.targets.has(from)||!alive(g.p)||!api.healer)return;
 h.casts.delete(key);
 if(h.sparks>=3)return;
 h.sparks++;api.spark(h.sparks);
 if(api.has('hl_spring'))api.mana(6);
}
function credit(g,api,cast){
 if(cast.source===api.id)earn(g,api,cast.key,api.id);
 else api.send({kind:'thanks',to:cast.source,key:cast.key});
}
function heal(g,api,a,f,cast){
 if(!alive(a)||a.rest)return 0;
 const cap=api.cap(a),amount=min(max(0,cap-a.hp),max(1,round(cap*f)));
 if(amount<=0)return 0;
 const h=state(g),real=min(h.wounds.get(a)||0,amount);
 a.hp+=amount;h.wounds.set(a,max(0,(h.wounds.get(a)||0)-amount));
 api.pulse(a,amount);
 if(real>0&&cast&&!cast.reported){cast.reported=true;credit(g,api,cast)}
 return amount;
}
function absorb(g,api,a,dmg,by){
 if(!g.care||!alive(a)||!(dmg>0)||a===by||by?.self||by?.src===a||by?.owner==='player')return dmg;
 const h=state(g),w=h.wards.get(a),layer=h.lining.get(a);
 if(layer&&layer.until>g.time&&dmg>0){
  h.lining.delete(a);
  const absorbed=min(dmg,layer.amount);api.block(a,absorbed);dmg-=absorbed;
 }
 if(dmg<=0||!w||w.until<=g.time)return dmg;
 h.wards.delete(a);
 const n=min(dmg,w.amount);
 if(n>0){
  credit(g,api,w);api.block(a,n);
  if(a===g.p&&w.source===api.id&&api.has('hl_alms'))h.alms=true;
 }
 return dmg-n;
}
// The owner chooses a primary target from a narrow forward cone. With no
// injured friend in sight, self-heal is the default. Near misses are forgiven
// if the caster is already healthy and a nearby friend is not.
function select(g,api,ward){
 const list=[g.p,...allies(g),...api.peers()].filter(a=>alive(a)&&distance(a,g.p)<=range&&
  (ward?!hasWard(g,a):a.hp<api.cap(a)));
 const bearing=g.p.yaw||0;
 function priority(a){
  if(a===g.p)return 1;
  const d=distance(a,g.p),dot=(sin(bearing)*(px(a)-g.p.x)+cos(bearing)*(pz(a)-g.p.z))/max(1,hypot(px(a)-g.p.x,pz(a)-g.p.z));
  return (dot>.81?0:2)+d/1200+.36*(a.hp/api.cap(a));
 }
 return list.sort((a,b)=>priority(a)-priority(b));
}
function hasWard(g,a){return (state(g).wards.get(a)?.until||0)>g.time}
const bonus=(a,f)=>a?f:0;
function apply(g,api,a,cast){
 if(!alive(a))return false;
 const h=state(g),s=cast.spell,has=id=>cast.traits.includes(id);
 if(s==='hl_sanctuary'||s==='hl_march'){
  h.zones.set(cast.source,{...cast,until:g.time+(has('hl_linger')?9:7),next:g.time,
   radius:164+bonus(has('hl_vigil'),55),mobile:s==='hl_march'});
  return true;
 }
 if(s==='hl_mend'||s==='hl_echo'){
  const mult=(cast.secondary?.5:1)*(cast.cap?1.12:1);
  const frac=(s==='hl_mend'?.2:.14)+bonus(has('hl_grace'),.04);
  if(!heal(g,api,a,frac*mult,cast))return false;
  if(cast.aftercare){
   h.lining.set(a,{until:g.time+3,amount:max(1,round(api.cap(a)*.06))});
   api.block(a,0);
  }
  h.hots.push({a,cast,frac:.02*mult,left:3,next:g.time+1});return true;
 }
 if(s!=='hl_shelter'&&s!=='hl_cloak'||hasWard(g,a))return false;
 const amount=round(api.cap(a)*((s==='hl_cloak'?.15:.24)+bonus(has('hl_resolve'),.04)));
 h.wards.set(a,{...cast,amount,until:g.time+4});api.block(a,0);return true;
}
const traits=['hl_grace','hl_resolve','hl_linger','hl_vigil'];
function cast(g,api,spell,ok=true){
 const h=state(g);
 if(!alive(g.p)||!api.healer||!spells.some(s=>s.id===spell))return 'refund';
 const cap=api.rank>=10;
 if(spell==='hl_radiant'||spell==='hl_line'){
  const line=spell==='hl_line';
  const scale=(line?2.25:3.2)*(1+(line?.35:.45)*h.sparks)*(api.has('hl_beacon')?1.15:1);
  api.fire(scale,line,ok);h.sparks=cap?max(0,h.sparks-2):0;return;
 }
 const shelter=spell==='hl_shelter'||spell==='hl_cloak',banner=spell==='hl_march'||spell==='hl_sanctuary';
 let targets=banner?[g.p]:select(g,api,shelter);
 if(spell==='hl_cloak')targets=[...targets.filter(a=>a===g.p),...targets.filter(a=>a!==g.p).slice(0,1)];
 else targets=targets.slice(0,spell==='hl_echo'?2:1);
 if(!targets.length){api.note(shelter?'A ward is already in place':'No wounds in reach');return 'refund'}
 const key=api.id+'-'+(++h.serial);
 const packet={key,spell,source:api.id,cap,aftercare:!!api.aftercare,traits:traits.filter(api.has),x:g.p.x,z:g.p.z,y:g.p.y||0};
 const receipt={targets:new Set(),until:g.time+11};
 h.casts.set(key,receipt);
 targets.forEach((a,i)=>{
  const peer=api.peers().includes(a),id=peer?a.id:api.id,action={...packet,secondary:i===1};
  receipt.targets.add(id);
  if(!peer)apply(g,api,a,action);
  if(peer||banner){
   if(banner)for(const friend of api.peers())receipt.targets.add(friend.id);
   api.send({...action,kind:'cast',to:banner?'*':id});
  }
 });
 api.signal(targets[0],spell);
}
// Only the recipient's health owner applies an effect. Never accept a raw
// hit point amount or duration from the caster.
function receive(g,api,by,msg){
 const sender=api.peers().find(q=>q.id===by);
 if(!sender||!alive(g.p)||typeof msg.key!=='string'||msg.key.length>128)return;
 if(msg.kind==='thanks'&&msg.to===api.id){earn(g,api,msg.key,by);return}
 if(msg.kind!=='cast'||sender.cid!=='healer'||!alive(sender)||!msg.key.startsWith(by+'-'))return;
 const h=state(g),s=msg.spell;
 const rank=s==='hl_mend'||s==='hl_echo'?2:s==='hl_shelter'||s==='hl_cloak'?4:s==='hl_march'||s==='hl_sanctuary'?8:0;
 if(!rank||sender.rank<rank||!sender.rank)return;
 if(rank===8?msg.to!=='*':msg.to!==api.id||distance(sender,g.p)>range+45)return;
 const serial=Number(msg.key.slice(by.length+1));
 h.lastCast||=new Map();
 const back=h.lastCast.get(by)||{};
 if(!Number.isSafeInteger(serial)||serial<1||serial<=(back.serial||0)||(back[rank]||0)>g.time)return;
 back.serial=serial;back[rank]=g.time+(rank===2?2:rank===4?4.5:9);h.lastCast.set(by,back);
 const choices=traits.filter((t,j)=>sender.rank>=[3,5,9,9][j]&&Array.isArray(msg.traits)&&msg.traits.includes(t));
 if(choices.includes('hl_vigil')&&choices.includes('hl_linger'))choices.pop();
 apply(g,api,g.p,{key:msg.key,source:by,spell:s,secondary:!!msg.secondary,cap:sender.rank>=10,aftercare:sender.aftercare===true&&msg.aftercare===true,traits:choices,x:px(sender),z:pz(sender),y:sender.y||0});
}
function tick(g,api){
 const h=state(g),now=g.time;
 for(const [id,r] of h.casts)if(r.until<now)h.casts.delete(id);
 for(const [a,w] of h.lining)if(!alive(a)||w.until<=now)h.lining.delete(a);
 for(const [a,w] of h.wards)if(!alive(a)||w.until<=now)h.wards.delete(a);
 if(h.alms){h.alms=false;heal(g,api,g.p,.04)}
 h.hots=h.hots.filter(t=>{
  if(!alive(t.a))return false;
  if(t.next<=now){t.next+=1;t.left--;heal(g,api,t.a,t.frac,t.cast)}
  return t.left>0;
 });
 for(const [id,z] of h.zones){
  const actor=id===api.id?g.p:api.peers().find(q=>q.id===id);
  if(z.until<=now||!alive(actor)){h.zones.delete(id);continue}
  if(z.mobile)Object.assign(z,{x:px(actor),y:actor.y||0,z:pz(actor)});
  if(z.next>now)continue;
  z.next+=1;
  for(const a of [g.p,...allies(g)]){
   if(distance(a,z)>z.radius||(h.lastPulse.get(a)??-1)>now)continue;
   h.lastPulse.set(a,now+.97);heal(g,api,a,(z.mobile?.03:.04)*(z.cap?1.12:1),z);
  }
 }
}
const api={tree,spells,icons,icon,costs,alive,style,state,harm,absorb,cast,receive,tick,hasWard};
root.BFHealer=api;
if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
