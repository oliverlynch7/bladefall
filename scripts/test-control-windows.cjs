const assert = require('node:assert/strict');
const {
  attackTap,
  readControls,
  resetControls,
  leftLedge,
  corner,
  response,
  drive,
} = require('../public/3d/fieldcraft.js');
const p = { vx: 0, vz: -180, vy: 0, onGround: true, maxJumps: 1, jumps: 0 },
  g = { p, stageIndex: 2 };
const next = (input = {}, locked = false) => readControls(g, p, input, 1 / 60, locked);
next();
p.onGround = false;
leftLedge(g);
p.vy = -25;
for (let i = 0; i < 4; i++) assert.equal(next(), false);
assert.equal(next({ jumpEdge: true }), true);
assert.equal(next({ jumpEdge: true }), false);
leftLedge(g);
for (let i = 0; i < 6; i++) next();
assert(!next({ jumpEdge: true }));
p.jumps = 1;
const edge = { jumpEdge: true };
next(edge);
edge.jumpEdge = false;
next(edge);
assert(!edge.jumpEdge);
p.onGround = true;
p.jumps = 0;
next(edge);
assert(edge.jumpEdge);
edge.jumpEdge = false;
next(edge);
assert(!edge.jumpEdge);
p.onGround = false;
p.jumps = 1;
for (const action of ['pause', 'warp', 'down', 'long', 'airJump']) {
  p.maxJumps = action === 'airJump' ? 2 : 1;
  next({ jumpEdge: true });
  if (action === 'pause') resetControls(g);
  if (action === 'warp') p.warpSerial = 3;
  if (action === 'down') next({}, true);
  if (action === 'long') for (let i = 0; i < 8; i++) next();
  p.onGround = true;
  const buffered = {};
  next(buffered);
  assert(!buffered.jumpEdge, action);
  p.onGround = false;
}
for (const cd of [0.065, 0.25]) {
  p.dodgeCdT = cd;
  next({ dodgeEdge: true });
  p.dodgeCdT = 0;
  const input = {};
  next(input);
  assert.equal(!!input.dodgeEdge, cd < 0.08);
  next({});
  const check = {};
  next(check);
  assert(!check.dodgeEdge);
}
assert(corner(p, 13, 5, 22, 3, 1, 1 / 60) > 0);
assert(!corner(p, 13, 5, 22, 13, 1, 1 / 60));
assert(!corner(p, 13, 5, -22, 3, 1, 1 / 60));
resetControls(g);
next();
p.atkCd = 0.06;
const tap = (attack = false, locked = false) => attackTap(g, p, { attack }, 1 / 60, locked);
assert(!tap(true));
assert(!tap());
p.atkCd = 0;
assert(tap());
assert(!tap());
p.dodgeTimer = 0.06;
assert(!tap(true));
assert(!tap(false, true));
p.dodgeTimer = 0;
assert(!tap());
p.atkCd = 0.2;
assert(!tap(true));
p.atkCd = 0;
assert(!tap());
p.dodgeTimer = 0.06;
assert(!tap(true));
p.dodgeTimer = 0;
assert(tap(true));
assert(!tap(true));
function run(gain) {
  const body = { vx: 0, vz: 0 };
  function step(mx) {
    drive(body, mx, 0, 1 / 60, 'warrior');
    body.vx = (body.vx + ((mx * 220 * 8) / 60) * (gain ? response(body, mx, 0, 220) : 1)) * 0.865;
  }
  const count = (goal, mx) => {
    let ticks = 0;
    while (!goal(body.vx) && ticks < 90) {
      step(mx);
      ticks++;
    }
    return ticks;
  };
  const accel = count((v) => v > 110, 1);
  for (let i = 0; i < 140; i++) step(1);
  return [accel, body.vx, count((v) => v < -110, -1)];
}
const [before, speed, rev] = run(false),
  [after, current, turn] = run(true);
assert(after < before && turn < rev && Math.abs(speed - current) < 0.001);
console.log({ before, after, rev, turn, current });
