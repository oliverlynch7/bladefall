'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const env={window:{}};
vm.runInNewContext(fs.readFileSync('public/3d/camera-occlusion.js','utf8'),env);
const C=env.window.BFCameraOcclusion,wall={x:0,z:52,w:135,d:14,h:96};
const target={x:0,y:34,z:0},desired={x:0,y:296,z:330};
const radius=Math.hypot(262,330);
let frames=0,worst=0;
for(const hz of [30,60,90,120,165,240]){
  // Cross the near edge of a wall, leave it, reverse and settle in open space.
  let last,angle,peak=0;
  for(let i=0;i<=hz*6;i++){
    const x=-300+240*Math.max(0,Math.min(i/hz,5-i/hz));
    const t={...target,x},d={...desired,x},world={walls:[wall]};
    const v=C.overview(world,t,d,last,1/hz);
    const pitch=Math.atan2(v.y-t.y,v.z-t.z)*180/Math.PI;
    if(last)worst=Math.max(worst,Math.abs(angle-pitch)*hz);
    peak=Math.max(peak,pitch);
    assert.ok(Math.abs(Math.hypot(v.x-x,v.y-t.y,v.z-t.z)-radius)<1e-6,'fixed camera radius');
    assert.equal(C.constrain(world,t,v).fraction,1,'line of sight clears the solid');
    assert.ok(!v.steep||v.look.x===v.x&&v.look.z<v.z,'north stays up');
    last={...v,x,mode:'far'};angle=pitch;frames++;
  }
  assert.ok(peak>60&&peak<65,'only lift as far as the obstacle needs');
  assert.ok(Math.abs(angle-38.45)<.1,'return to ordinary framing');
}
assert.ok(worst<115,'no sudden pitch steps across frame rates');
for(let z=-400;z<400;z+=2){
  const t={x:30,y:34,z},d={x:30,y:296,z:z+330};
  const v=C.overview({walls:[{x:0,z:0,w:14,d:600,h:96}]},t,d);
  assert.ok(!v.steep&&v.fraction===1,'passing a parallel wall must not tip the view');
}
// A tall wall should affect the pitch before the lens would enter it.
let prior;
for(let z=-200;z<=400;z+=4){
  const w={walls:[{x:0,z:500,w:128,d:28,h:500}]};
  const t={...target,z},d={...desired,z:z+330};
  const v=C.overview(w,t,d,prior,1/60);
  assert.equal(v.fraction,1);
  if(prior)assert.ok(Math.abs(v.lift-prior.lift)<.04,'no snap near the rear face');
  prior={...v,mode:'far'};
}
assert.equal(C.overview({doors:[{...wall,open:true}]},target,desired).steep,false);
const under=C.overview({cameraSolids:[{...wall,z:0,d:800,y0:90,h:110}]},target,desired);
assert.ok(under.y<83,'roof stays solid');
assert.ok(C.foregroundAlpha({x:0,y:0,z:0},wall)<.2);
for(const p of [{x:0,y:96,z:0},{x:0,y:0,z:100},{x:300,y:0,z:0}]){
  assert.equal(C.foregroundAlpha(p,wall),1,'no fade underfoot, behind or out of frame');
}
console.log({frames,peakDegreesPerSecond:worst.toFixed(1)});

// A dispensary beam crosses the boom halfway out of the south door.
const clinic={obstacles:[{x:0,z:105,w:104,d:16,h:164,y0:108,overheadCutaway:true}]};
assert.equal(C.overview(clinic,target,desired).fraction,1);
assert.ok(C.constrain(clinic,target,desired).fraction<.5);
clinic.obstacles[0].overheadCutaway=false;
assert.ok(C.overview(clinic,target,desired).fraction<.5);
