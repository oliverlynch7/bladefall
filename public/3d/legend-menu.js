(function(root){
 'use strict';
 const L=root.BFLegends;
 function button(meta,drop){
  const state=L.book(meta),active=L.byId.get(state.active);
  return '<button id="openReliquary" class="bigbtn ghost" style="margin:5px auto;padding:9px;color:#ffda91;font-size:14px">'+(drop?'New relic · '+drop.name:active?'◆ '+active.name:'Legendary relics')+' · '+state.owned.length+'/'+L.items.length+'</button>';
 }
 function open(meta,zones,api,id){
  const state=L.book(meta),idx=Math.max(0,L.items.findIndex(r=>r.id===(id||state.active))),item=L.items[idx],own=state.owned.includes(item.id),on=state.active===item.id;
  const hint=item.hint||zones[item.zone].boss.name+' · '+zones[item.zone].name;
  api.overlay(`<div class="card l-vault" style="max-width:840px">
   <p class="ovkicker">RELIQUARY &nbsp; / &nbsp; ${state.owned.length} OF ${L.items.length}</p>
   <h2 class="ovh" style="margin:4px 0 10px">Legendary relics</h2>
   <div class="l-split" style="--jewel:${item.color}">
    <div class="l-dais"><canvas id="relicModel" width="420" height="354" aria-label="${item.name}"></canvas></div>
    <div class="l-words"><small>${own?(on?'EQUIPPED':'COLLECTED'):'UNDISCOVERED'} &nbsp; / &nbsp; ${String(idx+1).padStart(2,'0')}</small>
    <h3>${item.name}</h3><p>${item.desc}</p>
    <div class="l-source">${hint}${!own&&item.zone!==null?(idx%2?' · Second clear':' · First clear'):''}</div>
    ${own?'<button id="setLegend" class="bigbtn" '+(!api.change?'disabled':'')+'>'+(api.change?(on?'Unequip':'Equip relic'):'Equip at the Waystation')+'</button>':''}
    </div>
   </div>
   <div class="l-stones">${L.items.map((r,i)=>`<button style="--t:${state.owned.includes(r.id)?r.color:'#778295'}" title="${r.name}" aria-label="${r.name}" aria-pressed="${idx===i}" data-legend="${r.id}">${r.id===state.active?'◆':i+1}</button>`).join('')}</div>
   <small>One active power per hero · Solo campaign</small>
   <button class="bigbtn ghost" id="backBtn">Back</button></div>`);
  const canvas=document.getElementById('relicModel');
  import('./legend-art.js?v=2423b').then(m=>m.exhibit(canvas,item,meta.reduceMotion||matchMedia('(prefers-reduced-motion: reduce)').matches));
  const again=name=>open(meta,zones,api,name);
  document.querySelectorAll('[data-legend]').forEach(b=>b.onclick=()=>again(b.dataset.legend));
  document.getElementById('backBtn').onclick=api.back;
  document.getElementById('setLegend')?.addEventListener('click',()=>{
   if(!canvas.isConnected||!api.change||!api.valid())return;
   if(L.equip(meta,on?null:item.id)){api.save();again(item.id)}
  });
 }
 root.BFLegendMenu={button,open};
})(globalThis);