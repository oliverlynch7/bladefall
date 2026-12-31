/* Guardian Hall. The renderer and local movement both sample the same
   skeleton. No gameplay query depends on a mesh finishing its download. */
(function(root){
'use strict';
const clamp=t=>Math.max(0,Math.min(t,1)),ease=t=>(t=clamp(t),t*t*(3-2*t));
const mix=(a,b,t)=>a+(b-a)*t,lerp=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
const add=(a,b)=>a.map((v,i)=>v+b[i]),xyz=([x,y,z])=>({x,y,z});
const spin=([x,y,z],a)=>[x,y*Math.cos(a)-z*Math.sin(a),y*Math.sin(a)+z*Math.cos(a)];
const saved=g=>g.storyState?.flags?.['mc.scholars'],cracked=g=>g.storyState?.flags?.['mc.crown'];
const size=620,deck=192,impact=3.35;
function install(g){
 const k=g.marbleArena.nave={stone:[],rider:null,lower:[],age:0};
 const e=g.boss;
 Object.assign(e,{mcAge:0,mcLift:0,mcBrace:1,mcCracked:false,mcSouth:false,h:838,r:157,yaw:0,untargetable:true});
 function slab(x,z,h,w,d,type='street'){
  const o={x,z,w,d,h,y0:h-22,slab:22,kind:'plat',invisible:true,nave:type,checkpoint:true};
  g.obstacles.push(o);k.stone.push(o);return o;
 }
 // Use the same end heights for the walking plane, its mesh and the lifting joints.
 function incline(x,z0,z1,y0,y1,w,type){
  const o=slab(x,(z0+z1)/2,Math.max(y0,y1),w,z0-z1,type);
  o.y0=Math.min(y0,y1)-22;
  o.deckProfile=[[z0,y0],[z1,y1]];
  return o;
 }
 g.bounds.maxZ=2720;
 slab(0,2450,102,830,402,'door');
 for(const side of [-1,1]){
  incline(side*259,2249,1936,102,146,272,'roof');
  slab(side*259,1790,146,287,292,'roof');
  g.storyObjects.push({key:'mc.shade.'+(side===1?'east':'west'),kind:'shutter',label:'Shield the scholars from falling stone',x:side*302,z:1790,y:146,range:115});
 }
 // The street between the roofs lifts as the guardian stands. A late
 // arrival can use it too. There is a catch under the first broken arch.
 incline(0,2249,1958,102,50,323,'catch');
 for(let j=0;j<5;j++)k.lower.push(incline(0,1958-j*61,j===4?1647.5:1958-(j+1)*61,50,50,260,'lift'));
 slab(0,1508,146,1138,279,'crossing');
 incline(0,1368.5,974,146,0,227,'steps');
 incline(-482,1368.5,946.5,146,deck,214,'roof');
 slab(-482,788,deck,218,317,'roof');
 slab(-422,532,deck,308,200,'nave');
 slab(-348,390,deck,213,92,'nave');
 k.broken=slab(-303,279,deck,185,133,'break');k.broken.checkpoint=false;
 k.crown={key:'mc.crown',kind:'crest',label:'Split the crown seal',x:0,y:800,z:100,range:100};
 g.storyObjects.push(k.crown);
 Object.assign(g.startPos,{x:0,z:2500,y:102});
 g.lastSafe={...g.startPos};Object.assign(g.p,g.startPos);Object.assign(g.cam||{},g.startPos);g._obsDirty=true;
}
function show(g,o){
 if(g.marbleArena&&o.key?.startsWith('mc.screen.'))return !g.boss.dead&&!(g.marbleArena.screenCd>0);
 if(o.key==='mc.crown')return !!g.marbleArena?.nave&&!g.boss.dead&&!cracked(g)&&g.boss.mcBrace>.99&&g.boss.mcLift>0;
 if(o.key?.startsWith('mc.shade.'))return !!g.marbleArena?.nave&&!saved(g)&&g.boss.mcAge<14&&!g.boss.dead;
 return true;
}
// Local rig coordinates use the bind length of the sculpted guardian.
// Plant the trailing boot, shift the pelvis, then plant the leading boot.
function pose(e){
 const a=e.mcAge||0,t=e.mcLift||0;
 const rise=ease((a-.15)/2.6),swing=ease((a-1.48)/1.3),slam=ease((a-2.82)/.53);
 const lift=ease(t/1.45),curl=ease((t-1.48)/.8)-ease((t-2.92)/.46);
 const shake=(ease((t-2.5)/.23)-ease((t-3.23)/.3))*Math.sin((t-2.6)*16);
 const stride=(t%5)/5,step=i=>clamp((stride-i*.5)*2);
 const foot=i=>[0,36*Math.sin(Math.PI*step(i))**2,(i?-1:1)*39*(1-Math.cos(step(i)*Math.PI*2))];
 const walk=lift*Math.sin(t*Math.PI*.4);
 const hips=[walk*26+shake*16,(rise-1)*808+lift*10+walk*8,walk*22];
 const reach=-.31-1.83*swing+1.23*slam-.41*lift+shake*.12;
 const pitch=-.28-1.44*swing+1.01*slam-.25*lift+curl*.23;
 const shoulder=add(hips,[-.29*size,.68*size,0]);
 const elbow=add(shoulder,spin([-.025*size,-.15*size,.0175*size],reach));
 const fist=add(elbow,spin([-.131*size,-.263*size,.04*size],pitch));
 const palm=add(fist,[-13,-17,54]);
 const grips=[add(palm,[-17,-27,118]),add(fist,[-82,23,75]),add(elbow,[-100,0,113]),
  add(shoulder,[-101,68,132]),add(hips,[-124,584,152]),add(hips,[0,752,149])];
 return {hips,foot,shoulder,elbow,fist,palm,reach,pitch,grips,curl,shake,rise};
}
function onSpur(p){return p.x< -200&&p.z<1250&&p.z>280&&p.y>=162}
function tick(g,dt,party,notice,strike){
 const m=g.marbleArena,k=m.nave,e=g.boss,p=g.p;
 if(!k)return;
 if(party&&!e.dead){
  const crew=party.filter(q=>q&&q.hp>0&&!q.downed&&!q.dead);
  if(e.mcAge||crew.some(q=>q.z<2290))e.mcAge+=dt;
  const mounted=crew.some(q=>q.climb&&q.y>176&&q.z<460&&q.x<130);
  const upstairs=crew.some(onSpur);
  if(crew.some(q=>q.z<1080&&q.y<145))e.mcSouth=true;

  if(cracked(g)&&!e.mcCracked){
   e.mcCracked=true;e.mcFractures=(e.mcFractures||0)+1;e.mcExposed=10;e.mcClock=10;e.mcState='recover';e.mcSouth=true;
   e.untargetable=false;strike(e);
  }
  const brace=(!e.mcSouth||mounted||upstairs)&&!e.mcCracked;
  if(brace){
   e.yaw-=Math.atan2(Math.sin(e.yaw||0),Math.cos(e.yaw||0))*Math.min(dt*8,1);
   if(Math.abs(Math.sin(e.yaw/2))<.012){e.yaw=0;e.mcBrace=clamp(e.mcBrace+dt*1.4)}
  }else e.mcBrace=clamp(e.mcBrace-dt*1.05);
  if(mounted&&!e.mcCracked){
   const high=crew.some(q=>q.climb&&q.z<410&&q.y>314);
   e.mcLift=high||e.mcLift>1.47?e.mcLift+dt:Math.min(1.47,e.mcLift+dt);
  }
  else if(!e.mcCracked)e.mcLift=Math.max(0,e.mcLift-dt*1.4);
  e.untargetable=!e.mcCracked&&(brace||e.mcAge<impact);
 }
 const a=e.mcAge||0;
 for(let j=0;j<5;j++){
  const o=k.lower[j],h=50+Math.round(ease((a-.65-j*.21)/2.25)*(j+1)*19);
  const start=j?k.lower[j-1].h:50;
  const end=j===4?mix(h,145,ease((h-99)/27)):h;
  if(h===o.h&&start===o.deckProfile[0][1])continue;
  const at=clamp((o.z+o.d/2-p.z)/o.d);
  const old=mix(o.deckProfile[0][1],o.deckProfile[1][1],at);
  if(p.onGround&&Math.abs(p.y-old)<1&&Math.abs(p.x)<=130&&Math.abs(p.z-o.z)<=o.d/2)p.y=mix(start,end,at);
  o.deckProfile[0][1]=start;o.deckProfile[1][1]=end;
  o.h=h;o.y0=Math.min(start,end)-22;g._obsDirty=true;
 }
 if(a>=impact&&!k.shattered){
  k.shattered=true;
  const index=g.obstacles.indexOf(k.broken);
  if(index>=0)g.obstacles.splice(index,1);
  g._obsDirty=true;
  if(k.age>0&&p.z>1350)notice('The hand broke through the west roof. You can climb the wrist there.','wallbreak');
 }
 if(a>0&&k.age===0)notice('Pull a blue lever to cover the scholars.');
 if(!saved(g)&&k.age<14&&a>=14&&p.z>1350)notice('The last scholars had to turn back.');
 if(saved(g)&&!k.aid){
  k.aid=true;g.healpads.push({x:176,z:826,y:0,r:61,charge:1,infinite:false});
  notice('The scholars reached the stairs. They left a healing spring beside the south screen.');
 }
 if(e.mcCracked&&!k.split){k.split=true;notice('Crown seal shattered. Strike the exposed marble!','wallbreak')}
 k.age=a;Object.assign(k.crown,xyz(pose(e).grips[5]));
}

const names=['wrist','forearm','elbow','shoulder','helm','crown'];
const warning=(e,r)=>r.i>=2&&e.mcLift<3.46;
function reach(g){
 const {p,boss:e}=g;
 return !e.dead&&!cracked(g)&&e.mcBrace>.99&&e.mcAge>=impact&&p.onGround&&!p.climb&&!p.downed&&Math.abs(p.y-deck)<8&&Math.hypot(p.x+329,p.z-368)<115;
}
function input(g,send){
 const p=g.p,k=g.marbleArena.nave,r=k.rider,e=g.boss;
 if(!r){
  if(!reach(g))return;
  return {x:-329,y:deck,z:368,label:'Catch the wrist · climb the Colossus',act:()=>{
   if(!reach(g))return;
   k.rider={i:-1,from:[p.x,p.y,p.z],q:0,warp:p.warpSerial,tap:true};
   p.climb={type:'ledge',q:0,height:36};p.vx=p.vy=p.vz=0;p.onGround=false;p.varJump=false;p.dodgeTimer=0;
  }};
 }
 if(r.exit||r.q>0||r.to!=null)return {label:r.exit?'Dropping to the plaza':r.to<r.i?'Caught a lower grip':'Reaching for the '+names[r.to??0],act:()=>{}};
 if(warning(e,r)){
  if(r.held||e.mcLift>=3.10)return {label:'Hold fast through the shake',act:()=>{}};
  return {label:'Fingers closing! Brace now',button:'BRACE',act:()=>{r.held=true}};
 }
 if(r.i===5)return {label:'Split the crown seal',button:'BREAK',act:()=>send('mc.crown')};
 return {button:'REACH',label:'Jump to the '+names[r.i+1],service:'Dodge to drop to the plaza',act:()=>{r.tap=true}};
}
function step(g,controls,dt,send,notice){
 const k=g.marbleArena.nave,r=k?.rider,p=g.p,e=g.boss;
 if(!r)return false;
 if(p.downed||p.dead||!p.climb||p.warpSerial!==r.warp){p.climb=null;k.rider=null;return false}
 const {grips}=pose(e);
 if(!r.exit&&(e.dead||e.mcCracked||controls.dodgeEdge||e.mcBrace<.94)){
  r.exit=true;r.from=[p.x,p.y,p.z];r.q=0;r.to=null;
  r.kick=(r.velocity||[0,0,0]).map(v=>Math.min(160,Math.max(-160,v)));
 }
 if(controls.jumpEdge&&!r.exit&&r.to==null)input(g,send)?.act();
 let v;
 if(r.exit){
  r.q=clamp(r.q+dt/.99);v=lerp(r.from,[137,0,320],ease(r.q));v[1]+=Math.sin(r.q*Math.PI)*82;
  // Push away from the breastplate before descending.
  v[2]+=Math.sin(Math.PI*r.q)*103;
  v=add(v,r.kick.map(speed=>speed*r.q*(1-r.q)**2));
 }else{
  if(!r.held&&!r.slip&&r.i>=2&&e.mcLift>=3.10&&e.mcLift<3.65){
   r.q=0;r.slip=true;r.to=r.i-1;notice('You caught the lower plate. Jump back up.','bigland');
  }else if(r.tap&&r.to==null&&!warning(e,r)&&r.i<5){r.to=r.i+1;r.q=0}
  r.tap=false;
  const a=r.i<0?r.from:grips[r.i];
  if(r.to!=null){
   r.q=clamp(r.q+dt/.58);
   v=lerp(a,grips[r.to],ease(r.q));
   v[1]+=Math.sin(r.q*Math.PI)*(r.to>r.i?32:5);
   v[2]+=Math.sin(r.q*Math.PI)*23;
   if(r.q===1){r.i=r.to;r.to=null;r.q=0}
  }else v=a;
 }
 const prev=[p.x,p.y,p.z];
 Object.assign(p,xyz(v),{vx:0,vy:0,vz:0,onGround:false,yaw:Math.PI-Math.max(0,-p.x/790)});
 r.velocity=v.map((z,i)=>(z-prev[i])/dt);
 p.climb={type:'ledge',q:r.q,height:r.held&&warning(e,r)?30:38};
 if(r.exit&&r.q===1){
  k.rider=null;p.climb=null;p.onGround=true;p.jumps=0;p.yaw=Math.PI;
  p.vx=clamp(r.velocity[0]/120)*120;p.vz=Math.max(-150,Math.min(150,r.velocity[2]));
  Object.assign(g.cam||{},xyz(v));
 }
 return true;
}
function camera(g,aspect){
 const r=g.marbleArena?.nave?.rider;if(!r)return;
 const p=g.p,e=g.boss,grips=pose(e).grips;
 const v=[p.x,p.y+22,p.z],next=i=>grips[Math.min(5,i+1)];
 const end=r.exit?v:r.to==null?next(r.i):lerp(next(r.i),next(r.to),ease(r.q));
 const at=lerp(v,end,.39),d=1+Math.max(0,1-aspect)*.85;
 const eye=add(at,[-170*d,103*d,275*d]);
 return {eye,at};
}
const api={size,impact,deck,install,pose,tick,step,show,input,camera,reach};
root.BFNave=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
