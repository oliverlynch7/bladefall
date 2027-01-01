// Campaign movement and team decisions. Only the simulation owner chooses a route.
// No alternate hit tests, navigation mesh or attack clocks.
(function(root){
'use strict';
const {sin,cos,hypot,max,min,abs}=Math,clamp=(x,a,b)=>max(a,min(b,x));
const live=q=>q&&!q.dead&&q.hp>0;
const styles={
 // mass, forward lean, lateral tilt, stride, roll bank, jump tuck
 warrior:[1.2,.10,.10,1,.09,.23],paladin:[1.4,.075,.09,.89,.06,.19],
 berserker:[1.45,.19,.15,1.12,.14,.3],reaper:[1.18,.12,.13,.91,-.19,.2],
 ninja:[.62,.27,.22,1.23,.41,.48],bladedancer:[.72,.155,.23,1.12,-.38,.45],
 monk:[.77,.14,.17,1.19,.23,.52],pirate:[.94,.12,.21,1.04,-.21,.32],
 ranger:[.78,.155,.17,1.1,.19,.38],beastmaster:[1.1,.16,.16,1.06,.17,.39],
 skylancer:[.85,.22,.19,1.14,.3,.61],mage:[.85,.067,.09,.95,-.12,.24],
 necromancer:[.96,.095,.085,.88,-.15,.18],warlock:[1,.113,.13,.96,-.2,.25],
 stormcaller:[.79,.16,.16,1.16,.29,.42],pyromancer:[.91,.134,.14,1.06,.17,.33],
 chronomancer:[.81,.055,.119,1,-.15,.21]
};
// Transient input timing belongs to the current attempt, never to a save.
const controls=new WeakMap();
function resetControls(g){if(g){controls.delete(g);if(g.p){cancelDraw(g.p);root.BFSteel?.relax(g.p);root.BFArchery?.cancel(g.p)}}}
function readControls(g,p,input,dt,locked){
 if(locked||p.dead||p.downed||p.dragonRide||p.sitting||p.recoverT>0){
   resetControls(g);return false;
 }
 let c=controls.get(g);
 if(!c||c.player!==p||c.stage!==g.stageIndex||c.warp!==p.warpSerial){
   c={player:p,stage:g.stageIndex,warp:p.warpSerial,ledge:0,jump:0,dodge:0};
   controls.set(g,c);
 }
 const grace=!p.onGround&&c.ledge>0&&p.vy<=0&&!p.jumps;
 if(p.onGround||p.vy>0||p.jumps)c.ledge=0;
 else c.ledge=Math.max(0,c.ledge-dt);
 // Never spend an extra jump or grant armour just for a buffered press.
 c.jump=Math.max(0,c.jump-dt);
 if(input.jumpEdge)c.jump=!p.onGround&&p.vy<0&&p.jumps>=p.maxJumps ? .105 : 0;
 else if(c.jump>0&&p.onGround){input.jumpEdge=true;c.jump=0}
 c.dodge=Math.max(0,c.dodge-dt);
 if(input.dodgeEdge)c.dodge=p.dodgeCdT>0&&p.dodgeCdT<=.08 ? .095 : 0;
 else if(c.dodge>0&&p.dodgeCdT<=0){input.dodgeEdge=true;c.dodge=0}
 if(grace&&input.jumpEdge){c.ledge=0;return true}
 return false;
}
// A short tap in the last frames of recovery should produce one attack.
// Keep it separate from the held input so we never start a phantom charge.
const recoveryWindow=.08,bufferLifetime=.10;
function attackTap(g,p,input,dt,locked,edge=false){
 const c=controls.get(g);
 if(!c||c.player!==p)return false;
 const pressed=edge||input.attack&&!c.held;
 c.held=!!input.attack;
 const delay=Math.max(p.atkCd||0,p.dodgeTimer||0);
 if(locked||p.charging||c.weapon!==p.weapon){c.tap=0;c.weapon=p.weapon;if(locked||p.charging)return false}
 c.tap=Math.max(0,(c.tap||0)-dt);
 if(pressed)c.tap=delay>0&&delay<=recoveryWindow ? bufferLifetime : 0;
 if(c.tap>0&&delay<=0){c.tap=0;return true}
 return false;
}

// Charge is chosen on release. A press has just one owner, even if a
// tap and its release both arrived between two simulation frames.
const signatures={
 bolt:'heavy bolt',flamefan:'flame fan',hurl:'returning axe',quake:'shockwave',
 spin:'planted cleave',daggerthrow:'knife throw',sabersweep:'saber sweep',
 javelin:'spear throw',scythethrow:'returning scythe',powershot:'piercing arrow',spellsweep:'arcane sweep'
};
function pattern(w,trained=true,auto=false){
 if(auto)return 'repeat';
 if(trained&&w.chg)return 'charge';
 if(w.arche==='rapier')return 'repeat';
 if(w.art==='sword'||w.art==='fist')return 'chain';
 return 'repeat';
}
function handling(w,trained=true,auto=false,bind='C'){
 const key=bind==='—'?'Assign Guard':bind;
 if(w.art==='spellblade'&&trained)return (auto?'Hold to alternate cuts and flying edges · Turn off auto to charge':'Tap to cut, tap again for a flying edge · Hold and release to sweep')+' · '+key+' for a brief guard';
 if(w.art==='staff'&&trained&&!auto)return 'Tap to cast · Hold for a brief ward, release to pierce a line · Run then tap for a faster shot';
 if(w.art==='wand'&&trained)return 'Hold to cast on the move · '+(w.proj?.seek?'Seeking shots':'Run then tap for a faster shot');
 if(w.arche==='shortbow')return 'Hold for quick arrows · Fire mid-jump · Run then tap for a faster shot';
 if(w.arche==='bow'&&!trained)return 'Hold to shoot · Ground only';
 if(w.arche==='bow')return (auto?'Turn off auto for a long draw':'Tap to shoot · Hold and release to pierce')+' · Ground only · Dodge to cancel';
 if(w.arche==='crossbow')return 'Hold to repeat three-bolt volleys · Ground only · Dodge while reloading';
 if(w.arche==='sword'&&trained)return 'Tap to sweep · Hold to chain cuts · Run then tap for a diagonal cut · '+key+' to guard';
 if(w.arche==='rapier'&&trained)return 'Hold to thrust · Run then tap to lunge · '+key+' for a brief point guard';
 if(w.arche==='great'&&trained)return (auto?'Turn off auto to charge':'Tap to swing · Hold and release to cleave')+' · Run then tap for an overhead · '+key+' to brace';
 const mode=pattern(w,trained,auto);
 const contact=w.cls==='melee'||w.intrinsic==='pyromancer'||trained&&['javelin','knives'].includes(w.arche);
 const lead=contact?'Run then tap for reach':'Run then tap for a faster shot';
 const tap=w.art==='scythe'&&trained?'Tap ×3 to reap':trained&&w.arche==='knives'?'Tap to stab':trained&&w.arche==='javelin'?'Tap to jab':w.intrinsic==='pirate'?'Tap to shoot':w.cls==='ranged'?'Tap to fire':'Tap to strike';
 const hint=mode==='charge'?tap+' · Hold and release for '+(signatures[w.chg]||'power'):
   mode==='chain'?'Tap in rhythm or hold to chain':w.art==='cross'?'Hold to repeat three-bolt volleys':'Hold to repeat';
 return hint+' · '+lead+(auto&&w.chg&&trained?' · Turn off auto for charge':'');
}
function cancelDraw(p){
 p.charging=false;p.chargeAmt=0;p.attackHeld=false;p.holdT=0;
}
function travel(c,p,dt,mx,mz){
 const dx=p.x-c.x,dz=p.z-c.z,d=hypot(dx,dz),input=hypot(mx,mz),elapsed=c.dt||dt;
 c.dt=dt;
 // Count ground actually covered. Knockback, pushing into walls, stick drift,
 // strafing away from the attack and teleports do not build a running start.
 const moving=p.onGround&&c.grounded&&input>.68&&elapsed>0&&d>elapsed*116&&d<elapsed*410+2&&
   dx*mx+dz*mz>d*input*.86&&dx*sin(p.yaw)+dz*cos(p.yaw)>d*.86&&
   !(p.dodgeTimer>0)&&!(p.chargeDash>0)&&!(p._slipT>0)&&!(p.castPlantT>0);
 c.x=p.x;c.z=p.z;c.grounded=p.onGround;
 if(!moving||c.held||p.atkCd>0||p.atkTimer>0||p.combatPose?.skill&&p.combatPose.remaining>0){
   c.run=0;c.distance=0;
 }else{
   c.run+=elapsed;c.distance+=d;
 }
 return c.run>=.26&&c.distance>=44;
}
const swings=new WeakMap();
function swing(p,running=false,resolved=false){swings.set(p,{id:p.swingId,w:p.weapon,running,resolved});}
function activeSwing(p){
 const s=swings.get(p);
 if(!s||s.id!==p.swingId)return 'normal';
 return s.resolved||s.w!==p.weapon?'cancelled':s.running?'run':'normal';
}
function intent(g,p,input,dt,mx,mz,mode,locked){
 const c=controls.get(g),held=!!input.attack,edge=!!input.attackEdge;
 input.attackEdge=false;
 if(!c){cancelDraw(p);return null;}
 const changed=c.w&&c.w!==p.weapon;
 if(changed||c.mode!==mode||locked||p.dodgeTimer>0){
   c.release=null;
   if(changed||locked||p.dodgeTimer>recoveryWindow||c.mode!==mode&&c.mode)c.blocked=held;
   c.mode=mode;c.w=p.weapon;c.run=0;c.distance=0;c.open=false;
   if(changed||locked||p.dodgeTimer>recoveryWindow)c.tap=0;
   cancelDraw(p);
 }
 if(!held)c.blocked=false;
 if(!p.onGround||!c.grounded)c.open=false;
 const running=travel(c,p,dt,mx,mz);
 if(locked||c.blocked){c.held=held;c.run=0;return null;}
 const pressed=edge||held&&!c.held;
 const buffered=attackTap(g,p,input,dt,false,edge);
 const ready=!(p.atkCd>0||p.dodgeTimer>0);
 if(pressed){c.open=running;c.run=0;}
 if(mode==='charge'){
   // A drawn weapon commits on release. Keep that input through the
   // last frames of recovery, without charging further or firing early.
   if(c.release){
     const queued=c.release;
     queued.left-=dt;
     if(pressed||queued.left< -1e-6||p.combatPose?.skill&&p.combatPose.remaining>0)c.release=null;
     else if(ready){c.release=null;return {charge:queued.charge,running:false}}
   }
   if(pressed&&!(p.dodgeTimer>0)){
     p.attackHeld=true;p.holdT=0;
   }
   if(held&&buffered&&!p.attackHeld)p.attackHeld=true;
   if(held&&p.attackHeld){
     p.holdT+=dt;
     if(p.holdT>=.22){
       p.charging=true;p.chargeAmt=clamp((p.holdT-.22)/.80,0,1);
     }
     return null;
   }
   if(!held&&p.attackHeld){
     const charge=p.charging?p.chargeAmt:0;
     cancelDraw(p);
     if(ready)return {charge,running:!charge&&c.open&&p.onGround&&hypot(mx,mz)>.65};
     // Transfer ownership from the press buffer, including for a short
     // tap that began too early but ended in the same recovery window.
     c.tap=0;
     if(p.atkCd>0&&p.atkCd<=recoveryWindow)c.release={charge,left:bufferLifetime};
   }
   if(buffered&&ready)return {running:false};
   return null;
 }
 if(ready&&(held||pressed||buffered))return {running:pressed&&running};
 return null;
}
function leftLedge(g){
 const c=controls.get(g);if(c)c.ledge=.083;
}
// Only at walking speed. The normal component is resolved first. This
// small tangent is rechecked against the whole collision set and the floor.
function corner(p,r,dx,dz,px,pz,dt){
 const blockX=px<pz,side=blockX?dz:dx,gap=blockX?pz:px;
 const inward=blockX?-Math.sign(dx)*p.vx:-Math.sign(dz)*p.vz;
 const tangent=Math.sign(side)*(blockX?p.vz:p.vx);
 if(!side||inward<30||gap>r*.6||tangent< -14||tangent>inward*.45)return 0;
 return Math.sign(side)*Math.min(gap,dt*inward*.42);
}
function response(p,mx,mz,limit){
 const len=hypot(mx,mz);
 if(len<.45||!(limit>0))return 1;
 const along=(p.vx*mx+p.vz*mz)/len;
 if(along>limit*1.05||p.hurtFlash>0)return 1;
 // Counter-steer without boosting cruising speed or changing the ice curve.
 return 1+.42*clamp(1-Math.max(0,along)/(limit*.65),0,1);
}
function drive(p,mx,mz,dt,id){
 const mass=(styles[id]||styles.warrior)[0],speed=hypot(p.vx,p.vz);
 if(speed<4)return;
 const dot=(mx*p.vx+mz*p.vz)/speed;
 // Take the lag out of a hard reversal. Leave analog drift, ice, knockback and top speed alone.
 const brake=dot<-.25?14:abs(mx)+abs(mz)<.025?5:dot<.32?3:0;
 if(brake){const f=Math.exp(-dt*brake/mass);p.vx*=f;p.vz*=f}
}
const poses=new WeakMap();
function release(wrap){
 const s=poses.get(wrap);
 if(s?.dirty){for(const [bone,q]of s.bones)bone.quaternion.copy(q);s.dirty=false}
}
function pose(wrap,p,id,dt,g,reduced){
 if(!g||p.dead||p.downed||p.sitting||p.dragonRide||p.emote||p._portrait||reduced||root.BFHubDialogue?.active)return;
 const [mass,lean,tilt,stride,bank,tuck]=styles[id]||styles.warrior;
 let s=poses.get(wrap);
 if(!s||s.owner!==p){
  s={owner:p,yaw:p.yaw||0,side:0,turn:0,run:0,step:0,landing:0,ground:p.onGround,bones:[]};
  for(const n of ['Body','UpperLegL','UpperLegR','LowerLegL','LowerLegR']){
   const b=wrap.getObjectByName(n);if(b)s.bones.push([b,b.quaternion.clone(),n]);
  }
  poses.set(wrap,s);
 }
 const vx=p.vx||0,vz=p.vz||0,yaw=p.yaw||0,speed=hypot(vx,vz),u=clamp(speed/160,0,1);
 const ease=1-Math.exp(-min(dt,.07)*14/mass),side=clamp((vx*cos(yaw)-vz*sin(yaw))/180,-1,1);
 s.side+=(side-s.side)*ease;
 s.turn+=(clamp(Math.sin(yaw-s.yaw)*.17/max(.01,dt),-1,1)-s.turn)*ease;
 s.yaw=yaw;s.run+=(u-s.run)*ease;s.step+=min(dt,.055)*stride*min(18,speed*.091);
 if(!s.ground&&p.onGround)s.landing=.17;
 s.ground=p.onGround;s.landing=max(0,s.landing-dt);
 const land=sin(Math.PI*s.landing/.17),air=p.onGround?0:clamp(1-abs(p.vy||0)/620,0,1);
 const roll=p.dodgeTimer>0?sin(Math.PI*clamp(p.dodgeTimer/.22,0,1)):0;
 const busy=p.combatPose?.remaining>0||p.atkTimer>0||p.weaponAction?.remaining>0;
 const recoil=g._kick?.p===p?max(0,1-(g.time-g._kick.at)/.145):0;
 const weight=busy?.19:1,foot=sin(s.step)*s.run;
 wrap.rotateZ(-(s.turn*.68+s.side*.75)*tilt*s.run*weight+roll*bank);
 wrap.rotateX((lean*s.run+land*.16*mass)*weight-recoil*.066*mass);
 wrap.position.y+=-land*2.25*mass+(p.onGround?.6*(1-abs(foot))*s.run:0);
 if(busy||roll||p.dodgeTimer>0)return;
 for(const [b,q,name]of s.bones){
  q.copy(b.quaternion);
  const sideSign=name.endsWith('L')?1:-1;
  if(name==='Body')b.rotateY(s.side*.19+foot*.04);
  else if(name.startsWith('Upper')){b.rotateX(-land*.17-air*tuck*(sideSign===1?1:.36));b.rotateZ(s.side*foot*sideSign*.19)}
  else b.rotateX(land*.24+air*tuck*(sideSign===1?.94:.51));
 }
 s.dirty=true;
}
function contact(g,e,src,crit,damage,meta,party){
 if(src!==g.p||!damage||e.dummy||e.practice||meta.reduceMotion)return;
 const heavy=/axe|hammer|great|scythe|maul/.test(src.weapon?.art||'')||crit||e.hp<=0;
 if(!heavy||g.time-(g._kick?.at??-1)<.19)return;
 g._kick={p:src,at:g.time};
 if(!party)g._impactHold=crit||e.hp<=0?.034:.017;
}
function busy(e){
 return e.shotW>0||e.meleeW>0||e.meleeActive>0||e.windT>0||e.chargeT>0||e.eruptW>0||e.fuseT>0||
  e.guardPlanted||e.stunT>0||e.ceState&&e.ceState!=='hunt';
}
function location(g,e,p,dx,dz,step=160){
 return {x:e.x+dx*step,z:e.z+dz*step,y:e.y,hp:1};
}
const nearby=(e,q,d)=>e!==q&&live(q)&&q.active&&!q.dummy&&abs((q.y||0)-(e.y||0))<78&&hypot(q.x-e.x,q.z-e.z)<d;
function plan(g,e,p,floor){
 if(!p||!live(e)||busy(e)||e.boss||e.immobile||e.dummy||e.practice||e.bot||e.prisonFoe||e.orchardHandler||e._peer)return;
 const coordinated=root.BFCompany?.order(g,e,p,floor);if(coordinated)return coordinated;
 const x=p.x-e.x,z=p.z-e.z,d=hypot(x,z)||1;
 if(d>650||abs(p.y-e.y)>100)return;
 const now=g.time,u=x/d,v=z/d,side=(e.mid||0)%2?1:-1;
 const ranged=e.kind==='caster'||e.campaignRole==='caster'||e.briarRole==='hex'||e.ranged;
 const shield=e.role==='shielder'||e.campaignRole==='guard'||e.briarRole==='guard';
 const pack=e.type==='dustjackal'||e.type==='thornboar';
 const casting=p.combatPose?.remaining>.16||p.weaponAction?.remaining>.35;
 if(e._nextPlan>now)return e._order;
 e._nextPlan=now+.18+((e.mid||0)%5)*.021;e._order=null;
 const order=(kind,dx,dz,n)=>e._order={kind,goal:location(g,e,p,dx,dz,n)};
 if(e.hp<.28*e.maxHp&&!e._rallied&&d<172){e._rallied=true;e._flee=now+.74}
 if(e._flee>now&&d<295)return order('withdraw',-u+side*v*.45,-v-side*u*.45,130);
 if(casting&&d<220&&!shield&&!pack&&(ranged||e.elite||e._gilded||e.briarRole==='runner')&&!(e._evaded>now)){
  e._evaded=now+3;return order('sidestep',side*v,-side*u,125);
 }
 if(shield&&d>125&&d<515&&now%5<2.25){
  const ally=g.enemies.find(q=>nearby(e,q,355)&&(q.kind==='caster'||q.briarRole==='hex'||q.campaignRole==='caster')&&!q.boss);
  if(ally){
   const ax=p.x-ally.x,az=p.z-ally.z,n=hypot(ax,az)||1;
   if(n>155)return order('screen',ally.x+ax*98/n-e.x,ally.z+az*98/n-e.z,1);
  }
 }
 if(ranged&&d<186&&now%3<1.8){
  let best=-Infinity,pick;
  for(const k of [side,-side,0]){
   const dx=-u+v*k*.72,dz=-v-u*k*.72,h=floor?.(e.x+dx*96,e.z+dz*96,e.r||12,e.y+34)??e.y;
   if(h<e.y-27||h>e.y+32)continue;
   const score=h-abs(k)*2;if(score>best){best=score;pick=[dx,dz]}
  }
  if(pick)return order('high ground',pick[0],pick[1],120);
 }
 if(pack&&d>115&&d<405){
  const lead=g.enemies.find(q=>q.type===e.type&&nearby(e,q,430)&&(q.mid<e.mid||q.windT>0||q.chargeT>0));
  if(lead&&(lead.windT>0||lead.chargeT>0||(now+(e.mid||0)*.41)%3.6<1.55))
   return order('circle',v*side+u*.24,-u*side+v*.24,140);
 }
 if((e.briarRole==='runner'||e.campaignRole==='runner'||e.kind==='walk')&&!shield&&d>120&&d<380&&now%4<1.25){
  const front=g.enemies.find(q=>nearby(e,q,325)&&(q.meleeW>0||q.ceState==='wind'||q.ceState==='strike'));
  if(front)return order('flank',u*.64+v*side,v*.64-u*side,150);
 }
}
function route(g,e,p,floor,move,speed,dt){
 if(!(speed>0))return false;
 const action=plan(g,e,p,floor);if(!action)return false;
 const x=action.goal.x-e.x,z=action.goal.z-e.z,d=hypot(x,z);
 if(d>8)move(e,x/d,z/d,speed,dt,d,false);
 return true;
}
const lights={fire:[1,.27,.048],ice:[.26,.76,1],frost:[.26,.76,1],lightning:[.4,.62,1],arcane:[.52,.25,1],holy:[1,.78,.33],corrupt:[.39,1,.51],shadow:[.67,.15,1]};
function light(g,meta,torch){
 if(!g?.p||meta.quality==='low'||meta.particles===false)return null;
 const p=g.p,l=g._castLight||(g._castLight={});
 let point=null,element,range=540,brightness=0;
 for(const q of g.projectiles||[]){
  if(!q||q.life<=0||(!q.el&&!q.glow)||q.shape==='arrow')continue;
  const d=hypot(q.x-p.x,q.z-p.z);
  if(d<range&&Number.isFinite(q.y)){point=q;range=d;element=q.el;brightness=1.45-d/600;}
 }
 if(!point&&p.combatPose?.remaining>0){
  point=p;brightness=1.2; element=({pyromancer:'fire',mage:'ice',paladin:'holy',necromancer:'corrupt',stormcaller:'lightning',warlock:'shadow'})[meta.classId]||p.weapon?.el;
  if(!element)point=null;
 }
 if(!point&&g._flare?.until>g.time){point=p;element=g._flare.el;brightness=1.7*clamp((g._flare.until-g.time)*3,0,1)}
 if(point){
  const rgb=lights[element]||lights.arcane;
  Object.assign(l,{cast:true,x:point.x,y:point.y+(point===p?55:12),z:point.z,r:rgb[0],g:rgb[1],b:rgb[2],strength:brightness,until:g.time+.18});
 }else if(l.cast&&l.until>g.time)l.strength*=Math.exp(-12*max(0,g.time-l.time));
 else if(torch&&hypot(torch.x-p.x,torch.z-p.z)<275)Object.assign(l,{cast:false,x:torch.x,y:(torch.y||0)+52,z:torch.z,r:1,g:.49,b:.18,strength:.74});
 else {l.strength=0;l.cast=false}
 l.time=g.time;return l;
}
// Small expendable scenery uses existing walkable ground. It never blocks traversal.
function scatter(g,floor){
 const list=g._brittle=[];g._strokeCues=[];g._marks=[];g._assist=null;g._flare=null;g._tracks=null;
 if(g.area<0)return;
 for(const e of g.enemies||[]){
  if(e.boss||e.dummy||e.kind==='fly'||e.homeRaid||e.immobile)continue;
  const side=(list.length+g.zone)%2?-1:1,x=e.x+66*side,z=e.z+27,y=floor(x,z,0,(e.y||0)+5);
  if(!Number.isFinite(y)||y< -250||abs(y-(e.y||0))>15||list.some(q=>hypot(q.x-x,q.z-z)<265))continue;
  if(g.obstacles.some(q=>abs(x-q.x)<q.w/2+28&&abs(z-q.z)<q.d/2+28&&q.h>y+6))continue;
  // Preserve the material class and network order used by shatter and co-op.
  const kind=[0,1,2,3,4,5,2,1][g.zone]||0;
  let shape=kind===3?'crystal':['barrel','pot','crate'][list.length%3];
  if(shape==='crate'&&list.length%6===2&&[0,1,5].includes(g.zone)&&
    ![...g.obstacles,...(g.walls||[])].some(o=>abs(o.x-x)<o.w/2+55&&abs(o.z-z)<o.d/2+44)&&
    [-45,45].every(i=>abs(floor(x+i,z,0,y+5)-y)<5))shape='stall';
  // Keep the rescue doorway and the prisoners' first turn free of breakables.
  // Retain the same slot and material for the party's shatter event.
  const cage=g.canyon?.cages?.north;
  const inDoor=cage&&abs(x-cage.x)<140&&z>cage.z&&z<cage.z+335;
  if(inDoor&&abs(floor(cage.x-160,cage.z,0,y+5)-y)<5){
   list.push({x:cage.x-160,y,z:cage.z,kind,shape:'crate'});
  }else list.push({x,y,z,kind,shape});
  if(list.length>=20)break;
 }
}
// A single successful roll per campaign region and room, across retries.
function salvage(book,zone,area,roll){
 if(!book||!Number.isInteger(zone)||zone<0||zone>7||!(area===0||area===1))return 0;
 const bit=1<<(zone*2+area);
 if((book.barrelClaims&bit)||!(roll>=0&&roll<.26))return 0;
 book.barrelClaims=(book.barrelClaims||0)|bit;
 return 2+zone+Math.floor(roll*12);
}
function mark(g,pr,floor){
 if(pr.owner!=='player'||pr.petSeek||pr.visual||pr.axe||!g._marks)return;
 const arrow=pr.shape==='arrow',burn=pr.el==='fire'||pr.shape==='fireball';
 if(!arrow&&!burn)return;
 const h=arrow?pr.y:floor(pr.x,pr.z,1,pr.y+2);
 if(!Number.isFinite(h)||h< -200||pr.y-h>88)return;
 const l=hypot(pr.vx,pr.vz,pr.vy||0)||1;
 if(g._marks.length>=18)g._marks.shift();
 g._marks.push({x:pr.x,z:pr.z,y:h,at:g.time,arrow,dx:pr.vx/l,dy:(pr.vy||0)/l,dz:pr.vz/l});
}
function fieldStep(g,solo,clear,award){
 const p=g.p,t=g.time;
 if(!live(p)||p.downed||g._tutorialSafe)return;
 const swing=p.atkTimer>0&&p.weapon?.cls==='melee',yaw=p.yaw||0;
 for(const o of g._brittle||[]){
  const dx=o.x-p.x,dz=o.z-p.z;
  if(o.broken||dx*dx+dz*dz>490000)continue;
  const d=hypot(dx,dz);
  const strike=swing&&d<max(74,p.weapon.range||0)&&abs(p.y-o.y)<42&&dx*sin(yaw)+dz*cos(yaw)>d*.12&&(!clear||clear(p,o));
  const bolt=g.projectiles.find(a=>!a.visual&&a.life!==0&&abs(a.x-o.x)<25&&abs(a.z-o.z)<26&&a.y-o.y<55&&a.y>o.y-4);
  if(strike||bolt||g.enemies.some(e=>e.active&&!e.dead&&(e.chargeT>0||e.ceState==='strike')&&abs(e.y-o.y)<48&&hypot(e.x-o.x,e.z-o.z)<62)){
   if(solo&&o.shape==='barrel'&&(strike||bolt?.owner==='player'&&!bolt.petSeek))award?.(o);
   o.broken=true;o.at=t;root.BFHearth?.shatter(g,o,solo,clear);root.BFAerth?.wreck(g,o,o.kind===3?'#a6deff':'#d19961');
  }
 }
 if(!solo||!g.briarDistrict||g.area!==0)return;
 // A villager under attack can throw a stone to buy time for the hero. No kills,
 // extra loot or interruption of a committed wind-up.
 const r=g._assist;
 if(r&&!r.done&&t>=r.end){
  r.done=true;const e=r.target;
  if(live(e)&&hypot(e.x-r.x,e.z-r.z)<80&&!busy(e)){
   e.slowT=max(.9,e.slowT||0);e.hitFlash=.1;e.hitYaw=Math.atan2(e.x-r.from.x,e.z-r.from.z);
   root.BFAerth?.wreck(g,e,'#c1a876');
  }
 }
 if((g._nextAssist||0)>t)return;
 g._nextAssist=t+.32;
 for(const n of g.storyNpcs||[]){
  if(!['thomas','gus'].includes(n.id)||n.hidden||hypot(n.x-p.x,n.z-p.z)>425)continue;
  const foe=g.enemies.find(e=>live(e)&&e.active&&!e.boss&&!e.immobile&&hypot(e.x-n.x,e.z-n.z)<289&&clear(n,e));
  if(!foe)continue;
  g._assist={from:n,target:foe,x:foe.x,y:foe.y+foe.h*.56,z:foe.z,at:t,end:t+.87};
  g._nextAssist=t+6;break;
 }
}

const joints=new WeakMap();
root.BFField={salvage,mark,pattern,handling,intent,swing,activeSwing,attackTap,readControls,corner,leftLedge,response,resetControls,scatter,fieldStep,light,joints,drive,pose,release,contact,styles,plan,route};
if(typeof module!=='undefined')module.exports=root.BFField;
})(globalThis);
