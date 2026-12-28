// Presentation and search only. Existing game callbacks handle purchases,
// controls, progression, controller input and every return destination.
(function(root){
'use strict';
function settings(card,remember,query=''){
 const sections=[...card.querySelectorAll('.settingsSection')];
 const bar=document.createElement('div');bar.className='pref-find';
 bar.innerHTML='<input type="search" id="settingsFind" placeholder="Find a setting" aria-label="Find a setting" autocomplete="off"><small role="status"></small>';
 const layout=document.createElement('div');layout.className='pref-body';
 const nav=document.createElement('nav');nav.setAttribute('aria-label','Settings categories');
 const body=document.createElement('div');body.className='pref-panels';
 sections[0].before(bar,layout);layout.append(nav,body);body.append(...sections);
 const search=bar.firstElementChild,status=bar.lastElementChild;
 search.value=query;
 const keywords={padBtn:'gamepad joystick',keybindsBtn:'keyboard shortcuts remap controls',readingSizeBtn:'font text size subtitles',shakeBtn:'motion',fpsBtn:'frame rate performance',qualBtn:'performance detail',sensSlider:'look speed',fovSlider:'field of view',cameraZoomSlider:'zoom distance',musSlider:'music volume',sfxSlider:'effects volume sound',dialogueVolSlider:'volume speech',narrationSlider:'volume speech'};
 const hints=['Keys, controller and camera','Quality, resolution and effects','Music, dialogue and sound','Text size, motion and arrows','Instructions and practice'];
 const groups=sections.map((section,i)=>{
  const summary=section.querySelector('summary'),name=summary.textContent.trim();
  const b=document.createElement('button');b.type='button';
  b.innerHTML=summary.innerHTML;nav.append(b);
  const panel=section.querySelector('.settingsContents');
  panel.id='settingsPane'+i;b.setAttribute('aria-controls',panel.id);
  for(const slider of panel.querySelectorAll('input[type="range"]')){
   const label=slider.closest('.setrow')?.querySelector('label');
   if(label&&!label.htmlFor&&slider.id)label.htmlFor=slider.id
  }
  const rows=[...panel.children].map(row=>({row,words:[row.textContent,row.id,keywords[row.id],...[...row.querySelectorAll('[id]')].map(el=>keywords[el.id]),...[...row.querySelectorAll('[title],[aria-label]')].map(o=>o.title||o.ariaLabel)].join(' ').toLowerCase()}));
  return {b,name,summary,section,rows,hint:hints[i]}
 });
 let current=Math.max(0,sections.findIndex(s=>s.open));
 function filter(){
  const q=search.value.toLowerCase().trim();let count=0;
  groups.forEach(({b,name,section,rows,hint},i)=>{
   const full=q&&name.toLowerCase().includes(q);
   let found=0;
   for(const {row,words} of rows){
    const match=!q||full||q.split(/\s+/).every(term=>words.includes(term)||name.toLowerCase().includes(term));
    row.classList.toggle('pref-filtered',!match);
    if(match)found++
   }
   section.hidden=!!q&&!found;section.open=q?!!found:current===i;
   b.setAttribute('aria-pressed',String(!q&&i===current));
   b.title=q?name:hint;
   count+=found
  });
  status.textContent=q?(count?count+' matching setting'+(count===1?'':'s'):'No matches. Try “camera” or “music”.'):'Changes save automatically';
  body.scrollTop=0;window.BFDesk?.settings(body,groups,current,q)
 }
 for(const [i,{b,summary,name}] of groups.entries()){
  b.onclick=summary.onclick=e=>{e.preventDefault();current=i;remember(name);search.value='';filter();if(e.target===summary||summary.contains(e.target))summary.scrollIntoView({block:'nearest'})}
 }
 search.oninput=filter;
 search.onkeydown=e=>{if(e.key==='Escape'&&search.value){e.preventDefault();e.stopPropagation();search.value='';filter()}};
 filter()
}
function mount(host){
 const card=host.querySelector('.card');
 if(!card)return;
 if(root.__BF3?.G&&root.__BF3.mode!=='title'&&!card.matches('.ccwizard'))card.dataset.inWorld='true';
 // BFMenuExperience handles key presses for .cmpinfo. Give each comparison a specific name.
 for(const node of card.querySelectorAll('[data-cmp]')){
  node.setAttribute('aria-label','Compare '+(node.querySelector('.gn')?.firstChild?.textContent.trim()||'equipment'));
 }
 for(const button of card.querySelectorAll('.gearrow button:disabled')){
  const amount=button.textContent.match(/([\d,]+)\s*g\b/i);
  if(!amount||!card.matches('[data-menu-wallet="campaign"]'))continue;
  const cost=Number(amount[1].replaceAll(',','')),balance=root.__BF3?.meta?.gold;
  if(cost>balance){
   const message=document.createElement('small');message.className='gold-short';
   message.textContent=(cost-balance).toLocaleString()+'g short';button.append(message)
  }
 }
}
root.BFMenuAtlas={mount,settings}
})(window);
