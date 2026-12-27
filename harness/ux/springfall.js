// Staged journey in a disposable browser profile. Movement uses the game input
// state between waypoints. Campaign state, health protection and non-boss kills are staged.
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
  if(frontier)await page.waitForFunction(()=>__BF3.G.interact?.label?.startsWith('Mill road'));
  await sleep(360);
 };
 const read=()=>run(()=>{const b=__BF3,g=b.G;return {id:g.frontier?.id,gold:b.meta.gold,flags:b.meta.frontier.abbey,hub:g.hub,scene:__world3d().built?.split('|')[0],zone:b.meta.zoneMax}});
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
 assert.equal(await run(()=>__BF3.G.hubArt.westMill),undefined);
 await run(()=>{const b=__BF3;b.meta.zoneDone.hollow=true;b.meta.zoneMax=2;b.meta.frontier.drowned.ringer=true;b.openHub()});
 await world(false);
 const mill=()=>run(()=>{
  const b=__BF3,d=BFSpringfall.mill;
  Object.assign(b.G.p,{x:d.x+39,z:d.z+34,y:0,vx:0,vz:0,vy:0,onGround:true});
  b.updateInteract();return b.G.interact?.label;
 });
 assert.match(await mill(),/Miller Ada/);await use();await click('backBtn');await world(false);
 await mill();await use();await click('abbeyGo');await world(true);
 const first=await read();assert.equal(first.scene,'frontier:abbey');
 await use();await world(false);assert.equal((await read()).gold,first.gold);
 async function entry(){
  await run(()=>__BF3.openHubMenu());await click('abbeyListing');await click('abbeyGo');await world(true);
 }
 await entry();
 console.log('Hollow Pass, market approach, decline, return and Waystone passed');
 async function travel(nodes){
  const result=await run(route=>{
   const b=__BF3,g=b.G,p=g.p,k=b.input;
   let count=0,uses=[];
   for(const n of route){
    if(n==='use'){b.updateInteract();uses.push(g.interact?.label);b.doInteract();continue}
    if(n==='clear'){for(const e of [...g.enemies])if(!e.boss&&!e.dead)b.hitEnemy(e,100000,p,0,0,null);continue}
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

 const actions=await travel([[-133,358],[-435,355],'use','clear',[381,354],[390,278],'use',[391,305],[186,305],[186,191],[0,191],[0,83],'use','settle',[0,-194],'use']);
 assert.deepEqual(actions,['Open the meadow sluice','Feed the millrace','Ride the mill cage','Linn · Lead the evacuation']);
 await travel([
[132,-205],'clear','tick',[273,-206],'tick',[365,-210],'tick',[365,-398],'settle',[365,-566],'tick',[365,-704],'clear','settle',[185,-700],'tick',[6,-701],'settle',[6,-898],'settle'
]);
 assert.deepEqual((await read()).flags,{west:true,water:true,safe:true,won:false});
 console.log('Sluices, cage and two rooftop ambushes passed');
 await page.reload({waitUntil:'domcontentloaded'});await ready(page);
 await run(async()=>{const b=__BF3;await b.briarReady;b.loadMode('rl');b.openHub()});
 await world(false);
 const kit=cid=>run(cid=>{
  const b=__BF3;b.meta.classUnlocked[cid]=true;b.trainerEquipClass(cid);
  const p=b.G.p;while(p.level<11){p.level++;b.autoLevelGrow(p)}
  p.weapon=b.makeWeapon(({mage:'frostwand',ranger:'bow',warrior:'sword'})[cid],'rare');
  b.meta.autoAttack=false;
 },cid);
 await kit('mage');await entry();
 assert.deepEqual((await read()).flags,{west:true,water:true,safe:true,won:false});
 const back=[[-134,365],[-433,354],[-430,85],[1,85],[0,-192],[360,-216],[360,-704],[0,-704],[0,-1211]];
 await travel(back);assert.equal(await run(()=>__BF3.G.p.y),128);
 console.log('Reloaded rescue, crossed the mill stairs, reached the cloister');
 const duel=async cid=>run(cid=>{
 const b=__BF3,g=b.G,p=g.p,r=g.frontier,e=r.engineer,k=b.input;

 const results=[],log=new Set();
 Object.assign(p,{x:cid==='warrior'?55:-328,z:cid==='warrior'?-1413:-1473,y:128,hp:p.maxHp,invuln:0});
 for(let i=0;i<1680&&e&&!e.dead&&p.hp>0;i++){
  const d=Math.hypot(p.x-e.x,p.z-e.z);p.yaw=g.camYaw=Math.atan2(e.x-p.x,e.z-p.z);
  if(cid!=='warrior'&&!r.release&&Math.hypot(p.x+333,p.z+1490)<110){b.updateInteract();b.doInteract()}
  if(p.atkCd<=0&&d<(cid==='warrior'?102:475))b.playerAttack(1);
  if(cid==='warrior'&&d>54){
   k.left=e.x-p.x<-30;k.right=e.x-p.x>30;k.up=e.z-p.z<-30;k.down=e.z-p.z>30;
  }else b.releaseKeyboard();
  if(!(i%175))results.push([i,Math.round(d),Math.round(e.hp),Math.round(p.hp)]);
  log.add(e.gear.phase);b.update(.025);
 }
 b.releaseKeyboard();b.update(.025);
 return [cid,p.level,p.weapon.name,results,[...log],p.hp,e.dead,r.state.won,b.mode];
},cid);
 for(const cid of ['mage','warrior','ranger']){
  if(cid!=='mage'){
   await run(()=>{__BF3.meta.frontier.abbey=BFSpringfall.restore({safe:true})});await kit(cid);await entry();
  }
  const end=await duel(cid);console.log(JSON.stringify(end));
  assert(end[4].includes('slip')&&end[6]&&end[7]);
  const gold=(await read()).gold;
  await run(()=>{const b=__BF3;Object.assign(b.G.p,BFSpringfall.home,{vx:0,vz:0,vy:0,onGround:true});b.updateInteract()});
  await use();await world(false);
  assert.equal((await read()).gold,gold);
 }
 await entry();await travel(back);
 assert(await run(()=>{const b=__BF3,g=b.G,r=g.frontier;return !g.boss&&!r.running&&!r.raiders.length&&r.patients.every(p=>p.z<-1800)&&b.meta.frontier.drowned.ringer&&b.meta.zoneDone.hollow&&b.meta.zoneMax===2}));
 assert.deepEqual(errors,[]);
 console.log('Cloister cleared by all starters. Restored hospice, patients, ferry and campaign progress verified.');
}));
