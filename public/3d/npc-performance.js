// One speaker owns the dialogue channel. The audio clock handles seeks, pauses
// and replay, even when the simulation is paused for a story choice.
(function(global){
 const ids={warden_shade:'shade',beth_brother:'bethBrother',smith:'anvil',stylist:'keeper'};
 const canon=id=>ids[id]||id;
 let current,bank,request;
 function warm(){
  return request??=fetch('./npc-voices/performance.json?v=2421h').then(r=>r.json()).then(data=>bank=data).catch(()=>{request=null;});
 }
 // The studio may publish a different take for the same text. Analyse that
 // same-origin file without touching the audio element or its playback route.
 const studio=new Map();
 async function analyse(url){
  const response=await fetch(url,{signal:AbortSignal.timeout(6500)});
  if(!response.ok)throw Error('Recording unavailable');
  const decoder=new global.OfflineAudioContext(1,1,16000);
  const clip=await decoder.decodeAudioData(await response.arrayBuffer());
  const x=clip.getChannelData(0),frames=[],size=640;
  let peak=.0001;
  for(let start=0;start<x.length;start+=size){
   let sum=0,cross=0;
   const end=Math.min(x.length,start+size);
   for(let i=start;i<end;i++){sum+=x[i]*x[i];if(i>start&&x[i]*x[i-1]<0)cross++;}
   const rms=Math.sqrt(sum/size);
   peak=Math.max(peak,rms);frames.push([rms,Math.min(1,cross/115)]);
  }
  return frames.map(([rms,brightness])=>{
   const loud=Math.max(0,Math.min(1,1.15+.83*Math.log10(Math.max(1e-6,rms/peak))));
   return [loud*(.98-.73*brightness),brightness,loud*loud];
  });
 }
 function studioTrack(url){
  if(!global.OfflineAudioContext||!url?.startsWith('/voice-api/published/'))return null;
  if(!studio.has(url)){
   if(studio.size>=12)studio.delete(studio.keys().next().value);
   studio.set(url,analyse(url).catch(()=>{studio.delete(url);return null;}));
  }
  return studio.get(url);
 }
 function start(actor,id,node,audio=null){
  warm();
  const url=audio?.getAttribute?.('src')||node.recordedAudio||audio?.src||'';
  const take=current={actor:canon(actor),id,audio,text:node.text||'',src:url.split('?')[0].split('/').pop(),at:performance.now(),index:0};
  if(audio)studioTrack(url)?.then(frames=>{if(current===take)take.frames=frames;});
 }
 function stop(){current=null;}
 function boundary(index){if(current&&!current.audio){current.index=index;current.at=performance.now();}}
 function sample(id){
  const v=current;
  if(!v||v.actor!==canon(id))return null;
  const a=v.audio;
  if(a&&(a.paused||a.ended||a.seeking))return null;
  const dt=(performance.now()-v.at)*.001, t=a?a.currentTime:dt;
  const track=bank?.tracks[v.id],frame=t*(bank?.fps||25);
  let mood=track?.[2][0][1]||'d',beat=0;
  if(v.frames?.length){
   const i=Math.floor(t*25),[open,spread,level]=v.frames[i]||[0,.5,0];
   if(track){
    const atFrame=i*(v.length??=atob(track[1]).length)/v.frames.length;
    for(const [at,m] of track[2]){if(at>atFrame)break;mood=m;}
   }
   return {mood,open,spread,beat:level,t,line:v.id};
  }
  if(track&&a&&v.src===track[0]){
   const data=v.data??=atob(track[1]),i=Math.floor(frame),s=frame-i;
   for(const [at,m] of track[2]){if(at>i)break;mood=m;}
   const read=k=>data.charCodeAt(k)||0;
   const f=read(i),n=read(i+1);
   const blend=(shift,mask)=>(((f>>shift)&mask)*(1-s)+((n>>shift)&mask)*s)/mask;
   for(let k=-2;k<4;k++)beat+=(read(i+k)>>6)/18;
   return {mood,open:blend(0,15),spread:blend(4,3),beat,t,line:v.id};
  }
  // Use text pacing during studio decode or for device speech.
  const pos=a&&a.duration?t/a.duration*v.text.length:v.index+t*13;
  const ch=v.text[Math.floor(pos)%Math.max(1,v.text.length)]||' ';
  const open=/[\s,.?!:mbp]/i.test(ch)?0:/[aeiouy]/i.test(ch)?.8:.29;
  return {mood,open,spread:/[ou]/i.test(ch)?.1:.7,beat:open*.8,t,line:v.id};
 }
 function expression(id){return bank?.tracks[id]?.[2][0][1];}
 global.BFPerformance={warm,start,stop,boundary,sample,expression};
})(window);
