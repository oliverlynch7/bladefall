const assert=require('node:assert/strict');
const f=require('../public/3d/fieldcraft.js'),a=require('../public/3d/weapon-actions.js');
function sim(hz,weapon={art:'sword',cls:'melee'}){
 const p={onGround:true,weapon,x:0,z:0,yaw:0,dodgeTimer:0,atkCd:0},g={p,stageIndex:0},i={attack:false};
 const tick=(held=false,speed=190,dt=1/hz)=>{
   i.attack=held;
   f.readControls(g,p,i,dt,false);
   const act=f.intent(g,p,i,dt,0,1,f.pattern(p.weapon),false);
   p.z+=speed*dt;
   return act;
 };
 const advance=(s,speed=190,held=false)=>{for(let j=0;j<Math.round(s*hz);j++)tick(held,speed)};
 return {p,g,i,tick,advance};
}
for(const hz of [20,30,60,90,144]){
 for(const [duration,speed,expected]of [[.45,190,true],[.45,70,false],[.15,190,false],[.42,0,false],[.42,-190,false]]){
   const {tick,advance}=sim(hz);
   advance(duration,speed);
   assert.equal(tick(true,speed).running,expected);
   assert(!tick(true,speed).running);
 }
 const {p,g,i,tick,advance}=sim(hz);
 advance(.5);p.onGround=false;tick();p.onGround=true;
 assert.equal(tick(true).running,false);
 advance(.45);f.resetControls(g);assert.equal(tick(true).running,false);
 advance(.45);p.warpSerial=1;assert.equal(tick(true).running,false);
 advance(.45);i.attackEdge=true;assert(tick().running);assert(!tick());
 advance(.45);i.attackEdge=true;p.atkCd=.05;assert(!tick());p.atkCd=0;assert(tick());assert(!tick());
}
const w={art:'staff',chg:'bolt',cls:'ranged'};
assert.equal(f.pattern(w),'charge');assert.equal(f.pattern(w,false),'repeat');
assert.equal(f.pattern(w,true,true),'repeat');
assert.match(f.handling(w),/brief ward.*pierce a line/);
for(const reason of ['dodge','menu','swap','lock','release']){
 const {p,g,i,tick,advance}=sim(60,w);
 advance(.45);advance(.8,190,true);assert(p.charging);
 if(reason==='dodge'){p.dodgeTimer=.2;tick(true);p.dodgeTimer=0;assert(!tick(true));}
 if(reason==='menu')f.resetControls(g);
 if(reason==='swap'){p.weapon={art:'wand'};assert(!tick(true));}
 if(reason==='lock')assert(!f.intent(g,p,i,.01,0,1,'charge',true));
 const hit=tick();
 if(reason==='release')assert(hit.charge>.6&&!hit.running);
 else assert.equal(hit,null);
 assert(!p.charging&&!tick());
}
const {p,tick,advance}=sim(60,w);
advance(.45);assert(!tick(true));assert(tick(false).running);assert(!tick());
p.swingId=10;f.swing(p,true);assert.equal(f.activeSwing(p),'run');
p.weapon={art:'sword'};assert.equal(f.activeSwing(p),'cancelled');
p.swingId++;f.swing(p,false,true);assert.equal(f.activeSwing(p),'cancelled');
p.basicActionKind='run';assert(a.valid(a.start(p,false,0)).running);
assert(!a.valid(a.start(p,true,1)).running);
for(const k of a.keys)for(let i=0;i<=40;i++){
 const r=a.sample(k,i/40,false,0,null,true);
 assert([...r.right,...r.left,...r.torso].every(Number.isFinite));
}
console.log('Five frame rates, buffered taps, release and cancellation, recovery, replication and running poses passed.');
