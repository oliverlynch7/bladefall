// Bellbridge fishing. Only the logbook goes in the character save. The current
// bite, rod motion and line tension are deliberately local to this visit.
(function(root){
'use strict';
const chair={x:706,z:866},tiers=['Common','Uncommon','Rare','Epic','Legendary'];
const colors=['#e3e9ee','#86ebb4','#76ceff','#dfa0ff','#ffd475'];
const prices=[[1,2],[3,4],[8,12],[28,40],[130,190]];
const rods=[
 [1,'Willow','#b07649','#eed39b'],[5,'Riverglass','#266a64','#80efd4'],
 [12,'Mariner','#214c85','#86d9ff'],[20,'Moonwake','#603a8c','#ecacff'],[30,'Suncrest','#9e4f24','#ffda72']
];
const priceFactor=[1,1.1,1.3,1.65,2.4];
// species, typical length in cm, typical mass in kg, back, belly, fin, silhouette, markings
const shoals=[
 [
 ['Silver Sprat',19,.089,0x427796,0xe0f5ec,0x618eb9,0,0],
 ['Rustfin Perch',24,.24,0x697f49,0xffe090,0xe97333,1,1],
 ['Harbor Herring',26,.21,0x31569a,0xceeefa,0x58768d,0,3],
 ['Pebble Carp',32,.64,0x946347,0xf5cd92,0xd2994c,1,2],
 ['Briar Dace',22,.13,0x40786d,0xc2e2cb,0xe5a244,0,0]
 ],[
 ['Copper Bream',34,.84,0xc36331,0xffe5a6,0xb94624,1,0],
 ['Ribbon Mackerel',36,.55,0x166482,0xabf8ee,0x7bd6b7,0,1],
 ['Bluebell Trout',42,.85,0x3959a8,0xffbfb8,0x709dea,0,2],
 ['Sunspot Wrasse',28,.38,0x3d9068,0xf6f569,0xe96746,1,2],
 ['Striped Pike',54,1.22,0x45794c,0xd2e691,0xe5b341,2,1]
 ],[
 ['Jade Lionfish',38,.83,0x147460,0x85ffd6,0x37eeaf,3,1],
 ['Glacier Char',49,1.48,0x407edb,0xb9f7ff,0x85eeff,0,2],
 ['Lantern Koi',44,1.86,0xf25127,0xfff4cc,0xfbb52f,1,2],
 ['Storm Sailfish',73,2.98,0x202b77,0x8cecff,0x348cf3,2,3],
 ['Coral Emperor',47,1.74,0xbc3962,0xffcb70,0xff607c,1,1]
 ],[
 ['Moonveil Rayfin',58,3.8,0x6247ba,0xffccff,0xa797ff,3,3],
 ['Forgeheart Bass',64,5.45,0x8c283c,0xffad33,0xff472c,1,1],
 ['Starfall Marlin',88,6.5,0x242372,0x65daff,0x908aff,2,2],
 ['Orchid Crownfish',56,3.5,0x762a86,0xfdabef,0xce67ed,3,0]
 ],[
 ['Dawnscale',85,12.4,0xf29a0a,0xfff4a2,0xff6726,3,3],
 ['Crown of the Deep',104,19.5,0x03496a,0x57ffee,0xffd671,2,1],
 ['Gilded Phoenix Koi',92,15.1,0xb52f1d,0xffd571,0xffe275,1,2],
 ['Sunspire Dragonfin',119,23,0x67408f,0xffe08a,0xffba2b,3,2]
 ]
];
const all=shoals.flat(),clamp=(n,l=0,h=1)=>Math.max(l,Math.min(h,n)),integer=(v,max=1e9)=>Number.isFinite(v)?clamp(Math.floor(v),0,max):0;
const need=lv=>64+lv*13+Math.floor(lv*lv*.47);
function rank(xp){
 let lv=1;while(lv<30&&xp>=need(lv)){xp-=need(lv);lv++}
 const rod=rods.findLastIndex(r=>lv>=r[0]);
 return {lv,rod,xp:lv===30?0:xp,goal:lv===30?0:need(lv)};
}
function read(raw){
 const records={};
 for(const f of all){
  const v=raw?.records?.[f[0]];
  if(integer(v?.count))records[f[0]]={count:integer(v.count),grams:integer(v.grams,100000)};
 }
 return {xp:integer(raw?.xp),earned:integer(raw?.earned),records};
}
function odds(level){
 // Independent of combat luck. Rod milestones account for part of the improvement.
 const gain=(level.lv-1)/29*.58+level.rod/4*.42;
 const u=.218+.119*gain,r=.046+.068*gain,e=.0057+.018*gain,l=.0003+.0015*gain;
 return [1-u-r-e-l,u,r,e,l];
}
function random(){return root.crypto.getRandomValues(new Uint32Array(1))[0]/4294967296}
function roll(log,rng=random){
 const level=rank(log.xp),chance=odds(level);
 let tier=0,v=rng();while(tier<4&&v>=chance[tier]){v-=chance[tier];tier++}
 const list=shoals[tier],species=list[Math.floor(rng()*list.length)];
 const size=(rng()+rng())*.5,scale=.72+.65*size;
 const cm=Math.round(species[1]*scale),grams=Math.max(1,Math.round(1000*species[2]*scale**3));
 const [lo,hi]=prices[tier],gold=Math.round((lo+(hi-lo)*size)*priceFactor[level.rod]);
 return {species,tier,size,cm,grams,gold,xp:[10,14,22,38,80][tier]+Math.round(size*3)};
}
function land(s){
 if(s.phase!=='lift'||s.paid)return false;
 s.paid=true;
 const f=s.fish,name=f.species[0],log=s.log,old=log.records[name];
 f.first=!old;f.record=!!old&&f.grams>old.grams;
 log.records[name]={count:(old?.count||0)+1,grams:Math.max(old?.grams||0,f.grams)};
 log.xp+=f.xp;log.earned+=f.gold;
 s.before=s.level;s.level=rank(log.xp);
 s.api.pay(f.gold);
 return true;
}
const clamp01=clamp;
const ease=x=>{x=clamp01(x);return x*x*(3-2*x)};
let visit=null,ui=null;
function sound(s,id){
 const {tone,noise}=s.api;
 const bell=(f,vol,dur,at=0,to=f)=>tone({f0:f,f1:to,dur,vol,at,a:.004});
 if(id==='cast'){noise({f0:580,f1:4900,vol:.065,dur:.33});bell(370,.025,.18,.02,170)}
 if(id==='splash'||id==='lift'){
  const big=id==='lift';
  noise({f0:1100,f1:5400,vol:big?.145:.074,dur:big?.46:.23});
  for(let i=0;i<(big?8:4);i++)bell(285+76*i,.034,.082,.031*i,660+145*i);
 }
 if(id==='bite'){bell(910,.08,.16);bell(1600,.075,.32,.085);noise({f0:4400,f1:430,vol:.054,dur:.21})}
 if(id==='slip')bell(320,.045,.27,0,114);
 if(id==='win'){
  // Layered brass click, glass overtones and a longer spray of coins on rarer catches.
  const n=s.fish.tier;
  noise({f0:590,f1:4200,dur:.12,vol:.069});
  bell(258+19*n,.09,.18,0,553+35*n);
  for(let j=0;j<2+n*2;j++){
   const f=1000+n*152+((j*491)%1130),at=.058+j*.064;
   bell(f,.046,.31+n*.075,at);bell(f*2.43,.012,.13,at);
  }
  if(n>=2){bell(420,.068,.5,.02,850);noise({f0:950,f1:8100,dur:.26+n*.14,vol:.04})}
  if(n===4){bell(98,.082,.74,.05,48);bell(1820,.046,1.6,.63,1814);bell(2740,.032,1.46,.63)}
 }
}
function phase(s,id){
 s.phase=id;s.t=0;s.held=false;s.key=null;
 if(id==='cast'){s.pull=false;s.fish=null;s.paid=false;s.reach=0;s.tension=.14;s.wait=2.45+random()*3.5;s.soundAt=0}
 if(id==='bite'){s.window=2.65;sound(s,'bite')}
 if(id==='lift'){land(s);sound(s,'lift')}
 if(id==='prize')sound(s,'win');
 if(id==='lost')sound(s,'slip');
 draw(s,true);
}
function start(g,meta,api){
 if(visit||!g?.hubArt?.city||g._visit||g._bellWar)return;
 const log=meta.fishing??=read();
 const s=visit={g,log,api,level:rank(log.xp),elapsed:0,reduced:!!meta.reduceMotion,phase:'',t:0,
  home:{x:g.p.x,y:g.p.y,z:g.p.z,yaw:g.p.yaw,cam:g.camYaw,pitch:g.camPitch}};
 api.begin();
 if(g.homecoming)g.homecoming.cut=true;
 Object.assign(g.p,{x:chair.x,y:0,z:chair.z,yaw:0,vx:0,vy:0,vz:0,onGround:true,atkTimer:0,holdT:0,attackHeld:false,dodgeTimer:0,emote:null,combatPose:null,weaponAction:null});
 g.interact=null;
 mount();phase(s,'seat');
}
function exit(resume=true){
 const s=visit;if(!s)return;
 const {g,home:h}=s;
 visit=null;ui.remove();ui=null;
 if(resume){
  Object.assign(g.p,{x:h.x,y:h.y,z:h.z,yaw:h.yaw});
  g.cam={x:h.x,y:h.y,z:h.z};g.camYaw=h.cam;g.camPitch=h.pitch;
  s.api.end();
 }
}
function press(id){
 const s=visit;if(!s||s.key)return;
 if(s.phase==='bite'){
  s.fish=roll(s.log);phase(s,'reel');s.held=true;s.key=id;
  s.tug=1.15+random()*.48;s.beat=2.84+random()*.6;s.click=0;
 }else if(s.phase==='reel'){s.held=true;s.key=id}
 else if(s.phase==='prize'||s.phase==='lost'){s.recast=s.phase==='prize';phase(s,'cast')}
}
function release(id){if(visit&&(!id||visit.key===id)){visit.held=false;visit.key=null}}
function step(g,dt){
 const s=visit;if(!s)return;
 if(g!==s.g||!g.hubArt?.city){exit(g===s.g);return}
 if(root.document.hidden)return;
 const pad=!s.api.padOff&&Array.from(navigator.getGamepads?.()||[]).find(Boolean);
 if(pad){
  s.gamepad=pad.buttons.some(b=>b.pressed)||s.gamepad;
  const a=pad.buttons[0]?.pressed,b=pad.buttons[1]?.pressed;
  if(a&&!s.pad)press('pad');if(!a)release('pad');
  if(b&&!s.back){exit();return}s.pad=a;s.back=b;
 }else if(s.gamepad){release('pad');s.gamepad=false;s.pad=false;s.back=false}
 s.elapsed+=dt;s.t+=dt;
 const t=s.t;
 switch(s.phase){
  case 'seat':if(t>.72)phase(s,'cast');break;
  case 'cast':
   if(t>.48&&!s.soundAt){sound(s,'cast');s.soundAt=1}
   if(t>1.43){phase(s,'wait');sound(s,'splash')}break;
  case 'wait':if(t>s.wait)phase(s,'bite');break;
  case 'bite':if(t>s.window){s.miss='The fish slipped away';phase(s,'lost')}break;
  case 'reel':{
   const n=s.fish.tier,u=(t-s.tug)%s.beat;
   s.pull=u>=0&&t>=s.tug&&u<.82+.07*n;
   s.tension=clamp(s.tension+dt*(s.held?(s.pull?.92+.04*n:.066):-.86));
   s.reach=clamp(s.reach+dt*(s.held?(s.pull?.042:.254-.013*n):-.022));
   if(s.held&&t>=s.click){s.click=t+.15;s.api.noise({dur:.033,vol:.022,f0:3400,f1:1400})}
   if(s.tension>=1||t>30){s.miss=t>30?'The hook came loose':'The line snapped';phase(s,'lost')}
   else if(s.reach>=1)phase(s,'lift');
   break;
  }
  case 'lift':if(t>1.48)phase(s,'prize');break;
 }
 draw(s);
}
function mount(){
 ui=document.createElement('section');ui.id='fishing';ui.setAttribute('aria-label','Fishing at Bellbridge');
 ui.innerHTML='<div class="fiTop"><div><small>Bellbridge &nbsp; / &nbsp; South quay</small><strong id="fiRank"></strong><div class="fiTrack"><i id="fiXP"></i></div><span id="fiNext"></span></div><div class="fiWallet"><i></i><b id="fiGold"></b> gold<b id="fiGain" hidden></b></div></div>'+
 '<div class="fiCard" id="fiPrize" aria-live="polite"></div>'+
 '<div class="fiBar"><div class="fiLabels"><small id="fiTag"></small><strong id="fiAction"></strong><span id="fiHelp"></span></div>'+
 '<div id="fiLine"><div class="fiTrack"><i id="fiDistance"></i></div><div class="fiTrack"><i id="fiStress"></i></div></div>'+
 '<div class="fiControls"><button id="fiButton"></button><button id="fiLeave">Leave <kbd>Esc</kbd></button></div></div>';
 document.body.append(ui);
 const b=ui.querySelector('#fiButton');
 b.onpointerdown=e=>{if(e.button!==0)return;visit.gamepad=false;e.preventDefault();b.setPointerCapture(e.pointerId);press(e.pointerId)};
 b.onlostpointercapture=b.onpointerup=b.onpointercancel=e=>release(e.pointerId);
 b.onclick=e=>{if(!e.detail){press('tap');release('tap')}};
 ui.querySelector('#fiLeave').onclick=()=>exit();
}
const $=id=>ui.querySelector('#fi'+id);
function draw(s,force=false){
 if(!ui)return;
 const t=s.t,k=s.phase,l=s.level,result=k==='prize',reel=k==='reel',bite=k==='bite',lost=k==='lost';
 const key=[k,s.held,s.pull,s.tension>.69,s.api.gold(),l.lv,s.gamepad].join('/');
 if(force||s.drawKey!==key){
  s.drawKey=key;
  const log=s.log,button=s.gamepad?'A':s.api.key(),state=reel?(s.pull||s.tension>.69?'ease':'wind'):k;
  ui.dataset.state=state;
  $('Rank').textContent='Fishing '+l.lv+'  ·  '+rods[l.rod][1]+' rod';
  $('XP').style.width=(l.goal?l.xp/l.goal*100:100)+'%';
  $('Next').textContent=(l.goal?l.xp+' / '+l.goal+' XP':'Master angler')+'   ·   '+Object.keys(log.records).length+' / '+all.length+' species';
  $('Gold').textContent=s.api.gold().toLocaleString();
  $('Gain').hidden=k!=='lift'||!s.paid;
  if(!$('Gain').hidden)$('Gain').textContent='+'+s.fish.gold+' gold';
  const [tag,act,hint]=({
   seat:['Angler’s rest','Taking a seat','Your first cast is automatic.'],
   cast:['Casting','Watch the float','Wait for the bite, then hold '+button+'.'],
   wait:['Line out','Wait for a bite','When the float dips, hold '+button+' or the hook button.'],
   bite:['Fish on!','Hook it now!','Hold '+button+' or press and hold the button.'],
   wind:['Fish on the line',s.held?'Reeling in…':'Hold to reel','Fill the blue bar. Release when the fish pulls.'],
   ease:['Watch the tension',s.held?'Let go!':'Keep the line loose','Wait for the pull to stop before reeling again.'],
   lift:['Landed','Nice catch!',''],
   prize:['South quay','Fish again?','Press '+button+' to cast again.'],
   lost:['Almost!',s.miss,'No gold lost. Cast again when you’re ready.']
  })[state];
  $('Tag').textContent=tag;$('Action').textContent=act;$('Help').textContent=hint;
  $('Leave').querySelector('kbd').textContent=s.gamepad?'B':'Esc';
  $('Line').hidden=!(reel||bite);
  $('Stress').parentNode.hidden=!reel;
  const b=$('Button');b.disabled=!(bite||reel||result||lost);
  b.textContent=(result||lost?'Cast again':reel?(state==='ease'?'Release':'Hold to reel'):bite?'Hook now':'Wait')+'  ·  '+button;
  $('Prize').hidden=!result;
  if(result){
   const f=s.fish,up=l.lv>s.before.lv,next=rods[l.rod+1],rod=l.rod>s.before.rod;
   ui.style.setProperty('--fish',colors[f.tier]);
   $('Prize').innerHTML='<small>'+tiers[f.tier]+(f.first?' &nbsp; · &nbsp; New species':f.record?' &nbsp; · &nbsp; Personal best':'')+'</small>'+
    '<h2>'+f.species[0]+'</h2><p>'+f.cm+' cm &nbsp; · &nbsp; '+(f.grams>=1000?(f.grams/1000).toFixed(2)+' kg':f.grams+' g')+'</p>'+
    '<div class="fiReward"><i></i> +'+f.gold+' gold</div><span>Added to wallet &nbsp; · &nbsp; +'+f.xp+' fishing XP</span>'+
    '<footer>'+(rod?'New rod! '+rods[l.rod][1]+' · Better luck, '+priceFactor[l.rod]+'× prices':up?'Fishing level '+l.lv+' reached!':next?next[1]+' rod at fishing level '+next[0]+' · '+priceFactor[l.rod+1]+'× prices':'Suncrest rod · Maximum luck · 2.4× prices')+'</footer>';
  }
 }
 if(reel||bite){
  $('Distance').style.transform='scaleX('+(bite?clamp(1-t/s.window):s.reach)+')';
  $('Stress').style.transform='scaleX('+s.tension+')';
 }
}
function camera(g){
 const s=visit;if(!s||s.g!==g)return;
 const {x,z}=chair,k=s.phase,t=s.t,prize=k==='prize';
 const lift=!s.reduced&&k==='lift'?Math.sin(Math.PI*ease(t/1.48)):0;
 const q=s.reduced?Number(prize):k==='lift'?ease((t-.28)/1.2):prize?1:k==='cast'&&s.recast?1-ease(t/.74):0;
 const shot=prize&&!s.reduced?ease(t/1.05):k==='cast'&&s.recast?q:0;
 const cast=!s.reduced&&k==='cast'?Math.sin(Math.PI*ease(t/1.43)):0;
 const mix=(a,b)=>a+(b-a)*q;
 const a=mix(.46,1.64),dist=mix(205+21*cast,101-7*shot);
 return {from:[x+Math.cos(a)*dist,mix(104,38-shot*3),z+Math.sin(a)*dist],
  look:[mix(x,16+x),mix(-22+39*cast+lift*29,29+lift*7),mix(88+z,9+z)],fov:mix(54+cast*12+lift*4,40-shot*2)};
}
function key(e,down){
 if(!visit)return;
 const act=visit.api.action(e.code);
 if(e.code==='Escape'||act==='pause'||act==='interact'||e.code==='Space'||e.code==='Enter'||e.code==='KeyE'){
  e.preventDefault();e.stopImmediatePropagation();
  if(!down){release(e.code);return}
  if(e.repeat)return;
  visit.gamepad=false;
  if(e.code==='Escape'||act==='pause')exit();else press(e.code);
 }else if(down&&!e.ctrlKey&&!e.altKey&&!e.metaKey)e.stopImmediatePropagation();
}
if(root.addEventListener){
 root.addEventListener('keydown',e=>key(e,true),true);
 root.addEventListener('keyup',e=>key(e,false),true);
 root.addEventListener('blur',()=>release());
}
const api={chair,read,roll,land,rank,need,odds,rods,prices,priceFactor,tiers,colors,shoals,step,exit,start,camera,get current(){return visit}};
root.BFReel=api;
if(typeof module!=='undefined')module.exports=api;
})(globalThis);
