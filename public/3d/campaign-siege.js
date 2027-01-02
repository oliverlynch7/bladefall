/* Approach encounters. The runtime is per entry, never part of a character or checkpoint.
   Party movement and reinforcements are host-owned. Solo set pieces share the expedition
   rules (rides, the Sunken Fleet and camera control all belong to one local player). */
(function(root){
'use strict';
const {abs,hypot,min,max,sin,cos,atan2}=Math;
const dist=(a,b)=>hypot(a.x-b.x,a.z-b.z);
const point=(x,z,y=0)=>({x,z,y});
const near=(a,b,r,h=70)=>dist(a,b)<r&&abs(a.y-b.y)<h;
const alive=e=>e&&e.hp>0&&!e.dead&&!e.downed;
const clamp=x=>min(1,max(0,x));
const engaged=e=>alive(e)&&e.active&&!e.encReturning;
const fighting=e=>root.BFCampaignElites?.dangerous(e)||e.guardPlanted||e.stunT>0||e.ceState&&e.ceState!=='hunt';
const inScene=(g,s)=>!!s&&g.expedition===s.run&&g.enemies===s.run.scene&&g.area>=0&&!g.hub&&!g.trial&&!g.side;
const guards=(g,test)=>g.enemies.filter(e=>e.encounter&&engaged(e)&&!e.boss&&test(e));
const amber='#ffd392',ice='#9de8ff',jade='#91f0c4',voidLight='#dfb2ff';
function install(g,party){
 const r=g.expedition;
 if(!r||r.i<0||r.i>15||g.area<0||r.scene!==g.enemies)return;
 const s=g._siege={run:r,i:r.i,party,age:0,used:new Set(),formations:[],props:[],effects:[],actors:[],swing:g.p.swingId};
 // Use actual settled soldiers. A guard on the floor below is never a reinforcement.
 const groups=new Map();
 for(const e of g.enemies){
  if(!e.encounter||!e.encJob||e.boss||e.legendGuardian||e.immobile||!alive(e))continue;
  if(!groups.has(e.encounter))groups.set(e.encounter,[]);
  groups.get(e.encounter).push(e);
 }
 for(const [id,members] of groups){
  if(members.length<2)continue;
  const caster=members.find(e=>e.encJob==='caster'),guard=members.find(e=>e.encJob==='guard');
  const runner=members.find(e=>e.encJob==='runner')||members.find(e=>e.encJob==='predator');
  const reserve=runner&&members.find(e=>e!==runner&&abs(e.y-runner.y)<82&&dist(e,runner)<610);
  const squad={id,members,caster,guard,runner,reserve};
  if(!party&&runner&&reserve)reserve._reserveFor=runner;
  s.formations.push(squad);
 }
 if(party)return s;
 // Anchor props to the same floor as the corresponding encounter.
 const prop=(kind,x,z,y=0)=>s.props.push({kind,x,z,y});
 switch(s.i){
  case 1: for(const q of [[-413,-1020],[-643,-1440],[-611,-1790],[-345,-2700],[2275,-1480]])prop('fern',...q);break;
  case 2: prop('crag',-1174,-1035);prop('crag',-832,-1500);prop('crag',-705,-3720);break;
  case 3: prop('crag',-958,-1860);prop('crag',1050,-3650);break;
  case 4: prop('brazier',548,-1070,150);prop('brazier',-416,-3640);break;
  case 5: prop('chain',-1070,-2050,180);prop('chain',258,-3820,0);break;
  case 6: prop('shelter',-2010,-1372,220);prop('shelter',165,-4560,740);break;
  case 7: prop('ice',100,-1430,240);prop('ice',-1295,-2270,300);prop('ice',-30,-3530,180);break;
  case 8: prop('sluice',-80,-1540,100);prop('sluice',-25,-3890,100);break;
  case 9: prop('valve',-1000,-3470,120);prop('valve',1180,-3190,260);prop('valve',2250,-4790,400);break;
  case 12: prop('mirror',-1010,-2435,345);prop('mirror',1095,-2060,350);prop('mirror',-1365,-1980,180);break;
  case 13: prop('folio',-1050,-1400,60);prop('folio',0,-2835,300);prop('folio',-965,-3740,440);break;
 }
 return s;
}
function text(api,q,msg,tint=amber){api.tag(q.x,q.y+(q.h||38)+20,q.z,msg,tint)}
function cue(s,msg,who='',ttl=3.15,lesson=null){
 if(s.cue?.who==='Abyss King'&&who!=='Abyss King')return;
 s.cue={msg,who,until:s.age+ttl,lesson};
}
function fx(s,kind,q,life,more){
 const f={kind,x:q.x,z:q.z,y:q.y,life,t:0,...more};s.effects.push(f);return f;
}
function once(s,key){if(s.used.has(key))return false;s.used.add(key);return true}
function daze(e,t){
 if(!alive(e)||e.boss||!e.encounter)return;
 e.stunT=max(e.stunT||0,t);e._siegeOpen=t+1.45;
}
function crush(g,q,r,t,api){
 for(const e of guards(g,e=>near(e,q,r,63))){
  daze(e,t);text(api,e,'STAGGERED',ice);
 }
}
function hit(g,q,api,k,name){
 const p=g.p;
 if(p.invuln>0||p.dodgeTimer>0||p.hp<=1||g._tutorialSafe)return;
 api.hit(k,q,name);
}
// A wounded scout runs to a real ally. Cutting him off before he reaches that ally
// breaks their formation. No extra bodies, drops or repeatable summon loop.
function squads(g,s,api){
 for(const f of s.formations){
  const {runner:r,reserve:b,caster:c,guard:a}=f;
  if(r&&b&&!f.called&&engaged(r)&&r.hp<r.maxHp*.63&&alive(b)&&near(r,b,540,72)&&api.clear(r,b)){
   f.called=true;r._relay={to:b,until:s.age+3.4,hp:r.hp};text(api,r,'CALLING FOR HELP');
  }
  if(r?._relay){
   const call=r._relay;
   if(!engaged(r)||!alive(b)||r.hp<call.hp||s.age>call.until||!near(r,b,575,90)){
    r._relay=null;
    if(alive(b)){b._siegeOpen=2.4;text(api,b,'ISOLATED',jade)}
   }else if(dist(r,b)<100&&api.clear(r,b)){
    r._relay=null;b.dropT=0;b.active=true;b._rally=s.age+3;
    api.fx('heavyhit',.35);text(api,b,'TO ARMS');
   }
  }
  if(!engaged(a)||!engaged(c)||!near(a,c,370,74)||!api.clear(a,c))continue;
  // When a ranged ally starts casting, the sentry actively covers the line of fire.
  if(c.shotW>0||c.ceState==='wind'||c.shootT>0&&c.shootT<.8)a._escortUntil=s.age+1;
  if(a._escortUntil>s.age)a._ward=c;
 }
}
function order(g,e,dt,speed,move,clear){
 const s=g._siege;
 if(!s||!(speed>0)||!engaged(e)||fighting(e)||!e.encounter||e.tauntT>0||e.petTauntT>0)return false;
 if(!s.party&&e.encounter==='rescue-clearing'&&e.hp===e.maxHp&&dist(e,g.p)>170&&dist(e,g.p)<540){
  // Boars stalk on opposite sides of the brush, then rush in together.
  e._stalk??=s.age;
  if(s.age-e._stalk<2.35){
   const a=atan2(g.p.x-e.x,g.p.z-e.z)+(e.x<2500?1:-1)*.98;
   move(e,sin(a),cos(a),speed*.71,dt,192,true);return true;
  }
 }
 const relay=e._relay,ward=e._ward,p=g.p;
 let q;
 if(relay&&alive(relay.to)&&s.age<relay.until)q=relay.to;
 else if(ward&&engaged(ward)&&s.age<e._escortUntil&&near(e,ward,370,74)&&!s.party){
  const d=dist(ward,p);
  if(d<122||d>570||!clear(ward,p))return false;
  q=point(ward.x+(p.x-ward.x)*79/d,ward.z+(p.z-ward.z)*79/d,ward.y);
 }else return false;
 const d=dist(e,q);
 if(d<23||abs(e.y-q.y)>75||!clear(e,q))return false;
 const dx=(q.x-e.x)/d,dz=(q.z-e.z)/d;
 root.BFEnemyFacing?.turn(e,dx,dz,dt);
 move(e,dx,dz,speed*(relay?1.14:1),dt,d,true);return true;
}
function strike(g,e,src,tag){
 const s=g._siege;
 if(!s||!e.encounter||!alive(e)||e.boss)return 1;
 if(e._siegeOpen>0&&src===g.p){
  e._siegeOpen=0;tag(e.x,e.y+e.h+18,e.z,'OPEN',jade);return 1.45;
 }
 if(src===g.p&&!s.party&&(s.hidden||s.ambush>s.age)){
  s.hidden=false;s.ambush=0;s.loud=s.age+2;tag(e.x,e.y+e.h+18,e.z,'AMBUSH',jade);return 1.65;
 }
 // Flanking a screen or staggering the guard leaves the caster vulnerable.
 if(e.encJob==='caster'&&src&&Number.isFinite(src.x)){
  const a=s.formations.find(f=>f.caster===e)?.guard;
  if(engaged(a)&&a._ward===e&&a._escortUntil>s.age&&near(a,e,155,53)&&!(a.stunT>0)&&a._command?.kind!=='interpose'){
   const d=dist(src,e)||1,x=(src.x-e.x)/d,z=(src.z-e.z)/d,u=a.x-e.x,v=a.z-e.z;
   if(u*x+v*z>12&&u*x+v*z<d-10&&abs(u*z-v*x)<36){
    if(!(a._screen>s.age)){tag(a.x,a.y+a.h+15,a.z,'SCREENED',ice);a._screen=s.age+1}
    return .7;
   }
  }
 }
 return 1;
}
function hidden(g,e,p){
 const s=g._siege;
 if(!s||s.party||p!==g.p||!e.encounter||e.hp<e.maxHp)return false;
 const scout=e._reserveFor;
 if(alive(scout)&&!scout._relay&&scout.hp>=scout.maxHp*.63&&!e.active&&dist(p,e)>265&&dist(p,scout)<dist(p,e))return true;
 return !!(s.hidden&&dist(p,e)>100||s.i===14&&s.shadow&&dist(p,e)>126);
}
function projection(g,s,msg,api,side=1){
 const p=g.p,a=Number.isFinite(g.camYaw)?g.camYaw:p.yaw||0;
 const x=p.x+sin(a)*159+cos(a)*side*89,z=p.z+cos(a)*159-sin(a)*side*89;
 const king={...point(x,z,p.y+26),type:'king',hp:1,maxHp:1,active:true,h:130,r:28,yaw:atan2(p.x-x,p.z-z),projection:true,alpha:0,t:0};
 // Orders reach only the patrol in earshot. A projection cannot call a guard
 // through a locked door, alert another floor or break a disguise.
 if(s.i!==14)for(const e of guards(g,e=>near(p,e,440,72)&&api.clear(p,e))){
  e._rally=s.age+3.6;
  fx(s,'command',king,1.2,{to:e});
 }
 s.actors.push(king);s.king=king;cue(s,msg,'Abyss King',4.1);
 api.fx('atk2',.32);
}
function cast(g,s,api){
 if(!s.king)return;
 const a=s.king;
 a.at??=s.age;a.t=s.age-a.at;a.alpha=.78*min(clamp(a.t*2.7),clamp((4.4-a.t)*1.6));
 a.yaw=atan2(g.p.x-a.x,g.p.z-a.z);
 if(a.t>4.4){s.actors=s.actors.filter(x=>x!==a);s.king=null}
}
function actors(g){
 const group=inScene(g,g?._siege)?g._siege.actors:null;
 const squad=g?.ascent?.hall||g?.shift||g?.sortie,column=squad?.actors;
 return column?.length&&squad.scene===g.enemies?(group?.length?group.concat(column):column):group;
}
function stand(g,s,api){
 const p=g.p,r=g.rescue;
 if(r&&!r.escaped&&r.freed&&!s.roof&&p.x>-987){
  s.roof=fx(s,'roof',point(-785,780,90),3.9);
  api.fx('wallbreak',.66);
  // Only the scorched half of the descending ramp is obstructed. No new permanent wall.
  cue(s,'Follow Thomas around the burning rafters.','',3.15,'escape');
 }
 // Clear the warning once the player reaches the road or retreats inside.
 if(s.cue?.lesson==='escape'&&(p.x>-630||p.x<-995||r?.escaped))s.cue=null;
 const roof=s.roof;
 if(roof&&roof.t>=.7&&roof.t<3.7&&p.x>-895&&p.x<-697&&p.z<810&&p.onGround){
  p.z=min(820,p.z+152*api.dt);
 }
 if(p.z<-726&&p.z>-1340&&abs(p.x)<1040&&once(s,'fire')){
  const east=p.x>0;
  for(let n=0;n<6;n++)fx(s,'fire',point((east?1:-1)*(88+n*81),-1160+sin(n*4)*41),5.6,{delay:.42+n*.52});
  cue(s,'The thatch is catching. Jump the flames or skirt the carts.');
  api.fx('wallbreak',.48);
 }
 for(const f of s.effects)if(f.kind==='fire'&&f.t>f.delay&&f.t<f.delay+2.5){
  s.danger=true;
  if(!s.singed&&near(f,p,52,38)){s.singed=true;hit(g,f,api,.045,'Burning thatch')}
  for(const e of guards(g,e=>near(e,f,69,55)))daze(e,.45);
 }
}
function woods(g,s,api){
 const p=g.p;
 if(s.swung&&s.hidden)s.ambush=s.age+1.1;
 if(s.swung||p.hurtFlash>0)s.loud=s.age+1.7;
 const conceal=s.props.some(q=>near(p,q,92,54))&&!(s.loud>s.age)&&!(p.dodgeTimer>0);
 if(conceal&&!s.hidden)text(api,p,'CONCEALED',jade);
 if(conceal)for(const e of guards(g,e=>e.encounter==='forest-search'&&e.hp===e.maxHp&&dist(e,p)>145&&!fighting(e))){
  e.active=false;e.dropT=.4;
 }
 s.hidden=conceal;
 if(p.z<-885&&once(s,'stalk'))cue(s,'Hide in the tall ferns. Strike from cover.');
 if(p.z<-2480&&once(s,'orders'))projection(g,s,'You saved a village. I have an army.',api);
}
// A projectile is locked to a location after the draw. Test the actual swept segment
// against the stones, walls, soldiers and player, in order along the flight.
function segment(a,b,q,r){
 const x=b.x-a.x,z=b.z-a.z,l=x*x+z*z||1,u=clamp(((q.x-a.x)*x+(q.z-a.z)*z)/l);
 return hypot(q.x-a.x-u*x,q.z-a.z-u*z)<r?u:Infinity;
}
function hunt(g,s,api){
 const p=g.p;
 const perches=s.i===2?[[-997,-1068,0],[-807,-1835,0],[-488,-3920,0]]:[[-1040,-1940,0],[1040,-3470,0]];
 if(g.canyon?.survey&&s.i===3&&!g.storyState?.flags['lc.entry'])perches.push([969,-735,310]);
 for(const [j,[x,z,y]]of perches.entries()){
  const exposed=s.i===3&&j===2;
  if(s.archer||s.cool>s.age||!p.onGround||!near(p,point(x,z,y),459,75)||p.z>z+(exposed?451:206)||!once(s,j))continue;
  if(exposed)cue(s,'The Marksman can see the high rope. Keep moving.','The hanging survey');
  const a={...point(x,z,y+45),type:'archer',hp:1,maxHp:1,active:true,h:78,r:24,shotW:1.75,shotAim:{},yaw:0,age:0};
  s.actors.push(a);s.archer=a;s.danger=true;
  if(!j)cue(s,s.i===2?'The Marksman has the ridge. Get behind stone.':'Lead her shot into the cage guards.','Hollow Canyon');
 }
 const a=s.archer;if(!a)return;
 a.age+=api.dt;s.danger=true;a.shotW=max(0,1.75-a.age);a.shotReleaseT=a.age>1.75?max(0,2.14-a.age):0;
 if(!a.aim||a.age<1.04){
  a.yaw=atan2(p.x-a.x,p.z-a.z);a.aim=point(p.x,p.z,p.y+22);
 }
 if(!a.fired&&a.age>=1.75){
  a.fired=true;api.fx('atk2',.7);
  const q=point(a.x,a.z,a.y+48),d=max(1,dist(q,a.aim));
  fx(s,'arrow',q,d/770+.035,{vx:(a.aim.x-a.x)*770/d,vz:(a.aim.z-a.z)*770/d,vy:(a.aim.y-q.y)*770/d});
 }
 if(a.age>2.95){s.cool=s.age+1.9;s.actors=s.actors.filter(x=>x!==a);s.archer=null}
}
function arrow(g,s,f,api){
 const dt=api.dt,p=g.p,q=point(f.x+f.vx*dt,f.z+f.vz*dt,f.y+f.vy*dt);
 let target=null,first=Infinity;
 for(const a of [...s.props,...guards(g,()=>true),p]){
  const stone=a.kind==='crag',u=segment(f,q,a,stone?52:(a.r||16)+7);
  if(u>=first)continue;
  const h=f.y+f.vy*dt*u-a.y;
  if(h<0||h>(stone?138:(a.h||42)+12))continue;
  first=u;target=a;
 }
 if(!target&&!api.clear({...f,y:f.y-22},{...q,y:q.y-22})){target=q;first=1}
 if(target){
  f.t=f.life;
  if(target===p)hit(g,f,api,.09,'Hollow Marksman');
  else if(target.encounter){daze(target,2.8);text(api,target,'PINNED',amber)}
  else api.fx('wallbreak',.35);
  api.burst(f.x,f.y,f.z,amber,8);
 }
 Object.assign(f,q);
}

// Broken Walls and the Dungeons. Attack beside hanging hardware, or lead a patrol
// through it as the retaining link breaks. No new interaction key.
function keep(g,s,api){
 const p=g.p;
 if(p.z<-(s.i===4?540:1220)&&once(s,'intro')){
  cue(s,s.i===4?'Strike beside a fire basket to spill it on the garrison.':'Strike a chain to drop the cage on the jailers.');
 }
 for(const q of s.props){
  if(q.spent||!near(p,q,155,70)||!s.swung)continue;
  q.spent=true;api.fx('wallbreak',.66);
  fx(s,q.kind==='chain'?'cage':'spill',q,2.4);
 }
 for(const f of s.effects){
  if(f.kind==='cage'&&f.t>.39&&!f.hit){
   f.hit=true;crush(g,f,230,3.6,api);api.burst(f.x,f.y+3,f.z,ice,16);
  }
  if(f.kind==='spill'&&f.t>.25&&f.t<1.65){
   for(const e of guards(g,e=>near(e,f,203,75)))daze(e,.84);
  }
 }
 if(s.i===5&&p.z<-2580&&once(s,'orders'))projection(g,s,'Seal the exits. I want those prisoners back.',api);
}
function frost(g,s,api){
 const p=g.p;
 for(const q of s.props){
  if(q.kind==='shelter'){
   const crown=q.y>600;
   // This is the existing single gust at each shelter. Never start a
   // second timer in the lift wind system or shove a jumping climber.
   if(!near(p,q,630,94)||crown&&(p.y>760||p.z< -4755))continue;
   const screened=crown&&g.storyState?.flags?.['ff.stay.ridge'];
   if(screened||root.BFWhiteout?.sheltered(g))continue;
   if(!q.gale){
    q.gale=fx(s,'gale',q,8,{sign:crown?-1:1,warning:crown?1.15:0});
    cue(s,crown?'Crosswind! Take cover by the trail sign.':'Move behind the broken wall to escape the crosswind.');
   }
   if(q.gale.t>=q.gale.life||q.gale.t<q.gale.warning)continue;
   const sign=q.gale.sign,wake=a=>abs(a.z-q.z)<105&&(a.x-q.x)*sign>(crown?4:-30)&&(a.x-q.x)*sign<255;
   s.danger=true;
   if(wake(p)){if(!s.cover)text(api,p,'SHELTER',ice);s.cover=true}
   else {s.cover=false;s.dx=sign*104*(.62+.38*cos(s.age*2.7))}
   for(const e of guards(g,e=>near(e,q,490,70)&&!wake(e)))e.slowT=max(e.slowT||0,.34);
  }else if(!q.spent){
   if(!q.split&&p.onGround&&near(p,q,143,30)){
    q.split=fx(s,'split',q,3);api.fx('wallbreak',.27);
    if(once(s,'crack'))cue(s,'The ice is cracking. Jump or lead the patrol onto it.');
   }
   if(!q.split)continue;
   s.danger=true;
   if(q.split.t>=1.48){
    q.spent=true;
    api.burst(q.x,q.y+3,q.z,ice,22);api.fx('wallbreak',.68);
    crush(g,q,162,3,api);
    if(near(p,q,142,33)&&p.onGround){hit(g,q,api,.07,'Splitting ice');s.chill=s.age+1.5}
   }
  }
 }
 if(s.chill>s.age){s.dx=-g.p.vx*.38;s.dz=-g.p.vz*.38}
 if(s.i===7&&p.z<-3010&&once(s,'orders'))projection(g,s,g.storyState?.flags?.['ic.free']?'You freed Ellis. What has he told you?':'Who taught a farmhand to break my lines?',api);
}
function forge(g,s,api){
 const p=g.p;
 for(const q of s.props){
  if(q.kind==='sluice'){
   if(!q.flood&&near(p,q,445,78)){
    q.flood=fx(s,'lava',q,7.5,{sign:q.z>-2000?1:-1});
    cue(s,'Molten iron! Jump the stream or draw the guards across it.');api.fx('heavyhit',.57);
   }
   const f=q.flood;
   if(!f||f.t>=f.life||f.t<1.35)continue;
   const x=q.x+f.sign*(-335+(f.t-1.35)*108);
   const touch=a=>abs(a.x-x)<54&&abs(a.z-q.z)<265&&abs(a.y-q.y)<33;
   for(const e of guards(g,touch))daze(e,.75);
   if(touch(p)&&!f.hit){hit(g,f,api,.08,'Molten iron');f.hit=true}
   if(near(p,q,465))s.danger=true;
  }else if(!q.spent&&near(p,q,280)){
   if(once(s,'steam'))cue(s,'Strike a brass valve to blast the line with steam.');
   if(!near(p,q,150)||!s.swung)continue;
   q.spent=true;api.fx('wallbreak',.56);fx(s,'steam',q,3);
   for(const e of guards(g,e=>abs(q.x-e.x)<196&&abs(q.z-e.z)<480&&abs(q.y-e.y)<82)){
    daze(e,2.7);text(api,e,'SCALDED',amber);
   }
   api.mana(15);
  }
 }
 if(s.i===9&&p.z<-4050&&once(s,'orders'))projection(g,s,g.storyState?.flags?.['gf.evacuated']?'You saved my workers. Who is guarding Briar Town?':'The western forge has fallen. Send the reserve to Briar Town.',api);
}
// Both riding the breaker and diving from the buoy enter the same
// adventure. Retire the live wave before the shore simulation pauses.
function finishBreaker(g){
 const s=g._siege,w=s?.wave;
 if(s?.i!==10||!w||w.hit||w.t>=w.life)return;
 w.hit=true;w.t=w.life;
 if(s.cue?.who==='Storm Coast')s.cue=null;
}
function storm(g,s,api){
 const p=g.p;
 if(s.i===10){
  // A wave intersects the optional dive lane, away from Otto and the quest ship.
  // Only wading into the current opts into the existing, immediately escapable dive.
  if(!s.wave&&near(p,point(-255,-539,30),260,68)&&p.x< -158&&!g.voyage&&g.expedition.dive){
   s.wave=fx(s,'wave',point(-252,-1020,30),5.6);
   cue(s,'Jump the wave to stay ashore. Ride it to dive.','Storm Coast',3.7);
   api.fx('heavyhit',.46);
  }
  const w=s.wave;
  if(!w||w.t>=w.life)return;
  s.danger=!w.hit;w.z=-866+max(0,w.t-1.34)*161;
  if(!w.hit&&abs(p.x-w.x)<194&&abs(p.z-w.z)<44&&p.z<-385){
   // Resolve the leading edge once. Landing in the foam after clearing it is safe.
   if(p.dodgeTimer>0||!p.onGround||abs(p.y-w.y)>37){
    w.hit=true;cue(s,'Clear of the breaker!','',1.25);return;
   }
   finishBreaker(g);api.burst(p.x,p.y+36,p.z,ice,20);api.dive();
  }
 }else{
  for(const [j,q]of [point(586,-1630,338),point(-967,-2325,439),point(454,-3355,661),point(786,-4020,761)].entries()){
   if(!near(p,q,350,93)||!p.onGround||!once(s,j))continue;
   fx(s,'bolt',p,2.37);
   if(once(s,'sky'))cue(s,'Move when the sparks gather. Lightning can stun the Legion.');
  }
  for(const f of s.effects){
   if(f.kind!=='bolt'||f.hit)continue;
   s.danger=true;
   if(f.t<1.75)continue;
   f.hit=true;api.fx('heavyhit',.68);api.burst(f.x,f.y+24,f.z,ice,22);
   crush(g,f,152,3,api);if(near(p,f,71,95))hit(g,f,api,.09,'Lightning');
  }
 }
}
function palace(g,s,api){
 const p=g.p;
 if(s.i===12){
  for(const q of s.props){
   if(!near(p,q,415))continue;
   if(once(s,'light'))cue(s,'Stand in the mirror light to reflect enemy spells.');
   if(near(p,q,122,50)){
    s.mirror=q;
    if(!q.known){q.known=true;text(api,p,'REFLECT',amber)}
   }
  }
 }else{
  // Loose leaves can be banked in a single attack or allowed to scatter.
  for(const q of s.props){
   if(!near(p,q,292,64)||q.spent)continue;
   if(!q.pages){
    q.pages=fx(s,'pages',q,11);
    if(once(s,'paper'))cue(s,'Catch the gold pages and strike to silence the sentries.');
   }
   const f=q.pages;
   if(f.t>=f.life){q.spent=true;continue}
   for(let j=0;j<5;j++){
    const page=leaf(f,j);
    if((f.bits||0)&1<<j||!near(p,page,69,92))continue;
    f.bits=(f.bits||0)|1<<j;s.pages=(s.pages||0)+1;api.mana(5);text(api,p,'✦ '+s.pages,amber);
   }
  }
  if(s.swung&&s.pages){
   const n=s.pages;s.pages=0;
   for(const e of guards(g,e=>near(e,p,430,80))){
    if(e.encJob==='caster'){daze(e,1+n*.55);text(api,e,'SILENCED',amber)}
    else e.slowT=max(e.slowT||0,1+n*.4);
    fx(s,'ray',p,.6,{to:e});
   }
  }
  if(p.z<-3250&&once(s,'orders'))projection(g,s,'Burn the records. Leave them no path to me.',api);
 }
}
function leaf(f,j){const a=j*1.25664+f.t*.84;return point(f.x+cos(a)*113,f.z+sin(a)*113,f.y+32+12*sin(3*a))}
// Palace arcanists use contact spells as well as traveling projectiles.
function reflect(g,e){
 const s=g._siege;
 if(!s?.mirror||!near(g.p,s.mirror,122,52)||!engaged(e)||e.ceKind!=='palace_cross')return false;
 daze(e,2.25);fx(s,'ray',g.p,.53,{to:e});return true;
}
function intercept(g,q,burst){
 const s=g._siege,p=g.p,m=s?.mirror;
 if(s?.i===2||s?.i===3){
  if(q.life>0&&s.props.some(b=>b.kind==='crag'&&dist(b,q)<54&&q.y>b.y&&q.y<b.y+136)){
   q.life=0;burst(q.x,q.y,q.z,amber,6);return true;
  }
  return false;
 }
 if(!m||!near(m,p,122,52)||!near(p,q,84,72)||q.life<=0)return false;
 const target=engaged(q.src)&&near(q.src,p,680,105)?q.src:guards(g,e=>near(e,p,530,85))[0];
 if(!target)return false;
 q.life=0;daze(target,2.25);fx(s,'ray',p,.48,{to:target});burst(target.x,target.y+35,target.z,amber,12);return true;
}
function castle(g,s,api){
 const p=g.p;
 if(s.i===14){
  const flags=g.storyState?.flags||{};
  if(flags['cg.entry']||flags['cg.alarm'])return;
  const disguised=flags['cg.disguise'];
  if(p.z<-1040&&once(s,'watch'))cue(s,'Wait for the violet light to pass, then slip by the patrols.');
  const lit=p.z<-880&&p.z>-2650&&abs(p.x-s.eyeX)<215;
  s.shadow=disguised||p.z<-880&&p.z>-2650&&!lit&&!(s.loud>s.age);
  if(lit&&!disguised&&!s.seen){
   s.seen=true;text(api,p,'SPOTTED',voidLight);
   for(const e of g.enemies)if(e.encounter&&!e.active&&alive(e)&&near(p,e,520,72)&&api.clear(e,p))e.dropT=.12;
  }
  if(!lit)s.seen=false;
  if(p.z<-2880&&once(s,'orders'))projection(g,s,disguised?'A stolen uniform. How far do you think it will get you?':'You found my castle. You will never leave it.',api);
 }else{
  if(p.y>180&&once(s,'tower'))projection(g,s,'Bring down the tower. Bury them in the stairs.',api);
  // Existing tower strikes now tear masonry from the parapet and can catch the King's troops.
  for(const f of s.run.action?.falls||[])if(f.hit&&!f.routed){
   f.routed=true;crush(g,f,198,3,api);
   fx(s,'rubble',f,2.9);
  }
  for(const h of [500,1250,1870]){
   if(p.y<h-25||p.y>h+80||!p.onGround||!once(s,h))continue;
   const d=hypot(p.x,p.z)||1;
   const f=fx(s,'fall',point(p.x,p.z,p.y),3.8,{ux:p.x/d,uz:p.z/d});
   f.x+=f.ux*90;f.z+=f.uz*90;
   if(h===500)cue(s,'The outside wall is falling. Take the inside line.');
   if(h===1870)projection(g,s,'No. I will not die here.',api);
  }
  for(const f of s.effects)if(f.kind==='fall'&&!f.hit){
   s.danger=true;
   if(f.t>2.1){
    f.hit=true;api.fx('wallbreak',.55);crush(g,f,202,2.8,api);
    if(near(p,f,105,62))hit(g,f,api,.075,'The collapsing tower');
   }
  }
 }
}
const rooms=[stand,woods,hunt,hunt,keep,keep,frost,frost,forge,forge,storm,storm,palace,palace,castle,castle];
function step(g,dt,api){
 const s=g._siege,p=g.p;
 if(!inScene(g,s)||!alive(p)||g.voyage||g.storyState?.conversation||s.run.active||g._freezeT>0)return;
 api.dt=dt;s.age+=dt;
 s.danger=false;s.dx=s.dz=0;s.mirror=null;
 if(!s.settled){
  for(const q of s.props){
   const y=api.floor(q.x,q.z,12,q.y+43);
   if(abs(y-q.y)<=43)q.y=y;
  }
  s.settled=true;
 }
 if(s.cue?.until<s.age)s.cue=null;
 for(const f of s.effects){
  f.t+=dt;
  if(f.kind==='arrow'){s.danger=true;arrow(g,s,f,api)}
 }
 s.effects=s.effects.filter(f=>f.t<f.life);
 for(const e of g.enemies)if(e._siegeOpen>0)e._siegeOpen-=dt;
 if((s.next||0)<=s.age){s.next=s.age+.15;squads(g,s,api)}
 if(s.party||api.party)return;
 s.swung=s.swing!==p.swingId;
 if(s.swung)s.loud=s.age+1.7;
 s.eyeX=sin(s.age*.75)*1450;
 rooms[s.i](g,s,api);cast(g,s,api);
 s.swing=p.swingId;
}
function drift(g,dt,floor){
 const s=g._siege,p=g.p;
 if(!inScene(g,s)||s.party||s.run.active||!p.onGround||p.dodgeTimer>0)return;
 // Slide around a cover stone only if the sidestep has real footing.
 for(const q of s.props)if(q.kind==='crag'&&near(p,q,60,49)){
  const d=dist(p,q)||1,x=q.x+60*(p.x-q.x)/d,z=q.z+60*(p.z-q.z)/d;
  if(abs(floor(x,z,p.r,p.y+14)-p.y)<17){p.x=x;p.z=z}
 }
 if(!s.dx&&!s.dz)return;
 const x=p.x+s.dx*dt,z=p.z+s.dz*dt,y=floor(x,z,p.r,p.y+12);
 if(abs(y-p.y)<=18){p.x=x;p.z=z}
}
let hud,shown;
function present(g,mode,menu){
 const s=g?._siege;
 const visible=mode==='play'&&!menu&&!root.BF_LOADING?.active&&!root.BFChestReveal?.active&&!g?.lootCard&&!g?.storyState?.conversation&&!g?._arrivalLine&&!root.BFAerth?.shot;
 const cue=visible&&inScene(g,s)&&!s.run.active&&!g.voyage&&s.cue;
 // Let the matching field lesson carry the line alongside the movement keys.
 const integrated=cue?.lesson&&root.BFGuidedTutorial?.state?.id===cue.lesson&&document.getElementById('guidedLesson')?.hidden===false;
 if(!cue||integrated){if(hud)hud.hidden=true;return}
 if(!hud){
  hud=document.createElement('div');hud.id='march-line';hud.setAttribute('role','status');
  hud.append(document.createElement('b'),document.createElement('span'));document.body.append(hud)
 }
 if(shown!==cue){
  shown=cue;hud.firstChild.textContent=cue.who;hud.lastChild.textContent=cue.msg;
  hud.classList.toggle('royal',cue.who==='Abyss King');
 }
 hud.hidden=false;
}
// Attacking from the ferns reveals the nearest valid target before the game's
// aim pass. Dormant actors are normally excluded from both melee and projectile aim.
function emerge(g,clear){
 const s=g?._siege,p=g?.p;
 if(!s?.hidden||s.party)return;
 s.hidden=false;s.ambush=s.age+1.1;s.loud=s.age+1.7;
 for(const e of g.enemies){
  if(e.encounter==='forest-search'&&alive(e)&&near(e,p,460,70)&&clear(e,p)){e.active=true;e.dropT=0}
 }
}
function warning(g,title,msg){
 const s=g?._siege;
 if(!inScene(g,s)||s.party||!['Avalanche','The tower is breaking','The pass is coming down','Under attack'].includes(title))return false;
 cue(s,msg,title,3);return true;
}
const api={install,step,finishBreaker,order,strike,hidden,emerge,warning,reflect,intercept,drift,present,actors,leaf,segment};
root.BFSiege=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
