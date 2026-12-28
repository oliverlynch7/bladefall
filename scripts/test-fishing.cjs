'use strict';
const assert=require('node:assert/strict');
const {read,rank,need,odds,roll,land,rods,prices,priceFactor,shoals}=require('../public/3d/fishing.js');
const names=shoals.flat().map(a=>a[0]);
assert.equal(new Set(names).size,23);
assert.deepEqual(read(),{xp:0,earned:0,records:{}});
assert.deepEqual(read({xp:Infinity,earned:-900,records:{bogus:{count:1}}}),read());
let seed=2492;
const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
let xp=0,previous,expected=0;
for(let lv=1;lv<=30;lv++){
 const l=rank(xp),prob=odds(l);
 assert.equal(l.lv,lv);
 assert.equal(l.rod,rods.filter(r=>r[0]<=lv).length-1);
 assert.ok(Math.abs(prob.reduce((a,b)=>a+b)-1)<1e-9);
 assert.ok(prob[0]+prob[1]>.85&&prob[4]<.002);
 if(previous) for(let i=1;i<5;i++)assert.ok(prob[i]>previous[i]);
 previous=prob;
 let mean=0,threshold=0;
 for(let i=0;i<5;i++){
  const bucket=shoals[i];assert.ok(bucket.length>=4);
  for(let j=0;j<bucket.length;j++){
   const sample=size=>{const queue=[threshold+prob[i]*.5,(j+.5)/bucket.length,size,size];return roll({xp},()=>queue.shift())};
   const small=sample(0),big=sample(.9999);
   assert.equal(small.species[0],bucket[j][0]);assert.equal(big.tier,i);
   assert.ok(big.cm>small.cm&&big.grams>small.grams&&big.gold>small.gold);
   assert.ok(big.gold<=Math.round(prices[i][1]*priceFactor[l.rod]));
   if(lv===1)assert.deepEqual([small.gold,big.gold],prices[i]);
   const log=read({xp});let wallet=0;
   const s={api:{pay:n=>wallet+=n},log,level:l,phase:'reel',fish:small};
   assert.equal(land(s),false);s.phase='lift';assert.equal(land(s),true);
   assert.equal(land(s),false);assert.equal(wallet,small.gold);assert.equal(log.xp,xp+small.xp);
   assert.equal(small.first,true);
   land({...s,fish:big,paid:false});
   assert.equal(big.first,false);assert.equal(big.record,true);
   assert.deepEqual(read(JSON.parse(JSON.stringify(log))),log);
   assert.equal(log.records[big.species[0]].grams,big.grams);
  }
  mean+=prob[i]*(prices[i][0]+prices[i][1])/2;threshold+=prob[i];
 }
 assert.ok(mean>expected);expected=mean;
 if(lv===rods[l.rod][0]){
  let gold=0;
  for(let i=0;i<100000;i++)gold+=roll({xp},rng).gold;
  assert.ok(gold/100000>2&&gold/100000<11);
  if(lv===1)assert.ok(gold/100000<3);
  if(lv===30)assert.ok(gold/100000>9);
  console.log('Level',lv,'XP',xp,'mean gold per catch',gold/100000,'legendary %',prob[4]*100);
 }
 if(lv<30)xp+=need(lv);
}
assert.equal(rank(1e9).lv,30);
const times=[];
for(let i=0;i<200;i++){
 let log=read(),catches=0;
 while(log.xp<xp){log.xp+=roll(log,rng).xp;catches++}
 times.push(catches);
}
console.log('Mean catches to max out',times.reduce((a,n)=>a+n,0)/times.length);
