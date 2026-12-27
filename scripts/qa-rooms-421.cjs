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
   const checks={rooms:0,sideRooms:0,sideRoutes:0,entries:0,branches:0,rides:0};
   const branches=[['briar.water'],['woods.signal.crank'],['hp.bridge.clue'],['lc.orders'],['rk.arrow'],['kd.free'],
    ['ff.heater'],['ic.notes'],['ih.workers'],['gf.gate'],['sc.sail','sc.rudder','sc.drain','sc.rope'],
    ['tc.shackle'],['pc.clamp'],['sl.maintenance'],['cg.helmet','cg.coat'],[]];
   for(let i=0;i<16;i++){
    b.openHub();b.enterZone(i>>1);
    if(i%2){b.G.area=1;b.loadArea()}
    const g=b.G,r=g.expedition,p=g.p,input=b.input;
    const check=(ok,msg)=>{if(!ok)throw Error('Area '+i+' '+msg+' at '+Math.round(p.x)+','+Math.round(p.z))};
    check(r?.i===i,'region');
    check(g.rooms421.places.length===BFRooms.plans[i].length,'incomplete room set');
    checks.rooms+=g.rooms421.places.length;
    if(i===2)for(let j=0;j<=12;j++)check(b.floorAt(230-116*j/12,-2680-j*13,14,12)>=0,'winch landing');
    const home={x:p.x,y:p.y,z:p.z,vx:0,vy:0,vz:0,onGround:true,invuln:999};
    g.enemies.forEach(e=>{e.dead=true;e.active=false;e.hp=0});
    const walk=(goal,name)=>{
     check(goal,'missing '+name);
     Object.assign(p,home);
     let next;
     for(let tick=0;tick<2400;tick++){
      if(Math.hypot(p.x-goal.x,p.z-goal.z)<93&&Math.abs(p.y-goal.y)<62){input.jx=input.jz=0;return}
      // Stay on shore during the optional breaker. The service latch is
      // beyond a mechanical bridge that must first be turned toward the sun.
      if(i===10&&g._siege?.wave&&Math.abs(p.z-g._siege.wave.z)<110&&p.onGround)input.jumpEdge=true;
      const gallery=i===13&&p.z>650&&name==='sl.maintenance';
      if(gallery&&Math.hypot(p.x,p.z-1520)<45&&!g.library.dial.n&&!g.library.dial.t){
       b.updateInteract();b.doInteract();
      }
      if(tick%6===0)next=gallery?BFGallery.guide(g):BFExpedition.guide(g,goal);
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
      // The moving prison fight lasts four 2.5-second beats. Allow one tick for rounding.
      const convoy=q.kind==='convoy',limit=convoy?601:280;
      let elapsed=0;
      while(elapsed<limit&&r.active){b.update(1/60);elapsed++}
      if(convoy)check(elapsed>=600&&p.onGround,'convoy duration and landing');
      check(!r.active&&Math.hypot(p.x-end.x,p.z-end.z,p.y-end.y)<1,'landing '+label);checks.rides++
     }
    }
   }
   // Exercise both directions. Invoke the normal guardian defeat handler once
   // here, outside the campaign playthrough. These checks isolate collisions.
   for(let i=0;i<7;i++){
    b.openHub();
    const s=b.ZONES[i].side;
    b.meta.classUnlocked[s.trial]=true;
    b.enterSide(i);
    const g=b.G,r=g.rooms421,p=g.p,I=b.input;
    if(!r||g.portal)throw Error('bad side entrance '+i);
    if(i===0)b.killEnemy(g.sideGuardian,false);
    g.enemies.forEach(e=>{e.active=false;e.dead=true});
    const routes=r.lines.map(l=>l.points);
    for(const points of [...routes,...routes.map(a=>a.slice().reverse())]){
     checks.sideRoutes++;
     const [x,z,y]=points[0];
     Object.assign(p,{x,z,y,vx:0,vy:0,vz:0,onGround:true,invuln:999});
     for(const [x,z,y] of points.slice(1)){
      let k=0;
      for(;k<640;k++){
       const dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);
       if(d<35&&Math.abs(p.y-y)<46)break;
       g.camYaw=Math.PI;I.jx=dx/(d||1);I.jz=dz/(d||1);
       b.update(1/42)
      }
      I.jx=I.jz=0;
      if(k===640)throw Error(s.id+' cannot reach '+[x,z,y]+' from '+[p.x,p.z,p.y])
     }
    }
    const exit=r.places.at(-1);
    if(!g.portal||Math.abs(g.portal.y-exit.y)>6||(i?g.localMission.progress!==3:!g.sideTaskDone))
     throw Error(s.id+' exit '+JSON.stringify([g.portal,exit.y]));
    checks.sideRooms+=g.rooms.length
   }
   if(checks.rooms!==167||checks.sideRooms!==63)throw Error(JSON.stringify(checks));
   b.openHub();
   if(b.G.expedition)throw Error('area state leaked into the Waystation');
   if(checks.rides!==20)throw Error('expected 14 outward rides and 6 returns, tested '+checks.rides);
   const trials=[];
   for(const [id,T]of Object.entries(b.TRIALS)){
    b.openHub();b.startTrial(id);const g=b.G;
    const plan=BFRooms.trialPlan(id,g.rooms[0].gx);
    const seen=new Set([plan.order[0]]);
    for(let j=0;j<plan.order.length;j++)for(const e of plan.edges)if(!e.jump&&e.some(o=>seen.has(o)))e.forEach(o=>seen.add(o));
    for(const e of plan.edges){
     if(e.jump)continue;
     const [a,c]=e.map(([gx,gz])=>g.rooms.find(r=>r.gx===gx&&r.gz===gz));
     for(let k=0;k<=60;k++){
      const t=k/60,x=a.x+(c.x-a.x)*t,z=a.z+(c.z-a.z)*t;
      if(!Number.isFinite(b.floorAt(x,z,14,10)))throw Error(id+' missing floor '+x+','+z);
      if(g.obstacles.some(o=>o.trialCover&&Math.abs(o.x-x)<o.w/2+16&&Math.abs(o.z-z)<o.d/2+16))throw Error(id+' blocked lane')
     }
    }
    const result=[id,g.rooms.length,seen.size,g.enemies.length,T.kills,g.obstacles.filter(o=>o.trialCover).length];
    trials.push(result);
    if(g.trial!==id||seen.size!==g.rooms.length||g.enemies.length<T.kills||!result[5])throw Error(JSON.stringify(result));
   }
   checks.trials=trials.length;
   checks.trialRooms=trials.reduce((n,a)=>n+a[1],0);
   return checks
  });
  if(errors.length)throw Error(errors.join('\n'));
  return results
 }finally{await ctx.close()}
}
