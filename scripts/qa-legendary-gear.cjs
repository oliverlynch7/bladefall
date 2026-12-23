async root=>{
 const url=root.url();
 if(!/^http:\/\/(127[.]0[.]0[.]1|localhost):/.test(url))throw Error('Open the local game first');
 const ctx=await root.context().browser().newContext(),page=await ctx.newPage(),errors=[];
 page.on('pageerror',err=>errors.push(err.message));
 const click=async sel=>{await page.waitForTimeout(640);await page.locator(sel).first().click({timeout:4800})};
 const load=async()=>{await page.goto(url);await page.waitForFunction(()=>window.__BF3&&HERO3D.ready);await page.evaluate(async()=>{await __BF3.briarReady;__BF3.loadMode('rl')})};
 try{
  await page.addInitScript(()=>{
   const raf=requestAnimationFrame;
   window.requestAnimationFrame=cb=>cb.name!=='frame'?raf(cb):raf(function draw(t){
    if(window.__BF3?.mode==='play'&&!window.BF_LOADING?.active&&!window.BFPortalTravel?.blocking)raf(draw);else cb(t);
   });
  });
  await load();
  await page.evaluate(()=>{
   const b=__BF3;
   Object.assign(b.meta,{hubTutDone:true,tutOff:true,originSeen:true,introSeen:true,zoneMax:7,zoneDone:{outskirts:true},run:null,bank:null,hero:null,classId:'mage',classUnlocked:{mage:true},gold:900});
   b.openHub();
   BFLegends.clear(b.meta,0);BFLegends.clear(b.meta,5);
   b.meta.stash=[{armor:b.makeArmor('uncommon','helmet','vigor')}];b.meta.hero=b.snapOf(b.G.p);b.persist();
  });
  await page.waitForTimeout(980);
  await page.evaluate(()=>__BF3.openForge(__BF3.wsResume));
  await click('#openReliquary');await click('[data-legend="fang"]');
  await page.waitForFunction(()=>document.querySelector('#relicModel')?.width===420&&document.querySelector('.l-words h3')?.innerText==='Hydra’s Fang');
  await click('#setLegend');await click('#backBtn');await click('#salvageBtn');
  await click('[data-break="0"]');
  if(!await page.evaluate(()=>__BF3.meta.stash.length===1))throw Error('Salvage needs confirmation');
  await click('[data-break="0"]');await click('#backBtn');await click('#fieldUpgrade');
  await load();
  const state=await page.evaluate(()=>{
   const b=__BF3,l=BFLegends.book(b.meta);
   return [b.meta.gold,l.active,l.owned.join(','),l.scrap,b.meta.stash.length,b.meta.hero.weapon.fieldGrade,b.meta.hero.gear.chest.fieldGrade];
  });
  if(JSON.stringify(state)!==JSON.stringify([265,'fang','knuckle,fang',0,0,8,8]))throw Error('Smith or relic persistence '+JSON.stringify(state));
  const encounters=await page.evaluate(async()=>{
   const b=__BF3;b.openHub();await new Promise(r=>setTimeout(r,1100));const out=[];
   for(const i of [1,7,8,4]){
    b.meta.zoneDone[b.ZONES[i>>1].id]=true;b.enterZone(i>>1,i%2);
    for(let j=0;j<140&&(BF_LOADING.active||BFPortalTravel.blocking);j++)await new Promise(resolve=>setTimeout(resolve,110));
    const g=b.G,p=g.p,r=g.expedition,s=r.secret||r.rides.find(v=>v.kind==='convoy').a;
    Object.assign(p,{x:s.x,y:s.y,z:s.z+28,onGround:true});
    if(i===4){g.storyState.flags['rk.breach.done']=true;for(const e of g.enemies)e.active=false}
    b.updateInteract();const label=g.interact?.label;b.doInteract();
    if(i===1){
     const gold=b.meta.gold;await new Promise(resolve=>setTimeout(resolve,720));
     const buy=document.getElementById('lanternBuy');if(!buy)throw Error(JSON.stringify([label,b.mode,s.id,g.hub,!!BF_LOADING.active,!!BFPortalTravel.blocking,document.body.innerText.slice(-110)]));buy.click();buy.click();
     if(gold-b.meta.gold!==160)throw Error('Merchant charged incorrectly');
    }else if(i===4){
     const ride=r.active;
     for(let j=0;j<650&&r.active;j++){
      const f=ride.t*4%1;b.input.attack=ride.battle?.action==='attack'&&f>.45;
      b.input.jumpEdge=ride.battle?.action==='jump'&&f>.43&&f<.5;b.update(1/60);
     }
     b.input.attack=false;
     if(ride?.battle?.won!==4||!r.convoyWon||!p.onGround||BFLegends.book(b.meta).scrap!==2)throw Error('Convoy landing or prize');
    }else{
     const e=s.enemy;if(!e||e===g.boss)throw Error('Challenge did not start');
     e.hp=Math.floor(e.maxHp*.4);
     for(let j=0;j<6;j++)b.update(1/60);
     if(!e.finalStrike)throw Error('Missing second phase');
     b.hitEnemy(e,99999,p,0,0,null);
     if(!e.dead||!BFLegends.book(b.meta).owned.includes(s.id))throw Error('Missing guardian reward');
    }
    out.push(label);
   }
   return out;
  });
  if(errors.length)throw Error(errors.join(','));
  return {state,encounters,errors};
 }finally{await ctx.close()}
}