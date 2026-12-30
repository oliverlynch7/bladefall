/* Ordinary creature wind-ups: local observation of shared animation state, no network replay. */
(function(root){'use strict';
const ids=Object.freeze(["dustjackal", "toxling", "slime", "slimelet", "cragspitter", "sporeback", "shadeling", "blinkstalker", "voidtether", "galewisp", "flyer", "revenant", "bones", "grunt", "emberling", "magmaskit", "embertotem", "frostling", "sparkling", "frostlobber", "frostshell", "sentinel", "siegeknight", "marblestatue", "caster", "sunpriest", "royalarcanist"]);
const definitions=Object.freeze(Object.fromEntries(ids.map(id=>['enemywarn_'+id,{f:'custom/enemy-warnings-20261018/enemywarn_'+id+'_v01',v:.3,lazy:true}])));
const types=new Set(ids);
const fields=['meleeW','shotW','eruptW','knightW','blinkFx','fuseT'];
let states=new WeakMap(),recent=[],releases=[];
function apply(registry){for(const [id,def]of Object.entries(definitions))if(!Object.hasOwn(registry,id))registry[id]={...def};}
function eligible(e){return !!e&&!e.dead&&!e.boss&&!e.bot&&!e.dummy&&types.has(e.type);}
function distance(e,p){if(!p)return Infinity;return Math.hypot(e.x-p.x,(e.y-(p.y||0))*.6,e.z-p.z);}
function warm(e,p,queue){if(eligible(e)&&distance(e,p)<1300)queue('enemywarn_'+e.type);}
function emit(e,p,now,play){if(!eligible(e)||!e.active||!Number.isFinite(now))return false;const d=distance(e,p);if(!Number.isFinite(d)||d>=1200)return false;
 const old=states.get(e)||{mask:0,last:-Infinity};if(now-old.last<.9)return false;old.last=now;states.set(e,old);
 recent=recent.filter(t=>now-t<.3);if(recent.length>=3)return false;const gain=Math.max(0,Math.min(1,(1200-d)/900));let played=false;try{played=!!play('enemywarn_'+e.type,gain);}catch(_){}if(played)recent.push(now);return played;}
// Campaign attacks mirror their poses into meleeW/meleeActive. Only the serial-gated
// phase change should make sound, including for guests that missed a wind-up.
function campaign(e,g,{shape,now,play,buffers,detail,speaking,view}){
 const p=g?.p,wind=e?.ceState==='wind';
 if(!p||p.dead||p.downed||!e?.ceKind||!e.active||e.dead||e.bot||e.dummy||(!wind&&e.ceState!=='strike'))return false;
 const origin=!wind&&shape==='circle'?{x:e.ceX,y:e.ceY,z:e.ceZ}:e;
 const d=distance(origin,p),limit=wind?1200:1800;
 if(!Number.isFinite(d)||d>=limit||!Number.isFinite(now))return false;
 const times=wind?recent:releases,span=wind ? .3 : .25;
 while(times.length&&now-times[0]>=span)times.shift();
 if(times.length>=3)return false;

 const spell=e.campaignRole==='caster'||e.briarRole==='hex';
 const element=({ember_ring:'cast1',frost_ring:'cast2',dusk_curse:'cast5'})[e.ceKind];
 const base=wind?(spell?element||'cast4':'atk2'):
  (e.ceKind==='shore'?'heavyhit':spell&&shape!=='ring'?'cast4':'ma_stomp');
 const species=(wind?'enemywarn_':'enemyrelease_')+e.type;
 const special=wind?spell&&element:e.ceKind==='shore'||spell&&shape==='ring';
 const useSpecies=eligible(e)&&(wind||detail)&&buffers[species]&&(!special||!buffers[base]);
 // Right vector of the actual view, including fixed overhead and scripted angles.
 const side=(origin.x-p.x)*view[0]+(origin.z-p.z)*view[8];
 const pan=.65*side/Math.max(80,d);
 const level=useSpecies ? 1 : wind ? .55 : .65;
 const gain=level*Math.min(1,(limit-d)/(.75*limit))*(!wind&&speaking ? .55 : 1);
 // Select once before playback. A mute or device failure must never launch a second cue.
 try{
  if(!play(useSpecies?species:base,gain,pan))return false;
  times.push(now);
  return true;
 }catch(_){return false;}
}
function tick(e,p,now,play){if(e?.ceKind||!eligible(e))return false;const old=states.get(e)||{mask:0,last:-Infinity},mask=fields.reduce((n,k,i)=>n|((e[k]>0?1:0)<<i),0),rising=mask&~old.mask;old.mask=mask;states.set(e,old);return !!rising&&emit(e,p,now,play);}
function reset(){states=new WeakMap();recent=[];releases=[];}
const api={ids,definitions,apply,warm,emit,campaign,tick,reset};root.BFEnemyWarnings=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
