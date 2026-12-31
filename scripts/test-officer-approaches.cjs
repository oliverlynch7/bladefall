'use strict';
// Frostfell · shared surfaces, team guidance and the two heights of the exit.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const F=require('../public/3d/frost-officers.js'),T=require('../public/3d/boss-tactics.js');
const window={BFFrostOfficers:F,BFBossTactics:T};
for(const file of ['walk-grades','camera-occlusion','party-navigation']){
 vm.runInNewContext(fs.readFileSync(require.resolve('../public/3d/'+file+'.js'),'utf8'),{window});
}
const grades=window.BFWalkGrades;
const g={zone:3,area:-1,p:{hp:180},geography:{zone:'frost'},obstacles:[],walls:[],segments:[],enemies:[],deco:[]};
F.build({G:g,seg:(x,z,w,d)=>g.segments.push({x,z,w,d}),
 plat:(x,z,y,w,d,opts)=>g.obstacles.push({kind:'plat',x,z,h:Math.round(y),w,d,y0:Math.round(y)-opts.slab,...opts}),
 spawn(type,x,z){const e={type,x,z,hp:1000,maxHp:1000,dmg:30};g.enemies.push(e);return e}
});
function highest(x,z,limit=Infinity){
 let h=0;
 for(const o of g.obstacles){
  if(Math.abs(x-o.x)>o.w/2||Math.abs(z-o.z)>o.d/2)continue;
  const y=grades.top(o,x,z);
  if(y<=limit)h=Math.max(h,y);
 }
 return Math.max(h,grades.sample(g,x,z,limit));
}
const trails={...F.paths,toCaster:[[0,720],[600,-420]],toSpear:[[0,720],[-600,-310]]};
function checkWalks(){
 for(const [name,trail] of Object.entries(trails)){
  for(const points of [trail,trail.slice().reverse()]){
   let last=highest(...points[0].slice(0,2));
   for(let j=1;j<points.length;j++){
    const [x,z]=points[j-1],[u,v]=points[j],steps=Math.ceil(Math.hypot(x-u,z-v)/3.2);
    for(let i=1;i<=steps;i++){
     const a=x+(u-x)*i/steps,b=z+(v-z)*i/steps,y=highest(a,b);
     assert(Math.abs(y-last)<3.2,name+' stepped at '+[a,b,last,y]);
     assert.equal(F.floor(a,b,g.frostOfficers),y,'officer and player supports agree');
     last=y;
    }
   }
  }
 }
 assert.equal(highest(0,-740,0),0,'floor under the north gate');
 assert.equal(highest(0,-740),160,'top of the bridge');
 assert.equal(highest(-600,-250,0),0,'west post stays elevated');
 assert.equal(highest(600,-420,0),0,'sorcerer shelf stays elevated');
}
grades.build(g);
for(const ramp of g.obstacles.grades){
 assert(ramp.hi.arenaWalk);
 for(const face of grades.faces(ramp))for(const xyz of face)assert(xyz.every(Number.isFinite));
}
checkWalks();
g.obstacles=g.obstacles.slice();grades.ensure(g.obstacles);checkWalks();
Object.assign(g.p,{x:0,y:0,z:720,yaw:Math.PI});
const target=yaw=>window.BFPartyNavigation.target(g,yaw);
const [caster,shield,spear]=g.enemies;
const aim=e=>Math.atan2(e.x-g.p.x,e.z-g.p.z);
for(const e of g.enemies){
 assert.equal(target(aim(e)).frostOfficer,e.frostOfficer);
 assert.equal(target(aim(e)).navLabel,e.label);
}
// The weapon's usable target can differ from the closest facing match.
g.frostOfficers.hudRole='shield';
assert.equal(target(aim(spear)).frostOfficer,'shield');
shield.dead=true;
assert.equal(target(aim(spear)).frostOfficer,'spear');
assert.doesNotMatch(T.cue(g,spear).text,/shield/i);
caster.offState='wind';
assert.match(T.cue(g,spear).text,/Ice rising/);
caster.dead=true;
assert.equal(target(aim(caster)).frostOfficer,'spear');
assert.doesNotMatch(T.cue(g,spear).text,/shield|split|separate/i);
spear.dead=true;
assert.equal(target(),null,'wait for clearance');
g.portal=g.portalPos;
assert.equal(target().navLabel,'Follow the ridge up');
Object.assign(g.p,{x:0,y:0,z:-547});
assert.equal(target().y,0);
const eye={x:0,y:296,z:-217},look={x:0,y:34,z:-547},cam=window.BFCameraOcclusion;
assert.equal(cam.constrain(g,look,eye,true).fraction,1,'the cutaway must not push the overhead camera into the player');
assert(cam.constrain(g,look,eye,false).fraction<1,'keep the ceiling solid in the other cameras');
g.walls.push({x:0,z:-390,w:105,d:38,h:240});
assert(cam.constrain(g,look,eye,true).fraction<1,'real walls still block the view');
g.p.y=160;
assert.equal(target().y,160);
assert.equal(target().navLabel,'North gate');
console.log('16 officer walks, deck rebuild, aim changes, living threats and both exit heights passed.');
