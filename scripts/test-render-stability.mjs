import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import * as T from '../public/3d/three.module.js';
import { stabilizeWorld } from '../public/3d/scenery-stability.js';
import '../public/3d/render-precision.js';
import { compareMotion } from '../harness/ux/motion.js';

const root = new T.Group(),
  m = new T.MeshStandardMaterial(),
  cube = new T.BoxGeometry();
const batch = new T.InstancedMesh(cube, m, 6);
root.add(batch);
const angle = 0.39;
const pose = (x, y, z, w, h, d, rot = angle) =>
  new T.Matrix4()
    .makeTranslation(x, y, z)
    .multiply(new T.Matrix4().makeRotationY(rot))
    .scale(new T.Vector3(w, h, d));
const original = pose(0, 4, 0, 5, 2, 7, -angle);
[
  pose(0, 0, 0, 11, 10, 11),
  original,
  original,
  pose(0, 8, 0, 3, 1, 3),
  pose(45, 0, 0, 8, 10, 8),
  pose(15, 4.51, 0, 32, 1, 1, 0),
].forEach((a, i) => batch.setMatrixAt(i, a));
// Independent builders can also meet after a parent transform.
const parent = new T.Group();
parent.position.x = 45;
root.add(parent);
const small = new T.Mesh(cube, m);
small.scale.set(4, 1, 4);
small.position.y = 4.5;
parent.add(small);
const add = (material, type, name) => {
  const o = new T.Mesh(type, material);
  o.name = name;
  root.add(o);
  return o;
};
const decal = add(new T.MeshBasicMaterial({ transparent: true }), new T.PlaneGeometry(), 'inscription');
const glass = add(
  new T.MeshBasicMaterial({ transparent: true, opacity: 0.6 }),
  new T.SphereGeometry(),
  'glass',
);
const leaves = add(new T.MeshBasicMaterial({ transparent: true, alphaTest: 0.5 }), cube, 'leaves');
const pass = stabilizeWorld(root);
const matrix = (i) => {
  const r = new T.Matrix4();
  batch.getMatrixAt(i, r);
  return r;
};
const top = (i) => matrix(i).elements[13] + matrix(i).elements[5] / 2;
assert.equal(pass.stats.duplicates, 1);
assert.equal(pass.stats.unresolved, 0);
assert.equal(matrix(2).determinant(), 0);
assert.equal(top(0), 5);
assert(top(1) > 5.06);
assert(top(5) > 5.06);
assert(Math.abs(top(5) - top(1)) > 0.03);
assert.equal(top(3), 8.5);
assert.equal(top(4), 5);
assert(small.position.y + small.scale.y * 0.5 > 5.05);
assert(Math.abs(matrix(1).elements[13] - matrix(1).elements[5] / 2 - 3) < 0.0001);
batch.setMatrixAt(1, new T.Matrix4().makeScale(0, 0, 0));
assert.equal(matrix(1).determinant(), 0);
batch.setMatrixAt(1, original);
assert(top(1) > 5.06);
batch.setMatrixAt(1, pose(1, 20, 1, 1, 1, 1));
assert.equal(top(1), 20.5);
assert(decal.material.polygonOffset && decal.material.depthTest && !decal.material.depthWrite);
assert(!glass.material.depthWrite && glass.material.depthTest && glass.renderOrder < decal.renderOrder);
assert(leaves.material.depthWrite && leaves.material.alphaTest === 0.5);
pass.dispose();
assert(!decal.material.polygonOffset && glass.material.depthWrite);
assert.equal(batch.setMatrixAt, T.InstancedMesh.prototype.setMatrixAt);
// The regional peak builder nests three tinted cones with the same apex.
const peak = new T.InstancedMesh(new T.ConeGeometry(0.5, 1, 8), m, 4);
for (const [i, n] of [1, 0.55, 0.29].entries())
  peak.setMatrixAt(i, pose(12, 420 * (1 - n / 2), -5100, n * 535, n * 420, n * 482, 0.7));
