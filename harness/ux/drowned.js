// Staged journey in a disposable browser profile. Movement uses the game input
// state between waypoints. Scene setup, damage and the boss finish are assisted.
import assert from 'node:assert/strict';
import {browserSession,withPage,ready,waitWorld} from './browser.js';
const live=process.argv.includes('--live');
await browserSession((browser,local)=>withPage(browser,{width:1320,height:810},async page=>{
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 const run=(fn,arg)=>page.evaluate(fn,arg),click=id=>page.locator('#'+id).click();
 const sleep=ms=>page.waitForTimeout(ms),use=()=>page.keyboard.press('e');
 const world=async frontier=>{
  await page.waitForFunction(want=>!!__BF3.G.frontier===want&&__BF3.mode==='play',frontier);
  await waitWorld(page);
  if(frontier)await page.waitForFunction(()=>__BF3.G.interact?.label?.startsWith('Ring for passage'));
  await sleep(360);
 };
 const read=()=>run(()=>{const b=__BF3,g=b.G;return {id:g.frontier?.id,gold:b.meta.gold,flags:b.meta.frontier.drowned,guard:g.frontier?.guard&&[g.frontier.guard.maxHp,g.frontier.guard.dmg],hub:g.hub,scene:__world3d().built?.split('|')[0],zone:b.meta.zoneMax}});
 await page.goto(live?'https://bladefall.pages.dev/3d/?mute=1':local,{waitUntil:'domcontentloaded'});
 await ready(page);
 await run(async()=>{
  const b=__BF3;await b.briarReady;b.loadMode('rl');
  Object.assign(b.meta,{heroName:'Vale',classId:'mage',classUnlocked:{mage:true},bellbridge:true,
   zoneDone:{outskirts:true},zoneMax:1,tutOff:true,hubTutDone:true,originSeen:true,introSeen:true,
   autoAttack:false,camMode:'overhead',reduceMotion:true});
  b.openHub();
 });
 await world(false);
 const dock=()=>run(()=>{
  const b=__BF3,g=b.G,d=BFFrontier.dock;
  Object.assign(g.p,{x:d.x-70,z:d.z-26,y:0,vx:0,vz:0,vy:0,yaw:Math.PI/2,onGround:true});
  b.updateInteract();return g.interact?.label;
 });
 assert.match(await dock(),/Chain ferry/);
 await use();await click('backBtn');await world(false);assert.equal((await read()).zone,1);
 await dock();await use();await click('ferryGo');await world(true);
 const first=await read();
 assert.equal(first.scene,'frontier:drowned');
 await use();await world(false);
 assert.equal((await read()).gold,first.gold);
 async function entry(){
  await run(()=>__BF3.openHubMenu());await click('ferryListing');await click('ferryGo');await world(true);
 }
 await run(()=>{__BF3.G.p.level=26});await entry();
 assert.deepEqual((await read()).guard,first.guard);
 console.log('Dock, cancel, Waystone, free return and fixed guard stats',first.guard);
 async function travel(nodes){
  const result=await run(route=>{
   const b=__BF3,g=b.G,p=g.p,k=b.input;
   let count=0,uses=[];
   for(const n of route){
    if(n==='use'){b.updateInteract();uses.push(g.interact?.label);b.doInteract();continue}
    if(n==='clear'){for(const e of [...g.enemies])if(!e.boss&&!e.dead)b.hitEnemy(e,100000,p,0,0,null);continue}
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
 const a=await travel([[0,520],[0,304],'clear',[-521,304],[-537,211],'use',[-515,303],[0,303],[49,255],[469,256],[468,-352],'use','settle']);
 assert.deepEqual(a,['Cut the bell ringer’s boat loose','Turn the sluice wheel']);
 assert.deepEqual((await read()).flags,{ringer:true,drained:true,won:false});
 // Fresh document, same save. Changing the water and saving Nessa must survive.
 await page.reload({waitUntil:'domcontentloaded'});await ready(page);
 await run(async()=>{const b=__BF3;await b.briarReady;b.loadMode('rl');b.openHub()});
 await world(false);await entry();
 assert.deepEqual((await read()).flags,{ringer:true,drained:true,won:false});
 assert.equal(await run(()=>__BF3.G.frontier.water),-13);
 await travel([[0,313],'clear',[49,255],[466,256],[469,-372],[0,-375],[0,-650],[128,-700],[126,-1044],[121,-1190]]);
 assert(await run(()=>__BF3.G.frontier.rang&&__BF3.G.frontier.broken));
 console.log('Roof traversal, rescue, drain, reload, lower market and warned crossing passed');
 await sleep(3800);
 const clear=await run(()=>{
  const b=__BF3,g=b.G,r=g.frontier;
  b.hitEnemy(r.admiral,100000,g.p,0,0,null);
  for(let i=0;i<48;i++)b.update(.025);
  return [r.state.won,r.admiral.dead,b.meta.gold];
 });
 assert.deepEqual(clear.slice(0,2),[true,true]);
 await travel([[96,-1340],[0,-1395],[0,-1812]]);
 await use();await world(false);
 assert.equal((await read()).gold,clear[2]);
 await entry();const replay=await read();
 assert(replay.flags.won);assert.equal(replay.gold,clear[2]);
 assert.equal(await run(()=>__BF3.G.boss),null);
 await use();await world(false);
 assert.equal((await read()).gold,clear[2]);
 assert.equal((await read()).zone,1);assert.deepEqual(errors,[]);
 console.log('Admiral completion, lantern ferry, unique reward and main progress passed.');
}));
