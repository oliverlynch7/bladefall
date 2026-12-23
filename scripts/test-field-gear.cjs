'use strict';
const assert=require('node:assert/strict');
const F=require('../public/3d/field-gear.js');
const D=require('../public/3d/deeds.js');
require('../public/3d/road-stories.js');
const stories=globalThis.BFRoadStories;
const weapon={arche:'firestaff',name:'Splintered Staff',dmg:17.6},chest={slot:'chest',defense:9};
const p={weapon,gear:{chest}};
assert.equal(F.offense(p),1);
assert.equal(F.plan(p,1).cost,0);
for(let n=2;n<=8;n++){
 const deal=F.plan(p,n);
 assert.ok(deal.cost>0&&deal.cost<=150+(n-1)*80);
 assert.equal(deal.boost,33);assert.equal(deal.protection,13);
 assert.equal(F.attack(n,n),1);assert.equal(F.incoming(n,n),1);
 assert.ok(F.attack(1,n)<F.attack(1,n-1));
 assert.ok(F.incoming(1,n)>F.incoming(1,n-1));
 F.stamp(weapon,n);F.stamp(chest,n);F.stamp(weapon,1);
 assert.equal(F.plan(p,n).cost,0);
 assert.equal(F.offense(JSON.parse(JSON.stringify(p))),n);
 assert.equal(weapon.dmg,17.6);
 for(const intrinsic of ['pyromancer','reaper','pirate','monk']){
  const innate={weapon:{intrinsic,arche:'fist'},gear:{chest}};
  assert.equal(F.offense(innate),n);
  assert.equal(F.plan(innate,n).cost,0);
  assert.equal(F.stamp(innate.weapon,n).fieldGrade,undefined);
 }
}
assert.ok(F.attack(1,8)<.15&&F.incoming(1,8)>2.5);
assert.equal(F.grade({fieldGrade:Infinity}),1);
assert.equal(F.grade({fieldGrade:9000}),8);
assert.equal(F.grade({fieldGrade:-5}),1);
const book=D.read({traces:[0,0,null,'1',32],returned:['bad']});
assert.deepEqual(book.traces,[0]);assert.deepEqual(book.returned,[]);
for(let i=0;i<16;i++){
 const g={zone:i>>1,storyState:{flags:{'beth.rescued':true,'kd.free':true,'ic.free':true}},expedition:{i}};
 stories.install(g,false,x=>x,book);
 const t=g.expedition.trace;
 assert.equal(t.key,i);assert.equal(t.actor,null);
 stories.remember(g,book);
 stories.install(g,true,x=>x,D.read(book));
 const a=g.expedition.trace;
 assert.equal(a.key,i+16);assert.ok(a.actor);assert.notEqual(t.text,a.text);
 g.expedition.scene=g.enemies=[];
 stories.sync(g,{i,cleared:false});assert.equal(g.expedition.trace.actor,null);
 stories.sync(g,{i,cleared:true,resident:a.actor.id});assert.equal(g.expedition.trace.actor.id,a.actor.id);
 if(i===0)assert.equal(a.actor.id,'bethBrother');
 if(i===4)assert.equal(a.actor.id,'walter');
 if(i===6)assert.equal(a.actor.id,'ellis');
}
assert.equal(new Set(stories.records.map(r=>r[0])).size,16);
console.log('Eight tiers, intrinsic equipment, upgrade costs, saves, 16 story sites and three rescues passed');
