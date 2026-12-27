const assert=require('node:assert/strict'),M=require('../public/3d/marsh.js');
for(const v of [null,undefined,{saved:'3'},{saved:-2},{saved:2.1}])assert.deepEqual(M.restore(v),{saved:0,won:false});
assert.deepEqual(M.restore({won:true}),{saved:3,won:true});
assert(!M.unlocked({zoneMax:4}));assert(M.unlocked({zoneMax:5}));assert(M.unlocked({zoneDone:{ember:true}}));
for(const fps of [30,60,120]){
 const m={},g={walls:[],obstacles:[],segments:[],cam:{},p:{}};
 let wins=0,saved=0,damage=0;
 const api={knock(){},save(){saved++},winMarsh(){wins++},spawn(type,x,z,y,hp,dmg){return {type,x,z,y,hp,maxHp:hp,dmg}},bell(){},sound(){},growl(){},hurt(d){damage+=d},tell(){},burst(){}};
 const r=M.build(g,m,api),p=g.p,dt=1/fps;
 const use=q=>{Object.assign(p,q);const o=M.interact(g,api);assert(o,JSON.stringify(q));o.act();return o};
 const sail=(line,n)=>{use(M[line][n]);for(let i=0;i<fps*3;i++)M.step(g,dt,api);assert.equal(r.ride,null);assert.equal(p.z,M[line][1-n].z);assert.equal(r[line],1-n)};
 sail('skiff',0);sail('skiff',1);sail('skiff',0);
 use(M.rope[0]);assert.equal(r.ride,null);
 for(const [i,v] of M.islands.entries()){
  const q=r.houses.filter(h=>h.i===i);
  const bits=q.map(h=>Array.from({length:fps*3},(_,i)=>+M.signal(h.pattern,i*dt)).join(''));
  assert.equal(new Set(bits).size,3);
  const hit=h=>use({x:h.x,z:h.z+24,y:0});
  hit(q.find(h=>h.pattern!==v.pattern));assert.equal(r.state.saved,i);
  hit(q.find(h=>h.pattern===v.pattern)).act();assert.equal(r.state.saved,i+1);
  if(i===1){sail('rope',0);sail('rope',1);sail('rope',0)}
 }
 assert.equal(saved,3);
 const e=r.beast;
 Object.assign(p,{x:0,z:-1140});
 for(let i=0;i<4*fps;i++)M.defend(g,e,dt,1,api);
 assert(damage>0);assert.equal(e.choir.broken,0);
 for(const [i,c] of r.chambers.entries()){
  Object.assign(p,c);
  for(let t=0;t<fps*7&&!c.broken;t++){
   M.defend(g,e,dt,1,api);
   if(e.choir.phase==='wind'){p.x=0;p.z=-1104}
  }
  assert(c.broken);assert.equal(e.choir.broken,i+1);
 }
 assert.equal(wins,0);e.dead=true;M.step(g,dt,api);M.step(g,dt,api);assert.equal(wins,1);
 const again=M.build({walls:[],obstacles:[],segments:[],cam:{},p:{}},JSON.parse(JSON.stringify(m)),api);
 assert(!again.beast);assert.equal(again.state.saved,3);
}
console.log('Marsh gates, 3 distinct muted signals, false knocks, duplicate use, two-way crossings, attack lock, three chamber breaks and repeat rescue passed at 30/60/120 Hz.');
