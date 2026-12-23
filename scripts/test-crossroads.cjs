// Run from the repo root. The browser companion qa-crossroads.cjs uses player physics.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const root={};
for(const name of ['world-plan','crossroads'])vm.runInNewContext(fs.readFileSync('public/3d/'+name+'.js','utf8'),{window:root});
const api=root.BFCrossroads,plan=root.BFWorldPlan;
const authored=JSON.parse(fs.readFileSync('public/design/campaign-geography/links.json','utf8'));
assert.equal(JSON.stringify(plan.links),JSON.stringify(authored));
assert.equal(Object.keys(plan.links).length,22);
for(const [id,links] of Object.entries(plan.links)){
 const side=id.startsWith('side'),zone=+(side?id[4]:id[0]),area=side?0:+id[2];
 const g={obstacles:[],side,zone,area,rooms:[]};api.install(g);assert.equal(g.crossroads.id,id);
 const count=g.obstacles.length;api.install(g);assert.equal(g.obstacles.length,count);
 assert(g.crossroads.paths.some(p=>p.main));assert(count>4);
 for(const [name,,ps] of links){
  for(const [x,z,y] of ps){
   g.p={x,z,y};assert(api.place(g).includes(name));assert(g.obstacles.some(o=>o.roadDeck&&o.x===x&&o.z===z&&Math.abs(o.h-y)<6),id)
  }
 }
 for(let i=1;i<count;i++){
  const a=g.obstacles[i-1],b=g.obstacles[i];
  assert(Math.abs(a.h-b.h)<=11,id);
  assert(Math.abs(a.x-b.x)<(a.w+b.w)/2&&Math.abs(a.z-b.z)<(a.d+b.d)/2,id)
 }
}
for(const flag of ['trial','bonusActive','escape','voyage','briarDistrict','bossRush','endless','arena']){
 const g={zone:1,area:0,[flag]:true,obstacles:[]};api.install(g);assert.equal(g.obstacles.length,0)
}
const shapes=new Set();
for(const boss of ['brute','warden','archer','sorcerer','colossus','king','tyrant']){
 const g={obstacles:[],walls:[]};api.court(g,boss);
 shapes.add(JSON.stringify(g));
 for(const o of [...g.walls,...g.obstacles]){
  assert(Math.abs(o.x)-o.w/2>100,boss);
  assert(Math.abs(o.x)+o.w/2<=457&&Math.abs(o.z)+o.d/2<=457,boss);
 }
}
assert.equal(shapes.size,7);
for(const riftHall of [false,true]){
 const g={hub:true,hubArt:{},hubNpcs:[],gates:[],riftHall,obstacles:[]};api.install(g);
 assert.equal(g.obstacles.length,riftHall?0:4);
 for(const o of g.obstacles)assert(Math.abs(o.x-300)>o.w/2+50||Math.abs(o.z-390)>o.d/2+50)
}
console.log('Route data, 22 continuous stairways, exclusions, seven Gauntlet courts and both hub plans passed.');
