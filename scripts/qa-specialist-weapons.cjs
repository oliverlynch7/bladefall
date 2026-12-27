const assert=require('node:assert/strict');
// Caller supplies a disposable Playwright context, muted in Sparring Hall.
// Suspend the game frame after loading. This fixture advances the real simulation at 40 Hz.
// It replaces class and inventory state. Never attach it to a user's browser profile.
module.exports=async function sweep(page,onRow){
 const run=(fn,arg)=>page.evaluate(fn,arg);
 assert(await run(()=>window.freeze&&window.__BF3?.G?.sparringRoom&&window.HERO3D.ready),'Isolated, frozen Sparring Hall required');
 const setup=async()=>run(()=>{
 const b=__BF3,g=b.G,p=g.p,I=b.input;
 Object.assign(b.meta,{autoAttack:false,camMode:'far'});
 const dummy=g.enemies.find(e=>e.dummy);
 window.sim=(n=1)=>{for(let i=0;i<n;i++)b.update(.025)};
 window.fresh=(id='sword',cls='warrior')=>{
 b.meta.classId=cls;Object.assign(I,{attack:false,attackEdge:false,up:false,down:false,left:false,right:false,jz:0,jx:0,jump:false,jumpEdge:false,dodgeEdge:false});
 g.projectiles.length=0;BFField.resetControls(g);g.camYaw=Math.PI;Object.assign(p,{x:0,y:0,z:150,yaw:Math.PI,vx:0,vy:0,vz:0,atkCd:0,atkTimer:0,dodgeTimer:0,dodgeCdT:0,onGround:true,jumps:0,combatPose:null,weaponAction:null,weapon:b.makeWeapon(id,'common')});
 Object.assign(dummy,{x:0,y:0,z:-210,dead:false});sim(2);
 };
 window.stat=()=>[!!p.weaponAction?.running,p.weaponAction?.key||'-',!!p.weaponAction?.charged,p.swingId,p.atkCd,Math.round(p.z),g.trainState.hits,g.projectiles.length,p.charging,b.mode];
 window.dummy=dummy;fresh();
 });

await setup();
await run(async()=>{
 const b=__BF3,p=b.G.p,g=b.G,m=b.meta,I=b.input,T=await import('./three.module.js');
 const hook=T.Scene.prototype.onBeforeRender;
 T.Scene.prototype.onBeforeRender=function(...args){if(document.getElementById('bagDollCanvas'))window.bagHero=this.getObjectByName('Inventory hero')||window.bagHero;return hook.apply(this,args)};
 const decay=()=>new Promise(r=>setTimeout(r,9));
 const draw=()=>window.drawHero3D(p,g.time);
 const fit=(hero)=>{
  const grip=hero?.getObjectByName('WeaponPalmGrip')||hero?.getObjectByName('PirateFlintlock');
  if(!grip)return null;
  const pt=new T.Vector3(),mat=new T.Matrix4(),inv=hero.matrixWorld.clone().invert(),s=hero.getWorldScale(pt).x;
  const toLocal=o=>o.getWorldPosition(new T.Vector3()).applyMatrix4(inv);
  const chest=toLocal(hero.getObjectByName('Torso')),head=toLocal(hero.getObjectByName('Head'));let body=10,face=10,count=0;
  grip.traverse(o=>{
   if(!o.isMesh||!o.visible||!o.geometry.attributes.position)return;
   mat.multiplyMatrices(inv,o.matrixWorld);
   const v=o.geometry.attributes.position;
   for(let i=0;i<v.count;i++){
    pt.fromBufferAttribute(v,i).applyMatrix4(mat);
    body=Math.min(body,Math.hypot(pt.x-chest.x,Math.max(0,chest.y-.55-pt.y,pt.y-chest.y),pt.z-chest.z));
    face=Math.min(face,Math.hypot(pt.x-head.x,Math.max(0,head.y-pt.y,pt.y-head.y-.35),pt.z-head.z));
    count++;
   }
  });
  return [count,+body.toFixed(3),+face.toFixed(3),+(grip.userData.supportError||0).toFixed(3),...toLocal(grip).toArray().map(x=>+x.toFixed(3)),grip.userData.gripProfile?.kind,grip.visible];
 };
 window.finishSweep=()=>{T.Scene.prototype.onBeforeRender=hook};
 window.study=async(cid,tier,arch)=>{
   const rank=[1,5,10][tier];m.classId=cid;
   m.classLooks??={};m.classLooks[cid]=tier;
   m.classes[cid]={...m.classes[cid],rank,xp:0};m.petActive=null;m.hero=null;m.run=null;
   const intrinsic=b.intrinsicWeapon(cid),w=arch==='own'?intrinsic:b.makeWeapon(arch,arch==='iansblade'?'legendary':'common');
   fresh(w.arche,cid);Object.assign(p,{level:55,weapon:w,guardRecovery:0,cutHand:null,shieldT:0,castPlantT:0,attackHeld:false,weaponGuard:false,combo:0,comboT:0,swingCombo:-1,throwHideT:0});
   I.guard=false;g.projectiles.length=0;Object.assign(dummy,{x:0,z:p.z-42,y:0,r:14,dead:false,lastHit:-1,hp:1e6,maxHp:1e6,active:true});
   draw();for(let i=0;i<18;i++){await decay();draw();if(HERO3D.skin?.tier===tier&&HERO3D.skin?.classId===cid&&!__hero3dSwapState().reArming)break}
   const item={cid,tier,arch,art:w.art,model:HERO3D.model,skin:[HERO3D.skin?.classId,HERO3D.skin?.tier],name:__hero3dWeapon()?.name,idle:fit(HERO3D._wrap.children.find(o=>o.getObjectByName('Head')))};
   m.stash=b.DROP_ARCHES.concat('saber','dagger','iansblade').map(k=>({weapon:b.makeWeapon(k,k==='iansblade'?'legendary':'common')}));
   window.bagHero=null;
   b.openBag(()=>__BF_INSPECT_API.resume());
   item.mismatch=[...document.querySelectorAll('[data-eq]')].map(btn=>{
    const a=m.stash[+btn.dataset.eq]?.weapon;
    return a&&btn.disabled===(!!(b.CLASSES[cid].family.includes(a.art)||a.anyClass&&cid!=='monk'&&cid!=='pyromancer'))?a.arche:null;
   }).filter(Boolean);
   for(let i=0;i<12;i++){await decay();if(window.bagHero&&(w.art==='fist'||bagHero.getObjectByName('WeaponPalmGrip')||bagHero.getObjectByName('PirateFlintlock')))break}
   item.bag=window.bagHero&&fit(bagHero);
   item.slots=document.querySelectorAll('[data-eq]').length;item.portrait=!!window.bagHero;item.saber=!!window.bagHero?.getObjectByName('PirateSaber');
   document.getElementById('backBtn').click();
   const hits=g.trainState.hits;
   I.attack=true;sim();I.attack=false;sim(2);
   item.action=[p.weaponAction?.key,p.weaponAction?.duration,p.swingCombo,p.atkCd];
   item.projectiles=g.projectiles.length;draw();
   const hero=HERO3D._wrap.children.find(o=>o.getObjectByName('Head'));
   item.start=fit(hero);sim(4);draw();item.mid=fit(hero);
   sim(16);item.hits=g.trainState.hits-hits;
   if(w.chg){
     sim(40);Object.assign(dummy,{x:0,z:p.z-42});I.attack=true;sim(32);draw();item.wind=fit(hero);item.charge=p.chargeAmt;
     I.attack=false;sim();draw();item.release=[p.weaponAction?.key,p.weaponAction?.charged,g.projectiles.map(a=>a.shape),p.atkCd];sim(3);draw();item.end=fit(hero);sim(40);
   }
   return item;
 };
 window.pairs=Object.keys(b.CLASSES).flatMap(id=>{
  m.classId=id;
  const all=b.DROP_ARCHES.concat('saber','dagger','iansblade').filter(a=>!['monk','pyromancer'].includes(id)&&(b.ARCHES[a].anyClass||b.CLASSES[id].family.includes(b.ARCHES[a].art)));
  if(b.intrinsicWeapon(id))all.unshift('own');
  return all.flatMap(a=>[0,1,2].map(t=>[id,t,a]));
 });
});

 const plan=await run(()=>pairs),results=[];
 try{
   for(const row of plan){
    const item=await run(r=>study(...r),row),id=row.join('/');
    results.push(item);
    await onRow?.(item,results.length);
    assert(item.portrait&&item.slots>0&&!item.mismatch.length,id+' bag');
    assert.deepEqual(item.skin,row.slice(0,2),id+' skin');
    assert(item.hits>=1&&item.action[0]&&item.action[1]>0&&item.action[3]>0,id+' basic attack');
    if(item.charge!=null)assert(item.charge>.6&&item.release[1]&&item.release[3]>0,id+' release');
    if(item.art==='flintlock')assert(item.saber&&item.release[0]==='saber',id+' paired saber');
    if(item.art==='fist')continue;
    for(const sample of ['idle','bag','start','mid',...item.charge!=null?['wind','end']:[]]){
      const fit=item[sample];
      assert(fit&&fit[0]&&fit.slice(1,7).every(Number.isFinite),id+' '+sample);
      if(!fit.at(-1)&&sample==='end')continue; // weapon in flight
      assert(fit.at(-1)&&fit[1]>.22&&fit[2]>.3&&fit[3]<.05,id+' '+sample+' '+fit);
    }
   }
 }finally{await run(()=>finishSweep());}
 return results;
};
