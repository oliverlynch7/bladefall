// Playwright CLI run-code --filename=scripts/capture-rooms-421.cjs
// In a fresh context, load the local game and capture the opening state of each map.
// Rebuild the design desk with python scripts/build-campaign-blueprints.py --rooms Atlas421.json
async root=>{
 const context=await root.context().browser().newContext();
 const page=await context.newPage();
 try{
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.goto("http://127.0.0.1:8817/3d/?mute=1&v=2421",{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.__BF3&&HERO3D?.ready);
 await page.evaluate(async()=>{document.body.classList.remove('t-attract','t-title');
 const b=__BF3;
 await b.briarReady;b.loadMode('rl');Object.assign(b.meta,{heroName:'Layout',introSeen:true,originSeen:true,tutOff:true,hubTutDone:true,classId:'mage'});b.meta.classUnlocked.mage=true;b.openHub()});
 const ready=async()=>{await page.waitForFunction(()=>!BF_LOADING.active);
 await page.waitForTimeout(480)};
 await ready();
 const maps=await page.evaluate(()=>{
 const maps=[],b=__BF3;
 function add(kind,region,i){
  const g=b.G,site=g.rooms421,lines=g.expedition?.lines||site?.lines||[],round=n=>Math.round(n||0);
  const pt=o=>[round(o.x),round(o.z),round(o.y)], rect=o=>[round(o.x),round(o.z),round(o.w),round(o.d),round(o.h)];
  const rooms=(site?.places||g.rooms).map((r,j)=>[r.name||('Room '+(j+1)),...pt(r),r.w,r.d,r.shape]);
  let ways=lines.map(l=>[l.main?1:0,...l.points.map(p=>p.map(round))]);
  if(g.trial) {
   let hall=BFRooms.trialPlan(g.trial,g.rooms[0].gx);
   ways=hall.edges.map(e=>[e.jump?0:1,...e.map(([gx,gz])=>pt(g.rooms.find(r=>r.gx===gx&&r.gz===gz)))])
  }
  let walls=[...g.walls,...g.obstacles.filter(r=>r.kind==='col'||r.trialCover)].filter(o=>o.w&&o.d).map(rect);
  maps.push({title:kind==='Boss'?b.ZONES[i].boss.name:g.areaName,kind,region,i,
   rooms,ways,start:pt(g.p),end:g.portalPos&&pt(g.portalPos),walls,
   floors:[...g.segments.filter(o=>!o.nofloor).map(o=>[...rect(o).slice(0,4),0]),...g.obstacles.filter(o=>o.kind==='plat'&&!o.nofloor).map(rect)].filter(a=>a[2]>0&&a[3]>0),
   props:(site?.features||[]).map(f=>[...pt(f),f.kind]),goals:[...(g.storyNpcs||[]).map(o=>[...pt(o),o.name]),...(g.storyObjects||[]).map(o=>[...pt(o),o.label]),...g.pickups.filter(o=>o.localItem).map(o=>[...pt(o),o.localItem.name]),...(g.enemies||[]).filter(o=>o.boss||o.hydraChain||o.frostOfficer||o===g.sideGuardian).map(o=>[...pt(o),o.label||o.name||o.type])].filter(a=>a[3])})
 }
 for(let i=0;i<8;i++){
  const Z=b.ZONES[i];
  for(let a of [0,1,-1]){
   b.openHub();b.enterZone(i);if(a){b.G.area=a;b.loadArea()}add(a<0?'Boss':'Campaign',Z.name,i)
  }
  if(i<7){b.openHub();b.meta.classUnlocked[Z.side.trial]=true;b.enterSide(i);add('Side',Z.name,i)}
 }
 for(let id in b.TRIALS){b.openHub();b.startTrial(id);add('Trial',b.G.trialLook?.name||id,8)}
 return maps
});
const saved=page.waitForEvent('download');await page.evaluate(maps=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(maps)],{type:'application/json'}));a.download='Atlas421.json';a.click();URL.revokeObjectURL(a.href)},maps);await (await saved).saveAs('Atlas421.json');if(errors.length)throw Error(errors.join("\n"));return maps.length
 }finally{await context.close()}
}