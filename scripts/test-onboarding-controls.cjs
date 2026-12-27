const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');let n=0;const ok=(v,m)=>{assert(v,m);n++;};
const source=fs.readFileSync('public/3d/index.html','utf8'),bindSource=source.slice(source.indexOf('const KEYACTIONS='),source.indexOf('/* Is the level editor open?'));
function bindings(keybinds){const c={meta:{keybinds},window:{addEventListener(){}},document:{addEventListener(){}},updateHudKeys(){}};vm.createContext(c);vm.runInContext(bindSource,c);return c;}
for(const old of [undefined,{bag:['Tab','KeyB']},{bag:['Tab']}]){const c=bindings(old);ok(c.meta.keybinds.bag.join()==='KeyB','fresh and former default bag becomes B');ok(vm.runInContext("keyAction('Tab')==='pause'&&keyAction('KeyB')==='bag'&&keyAction('KeyQ')===null",c),'Tab menu, B bag, Q reserved');}
let c=bindings({bag:['KeyI'],journal:['Tab']});ok(c.meta.keybinds.bag[0]==='KeyI'&&c.meta.keybinds.journal[0]==='Tab'&&!c.meta.keybinds.pause.length,'custom bindings kept without stealing Tab');c=bindings({bag:['Tab','KeyI']});ok(c.meta.keybinds.bag.join()==='Tab,KeyI'&&!c.meta.keybinds.pause.length,'custom two-key bag preserved');
function element(){
 const parts={};
 return {hidden:false,dataset:{},setAttribute(){},append(){},replaceChildren(){},remove(){},querySelector(q){return parts[q]??=element()}};
}
const env={window:{__BF3:{meta:{classId:'mage'}}},document:{createElement:element,body:element(),head:element()}};
vm.runInNewContext(fs.readFileSync('public/3d/guided-tutorial.js','utf8'),env);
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
const guard={x:680,z:0,hp:40,active:true},home={rescue:{freed:false,guards:[guard]},p:{x:0,z:0,weapon:{chg:true}},enemies:[guard]};
const step=(input={},dt=.5)=>a.tick(home,'play',dt,input,{hint:k=>k});
a.start(home);
ok(step({},.1)===false&&a.state.id==='watching'&&!home._tutorialSafe,'rescue starts quiet with immediate control');
step();ok(a.state.id==='move','movement for an idle player');
home.p.x=30;step({},2);ok(a.state.id==='camera','teach the camera after movement');
home.interact={label:'Lift the beam'};step({},2);ok(a.state.id==='interact','a nearby rescue action takes priority');
home.rescue.freed=true;home.interact=null;step({},2);ok(a.state.id==='camera','return to camera guidance away from guards');
home.p.x=420;step({},2);ok(a.state.id==='attack','teach attack only on approaching active raiders');
step({attack:true},2);home.rescue.escaped=true;
for(const id of ['tracking','vitals','dodge','guard','jumping','skills','gear','advance','menu']){
 step({},10);ok(a.state?.id===id,'learn '+id+' without blocking movement');
}
step({},10);ok(!a.state,'lessons end after the course');
home.p.x=0;home.rescue.freed=false;home.rescue.escaped=false;a.start(home);
home.p.x=50;step({attack:true});ok(a.state.id==='camera','moving early skips the movement hint');
ok(source.includes("keyAction(e.code)==='pause'&&['play','pause'].includes(mode)"),'menu key is guarded to play and main menu');ok(source.includes('data-action-hint="pause">Tab'),'HUD menu hint follows binding');
console.log(n+' onboarding controls, activity and nonblocking hints passed.');
