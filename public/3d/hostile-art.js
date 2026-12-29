/* Hostile visual art reads combat state; it never schedules damage or changes AI. */
(function(root){'use strict';
const groups={stone:'grunt goblin slime slimelet thornboar sporeback brute dustjackal cragspitter mimic',steel:'bones charger sentinel revenant siegeknight warden archer',frost:'frostling frostshell frostlobber sorcerer',fire:'emberling magmaskit embertotem colossus',void:'shadeling caster blinkstalker voidtether king tyrant',wind:'flyer galewisp sparkling',poison:'toxling sporeback',holy:'sunpriest marblestatue royalarcanist marblecolossus'};
const types={};for(const [style,list]of Object.entries(groups))for(const type of list.split(' '))types[type]=style;
const colors={stone:'#e5aa72',steel:'#dce8fb',frost:'#87e1ff',fire:'#ff8846',void:'#bf85f4',wind:'#97e5d1',poison:'#b5dc64',holy:'#ffe4a4'};
function style(type,el){return ({fire:'fire',ice:'frost',poison:'poison',void:'void',holy:'holy',arcane:'void'})[el]||types[type]||'steel';}
function impact(g,pr){if(pr.owner!=='enemy'||pr._impactArt)return;pr._impactArt=true;const events=g.hostileArt||(g.hostileArt=[]);events.push({x:pr.x,y:pr.y,z:pr.z,style:style(pr.src?.type,pr.el),t:0,life:.32});if(events.length>12)events.shift();}
function tick(g,dt){if(g.hostileArt)g.hostileArt=g.hostileArt.filter(e=>(e.t+=dt)<e.life);}
function replacesWave(g,sw,quality){
 if(!sw.fxType||!(sw.dmg>0)||sw.hitPlayer||sw.delay>0)return false;
 const eligible=(g.shockwaves||[]).filter(w=>w.fxType&&w.dmg>0&&!w.hitPlayer&&!(w.delay>0));
 const index=eligible.indexOf(sw);return index>=0&&index<(quality==='low'?1:3);
}
// Keep the old drawing path when Three.js is unavailable or the batch is full.
function activeCast(e){
 return e.active&&!e.dead&&e.hp>0&&(e.ceState==='wind'||e.ceState==='strike')&&root.BFCampaignElites?.rangedCast?.(e);
}
const castLimit=quality=>quality==='low'?3:6;
function replacesCast(g,e,quality){
 if(!activeCast(e))return false;
 let left=castLimit(quality);
 for(const q of g.enemies){
  if(q===e)return true;
  if(activeCast(q)&&!--left)break;
 }
 return false;
}
function casterArt(g,e,line,glow){
 const C=root.BFCampaignElites,k=C.kits[e.ceKind],volley=C.shape(e)==='volley';
 const tint=volley?'#36efdb':'#bf6af6',core=volley?'#bcfffb':'#f4caff';
 const dx=e.ceDX,dz=e.ceDZ;
 // Draw into the hands on the character throughout the tell. No ground preview.
 if(e.ceState==='wind'){
  const q=Math.max(0,1-e.ceClock/k.wind),size=6+q*8;
  const hand=(side,h,f)=>[e.x+side*dz+f*dx,e.y+(e.h||56)*.64+h,e.z-side*dx+f*dz];
  const focus=hand(0,5*q,14+5*q);
  glow(focus,size*1.65,tint,.38+q*.44);
  glow(focus,size*.55,core,.88);
  for(let i=0;i<3;i++){
   const a=g.time*5+i*2.094,r=22-8*q;
   const tip=hand(r*Math.cos(a),5*q+r*Math.sin(a),10+7*q);
   line(hand(1.2*r*Math.cos(a-.8),5*q+1.2*r*Math.sin(a-.8),4),tip,1.7,tint,.45+q*.4);
   line(tip,focus,1.1,core,.38+q*.46);
  }
  return;
 }
 const q=Math.max(0,1-e.ceClock/k.strike),fade=1-q*.72;
 if(volley){
  const start=[e.ceX,e.ceY+31,e.ceZ];
  glow(start,22,tint,.9*fade);
  for(const r of C.volleyRays(g,e)){
   const end=[r.x,e.ceY+24,r.z];
   const at=t=>[start[0]+(r.x-start[0])*t,start[1]-7*t,start[2]+(r.z-start[2])*t];
   // The strike is immediate. The pulse follows the already visible streak.
   line(start,end,6.2,tint,.76*fade);
   line(at(q*.83),at(q*.83+.17),3.8,core,fade);
   glow(end,r.hit?19:10,tint,fade);
   if(r.hit)for(const side of [-1,1])line(end,[r.x-7*dx+side*dz*7,end[1]+8+q*12,r.z-7*dz-side*dx*7],2,core,fade);
  }
 }else{
  const center=[e.ceX,e.ceY+5,e.ceZ];
  glow(center,k.radius*.67,tint,.76*fade);
  // Short tapered wisps climb from the marked patch only after release.
  for(let i=0;i<5;i++){
   const a=i*2.4,r=k.radius*Math.sqrt((i+.45)/5),h=30+(i%3)*8+30*q;
   const at=t=>[center[0]+Math.cos(a+t*.47)*r*(1-t*.28),center[1]+h*t,center[2]+Math.sin(a+t*.47)*r*(1-t*.28)];
   const root=at(.02),bend=at(.38),tip=at(.73);
   line(root,bend,9,tint,fade);
   line(bend,tip,5,tint,fade);
   line(tip,at(1),1.9,core,fade);
  }
 }
}
function render(g,d){
 let budget=d.quality==='low'?120:300,count=0;
 const {pushM,popM,mv,rotY,rotX}=d;
 function line(a,b,w,c,alpha=1){if(budget--<=0)return;d.ribbon(a,b,w,c,alpha);count++;}
 function ring(r,y,c,start=0,span=Math.PI*2,n=16,w=1.4,alpha=.7){for(let i=0;i<n;i++){const a=start+span*i/n,b=start+span*(i+1)/n;line([Math.cos(a)*r,y,Math.sin(a)*r],[Math.cos(b)*r,y,Math.sin(b)*r],w,c,alpha);}}
 function diamond(x,y,z,r,c){line([x,y+r,z],[x+r,y,z],1.7,c);line([x+r,y,z],[x,y-r,z],1.7,c);line([x,y-r,z],[x-r,y,z],1.7,c);line([x-r,y,z],[x,y+r,z],1.7,c);}
 function crown(r,y,c,broken){for(let j=0;j<5;j++){const x=(j-2)*r*.35,h=j%2?7:18;line([x-r*.17,y,0],[x,y+h,broken?j*3:0],2,c,.8);line([x,y+h,broken?j*3:0],[x+r*.17,y,0],2,c,.8);}}
 const t=g.time||0;
 function glow(point,radius,color,alpha){
  if(!d.glow||budget<=0)return;
  d.glow(point,radius,color,alpha);budget--;count++;
 }
 let casters=0;
 for(const e of g.enemies||[]){
  if(!activeCast(e))continue;
  if(++casters>castLimit(d.quality))break;
  casterArt(g,e,line,glow);
 }
 // Collision blooms are short, directional shards; no expanding damage-like boundary.
 for(const e of (d.particles===false?[]:g.hostileArt||[]).slice(-4)){
  const q=e.t/e.life,c=colors[e.style];pushM();mv(e.x,e.y,e.z);
  for(let j=0;j<6;j++){const a=j*Math.PI/3,r=4+q*22;line([Math.cos(a)*r*.4,Math.sin(a)*r*.4,0],[Math.cos(a)*r,Math.sin(a)*r,Math.sin(j)*8*q],e.style==='fire'?3:1.5,c,1-q);}
  popM();
 }
 // Every active front stays on its authoritative radius and committed cone direction.
 let waves=0;
 for(const sw of g.shockwaves||[]){
  if(!replacesWave(g,sw,d.quality))continue;
  const type=sw.fxType==='colossus'&&d.theme==='marble'?'marblecolossus':sw.fxType||'',st=style(type),c=colors[st],r=sw.r,y=(sw.y||0)+5;
  const span=sw.arc?sw.arc*2:Math.PI*2,base=sw.arc?Math.atan2(sw.dirZ,sw.dirX)-sw.arc:0;
  pushM();mv(sw.x,y,sw.z);
  ring(r,4,c,base,span,sw.arc?18:24,sw.arc?3:2,.8);
  const N=sw.arc?7:12;
  for(let j=0;j<N;j++){
   const a=base+span*(j+.5)/N,x=Math.cos(a)*r,z=Math.sin(a)*r;
   if(st==='frost'){line([x-Math.cos(a)*7,0,z-Math.sin(a)*7],[x,28,z],2,c,.85);line([x,28,z],[x+Math.cos(a)*6,0,z+Math.sin(a)*6],1.5,c,.7);}
   else if(st==='fire'){line([x,0,z],[x+Math.sin(j+t*12)*5,23+Math.sin(j*2+t*8)*12,z],3,c,.8);}
   else if(sw.arc){line([x*.93,2,z*.93],[x,15*Math.sin(j/N*Math.PI),z],2,c,.8);}
   else{line([x*.93,0,z*.93],[x,7,z],2,c,.75);line([x,7,z],[x*1.035,0,z*1.035],1.2,c,.7);}
  }
  popM();
 }
 // The ward is a live defense. Attack anticipation belongs to the rig.
 const foes=(g.enemies||[]).filter(e=>!e.dead&&e.boss).slice(0,2);
 for(const e of foes){
  let type=e.type;if(type==='colossus'&&d.theme==='marble')type='marblecolossus';
  const c=colors[style(type)],h=e.h||70,r=e.r||35;
  pushM();mv(e.x,(e.y||0)+h*.5,e.z);rotY(e.yaw||0);
  if(e.courtWard&&type==='king')crown(r,h*.6,c,false);
  popM();
  if(type==='king'&&e.courtWard)for(const ally of (e._court||[]).slice(0,2))if(!ally.dead){line([e.x,(e.y||0)+h*.5,e.z],[ally.x,(ally.y||0)+(ally.h||35)*.7,ally.z],1.2,c,.5);}
 }
 // Light and collapse accents mirror the live beam/tile fields, including their preparation.
 const b=g.beam;if(b&&!(b.warn>0)&&!root.BF_FIELD_ART?.replaces(g,b,d.quality)){const c='#fff0c8',dx=Math.cos(b.ang),dz=Math.sin(b.ang);line([b.ex+dx*40,9,b.ez+dz*40],[b.ex+dx*640,9,b.ez+dz*640],b.warn>0?1:4,c,b.warn>0?.3:.7);}
 for(const tile of (g.collapse||[]).slice(0,4)){if(tile.warn>0||root.BF_FIELD_ART?.replaces(g,tile,d.quality)||!Number.isFinite(tile.x)||!Number.isFinite(tile.z))continue;pushM();mv(tile.x,6,tile.z);const r=(tile.r||54)*.8;for(const sign of [-1,1]){line([-r,0,sign*r],[0,3,sign*9],2,'#c785ed',.75);line([0,3,sign*9],[r,0,-sign*r],1.5,'#c785ed',.7);}if(tile.open>0)crown(22,8,'#c785ed',true);popM();}
 // Species-shaped shells surround the existing collision core. Never hide a projectile if capped.
 let shots=0;
 for(const pr of (d.particles===false?[]:g.projectiles)||[]){
  if(pr.owner!=='enemy'||++shots>(d.quality==='low'?8:16))continue;
  const st=style(pr.src?.type,pr.el),c=colors[st],s=Math.max(3,Math.min(12,pr.size||5));
  pushM();mv(pr.x,pr.y,pr.z);rotY(Math.atan2(pr.vx,pr.vz));rotX(-Math.atan2(pr.vy||0,Math.hypot(pr.vx,pr.vz)));
  if(st==='frost'){line([0,0,s*2],[-s,0,-s],1.7,c);line([0,0,s*2],[s,0,-s],1.7,c);line([-s,0,-s],[s,0,-s],1,c,.6);}
  else if(st==='fire'){for(const sign of [-1,1]){line([0,0,s],[sign*s,2,-s],3,c,.85);line([sign*s,2,-s],[0,5,-s*4],1.7,c,.4);}}
  else if(st==='void'){diamond(0,0,0,s,c);line([0,0,0],[Math.sin(t*12)*s,Math.cos(t*12)*s,-s*4],1.4,c,.65);}
  else if(st==='holy'){line([-s*1.6,0,0],[s*1.6,0,0],1.5,c);line([0,-s*1.6,0],[0,s*1.6,0],1.5,c);line([0,0,0],[0,0,-s*4],2,c,.5);}
  else if(st==='poison'){for(let j=0;j<3;j++)diamond(Math.sin(t*5+j*2)*s,Math.cos(t*5+j*2)*s,-j*5,3,c);}
  else if(st==='wind'){for(let j=0;j<3;j++)line([-s,j*3,-j*7],[s,j*3,-j*7-6],1.2,c,.6);}
  else{line([0,0,s],[0,0,-s*4],1.2,c,.6);for(const sign of [-1,1])line([0,0,-s*2],[sign*s*.6,0,-s*3],1,c,.6);}
  popM();
 }
 return count;
}
root.BF_HOSTILE_ART={render,impact,tick,types,colors,replacesWave,replacesCast};
})(window);
