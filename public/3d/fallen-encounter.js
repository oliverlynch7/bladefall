/* Campaign release-hall duel. Host advances; peers share the locked attack geometry. */
(function(root){'use strict';
const facing=root.BFEnemyFacing||(typeof require==='function'?require('./enemy-facing.js'):null);
const pillars=[{x:-247,z:-213,w:90,d:90,h:240},{x:294,z:-325,w:90,d:90,h:240},{x:-343,z:259,w:90,d:90,h:240},{x:210,z:129,w:90,d:90,h:240}];
const fields=['fallenDuel','fallState','fallClock','fallTurn','fallSeq','fallKind','fallX','fallZ','fallDX','fallDZ','fallRange','fallTravel','fallAttack','phase','yaw','h','r'];
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function blocked(x,z,tx,tz,pad=0){const n=Math.ceil(Math.hypot(tx-x,tz-z)/8);for(let i=1;i<=n;i++){const f=i/n;for(const p of pillars)if(Math.abs(x+(tx-x)*f-p.x)<p.w/2+pad&&Math.abs(z+(tz-z)*f-p.z)<p.d/2+pad)return true;}return false;}
function enter(e,s,t){e.fallState=s;e.fallClock=t;}
function step(e,dt,p,a){if(e.dead||e.hp<=0)return;dt=clamp(dt,0,.05);if(!e.fallState){enter(e,'hunt',1.5);e.fallTurn=0;e.fallSeq=0;}e.fallClock=Math.max(0,e.fallClock-dt);e.fallAttack=Math.max(0,(e.fallAttack||0)-dt);e.phase=e.hp/e.maxHp<.5?2:1;
 if(e.fallState==='hunt'){
  facing.turn(e,p.x-e.x,p.z-e.z,dt);[e.fallDX,e.fallDZ]=facing.forward(e);const d=Math.hypot(p.x-e.x,p.z-e.z),speed=a.speed||150;if(d>135){let dx=e.fallDX,dz=e.fallDZ;if(blocked(e.x,e.z,e.x+dx*90,e.z+dz*90,e.r+8)){// Strafe around the nearer shoulder of the column. Keep the locked facing for the thrust.
    const side=Math.sign((p.x-e.x)*e.fallDZ-(p.z-e.z)*e.fallDX)||(e.x<=0?-1:1);
    dx=side*e.fallDZ;dz=-side*e.fallDX;
    if(blocked(e.x,e.z,e.x+dx*50,e.z+dz*50,e.r)){dx=-dx;dz=-dz;}}
   const x=clamp(e.x+dx*speed*dt,-490,490),z=clamp(e.z+dz*speed*dt,-650,650);if(!blocked(e.x,e.z,x,z,e.r)){e.x=x;e.z=z;}}
  if(!e.fallClock&&d<700&&(!facing||facing.aligned(e,p))){e.fallTurn++;e.fallKind=d<204&&e.fallKind!=='sweep'&&e.fallTurn>1?'sweep':'thrust';enter(e,e.fallKind==='sweep'?'feint':'thrust',e.fallKind==='sweep'?.55:1.05);a.cue?.(e.fallKind==='sweep'?'feint':'thrust');}return;
 }
 if(e.fallState==='feint'){if(!e.fallClock){enter(e,'sweep',.85);a.cue?.('sweep');}return;}
 if(e.fallState==='thrust'||e.fallState==='sweep'){
  if(!e.fallClock){e.fallX=e.x;e.fallZ=e.z;e.fallRange=e.fallKind==='sweep'?190:440;
   if(e.fallKind==='thrust'){let length=0;for(let d=8;d<=440;d+=8){const x=e.x+e.fallDX*d,z=e.z+e.fallDZ*d;if(Math.abs(x)>490||Math.abs(z)>650||blocked(e.x,e.z,x,z,e.r)){break;}length=d;}e.fallRange=length;}
   e.fallTravel=0;e.fallSeq++;e.fallAttack=.32;enter(e,'strike',.32);a.cue?.('strike');}return;
 }
 if(e.fallState==='strike'){if(e.fallKind==='thrust'){e.fallTravel=e.fallRange*(1-e.fallClock/.32);e.x=e.fallX+e.fallDX*e.fallTravel;e.z=e.fallZ+e.fallDZ*e.fallTravel;}if(!e.fallClock){const stopped=e.fallKind==='thrust'&&e.fallRange<400;enter(e,stopped?'stagger':'recover',stopped?2.2:e.fallKind==='sweep'?1.65:1.25);if(stopped)a.cue?.('stagger');}return;}
 if(!e.fallClock)enter(e,'hunt',e.phase===2?.65:.95);
}
function inAttack(e,p){if(e.dead||e.hp<=0||!(e.fallAttack>0)||p.hp<=0||p.downed||Math.abs((p.y||0)-(e.y||0))>75)return false;
 const dx=p.x-e.fallX,dz=p.z-e.fallZ,d=Math.hypot(dx,dz),forward=dx*e.fallDX+dz*e.fallDZ,side=Math.abs(dx*e.fallDZ-dz*e.fallDX),r=p.r||16;
 const inside=e.fallKind==='sweep'?d<190+r&&forward>-.18*d:forward>=-r&&forward<=(e.fallTravel||0)+r&&side<25+r;
 return inside&&!blocked(e.fallX,e.fallZ,p.x,p.z);
}
function snapshot(e){return Object.fromEntries(fields.map(k=>[k,e[k]??0]));}
function build(a){const {G,seg,col,spawn}=a;G.fallenArena={pillars};G.haz=null;G.spireRY=null;G.vertical=true;G._scapeTable='FALLEN_RELEASE_HALL';
 for(const [x,z,w,d]of [[0,-687,866,150],[0,-489,1100,246],[100,-190,1300,352],[-24,0,1148,28],[-174,190,1448,352],[0,489,1100,246],[0,687,866,150]])seg(x,z,w,d);
 for(const p of pillars)col(p.x,p.z,p.w,p.d,p.h);
 for(const [x,z,w,d,h]of [[-570,-568,35,395,250],[570,-568,35,395,250],[-570,568,35,395,250],[570,568,35,395,250],[0,-780,1170,35,260],[0,780,1170,35,260],[-570,-190,35,397,250],[570,190,35,397,250],[-896,190,34,396,230],[750,-190,34,396,230],[-723,381,370,30,190],[-724,0,368,30,190],[664,-381,208,30,190],[664,0,208,30,190]])col(x,z,w,d,h);
 G.rooms=[{name:'The Release Hall',x:0,z:0,y:0,w:1100,d:1500,monsters:[],encounter:false,cleared:true}];G.bounds={minX:-920,maxX:780,minZ:-820,maxZ:820};G.startPos={x:0,z:650};G.lastSafe={x:0,z:650,y:0};G.portalPos={x:0,z:-650,y:0};G.goalPos={...G.portalPos};G.progressEnd=-750;G.campaignLayout={revision:2007,zone:'keep',area:-1};
 const e=spawn('warden',0,-440,null);Object.assign(e,{fallenDuel:true,h:58,r:20,dropT:0,home:{x:0,z:0,hw:500,hd:680}});G.boss=e;Object.assign(G.p,{x:0,z:650,y:0,vy:0,vx:0,vz:0,onGround:true});G.camYaw=Math.PI;G.camPitch=.12;
}
function draw({G,bx},t){if(!G.fallenArena)return;const e=G.boss;if(!e||e.dead)return;
 if(!(e.fallAttack>0))return;
 // A short blade trail only while the sweep actually connects.
 if(e.fallKind==='sweep')for(let i=0;i<15;i++){
  const a=Math.atan2(e.fallDX,e.fallDZ)-1.75+i*.25;
  bx(e.fallX+Math.sin(a)*154,46,e.fallZ+Math.cos(a)*154,15,5,12,'#fff0ce','#ffc17c',.6);
 }
}
root.BFFallen={pillars,fields,blocked,step,inAttack,snapshot,build,draw};if(typeof module!=='undefined')module.exports=root.BFFallen;
})(typeof window!=='undefined'?window:globalThis);