peak.setMatrixAt(3, pose(12, 399, -5100, 9, 42, 9, 0.7));
const mountain = stabilizeWorld(peak);
assert.equal(mountain.stats.caps, 2);
const apex = (i) => {
  const q = new T.Matrix4();
  peak.getMatrixAt(i, q);
  return q.elements[13] + q.elements[5] / 2;
};
assert.equal(apex(0), 420);
assert(apex(1) > 420 && apex(2) > apex(1));
assert.equal(apex(3), 420);
mountain.dispose();

// Imported kit blocks often have a bottom-centred origin and no type tag.
const kit = new T.BufferGeometry().copy(cube);
kit.translate(0, 0.5, 0);
const stack = new T.InstancedMesh(kit, m, 2);
stack.setMatrixAt(0, pose(0, 0, 0, 32, 20, 12));
stack.setMatrixAt(1, pose(0, 14, 0, 9, 6, 9));
const kitPass = stabilizeWorld(stack);
assert.equal(kitPass.stats.boxes, 2);
const fixed = new T.Matrix4();
stack.getMatrixAt(1, fixed);
assert(Math.abs(fixed.elements[13] - 14) < 1e-4);
assert(fixed.elements[5] > 6);
kitPass.dispose();
// Castle Gates has full-height walls and short balcony parapets. Both
// originally exposed coincident faces on the top of the light coping.
registerHooks({
  resolve(s, c, next) {
    return s === 'three'
      ? { url: new URL('../public/3d/three.module.js', import.meta.url).href, shortCircuit: true }
      : next(s, c);
  },
});
const { craftModel } = await import('../public/3d/campaign-craft-models.js');
for (const h of [20, 230]) {
  const parts = craftModel('wall', 'castle', { w: 135, d: 36, h, surfaceDetail: 'painted' });
  const tops = parts.map((x) => x.geo.boundingBox.max.y).sort((a, b) => b - a);
  assert.equal(tops.length, 2);
  assert.equal(tops[0], h);
  assert(tops[1] < h - 0.5);
}
const { depthTarget, fit } = globalThis.BFDepth;
for (const [webgl2, complete, expected] of [
  [true, 1, 24],
  [true, 0, 16],
  [false, 1, 16],
]) {
  let val;
  const gl = {
    DEPTH_COMPONENT24: 24,
    DEPTH_COMPONENT16: 16,
    FRAMEBUFFER_COMPLETE: 1,
    renderbufferStorage: (_, depth) => (val = depth),
    checkFramebufferStatus: () => complete,
  };
  assert.equal(depthTarget(gl, webgl2, 1024, 768), expected);
  assert.equal(val, expected);
}
for (const obstruction of [0, 1]) {
  const p = new T.PerspectiveCamera(54, 16 / 9, 30, 7000).projectionMatrix.elements,
    old = p.slice();
  fit(p, { x: 0, y: 600, z: 720 }, { x: 0, y: 0, z: 0 }, obstruction, 24);
  assert(obstruction ? p[14] === old[14] : p[14] < old[14]);
  assert(Math.abs(p[14] / (p[10] + 1) - 7000) < 0.001);
  for (const i of [0, 5, 8, 9, 11]) assert.equal(p[i], old[i]);
}
const frames = [0, 1, 2, 3, 4].map((t) =>
  Uint8Array.from({ length: 96 * 54 }, (_, i) => ((i + t * 3) % 6 < 3 ? 20 : 170)),
);
const pan = compareMotion(frames, 96, 4);
assert(pan.raw > 1000 && pan.outside === 0);
const flash = compareMotion(
  [0, 1, 2, 3, 4].map((t) =>
    Uint8Array.from({ length: 96 * 54 }, (_, i) => (t % 2 && i % 96 > 30 && i % 96 < 57 ? 220 : 40)),
  ),
  96,
  4,
);
assert(flash.repeated > 500 && flash.pct > 10);
console.log(
  'Rotated and nested surfaces, duplicates, restoration, transparency, depth fallback, pan and flicker checks passed.',
);
