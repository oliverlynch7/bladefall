const assert=require('node:assert/strict');
const G=require('../public/3d/guild.js');
const ids=G.jobs.map(q=>q.id),frontier=Object.fromEntries(Object.keys(G.regions).map(id=>[id,{won:true}]));
assert.deepEqual(G.jobs.map(q=>q.cost),[2,2,3,3,4,4]);
const m={gold:772,riftShards:['sea'],hubUpgrades:{chess:true,gild:true},frontier:{},bellbridge:true};
assert(!G.commission(m,G.town(m),'garden'));
for(let n=0;n<=7;n++){
 m.zoneMax=n;assert.equal(G.ledger(m).left,n*2);
}
m.frontier=frontier;
assert.equal(G.ledger(m).left,18);
assert.equal(G.ledger({zoneDone:{castle:true}}).left,14);
assert.equal(G.ledger({ngPlus:2,zoneMax:6,zoneDone:{outskirts:true},frontier}).left,18);
assert.equal(G.ledger({zoneMax:0,zoneDone:{outskirts:true}}).left,2);
assert.equal(G.ledger({...m,guildJobs:['bad','stage','stage','__proto__',null]}).left,14);
function* orders(ids){
 if(!ids.length){yield [];return}
 for(const id of ids)for(const rest of orders(ids.filter(v=>v!==id)))yield [id,...rest];
}
let tests=0;
for(const order of orders(ids)){
 let hero=structuredClone(m),town=G.town(hero),budget=18;
 for(const id of order){
  assert(G.commission(hero,town,id));
  budget-=G.jobs.find(q=>q.id===id).cost;
  assert(!G.commission(hero,town,id));
  assert.equal(G.rise(town,id),0);town.clock+=1.75;
  assert.equal(G.rise(town,id),.5);town.clock+=1.75;
  assert.equal(G.rise(town,id),1);
  hero=JSON.parse(JSON.stringify(hero));town=G.town(hero);
  assert.equal(G.rise(town,id),1);assert.equal(G.ledger(hero).left,budget);
 }
 assert.equal(budget,0);assert.deepEqual(hero,{...m,guildJobs:order});tests++;
}
assert.equal(tests,720);
console.log('All 720 commission orders, wallet boundaries, invalid receipts, NG+, chapter replay, construction and reload passed.');
