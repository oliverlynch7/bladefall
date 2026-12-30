const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const html=fs.readFileSync('public/3d/index.html','utf8');const zones=html.slice(html.indexOf('const ZONES=['),html.indexOf('const TIERBAND='));const entry=html.slice(html.indexOf('function enterZone('),html.indexOf('function loadArea(){'));
let checkpoints=[],broadcasts=[],banks=0,checks=0;const noop=()=>{};const context={meta:{zoneDone:{},hero:{level:20},gold:1234},MP:{active:false,onEnter:z=>broadcasts.push([z,context.G.area])},document:{},G:null,queueLevelUp:2,queueSubclass:true,mode:'menu',setTimeout:noop,freshFromSnapshot:p=>({...p}),freshPlayer:()=>({level:1}),newG:(p,o)=>({p,...o}),effMaxHp:()=>100,bankNow:()=>banks++,loadArea:()=>{context.G.areaName='loaded'},captureCampaignCheckpoint:()=>checkpoints.push([context.G.zone,context.G.area]),areaQuests:()=>[],showOverlay:noop,showGameUI:noop};for(const key of ['initAudio','recomputeArmor','persist','checkAchievements','musicForScene','skillbarUpdate','hudUpdate','zoneCardMaybe','hazToast','questUpdate'])context[key]=noop;
// Replay enters through the same ally and hub checks as a first visit.
let allyStarts=0;
context.window={};
context.BFAllies={start(g,m,active){
 assert.equal(g,context.G);assert.equal(m,context.meta);assert.equal(active,context.MP.active);
 allyStarts++;
}};
vm.createContext(context);vm.runInContext(zones+';this.ZONES=ZONES;function zoneOf(i){return ZONES[i]}\n'+entry,context);
for(let zi=0;zi<context.ZONES.length;zi++){const z=context.ZONES[zi];for(const area of [0,1,-1]){context.meta.zoneDone[z.id]=true;context.enterZone(zi,area);assert.equal(context.G.area,area);assert.deepEqual(checkpoints.at(-1),[zi,area]);assert.equal(context.meta.gold,1234);checks+=3;}delete context.meta.zoneDone[z.id];context.enterZone(zi,1);assert.equal(context.G.area,0);context.enterZone(zi,-1);assert.equal(context.G.area,0);checks+=2;}
context.meta.zoneDone.outskirts=true;for(const area of [9,-2,1.5,NaN,'1']){context.enterZone(0,area);assert.equal(context.G.area,0);checks++;}delete context.meta.zoneDone.outskirts;context.MP.active=true;context.MP.isHost=false;context.enterZone(0,1,true);assert.equal(context.G.area,1);assert.deepEqual(broadcasts.at(-1),[0,1]);context.enterZone(0,-1,true);assert.equal(context.G.area,-1);context.MP.isHost=true;context.enterZone(0,-1,true);assert.equal(context.G.area,0);checks+=4;const before=banks;for(const zi of [-1,8,1.5,'0',NaN])assert.equal(context.enterZone(zi),false);assert.equal(banks,before);checks+=6;
assert(html.includes('openCampaignEntry(+r.dataset.z,openHubMenu)'));assert.equal(allyStarts,banks);
assert(html.includes('openCampaignEntry(g.zi,wsResume,g)'));
assert(html.includes('openCampaignEntry(g.zi,wsResume,g,true)'));
assert(html.includes('enterZone(d.zone,d.area,true,d.qs)'));console.log(checks+' replay start, unlock, invalid input, checkpoint, earnings and guest sync checks passed');
