// Playwright CLI. Use a fresh local save and real attack and projectile updates.
async root=>{
 const url=new URL(root.url());
 if(!['localhost','127.0.0.1','bladefall.pages.dev'].includes(url.hostname))throw Error('Open Bladefall first');
 url.pathname='/3d/';url.search='?mute=1';url.hash='';
 const ctx=await root.context().browser().newContext(),page=await ctx.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 try{
  await page.goto(url.href,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.__BF3&&window.HERO3D?.ready,null,{timeout:45000});
  await page.evaluate(async()=>{
   const b=__BF3;await b.briarReady;b.loadMode('rl');
   Object.assign(b.meta,{heroName:'Vale',classId:'mage',classUnlocked:{mage:true,ranger:true},classes:{mage:{rank:1,xp:0,ch:{},v2:1},ranger:{rank:1,xp:0,ch:{},v2:1}},originSeen:true,introSeen:true,hubTutDone:true,tutOff:true,autoAttack:false});
   b.openHub();
  });
  await page.waitForFunction(()=>!BF_LOADING.active&&!BFPortalTravel.blocking&&__BF3.mode==='play');
  const result=await page.evaluate(()=>{
   const b=__BF3,g=b.G,p=g.p,rad=Math.PI/180;
   const hits=[];
   function fight(view,cid,kind,degrees){
    b.meta.camMode=view;b.meta.classId=cid;
    Object.assign(p,{x:0,y:0,z:0,yaw:Math.PI,atkCd:0,onGround:true,weapon:b.classStartWeapon(cid)});
    Object.assign(g,{camYaw:0,enemies:[],projectiles:[],walls:[],doors:[],obstacles:[],_obsDirty:true});
    const a=degrees*rad,e=b.spawnEnemy('grunt',Math.sin(a)*240,Math.cos(a)*240,false);
    Object.assign(e,{y:0,active:true,hp:5000,maxHp:5000,stunT:3,dropT:0,speed:0});
    if(kind==='tap')b.playerAttack();
    else if(kind==='charge')b.chargeRelease(p,p.weapon,1);
    else b.SKILL_FX[kind](p,true,1);
    const pr=g.projectiles.find(q=>q.owner==='player'&&!q.visual);
    if(!pr||Math.abs(Math.atan2(pr.vx,pr.vz)-a)>.001)throw Error([view,cid,kind,'aim',pr&&Math.atan2(pr.vx,pr.vz),a]);
    for(let i=0;i<70&&e.hp===5000;i++)b.update(1/60);
    if(!(e.hp<5000))throw Error([view,cid,kind,'no impact',e.hp,pr.life,e.x,e.z,pr.x,pr.y,pr.z]);
    hits.push(view+' '+cid+' '+kind);
   }
   for(const view of ['shoulder','fps'])for(const cid of ['mage','ranger']){
    fight(view,cid,'tap',58);
    fight(view,cid,'charge',-58);
    fight(view,cid,cid==='mage'?'bolt':'deadeye',59);
   }
   return {hits,version:document.documentElement.innerHTML.match(/const VERSION3D='([^']+)'/)[1]};
  });
  if(errors.length)throw Error(errors.join(', '));
  return result;
 }finally{await ctx.close()}
}
