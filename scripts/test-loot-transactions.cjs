/* Run actual transaction functions with a small DOM adapter; not a browser/visual test. */
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync('public/3d/index.html','utf8').replace(/\r\n/g,'\n');
function fn(name){const start=source.indexOf('function '+name+'(');assert(start>=0,name);const end=source.indexOf('\nfunction ',start+10);return source.slice(start,end<0?undefined:end);}
const clone=o=>JSON.parse(JSON.stringify(o));
const weapon=(name='Found Sword')=>({name,rarity:'common',arche:'sword',art:'sword',cls:'melee',dmg:20,cd:.5,range:80,kb:0,affixes:[]});
function context(){
 const nodes={},events=[],old=weapon('Protected Sword');
 const ctx={meta:{hero:{weapon:old,level:20},stash:[],gold:1000,classId:'warrior',zoneDone:{castle:true}},G:{p:{weapon:old,gear:{}},hub:true,time:1},STASH_CAP:30,mode:'menu',RARITY:{common:{color:'#aaa',name:'Common'}},TRINKETIDS:['ring','amulet'],
 document:{getElementById:id=>nodes[id]||(nodes[id]={})},showOverlayHTML:html=>{ctx.html=html;},canWield:()=>true,canWieldRid:()=>true,rarityReq:()=>1,classFamilyOk:()=>true,monkBlocksWeapons:()=>false,refuseOffclass:()=>events.push('offclass'),isIntrinsicLoot:w=>!!w?.intrinsic,
 damageTypeHTML:()=>'',itemAv:()=>'',elementColor:()=>'',actionIcon:()=>'',controlHint:id=>({bag:'I',loot:'L'}[id]||id),toast:t=>events.push(t),playFx:()=>{},persist:()=>events.push('saved'),hudUpdate:()=>{},SFX:{levelup(){},pickup(){},god(){}},
 freshPlayer:()=>({weapon:weapon('Rusty Sword'),level:1}),snapOf:clone,openShop:()=>events.push('shop'),claimIansBlade:()=>events.push('relic'),shopWeapCost:()=>100,
 BFAdventureHud:{show:d=>events.push({notice:d})},weapFamily:()=> 'Sword',slotLabel:s=>s,sellItem:o=>{ctx.meta.gold+=25;return 25;},BFPrisonRun:{overflow:()=>25,checkpoint(){}},console,
 prepareChest:ch=>ch.record,burst(){},addText(){},awardGold:g=>{ctx.meta.gold+=g;return g;},checkpointClone:clone,campaignCheckpoint:()=>null,revealChestReward:()=>events.push('reveal'),dXZ:(a,b,c,d)=>Math.hypot(a-c,b-d),questBump:(id,n)=>events.push({quest:id,n}),optionalBump(){},localBump(){}};
 ctx.SFX.achieve=()=>{};ctx.G.pickups=[];ctx.G.chests=[];Object.assign(ctx.G.p,{x:0,y:0,z:0});
 ctx.window=ctx;
 ctx.BFFieldGear=require('../public/3d/field-gear.js');
 ctx.BFField=require('../public/3d/fieldcraft.js');
 ctx.BFSteel=require('../public/3d/steel.js');
 ctx.controlKey=()=> 'C';ctx.htmlSafe=String;
 ctx.isCampaignAdventure=()=>false;
 vm.createContext(ctx);for(const name of ['keepsReplacedWeapon','bagReplaced','stashItem','purchaseShopWeapon','basicAttackReach','shopCompare','fullBagNotice','equipmentNotice','bagGroundEquipment','openChest'])if(source.includes('function '+name+'('))vm.runInContext(fn(name),ctx);
 return {ctx,nodes,events,old};
}
function comparePurchase(full){const t=context();if(full)t.ctx.meta.stash=Array.from({length:30},()=>({weapon:weapon('Stored Sword')}));const offer=weapon('Shop Sword');t.ctx.shopCompare(offer,100,()=>{});t.nodes.buyC.onclick();return {...t,offer};}
if(process.argv.includes('--baseline')){
 const empty=comparePurchase(false),full=comparePurchase(true);
 console.log(JSON.stringify({freeBag:{gold:empty.ctx.meta.gold,bag:empty.ctx.meta.stash.map(i=>i.weapon.name),equipped:empty.ctx.meta.hero.weapon.name},fullBag:{gold:full.ctx.meta.gold,bagCount:full.ctx.meta.stash.length,equipped:full.ctx.meta.hero.weapon.name,oldPreserved:full.ctx.meta.stash.some(i=>i.weapon.name==='Protected Sword'),messages:full.events}},null,2));process.exit();
}
let cases=0;function check(name,run){run();cases++;console.log('PASS '+name);}
check('Comparison purchase bags gear without replacing equipped weapon',()=>{const {ctx}=comparePurchase(false);assert.equal(ctx.meta.gold,900);assert.equal(ctx.meta.hero.weapon.name,'Protected Sword');assert.equal(ctx.meta.stash[0].weapon.name,'Shop Sword');});
check('Full bag purchase preserves gold, inventory and equipped weapon',()=>{const {ctx,events}=comparePurchase(true);assert.equal(ctx.meta.gold,1000);assert.equal(ctx.meta.hero.weapon.name,'Protected Sword');assert.equal(ctx.meta.stash.length,30);assert(!events.includes('saved'));});
check('Successful comparison confirmation cannot spend twice',()=>{const {ctx,nodes}=comparePurchase(false);nodes.buyC.onclick();assert.equal(ctx.meta.gold,900);assert.equal(ctx.meta.stash.length,1);});
check('Last free slot accepts exactly one purchased item',()=>{const {ctx}=context();ctx.meta.stash=Array.from({length:29},()=>({weapon:weapon()}));assert.equal(ctx.purchaseShopWeapon(weapon(),100,()=>{}),true);assert.equal(ctx.purchaseShopWeapon(weapon(),100,()=>{}),false);assert.equal(ctx.meta.gold,900);assert.equal(ctx.meta.stash.length,30);});
for(const condition of ['level','gold','class'])check('Purchase validates '+condition+' before spending',()=>{const {ctx}=context();if(condition==='level')ctx.canWield=()=>false;if(condition==='gold')ctx.meta.gold=20;if(condition==='class')ctx.classFamilyOk=()=>false;const gold=ctx.meta.gold;assert.equal(ctx.purchaseShopWeapon(weapon(),100,()=>{}),false);assert.equal(ctx.meta.gold,gold);assert.equal(ctx.meta.stash.length,0);});
check('Paid relic uses existing claim flow and preserves replaced gear capacity',()=>{const {ctx,events}=context(),w={...weapon(),arche:'iansblade'};ctx.meta.stash=Array.from({length:30},()=>({weapon:weapon()}));assert.equal(ctx.purchaseShopWeapon(w,100,()=>{}),false);assert.equal(ctx.meta.gold,1000);assert(!events.includes('relic'));ctx.meta.stash.pop();assert.equal(ctx.purchaseShopWeapon(w,100,()=>{}),true);assert(events.includes('relic'));});
for(const kind of ['weapon','armor','trinket']){
 check(kind+' stays unclaimed with a full bag',()=>{const {ctx,events}=context();ctx.meta.stash=Array.from({length:30},()=>({weapon:weapon()}));const item={...weapon(),slot:kind==='armor'?'chest':'ring'};assert.equal(ctx.bagGroundEquipment(kind,item),false);assert.equal(ctx.meta.gold,1000);assert.equal(ctx.meta.stash.length,30);assert(events.some(e=>e.notice?.blocked&&e.notice.item===item));});
 check(kind+' auto-sells only when explicitly enabled',()=>{const {ctx,events}=context();ctx.meta.autoSellEquipment=true;assert.equal(ctx.bagGroundEquipment(kind,weapon()),true);assert.equal(ctx.meta.gold,1025);assert.equal(ctx.meta.stash.length,0);assert(events.some(e=>e.notice?.sold));});
 check(kind+' bags immediately in last free slot',()=>{const {ctx}=context();ctx.meta.stash=Array.from({length:29},()=>({weapon:weapon()}));assert.equal(ctx.bagGroundEquipment(kind,weapon()),true);assert.equal(ctx.meta.stash.length,30);assert.equal(ctx.meta.gold,1000);});
}
check('Repeated full-bag proximity does not flood comparison notices',()=>{const {ctx,events}=context(),item=weapon();ctx.meta.stash=Array.from({length:30},()=>({weapon:weapon()}));for(let i=0;i<100;i++)ctx.bagGroundEquipment('weapon',item);assert.equal(events.filter(e=>e.notice).length,1);});
check('Chest capacity warning does not expose its unopened reward',()=>{const {ctx,events}=context();ctx.fullBagNotice();assert(!events.some(e=>e.notice));});
check('Full chest stays unclaimed and its fixed reward survives until space is available',()=>{const {ctx,events}=context(),reward={weapon:weapon('Fixed chest reward')},ch={x:0,y:0,z:0,record:{claimed:false,item:reward}};ctx.meta.stash=Array.from({length:30},()=>({weapon:weapon()}));ctx.openChest(ch);assert(!ch.opened);assert(!ch.record.claimed);assert.equal(ctx.meta.gold,1000);assert(!events.includes('reveal'));ctx.meta.stash.pop();ctx.openChest(ch);assert(ch.opened&&ch.record.claimed);assert.equal(ctx.meta.stash.length,30);assert.equal(ctx.meta.stash[29].weapon.name,'Fixed chest reward');assert.equal(ctx.meta.gold,1070);ctx.openChest(ch);assert.equal(ctx.meta.gold,1070);assert.equal(events.filter(e=>e==='reveal').length,1);});
const pickupStart=source.indexOf('  // pickups\n',source.indexOf('function updateWorld(')),pickupEnd=source.indexOf('  // quest waystone:',pickupStart);assert(pickupStart>0&&pickupEnd>pickupStart);
const collect=ctx=>vm.runInContext('{const p=G.p,dt=1/60;'+source.slice(pickupStart,pickupEnd)+'}',ctx);
check('Same-frame pickups fill only the last slot while quest items still collect',()=>{const {ctx,events}=context();ctx.meta.stash=Array.from({length:29},()=>({weapon:weapon()}));ctx.G.pickups=[{x:0,z:0,weapon:weapon('First')},{x:0,z:0,armor:{...weapon('Second'),slot:'chest'}},{x:0,z:0,questItem:{id:'supplies',name:'Supplies'}}];collect(ctx);assert.equal(ctx.meta.stash.length,30);assert.equal(ctx.G.pickups.length,1);assert.equal(ctx.G.pickups[0].armor.name,'Second');assert(events.some(e=>e.quest==='supplies'));collect(ctx);assert.equal(ctx.meta.stash.length,30);assert.equal(ctx.G.pickups.length,1);ctx.meta.stash.pop();collect(ctx);assert.equal(ctx.G.pickups.length,0);assert.equal(ctx.meta.stash[29].armor.name,'Second');});
check('Auto-sell consumes each ground pickup once across repeated updates',()=>{const {ctx}=context();ctx.meta.autoSellEquipment=true;ctx.G.pickups=[{x:0,z:0,weapon:weapon()},{x:0,z:0,trinket:{...weapon(),slot:'ring'}}];collect(ctx);collect(ctx);assert.equal(ctx.meta.gold,1050);assert.equal(ctx.G.pickups.length,0);assert.equal(ctx.meta.stash.length,0);});
console.log(JSON.stringify({cases,passed:true,scope:'Actual transaction functions under a DOM adapter; browser, render and integration checks still required.'}));
