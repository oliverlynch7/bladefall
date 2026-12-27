// The guidebook belongs to one save. Only the signed expedition crosses room boundaries.
// Live actors, routes, AI targets and ability poses never enter checkpoint JSON.
(function(root){
'use strict';
const people={
 bren:{name:'Bren',role:'Toll keeper',gear:'Tower shield',color:'#e9b66e',hp:138,dmg:7,reach:53,speed:151,cycle:1.55,
  need:'Clear the western camp in Black Woods. Free Bren by the tent and silence the signal for the relief watch.',style:'Steps into a charge and stops it with his shield. Needs 7½ seconds to brace again. Slow against archers.'},
 nell:{name:'Nell Reed',role:'Field medic',gear:'Linen satchel',color:'#94dac1',hp:78,dmg:4,reach:42,speed:207,cycle:1.85,
  need:'Guide both patients to safety in Springfall Abbey.',style:'Below 46% health, Nell reaches you and binds wounds for 12% every 21 seconds. A hit interrupts her.'},
 tess:{name:'Tess',role:'Surveyor',gear:'Rope bow',color:'#f8cc7c',hp:76,dmg:7,reach:318,speed:193,cycle:1.55,
  need:'Free the north prisoners in Lost Canyon and find her map case.',style:'Snares runners. Shooting downhill doubles the snare. Backs away when surrounded.'},
 orin:{name:'Orin',role:'Foundry hand',gear:'Forge hammer',color:'#ff956b',hp:121,dmg:15,reach:60,speed:169,cycle:2.28,
  need:'Bring the whole shift out of the Great Furnace.',style:'His hammer interrupts armored infantry. Takes extra damage for a second after a heavy blow.'},
 kit:{name:'Kit Vale',role:'Tide pilot',gear:'Boarding blades',color:'#7dd2e8',hp:88,dmg:6,reach:46,speed:245,cycle:1.06,
  need:'Open the wreck cave on Thunder Cliffs. Cut Kit free on the east side.',style:'Circles behind a lone foe for a stronger cut. Withdraws from groups of three.'},
 sela:{name:'Sela',role:'Archivist',gear:'Mirror staff',color:'#c6afff',hp:69,dmg:10,reach:280,speed:181,cycle:1.75,
  need:'Save the records in the Sky Library.',style:'Breaks a visible spell every nine seconds. Fragile up close. Guards the archives at the gates of Duskmoor.'}
};
const ids=Object.keys(people),known=id=>ids.includes(id),dist=(a,b)=>Math.hypot(b.x-a.x,b.z-a.z);
const dedup=v=>ids.filter(id=>Array.isArray(v)&&v.includes(id));
function read(old){
 const t=old?.trip,joined=dedup(old?.joined),met=dedup(old?.met);
 const b={joined,met,talk:dedup(old?.talk),home:dedup(old?.home),road:old?.road===true,selected:joined.includes(old?.selected)?old.selected:'',trip:null};
 if(t&&typeof t.where==='string'){
  const id=joined.includes(t.id)?t.id:'',hp=Number.isFinite(t.hp)?Math.max(0,t.hp):null;
  b.trip={where:t.where,id,hp,fallen:!!id&&(!!t.fallen||hp===0),party:t.party===true};
 }
 return b;
}
const route=g=>g.frontierId||'road'+g.zone;
function start(g,m,party){
 const b=m.allyBook;
 b.trip={where:route(g),id:party?'':b.selected,hp:null,fallen:false,party:!!party};
}
function mark(m,id){
 const b=m.allyBook;
 if(!known(id)||b.met.includes(id))return false;
 b.met.push(id);return true;
}
function learn(g,m){
 const b=m.allyBook,f=g.storyState?.flags||{},news=[];
 function earn(id){if(mark(m,id))news.push(id)}
 if(m.frontier?.abbey?.safe||g.frontierId==='abbey'&&g.frontier?.state?.safe)earn('nell');
 if(b.road&&(f['woods.signal']||(g.hub&&m.zoneDone?.outskirts)))earn('bren');
 if(f['gf.evacuated']||m.zoneDone?.ember)earn('orin');
 if(f['sl.records'])earn('sela');
 return news;
}
function left(g,id){
 if(id==='nell'&&g.frontierId==='abbey')return 'Nell is tending the ward here.';
 if(id==='kit'&&(g.frontierId==='isles'||g.voyage))return 'Kit is needed at the helm.';
 if(id==='sela'&&g.zone===7&&g.area===0&&!g.frontierId)return 'Sela is getting the city archives out. She’ll catch up on the ascent.';
 return '';
}
const tent={x:-785,y:0,z:-1684},casePos={x:938,y:0,z:-3660};
function reason(g,b,id){
 const f=g.storyState?.flags||{};
 if(id==='bren'&&b.road)return 'Stop the signal in Black Woods. His relief watch can then reach the western tent.';
 if(id==='tess'&&f['lc.north'])return 'The map case is beside the north cages on the east side. Follow the convoy route back.';
 if(id==='orin'&&g.furnace){
  const count=g.furnace.escortHp.filter(q=>q>0).length;
  return g.furnace.escortActive?'Shift crew · '+count+' of 3 on their feet. Stay with them until all three reach the exit.':'Three still missing. Check the break room and call the crew through the workers’ passage.';
 }
 return people[id].need;
}
function field(g,m){
 if(g.hub||g.side||g.area!==1)return;
 const f=g.storyState?.flags||{},b=m.allyBook;
 if(g.zone===0){
  if(b.met.includes('bren'))return {...tent,prop:'watch'};
  if(b.road)return;
  return {...tent,prop:'bren',id:'bren'};
 }
 if(g.zone===5&&!b.met.includes('kit')&&f['tc.cave.open'])return {x:-1960,y:340,z:-3890,id:'kit',prop:'kit'};
 if(g.zone===1&&!b.met.includes('tess')&&f['lc.north'])return {...casePos,prop:'case',id:'tess'};
}
function rescue(g,m,api){
 const v=field(g,m),b=m.allyBook;
 if(!v?.id||dist(v,g.p)>90||Math.abs(v.y-g.p.y)>46||!api.clear(g.p,v))return;
 const toll=v.id==='bren';
 return {...v,y:v.y+86,label:v.id==='kit'?'Kit · Cut the tangled rigging':toll?'Bren · Release the toll keeper':'Tess · Recover the map case',act:()=>{
  if(field(g,m)?.id!==v.id||dist(v,g.p)>92||api.party)return;
  if(toll){
   if(g.enemies.some(e=>!e.dead&&e.hp>0&&Math.hypot((e.sx??e.x)+635,(e.sz??e.z)+1810)<457)){
    api.say('Bren · Clear the western camp first.');return;
   }
   b.road=true;
   if(!g.storyState?.flags?.['woods.signal']){api.save();api.say('Bren · Stop that horn so the relief watch can get through.');return}
  }
  mark(m,v.id);api.save();api.recruit(v.id);
 }};
}
function offer(g,m,id,party){
 const b=m.allyBook,t=g.hub?null:b.trip,who=people[id],joined=b.joined.includes(id);
 const locked=why=>({why});
 if(party||t?.party)return locked('Travels only on a fresh solo outing.');
 if(!joined&&!b.met.includes(id))return locked(reason(g,b,id));
 if(g.hub)return {act:!joined?'Recruit':b.selected===id?'Travel alone':'Choose Ally'};
 if(!t||t.where!==route(g))return locked('Meet at the Waystone.');
 if(t.fallen)return locked(people[t.id]?.name+' fell. Regroup in Bellbridge.');
 if(!joined&&t.id)return {act:'Recruit for later'};
 if(t.id&&t.id!==id)return locked(people[t.id].name+' is committed to this trip.');
 if(left(g,id))return locked(left(g,id));
 if(t.id===id)return locked('With you this trip');
 return {act:joined?'Call to your side':'Recruit now'};
}
function choose(g,m,id,party){
 if(!known(id)||!offer(g,m,id,party).act)return false;
 const b=m.allyBook;
 if(!b.joined.includes(id))b.joined.push(id);
 if(g.hub)b.selected=b.selected===id?'':id;
 else if(!b.trip.id)b.selected=b.trip.id=id;
 return true;
}
function power(g,id){
 const h=people[id],level=Math.max(0,Math.min(19,(g.p?.level||1)-1));
 return {hp:Math.round(h.hp*(1+level*.078)),damage:Math.round(h.dmg*(1+level*.108))};
}
function ready(a){return a&&a.hp>0&&!a.dead&&!a.away}
function damage(g,m,n,from,api){
 const a=g.ally,t=m.allyBook.trip;
 if(!ready(a)||!t||t.fallen||t.party||a.inv>0||!(n>0))return false;
 a.inv=.49;
 n=api.ward(a,n*(a.exposed>0?1.28:1),from);
 if(!(n>0))return true;
 if(a.mend){a.mend=0;a.skill=3}
 a.hurt=.33;a.hp=Math.max(0,a.hp-n);t.hp=a.hp;
 api.wound(a,n,from);
 if(!a.hp){
  t.fallen=a.dead=true;
  a.fall=0;a.aim=null;a.lock=null;
  api.say(people[a.id].name+' fell · Out until the next trip.');
 }
 api.save();return true;
}
// Lend at most one ordinary pursuer. Bosses, quest pressure, distant attackers
// and anything already committed to a swing retain their original targets.
function divert(g,e,p){
 const a=g.ally;
 if(!ready(a)||e.boss||e.elite||e.ceKind||e.prisonFoe||e.keepEscort||e.furnaceEscort||e.canyonEscort||e.canyonAlarm||g.time>a.until)return p;
 return a.lock===e&&dist(a,p)<260&&dist(a,e)<172?a:p;
}
function anchor(api,v,dx=0,dz=0){
 const q={x:v.x+dx,z:v.z+dz,y:v.y};
 q.y=api.floor(q.x,q.z,0,v.y+4);
 if(!Number.isFinite(q.y)||Math.abs(q.y-v.y)>10||api.risk(q))return null;
 return q;
}
function clearStep(api,a,q){
 const d=dist(a,q);
 if(Math.abs(q.y-a.y)>25||!api.clear(a,q))return false;
 for(let i=12;i<d;i+=12)if(!anchor(api,a,(q.x-a.x)*i/d,(q.z-a.z)*i/d))return false;
 return true;
}
function beside(api,p){
 const yaw=p.yaw||0,s=Math.sin(yaw),c=Math.cos(yaw);
 for(const off of [47,-47,0]){
  const q=anchor(api,p,c*off-37*s,-s*off-37*c);
  if(q&&clearStep(api,p,q))return q;
 }
 return anchor(api,p);
}
function create(g,t,api){
 const p=g.p,v=beside(api,p);if(!v)return;
 const id=t.id,b=power(g,id),hp=t.hp=Math.min(b.hp,t.hp??b.hp);
 g.ally={...v,id,ally:true,hp,hpm:b.hp,maxHp:b.hp,dmg:b.damage,r:12,h:50,yaw:p.yaw||0,
  strain:0,inv:0,hurt:0,wind:0,cd:.55,until:-1,pose:0,think:0,walking:false,breadcrumbs:[]};
}
function worthy(e,a,p,api){
 return !!e&&e.hp>0&&!e.dead&&e.active&&!e.dummy&&!e.practice&&!e._returning&&
  Math.abs(e.y-a.y)<(people[a.id].reach>90?95:52)&&dist(e,p)<335&&dist(e,a)<353&&api.clear(a,e);
}
function think(g,a,api,help){
 const p=g.p;
 a.aim=null;
 if(!help)return;
 let best=Infinity;
 for(const e of g.enemies){
  if(!worthy(e,a,p,api))continue;
  const n=dist(a,e)+(e===g.allyFocus?-85:0);
  if(n<best){a.aim=e;best=n}
 }
 const e=a.aim;
 if(e&&!e.boss&&g.time>a.until+3.6&&dist(e,a)<127&&dist(e,p)>dist(e,a)+13){a.lock=e;a.until=g.time+1.65}
}
function approach(a,q,api,dt,speed,stop){
 const d=dist(a,q);if(d<=stop)return true;
 const factor=Math.min(dt*speed,d-stop)/d;
 const v=anchor(api,a,(q.x-a.x)*factor,(q.z-a.z)*factor);
 if(!v||!api.clear(a,v))return false;
 a.walking=true;a.yaw=Math.atan2(v.x-a.x,v.z-a.z);Object.assign(a,v);
 return true;
}
// Each intervention is local. No long-range heals, teleporting flanks or serial stuns.
function pressure(g,v,r){
 let n=0;for(const e of g.enemies)if(e.active&&!e.dead&&e.hp>0&&Math.abs(e.y-v.y)<60&&dist(e,v)<r)n++;
 return n;
}
function retreat(g,a,e,api,dt){
 const p=g.p,dx=a.x-e.x,dz=a.z-e.z,n=Math.hypot(dx,dz)||1;
 for(const turn of [0,1,-1]){
  const q=anchor(api,a,(dx+turn*dz)*65/n,(dz-turn*dx)*65/n);
  if(q&&dist(q,p)<218&&clearStep(api,a,q)&&approach(a,q,api,dt,211,4))return true;
 }
 return false;
}
function special(g,a,api,dt,help){
 const p=g.p,k=a.id;
 if(a.skill>0)a.skill=Math.max(0,a.skill-dt);
 if(a.flare>0)a.flare=Math.max(0,a.flare-dt);
 if(k==='nell'&&!a.skill){
  const cap=api.cap(p);
  if(a.hurt||p.hp<=0||p.hp>=cap*.46||!p.onGround||dist(p,a)>254||!api.clear(a,p)){
   if(a.mend){a.skill=3;a.mend=0}return false;
  }
  if(dist(a,p)>43||Math.abs(a.y-p.y)>20){
   if(a.mend){a.skill=3;a.mend=0}
   return clearStep(api,a,p)&&approach(a,p,api,dt,215,26);
  }
  a.yaw=Math.atan2(p.x-a.x,p.z-a.z);if(!a.mend)a.warning=g.time+.35;a.mend=(a.mend||0)+dt;
  if(a.mend>=.83){a.mend=0;a.flare=.64;a.skill=21;api.mend(p,Math.ceil(cap*.12))}
  return true;
 }
 if(!help)return false;
 if(k==='bren'&&!a.skill){
  for(const e of g.enemies){
   if(e.boss||e.dead||!e.active||e.kind!=='charger'||!(e.windT>0||e.chargeT>0)||Math.abs(e.y-a.y)>40||dist(e,a)>245||!api.clear(a,e))continue;
   const x=e.windT>0?e.teleX:e.cdx,z=e.windT>0?e.teleZ:e.cdz,dx=a.x-e.x,dz=a.z-e.z;
   const forward=dx*x+dz*z,across=dx*z-dz*x;
   if(forward<0||Math.abs(across)>90||forward>235)continue;
   if(Math.abs(across)>e.r+19){
    const q=anchor(api,a,-across*z,across*x);
    if(q&&clearStep(api,a,q))return approach(a,q,api,dt,185,0);
    continue;
   }
   a.yaw=Math.atan2(-x,-z);a.flare=.3;
   if(e.chargeT>0&&dist(e,a)<e.r+47){
    e.windT=0;e.chargeT=0;e.stunT=.86;e.atkTimer=Math.max(2.3,e.atkTimer||0);
    a.warning=g.time+.35;a.skill=7.5;a.flare=.66;a.cd=.65;api.flash(a,'Braced');
   }
   return true;
  }
 }
 if(k==='sela'&&!a.skill){
  const caster=g.enemies.find(e=>!e.boss&&e.kind==='caster'&&e.shotW>0&&e.shotAim&&dist(a,e)<265&&worthy(e,a,p,api));
  if(caster){
   a.yaw=Math.atan2(caster.x-a.x,caster.z-a.z);
   caster.shotW=0;caster.shotAim=null;caster.shootT=Math.max(1.6,caster.shootT||0);caster.stunT=.36;
   a.warning=g.time+.35;a.skill=9;a.flare=.76;a.shot={x:caster.x,y:caster.y+caster.h*.64,z:caster.z};a.pose=.28;
   api.flash(caster,'Silenced');return true;
  }
 }
 const e=a.aim;
 if(!e)return false;
 if(k==='kit'){
  if(pressure(g,e,128)>=3){a.warning=g.time+.35;a.flank=false;a.cd=Math.max(.65,a.cd);return retreat(g,a,e,api,dt)}
  if(!a.skill&&!e.boss&&dist(e,a)<134&&pressure(g,e,150)===1){
   const yaw=e.yaw||0,dx=Math.sin(yaw),dz=Math.cos(yaw),r=e.r+32;
   const side=(a.x-e.x)*dz-(a.z-e.z)*dx>0?1:-1;
   const front=(a.x-e.x)*dx+(a.z-e.z)*dz;
   if(front>-r*.55){
    const q=front>r*.55?anchor(api,e,r*dz*side,-r*dx*side):anchor(api,e,-dx*r,-dz*r);
    if(q&&clearStep(api,a,q))return approach(a,q,api,dt,278,3);
   }else a.flank=e;
  }
 }
 if(k==='tess'&&pressure(g,a,84)>1)return retreat(g,a,e,api,dt);
 return false;
}
function skillHit(g,a,e,n,api){
 if(a.id==='kit'&&a.flank===e&&!a.skill&&!e.boss&&pressure(g,e,150)===1){
  const dot=(a.x-e.x)*Math.sin(e.yaw||0)+(a.z-e.z)*Math.cos(e.yaw||0);
  if(dot<0){a.skill=5;a.flare=.42;n*=1.55;api.flash(e,'Flanked')}
  a.flank=null;
 }
 if(a.id==='tess'&&!a.skill&&!e.boss&&a.y+2>=e.y&&dist(a,e)>100&&(e.speed>=88||e.kind==='charger'||e.kind==='goblin')){
  e.slowT=Math.max(e.slowT||0,a.y>e.y+9?3.45:1.65);a.warning=g.time+.35;a.skill=5.5;a.flare=.5;api.flash(e,'Snared');
 }
 if(a.id==='orin'&&!a.skill&&!e.boss&&!e.ceKind&&!e.prisonFoe&&(e.guardBraced||e.guardPlanted||e.elite||api.armored(e))){
  e.meleeW=0;e.meleeActive=0;e.stunT=Math.max(e.stunT||0,1.05);
  a.warning=g.time+.35;a.exposed=1.04;a.skill=6.5;a.flare=.54;api.flash(e,'Staggered');
 }
 return n;
}
function step(g,m,dt,api){
 const b=m.allyBook;
 if(api.party){
  if(!g.hub&&b.trip&&!b.trip.party){b.trip.party=true;api.save()}
  g.ally=null;return;
 }
 if(!api.ok){g.ally=null;return}
 if(!b.trip||b.trip.where!==route(g))start(g,m,false);
 const t=b.trip,p=g.p;
 if(!g._rosterAt||g.time>=g._rosterAt){
  g._rosterAt=g.time+.38;
  const names=learn(g,m);
  const v=field(g,m);
  if(v?.id&&g._allyHint!==v.id&&dist(v,p)<(v.id==='bren'?375:1010)){
   g._allyHint=v.id;
   api.say(v.id==='kit'?'A pilot is tangled in the rigging on the east side of the wreck cave.':v.id==='bren'?'A man is tied up by the west tent. Clear the camp to free him.':'Tess · I lost my map case on the east side of the north cages.');
  }
  if(names.length){api.save();api.say(names.map(id=>people[id].name).join(' & ')+' · Open your journal to recruit.')}
 }
 if(t.fallen){if(g.ally?.dead)g.ally.fall+=dt;else g.ally=null;return}
 if(!t.id||t.party||left(g,t.id)){
  if(t.id==='sela'&&!t.party&&g.zone===7&&g.area===0&&!g._selaLeave){g._selaLeave=true;api.say('Sela · Take the gate. I’ll bring the records through the service stairs.')}
  g.ally=null;return
 }
 const stable=p.onGround&&!p.dragonRide&&!g.grip&&!g.expedition?.active&&!p.climb&&!g.frontier?.ride&&!g.voyage&&!p.dead&&!p.downed;
 if(!g.ally&&stable){
  create(g,t,api);
  if(g.ally&&t.id==='sela'&&g.zone===7&&g.area===1&&!g._selaBack){g._selaBack=true;api.say('Sela · The records are safe. I’m with you to the top.')}
 }
 const a=g.ally;if(!ready(a))return;
 if(t.hp!==a.hp){t.hp=a.hp}
 for(const k of ['inv','hurt','cd','think','pose'])a[k]=Math.max(0,a[k]-dt);
 a.walking=false;
 if(api.risk(a)){damage(g,m,Math.ceil(a.hpm*.042),null,api);if(a.dead)return}
 if(p.dead||p.downed)return;
 const gap=dist(a,p),h=people[a.id],trail=a.breadcrumbs;
 const airborne=!stable&&(p.dragonRide||g.grip||g.expedition?.active||p.climb||g.frontier?.ride||g.voyage);
 if(stable&&(!trail.length||dist(p,trail.at(-1))>30)){
  const q=anchor(api,p);if(q)trail.push(q);if(trail.length>28)trail.shift();
 }
 const help=g.time<g.allyUntil&&!airborne&&gap<334&&p.hp>0;
 if(!a.think){a.think=.16;think(g,a,api,help)}
 if(!stable&&airborne)a.mend=0;
 if(!help)a.aim=null;
 const e=a.aim,range=h.reach+(e?.r||0);
 if(a.id==='kit'&&a.wind>0&&a.swing&&pressure(g,a.swing,128)>=3){
  a.wind=0;a.swing=null;a.flank=false;a.cd=.65;
 }
 if(a.wind>0){
  a.wind=Math.max(0,a.wind-dt);
  if(!a.wind){
   const enemy=a.swing;
   if(help&&worthy(enemy,a,p,api)&&dist(a,enemy)<=h.reach+(enemy.r||0)+9){
    const n=enemy.boss?Math.min(a.dmg*.55,Math.max(0,enemy.hp-1)):a.dmg;
    if(n>0){a.pose=.28;api.hit(enemy,skillHit(g,a,enemy,n,api),a)}
   }
   a.swing=null;
  }
  return;
 }
 if(a.exposed>0){a.exposed-=dt;return}
 if(!airborne&&special(g,a,api,dt,help))return;
 if(e&&dist(a,e)<=range&&worthy(e,a,p,api)){
  a.yaw=Math.atan2(e.x-a.x,e.z-a.z);
  if(!a.cd){a.cd=h.cycle;a.wind=h.cycle*.24;a.swing=e}
  a.strain=0;return;
 }
 if(e&&clearStep(api,a,e)&&approach(a,e,api,dt,h.speed,range-6))return;
 while(trail.length&&dist(a,trail[0])<22)trail.shift();
 if(gap<55&&Math.abs(a.y-p.y)<20&&api.clear(a,p)&&Number.isFinite(api.floor(a.x,a.z,0,a.y+2))){
  a.strain=0;
  if(gap<32&&stable){const q=beside(api,p);if(q)approach(a,q,api,dt,h.speed,6)}
  return;
 }
 let moved=false;
 if(!airborne){
  for(let i=trail.length-1;i>=0;i--){
   const q=trail[i];if(!clearStep(api,a,q))continue;
   trail.splice(0,i);moved=approach(a,q,api,dt,h.speed*(gap>158?1.6:1.1),i===0?8:14);break;
  }
 }
 a.strain=moved&&a.walking?0:a.strain+dt;
 if(stable&&(gap>450||a.strain>1.45||Math.abs(a.y-p.y)>75||!Number.isFinite(api.floor(a.x,a.z,0,a.y+2)))){
  const q=beside(api,p);
  if(q){Object.assign(a,q);a.strain=0;trail.length=0;a.cd=Math.max(a.cd,.4);a.aim=null}
 }
}
const api={field,rescue,people,ids,read,start,learn,mark,offer,power,choose,left,ready,step,divert,damage};
if(typeof module!=='undefined')module.exports=api;else root.BFAllies=api;
})(globalThis);
