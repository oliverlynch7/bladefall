// Evaluate with the local browser QA runner. Never use a player's save or a public server.
async root=>{
 const server=new URL(root.url());
 if(!['127.0.0.1','localhost'].includes(server.hostname))throw Error('Local builds only');
 const ctx=await root.context().browser().newContext(),page=await ctx.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 try{
  await page.goto(server.origin+'/3d/?mute=1&qa=homecoming');
  await page.waitForFunction(()=>window.__BF3&&HERO3D?.ready);
  await page.evaluate(async()=>{
   const b=__BF3;await b.briarReady;b.loadMode('rl');
   const m=b.meta;Object.assign(m,{heroName:'Sable',hero:null,bank:null,run:null,originSeen:true,introSeen:true,hubTutDone:true,tutOff:true,autoAttack:false,classId:'mage',petActive:null,showArmor:true});
   m.classUnlocked.mage=true;m.classes.mage={rank:1,xp:0};
   m.fieldBook.secrets=BFRefuge.ids.map((_,i)=>i);
   b.enterWaystation();
  });
  await page.waitForFunction(()=>!BF_LOADING.active);
  const rows=[];
  for(let i=-1;i<8;i++){
   if(i>=0){
    await page.evaluate(i=>{const b=__BF3;b.openHub();b.enterZone(i);b.G.area=0;b.loadArea()},i);
    await page.waitForFunction(()=>!BF_LOADING.active&&__BF3.G._wild?.place);
   }
   const check=await page.evaluate(i=>{
    const b=__BF3,g=b.G,p=g.p,at=BFRefuge.door(g,b.meta);
    if(!at)throw Error('Missing door '+i);
    if(i>=0){
     if(Math.abs(b.campaignEnemyDamageMul()-(1.35+.095*i*6))>.00001)throw Error('Encounter damage '+i);
     if(i===0){
      p.weapon=b.makeWeapon('firestaff','rare');b.chargeRelease(p,p.weapon,.95);
      if(g.projectiles.at(-1)?.el!=='ice'||p.weapon.el!=='fire')throw Error('Altered Mage staff');
     }
     g.enemies.forEach(e=>e.active=false);
    }
    Object.assign(p,{...at,z:at.z+(i<0?51:0),onGround:true,invuln:100});
    const snap=()=>JSON.stringify([g.time,p.x,p.y,p.z,p.hp,p.mana,p.gear,p.weapon,g.storyState?.revision,g.enemies.map(e=>[e.x,e.z,e.hp])]);
    if(i<0){
     for(const host of [true,false]){
      b.MP.active=true;b.MP.isHost=host;b.updateInteract();
      if(g.interact?.label==='Enter your lodge')throw Error('Party entry');
     }
     b.MP.active=false;b.MP.isHost=true;
    }
    b.updateInteract();const label=g.interact?.label,before=snap();b.doInteract();
    if(!document.getElementById('hearthRoom')?.open)throw Error('Door '+i+' '+label);
    for(let t=0;t<100;t++)b.update(.016);
    if(snap()!==before)throw Error('World changed in room '+i);
    return label;
   },i);
   await page.keyboard.press('Escape');
   await page.waitForFunction(()=>__BF3.mode==='play'&&!document.getElementById('hearthRoom'));
   rows.push(check);
  }
  if(errors.length)throw Error(errors.join(' '));
  return {doors:rows,checks:['solo entry','host and guest exclusion','frozen combat','return to play','world scaling','Mage charged shot']};
 }finally{await ctx.close()}
}
