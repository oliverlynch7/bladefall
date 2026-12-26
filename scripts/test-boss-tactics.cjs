const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),T=require('../public/3d/boss-tactics.js'),M=require('../public/3d/marksman-encounter.js');let n=0;const ok=(x,m)=>{assert(x,m);n++},enemy=o=>({x:0,y:0,z:0,h:80,hp:1000,maxHp:1000,...o}),src={x:0,y:0,z:100};function hit(G,e,d=1e8,p=src,kind='direct'){const a=T.damage(G,e,p,d,kind);e.hp-=a;return a;}
// Every encounter responds to ordinary strikes and to existing status damage.
// Counters change the multiplier and are not a maximum spend per stun.
for(const kind of ['direct','status']){
 for(const [base,boost] of [
  [{bruteOrchard:true,bruteState:'hunt'},{bruteState:'stagger',bruteStaggers:1}],
  [{marksmanCrossing:true,markMoved:true,y:140},{markExposed:2}],
  [{fallenDuel:true,fallState:'hunt'},{fallState:'stagger'}],
  [{furnaceColossus:true},{fcExposed:8,_fcCool:1}],
  [{marbleGuardian:true},{mcExposed:7,mcFractures:1}],
  [{finalKing:true,akState:'approach',phase:1,akSeq:2},{akEnvSeq:2,akEnvPhase:1,akState:'recover',akClock:2}]
 ]){
  const e=enemy(base),a=hit({},e,100,src,kind);
  Object.assign(e,boost);
  const b=hit({},e,100,src,kind);
  ok(a>0&&a<b,'Mitigation and bonus '+kind+' '+JSON.stringify(base));
  ok(hit({},e,1e8,src,kind)===1000-a-b&&e.hp===0,'No arbitrary budget or overkill');
 }
 const marksman=enemy({marksmanCrossing:true,markMoved:false});
 ok(hit({},marksman,1e9,src,kind)===450&&hit({},marksman,10,src,kind)===0,'First nest threshold');
 const king=enemy({finalKing:true,phase:2,akStage:'fight2',akState:'wind'});
 ok(hit({},king,1e9,src,kind)===450&&hit({},king,10,src,kind)===0,'No skipping the summon');
 Object.assign(king,{akSummoned:true,akGuardCount:3,akState:'adds'});
 ok(hit({},king,100,src,kind)===38,'Escort reduces damage without a lockout');
 const G={hydraArena:{head:0,state:'wind',seq:1}},chain=enemy({hydraChain:true,hydraIndex:0});
 ok(hit(G,chain,100,src,kind)===34,'Taut restraint');
 G.hydraArena.head=2;ok(hit(G,chain,100,src,kind)===110,'Spare restraint can be attacked');
 Object.assign(G.hydraArena,{state:'recover',head:0});ok(hit(G,chain,100,src,kind)===250,'Pale joint offers the best leverage');
}
const sweep=enemy({finalKing:true,akStage:'fight1',phase:1,akState:'recover',akKind:'sweep',akClock:2,akSeq:3,yaw:Math.PI/2});
const kingRear={x:-100,y:0,z:0},kingFront={x:100,y:0,z:0};
ok(hit({},sweep,100,kingRear)===155&&hit({},sweep,100,kingFront)===40,'Flank before any counter');
sweep.akEnvSeq=2;sweep.akEnvPhase=1;sweep.akCounters=1;
ok(hit({},sweep,100,kingRear,'status')===76,'Directionless status respects the persistent fracture but cannot invent a flank');
ok(hit({},sweep,100,kingFront)===76,'Ward remains fractured past a single attack');
ok(hit({}, {...sweep,phase:2,akStage:'fight2',akSummoned:true},100,kingFront)===32,'New form has its own ward');
let e=enemy({marksmanCrossing:true,markMoved:true,markState:'aim',markTurns:1,y:140});
const close={x:0,y:140,z:-85};
ok(T.damage({},e,close,100)===165&&e.markState==='recover'&&e.markExposed>0,'Physical rear strike interrupts a drawn bow');
const shield=enemy({frostOfficer:'shield',offState:'hunt',yaw:0}),caster=enemy({frostOfficer:'caster',x:400,offState:'wind'}),rear={x:0,y:0,z:-100};
ok(T.damage({enemies:[shield,caster]},caster,src,100)===16,'Caster protected while near shield');caster.x=1200;
ok(T.damage({enemies:[shield,caster]},caster,src,100)===175,'Separation breaks the link');
ok(T.damage({},shield,src,100)===17&&T.damage({},shield,null,100,'status')===17,'Frontal and directionless attacks respect shield');
ok(T.damage({},shield,rear,100)===175,'Rear attacks work during pursuit');
for(const e of [enemy({}),enemy({boss:true}),enemy({bruteOrchard:true,practice:true}),enemy({_peer:true}),enemy({bot:true})])ok(T.damage({},e,src,25)===25,'Ordinary/training/PvP untouched');
const shooter={x:0,y:100,z:0,h:80},aim={x:0,y:0,z:1000,h:54},cover={x:0,z:500,w:100,d:60,y0:0,h:160};ok(M.coverBlock(shooter,aim,[cover])===cover,'Real3D aim lane hits solid stone');ok(!M.coverBlock(shooter,{...aim,x:1000},[cover]),'Adjacent lane does not falsely count cover');ok(!M.coverBlock(shooter,aim,[{...cover,h:10}]),'Low slab cannot protect upper shot');
const html=fs.readFileSync('public/3d/index.html','utf8'),extract=name=>{const a=html.indexOf('function '+name+'('),b=html.indexOf('\n}',a);return html.slice(a,b+2)};const ctx={G:{area:-1,time:1,p:{},hydraArena:null},isCampaignAdventure:()=>true,BFBossTactics:T,addText(){},MP:{guest:()=>false},killEnemy:e=>e.dead=true};vm.createContext(ctx);vm.runInContext(extract('campaignBossDamage')+'\n'+extract('statusDamage'),ctx);e=enemy({marbleGuardian:true});ctx.statusDamage(e,100);ok(e.hp===988&&!e.dead,'Status respects the armor reduction');ctx.G.area=0;ctx.statusDamage(e,25);ok(e.hp===963,'Campaign ordinary area retains original status damage');
ok(html.includes('y:Number.isFinite(q?.ty)?q.ty:0'),'Host uses actual peer height for nest flank');ok(html.includes('owner.execute&&q&&!e.boss&&!e.hydraChain'),'Guest execution cannot delete campaign bosses');
for(const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g))if(!/\bsrc\s*=|type=["'](?:module|importmap)/.test(m[1])&&m[2].trim())new vm.Script(m[2]);
e=enemy({marbleGuardian:true,mcExposed:7,mcSeq:1,hp:1001,maxHp:1001});hit({},e);ok(e.hp===0,'An odd max HP leaves no phantom health');
const scaledKing=enemy({finalKing:true,akBaseHP:1000,hp:550,phase:2,akStage:'fight2',akState:'wind',partyHealthMul:1});
const scale={G:{enemies:[scaledKing]},MP:{active:true,isHost:true,pvp:false},isCampaignAdventure:()=>true,partyHpMul:()=>1.6};
vm.createContext(scale);vm.runInContext(extract('syncCampaignPartyHealth'),scale);scale.syncCampaignPartyHealth();
ok(scaledKing.akBaseHP===1600&&Math.abs(scaledKing.hp-880)<1e-8&&T.view(scale.G,scaledKing,src).state==='transition','Joining co-op preserves the summon threshold');
ok(html.includes('if(!owner.cid&&Number.isFinite(q?.pet?.ty))src.y=q.pet.ty'),'Remote pets use their own altitude for flanking');
console.log(n+' campaign boss armor, phase, status, cover, flank, co-op authority and isolation checks passed.');
