// Two full routes per pack. Staged inventory, input waypoints, seeded
// enemy finishes and remote chest opens. Use actual bag actions on overflow.
import assert from 'node:assert/strict';
import {browserSession,withPage,ready,waitWorld} from './browser.js';
const live=process.argv.includes('--live');
await browserSession((browser,local)=>runStudy(browser,local));
async function runStudy(browser,local){
 for(const packs of [0,1])await withPage(browser,{width:900,height:560},async page=>{
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 const run=(fn,arg)=>page.evaluate(fn,arg),click=id=>page.locator('#'+id).click();
 const sleep=ms=>page.waitForTimeout(ms),use=()=>page.keyboard.press('e');
 const world=async frontier=>{
  await page.waitForFunction(want=>!!__BF3.G.frontier===want&&__BF3.mode==='play',frontier);
  await waitWorld(page);

  await sleep(360);
 };
 await page.goto(live?'https://bladefall.pages.dev/3d/?mute=1':local,{waitUntil:'domcontentloaded'});
 await ready(page);
 await run(async()=>{
  const b=__BF3;await b.briarReady;b.loadMode('rl');
  Object.assign(b.meta,{heroName:'Vale',classId:'mage',classUnlocked:{mage:true},bellbridge:true,
   gold:930,zoneDone:{outskirts:true,hollow:true},zoneMax:2,autoSellEquipment:false,tutOff:true,hubTutDone:true,originSeen:true,introSeen:true,
   autoAttack:false,camMode:'overhead',reduceMotion:true});
  b.openHub();
 });
 await world(false);
 if(packs){
  await run(()=>__BF3.openShopMenu());
  await page.locator('[data-menu-tab="tools"]').click();
  await page.locator('.packbuy').click({timeout:15000});
  assert.equal(await run(()=>__BF3.meta.bagSlots),1);
  await click('backBtn');await world(false);
 }
 const initial=28,capacity=30+packs*5;
 await run(n=>{
  const b=__BF3,p=b.G.p;
  b.meta.stash=Array.from({length:n},(_,i)=>({weapon:b.makeWeapon('firestaff','common','Spare '+i)}));
  p.level=26;
  const cs=b.classState('mage');cs.rank=10;cs.ch={};
  for(let i=2;i<=9;i++)cs.ch[i]=b.CLASS2.mage['r'+i].a.id;
  p.weapon=b.makeWeapon('frostwand','rare');
  b.openBag(b.wsResume);
 },initial);
 assert((await page.locator('.bagcapacity b').innerText()).includes(initial+' / '+capacity));
 await click('backBtn');await world(false);
 const trip=async id=>{
  const name=id==='drowned'?'ferry':'abbey';
  const start=await run(()=>__BF3.meta.stash.length);
  await run(()=>__BF3.openHubMenu());await click(name+'Listing');await click(name+'Go');await world(true);
  await run(()=>{
   const b=__BF3;
   let rng=1351;
   window.finishEnemy=e=>{
    const prev=Math.random;
    try{
     Math.random=()=>((rng=Math.imul(rng,1664525)+1013904223>>>0)/4294967296);
     b.hitEnemy(e,100000,b.G.p,0,0,null);
    }finally{Math.random=prev}
   };
  });
  const before=()=>run(()=>{const b=__BF3,g=b.G;
   return {won:g.frontier?.state.won,opened:g.chests.filter(c=>c.opened).length,closed:g.chests.filter(c=>!c.opened).length,bag:b.meta.stash.length,auto:b.meta.autoSellEquipment,alive:g.enemies.filter(e=>!e.dead).map(e=>e.type),pending:g.chests.filter(c=>!c.opened).map(c=>[c.rewardKey,c.dropReadyAt-g.time,!!b.prepareChest(c).claimed])};
  });
  let sales=0,blocks=0;
  const gather=async()=>{
   for(let retries=0;retries<25;retries++){
    const state=await run(()=>{
     const b=__BF3,g=b.G;
     g.p.invuln=24;
     for(const e of [...g.enemies])if(!e.boss&&!e.dead)finishEnemy(e);
     for(let j=0;j<80;j++)b.update(.025);
     for(const ch of [...g.chests])if(!ch.opened){
      if(ch.dropReadyAt>g.time)return 'wait';
      if(ch.mimic){b.mimicReveal(ch);const m=g.enemies.find(e=>e.mimicE&&!e.dead);if(m)finishEnemy(m);return 'mimic'}
      b.openChest(ch);if(!ch.opened)return 'blocked';
     }
     return 'ok';
    });
    if(state==='ok')return;
    if(state==='wait'||state==='mimic')continue;
    const info=await before();
    assert.equal(info.bag,capacity,JSON.stringify(info));blocks++;
    await run(()=>BFChestReveal.clear());await page.keyboard.press('b');
    const first=page.locator('.bagitem').filter({hasText:'Spare '}).first();
    await first.locator('[data-sl]').click({timeout:15000});
    await click('backBtn');await world(true);sales++;
   }
   throw Error('Chest did not settle');
  };
 async function travel(nodes){
  const result=await run(route=>{
   const b=__BF3,g=b.G,p=g.p,k=b.input;
   let count=0,uses=[];
   for(const n of route){
    if(n==='use'){b.updateInteract();uses.push(g.interact?.label);b.doInteract();continue}
    if(n==='clear'){for(const e of [...g.enemies])if(!e.boss&&!e.dead)finishEnemy(e);continue}
    if(n==='tick'){for(let j=0;j<36;j++)b.update(.025);continue}
    if(n==='settle'){for(let i=0;i<155;i++)b.update(.025);continue}
    b.releaseKeyboard();
    let steps=0;
    for(;steps<215;steps++){
     p.invuln=26;const dx=n[0]-p.x,dz=n[1]-p.z;
     if(Math.hypot(dx,dz)<13)break;
     k.left=dx<-8;k.right=dx>8;k.up=dz<-8;k.down=dz>8;
     b.update(.025);
    }
    b.releaseKeyboard();for(let j=0;j<8;j++)b.update(.025);
    if(steps===215||b.mode!=='play')return {blocked:n,at:[p.x,p.z,p.y],mode:b.mode};
    count++;
   }
   return {count,uses};
  },nodes);
  assert(!result.blocked,JSON.stringify(result));return result.uses;
 }

  if(id==='drowned'){
   await travel([[0,520],[0,304],'clear',[-521,304],[-537,211],'use',[-515,303],[0,303],[49,255],[469,256],[468,-352],'use','settle']);
   await gather();
   await travel([[469,-372],[0,-375],[0,-650],[128,-700],[126,-1044],[121,-1190],'clear','settle']);
   await run(()=>finishEnemy(__BF3.G.frontier.admiral));
   await gather();await travel([[96,-1340],[0,-1395],[0,-1812]]);
  }else{
 const actions=await travel([[-133,358],[-435,355],'use','clear',[381,354],[390,278],'use',[391,305],[186,305],[186,191],[0,191],[0,83],'use','settle',[0,-194],'use']);
 assert.deepEqual(actions,['Open the meadow sluice','Feed the millrace','Ride the mill cage','Linn · Lead the evacuation']);
 await travel([
[132,-205],'clear','tick',[273,-206],'tick',[365,-210],'tick',[365,-398],'settle',[365,-566],'tick',[365,-704],'clear','settle',[185,-700],'tick',[6,-701],'settle',[6,-898],'settle'
]);

   await gather();await travel([[0,-1211],[0,-1370],'clear','tick']);
   await run(()=>finishEnemy(__BF3.G.frontier.engineer));
   await gather();await travel([[0,-1600],[0,-1895]]);
  }
  const end=await before();
  console.log({capacity,id,start,blocks,sales,...end});
  assert(end.won);assert.equal(end.auto,false);assert.equal(end.closed,0);
  assert.equal(end.bag,start+end.opened-sales);
  await run(()=>{BFChestReveal.clear();__BF3.updateInteract();__BF3.doInteract()});
  await world(false);
  assert.equal(await run(()=>__BF3.meta.stash.length),end.bag);
 };
 await trip('drowned');await trip('abbey');console.log('Both hub returns passed',capacity);
 assert.deepEqual(errors,[]);
 });
}
