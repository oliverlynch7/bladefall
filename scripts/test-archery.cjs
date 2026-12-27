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
