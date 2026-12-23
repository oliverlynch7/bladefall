// Run with playwright-cli run-code --filename=scripts/qa-homecoming.cjs.
// Point the session at the local game server first. No player profile is reused.
async root=>{
 const url=new URL('/3d/?mute=1',root.url());
 if(!['localhost','127.0.0.1'].includes(url.hostname))throw Error('Use a local Bladefall server');
 const results=[];
 for(const [width,height,cls] of [[1360,810,'mage'],[390,844,'ranger'],[844,390,'warrior']]){
  const ctx=await root.context().browser().newContext({viewport:{width,height},reducedMotion:'reduce'});
  const page=await ctx.newPage(),errors=[];
  page.setDefaultTimeout(8000);page.setDefaultNavigationTimeout(35000);
  page.on('pageerror',e=>errors.push(e.message));
  const ok=(value,message)=>{if(!value)throw Error(width+' '+message)};
  const click=id=>page.locator(id).first().click();
  async function title(){
   await page.goto(url.href);
   await page.waitForFunction(()=>window.__BF3&&window.HERO3D?.ready,null,{timeout:18000});
   await page.keyboard.press('Enter');
   await page.locator('#mmNew').waitFor({state:'visible'});
  }
  try{
   await title();
   await click('#mmSet');
   ok(await page.evaluate(()=>document.activeElement.id!=='settingsFind'),'settings stole typing focus');
   await page.fill('#settingsFind','fps');await click('#fpsBtn');
   ok(await page.inputValue('#settingsFind')==='fps','lost search on redraw');
   await click('#settingsBack');await click('#mmHistory');
   await page.keyboard.press('Escape');await click('#mmNew');
   await click('[data-cls="'+cls+'"]');await click('#ccNext');
   await click('[data-value="female"]');await click('#ccNext');
   await click('#ccStats button[data-delta="-1"]:enabled');
   ok((await page.locator('#ccStats').innerText()).includes('1 of 10 remaining'),'point not released');
   await click('#ccStats button[data-delta="1"]:enabled');await click('#ccNext');
   await page.fill('#ccName','Fern');await page.keyboard.press('Enter');
   await page.locator('#openingStory').waitFor();
   if(cls==='warrior'){
    await click('#openingSkip');
   }else{
    for(let i=1;i<=6;i++){
     await page.locator('#openingArt').evaluate(el=>el.decode());
     ok(await page.evaluate(i=>{
      const art=document.querySelector('#openingArt').getBoundingClientRect(),s=document.querySelector('#openingStory');
      return art.top<=1&&art.height>=innerHeight*.35&&s.clientWidth>=s.scrollWidth-1&&document.querySelector('#openingCount').textContent.includes(i+' of 6')
     },i),'illustration or text missing on page '+i);
     if(i===5){
      ok((await page.innerText('#openingText')).includes('Fern'),'missing name');
      await click('#openingBack');await page.keyboard.press('ArrowRight')
     }
     await click('#openingNext')
    }
   }
   await page.locator('#tutGo').waitFor();
   ok(await page.evaluate(c=>__BF3.G.trial===c&&__BF3.meta.heroName==='Fern'&&__BF3.meta.gender==='female'&&__BF3.meta.originSeen,cls),'wrong trial or appearance');
   await click('#tutSkip');await click('#skipNo');await click('#tutSkip');await click('#skipYes');
   await page.waitForFunction(()=>__BF3.G?.hub);
   await title();await click('#mmCont');
   await click('[data-d="normal"]');
   await page.waitForFunction(()=>__BF3.G?.hub);
   ok(await page.evaluate(c=>__BF3.meta.heroName==='Fern'&&__BF3.meta.classId===c&&!document.querySelector('#openingStory'),cls),'resume failed');
   ok(!errors.length,errors.join(', '));
   results.push({width,cls,resumed:true});
  }finally{await ctx.close()}
 }
 return results
}
