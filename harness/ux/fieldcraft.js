// Stage each story gate and approach independently. Walkability sampling, both
// techniques, actual interactions and transition landings, without active enemies.
import assert from 'node:assert/strict';
import {browserSession,withPage,ready} from './browser.js';
await browserSession(async(browser,url)=>withPage(browser,{width:810,height:530},async page=>{
 await page.addInitScript(()=>{const raf=requestAnimationFrame;window.requestAnimationFrame=f=>window.freeze&&f.name==='frame'?0:raf(f)});
 await page.goto(process.argv.includes('--live')?'https://bladefall.pages.dev/3d/?mute=1':url,{waitUntil:'domcontentloaded'});await ready(page);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const result=await page.evaluate(async()=>{
 const b=__BF3;await b.briarReady;window.freeze=true;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));b.loadMode('rl');Object.assign(b.meta,{bellbridge:true,heroName:'Vale',introSeen:true,originSeen:true,tutOff:true,zoneMax:7,zoneDone:Object.fromEntries(b.ZONES.map(z=>[z.id,true])),classUnlocked:Object.fromEntries(Object.keys(b.CLASSES).map(id=>[id,true]))});

 const report=[];
 for(const [zone,[kind,label,start,end,gate]] of BFRoad.crossings.entries()){
 b.meta.hero=null;b.meta.classId=kind;b.enterZone(zone);BFPortalTravel.reset();BF_LOADING.reset();const g=b.G,p=g.p;
 if(gate)g.storyState.flags[gate]=true;
 const update=n=>{for(let i=0;i<n;i++){g.p.invuln=80;b.update(.025)}};
 update(12);
 if(!g._road?.path){report.push([zone,'site unavailable']);continue}
 const paths=BFRoad.sites(g._road.path);g.enemies.length=0;
 for(const path of paths){
  b.meta.classId=path.kind;
  update(6);
  const near=path.kind==='ranger'?113:53,candidates=[];
  const pick=()=>{
   for(let i=0;i<16;i++){
    const a=Math.PI*i/8,x=path.a.x+Math.round(Math.sin(a)*near),z=path.a.z+Math.round(Math.cos(a)*near);
    const y=b.floorAt(x,z,p.r,path.a.y+10);if(!isFinite(y)||Math.abs(y-path.a.y)>30)continue;
    Object.assign(p,{x,y,z,vx:0,vy:0,vz:0,onGround:true,dead:false});
    b.resolveObstacles(p,p.r,y);
    if(Math.hypot(p.x-x,p.z-z)>4)continue;
    b.updateInteract();const it=g.interact;
    if(it?.label===path.label)candidates.push([x,y,z]);
   }
  }
  pick();
  if(!candidates.length)throw Error('No approach at '+zone+' '+path.kind);
  const [x,y,z]=candidates[0];
  const act=()=>{b.updateInteract();const label=g.interact?.label;b.doInteract();return label};
  Object.assign(p,{x,y,z,vx:0,vz:0,vy:0,onGround:true});
  const first=act();
  update(72);
  if(path.kind==='warrior'){act();update(32)}
  if(!path.opened)throw Error('Failed to open '+[zone,path.kind,first,p.x,p.y,p.z,b.mode]);
  Object.assign(p,path.a);p.onGround=true;
  g.enemies.length=0;
  const cross=act(),phase=BFPortalTravel.phase;
  await new Promise(r=>setTimeout(r,670));BFPortalTravel.reset();
  if(Math.hypot(p.x-path.z.x,p.z-path.z.z)>5)throw Error('Crossing '+[zone,cross,b.mode,p.x,p.z,path.z.x,path.z.z,phase,g.enemies.length]+' failed');
  if(paths.length>1){
   const q=g._wild.place;
   for(const side of [-1,1]){
    Object.assign(p,{x:q.x+side*111,z:q.z,y:q.y,vx:0,vy:0,vz:0,onGround:true});
    update(9);
   }
   const chests=g.chests.filter(c=>c.rewardKey?.endsWith(':excursion:'+zone));
   if(chests.length!==1)throw Error('Expected one shared cache in '+zone+' got '+chests.length);
   const size=b.meta.stash.length,already=chests[0].opened;
   b.openChest(chests[0]);b.openChest(chests[0]);BFChestReveal.clear();
   if(!chests[0].opened||b.meta.stash.length!==size+(already?0:1)||already!==(path!==paths[0]))throw Error('Duplicate or missing reward '+zone);
   Object.assign(p,path.z);p.onGround=true;
  }
  const back=act();
  await new Promise(r=>setTimeout(r,670));BFPortalTravel.reset();
  if(Math.hypot(p.x-paths[0].a.x,p.z-paths[0].a.z)>5)throw Error('Return '+zone+' '+back+' failed');
  report.push([zone,path.kind,candidates.length]);
  if(paths.length>1){
   b.meta.fieldBook.road.shortcuts&=~(1<<zone);
   for(const q of paths){q.opened=false;q.cracked=false;}
  }
 }
 }
 return report;
 });
 console.log('Staged approaches, activation and round trips',JSON.stringify(result));
 assert.equal(result.length,10);assert.deepEqual(errors,[]);
}));
