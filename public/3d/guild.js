// Supply Crates belong to a character. No mutable wallet or repeatable awards.
// A first clear already has a durable receipt in campaign or frontier state.
(function(root){
'use strict';
const chapters=['outskirts','hollow','keep','frost','ember','abyss','palace'];
const regions={drowned:'Drowned Kingdom',abbey:'Springfall',marsh:'Whispering Marsh',isles:'Shattered Isles'};
const desk={x:-206,z:40};
const jobs=[
 ['balcony','Practice balcony',2,711,-590,'East river walk','Open the training yard here. Try the crane walk or practice a weapon.','Train'],
 ['garden','Riverside garden',2,-711,-590,'West river walk','Grow a riverside orchard. Take the mill path to Springfall after Hollow Canyon.','Visit the garden'],
 ['workshop','Guild workshop',3,-524,-590,'West river walk','Compare equipment and use the Smith’s forge from one bench.','Use the bench'],
 ['charts','Chart room',3,524,-590,'East river walk','Track unfinished voyages and book passage directly from the map.','Plan a voyage'],
 ['market','Evening market',4,-332,-590,'West river walk','Open a night stall with direct access to provisions and treasure chests.','Browse stalls'],
 ['stage','Concert square',4,332,-590,'East river walk','Bring musicians home. Choose a tune for the city from the places you’ve visited.','Choose a tune']
].map(([id,title,cost,x,z,place,desc,action])=>({id,title,cost,x,z,place,desc,action}));
function earned(m){
 const legacy=m.ngPlus>0||!!m.zoneDone?.castle;
 const main=2*chapters.filter((id,i)=>legacy||m.zoneMax>i||m.zoneDone?.[id]).length;
 const trips=Object.keys(regions).filter(id=>m.frontier?.[id]?.won===true).length;
 return {main,trips,total:main+trips};
}
function ledger(m){
 const credit=earned(m),built=[];
 let left=credit.total;
 for(const id of Array.isArray(m.guildJobs)?m.guildJobs:[]){
  const j=jobs.find(j=>j.id===id);
  if(j&&!built.includes(id)&&left>=j.cost){built.push(id);left-=j.cost}
 }
 return {...credit,built,left};
}
function town(m){
 const {built}=ledger(m);
 return {built,work:{},clock:0,patients:!!m.frontier?.abbey?.safe,smith:!m.bellbridge||m.zoneMax>=2||!!m.zoneDone?.hollow};
}
function commission(m,city,id){
 const j=jobs.find(q=>q.id===id),l=ledger(m);
 if(!j||!city||city.built.includes(id)||l.built.includes(id)||l.left<j.cost)return false;
 m.guildJobs=l.built.concat(id);
 city.built=[...m.guildJobs];city.work[id]=city.clock;
 return true;
}
function rise(c,id){
 if(!c.built.includes(id))return 0;
 return c.work[id]===undefined?1:Math.max(0,Math.min(1,(c.clock-c.work[id])/3.5));
}
function footprint(q){
 const deskJob=q===desk;
 return {x:q.x,z:q.z,w:deskJob?64:118,d:deskJob?35:58,h:deskJob?62:98,invisible:true,cameraSolid:false,guildSite:q.id||'desk'};
}
function options(g,consider,open,service){
 const c=g.hubArt?.guild;if(!c)return;
 consider(desk.x,desk.z,79,()=>({...desk,y:94,label:'Supply Crates · Rebuild Bellbridge',button:'BUILD',act:open}));
 for(const j of jobs)if(c.built.includes(j.id)){
  const ready=rise(c,j.id)===1;
  consider(j.x,j.z,91,()=>({x:j.x,z:j.z,y:111,label:j.title+' · '+(ready?j.action:'Crew at work'),
   button:ready?'VISIT':'BUILD',service:j.place,act:ready?()=>service(j):open}));
 }
}
const seal='<img class="guild-seal" alt="" src="./icons/supply-crate.svg?v=2479">';
function count(n){return n+' Supply Crate'+(n===1?'':'s')}
function label(m){return seal+'Rebuild Bellbridge · '+count(ledger(m).left)}
function html(m,selected){
 const {built,left,main,trips}=ledger(m),picked=jobs.find(j=>j.id===selected);
 const row=j=>{
  const done=built.includes(j.id),short=j.cost-left,ask=picked===j;
  const badge=done?'Built':seal+j.cost;
  return `<article class="guild-job${done?' finished':ask?' picked':''}">
   <header><h3>${j.title}</h3><strong>${badge}</strong></header>
   <small>${j.place}</small><p>${j.desc}</p>
   <button class="bigbtn${ask?'':' ghost'}" data-guild-id="${j.id}" ${short>0&&!done?'disabled':''}>
   ${done?j.action:short>0?'Need '+short+' more':ask?'Use '+count(j.cost)+' · Build &amp; visit':'Review project'}</button>
   ${ask?'<button class="guild-cancel" id="guildCancel">Keep my crates</button>':''}</article>`;
 };
 return `<div class="card guild-card">
  <p class="ovkicker">Bellbridge · Builders’ Guild</p>
  <div class="guild-ledger"><h2 class="ovh">Rebuild the city</h2>
   <strong>${seal}${count(left)}</strong></div>
  <p class="guild-intro">Give the crew Supply Crates to rebuild Bellbridge. Choose any project first. You can build all six.</p>
  <div class="guild-rows">${jobs.map(row).join('')}</div>
  <footer><span>${main}/14 from the first seven chapters · ${trips}/4 from optional regions<br>
  Earn two crates per chapter and one per optional region on your first clear.</span>
  <button class="bigbtn ghost" id="backBtn">Back</button></footer>
 </div>`;
}
const api={jobs,desk,regions,footprint,earned,ledger,town,commission,rise,options,html,label,count};
root.BFGuild=api;
if(typeof module!=='undefined')module.exports=api;
})(globalThis);
