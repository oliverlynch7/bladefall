/* Class XP already includes the adventure multiplier. Slice large awards
   at each threshold so the early-rank bonus cannot spill into a capstone. */
(function(root){
'use strict';
const costs=Object.freeze([0,150,285,510,745,980,1290,1660,2010,2370]);
const need=rank=>costs[Math.max(1,Math.min(9,rank))];
const legacy=rank=>Math.round(150*Math.pow(rank,1.7));
function migrate(cs){
 if(cs.training===1)return cs;
 if(cs.rank<10){
  const limit=need(cs.rank),portion=(Number(cs.xp)||0)/legacy(cs.rank);
  cs.xp=Math.min(limit-1,Math.max(0,Math.round(limit*portion)));
 }
 cs.training=1;
 return cs;
}
function percent(level,rank){
 const steps=Math.min(15,Math.max(0,Math.floor(level||1)-1));
 return rank>=8?0:Math.round(steps*5*Math.min(3,8-rank)/3);
}
function award(cs,level,base){
 if(!(base>0)||!Number.isFinite(base)||cs.rank>=10)return 0;
 let rank=cs.rank,progress=cs.xp,total=0;
 while(rank<10&&base>0){
  const rate=1+percent(level,rank)/100;
  const room=need(rank)-progress;
  if(base*rate<room)return total+Math.round(base*rate);
  total+=room;
  base-=room/rate;
  progress=0;
  rank++;
 }
 return total;
}
function status(cs,level){
 const bonus=percent(level,cs.rank);
 return cs.rank>=10?'':Math.floor(cs.xp).toLocaleString()+' / '+need(cs.rank).toLocaleString()+' XP'+(bonus?' · +'+bonus+'% class XP':'');
}
const api={need,legacy,migrate,percent,award,status};
root.BFTraining=api;
if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
