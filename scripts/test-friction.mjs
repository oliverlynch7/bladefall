import assert from 'node:assert/strict';
import { friction } from '../harness/ux/friction.js';
const row = (x = 0) => [x, 14, 0, 100, 1, 1, 0, 0, 'west gate', ''];
const test = (items) => friction(items).events;
const stuck = Array.from({ length: 8 }, () => row());
assert.equal(test(stuck).length, 1);
assert.equal(test(stuck)[0].seconds, 3.5);
for (const [key, value] of [
  [6, 1],
  [7, 1],
  [9, 'talk'],
  [5, 0],
  [4, 2],
  [8, 'east'],
]) {
  const t = structuredClone(stuck);
  t[3][key] = value;
  assert.equal(test(t).length, 0);
}
const loop = [0, 80, 160, 240, 320, 240, 160, 80, 0].map(row);
assert.equal(test(loop)[0].kind, 'return');
loop[4][8] = 'checkpoint';
assert.equal(test(loop).length, 0);
assert.equal(test(stuck.map((a) => a.slice(0, 5))).length, 0);
console.log('Movement, objectives, interaction and combat classification passed');
