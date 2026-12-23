// Visual-only, local PB paths. No actors in collision, targeting, replay input or shared state.
(function(root){
 'use strict';
 const key='bf.road.echo.v1',limit=6500;
 function read(){
  try{const a=JSON.parse(root.localStorage.getItem(key));if(Array.isArray(a))return a.filter(q=>q&&typeof q.id==='string'&&Number.isFinite(q.end)&&q.end>0&&Array.isArray(q.f)&&q.f.length>1&&q.f.length<=limit&&q.f.every((v,i)=>Array.isArray(v)&&v.length===7&&v.every(n=>Number.isInteger(n)&&Math.abs(n)<1e7)&&(!i||v[0]>q.f[i-1][0]))).slice(-6)}catch{}
  return [];
 }
 function start(g,id,best,slot=0){
  const prev=read().find(q=>q.id===id&&q.slot===slot&&best>0&&Math.abs(q.end-best)<.006);
  g._echo={id,slot,prev,i:0,f:[],gap:id.startsWith('rush')?150:66};
  step(g,0);
 }
 function step(g,t){
  const r=g._echo;if(!r)return;
  const ms=Math.round(t*1000),p=g.p,stage=g.bossRush?g.brIdx:0;
  if(!r.f.length||ms-r.f.at(-1)[0]>=r.gap){
   r.f.push([ms,stage,Math.round(p.x),Math.round(p.y),Math.round(p.z),Math.round((p.yaw||0)*100),+!!p.onGround]);
   if(r.f.length>=limit){r.gap*=2;r.f=r.f.filter((_,i)=>!(i%2))}
  }
  r.pose=null;
  if(!r.prev||t>r.prev.end)return;
  const a=r.prev.f;
  while(r.i<a.length-2&&ms>=a[r.i+1][0])r.i++;
  const u=a[r.i],v=a[r.i+1];
  if(u[1]!==stage)return;
  const dist=Math.hypot(v[2]-u[2],v[4]-u[4]);
  const f=u[1]!==v[1]||dist>145||v[0]-u[0]>(r.prev.gap||r.gap)*3?0:Math.min(1,Math.max(0,(ms-u[0])/(v[0]-u[0])));
  const at=i=>u[i]+(v[i]-u[i])*f;
  r.pose={x:at(2),y:at(3),z:at(4),yaw:u[5]/100+Math.atan2(Math.sin((v[5]-u[5])/100),Math.cos((v[5]-u[5])/100))*f,walk:u[6]?(dist>2?Math.sin(t*13):0):.68};
 }
 function finish(g,end,better){
  const r=g._echo;g._echo=null;
  if(!r||!better||!Number.isFinite(end)||end<=0||r.f.length<2)return;
  const a=read().filter(q=>q.id!==r.id||q.slot!==r.slot);a.push({id:r.id,slot:r.slot,end,f:r.f,gap:r.gap});
  while(a.length){try{root.localStorage.setItem(key,JSON.stringify(a.slice(-6)));return true}catch{a.shift()}}
 }
 root.BFEcho={start,step,finish};
 if(typeof module!=='undefined')module.exports=root.BFEcho;
})(globalThis);
