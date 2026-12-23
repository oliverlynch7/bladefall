// Timed against the audio clock, independent of the simulation tick.
// Muting, pausing and dialogue cut the live buses, including lingering tails.
(function(root){
'use strict';
let engine=null;
const notes={warrior:49,paladin:61,monk:74,ranger:79,mage:81,reaper:44,skylancer:88,pyromancer:52,pirate:41,ninja:76,bladedancer:86,necromancer:39,warlock:46,beastmaster:67,stormcaller:70,chronomancer:93,berserker:37};
const material=['grass','sand','stone','snow','iron','wood','marble','stone'];
function create(c,out,noise){
 const score=c.createGain(),effects=c.createGain(),limit=c.createDynamicsCompressor();
 limit.threshold.value=-14;limit.ratio.value=5;score.connect(limit);effects.connect(out);limit.connect(c.destination);
 score.gain.value=effects.gain.value=0;
 let fire=0,foot=0,nextBeat=0,call=0,storm=0,bird=0,step=0,pulse=0,oldPhase=0,oldScene,desire=0;
 const duck=(b,v)=>{if(b._gain===v)return;b._gain=v;b.gain.cancelScheduledValues(c.currentTime);b.gain.setTargetAtTime(v,c.currentTime,.035)};
 function voice(bus,shape,hz,end,len,vol,pan=0,delay=0,attack=.006){
  if(!vol||!bus._gain)return;
  const t=c.currentTime+delay,amp=c.createGain();
  amp.gain.setValueAtTime(.0001,t);amp.gain.exponentialRampToValueAtTime(vol,t+attack);amp.gain.exponentialRampToValueAtTime(.0001,t+len);
  let s;
  if(shape==='air'){
   s=c.createBufferSource();s.buffer=noise;s.loop=true;
   const filter=c.createBiquadFilter();filter.type='bandpass';filter.Q.value=1.5;
   filter.frequency.setValueAtTime(hz,t);filter.frequency.exponentialRampToValueAtTime(end,t+len);
   s.connect(filter);filter.connect(amp);
  }else{
   s=c.createOscillator();s.type=shape;s.frequency.setValueAtTime(hz,t);s.frequency.exponentialRampToValueAtTime(end,t+len);s.connect(amp)
  }
  if(c.createStereoPanner&&pan){const spread=c.createStereoPanner();spread.pan.value=Math.max(-1,Math.min(1,pan));amp.connect(spread);spread.connect(bus)}
  else amp.connect(bus);
  s.start(t);s.stop(t+len+.02);
 }
 const point=(g,q)=>{
  const p=g.p,dx=q.x-p.x,dz=q.z-p.z,d=Math.hypot(dx,dz),a=g.camYaw??p.yaw;
  return [(dx*Math.cos(a)-dz*Math.sin(a))/Math.max(90,d),1/(1+d/280)];
 };
 function event(g,id,q,m){
  if(!g||!effects._gain)return;
  const [pan,v]=point(g,q||g.p),t=c.currentTime;
  if(id==='strike'||id==='guard'){
   if(t<fire)return;
   fire=t+.067;
   const metal=id==='guard'||q.frostOfficer==='shield'||q.role==='shielder'||/knight|armor|sentinel|officer/.test(q.type);
   const stone=q.marbleGuardian||q.furnaceColossus;
   voice(effects,'air',metal?4700:stone?1550:870,metal?2100:200,.17,.21*v,pan);
   if(metal)for(let i=0;i<3;i++)voice(effects,'sine',[842,1666,2450][i],810*(i+1),.46-i*.09,.038*v/(i+1),pan);
   else voice(effects,'triangle',stone?185:133,42,.24,.13*v,pan);
  }else if(id==='cast'){
   const f=440*2**(((notes[m]||60)-69)/12);
   for(let i=0;i<3;i++)voice(effects,i?'sine':'triangle',f*(i+1)*.82,f*(i+1)*1.35,.37,.032/(1+i),.26*(i-1),i*.047);
  }else if(id==='bond'||id==='bell'){
   for(let i=0;i<4;i++){const f=[293.66,440,587.33,880][i];voice(effects,'sine',f,f,.92,.065*v,pan,.09*i)}
  }
 }
 function mix(music,sfx){duck(score,music||0);duck(effects,sfx?1:0)}
 function tick(g,m,on){
  const p=g.p,t=c.currentTime,w=g._wild;
  if(oldScene!==g.enemies){oldScene=g.enemies;oldPhase=pulse=0;nextBeat=0;desire=0}
  if(!score._gain&&!effects._gain)return;
  const ground=p.onGround&&Math.hypot(p.vx,p.vz)>27&&!p.dragonRide;
  if(ground&&t>foot){
   const surface=g.area===1&&g.zone===0?'grass':material[g.zone]||'stone';
   const [f,v]=({grass:[1330,.11],sand:[2220,.09],stone:[740,.16],snow:[3400,.16],iron:[2100,.18],wood:[410,.14],marble:[1030,.14]})[surface];
   const side=step++%2?.19:-.19;
   voice(effects,'air',f,270,.19,v,side);
   voice(effects,'triangle',surface==='wood'?219:117,63,.11,.043,side);
   if(surface==='iron'||surface==='marble')voice(effects,'sine',f*.83,f*.81,.18,.011,side,.03);
   if(w?.rain>.5)voice(effects,'air',570,1720,.13,.14,side,.055);
   foot=t+Math.min(.4,Math.max(.19,46/Math.hypot(p.vx,p.vz)));
  }
  if(t>bird&&w?.sky){
   bird=t+4.3+Math.sin(g.time);
   const side=Math.sin(g.time*.54);
   if(w.night>.55){for(let i=0;i<3;i++)voice(effects,'sine',3900,4080,.09,.006,side,i*.12)}
   else if(g.zone===0||g.zone===5){for(let i=0;i<2;i++)voice(effects,'sine',g.zone?920:1940,g.zone?510:3250,.34,.009,side,i*.2,.06)}
  }
  if(w?.rain>.78&&t>storm){storm=t+11;voice(effects,'air',95,37,2.6,.36,.55,.36,.25);voice(effects,'sine',69,33,1.5,.05,.35,.4,.18)}
  if(t<nextBeat)return;
  const boss=g.boss&&!g.boss.dead&&g.boss.hp>0&&g.boss.active?g.boss:null;
  let n=0,lead;
  for(const e of g.enemies)if(!e.dead&&e.active&&Math.hypot(e.x-p.x,e.z-p.z)<470){n++;if(e.shotW||e.windT||e.meleeW)lead=e}
  if(n>1&&lead&&t>call){
   const [a,v]=point(g,lead);call=t+5.6;
   for(let i=0;i<2;i++)voice(effects,'triangle',i?320:236,i?198:302,.2,v*.035,a,i*.125,.015);
   voice(effects,'air',620,270,.31,.085*v,-a,.56);
  }
  const phase=boss?Math.max(1,Math.min(3,boss.phase||1)):0;
  desire+=((phase?.8+.08*phase:Math.min(.73,n*.24))-desire)*.34;
  const speed=phase?92+9*phase:86;
  nextBeat=t+30/speed;
  if(!score._gain||desire<.11){pulse=0;oldPhase=0;return}
  const bar=pulse++%8,accent=phase!==oldPhase&&phase>0;oldPhase=phase;
  const v=desire*(accent?1.24:1);
  if(accent||bar===0||bar===4||phase>=2&&bar===6){
   voice(score,'sine',124,42,.52,.134*v);
   voice(score,'air',355,70,.41,.124*v);
   if(accent)voice(score,'air',4500,720,1.66,.11*v,.18,.05,.09);
  }
  if(phase&&bar%2===0){
   const base=[73.42,82.41,65.41,55,73.42,49,65.41,55][g.zone]||55;
   for(const [i,f] of [base,base*1.5,base*2.006].entries())voice(score,'triangle',f,f,.55,v*.018,i*.45-.45,0,.055);
  }
  if(bar%4===2||phase===3)voice(score,'air',2400,510,.21,v*.082,bar>3?-.35:.35);
 }
 mix(0,false);return {tick,event,mix};
}
function run(g,m,c,out,noise,music,enabled){
 if(!c||!out||!noise||!c.createDynamicsCompressor)return;
 engine??=create(c,out,noise);
 engine.mix(music,enabled);
 if(g&&(music||enabled))engine.tick(g,m,true);
}
root.BFScoring={create,run,event:(...args)=>engine?.event(...args),silence:()=>engine?.mix(0,false)};
})(globalThis);
