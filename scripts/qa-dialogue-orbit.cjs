// Playwright CLI run-code from a Bladefall tab. Exercise simulated mouse capture
// in a fresh, muted browser context and leave the original save untouched.
async root=>{
 const context=await root.context().browser().newContext({viewport:{width:1280,height:720}});
 const page=await context.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 let checks=0;
 const check=(ok,msg)=>{if(!ok)throw Error(msg);checks++};
 const drag=async(x,y,X,Y)=>{
  await page.mouse.move(x,y);await page.mouse.down();
  await page.mouse.move(X,Y,{steps:12});await page.mouse.up();
 };
 const state=()=>page.evaluate(()=>{
  const b=__BF3,g=b.G,a=BFHubDialogue.active;
  return {mode:b.mode,cam:b.meta.camMode,yaw:g.camYaw,pitch:g.camPitch,eye:g.eye,
   drag:!!a?.drag,angle:a?.orbit?.yaw,tilt:a?.orbit?.pitch,line:a?.lineId,
   attack:g.p.attackHeld,locked:!!document.pointerLockElement};
 });
 try{
  await page.goto(new URL('/3d/?mute=1',root.url()).href);
  if (!await page.evaluate(() => document[Symbol.for('bladefall.qa.pointer-lock')] === Element.prototype.requestPointerLock && Object.hasOwn(document, 'pointerLockElement'))) throw Error('Use the protected Bladefall QA browser.');
  await page.waitForFunction(()=>window.__BF3&&window.HERO3D?.ready);
  await page.evaluate(async()=>{
   const b=__BF3;await Promise.all([b.briarReady,BFHubDialogue.ready]);b.loadMode('rl');
   Object.assign(b.meta,{heroName:'Vale',classId:'mage',classUnlocked:{mage:true},
    classes:{mage:{rank:1,xp:0,ch:{},v2:1}},originSeen:true,introSeen:true,
    hubTutDone:true,tutOff:true,run:null,bank:null,camMode:'shoulder'});
   b.openHub();
  });
  await page.waitForFunction(()=>!BF_LOADING.active&&!BFPortalTravel.blocking&&__BF3.mode==='play');
  const open=async()=>{
   await page.evaluate(()=>{
    const b=__BF3,g=b.G,n=g.hubNpcs.find(q=>q.id==='quartermaster');
    Object.assign(g.p,{x:n.x+90,z:n.z+90});b.openNpcTalk(n);
   });
   await page.waitForSelector('#hubGreetingContinue:enabled');
   await page.waitForTimeout(1900);
  };
  await open();
  const before=await state();
  await page.mouse.click(350,300);
  const panel=await page.locator('.hub-dialogue-panel').boundingBox();
  await drag(panel.x+50,panel.y+70,305,270);
  check((await state()).angle==null,'panel or click started an orbit');
  await drag(205,240,410,325);
  await page.waitForTimeout(450);
  const moved=await state();
  check(moved.angle!=null&&Math.abs(moved.eye.x-before.eye.x)>15&&Math.abs(moved.eye.y-before.eye.y)>10,'orbit and tilt');
  check(!moved.drag&&!moved.locked&&!moved.attack&&moved.line===before.line,'unintended game input');
  await page.mouse.move(55,110);
  check((await state()).angle===moved.angle,'release did not stop drag');
  const button=await page.locator('#hubGreetingContinue').boundingBox();
  await drag(490,260,button.x+50,button.y+15);
  const crossed=await state();
  check(crossed.angle!==moved.angle&&crossed.line===before.line&&await page.locator('#hubGreetingContinue').isVisible(),'cross-panel drag activated a reply');
  // The single greeting now goes straight to the shop. Exercise the reply
  // transition on Thomas below, where a conversation still has a reply.
  check((await page.locator('#hubGreetingContinue').innerText()).includes('Shop'),'quartermaster service');
  await page.mouse.move(270,250);await page.mouse.down();await page.mouse.move(310,220);
  await page.evaluate(()=>window.dispatchEvent(new Event('blur')));
  check(!(await state()).drag,'blur left pointer captured');
  await page.mouse.up();await page.keyboard.press('Escape');
  const after=await state();
  check(after.mode==='play'&&after.cam===before.cam&&after.yaw===before.yaw&&after.pitch===before.pitch,'gameplay view changed');
  await open();
  check((await state()).angle==null,'new conversation inherited orbit');
  await page.keyboard.press('Escape');
  await page.evaluate(()=>{
   const b=__BF3;b.meta.camMode='far';b.enterZone(0);b.G.p.invuln=999;b.G.enemies.forEach(e=>e.stunT=999);
  });
  await page.waitForFunction(()=>!BF_LOADING.active&&!BFPortalTravel.blocking);
  await page.evaluate(()=>{Object.assign(__BF3.G.p,{x:0,y:0,z:410});__BF3.briarRequest('open',{npc:'thomas'})});
  await page.waitForSelector('#hubChoices button:enabled');
  await drag(550,250,345,299);
  const story=await state();
  check(story.angle!=null&&story.line==='briar.thomas.first','story camera');
  await page.locator('#hubChoices button:enabled').first().click();
  await page.waitForTimeout(600);
  const reply=await state();
  check(reply.line==='briar.thomas.protect'&&reply.angle===story.angle,'story reply or angle lost');
  check(!errors.length,errors.join('\n'));
  return {checks,areas:['Waystation','Briar Town'],errors};
 }finally{await context.close()}
}
