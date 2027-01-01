const assert=require('node:assert/strict');
const H=require('../public/3d/healer.js'),F=require('../public/3d/springfall.js'),R=require('../public/3d/rift-shards.js');
const game=(hp=100)=>({p:{x:0,z:0,y:0,yaw:0,hp,maxHp:100},time:0});
const kit=(id='player')=>({id,peers:()=>[],cap:a=>a.maxHp,healer:true,has:()=>false,rank:8,send(){},fire(){},spark(){},mana(){},pulse(){},note(){},signal(){},block(){}});
// Every ordering of the first four shards should leave the correct hint.
// Reading the Journal itself must never teach, collect or charge for a class.
for(const last of F.shrines){
 const hero={classUnlocked:{mage:true},riftShards:['BR-01'],classId:'mage'};
 assert.equal(F.lesson(hero).collected,0);
 for(const o of F.shrines)if(o!==last)F.collect(hero,o.id);
 const save=JSON.stringify(hero),loaded=JSON.parse(save),view=F.lesson(loaded);
 assert.equal(JSON.stringify(loaded),save);
 assert(!view.ready);assert.equal(view.collected,4);
 assert.deepEqual(view.rows.filter(o=>!o.found).map(o=>o.id),[last.id]);
 assert(view.rows.every(o=>o.place&&o.hint.length>15&&!o.hint.includes('Abbey')));
 assert(F.collect(loaded,last.id).learned);
 assert.equal(F.collect(loaded,last.id),undefined);
 assert.equal(loaded.classId,'mage');assert.equal(F.lesson(loaded).collected,5);
 assert.match(F.lesson(loaded).body,/Lionguard Academy/);
 loaded.classId='healer';assert.match(F.lesson(loaded).tip,/Mend/);
 loaded.classes={healer:{rank:4}};assert.match(F.lesson(loaded).tip,/spark/);
 assert(loaded.riftShards.includes('BR-01'));
}
const m={classUnlocked:{mage:true},riftShards:['BR-01']};
for(let j=0;j<5;j++){
 const id=F.shrines[j].id;
 assert.equal(F.collect(m,id).learned,j===4);
 m.riftShards=R.normalize(m.riftShards);
 assert.equal(F.collect(m,id),undefined);
 if(j===3)assert.deepEqual(F.missing(m).map(s=>s.label),['Herb dispensary']);
}
assert.equal(F.collect(m,'SP-03'),undefined);
assert.deepEqual(m.classUnlocked,{mage:true,healer:true});assert(m.riftShards.includes('BR-01'));
assert.equal(R.progress(m.riftShards,null,'abbey').banked,5);assert.equal(R.regions.length,8);
for(const s of H.spells){
 const movement=require('../public/3d/skill-motion.js');
 movement.configure({healer:H.tree});
 assert(movement.profiles[s.fx]);assert(H.icons[s.fx]&&H.costs[s.fx]);
 for(const f of [0,.24,.63,1])assert(movement.sample(s.fx,f));
}
const advance=(g,k,n)=>{for(let j=0;j<n*20;j++){g.time+=.05;H.tick(g,k)}};
const g=game(),k=kit(),h=H.state(g),enemy={};
assert.equal(H.cast(g,k,'hl_mend'),'refund');
g.p.hp=20;H.harm(g,g.p,80,g.p);H.cast(g,k,'hl_mend');advance(g,k,4);
assert.equal(h.sparks,0);assert.equal(g.p.hp,46);
H.harm(g,g.p,54,enemy);H.cast(g,k,'hl_mend');advance(g,k,4);
assert.equal(h.sparks,1);assert.equal(g.p.hp,72);
H.cast(g,k,'hl_shelter');advance(g,k,5);assert.equal(H.absorb(g,k,g.p,30,enemy),30);assert.equal(h.sparks,1);
H.cast(g,k,'hl_shelter');assert.equal(H.cast(g,k,'hl_shelter'),'refund');
assert.equal(H.absorb(g,k,g.p,35,enemy),11);assert.equal(H.absorb(g,k,g.p,35,enemy),35);
assert.equal(h.sparks,2);
const a=g.ally={hp:25,maxHp:100,x:0,z:66};
H.harm(g,a,75,enemy);H.cast(g,k,'hl_echo');assert.equal(h.sparks,3);assert.equal(a.hp,39);advance(g,k,4);
assert.equal(h.sparks,3);let damage=0;k.fire=scale=>damage=scale;
H.cast(g,k,'hl_radiant');const powered=damage;assert.equal(h.sparks,0);
H.cast(g,k,'hl_radiant');assert(damage>0&&powered>damage*2);
H.cast(g,k,'hl_cloak');for(const who of [a,g.p])assert.equal(H.absorb(g,k,who,60,enemy),45);
assert.equal(h.sparks,1);
H.cast(g,k,'hl_sanctuary');H.cast(g,k,'hl_march');const before=a.hp;advance(g,k,.25);
assert.equal(a.hp,before+3);g.p.z=600;advance(g,k,1);assert.equal(a.hp,before+3);
a.dead=true;a.hp=0;g.p.z=65;advance(g,k,3);assert.equal(a.hp,0);
assert.equal(H.style(20000,20000),H.style(100,100));
assert(H.style(1,500)>0);
console.log('Five Abbey shards, eight casts, motion samples, heal receipts, ward limits, ally support and bounded bolt scaling passed.');
