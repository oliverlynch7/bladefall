/* Playable events only run on the campaign route. Spent hazards stay spent on backtracking. */
(function(root){
'use strict';
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
function tick(g,k){
 const r=g.expedition,p=g.p;
 if(r.scene!==g.enemies||p.dead||p.downed||r.active||g.voyage)return;
 const a=r.action??={used:[],falls:[]};
 if(r.i===2&&g.cliffs?.bridge&&p.z<-2380&&p.z>-4000){
  const step=p.z<-3380?2:p.z<-2900?1:0;
  if(!a.used.includes(step)){
   a.used.push(step);a.falls.push({x:p.x,y:p.y,z:p.z,at:g.time,kind:'stone',delay:2.3});
   if(!step)k.notice('The pass is coming down','Keep moving. Get away from the falling stone.');
   k.rumble();
  }
 }
 if(r.i===15&&p.y>225&&p.y<1950&&p.onGround){
  const step=Math.min(4,Math.floor(p.y/410));
  if(!a.used.includes(step)){
   a.used.push(step);a.falls.push({x:p.x,y:p.y,z:p.z,at:g.time,kind:'spire',delay:2.65});
   if(a.used.length===1)k.notice('The tower is breaking','Run past the falling masonry or dodge the impact.');
   k.rumble();
  }
 }
 for(const f of a.falls){
  const t=g.time-f.at;
  if(f.hit||t<f.delay)continue;
  f.hit=true;
  if(dist(f,p)<215)k.rumble();
  if(dist(f,p)<82&&Math.abs(f.y-p.y)<44&&p.hp>1)k.impact(f);
 }
 a.falls=a.falls.filter(f=>g.time-f.at<f.delay+1.3);
}
function convoy(g,q,input,k,dt){
 const p=g.p;
 if(!q.battle){
  q.duration=10;q.battle={beat:-1,won:0};k.notice('Prison convoy','Strike when the guard closes. Jump when the crossbow fires.');
 }
 const b=q.battle,u=q.t*4,beat=Math.floor(u),f=u-beat;
 if(beat>3)return;
 if(beat!==b.beat){
  b.beat=beat;b.action=beat%2?'jump':'attack';b.hit=b.resolved=false;
  k.cue(b.action);
 }
 if(input.jumpEdge){b.leap=.72;input.jumpEdge=false}
 if(b.leap>0)b.leap-=dt;
 if(input.attack&&!b.held){p.swingId++;p.atkTimer=.26}
 b.held=input.attack;p.atkTimer=Math.max(0,(p.atkTimer||0)-dt);
 if(f>.4&&f<.84&&(b.action==='attack'?input.attack:b.leap>0))b.hit=true;
 if(!b.resolved&&f>=.84){
  b.resolved=true;
  if(b.hit)b.won++;
  k.result(b.hit);
 }
 if(!b.paid&&q.t>.974){
  b.paid=true;if(b.won>=3&&!g.expedition.convoyWon){g.expedition.convoyWon=true;k.prize()}
  else k.notice('Convoy stopped',b.won+' / 4 attacks countered');
 }
}
root.BFAction={tick,convoy};
})(globalThis);