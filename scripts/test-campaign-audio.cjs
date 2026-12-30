// Run from the repo root with node scripts/test-campaign-audio.cjs. No audio device required.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const warnings=require('../public/3d/enemy-warning-sfx.js');
const detail=require('../public/3d/combat-detail-sfx.js');
const html=fs.readFileSync('public/3d/index.html','utf8');
const section=(a,b)=>html.slice(html.indexOf(a),html.indexOf(b,html.indexOf(a)));
const p={x:0,y:0,z:0},G={p,enemies:[]};
const actor=(fields={})=>({type:'grunt',ceKind:'briar_runner',ceState:'wind',ceSerial:1,
 ceClock:.7,x:160,y:0,z:0,hp:100,active:true,...fields});
const ready={enemywarn_grunt:{},enemyrelease_grunt:{},enemywarn_caster:{},enemyrelease_caster:{},cast2:{},heavyhit:{}};
const view=[1,0,0,0,0,1,0,0,0];
let events=[],at=0;
const play=(...args)=>{events.push(args);return true;};
function cue(fields={},options={}){
 events=[];
 warnings.campaign(actor(fields),G,{play,now:++at,buffers:ready,detail:true,view,...options});
 assert.ok(events.length<=1);
 return events[0];
}
const strike={ceState:'strike'};
assert.deepEqual(cue(),['enemywarn_grunt',1,.65]);
assert.deepEqual(cue({x:-160}),['enemywarn_grunt',1,-.65]);
assert.equal(cue({x:0,z:160},{view:[0,0,0,0,0,1,0,0,-1]})[2],-.65);
assert.deepEqual(cue(strike),['enemyrelease_grunt',1,.65]);
assert.deepEqual(cue({},{buffers:{}}),['atk2',.55,.65]);
assert.deepEqual(cue(strike,{buffers:{}}),['ma_stomp',.65,.65]);
assert.deepEqual(cue(strike,{detail:false}),['ma_stomp',.65,.65]);
assert.equal(cue({},{detail:false})[0],'enemywarn_grunt');
assert.equal(cue({x:750})[1],.5);
for(const fields of [{dead:true},{active:false},{x:NaN},{x:1200},{...strike,x:1800},{ceState:'recover'}])
 assert.equal(cue(fields),undefined);
const hex={type:'caster',briarRole:'hex',ceKind:'briar_hex',ceX:-160,ceZ:0,ceY:0};
assert.deepEqual(cue(hex,{shape:'circle'}),['enemywarn_caster',1,.65]);
assert.deepEqual(cue({...hex,...strike},{shape:'circle'}),['enemyrelease_caster',1,-.65]);
assert.equal(cue(hex,{buffers:{}})[0],'cast4');
assert.equal(cue({...hex,ceKind:'frost_ring'})[0],'cast2');
assert.equal(cue({...strike,ceKind:'shore'})[0],'heavyhit');
let attempts=0;
cue({},{play:()=>{attempts++;return null;}});
assert.equal(attempts,1,'no fallback after a muted request');
assert.equal(cue({},{play:()=>{throw Error('device');}}),undefined);
warnings.reset();
events=[];
for(let i=0;i<12;i++)for(const patch of [{},strike])
 warnings.campaign(actor(patch),G,{now:1,play,view,buffers:ready,detail:true});
assert.equal(events.length,6,'separate limit of three per phase');
warnings.reset();

// Drive the actual guest gate, both pose observers and the phase owner in order.
const window={BFEnemyWarnings:warnings},meta={tutOff:true};
const c={G,window,meta,document:{},VIEW:view,FXBUF:ready,performance:{now:()=>at*1000},playFx:play,
 BFCampaignElites:{kits:{briar_runner:{}},shape:()=> 'lunge',contains:()=>false},
 MP:{guest:()=>true},BFAllies:{ready:()=>false}};
vm.runInNewContext(section('function campaignAttackSound(','// Only the released attack exists'),c);
detail.configure({play,queue(){}});
function step(e,phase,dt){
 at+=dt;
 e.ceState=phase;
 c.updateCampaignElite(e,dt,p,1);
 warnings.tick(e,p,at,play);
 detail.tick(G,'play',false,at,true);
}
function prime(){
 const e=actor();events=[];G.enemies=[e];step(e,'hunt',1);
 return e;
}
for(const source of ['BFNarration','BFHubDialogue','BFAllyLines']){
 const e=prime();window[source]={speaking:true};
 for(let i=0;i<6;i++)step(e,'wind',.1);
 step(e,'strike',.1);step(e,'strike',.1);
 assert.deepEqual(events,[['enemywarn_grunt',1,.65],['enemyrelease_grunt',.55,.65]],source);
 window[source].speaking=false;
 step(e,'recover',1);e.ceSerial++;
 step(e,'wind',.6);step(e,'strike',.1);
 assert.deepEqual(events.slice(2),[['enemywarn_grunt',1,.65],['enemyrelease_grunt',1,.65]]);
}
let e=prime();
step(e,'strike',.1);assert.deepEqual(events,[],'missed warning, no guest release');
e=prime();step(e,'wind',.3);step(e,'strike',.1);
assert.equal(events.length,1,'short guest warning must not release');
e=prime();step(e,'wind',.6);step(e,'recover',.2);
assert.equal(events.length,1,'interrupted wind must not release');
e=prime();c.document.hidden=true;step(e,'wind',.6);step(e,'strike',.1);
c.document.hidden=false;step(e,'strike',.1);assert.deepEqual(events,[],'no replay on return');

// Audio graph fallback also covers browsers without stereo support.
let starts=0,out,pan;
const fxBus={},actx={
 createBufferSource:()=>({connect(){},start(){starts++;}}),
 createGain:()=>({gain:{},connect(o){out=o;}}),
 createStereoPanner:()=>({pan:pan={},connect(o){assert.equal(o,fxBus);}})
};
const sound={meta:{},window:{},FXDEF:warnings.definitions,FXBUF:ready,sOn:()=>true,actx,fxBus};
vm.runInNewContext(section('function playFx(','function loopFx('),sound);
sound.playFx('enemywarn_grunt',1,-.65);
assert.equal(out.pan,pan);assert.equal(pan.value,-.65);
sound.playFx('enemywarn_grunt',1);assert.equal(out,fxBus);
actx.createStereoPanner=()=>{throw Error('unavailable')};
sound.playFx('enemywarn_grunt',1,.65);assert.equal(out,fxBus);
delete actx.createStereoPanner;
sound.playFx('enemywarn_grunt',1,.65);assert.equal(out,fxBus);
sound.sOn=()=>false;sound.playFx('enemywarn_grunt',1,.65);assert.equal(starts,4);

// A subtitle alone is not a playing ally line.
let clip;
const ally={location:{search:''},document:{createElement:()=>({setAttribute(){},style:{},append(){},remove(){}}),
 createTextNode(){},body:{append(){}}},Audio:class{constructor(){clip=this;}play(){}pause(){}removeAttribute(){}load(){}},
 BFAllies:{people:{nell:{name:'Nell'}}}};
vm.runInNewContext(fs.readFileSync('public/3d/company-lines.js','utf8'),ally);
const lines=ally.BFAllyLines;
lines.speak(G,{},'nell','alert',1);
assert.equal(lines.speaking,false);
clip.currentTime=.02;assert.equal(lines.speaking,true);
clip.paused=true;assert.equal(lines.speaking,false);
clip.paused=false;clip.ended=true;assert.equal(lines.speaking,false);
lines.stop();assert.equal(lines.speaking,false);
console.log('Campaign cues passed for pose ownership, guest timing, direction, distance, fallback, voice and mute.');
