import { setup, scout } from './journeys.js';
import { waitWorld } from './browser.js';
import { installMotion } from './motion.js';

export async function sceneList(page) {
  return page.evaluate(() => {
    const b = __BF3,
      out = [];
    for (const [zone, z] of b.ZONES.entries()) {
      for (const [area, a] of z.areas.entries())
        out.push({
          id: z.id + '-' + area,
          name: a.name || z.name + ' ' + (area + 1),
          kind: 'campaign',
          zone,
          area,
        });
      out.push({ id: z.id + '-boss', name: z.name + ' boss', kind: 'boss', zone, area: -1 });
      if (z.side) out.push({ id: z.id + '-side', name: z.side.name, kind: 'side', zone, area: 0 });
    }
    for (const id of Object.keys(b.TRIALS))
      out.push({ kind: 'trial', id: id + '-trial', name: id + ' trial', trial: id });
    return out;
  });
}

export async function enter(page, room) {
  // An assisted scene switch must never carry a story overlay to another map.
  if (await page.evaluate(() => !!window.BFHubDialogue?.active || __BF3.mode !== 'play'))
    await setup(page, page.url());
  await page.evaluate((r) => {
    const b = __BF3;
    b.meta.camMode = 'far';
    b.meta.bank = null;
    b.meta.hero = null;
    b.meta.classId = 'mage';
    b.meta.zoneMax = b.ZONES.length - 1;
    // A first visit must not enqueue rewards for clearing every region at once.
    b.meta.zoneDone = r.firstVisit ? {} : Object.fromEntries(b.ZONES.map((z) => [z.id, true]));
    b.meta.classUnlocked = Object.fromEntries(Object.keys(b.CLASSES).map((id) => [id, true]));
    if (r.kind === 'trial') b.startTrial(r.trial, 0);
    else if (r.kind === 'side') b.enterSide(r.zone);
    else b.enterZone(r.zone, r.area);
  }, room);
  // The final boss can begin in a spoken encounter before entering play.
  if (room.kind === 'boss')
    await page.waitForFunction(
      () =>
        !!window.BFHubDialogue?.active ||
        (!window.BF_LOADING?.active && !window.BFPortalTravel?.blocking && __BF3.mode === 'play'),
    );
  else await waitWorld(page);
  await page.waitForTimeout(220);
  if (await page.locator('#aerthSkip:visible').count())
    await page.locator('#aerthSkip').click({ timeout: 3000 });
  if (room.kind === 'boss') {
    for (let i = 0; i < 10; i++) {
      await page.waitForTimeout(320);
      if (await page.locator('#hubDialogue').isVisible()) {
        const reveal = page.locator('#hubReveal:visible');
        if (await reveal.count()) await reveal.click();
        const choice = page.locator('#hubChoices button:enabled').first();
        if (await choice.count()) await choice.click({ timeout: 2200 });
      } else if (await page.locator('#aerthSkip:visible').count()) await page.locator('#aerthSkip').click();
      else if (i > 1) break;
    }
  }
  const match = await page.evaluate((r) => {
    const g = __BF3.G;
    if (window.BFHubDialogue?.active || __BF3.mode !== 'play')
      throw Error('Dialogue still active at scene entry');
    if (r.kind === 'trial') return g.trial === r.trial;
    if (r.kind === 'side') return g.zone === r.zone && !!g.side;
    return g.zone === r.zone && g.area === r.area && !g.side;
  }, room);
  if (!match) throw Error('Transition reached the wrong scene');
}

