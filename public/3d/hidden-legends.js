(function(root){
'use strict';
const sites={
 1:{id:'eye',name:'Lantern merchant',at:[1610,-1090,264],prompt:'Trade with the lantern merchant'},
 7:{id:'horn',name:'Rime, the Sleeping Giant',at:[-2020,-3040,193],prompt:'Sound the horn · Wake the giant'},
 8:{id:'mask',name:'Vesper, the Ashen Smith',at:[-1680,-2660,160],prompt:'Strike the abandoned anvil · Challenge Vesper'}
};
const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
function install(r,seat,cleared){
 const s=sites[r.i];if(!s||s.id==='eye'&&!cleared)return;
 const [x,z,y]=s.at;
 // Probe a ring around the landmark so the clue never covers a ride or quest prop.
 for(let d of [165,128,200,96,64,0])for(let i=0;i<12;i++){
  const o=seat({x:x+Math.cos(i*.524)*d,z:z+Math.sin(i*.524)*d,y});
  if(!o||gap(o,{x,z})>240||r.rides.some(q=>gap(o,q.a)<106||gap(o,q.b)<106))continue;
  r.secret={...o,...s};return;
 }
}
function interact(g,meta,kit){
 const r=g.expedition,s=r?.secret,p=g.p;
 if(!s||r.scene!==g.enemies||s.enemy||!p.onGround||p.dead||p.downed||gap(s,p)>98||Math.abs(s.y-p.y)>48||!kit.near(p,s))return;
 const got=root.BFLegends.book(meta).owned.includes(s.id);
 return {...s,y:s.y+72,label:got?s.name+' · Relic recovered':s.prompt,act(){
  if(got||s.enemy||gap(s,p)>98)return;
  if(s.id==='eye')return kit.shop(s);
  const giant=s.id==='horn',e=kit.spawn('grunt',s.x,s.z,false);
  root.BFCampaignElites.setup(e,giant?3:4);
  const health=Math.round(e.maxHp*(giant?8:6.5));
  Object.assign(e,{y:s.y,sy:s.y,legendGuardian:s.id,elite:true,label:s.name,hp:health,maxHp:health,dmg:Math.round(e.dmg*1.23),speed:e.speed*(giant?.72:1.16),
   h:giant?112:81,r:giant?29:22,active:true,dropT:0,ceClock:1.35,color:giant?'#8fdcfa':'#fa9c54',ceHomeX:s.x,ceHomeZ:s.z,ceHomeY:s.y});
  s.enemy=e;kit.chime();kit.notice(s.name,giant?'Leap over the frost wave. Watch for the raised fist.':'Move behind the hammer before it falls.');
 }};
}
function tick(g,api){
 const e=g.expedition?.secret?.enemy;
 if(!e||e.dead||e.hp<=0||e.awakened||e.hp>e.maxHp*.5)return;
 e.awakened=true;e.speed*=1.2;
 api.notice(e.label,e.legendGuardian==='horn'?'The giant sheds his ice shell. Watch for the rush.':'The furnace opens. Get past the fan of embers.');
}
function phase(e){
 if(!e.awakened||e.ceState!=='hunt'||e.finalStrike)return;
 e.ceKind=e.legendGuardian==='horn'?'cliff_lunge':'ember_fan';e.finalStrike=true;
}
root.BFHidden={sites,install,interact,tick,phase};
})(globalThis);