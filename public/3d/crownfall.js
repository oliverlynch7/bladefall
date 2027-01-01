import * as T from './three.module.js';
import {creatureFile} from './creature-cast.js?v=2480';
import {revisedClips} from './enemy-motion.js?v=2339';
import {loadKitModel} from './mob3d.js?v=2418f';
import {createHydra} from './hydra-art.js?v=2339';

const {sin,cos,PI,hypot,abs}=Math,TAU=2*PI;
// The roster uses the same skinned casts, action clips and articulated Hydra as the campaign.
const kings=[
 ['Brute','brute','#ffae69',195,140,['Maul','Shoulder charge','Quake'],['smash','charge','quake'],'Plough through a line of attackers and shatter the barricades.'],
 ['Hollow Marksman','archer','#ffdb94',269,92,['Longshot','Vault back','Arrow storm'],['shot','vault','salvo'],'Fire on the move. Vault away to fan three arrows across the court.'],
 ['The Fallen','warden','#adadff',220,122,['Cleave','Wraith step','Soul harvest'],['cut','blink','leech'],'Blink behind the closest fighter and drain health from the crowd.'],
 ['Frost Officer','sorcerer','#7debff',228,106,['Ice lance','Cold snap','Whiteout'],['ice','freeze','blizzard'],'Freeze your attackers, then shatter frozen targets with an ice lance.'],
 ['Ember Colossus','colossus','#ff7646',158,166,['Hammer','Lava trail','Eruption'],['smash','melt','eruption'],'Push through the ranks. The molten ground behind you keeps burning.'],
 ['Sea Hydra','hydra','#68ffda',183,138,['Snap','Tidal jet','Three tides'],['bite','torrent','tides'],'Bite with alternating heads. Drive the attackers back with jets of water.'],
 ['Marble Colossus','marblecolossus','#ffe597',167,162,['Stone fist','Mirror guard','Solar prism'],['smash','mirror','prism'],'Reflect incoming arrows and focus sunlight into burning rays.'],
 ['Abyss King','tyrant','#e991ff',213,127,['Reap','Abyss beam','Royal summons'],['cut','beam','summon'],'Pierce whole ranks with the beam. Summon two spectral royal guards.']
];
const limit=(v,b)=>Math.max(-b,Math.min(b,v));
function dist(a,b){return hypot(a.x-b.x,a.z-b.z)}
const attacks={smash:'slam',charge:'rush',quake:'stomp',shot:'volley',vault:'glide',salvo:'volley',cut:'sweep',blink:'thrust',leech:'sweep',ice:'mark',freeze:'burst',blizzard:'burst',melt:'sweep',eruption:'vents',mirror:'sweep',prism:'fall',beam:'beam',summon:'burst'};
const load=type=>loadKitModel(creatureFile(type));
export function bossRush(api){
 const {scene,cam,group,piece,header,menu,keys,button,held,edges,bind,announce,room}=api;
 scene.background=new T.Color('#202034');scene.fog=new T.Fog('#32233c',1180,2310);
 scene.add(new T.HemisphereLight('#ffe9cf','#857fb7',1.94));
 const key=new T.DirectionalLight('#ffe5be',2.36);key.position.set(450,900,440);scene.add(key);
 const rim=new T.DirectionalLight('#9abfff',1.54);rim.position.set(-290,320,-630);scene.add(rim);
 const arena=group(),floor=(...a)=>piece(arena,...a),edge='#b78048',ink='#252438',base='#514658';
 floor('tube','#2d273d',0,-50,0,1880,95,1880);
 for(let x=-5;x<=5;x++)for(let z=-5;z<=5;z++)if(hypot(x,z)<5.35)
  floor('box',(x+z)%2?'#625667':'#594e61',x*147,-9,z*147,145,18,145);
 for(let i=0;i<28;i++){
  const a=2*PI*i/28,x=844*sin(a),z=844*cos(a),h=i%2?220:341;
  floor('box',ink,x,17,z,190,63,77,0,a);
  if(z>460)continue;
  floor('box',base,x,h*.5,z,94,h,98,0,a);
  for(const y of [74,h-12])floor('box',edge,x,y,z,112,20,114,0,a);
  floor('cone',ink,x,h+65,z,148,143,148,0,a);
  floor('box','#8c2140',x*.93,h-82,z*.93,64,127,8,0,a);
  floor('box',edge,x*.92,h-70,z*.92,32,32,10,.785,a);
  floor('orb','#ffb564',x,h+123,z,25,48,25,0,0,0,true);
 }
 for(const n of [0,1,2])floor('box',n===1?edge:ink,0,n*.74+.49,0,420-n*26,1,420-n*26,0,PI*.25);
 for(const a of [-1,1])floor('box',edge,0,3,0,17,3,302,0,a*.68);
 api.pack(arena);
 const crates=[];
 for(const x of [-377,377])for(const z of [-345,345]){
  const root=group(x,0,z);
  piece(root,'box','#8d5944',0,40,0,88,80,87);
  for(const i of [-1,1])piece(root,'box','#e6b373',0,43,i*44,12,104,9,i*.78);
  crates.push({x,z,root});
 }
 const made=new Map(),foes=[],shots=[],fx=[],friends=[],pools={},pending=new Map();
 let chosen=0,stage='select',boss,player,selectSerial=0,queued=-1,until=0,round=0,delay=0,count=0,seat=0,gameTime=0,nextHit=0,attack=0,mirror=0,charge=0,melting=false,heading=0,lastHead=0;
 const ready=[0,0,0],bars=[],target=new T.Vector3();
 const alive=()=>stage==='fight';
 const resetActor=a=>{a.root.visible=true;a.root.position.set(0,0,0);a.root.rotation.set(0,0,0);a.action=a.lastPool=a.lastShard=a.lastHit=a.burn=0;return a};
 function newActor(type,height,src){
  if(type==='hydra'){
   const root=group(),body=group(0,52,133,root),art=createHydra(body);body.scale.setScalar(.171);api.extra.push(()=>art.dispose());
   const h={retreat:0,elapsed:0,head:0,state:'idle',kind:'bite',clock:0,broken:[0,1,2],x:0,y:75,z:420};
   return {root,pose(dt,t,moving,cast){
    h.elapsed=t;
    if(cast){h.kind=cast==='bite'?'bite':cast==='tides'?'sweep':'blast';h.state='strike';h.clock=.4;h.head=lastHead++%3;h.x=0;h.z=350}
    if((h.clock-=dt)<0)h.state='idle';
    art.update({hydraArena:h,enemies:[]})
   }}
  }
  const k=api.rig(src.scene,height/src._nativeH),clips=Object.fromEntries((src._revisedAnimations||(src._revisedAnimations=revisedClips(k.model,type,src.animations))).map(c=>[c.name,c]));
  if(src.sculpt){const tier=window.__BF3?.meta?.quality==='low'?(height>90?1:2):height>90?0:1;k.model.traverse(o=>{if(o.isSkinnedMesh)o.geometry=src.levels[tier]||src.decode(tier)})}
  k.model.position.y=-src._baseY*height/src._nativeH;
  return {root:k.pivot,pose(dt,t,moving,cast){
   if(cast){
    const motion=cast==='charge'?clips.BruteRush:clips['Attack_'+(type==='marblecolossus'&&cast==='smash'?'hammer':attacks[cast])];
    const clip=motion||clips.Attack||Object.values(clips).find(c=>c.name.startsWith('Attack'))||clips.Move;
    this.action=cast==='charge'?.62:.42;
    k.play(clip,clip.duration/this.action,true)
   }
   if((this.action-=dt)<=0)k.play(moving?clips.Move||clips.Idle:clips.Idle);
   k.mixer.update(dt)
  }}
 }
 function disposable(list){
  for(const e of list){e.root.visible=false;e.busy=false;if(!e.pool)e.root.removeFromParent()}
  list.length=0
 }
 const board=document.createElement('section'),tip=document.createElement('div');
 board.className='crownBook';board.setAttribute('aria-label','Choose a boss');
 tip.className='crownTip';
 board.append(room.querySelector('.deck'),api.mark,menu,tip);
 room.append(board);
 let framing='';
 function frameChoice(){
  // Leave the model the entire space beside or above the roster.
  const w=room.clientWidth,h=room.clientHeight,stamp=w+'x'+h+'-'+chosen;
  if(stamp===framing)return;
  framing=stamp;
  const panel=board.getBoundingClientRect(),below=panel.width>w*.65;
  const width=below?w:w-panel.right, height=below?Math.max(100,panel.top-48):h*.85;
  // The Hydra's necks spread far beyond its feet. Leave some space for
  // the Brute's hammer when he turns toward the camera too.
  const reach=boss[1]==='hydra'?548:boss[1]==='colossus'?496:boss[1]==='brute'?421:360;
  const z=Math.max(325,255*h/height,reach*h/width);
  cam.setViewOffset(w,h,below?0:-panel.right/2,below?(h-panel.top-48)/2:0,w,h);
  cam.position.set(0,104+.16*z,z);cam.lookAt(0,85,0)
 }
 function showChoice(i){
  if(stage!=='select')return;
  room.classList.add('picking');framing='';
  chosen=i;seat=++selectSerial;const request=seat;
  if(player)player.root.visible=false;player=null;
  boss=kings[i];const [name,type,c,,,labels,,desc]=boss;
  const cleared=!!(api.record.crowns&(1<<i));
  header('CROWNFALL   /   CHOOSE A BOSS',name,labels.join('   ·   '));
  menu.replaceChildren();keys.replaceChildren();
  kings.forEach(([title],k)=>{
   const won=!!(api.record.crowns&(1<<k));
   const b=button(menu,(won?'✓  ':'')+title,()=>showChoice(k));
   b.classList.toggle('active',k===i);b.setAttribute('aria-pressed',String(k===i));
   b.setAttribute('aria-label',title+(won?', first win claimed':''))
  });
  const start=button(menu,'Summoning…',launch);start.className='launch';start.disabled=true;
  tip.textContent=cleared?'First win claimed · Replay for fun':'Survive three waves · Earn gold on your first win';
  api.mark.textContent=desc;
  menu.children[i].focus({preventScroll:true});
  function done(src){
   if(request!==seat||api.closed())return;
   if(type!=='hydra'&&!src){start.textContent='Unable to load · select again';return}
   if(!made.has(i))made.set(i,newActor(type,type==='archer'?138:type==='colossus'?194:172,src));
   player=resetActor(made.get(i));player.root.position.y=0;
   start.disabled=false;start.textContent='Defend the crown   ·   E';
  }
  if(type==='hydra')done(null);else load(type).then(done)
 }
 const troops=['grunt','archer','siegeknight','caster'],assets=Promise.all(troops.map(load));
 function troop(type,h){
  const list=pools[type]??=[];
  let q=list.find(o=>!o.busy);
  if(!q){
   q=newActor(type,h,pending.get(type));q.pool=true;
   q.bar=piece(q.root,'box','#ff8d68',0,h+12,0,45,5,4,0,0,0,true);list.push(q);
  }
  q.busy=true;return resetActor(q)
 }
 function spawn(type,i){
  const e=troop(type,type==='siegeknight'?83:68),a=i*2.399+round,hp=type==='siegeknight'?117:type==='grunt'?63:49;
  Object.assign(e,{hp,max:hp,x:sin(a)*656,z:cos(a)*656,cd:1+i%3*.18,wind:0,frozen:0,ranged:type==='archer'||type==='caster',type});
  e.bar.visible=true;e.root.position.set(e.x,0,e.z);foes.push(e)
 }
 async function launch(){
  if(!player||stage!=='select')return;
  stage='loading';const models=await assets;if(api.closed())return;
  if(models.some(m=>!m)){stage='select';announce('The arena is still loading. Try again.');return}
  troops.forEach((t,i)=>pending.set(t,models[i]));
  room.classList.remove('picking');cam.clearViewOffset();
  keys.replaceChildren();menu.replaceChildren();bars.length=0;
  boss[5].forEach((name,i)=>{
   const b=button(keys,name);bind(b,['KeyE','Digit1','Digit2'][i]);bars.push(b)
  });
  const b=button(keys,'Roster',()=>select());b.className='roster';
  stage='fight';queued=-1;edges.clear();api.mark.textContent='';held.clear();ready.fill(0);gameTime=0;count=0;round=0;delay=.8;nextHit=0;attack=0;charge=0;mirror=0;
  Object.assign(player,{x:0,z:0,hp:boss[4],yaw:PI});heading=PI;
  for(const c of crates)c.root.visible=true;
  announce('Move with WASD · Hold E to strike · 1 and 2 for powers',3)
 }
 function resetCourt(){
  stage='select';for(const list of [foes,shots,fx,friends])disposable(list);
  announce('')
 }
 function select(){
  resetCourt();showChoice(chosen)
 }
 function spark(x,z,c,n=7){
  for(let k=0;k<n;k++){
   const root=piece(scene,'orb',c,x,42,z,12,17,12,0,0,0,true),a=k*TAU/n;
   fx.push({root,time:.35,x,z,dx:sin(a)*138,dz:cos(a)*138})
  }
 }
 function hurt(e,dmg,force=0){
  if(e.hp<=0)return;
  e.hp-=dmg;
  const l=Math.max(1,dist(e,player));
  e.x=limit(e.x+(e.x-player.x)/l*force,605);e.z=limit(e.z+(e.z-player.z)/l*force,605);
  spark(e.x,e.z,boss[2],4);
  if(e.hp<=0){count++;e.root.visible=false;spark(e.x,e.z,'#fff5cd')}
 }
 function targetOf(e,list){
  let best,delta=Infinity;
  for(const o of list)if(o.hp>0&&dist(e,o)<delta){best=o;delta=dist(e,o)}
  return best
 }
 function impact(n){
  if(nextHit>0||charge>0||mirror>0)return;
  nextHit=.32;player.hp-=n;spark(player.x,player.z,'#ff7768');
  player.root.rotation.x=-.17
 }
 function shoot(from,a,enemy=false,ice=false,damage=41,speed=583){
  const root=group(from.x,enemy?42:62,from.z);
  piece(root,'orb',enemy?'#ff7e68':boss[2],0,0,0,16,16,42,0,0,0,true);
  root.rotation.y=a;
  shots.push({root,x:from.x,z:from.z,dx:sin(a)*speed,dz:cos(a)*speed,time:2,enemy,ice,damage})
 }
 function within(e,r,facing=-1){
  const l=dist(player,e);return l<=r&&(l<65||((e.x-player.x)*sin(heading)+(e.z-player.z)*cos(heading))/l>facing)
 }
 function smashCrates(){
  for(const o of crates)if(o.root.visible&&within(o,178,-.15)){
   o.root.visible=false;player.hp=Math.min(boss[4],player.hp+12);spark(o.x,o.z,'#ffd583',14);announce('Broken stores · +12 health',.85)
  }
 }
 function cast(i,dt){
  const kind=boss[6][i],q=targetOf(player,foes),ranged=['shot','ice','torrent','beam','salvo','prism'].includes(kind);
  if(q&&(ranged||dist(player,q)<280||kind==='charge'||kind==='blink'))heading=Math.atan2(q.x-player.x,q.z-player.z);
  ready[i]=[kind==='smash'?.76:.48,4.2,10][i];
  player.pose(dt,gameTime,false,kind);attack=.27;api.chime();smashCrates();
  if(kind==='shot'||kind==='ice'){shoot(player,heading,false,kind==='ice',kind==='ice'?34:46);return}
  if(kind==='charge'||kind==='melt'){charge=.62;melting=kind==='melt';return}
  if(kind==='mirror'){mirror=3;return}
  if(kind==='vault'){
   player.x-=sin(heading)*164;player.z-=cos(heading)*164;nextHit=.6;
   for(let j=-1;j<=1;j++)shoot(player,heading+j*.24);return
  }
  if(kind==='blink'&&q){player.x=q.x+sin(heading)*75;player.z=q.z+cos(heading)*75;heading+=PI;hurt(q,81);return}
  if(kind==='summon'){
   for(const j of [-1,1]){const a=troop('siegeknight',82);a.bar.visible=false;friends.push(Object.assign(a,{time:8,x:player.x+j*72,z:player.z,cd:0}))}
   return
  }
  if(kind==='salvo'||kind==='tides'){
   const n=kind==='salvo'?15:24;
   for(let j=0;j<n;j++)shoot(player,heading+TAU*j/n,false,false,68,496)
  }
  if(kind==='beam'||kind==='torrent'||kind==='prism'){
   for(let j=0;j<(kind==='prism'?5:1);j++){
    const yaw=heading+j*TAU/5;
    const root=piece(scene,'box',boss[2],player.x+sin(yaw)*426,58,player.z+cos(yaw)*426,27,27,850,0,yaw,0,true,.68);
    fx.push({root,time:.34});
    for(const e of foes){
     const x=e.x-player.x,z=e.z-player.z;
     if(x*sin(yaw)+z*cos(yaw)>0&&abs(x*cos(yaw)-z*sin(yaw))<75)hurt(e,kind==='prism'?134:100,kind==='torrent'?245:0)
    }
   }
   return
  }
  const radius=({quake:354,leech:348,blizzard:690,freeze:340,eruption:423,bite:230})[kind]||187;
  for(const e of foes)if(e.hp>0&&within(e,radius,i? -1:-.24)){
   if(kind==='blizzard'||kind==='freeze')e.frozen=3.2;
   if(kind==='leech')player.hp=Math.min(boss[4],player.hp+9);
   hurt(e,i===2?115:i===1?37:kind==='smash'?76:54,kind==='quake'?175:17)
  }
  if(i===2||kind==='freeze')for(let j=0;j<24;j++){
   const a=j*TAU/24,root=piece(scene,kind==='eruption'?'cone':'rock',boss[2],player.x,25,player.z,29,kind==='eruption'?155:31,29,0,0,0,true);
   fx.push({root,time:.48,dx:sin(a)*radius*2,dz:cos(a)*radius*2})
  }
 }
 function end(win){
  stage='result';keys.replaceChildren();menu.replaceChildren();
  disposable(shots);disposable(fx);
  const gold=win?api.reward(1<<chosen):0;
  header('CROWNFALL   /   '+count+' DEFEATED',win?'Crown defended':'The court falls',win?(gold?'First win · +'+gold.toLocaleString('en-US')+' gold':boss[0]+' · First win already claimed'):boss[0]+'   ·   Wave '+round);
  button(keys,'Pick a boss · E',select);button(keys,'Fight again · 1',()=>{resetCourt();resetActor(player);launch()});
  announce('')
 }
 function stepFight(dt,t,x,z){
  gameTime+=dt;delay-=dt;attack-=dt;mirror-=dt;nextHit-=dt;charge-=dt;
  if(!foes.length&&delay<0){
   if(round===3){end(true);return}
   round++;for(let i=0;i<3+round;i++)spawn(troops[(i+round*2)%Math.min(4,round+1)],i+round*2);
   if(round>1){announce('Wave '+round+'   ·   '+(3+round)+' challengers');player.hp=Math.min(boss[4],player.hp+18)}
  }
  const length=hypot(x,z),speed=charge>0?565:boss[3]/Math.max(1,length);
  if(charge<=0&&length>.1&&attack<=0)heading=Math.atan2(x,z);
  player.x+=(charge>0?sin(heading):x)*dt*speed;player.z+=(charge>0?cos(heading):z)*dt*speed;
  ready.forEach((v,i)=>{ready[i]-=dt;const text=['E','1','2'][i]+' · '+boss[5][i]+(v>0?'   '+(v<1?v.toFixed(1):Math.ceil(v)):'');if(bars[i].textContent!==text)bars[i].textContent=text});
  // Buffer a quick tap through the end of a strike, including pointer and pad input.
  for(const [i,code] of ['KeyE','Digit1','Digit2'].entries())if(edges.has(code)&&ready[i]<.3){
   queued=i;until=gameTime+.3
  }
  if(queued!==-1&&gameTime>until)queued=-1;
  if(attack<=0&&charge<=0){
   const i=queued!==-1?queued:held.has('Digit2')&&ready[2]<=0?2:held.has('Digit1')&&ready[1]<=0?1:held.has('KeyE')?0:-1;
   if(i>=0&&ready[i]<=0){queued=-1;cast(i,dt)}
  }
  const radius=hypot(player.x,player.z);if(radius>645){player.x*=645/radius;player.z*=645/radius}
  player.root.position.set(player.x,0,player.z);player.root.rotation.y=heading;
  player.root.rotation.x*=Math.exp(-10*dt);player.pose(dt,t,length>.1||charge>0);
  if(charge>0){
   smashCrates();
   if(melting&&gameTime>(player.lastPool||0)){
    player.lastPool=gameTime+.095;
    fx.push({root:piece(scene,'tube','#ff652c',player.x,4,player.z,110,7,110,0,0,0,true),time:3,poolFire:true})
   }
   for(const e of foes)if(dist(player,e)<111&&gameTime>(e.lastHit||0)){hurt(e,98,107);e.lastHit=gameTime+.59}
  }
  if(mirror>0)for(let j=0;j<3;j++){
   const a=t*4+j*TAU/3;
   if(gameTime>(player.lastShard||0)||j>0&&player.lastShard===gameTime+.065){
    player.lastShard=gameTime+.065;
    fx.push({root:piece(scene,'orb',boss[2],player.x+sin(a)*106,74,player.z+cos(a)*106,26,87,19,0,a,0,true),time:.14})
   }
  }
  for(const f of friends){
   const q=targetOf(f,foes);f.time-=dt;f.cd-=dt;
   if(q){
    const a=Math.atan2(q.x-f.x,q.z-f.z);
    f.root.rotation.y=a;
    if(dist(f,q)>70){f.x+=sin(a)*dt*273;f.z+=cos(a)*dt*273}
    else if(f.cd<0){hurt(q,54);f.cd=.68;f.pose(dt,t,false,'attack')}
   }
   f.root.position.set(f.x,0,f.z);f.pose(dt,t,true)
  }
  for(const e of foes){
   if(e.hp<=0)continue;
   e.cd-=dt;e.frozen-=dt;
   const angle=Math.atan2(player.x-e.x,player.z-e.z),distance=dist(e,player),range=e.ranged?470:103;
   let moving=false;
   if(e.frozen>0)e.root.rotation.z=.19;
   else{
    e.root.rotation.z=0;
    if(e.wind>0){
     e.wind-=dt;
     if(e.wind<=0){
      if(e.ranged)shoot(e,e.root.rotation.y,true,false,9,287+round*23);
      else if(distance<144){
       if(mirror>0)hurt(e,71,80);else impact(e.type==='siegeknight'?14:9)
      }
      e.cd=e.ranged?1.95:1.16
     }
    }else{
     e.root.rotation.y=angle;
     if(distance>range){
      const step=dt*(88+round*17+(e.type==='grunt'?34:0));
      e.x+=sin(angle)*step;e.z+=cos(angle)*step;moving=true;
     }else if(e.cd<=0){e.wind=.44;e.pose(dt,t,false,'attack')}
     for(const a of foes)if(e!==a&&dist(e,a)<54){e.x+=(e.x-a.x)*dt*2;e.z+=(e.z-a.z)*dt*2}
    }
   }
   e.bar.scale.x=Math.max(.01,e.hp/e.max*47);e.bar.rotation.y=-e.root.rotation.y;
   e.root.position.set(e.x,0,e.z);e.pose(dt,t,moving);
  }
  for(const q of shots){
   q.time-=dt;q.x+=q.dx*dt;q.z+=q.dz*dt;q.root.position.set(q.x,q.root.position.y,q.z);
   if(q.enemy&&dist(q,player)<77){
    if(mirror>0){q.enemy=false;q.dx*=-1.6;q.dz*=-1.6;q.damage=87}
    else{impact(q.damage);q.time=0}
   }else if(!q.enemy){
    const e=targetOf(q,foes);
    if(e&&dist(q,e)<46){
     hurt(e,q.damage*(e.frozen>0&&q.ice?3:1));if(q.ice)e.frozen=1.65;q.time=0
    }
   }
  }
  for(const f of fx.slice()){
   f.time-=dt;
   if(f.dx!=null){f.root.position.x+=f.dx*dt;f.root.position.z+=f.dz*dt;f.root.position.y+=dt*(f.time-.175)*1350}
   if(f.poolFire)for(const e of foes)if(dist(f.root.position,e)<82&&gameTime>(e.burn||0)){hurt(e,24);e.burn=gameTime+.45}
  }
  for(const list of [foes,shots,fx,friends])for(let i=list.length-1;i>=0;i--){
   const q=list[i];if(q.hp<=0||q.time<=0){
    q.root.visible=false;q.busy=false;if(!q.pool)q.root.removeFromParent();list.splice(i,1);
    if(list===foes&&!list.length)delay=1.4
   }
  }
  header(round?'CROWNFALL   /   WAVE '+round+' OF 3':'CROWNFALL   /   GET READY',boss[0],Math.ceil(player.hp)+' / '+boss[4]+' HP   ·   '+foes.length+' challengers',player.hp/boss[4]);
  if(player.hp<=0)end(false);
 }
 showChoice(0);
 return {step(dt,t,x,z){
  if(stage==='select'||stage==='loading'){
   if(player){player.root.rotation.y=api.meta.reduceMotion?0:sin(t*.54)*.49;player.pose(dt,t,false)}
   if(stage==='select'&&edges.has('KeyE'))launch();
   frameChoice()
  }else{
   if(alive())stepFight(dt,t,x,z);
   else if(edges.has('KeyE'))select();
   else if(edges.has('Digit1')){resetCourt();resetActor(player);launch()}
   const cx=player.x*.71,cz=player.z*.68;cam.position.set(cx,cam.aspect<1?992:778,cz+652);target.set(cx,12,cz-65);cam.lookAt(target)
  }
 }}
}
