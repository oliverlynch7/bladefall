// The surveyors’ abandoned line crosses the existing side-ladder approach.
// Miss the swing and there is a continuous walk down the shady ledge below.
(function(root){
 const rope={x:718,z:-694,y:600,dx:0,dz:-1,rest:-.745,length:316};
 function install(g,spawn,host){
  const s=g.canyon.survey={rope:{...rope},decks:[]};
  g.ropes=[s.rope];
  function deck(x,z,y,w,d,side){
   const o={kind:'plat',invisible:true,slab:14,x,z,w,d,h:y,y0:y-14,survey:side};
   g.obstacles.push(o);s.decks.push(o);
  }
  // Gaps in the visible planks are narrower than a foot. Cut each flight
  // on a single axis so the rope and the low road have separate headroom.
  for(let i=0;i<5;i++)deck(718,-320-37*i,277+i*13,140,37,'launch');
  for(let i=0;i<7;i++)deck(542,-380-53*i,235-i*16,149,53,'low');
  deck(730,-550,171,225,240,'net');
  deck(650,-803,139,370,265,'low');
  for(let i=0;i<4;i++)deck(570,-968-65*i,130-12*i,174,65,'low');
  deck(596,-1282,92,226,176,'low');
  deck(680,-1414,87,246,95,'low');
  deck(735,-1510,81,149,100,'low');
  deck(729,-1045,201,257,216,'catch');
  for(let i=0;i<6;i++)deck(746+7*i,-1179-i*51,181-i*17,182,51,'land');
  // Perch sits apart from the player paths. No additional boss health bar.
  deck(969,-735,355,142,136,'lookout');
  if(host&&!g.storyState.flags['lc.entry']){
   const e=spawn('grunt',566,-997,false);
   if(e)s.guard=Object.assign(e,{surveyWatch:true,authoredStorey:true,y:130,sy:130,dropT:0,
    home:{x:571,z:-985,hw:92,hd:210},active:false});
  }
  g._obsDirty=true;
 }
 function guide(g){
  const s=g.canyon?.survey,p=g.p;
  if(!s||p.x<455||p.x>870||p.z>-274||p.z< -1640)return;
  const label='Survey ribbons · Side ladder',q=(x,z,y,navLabel=label)=>({x,z,y,navLabel,journeyVia:true});
  if(p.z< -1330)return g.storyObjects.find(o=>o.key==='lc.side');
  if(p.z< -947&&p.y>=175||p.z< -1140&&p.x>670)return q(747,-1390,112);
  if(p.y>=255&&p.z>-600&&p.x>610)return q(718,-475,329,'Swing over the guards');
  if(p.x<620||p.y<174)return p.z> -1200?q(553,-1272,92):q(661,-1424,87);
 }
 function warn(g,toast,players){
  const s=g.canyon?.survey,p=g.p;
  const e=s?.guard;
  if(e&&!e.active&&!e.dead&&e.hp>0&&players.some(q=>Math.abs(q.y-e.y)<64&&Math.hypot(q.x-e.x,q.z-e.z)<344)){
   e.active=true;e.dropT=.26;
  }
  if(!s||s.seen||g.storyState.flags['lc.entry']||p.x<461||p.x>864||p.y<155||p.z> -129||p.z< -600)return;
  s.seen=true;toast('Gold ribbons to the swing. Blue ribbons under the ridge.');
 }
 root.BFSurvey={install,guide,warn};
 if(typeof module!=='undefined')module.exports=root.BFSurvey;
})(globalThis);