// Raw projection and image metrics flag candidates for review. Animated water,
// spell effects, portals and camera easing can all produce legitimate changes.
async function view(page, cam) {
  return page.evaluate(async (cam) => {
    const b = __BF3,
      g = b.G,
      p = g.p;
    b.meta.camMode = cam;
    const frame = () => new Promise(requestAnimationFrame);
    for (let i = 0; i < 4; i++) await frame();
    const pixels = document.createElement('canvas');
    pixels.width = 96;
    pixels.height = 54;
    const ctx = pixels.getContext('2d', { willReadFrequently: true });
    const read = () => {
      ctx.drawImage(document.getElementById('gl'), 0, 0, 96, 54);
      const rgba = ctx.getImageData(0, 0, 96, 54).data;
      const data = new Uint8Array(96 * 54);
      for (let j = 0; j < data.length; j++)
        data[j] = Math.round((rgba[j * 4] + 2 * rgba[j * 4 + 1] + rgba[j * 4 + 2]) / 4);
      return data;
    };
    let offscreen = 0,
      peak = 0,
      jump = 0,
      last,
      peakSpeed = 0;
    const still = [];
    for (let i = 0; i < 9; i++) {
      await frame();
      const eye = g.eye,
        point = __BF_SOCIAL_API.project(p.x, p.y + 28, p.z);
      if (
        cam !== 'fps' &&
        (!point || point.x < 0 || point.x > innerWidth || point.y < 0 || point.y > innerHeight)
      )
        offscreen++;
      if (!eye || ![eye.x, eye.y, eye.z].every(Number.isFinite)) throw Error('Invalid camera in ' + cam);
      const r = Math.hypot(eye.x - p.x, eye.y - p.y - 28, eye.z - p.z);
      const h = Math.atan2(eye.y - p.y - 28, Math.hypot(eye.x - p.x, eye.z - p.z));
      if (last) {
        jump = Math.max(jump, Math.abs(r - last.r));
        peak = Math.max(peak, (Math.abs(h - last.h) * 180) / Math.PI);
        peakSpeed = Math.max(peakSpeed, Math.hypot(eye.x - last.x, eye.y - last.y, eye.z - last.z));
      }
      last = { r, h, ...eye };
      if (i % 4 === 0) still.push(read());
    }
    let changed = 0;
    const motion = window.__bfMeasureMotion(still, 96, 4);
    const [a, c] = still;
    for (let i = 0; i < a.length; i++) {
      if (Math.abs(a[i] - c[i]) > 40) {
        changed++;
      }
    }
    return {
      cam,
      offscreen,
      pitchStep: +peak.toFixed(1),
      distanceStep: +jump.toFixed(1),
      eyeStep: +peakSpeed.toFixed(1),
      changePct: +((changed * 100) / a.length).toFixed(2),
      rawReversals: motion.raw,
      flickerPct: motion.pct,
      contrast: Math.max(...a) - Math.min(...a),
      scripted: !!window.BFAerth?.hold(g),
      mode: b.mode,
    };
  }, cam);
}
// Use a first visit, with the normal two independent message timers.
export async function arrival(page, url, capture) {
  await setup(page, url);
  await enter(page, { kind: 'campaign', zone: 7, area: 0, firstVisit: true });
  const result = await page.evaluate(
    () =>
      new Promise((resolve) => {
        const start = performance.now();
        let samples = 0,
          story = 0,
          guide = 0,
          overlap = 0;
        function read() {
          const a = document.getElementById('storycard'),
            b = document.getElementById('aerthGift');
          const visible = (node) =>
            node &&
            !node.hidden &&
            node.getClientRects().length &&
            Number(getComputedStyle(node).opacity) > 0.05;
          samples++;
          const first = visible(a) && a.textContent.includes('The last gate');
          const second = visible(b) && b.textContent.includes('The last drawbridge');
          if (first) story++;
          if (second) guide++;
          if (first && second) {
            const x = a.getBoundingClientRect(),
              y = b.getBoundingClientRect();
            if (x.left < y.right && x.right > y.left && x.top < y.bottom && x.bottom > y.top) overlap++;
          }
          if (overlap > 1 || (guide > 3 && !first) || performance.now() - start > 10000)
            resolve({ samples, story, guide, overlap });
          else requestAnimationFrame(read);
        }
        read();
      }),
  );
  await capture(page, result.overlap ? 'arrival-overlap' : 'arrival-guide');
  if (!result.guide || !result.story)
    throw Error('Missing first-visit line or drawbridge instructions · ' + JSON.stringify(result));
  if (result.overlap) throw Error('Castle Gates instructions obscured the first-visit text');
  return result;
}

export async function rooms(page, url, record, capture, full, filter = () => true) {
  await installMotion(page);
  await setup(page, url);
  const list = (await sceneList(page)).filter(filter);
  const plan = full
    ? list
    : list.filter((r) => ['outskirts-0', 'mage-trial', 'outskirts-side', 'outskirts-boss'].includes(r.id));
  for (const room of plan) {
    console.log('Scene', room.id);
    const result = { ...room, views: [] };
    try {
      await enter(page, room);
      result.entry = await page.evaluate(() => {
        const b = __BF3,
          g = b.G,
          p = g.p;
        const nearest = (pts) =>
          Math.round(Math.min(...pts.map((t) => Math.hypot(t.x - p.x, t.z - p.z)))) || 0;
        return {
          location: [p.x, p.y, p.z],
          enemies: g.enemies.length,
          pads: g.healpads?.length || 0,
          nearestPad: g.healpads?.length ? nearest(g.healpads) : null,
          objective: document.querySelector('#questbox')?.innerText?.slice(0, 150),
        };
      });
      for (const cam of ['far', 'shoulder', 'fps']) {
        const m = await view(page, cam);
        result.views.push(m);
        if (
          cam === 'far' ||
          (cam === 'shoulder' && room.kind === 'trial') ||
          m.offscreen ||
          m.pitchStep > 12 ||
          m.flickerPct >= 1 ||
          m.contrast < 12
        )
          await capture(page, room.id + '-' + cam);
      }
      await page.evaluate(() => (__BF3.meta.camMode = 'far'));
      await page.waitForTimeout(200);
      if (room.kind !== 'boss') result.walk = await scout(page, full ? 6 : 3);
    } catch (e) {
      const lost = await page.evaluate(() => !!window.__BF_GRAPHICS_LOST).catch(() => false);
      result.error = lost
        ? 'Graphics context lost. Repeat this scene in isolation.'
        : String(e.message).slice(0, 240);
      await capture(page, room.id + '-failure').catch(() => {});
      await setup(page, url);
    }
    await record(result);
  }
  return plan.length;
}

