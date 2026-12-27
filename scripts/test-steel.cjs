const assert=require('node:assert/strict');
const S=require('../public/3d/steel.js'),A=require('../public/3d/weapon-actions.js');
const sword={arche:'sword',art:'sword'},point={arche:'rapier',art:'sword'},great={arche:'great',art:'great'};
for(let i=0;i<36;i++){
 const yaw=i*Math.PI/18,x=Math.sin(yaw),z=Math.cos(yaw);
 const check=(w,r,side,forward)=>S.touches(S.shape(w,null,r),x*forward+z*side,z*forward-x*side,yaw,12);
 for(const sign of [-1,1]){
   assert(check(sword,false,56*sign,21));assert(!check(sword,false,40*sign,-7));
   assert(check(point,false,0,127));assert(!check(point,false,27*sign,64));
   assert(!check(point,false,0,158));assert(check(point,true,0,158));
   assert(!check(great,true,68*sign,48));assert(check(great,false,68*sign,48));
 }
 for(const weapon of [sword,point,great]){
  const p={weapon,x:0,z:0,yaw,onGround:true},i={guard:true};
  S.guard(p,i,.04,false);A.guard(p);
  const a=A.valid(p.weaponAction);assert(a.guarding);
  assert(a.key===weapon.arche);
  const pose=A.sample(a.key,.5,false,0,null,false,true);
  assert(pose.weight===1&&pose.right[2]>.35);
  assert(!S.intercept(p,z*70,-x*70,{src:{}}));
  assert(!S.intercept(p,x*70,z*70,{name:'environment'}));
  assert(S.intercept(p,x*70,z*70,{src:{}}));
  assert(!S.intercept(p,x*70,z*70,{src:{}}));
  S.guard(p,i,.1,false);assert(!p.weaponGuard);
  S.relax(p);assert(!p.weaponAction);
 }
}
const boss={boss:true,hp:500};
assert.equal(S.stagger(boss,0,.72,true),0);
assert.equal(S.stagger(boss,0,.72),.32);boss.stunT=0;
for(let i=1;i<80;i++)assert.equal(S.stagger(boss,i/10,.8),0);
assert.equal(S.stagger(boss,8,.8),.32);
const p={weapon:sword,yaw:0,atkCd:.38};
S.point(p,sword,0,1,false);assert(!p.cutHand.back);
S.point(p,sword,0,1.5,false);assert(p.cutHand.back);
S.point(p,sword,0,3,false);assert(!p.cutHand.back);
assert.equal(S.aim(p,point,{x:20,z:0},0,false),0);
assert.equal(S.kit({arche:'iansblade',art:'sword'}),null);
console.log('Three swords, 36 directions, narrow lane, both flanks, roll-off, guard poses, boss resistance and legacy relic passed.');

const caster={weapon:{art:'staff'},charging:true,maxHp:100,shieldHp:20};
for(const chargeAmt of [.1,.22,.56,.92,.94]){
 caster.chargeAmt=chargeAmt;S.focus(caster);
 assert.equal(caster.focusWard,chargeAmt>=.22&&chargeAmt<=.92);
}
caster.chargeAmt=.5;S.focus(caster);
for(const by of [{},{src:{},unblockable:true},{projectile:true,reflected:true}])assert.equal(S.absorb(caster,70,by),0);
assert.equal(S.absorb(caster,70,{src:{}}),12);
S.focus(caster);assert.equal(S.absorb(caster,70,{src:{}}),0);
assert.equal(caster.shieldHp,20);
caster.charging=false;S.focus(caster);caster.charging=true;S.focus(caster);
assert.equal(S.absorb(caster,10,{projectile:true}),5);
const blade={art:'spellblade',arche:'runeblade'};
S.point(p,blade,0,5,false);
assert(S.nextEdge(p,blade,5.5));assert(!S.nextEdge(p,{...blade},5.5));assert(!S.nextEdge(p,blade,6));
S.point(p,blade,0,5.5,false);
assert(!S.nextEdge(p,blade,6));assert.equal(S.kit(blade).duration,.28);
console.log('Staff ward windows, cap, recharge and alternating spellblade edge passed.');
