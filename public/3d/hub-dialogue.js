/* Service conversations share exact stable line IDs with the private Voice Studio. */
(function(){
 'use strict';
 let book=null,active=null,generation=0,audio=null,utterance=null,timer=0,frame=0,voiceTimer=0,speaking=false,voiceGeneration=0;
 let loading=null;
 async function loadBook(){
  if(book)return book;if(loading)return loading;
  loading=(async()=>{for(let attempt=0;attempt<3;attempt++){try{
   const r=await fetch('./story/hub-dialogue.json?v=2303');if(!r.ok)throw Error('Dialogue unavailable');
   const b=await r.json();if(!b?.npcs||!b?.nodes)throw Error('Invalid dialogue');book=await BFVoiceContent.apply(b);return book;
  }catch(_){if(attempt<2)await new Promise(resolve=>setTimeout(resolve,200*(attempt+1)));}}return null;})();
  try{return await loading;}finally{loading=null;}
 }
 const ready=loadBook();
 const el=id=>document.getElementById(id),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function state(a,id){const all=a.meta.hubDialogue||(a.meta.hubDialogue={});return all[id]||(all[id]={introduced:false,newsSeen:false,cursor:null})}
 function news(n,a){const d=book?.npcs[n.id];if(!d)return null;const latest=(d.newsStages||[]).filter(q=>a.meta.zoneDone?.[q.zone]).at(-1);if(latest)return state(a,n.id).newsSeenId===latest.id?null:latest.id;return Object.values(a.meta.zoneDone||{}).filter(Boolean).length>=d.newsAfterCompletedRegions&&!state(a,n.id).newsSeen?d.news:null}
 function hasNews(n,a){return !!news(n,a)}
 // Reuse a gesture-unlocked media element; delayed fetches must not lose voice permission.
 let voiceMedia=null,voiceUnlocked=false,voicePriming=false,playingSource='';
 const warmVoices=new Map(),warmFailures=new Map();
 const silentVoice='data:audio/wav;base64,UklGRmQBAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YUABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA==';
 function mediaPlayer(src){if(src&&warmVoices.has(src)){const clip=warmVoices.get(src);warmVoices.delete(src);return clip;}return voiceMedia||(voiceMedia=new Audio());}
 function warmLine(node,settings){
  if(typeof innerWidth!=='number'||innerWidth<900||settings?.soundOn===false||settings?.dialogueVoice===false||settings?.dialogueVol===0)return;
  const src=node?.recordedAudio;if(!src||src===playingSource||warmVoices.has(src)||(warmFailures.get(src)||0)>performance.now())return;
  while(warmVoices.size>=8){const [key,old]=warmVoices.entries().next().value;warmVoices.delete(key);old.onerror=null;old.pause();old.removeAttribute('src');old.load();}
  const clip=new Audio();clip.preload='auto';clip.volume=0;warmVoices.set(src,clip);clip.onerror=()=>{if(warmVoices.get(src)===clip){warmVoices.delete(src);warmFailures.set(src,performance.now()+60000);if(warmFailures.size>32)warmFailures.delete(warmFailures.keys().next().value);}};clip.src=src;clip.load();
 }
 function warm(n,source=book,story=null,settings={},greeting=null){
  if(greeting?.node){warmLine(greeting.node,settings);return;}
  source=source||book;const def=source?.npcs?.[n.id];if(!def)return;const node=source.nodes[story?.cursors?.[n.id]?.node]||source.nodes[def.start];warmLine(node,settings);for(const c of (node?.choices||[]).slice(0,2))warmLine(source.nodes[c.next],settings);
 }
 function primeVoice(event){
  if(!event.isTrusted||voiceUnlocked||voicePriming||active||audio)return;
  const clip=mediaPlayer();voicePriming=true;clip.volume=0;clip.src=silentVoice;
  try{Promise.resolve(clip.play()).then(()=>{voiceUnlocked=true;if(!audio&&clip.src===silentVoice){clip.pause();clip.removeAttribute('src');clip.load();}}).catch(()=>{}).finally(()=>{voicePriming=false;});}catch(_){voicePriming=false;}
 }
 document.addEventListener('pointerdown',primeVoice,true);document.addEventListener('keydown',primeVoice,true);
 function cancelVoice(){playingSource='';voiceGeneration++;clearTimeout(voiceTimer);speaking=false;window.BFPerformance?.stop();if(audio){const old=audio;audio=null;old.onplaying=old.onpause=old.onwaiting=old.onended=old.onerror=null;old.pause();old.removeAttribute('src');old.load();}if(utterance){utterance.onstart=utterance.onend=utterance.onerror=utterance.onboundary=null;speechSynthesis.cancel();utterance=null;}}
 function stopVoice(){generation++;clearTimeout(timer);cancelAnimationFrame(frame);cancelVoice();}
 function voiceVolume(meta){const value=meta.dialogueVol==null?.85:Number(meta.dialogueVol);return Number.isFinite(value)?Math.max(0,Math.min(1,value)):.85;}
 function voiceControls(){return '<div class="hub-voice-controls"><button id="hubVoiceReplay" type="button" aria-label="Replay this NPC voice">▶ Replay voice</button><span id="hubVoiceStatus" role="status" aria-live="polite"></span></div>';}
 function wireVoice(id,node,autoplay=true){const button=el('hubVoiceReplay');if(!button)return;button.setAttribute?.('aria-label','Replay voice');button.title='Replay voice';button.onclick=()=>playVoice(id,node);if(autoplay)playVoice(id,node);else el('hubVoiceStatus').textContent=speaking?'Playing voice':'Replay this line';}
 const voiceAllowed=meta=>meta.soundOn!==false&&(/[?&]npcVoices=1(?:&|$)/.test(location.search)||!/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname||''))&&!/[?&]mute=1\b/.test(location.search);
 // Only a fresh spoken choice starts a hero turn. The saved cursor is a
 // transcript, never a request to play the old answer on reopen or resync.
 const greetings={
  quartermaster:"Can I trade some gear?",anvil:"Can you make my gear stronger?",
  keeper:"Could I try a different look?",drillmaster:"What can I learn here?",
  beastkeeper:"Is there a little one who needs a home?"
 };
 function replyText(choice){
  if(!choice||choice.end||choice.id?.startsWith('__')||choice.category==='topics')return '';
  const words=choice.text?.trim();
  return words&&/[.?!…]["’”']?$/.test(words)?words:'';
 }
 function heroTurn(words,id,node){
  const owner=active,meta=owner.a.meta;
  const transcript=el('hubHeroReply');
  if(!transcript||!words){wireVoice(id,node);return;}
  transcript.hidden=false;transcript.textContent=words;
  const answer=()=>wireVoice(id,node);
  if(meta.dialogueTTS===false||meta.soundOn===false||!voiceVolume(meta)||!voiceAllowed(meta)||
     !window.speechSynthesis||!window.BFDialogueSpeech){answer();return;}
  const seq=voiceGeneration;
  owner.heroVoice=true;
  let finished=false;
  const current=()=>!finished&&seq===voiceGeneration&&owner===active;
  const finish=()=>{
   if(!current())return;
   finished=true;clearTimeout(voiceTimer);
   owner.heroVoice=false;owner.routeAt=performance.now();
   transcript.classList.remove('hero-speaking');
   answer();
  };
  // Reply timing never gates the buttons or host progress. Slow speech
  // engines, rejected speech, leaving and fast selection all cancel cleanly.
  const button=el('hubVoiceReplay');
  const status=el('hubVoiceStatus');
  if(button){button.setAttribute?.('aria-label','Skip your line');button.title='Skip your line';button.textContent='Skip your line';button.onclick=()=>{if(current())finish();else answer()};}
  if(status)status.textContent='Your reply';
  const gender=meta.gender==='female'?'female':'male';
  const speaker='hero_'+gender;
  voiceTimer=setTimeout(finish,1500);
  BFDialogueSpeech.prepare(words,speaker,{gender},voiceVolume(meta)).then(u=>{
   if(!current())return;
   if(!u){finish();return;}
   utterance=u;
   u.onend=u.onerror=finish;
   u.onstart=()=>{
    if(!current())return;
    clearTimeout(voiceTimer);
    transcript.classList.add('hero-speaking');
    voiceTimer=setTimeout(finish,Math.max(5500,words.length*120+1500));
   };
   speechSynthesis.speak(u);
  }).catch(finish);
 }
 function playVoice(id,node){
  cancelVoice();window.BFPerformance?.warm();const token=voiceGeneration,owner=active,{a}=owner,still=()=>token===voiceGeneration&&active===owner;
  const status=text=>{if(still()&&el('hubVoiceStatus'))el('hubVoiceStatus').textContent=text;};
  const button=text=>{if(still()&&el('hubVoiceReplay'))el('hubVoiceReplay').textContent=text;};
  const allowed=voiceAllowed(a.meta);
  if(!allowed){status('Voices muted');button('▶ Play voice');return;}
  if(!voiceVolume(a.meta)){status('NPC voice volume is zero in Settings');button('▶ Play voice');return;}
  let ttsStarted=false;
  async function tts(){
   if(ttsStarted||!still())return;ttsStarted=true;
   if(a.meta.dialogueTTS===false){status(a.meta.dialogueVoice===false?'NPC voices are off in Settings':'Recording unavailable · text remains available');button('▶ Retry voice');return;}
   try{
    const u=await BFDialogueSpeech.prepare(node.text,node.voice?.speaker||owner.n.id,node.voice||{},voiceVolume(a.meta));if(!still())return;
    if(!u){status('Device speech unavailable · text remains available');button('▶ Retry voice');return;}
    utterance=u;status(a.meta.dialogueVoice===false?'Device voice · recordings off in Settings':'Device voice fallback');
    const done=()=>{if(still()){clearTimeout(voiceTimer);speaking=false;window.BFPerformance?.stop();button('▶ Replay voice');}};
    u.onstart=()=>{if(still()){speaking=true;window.BFPerformance?.start(owner.n.id,id,node);}};u.onboundary=e=>{if(still())window.BFPerformance?.boundary(e.charIndex);};u.onend=done;u.onerror=()=>{if(still()){status('Voice could not play · press Retry');done();button('▶ Retry voice');}};
    voiceTimer=setTimeout(()=>{if(still()){speechSynthesis.cancel();done();}},Math.max(12000,Math.min(180000,node.text.length*130+5000)));
    speechSynthesis.speak(u);
   }catch(_){if(still()){speaking=false;window.BFPerformance?.stop();status('Voice unavailable · text remains available');button('▶ Retry voice');}}
  }
  async function start(){
   if(a.meta.dialogueVoice===false){tts();return;}
   if(!node.recordedAudio){status('Loading voice…');try{await BFVoiceContent.apply({nodes:{[id]:node}});}catch(_){}if(!still())return;}
   if(!node.recordedAudio){tts();return;}
   const clip=audio=mediaPlayer(node.recordedAudio);playingSource=node.recordedAudio;if(clip.getAttribute?.('src')!==node.recordedAudio)clip.src=node.recordedAudio;clip.volume=voiceVolume(a.meta);status('Loading recorded voice…');
   const detach=()=>{clip.onplaying=clip.onpause=clip.onwaiting=clip.onended=clip.onerror=null;clip.pause();clip.removeAttribute('src');clip.load();if(audio===clip)audio=null;};
   const failed=error=>{if(!still()||audio!==clip)return;clearTimeout(voiceTimer);speaking=false;window.BFPerformance?.stop();detach();if(error?.name==='NotAllowedError'){status('Press Play voice to hear this line');button('▶ Play voice');}else tts();};
   clip.onplaying=()=>{if(still()){voiceUnlocked=true;clearTimeout(voiceTimer);speaking=true;window.BFPerformance?.start(owner.n.id,id,node,clip);status('Recorded voice');button('▶ Replay voice');}};
   clip.onpause=()=>{if(still()){speaking=false;window.BFPerformance?.stop();}};clip.onwaiting=()=>{if(still()){speaking=false;window.BFPerformance?.stop();status('Loading recorded voice…');}};
   clip.onended=()=>{if(still()){clearTimeout(voiceTimer);speaking=false;window.BFPerformance?.stop();status('Recorded voice · finished');button('▶ Replay voice');}};
   clip.onerror=()=>failed(clip.error);
   voiceTimer=setTimeout(()=>failed(new Error('Voice load timed out')),8000);
   try{const playing=clip.play();playing?.catch(failed);}catch(error){failed(error);}
  }
  start();
 }
 function close(service=false,remote=false){if(!active)return;if(active.external&&!remote){active.a.requestClose();return;}releaseDrag();generation++;stopVoice();const {n,a,afterClose}=active;active=null;el('hubDialogue')?.remove();document.body.classList.remove('npc-conversation');a.leave(service);if(service){if(a.openService)a.openService();else n.open()}else afterClose?.()}
 function commit(){active.a.save()}
 function serviceButton(id,n){const icon={quartermaster:'🛒',anvil:'⚒️',keeper:'🎨',drillmaster:'⚔️',beastkeeper:'🐾'}[n.id]||'✦';return `<button id="${id}" class="hub-service-primary"><span class="hub-service-icon" aria-hidden="true">${icon}</span><span>${esc(book?.npcs[n.id]?.service||n.role||'Open services')}</span><span class="hub-service-arrow" aria-hidden="true">›</span></button>`}
 const questBadge='<span class="hub-quest-badge" aria-hidden="true">!</span>';
 function questProgress(choice){return choice.turnIn===true||(choice.effects||[]).some(e=>e.type==='reward'&&['return_accept','return_finish'].includes(e.kind));}
 function markQuestButton(btn,text){btn.classList.add('hub-quest-choice');btn.setAttribute('aria-label','Quest: '+text);btn.innerHTML=questBadge+'<span>'+esc(text)+'</span>';}
 const categories={main:{label:'Main action',icon:'!'},side:{label:'Side quests',icon:'◇'},lore:{label:'Lore & questions',icon:'▤'}};
 function choiceGroups(container,entries){
  for(const category of ['main','side','lore']){
   const rows=entries.filter(row=>!row.choice.end&&(row.choice.category|| (row.choice.optional?'lore':'main'))===category);if(!rows.length)continue;
   const group=document.createElement('section');group.className='dialogue-group dialogue-group-'+category;group.setAttribute('aria-label',category==='main'&&active.external?'Main quest':categories[category].label);
   const heading=document.createElement('h3');heading.textContent=categories[category].icon+' '+(category==='main'&&active.external?'Main quest':categories[category].label);group.append(heading);
   for(const {choice,button} of rows){button.dataset.dialogueCategory=category;const badge=document.createElement('span');badge.className='dialogue-choice-icon';badge.setAttribute('aria-hidden','true');badge.textContent=categories[category].icon;if(!button.querySelector('.hub-quest-badge'))button.prepend(badge);group.append(button);}container.append(group);
  }
  for(const row of entries.filter(row=>row.choice.end||row.choice.category==='topics'))container.append(row.button);
 }
 function questSection(n,a){
  const rows=a.returnEntries?.(n)||[],current=a.returnInfo?.(n);
  const quests=rows.length?rows.map(q=>q.status!=='locked'?`<button id="hubReturnQuest" data-quest-status="${esc(q.status)}">${esc(q.label)}</button>`:`<p class="hub-quest-status" data-quest-status="${esc(q.status)}"><b>${esc(q.title)}</b><span>${q.status==='done'?'✓ Completed':esc(q.label)}</span></p>`).join(''):current?'<button id="hubReturnQuest"></button>':'<p class="hub-quest-status">No quests from this character right now.</p>';
  return '<section class="dialogue-group dialogue-group-side" aria-label="Quests"><h3>◇ Quests</h3>'+quests+'</section>';
 }
 function greetingLine(n,a){const def=book?.npcs[n.id];return def&&book.nodes[def.start]?{id:def.start,node:book.nodes[def.start]}:a.greeting||null;}
 const enterLabel={beastkeeper:'Pet shop',anvil:'Forge',quartermaster:'Shop',drillmaster:'Class trainer',keeper:'Wardrobe'};
 function greet(){
  if(!active)return;const {n,a}=active,service=enterLabel[n.id],hello=greetingLine(n,a)||(service&&{node:{text:'Welcome. How can I help?'}});if(!hello){landing();return;}
  stopVoice();const token=++generation;active.greeting=true;active.lineId=hello.id;active.voiceText=hello.node.text;active.greeted=true;
  shell(`<p class="hub-dialogue-welcome">${esc(book?.npcs[n.id]?.role||n.role||'')}</p><div class="hub-greeting-first"><p class="hub-dialogue-label">${a.recognition?esc(a.recognition):'A MOMENT WITH '+esc(n.name)}</p><p id="hubHeroReply" hidden></p><p id="hubLine" class="hub-dialogue-line">${esc(hello.node.text)}</p>${voiceControls()}</div><button id="hubGreetingContinue" class="hub-greeting-continue" disabled>${service||'Continue'}${service&&a.returnInfo?.(n)?' &amp; quests':''} <kbd>${esc(window.__BF3?.controlHint?.('interact')||'E')}</kbd><span aria-hidden="true">›</span></button>`);
  const button=el('hubGreetingContinue');button.onclick=()=>{if(!active||token!==generation||button.disabled)return;state(a,n.id).introduced=true;commit();if(service){close(true);return}landing(true);};
  el('hubDialogue').dataset.dialogueArming='true';timer=setTimeout(()=>{if(!active||token!==generation)return;button.disabled=false;delete el('hubDialogue').dataset.dialogueArming;button.focus({preventScroll:true});},250);
  if(service)el('hubDialogue').classList.add('singleGreeting');
  if(hello.id)heroTurn(greetings[n.id],hello.id,hello.node);
 }
 function landing(keepVoice=false){
  if(!active)return;if(keepVoice){generation++;clearTimeout(timer);cancelAnimationFrame(frame);}else stopVoice();active.greeting=false;active.lineId=null;const {n,a}=active,s=state(a,n.id),def=book?.npcs[n.id]||{role:n.role||'Requests'};s.cursor=null;commit();const hello=greetingLine(n,a),greeting=hello?.node;
  shell(`<p class="hub-dialogue-welcome">${esc(def.role)}</p>${greeting?'<p class="hub-greeting">'+esc(greeting.text)+'</p>'+voiceControls():''}<div class="hub-dialogue-options" id="hubLanding">${!n.questOnly?'<section class="dialogue-group dialogue-group-main" aria-label="Shop and services"><h3>Shop & services</h3>'+serviceButton('hubService',n)+'</section>':''}${questSection(n,a)}${book?.npcs[n.id]?'<section class="dialogue-group dialogue-group-lore" aria-label="Lore and questions"><h3>▤ Lore & questions</h3>':''}${hasNews(n,a)?'<button id="hubNews">What has changed?</button>':''}${book?.npcs[n.id]?'<button id="hubHelp">How does this work?</button><button id="hubAbout">About you</button></section>':''}</div>`);
  if(el('hubReturnQuest')){const info=a.returnInfo(n)||a.returnEntries?.(n).find(q=>q.status==='done'),btn=el('hubReturnQuest');if(info){btn.textContent=(info.status==='done'?'✓ ':'◇ ')+info.label;if(info.fresh)markQuestButton(btn,info.label);btn.onclick=()=>a.returnQuest(n);}else btn.disabled=true;}
  if(greeting){wireVoice(hello.id,greeting,!active.greeted);active.greeted=true;}
  if(el('hubService'))el('hubService').onclick=()=>close(true);if(el('hubAbout'))el('hubAbout').onclick=()=>line(def.about,'Tell me about yourself.','about');if(el('hubHelp'))el('hubHelp').onclick=()=>line('hub.'+n.id+'.guide','Remind me how this works.','help');if(el('hubNews'))el('hubNews').onclick=()=>line(news(n,a),'What has changed?','news');
 }
 function returnToMenu(){if(!active)return;if(active.external){const menu=active.a.hubMenu;if(!menu)return;active.afterClose=menu;close();}else landing();}
 function navigationItems(root){return [...root.querySelectorAll('button:not(:disabled):not([hidden]),summary')].filter(b=>b.getClientRects().length&&!b.closest('[inert]'));}
 function selectFirst(root){const items=navigationItems(root);const first=root.querySelector('#hubGreetingContinue:not(:disabled)')||root.querySelector('#hubChoices [data-dialogue-category="main"]:not(:disabled)')||root.querySelector('#hubChoices [data-dialogue-end="true"]:not(:disabled)')||root.querySelector('#hubChoices button:not(:disabled):not([hidden])')||root.querySelector('.quest-facts-actions button:not(:disabled)')||root.querySelector('#hubService');(first?.getClientRects().length?first:items.find(b=>!b.hasAttribute('data-menu-close')))?.focus({preventScroll:true});}
 document.addEventListener('focusin',e=>{const root=e.target.closest?.('#hubDialogue,[data-dialogue-menu]');if(!root)return;root.querySelectorAll('.dialogue-selected').forEach(b=>b.classList.remove('dialogue-selected'));if(e.target.matches('button,summary'))e.target.classList.add('dialogue-selected');});
 // Capture the backdrop, never the panel. The section persists when a reply
 // replaces its contents, so crossing a button cannot accidentally select it.
 function releaseDrag(event){
  const drag=active?.drag;
  if(!drag||(event?.pointerId!=null&&event.pointerId!==drag.id))return;
  delete active.drag;
  drag.root.classList.remove('dialogue-dragging');
  if(drag.root.hasPointerCapture(drag.id))drag.root.releasePointerCapture(drag.id);
  window.removeEventListener('blur',releaseDrag);
 }
 function bindOrbit(root){
  root.onpointerdown=e=>{
   if(e.target!==root||e.button!==0||!e.isPrimary||!active||active.drag)return;
   e.preventDefault();
   root.setPointerCapture(e.pointerId);
   active.drag={root,id:e.pointerId,x:e.clientX,y:e.clientY};
   root.classList.add('dialogue-dragging');
   window.addEventListener('blur',releaseDrag);
  };
  root.onpointermove=e=>{
   const drag=active?.drag;
   if(!drag||e.pointerId!==drag.id)return;
   if(!(e.buttons&1)){releaseDrag(e);return;}
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
   if(!drag.moved&&dx*dx+dy*dy<9)return;
   if(!active.orbit){
    const view=active.view;
    if(!view)return;
    const {eye,aim}=view,x=eye.x-aim[0],y=eye.y-aim[1],z=eye.z-aim[2];
    active.orbit={yaw:Math.atan2(x,z),pitch:Math.atan2(y,Math.hypot(x,z)),
     radius:Math.max(12,Math.hypot(x,y,z)),aim:aim.slice(),start:performance.now()};
   }
   const orbit=active.orbit;
   orbit.yaw-=dx*.006;
   orbit.pitch=Math.max(-.28,Math.min(1.08,orbit.pitch+dy*.0045));
   drag.x=e.clientX;drag.y=e.clientY;drag.moved=true;
  };
  root.onpointerup=root.onpointercancel=root.onlostpointercapture=releaseDrag;
 }
 // Called after the dialogue director has posed the actors. Pick up the
 // actual shot on the first drag, then follow the speaker across replies.
 // Secondary errands stay one click away. The same buttons and callbacks
 // handle acceptance and turn-in, including guest and spectator restrictions.
 function sidePage(panels){
  if(!panels?.length||!window.BFQuestPanels)return '';
  const job=panels[0],hunt=/hunt/i.test(job.kind);
  const name=panels.length>1?'Quests':hunt?'Hunt':'Quest';
  const label=panels.some(q=>q.status==='ready')?'Turn in '+name.toLowerCase()
   :panels.length===1&&job.status==='active'?name+' progress':name;
  return '<details id="hubQuestPage"><summary><span>'+label+'</span><span>Back to conversation</span></summary>'+BFQuestPanels.render(panels)+'</details>';
 }
 // The desk is across a drop. Keep the walk back toward the lift in
 // view before settling on the orders. Never aim through the closed gate.
 function showRecords(g,s,eye,aim){
  const f=g.storyState?.flags;
  if(s.lineId!=='lc.ward.rules'||f?.['lc.orders']||f?.['lc.gate.fight']||f?.['lc.entry'])return false;
  const t=(performance.now()-(s.routeAt||s.started))/1000;
  if(t<.86)return false;
  const desk=g.storyObjects.find(o=>o.key==='lc.orders');
  if(!desk)return false;
  const d=Math.max(0,Math.min(1,(t-1.42)/3.18)),u=d*d*(3-2*d);
  eye.x=desk.x+383-328*u;eye.z=desk.z+634-353*u;eye.y=desk.y+671-482*u;
  aim[0]=desk.x+453-412*u;aim[1]=desk.y+43;aim[2]=desk.z+155-144*u;
  s.roadEye={x:eye.x,z:eye.z};return true;
 }
 // Show Ruth’s landmarks in the order she names them. Cut across
 // the spine instead of sending the camera through it.
 function showYard(g,s,eye,aim){
  const f=g.storyState?.flags,c=g.canyon;
  if(!f||!c?.cages)return false;
  const t=(performance.now()-(s.routeAt||s.started))/1000;
  if(t<.78)return false;
  let id,at=.78;
  if(s.lineId==='lc.ruth.extra'&&!f['lc.extra'])id='extra';
  else if(s.lineId==='lc.ruth.plan'){
   if(f['lc.escape'])return false;
   if(f['lc.alarm.called']&&!f['lc.alarm'])id='cable';
   else if(f['lc.north']&&f['lc.south'])id='gate';
   else if(f['lc.north.open']&&!f['lc.north'])id='escort';
   else if(!f['lc.alarm']&&t<3.5)id='cable';
   else{
    at=f['lc.alarm'] ? .78 : 3.5;
    if(!f['lc.south']&&(f['lc.north']||t<at+2.1))id='south';
    else{id='north';if(!f['lc.south'])at+=2.1;}
   }
  }else return false;
  const v=Math.max(0,Math.min(1,(t-at)/2.6)),u=v*v*(3-2*v);
  const post=(p,dx,h,dz,ax,ay,az)=>{
   if(!p)return false;
   eye.x=p.x+dx;eye.y=(p.y||0)+h;eye.z=p.z+dz;
   aim[0]=p.x+ax;aim[1]=(p.y||0)+ay;aim[2]=p.z+az;
   s.roadEye={x:eye.x,z:eye.z};return true;
  };
  if(id==='gate')return post(g.storyObjects.find(o=>o.key==='lc.escape'),80-56*u,208-58*u,432-105*u,0,65,-35);
  if(id==='escort')return post(g.canyonPrisoners?.find(n=>n.group==='north'),150-60*u,262,460-120*u,90,36,0);
  if(id==='cable')return post(g.storyObjects.find(o=>o.key==='lc.alarm'),910-467*u,395-127*u,786-215*u,620-440*u,-36+80*u,20);
  if(id==='south')return post(c.cages.south,105-74*u,188-71*u,348-38*u,6,57,4);
  return post(c.cages[id],153-94*u,261-109*u,506-126*u,15,54,4);
 }
 // Grant only shows the route relevant to the live gate. Stay on the
 // approach side of each wall. A manual camera move cancels the shot.
 function showKeep(g,s,eye,aim){
  const f=g.storyState?.flags,part=s.lineId;
  if(!f)return false;
  const t=(performance.now()-(s.routeAt||s.started))/1000;
  if(t<.72)return false;
  const at=(id,offset,span,from,to)=>{
   const p=g.storyObjects.find(o=>o.key===id);
   if(!p)return false;
   const v=Math.min(1,Math.max(0,(t-offset)/span)),u=v*v*(3-2*v);
   const a=from.map((x,i)=>x+(to[i]-x)*u);
   eye.x=p.x+a[0];eye.y=p.y+a[1];eye.z=p.z+a[2];
   aim[0]=p.x+a[3];aim[1]=p.y+a[4];aim[2]=p.z+a[5];
   s.roadEye={x:eye.x,z:eye.z};return true;
  };
  if(g.prison&&g.area===1){
   if(part==='kd.walter.marks'&&!f['kd.free']){
    if(f['kd.hidden'])return at('kd.free',.72,3.2,[-106,148,211,33,47,8],[-39,121,164,35,48,1]);
    if(!f['event.kd.marks']&&t<2.7)return at('kd.marks',.72,1.98,[35,96,148,4,36,4],[39,74,120,3,37,1]);
    return at('kd.hidden',f['event.kd.marks']?.72:2.7,2.8,[31,128,228,-24,83,-62],[14,101,131,-39,79,-59]);
   }
   if(part==='kd.walter.lift'&&!f['kd.lift.open'])
    return at('kd.lift.winch',.72,3.9,[-63,223,342,-50,45,0],[-20,154,274,-47,47,0]);
   if(part==='kd.walter.safe'&&f['kd.shelter']&&g.sortie?.shelter>=3.72){
    const d=f['kd.chapel']?1:-1;
    return at(d>0?'kd.chapel':'kd.larder',.72,3.7,[-d*262,236,-83,d*12,38,-172],[-d*217,175,-112,d*10,36,-175]);
   }
   if((part==='kd.sly.quiet'||part==='kd.sly.open')&&f['kd.free']&&!f['kd.returned'])
    return at('kd.return',.72,3.1,[81,108,150,7,18,1],[48,70,96,3,17,0]);
   return false;
  }
  if(part==='rk.felix.high'&&!f['rk.workshop']){
   return at('rk.timing',.72,3.8,[676,421,1114,1031,56,730],[750,358,1046,1021,78,703]);
  }
  if(part==='rk.felix.plan'&&!f['rk.tools']){
   if(f['rk.workshop'])return at('rk.tools',.72,2.8,[-74,171,198,56,47,4],[-50,131,153,49,47,0]);
   if(t<2.84)return at('rk.timing',.72,2.12,[-650,116,1055,-58,69,1090],[-454,92,1078,60,65,1023]);
   return at('rk.timing',2.84,2.46,[34,165,310,67,62,4],[-8,124,214,43,65,0]);
  }
  if(f['rk.breach.start']||!f['rk.help'])return false;
  if(part==='rk.grant.west'&&!f['rk.arrow']&&!f['rk.gate']){
   if(t<2.65)return at('rk.ram',.72,1.8,[-225,172,279,85,53,-119],[-136,131,187,67,60,-91]);
   return at('rk.inside',2.65,3.4,[-287,128,732,-247,-167,224],[-171,161,343,26,23,0]);
  }
  if(part!=='rk.grant.plan')return false;
  if(f['rk.gate']){
   if(t<2.68)return at('rk.breach',.72,1.96,[-348,188,274,154,56,-35],[-219,288,332,187,44,-195]);
   return at('rk.breach',2.68,2.6,[420,221,86,631,110,449],[514,178,180,645,117,480]);
  }
  if(f['rk.arrow'])return at('rk.gate',.72,2.8,[-143,231,462,70,82,-90],[-97,108,284,61,66,-62]);
  if(f['rk.ram'])return at('rk.ram',.72,2.7,[-153,155,370,75,40,-68],[-85,100,232,65,35,-90]);
  // Look up the treads, then reverse from the parapet to see the string.
  if(t<2.86)return at('rk.arrow',.72,2.14,[-153,281,862,141,-37,404],[-61,330,719,163,-23,352]);
  return at('rk.arrow',2.86,2.47,[118,316,-329,-61,55,-42],[76,204,-191,-37,51,-14]);
 }
 function showTrail(g,s,eye,aim){
  const f=g.storyState?.flags;
  if(f?.['hp.orders']||f?.['hp.bridge']||s.lineId!=='hp.caleb.trail')return false;
  const t=(performance.now()-(s.routeAt||s.started))/1000;
  if(t<.58)return false;
  const cart=g.storyObjects.find(o=>o.key==='hp.orders');
  if(!cart)return false;
  const road=t<2.97,d=Math.min(1,(t-(road ? .58 : 2.97))/2.4);
  const u=d*d*(3-2*d);
  if(road){
   eye.x=-1930-119*u;eye.y=163-47*u;eye.z=836-87*u;
   aim[0]=-2915;aim[1]=177;aim[2]=-46;
  }else{
   eye.x=cart.x+23-44*u;eye.y=138-28*u;eye.z=cart.z+396-54*u;
   aim[0]=cart.x-24;aim[1]=56;aim[2]=cart.z;
  }
  s.roadEye={x:eye.x,z:eye.z};return true;
 }
 // Cut across the shelter wall instead of flying through it. The player
 // can interrupt any insert by dragging, choosing a reply or leaving.
 function showFrostfell(g,s,eye,aim){
  const t=(performance.now()-(s.routeAt||s.started))/1000;
  if(t<.8||t>7)return false;
  const flags=g.storyState.flags;
  function shot(id,from,to,start=.8,length=3.5){
   const o=g.storyObjects.find(q=>q.key===id);
   if(!o)return false;
   const v=Math.min(1,Math.max(0,(t-start)/length)),u=v*v*(3-2*v);
   const a=from.map((x,i)=>x+(to[i]-x)*u);
   eye.x=o.x+a[0];eye.y=o.y+a[1];eye.z=o.z+a[2];
   aim[0]=o.x+a[3];aim[1]=o.y+a[4];aim[2]=o.z+a[5];
   s.roadEye={x:aim[0],y:o.y,z:aim[2]};
   return true;
  }
  // Ellis gives bearings in the room. Stay with him if the party has
  // already recovered the bag, or opened the water crossing.
  if(g.iceCaves&&window.__BF3?.MP?.active&&s.canChoose===false)return false;
  if(s.lineId==='ic.hugo.wait'&&!flags['ic.hugo.free']){
   if(!flags['ic.rope']){
    if(t<2.6)return shot('ic.hugo.rope',[126,332,-154,77,38,-437],[117,364,-256,28,36,-537],.8,1.8);
    return shot('ic.rope',[154,156,213,0,26,0],[56,92,156,0,16,0],2.6,2.6);
   }
   const ready=flags['ic.hugo.brace'];
   return shot(ready?'ic.hugo.rope':'ic.hugo.brace',[42,123,130,0,21,0],[18,83,107,0,20,0]);
  }
  if(s.lineId==='ic.hugo.remind'){
   if(flags['ic.channel.open'])return shot('ic.channel.plug',[230,204,323,-65,-117,-386],[77,136,183,-65,-117,-526]);
   if(t<2.66)return shot('ic.channel.clue',[99,363,166,-240,89,-250],[41,269,44,-220,107,-252],.8,1.86);
   return shot('ic.channel.plug',[208,140,194,-26,34,-80],[133,88,115,-27,39,-78],2.66,2.32);
  }
  if(s.lineId==='ic.ellis.wait'&&!flags['ic.notes']){
   if(t<2.63)return shot('ic.free',[-239,188,62,-557,4,-53],[-324,131,17,-625,3,-85],.8,1.83);
   return shot('ic.notes',[70,124,191,6,28,0],[34,89,127,0,32,-3],2.63,2.65);
  }
  if(s.lineId==='ic.ellis.water'&&!flags['ic.lock.open']){
   const level=g.storyState.items['ic.lock.level']||0;
   if(level>2||flags['ic.lock.frozen']&&level!==2)
    return shot('ic.lock.reset',[142,131,134,51,30,0],[127,84,85,37,30,0]);
   if(flags['ic.lock.frozen']||t>3.75)
    return shot('ic.lock.3',[67,195,324,10,16,44],[32,130,212,2,29,17],flags['ic.lock.frozen']?.8:3.75,2.5);
   if(level===2||t>2.33){
    // The freeze wheel rides on the float. Track that physical deck
    // during filling instead of aiming at the fixed interaction height.
    const y=(g.iceCaves.float.h??8)-180;
    return shot('ic.lock.2',[140,259+y,209,0,36+y,0],[107,219+y,157,0,42+y,1],level===2?.8:2.33,1.42);
   }
   return shot('ic.lock.1',[-74,135,168,0,25,-18],[-61,99,138,5,24,-13],.8,1.53);
  }
  if(s.lineId==='ff.nell.trail'&&t>=2.65)
   return shot('ff.trail',[170,437,-664,-280,65,-560],[152,322,-480,-209,87,-545],2.65,2.75);
  if(s.lineId==='ff.nell.trail')
   return shot('ff.trail',[47,134,239,42,36,-62],[30,114,155,35,50,-57]);
  if(s.lineId==='ff.nell.lift')
   return shot('ff.trail',[-760,353,-136,-1180,46,214],[-970,355,-72,-1360,27,270]);
  if(s.lineId==='ff.heath.prepare'&&!flags['ff.heater']){
   if(!flags['ff.part']&&t<3.05)
    return shot('ff.part',[-108,136,147,30,32,0],[-48,106,121,24,32,0],.8,2.25);
   return shot('ff.heater',[-36,106,44,63,33,-59],[29,99,38,57,34,-65],flags['ff.part']?.8:3.05);
  }
  if(flags['ff.heater']&&(s.lineId==='ff.heath.repaired'||s.lineId==='ff.heath.prepare'))
   return shot('ff.heater',[-144,117,-85,-115,38,-341],[-121,116,-165,-112,44,-402]);
  return false;
 }
 function frameRoute(eye,aim){
  const s=active,r=window.__BF3,g=r?.G;
  if(!s||s.heroVoice||s.routeStopped||!g||s.orbit||s.drag||s.a.meta.reduceMotion||
   document.body.classList.contains('ae-still')||el('hubQuestPage')?.open||
   el('hubHeroReply')?.classList.contains('hero-speaking'))return false;
  if(g.peaks&&g.area===0||g.iceCaves&&g.area===1)return showFrostfell(g,s,eye,aim);
  if((g.keep&&g.area===0)||(g.prison&&g.area===1))return showKeep(g,s,eye,aim);
  if(g.canyon)return showRecords(g,s,eye,aim)||showYard(g,s,eye,aim);
  if(g.cliffs)return showTrail(g,s,eye,aim);
  if(!g.blackWoods?.bend)return false;
  const first=s.lineId==='briar.lewis.routes'&&!g.storyState?.flags?.['woods.signal'];
  const last=s.lineId==='briar.lewis.banks'&&!g.storyState?.flags?.['event.woods.ferry'];
  if(!first&&!last)return false;
  const t=(performance.now()-(s.routeAt||s.started))/1000;
  if(t<.7)return false;
  const ease=u=>{const v=Math.min(1,Math.max(0,u));return v*v*(3-2*v)};
  const fade=first?1:ease((t-.72)/1.45);
  let sx,sy,sz,dest;
  if(first){
   // Cut between the approaches. A single sweep would pass through
   // the centre oak and hide both paths behind its canopy.
   const foot=g.blackWoods.climb?.[0],camp=g.blackWoods.paths?.[0]?.[10];
   const horn=g.storyObjects.find(o=>o.key==='woods.signal.cable');
   if(!foot||!camp||!horn)return false;
   if(t<2.8){
    const a=ease((t-.7)/2.1);
    sx=camp[0]+170-105*a;sy=350-60*a;sz=camp[1]+770-140*a;
    dest=[camp[0]+65,54,camp[1]-10];
   }else if(t<5.1){
    const a=ease((t-2.8)/2.3);
    sx=foot[0]+68+82*a;sy=225+75*a;sz=foot[1]+285-165*a;
    dest=[foot[0]+255,72,foot[1]-360];
   }else{
    const a=ease((t-5.1)/3);
    sx=horn.x+34+78*a;sy=98+39*a;sz=horn.z+581-29*a;
    dest=[horn.x+120,horn.y-62+3*a,horn.z-13];
   }
  }else{
   const pan=ease((t-1.65)/3.75);
   const post=window.BFLanternBend.landing;
   sx=-120+pan*(post.x-212);sy=620-pan*362;sz=-4910+pan*(post.z+5220);
   dest=[-64+pan*(post.x+106),pan*30,-5750+pan*(post.z+5750)];
  }
  eye.x+=(sx-eye.x)*fade;eye.y+=(sy-eye.y)*fade;eye.z+=(sz-eye.z)*fade;
  for(let i=0;i<3;i++)aim[i]+=(dest[i]-aim[i])*fade;
  s.roadEye={x:eye.x,z:eye.z};return true;
 }
 function frameCamera(f,eye,aim,desired,subject,by,height){
  if(!active)return 3;
  const orbit=active.orbit;
  active.roadEye=null;
  if(!orbit){
   if(frameRoute(eye,aim)){active.view={eye:desired,aim:subject};return 3;}
   if(active.n.id==='hugo'&&active.n.task==='stranded'){
    // Look over the lip. Keep the camera inside the timbers.
    const n=active.n;
    eye.x=n.x+44;eye.y=n.y+116;eye.z=n.z+90;
    aim[0]=n.x;aim[1]=n.y+39;aim[2]=n.z;
    active.view={eye,aim};return 3;
   }
   if((active.n.id==='ellis'||active.n.id==='hugo')&&window.__BF3?.G?.iceCaves){
    // Look across the pair from the aisle. The lock is on the east end
    // of the chain and the tall cabinets are behind the researcher.
    const p=active.a.player(),n=active.n,u=f.blend*f.blend*(3-2*f.blend);
    const dx=p.x-n.x,dz=p.z-n.z,len=Math.hypot(dx,dz)||1;
    const back=134+Math.max(0,len-58)*.9;
    const pair=!!window.BFAerth?.partner;
    // Keep the player to the right and the staff on the far side of
    // the pair, regardless of which approach the player took.
    if(!pair){
     eye.x+=(n.x+f.dx*106-eye.x)*u;
     eye.z+=(n.z+f.dz*106-eye.z)*u;
     eye.y+=(by+60-eye.y)*u;
     aim[0]=n.x;aim[1]=by+42;aim[2]=n.z;
     active.view={eye,aim};return 3;
    }
    const x=n.x+dx*.47,z=n.z+dz*.47;
    eye.x+=(x-dz/len*back+dx*.73-eye.x)*u;
    eye.z+=(z+dx/len*back+dz*.73-eye.z)*u;
    eye.y+=(by+72-eye.y)*u;
    aim[0]=x;aim[1]=by+40;aim[2]=z;
    active.view={eye,aim};return 3;
   }
   if(active.n.id==='heath'&&window.__BF3?.G?.peaks){
    // Stay under the roof. Look across the pair so a staff held between
    // them can't cut across the guide's face on the reverse approach.
    const p=active.a.player(),pair=!!window.BFAerth?.partner;
    const u=f.blend*f.blend*(3-2*f.blend);
    const d=pair?Math.max(120,Math.hypot(p.x-f.x,p.z-f.z)*1.67):0;
    const x=f.x+(p.x-f.x)*(pair?.38:0),z=f.z+(p.z-f.z)*(pair?.38:0);
    const dx=f.dx,dz=f.dz||(!dx?1:0),back=pair?24:96;
    eye.x+=(x+dz*d+dx*back-eye.x)*u;
    eye.z+=(z-dx*d+dz*back-eye.z)*u;
    eye.y+=(by+(pair?68:53)-eye.y)*u;
    aim[0]=x;aim[1]=by+41;aim[2]=z;
   }
   if(active.n.id==='walter'||active.n.id==='sly'){
    // Frame across the conversation. A shot directly behind the player
    // puts the equipped staff or hat over Walter’s face.
    const n=active.n,p=active.a.player(),top=n.z< -3200;
    const midX=n.x+(p.x-n.x)*.39,midZ=n.z+(p.z-n.z)*.39;
    const side=(top?n.x<0:f.dz<0)?1:-1;
    const dx=side*f.dz,dz=-side*f.dx;
    eye.x=midX+dx*137+f.dx*42;eye.y=n.y+85;eye.z=midZ+dz*137+f.dz*42;
    aim[0]=midX;aim[1]=n.y+47;aim[2]=midZ;
    active.view={eye,aim};return 3;
   }
   // The open side faces down the trail. A reverse shot here otherwise
   // looks straight through the canvas, especially on reduced motion.
   if(active.n.id==='ruth'&&f.z< -3600){
    const p=active.a.player?.(),side=p?.x>f.x?-1:1;
    eye.x=f.x+side*142;eye.y=by+81;eye.z=f.z+148;
    aim[0]=f.x;aim[1]=by+(height||78)*.64;aim[2]=f.z+5;
    active.view={eye,aim};return 3;
   }
   active.view=f.blend<1?{eye:desired,aim:subject}:{eye,aim};
   return 3;
  }
  const t=active.a.meta.reduceMotion?1:Math.min(1,(performance.now()-orbit.start)/280);
  const blend=t*t*(3-2*t);
  for(let i=0;i<3;i++)aim[i]=orbit.aim[i]+(subject[i]-orbit.aim[i])*blend;
  const y=Math.max(by+10-aim[1],Math.sin(orbit.pitch)*orbit.radius);
  const reach=Math.sqrt(Math.max(0,orbit.radius*orbit.radius-y*y));
  eye.x=aim[0]+Math.sin(orbit.yaw)*reach;
  eye.y=aim[1]+y;
  eye.z=aim[2]+Math.cos(orbit.yaw)*reach;
  // A drag during the opening move still finishes the approach.
  if(f.blend<1&&f.from){
   const u=f.blend*f.blend*(3-2*f.blend);
   eye.x=f.from.x+(eye.x-f.from.x)*u;
   eye.y=f.from.y+(eye.y-f.from.y)*u;
   eye.z=f.from.z+(eye.z-f.from.z)*u;
  }
  // Keep nearby stall walls on the camera side of the portrait.
  return Math.max(3,(orbit.radius-(height||80)*.5)*blend);
 }
 function shell(content){
  const {n}=active;let root=el('hubDialogue');if(!root){root=document.createElement('section');root.id='hubDialogue';root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('aria-labelledby','hubSpeaker');document.body.append(root);bindOrbit(root)}
  root.classList.toggle('story-turn',content.includes('id="hubLine"'));
  root.classList.remove("singleGreeting");delete root.dataset.dialogueArming;
  root.innerHTML=`<div class="hub-dialogue-panel"><p class="hub-dialogue-label">${active.external?esc(active.a.location||'BRIAR TOWN'):'BELLBRIDGE'}</p><h2 id="hubSpeaker">${esc(n.name)}</h2>${content}<p class="dialogue-key-hint" ${active.greeting?'hidden':''}>W / S or ↑ / ↓ · ${esc(window.__BF3?.controlHint?.('interact')||'E')} choose</p><footer>${!active.greeting&&!active.spectator&&active.lineId&&(!active.external||active.a.hubMenu&&active.canChoose)?'<button id="hubTopics">'+(active.external?(n.questOnly?'Back to quests':'Shop & quests'):'Other questions / quests')+'</button>':''}${!active.greeting&&!active.external&&!active.spectator&&active.lineId&&n.open&&!n.questOnly?serviceButton('hubQuickService',n):''}<button id="hubLeave">Leave conversation <small>Q / Esc</small></button></footer></div>`;
  if(el('hubTopics'))el('hubTopics').onclick=returnToMenu;
  if(el('hubQuickService'))el('hubQuickService').onclick=()=>close(true);el('hubLeave').onclick=()=>close();window.BFMenuClose?.mount(root.querySelector('.hub-dialogue-panel'),()=>el('hubLeave'));selectFirst(root);
 }
 function line(id,lastChoice='',topic='intro'){
  active.visited=active.visited||[];if(!active.visited.includes(id))active.visited.push(id);
  const {n,a}=active,s=state(a,n.id),node=book.nodes[id];if(!node){landing();return}
  s.cursor={id,lastChoice,topic};commit();
  const finish=()=>{if(topic==='intro')s.introduced=true;if(topic==='news'){s.newsSeen=true;s.newsSeenId=id;}s.cursor=null;commit();close();};
  showLine(id,{...node,choices:node.choices.filter(c=>!c.retired).map(c=>active.visited.includes(c.next)?{...c,text:'Leave conversation',end:true,optional:false}:c)},lastChoice,choice=>choice.end?finish():line(choice.next,choice.text,topic),finish,'Leave conversation');
 }
 function showLine(id,node,lastChoice,choose,finish,finishLabel,canChoose=true,keepVoice=false){
  if(keepVoice){generation++;clearTimeout(timer);cancelAnimationFrame(frame);}else stopVoice();const token=++generation,{a}=active;active.lineId=id;active.voiceText=node.text;active.started=performance.now();
  if(!keepVoice){active.heroVoice=false;active.routeAt=active.started;active.routeStopped=false;}
  shell(`<p id="hubHeroReply" hidden></p><p id="hubLine" class="hub-dialogue-line"></p><button id="hubReveal">Show full line</button>${voiceControls()}${sidePage(node.questPanels)}${!canChoose?'<p class="hub-dialogue-label">Your teammate is choosing. You can both leave at any time.</p>':''}<div id="hubChoices" class="hub-dialogue-options"></div>`);
  const page=el('hubQuestPage');
  if(page)page.ontoggle=()=>{if(!active||!page.isConnected)return;if(page.open){active.routeStopped=true;page.querySelector('summary')?.focus({preventScroll:true});}else selectFirst(el('hubDialogue'));};
  const replay=el('hubVoiceReplay');if(replay)replay.title='Replay voice';
  const choices=el('hubChoices'),responseButtons=()=>[...el('hubDialogue').querySelectorAll('#hubChoices button,.quest-facts-actions button')];let revealed=false;
  function unlock(){if(token!==generation||!active||revealed)return;revealed=true;cancelAnimationFrame(frame);el('hubLine').textContent=node.text;el('hubReveal').hidden=true;
   const entries=[];
   for(const choice of node.choices){if(!canChoose&&choice.end)continue;const btn=document.createElement('button');btn.textContent=choice.text;if(choice.questProgress)markQuestButton(btn,choice.text);btn.onclick=()=>{for(const b of responseButtons())b.disabled=true;active.heroChoice=replyText(choice);choose(choice)};entries.push({choice,button:btn})}
   const grouped=[];for(const row of entries){const panel=node.questPanels?.find(p=>p.choiceIds?.includes(row.choice.id)),slot=panel&&[...el('hubDialogue').querySelectorAll('[data-quest-actions]')].find(e=>e.dataset.questActions===panel.id);if(slot){row.button.dataset.dialogueCategory='side';slot.append(row.button);}else grouped.push(row);}choiceGroups(choices,grouped);
   if(!node.choices.length){const btn=document.createElement('button');btn.textContent=finishLabel;btn.onclick=finish;choices.append(btn)}
   if(!node.choices.length||canChoose&&node.choices.some(c=>c.end)){el('hubLeave').hidden=true;const ending=[...choices.querySelectorAll('button')].find(b=>b.textContent===finishLabel||b.textContent==='Leave conversation');if(ending)ending.dataset.dialogueEnd='true';}
   // A text-skip click cannot become a response click; all choices have a short arming window.
   for(const btn of responseButtons())btn.disabled=true;
   el('hubDialogue').dataset.dialogueArming='true';
   timer=setTimeout(()=>{if(token!==generation||!active)return;
    for(const btn of responseButtons())btn.disabled=!canChoose&&!!node.choices.length;
    delete el('hubDialogue').dataset.dialogueArming;if(canChoose&&!document.activeElement?.closest?.('.hub-optional'))selectFirst(el('hubDialogue'));
   },250);
  }
  el('hubReveal').onclick=unlock;
  unlock(); // Read and choose immediately; narration never gates interaction.

  const fresh=active.heroChoice&&active.heroChoice===lastChoice;
  active.heroChoice='';
  if(fresh&&!keepVoice)heroTurn(lastChoice,id,node);
  else wireVoice(id,node,!keepVoice);
  for(const choice of node.choices.slice(0,2))warmLine((active.source||book)?.nodes?.[choice.next],a.meta);
 }
 async function open(n,a){
  if(active)close();const token=++generation;active={n,a,lineId:null,start:performance.now(),eye:a.eye()};a.enter();document.body.classList.add('npc-conversation');shell('<p>Opening conversation…</p>');
  await loadBook();if(token!==generation||!active)return;
  if(a.resumeMenu){active.greeted=true;landing();}else greet(); // Every fresh talk greets, including old saves.
 }
 function present(n,a,source,view,canChoose){
  if(!view){if(active?.external)close(false,true);return;}
  if(!active?.external||active.n.id!==n.id){if(active)close(false,true);active={n,a,external:true,lineId:null,start:performance.now(),eye:a.eye()};a.enter();document.body.classList.add('npc-conversation');}
  active.source=source;active.canChoose=canChoose;const signature=JSON.stringify([view,canChoose]);if(active.signature===signature)return;const keepVoice=active.lineId===view.lineId&&active.voiceText===view.text;active.signature=signature;
  showLine(view.lineId,{...source.nodes[view.lineId],recordedAudio:source.nodes[view.lineId]?.text?.trim()===view.text?.trim()?source.nodes[view.lineId]?.recordedAudio:undefined,text:view.text,questPanels:view.questPanels,choices:view.choices.map(c=>{const original=source.nodes[view.lineId].choices.find(o=>o.id===c.id);return {...c,optional:c.end?false:(c.optional??!!original?.optional),questProgress:!c.end&&(!!c.questProgress||!!original&&questProgress(original))}})},view.lastChoice,choice=>a.choose(view.lineId,choice.id),()=>close(),a.leaveLabel||'Leave conversation',canChoose,keepVoice);
 }
 function listen(n,a,lineId){
 if(!book&&!a.greeting)return;const same=active?.spectator&&active.n.id===n.id;
 if(!same){if(active)close(false,true);active={n,a,spectator:true,lineId:null,start:performance.now(),eye:a.eye()};a.enter();document.body.classList.add('npc-conversation');}
 if(same&&active.lineId===lineId)return;
 const node=book?.nodes[lineId]||(a.greeting?.id===lineId?a.greeting.node:null);
 if(lineId&&node)showLine(lineId,node,'',()=>{},()=>close(),'Leave conversation',false);
 else{active.lineId=null;shell('<p class="hub-dialogue-line">Your teammate is browsing '+esc(book?.npcs[n.id]?.service||'services')+'.</p><p>You are listening. They control this conversation.</p>');}
}
function focus(){if(!active)return null;const {n,a}=active,p=a.player();const x=n.x+(['shade','warden_shade','sunspire_orb','abyss_king','hugo'].includes(n.id)?0:n.x<0?-13:13),z=n.z+(n.id==='anvil'?22:0),len=Math.hypot(p.x-x,p.z-z)||1;return {x,y:n.y||0,z,dx:(p.x-x)/len,dz:(p.z-z)/len,blend:a.meta.reduceMotion?1:Math.min(1,(performance.now()-active.start)/550),from:active.eye}}
 document.addEventListener('keydown',e=>{
 const root=active?el('hubDialogue'):document.querySelector('[data-dialogue-menu]');if(!root||!root.getClientRects().length)return;
 if(!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.isComposing&&!window.BFMenuKeys?.typing(e.target)){
  const direction=['KeyW','ArrowUp'].includes(e.code)?-1:['KeyS','ArrowDown'].includes(e.code)?1:0;
  const choose=window.__BF3?.keyAction(e.code)==='interact';
  if(direction||choose){e.preventDefault();e.stopImmediatePropagation();const items=navigationItems(root);if(!items.length)return;
   if(direction){const i=items.indexOf(document.activeElement),next=i<0?(direction>0?0:items.length-1):(i+direction+items.length)%items.length;items[next].focus({preventScroll:true});items[next].scrollIntoView({block:'nearest'});}
   else if(!e.repeat&&!root.dataset.dialogueArming){if(!items.includes(document.activeElement))selectFirst(root);document.activeElement?.click();}
   return;
  }
 }
 if(!active)return;if(e.code==='Escape'&&el('hubQuestPage')?.open){e.preventDefault();e.stopImmediatePropagation();el('hubQuestPage').open=false;return;}if(e.code==='Escape'){e.preventDefault();e.stopImmediatePropagation();close()}else if(e.code==='Tab'){const buttons=[...el('hubDialogue').querySelectorAll('button:not(:disabled):not([hidden]),summary')].filter(e=>e.getClientRects().length);const first=buttons[0],last=buttons.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus()}}},true);
 window.BFHubDialogue={warm,voiceVolume,selectFirst,open,close,present,listen,focus,frameCamera,ready,hasNews,known:id=>!!book?.npcs[id]||['quartermaster','anvil','keeper','drillmaster','beastkeeper','thomas'].includes(id),get active(){return active},get speaking(){return speaking}};
})();
