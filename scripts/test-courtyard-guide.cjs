'use strict';
const assert=require('node:assert/strict');
global.window=global;
const court=require('../public/3d/palace-courtyard.js');
const journal=require('../public/3d/journal-clues.js');
require('../public/3d/walk-grades.js');
require('../public/3d/party-navigation.js');
require('../public/3d/expeditions.js');
const flags={'pc.met':true,'pc.clamp':true},items={},notes={'pc.clamp':{},'pc.mirrors':{}};
const g={p:{},qs:{},zone:6,area:0,geography:true,expedition:{i:12},storyState:{flags,items,notes}};
const plat=(x,z,h,w,d,props)=>g.obstacles.push({kind:'plat',x,z,h,w,d,y0:h-(props.slab||0),...props});
court.build({G:g,plat,spawn(){const e={hp:10};g.enemies.push(e);return e}});
// The room builder tapers the door into slices narrower than a normal road.
plat(41,-4228.1,460,202.4,46.24,{slab:30,checkpoint:true,roomPlan:9,district:'Library door'});
BFWalkGrades.build(g);
function floor(x,z,r,y){
 let h=BFWalkGrades.sample(g,x,z,y);
 for(const o of g.obstacles){
  if(Math.abs(x-o.x)>=o.w/2+r*.5||Math.abs(z-o.z)>=o.d/2+r*.5)continue;
  const top=BFWalkGrades.top(o,x,z,r);
  if(top<=y+2)h=Math.max(h,top);
 }
 return h;
}
const obj=key=>g.storyObjects.find(o=>o.key==='pc.'+key);
court.settle(g,floor);
assert.equal(obj('water').y,100);
assert.equal(obj('enter').y,460);
assert.equal(obj('mirror.0').y,420);
assert(g.healpads[0].locked);
assert(!g.obstacles.grades.some(a=>a.hi.courtCatch||a.lo.courtCatch));
function walk([x,z,y],[u,v,end]){
 const n=Math.ceil(Math.hypot(x-u,z-v)/3);
 let last=floor(x,z,13,y+5);
 assert.ok(Math.abs(last-y)<6,'approach height');
 for(let i=1;i<=n;i++){
  const a=x+(u-x)*i/n,b=z+(v-z)*i/n,h=floor(a,b,13,last+30);
  assert.ok(Math.abs(h-last)<2.5,`step at (${a}, ${b}) from ${last} to ${h}`);
  last=h;
 }
 assert.ok(Math.abs(last-end)<6,'end height');
}
for(const [a,b] of [
 [[-1410,-2850,240],[-880,-3100,322]],
 [[-500,-2410,300],[-1000,-2530,360]],
 [[259,-4104,420],[0,-4240,460]],
 [[0,-3990,420],[0,-4240,460]]
]){walk(a,b);walk(b,a)}
BFExpedition.install(g);
const target=()=>BFPartyNavigation.target(g);
const place=key=>{const {x,z,y}=obj(key);Object.assign(g.p,{x,z,y})};
place('water');
assert.equal(target().key,'pc.water');
assert.equal(journal.related(g,target()),'pc.clamp');
flags['pc.court']=true;
assert.equal(journal.related(g,target()),null);
for(const side of ['west','east']){
 place(side+'.lower');
 assert.equal(target().key,'pc.'+side+'.lower');
 flags['pc.'+side]=true;
 const start=target();
 assert.equal(start.clueId,'pc.mirrors');
 if(side==='east'){
  const next=BFExpedition.guide(g,start);
  assert(next.x>g.p.x&&next.z<g.p.z,'climb east instead of walking into the gap');
  Object.assign(g.p,{x:100,z:-3210,y:360});
  const turn=BFExpedition.guide(g,start);
  assert(turn.z> -3300&&turn.x<100,'stay on the turn before climbing the terrace');
  place('east.lower');
 }
 assert(Math.hypot(start.x-obj('mirror.0').x,start.z-obj('mirror.0').z)<90);
 for(let mask=0;mask<8;mask++){
  if(court.lightPath(mask).solved)continue;
  items['pc.light.mask']=mask;
  assert.deepEqual(target(),start);
  for(let i=0;i<3;i++){
   place('mirror.'+i);
   assert.equal(target(),null);
   assert.equal(journal.related(g,target()),'pc.mirrors');
  }
  place(side+'.lower');
 }
 delete flags['pc.'+side];
}
// Older saves may have the completed flag alone.
place('mirror.2');
flags['pc.east']=flags['pc.light.open']=true;
delete items['pc.light.mask'];
assert.equal(target().key,'pc.enter');
assert.equal(journal.related(g,target()),null);
assert.ok(notes['pc.mirrors']);
// Validate settled controls at actual reach distance through host authority,
// including a rejected door request before lighting the seal.
const authority=require('../public/3d/story-authority.js');
const interaction=require('../public/3d/campaign-interaction.js');
const story=require('../public/3d/story-state.js');
const book=require('../public/3d/story/palace-courtyard.json');
let state=story.create(),seq=0,opened=false;
state.flags['pc.met']=true;
function request(key,actor,offset=-36){
 const o=obj(key),position={x:o.x+offset,z:o.z,y:o.y};
 const result=authority.apply(state,book,{epoch:4,event:{id:'request-'+ ++seq,type:'world',key:o.key}},{
  epoch:4,actor,alive:true,world:g,canInteract:true,objects:g.storyObjects,position,party:['host','guest'],
  canReach:(p,t)=>interaction.reachable(g,p,t)
 });
 state=result.state;
 court.sync({G:g,state,openWay(){opened=true}});
 return result.changed;
}
assert(request('clamp','host'));
assert(request('water','guest'));
assert(!g.healpads[0].locked);
assert(request('east.lower','guest'));
assert(!request('enter','host'));
assert(!opened&&g.walls.some(w=>w.courtTag==='library'));
assert(request('mirror.0','guest'));
assert(request('mirror.2','host'));
assert(state.flags['pc.light.open']&&!g.walls.some(w=>w.courtTag==='library'));
assert(!request('enter','guest',280));
assert(request('enter','guest'));
assert(opened&&story.restore(state).flags['pc.ready']);
assert(g.walls.some(w=>w.courtTag==='west'));
console.log('Palace Courtyard approaches, walking in both directions, hint expiry and shared mirror flags passed.');
