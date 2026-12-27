/* The trail remains usable without sound, wind particles or a rescue. */
(function(root){
'use strict';
// Triplets are in map order x, z, elevation. The cord follows the actual
// shelter path. Every ragged flag points to the next downhill bell.
const marks=[[-816,-880,160],[-854,-1076,195],[-1024,-1168,213],[-1210,-1288,226],[-1430,-1208,222],[-1645,-1132,221],[-1842,-1118,220]];
const shelters=[[-2040,-1345,220,366],[28,-4555,740,560]];
const lift={x:-245,y:0,z:752},flank={x:226,y:0,z:711};
const flags=g=>g?.storyState?.flags||{};
function install(g){
 if(!g.peaks)return;
 const k=g.peaks.line={age:0,bell:0};
 for(const [key,x,label] of [['camp',-2147,'Stake the canvas · warm tents'],['ridge',-1922,'Take the canvas · calm ridge']]){
  g.storyObjects.push({kind:'stays',key:'ff.stay.'+key,x,z:-1123,y:220,range:92,label});
 }
 k.pad={x:-2175,y:220,z:-1377,r:36,charge:1,locked:true,_acc:0};
}
function available(g,o){
 return o.kind!=='stays'||!flags(g)['ff.staked'];
}
function sheltered(g,p=g?.p){
 if(!p||!g?.peaks)return false;
 const f=flags(g);
 return shelters.some(([x,z,y,r],i)=>f[i?'ff.stay.ridge':'ff.stay.camp']&&Math.abs(y-p.y)<175&&Math.hypot(x-p.x,z-p.z)<r);
}
function warn(g,toast,msg){
 if(g._siege)g._siege.cue={who:'Rope team',msg,until:g._siege.age+4.5};
 else toast(msg);
}
function step(g,dt,tone,toast){
 const k=g.peaks?.line;
 if(!k)return;
 const f=flags(g),p=g.p;
 k.age+=dt;
 if(f['ff.staked']){
  if(!k.set){
   k.set=true;
   if(f['ff.stay.camp']){
    k.pad.locked=false;g.healpads.push(k.pad);
    warn(g,toast,'Camp fire lit. Warm up beside the tents, then follow the cord back to the fork.');
   }else warn(g,toast,'The team will set the screen at Signal Crown. Follow the cord back to the fork.');
  }
  if(f['ff.stay.ridge']&&!k.raised&&sheltered(g)){
   k.raised=true;warn(g,toast,'The canvas is holding. You can climb the cornice out of the wind.');
  }
  return;
 }
 const d=Math.hypot(p.x+2040,p.z+1123);
 if(d>1360||p.z<-1890||p.y>355)return;
 if(!k.heard){k.heard=true;warn(g,toast,'Two bells from the west. Follow the black line and split orange flags.');}
 if(d<315&&!k.met){
  k.met=true;warn(g,toast,'One roll of canvas. Shelter the tents on the left, or the ridge on the right.');
 }
 if(k.age>=k.bell){
  const gain=.018+.031*(1-d/1360);
  for(const at of [0,.34]){
   tone({f0:918,f1:908,vol:gain,dur:.52,a:.002,at});
   tone({f0:2241,f1:2232,vol:gain*.42,dur:.26,a:.001,at});
  }
  k.last=k.age;k.bell=k.age+2.6+d/480;
 }
}
// An individual rider's exit and cable pass are stored on the existing
// campaign checkpoint. Do not roll back or bank any other state here.
function remember(g,route,save){
 const r=g.iceRun;
 if(!r||r.active||!g.frostOfficers||!r.route||g.zone!==3||g.area!==-1)return;
 const f=flags(g);f['ff.escape']=true;g.frostOfficers.escaped=true;
 if(r.route==='arch')f['ff.flank']=g.frostOfficers.flank=true;
 if(route?.zone===g.zone&&route.area===g.area&&route.storyState?.flags){
  const old=route.storyState.flags;
  old['ff.escape']=true;
  if(f['ff.flank'])old['ff.flank']=true;
  save();
 }
}
function action(g){
 if(!g?.frostOfficers||g.iceRun?.active||g.p.dead||g.p.downed||!g.p.onGround)return;
 const f=flags(g),p=g.p;
 const near=q=>Math.abs(p.y-q.y)<50&&Math.hypot(p.x-q.x,p.z-q.z)<118;
 if(!g.portal&&(g.frostOfficers.flank||f['ff.flank'])&&near(flank)&&!g.frostOfficers.tunnelUsed)return 'flank';
 if(g.portal&&(f['ff.escape']||g.frostOfficers.escaped)&&near(lift))return 'lift';
}
function board(g,kind,M){
 if(!kind||action(g)!==kind)return false;
 const p=g.p;
 if(kind==='flank')g.frostOfficers.tunnelUsed=true;
 g.iceRun={active:true,transit:kind,age:0,time:0,s:M.END,checkpoint:0,falls:0,x:p.x,v:0,speed:0,from:[p.x,p.y,p.z]};
 Object.assign(p,{vx:0,vy:0,vz:0,charging:false,skating:null,glideOut:0});
 g.interact=null;
 return true;
}
function ride(g,dt,M){
 const r=g.iceRun,p=g.p,lifting=r.transit==='lift';
 r.age+=dt;
 const u=Math.min(1,r.age/(lifting?7.8:2.55)),t=u*u*(3-2*u);
 if(lifting){
  r.s=M.END*(1-t);
  p.x=r.from[0]*(1-t)-215*Math.sin(Math.PI*t);
  p.y=t*M.height(0,0,false)+340*Math.sin(Math.PI*t);
  p.z=r.from[2]*(1-t)+M.Z*t;
  p.yaw=Math.PI;
 }else{
  p.x=r.from[0]+(620-r.from[0])*t+215*Math.sin(Math.PI*t);
  p.z=r.from[2]+(-564-r.from[2])*t;
  p.y=180*Math.min(1,t*1.7)+39*Math.min(1,t*11,(1-t)*11);
  p.yaw=Math.atan2(620-r.from[0]+675*Math.cos(Math.PI*t),-564-r.from[2]);
 }
 if(u<1)return;
 if(lifting){
  // A second run is a free glide. The avalanche and the escort are over.
  if(p.downed||p.dead){r.active=false;return}
  g.iceRun=null;M.begin(g);g.iceRun.returning=true;g.camYaw=Math.PI;
 }else{
  Object.assign(p,{x:620,y:180,z:-564,yaw:Math.PI*.5,onGround:true,vy:0,vx:0,vz:0});
  r.active=false;r.transit=null;
  g.camYaw=Math.atan2(-p.x,-190-p.z);
 }
}
const api={marks,shelters,lift,flank,install,step,available,sheltered,action,board,ride,remember};
root.BFWhiteout=api;
if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
