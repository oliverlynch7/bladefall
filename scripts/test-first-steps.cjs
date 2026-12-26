const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('public/3d/index.html','utf8');
const ctx={window:{}};
vm.runInNewContext(fs.readFileSync('public/3d/character-stats.js','utf8'),ctx);
const stats=ctx.window.BFCharacterStats;
for(const cls of ['warrior','ranger','mage','ninja']){
 let previous={health:1,attack:0,defense:0,speed:5,mana:0};
 for(let level=1;level<=110;level++){
  const next=stats.grow(previous,level,cls);
  assert.equal(stats.used(next),Math.min(100,9+level));
  for(const key of stats.keys)assert(next[key]>=previous[key]&&next[key]<=20);
  assert.deepEqual(stats.grow(next,level,'ranger'),next,'reloading or borrowing another class preserves investments');
  previous=next;
 }
}
assert(stats.grow(null,1,'mage').mana>stats.grow(null,1,'ranger').mana);
assert(stats.grow(null,1,'ranger').speed>stats.grow(null,1,'warrior').speed);
const getFunction=name=>{
 const start=html.indexOf('function '+name+'(');
 assert(start>=0);
 return html.slice(start,html.indexOf('\n}',start)+2);
};
const aim={playerAimYaw:p=>p.camera};
vm.runInNewContext(getFunction('shotBearing'),aim);
const player={x:0,z:0,yaw:1.56,camera:3};
assert.equal(aim.shotBearing(player,null),3);
assert.equal(aim.shotBearing(player,{x:72,z:-131}),Math.atan2(72,-131));
assert.equal(player.yaw,1.56);
const stride=require('../public/3d/enemy-stride.js');
function enemy(type,kind,h=40){
 const e={type,kind,mid:3,h,x:0,z:0,shootT:1};
 stride.prepare(e);stride.prepare(e);return e;
}
const guard=enemy('sentinel','walk',44),runner=enemy('bones','walk'),mage=enemy('caster','caster',42),ram=enemy('revenant','charger');
assert.equal(guard.h,65);assert.equal(runner.h,32);
assert(guard.meleeReach>runner.meleeReach&&stride.wind(guard)>stride.wind(runner));
const move=(e,x,z,speed,dt)=>{const k=speed*dt/Math.hypot(x,z);e.x+=x*k;e.z+=z*k};
function tick(e,d=204,clear=true){return stride.step(e,0,1,d,60,.05,clear,move)}
for(let i=0;i<15;i++){tick(guard);tick(runner);tick(mage,236)}
assert(guard.z>0&&guard.x===0,'march in line');
assert(Math.abs(runner.x)>15&&runner.z>15,'flank and advance');
assert(Math.abs(mage.x)>30&&mage.z===0,'caster moves laterally between attacks');
const x=mage.x;mage.shotW=.35;tick(mage,236);assert.equal(x,mage.x,'plant to cast');
ram.atkTimer=1;tick(ram,84);assert(ram.z<0&&ram.x!==0,'reposition after a rush');
const lost=enemy('bones','walk');tick(lost,160,false);assert(lost.z>0&&lost.x===0,'approach through doorways');
assert.equal(tick({...runner,elite:true}),true,'elite version keeps its footwork');
assert.equal(tick({...runner,ceKind:'duelist'}),false,'scripted encounters keep their own motor');
const boss={boss:true,type:'sentinel',h:82};stride.prepare(boss);assert.equal(boss.h,82);assert.equal(boss.stride,undefined);
console.log('Save growth through level 110, ranged orientation, footwork and wind-ups passed.');
