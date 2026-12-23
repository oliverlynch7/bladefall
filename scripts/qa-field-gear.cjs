async root=>{
 const url=root.url();
 if(!/^http:\/\/(127[.]0[.]0[.]1|localhost):/.test(url))throw Error('Open the local game first');
 const ctx=await root.context().browser().newContext();
 try{
  const page=await ctx.newPage();
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  const load=async()=>{await page.goto(url);await page.waitForFunction(()=>window.__BF3&&HERO3D.ready);await page.evaluate(async()=>{const b=__BF3;await b.briarReady;b.loadMode('rl')})};
  await load();
  const rows=await page.evaluate(()=>{
   const b=__BF3;
   Object.assign(b.meta,{run:null,bank:null,hero:null,originSeen:true,introSeen:true,classId:'mage',classUnlocked:{mage:true},classes:{mage:{rank:1,ch:{},v2:1}},zoneMax:0,zoneDone:{}});
   b.openHub();const rows=[];
   for(let z=0;z<8;z++){
    b.enterZone(z);const g=b.G,p=g.p;p.weapon=b.classStartWeapon('mage');p.gear.chest=b.makeArmor('common','chest','vigor');p.maxHp=800;
    const hit=t=>{
     p.weapon.fieldGrade=t;p.gear.chest.fieldGrade=t;p.hp=650;p.invuln=0;p.shieldHp=0;
     const e=b.spawnEnemy('grunt',p.x+45,p.z,false);Object.assign(e,{hp:10000,maxHp:10000,active:true});
     b.hitEnemy(e,100,p,0,0,null);b.hurtPlayer(40,e.x,e.z,e);
     return [Math.round(10000-e.hp),Math.round(650-p.hp)];
    };
    rows.push([z+1,...hit(1),...hit(z+1)]);
   }
   // Unmarked snapshots predate field tiers. This save has no new item fields.
   const p=b.G.p;p.weapon=b.classStartWeapon('mage');delete p.gear.chest.fieldGrade;
   Object.assign(b.meta,{run:null,bank:null,hero:b.snapOf(p),zoneMax:7,gold:900,heroName:'TestMage'});
   b.persist();return rows;
  });
  for(let i=1;i<rows.length;i++){
   const [z,weak,hurt,full,protectedHp]=rows[i];
   if(!(weak<rows[i-1][1]&&hurt>rows[i-1][2]&&full>weak&&protectedHp<hurt))throw Error('Missing equipment impact '+z);
  }
  await load();
  const upgraded=await page.evaluate(async()=>{
   const b=__BF3;if(b.meta.hero?.weapon?.name!=='Splintered Staff'||b.meta.gold!==900)throw Error('legacy snapshot');
   b.openHub();await new Promise(r=>setTimeout(r,980));b.openCampaignEntry(7);await new Promise(r=>setTimeout(r,720));
   const el=document.getElementById('fieldUpgrade');if(!el)throw Error('Preflight missing');
   el.click();el.click();if(b.meta.gold===900)throw Error(JSON.stringify([b.mode,!!b.meta.bank,el.isConnected,el.disabled,b.G.hub,document.body.innerText.slice(-220)]));return [b.meta.gold,b.meta.hero.weapon.name,b.meta.hero.weapon.fieldGrade,b.meta.hero.gear.chest.fieldGrade];
  });
  await load();
  const saved=await page.evaluate(()=>{const b=__BF3;return [b.meta.gold,b.meta.hero.weapon.name,b.meta.hero.weapon.fieldGrade,b.meta.hero.gear.chest.fieldGrade]});
  if(saved[0]!==215||saved[1]==='Splintered Staff'||saved[2]!==8||saved[3]!==8||JSON.stringify(saved)!==JSON.stringify(upgraded))throw Error('Upgrade transaction '+JSON.stringify({upgraded,saved}));
  const classes=await page.evaluate(async()=>{
   const b=__BF3;b.openHub();await new Promise(r=>setTimeout(r,980));
   const ids=Object.keys(b.CLASSES);
   for(const id of ids){
    b.meta.classId=id;b.meta.classUnlocked[id]=true;b.meta.gold=230;
    const p=b.G.p,w=b.classStartWeapon(id);p.weapon=w;p.gear.chest=null;
    b.openCampaignEntry(1);await new Promise(r=>setTimeout(r,650));
    const button=document.getElementById('fieldUpgrade');
    if(!button)throw Error('No Smith offer for '+id);
    button.click();
    if(BFFieldGear.offense(p)!==2||p.gear.chest?.fieldGrade!==2||b.meta.gold!==(w.intrinsic?172:85))throw Error('First tier purchase failed for '+id+' '+JSON.stringify([b.meta.gold,p.gear.chest?.fieldGrade,BFFieldGear.offense(p),button.textContent,button.disabled,b.G.hub,b.meta.zoneMax,!!b.meta.bank,p.weapon.name]));
    if(w.intrinsic?p.weapon!==w:p.weapon.name===w.name)throw Error('Incorrect starter handling for '+id);
   }
   return ids.length;
  });
  if(errors.length)throw Error(errors.join(','));
  return {rows,saved,classes,errors};
 }finally{await ctx.close()}
}