'use strict';
const assert=require('node:assert/strict');
const geography=require('../public/3d/campaign-geography.js');

function build(zone) {
 const g={area:0,obstacles:[],segments:[],walls:[],deco:[]};
 assert(geography.apply(g,zone));
 assert.equal(geography.apply(g,zone),false);
 return g.obstacles;
}

function steps(platforms,pattern,from,to,axis) {
 const run=platforms.filter(o=>pattern.test(o.geography));
 assert(run.length>=5);
 const size=axis==='x'?'w':'d';
 let last=from;
 for(const step of [...run,to]){
  const rise=step.h-last.h;
  assert(rise>0&&rise<=35,'No jump needed between adjacent treads');
  assert(Math.abs(step[axis]-last[axis])<=(step[size]+last[size])/2,'Gap in approach');
  last=step;
 }
 return run;
}

// Include the first and last existing platforms in the check.
const town=build('outskirts');
const wagon=steps(town,/^(yard-shoulder|wagon-step-)/,{z:-3241,d:260,h:73},{z:-4084,d:161,h:160},'z');
for(const step of wagon){
 assert.equal(step.y0,0,'The low field must not pass underneath the stairs');
 assert(Math.abs(step.x+210)+55<step.w/2,'Keep the direct line to the gate walkable');
}
const court=build('palace');
const quay=steps(court,/^quay-/,court.find(o=>o.geography==='market-quay'),{x:395,w:260,h:190},'x');
for(const step of quay){
 assert(Math.abs(step.z+1111)+20<step.d/2,'Keep a return path from the quay lip');
 assert(step.z-step.d/2>-1187,'Stay clear of the fountain column');
}
console.log('Wagon steps and Sunspire quay return pass');
