/* Nonblocking field hints. Movement, combat and the trial goal stay live. */
(function(){
'use strict';
let guide=null,panel=null,mapCanvas=null;
const basics=['move','jump','attack','dodge','charge'];
const captions={
 dash:'Hold jump, then dodge toward the landing at the top of your jump.',
 move:'Move around the chamber',jump:'Hold jump for height',attack:'Attack a keeper',dodge:'Dodge as they swing',
 charge:'Hold, then release to charge an attack',skill:'Try your first skill',exit:'Follow the gold marker to the exit',
 key:'Gold lock on the map · optional treasure',way:'Check the Quartermaster’s route board'
};
function suspend(){
 if(!guide||!panel||panel.hidden)return;
 panel.hidden=true;
 window.BFNarration?.hide(guide);
}
function stop(){
 if(guide){window.BFNarration?.hide(guide);guide.g._tutorialSafe=false}
 panel?.remove();panel=null;guide=null;
}
const lessons={
 vitals:['Health & mana','Red is your health. Green crosses heal you. The blue bar powers skills.'],
 dodge:['dodge','Dodge as an enemy swings. Move to choose a direction.'],
 welcome:['Bellbridge','Bellbridge is your safe base. Visit the blue Waystone to heal or choose a destination.']
};
function start(g,lessonId,tour,finish){
 stop();if(!g)return;
 g._guidedUsed=true;
 if(lessonId==='done'||window.__BF3?.meta.tutOff)return;
 const done=new Set(basics.slice(0,Math.max(0,basics.indexOf(lessonId))));
 if(g.trialKills>0)['move','attack'].forEach(k=>done.add(k));
 guide={tour,finish,g,done,x:g.p.x,z:g.p.z,age:0,elapsed:0,active:null,only:g.hub?'way':null};
 g._tutorialSafe=!!g.trial&&!g.trialKills;
}
function skill(g){
 if(!g||window.__BF3?.meta.tutOff)return;
 if(!guide||guide.g!==g){start(g);if(guide)guide.only='skill'}
 if(guide)guide.skill=true;
}
function crossing(g){
 if(!g||window.__BF3?.meta.tutOff)return;
 stop();
 guide={g,done:new Set(),x:g.p.x,z:g.p.z,age:0,elapsed:0,active:null,only:'dash'};
}
function keyFound(g){
 if(window.__BF3?.meta.tutOff)return;
 if(!guide||guide.g!==g){start(g);if(guide)guide.only='key'}
 if(guide){guide.key=true;g._tutorialSafe=false}
}
function observe(u,input){
 const {g,done}=u,p=g.p;
 if(Math.hypot(p.x-u.x,p.z-u.z)>24)done.add('move');
 if(input.jumpEdge||p.vy>100)done.add('jump');
 if(input.attack||p.atkTimer>0||g.trialKills)done.add('attack');
 if(input.dodgeEdge||p.dodgeTimer>0)done.add('dodge');
 if(p.chargeAmt>.25||p.charging)done.add('charge');
 if(p.skillCd?.[0]>0)done.add('skill');
 if(!g.hasKey)u.key=false;
 if(g._tutorialSafe&&(done.has('attack')||u.age>9||Math.hypot(p.x-u.x,p.z-u.z)>135))g._tutorialSafe=false;
}
// The rescue and first visit are live situations. Only optional reading tips
// expire. A player can wait at the beam, leave its range, or skip straight ahead.
function rescueStep(g){
 const r=g.rescue,p=g.p,n=r.father;
 if(!r.freed)return Math.hypot(p.x-n.x,p.z-n.z)<=109?'interact':'move';
 if(p.x<-520)return 'escape';
 const threats=r.guards.filter(e=>!e.dead&&e.hp>0);
 if(!threats.length)return 'regroup';
 return r.step>=4||threats.some(e=>e.active&&Math.hypot(e.x-p.x,e.z-p.z)<440)?'attack':'escape';
}
function fieldLesson(u,api){
 const {g,done}=u,p=g.p,r=g.rescue;
 if(p.dead||p.downed||g._visit||g._bellWar)return null;
 if(u.only==='way'){
  if(g.homecoming?.elapsed<9&&!g.homecoming.cut)return null;
  const gate=g.departure||g.gates?.find(q=>q.open&&!q.done&&!q.side);
  if(gate?.id==='drowned'||gate?.id==='abbey'||gate?.id==='marsh'||gate?.id==='isles'||gate?.id==='drillmaster')return null;
  if(!done.has('welcome')){
   if(gate?.zi===1)return ['welcome',null,window.__BF3?.meta.objectiveArrows===false?
    'Bellbridge is safe. Cross the market to the north, then follow the blue flags west to Hollow Canyon.':
    'Bellbridge is safe. Follow the gold path through the market, then head west to Hollow Canyon.'];
   const road=window.BFDepartures?.routes[gate?.zi];
   return ['welcome',null,road?'Bellbridge is your base. '+road[1]:lessons.welcome[1]];
  }
  if(!done.has('way')&&Math.hypot(p.x,p.z-30)<150)return ['way','interact','At the blue Waystone you can heal, travel or spend Supply Crates to rebuild Bellbridge.'];
  return null;
 }
 if(!r)return null;
 if(!r.escaped){
  const id=rescueStep(g);
  // Brief turns and overhead play need no camera advice. Only intervene
  // when the player has lost every relevant target for a few seconds.
  let behind=false;
  if(!done.has('camera')&&(id==='move'||id==='attack')&&Number.isFinite(g.camYaw)&&api.aimView?.()){
   const back=e=>(e.x-p.x)*Math.sin(g.camYaw)+(e.z-p.z)*Math.cos(g.camYaw)<0;
   behind=id==='move'?back(r.father):r.guards.every(e=>e.dead||e.hp<=0||back(e));
  }
  if(!behind){
   u.turnedAt=null;
   if(u.active==='camera')done.add('camera');
  }else{
   u.turnedAt??=u.age;
   if(u.age-u.turnedAt>=2.5){
    const how=api.controller?.()?'Use the right stick':window.matchMedia?.('(pointer:coarse)').matches?'Drag on the right':document.pointerLockElement?'Move the mouse':'Click the game and move the mouse';
    return ['camera',null,how+(id==='move'?' to look back at Thomas.':' to face the raiders behind you.')];
   }
  }
  const help=u.active===id&&u.elapsed>=6;
  if(id==='move'){
   const near=Math.hypot(p.x-r.father.x,p.z-r.father.z);
   return ['move','move',help?'Walk up to your father at the fallen beam. Stop when the gold action appears.':
    near<165?'A little closer to Thomas.':'Move toward Thomas, your father.'];
  }
  if(id==='interact')return ['interact','interact',help?'Press once beside Thomas. You don’t need to jump or attack the beam.':'Lift the beam to free your father.'];
  if(id==='escape'&&g._siege?.cue?.lesson===id)return [id,'move',g._siege.cue.msg];
  if(id==='escape')return ['escape','move',help?'Follow the gold arrow out of the house and down the path to the wounded.':'Follow Thomas outside. The neighbors need help.'];
  if(id==='regroup')return ['regroup','move','The neighbors are safe. Meet Thomas by the village beds.'];
  // An attack elsewhere in the house is not evidence of a hit on a raider.
  if(!u.hit){
   u.hit=r.guards.some(e=>e.dead||e.hp<=0||e.hp<e.maxHp);
   if(!u.hit){
    const close=p.weapon?.cls==='melee';
    return ['attack','attack',help?(close?'Get close, face a raider and tap attack.':'Face a raider and tap attack to fire. Keep moving between shots.'):'Attack the raiders to protect the wounded.'];
   }
  }
  if(!done.has('dodge'))return ['dodge','dodge','Move sideways and dodge as a raider swings.'];
  if(!done.has('guard')&&api.stance?.())return ['guard','guard','Face the attacker and guard just before the hit.'];
  return null;
 }
 // After the rescue, teach a system only when the player can use it.
 if(!u.clearAt){u.clearAt=u.age;u.items=api.itemCount?.()||0}
 if(!done.has('vitals')&&p.hp<p.maxHp)return ['vitals',null,lessons.vitals[1]];
 const threatened=g.enemies?.some(e=>!e.dead&&e.active&&e.hp>0&&Math.hypot(e.x-p.x,e.z-p.z)<310);
 if(threatened){
  if(!done.has('dodge'))return ['dodge','dodge',lessons.dodge[1]];
  if(!done.has('skills')&&api.hasSkill?.())return ['skills','skill1','Use your first skill. Its icon lights up again when it’s ready.'];
  return null;
 }
 if(g.interact||u.age<u.clearAt+2)return null;
 if(!window.BFChestReveal?.pending&&!done.has('gear')&&(api.itemCount?.()||0)>u.items)return ['gear','bag','New gear in your bag. Compare it with what you’re wearing or use Equip Best.'];
 if(!done.has('tracking'))return ['tracking','journal','The gold arrow points to your task. Open the Journal for clues and controls.'];
 return null;
}
const fieldKeys={move:'Stick',interact:'Action',attack:'Attack',dodge:'Dodge',guard:'Guard',skill1:'Skill 1',bag:'Bag',journal:'Journal'};
function fieldTick(u,api,dt){
 const {g,done}=u;
 if(g.p.weaponGuard||g.p.guardHeld)done.add('guard');
 if(g.p.skillCd?.some(t=>t>0))done.add('skills');
 if(u.active&&u.elapsed>=10&&!['move','interact','attack','regroup','escape'].includes(u.active))done.add(u.active);
 if(u.only==='way'&&u.age>=42){u.finish?.();stop();return}
 const next=fieldLesson(u,api);
 if(!next){
  if(u.active){suspend();u.active=null;u.elapsed=0}
  return;
 }
 const [id,key,copy]=next;
 if(id!==u.active){
  window.BFNarration?.hide(u);panel?.querySelector('.narration-controls')?.remove();
  u.active=id;u.elapsed=0;u.refresh=0;
 }
 u.refresh-=dt;
 if(u.refresh>0&&!panel?.hidden)return;
 u.refresh=.2;
 const touch=window.matchMedia?.('(pointer:coarse)').matches&&!api.controller?.();
 const keys=!key?[]:touch?[fieldKeys[key]]:[...new Set((key==='move'?['up','left','down','right']:[key]).map(k=>api.hint(k).split(' / ')[0]))];
 if(!panel){
  panel=document.createElement('aside');panel.id='guidedLesson';panel.setAttribute('aria-label','Field hints');
  panel.innerHTML='<div class="hintTop"><span class="hintKeys"></span><span class="hintWords" role="status"></span><button type="button" aria-label="Dismiss hints" title="Dismiss hints" class="hintClose">&#215;</button></div><div class="lesson-actions"></div>';
  const row=panel.querySelector('.lesson-actions');
  function button(text,fn){const b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=fn;row.append(b)}
  if(u.tour)button('Show me around',()=>{stop();u.tour()});
  button('How to play',()=>{suspend();api.help?.()});
  panel.querySelector('.hintClose').onclick=()=>{u.finish?.();stop()};
  document.body.append(panel);
 }
 panel.hidden=false;panel.dataset.lesson=id;panel.dataset.rescue=g.rescue?'yes':'no';
 const words=panel.querySelector('.hintWords'),group=panel.querySelector('.hintKeys');
 if(words.textContent!==copy)words.textContent=copy;
 if(group.dataset.labels!==keys.join(' ')){
  group.dataset.labels=keys.join(' ');
  group.replaceChildren(...keys.map(k=>{const el=document.createElement('kbd');el.textContent=k;return el}));
 }
 if(window.innerWidth<=590)document.documentElement.style.setProperty('--lesson-height',panel.offsetHeight+'px');
 const line=id==='move'?'steps.rescue':id==='attack'?'steps.defend':null;
 const voice=line&&window.BFNarration?.resolve(line);
 if(voice)window.BFNarration.show(panel,voice,u,()=>guide===u&&u.active===id&&panel?.isConnected&&!panel.hidden);
}

function select(u){
 const {g,done}=u;
 if(u.only==='dash')return u.age<9?'dash':null;
 if(u.key&&!done.has('key'))return 'key';
 if(u.only==='key')return null;
 if(g.portal&&g.trial)return done.has('exit')?null:'exit';
 if(u.skill&&!done.has('skill'))return 'skill';
 if(u.only)return null;
 if(!done.has('move'))return 'move';
 const nearby=g.enemies?.some(e=>!e.dead&&e.active&&Math.hypot(e.x-g.p.x,e.z-g.p.z)<390);
 if(nearby&&!done.has('attack'))return 'attack';
 if(nearby&&!done.has('dodge'))return 'dodge';
 return basics.find(k=>!done.has(k)&&(k!=='charge'||g.p.weapon?.chg));
}
function keys(id,hint){
 if(id==='dash')return window.matchMedia?.('(pointer:coarse)').matches?[]:[hint('jump'),hint('dodge')].map(x=>x.split(' / ')[0]);
 if(window.matchMedia?.('(pointer:coarse)').matches)
  return {move:['Stick'],skill:['1'],attack:['Attack'],dodge:['Dodge'],jump:['Jump'],charge:['Attack']}[id]||[];
 if(id==='move')return [...new Set(['up','left','down','right'].map(k=>hint(k).split(' / ')[0]))];
 if(id==='exit'||id==='key')return [];
 return [hint(({charge:'attack',way:'interact',skill:'skill1'})[id]||id).split(' / ')[0]];
}
function draw(u,hint){
 const id=u.active;
 if(!panel){
  panel=document.createElement('aside');panel.id='guidedLesson';panel.setAttribute('aria-label','Field hints');
  panel.innerHTML='<div class="hintTop"><span class="hintKeys"></span><span class="hintWords" role="status"></span><button type="button" aria-label="Dismiss hints" title="Dismiss hints" class="hintClose">&#215;</button></div>';
  document.body.append(panel);
  panel.querySelector('.hintClose').onclick=()=>{guide?.finish?.();stop()};
 }
 const line=window.BFNarration?.resolve('steps.'+id);
 panel.hidden=false;
 panel.dataset.rescue='no';
 if(panel.dataset.lesson!==id){
  panel.dataset.lesson=id;
  const cls=window.__BF3?.meta.classId;
  const technique=({mage:'Tap for fire. Hold and release for frost.',ranger:'Release at the gold glint for a perfect shot.'})[cls];
  panel.querySelector('.hintWords').textContent=(id==='charge'&&technique?technique:
   id==='dodge'&&cls==='warrior'?'Dodge through the swing, then strike.':captions[id]);
  if(!window.__BF3?.meta.reduceMotion)panel.querySelector('.hintTop').animate?.([{opacity:.35,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:240});
 }
 const group=panel.querySelector('.hintKeys'),labels=keys(id,hint);
 if(group.dataset.labels!==labels.join(' ')){
  group.dataset.labels=labels.join(' ');
  group.replaceChildren(...labels.map(x=>{const k=document.createElement('kbd');k.textContent=x;return k}));
 }
 if(window.innerWidth<=590)document.documentElement.style.setProperty('--lesson-height',panel.offsetHeight+'px');
 if(line)window.BFNarration.show(panel,line,u,()=>guide===u&&u.active===id&&panel?.isConnected&&!panel.hidden);
}
function tick(g,mode,dt,input,api){
 const u=guide;
 if(!u)return false;
 if(g!==u.g||window.__BF3?.meta.tutOff||g.trialCompleted){stop();return false}
 if(mode!=='play'||window.BF_LOADING?.active||window.BFPortalTravel?.blocking){suspend();return false}
 // The reel and the result own the top of the screen. Preserve reading
 // time and still credit actions the player takes while the lesson waits.
 if(window.BFChestReveal?.active){observe(u,input);suspend();return false}
 u.age+=dt;u.elapsed+=dt;
 observe(u,input);
 if(g.rescue||u.only==='way'){fieldTick(u,api,dt);return false}
 const playing=['loading','waiting','playing'].includes(window.BFNarration?.state?.status);
 if(!playing&&u.active&&u.elapsed>(u.active==='move'?14:9))u.done.add(u.active);
 const next=select(u);
 // Record early actions at once. Let a spoken sentence land before replacing it.
 if(next!==u.active&&(!u.active||(!playing&&u.elapsed>1.45)||u.elapsed>11)){
  if(!next){
   if(!g.trial||u.only||g.portal)stop();
   else {suspend();u.active=null;g._tutorialSafe=false}
   return false;
  }
  u.active=next;u.elapsed=0;u.refresh=0;
 }
 if(u.active&&(u.refresh<=0||panel?.hidden||panel?.dataset.lesson!==u.active)){
  draw(u,api.hint);u.refresh=.28;
 }
 u.refresh-=dt;
 return false;
}

function map(g,mode){
 if(!mapCanvas){mapCanvas=document.createElement('canvas');mapCanvas.id='localMap';mapCanvas.width=320;mapCanvas.height=320;mapCanvas.setAttribute('aria-label','Map: gold routes, turquoise crossings and side passages, mint mentor after clearing a class trial, gold objective, blue teammates, cyan pings, green plus signs for healing pads, red enemies; orange Hunt or green Turn-in markers for active repeatable quests; purple search areas from the Abyssal Heart. In the Waystation, 1 marks the first campaign gate, $ the shops, star training, C challenges, R the Rift Hall. The map follows your camera orientation.');document.body.append(mapCanvas);}
 mapCanvas.hidden=!g||mode!=='play'||g.bonusActive||!!g.sparringRoom;if(mapCanvas.hidden)return;
 // Draw the same heading as this frame's world; smoothing here makes navigation lag.
 const nav=window.__BF_MAP_PARTY?.()||{},heading=nav.heading;
 const mapHeading=Number.isFinite(heading)?heading:(g.p.yaw||0);
 const turn=mapHeading+Math.PI,c=mapCanvas.getContext('2d'),p=g.p,scale=145/800,mid=160;
 c.clearRect(0,0,320,320);c.save();c.beginPath();c.roundRect(4,4,312,312,24);c.clip();c.fillStyle='#101923';c.fillRect(0,0,320,320);c.translate(mid,mid);c.rotate(turn);
 const xy=o=>[(o.x-p.x)*scale,(o.z-p.z)*scale];c.fillStyle='#435747';for(const o of g.segments||[]){const [x,y]=xy(o);c.fillRect(x-o.w*scale/2,y-o.d*scale/2,o.w*scale,o.d*scale);}
 // Project the same paths used to build the Homefields ground mesh.
 if(g.briarDistrict&&g.briarJourney){
  c.save();c.lineCap=c.lineJoin='round';
  for(const path of g.briarJourney.paths){
   c.strokeStyle=path.width>=140?'#b29b68':'#92845e';
   c.lineWidth=Math.max(3,path.width*scale*.6);c.beginPath();
   for(const [x,z] of path.points)c.lineTo((x-p.x)*scale,(z-p.z)*scale);
   c.stroke();
  }
  if(g.briarMill){
   c.fillStyle='#338299';c.fillRect((80-p.x)*scale,(-2235-p.z)*scale,310*scale,150*scale);
   if(g.briarMill.bridge>=1){c.fillStyle='#c7a875';c.fillRect((85-p.x)*scale,(-2270-p.z)*scale,190*scale,220*scale);}
  }
  c.restore();
 }
 for(const o of g.obstacles||[]){
  // Never paint the catch net as walkable space over the moving bridge.
  if(o.dial==='net')continue;
  c.fillStyle=o.nave==='roof'||o.nave==='nave'?'#b37b5b':o.nave==='lift'||o.nave==='steps'?'#ecd9ac':o.dial==='wing'?'#ecc478':o.dial==='study'?'#6986a3':o.kind==='plat'?'#819488':'#56636a';
  const [x,y]=xy(o);c.fillRect(x-o.w*scale/2,y-o.d*scale/2,o.w*scale,o.d*scale);
 }
 window.BFCrossroads?.map(g,c,scale);
 c.fillStyle='#26302d';for(const o of g.walls||[]){const [x,y]=xy(o);c.fillRect(x-o.w*scale/2,y-o.d*scale/2,o.w*scale,o.d*scale);}
 window.BFAerth?.landmarks(g,c,xy,turn);
 // Approximate search areas deliberately avoid revealing the exact shard position.
 c.fillStyle='#b26ef52d';c.strokeStyle='#ce9aff88';c.lineWidth=2;
 for(const o of nav.shards||[]){if(!Number.isFinite(o.x)||!Number.isFinite(o.z))continue;
  const area={x:Math.round(o.x/300)*300,z:Math.round(o.z/300)*300},[x,y]=xy(area);
  c.beginPath();c.arc(x,y,240*scale,0,Math.PI*2);c.fill();c.stroke();
  const rx=x*Math.cos(turn)-y*Math.sin(turn),ry=x*Math.sin(turn)+y*Math.cos(turn),extent=Math.max(Math.abs(rx),Math.abs(ry));
  if(extent>130){const k=130/extent,angle=Math.atan2(y,x);c.save();c.translate(x*k,y*k);c.rotate(angle);c.fillStyle='#cc92f5';c.beginPath();c.moveTo(9,0);c.lineTo(-6,-6);c.lineTo(-3,0);c.lineTo(-6,6);c.closePath();c.fill();c.restore();c.fillStyle='#b26ef52d';}
 }
 const marker=(o,color,r,edge=false)=>{if(!o||!Number.isFinite(o.x)||!Number.isFinite(o.z))return;let [x,y]=xy(o);const rx=x*Math.cos(turn)-y*Math.sin(turn),ry=x*Math.sin(turn)+y*Math.cos(turn),d=Math.max(Math.abs(rx),Math.abs(ry));if(d>138){if(!edge)return;x*=138/d;y*=138/d;}c.fillStyle=color;c.strokeStyle='#101923';c.lineWidth=2;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();c.stroke();};
 if(g.hub&&!g.hubArt?.riftHall){
   const landmark=(o,color,glyph)=>{if(!o)return;let [x,y]=xy(o);const rx=x*Math.cos(turn)-y*Math.sin(turn),ry=x*Math.sin(turn)+y*Math.cos(turn),d=Math.max(Math.abs(rx),Math.abs(ry));if(d>136){x*=136/d;y*=136/d;}c.fillStyle='#111c24';c.beginPath();c.arc(x,y,11,0,Math.PI*2);c.fill();c.fillStyle=color;c.beginPath();c.arc(x,y,8,0,Math.PI*2);c.fill();c.fillStyle='#182126';c.font='bold 12px system-ui';c.textAlign='center';c.textBaseline='middle';c.fillText(glyph,x,y+.5);};
   const route=g.departure||g.gates?.find(q=>q.open&&!q.done&&!q.side);
   // Use the same corners as the chevrons. An off-map gate in a straight
   // line can be on the other side of a building. End the line at the
   // first map edge and keep the gate number upright there.
   let pin=route;
   if(g.hubArt?.city&&g.departure&&window.__BF3?.meta.objectiveArrows!==false&&window.BFDepartures?.target(g)){
    const lead=g.cityGuide?.next;
    if(lead){
     const sn=Math.sin(turn),cs=Math.cos(turn);
     let x=0,y=0;
     c.save();c.beginPath();c.moveTo(0,0);
     for(let to=lead;to;to=to.next){
      const [u,v]=xy(to),rx=u*cs-v*sn,ry=u*sn+v*cs;
      let f=1;
      if(Math.abs(rx)>134){
       const ax=x*cs-y*sn;
       f=(Math.sign(rx)*134-ax)/(rx-ax);
      }
      if(Math.abs(ry)>134){
       const ay=x*sn+y*cs;
       f=Math.min(f,(Math.sign(ry)*134-ay)/(ry-ay));
      }
      x+=(u-x)*f;y+=(v-y)*f;c.lineTo(x,y);
      if(f<1)break;
     }
     c.lineJoin=c.lineCap='round';
     c.lineWidth=8;c.strokeStyle='#21180e';c.stroke();
     c.lineWidth=4;c.strokeStyle='#ffda76';c.stroke();c.restore();
     pin={x:p.x+x/scale,z:p.z+y/scale};
    }
   }
   landmark({x:-610,z:-110},'#e7af76','$');
   landmark({x:610,z:145},'#91c5da','★');
   if(route?.id!=='crownfall')landmark({x:0,z:g.hubArt?.city?1490:710},'#ba9bcf','C');
   landmark({x:-610,z:710},'#d3a8f2','R');
   if(g.hubArt?.city&&window.BFReel&&!g._visit&&!g._bellWar){
    // Keep the fish upright at every camera heading. Let the player arrow win up close.
    const [x,y]=xy(BFReel.chair),d=Math.hypot(x,y);
    if(d>17&&d<235){
     const k=Math.min(1,135/d);
     c.save();c.translate(x*k,y*k);c.rotate(-turn);
     c.fillStyle='#092432';c.beginPath();c.arc(0,0,13,0,Math.PI*2);c.fill();
     c.strokeStyle='#7adccf';c.lineWidth=1.75;c.stroke();
     c.fillStyle='#ffdc88';c.beginPath();c.ellipse(-2,0,7,4.6,0,0,Math.PI*2);c.moveTo(3,0);c.lineTo(9,-5);c.lineTo(9,5);c.fill();
     c.fillStyle='#152433';c.beginPath();c.arc(-5,-1,1.4,0,Math.PI*2);c.fill();c.restore();
    }
   }
   landmark({x:0,z:30},'#a4e8e8','◆');
   if(g.hubArt?.westMill&&route?.id!=='abbey')landmark(g.hubArt.westMill,'#97efbe','✤');
   if(g.hubArt?.packetBoat&&route?.id!=='isles')landmark(g.hubArt.packetBoat,'#70e4d3','⚑');
   if(g.hubArt?.mailBoat&&route?.id!=='marsh')landmark(g.hubArt.mailBoat,'#ffdc95','✉');
   if(g.hubArt?.eastQuay&&route?.id!=='drowned')landmark(g.hubArt.eastQuay,'#81dfef','⚓');
   // The Enter prompt takes over at the gate. Keep the player visible.
   if(pin&&route.id==='drillmaster'){
    if(Math.hypot(route.tx-p.x,route.tz-p.z)>109)landmark(pin,'#ffda76','+');
   }else if(pin&&route.id==='abbey'){
    if(Math.hypot(route.x-p.x,route.z-p.z)>96)landmark(pin,'#ffda76','✤');
   }else if(pin&&route.id==='isles'){
    if(Math.hypot(route.x-p.x,route.z-p.z)>107)landmark(pin,'#ffda76','⚑');
   }else if(pin&&route.id==='marsh'){
    if(Math.hypot(route.x-p.x,route.z-p.z)>105)landmark(pin,'#ffda76','✉');
   }else if(pin&&route.id==='drowned'){
    if(Math.hypot(route.x-p.x,route.z-p.z)>110)landmark(pin,'#ffda76','⚓');
   }else if(pin&&route.id==='crownfall'){
    if(Math.hypot(route.tx-p.x,route.tz-p.z)>112)landmark(pin,'#ffda76','♛');
   }else if(pin&&Math.hypot(pin.x-p.x,pin.z-p.z)>96)landmark(pin,'#ffda76',String(route.zi+1));
 }
 for(const e of g.enemies||[])if(!e.dead&&e.hp>0&&!e.dummy)marker(e,'#ff7470',e.boss?7:3);
 for(const q of nav.peers||[])marker(q,'#67baff',6,true);for(const m of g.marks||[])marker(m,'#72fff0',6,true);
 const hunt=window.BFCampaignHunts?.navigation(g,g.storyState);if(hunt){marker(hunt,hunt.color,8,true);let [x,y]=xy(hunt);const rx=x*Math.cos(turn)-y*Math.sin(turn),ry=x*Math.sin(turn)+y*Math.cos(turn),d=Math.max(Math.abs(rx),Math.abs(ry));if(d>138){x*=138/d;y*=138/d;}c.save();c.translate(x,y);c.rotate(-turn);c.font='bold 12px system-ui';c.textAlign='center';c.lineWidth=4;c.strokeStyle='#101923';c.fillStyle=hunt.color;const ly=ry< -115?18:-13;c.strokeText(hunt.label,0,ly);c.fillText(hunt.label,0,ly);c.restore();}
 if(g.trial&&g.hasKey){
  const door=(g.doors||[]).find(o=>o.type==='key'&&!o.open);
  if(door){
   let [x,y]=xy(door);
   const extent=Math.max(Math.abs(x*Math.cos(turn)-y*Math.sin(turn)),Math.abs(x*Math.sin(turn)+y*Math.cos(turn)))||1;
   const k=Math.min(1,129/extent);
   c.save();c.translate(x*k,y*k);c.rotate(-turn);
   c.fillStyle='#1a1410';c.beginPath();c.arc(0,0,19,0,Math.PI*2);c.fill();
   c.strokeStyle=c.fillStyle='#ffd276';c.lineWidth=4;c.beginPath();c.arc(0,-4,6,Math.PI,0);c.lineTo(6,2);c.stroke();
   c.fillRect(-10,-3,20,14);c.fillStyle='#2a1d11';c.fillRect(-2,1,4,7);c.restore();
  }
 }
 const mentor=window.BFPartyNavigation?.trialMentor?.(g);
 if(g.frontierId==='isles'){
  const f=window.BFIsles,r=g.frontier;
  marker(f.home,'#a3e1ff',7);marker(f.work,'#a3e1ff',7);
  for(const q of f.lines.flat())marker(q,'#fff7bf',5);
  if(r.pier===3&&!r.state.won)for(const b of r.weights)if(!b.cut)marker(b,'#ffc347',6,true);
 }else if(g.frontierId==='marsh'){
  const f=window.BFMarsh;
  marker(f.landing,'#a3e1ff',7);
  if(g.frontier.state.won)marker(f.home,'#a3e1ff',7);
  else if(g.frontier.beast)for(const q of g.frontier.chambers)if(!q.broken)marker(q,'#f8bb58',6,true);
 }else if(g.frontierId==='abbey'){
  const f=window.BFSpringfall;
  marker(f.start,'#a3e1ff',7);
  if(g.frontier.state.won)marker(f.home,'#a3e1ff',7);
  if(g.frontier.running)for(const a of g.frontier.patients)marker(a,a.rest?'#ffaf86':'#9af6c1',5,true);
  if(g.frontier.engineer&&!g.frontier.state.won)marker(f.wheel,'#9becff',6,true);
 }else if(g.frontier){
  const f=window.BFFrontier;
  marker(f.pier,'#a3e1ff',7);
  if(g.frontier.state.won)marker(f.home,'#a3e1ff',7);
  if(!g.frontier.state.ringer)marker(f.skiff,'#9af6c1',6,true);
 }
 const trip=g.frontier?.id==='drowned';
 const objective=g.frontier?.id==='isles'?window.BFIsles.target(g):
  g.frontier?.id==='marsh'?window.BFMarsh.target(g):
  g.frontier?.id==='abbey'?(window.BFSpringfall.target(g)||g.goalPos):
  trip?(window.BFFrontier.target(g)||(!g.frontier.state.won&&g.goalPos)):
  mentor||(g.frontier&&g.goalPos)||window.BFPartyNavigation?.target?.(g)||g.portal;
 // Follow the same bend as the gold arrow. Keep the distant quest target for the Journal.
 const pin=(g.cliffs||g.canyon)&&window.BFExpedition?window.BFExpedition.guide(g,objective):objective;
 marker(pin,mentor?'#6ff1c8':'#ffe047',mentor?9:7,true);
 if(mentor){let [x,y]=xy(mentor);const rx=x*Math.cos(turn)-y*Math.sin(turn),ry=x*Math.sin(turn)+y*Math.cos(turn),d=Math.max(Math.abs(rx),Math.abs(ry));if(d>138){x*=138/d;y*=138/d;}c.save();c.translate(x,y);c.rotate(-turn);c.font='bold 13px system-ui';const k=Math.min(1,138/Math.max(1,d)),labelY=ry*k< -115?19:-14;c.textAlign=rx*k< -110?'left':rx*k>110?'right':'center';c.lineWidth=4;c.strokeStyle='#101923';c.fillStyle='#6ff1c8';c.strokeText('Mentor',0,labelY);c.fillText('Mentor',0,labelY);c.restore();}
 c.restore();c.save();c.translate(mid,mid);c.rotate(mapHeading-(p.yaw||0));c.fillStyle='white';c.beginPath();c.moveTo(0,-11);c.lineTo(-7,7);c.lineTo(0,3);c.lineTo(7,7);c.fill();c.restore();
 c.fillStyle='#fff0c7';c.font='bold 18px system-ui';c.textAlign='center';c.textBaseline='middle';c.fillText('N',mid+Math.sin(turn)*148,mid-Math.cos(turn)*148);
}

const mapStyle=document.createElement('style');mapStyle.textContent='#localMap{width:216px!important;height:216px!important}@media(max-width:650px){#localMap{width:140px!important;height:140px!important}}';document.head.append(mapStyle);
function rescueClue(g){
 return {
  move:'Walk toward your father at the fallen beam. The gold prompt appears when you’re close enough.',
  interact:'Use the gold prompt beside Thomas to help him lift the beam.',
  escape:'Head out through the opening and down the path. Your neighbors are under attack.',
  attack:'Face the raiders near the wounded and attack. Dodge as they swing.',
  regroup:'The path is safe. Follow Thomas to the beds in the village.'
 }[rescueStep(g)];
}
window.BFGuidedTutorial={rescueClue,start,skill,crossing,keyFound,tick,map,stop,suspend,practice:suspend,control:()=>false,back:()=>false,
 get blocksPointerLock(){return false},
 get state(){
  if(!guide||(!guide.active&&(guide.g.rescue||guide.only==='way')))return null;
  return {id:guide.active||'watching',title:captions[guide.active]};
 }};
})();
