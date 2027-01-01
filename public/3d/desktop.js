// Keep the actual buttons, prices, input listeners and keyboard focus in each page.
window.BFDesk=(()=>{
 const make=(tag,cls)=>{const a=document.createElement(tag);a.className=cls;return a};
 function pages(list,i,n,go){
  let bar=list._pager;
  if(!bar){bar=make('nav','deskPager');bar.setAttribute('aria-label','Pages');list.after(bar);list._pager=bar}
  bar.hidden=n<2;if(n<2)return;
  bar.innerHTML='<button type="button" aria-label="Previous page">‹ Prev</button><span aria-live="polite">'+(i+1)+' / '+n+'</span><button type="button" aria-label="Next page">Next ›</button>';
  bar.firstChild.disabled=i===0;bar.lastChild.disabled=i===n-1;
  bar.firstChild.onclick=()=>go(i-1);bar.lastChild.onclick=()=>go(i+1);
 }
 function slice(list,rows,count,i=0,save){
  const n=Math.max(1,Math.ceil(rows.length/count));
  i=Math.min(n-1,i);
  rows.forEach((el,k)=>el.classList.toggle('pageAway',Math.floor(k/count)!==i));
  if(save)save(i);
  pages(list,i,n,k=>slice(list,rows,count,k,save));
 }
 let settingsPage=0,settingsId='';
 function settings(body,groups,index,query){
  const id=index+' '+query;if(settingsId!==id){settingsId=id;settingsPage=0}
  const rows=groups.flatMap(({rows,section})=>rows.filter(a=>section.open&&!a.row.classList.contains('pref-filtered')).map(a=>a.row));
  body.classList.toggle('isSearching',!!query);
  const panel=body.closest('.card');panel.classList.add('deskSettings');
  const count=innerWidth<820?4:index===2||query?4:innerHeight>=900?10:8;
  slice(body,rows,count,settingsPage,i=>settingsPage=i);
 }
 function arrange(c){
  if(!c.matches('.card'))return;
  const $=s=>c.querySelector(s),all=s=>[...c.querySelectorAll(s)],short=innerHeight<830;
  if(c.matches('.trainercard')){
   const grid=make('div','trainergrid deskTrainer');$('.trainersection').before(grid);
   grid.append(...all('[data-trainer-class]'));
   all('.trainersection').forEach(el=>el.remove());
   function refresh(){slice(grid,[...grid.children].filter(el=>!el.hidden),innerWidth<820?2:short?3:6)}
   $('#trainerSearch').addEventListener('input',refresh);
   all('[data-trainer-filter]').forEach(b=>b.addEventListener('click',refresh));refresh();
  }
  if(c.matches('.kbcard')){
   const list=$('.kblist');
   function refresh(){slice(list,[...list.children].filter(e=>!e.hidden),innerWidth<820?5:short?10:14)}
   $('#bindingSearch').addEventListener('input',refresh);refresh();
  }
  if(c.matches('.wardrobe-card'))for(const section of all('.cossection')){
   const rows=[...section.querySelectorAll('.cosrow')];if(!rows.length)continue;
   slice(rows[0].parentNode===section?rows.at(-1):rows[0].parentNode,rows,short?2:6);
  }
  if(c.matches('.serviceDesk')&&!c.matches('.petDesk')){
   const actions=make('div','deskActions'),body=$('.deskBody');
   if($('#salvageBtn')){
    c.classList.add('forgeDesk');
    const group=make('div','forgeTools');
    group.append(...all('.deskBody > :is(button,details)'));body.prepend(group);
   }
   for(const a of all('.achlist')){
    const rows=[...a.children];if(!rows.length)continue;
    slice(a,rows,innerWidth<820?2:short?4:6);
   }
   if($('#shopChests')){
    const shelf=$('.menu-tabs');actions.append(shelf);body.prepend(actions)
   }
  }
  if($('#riftHallTravel')&&$('.destgrid')){
   c.classList.add('deskTravel');
   const deck=all('.destgrid'),nav=make('nav','deskTabs'),toolbar=make('div','deskActions');
   deck[0].before(nav);
   const select=i=>{deck.forEach((a,k)=>{a.hidden=i!==k;nav.children[k].setAttribute('aria-pressed',i===k)})};
   for(const el of all('#riseBtn,#alliesBtn,#guildBtn,#credBtn2,#titleBtn,#clearDetails'))toolbar.append(el);
   c.append(toolbar);
   deck.forEach((el,i)=>{
    const b=make('button','');b.textContent=['Campaign','Side adventures','Class trials'][i];b.onclick=()=>select(i);nav.append(b)
   });
   const from=$('[data-journey-return]');
   select(from?Math.max(0,deck.findIndex(row=>row.contains(from))):0);
   from?.focus({preventScroll:true});
  }
 }
 return {pages,slice,settings,arrange,models:new Set(["archer", "blinkstalker", "bones", "bosscrystal", "brute", "caster", "chain", "charger", "choir", "colossus", "cragspitter", "dustjackal", "emberling", "embertotem", "engineer", "flyer", "frostling", "frostlobber", "frostshell", "galewisp", "goblin", "grunt", "king", "magmaskit", "marblecolossus", "marblestatue", "mimic", "officer-shield", "officer-spear", "pet_cinder", "pet_coinsprite", "pet_emberpup", "pet_gravewraith", "pet_mender", "pet_shepherd", "pet_spiritwolf", "pet_stonewhelp", "pet_sunwing", "pet_wisp", "prison_bell", "prison_guard", "prison_hound", "prison_maw", "prison_pike", "prison_unbound", "prison_vessel", "revenant", "royalarcanist", "sable", "sentinel", "shadeling", "siegeknight", "slime", "slimelet", "sorcerer", "sparkling", "sporeback", "sunpriest", "thornboar", "toxling", "tyrant", "voidtether", "voss", "warden"])};
})();
