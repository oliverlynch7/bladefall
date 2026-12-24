// Playwright CLI run-code. Point the active tab at a running Bladefall build.
// Use a fresh browser context so the test never touches the player's profile.
async root=>{
 const ctx=await root.context().browser().newContext();
 const page=await ctx.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',m=>{if(/Shader Error|CONTEXT_LOST/i.test(m.text()))errors.push(m.text())});
 try{
  await page.goto(new URL('/3d/?mute=1',root.url()).href);
  await page.waitForFunction(()=>window.__BF3&&window.HERO3D?.ready);
  const ids=await page.evaluate(async()=>{
   const b=__BF3;
   await b.briarReady;
   b.loadMode('rl');
   Object.assign(b.meta,{heroName:'Vale',classId:'mage',originSeen:true,introSeen:true,hubTutDone:true,tutOff:true,overheadZoom:1.15});
   return Object.keys(b.TRIALS);
  });
  let samples=0;
  for(const id of ids){
   await page.evaluate(id=>{
    const b=__BF3;
    b.meta.camMode='far';b.openHub();b.startTrial(id);
    b.G.p.invuln=999;
    b.G.enemies.forEach(e=>{e.dead=true;e.hp=0});
   },id);
   await page.waitForFunction(id=>!BF_LOADING.active&&!BFPortalTravel.blocking&&window.__world3d?.().counts?.trial===id,id);
   samples+=await page.evaluate(async()=>{
    const b=__BF3,g=b.G,p=g.p,frame=()=>new Promise(requestAnimationFrame);
    const stage=__hero3dScene().children.find(o=>o.name===g.trialLook.name);
    const check=(ok,msg)=>{if(!ok)throw Error(g.trial+' '+msg)};
    check(stage?.userData.sightline,'missing trial artwork');
    let n=0;
    for(const r of g.segments.slice(g.rooms.length)){
     for(const t of [-.55,-.3,0,.3,.55]){
      const x=r.x+(r.w>r.d?r.w*t:0),z=r.z+(r.w>r.d?0:r.d*t);
      Object.assign(p,{x,y:0,z,vx:0,vy:0,vz:0});
      Object.assign(g.cam,{x,y:0,z});
      await frame();
      check(Math.hypot(g.eye.x-g.cam.x,g.eye.y-g.cam.y-296,g.eye.z-g.cam.z-330)<.001,'camera moved at '+x+','+z);
      n++;
     }
    }
    for(const mode of ['far','fps','shoulder','far']){
     b.meta.camMode=mode;await frame();await frame();
     check(g._trialCutaway===(mode==='far')&&stage.children[1].material.transparent===(mode==='far'),'wrong wall pass in '+mode);
     check(!stage.children[0].material.transparent,'floor faded');
     check(b.meta.overheadZoom===1.15,'lost chosen zoom');
    }
    check(n>0,'missing corridors');
    return n;
   });
  }
  if(errors.length)throw Error(errors.join('\n'));
  return {trials:ids.length,samples,modeChecks:ids.length*4};
 }finally{await ctx.close()}
}
