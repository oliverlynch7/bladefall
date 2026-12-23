// The prologue is a memory from Briar. The voiced history uses the original
// recorded scripts, so replay, subtitles and mute still match the audio.
(function(root){
'use strict';
const images={
 'ian-protects-aerth':'Ian looks down on Aerth from a hillside at sunrise.',
 'ians-memorial':'Families leave flowers at the foot of Ian’s statue.',
 'eternal-gate':'A crowd gathers before the black gate at Castle Duskmoor.',
 'hollowed-return':'A woman reaches for a young man on her doorstep.',
 'briar-defends':'Thomas turns from a half-built barricade in Briar Town.'
};
const history=[
 ['ian-protects-aerth','Ian, the protector','protector'],
 ['ians-memorial','The empty watch','loss'],
 ['eternal-gate','The Eternal Gate','promise'],
 ['hollowed-return','The Hollowed Legion','conquest'],
 ['briar-defends','The road to Briar','home']
];
function prologue(hero){
 const name=hero.name&&hero.name!=='Nameless'?hero.name:'';
 const training={warrior:'You take down the sword above the door. The practice cuts Thomas showed you suddenly matter.',ranger:'You string your bow. From the ridge above the mill, you can see both roads into town.',mage:'You pick up your staff. The small light you learned to make at its tip could guide a whole wagon home.'};
 return [
  ['ian-protects-aerth','Two knocks, then one','Briar Town',
   'You grew up next door to a boy who could whistle through his teeth. Whenever he came to get you, he knocked twice, waited a beat, then knocked once more.','Last winter, he got too sick to climb the steps.'],
  ['eternal-gate','A promise at Duskmoor','Last winter',
   'At Castle Duskmoor, a lord had built what he called the Eternal Gate. He said that anyone who walked through it would never grow old.','Your friend’s mother sold her cart to pay for the trip. You helped her carry him out.'],
  ['hollowed-return','The boy at the door','Yesterday evening',
   'Two knocks. A pause. One more. He stood there grinning, strong enough to lift his mother off her feet.','“The King wants you to come with me,” he told her. Then he went to the next house. The same knock. The same grin. The same words.'],
  ['ians-memorial','The road fills with soldiers','This morning',
   'By dawn, your friend was marching in the front rank of the Abyss King’s Hollowed Legion. Behind him came a hundred more faces you knew.','For years, a sword lay at the feet of Ian’s statue in memory of the last Bladeborn. This morning, someone took it to defend the town.'],
  ['briar-defends','Hold this end','Briar Town  ·  Now',
   'Your father, Thomas, is trying to lift a beam across the road by himself. “'+(name?name+', hold':'Hold')+' this end.” Together you slide it into place.','“Mara needs help getting people out,” he says. “If you’re going back for them, get some practice first. I want you coming home, too.”'],
  ['briar-defends','A new knock','Your answer',
   '“I’ll come home, Dad.” “How will I know it’s you?” Thomas asks. You tap twice on the beam. He waits for the third knock. You give him two more instead. “That’s ours now.”',training[hero.cls]]
 ]
}
function open({hero,finish,action,key,lines,reduced,knock}){
 const pages=hero?prologue(hero):history;
 const rootEl=document.createElement('section');
 rootEl.id='openingStory';rootEl.className='bf-opening';
 rootEl.setAttribute('role','dialog');rootEl.setAttribute('aria-modal','true');
 rootEl.setAttribute('aria-label',hero?'A memory of Briar Town':'The story of Aerth');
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
 let taps=[];
 function quietDoor(){
  taps.forEach(clearTimeout);taps=[];rootEl.querySelector('.homeSignal')?.remove();
 }
 function signal(){
  quietDoor();if(!hero||![0,2,5].includes(i))return;
  const own=i===5;
  const panel=document.createElement('div');panel.className='homeSignal';
  panel.setAttribute('aria-hidden','true');
  const beats=own?[220,420,1080,1280]:[220,420,1080];
  panel.innerHTML='<span>'+(own?'Your promise to Thomas':'A familiar knock')+'</span><div>'+beats.map((a,n)=>'<i class="'+(n===2?'rest':'')+'"></i>').join('')+'</div>';
  rootEl.append(panel);
  beats.forEach((delay,n)=>taps.push(setTimeout(()=>{
   if(closed||!panel.isConnected||document.hidden)return;
   panel.querySelectorAll('i')[n].classList.add('heard');knock?.();
  },delay)));
 }
 function close(){
  if(closed)return;
  closed=true;quietDoor();document.removeEventListener('keydown',keys,true);root.BFNarration?.hide(rootEl);rootEl.remove();finish()
 }
 function render(){
  const [file,title,place,body,after]=pages[i],last=i===pages.length-1;
  const changed=art.getAttribute('src')!==src(file);
  if(changed){art.src=src(file);art.alt=images[file]}
  rootEl.dataset.scene=file;signal();rootEl.classList.toggle('homeMotion',!!hero&&!quiet);
  if(hero&&last&& !quiet && art.animate)art.animate([{transform:'scale(1)'},{transform:'scale(1.044)'}],{duration:6800,fill:'forwards',easing:'ease-out'});
  else if(hero)art.getAnimations?.().filter(a=>a.effect?.getTiming().fill==='forwards').forEach(a=>a.cancel());
  rootEl.classList.toggle('last-line',!!hero&&last);
  if(pages[i+1]){const pre=new Image();pre.src=src(pages[i+1][0])}
  el('openingPlace').textContent=hero?place:'The history of Aerth';
  el('openingTitle').textContent=title;
  el('openingText').textContent=hero?body:lines[i];
  el('openingAfter').textContent=after||'';el('openingAfter').hidden=!hero;
  el('openingCount').textContent=(hero?'Prologue':'Chronicle')+'   /   '+(i+1)+' of '+pages.length;
  [...rootEl.querySelector('.page-marks').children].forEach((p,n)=>p.classList.toggle('lit',n<=i));
  back.disabled=!i;skip.hidden=last;
  next.textContent=last?(hero?'Begin '+hero.label+' training':action):hero&&i===4?'Tell Thomas you’ll be back':'Continue';
  next.insertAdjacentHTML('beforeend','<span aria-hidden="true">  →</span>');
  if(!quiet){
   rootEl.querySelector('.storyPage').animate([{opacity:.1,transform:'translateY(9px)'},{opacity:1,transform:'none'}],{duration:350,easing:'ease-out'});
   if(changed){art.getAnimations().forEach(a=>a.cancel());art.animate(hero?[{opacity:.4,filter:'saturate(.25)'},{opacity:1,filter:'none'}]:[{opacity:.4},{opacity:1}],{duration:520})}
  }
  if(!hero){
   const j=i,line=root.BFNarration?.resolve('lore.'+place);
   if(line)root.BFNarration.show(rootEl.querySelector('.openingCopy'),line,rootEl,()=>!closed&&rootEl.isConnected&&j===i,true)
  }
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
