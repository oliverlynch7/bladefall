// Isolated inventory fixture. Exercise real menu keys, item identity and narrow layouts.
import assert from 'node:assert/strict';
import {browserSession,withPage,ready,waitWorld} from './browser.js';

await browserSession((browser,local)=>withPage(browser,{width:1440,height:810},async page=>{
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(process.argv.includes('--live')?'https://bladefall.pages.dev/3d/?mute=1':local,{waitUntil:'domcontentloaded'});
  await ready(page);
  await page.evaluate(async()=>{
    const b=__BF3;
    await b.briarReady;
    b.loadMode('rl');
    Object.assign(b.meta,{heroName:'Vale',classId:'mage',classUnlocked:{mage:true},bellbridge:true,
      tutOff:true,hubTutDone:true,originSeen:true,introSeen:true,autoAttack:false});
    b.openHub();
  });
  await waitWorld(page);
  await page.evaluate(()=>{
    const b=__BF3;
    b.G.p.level=5;
    b.G.p.weapon=b.makeWeapon('firestaff','common','Sparrow');
    b.meta.stash=Array.from({length:27},(_,i)=>({weapon:b.makeWeapon('firestaff','common','Hearth '+i)}));
    b.meta.stash.push({weapon:b.makeWeapon('frostwand','legendary','Queen of Winter')},
      {weapon:b.makeWeapon('sword','common','Falcon')},{weapon:b.makeWeapon('frostwand','common','Quiet Bell')});
    b.openBag(()=>b.openHub());
  });
  const search=page.locator('#bagSearch'),rows=page.locator('.bagitem:visible');
  const inspect=()=>page.evaluate(()=>{
    const b=__BF3;
    return [b.G.p.weapon.name,b.meta.gold,b.meta.stash.map(x=>x.weapon.name).sort()];
  });
  const before=await inspect();
  assert.equal(before[2].length,30);
  await page.keyboard.press('/');
  await page.keyboard.type('qbix');
  assert.equal(await rows.count(),0);
  await page.keyboard.press('Escape');
  assert.equal(await rows.count(),30);
  for(const term of ['legendary','falcon','common']){
    await search.fill(term);
    await search.press('Enter');
    assert.deepEqual(await inspect(),before);
  }
  await search.fill('Q bELL wand');
  assert.equal(await rows.count(),1);
  await search.press('Enter');
  const after=await inspect();
  assert.deepEqual(after,['Quiet Bell',before[1],before[2].map(s=>s==='Quiet Bell'?'Sparrow':s).sort()]);
  await page.locator('#bagReturn').click();
  assert.deepEqual(await inspect(),before);
  await page.setViewportSize({width:390,height:844});
  await page.locator('[data-bagslot=weapon]').click();
  assert.equal(await rows.count(),28);
  assert.ok((await search.boundingBox()).y<450);
  await search.fill('common wand');
  await search.press('ArrowDown');
  await page.keyboard.press('Enter');
  assert.deepEqual(await inspect(),after);
  await search.fill('sparrow');
  await rows.locator('.bagSell').click();
  assert.equal(await page.locator('#bagReturn').count(),0);
  assert.equal((await inspect())[2].length,29);
  assert.deepEqual(errors,[]);
  console.log('Full bag, keyboard search, restrictions, swap, switch back, narrow slot navigation and sale passed.');
}));
