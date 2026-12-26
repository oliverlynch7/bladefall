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
function resetControls(g){if(g)controls.delete(g)}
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
function attackTap(g,p,input,dt,locked){
 const c=controls.get(g);
 if(!c||c.player!==p)return false;
 const pressed=input.attack&&!c.held;
 c.held=!!input.attack;
 const delay=Math.max(p.atkCd||0,p.dodgeTimer||0);
 if(locked||p.charging||c.weapon!==p.weapon){c.tap=0;c.weapon=p.weapon;if(locked||p.charging)return false}
 c.tap=Math.max(0,(c.tap||0)-dt);
 if(pressed)c.tap=delay>0&&delay<=.08 ? .1 : 0;
 if(c.tap>0&&delay<=0){c.tap=0;return true}
 return false;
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
 const list=g._brittle=[];g._assist=null;g._flare=null;g._tracks=null;
 if(g.area<0)return;
 for(const e of g.enemies||[]){
  if(e.boss||e.dummy||e.kind==='fly'||e.homeRaid||e.immobile)continue;
  const side=(list.length+g.zone)%2?-1:1,x=e.x+66*side,z=e.z+27,y=floor(x,z,0,(e.y||0)+5);
  if(!Number.isFinite(y)||y< -250||abs(y-(e.y||0))>15||list.some(q=>hypot(q.x-x,q.z-z)<265))continue;
  if(g.obstacles.some(q=>abs(x-q.x)<q.w/2+28&&abs(z-q.z)<q.d/2+28&&q.h>y+6))continue;
  // Preserve the material class and network order used by shatter and co-op.
  const kind=[0,1,2,3,4,5,2,1][g.zone]||0;
  list.push({x,y,z,kind,shape:kind===3?'crystal':['barrel','pot','crate'][list.length%3]});
  if(list.length>=20)break;
 }
}
function fieldStep(g,solo,clear){
 const p=g.p,t=g.time;
 if(!live(p)||p.downed||g._tutorialSafe)return;
 const swing=p.atkTimer>0&&p.weapon?.cls==='melee',yaw=p.yaw||0;
 for(const o of g._brittle||[]){
  const dx=o.x-p.x,dz=o.z-p.z;
  if(o.broken||dx*dx+dz*dz>490000)continue;
  const d=hypot(dx,dz);
  if((swing&&d<max(74,p.weapon.range||0)&&abs(p.y-o.y)<42&&dx*sin(yaw)+dz*cos(yaw)>d*.12)
     ||g.projectiles.some(a=>abs(a.x-o.x)<25&&abs(a.z-o.z)<26&&a.y-o.y<55&&a.y>o.y-4)
     ||g.enemies.some(e=>e.active&&!e.dead&&(e.chargeT>0||e.ceState==='strike')&&abs(e.y-o.y)<48&&hypot(e.x-o.x,e.z-o.z)<62)){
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
root.BFField={attackTap,readControls,corner,leftLedge,response,resetControls,scatter,fieldStep,light,joints,drive,pose,release,contact,styles,plan,route};
if(typeof module!=='undefined')module.exports=root.BFField;
})(globalThis);
