'use strict';
// Regression routes for the Hollow Marksman. The feet and the rendered
// incline should agree even when a ramp turns or touches a wider landing.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const marks=require('../public/3d/marksman-encounter.js');
const quarry=require('../public/3d/quarry.js');
const scope={window:{}};
vm.runInNewContext(fs.readFileSync(require.resolve('../public/3d/walk-grades.js'),'utf8'),scope);
const grades=scope.window.BFWalkGrades;
const g={area:-1,geography:{zone:'hollow'},segments:[],obstacles:[],p:{}};
function add(o){g.obstacles.push(o);return o}
marks.build({
 G:g,seg:(x,z,w,d)=>g.segments.push({x,z,w,d}),
 plat:(x,z,h,w,d,extra)=>add({kind:'plat',x,z,h:Math.round(h),w,d,...extra}),
 col:(x,z,w,d,h)=>add({kind:'col',x,z,w,d,h}),spawn:()=>({})
});
quarry.install(g);
grades.build(g);
const deck=o=>o.kind==='plat'&&o.arenaWalk;
const inside=(o,x,z)=>Math.abs(o.x-x)<=o.w/2&&Math.abs(o.z-z)<=o.d/2;
const fixed=g.obstacles.filter(deck);
const pads=g.obstacles.filter(o=>o.bridge&&!o.arenaWalk);
assert.deepEqual(pads.map(o=>o.h),[40,70,110,65,130]);
for(const strip of g.obstacles.grades){
 assert.ok(deck(strip.hi));
 assert.ok(deck(strip.lo)||g.segments.includes(strip.lo));
 assert.ok(strip.box.h-(strip.lo.h||0)<=50);
 for(const poly of grades.faces(strip))for(const [x,y,z] of poly){
  assert.ok(Number.isFinite(y));
  const b=strip.box;
  assert.ok(Math.abs(y-(b.h-.5*Math.max(0,b.x0-x,x-b.x1,b.z0-z,z-b.z1)))<1e-6);
 }
}
function floor(x,z,ceiling=Infinity){
 let h=g.segments.some(o=>inside(o,x,z))?0:-Infinity;
 for(const o of fixed)if(o.h<=ceiling&&inside(o,x,z))h=Math.max(h,o.h);
 return Math.max(h,grades.sample(g,x,z,ceiling));
}
const paths=marks.paths;
const routes={
 west:paths.west.slice(2),east:paths.east.slice(4),
 diagonal:[[-1410,-610],...paths.blind],
 inner:[[120,-1380],[140,-1172],[190,-1090],[350,-1080],[530,-1100],[350,-1215],
        [288,-1390],[251,-1530],[280,-1680],[460,-1740],[680,-1550]],
 fork:paths.rear.slice(0,3),exit:paths.exit
};
function check(){
 for(const [name,points]of Object.entries(routes)){
  let prev=floor(...points[0].slice(0,2));
  for(let j=1;j<points.length;j++){
   const [x,z]=points[j-1],dx=points[j][0]-x,dz=points[j][1]-z,n=Math.ceil(Math.hypot(dx,dz)/3.2);
   for(let k=1;k<=n;k++){
    const a=x+dx*k/n,b=z+dz*k/n,y=floor(a,b);
    assert.ok(Math.abs(y-prev)<3,name+' step near '+[a,b]+': '+prev+' to '+y);
    prev=y;
   }
  }
 }
 for(const z of [135,-54])assert.equal(floor(-500,z),-Infinity,'keep the broken span open');
 assert.equal(floor(680,-1670,0),0,'the shard stays on the lower trail');
 assert.equal(floor(680,-1670),220,'keep the upper perch separate');
}
check();
// The quarry can change the obstacle list while the encounter is live.
g.obstacles=g.obstacles.concat(g.marksmanArena.quarry.planks);
grades.ensure(g.obstacles);
check();
console.log('Crossing paths, grades, jumps and lower trail passed.');
