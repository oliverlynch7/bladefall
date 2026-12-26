const assert = require('node:assert/strict');
const fs = require('node:fs'),
  vm = require('node:vm');
const src = fs.readFileSync('public/3d/index.html', 'utf8');
function fn(s) {
  const i = src.indexOf('function ' + s + '(');
  assert(i > 0, s);
  return src.slice(i, src.indexOf('\n}', i) + 2);
}
const c = {
  G: { area: 0 },
  MP: { active: false, peers: {}, myId: 'h', zone: 0 },
  BFBossTactics: require('../public/3d/boss-tactics.js'),
  isCampaignAdventure: () => true,
};
vm.createContext(c);
vm.runInContext(fn('forcedPartyTarget') + '\n' + fn('campaignBossDamage'), c);
const p = (c.G.p = { hp: 70, x: 60, z: 0, y: 0 }),
  e = { tauntT: 1, tauntId: 'solo' };
assert.equal(c.forcedPartyTarget(e, p), p);
p.downed = true;
assert(!c.forcedPartyTarget(e, p));
p.downed = false;
e.tauntT = 0;
assert(!c.forcedPartyTarget(e, p));
Object.assign(e, { petTauntT: 1 });
const pet = (c.G.pet = { hp: 25 });
assert.equal(c.forcedPartyTarget(e, p), pet);
pet.dead = true;
assert(!c.forcedPartyTarget(e, p));
c.MP.active = true;
c.MP.guest = () => false;
const peer = (c.MP.peers.g = { hp: 55, zone: 0, area: 0 });
Object.assign(e, { tauntT: 2, tauntId: 'g' });
assert.equal(c.forcedPartyTarget(e, p), peer);
peer.area = 1;
assert(!c.forcedPartyTarget(e, p));
delete c.MP.peers.g;
assert(!c.forcedPartyTarget(e, p));
const brute = () => ({
  bruteOrchard: true,
  bruteStaggers: 1,
  bruteState: 'stagger',
  bruteClock: 3,
  hp: 1000,
  maxHp: 1000,
  r: 35,
  y: 0,
  x: 0,
  z: 0,
});
assert.equal(c.campaignBossDamage(brute(), 10, p), 10);
c.G.area = -1;
const near = c.campaignBossDamage(brute(), 10, p);
assert.equal(near, 34);
assert.equal(c.campaignBossDamage(brute(), 10, { ...p, x: 120 }), 24);
assert.equal(c.campaignBossDamage(brute(), 10, { ...p, pet: true }), 24);
assert.equal(c.campaignBossDamage(brute(), 10, null, 'status'), 24);
assert.equal(c.campaignBossDamage(brute(), 1000, p), 1000);
assert.equal(c.campaignBossDamage({ ...brute(), bruteState: 'charge' }, 10, p), 7);
const skill = src.slice(
  src.indexOf('SKILL_FX.bst_stampede=function'),
  src.indexOf('SKILL_FX.bst_apex=function'),
);
c.SKILL_FX = {};
c.beastCompanion = () => null;
vm.runInContext(skill, c);
assert.equal(c.SKILL_FX.bst_stampede(p), 'refund');
const attacker = { active: true, x: 0, y: 0, z: 44, r: 17 };
let hits = 0;
Object.assign(c, {
  BFCampaignInteraction: require('../public/3d/campaign-interaction.js'),
  ECLIMB: 32,
  combatTargets: () => [attacker],
  hitEnemy: () => hits++,
  isCampaignAdventure: () => true,
});
Object.assign(c.G, {
  area: 1,
  obstacles: [],
  doors: [],
  walls: [],
  segments: [{ x: 0, z: 0, w: 400, d: 400 }],
  movers: [],
  crumbles: [],
});
vm.runInContext(
  ['enemySupport', 'floorAt', 'riposteAdvance', 'losBlocked'].map(fn).join('\n') +
    '\n' +
    src.slice(src.indexOf('function bdArc('), src.indexOf('SKILL_FX.bd_counter=')),
  c,
);
const dancer = { x: 0, y: 0, z: 0, r: 13, yaw: 0, onGround: true };
for (const reach of [55, 95]) {
  dancer.z = 0;
  c.riposteAdvance(dancer, reach);
  assert.equal(dancer.z, 14);
  assert.equal(c.bdArc(dancer, 10, 170, 1.25, 240, 0), 1);
}
assert.equal(hits, 2);
attacker.dead = true;
dancer.z = 0;
c.riposteAdvance(dancer, 95);
assert.equal(dancer.z, 95);
dancer.z = 0;
c.G.walls = [{ x: 0, z: 41, w: 80, d: 4, h: 145 }];
c.riposteAdvance(dancer, 95);
assert(dancer.z > 0 && dancer.z < 39);
c.G.walls = [];
c.G.obstacles = [
  { x: 0, z: 0, w: 300, d: 80, y0: 1976, h: 2000 },
  { x: 0, z: 0, w: 300, d: 500, y0: 976, h: 1000 },
];
Object.assign(dancer, { y: 2000, z: 0 });
c.riposteAdvance(dancer, 95);
assert(dancer.z > 0 && dancer.z < 48);
const guard = { ascentGuard: 'summit', x: 0, z: 66, y: 2000, r: 17 };
assert.equal(c.enemySupport(guard), -Infinity);
assert.equal(c.enemySupport({ ...guard, ascentGuard: null }), 1000);
c.G.obstacles.push({ x: 0, z: 80, w: 300, d: 80, y0: 1956, h: 1980 });
assert.equal(c.enemySupport(guard), 1980);
console.log(
  'Escort taunts, owner disconnect, Brute range and caps, Stampede, Riposte and guard footing passed',
);
