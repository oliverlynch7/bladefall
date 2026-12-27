const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),cp=require('node:child_process'),{performance}=require('node:perf_hooks');
const source=fs.readFileSync('public/3d/index.html','utf8'),before=cp.execFileSync('git',['show','7d3d2846:public/3d/index.html'],{maxBuffer:8e6}).toString();
let checks=0;function ok(v,label){assert(v,label);checks++;}
function cut(s,a,b){const start=s.indexOf(a),end=s.indexOf(b,start);assert(start>=0&&end>start,a);return s.slice(start,end);}
function fixture(s){const c={G:{hub:false,p:{hp:100}},window:{},mode:'play',backgroundMenuMode:null,console,toast(){},die(){c.deaths=(c.deaths||0)+1;},inShipwreck:()=>false};vm.createContext(c);vm.runInContext('mp=({'+cut(s,'  onGuestData(d){','  // ---- called from enterZone')+cut(s,'  doWipe(){','  survivalTick(dt)')+'});',c);Object.assign(c.mp,{myId:'guest',isHost:false,pvp:false,combatScene:()=>'current',reviveSelf:()=>{c.revives=(c.revives||0)+1;}});return c;}
const old=fixture(before);old.G.hub=true;old.mp.onGuestData({t:'wipe'});ok(old.G.p.dead,'baseline reproduces unscoped wipe killing a hub player');
for(const room of ['campaign','hub','hall','sparring','arena'])for(const scene of [undefined,'old','current']){
 const c=fixture(source);Object.assign(c.G,{hub:['hub','hall','sparring'].includes(room),riftHall:room==='hall',sparringRoom:room==='sparring'});c.mp.pvp=room==='arena';c.mp.onGuestData({t:'wipe',scene});const should=room==='campaign'&&scene==='current';ok(!!c.G.p.dead===should,room+' wipe '+scene);c.mp.onGuestData({t:'wipe',scene});ok((c.deaths||0)===(should?1:0),'duplicate wipe '+room+' '+scene);
}
for(const scene of [undefined,'old','current']){const c=fixture(source);c.mp.onGuestData({t:'revive',id:'guest',scene});ok((c.revives||0)===(scene==='current'?1:0),'revive requires current scene '+scene);c.mp.onGuestData({t:'revive',id:'other',scene});ok((c.revives||0)===(scene==='current'?1:0),'only target receives revive '+scene);}
ok(!source.includes("c.send({t:'wipe'})"),'all outgoing wipes are scene-stamped');

function boat(s,permadeath=true){
 const c=fixture(s),packets=[],crossing=require('../public/3d/ship-crossing.js');
 const voyage=c.G.voyage=crossing.create({epoch:'test',crew:[{id:'mate'}]});
 Object.assign(voyage,{failed:true,hull:0});
 Object.assign(c.mp,{active:true,isHost:true,conns:[{open:true,send:d=>packets.push(d)}]});
 Object.assign(c,{MP:c.mp,isPermadeath:()=>permadeath,BFShipCrossing:{current:crossing.current,rescue:crossing.rescue,reconcileCrew(){},advance(){},drain:()=>[{type:'failed'}]},briarId:()=> 'local',voyageCrew:()=>[],voyageHud(){},questUpdate(){}});
 vm.runInContext(cut(s,'function voyageTick(dt){','function buildLongAscent()'),c);
 c.voyageTick(.016);return {packets,deaths:c.deaths,voyage};
}
const normalBoat=boat(source,false);
ok(normalBoat.voyage.skiff>0&&!normalBoat.voyage.failed&&!normalBoat.deaths&&!normalBoat.packets.length,'normal sailing loss triggers skiff rescue without a wipe');
const oldBoat=boat(before),newBoat=boat(source);ok(oldBoat.packets.length===2&&oldBoat.packets.some(d=>!d.scene),'baseline reproduces duplicate unstamped boat wipe');ok(newBoat.packets.length===1&&newBoat.packets[0].scene==='current'&&newBoat.deaths===1,'actual voyage failure emits one scene-bound wipe');

const host={G:{p:{},hub:false},window:{},console};vm.createContext(host);vm.runInContext('mp={conns:[],placeMsg:()=>null,combatScene:()=>"current",routeRevive(){this.routes=(this.routes||0)+1;},'+cut(source,'  wireGuest(c){','  broadcast(){')+'};',host);const handlers={};host.mp.wireGuest({_pid:'guest',on:(key,fn)=>handlers[key]=fn});handlers.open();for(const scene of [undefined,'old','current'])handlers.data({t:'revive',id:'host',scene});ok(host.mp.routes===1,'host rejects unscoped and old-scene revive requests');
// Compare actual visibility updaters with the previous release; includes large stair/bank bounds.
const craftNow=fs.readFileSync('public/3d/campaign-craft-scene.js','utf8'),craftOld=cp.execFileSync('git',['show','7d3d2846:public/3d/campaign-craft-scene.js']).toString();
let splits=0;function craft(s){const groups=Array.from({length:461},(_,i)=>{const x=(i%23-11)*500,z=(Math.floor(i/23)-10)*500,cell=(x/500)+','+(z/500);return {cell:{split:q=>{splits++;return cell.split(q)}},cx:x+250,cz:z+250,broad:i%5===0,mesh:{boundingSphere:{center:{x,z},radius:350+i}}};});const c={active:{groups,animated:[],occluders:[],counts:{}},window:{__BF3:{G:{}},__BF_META:()=>({quality:'high'})},updateCampaignOccluders(){},Math};vm.createContext(c);vm.runInContext(cut(s,'export function updateCampaignCraft(w){','function exposeCraftApi').replace('export ',''),c);return c;}
const a=craft(craftOld),b=craft(craftNow);for(let i=0;i<180;i++){const w={p:{x:Math.sin(i)*6000,z:Math.cos(i*1.7)*6000}};a.updateCampaignCraft(w);b.updateCampaignCraft(w);for(let j=0;j<461;j++)ok(a.active.groups[j].mesh.visible===b.active.groups[j].mesh.visible,'craft culling parity');}
splits=0;a.updateCampaignCraft({p:{x:0,z:0}});const oldSplits=splits;splits=0;b.updateCampaignCraft({p:{x:0,z:0}});const newSplits=splits;ok(oldSplits===461&&newSplits===0,'461 cell decodes removed per frame');
function bench(c){const t=performance.now();for(let i=0;i<1000;i++)c.updateCampaignCraft({p:{x:i%700,z:-1440}});return performance.now()-t;}bench(a);bench(b);const timing={beforeMs:bench(a),afterMs:bench(b)};
const nowKeep=fs.readFileSync('public/3d/keep-art.js','utf8');ok(!cut(nowKeep,'export function updateKeep(w){','window.__keepObstacleDrawn').includes("cell.split"),'Keep culling does not reparse cell strings');
const {imports}=JSON.parse(source.match(/<script type="importmap">([^<]+)/)[1]);
for(const name of ['campaign-craft-scene','keep-art','outskirts-art']){
 const s=fs.readFileSync('public/3d/'+name+'.js','utf8');
 ok(s.includes('matrixAutoUpdate=false'),'static batch transform frozen '+name);
 const path='./'+name+'.js?v=',mapped=imports[path+'2342'];
 ok(mapped===path+(name==='campaign-craft-scene'?'2343':'2459')&&!imports[mapped],'one cache remap for '+name);
}
console.log(JSON.stringify({checks,oldCellDecodes:oldSplits,newCellDecodes:newSplits,syntheticUpdaterTiming:timing,pass:true}));
