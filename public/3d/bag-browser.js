/* Bag browsing is presentation-only. Equipping remains an atomic game transaction. */
(function(root){'use strict';
const item=entry=>entry?.weapon||entry?.armor||entry?.trinket;
function list(stash,view,api){
 const rows=(stash||[]).map((entry,index)=>({entry,index,item:item(entry)})).filter(r=>r.item);
 return rows.filter(r=>{
  const weapon=!!r.entry.weapon;
  if(view.slot&&!(view.slot==='weapon'?weapon:!weapon&&r.item.slot===view.slot))return false;
  if(view.category==='weapons'&&!weapon||view.category==='armor'&&weapon)return false;
  if(view.weaponType!=='all'&&view.category==='weapons'&&api.weaponType(r.item)!==view.weaponType)return false;
  return !view.readyOnly||api.ready(r.entry,r.item);
 }).sort((a,b)=>Number(!!b.item.favorite)-Number(!!a.item.favorite)||(view.sort==='recent'?b.index-a.index:(api.tier(b.item)-api.tier(a.item))||b.index-a.index));
}
// Search the already filtered rows in place. Keep their original equip/sell
// handlers and the character preview alive throughout typing.
function searchKey(entry,labels=[]){
 const gear=item(entry);
 return [gear.name,gear.favorite&&"pinned favorite",gear.rarity,gear.slot,entry.weapon?'weapon':entry.armor?'armor':'jewelry',
  ...(gear.affixes||[]).map(a=>a.label),...labels].filter(Boolean).join(' ').toLowerCase();
}
function matches(key,query){
 return query.toLowerCase().trim().split(/\s+/).every(word=>key.includes(word));
}
function bindSearch(panel,view,keys){
 const input=panel.querySelector('#bagSearch'),list=panel.querySelector('#bagItems'),
  count=panel.querySelector('#bagCount'),empty=panel.querySelector('#bagNoResults'),
  rows=[...list.querySelectorAll('.bagitem')],reset=panel.querySelector('#bagClear');
 function filter(){
  view.query=input.value;
  let total=0;
  rows.forEach((row,i)=>{
   row.hidden=!matches(keys[i],view.query);
   if(!row.hidden)total++;
  });
  count.textContent='('+total+')';
  empty.hidden=!!total||!rows.length;
  reset.hidden=!(view.query||view.slot||view.readyOnly||view.weaponType!=='all'||view.category!=='all');
 }
 input.value=view.query||'';
 filter();
 input.oninput=()=>{filter();list.scrollTop=0;};
 input.onkeydown=e=>{
  if(e.isComposing||e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.key==='Escape'&&input.value){
   e.preventDefault();e.stopPropagation();input.value='';input.oninput();return;
  }
  if(e.key!=='Enter'&&e.key!=='ArrowDown')return;
  e.preventDefault();e.stopPropagation();
  if(e.repeat)return;
  const choices=list.querySelectorAll('.bagitem:not([hidden]) [data-eq]:enabled');
  if(e.key==='Enter'&&input.value.trim()&&choices.length===1)choices[0].click();
  else choices[0]?.focus();
 };
}
function lostEffects(current,next){
 const keep=[...(next?.affixes||[])];
 return (current?.affixes||[]).filter(a=>{
  const i=keep.findIndex(b=>b.stat===a.stat&&b.val===a.val&&b.label===a.label);
  if(i<0)return true;
  keep.splice(i,1);
  return false;
 }).map(a=>a.label).filter(Boolean);
}
const api={item,list,searchKey,matches,bindSearch,lostEffects};root.BFBagBrowser=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
