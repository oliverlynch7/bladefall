const assert = require('node:assert/strict');
const motion = require('../public/3d/render-motion.js');
const steel = require('../public/3d/steel.js');
const actions = require('../public/3d/weapon-actions.js');
const gap = (a,b) => Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));

function swing(arche, running=false) {
  const weapon = {arche,art:arche==='rapier'?'sword':arche};
  const p = {x:0,y:0,z:0,yaw:Math.PI,weapon,swingId:1,basicActionKind:running?'run':null};
  steel.point(p,weapon,p.yaw,0,running);
  actions.start(p,false,0);
  return p;
}

for (const arche of ['rapier','sword','great']) {
  for (const running of [false,true]) {
    const p=swing(arche,running), world={p}, action=p.weaponAction;
    let last=p.yaw;
    // Reverse direction at the angle seam during recovery, sampling
    // four paints per fixed step. Paint must never steer the next tick.
    for (let i=1;i<=22;i++) {
      motion.capture(world);
      p.x+=2;
      p.yaw=i<14 ? .01 : -.01;
      action.remaining=action.duration-i/60;
      const sim={...p};
      for (const alpha of [.25,.5,.75,1]) {
        const restore=motion.begin(world,alpha);
        if (i<=9) assert(gap(p.yaw,p.cutYaw)<1e-6,'hold through contact');
        if (i>=20) assert(gap(p.yaw,sim.yaw)<1e-6,'recover to movement');
        assert(gap(p.yaw,last)<.14,'no sudden turn across the seam');
        last=p.yaw;
        restore();
        assert.deepEqual(p,sim);
      }
    }
  }
}

for (const interrupt of ['charge','charging','guard','dodge','skill','swap','next','expired','other']) {
  const p=swing('rapier'),world={p};
  p.yaw=.4;
  motion.capture(world);
  if (interrupt==='charge') p.weaponAction.charged=true;
  if (interrupt==='charging') p.charging=true;
  if (interrupt==='guard') p.weaponAction.guarding=true;
  if (interrupt==='dodge') p.dodgeTimer=.24;
  if (interrupt==='skill') p.combatPose={skill:'slash',remaining:.2};
  if (interrupt==='swap') p.weapon={...p.weapon};
  if (interrupt==='next') p.swingId++;
  if (interrupt==='expired') p.weaponAction.remaining=0;
  if (interrupt==='other') p.weaponAction.key='wand';
  const restore=motion.begin(world,.5);
  assert.equal(p.yaw,.4,interrupt);
  restore();
}

async function checkGuards() {
  global.window={BFWeaponActions:actions};
  const T=await import('../public/3d/three.module.js');
  const {applyWeaponAction,restoreWeaponAction}=await import('../public/3d/weapon-actions3d.js');
  const rig=new T.Group(), wrist=new T.Bone();
  wrist.name='FistR';
  rig.add(wrist);
  for (const arche of ['rapier','sword','great']) {
    const p=swing(arche), anim={};
    p.onGround=true;
    for (let i=0;i<80;i++) {
      steel.guard(p,{guard:i<65},1/60,false);
      actions.guard(p);
      const pose=applyWeaponAction(p,rig,anim,'Warrior',.05);
      assert.equal(!!pose,!!p.weaponGuard,arche+' guard at tick '+i);
      restoreWeaponAction(anim);
    }
    assert(!p.weaponGuard);
  }
  console.log('Sword contact, turn continuity, simulation restoration, interrupts and sustained 3D guards passed.');
}
checkGuards().catch(error=>{console.error(error);process.exitCode=1});
