'use strict';
const assert=require('node:assert/strict');
const L=require('../public/3d/legendary-gear.js'),F=require('../public/3d/field-gear.js'),R=require('../public/3d/encounter-rewards.js');
const D=require('../public/3d/deeds.js');
require('../public/3d/campaign-elites.js');
require('../public/3d/company-tactics.js');
require('../public/3d/campaign-action.js');
const m={fieldBook:D.read()};
assert.equal(L.items.length,20);
for(let i=0;i<8;i++){
 assert.equal(L.clear(m,i),L.items[i*2]);assert.equal(L.clear(m,i),L.items[i*2+1]);assert.equal(L.clear(m,i),undefined);
}
assert.equal(L.book(m).active,'knuckle');assert(!L.equip(m,'anchor'));
for(const x of L.items.slice(16)){assert(L.grant(m,x.id));assert(!L.grant(m,x.id))}
assert(!L.equip(m,'__proto__'));assert.equal(L.book(m).owned.length,20);
const actor=(mid,x,z)=>({mid,x,y:0,z,active:true,hp:25,maxHp:100,h:38,r:12,kind:'walk',yaw:0});
for(const x of L.items){
 assert(L.equip(m,x.id));const saved=D.read(JSON.parse(JSON.stringify(m.fieldBook)));
 assert.equal(saved.legends.active,x.id);
 const e=actor(1,0,95),p=actor(0,0,0),q=actor(2,10,130),far=actor(3,1400,0),high=actor(4,0,10);high.y=370;
 const g={time:4,p,enemies:[e,q,far,high],_crit:true};let flashes=0,power=0;
 const api={max:100,flash:()=>flashes++,mana:n=>p.mana=n,blocked:()=>false,foot:()=>true,pull:a=>a.pull=true,
 strike:(a,n)=>{assert(a===q||a===e);power+=n;L.trigger(g,m,'hit',e,api)}};
 e.st={burn:3};
 const test=name=>L.trigger(g,m,name,['hit','kill'].includes(name)?e:null,api);
 test('charge');test('hurt');test('dodge');test('kill');
 for(let j=0;j<7;j++)test('hit');
 assert(flashes>=1,x.id);assert(!g._legendChild);
 if(x.id==='knuckle'||x.id==='fang'||x.id==='heart')assert(power>0);
 if(x.id==='glass')assert.equal(q.slowT,4);
 if(x.id==='boot')assert.equal(p.dodgeCdT,0);
 if(x.id==='ward')assert.equal(p.shieldHp,18);
 if(x.id==='chain')assert(q.pull);
 if(x.id==='horn')assert(q.stunT>0);
}
assert.deepEqual(L.read({owned:['bad','eye','eye'],active:'crown',scrap:-8}),{owned:['eye'],active:null,scrap:0});
let price=0;
for(let n=2;n<=8;n++){
 const p={weapon:{arche:'sword',fieldGrade:n-1},gear:{chest:{slot:'chest',fieldGrade:n-1}}};
 const a=F.plan(p,n),b=F.plan(p,n,50);price+=a.cost;
 assert(b.cost>=a.cost*.5&&b.cost<a.cost);assert.equal(b.used*25,a.cost-b.cost);
 assert.equal(R.coins(1000,true,n-2),90+46*(n-2));assert.equal(R.coins(1000,true,null),3500);
 for(const slot of ['helmet','legs'])assert.equal(F.stamp({slot},n).fieldGrade,n);
}
assert.equal(price,2905);
const a=actor(1,0,90),c=actor(2,0,0),f=actor(3,120,12),p=actor(4,0,308);
a.campaignRole='guard';c.kind='caster';f.campaignRole='runner';
for(const e of [a,c,f])e.hp=100;
const g={enemies:[a,c,f],time:0,p},C=global.BFCompany;
C.update(g,()=>true);assert(a._leader);assert.equal(a._command.kind,'interpose');assert.equal(f._command.kind,'pincer');
assert.equal(C.guard(g,c,p),a);assert(!C.guard(g,c,{x:280,z:0}));
a.stunT=.6;assert(!C.guard(g,c,p));a.stunT=0;f.hp=16;g.time=1;C.update(g,()=>true);assert.equal(f._command.kind,'aid');
g.time=2;C.update(g,()=>false);assert(!C.guard(g,c,p));
g.expedition={scene:g.enemies,i:2};g.cliffs={bridge:true};p.z=-2640;p.onGround=true;
let hits=0;const k={notice(){},impact(){hits++},rumble(){}};
BFAction.tick(g,k);g.time+=2.4;BFAction.tick(g,k);BFAction.tick(g,k);assert.equal(hits,1);
g.expedition={scene:g.enemies,i:15};p.y=820;BFAction.tick(g,k);g.time+=3;p.x=210;BFAction.tick(g,k);assert.equal(hits,1);
console.log('20 relics, persistence, economy, shielding, formations, escapes and one-time impacts passed');