// Optional solo set pieces. Authored anchors use the same seat and approach
// checks as journeys. Each success pays once per hero, never advances a quest.
(function(root){
'use strict';
const {abs,sin,cos,hypot,max,min,PI}=Math;
const events=[
 ['Out of the smoke','Lead the neighbors to Mara',[437,349,0],'Stay with the family. Follow the lanterns to Mara.'],
 ['Break the convoy','Ambush the prison wagon',[-934,-1410,0],'Catch the wagon and cut both ropes before it reaches the pass.'],
 ['The broken battery','Load the siege engine',[-347,-193,0],'Fire when the gold arm points at a red banner.'],
 ['Whiteout','Ride the avalanche chute downhill',[-909,-3970,580],'Steer between snowdrifts. Jump the fallen pines.'],
 ['Runaway freight','Take the runaway ore cart',[-740,-2260,100],'Steer onto the lit rail. Jump the chain barriers.'],
 ['Black sails','Man the shore cannon',[292,440,30],'Fire when the raider crosses the sights. Sink it before it escapes.'],
 ['Falling gardens','Save the orchard seeds',[-1290,-1800,190],'Collect three seed cases before the aqueduct falls.'],
 ['The last company','Raise the company banner',[-776,-1040,120],'Advance with the shield line. Protect the standard by clearing nearby enemies.']
];
const routes=[
 [[405,368,0],[211,365,0],[0,350,0],[-66,190,0],[-160,122,0]],
 [[-1000,-1450,0],[-440,-1500,0],[-670,-2070,0],[0,-2450,0]],
 [],
 [[-920,-3950,580],[-420,-3220,478],[560,-2920,440],[960,-2750,470]],
 [[-780,-2310,100],[-310,-2950,100],[0,-3520,100]],
 [],
 [[-1450,-1740,180],[-1390,-2370,200],[-880,-3100,287],[0,-3200,360]],
 [[-780,-1050,120],[-1140,-1380,120],[-1200,-1960,140],[-1050,-2550,180],[0,-2780,200]]
];
const colors=['#ffb355','#ffa773','#f16e52','#81deff','#fca145','#5ce7eb','#ffe070','#96cfef'];
const pos=([x,z,y])=>({x,z,y});
const dist=(p,q)=>hypot(p.x-q.x,p.z-q.z);
const valid=(g,r)=>!!r&&g.expedition===r&&r.scene===g.enemies&&!g.hub&&!g.trial&&!g.side&&!g.voyage&&!g.bonusActive&&g.area===0;
function install(r,seat,book){
 if(r.i%2||!events[r.i/2])return;
 const n=r.i/2,[title,label,place,hint]=events[n];
 if((book?.march||0)&1<<n)return;
 function safe(at){
  for(const d of [0,71,129,212])for(let k=0;k<(d?8:1);k++){
   const a=seat({x:at[0]+d*cos(k*PI/4),z:at[1]+d*sin(k*PI/4),y:at[2]});
   if(a&&r.rides.every(v=>dist(a,v.a)>118&&dist(a,v.b)>97))return a;
  }
 }
 const from=safe(place);if(!from)return;
 const points=[from,...routes[n].slice(1).map(pos)];
 if(n===3||n===4){
  const last=safe(routes[n].at(-1));if(!last)return;
  points[points.length-1]=last;
 }
 if(n===6){
  for(let i=1;i<points.length;i++){const q=safe(routes[n][i]);if(!q)return;points[i]=q;}
 }
 let length=0;
 for(let i=1;i<points.length;i++){length+=dist(points[i-1],points[i]);points[i].at=length}
 from.at=0;
 r.march={n,title,from,label,hint,points,length,running:false,done:false,active:false,cooldown:0};
}
function sample(m,f,offset=0){
 const l=max(0,min(1,f))*m.length;
 let i=1;while(i<m.points.length-1&&m.points[i].at<l)i++;
 const a=m.points[i-1],b=m.points[i],u=(l-a.at)/max(.1,b.at-a.at);
 const yaw=Math.atan2(b.x-a.x,b.z-a.z);
 return {x:a.x+(b.x-a.x)*u-offset*cos(yaw),z:a.z+(b.z-a.z)*u+offset*sin(yaw),y:a.y+(b.y-a.y)*u,yaw};
}
function start(g,m,api){
 Object.assign(m,{running:true,t:0,f:0,hits:0,shot:0,actionAt:0,q:m.from,tries:0,steer:0,jump:0,flash:0});
 if(m.n===2||m.n===5){
  g.camYaw=g.p.yaw=m.n===5?0:PI;
  g.camPitch=.13;
 }
 if(m.n===3||m.n===4){
  const a=sample(m,.01);
  g.expedition.active={march:m,route:{kind:'run'},t:0,from:m.from,to:m.points.at(-1),duration:m.n===3?9:8};
  g.camYaw=a.yaw;g.p.yaw=a.yaw;
 }
 api.chime();
}
function finish(g,m,api,won){
 m.running=false;m.done=won;m.cooldown=4;
 if(won)api.win(m.n);
 api.notice(m.title,won?'Safe passage  ·  +2 salvage':'The main road is still open. Return to the banner to try again.');
}
function fire(g,m,api){
 if(m.shot>0)return;
 m.shot=.78;m.tries++;m.flash=.35;m.strike={...m.target};
 const success=abs(m.aim-m.mark)<(m.n===2?.205:.22);
 if(success)m.hits++;
 api.result(success);if(success)api.wave(m.from,380);
}
function interact(g,api){
 const r=g.expedition,m=r?.march,p=g.p;
 if(!valid(g,r)||!m||m.done||m.cooldown>0||r.active||p.dead||p.downed||!p.onGround||m.taking)return;
 const a=m.running&&m.n===1?m.q:m.from;
 if(dist(p,a)>110||abs(p.y-a.y)>65||!api.near(p,a))return;
 if(m.running&&(![1,2,5].includes(m.n)||m.actionAt>0||m.shot>0))return;
 const label=!m.running?(m.ready?'Board now':m.label):m.n===1?'Cut a rope':m.n===2?'Fire the catapult':'Fire the cannon';
 return {...a,y:a.y+102,label,button:m.running?'ACT':'OPTIONAL',act(){
  if(m.done||g.expedition!==r||r.active||p.dead||g.voyage)return;
  if(!m.running){
   if((m.n===3||m.n===4)&&!m.ready){m.ready=4;api.chime();return;}
   m.ready=0;start(g,m,api);return;
  }
  if(m.n===1){if(m.actionAt>0)return;m.hits++;m.actionAt=1.8;api.chime();api.wave(m.q,150);}
  else fire(g,m,api);
 }};
}
const obstacles=[.18,.37,.55,.74,.91];
const obstaclesAt=(m,i)=>({jump:i===1||i===4,side:(i===2?-1:1)*(m.n===4?-1:1)});
function ride(g,q,dt,input,api){
 const m=q.march,p=g.p;
 if(!m||!m.running||!valid(g,g.expedition)||p.dead||p.downed||p.hp<=0){if(m)m.running=false;g.expedition.active=null;return false;}
 q.t=min(1,q.t+dt/q.duration);m.t+=dt;m.f=q.t;
 const dir=(input.right?1:0)-(input.left?1:0)||Number(input.jx)||0;
 m.steer=max(-1,min(1,m.steer+dt*dir*3.6));
 if(input.jumpEdge&&m.jump<=0){input.jumpEdge=false;m.jump=.93;api.cue('jump')}
 m.jump=max(0,m.jump-dt);m.flash=max(0,m.flash-dt);
 const a=sample(m,q.t,m.steer*57*sin(PI*q.t)**.35);
 const diff=Math.atan2(sin(a.yaw-g.camYaw),cos(a.yaw-g.camYaw));
 g.camYaw+=diff*min(1,dt*4);
 const lift=sin(m.jump/.93*PI)*87;
 m.q=a;
 Object.assign(p,a,{y:a.y+24+lift,onGround:false,vx:0,vy:0,vz:0,invuln:.6});
 if(q.t>=obstacles[m.tries]){
  const {jump,side}=obstaclesAt(m,m.tries++);
  const ok=jump?lift>22:m.steer*side<-.12;
  if(ok)m.hits++;else m.flash=.32;
  api.result(ok);
 }
 if(q.t===1){
  Object.assign(p,q.to,{onGround:true,jumps:0});g.lastSafe={...q.to};g.cam={x:p.x,z:p.z,y:p.y};
  g.expedition.active=null;finish(g,m,api,m.hits>=3);
 }
 g.interact=null;return true;
}
function tick(g,dt,api){
 const r=g.expedition,m=r?.march,p=g.p;
 if(!valid(g,r)||!m||m.done||r.active||g.storyState?.conversation||p.dead||p.downed)return;
 m.cooldown=max(0,m.cooldown-dt);if(m.ready)m.ready=dist(g.p,m.from)>110||abs(g.p.y-m.from.y)>65?0:max(0,m.ready-dt);
 if(!m.running)return;
 m.t+=dt;m.shot=max(0,m.shot-dt);m.actionAt=max(0,m.actionAt-dt);m.flash=max(0,m.flash-dt);
 const {n,t,from}=m;
 if(dist(p,m.q)>940&&n!==6){finish(g,m,api,false);return}
 if(n===0||n===7){
  const d=dist(p,m.q),company=n===7;
  const blocked=g.enemies.some(e=>e.active&&!e.dead&&e.hp>0&&dist(e,m.q)<(company?194:115)&&abs(e.y-m.q.y)<66);
  m.hold=blocked?'Clear enemies around the banner':d>263?'Go back to your group':'Walk with the group';
  if(!blocked&&d<=263)m.f=min(1,m.f+dt*(company?135:88)/m.length);
  m.q=sample(m,m.f);
  if(company&&d<264&&m.actionAt<=0){api.wave(m.q,264);m.actionAt=3.8;m.flash=.58}
  if(m.f>=1)finish(g,m,api,true);
 }else if(n===1){
  m.f=min(1,t/19);m.q=sample(m,m.f);
  if(m.hits>=2||m.f>=1)finish(g,m,api,m.hits>=2);
 }else if(n===2||n===5){
  m.mark=n===5?.83*sin(t*1.16):[-.63,.46,0][min(m.hits,2)];
  m.aim=n===5?0:.87*sin(t*1.57);
  m.target={x:from.x+368*m.mark,y:n===2?from.y+75:-33,z:from.z+(n===2?-478:655)};
  if(m.hits>=3&&m.flash===0||t>27)finish(g,m,api,m.hits>=3);
 }else if(n===6){
  const next=m.points[m.hits+1];m.q=next;
  if(dist(p,next)<106&&abs(p.y-next.y)<70){api.chime();m.hits++;m.flash=.32;}
  if(m.hits>=3||t>=23)finish(g,m,api,m.hits>=3);
 }
}
let panel;
function show(g,play){
 const m=g?.expedition?.march;
 if(!play||!(m?.running||m?.ready)||!valid(g,g.expedition)){panel?.remove();panel=null;return;}
 if(!panel){panel=document.createElement('div');panel.id='march-status';panel.role='status';panel.style.cssText='position:fixed;top:13%;left:50%;transform:translateX(-50%);max-width:46vw;pointer-events:none;z-index:19;padding:9px 15px;background:#0b1c2cef;color:#ffe4aa;border:1px solid #ceab6b;border-radius:10px;text-align:center;font:bold clamp(13px,1.22vw,18px)/1.28 Georgia;white-space:pre-line';document.body.append(panel)}
 let hint=m.hint;
 if(m.ready)hint+=' Interact again to board.';
 else if(m.n===3||m.n===4){
  const {jump,side}=obstaclesAt(m,m.tries);
  hint=m.tries>=5?'Finish':(jump?'Jump':side>0?'Steer left':'Steer right')+'   ·   '+m.hits+' / 5';
  if(m.t<1)hint='Move to steer   ·   Jump over '+(m.n===3?'trees':'chains');
 }else if(m.n===2||m.n===5)hint=m.t<3?hint:(abs(m.aim-m.mark)<(m.n===2?.205:.22)?'Fire now':'Wait for the target')+'   ·   '+m.hits+' / 3   ·   '+Math.ceil(27-m.t)+'s';
 else if(m.n===6)hint='Follow the gold seeds   ·   '+m.hits+' / 3   ·   '+Math.ceil(23-m.t)+'s';
 else if(m.n===1)hint='Cut both ropes   ·   '+m.hits+' / 2   ·   '+Math.ceil(19-m.t)+'s';
 else if(m.t>=3)hint=(m.hold||'')+'   ·   '+Math.floor(m.f*100)+'%';
 const text=m.title+'\n'+hint;if(panel.textContent!==text)panel.textContent=text;
}
// Use the same people who leave the city with the player. These are visual
// followers only. Never add them to the quest, aiming or damage lists.
function company(g){
 const r=g?.expedition,m=r?.march;
 if(!m||!valid(g,r)||m.done||g._siege?.party||m.n!==0&&m.n!==7)return [];
 const c=m.n===7,live=m.running;
 if(!live&&dist(g.p,m.from)>780)return [];
 const cast=c?['grant','martin','ellis']:['roadcook','roadmason','roadbaker'];
 const rows=cast.map((id,i)=>{
  const offset=[-53,53,0][i],f=max(0,(m.f||0)-(i===2?.047:0));
  const v=sample(m,f,offset);
  if(i===2&&f===0){v.x-=sin(v.yaw)*67;v.z-=cos(v.yaw)*67}
  const yaw=live?v.yaw:Math.atan2(g.p.x-v.x,g.p.z-v.z);
  return {id,instance:'march-'+id,x:v.x+(v.x<0?13:-13),z:v.z,y:v.y,standard:c&&i===0,march:live&&m.hold==='Walk with the group',_yaw:yaw};
 });
 return rows;
}
root.BFMarch={events,company,install,interact,ride,tick,sample,obstacles,obstaclesAt,show};
})(globalThis);