// The target and class are fixtures. Normal J and Shift input must still
// register through the actual game handlers, cooldowns and render loop.
export async function combat(page, url, record, capture, full) {
  await setup(page, url);
  const ids = await page.evaluate(() => Object.keys(__BF3.CLASSES));
  await page.evaluate(() => __BF3.startTrial('mage', 0));
  await waitWorld(page);
  await page.waitForFunction(() => __BF3.G.time > 0.8 && !BF_LOADING.active && !BFPortalTravel.blocking);
  const roster = full ? ids : ['warrior', 'ranger', 'mage'];
  await page.evaluate(() => {
    const trial = __BF3.G;
    window.home = { x: trial.p.x, y: trial.p.y, z: trial.p.z };
    window.addEventListener(
      'keydown',
      (e) => {
        const a = window.pressTest;
        if (!a) return;
        if (e.code === 'KeyJ') a.start = performance.now();
        if (e.code === 'ShiftLeft') a.shift = performance.now();
      },
      true,
    );
  });
  for (const id of roster) {
    console.log('Combat', id);
    try {
      await page.evaluate((id) => {
        const b = __BF3,
          g = b.G,
          p = g.p;
        b.meta.classId = id;
        b.meta.classUnlocked[id] = true;
        b.classState(id);
        b.meta.autoAttack = false;
        b.meta.camMode = 'shoulder';
        g.camYaw = Math.PI;
        g.camPitch = 0.1;
        Object.assign(p, window.home, {
          weapon: b.classStartWeapon(id),
          hp: 100,
          mana: 100,
          atkCd: 0,
          atkTimer: 0,
          dodgeCdT: 0,
          dodgeTimer: 0,
          yaw: Math.PI,
          throwHideT: 0,
          attackHeld: false,
          holdT: 0,
          vx: 0,
          vy: 0,
          vz: 0,
        });
        b.hudUpdate();
        g.projectiles.length = 0;
        g.enemies = g.enemies.filter((e) => !e.uxFixture);
        const foe = b.spawnEnemy('grunt', p.x, p.z - 50, false);
        Object.assign(foe, {
          y: p.y,
          hp: 800,
          maxHp: 800,
          dropT: 0,
          stunT: 60,
          active: true,
          uxFixture: true,
          home: null,
        });
        const start = p.swingId;
        const a = (window.pressTest = {
          id,
          weapon: p.weapon.art,
          samples: 0,
          shot: false,
          hit: false,
          invalidPose: false,
        });
        function frame() {
          if (window.pressTest !== a) return;
          const t = performance.now();
          if (a.start != null) {
            a.samples++;
            if (p.attackHeld || p.swingId !== start || p.atkTimer > 0) a.response ??= Math.round(t - a.start);
            if (p.swingId !== start) a.swing ??= Math.round(t - a.start);
            if (g.projectiles.length) a.shot = true;
            if (foe.hp < 800) a.hit = true;
            const hand = window.HERO3D?._wrap?.getObjectByName('WeaponPalmGrip');
            if (hand) {
              a.gripFrames = (a.gripFrames || 0) + 1;
              if (!hand.matrixWorld.elements.every(Number.isFinite)) a.invalidPose = true;
            }
          }
          if (a.shift != null && p.dodgeCdT > 0) a.dodge ??= Math.round(t - a.shift);
          requestAnimationFrame(frame);
        }
        requestAnimationFrame(frame);
      }, id);
      await page.waitForTimeout(450);
      await page.keyboard.down('j');
      try {
        await page.waitForFunction(() => window.pressTest.response != null, null, { timeout: 4200 });
      } finally {
        await page.keyboard.up('j');
      }
      await page.waitForFunction(() => window.pressTest.swing != null, null, { timeout: 4000 });
      await capture(page, 'combat-' + id);
      await page.waitForTimeout(430);
      await page.keyboard.press('ShiftLeft');
      await page.waitForFunction(() => window.pressTest.dodge != null, null, { timeout: 4000 });
      const state = await page.evaluate(() => {
        const a = window.pressTest;
        window.pressTest = null;
        delete a.start;
        delete a.shift;
        return a;
      });
      await record(state);
    } catch (e) {
      await record({ id, error: String(e.message).slice(0, 180) });
      await capture(page, 'combat-' + id + '-failure').catch(() => {});
    }
  }
  return roster.length;
}
