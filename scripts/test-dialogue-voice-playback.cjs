const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
let checks=0;const ok=(v,m)=>{assert(v,m);checks++;};
const source=fs.readFileSync('public/3d/hub-dialogue.js','utf8').replace('window.BFHubDialogue={','window.BFHubDialogue={_set:n=>active=n,_hero:heroTurn,_reply:replyText,_play:playVoice,_prime:primeVoice,_arm:n=>timer=n,');
async function fixture(captureLine=false){
 const nodes={hubVoiceStatus:{textContent:''},hubVoiceReplay:{textContent:''}},clips=[],spoken=[],cancelled=[],timers=new Map(),cleared=[];let serial=0,mediaMode='ok',attachment=async b=>b,prepared=async()=>({});
 class Audio{constructor(src){this.src=src;this.pauses=0;this.plays=0;clips.push(this);}play(){this.plays++;if(mediaMode==='blocked')return Promise.reject(Object.assign(Error('gesture required'),{name:'NotAllowedError'}));this.onplaying?.();return Promise.resolve();}pause(){this.pauses++;this.onpause?.();}removeAttribute(){this.src='';}load(){}}
 const w={},c={window:w,document:{getElementById:id=>nodes[id],addEventListener(){}},location:{hostname:'game.example',search:''},Audio,fetch:async()=>({ok:true,json:async()=>({npcs:{},nodes:{}})}),BFVoiceContent:{apply:b=>attachment(b)},BFDialogueSpeech:{prepare:()=>prepared()},speechSynthesis:{speak:u=>{spoken.push(u);u.onstart?.();},cancel:()=>cancelled.push(true)},setTimeout:fn=>{timers.set(++serial,fn);return serial;},clearTimeout:id=>{cleared.push(id);timers.delete(id);},cancelAnimationFrame(){},performance:{now:()=>0}};
 vm.createContext(c);vm.runInContext(captureLine?source.replace(" function showLine("," function showLine(...args){window.capturedLine=args[1];window.capturedKeepVoice=args[7];}\n function originalShowLine("):source,c);const api=w.BFHubDialogue;await api.ready;
 const meta={soundOn:true,sfxVol:.1,dialogueVoice:true,dialogueTTS:true},owner={n:{id:'thomas'},a:{meta}};api._set(owner);
 return {api,c,meta,nodes,clips,spoken,cancelled,cleared,owner,set mode(v){mediaMode=v},set attachment(fn){attachment=fn},set prepared(fn){prepared=fn}};
}
const flush=async()=>{for(let i=0;i<6;i++)await Promise.resolve();};
const line=()=>({text:'The road is open.',recordedAudio:'./npc-voices/test.mp3',voice:{speaker:'thomas'}});
(async()=>{
 let f=await fixture();ok(f.api.voiceVolume(f.meta)===.85,'NPC default does not inherit quiet effects');
 for(const [v,want]of [[0,0],[.4,.4],[2,1],[-1,0],['bad',.85]])ok(f.api.voiceVolume({dialogueVol:v})===want,'bounded independent volume '+v);
 f.api._play('test',line());await flush();ok(f.clips.length===1&&f.clips[0].volume===.85&&f.api.speaking,'one recorded take at voice volume');
 ok(f.spoken.length===0&&f.nodes.hubVoiceStatus.textContent==='Recorded voice','recording preferred with visible status');
 const first=f.clips[0];first.onwaiting();ok(!f.api.speaking,'buffering stops mouth');first.onplaying();first.onended();ok(!f.api.speaking&&f.nodes.hubVoiceStatus.textContent.includes('finished'),'end stops mouth and enables replay');
 f.api._arm(9000);f.api._play('test',line());await flush();ok(first.pauses===1&&f.clips.length===1&&first.plays===2,'replay stops old take and reuses unlocked element');ok(!f.cleared.includes(9000),'replay cannot cancel response-button arming timer');
 for(const mode of ['master','localhost','query','volume']){
  f=await fixture();if(mode==='master')f.meta.soundOn=false;if(mode==='localhost')f.c.location.hostname='127.0.0.1';if(mode==='query')f.c.location.search='?mute=1';if(mode==='volume')f.meta.dialogueVol=0;
  f.api._play('test',line());await flush();ok(f.clips.length===0&&f.spoken.length===0,'mute respected '+mode);ok(f.nodes.hubVoiceStatus.textContent.length>0,'mute is explained '+mode);
 }
 f=await fixture();f.mode='blocked';f.api._play('test',line());await flush();ok(f.nodes.hubVoiceStatus.textContent.includes('Press Play voice')&&f.spoken.length===0&&!f.api.speaking,'blocked autoplay invites a gesture without switching actors');
 f.mode='ok';f.api._play('test',line());await flush();ok(f.clips.length===1&&f.clips[0].plays===2&&f.api.speaking,'manual replay recovers blocked audio');
 f=await fixture();f.api._play('test',line());await flush();const failed=f.clips[0].onerror;failed();failed();await flush();ok(f.spoken.length===1,'media failure falls back once');f.spoken[0].onend();ok(!f.api.speaking,'fallback ends mouth animation');
 f=await fixture();f.meta.dialogueTTS=false;f.api._play('test',line());await flush();f.clips[0].onerror();await flush();ok(f.spoken.length===0&&f.nodes.hubVoiceStatus.textContent.includes('unavailable'),'disabled fallback stays silent and explains failure');
 f=await fixture();f.attachment=async b=>{b.nodes.test.recordedAudio='./npc-voices/recovered.mp3';return b};f.api._play('test',{text:'The road is open.',voice:{speaker:'thomas'}});await flush();ok(f.clips[0]?.src.includes('recovered'),'late manifest recovery attaches a cached-book line');
 f=await fixture();let finish;f.attachment=b=>new Promise(r=>finish=()=>{b.nodes.test.recordedAudio='./npc-voices/late.mp3';r(b)});f.api._play('test',{text:'Wait.',voice:{speaker:'thomas'}});f.api._set(null);finish();await flush();ok(f.clips.length===0&&f.spoken.length===0,'leaving cancels a pending attachment');
 f=await fixture();let resolveSpeech;f.meta.dialogueVoice=false;f.prepared=()=>new Promise(r=>resolveSpeech=r);f.api._play('old',line());f.meta.dialogueVoice=true;f.api._play('new',line());resolveSpeech({});await flush();ok(f.spoken.length===0&&f.clips.length===1,'rapid next cancels stale device speech');
 f=await fixture();f.api._set(null);f.api._prime({isTrusted:false});await flush();ok(f.clips.length===0,'synthetic input cannot claim an audio gesture');f.api._prime({isTrusted:true});await flush();ok(f.clips.length===1&&f.clips[0].volume===0,'first trusted input primes silence only');f.api._set(f.owner);f.api._play('test',line());await flush();ok(f.clips.length===1&&f.clips[0].plays===2&&f.clips[0].volume===.85,'dialogue reuses gesture-primed player at voice volume');
 f=await fixture(true);f.owner.external=true;const sourceNode={...line(),choices:[]},view={lineId:'test',text:'A changed quest description.',choices:[]};f.api.present(f.owner.n,f.owner.a,{nodes:{test:sourceNode}},view,true);ok(f.c.window.capturedLine.recordedAudio===undefined,'changed dynamic text cannot play a mismatched recording');f.api.present(f.owner.n,f.owner.a,{nodes:{test:sourceNode}},{...view,text:sourceNode.text},true);ok(f.c.window.capturedLine.recordedAudio===sourceNode.recordedAudio,'matching source text retains approved recording');
 f=await fixture();f.c.innerWidth=1280;const warmBook={npcs:{thomas:{start:'first'}},nodes:{first:line()}};f.api.warm({id:'thomas'},warmBook,null,f.meta);ok(f.clips.length===1&&f.clips[0].plays===0&&f.clips[0].preload==='auto','desktop proximity buffers a silent recording before interaction');const buffered=f.clips[0];f.api._play('first',warmBook.nodes.first);await flush();ok(f.clips.length===1&&f.clips[0]===buffered&&buffered.plays===1&&f.api.speaking,'conversation immediately uses the buffered recording');
 for(let i=0;i<20;i++)f.api.warm({id:'thomas'},{npcs:{thomas:{start:'first'}},nodes:{first:{...line(),recordedAudio:'./npc-voices/test'+i+'.mp3'}}},null,f.meta);ok(f.clips.filter(a=>a.src&&a!==buffered).length<=8,'desktop voice buffer stays bounded');
 f=await fixture();f.c.innerWidth=1280;f.api.warm({id:'thomas'},warmBook,null,{soundOn:false});f.api.warm({id:'thomas'},warmBook,null,{dialogueVoice:false});ok(f.clips.length===0,'muted/disabled voice is not prefetched');f.c.innerWidth=600;f.api.warm({id:'thomas'},warmBook,null,f.meta);ok(f.clips.length===0,'mobile retains the single gesture-unlocked player');
 // Real Gus contract presentation must retain his approved recording, including live progress changes.
 f=await fixture(true);f.owner.external=true;f.owner.n.id='gus';const gusBook=JSON.parse(fs.readFileSync('public/3d/story/briar-foundation.json','utf8')),gusId='briar.gus.first',gusNode=gusBook.nodes[gusId],gusTake=JSON.parse(fs.readFileSync('public/3d/npc-voices/manifest.json','utf8')).lines[gusId];gusNode.recordedAudio=gusTake.audio;
 const H=require('../public/3d/campaign-hunts.js'),d=H.definitions[0],world={zone:0,area:0,patrolWork:{contract:{...d,target:'Farm raider',place:'western supply wagon'}}},gs={quests:{},items:{}},gv=H.decorate(world,gs,{npc:'gus',lineId:gusId,text:gusNode.text,choices:[]},gusBook);
 f.api.present(f.owner.n,f.owner.a,gusBook,gv,true);ok(f.c.window.capturedLine.recordedAudio===gusTake.audio&&f.c.window.capturedLine.questPanels[0].gold===120,'Gus quest panel preserves exact approved C recording');f.api._play(gusId,f.c.window.capturedLine);await flush();ok(f.clips.length===1&&f.clips[0].src===gusTake.audio&&f.spoken.length===0,'Gus uses his recorded voice rather than device-reading quest facts');
 f.owner.lineId=gusId;f.owner.voiceText=gusNode.text;gv.questPanels[0].progress='1 / 10';f.api.present(f.owner.n,f.owner.a,gusBook,gv,true);ok(f.c.window.capturedKeepVoice===true,'shared quest progress update does not restart the NPC sentence');
  // No sound is produced. Drive the browser speech callbacks by hand.
  for(const gender of ['male','female']){
   const h=await fixture();let person,req;
   h.nodes.hubHeroReply={hidden:true,classList:{add(){},remove(){}}};
   h.c.window.speechSynthesis=h.c.speechSynthesis;
   h.meta.gender=gender;
   h.c.window.BFDialogueSpeech=h.c.BFDialogueSpeech={prepare:async(text,id,opts,v)=>{person=id;req={text,gender:opts.gender,v};return {}}};
   h.api._hero("Who are you looking for?",'reply',line());await flush();
   ok(person==='hero_'+gender&&req.gender===gender&&req.v===.85,'selected character profile and volume');
   ok(!h.nodes.hubHeroReply.hidden&&h.nodes.hubHeroReply.textContent===req.text,'render what is spoken');
   ok(h.spoken.length===1&&!h.clips.length,'player speaks first');
   const finish=h.spoken[0].onend;finish();finish();await flush();
   ok(h.clips.length===1&&h.clips[0].plays===1,'NPC answers exactly once');
   h.api._hero("Who are you looking for?",'second',line());await flush();
   const late=h.spoken.at(-1).onend;
   h.api._play('skip',line());await flush();const count=h.clips[0].plays;
   late();await flush();ok(h.clips[0].plays===count,'interrupted hero cannot restart the old NPC');
   h.meta.dialogueTTS=false;const spoken=h.spoken.length;
   h.api._hero("Who are you looking for?",'muted',line());await flush();ok(h.spoken.length===spoken,'device voices off');
   h.meta.dialogueTTS=true;h.meta.soundOn=false;
   h.api._hero("Who are you looking for?",'mute',line());await flush();ok(h.spoken.length===spoken,'system mute');
   ok(!h.api._reply({text:"Other questions",id:"__topics"})&&!h.api._reply({text:"Leave.",end:true}),'never speak UI actions');
  }
 {
  // The lines differ with the state of the bridge. An old matching ID
  // alone is never a reason to play "the coil fell out" after the repair.
  const mountain=JSON.parse(fs.readFileSync('public/3d/story/snowbound-peaks.json','utf8'));
  const cast=JSON.parse(fs.readFileSync('public/3d/npc-voices/manifest.json','utf8'));
  const ctx={window:{},AbortSignal,fetch:async url=>({ok:true,json:async()=>url.includes('npc-voices')?cast:{lines:{}}})};
  vm.runInNewContext(fs.readFileSync('public/3d/voice-content.js','utf8'),ctx);
  await ctx.window.BFVoiceContent.apply(mountain);
  for(const [id,node] of Object.entries(mountain.nodes)){
   const take=cast.lines[id];
   ok(node.recordedAudio===(take?.text===node.text?take.audio:undefined),id+' must reject a stale take');
  }
  const g={storyState:{flags:{}}};
  const kitchen=require('../public/3d/excursions.js').mountainKitchen(g,{trader:{id:'roadtrader'}},4,{hungry:()=>false,gold:()=>0});
  const v=kitchen.choose('ff.nell.hello','lift'),reply=kitchen.nodes[v.lineId];
  const h=await fixture(),voices=[];
  h.owner.n.id='roadtrader';h.meta.gender='male';
  h.nodes.hubHeroReply={hidden:true,classList:{add(){},remove(){}}};
  h.c.window.speechSynthesis=h.c.speechSynthesis;
  h.c.window.BFDialogueSpeech=h.c.BFDialogueSpeech={prepare:async(text,id,opt,v)=>{voices.push([id,text,opt.gender,v]);return {}}};
  h.api._hero(v.lastChoice,v.lineId,reply);await flush();
  ok(voices.length===1&&voices[0][0]==='hero_male'&&voices[0][1]===v.lastChoice,'hero asks about the orange flags');
  h.spoken.at(-1).onend();await flush();
  ok(voices.length===2&&voices[1][0]==='roadtrader'&&voices[1][2]==='female'&&voices[1][1]===v.text,'Nell answers the selected question');
  const f=await fixture(true),key='ff.heath.prepare',node=mountain.nodes[key];
  f.owner.n.id='heath';f.owner.external=true;
  node.recordedAudio='./npc-voices/old.mp3';
  const fixed=node.responses.find(r=>r.when[0].flag==='ff.heater').text;
  f.api.present(f.owner.n,f.owner.a,mountain,{lineId:key,choices:[],text:fixed},true);
  ok(!f.c.window.capturedLine.recordedAudio,'a bridge response must not reuse the pickup recording');
  const cave=JSON.parse(fs.readFileSync('public/3d/story/deep-ice-caves.json','utf8'));
  await ctx.window.BFVoiceContent.apply(cave);
  for(const [id,node] of Object.entries(cave.nodes)){
   const take=cast.lines[id];
   ok(node.recordedAudio===(take?.text===node.text?take.audio:undefined),id+' must reject a stale take');
  }
  const x=await fixture(),lines=[];
  x.owner.n.id='ellis';x.meta.gender='female';
  x.nodes.hubHeroReply={hidden:true,classList:{add(){},remove(){}}};
  x.c.window.speechSynthesis=x.c.speechSynthesis;
  x.c.window.BFDialogueSpeech=x.c.BFDialogueSpeech={prepare:async(text,id)=>{lines.push([id,text]);return {}}};
  const ask=cave.nodes['ic.ellis.first'].choices.find(c=>c.id==='help');
  x.api._hero(ask.text,ask.next,cave.nodes[ask.next]);await flush();
  ok(lines.length===1&&lines[0][0]==='hero_female'&&lines[0][1]===ask.text,'hero checks on Ellis');
  x.spoken.at(-1).onend();await flush();
  ok(lines.length===2&&lines[1][0]==='ellis'&&lines[1][1]===cave.nodes[ask.next].text,'Ellis describes his pack after the hero speaks');
  const y=await fixture(true);
  y.owner.n.id='hugo';y.owner.external=true;
  const greeting=cave.nodes['ic.hugo.first'];
  greeting.recordedAudio='./npc-voices/old.mp3';
  y.api.present(y.owner.n,y.owner.a,cave,{lineId:'ic.hugo.first',choices:[],text:greeting.responses[1].text},true);
  ok(!y.c.window.capturedLine.recordedAudio,'finding the rope first cannot play the original call for help');
  const z=await fixture(),rescue=[];
  z.owner.n.id='hugo';z.meta.gender='male';
  z.nodes.hubHeroReply={hidden:true,classList:{add(){},remove(){}}};
  z.c.window.speechSynthesis=z.c.speechSynthesis;
  z.c.window.BFDialogueSpeech=z.c.BFDialogueSpeech={prepare:async(text,id)=>{rescue.push([id,text]);return {}}};
  const answer=cave.nodes['ic.hugo.wait'].choices.find(c=>c.id==='safe');
  z.api._hero(answer.text,answer.next,cave.nodes[answer.next]);await flush();
  ok(rescue[0][0]==='hero_male'&&rescue[0][1]===answer.text,'hero checks on Hugo');
  z.spoken.at(-1).onend();await flush();
  ok(rescue[1][0]==='hugo'&&rescue[1][1]===cave.nodes[answer.next].text,'Hugo replies after climbing out');
 }
 console.log(checks+' NPC volume, recorded playback, replay, mute, blocked/error recovery and stale-async checks passed.');
})().catch(e=>{console.error(e);process.exitCode=1});
