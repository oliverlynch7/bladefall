// The track clock drives the face. A local clock carries captions through mute or a missing file.
(function(root){
'use strict';
const clips={
 "bren": {
  "alert": [
   "Get behind me!",
   1.12,
   "003df9004afdacffcaa988642000000000"
  ],
  "road": [
   "I used to count the carts as they went by. Never thought I’d be on one.",
   3.97,
   "0000369effd724d738fdcb93157334effb83213456549abaadca64339b986664100000000000006cb89a43cba7cba64affffeeeeda98776310000000"
  ],
  "home": [
   "They’ve taken the toll gate down. I helped.",
   3.35,
   "00006b615cff65dfdeea415dfeeffc66b76421029976776645431000000000000000004cfecc99ffc85300001210000000000"
  ]
 },
 "nell": {
  "alert": [
   "You’re bleeding! Hold on!",
   2.39,
   "0001598abc6204878877adffff69a76553221011435dfea524aa98899a97532210000000"
  ],
  "road": [
   "The first time I tied a bandage, it was on my own leg.",
   3.56,
   "00000141001efdc854335fffb8bb92346edab946fedcb85875432122100000322236a95bffd9bbdecbdfdb9aa9aecdb866331000000"
  ],
  "home": [
   "I’ve set out clean sheets. No more sleeping on the floor.",
   3.75,
   "00001789334445ffbcff8102226bccdd7555476531002332100000000059cffffe7affba54426689505d976a9676400168877532100000000"
  ]
 },
 "tess": {
  "alert": [
   "Keep moving! I’ll cover you!",
   2.24,
   "0003efe7124beffb5cb99951000000000005aaa300426ffa55877776676400000000"
  ],
  "road": [
   "See that patch of ink? I dropped the whole map in the river.",
   3.99,
   "0003346332324432000066674036cfe5bffff9131000000000019ceb60169d6003b97535bfffda85439cc91000378886897489974dca620000000000"
  ],
  "home": [
   "There. Your road is on the map now.",
   3.09,
   "000126afff994210000000000001475329efffabb770100000000477359da788ba78fea400369bcbbca5200000000"
  ]
 },
 "orin": {
  "alert": [
   "Heads down!",
   1.06,
   "0001af8312104bffbaabb74100000000"
  ],
  "road": [
   "When the hammers stopped, I could hear my crew singing.",
   3.45,
   "45546675459fedcaa9958bccb57ffffb400202210000000000000008fc728e78559cfeda9deca33447fdb65556aca87753320000"
  ],
  "home": [
   "We melted down their chains. Made hinges for the school.",
   3.92,
   "000049db9beff714c84dffdb77aba614547764432111111000000000037bb9221113dfbbc866653223431004cf5789fe48ffefda54100000000000"
  ]
 },
 "kit": {
  "alert": [
   "Too many! Pull back!",
   1.788,
   "000000449d9924ffe4774210000000018efc12fed8410000000000"
  ],
  "road": [
   "I owe you a passage. Pick a star and I’ll sail you there.",
   3.91,
   "0006ffb7200bfea777769a81136de7222232110221000000000016b315933317ffffec86310005956adc423335befe844442597766431000000000"
  ],
  "home": [
   "First boat’s back. Every soul accounted for.",
   3.76,
   "000128ff955205fdb705412beec940011000000006fff73359763445334fffdca865432000000000571123bea521431000565545410000000"
  ]
 },
 "sela": {
  "alert": [
   "A spell! Take cover!",
   2.04,
   "0001ac51110008efffddcb995320000000138980022dffa1aaa75200000000"
  ],
  "road": [
   "There’s a page in my book for everyone we bring home.",
   2.79,
   "000009eb3ba00222cfcc746778cc820afc0111c8100fff67ffd88cc8778615b965458975422100000000"
  ],
  "home": [
   "I’ve run out of pages. Isn’t that wonderful?",
   2.79,
   "00008ed434cffd8eed6b5001278652355311111000000006fc68ddc2dff956dfc96c9100663100000000"
  ]
 }
};
const desk={x:298,y:0,z:-62};
let playing,previous=0;
function stop(){
 const s=playing;if(!s)return;
 playing=null;
 s.el?.remove();
 if(s.clip){s.clip.pause();s.clip.onerror=null;s.clip.removeAttribute('src');s.clip.load()}
}
function meeting(g,m){
 if(!g?.hub||!g.hubArt?.city||g.sparringRoom||g.riftHall||!m.allyBook?.selected)return;
 return {...desk,id:m.allyBook.selected};
}
function returned(g,m,party){
 const b=m.allyBook,t=b?.trip;
 if(!party&&t?.id&&!t.fallen&&!t.party&&t.where===String(g.frontierId||'road'+g.zone)&&g.ally?.id===t.id&&g.ally.hp>0&&!b.home.includes(t.id))b.home.push(t.id);
}
function allow(m){return m.soundOn!==false&&m.dialogueVoice!==false&&m.dialogueVol!==0&&!/[?&]mute=1\b/.test(location.search)}
function speak(g,m,id,key,now=performance.now()){
 if(!clips[id]?.[key]||document.hidden||playing)return false;
 if(key==='alert'&&now<previous)return false;
 const [words,duration,envelope]=clips[id][key];
 const el=document.createElement('div');el.id='allyLine';el.setAttribute('role','status');
 const who=document.createElement('strong');who.textContent=BFAllies.people[id].name;
 who.style.color=BFAllies.people[id].color;
 el.append(who,document.createTextNode(" "+words));document.body.append(el);
 const s=playing={id,key,g,el,duration,envelope,started:now,t:0,until:Math.max(2.1,words.length/17,duration+.37)};
 if(key==='alert')previous=now+52000;
 if(allow(m)){
  const clip=s.clip=new Audio();
  clip.volume=Math.min(1,Math.max(0,m.dialogueVol??.85));
  clip.preload='auto';clip.onerror=()=>{s.failed=true};clip.src='./company/'+id+'-'+key+'.mp3?v=2464';
  try{clip.play()?.catch(()=>s.failed=true)}catch{s.failed=true}
 }
 return true;
}
function where(g,m){
 const q=meeting(g,m);if(playing||!q||Math.hypot(q.x-g.p.x,q.z-g.p.z)>105)return;
 const h=BFAllies.people[q.id],b=m.allyBook,opened=b.home.includes(q.id),first=!b.talk.includes(q.id);
 const last=g._lastTalker===q.id?g._lastChat:null;
 const key=opened&&!first&&last!=='home'?'home':'road';
 return {...q,y:108,label:(key==='home'?'Back in Bellbridge · ':'Talk to ')+h.name,act:()=>{
  if(playing)return;
  const actual=key;
  if(speak(g,m,q.id,actual)){
   g._lastChat=actual;g._lastTalker=q.id;
   if(first){b.talk.push(q.id);return true}
  }
 }};
}
function mood(s,t){
 if(s.key==='alert')return s.id==='nell'||s.id==='sela'?'w':'f';
 if(s.key==='home')return t/s.duration>.57?'j':'r';
 return ({bren:'t',nell:'r',tess:'q',orin:'g',kit:'h',sela:'t'})[s.id];
}
function face(g,id){
 const s=playing;
 if(s?.g!==g||s.id!==id||s.t>=s.duration)return;
 const t=s.t,x=t*30,i=Math.floor(x),a=parseInt(s.envelope[i]||'0',16),b=parseInt(s.envelope[i+1]||'0',16);
 const open=(a+(b-a)*(x-i))/16;
 return {t,mood:mood(s,t),open,spread:.52+open*.39,beat:Math.min(1,open*1.28)};
}
function tick(g,m,clear,now=performance.now()){
 const s=playing;
 if(!clear||!g||document.hidden){if(s)stop();return}
 if(!s){
  const a=g.ally;
  if(!a||g.hub||a.dead||!a.warning||a.warning<g.time)return;
  a.warning=0;speak(g,m,a.id,'alert',now);return;
 }
 if(s.g!==g||g.p.dead||(g.hub?m.allyBook.selected!==s.id||Math.hypot(g.p.x-desk.x,g.p.z-desk.z)>210:!g.ally||g.ally.dead||g.ally.id!==s.id))return stop();
 const clip=s.clip,wall=(now-s.started)/1000;
 if(clip&&!s.failed&&!clip.ended&&(!allow(m)||wall>1.3&&clip.currentTime===0)){
  clip.pause();s.failed=true;
 }
 if(clip&&!s.failed&&!clip.ended){
  s.t=clip.currentTime;
  if(s.t>0)s.lag=wall-s.t;
 }else s.t=wall-(s.lag||0);
 if(s.t>=s.until||wall>s.until+2.2)stop();
}
const api={clips,face,speak,where,meeting,returned,tick,stop,
 get speaking(){
  const clip=playing?.clip;
  return !!clip&&!playing.failed&&!clip.paused&&!clip.ended&&!clip.muted&&clip.volume>0&&clip.currentTime>0;
 }
};
if(typeof module!=='undefined')module.exports=api;else root.BFAllyLines=api;
})(globalThis);
