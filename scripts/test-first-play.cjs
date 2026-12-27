const fs = require('node:fs'), vm = require('node:vm'), assert = require('node:assert/strict');
const env = { window: {} };
for (const name of ['walk-grades', 'first-play']) {
  vm.runInNewContext(fs.readFileSync('public/3d/' + name + '.js','utf8'), env);
}
const { BFWalkGrades: grades, BFFirstPlay: ui } = env.window;
for (const side of [false, true]) for (const sign of [1,-1]) {
  const plat = (z,h,flags) => ({ kind:'plat', x:0, z, h, w:100, d:80, path:true, ...flags });
  const a = plat(0,0), b = plat(60*sign,20), jump = plat(160*sign,34), gate = {kind:'col'};
  const g = {side, geography:side ? null : {}, area:0, obstacles:[a,b,jump,gate,plat(180,0,{bridge:true})]};
  grades.build(g);
  assert.equal(g.obstacles.grades.length,1);
  for (const u of [0,.25,.5,.75,1]) {
    const z = sign*(60*u-40);
    assert.equal(grades.sample(g,0,z,20),20*u);
    assert.equal(grades.top(b,0,z),20*u);
  }
  assert.equal(grades.sample(g,0,-10*sign,0),-Infinity,'no upward snap from a lower floor');
  assert.equal(grades.sample(g,51,0,20),-Infinity);
  assert.equal(grades.sample(g,0,110*sign,34),-Infinity,'keep the jump gap');
  g.obstacles = g.obstacles.filter(o=>o!==gate);
  assert.equal(grades.ensure(g.obstacles).length,1,'gate opening preserves the grade');
  g.obstacles = g.obstacles.filter(o=>o!==a);
  assert.equal(grades.ensure(g.obstacles).length,0);
}
assert.equal(ui.action({label:'Travel to Hollow Canyon',button:'TRAVEL'}),'Enter Hollow Canyon');
assert.equal(ui.action({label:'Release grain crate · pull it to the mill'}),'Set down crate');
const g={briarDistrict:{},storyState:{quests:{'briar.supplies':'active'},flags:{},items:{tangle_root:2}}};
assert.match(ui.supplies(g),/data-item="root".*2\/3.*data-item="dressing".*0\/1/);
assert.match(ui.supplyStep(g),/west/);
g.storyState.items.tangle_root++;
assert.match(ui.supplyStep(g),/east/);
g.storyState.items.dressings=1;
assert.match(ui.supplyStep(g),/Mara/);
g.storyState.flags['mara.healing']=true;
assert.equal(ui.supplies(g),'');
console.log('First play quest cues, item progress and two-way walking grades passed');
