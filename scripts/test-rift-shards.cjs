const assert=require('node:assert/strict'),R=require('../public/3d/rift-shards.js');
assert.deepEqual(R.normalize(['BR-01','BR-01','BR-06','__proto__',null]),['BR-01']);
let a=R.collect([],null,'BR-01');assert.equal(a.outcome,'found');assert.equal(R.collect([],a.pending,'BR-01').outcome,'already');assert.equal(R.progress([],a.pending,'briar').ready,false);assert.deepEqual(R.normalize([]),[],'pending is not permanent');
let saved=R.bank([],a.pending);assert.deepEqual(saved,['BR-01']);assert.equal(R.collect(saved,null,'BR-01').outcome,'echo');let echo=R.collect(saved,null,'BR-01');assert.equal(R.collect(saved,echo.pending,'BR-01').outcome,'already');
let p;for(let n=2;n<=5;n++)p=R.collect(saved,p,'BR-0'+n).pending;assert.equal(R.progress(saved,p,'briar').ready,false,'five provisional shards cannot open trial');saved=R.bank(saved,p);assert.equal(R.progress(saved,null,'briar').ready,true);assert.equal(R.progress(saved,null,'hollow').banked,0);
assert.equal(R.collect([],null,'BR-01').outcome,'found','another player must collect independently');assert.deepEqual(R.bank(saved,null),saved,'retry preserves banked only');assert.equal(R.collect(saved,null,'garbage').outcome,'invalid');assert.deepEqual(R.normalize({bad:true}),[]);assert.equal(R.progress([],null,'none'),null);
assert.equal(R.regions[6].classId,'paladin');assert.equal(R.regions[7].classId,'necromancer');
// A dialogue is allowed to pause simulation indefinitely. The ledger
// changes as soon as the player earns a shard, but its pickup animation
// should use the play clock only after the actors leave the close-up.
{
 const vm=require('node:vm'),html=require('node:fs').readFileSync('public/3d/index.html','utf8');
 const code=(start,end)=>html.slice(html.indexOf('function '+start+'('),html.indexOf('function '+end+'('));
 const game={p:{x:7,y:1,z:4},time:4,zone:3,area:1};
 let bursts=0,models=0;
 const c={G:game,meta:{riftShards:[],riftWelcomeSeen:true},window:{},mode:'npc',BFRiftShards:R,
  document:{getElementById:()=>({style:{}})},performance,worldRiftShards:()=>[],
  isCampaignAdventure:()=>true,questUpdate(){},playFx(){},toast(){},addText(){},
  burst:()=>bursts++,drawRiftShardCrystal:()=>models++,htmlSafe:x=>x,controlHint:()=> 'J'};
 vm.runInNewContext(code('showShardPickup','riftSpiritSpot')+code('collectRiftShard','secureRiftShards'),c);
 assert.equal(c.collectRiftShard('FF-03'),'found');
 assert.equal(c.collectRiftShard('FF-03'),'already');
 assert.deepEqual(game.pendingRiftShards.found,['FF-03']);
 c.drawRiftShardDiscovery(0);
 assert.equal(models+bursts,0);
 c.mode='play'; game.time=8; c.drawRiftShardDiscovery(0);
 assert.equal(game.riftReveal.start,8);assert.equal(models,1);assert.equal(bursts,1);
 c.mode='npc'; c.drawRiftShardDiscovery(0);assert.equal(models,1);
 c.mode='play'; game.time=10; c.drawRiftShardDiscovery(0);
 assert.equal(models,1);assert.equal(bursts,1);
 assert.equal(c.collectRiftShard('FF-04'),'found');
 assert.equal(bursts,2);assert.equal(game.riftReveal.id,'FF-04');
 c.mode='npc'; c.collectRiftShard('FF-05');game.area=2;
 c.mode='play'; c.drawRiftShardDiscovery(0);assert.equal(bursts,2);
}
console.log('Rift shard ledger passed: stable IDs, sanitization, individual collection, once-only echo, provisional/banked distinction, rollback, 5/5 gating and approved class mapping.');
