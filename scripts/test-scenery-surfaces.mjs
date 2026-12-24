import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {claimBox} from '../public/3d/surface-regions.js';
import themes from '../public/3d/trial-themes.js';
registerHooks({resolve(id,ctx,next){
  if(id==='three')return {url:new URL('../public/3d/three.module.js',import.meta.url).href,shortCircuit:true};
  return next(id,ctx);
}});
const {buildTrialArt}=await import('../public/3d/trial-art3d.js');

// A duplicate, two crossing decks, perpendicular risers, a trim band and an
// adjacent platform. Compare occupancy in every cell between input planes.
const boxes=[
  [0,2,0,6,4,10], [0,2,0,6,4,10], [2,3,1,16,2,3],
  [2,4,5,8,6,10], [6,4,3,8,6,10], [3,6,0,14,2,16], [10,3,0,8,2,3]
];
const covers=([x,y,z,w,h,d],[a,b,c])=>Math.abs(a-x)<w/2&&Math.abs(b-y)<h/2&&Math.abs(c-z)<d/2;
const samples=[0,1,2].map(i=>{
  const edges=[...new Set(boxes.flatMap(b=>[b[i]-b[i+3]/2,b[i]+b[i+3]/2]))].sort((a,b)=>a-b);
  return edges.slice(1).map((e,j)=>(edges[j]+e)/2);
});
let cells=0;
for(const input of [boxes,boxes.slice().reverse()]){
  const placed=[],out=[];
  input.forEach((b,id)=>claimBox(placed,...b,(...part)=>out.push({part,id})));
  assert.ok(out.every(({part})=>part.every(Number.isFinite)&&part.slice(3).every(v=>v>0)));
  for(const x of samples[0])for(const y of samples[1])for(const z of samples[2]){
    const point=[x,y,z],owners=input.filter(b=>covers(b,point));
    const pieces=out.filter(({part})=>covers(part,point));
    assert.equal(pieces.length>0,owners.length>0,'preserve occupied volume at '+point);
    // Volumes that cross without sharing a plane may still intersect.
    for(const {part:a} of pieces)for(const {part:b} of pieces)if(a!==b)
      for(let i=0;i<3;i++)for(const sign of [1,-1])
        assert.notEqual(a[i]+sign*a[i+3]/2,b[i]+sign*b[i+3]/2,'duplicate outward face at '+point);
    cells++;
  }
}

// The collar around a pillar creates new edges. A later board that starts
// at one of those edges must not paint over the collar's cut face.
const ledger=[],parts=[];
for(const b of [[0,85,0,35,170,35],[0,5,0,49,10,49],[25,2.5,35,38,3,35]])
  claimBox(ledger,...b,(...piece)=>parts.push(piece));
assert.equal(parts.filter(p=>covers(p,[12,2,18])).length,1);
assert.equal(parts.filter(p=>covers(p,[22,2,18])).length,1);
assert.equal(parts.filter(p=>covers(p,[12,2,44])).length,1);

// Test the emitted mesh, with a wall corner and a short wall. Collision data
// alone cannot catch the original bug where the cap and masonry drew twice.
const walls=[{x:0,z:-100,w:200,d:16,h:96},{x:96,z:0,w:16,d:200,h:96},{x:-96,z:0,w:16,d:170,h:6}];
const snapshot=JSON.stringify(walls);
for(const trialLook of Object.values(themes.themes)){
  const {group}=buildTrialArt({trialLook,walls,segments:[{x:0,z:0,w:200,d:200}],rooms:[]});
  const [,stone,cap]=group.children;
  stone.geometry.computeBoundingBox();cap.geometry.computeBoundingBox();
  assert.equal(stone.geometry.boundingBox.max.y,88);
  assert.equal(cap.geometry.boundingBox.max.y,96);
  assert.equal(cap.geometry.boundingBox.min.y,0);
  const n=stone.geometry.attributes.normal;
  for(let i=0;i<n.count;i++)assert.equal(n.getY(i),0,'no stone top under the trim');
  assert.equal(JSON.stringify(walls),snapshot);
  group.userData.dispose();
}
console.log({cells,themes:Object.keys(themes.themes).length});
