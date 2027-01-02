const assert=require('node:assert/strict'),B=require('../public/3d/archery.js');
for(const hz of [20,30,60,90,144]){
 for(const arche of ['shortbow','bow','crossbow']){
  const weapon={arche},p={weapon,onGround:true},dt=1/hz;
  for(const run of [true,false]){
   B.draw(p,weapon,run);
   let shots=0;
   for(let i=0;i<hz;i++)if(B.step(p,dt))shots++;
   assert.equal(shots,1);
   B.draw(p,weapon,run);p.onGround=false;
   assert.equal(!!B.step(p,.3),arche==='shortbow');
   p.onGround=true;assert(!B.step(p,.3));
   B.draw(p,weapon,run);p.dodgeTimer=.12;assert(!B.step(p,.3));p.dodgeTimer=0;assert(!B.step(p,.3));
  }
 }
 for(let i=0;i<36;i++){
  const a=i*Math.PI/18,x=Math.sin(a),z=Math.cos(a);
  const near={r:2,h:44,x:x*7,z:z*7,y:0,active:true},far={...near,x:x*26,z:z*26};
  const g={doors:[{x:x*15,z:z*15,w:.1,d:.1,h:30}]};
  const n=40+990/hz;
  const shot=()=>({startX:0,startZ:0,x:x*n,y:18,z:z*n,vx:x*990,vz:z*990,vy:0,hitSet:[],size:2});
  const trace=()=>B.trace(g,shot(),1/hz,[far,near]);
  assert.deepEqual(trace().hits.map(h=>h.e),[near]);
  g.doors[0].open=true;
  assert.deepEqual(trace().hits.map(h=>h.e),[near,far]);
  g.walls=[{...g.doors[0],open:false,h:15}];assert.equal(trace().stop,Infinity);
  g.obstacles=[{...g.doors[0],open:false,y0:23}];assert.equal(trace().stop,Infinity);
 }
}
const w={arche:'bow',name:'Wind',dmg:18,cd:.3,fieldGrade:8,favorite:true};
B.migrate(w);B.migrate(w);assert.deepEqual([w.dmg,w.cd,w.fieldGrade,w.favorite],[32,.54,8,true]);
const A=require('../public/3d/mastery.js');
const foe={x:100,z:20,hp:50,maxHp:100},g={p:{x:0,z:0,weapon:{art:'bow',arche:'shortbow',rarity:'legendary'}},enemies:[foe],time:2},m={classId:'ranger'};
A.state(g,m).dodge=1;
const follow=A.decide(g,m,foe,null,{});
assert(follow.trigger&&follow.power);
g.p.weapon.arche='bow';
assert(!A.decide(g,m,foe,null,{}).trigger);
assert(A.decide(g,m,foe,null,{precision:true}).trigger);
console.log('Five rates, three bow releases, air and dodge cancellation, old upgrades and 180 swept trajectories passed.');

const hall={doors:[{x:0,z:40,w:80,h:120,d:.16}]};
assert(B.barrier(hall,0,0,10,0,130,0)<1);
hall.doors[0].open=true;
assert.equal(B.barrier(hall,0,0,10,0,130,0),Infinity);
const lance={x:0,z:100,y:-6,vx:0,vy:-120,vz:600,hitSet:[],size:2};
assert(B.trace({},lance,.1,[]).stop<1);
console.log('Cover and descending lance checks passed.');

// No render clock is involved in the local string state. The bolt stays
// off the rail throughout the empty part of the reload, including in a roll.
for(const hz of [20,30,60,90,144])for(const arche of ['shortbow','bow','crossbow']){
 const weapon={arche},cross=arche==='crossbow',dt=1/hz;
 for(const running of [false,true])for(const charge of arche==='bow'?[0,.72]:[0]){
  const p={weapon,onGround:true},duration=B.kit(weapon).action;
  const action={key:cross?'cross':'bow',duration,remaining:duration};
  B.draw(p,weapon,running,charge);
  let fired=false,last=B.stringPose(p,action);
  assert(last.nocked);
  while(action.remaining>dt){
   action.remaining-=dt;
   const release=B.step(p,dt);
   const cur=B.stringPose(p,action);
   assert.deepEqual(B.stringPose(p,action),cur);
   if(release){assert(!fired);fired=true;assert.equal(cur.draw,0);assert(!cur.nocked);}
   else if(!fired){assert(cur.nocked);assert(cur.draw>=last.draw);}
   else if(!cross){assert.equal(cur.draw,0);assert(!cur.nocked);}
   else{
    assert(cur.draw>=last.draw);
    assert.equal(cur.nocked,cur.phase>.88);
    assert.deepEqual(B.stringPose({...p,dodgeTimer:.15},action),cur);
   }
   last=cur;
  }
  assert(fired);if(cross)assert(last.nocked);
  assert.equal(B.stringPose(p,{...action,remaining:0}),null);
  assert.equal(B.stringPose(p,{...action,key:'sword'}),null);
 }
 const p={weapon,yaw:1.2,onGround:true};
 for(const mode of ['fps','shoulder']){
  assert.equal(B.viewYaw(p,mode,0),0);
  assert.equal(B.viewYaw(p,mode,2.17),2.17);
  for(const skill of ['r_volley','r_pierce'])assert.equal(B.viewYaw({...p,combatPose:{skill,remaining:.3}},mode,2.17),2.17);
  for(const skip of [{sitting:true},{dead:true},{dodgeTimer:.1},{_portrait:true},{combatPose:{skill:'shot',remaining:1}},{weapon:{arche:'wand'}}])
   assert.equal(B.viewYaw({...p,...skip},mode,2),null);
 }
 assert.equal(B.viewYaw(p,'far',2),null);
 assert.equal(p.yaw,1.2);
}
console.log('Local string, reload and close-camera facing passed at five update rates.');
