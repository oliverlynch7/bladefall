const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const keep=require('../public/3d/broken-walls.js'),siege=require('../public/3d/keep-siege.js');
const ctx={window:{}};
for(const file of ['walk-grades','camera-occlusion']){
 vm.runInNewContext(fs.readFileSync('public/3d/'+file+'.js','utf8'),ctx);
}
const {BFWalkGrades:grades,BFCameraOcclusion:camera}=ctx.window;
const flags={'rk.help':true};
const g={area:0,storyState:{flags},storyObjects:[{key:'rk.breach'},{key:'rk.key',x:-320,z:-3650}],enemies:[],obstacles:[]};
siege.install(g);
const deck=g.obstacles.filter(o=>o.deckProfile);
assert.equal(deck.length,45);
// Sampling the adjacent plank inside the character radius must give the same
// answer as the plank underfoot, including where it meets the landing.
const planks=g.sortie.boards.filter(o=>o.pitch);
assert.equal(planks.length,44);
for(const board of planks){
 for(let i=-4;i<=4;i++){
  const z=board.z+board.d*i/8,y=board.h+board.pitch*(z-board.z);
  const touched=deck.filter(o=>Math.abs(o.z-z)<=o.d/2+15&&Math.abs(o.x-board.x)<o.w/2);
  assert.ok(touched.length>=2);
  for(const o of touched)assert.ok(Math.abs(grades.top(o,board.x,z)-y)<1e-6);
 }
}
// Both ways along the diagonal. The boom must not punch through the deck
// or shorten to a close-up as the steps pass behind the player.
for(const reverse of [false,true]){
 let last;
 for(let j=0;j<=156;j++){
  const t=(reverse?156-j:j)/156;
  const target={x:-378+231*t,z:-976-308*t,y:333*(1-t)+34};
  const desired={x:target.x,y:target.y+262,z:target.z+330};
  const v=camera.overview(g,target,desired,last,1/60);
  assert.equal(v.fraction,1,'camera retracted at '+target.z);
  last={mode:'far',x:target.x,lift:v.lift,speed:v.speed};
 }
}
function at(x,z,y){
 g.p={x,z,y};return keep.destination(g);
}
function check(x,z,y,re){
 const t=at(x,z,y);assert.match(t.navLabel,re);
 assert.equal(keep.quest(g.storyState,keep.status(g),g),t.navLabel);
 assert.equal(t.journeyVia,true);
 return t;
}
check(-553,-440,0,/hearth/);
assert.equal(check(-727,-707,166,/Climb/).y,333);
assert.equal(check(-589,-907,333,/winch/).key,'rk.inside');
assert.match(at(-267,-400,0).navLabel,/arrow post/);
assert.equal(check(44,-565,0,/ram/).key,'rk.ram');
assert.deepEqual(flags,{'rk.help':true});
Object.assign(flags,{'rk.inside':true,'rk.arrow':true,'rk.gate':true});
check(-453,-910,333,/Cross/);
check(-310,-1067,235,/down/);
assert.equal(at(-146,-1290,0).key,'rk.breach');
g.sortie.cart={x:44,z:-805,w:108,d:145};
const around=check(44,-717,0,/around the ram/);
assert.ok(around.x< -30&&around.z>= -717);
assert.ok(check(-91,-695,0,/around the ram/).z< -890);
assert.equal(at(-90,-914,0).key,'rk.breach');
Object.assign(flags,{'rk.breach.start':true,'rk.breach.done':true});
assert.equal(at(-42,-2544,0).key,'rk.key');
assert.equal(at(455,-2550,0).z,-2470);
for(const y of [153,154,155,156])assert.equal(at(949,-2940,y).z,-3180);
console.log('Broken Walls · surface continuity, camera reach, local guidance and prison approaches passed.');
