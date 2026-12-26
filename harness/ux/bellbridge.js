// Fresh sessions only. Keyboard for the croft and crossings. Fast-forwarded progression fixtures for later districts.
import assert from 'node:assert/strict';
import { browserSession, withPage, ready, waitWorld } from './browser.js';
const live=process.argv.includes('--live');
await browserSession((browser,local)=>withPage(browser,{width:1366,height:768},async page=>{
 const errors=[];
 page.on('pageerror',e=>{errors.push(e.message);console.log(e.stack?.slice(0,434))});
 const run=fn=>page.evaluate(fn);
 const click=sel=>page.locator(sel).first().click({timeout:15000});
 const wait=fn=>page.waitForFunction(fn,null,{timeout:12000});
 const url=live?'https://bladefall.pages.dev/3d/?mute=1':local;
 const start=async()=>{
  await page.goto(url,{waitUntil:'domcontentloaded',timeout:60000});
  await ready(page);await run(async()=>{await __BF3.briarReady});
  await page.keyboard.press('Enter');
 };
 await start();
 console.log('Build',await run(()=>__BF3.snap().version));
 await click('#mmNew');await click('[data-cls="ranger"]');
 await click('#ccNext');await click('#ccNext');await page.fill('#ccName','Aster');
 await page.keyboard.press('Enter');await click('#openingSkip');await waitWorld(page);
 const first=async()=>assert(await run(()=>{
  const {meta:m,G:g}=__BF3;
  return !!(m.bellbridge&&m.classUnlocked.ranger&&m.classId==='ranger'&&g.p.weapon&&!g.hub&&!g.trial&&g.rescue&&!g.rescue.freed&&!g.rescue.escaped&&m.run.campaign.zone===0&&!__BF3.partySaveChoices().length);
 }));
 await first();
 await page.keyboard.press('Tab');await wait(()=>document.getElementById('titleBtnP'));
 assert.equal(await page.locator('#qmenu').count(),0);
 await click('#titleBtnP');await start();await click('#mmCont');await click('[data-d="normal"]');await waitWorld(page);await first();
 await run(()=>__BF3.openHub());await waitWorld(page);await first();
 await page.keyboard.down('w');await wait(()=>__BF3.G.interact?.label.includes('beam'));await page.keyboard.up('w');
 await page.keyboard.press('e');await wait(()=>__BF3.G.rescue.freed);
 await page.keyboard.down('w');await wait(()=>__BF3.G.p.x>-515);await page.keyboard.up('w');
 await wait(()=>__BF3.G.rescue.guards.some(e=>e.active));
 console.log('Ranger creation, pause, reload, rescue and attackers passed');
 // Remove only these two enemies so the check is independent of damage tuning.
 await run(()=>{const g=__BF3.G;for(const e of g.rescue.guards){e.hp=0;e.dead=true}Object.assign(g.p,{x:-95,z:612,y:0})});
 await wait(()=>__BF3.G.rescue.escaped);
 await run(()=>__BF3.restartCampaignCheckpoint());await waitWorld(page);
 assert(await run(()=>__BF3.G.rescue.escaped&&__BF3.G.storyState.flags['home.escaped']&&__BF3.G.p.x>-340));
 await start();await click('#mmCont');await click('[data-d="normal"]');await waitWorld(page);
 assert(await run(()=>__BF3.G.rescue.escaped&&__BF3.meta.classId==='ranger'&&!__BF3.G.hub));
 console.log('Rescue checkpoint survived retry and reload');
 const put=async(x,z,yaw)=>page.evaluate(([x,z,yaw])=>{
  const b=__BF3,g=b.G,y=BFBellbridge.height(z);
  Object.assign(b.meta,{camMode:'shoulder',tutOff:true,shakeOff:true});
  Object.assign(g.p,{x,z,y,yaw,vx:0,vy:0,vz:0,onGround:true});
  Object.assign(g.cam,{x,z,y});g.camYaw=yaw;g.camPitch=.15;g._cameraBoom=null;
 },[x,z,yaw]);
 const visit=async n=>{
  await page.evaluate(n=>{
   const b=__BF3;
   Object.assign(b.meta,{bellbridge:true,zoneMax:n,zonesCleared:n,zoneDone:Object.fromEntries(b.ZONES.slice(0,n).map(z=>[z.id,true])),bank:null,run:null});
   b.openHub();
  },n);await waitWorld(page);
  const state=await run(()=>{
   const b=__BF3,g=b.G,city=g.hubArt.city;
   const missing=[];
   for(const a of g.hubArt.approaches){
    const v={x:a.x,z:a.z,y:BFBellbridge.height(a.z)};
    b.resolveObstacles(v,g.p.r,v.y,0);
    if(Math.hypot(v.x-a.tx,v.z-a.tz)>93)missing.push([a.id,~~v.x,~~v.z]);
   }
   return {art:!!window.__HUB_ART_ACTIVE,err:window.__world3d().err,missing,watch:city.watch,port:city.port,gates:g.gates.map(q=>q.zi),npcs:g.hubNpcs.map(p=>p.id)};
  });
  console.log('After region',n,state.gates,'inaccessible',state.missing);
  assert(state.art&&!state.err);assert.deepEqual(state.missing,[]);
  for(const id of ['quartermaster','beastkeeper','drillmaster','rifthall'])assert(state.npcs.includes(id));
  assert.equal(state.npcs.includes('anvil'),n>=2);assert.equal(state.npcs.includes('keeper'),n>=3);
  assert.equal(state.watch,n>=3);assert.equal(state.port,n>=5);assert(state.gates.includes(n));
 };
 const forward=async ms=>{await page.keyboard.down('w');await page.waitForTimeout(ms);await page.keyboard.up('w')};
 await visit(1);
 await put(0,-499,Math.PI);await forward(1500);
 assert(await run(()=>__BF3.G.p.z>=-650));
 await put(720,-88,Math.PI/2);await forward(1650);
 assert(await run(()=>__BF3.G.p.x<=920));
 await visit(2);await visit(3);
 await put(0,-490,Math.PI);await page.keyboard.down('w');await wait(()=>__BF3.G.p.z<-1060);await page.keyboard.up('w');
 assert(await run(()=>__BF3.G.p.y===72&&__BF3.G.cityDistrict==='Watchtower'));
 await put(-463,-1695,Math.PI);await wait(()=>__BF3.G.interact?.label.includes('Frostfell'));
 await visit(4);await visit(5);
 await put(435,-88,Math.PI/2);await page.keyboard.down('w');await wait(()=>__BF3.G.p.x>1340);await page.keyboard.up('w');
 assert(await run(()=>__BF3.G.cityDistrict==='Tidewatch'));
 await put(1510,-576,Math.PI);await wait(()=>__BF3.G.interact?.label.includes('Storm Coast'));
 await visit(6);await visit(7);
 assert.deepEqual(errors,[]);
 console.log('Bellbridge crossings, services and gates passed');
}));
