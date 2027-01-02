// Per-character discoveries. All saved data is plain and bounded. Scene references stay on G.
(function(root){
'use strict';
const clamp=(n,a,b)=>Number.isInteger(n)?Math.max(a,Math.min(b,n)):a;
const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const region=['Briar','Hollow Canyon','the Keep','Frostfell','Emberdeep','Storm Coast','Sunspire','Castle Duskmoor'];
function read(raw){return extras(raw)}
function book(m){return (m.fieldBook??=root.BFDeeds.read()).road??=read()}
function award(g,tag,name,note,c='#efcb88',current){root.BFAerth?.award(g,tag,name,note,c,.12,current)}
function eligible(e){
 return !!e&&['grunt','caster'].includes(e.type)&&!e.boss&&!e.elite&&!e.dead&&e.hp>0&&!e.dummy&&!e.practice&&!e.bot&&!e._gilded&&!e._warden&&!e.spec&&!e.immobile&&
 !Object.keys(e).some(k=>/escort|officer|kingAdd|furnaceGate|furnaceOffice|libraryGuard|prisonFoe|canyonAlarm|hydraChain|homeRaid|cliffGuard|keepGuard|canyonGuard|gateGuard|shoreLookout|guardGroup|marchGuard|storyGuard/i.test(k)&&e[k]);
}
function hall(parent,m){
 const b=book(m);
 function section(name,rows){
  const d=document.createElement('details'),s=document.createElement('summary'),wrap=document.createElement('div');
  s.textContent=name;d.append(s,wrap);
  for(const msg of rows){const p=document.createElement('p');p.textContent=msg;wrap.append(p)}
  parent.append(d);
 }
 moreHall(b,m,section);
}
function tick(g,m,api){
 const b=book(m);
 if(g._road?.scene!==g.enemies)g._roadNext=0;
 if(g.time<(g._roadNext||0))return;
 g._roadNext=g.time+.12;
 extraTick(g,b,m,api);
}
const letters=[
 ['outskirts','A prisoner at the mill','A captured scout offers to guide the column. The wagons need drivers too.',
 ['Accept the scout’s oath','Your scout snares the first patrol to close in, once per area beyond Briar.'],
 ['Offer work with the wagons','A field kitchen and a healing spring travel ahead to each new road beyond Briar.']],
 ['hollow','Room for one on the lift','The rescued tradesfolk are going home. One can join your advance party.',
 ['Bring the engineer','After you meet Grant, ride a new cable from the outer court to the arrow post.'],
 ['Bring the medic','Once per area from the Keep onward, recover 14% health when you fall below a quarter.']],
 ['keep','The winter convoy','Only one pass can receive the masons and their supplies.',
 ['Rebuild Briar','Find a blue pavilion and a healing spring on future visits to both Briar roads.'],
 ['Supply Frostfell','Look for a saffron camp and healing spring on both roads through Frostfell.']]
];
function extras(raw){
 return {shortcuts:clamp(raw?.shortcuts,0,255),choices:letters.map((_,i)=>[1,2].includes(raw?.choices?.[i])?raw.choices[i]:0),seen:clamp(raw?.seen,0,7),...collections(raw)};
}
function moreHall(b,m,section){
 section('Dispatches · '+b.choices.filter(Boolean).length+' / 3',letters.map(([,title],i)=>title+' · '+(b.choices[i]?letters[i][2+b.choices[i]][0]:'Undecided')));
}
function open(m,locked,api){
 const b=book(m),d=document.createElement('dialog');
 d.id='roadBook';d.setAttribute('aria-label','Road stories');document.body.append(d);
 function node(p,tag,s,action){
  const e=document.createElement(tag);e.textContent=s;if(action)e.onclick=action;p.append(e);return e;
 }
 const back=node(d,'button','Close',()=>d.close());back.className='rbClose';
 d.onclose=()=>d.remove();
 node(d,'small','THE TRAVELLER’S JOURNAL');node(d,'h2','Road stories');
 node(d,'p',locked?'Make decisions at home or in the solo campaign.':'Decisions stay with this character, including on return visits.');
 letters.forEach(([key,title,text,...opts],i)=>{
  const a=node(d,'article','');node(a,'h3',title);
  if(!m.zoneDone?.[key]){node(a,'p','Available after '+region[i]+'.');return}
  if(b.choices[i]){const o=opts[b.choices[i]-1];node(a,'b',o[0]);node(a,'p',o[1]);return}
  node(a,'p',text);
  const row=node(a,'div','');row.className='rbOptions';
  const confirm=node(a,'div','');
  opts.forEach(([label,n],j)=>{
   const btn=node(row,'button','',()=>{
    confirm.replaceChildren();node(confirm,'button','Commit · '+label,()=>{
     if(locked||b.choices[i])return;
     b.choices[i]=j+1;api.save();row.remove();confirm.remove();node(a,'b',label);node(a,'p',n);
    }).focus()
   });
   btn.disabled=locked;node(btn,'b',label);node(btn,'span',n);
  });
 });
 fieldNotes(d,node,b,m,api);
 d.showModal();back.focus();
}
function extraTick(g,b,m,api){
 if(g._road?.scene!==g.enemies)g._road={scene:g.enemies,camps:[]};
 const r=g._road,p=g.p,[a,c,d]=b.choices;
 if(!p||p.dead||p.downed||p.hp<=0){for(const v of sites(r.path)){v.started=null;v.phase=0}return}
 // Give the landing to the introduction and Nell. Show the dispatch
 // on leaving the station, without marking it read early.
 if(!g.peaks||p.z<30)for(let i=0;i<3;i++)if(!b.choices[i]&&!(b.seen&1<<i)&&m.zoneDone?.[letters[i][0]]){
  b.seen|=1<<i;award(g,'New dispatch',letters[i][1],'Pause → Road stories to decide.');api.save();break;
 }
 if(a===1&&g.zone>0&&!r.snare){
  const targets=g.enemies.filter(e=>eligible(e)&&gap(p,e)<285&&Math.abs(p.y-e.y)<75&&api.clear(p,e)).slice(0,3);
  if(targets.length){
   r.snare=targets;r.shot=g.time;
   for(const e of targets)e.slowT=Math.max(e.slowT||0,3.2);
   award(g,'An oath kept','Scout’s volley','The patrol is tangled in snare wire.','#9ee4cc')
  }
 }
 if(c===1&&g.zone===2&&g.area===0&&g.storyState?.flags?.['rk.help'])r.lift=[{x:140,z:-250,y:0},{x:850,z:-800,y:150}];
 if(c===2&&g.zone>=2&&!r.aid&&p.hp<api.limit()*.25){r.aid=true;api.heal(.14);award(g,'Field medic','Last dressing','Recovered 14% health.','#80f0bd')}
 if(p.onGround&&g.time>.1){
  function camp(id,side,tint){
   if(r.camps.some(k=>k.id===id))return;
   for(const n of [1,-1,.72]){
    const q={x:p.x+side*115*n,z:p.z-46,y:p.y,id,tint};
    if(!api.safe(p,q)||r.camps.some(k=>gap(k,q)<100))continue;
    r.camps.push(q);g.healpads.push({...q,r:44,charge:1,_acc:0});break;
   }
  }
  if(a===2&&g.zone>0)camp('kitchen',-1,'#c65a47');
  if(d===1&&g.zone===0||d===2&&g.zone===3)camp('convoy',1,d===1?'#5184be':'#ecad47');
 }
 routeTick(g,b,m,api);
 petTick(g,b,m,api);
}
// Hand-placed crossings end outside the excursion. Its puzzle and reward remain untouched.
const crossings=[["warrior","Break · Orchard wall",[-484,-740,0],[-1140,-1720,0],"mara.healing"],
 ["ranger","Release · Spring ladder",[-509,-1790,0],[-1320,-1650,0],"hp.trail"],
 ["mage","Awaken · Gaoler’s seal",[-542,-2146,0],[128,-2490,0],"rk.breach.done"],
 ["mage","Awaken · Iceway",[-917,-724,144],[-2020,-1005,220],null],
 ["warrior","Break · Kiln wall",[-574,-1595,100],[-1920,-2340,160],"ih.flint.met"],
 ["ranger","Release · Wreck rigging",[-1290,-1082,136],[-1890,-1230,40],"sc.met"],
 ["mage","Awaken · Sunway",[416,-1346,200],[1780,-880,160],"pc.met"],
 ["warrior","Break · Store wall",[1370,-1780,150],[1910,-2240,220],"cg.met"]];
const colors={warrior:'#ffb25a',ranger:'#77f8af',mage:'#83ddff'};
// The second approach ends at the same archive. Both share one saved bit
// and the original excursion reward. No story flag or door is changed here.
const otherWays={
 3:['ranger','Release · Lower the ice ladder',[-929,-529,143]],
 6:['warrior','Break · Topple the sun dial support',[529,-1151,181]]
};
const trained=(id,kind)=>Array.isArray(families[id])&&families[id].includes(kind);
const point=([x,z,y])=>({x,z,y});
const sites=v=>v?.other?[v,v.other]:v?[v]:[];
const live=(g,v)=>g._road?.scene===g.enemies&&sites(g._road.path).includes(v);
function valid(p,v,api){
 return p&&p.onGround&&!p.downed&&!p.dead&&!p.dragonRide&&p.hp>0&&
  Math.abs(v.a.y-p.y)<46&&gap(p,v.a)<=(v.kind==='ranger'?195:83)&&api.clear(p,v.a);
}
function begin(g,v,api,p,id){
 if(!live(g,v)||v.opened||!valid(p,v,api)||sites(g._road.path).some(q=>q.started!=null))return;
 if(v.kind==='ranger'&&gap(v.a,p)<74)return;
 if(!id)api.pose(v);
 if(api.guest){api.request(v.kind);return}
 v.started=g.time;v.origin={x:p.x,y:p.y,z:p.z};v.by=id;v.phase=0;
}
function peerBegin(g,api,id,kind){
 const v=sites(g._road?.path).find(q=>q.kind===kind),p=id&&api.peer(id);
 if(v&&p&&trained(p.cid,kind))begin(g,v,api,p,id);
}
function partyTick(g,m,api){
 if(g._road?.scene!==g.enemies)g._road={scene:g.enemies,camps:[]};
 routeTick(g,book(m),m,api);
}
function wire(g){
 const v=g._road?.path;
 if(!v||g._road.scene!==g.enemies)return null;
 return sites(v).map(s=>[+!!s.opened,+!!s.cracked,Math.round(s.phase*100),s.phase?s.origin:null]);
}
function receive(g,m,api,packet){
 // Never use remote coordinates as destinations. Rebuild from this scene's layout.
 g._roadPacket=packet;
 partyTick(g,m,api);
}
function sync(g,v,data,api){
 if(!Array.isArray(data))return;
 const [open,crack,phase,origin]=data;
 if(open&&!v.opened){v.openTime=g.time;api.spark(v.a,v.color)}
 v.opened=!!open;v.cracked=!!crack;
 v.phase=origin?clamp(phase,0,100)/100:0;
 v.started=v.phase?g.time:null;v.origin=origin;
}
function routeTick(g,b,m,api){
 const c=crossings[g.zone],r=g._road;
 if(g.area!==0||!c||!g._wild?.place||g._wild.scene!==g.enemies||g.voyage||
   (api.guest?!Array.isArray(g._roadPacket):c[4]&&!g.storyState?.flags?.[c[4]])){r.path=null;return}
 if(!r.path){
  const make=([kind,label,from])=>{
   const a=point(from),z=point(c[3]);
   if(!api.landing(a)||!api.landing(z))return;
   return {kind,label,a,z,color:colors[kind],opened:!api.guest&&!!(b.shortcuts&1<<g.zone),phase:0};
  };
  r.path=make(c);
  if(!r.path)return;
  if(otherWays[g.zone])r.path.other=make(otherWays[g.zone]);
 }
 const group=sites(r.path);
 for(const [i,v] of group.entries()){
  v.allowed=trained(m.classId,v.kind);
  if(v.inspect&&(v.allowed||v.opened||!valid(g.p,v,api)))v.inspect=false;
  if(api.guest){sync(g,v,g._roadPacket[i],api);continue}
  if(v.started==null)continue;
  const p=v.by?api.peer(v.by):g.p;
  const still=valid(p,v,api)&&trained(v.by?p.cid:m.classId,v.kind)&&
   gap(p,v.origin)<=(v.kind==='mage'?6:v.kind==='warrior'?19:44)&&
   (v.kind!=='ranger'||gap(p,v.a)>=74);
  if(!still){
   if(!v.by)api.cancel?.(v);
   v.started=null;v.phase=0;continue;
  }
  v.phase=Math.min(1,(g.time-v.started)/(v.kind==='mage'?1.45:v.kind==='ranger'?.7:.5));
  if(v.phase<1)continue;
  v.started=null;v.phase=0;
  if(v.kind==='warrior'&&!v.cracked){
   v.cracked=true;api.spark(v.a,v.color);return;
  }
  if(!api.landing(v.z)||!group.every(s=>api.landing(s.a)))return;
  for(const s of group){s.opened=true;s.openTime=g.time;}
  b.shortcuts|=1<<g.zone;api.spark(v.a,v.color);api.save();
  // The local prompt changes immediately, even behind a story caption.
  return;
 }
}
// The key dock normally abbreviates titles at the first dot. A crossing
// needs the object, the next action and, when relevant, the missing training.
const actions=[
 'Break the orchard wall','Shoot the ladder rope','Awaken the Gaoler’s seal','Awaken the iceway',
 'Break the kiln wall','Shoot the rigging','Awaken the sunway','Break the store wall'
];
const training={warrior:'Warrior',ranger:'Ranger',mage:'Mage'};
function guidance(g){
 const r=g?._road,v=r?.path,p=g?.p;
 if(!v||r.scene!==g.enemies||p.dead||p.downed||!p.onGround||p.dragonRide)return;
 for(const q of sites(v)){
  if(q.started!=null&&!q.by&&q.origin&&gap(p,q.origin)<50)
   return q.kind==='mage'?'Keep still while the seal lights up':q.kind==='ranger'?'Shooting the rope…':'Striking the stone…';
  if(q.kind==='ranger'&&q.opened&&g.time-q.openTime<6&&Math.abs(p.y-q.a.y)<46&&gap(p,q.a)>83&&gap(p,q.a)<213)
   return g.zone===5?'Walk to the loose rigging':'Walk to the lowered ladder';
 }
}
function interact(g,api){
 const r=g._road,p=g.p;
 if(!r||r.scene!==g.enemies||!p.onGround||p.dragonRide||p.downed||p.dead)return;
 if(!api.party&&r.lift){
  const i=r.lift.findIndex(q=>gap(q,p)<78&&Math.abs(q.y-p.y)<58);
  if(i>=0)return {...r.lift[i],label:'Engineer’s lift · '+(i?'Outer court':'Arrow post'),act:()=>api.go(r.lift[1-i],"Engineer’s lift")};
 }
 const group=sites(r.path);if(!group.length||group.some(q=>q.started!=null))return;
 const back=r.path.opened&&gap(p,r.path.z)<68;
 const v=back?r.path:group.filter(s=>Math.abs(p.y-s.a.y)<46&&api.clear(p,s.a)&&
   gap(p,s.a)<=(!s.opened&&s.kind==='ranger'?195:83)).sort((a,b)=>gap(p,a.a)-gap(p,b.a))[0];
 if(!v)return;
 const q=back?v.z:v.a,dist=gap(q,p);
 if(back&&(Math.abs(p.y-q.y)>46||!api.clear(p,q)))return;
 const make=(label,act,prompt=label,note='',move=false)=>({...q,y:q.y+69,label,act,trail:{prompt,note,move,back}});
 const action=v===r.path?actions[g.zone]:v.kind==='ranger'?'Shoot the ice ladder rope':'Break the sundial support';
 if(v.opened){
  const dest=back?v.a:v.z,name=back?'Return to the road':g._wild.place.title;
  return make('Cross to '+(back?'the main road':name),()=>{
   if(!live(g,v)||!v.opened||p.dead||p.downed||!p.onGround||gap(p,q)>83||Math.abs(p.y-q.y)>46||!api.clear(p,q))return;
   if(g.enemies.some(e=>!e.dead&&e.hp>0&&e.active&&gap(p,e)<250&&Math.abs(p.y-e.y)<80)){
    award(g,'Crossing','Finish the fight','The crossing is safe after combat.',v.color,world=>world===g&&live(g,v)&&gap(g.p,q)<100&&g.enemies.some(e=>e.active&&!e.dead&&gap(g.p,e)<250));return;
   }
   if(api.landing(dest))api.go(dest,name);
  },back?'Return to the road':'Cross to '+name,back?g._wild.place.title:'Optional trail');
 }
 if(!v.allowed){
  const need=training[v.kind]+' training';
  const note=v.inspect?Object.keys(families).filter(k=>trained(k,v.kind)).map(api.className).join(' · '):'Requires '+need;
  return make('Inspect · '+v.label,()=>{v.inspect=!v.inspect},
   v.inspect?'Close class list':'Check eligible classes',note);
 }
 if(v.kind==='ranger'&&dist<74)return make('Release · Step back for a clear shot',()=>{},
   'Step back for a clear shot','',true);
 const tip=v.kind==='warrior'?'Two hits to open':v.kind==='ranger'?'Aims automatically':'Stand still until it lights up';
 return make(v.cracked?'Strike the exposed seam':v.label,()=>{
  if(v.allowed)begin(g,v,api,p);
 },v.cracked?'Strike the crack again':action,v.cracked?'':'Optional · '+tip);
}
// Each path is a sequence of reachable runes, followed by a physical crossing.
// Attack styles plus secondary weapon disciplines. Exploration never depends on the equipped item.
const families={
 warrior:['warrior'],ranger:['ranger'],mage:['mage'],berserker:['warrior'],monk:['warrior'],
 healer:['mage'],pyromancer:['mage'],stormcaller:['mage'],chronomancer:['mage'],necromancer:['mage'],
 beastmaster:['ranger'],skylancer:['ranger'],
 paladin:['warrior','mage'],reaper:['warrior','mage'],warlock:['mage','ranger'],
 ninja:['warrior','ranger'],bladedancer:['warrior','ranger'],pirate:['ranger','warrior']
};
const techniques={
 warrior:['Break cracked stone','Break the fissured footing to release the bars.','crush','#ffad62','L'],
 ranger:['Release the pulley','Shoot through the bronze ring to sever the rope.','shot','#88ecaf','R'],
 mage:['Awaken the ward','Channel power into the ancient locking stone.','beam','#83d9ff','C']
};
const paths={
 warrior:['Breach','Strike the split foundation.','crush','#ffb060','L'],
 berserker:['Fault line','Shatter both footings.','crush','#f96448','RL'],
 paladin:['Sanctuary','Carry the light between the two reliquaries.','bridge','#ffe79a','LR'],
 reaper:['Soul chain','Bind a shadow and draw yourself through.','phase','#c495e8','RC'],
 ninja:['Eaves run','Climb the left buttress and vault the spikes.','vault','#99a8ec','L'],
 bladedancer:['Silk step','Spring from one pillar to the other.','vault','#e79ab9','LR'],
 monk:['Still water','Find your balance at the centre stone.','vault','#ffda92','C'],
 pirate:['Grapnel','Hook the far railing from the right.','rope','#f1b569','R'],
 ranger:['Cut the cord','Shoot the pulley from the western sight.','shot','#95e39d','L'],
 beastmaster:['Scent trail','Follow the paw prints to a crawl space.','burrow','#efd39a','CL'],
 skylancer:['Updraft','Leap from the wind vane.','vault','#96f3ff','R'],
 healer:['Mend the seal','Restore both halves of the broken seal.','bridge','#92efcf','CR'],
 mage:['Star key','Align the blue lenses to wake the old mechanism.','beam','#84cfff','LC'],
 necromancer:['Ask the fallen','Wake the keeper at the skull and follow the soul light.','spirit','#8df7ce','LR'],
 warlock:['Veil door','Join the two halves of the rift.','phase','#de89ff','RL'],
 stormcaller:['Chain lightning','Connect the copper rods to overload the latch.','beam','#aad0ff','LRC'],
 pyromancer:['Flashpoint','Light the brazier and burn through the lock.','shot','#ff8b4c','R'],
 chronomancer:['Rewind','Turn back the hourglass to restore the old crossing.','bridge','#84ebdb','CR']
};
function collections(raw){
 return {routes:Object.fromEntries(Object.keys(paths).map(k=>[k,clamp(raw?.routes?.[k],0,255)])),...bonds(raw)};
}
function mark(m,z){book(m).routes[m.classId]|=1<<z}
// A greeting counts once after a new outing. Preferences earn extra trust in the field.
const friends={
 sunwing:['Proud','Take to the air','air','Polish a loose scale','bows until you can reach the gold along its neck.',1.1,72],
 cinder:['Impulsive','Fight at close quarters','near','Offer a coal','rolls it from paw to paw, scattering sparks.',2.7,46],
 shepherd:['Watchful','Stay together','heel','Take first watch','finally rests with a paw across your boot.',.65,29],
 emberpup:['Playful','Leap in battle','air','Throw a pine cone','runs back with three and waits for another throw.',3,39],
 spiritwolf:['Steadfast','Hunt at close quarters','near','Howl together','answers on the very same note.',1,48],
 stonewhelp:['Stubborn','Hold still in battle','still','Stack pebbles','nudges a lopsided stone back into place.',.48,36],
 wisp:['Curious','Strike from a distance','far','Open an old map','hovers above an unfamiliar bend in the road.',1.8,59],
 mender:['Gentle','Fight while wounded','hurt','Rest by the fire','stitches the tear in your cuff with living thread.',.83,22],
 coinsprite:['Mischievous','Collect gold','gold','Guess which hand','steals the coin before you can open either fist.',2.5,55],
 gravewraith:['Reserved','Strike from a distance','far','Share a silent vigil','leaves a single frost flower on the sill.',.42,67]
};
function bonds(raw){
 const data={};
 for(const id of Object.keys(friends)){
  const q=raw?.bonds?.[id];data[id]={xp:clamp(q?.xp,0,18),travel:q?.travel===true};
 }
 return {bonds:data,reef:raw?.reef===true,crowns:clamp(raw?.crowns,0,255),hideEcho:raw?.hideEcho===true}
}
const rank=x=>x>=15?'Kindred':x>=5?'Trusted':'Acquainted';
function affection(m,id,n){
 const v=book(m).bonds[id],old=rank(v.xp);v.xp=Math.min(18,v.xp+n);
 return old===rank(v.xp)?null:rank(v.xp);
}
function greet(m,id,save){
 const v=book(m).bonds[id],q=friends[id],gift=v.travel;
 if(gift){v.travel=false;affection(m,id,2);save()}
 return q[4]+'   ·   '+rank(v.xp)+' '+v.xp+'/18'+(gift?'   ·   +2 trust':'   ·   Adventure together to gain trust here again.');
}
function petWin(g,m,e,api){
 const pet=g.pet,id=pet?.id,f=friends[id];
 if(!f||pet.dead||pet.hp<=0||e.dummy||e.practice||e.bot)return;
 const p=g.p,v=book(m).bonds[id],d=gap(p,e),bonus={near:d<128,far:d>=190,air:!p.onGround,heel:gap(p,pet)<85,still:Math.hypot(p.vx,p.vz)<25,hurt:p.hp<api.limit()*.72,gold:!!pet._gathered}[f[2]];
 pet._gathered=false;
 if(v.xp===18)return;
 v.travel=true;
 const tier=affection(m,id,bonus?2:1);
 if(tier||bonus)pet._happy=g.time+1.4;
 if(tier)award(g,'Companion bond',tier+' · '+api.petName(id),tier==='Trusted'?'Your companion now circles close by.':'When badly wounded, receive a rescue once per road.','#95efd8');
 api.save();
}


function petTick(g,b,m,api){
 const pet=g.pet,r=g._road,q=b.bonds[pet?.id];
 if(!q||pet.dead||pet.hp<=0)return;
 pet._trust=q.xp;
 if(q.xp<15||r.rescue||g.p.hp>=api.limit()*.32)return;
 if(pet.id==='mender'||pet.id==='shepherd'||pet.id==='stonewhelp')api.heal(.09);
 else if(pet.id==='wisp'||pet.id==='coinsprite'||pet.id==='gravewraith')api.mana(15);
 else {
  const targets=g.enemies.filter(e=>eligible(e)&&gap(e,g.p)<260&&Math.abs(g.p.y-e.y)<80&&api.clear(g.p,e));
  if(!targets.length)return;
  for(const e of targets)e.stunT=Math.max(e.stunT||0,1.25);
 }
 r.rescue=true;pet._happy=g.time+2;
 award(g,'Kindred',api.petName(pet.id)+' comes to your aid',rescue(pet.id),'#a5ffee');
}
function rescue(id){
 return ['mender','shepherd','stonewhelp'].includes(id)?'Restore 9% health.':['wisp','coinsprite','gravewraith'].includes(id)?'Restore 15 mana.':'Stun nearby soldiers briefly.';
}

function fieldNotes(d,node,b,m,api){
 const race=node(d,'article','');node(race,'h3','Race your best');
 node(race,'p','Your next solo record leaves a translucent runner in Treasure Sprint or the Gauntlet. The six most recent tracks stay on this device.');
 const toggle=node(race,'button','',()=>{b.hideEcho=!b.hideEcho;refresh();api.save()});
 function refresh(){toggle.textContent='Personal best ghost · '+(b.hideEcho?'Hidden':'Visible')}
 refresh();
 const pet=m.petActive||(m.classId==='beastmaster'?'spiritwolf':null);
 if(friends[pet]){
  const v=b.bonds[pet],f=friends[pet],a=node(d,'article','');
  node(a,'h3',api.petName(pet)+' · '+rank(v.xp)+' '+v.xp+'/18');
  node(a,'p',f[0]+' · '+f[1]+' to gain extra trust on a defeat. Visit the lodge after an outing. At 5 trust your companion circles you. At 15 it helps once per road under 32% health. '+rescue(pet));
 }
 const q=paths[m.classId];
 if(q){
  const art=node(d,'article','');node(art,'h3',q[0]+' · '+(b.routes[m.classId].toString(2).split('1').length-1)+' / 8');
  node(art,'p','Your signature route · '+q[1]);
  const pass=node(d,'article','');node(pass,'h3','Road crossings · '+b.shortcuts.toString(2).replaceAll('0','').length+' / 8');
  node(pass,'p','Each region has an optional route. Strike a split seam twice, step back to shoot a bronze ring or stand still to awaken the three carved lines. Once open, anyone can cross.');
  crossings.forEach(([kind,label],i)=>{
   const ways=[[kind,label],otherWays[i]].filter(q=>q&&trained(m.classId,q[0])).map(q=>q[1]);
   if(ways.length||(b.shortcuts&1<<i))node(pass,'p',region[i]+' · '+(b.shortcuts&1<<i?'Open':ways.join(' or ')));
  });
  for(const k of families[m.classId])node(art,'p',k[0].toUpperCase()+k.slice(1)+' · '+techniques[k][0]+' in any field archive.');
  node(art,'p','All paths reach the same page. You can also use the handwheel and lever or the crawl space.');
 }
}
root.BFRoad={read,book,tick,hall,open,interact,guidance,partyTick,peerBegin,wire,receive,sites,otherWays,families,techniques,crossings,paths,mark,friends,greet,petWin};
if(typeof module!=='undefined')module.exports=root.BFRoad;
})(globalThis);
