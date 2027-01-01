const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');let n=0;const ok=(v,m)=>{assert(v,m);n++;};
const source=fs.readFileSync('public/3d/index.html','utf8'),bindSource=source.slice(source.indexOf('const KEYACTIONS='),source.indexOf('/* Is the level editor open?'));
function bindings(keybinds){const c={meta:{keybinds},window:{addEventListener(){}},document:{addEventListener(){}},updateHudKeys(){}};vm.createContext(c);vm.runInContext(bindSource,c);return c;}
for(const old of [undefined,{bag:['Tab','KeyB']},{bag:['Tab']}]){const c=bindings(old);ok(c.meta.keybinds.bag.join()==='KeyB','fresh and former default bag becomes B');ok(vm.runInContext("keyAction('Tab')==='pause'&&keyAction('KeyB')==='bag'&&keyAction('KeyQ')===null",c),'Tab menu, B bag, Q reserved');}
let c=bindings({bag:['KeyI'],journal:['Tab']});ok(c.meta.keybinds.bag[0]==='KeyI'&&c.meta.keybinds.journal[0]==='Tab'&&!c.meta.keybinds.pause.length,'custom bindings kept without stealing Tab');c=bindings({bag:['Tab','KeyI']});ok(c.meta.keybinds.bag.join()==='Tab,KeyI'&&!c.meta.keybinds.pause.length,'custom two-key bag preserved');
function element(){
 const parts={};
 return {hidden:false,dataset:{},setAttribute(){},append(){},replaceChildren(){},remove(){},querySelector(q){return parts[q]??=element()}};
}
let panel;
const env={window:{innerWidth:1366,__BF3:{meta:{classId:'mage'}}},document:{createElement:element,body:element(),head:element()}};
vm.runInNewContext(fs.readFileSync('public/3d/guided-tutorial.js','utf8'),env);
env.document.body.append=node=>{panel=node};
const a=env.window.BFGuidedTutorial,g={trial:'mage',p:{x:0,z:0,weapon:{chg:true}},enemies:[]};
function tick(input={},mode='play',dt=.1){return a.tick(g,mode,dt,input,{hint:k=>k})}
a.start(g);ok(tick()===false&&!a.blocksPointerLock,'control from first frame, mouse look available');
ok(a.state.id==='move'&&g._tutorialSafe,'no welcome slide, brief safety at spawn');
tick({jumpEdge:true});tick({dodgeEdge:true});tick({attack:true});
ok(!g._tutorialSafe,'attack wakes enemies immediately');
g.p.z=34;tick({},'pause',2);ok(a.state.id==='move','hidden hint clock stops in menus');
tick({},'play',1.6);ok(a.state.id==='charge','actions tried early count, even before their prompt');
g.p.charging=true;tick({},'play',1.6);ok(a.state.id==='watching','no modal when basics complete');
a.skill(g);tick();ok(a.state.id==='skill','new skill practice');
g.hasKey=true;a.keyFound(g);tick({},'play',2);ok(a.state.id==='key','vault hint when carrying a key');
g.hasKey=false;g.portal={};tick({},'play',2);ok(a.state.id==='exit','exit replaces old hints');
a.stop();ok(!a.state&&!g._tutorialSafe,'dismiss exits safely');
// The live rescue teaches actions at the beam and first raider. It no
// longer advances through a fixed sequence of cards while the player waits.
const guard={x:680,z:0,hp:40,maxHp:40,active:true};
const home={rescue:{father:{x:260,z:0},freed:false,guards:[guard]},p:{x:0,z:0,hp:100,maxHp:100,weapon:{cls:'ranged',chg:true}},enemies:[guard]};
let items=0;
const api={hint:k=>k==='attack'?'V / Left Click':k,aimView:()=>true,itemCount:()=>items,hasSkill:()=>true,stance:()=>false};
const step=(input={},dt=.5)=>a.tick(home,'play',dt,input,api);
a.start(home);
ok(step({},.1)===false&&a.state.id==='move'&&!home._tutorialSafe,'rescue gives immediate control');
home.p.x=30;step({attack:true},2);ok(a.state.id==='move','an early attack cannot skip the rescue');
home.camYaw=-Math.PI/2;step();step({},3);ok(a.state.id==='camera','face away from Thomas to get camera help');
home.p.x=180;step();ok(a.state.id==='interact','beam in reach takes priority');
home.rescue.freed=true;step();ok(a.state.id==='escape','follow Thomas before combat');
home.camYaw=Math.PI/2;home.p.x=420;step();
ok(a.state.id==='attack'&&panel.querySelector('.hintKeys').dataset.labels==='V','first raider shows the active attack key');
step({attack:true},2);ok(a.state.id==='attack','a missed tap keeps the direction visible');
guard.hp-=10;step();ok(a.state.id==='dodge','a real hit advances to dodge');
step({dodgeEdge:true});ok(!a.state,'the Mage has no sword guard lesson');
api.stance=()=>true;step();ok(a.state.id==='guard','guard hint requires a weapon that supports it');
home.p.guardHeld=true;step();ok(!a.state,'guard input counts immediately');
guard.dead=true;step();ok(a.state.id==='regroup','return to the villagers');
home.rescue.escaped=true;home.p.hp=80;step();ok(a.state.id==='vitals','lost health makes the HUD lesson relevant');
step({},11);ok(a.state.id==='tracking','journal after the rescue');
items++;step();ok(a.state.id==='gear','a new item prompts the bag');
step({},11);ok(a.state.id==='tracking','finish the journal hint interrupted by the drop');
step({},11);ok(!a.state,'no fixed checklist after contextual hints');
guard.dead=false;step();ok(a.state.id==='skills','a usable skill during combat');
home.p.skillCd=[2];step();ok(!a.state,'using a skill ends the hint');
ok(source.includes("keyAction(e.code)==='pause'&&['play','pause'].includes(mode)"),'menu key is guarded to play and main menu');ok(source.includes('data-action-hint="pause">Tab'),'HUD menu hint follows binding');
console.log(n+' onboarding controls, activity and nonblocking hints passed.');
