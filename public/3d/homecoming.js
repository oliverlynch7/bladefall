// First clears are banked by the campaign. These are transient performances, never reward writers.
window.BFHomecoming=(()=>{
 const scenes=[
  ['Bellbridge is free','Thomas and your neighbors made it inside.',[-94,177,661,0,68,-103]],
  ['Ironwake Forge reopens','The Smith is back from Hollow Canyon.',[-390,113,111,-601,56,208]],
  ['The high road reopens','Take the north lift to Frostfell. Find Professor Ellis.',[-325,192,-1425,-463,145,-1760]],
  ['The freight line reopens','Foreman Bram can take you to Emberdeep. Find him behind the bell.',[115,198,-1499,0,168,-1795]],
  ['Tidewatch lowers the bridge','Emberdeep iron holds the winch. The harbor is open.',[698,171,-16,1140,54,-88]],
  ['Sails on the horizon','The Sunspire ferry has returned to Tidewatch.',[1822,150,-181,1920,86,-841]],
  ['The last signal','The sentries have marked the road to Duskmoor.',[305,168,-1459,463,158,-1765]],
  ['The long watch is over','Every bell in the valley is ringing for you.',[108,274,610,0,122,-375]]
 ];
 const thanks=['You got us through the gate!','I can hear the forge again.','My brother came home from the Keep.','You opened the mountain pass!','First ship in months. Thank you!','The coast is safe again!','Come home safe from Duskmoor.','You brought them all home.'];
 let clock=0,night=0,panel;
 const ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
 function hammer(t){
  const u=t%1.48;
  return .001+.999*ease((u-.24)/.78)*(1-ease((u-1.02)/.24));
 }
 function chime(tone){
  for(const [f0,dur,vol] of [[158,3.1,.042],[317,2.45,.038],[379,1.9,.025],[623,1.2,.018],[855,.8,.012],[1340,.25,.013]])tone({f0,dur,vol});
 }
 // Take this journey's cast before openHub creates its own story state.
 // A previous playthrough's journal must never resolve a current rescue.
 function evacuees(g){
  const f=g?.storyState?.flags||{};
  const people=[['thomas',-53,26]];
  if(f['event.home.awning'])people.push(['roadbaker',52,26],['townkite',35,-52],['townskip',-31,-55]);
  else people.push(['roadcook',53,38]);
  if(f['beth.rescued'])people.push(['beth',-48,95],['bethBrother',41,100]);
  return people;
 }
 function prisoners(g){
  // Read this run before openHub replaces the area and its rescue flags.
  const f=g?.storyState?.flags||{},group=[];
  if(f['lc.north'])group.push(['anvil',-17,60],['canyon_north',-90,37]);
  if(f['lc.rescue'])group.push(['ruth',-37,-62]);
  if(f['lc.south'])group.push(['canyon_south',-106,-43],['canyon_south_b',-164,4]);
  if(f['lc.extra'])group.push(['canyon_extra',-196,-69],['canyon_extra_b',-212,67]);
  return group;
 }
 // The dungeon visit marker is reset on entering the duel. Use the
 // chapter state and the same first-visit rule as the rescue upstairs.
 function survivors(g,m){
  const f=g?.storyState?.flags;
  if(!f?.['kd.transfer']||!f['kd.free'])return [];
  const stylist=m?.bellbridge&&!(m.zoneMax>2)&&!m.zoneDone?.keep;
  return ['prison_escape0','prison_escape1',stylist?'keeper':'prison_escape2','prison_escape3'];
 }
 function keepParty(g,m){
  const people=survivors(g,m);
  if(g.storyState?.flags?.['rk.breach.done'])people.push('keep_escape0','keep_escape1','keep_escape2');
  // Two ranks inside the gate, with the Stylist just beside the hero.
  const lanes=[[-89,32],[-99,-38],[-24,57],[-28,-55],[-164,-62],[-184,0],[-160,63]];
  return people.map((id,i)=>[id,...lanes[i]]);
 }
 function arrivalLine(s,line){
  if(s.zone===1&&s.people?.some(([id])=>id==='canyon_extra'))return 'Both prisoners from the west shelf made it home.';
  if(s.zone!==0||!s.people)return line;
  const family=s.people.some(([id])=>id==='roadbaker'),pair=s.people.some(([id])=>id==='bethBrother');
  if(pair&&family)return 'May’s children and Beth’s brother made it through the gate.';
  if(pair)return 'Beth and her brother came through together.';
  if(family)return 'May and both children made it through with Thomas.';
  return line;
 }
 function arrive(g,zone,bonus,found,seals=0,people=null){
  if(!g?.hubArt?.city)return;
  g.homecoming={zone,bonus,found,seals,elapsed:0,x:g.p.x,z:g.p.z,people};
  if(!window.__BF3?.MP?.active&&window.BFTransit?.routes[zone]?.home&&g.gates){
   g.inbound=g.gates.find(q=>q.zi===zone&&q.open&&!q.side);
  }
 }
 function hide(){panel?.remove();panel=null}
 function show(s){
  hide();
  const [title,line]=scenes[s.zone];
  panel=document.createElement('aside');
  panel.id='homecoming';panel.role='status';
  for(const [tag,text] of [['strong',title],['span',arrivalLine(s,line)],['small','+'+s.bonus+' gold'+(s.seals?'  ·  +2 Supply Crates at the Waystone':'')+(s.found?'   ·   '+s.found.name:'')+'   ·   Saved']]){
   const el=document.createElement(tag);el.textContent=text;panel.append(el);
  }
  document.body.append(panel);
 }
 // The incoming shot and the reward line both need time to read. Delay
 // queued presentations only. The game has already granted the rewards.
 function presenting(g){
  const s=g?.hub&&g.homecoming;
  return !!s&&s.elapsed<(s.cut?3.2:5.9);
 }
 function step(g,dt,meta,tone,noise){
  clock=(clock+dt)%360;
  night=ease((-Math.cos(clock*Math.PI/180)+.19)/.87);
  const city=g?.hubArt?.city;
  if(!city){
   if(panel)hide();
   if(g?.bruteArena&&g.portal&&!g.hub&&!g.bossRush&&g.area<0&&meta.bellbridge&&!meta.zoneDone?.outskirts){
    const s=g.gateWelcome??={elapsed:0,x:g.p.x,z:g.p.z,people:evacuees(g)};
    if(!window.__BF3?.MP?.active)g.portal.z=-1062;
    if(!s.elapsed)chime(tone);
    s.elapsed+=dt;
   }
   return;
  }
  const t=g.time||0;
  if(city.smith&&!window.BFHubDialogue?.active&&!meta.reduceMotion){
   const atForge=g.homecoming?.zone===1&&!g.homecoming.cut&&g.homecoming.elapsed<3.7&&!g.inbound&&!g.transit;
   const d=atForge?110:Math.hypot(g.p.x+555,g.p.z-348);
   if(d<355&&d>57&&t%1.48>=1.26&&(t-dt)%1.48<1.26){
    const v=(355-d)*.00009;
    noise({f0:1100,f1:270,dur:.09,vol:v});
    tone({f0:965,vol:v,dur:.39});tone({f0:2080,vol:v*.34,dur:.17});
   }
  }
  const s=g.homecoming;
  if(!s||s.elapsed>=9){if(panel)hide();return}
  if(g.inbound||g.transit||window.BF_LOADING?.active||window.BFPortalTravel?.blocking)return;
  if(!s.elapsed){
   if(meta.reduceMotion||meta.camMode==='fps'||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)s.cut=true;
   show(s);if(s.zone!==1)chime(tone);
   if(!s.cut)panel.classList.add('film');
  }
  if(s.cut||s.elapsed>=3.7)panel?.classList.remove('film');
  s.elapsed+=dt;
  if(s.elapsed>=9||(!presenting(g)&&(window.BFChestReveal?.pending||window.BFProgressCelebration?.presenting)))hide();
 }
 function camera(g,mode,meta){
  if(g?.gateWelcome&&!g.hub&&mode==='play'&&!meta.reduceMotion&&meta.camMode!=='fps'&&!window.__BF3?.MP?.active){
   const gate=g.gateWelcome;
   if(Math.hypot(g.p.x-gate.x,g.p.z-gate.z)>6)gate.cut=true;
   if(!gate.cut&&gate.elapsed<2.7){
    const f=ease(gate.elapsed/2.7);
    return {from:[-120+f*69,154-51*f,-135-216*f],look:[0,88+f*23,-936],fov:51};
   }
  }
  const s=g?.hub&&g.homecoming;
  if(!s||s.elapsed>=3.7||!s.elapsed||s.cut||mode!=='play'||meta.reduceMotion||meta.camMode==='fps')return;
  if(Math.hypot(g.p.x-s.x,g.p.z-s.z)>6){s.cut=true;return}
  if(s.zone===0){
   const u=ease(s.elapsed/3.7);
   return {from:[s.x-49+u*43,102+u*105,s.z+156-11*u],look:[s.x,43+u*37,s.z-79-u*153],fov:56};
  }
  if(s.zone===2){
   const lift=g.gates?.find(q=>q.zi===3&&q.open&&!q.side);
   if(lift){
    const f=ease(s.elapsed/3.7),y=lift.y||72;
    return {from:[lift.x+138-109*f,y+79+97*f,lift.z+311-61*f],
     look:[lift.x+18-18*f,y+47+65*f,lift.z+92-111*f],fov:55+4*f};
   }
  }
  const shop=s.zone===1&&g.hubArt?.city?.houses?.find(q=>q.id==='anvil');
  if(shop){
   const u=ease(s.elapsed/3.7);
   return {from:[shop.dx+249-105*u,118-53*u,shop.dz+91+24*u],look:[shop.dx+34,68-24*u,shop.dz-25],fov:54-6*u};
  }
  const [x,y,z,tx,ty,tz]=scenes[s.zone][2],u=ease(s.elapsed/3.7);
  return {from:[x+(tx-x)*u*.12,y-35*u,z+(tz-z)*u*.12],look:[tx,ty,tz],fov:54};
 }
 function dismiss(){
  const g=window.__BF3?.G,s=g?.homecoming||g?.gateWelcome;if(s&&!g.inbound&&!g.transit){s.cut=true;panel?.classList.remove('film');}
 }
 for(const event of ['pointerdown','keydown','wheel'])window.addEventListener(event,dismiss,{passive:true});
 window.addEventListener('mousemove',e=>{if(document.pointerLockElement&&Math.abs(e.movementX)+Math.abs(e.movementY)>1)dismiss()});
 return {arrive,evacuees,prisoners,survivors,keepParty,presenting,step,camera,hide,thanks,hammer,get phase(){return clock/360},get night(){return night}};
})();