(function(root){
'use strict';
const {sin,cos,PI,max,min,abs,hypot}=Math;
const gold='#ffce68',brass='#b77e35',ink='#382939',chestnut='#814229',azure='#2b6593',silk='#ffe9bf',red='#b42a24',ice='#a2e1ff';
root.BFMarch.draw=(g,kit,still,low)=>{
 const r=g.expedition,p=g.p;
 if(!r||g.hub||g.voyage||g.side||g.area!==0||r.scene!==g.enemies||g._siege?.party)return;
 const {dab,line,stone,wood,round,glint,haze}=kit;
 const near=q=>hypot(q.x-p.x,q.z-p.z)<1370&&abs(p.y-q.y)<590;
 const b=r.bellClue;
 if(b&&!b.enemy&&near(b)&&!(root.BFLostBell.mask(root.__BF3.meta)&b.bit)){
  const {x,y,z}=b;
  for(const s of [-1,1])dab(wood,chestnut,x+27*s,y+38,z,4,38,4);
  dab(wood,brass,x,y+76,z,39,5,7);
  dab(round,brass,x,y+49,z,15,18,15);dab(round,gold,x,y+32,z,21,4,21);
  dab(glint,gold,x,y+23,z,5,6,5);
  if(b.bit<8)dab(wood,silk,x,y+50,z+18,9,12,1,.16);
  for(let k=0;k<5;k++)dab(glint,gold,x+sin(k*4)*29,y+82+((g.time*16+k*21)%53),z+cos(k*4)*23,1.4,3,1.4);
 }
 const m=r.march;
 if(!m||m.done||m.cooldown>0)return;
 const {n,from,running:live,t=0}=m;
 const a=live?m.q:from;
 const {x,y,z}=a;
 if(!live){
  if(!near(a))return;
  dab(wood,ink,x-37,y+55,z,2.6,55,2.6);
  dab(wood,azure,x-20,y+87,z,16,19,2);dab(wood,gold,x-20,y+87,z+2,6,6,1,.785);
  dab(glint,gold,x-37,y+113,z,5,8,5);
 }
 function figure(x,y,z,guard,i){
  const f=still?0:sin(t*8+i);
  for(const s of [-1,1])line(wood,ink,x+s*5,y+27,z,x+s*6,y+4,z+s*7*f,4);
  dab(round,guard?azure:brass,x,y+35,z,12,13,10);dab(round,ink,x,y+33,z,12.6,2,10.5);
  dab(stone,'#cd8754',x,y+57,z,12,13,12);dab(round,guard?'#7391a6':chestnut,x,y+64,z,11,6,11);
  if(guard){
   dab(stone,brass,x,y+71,z,7,7,7);
   line(wood,silk,x+14,y+30,z,x+16,y+50,z-45,2);
   dab(wood,ink,x-8,y+31,z-12,13,21,3);
   dab(wood,gold,x-8,y+33,z-16,6,6,1,.78);
  }else dab(stone,ink,x,y+42,z+10,10,11,8);
 }
 if(n===0||n===7){
  const guards=n===7;
  if(guards&&live&&m.f>.075){
   const count=low?6:12;
   for(let i=0;i<count;i++){
    const f=m.f-.078-Math.floor(i/3)*.032;if(f<0)continue;
    const c=root.BFMarch.sample(m,f,(i%3-1)*46);
    if(hypot(c.x-p.x,c.z-p.z)>72)figure(c.x,c.y,c.z,true,i);
   }
  }
  if(live){
   for(let k=0;k<3;k++){const u=root.BFMarch.sample(m,min(1,m.f+.08+k*.052));dab(glint,gold,u.x,u.y+12,u.z,4,10,4)}
   if(guards&&m.flash>0)for(let j=-3;j<4;j++)line(glint,gold,x+j*40,y+99,z,x+j*30,y+30,z-205,2);
  }
 }else if(n===1){
  dab(wood,chestnut,x,y+23,z,41,6,55);
  for(const s of [-1,1]){
   for(const v of [-33,33])dab(round,ink,x+s*42,y+18,z+v,17,5,17,PI/2);
   for(let k=-2;k<=2;k++)dab(wood,ink,x+s*35,y+56,z+k*23,2,31,2);
   if(!live||m.hits<1+(s>0))dab(glint,gold,x+s*38,y+51,z,3,3,47);
  }
  figure(x,y+28,z,false,0);dab(wood,chestnut,x,y+91,z,42,5,55);
 }else if(n===2||n===5){
  for(const s of [-1,1]){
   dab(wood,chestnut,x+s*21,y+24,z,7,22,30);dab(round,ink,x+s*31,y+17,z,17,4,17,PI/2);
  }
  const dx=(m.aim||0)*57,dir=n===5?1:-1;
  if(n===5){dab(round,ink,x,y+48,z+20,15,47,15,0,0,PI/2-.15);dab(round,brass,x,y+55,z+58,17,5,17,0,0,PI/2-.15)}
  else line(wood,chestnut,x,y+37,z+30,x+dx,y+108,z-55,7);
  if(!live||!m.target)return;
  const q=m.target;
  if(n===5){
   for(let j=0;j<5;j++){
    dab(wood,j%2?chestnut:'#643227',q.x,q.y+14+j*9,q.z,94+7*j,5,32+3*j);
   }
   for(const s of [-1,1]){
    dab(wood,chestnut,q.x+s*122,q.y+49,q.z,16,25,40,s*-.45);
    for(let k=0;k<4;k++)dab(wood,ink,q.x+s*(18+23*k),q.y+45,q.z-45,6,6,6);
   }dab(wood,ink,q.x,q.y+64,q.z,128,7,48);
   for(const s of [-1,1]){dab(wood,ink,q.x+s*48,q.y+130,q.z,4,78,4);dab(wood,red,q.x+s*48,q.y+144,q.z,43,44,3,.13*s)}
   for(let j=0;j<m.hits;j++)dab(haze,'#e95320',q.x-55+j*47,q.y+88,q.z+38,27,42,29);
  }else{
   dab(wood,chestnut,q.x,q.y+55,q.z,28,56,28);dab(wood,red,q.x,q.y+113,q.z,49,25,6);
   dab(glint,gold,x+dx*3,y+60,z-150,7,7,7);
  }
  if(m.flash>0&&m.strike){
   const f=1-m.flash/.35;dab(stone,ink,x+(m.strike.x-x)*f,y+61+(m.strike.y-y)*f+sin(f*PI)*101,z+(m.strike.z-z)*f,12);
   dab(haze,'#eee4d8',x,y+60,z+dir*68,41,35,30);
  }
 }else if(n===3||n===4){
  const train=n===4;
  const {sample,obstacles,obstaclesAt}=root.BFMarch;
  for(const sign of [-1,1]){
   let last=sample(m,0,sign*47);
   for(let i=1;i<=34;i++){
    const v=sample(m,i/34,sign*47);
    if(near(v))line(wood,train?ink:ice,last.x,last.y+10,last.z,v.x,v.y+10,v.z,train?4:11);
    last=v;
   }
  }
  dab(wood,train?ink:azure,x,y+16,z,36,7,43,0,a.yaw||0);
  if(train)for(const s of [-1,1])dab(wood,brass,x+s*33,y+29,z,5,15,42);
  if(!live)return;
  for(let j=m.tries;j<5;j++){
   const {jump,side}=obstaclesAt(m,j),u=sample(m,obstacles[j],jump?0:side*47);
   if(jump)dab(wood,train?red:chestnut,u.x,u.y+44,u.z,91,9,10,0,u.yaw);
   else dab(stone,train?brass:'#e8fbff',u.x,u.y+39,u.z,54,52,48);
   const safe=sample(m,obstacles[j],jump?0:-side*46);
   dab(glint,gold,safe.x,safe.y+(jump?110:46),safe.z,8,19,8);
  }
  if(!train)for(let j=0;j<12;j++){
   const v=sample(m,max(0,m.f-.14),105*sin(j*3));dab(haze,ice,v.x,v.y+47+57*sin(j*7+t),v.z,87,91,82);
  }
 }else if(n===6){
  for(let i=live?m.hits+1:0;i<m.points.length;i++){
   const v=m.points[i];if(!near(v))continue;
   dab(wood,chestnut,v.x,v.y+23,v.z,21,19,17);dab(glint,gold,v.x,v.y+71,v.z,13,24,13);
   for(const s of [-1,1])dab(stone,'#83c845',v.x+s*9,v.y+41,v.z,8,22,7,-s*.58);
  }
  for(let i=1;i<=12;i++){
   const v=root.BFMarch.sample(m,i/12,123),fall=live?max(0,t-1.5*i):0;if(fall>1.8||!near(v))continue;
   const h=190*fall*fall;
   dab(round,'#ded1b0',v.x,v.y+90-h,v.z,21,90,21,fall);
   dab(wood,brass,v.x,v.y+173-h,v.z,38,9,37,fall);
   if(fall>0)dab(haze,silk,v.x,v.y+47,v.z,63,58,59);
  }
 }
};
})(globalThis);
