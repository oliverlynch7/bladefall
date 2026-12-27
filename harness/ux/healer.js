// Isolated character with a staged Hollow Pass clear. Waypoints, ranks,
// equipment and incoming hits are fixtures. Casts and bullets run in-game.
import assert from 'node:assert/strict';
import {browserSession,withPage,ready,waitWorld} from './browser.js';
await browserSession((browser,local)=>withPage(browser,{width:1390,height:810},async page=>{
 const live=process.argv.includes('--live'),errs=[];
 page.on('pageerror',e=>errs.push(e.message));
 page.on('response',r=>{if(r.status()>=400&&/healer|skillcast_hl/.test(r.url()))errs.push(r.url())});
 const run=(fn,arg)=>page.evaluate(fn,arg),click=s=>page.locator(s).first().click({timeout:8000});
 const boot=async()=>{
  await ready(page);await run(async()=>{const b=__BF3;await b.briarReady;b.loadMode('rl')});
 };
 const hub=async()=>{
  await page.waitForFunction(()=>__BF3.mode==='play'&&__BF3.G.hub);await waitWorld(page);await page.waitForTimeout(480);
 };
 const go=async()=>{
  await run(()=>__BF3.openHubMenu());await click('#abbeyListing');await click('#abbeyGo');
  await page.waitForFunction(()=>__BF3.mode==='play'&&__BF3.G.frontierId==='abbey');await waitWorld(page);await page.waitForTimeout(510);
 };
 const take=async id=>run(id=>{
  const b=__BF3,g=b.G,o=id?b.worldRiftShards().find(o=>o.id===id):BFSpringfall.start;
  if(!o)return false;
  Object.assign(g.p,{x:o.x,y:o.y,z:o.z,invuln:20,vx:0,vy:0,vz:0,onGround:true});
  b.updateInteract();const it=g.interact;
  if(!it)return false;
  b.doInteract();return it.label;
 },id);
 await page.goto(live?'https://bladefall.pages.dev/3d/?mute=1':local,{waitUntil:'domcontentloaded'});
 await boot();
 await run(()=>{const b=__BF3;Object.assign(b.meta,{zoneMax:2,zoneDone:{hollow:true,outskirts:true},classUnlocked:{mage:true},classId:'mage',introSeen:true,originSeen:true,tutOff:true,hubTutDone:true,autoAttack:false,reduceMotion:true,bellbridge:true,riftShards:['BR-01']});b.meta.frontier.abbey=BFSpringfall.restore({safe:true});b.openHub()});
 await hub();await go();
 for(const id of ['SA-01','SA-02','SA-03','SA-04'])assert.match(await take(id),/Healer Rift Shard/);
 assert.equal(await take('SA-01'),false);
 await page.reload({waitUntil:'domcontentloaded'});await boot();await run(()=>__BF3.openHub());await hub();
 const drill=()=>run(()=>__BF3.openTrainer(__BF3.wsResume));
 await drill();assert.match(await page.locator('[data-trainer-class="healer"]').innerText(),/4\s*\/\s*5.*Herb dispensary/i);await click('#backBtn');
 await hub();await go();assert.match(await take('SA-05'),/Herb dispensary/);
 assert.equal(await take('SA-05'),false);
 assert(await run(()=>{const m=__BF3.meta;return m.classId==='mage'&&m.classUnlocked.healer&&m.riftShards.length===6&&m.riftShards.includes('BR-01')}));
 await take(null);await hub();await drill();await click('[data-eq="healer"]');
 assert.equal(await run(()=>__BF3.meta.classId),'healer');
 if(await run(()=>__BF3.mode!=='play'))await click('#backBtn');
 await hub();console.log('Five unique shards, four-shard reload, missing hint and Drillmaster equip passed');
 await run(()=>{const b=__BF3,s=b.classState('healer');s.rank=10;for(let i=2;i<=9;i++)s.ch[i]=b.CLASS2.healer['r'+i].a.id;b.openSkins(b.wsResume)});
 for(let i=0;i<=2;i++){
  await click('[data-look="'+i+'"]');
  await page.waitForFunction(n=>window.__creatorPreviewState?.lookTier===n,i);
  await click('#wearLook');assert.equal(await run(()=>__BF3.meta.classLooks.healer),i);
 }
 await click('#lookBack');await hub();console.log('All three Stylist looks equipped');
 await go();
 const acts=await run(()=>{
  const b=__BF3,g=b.G,p=g.p,s=b.classState('healer'),results=[];
  for(const side of ['a','b']){
   delete g.care;for(let i=2;i<=9;i++)s.ch[i]=b.CLASS2.healer['r'+i][side].id;
   p.mana=117;p.hp=90;p.invuln=0;b.hurtPlayer(51,0,820,{type:'grunt',x:0,z:820});
   const wounded=p.hp;
   for(let i=0;i<4;i++){
    const spell=b.c2CurSkills()[i];p.skillCd[i]=0;
    const before=p.hp;b.useSkill(i);
    if(!p.skillCd[i]||p.combatPose?.skill!==spell.id)throw Error('No cast '+spell.id);
    results.push([spell.id,p.mana,p.hp,g.care.sparks]);
    if(i===0&&(p.hp<=wounded||g.care.sparks!==1))throw Error('Ineffective Mend');
    if(i===1){
     p.invuln=0;b.hurtPlayer(44,70,811,{type:'grunt',x:70,z:811});
     if(g.care.sparks!==2||g.care.wards.size||p.hp>before)throw Error('Shelter');
    }
    if(i===2&&g.care.sparks!==0)throw Error('Strike did not spend sparks');
    if(i===3&&g.care.zones.size!==1)throw Error('No refuge');
   }
  }
  return results;
 });
 console.log('Casts, remaining mana, HP, sparks',JSON.stringify(acts));
 const result=await run(()=>{
  const b=__BF3,g=b.G,p=g.p,e=g.boss,log={};
  const rng=Math.random;Math.random=()=>.48;const w=b.makeWeapon('frostwand','rare');Math.random=rng;
  e.active=true;e.dropT=0;e.maxHp=1e6;
  for(const cid of ['mage','healer']){
   b.trainerEquipClass(cid);b.classState(cid).rank=1;p.weapon=w;
   delete g.care;g.projectiles=[];e.hp=1e6;for(const prop of ['st','stDmg','stFresh','stcd','exposed','freezeCd','slowT','burnT','doomT'])delete e[prop];
   e.stunT=120;e.gear.phase='recover';
   Object.assign(p,{x:e.x,z:e.z+240,y:128,yaw:Math.PI,atkCd:0,hp:b.effMaxHp(p),invuln:60});
   let seed=123;
   try{
    Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
    let i=0;
    for(;i<2400&&e.hp>997000;i++){
     p.yaw=g.camYaw=Math.atan2(e.x-p.x,e.z-p.z);e.gear.phase='recover';e.gear.t=99;e.gear.footing=99;e.stunT=120;
     if(p.atkCd<=0)b.playerAttack(1);b.update(.025);
    }
    log[cid]={time:i*.025,actual:1e6-e.hp,dps:(1e6-e.hp)/(i*.025),defense:b.defenseR(p)};
   }finally{Math.random=rng}
  }
  return [log,log.healer.dps/log.mage.dps];
 });
 console.log('Prepared 3,000 damage target',result);
 assert(result[0].mage.actual>=3000&&result[0].healer.actual>=3000);
 assert(Math.abs((1-result[0].healer.defense)/(1-result[0].mage.defense)-.9)<.001);
 assert.deepEqual(errs,[]);
}));