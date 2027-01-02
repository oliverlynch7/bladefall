// Playwright CLI. Run against the game page in a disposable browser with the Bladefall pointer-lock simulation.
// All storage, camera choices and simulated API failures stay in a disposable context.
async root=>{
 const url=new URL(root.url());
 if(!['localhost','127.0.0.1','bladefall.pages.dev'].includes(url.hostname))throw Error('Open Bladefall first');
 url.pathname='/3d/';url.search='?mute=1';url.hash='';
 const ctx=await root.context().browser().newContext({viewport:{width:1280,height:720}});
 const page=await ctx.newPage(),errors=[],cases=[];
 page.on('pageerror',err=>errors.push(err.message));
 const check=(ok,what)=>{if(!ok)throw Error(what)};
 const state=()=>page.evaluate(()=>{
  const b=__BF3,g=b.G;
  return {yaw:g.camYaw,pitch:g.camPitch,lock:document.pointerLockElement?.id||null,mode:b.mode};
 });
 const unlock=async()=>{
  await page.evaluate(()=>{if(document.pointerLockElement)document.exitPointerLock()});
  await page.waitForFunction(()=>!document.pointerLockElement);
 };
 const still=async note=>{
  const a=await state();
  await page.mouse.move(745,406,{steps:4});
  const b=await state();
  check(a.yaw===b.yaw&&a.pitch===b.pitch&&!b.lock,note);
 };
 const turn=async (view,kind)=>{
  const a=await state();
  await page.mouse.click(640,360);
  if(kind==='simulated')await page.waitForFunction(()=>document.pointerLockElement?.id==='gl',null,{timeout:3000});
  else await page.waitForTimeout(90);
  await page.mouse.move(670,372);
  const b=await state();
  check(b.lock===(kind==='simulated'?'gl':null),view+' '+kind+' wrong capture state');
  check(b.yaw<a.yaw&&b.pitch>a.pitch,view+' '+kind+' first movement lost '+JSON.stringify([a,b]));
  await page.mouse.move(730,402,{steps:4});
  const c=await state();
  check(c.yaw<b.yaw&&c.pitch>b.pitch,view+' '+kind+' follow-up movement lost');
  cases.push(view+' '+kind);
 };
 try{
  await page.goto(url.href,{waitUntil:'domcontentloaded'});
  if (!await page.evaluate(() => document[Symbol.for('bladefall.qa.pointer-lock')] === Element.prototype.requestPointerLock && Object.hasOwn(document, 'pointerLockElement'))) throw Error('Use the protected Bladefall QA browser.');
  await page.bringToFront();
  await page.waitForFunction(()=>window.__BF3&&window.HERO3D?.ready,null,{timeout:45000});
  await page.evaluate(async()=>{
   const b=__BF3;await b.briarReady;b.loadMode('rl');
   Object.assign(b.meta,{heroName:'Vale',classId:'mage',classUnlocked:{mage:true},classes:{mage:{rank:1,xp:0,ch:{},v2:1}},originSeen:true,introSeen:true,hubTutDone:true,tutOff:true,camMode:'shoulder'});
   b.openHub();
  });
  await page.waitForFunction(()=>!BF_LOADING.active&&!BFPortalTravel.blocking&&__BF3.mode==='play');
  for(const view of ['shoulder','fps']){
   for(const kind of ['simulated','denied','missing','throws']){
    await unlock();
    await page.evaluate(([view,kind])=>{
     __BF3.meta.camMode=view;__BF3.G.camPitch=0;
     const canvas=document.querySelector('#gl');
     delete canvas.requestPointerLock;
     if(kind==='denied')canvas.requestPointerLock=()=>Promise.reject(new DOMException('Denied','NotAllowedError'));
     if(kind==='missing')canvas.requestPointerLock=undefined;
     if(kind==='throws')canvas.requestPointerLock=()=>{throw new Error('Unavailable')};
     window.dispatchEvent(new Event('blur'));
    },[view,kind]);
    await page.mouse.move(615,350);
    await still('uninvited camera turn');
    await turn(view,kind);
    if(kind==='simulated'){
     await unlock();await still('release did not restore cursor');
     await turn(view,kind);
    }
   }
   await page.keyboard.press('Escape');
   await page.waitForFunction(()=>__BF3.mode==='pause');
   await still('mouse turned behind pause');
   await page.keyboard.press('Escape');
   await page.waitForFunction(()=>__BF3.mode==='play');
   await page.mouse.move(612,344);await still('stale cursor tracking after menu');
   await turn(view,'throws');
  }
  await page.evaluate(()=>{__BF3.meta.camMode='far';delete document.querySelector('#gl').requestPointerLock});
  await page.mouse.click(640,360);await still('overhead stole cursor');
  check(!errors.length,errors.join(', '));
  return {version:await page.evaluate(()=>document.documentElement.innerHTML.match(/const VERSION3D='([^']+)'/)[1]),cases,overhead:'ok',errors};
 }finally{await ctx.close()}
}
