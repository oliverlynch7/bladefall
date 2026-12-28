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
 camera:['Look around','Drag to turn. Click the game to aim in shoulder view. Scroll to zoom.'],
 interact:['interact','When a gold button appears, use it to talk or pick something up.'],
 tracking:['journal','Follow the gold arrow. Open the quest card to see all tasks, clues and controls.'],
 vitals:['Health & mana','Red is your health. Green crosses heal you. The blue bar powers skills.'],
 dodge:['dodge','Dodge as an enemy swings. Move to choose a direction.'],
 guard:['guard','Hold to defend with a weapon that can block.'],
 jumping:['jump','Hold to jump higher. Dodge in the air to cross a gap.'],
 skills:['skill1','Your skill bar is at the bottom. Use a lit skill. Watch it refill before using it again.'],
 gear:['bag','Choose a slot in your bag to compare replacements. A star keeps an item safe from sale.'],
 advance:['Progress','The bars below your skills show hero level and class rank. Ranking up unlocks new skills.'],
 menu:['pause','Pause to change controls or free your mouse. Your journal has a full controls list.'],
 welcome:['Bellbridge','You made it through the gate. This city is your safe base while you push back the Legion.'],
 way:['interact','Use the Waystone to travel or heal. The route board marks the next road on your map.'],
 build:['Supply Crates','Earn crates by clearing regions and side adventures. At the Waystone choose Rebuild Bellbridge to fund a project.'],
 market:['Market','See the Quartermaster for gear. More people and services return as you clear the roads.'],
 games:['Games','Cross the south bridge for optional games. Follow the gold arrow to continue the story.']
};
const course=['camera','interact','tracking','vitals','dodge','guard','jumping','skills','gear','advance','menu'];
const city=['welcome','way','build','market','games'];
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
function select(u){
 const {g,done}=u;
 if(u.only==='dash')return u.age<9?'dash':null;
 if(u.only==='way')return city.find(k=>!done.has(k))||null;
 if(u.key&&!done.has('key'))return 'key';
 if(u.only==='key')return null;
 if(g.portal&&g.trial)return done.has('exit')?null:'exit';
 if(u.skill&&!done.has('skill'))return 'skill';
 if(u.only)return null;
 if(g.rescue){
  const r=g.rescue;
  if(r.freed)done.add("interact");
  if(u.age<.4)return null;
  if(!r.freed&&!done.has('move'))return 'move';
  if(!done.has('attack')&&r.freed&&r.guards.some(e=>e.active&&!e.dead&&e.hp>0&&Math.hypot(e.x-g.p.x,e.z-g.p.z)<350))return 'attack';
  if(!r.freed&&g.interact&&!done.has('interact'))return 'interact';
  if(!r.escaped)return ['camera','tracking','vitals'].find(k=>!done.has(k))||null;
  return course.find(k=>!done.has(k))||null;
 }
 if(!done.has('move'))return 'move';
 const nearby=g.enemies?.some(e=>!e.dead&&e.active&&Math.hypot(e.x-g.p.x,e.z-g.p.z)<390);
 if(nearby&&!done.has('attack'))return 'attack';
 if(nearby&&!done.has('dodge'))return 'dodge';
 return basics.find(k=>!done.has(k)&&(k!=='charge'||g.p.weapon?.chg));
}
function keys(id,hint){
 if(lessons[id]&&id!=='dodge'||id==='dodge'&&guide?.g.rescue){
  const key=lessons[id][0];
  if(!/^[a-z0-9]+$/.test(key))return [key];
  if(window.matchMedia?.('(pointer:coarse)').matches)return [{skill1:'Skill 1',interact:'Action',jump:'Jump',pause:'Pause',bag:'Bag',journal:'Journal',dodge:'Dodge',guard:'Guard'}[key]];
  return (id==='skills'?['skill1','skill2','skill3','skill4']:[key]).map(k=>hint(k).split(' / ')[0])
 }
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
  if(u.g.rescue||u.only==='way'){
   const extra=document.createElement('div');extra.className='lesson-actions';
   const button=(text,fn)=>{const b=document.createElement('button');b.textContent=text;b.onclick=fn;extra.append(b)};
   if(u.tour)button('Show me around',()=>{stop();u.tour()});
   button('Next ›',()=>{if(guide!==u)return;u.done.add(u.active);u.elapsed=14;window.BFNarration?.hide(u)});
   panel.append(extra);
  }
 }
 const home=u.g.rescue,way=u.g.hubArt?.city&&id==='way';
 const info=(home||u.only==='way')&&lessons[id],touch=window.matchMedia?.('(pointer:coarse)').matches;
 const custom=info?(touch&&id==='camera'?'Drag the open side of the screen to turn the camera.':touch&&id==='menu'?'Tap Pause for settings. Find the full guide in your journal.':info[1]):home?(id==='move'?'Move toward Thomas':'Attack the raiders'):null;
 const cue=home?(id==='move'?'rescue':'defend'):id;
 const line=info?null:window.BFNarration?.resolve('steps.'+cue);
 panel.hidden=false;
 panel.dataset.rescue=home?'yes':'no';
 if(panel.dataset.lesson!==id){
  panel.dataset.lesson=id;
  const cls=window.__BF3?.meta.classId;
  const technique=({mage:'Tap for fire. Hold and release for frost.',ranger:'Release at the gold glint for a perfect shot.'})[cls];
  panel.querySelector('.hintWords').textContent=custom||(id==='charge'&&technique?technique:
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
 u.age+=dt;u.elapsed+=dt;
 observe(u,input);
 const playing=['loading','waiting','playing'].includes(window.BFNarration?.state?.status);
 if(!playing&&u.active&&u.elapsed>(u.active==='move'?14:u.only==='way'?12:9))u.done.add(u.active);
 if(g.rescue&&g.rescue.escaped&&course.every(k=>u.done.has(k))||u.only==='way'&&city.every(k=>u.done.has(k))){u.finish?.();stop();return false}
 const next=select(u);
 // Record early actions at once. Let a spoken sentence land before replacing it.
 if(next!==u.active&&(!u.active||(!playing&&u.elapsed>1.45)||u.elapsed>11)){
  if(!next){
   if(g.rescue){suspend();u.active=null}
   else if(!g.trial||u.only||g.portal)stop();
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
 for(const o of g.obstacles||[]){c.fillStyle=o.kind==='plat'?'#819488':'#56636a';const [x,y]=xy(o);c.fillRect(x-o.w*scale/2,y-o.d*scale/2,o.w*scale,o.d*scale);}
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
   if(route)landmark(route,'#ffda76',String(route.zi+1));
   landmark({x:-610,z:-110},'#e7af76','$');
   landmark({x:610,z:145},'#91c5da','★');
   landmark({x:0,z:g.hubArt?.city?1490:710},'#ba9bcf','C');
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
   if(g.hubArt?.westMill)landmark(g.hubArt.westMill,'#97efbe','✤');
   if(g.hubArt?.eastQuay)landmark(g.hubArt.eastQuay,'#81dfef','⚓');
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
  marker(f.start,'#a3e1ff',7);
  if(g.frontier.state.won)marker(f.home,'#a3e1ff',7);
  else if(g.frontier.beast)for(const q of g.frontier.chambers)if(!q.broken)marker(q,'#f8bb58',6,true);
 }else if(g.frontierId==='abbey'){
  const f=window.BFSpringfall;
  marker(f.start,'#a3e1ff',7);
  if(g.frontier.running)for(const a of g.frontier.patients)marker(a,a.rest?'#ffaf86':'#9af6c1',5,true);
  if(g.frontier.engineer&&!g.frontier.state.won)marker(f.wheel,'#9becff',6,true);
 }else if(g.frontier){
  const f=window.BFFrontier;
  marker(f.pier,'#a3e1ff',7);
  if(!g.frontier.state.ringer)marker(f.skiff,'#9af6c1',6,true);
 }
 marker(mentor||(g.frontier&&g.goalPos)||window.BFPartyNavigation?.target?.(g)||g.portal,mentor?'#6ff1c8':'#ffe047',mentor?9:7,true);
 if(mentor){let [x,y]=xy(mentor);const rx=x*Math.cos(turn)-y*Math.sin(turn),ry=x*Math.sin(turn)+y*Math.cos(turn),d=Math.max(Math.abs(rx),Math.abs(ry));if(d>138){x*=138/d;y*=138/d;}c.save();c.translate(x,y);c.rotate(-turn);c.font='bold 13px system-ui';const k=Math.min(1,138/Math.max(1,d)),labelY=ry*k< -115?19:-14;c.textAlign=rx*k< -110?'left':rx*k>110?'right':'center';c.lineWidth=4;c.strokeStyle='#101923';c.fillStyle='#6ff1c8';c.strokeText('Mentor',0,labelY);c.fillText('Mentor',0,labelY);c.restore();}
 c.restore();c.save();c.translate(mid,mid);c.rotate(mapHeading-(p.yaw||0));c.fillStyle='white';c.beginPath();c.moveTo(0,-11);c.lineTo(-7,7);c.lineTo(0,3);c.lineTo(7,7);c.fill();c.restore();
 c.fillStyle='#fff0c7';c.font='bold 18px system-ui';c.textAlign='center';c.textBaseline='middle';c.fillText('N',mid+Math.sin(turn)*148,mid-Math.cos(turn)*148);
}

const mapStyle=document.createElement('style');mapStyle.textContent='#localMap{width:216px!important;height:216px!important}@media(max-width:650px){#localMap{width:140px!important;height:140px!important}}';document.head.append(mapStyle);
window.BFGuidedTutorial={start,skill,crossing,keyFound,tick,map,stop,suspend,practice:suspend,control:()=>false,back:()=>false,
 get blocksPointerLock(){return false},
 get state(){return guide?{id:guide.active||'watching',title:captions[guide.active]}:null}};
})();
