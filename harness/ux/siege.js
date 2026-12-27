// Staged, muted campaign checks. This suite uses the game's actual update/render loop
// with assisted transitions and a disposable profile. It does not establish balance.
import assert from 'node:assert/strict';
import {browserSession,withPage,ready,waitWorld} from './browser.js';
const live=process.argv.includes('--live');
await browserSession((browser,local)=>withPage(browser,{width:1440,height:810},async page=>{
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 const run=(fn,args)=>page.evaluate(fn,args);
 const wait=fn=>page.waitForFunction(fn,null,{timeout:24000});
 await page.goto(live?'https://bladefall.pages.dev/3d/?mute=1':local,{waitUntil:'domcontentloaded'});
 await ready(page);
 console.log('build',await run(async()=>{
  const b=__BF3;await b.briarReady;b.loadMode('rl');
  Object.assign(b.meta,{heroName:'Vale',classId:'mage',classUnlocked:{mage:true},bellbridge:true,
   zoneDone:Object.fromEntries(b.ZONES.map(z=>[z.id,true])),zoneMax:7,tutOff:true,hubTutDone:true,
   originSeen:true,introSeen:true,camMode:'far',autoAttack:false,petActive:null});
  b.openHub();return b.snap().version;
 }));
 await waitWorld(page);
 const stage=async(z,a)=>{
  await run(([z,a])=>{const b=__BF3;b.enterZone(z,a);b.G.pet=null;b.G.p.invuln=300},[z,a]);
  await wait(()=>!BF_LOADING.active);
 };
 const points=[[308,-862,0,'fire'],[-412,-978,0,'hidden'],[-1194,-900,0,'archer'],[-787,-1760,0,'archer'],
 [748,-939,160,'spill'],[-1088,-2009,180,'cage'],[-1920,-1190,220,'gale'],[116,-1420,240,'split'],
 [-117,-1412,100,'lava'],[-1014,-3400,120,'steam'],[-230,-510,30,'wave'],[596,-1658,338,'bolt'],
 [1116,-2065,340,'mirror'],[0,-2771,300,'pages'],[948,-1500,120,'watch'],[280,-940,500,'fall']];
 if(!process.argv.includes('--focus'))for(const [i,point] of points.entries()){
  await stage(i>>1,i%2);await waitWorld(page);
  const result=await run(([x,z,y,kind])=>{
   const b=__BF3,g=b.G,s=g._siege,h=b.floorAt(x,z,13,y+40);
   if(!Number.isFinite(h)||Math.abs(h-y)>43)throw Error('Invalid staging floor for '+kind);
   Object.assign(g.p,{x,z,y:h,yaw:Math.PI,vx:0,vz:0,vy:0,onGround:true});
   Object.assign(g.cam,{x,z,y:h});g.camYaw=Math.PI;g._cameraBoom=null;
   b.update(.03);
   if(['spill','cage','steam'].includes(kind)){b.G.p.atkCd=0;b.playerAttack();b.update(.03)}
   const active=s[kind]||s.effects.some(f=>f.kind===kind)||s.used.has(kind);
   const bad=s.props.filter(q=>Math.abs(b.floorAt(q.x,q.z,12,q.y+43)-q.y)>43).length;
   return [g.areaName,s.i,!!active,bad,s.formations.length,s.i===15?g.encounterPlan.unmatched.length:0];
  },point);
  console.log(...result);
  assert.deepEqual(result.slice(1,4),[i,true,0]);assert(result[4]>0&&!result[5]);
  await page.waitForTimeout(500);
  assert.equal(await run(()=>window.__world3d().err),null);
  if(i===10){
   await wait(()=>document.querySelector('#deepRoom .leave'));
   await page.locator('#deepRoom .leave').click();await wait(()=>__BF3.mode==='play');
   assert(await run(()=>__BF3.G.zone===5&&!document.querySelector('#deepRoom')));
  }
  if(i===1){
   await run(()=>{Object.assign(__BF3.G.p,{x:-240,z:-2840,y:0})});
   await wait(()=>__BF3.G._siege.king);
   assert(await run(()=>!__BF3.G.enemies.includes(__BF3.G._siege.king)&&__BF3.mode==='play'));
  }
  assert.deepEqual(errors,[]);
 }
 // A dispatch must yield while inspecting an awarded item. Force a second
 // interruption during the reward reel and check that its timer resumes.
 await stage(6,0);await waitWorld(page);
 await run(()=>{
  const b=__BF3,g=b.G,c={x:g.p.x+18,z:g.p.z-32,y:g.p.y,rarity:'legendary',opened:false,bob:0,rewardKey:'qa_focus'};
  g.chests.push(c);const rec=b.prepareChest(c);rec.item={weapon:b.makeWeapon('firestaff','legendary')};b.openChest(c);
  BFAerth.award(g,'New dispatch','Room for one on the lift','Visit Road stories.');
 });
 await wait(()=>BFChestReveal.active);
 assert(await run(()=>document.getElementById('aerthGift').hidden));
 await run(()=>{__BF3.G.p.hurtFlash=.5});
 await wait(()=>!BFChestReveal.active&&document.querySelector('#chest-reveal')?.style.visibility==='hidden');
 await wait(()=>BFChestReveal.active&&document.querySelector('#chest-reveal.settled'));
 assert(await run(()=>document.getElementById('aerthGift').hidden));
 await run(()=>BFChestReveal.clear());
 await wait(()=>!document.getElementById('aerthGift').hidden);
 await stage(7,-1);
 await wait(()=>__BF3.G.storyState?.conversation?.node==='ak.king.offer');
 await run(()=>{const b=__BF3;for(let i=0;i<2;i++)b.briarRequest('choose',{line:b.G.storyState.conversation.node,choice:'next'})});
 await waitWorld(page);
 await wait(()=>__BF3.G.boss.akStage==='fight1');
 await run(()=>{const b=__BF3;for(let i=0;i<200&&b.classState('mage').rank<2;i++)b.gainClassXp(10)});
 await page.waitForTimeout(1800);
 assert(await run(()=>__BF3.classState('mage').rank===2&&__BF3.mode==='play'&&
  !document.querySelector('.progress-celebration.class')?.getClientRects().length&&!BFProgressCelebration.active));
 await run(()=>__BF3.openHub());
 await wait(()=>BFProgressCelebration.active&&!BF_LOADING.active);
 await run(()=>{__BF3.G.p.hurtFlash=3;__BF3.update(.025)});
 await page.waitForTimeout(1900);
 assert(await run(()=>__BF3.mode==='play'&&BFProgressCelebration.active));
 await run(()=>__BF3.G.p.hurtFlash=0);await wait(()=>__BF3.mode==='upgrade');
 assert.deepEqual(errors,[]);
 console.log('Chest, interrupted reading, delayed dispatch, boss rank and resumed choice passed');
}));
