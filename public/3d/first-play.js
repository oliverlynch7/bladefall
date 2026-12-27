// Presentation only. The quest clock, bindings, rewards and interaction range stay game-owned.
window.BFFirstPlay=(()=>{
 const icons={
  root:'<path fill="#75b864" d="M27 25Q8 25 6 6Q25 6 27 25M28 24Q26 6 49 5Q48 22 28 24"/><path stroke="#baf09a" d="M15 13L28 24L40 12"/><path fill="#dca360" d="M23 22Q35 19 33 28Q30 35 41 43L33 40L31 51L26 39L13 48L21 35L11 34Q22 31 23 22Z"/><path stroke="#96603c" d="M25 27L30 26M24 32L29 31"/>',
  dressing:'<path fill="#c7b692" d="M13 18L43 7L49 34L22 47L8 41Z"/><path fill="#faf2d7" d="M7 19L34 23L31 49L4 44Z"/><path fill="#cb4146" d="M18 25L24 26L23 32L29 33L28 39L22 38L21 44L15 43L16 37L10 36L11 30L17 31Z"/>',
  crate:'<path fill="#a7612d" d="M6 15L30 5L50 13V41L26 52L6 42Z"/><path fill="#e6ab58" d="M6 15L30 5L50 13L26 24Z"/><path stroke="#edb967" stroke-width="5" d="M9 18L24 26V48L9 41ZM10 39L24 26M29 25L47 17V40L29 48ZM30 26L46 39"/>',
  key:'<path stroke="#eab650" stroke-width="7" d="M30 25L9 47M19 37L26 44M11 44L17 50"/><circle fill="#ffd67d" cx="37" cy="18" r="13"/><circle fill="#372a2d" cx="37" cy="18" r="5"/>',
  fight:'<path fill="#dbe9ed" d="M47 5L45 20L22 39L16 33L33 9Z"/><path stroke="#d79d47" stroke-width="6" d="M11 26L31 44M19 36L8 48"/>',
  talk:'<path fill="#ffdd95" d="M10 8H46Q52 8 52 16V33Q52 40 45 40H29L14 50L16 40H10Q4 40 4 33V16Q4 8 10 8Z"/><path stroke="#61402f" stroke-width="4" d="M15 19H41M15 28H33"/>',
  path:'<path fill="#ce8746" d="M23 5H30V51H23Z"/><path fill="#f3c179" d="M5 10H38L51 19L38 28H5Z"/><path stroke="#764321" d="M13 19H39"/>',
  gem:'<path fill="#70e6d5" d="M29 3L46 22L27 53L9 23Z"/><path fill="#4d8abf" d="M29 3L27 53L46 22Z"/><path fill="#d1ffff" d="M10 23L29 3L22 25Z"/>'
 };
 const types=[[/tangle|roots?\b/i,'root'],[/dressing|dispensary|bandage/i,'dressing'],[/crate|coffer|chest/i,'crate'],[/\bkey|unlock/i,'key'],[/slay|defeat|fight|clear the|destroy|raider|attack/i,'fight'],[/speak|talk|ask |return to|tell /i,'talk'],[/shard|crystal|gem/i,'gem']];
 function icon(text){
  const id=types.find(([r])=>r.test(text))?.[1]||'path';
  return '<svg class="quest-illustration" data-item="'+id+'" viewBox="0 0 56 56" aria-hidden="true" stroke="#352532" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'+icons[id]+'</svg>'
 }
 function supplies(g){
  const q=g.storyState;
  if(!g.briarDistrict||q?.quests?.['briar.supplies']!=='active'||q.flags['mara.healing'])return '';
  const n=Math.min(3,q.items.tangle_root||0),m=Math.min(1,q.items.dressings||0);
  return '<div class="quest-supplies">'+[['Tangle roots',n,3],['Dressings',m,1]].map(([label,num,total])=>'<span class="'+(total===num?'gathered':'')+'">'+icon(label)+label+' <b>'+num+'/'+total+'</b></span>').join('')+'</div>'
 }
 function supplyStep(g){return (g.storyState.items.tangle_root||0)<3?'Gather tangle roots in the west garden':!g.storyState.items.dressings?'Find dressings in the dispensary to the east':'Bring both supplies to Mara'}
 function track(el,g){
  const list=[...el.querySelectorAll(':scope > .qrow:not(.qdone)')],extra=el.querySelectorAll('.qoptional .qrow:not(.qdone)').length;
  const row=list[0]||el.querySelector('.qoptional .qrow:not(.qdone)')||el.querySelector('.qrow');
  if(!row)return;
  const tx=row.querySelector('.qtx'),items=supplies(g);
  if(!tx)return;
  if(items){
   tx.textContent=supplyStep(g);
   row.querySelector('.qtick')?.remove();row.insertAdjacentHTML('afterend',items)
  }else{
   const badge=row.querySelector('.qtick');
   if(badge&&!badge.querySelector('img')&&!row.classList.contains('qdone'))badge.innerHTML=icon(tx.textContent)
  }
  row.classList.add('current-task');
  if(!g.trial&&!g.endless&&!g.bossRush&&!g.side&&!g.frontier){
   for(const r of list.slice(1))r.hidden=true;
   const more=list.length+extra-1;
   if(list.length)el.querySelector('.qoptional')?.setAttribute('hidden','');
   if(more>0)el.querySelector('.quest-journal b').textContent='Journal · '+more+' more'
  }
 }
 function action(it){
  const title=String(it.label||it.button||'Interact').trim();
  if(it.anchorNpc?.name&&/^Talk to |^Speak to /i.test(title))return 'Talk to '+it.anchorNpc.name;
  if(it.button==='TRAVEL')return 'Enter '+title.split(' · ').pop().replace(/^(Travel to|Enter) /i,'');
  if(/grain crate/i.test(title))return /^Release/.test(title)?'Set down crate':/Return|Reset/i.test(title)?'Reset crate':'Lift grain crate';
  if(/Waystone ·/.test(title))return 'Use Waystone';
  const words=title.split(/ · | — |, then /)[0].replace(/^(?:Press |Hold )?\[?E\]? (?:to )?/,'');
  return words||title
 }
 const history=new WeakMap();
 function marker(c,g,o,s,caption,dpr){
  const last=history.get(g),now=performance.now(),dt=last?(now-last.time)/1000:1;
  const key=[g.zone,g.area,o.id||o.key||caption].join('/');
  const dist=Math.hypot(o.x-g.p.x,o.z-g.p.z);
  const same=last&&last.key===key&&dt<.29;
  const alpha=same?1-Math.exp(-Math.max(.001,dt)*12):1;
  const turn=same?Math.atan2(Math.sin(s.angle-last.angle),Math.cos(s.angle-last.angle)):0;
  const snap=!same||Math.hypot(s.x-last.x,s.y-last.y)>Math.min(c.canvas.width,c.canvas.height)*.53;
  const x=snap?s.x:last.x+(s.x-last.x)*alpha,y=snap?s.y:last.y+(s.y-last.y)*alpha;
  const angle=snap?s.angle:last.angle+turn*alpha;
  const age=same&&!snap?last.age+dt:0;history.set(g,{key,x,y,angle,time:now,age});
  if(dist<48&&Math.abs((o.y||0)-g.p.y)<50&&g.interact)return;
  c.save();c.translate(x,y);c.scale(dpr,dpr);c.globalAlpha=Math.min(1,.32+age*5);
  c.save();c.rotate(angle);c.lineJoin='round';c.shadowColor='#130e18';c.shadowBlur=5;c.fillStyle='#ffe68b';c.strokeStyle='#3f280f';c.lineWidth=3.2;
  c.beginPath();c.moveTo(17,0);c.lineTo(-12,14);c.lineTo(-6,0);c.lineTo(-12,-14);c.closePath();c.stroke();c.fill();c.restore();
  let text=String(caption).split(/ · | — |, then /)[0];
  if(text.length>32||/main objective|^objective$/i.test(text))text='';
  const height=(o.y??o.y0??0)-g.p.y;
  if(Math.abs(height)>70)text+=(text?' · ':'')+(height>0?'Above':'Below');
  if(text&&innerWidth>640){
   c.font='700 15px system-ui';c.textAlign='center';c.textBaseline='middle';
   const w=c.measureText(text).width+24;
   const dx=Math.max(8+w/2-x/dpr,Math.min(0,innerWidth-x/dpr-8-w/2)),dy=y/dpr<125?36:-36;
   c.fillStyle='#101b29ee';c.beginPath();c.roundRect(dx-w/2,dy-14,w,28,9);c.fill();
   c.fillStyle='#ffe59b';c.fillText(text,dx,dy)
  }
  c.restore()
 }
 return {action,icon,track,supplies,supplyStep,marker}
})();
