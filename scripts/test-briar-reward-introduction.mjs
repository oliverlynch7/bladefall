import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import * as T from '../public/3d/three.module.js';
const threeURL=new URL('../public/3d/three.module.js',import.meta.url).href;
const moduleURL=s=>'data:text/javascript;base64,'+Buffer.from(s).toString('base64');
const utilsURL=moduleURL(fs.readFileSync('public/3d/jsm/utils/BufferGeometryUtils.js','utf8').replace("from 'three'",'from '+JSON.stringify(threeURL)));
const cofferURL=moduleURL(fs.readFileSync('public/3d/coin-coffer3d.js','utf8').replace(/'\.\/chest-exit\.js[^']*'/,JSON.stringify(new URL('../public/3d/chest-exit.js',import.meta.url).href)).replace("'./three.module.js'",JSON.stringify(threeURL)).replace("'./jsm/utils/BufferGeometryUtils.js'",JSON.stringify(utilsURL)));
const {createCoinCoffer,animateCoinCoffer}=await import(cofferURL);
const first=createCoinCoffer(),second=createCoinCoffer();let vertices=0,meshes=0;first.root.traverse(n=>{if(n.isMesh){meshes++;vertices+=n.geometry.attributes.position.count;for(const v of n.geometry.attributes.position.array)assert(Number.isFinite(v));}});assert(vertices<15000);assert(meshes<=8);const bounds=new T.Box3().setFromObject(first.root);assert(Math.abs(bounds.min.y)<.001);assert(bounds.max.x-bounds.min.x>50);assert(first.root.userData.currencyOnly);for(let i=0;i<40;i++)animateCoinCoffer(first,true,1/60);assert(Math.abs(first.lid.rotation.x+1.75)<.001);assert(!first.coins.visible);assert(Math.abs(second.lid.rotation.x)<.001);assert(second.coins.visible);
let current,held,enters=0,saves=0,resumes=0;const meta={},document={addEventListener(){}};const window={};const ctx={window,document,BFHubDialogue:{active:null,present(n,a,source,view){held={n,a,source,view};if(!this.active){this.active=held;a.enter();}},close(){const a=held.a;this.active=null;a.leave();}}};vm.createContext(ctx);vm.runInContext(fs.readFileSync('public/3d/rift-welcome.js','utf8'),ctx);const api={meta,current:()=>current,hint:()=> 'I',spot:()=>({x:50,z:50,y:0}),enter:()=>enters++,save:()=>saves++,resume:()=>resumes++};const make=()=>({p:{x:0,y:0,z:0},riftWelcomePending:{region:'Briar Town',className:'Berserker'}});current=make();assert(!window.BFRiftWelcome.tick(current,'npc',api));assert(current.riftWelcomePending);assert(window.BFRiftWelcome.tick(current,'play',api));assert.equal(enters,1);assert(current.riftSpirit);assert(held.view.text.includes('both parts'));held.a.choose();assert(held.view.text.includes('Berserker'));assert(held.view.text.includes('Finish this area'));window.BFRiftWelcome.close();assert.equal(saves,1);assert.equal(resumes,1);assert(meta.riftWelcomeSeen);assert(!current.riftSpirit);
const otherMeta={},other=make();current=other;const a2={...api,meta:otherMeta};assert(window.BFRiftWelcome.tick(other,'play',a2));current=make();window.BFRiftWelcome.tick(current,'play',a2);assert(!otherMeta.riftWelcomeSeen,'a world change cannot acknowledge a lesson for the wrong world');assert.equal(resumes,1,'stale lesson must not resume a new screen');
// Drive the public tutorial controller rather than matching its former internal lesson array.
let panel;
function element(){
 const children=new Map();
 return {dataset:{},setAttribute(){},remove(){},replaceChildren(...nodes){this.nodes=nodes},
  querySelector(k){if(!children.has(k))children.set(k,element());return children.get(k)}};
}
const tut={window:{__BF3:{meta:{}},innerWidth:1280},document:{head:{append(){}},createElement:element,body:{append(node){panel=node}}}};
vm.runInNewContext(fs.readFileSync('public/3d/guided-tutorial.js','utf8'),tut);
const guide=tut.window.BFGuidedTutorial;
for(const chg of [null,'burst']){
 const g={trial:true,p:{x:0,z:0,weapon:{chg}}};
 const step=(id,input={})=>{
  assert.equal(guide.tick(g,'play',1.6,input,{hint:k=>k==='attack'?'Z':k}),false);
  assert.equal(guide.state?.id??null,id);
 };
 guide.start(g);
 step('move');g.p.x=30;step('jump');step('attack',{jumpEdge:true});step('dodge',{attack:true});
 step(chg?'charge':'watching',{dodgeEdge:true});
 if(chg){
  assert.match(panel.querySelector('.hintWords').textContent,/Hold.*release/);
  assert.equal(panel.querySelector('.hintKeys').nodes[0].textContent,'Z');
  g.p.charging=true;step('watching');
 }
 assert(panel.hidden&&!g._tutorialSafe,'the optional lesson never gates further play');
}
const book=JSON.parse(fs.readFileSync('public/3d/story/briar-foundation.json','utf8'));assert(book.nodes['briar.mara.heal'].text.includes('supply table'));assert(book.nodes['briar.mara.supplies'].text.includes('front door'));assert(!book.nodes['briar.mara.supplies'].text.includes('back entrance'));
console.log(`Coin coffer: ${vertices} finite vertices, ${meshes} meshes, independent hinge/coins. Local spirit, stale-world safety and optional weapon-aware charge lessons pass.`);
