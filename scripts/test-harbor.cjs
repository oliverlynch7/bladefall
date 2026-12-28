// Run from repo root. Test the same per-save rules the game loads.
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const ctx=vm.createContext({});ctx.window=ctx;
for(const id of ['deeds','afterlight','treasure','hearth'])
 vm.runInContext(fs.readFileSync('public/3d/'+id+'.js','utf8'),ctx);
const {BFAfterlight:a,BFDeeds:book,BFTreasures:t,BFHearth:h}=ctx;
const data=book.read(),meta={fieldBook:data,zoneDone:{}};
assert.equal(data.sealed,0);assert.equal(data.fracture,0);
assert.equal(book.read({species:{grunt:5,'../../x':2,bat:-9}}).species.grunt,5);
assert.equal(Object.keys(book.read({species:{grunt:5,'../../x':2,bat:-9}}).species).length,1);
for(let n=0;n<8;n++){
 const e={boss:n!==5,active:true,h:70,r:40,x:0,y:0,z:0,hp:100,dmg:30,
  finalKing:n===7,akStage:'intro',hydraChain:n===5};
 const g={enemies:[e],p:{x:0,y:0,z:220,h:52,onGround:true},area:-1,zone:n,projectiles:[]};
 const k={max:()=>100,cue(){}};
 data.fracture=n+1;meta.zoneDone.castle=false;
 a.prepare(g,meta,false);assert(!g._fracture);
 meta.zoneDone.castle=true;a.prepare(g,meta,true);assert(!g._fracture);
 a.prepare(g,meta,false);
 if(n===7){
  a.tick(g,5,k);assert.equal(g._fracture.shots.length,0);
  e.akStage='fight2';
 }
 a.tick(g,4.1,k);assert.equal(g.projectiles.length,0);assert.equal(g._fracture.shots.length,a.chapters[n][3]);
 a.tick(g,1.4,k);assert.equal(g.projectiles.length,a.chapters[n][3]);
 assert(g.projectiles.every(p=>Number.isFinite(p.vx+p.vy+p.vz)&&p.dmg>0&&p.dmg<=12));
 assert.equal(a.win(g,data),n+1);assert.equal(a.win(g,data),0);
 data.fracture=n+1;a.prepare(g,meta,false);assert.equal(a.win(g,data),0);
 assert.equal(book.read(data).sealed,(1<<(n+1))-1);
 g.area=0;const r=g.expedition={scene:g.enemies,rides:[]};
 a.install(g,r,x=>x,data,false);assert(!r.watch);
 for(let i=0;i<3;i++){
  g.p.x=0;g.p.z=220;data.returnWatches=i<<(2*n);
  a.install(g,r,x=>x,book.read(data),true);assert.equal(r.watch.kind,i);
  Object.assign(g.p,{x:r.watch.x,z:r.watch.z});let prizes=0;
  const api={near:()=>true,notice(){},chime(){},prizeWatch(){prizes++},spawn(type,x,z){
   const foe={x,y:0,z,type,hp:12,maxHp:12,speed:20};g.enemies.push(foe);return foe;
  }};
  const q=a.prompt(g,api);q.act();q.act();assert.equal(r.watch.stage,1);
  for(let j=0;j<4;j++){for(const foe of r.watch.foes)foe.dead=true;a.tick(g,.02,api)}
  assert.equal(r.watch.stage,i===1?2:1);assert.equal(prizes,1);assert(!a.prompt(g,api));
 }
}
for(const [i,expected] of [1,1.1,1.12,1,1.1,1,1.08,1.25].entries()){
 const g={p:{x:0,z:0,hp:92},time:0},w={arche:'sword',lineage:i+1,rarity:'legendary'};
 const e={x:190,z:0,hp:34,maxHp:100,elite:true};let mana=0,heal=0;
 for(let j=1;j<=5;j++){
  g.time+=.44;const effect=t.prepare(g,e,w,100);
  if(i===0)e.hp=0;
  effect.confirm({mana:q=>mana+=q,heal:q=>heal+=q,flash(){}});
  if(j===5)assert.equal(effect.scale,expected);
 }
 if(i===3)assert.equal(e.slowT,1);
 if(i===5)assert.equal(mana,3);
 if(i===0)assert.equal(heal,10);
 assert(t.record(w).trait);
}
assert(!t.prepare({},null,{arche:'bow',rarity:'rare'},100));
const g={time:12,p:{weapon:{art:'great'}},particles:[]},mob={hp:20,r:18,h:55,x:1,y:0,z:3,hitYaw:.7};
h.struck(g,mob,g.p,false,true,'ice',false);assert.equal(g.particles.length,0);
h.struck(g,mob,g.p,false,true,'ice',true);assert(g.slowmo>0&&g.particles.length===9);
h.struck(g,mob,g.p,false,true,'ice',true);assert.equal(g.particles.length,9);
console.log('Passed 24 roadside events, 8 Fractured World patterns, old-save defaults, repeat rewards, 8 weapon traits and impact limits.');
