// Main-route landings. Exercise the geometry used by Three and the player sampler together.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const scope={window:{}};
vm.runInNewContext(fs.readFileSync('public/3d/walk-grades.js','utf8'),scope);
const grade=scope.window.BFWalkGrades;
const deck=(x,z,h,w=200,d=200,flags={})=>({kind:'plat',checkpoint:true,x,z,h,w,d,...flags});
const make=(obstacles,segments=[])=>{
 const world={geography:{},expedition:{i:7},area:1,obstacles,segments};
 grade.build(world);
 return world;
};
for(const sign of [-1,1])for(const axis of ['x','z']){
 const xy=(along,cross)=>axis==='x'?[along*sign,cross]:[cross,along*sign];
 const lo=deck(...xy(120,0),90,290,290),hi=deck(0,0,120,190,190);
 const cols={kind:'col',x:140,z:50,h:101,w:40,d:40};
 const g=make([hi,cols,lo, {...hi}]);
 assert.equal(g.obstacles.grades.length,1,'duplicate tread should not duplicate its slopes');
 const patch=g.obstacles.grades[0];
 for(const cross of [-80,0,80]){
  let feet=90;
  for(let t=210;t>=96;t-=3){
   const [x,z]=xy(t,cross);
   const y=Math.max(90,grade.sample(g,x,z,feet));
   assert.ok(y>=feet&&y-feet<1.2,'unexpected step climbing onto a wider deck');
   if(t<=109)assert.equal(grade.top(hi,x,z),y,'side collision and foot height disagree');
   feet=y;
  }
  assert.ok(feet>119);
  for(let t=96;t<=210;t+=3){
   const [x,z]=xy(t,cross);
   const y=Math.max(90,grade.sample(g,x,z,feet));
   assert.ok(y<=feet&&feet-y<1.2,'unexpected step going down');
   feet=y;
  }
  assert.equal(feet,90);
 }
 const polys=grade.faces(patch);
 assert.ok(polys.length>2,'an approach around a corner must have a visible surface');
 for(const poly of polys){
  const [x,y,z]=poly.reduce((a,v)=>a.map((n,i)=>n+v[i]/poly.length),[0,0,0]);
  assert.ok(Math.abs(grade.sample(g,x,z,120)-y)<.001,'mesh must follow collision on diagonal edges');
  assert.ok(Math.abs(x-lo.x)<=lo.w/2&&Math.abs(z-lo.z)<=lo.d/2,'do not span a drop');
 }
 g.obstacles=g.obstacles.filter(o=>o!==cols);
 assert.equal(grade.ensure(g.obstacles).length,1,'survives a gate opening');
 g.obstacles=g.obstacles.filter(o=>o!==lo);
 assert.equal(grade.ensure(g.obstacles).length,0,'removed ground must not leave a phantom ramp');
}
for(const flags of [{stairs:true},{granaryStair:true,interior:true},{orchardStair:true,interior:true}]){
 const narrow=make([deck(0,0,10,110,22,flags),deck(0,20,15,110,22,flags)]);
 assert.equal(grade.sample(narrow,0,-1,15),12.5,'retain narrow indoor and outdoor stair slopes');
}
const hill=deck(0,0,30);
const onGround=make([hill],[{x:0,z:140,w:240,d:160}]);
assert.ok(grade.sample(onGround,0,135,30)>0,'path from a ground segment');
assert.equal(grade.sample(onGround,0,135,0),-Infinity,'no upward snap');
for(const flag of ['jumpOnly','bridge','mover','moving','water','invisible','nocol','shelfJump','cargoBracket','crumbles','tideThreshold','liftDock','iceServiceLedge','freightClimb']){
 assert.equal(make([deck(0,0,30),deck(0,150,5,200,200,{[flag]:true})]).obstacles.grades.length,0,flag);
}
assert.equal(make([deck(0,0,60),deck(0,120,5)]).obstacles.grades.length,0,'high climb');
assert.equal(make([deck(0,0,30),deck(0,201,5)]).obstacles.grades.length,0,'keep even a small physical gap');
assert.equal(make([deck(0,0,30),deck(200,200,5)]).obstacles.grades.length,0,'corner-only contact');
console.log('Landing joins, approach angles, mesh heights, removed floor and protected jumps passed');
