const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const training=require('../public/3d/class-training.js');
const src=fs.readFileSync('public/3d/index.html','utf8');
const section=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)+a.length));
assert.equal(Array.from({length:9},(_,i)=>training.need(i+1)).reduce((a,b)=>a+b),10000);
let count=0;
for(let r=1;r<=9;r++){
 const old=training.legacy(r),next=training.need(r);
 for(let x=0;x<old;x++){
  const cs={rank:r,xp:x,ch:{2:'pick'},sub:null};
  training.migrate(cs);
  assert.equal(cs.rank,r);assert.equal(cs.ch[2],'pick');assert.equal(cs.training,1);
  assert(cs.xp>=0&&cs.xp<next);
  assert(Math.abs(cs.xp/next-x/old)<1.001/next);
  const snapshot=JSON.stringify(cs);
  assert.equal(JSON.stringify(training.migrate(JSON.parse(snapshot))),snapshot);count++;
 }
}
const capped={rank:10,xp:2605};training.migrate(capped);assert.equal(capped.xp,2605);
assert.equal(training.award(capped,21,1000),0);
assert.equal(training.percent(1,1),0);
assert.equal(training.percent(4,5),15);
assert.equal(training.percent(16,5),75);
assert.equal(training.percent(35,1),75);
assert.equal(training.percent(16,6),50);
assert.equal(training.percent(16,7),25);
assert.equal(training.percent(16,8),0);
// Only 100 base points at rank 7 may benefit from a boost here.
assert.equal(training.award({rank:7,xp:training.need(7)-125},16,400),425);
assert.equal(training.award({rank:9,xp:training.need(9)-21},16,3000),21);
const g={p:{level:1,xp:0,xpNext:1e7},zone:0,area:0};
const h={G:g,window:{},meta:{classId:'healer',classes:{}},BFTraining:training,CLASS2:{healer:{},mage:{}},ZONES:[{}],IN_ARENA:false,mode:'play',
 inBeginnerTrial:()=>!!g.trial,curSkills:()=>[],c2def:()=>true,c2NextChoice:()=>0,curClass:()=>({disp:'Healer'}),hudUpdate(){},skillbarUpdate(){},
 checkAchievements(){},persist(){},autosaveRun(){},rewardSound(){},SFX:{}};
vm.createContext(h);
vm.runInContext(section('const RANK_XP=','function curClass(')+section('function gainClassXp(n)','const LEGACY_ART=')+src.match(/function isCampaignAdventure\(\)[^\n]+/)[0]+'\n'+section('function characterXpAward(','function checkStageClear('),h);
const run=(cid,level,n,side=false)=>{
 const cs=h.classState(h.meta.classId=cid);
 Object.assign(cs,{rank:1,xp:0});
 g.side=side;Object.assign(g.p,{xp:0,level});h.gainXp(n);
 return [g.p.xp,cs.rank,cs.xp];
};
assert.deepEqual(run('mage',1,20),[34,1,64]);
assert.deepEqual(run('healer',16,20),[34,1,112]);
assert.deepEqual(run('healer',16,20,true),[20,1,28]);
g.trial=true;g.trialKills=2;
assert.deepEqual(run('mage',16,1500,true),[1500,1,149]);
g.trialKills=3;h.gainClassXp(1);assert.equal(h.classState('mage').rank,2);
h.gainClassXp(20000);assert.equal(h.classState('mage').rank,2);
assert.equal(h.classState('mage').xp,training.need(2)-1);
delete g.trial;
h.meta.classId='healer';h.gainClassXp(150000);
assert.equal(h.classState('healer').rank,10);
assert.equal(h.classState('healer').xp,0);
assert.equal(h.classState('mage').rank,2);
console.log(count,'pre-cap save positions, cap, level bonus, crossing, trial bounds, campaign and side awards passed');
