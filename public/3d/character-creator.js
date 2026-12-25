/* Four explicit steps; one preview canvas/context for the entire creation session. */
(()=>{'use strict';let active=null;
function open(api){active?.();let step=0,uncovered=false,yaw=.45,pitch=0,drag=null,raf=0,ended=false;
 const st={...BFFaceOptions.traits(api),cls:api.classes[0].id,eye:api.eye||'#8fd0ff',mouth:api.mouth||'line',brow:api.brow||'natural',faceAdjust:BFFaceOptions.normalize(api.faceAdjust),name:api.name||'',face:false},rolls={};rolls[st.cls]=BFCharacterStats.roll(st.cls);
 const titles=['Choose your class','Make it yours','Assign your points','Name your hero'];
 const eyes=[['Sky blue','#8fd0ff'],['Turquoise','#5affc8'],['Gold','#ffd24a'],['Amber','#ff7a3a'],['Violet','#c47bff'],['Silver','#e8e8e8'],['Rose','#ff4a8a'],['Green','#4be08a']];
 const mouths=[['line','Standard'],['smile','Smile'],['frown','Frown'],['o','Surprised'],['open','Open']];const brows=[['natural','Natural'],['straight','Straight'],['raised','Raised'],['focused','Focused'],['none','No eyebrows']];
 api.show(`<div class="card ccwizard"><header><p class="ccsteps" id="ccSteps"></p><h2 id="ccTitle"></h2></header><div class="ccgrid"><aside><h3 id="ccPreviewName"></h3><div class="ccprev" id="ccPrev"><canvas id="ccPrevC" aria-label="Your chosen character and weapon"></canvas><small id="ccPreviewHint">Loading preview...</small></div><div class="ccviews"><button id="ccFull">Full view</button><button id="ccFace">Face</button><button id="ccReveal" aria-pressed="false" title="Preview without headgear or beard">Uncover face</button></div><p id="ccWeapon"></p></aside><section class="ccpane" id="ccPane"></section></div><footer><button class="bigbtn ghost" id="ccBack">Back</button><button class="bigbtn" id="ccNext">Next</button></footer></div>`);
 const root=document.querySelector('.ccwizard'),canvas=document.getElementById('ccPrevC'),pane=document.getElementById('ccPane'),next=document.getElementById('ccNext');
 const el=id=>document.getElementById(id),safe=api.safe;
 function cleanup(){if(ended)return;ended=true;cancelAnimationFrame(raf);observer.disconnect();window.__hero3dPreviewDispose?.(canvas);if(active===cleanup)active=null;}
 const observer=new MutationObserver(()=>{if(!root.isConnected)cleanup();});observer.observe(document.body,{childList:true,subtree:true});active=cleanup;
 function label(){el('ccPreviewName').textContent=st.name.trim()||api.classes.find(c=>c.id===st.cls).name;el('ccWeapon').textContent=api.weapon(st.cls).name;}
 function faceButtons(items,key){return items.map(([id,name])=>`<button class="ccpick" data-${key}="${id}" aria-pressed="${st[key]===id}">${name}</button>`).join('');}
 function stats(){const a=rolls[st.cls];el('ccStats').innerHTML=BFCharacterStats.markup(a,10,4);BFCharacterStats.wire(el('ccStats'),a,10,4,stats);}
 function draw(){
 const c=api.classes.find(c=>c.id===st.cls),scroll=pane.scrollTop;
 root.setAttribute('data-class',st.cls);root.setAttribute('data-step',step);
 const stages=['Class','Look','Stats','Name'];
 el('ccSteps').innerHTML=stages.map((name,i)=>`<span class="${i===step?'current':i<step?'done':''}" ${i===step?'aria-current="step"':''}><b>${i<step?'✓':i+1}</b>${name}</span>`).join('');
 el('ccTitle').textContent=titles[step];label();
 next.textContent=['Customize appearance','Starting stats','Choose a name','Begin your story'][step];
 el('ccBack').textContent=step?'Back':'Main menu';
 if(step===0){
  pane.innerHTML=`<div class="ccchoices">${api.classes.map(q=>`<button class="ccpick" data-cls="${q.id}" aria-pressed="${st.cls===q.id}"><img src="icons/class-${q.id}.png" alt=""><span><strong>${safe(q.name)}</strong><small>${safe(q.tag)}</small></span></button>`).join('')}</div>
  <div class="ccdetail" aria-live="polite"><h3>${safe(c.name)}</h3><p>${safe(c.text)} ${safe(c.tip)}</p></div>
  <p class="ccsmall">You can unlock more classes and switch later.</p>`;
  pane.querySelectorAll('[data-cls]').forEach(b=>b.onclick=()=>{st.cls=b.dataset.cls;rolls[st.cls]??=BFCharacterStats.roll(st.cls);draw();pane.querySelector?.('[data-cls="'+st.cls+'"]')?.focus({preventScroll:true})});
 }
 if(step===1){pane.innerHTML=BFFaceOptions.controls(st)+`<fieldset><legend>Eye color</legend><div class="ccrow">${eyes.map(([name,c])=>`<button class="ccsw" data-eye="${c}" aria-label="${name} eyes" title="${name}" aria-pressed="${st.eye===c}" style="background:${c}"></button>`).join('')}</div></fieldset><fieldset><legend>Mouth</legend><div class="ccrow">${faceButtons(mouths,'mouth')}</div></fieldset><fieldset><legend>Eyebrows</legend><div class="ccrow">${faceButtons(brows,'brow')}</div></fieldset><button type="button" class="ccpick" id="ccRandomFace"><img class="randomize-dice" src="icons/actions/randomize-dice.png" alt="" aria-hidden="true">Randomize face</button>${BFFaceOptions.markup(st.faceAdjust)}`;BFFaceOptions.wire(pane,st.faceAdjust,()=>{});
 pane.querySelectorAll('[data-trait]').forEach(b=>b.onclick=()=>{
  st[b.dataset.trait]=b.dataset.value;
  pane.querySelectorAll('[data-trait]').forEach(o=>o.setAttribute('aria-pressed',String(st[o.dataset.trait]===o.dataset.value)));
 });
 el('ccRandomFace').onclick=()=>{const v=BFFaceOptions.random();Object.assign(st,{eyeShape:v.eyeShape,eye:v.eyeColor,mouth:v.mouthStyle,brow:v.browStyle,faceAdjust:v.faceAdjust});draw();};for(const key of ['eye','mouth','brow'])pane.querySelectorAll('[data-'+key+']').forEach(b=>b.onclick=()=>{st[key]=b.dataset[key];
  // Keep the active option in the tab order when rebuilding the face preview.
  const focused=document.activeElement===b;
  draw();
  if(focused)pane.querySelector('[data-'+key+'][aria-pressed="true"]')?.focus({preventScroll:true});});}
 if(step===2){pane.innerHTML=`<p>${safe(BFCharacterStats.foundation(st.cls))}</p><div id="ccStats"></div><button class="ccpick" id="ccRoll"><img class="randomize-dice" src="icons/actions/randomize-dice.png" alt="" aria-hidden="true">Randomize points</button><p class="ccsmall">You can spend leftover points later in Character Stats (${safe(api.statKey||'C')}).</p>`;stats();el('ccRoll').onclick=()=>{rolls[st.cls]=BFCharacterStats.roll(st.cls);stats();};}
 if(step===3){pane.innerHTML=`<label for="ccName">Character name</label><input id="ccName" maxlength="20" autocomplete="off" placeholder="Nameless" value="${safe(st.name)}"><p class="ccsmall">Leave blank to be called Nameless. Up to 20 characters.</p><div class="ccdetail"><h3>${safe(c.name)} · ${safe(api.weapon(st.cls).name)}</h3><p>Your story begins in Briar Town. Try your first skill in training or skip straight to the Waystation.</p></div>`;el('ccName').oninput=e=>{st.name=e.target.value;label();};el('ccName').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing&&!e.repeat){e.preventDefault();e.stopPropagation();next.click()}};}
 pane.scrollTop=scroll;syncViews();
 }
 function syncViews(){el('ccFull').setAttribute('aria-pressed',String(!st.face));el('ccFace').setAttribute('aria-pressed',String(st.face));}
 el('ccReveal').onclick=()=>{uncovered=!uncovered;el('ccReveal').setAttribute('aria-pressed',String(uncovered));el('ccReveal').textContent=uncovered?'Restore headgear':'Uncover face';el('ccFace').onclick();};
 el('ccFull').onclick=()=>{st.face=false;yaw=.45;pitch=0;syncViews();};el('ccFace').onclick=()=>{st.face=true;yaw=0;pitch=0;syncViews();};
 el('ccBack').onclick=()=>{if(step){step--;pane.scrollTop=0;draw();}else{cleanup();api.back();}};
 next.onclick=()=>{if(step<3){step++;pane.scrollTop=0;if(step===1&&!st.face)el('ccFace').onclick();if(step===3){if(uncovered)el('ccReveal').onclick();el('ccFull').onclick();}draw();next.focus({preventScroll:true});root.scrollTop=0;if(step===3)el('ccName').focus({preventScroll:true});return;}cleanup();api.start({...st,name:st.name.trim().slice(0,20)||'Nameless',allocation:rolls[st.cls]});};
 const pv=el('ccPrev');pv.onpointerdown=e=>{if(e.button!==0||drag)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY};pv.setPointerCapture(e.pointerId);};pv.onpointermove=e=>{if(drag&&e.pointerId===drag.id){yaw+=(e.clientX-drag.x)*.012;pitch=Math.max(-.45,Math.min(.45,pitch+(e.clientY-drag.y)*.008));drag.x=e.clientX;drag.y=e.clientY;}};const endDrag=e=>{if(drag&&e.pointerId===drag.id){drag=null;if(pv.hasPointerCapture(e.pointerId))pv.releasePointerCapture(e.pointerId);}};pv.onpointerup=pv.onpointercancel=pv.onlostpointercapture=endDrag;
 function frame(){if(ended)return;if(!canvas.isConnected){cleanup();return;}const ok=window.__hero3dPreview?.(canvas,{model:window.__hero3dClassModel?.(st.cls)||'Warrior',classId:st.cls,...BFFaceOptions.traits(st),eyeColor:st.eye,mouthStyle:st.mouth,browStyle:st.brow,faceAdjust:st.faceAdjust,weapon:api.weapon(st.cls),yaw,pitch,uncovered,face:st.face});el('ccPreviewHint').textContent=ok?'Drag sideways to turn · up/down to tilt':'Loading preview...';raf=requestAnimationFrame(frame);}
 draw();frame();window.__creatorWizardState=()=>({step,...st,yaw,pitch,allocation:{...rolls[st.cls]},ended});
}
window.BFCharacterCreator={open};})();
