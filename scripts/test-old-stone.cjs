const assert=require('node:assert/strict'),B=require('../public/3d/old-stone.js');
const guards=[1,2,3].map(mid=>({mid,briarGuard:true})),other={mid:4,x:5,z:2};
const g={zone:0,area:0,briarDistrict:{},briarJourney:{signs:[{z:-2740}]},
 storyState:{flags:{}},p:{x:0,z:0},bounds:{},obstacles:[],segments:[],enemies:[...guards,other],
 patrolWork:{slots:guards.map(({mid})=>({mid}))}};
B.install(g);const size=g.segments.length;
B.install(g);B.deploy(g);B.deploy(g);
assert.equal(g.segments.length,size);assert.equal(g.obstacles.length,1);
assert.deepEqual(other,{mid:4,x:5,z:2});
for(const [i,e] of guards.entries()){
 const {x,y,z}=e;
 assert.equal(y,B.height(x,z));assert.equal(y,220);
 assert.deepEqual(e.encHome,{x,y,z});assert.deepEqual(g.patrolWork.slots[i],{mid:e.mid,x,y,z});
}
for(const i of [0,1]){
 let last;
 for(let t=B.starts[i];t<=B.edge;t+=2){
  const a=B.road(i,t);
  for(const offset of [-.65,0,.65]){
   const p={x:-t,z:a.z+a.w*offset},q={...p};B.constrain(q,16);assert.deepEqual(q,{...p,x:Math.max(p.x,-B.edge+16*.78)});
   assert(Number.isFinite(B.height(p.x,p.z)));
  }
  assert.equal(B.height(a.x,a.z),a.y);
  if(last)assert(Math.abs(a.y-last.y)<1);
  last=a;
 }
}
for(let z=B.south;z>=B.north;z-=3)assert.equal(B.height(-B.center,z),220);
const gate={x:-210,z:-4240};
assert.equal(B.guide(g,gate,guards),gate);
g.storyState.flags['briar.bridge']=true;
assert.equal(B.guide(g,guards[0],guards).navLabel,'Mill crossing');
g.p={x:-B.center,z:-3740};
assert(B.guide(g,gate,[]).z<g.p.z);
g.p={x:-400,z:-4210};
assert(B.guide(g,guards[2],guards).x<g.p.x);
assert.equal(B.guide(g,gate,[]),gate);
assert.deepEqual(g.storyState.flags,{'briar.bridge':true});
console.log('Old Stone Bridge surfaces, entrances, return, guard patrols and repeat installation passed.');
