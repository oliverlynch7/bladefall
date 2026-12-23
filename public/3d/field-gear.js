/* Campaign field grades travel with equipment. Rarity governs base stats and level
   requirements independently. Existing unmarked gear can be brought to the front. */
(function(root){
 'use strict';
 const tier=n=>Number.isFinite(n)?Math.max(1,Math.min(8,Math.trunc(n))):1;
 function grade(item){return tier(item?.fieldGrade)}
 function eligible(o){return !!o && (['helmet','chest','legs'].includes(o.slot)||!!o.arche&&!o.intrinsic)}
 function stamp(o,n){if(eligible(o))o.fieldGrade=Math.max(grade(o),tier(n));return o}
 const name=['Briar','Ridge','Gaol','Glacier','Crucible','Tempest','Sun','Crown'];
 function offense(p){return grade(p?.weapon?.intrinsic?p?.gear?.chest:p?.weapon)}
 function attack(level,target){return Math.pow(1.33,Math.min(3,tier(level)-tier(target)))}
 function incoming(level,target){return Math.pow(1.15,Math.max(-3,tier(target)-tier(level)))}
 function salvage(o){
  if(!o||o.intrinsic||o.ians||o.arche==='iansblade')return 0;
  return ({common:1,uncommon:2,rare:4,epic:8,legendary:16})[o.rarity]||0;
 }
 function plan(p,n,scrap=0){
  const target=tier(n),intrinsic=!!p?.weapon?.intrinsic,weapon=!intrinsic&&offense(p)<target,chest=grade(p?.gear?.chest)<target;
  // One step always fits the prior region's base reward. Salvage can offset up to half.
  const full=145+(target-2)*90,armor=Math.round(.4*full);
  const list=(weapon?full-armor:0)+(chest?armor:0);
  const used=Math.min(Math.max(0,Math.trunc(Number(scrap)||0)),Math.floor(list/50)),cost=list-25*used;
  return {target,weapon,chest,intrinsic,used,list,cost,prefix:name[target-1],
   boost:Math.round(100*(1/attack(offense(p),target)-1)),protection:Math.round(100*(1-1/incoming(grade(p?.gear?.chest),target)))};
 }
 const api={tier,grade,salvage,eligible,stamp,offense,attack,incoming,plan};
 root.BFFieldGear=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);
