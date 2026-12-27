const assert=require('node:assert/strict');
const N=require('../public/3d/marble-climb.js'),M=require('../public/3d/marble-guardian.js');
const S=require('../public/3d/story-state.js'),book=require('../public/3d/story/sunspire-orb.json');
for(const rate of [24,30,60,144])for(const brace of [true,false]){
 const p={hp:200,onGround:true},e={marbleGuardian:true,x:0,z:0,y:0,hp:4000,mcFractures:0};
 const g={boss:e,p,storyState:S.create(),marbleArena:{},bounds:{},cam:{},startPos:{},obstacles:[],storyObjects:[],healpads:[]};
 N.install(g);
 const k=g.marbleArena.nave;
 let hits=0,seq=0;
 const use=key=>{
  assert(N.show(g,g.storyObjects.find(o=>o.key===key)));
  const r=S.transact(g.storyState,book,{id:'nave'+(++seq),type:'world',key});
  assert(r.changed);g.storyState=r.state;
 };
 const press=()=>N.input(g,use)?.act();
 const tick=(seconds,opts={})=>{
  for(let n=0;n<Math.round(rate*seconds);n++){
   N.tick(g,1/rate,[p],()=>{},boss=>{assert.equal(boss.untargetable,false);hits++});
   N.step(g,opts,1/rate,use,()=>{});
   if(k.rider){
    const r=k.rider,pose=N.pose(e);
    if(r.i>=0&&r.to==null&&!r.exit)assert([p.x,p.y,p.z].every((v,i)=>Math.abs(v-pose.grips[r.i][i])<1e-6));
    for(const aspect of [.55,16/9]){
     const {eye,at}=N.camera(g,aspect),d=eye.map((v,i)=>at[i]-v);
     const next=pose.grips[Math.min(5,r.i+1)];
     const ray=next.map((v,i)=>v-eye[i]);
     if(!r.exit)assert(d.reduce((a,z,i)=>a+z*ray[i],0)/Math.hypot(...d)/Math.hypot(...ray)>.91);
    }
   }
  }
 };
 tick(.5);assert.equal(e.mcAge,0);
 p.z=1841;tick(2);
 if(brace)use('mc.shade.west');
 tick(2);
 assert(!g.obstacles.includes(k.broken));assert.equal(g.healpads.length,+brace);
 if(brace)assert(!N.show(g,g.storyObjects.find(o=>o.key==='mc.shade.east')));
 assert(k.lower.every((o,i)=>o.h===50+19*(i+1)));
 Object.assign(p,{x:-330,z:378,y:N.deck});tick(.6);
 assert(!k.rider);press();tick(.68);assert.equal(k.rider.i,0);
 press();tick(.68);press();tick(.72);assert.equal(k.rider.i,2);
 if(brace)press();tick(2.43);assert.equal(k.rider.i,brace?2:1);
 for(let j=k.rider.i;j<5;j++){press();tick(.68);assert.equal(k.rider.i,j+1)}
 const other=N.pose(M.snapshot(e));
 assert.deepEqual(other.grips,N.pose(e).grips);
 press();tick(2);assert(!k.rider&&p.onGround&&!p.climb&&p.hp===200);
 assert.equal(hits,1);assert.equal(e.mcFractures,1);assert(!N.show(g,k.crown));
 assert(e.mcSouth&&e.mcExposed>0&&!e.mcBrace);
}
for(let j=0;j<500;j++){
 const {foot}=N.pose({mcAge:12,mcLift:j*.01});
 assert([0,1].some(i=>foot(i).every(v=>Math.abs(v)<1e-6)));
}
console.log('Guardian Hall passed at 24–144 Hz: street, shared cover, stance, camera, shake, crown and safe release.');
