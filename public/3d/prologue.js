// The short narrated opening and the optional longer history share the same player.
(function(root){
'use strict';
const images={
 'ian-protects-aerth':'Ian looks down on Aerth from a hillside at sunrise.',
 'ians-memorial':'Families leave flowers at the foot of Ian’s statue.',
 'eternal-gate':'A crowd gathers before the black gate at Castle Duskmoor.',
 'hollowed-return':'A woman reaches for a young man on her doorstep.',
 'king-command':'The crowned lord commands the Hollowed Legion in front of the gate.',
 'thomas-fire':'Inside your burning home, Thomas struggles to lift a beam blocking the doorway.',
 'briar-defends':'Thomas turns from a half-built barricade in Briar Town.'
};
const history=[
 ['ian-protects-aerth','Ian, the protector','protector'],
 ['ians-memorial','The empty watch','loss'],
 ['eternal-gate','The Eternal Gate','promise'],
 ['hollowed-return','The Hollowed Legion','conquest'],
 ['briar-defends','The road to Briar','home']
];
function prologue(){
 return [
  ['ians-memorial','The last protector','Aerth','watch'],
  ['eternal-gate','A promise of eternal life','Castle Duskmoor','gate'],
  ['king-command','The Hollowed Legion','The Abyss King','king'],
  ['thomas-fire','Your home is burning','Briar Town','home']
 ];
}
function open({hero,finish,action,key,lines,reduced}){
 const pages=hero?prologue(hero):history;
 const rootEl=document.createElement('section');
 rootEl.id='openingStory';rootEl.className='bf-opening';
 rootEl.setAttribute('role','dialog');rootEl.setAttribute('aria-modal','true');
 rootEl.setAttribute('aria-label',hero?'The defence of Briar Town':'The story of Aerth');
 rootEl.innerHTML=`<img id="openingArt" alt=""><div class="bf-letterbox"></div>
 <header><span id="openingCount"></span><div class="page-marks" aria-hidden="true"></div>
 <button id="openingSkip">Skip story</button></header>
 <div class="openingCopy"><div class="storyPage" aria-live="polite" aria-atomic="true"><small id="openingPlace"></small>
 <h1 id="openingTitle"></h1><p id="openingText"></p><p id="openingAfter"></p></div>
 <nav aria-label="Story controls"><button id="openingBack">← &nbsp; Back</button><button id="openingNext"></button></nav>
 </div>`;
 const el=id=>rootEl.querySelector('#'+id),art=el('openingArt'),next=el('openingNext'),back=el('openingBack'),skip=el('openingSkip');
 const src=file=>'assets/story/opening/'+file+'.jpg';
 rootEl.querySelector('.page-marks').innerHTML='<i></i>'.repeat(pages.length);
 let i=0,closed=false;const quiet=reduced||matchMedia('(prefers-reduced-motion: reduce)').matches;
 let advanceTimer;
 function cancelAdvance(){clearTimeout(advanceTimer)}
 const autoplay=document.createElement('button');
 autoplay.id='openingAuto';autoplay.type='button';
 let auto=!!hero&&!quiet;
 function label(){autoplay.textContent=auto?'Auto-play on':'Auto-play off';autoplay.setAttribute('aria-pressed',String(auto))}
 if(hero){
  label();skip.before(autoplay);
  autoplay.onclick=()=>{cancelAdvance();auto=!auto;label();if(auto)render()};
 }
 function advance(page){
  if(!auto||closed||i!==page)return;
  cancelAdvance();
  advanceTimer=setTimeout(()=>{
   if(auto&&!closed&&i===page&&!document.hidden&&root.BFNarration.state?.status==='ended')next.click();
  },600);
 }
 // A muted or unavailable narrator should not strand a page in auto-play.
 function readSilently(page,text){
  if(!auto||closed||i!==page)return;
  const ms=Math.max(5800,Math.min(13500,1400+text.trim().split(/\s+/).length*345));
  advanceTimer=setTimeout(()=>{
   if(!auto||closed||i!==page)return;
   const status=root.BFNarration?.state?.status;
   if(document.hidden||status==='waiting'||status==='loading'){readSilently(page,text);return}
   if(status!=='playing')next.click();
  },ms);
 }
 function close(){
  if(closed)return;
  closed=true;cancelAdvance();document.removeEventListener('keydown',keys,true);root.BFNarration?.hide(rootEl);rootEl.remove();finish()
 }
 function render(){
  const [file,title,place,body,after]=pages[i],last=i===pages.length-1;
  const changed=art.getAttribute('src')!==src(file);
  if(changed){art.src=src(file);art.alt=images[file]}
  rootEl.dataset.scene=file;
  art.style.objectPosition=hero?(last?'49% 15%':i===2?'46% 9%':i===0?'36% 35%':'50% 44%'):'';
  cancelAdvance();rootEl.classList.toggle('homeMotion',!!hero&&!quiet);
  if(hero&&last&& !quiet && art.animate)art.animate([{transform:'scale(1)'},{transform:'scale(1.044)'}],{duration:6800,fill:'forwards',easing:'ease-out'});
  else if(hero)art.getAnimations?.().filter(a=>a.effect?.getTiming().fill==='forwards').forEach(a=>a.cancel());
  rootEl.classList.toggle('last-line',!!hero&&last);
  if(pages[i+1]){const pre=new Image();pre.src=src(pages[i+1][0])}
  el('openingPlace').textContent=hero?place:'The history of Aerth';
  el('openingTitle').textContent=title;
  const line=root.BFNarration?.resolve(hero?'steps.'+body:'lore.'+place);el('openingText').textContent=hero?line?.text||'':lines[i];
  el('openingAfter').hidden=true;
  el('openingCount').textContent=(hero?'Prologue':'Chronicle')+'   /   '+(i+1)+' of '+pages.length;
  [...rootEl.querySelector('.page-marks').children].forEach((p,n)=>p.classList.toggle('lit',n<=i));
  back.disabled=!i;skip.hidden=last;
  next.textContent=last?(hero?'Rescue Thomas':action):'Continue';
  next.insertAdjacentHTML('beforeend','<span aria-hidden="true">  →</span>');
  if(!quiet){
   rootEl.querySelector('.storyPage').animate([{opacity:.1,transform:'translateY(9px)'},{opacity:1,transform:'none'}],{duration:350,easing:'ease-out'});
   if(changed){art.getAnimations().forEach(a=>a.cancel());art.animate(hero?[{opacity:.4,filter:'saturate(.25)'},{opacity:1,filter:'none'}]:[{opacity:.4},{opacity:1}],{duration:520})}
  }
  if(line) {const page=i;readSilently(page,line.text);root.BFNarration.show(rootEl.querySelector('.openingCopy'),line,rootEl,()=>!closed&&rootEl.isConnected&&page===i,true,()=>advance(page))}
  rootEl.querySelector('.openingCopy').scrollTop=0;next.focus({preventScroll:true})
 }
 function keys(e){
  if(e.key==='Tab'){
   const focus=[...rootEl.querySelectorAll('button:not([disabled]):not([hidden])')];
   const j=focus.indexOf(document.activeElement);
   e.preventDefault();focus[(j+(e.shiftKey?-1:1)+focus.length)%focus.length]?.focus();return
  }
  const interact=key(e.code)==='interact';
  if(!interact&&!['Escape','Enter','Space','ArrowRight','ArrowLeft'].includes(e.code))return;
  e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;
  if(e.code==='Escape')close();
  else if(e.code==='ArrowLeft')back.click();
  else if(e.code==='ArrowRight'||interact)next.click();
  else if(rootEl.contains(e.target)&&e.target.tagName==='BUTTON')e.target.click();
  else next.click()
 }
 next.onclick=()=>{if(i===pages.length-1)close();else{i++;render()}};
 back.onclick=()=>{if(i>0){i--;render()}};skip.onclick=close;
 document.body.append(rootEl);document.addEventListener('keydown',keys,true);render();
 return close
}
root.BFPrologue={open};
})(window);
