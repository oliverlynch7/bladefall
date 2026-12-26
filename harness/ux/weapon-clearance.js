// Geometry regression check for the game's actual articulated display rigs.
// The BVH is served only inside this local Playwright context. No player saves.
import { browserSession, withPage } from './browser.js';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
const bvhPath = fileURLToPath(new URL('../node_modules/three-mesh-bvh/build/index.module.js', import.meta.url));
const full = process.argv.includes('--full'),
  female = process.argv.includes('--female');
await browserSession(async (browser, url) =>
  withPage(browser, { width: 1280, height: 810 }, async (p) => {
    const errors = [];
    p.on('pageerror', (e) => {
      errors.push(e.message);
      console.log('browser error', e.message.slice(0, 134));
    });
    const html = await (await p.request.get(url)).text(),
      map = html.match(/<script type="importmap">.*?<\/script>/)[0],
      hero = html.match(/src="(\.\/hero3d.js\?v=[^"]+)/)[1];
    await p.route('**/3d/rig-study.html', (route) =>
      route.fulfill({
        contentType: 'text/html',
        body:
          '<!doctype html><style>body{margin:0;background:#1e283b}canvas{width:580px;height:800px}</style>' +
          map +
          '<canvas id="cv"></canvas>' +
          ['face-options', 'class-looks', 'skill-motion', 'weapon-actions', 'reaper-combo']
            .map((n) => '<script src="./' + n + '.js"></script>')
            .join(''),
      }),
    );
    await p.goto(new URL('rig-study.html', url).href);
    await p.evaluate(async (h) => {
      window.T = await import('./three.module.js');
      window.display = (await import(h)).createClassDisplay;
    }, hero);
    await p.route('**/3d/qa-bvh.js', (r) =>
      r.fulfill({ contentType: 'application/javascript', path: bvhPath }),
    );
    await p.evaluate(async () => {
      const { MeshBVH } = await import('./qa-bvh.js'),
        { mergeGeometries } = await import('./jsm/utils/BufferGeometryUtils.js');
      const skills = await (await fetch('./skill-motion-catalog.json')).json();
      Object.assign(BFSkillMotion.profiles, Object.fromEntries(skills.map((s) => [s.id, s])));
      const M = T.Matrix4;
      const cache = new WeakMap();
      function merged(parent) {
        let rec = cache.get(parent);
        if (rec) return rec;
        const geos = [],
          inv = parent.matrixWorld.clone().invert();
        parent.traverseVisible((o) => {
          if (!o.isMesh || o.userData.weaponGlowAura || o.material.side === T.BackSide) return;
          if (o.parent !== parent && ['NockedArrow', 'CrossbowBolt'].includes(o.parent.name)) return;
          const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
          for (const k of Object.keys(g.attributes)) if (k !== 'position') g.deleteAttribute(k);
          geos.push(g.applyMatrix4(new M().multiplyMatrices(inv, o.matrixWorld)));
        });
        if (!geos.length) return null;
        const g = mergeGeometries(geos);
        g.computeBoundingBox();
        const tree = new MeshBVH(g, { maxLeafTris: 8 });
        g.boundsTree = tree;
        cache.set(parent, (rec = { g, tree }));
        return rec;
      }
      // The fists intentionally enclose the handle, string or second grip.
      // Treat the complete sleeves, headgear, torso and leg surfaces as obstacles.
      window.intersections = (root) => {
        const body = [],
          weapons = [];
        root.updateMatrixWorld(true);
        root.traverseVisible((o) => {
          if (o.userData.classLookRoot) body.push(o);
          if (
            ['WeaponPalmGrip', 'PirateSaber', 'PirateFlintlock', 'NockedArrow', 'CrossbowBolt'].includes(o.name)
          )
            weapons.push(o);
        });
        if (!body.length) throw Error('Missing outfit');
        const hits = [];
        for (const w of weapons) {
          const obj = merged(w);
          if (!obj) continue;
          const inverse = w.matrixWorld.clone().invert();
          for (const part of body) {
            const name = part.userData.classLookBone;
            if (name.startsWith('Fist')) continue;
            const geo = merged(part);
            if (!geo) continue;
            const toLocal = new M().multiplyMatrices(inverse, part.matrixWorld);
            if (!obj.g.boundingBox.intersectsBox(geo.g.boundingBox.clone().applyMatrix4(toLocal))) continue;
            if (obj.tree.intersectsGeometry(geo.g, toLocal))
              hits.push((w.name === 'WeaponPalmGrip' ? '' : w.name + '-') + name);
          }
        }
        return [...new Set(hits)];
      };
      window.test = async (cls, tier, full, female) => {
        const entries = [],
          rig = await display(cls, tier);
        const { wrap } = rig;
        let n = 0,
          maxError = 0;
        const appearance = { gender: female ? 'female' : 'male' };
        const sample = (id, opts, delta = 0.08) => {
          rig.update(delta, { ...opts, appearance });
          n++;
          const hits = intersections(wrap);
          const grip = wrap.getObjectByName('WeaponPalmGrip');
          maxError = Math.max(maxError, grip?.userData?.supportError || 0);
          if (hits.length) entries.push([cls, tier, rig.weapon.art, id, ...hits]);
        };
        const checkGrip = () => {
          const w = rig.weapon.art,
            g = wrap.getObjectByName(w === 'flintlock' ? 'PirateFlintlock' : 'WeaponPalmGrip');
          if (w !== 'fist' && (!g?.visible || !g.parent))
            throw Error('Missing equipped weapon ' + cls + ' ' + w);
        };
        sample('class', {});
        checkGrip();
        if (full) {
          for (const skill of skills.filter((k) => k.cls === cls))
            for (const phase of [0.1, 0.22, 0.36, 0.5, 0.68, 0.82, 0.94])
              sample(skill.id + phase, { skill: skill.id, phase });
        }
        {
          for (const art of [
            'staff',
            'wand',
            'sword',
            'great',
            'spellblade',
            'axe',
            'hammer',
            'javelin',
            'spear',
            'dagger',
            'bow',
            'cross',
            'scythe',
            'flintlock',
            'orb',
            'tome',
          ]) {
            for (const rarity of !full || ['axe', 'hammer'].includes(art)
              ? ['common', 'legendary']
              : ['legendary']) {
              await rig.equip(art, rarity);
              sample('idle-' + rarity, {});
              checkGrip();
              if (!full) continue;
              sample('run-' + rarity, { animation: 'Run' }, 0.27);
              for (let j = 0; j < 6; j++) sample('run' + j, { animation: 'Run' }, 0.093);
              sample('jump', { animation: 'Jump' }, 0.19);
              for (const phase of [0.17, 0.35, 0.5, 0.71, 0.88])
                sample('attack' + phase, { weaponAction: { mode: 'basic' }, phase });
              sample('hold', { weaponAction: { mode: 'hold', amount: 0.95 }, phase: 0.91 });
            }
          }
        }
        rig.dispose();
        return { n, entries, maxError };
      };
    });

    const classes = await p.evaluate(() => Object.keys(BFClassLooks.catalog));
    assert.equal(classes.length, 17);
    const failures = [];
    let checked = 0,
      maxSupportError = 0;
    for (const cls of classes)
      for (const tier of [0, 1, 2]) {
        const r = await p.evaluate(({ cls, tier, full, female }) => test(cls, tier, full, female), {
          cls,
          tier,
          full,
          female,
        });
        failures.push(...r.entries);
        checked += r.n;
        maxSupportError = Math.max(maxSupportError, r.maxError);
      }
    console.log({ full, female, checked, maxSupportError, intersections: failures.length });
    if (failures.length) console.table(failures.slice(0, 24));
    assert.deepEqual(errors, []);
    assert(maxSupportError < 0.01, 'Offhand detached from weapon');
    assert.equal(failures.length, 0, 'Weapon intersects outfit');
  }),
);
