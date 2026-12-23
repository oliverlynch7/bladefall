// Run with a Playwright page on the local game. Keep bank/reset operations isolated.
async root=>{
const base=new URL(root.url());
if(!['127.0.0.1','localhost'].includes(base.hostname))throw Error('Local Bladefall QA only');
const ctx=await root.context().browser().newContext();
try{
const page=await ctx.newPage();
await page.goto(base.origin+'/3d/?mute=1');await page.waitForFunction(()=>window.__BF3&&HERO3D?.ready)
return await page.evaluate(async()=>{
 const b=__BF3;await b.briarReady;b.loadMode('rl');Object.assign(b.meta,{classId:'warrior',bank:null,run:null,originSeen:true,introSeen:true,hubTutDone:true,camMode:'far',tutOff:true,dialogueTTS:false,autoAttack:false});for(const id of Object.keys(b.TRIALS))b.meta.classUnlocked[id]=true;
 b.openHub();const fails=[],ok=[];
 for(const [id,items] of Object.entries(BFWorldPlan.links)){
 const side=id.startsWith('side'),z=Number(side?id.slice(4):id[0]);
 if(side)b.enterSide(z);else {b.enterZone(z);b.G.area=+id[2];b.loadArea()}
 const g=b.G,p=g.p;if(!g.crossroads||g.crossroads.id!==id){fails.push([id,'missing',g.area]);continue}
 for(const e of g.enemies)e.stunT=99999;p.invuln=99999;g.camYaw=Math.PI;
 for(const [name,,pts] of items)for(let flip=0;flip<2;flip++){
 const ps=flip?pts.slice().reverse():pts;
 const [X,Z,Y]=ps[0];Object.assign(p,{x:X,z:Z,y:Y+4,vx:0,vz:0,vy:0,onGround:true});let problem=false;
 for(const [x,z,y] of ps.slice(1)){
  let i=0;
  for(;i<540;i++){const dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);if(d<13)break;b.input.jx=dx/d;b.input.jz=dz/d;b.update(.016)}
  b.input.jx=b.input.jz=0;
  if(i>=540||Math.abs(p.y-y)>55){problem=true;fails.push([id,flip,x,z,y,...[p.x,p.z,p.y].map(Math.round),b.mode]);break}
 }
 if(!problem)ok.push(id)
 }
 }
 if(fails.length||ok.length!==44)throw Error(JSON.stringify({ok:ok.length,fails}));
 return {ok:ok.length,fails}
})}finally{await ctx.close()}
}
