// The atlas contains destinations, never save data. The game supplies real loaders and item definitions.
(function(){
'use strict';
let api, panel, chip, rooms, selected, filter='All', active=false;
const get=id=>panel.querySelector('#tm-'+id);
const option=(id,label)=>new Option(label,id);
function fill(id,entries,value){
 const el=get(id);
 el.replaceChildren(...entries.map(([id,label])=>option(id,label)));
 if(entries.some(([key])=>key===value))el.value=value;
}
function atlas(a){
 const list=[];
 const add=(group,id,name,sub,art,extra={})=>list.push({group,id,name,sub,art,...extra});
 const hub=a.icon('waystation'),rift=a.icon('rift-hall');
 add('Hub','hub','Bellbridge','Waystation · City hub',hub);
 add('Hub','rift','Rift Hall','Bellbridge · Class unlocks',rift);
 add('Hub','spar','Sparring Room','Bellbridge · Training',hub);
 add('Campaign','rescue','Burning farmhouse','Briar Town · Opening rescue',a.art(a.zones[0].id));
 a.zones.forEach((z,zi)=>{
  const art=a.art(z.id);
  z.areas.forEach((area,ai)=>add('Campaign','zone-'+zi+'-'+ai,area.name,z.name+' · Part '+(ai+1),art,{zi,ai}));
  add('Bosses','boss-'+zi,z.boss.name,z.name+' · Boss arena',art,{zi,ai:-1});
  if(z.side)add('Side','side-'+zi,z.side.name,z.name+' · Side adventure',art,{zi});
 });
 add('Bosses','king','Abyss King · Fully corrupted','Castle Duskmoor · Phase 2',a.art(a.zones.at(-1).id));
 for(const [id,z] of [['drowned',5],['abbey',0],['marsh',1],['isles',6]])
  add('Side','journey-'+id,a.journey(id),'Optional journey',a.art(a.zones[z].id),{journey:id});
 for(const [cid,t] of Object.entries(a.trials)){
  const zi=Math.max(0,a.zones.findIndex(z=>z.side?.trial===cid));
  add('Trials','trial-'+cid,t.name,a.classes[cid].disp+' · Class trial',rift,{cid,zi});
 }
 add('Bonus','sprint','Treasure Sprint','Bellbridge · Timed run',hub);
 add('Bonus','reef','Sunken Fleet','Storm Coast · Underwater',a.art(a.zones[5].id));
 add('Bonus','ship','Ship crossing','Storm Coast · Take the helm',a.art(a.zones[5].id));
 add('Bonus','slide','Ice spillway','Frostfell · Downhill run',a.art(a.zones[3].id));
 add('Bonus','crown','Crownfall','Bellbridge · Play as a boss',rift);
 add('Bonus','endless','Endless challenge','Endless · Choose a starting floor',rift);
 for(let section=1;section<=3;section++)add('Bonus','prison-'+section,'Prison Break · Section '+section,'Endless Dungeon',a.art(a.zones[2].id),{section});
 for(const [map,info] of Object.entries(a.maps))add('Bonus','arena-'+map,info.name,'Arena · Bot match',hub,{map});
 a.rush.forEach((name,idx)=>add('Bonus','rush-'+idx,name,'Boss Rush · Round '+(idx+1),rift,{idx}));
 return list;
}
function weapons(value){
 const choices=api.weapons(get('class').value);
 fill('weapon',choices,value);
 get('weapon').disabled=choices.length===1;
 syncWeaponQuality();
}
function syncWeaponQuality(){
 const w=get('weapon').value,q=get('quality');
 if(!q.disabled)q.dataset.preferred=q.value;
 q.disabled=w==='starter'||w==='iansblade';
 q.value=q.disabled?(w==='starter'?'common':'legendary'):q.dataset.preferred||'rare';
 if(w==='starter'){
  q.options[0].textContent='Starter';
 }else q.options[0].textContent=api.qualities[0][1];
}
function equipment(slot,label){
 return '<div class="tm-row"><label for="tm-'+slot+'">'+label+'</label><select id="tm-'+slot+'"></select><select aria-label="'+label+' rarity" id="tm-'+(slot==='weapon'?'quality':slot+'-quality')+'"></select></div>';
}
function setup(){
 rooms=atlas(api);selected=rooms[0];
 panel=document.createElement('dialog');
 panel.id='testMode';panel.setAttribute('aria-labelledby','tm-title');
 panel.innerHTML=`
  <header><div><h2 id="tm-title">Test Mode</h2><p>Solo · No progress is saved</p></div>
   <button id="tm-exit" hidden>Exit test</button><button id="tm-close" aria-label="Close" title="Close (Esc)">×</button></header>
  <nav><button id="tm-travel">Quick travel</button><button id="tm-hero">Hero &amp; gear</button></nav>
  <div class="tm-body">
   <section class="tm-dest">
    <div class="tm-search"><input type="search" autocomplete="off" id="tm-find" placeholder="Search a level, room or boss" aria-label="Search destinations"><span id="tm-count"></span></div>
    <div id="tm-tabs"></div><div id="tm-list" role="group" aria-label="Destinations"></div>
   </section>
   <section class="tm-build">
    <h3>Temporary hero</h3>
    <div class="tm-stats">
     <label>Class<select id="tm-class"></select></label>
     <label>Level · 1–60<input type="number" min="1" max="60" id="tm-level" value="20"></label>
     <label>Rank · 1–10<input type="number" min="1" max="10" id="tm-rank" value="10"></label>
    </div>
    <div class="tm-gear"><h3>Equipment</h3><select id="tm-all" aria-label="Set all rarities"><option value="">Set all rarities</option></select></div>
    ${equipment('weapon','Weapon')}
    ${Object.entries(api.slots).map(([slot,t])=>equipment(slot,t.label)).join('')}
    <div class="tm-row"><label for="tm-pet">Companion</label><select id="tm-pet"></select></div>
    <p id="tm-help">Press F6 during play to change your build or travel again.</p>
   </section>
  </div>
  <footer>
   <div class="tm-target"><small id="tm-area"></small><strong id="tm-room"></strong></div>
   <label id="tm-floorWrap" hidden>Floor <input type="number" id="tm-floor" min="1" max="999" value="1"></label>
   <select id="tm-tier" aria-label="Boss Rush difficulty" hidden><option value="normal">Normal</option><option value="brutal">Brutal</option></select>
   <button id="tm-apply" hidden>Apply here</button><button id="tm-go">Travel</button>
  </footer><div id="tm-error" role="alert" hidden></div>`;
 document.body.append(panel);
 chip=document.createElement('button');chip.id='testChip';chip.hidden=true;
 chip.innerHTML='Test Mode <kbd>F6</kbd>';chip.onclick=()=>open();
 document.body.append(chip);
 const levels=api.qualities;
 fill('class',Object.entries(api.classes).map(([id,c])=>[id,c.disp]).sort((a,b)=>a[1].localeCompare(b[1])),'warrior');
 fill('pet',[['','None'],...api.pets]);
 get('all').append(...levels.map(([id,name])=>option(id,name)));
 fill('quality',levels,'rare');weapons();
 for(const slot of Object.keys(api.slots)){
  fill(slot,[['','None'],...api.types],'vigor');
  fill(slot+'-quality',levels,'rare');
  get(slot).onchange=()=>{get(slot+'-quality').disabled=!get(slot).value};
 }
 get('all').onchange=e=>{
  const rid=e.target.value;if(!rid)return;
  for(const slot of Object.keys(api.slots))get(slot+'-quality').value=rid;
  get('quality').dataset.preferred=rid;if(!get('quality').disabled)get('quality').value=rid;e.target.value='';
 };
 get('class').onchange=()=>weapons(get('weapon').value);
 get('weapon').onchange=syncWeaponQuality;
 for(const group of ['All','Hub','Campaign','Bosses','Side','Trials','Bonus']){
  const tab=document.createElement('button');tab.textContent=group;
  tab.onclick=()=>{filter=group;get('find').value='';draw()}; get('tabs').append(tab);
 }
 get('find').oninput=()=>{filter='All';draw()};
 get('travel').onclick=()=>panel.classList.remove('tm-edit');
 get('hero').onclick=()=>panel.classList.add('tm-edit');
 get('go').onclick=()=>run(false);
 get('apply').onclick=()=>run(true);
 get('exit').onclick=()=>location.reload();
 get('close').onclick=close;
 panel.oncancel=e=>{e.preventDefault();close()};
 panel.addEventListener('dblclick',e=>{if(e.target.closest('[data-room]'))run(false)});
 for(const input of panel.querySelectorAll('[type=number]'))input.onchange=()=>number(input);
}
function number(el){
 const n=Math.max(+el.min,Math.min(+el.max,Math.round(el.valueAsNumber||+el.min)));
 el.value=n;return n;
}
function choose(room){
 selected=room;
 for(const btn of get('list').children)btn.setAttribute('aria-pressed',String(btn.dataset.room===room?.id));
 get('room').textContent=room?.name||'No matching rooms';
 get('area').textContent=room?.sub||'Try a different search';
 get('go').disabled=!room;
 get('floorWrap').hidden=room?.id!=='endless';
 get('tier').hidden=room?.idx==null;
 get('go').textContent=room&&room.id===api.current()?'Restart':'Travel';
}
function draw(){
 const list=get('list'),terms=get('find').value.trim().toLowerCase().split(/\s+/);
 list.replaceChildren();
 for(const t of get('tabs').children)t.setAttribute('aria-pressed',String(t.textContent===filter));
 const visible=rooms.filter(r=>(filter==='All'||r.group===filter)&&terms.every(q=>(r.name+' '+r.sub+' '+r.group).toLowerCase().includes(q)));
 get('count').textContent=visible.length+' / '+rooms.length;
 for(const r of visible){
  const btn=document.createElement('button');btn.dataset.room=r.id;
  btn.innerHTML='<img alt=""><span><small></small><strong></strong></span>';
  btn.firstChild.src=r.art;btn.querySelector('small').textContent=r.sub;btn.querySelector('strong').textContent=r.name;
  btn.onclick=()=>choose(r);list.append(btn);
 }
 choose(visible.includes(selected)?selected:visible[0]);
 list.scrollTop=0;
}
function run(here){
 if(!here&&!selected)return;
 const build={classId:get('class').value,level:number(get('level')),rank:number(get('rank')),petId:get('pet').value||null,
  weapon:get('weapon').value,quality:get('quality').value,gear:{}};
 for(const s of Object.keys(api.slots))build.gear[s]={type:get(s).value,rid:get(s+'-quality').value};
 try{
  api.launch(here?null:selected,build,number(get('floor')),get('tier').value);
  active=true;chip.hidden=false;close();
 }catch(e){
  console.error('Test Mode',e);get('error').hidden=false;get('error').textContent='Could not start this test. Choose another destination or exit.';
  get('exit').hidden=false;
 }
}
function close(){
 panel.close();api.release();
}
function open(bridge){
 if(!panel){api=bridge;setup()}
 if(panel.open)return;
 api.release();
 panel.classList.remove('tm-edit');
 get('apply').hidden=!active||!api.canApply();
 get('exit').hidden=!active;get('error').hidden=true;
 if(active){
  selected=rooms.find(r=>r.id===api.current())||selected;
  filter='All';get('find').value='';
 }
 draw();panel.showModal();
 if(matchMedia('(min-width:801px)').matches)get('find').focus({preventScroll:true});
 get('list').querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest'});
}
function keys(e){
 if(active&&e.code==='F6'){
  e.stopImmediatePropagation();e.preventDefault();
  if(e.type==='keydown'&&!e.repeat)panel.open?close():open();
 }else if(panel?.open){
  e.stopImmediatePropagation();
  if(e.type==='keydown'&&e.key==='Escape'){e.preventDefault();close()}
  if(e.type==='keydown'&&e.key==='Enter'&&e.target===get('find')){e.preventDefault();run(false)}
 }
}
window.addEventListener('keydown',keys,true);window.addEventListener('keyup',keys,true);
window.BFTestMode={open,get active(){return active},get opened(){return !!panel?.open}};
})();
