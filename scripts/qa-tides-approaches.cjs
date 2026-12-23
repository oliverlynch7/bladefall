// Run from Playwright CLI with the local server at port 8817.
// Each approach starts in a fresh area. Combat and dialogue are tested separately.
async root=>{
 const ctx=await root.context().browser().newContext();
 const page=await ctx.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 try{
  await page.goto('http://127.0.0.1:8817/3d/?mute=1',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.__BF3&&HERO3D?.ready);
  const results=await page.evaluate(async()=>{
   document.body.classList.remove('t-attract','t-title');
   const b=__BF3;
   await b.briarReady;
   b.loadMode('rl');
   Object.assign(b.meta,{heroName:'Expedition',introSeen:true,originSeen:true,tutOff:true,hubTutDone:true,classId:'mage'});
   b.meta.classUnlocked.mage=true;
   const checks={entries:0,branches:0,rides:0};
   const branches=[['briar.water'],['woods.signal.crank'],['hp.bridge.clue'],['lc.orders'],['rk.arrow'],['kd.free'],
    ['ff.heater'],['ic.notes'],['ih.workers'],['gf.gate'],['sc.sail','sc.rudder','sc.drain','sc.rope'],
    ['tc.shackle'],['pc.clamp'],['sl.maintenance'],['cg.helmet','cg.coat'],[]];
   for(let i=0;i<16;i++){
    b.openHub();b.enterZone(i>>1);
    if(i%2){b.G.area=1;b.loadArea()}
    const g=b.G,r=g.expedition,p=g.p,input=b.input;
    const check=(ok,msg)=>{if(!ok)throw Error('Area '+i+' '+msg+' at '+Math.round(p.x)+','+Math.round(p.z))};
    check(r?.i===i,'region');
    const home={x:p.x,y:p.y,z:p.z,vx:0,vy:0,vz:0,onGround:true,invuln:999};
    g.enemies.forEach(e=>{e.dead=true;e.active=false;e.hp=0});
    const walk=(goal,name)=>{
     check(goal,'missing '+name);
     Object.assign(p,home);
     let next;
     for(let tick=0;tick<2400;tick++){
      if(Math.hypot(p.x-goal.x,p.z-goal.z)<93&&Math.abs(p.y-goal.y)<62){input.jx=input.jz=0;return}
      if(tick%6===0)next=BFExpedition.guide(g,goal);
      const dx=next.x-p.x,dz=next.z-p.z,d=Math.hypot(dx,dz)||1;
      g.camYaw=Math.PI;input.jx=dx/d;input.jz=dz/d;b.update(1/45);
     }
     check(false,'unreachable '+name)
    };
    walk(BFPartyNavigation.target(g),'first waypoint');checks.entries++;
    for(const key of branches[i]){
     // Simulate the service latch opening before entering the holding cells.
     if(key==='kd.free'){g.storyState.flags['kd.hidden']=true;g.obstacles=g.obstacles.filter(o=>o.prisonBlock!=='hidden');g._obsDirty=true}
     walk(g.storyObjects.find(o=>o.key===key),key);checks.branches++
    }
    for(const q of r.rides){
     for(const reverse of q.back?[false,true]:[false]){
      const start=reverse?q.b:q.a,end=reverse?q.a:q.b,label=reverse?'Ride back':q.label;
      Object.assign(p,home,start);
      if(q.flag)g.storyState.flags[q.flag]=true;
      b.updateInteract();check(g.interact?.label===label,'prompt '+label);g.interact.act();
      for(let k=0;k<280&&r.active;k++)b.update(1/60);
      check(!r.active&&Math.hypot(p.x-end.x,p.z-end.z,p.y-end.y)<1,'landing '+label);checks.rides++
     }
    }
   }
   b.openHub();
   if(b.G.expedition)throw Error('area state leaked into the Waystation');
   if(checks.rides!==19)throw Error('missing route');
   return checks
  });
  if(errors.length)throw Error(errors.join('\n'));
  return results
 }finally{await ctx.close()}
}
