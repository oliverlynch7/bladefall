import assert from 'node:assert/strict';
import { ready, waitWorld } from './browser.js';

export async function setup(page, url) {
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  await ready(page);
  await page.evaluate(async () => {
    const b = __BF3;
    await b.briarReady;
    b.loadMode('rl');
    Object.assign(b.meta, {
      heroName: 'Vale',
      classId: 'mage',
      classUnlocked: { mage: true },
      classes: { mage: { rank: 1, xp: 0, ch: {}, v2: 1 } },
      originSeen: true,
      introSeen: true,
      hubTutDone: true,
      tutOff: true,
      run: null,
      bank: null,
      zoneMax: 1,
      gold: 463,
      camMode: 'far',
      autoAttack: false,
    });
    b.openHub();
  });
  await waitWorld(page);
}

export async function companion(page, url, capture, onExport) {
  await setup(page, url);
  const press = (k) => page.keyboard.press(k);
  const panel = page.locator('#ptBook'),
    frames = page.locator('#ptFrames');
  await press('Shift+F8');
  await panel.waitFor();
  await frames.check();
  await press('Escape');
  await panel.waitFor({ state: 'detached' });
  await page.locator('#resBtn').click();
  await waitWorld(page);
  await page.keyboard.down('w');
  await page.waitForTimeout(620);
  await page.keyboard.up('w');
  await page.waitForTimeout(16600);
  await press('d');
  await press('F8');
  await page.locator('#ptNotice').waitFor();
  assert.equal(await page.evaluate(() => __BF3.mode), 'play', 'F8 interrupted play');
  await press('Shift+F8');
  await page.locator('#ptPicture').waitFor();
  await page.locator('#ptNote').pressSequentially('Camera jumped on a step');
  await page.locator('#ptSave').click();
  await page.getByText('Saved', { exact: true }).waitFor();
  await capture(page, 'flag');
  async function download() {
    const file = page.waitForEvent('download');
    await page.locator('#ptExport').click();
    const stream = await (await file).createReadStream();
    let raw = '';
    for await (const chunk of stream) raw += chunk;
    return JSON.parse(raw);
  }
  const data = await download();
  assert.equal(data.note, 'Camera jumped on a step');
  await onExport?.(data);
  assert(data.samples.length >= 10 && data.samples[0].t >= -15000 && data.samples[0].t <= -12800);
  assert.equal(data.samples.at(-1).t, 0);
  assert(data.images.length >= 2 && data.images.length <= 9);
  assert(
    data.events.some((e) => e.action === 'right') && !data.events.some((e) => e.action === 'up'),
    'action expiry',
  );
  assert(!JSON.stringify(data).includes('Vale'), 'name in report');
  await page.reload({ waitUntil: 'domcontentloaded' });
  await ready(page);
  await press('Shift+F8');
  await page.locator('#ptDetails').waitFor();
  assert.equal((await download()).note, data.note);
  page.once('dialog', (d) => d.accept());
  await page.locator('#ptDelete').click();
  await page.locator('#ptEmpty').waitFor();
  await frames.uncheck();
  await press('Escape');
  await panel.waitFor({ state: 'detached' });
  return {
    frames: data.images.length,
    samples: data.samples.length,
    window: data.samples[0].t,
    actions: data.events.length,
  };
}

// Read only what a player can see on the local map. The scout cannot consult
// quest coordinates or hidden paths. Actual position is logged after each step.
export async function scout(page, count) {
  const trace = [],
    directions = [];
  // Read-only instrumentation. None of these values steer the scout.
  await page.evaluate(() => {
    const g = __BF3.G;
    const stats = (window.walkCamera = { frames: 0, distanceStep: 0, angleStep: 0, frameMs: 0, hidden: 0 });
    let previous;
    function track(time) {
      if (stats !== window.walkCamera || g !== __BF3.G || __BF3.mode !== 'play') return;
      const p = g.p,
        e = g.eye;
      if (e) {
        const d = Math.hypot(e.x - p.x, e.y - p.y - 28, e.z - p.z);
        const a = Math.atan2(e.y - p.y - 28, Math.hypot(e.x - p.x, e.z - p.z));
        if (previous) {
          stats.distanceStep = Math.max(stats.distanceStep, Math.round(Math.abs(d - previous.d)));
          stats.angleStep = Math.max(stats.angleStep, Math.round((Math.abs(a - previous.a) * 180) / Math.PI));
          stats.frameMs = Math.max(stats.frameMs, Math.round(time - previous.time));
        }
        if (g.cameraObstruction > 0.63 && __BF3.meta.camMode === 'shoulder') stats.hidden++;
        previous = { a, d, time };
        stats.frames++;
      }
      requestAnimationFrame(track);
    }
    requestAnimationFrame(track);
  });
  for (let i = 0; i < count; i++) {
    const v = await page.locator('#localMap').evaluate((canvas) => {
      if (canvas.hidden) return null;
      const c = canvas.getContext('2d'),
        w = canvas.width,
        h = canvas.height,
        pixels = c.getImageData(0, 0, w, h).data;
      let x = 0,
        y = 0,
        n = 0;
      for (let k = 0; k < pixels.length; k += 4) {
        if (
          (pixels[k] > 247 && pixels[k + 1] > 214 && pixels[k + 1] < 231 && pixels[k + 2] < 91) ||
          (pixels[k] === 233 && pixels[k + 1] === 199 && pixels[k + 2] === 124)
        ) {
          x += (k / 4) % w;
          y += Math.floor(k / 4 / w);
          n++;
        }
      }
      return n > 10 ? [Math.round(x / n - w / 2), Math.round(y / n - h / 2)] : null;
    });
    if (!v) break;
    const [x, y] = v,
      keys = [];
    if (Math.abs(x) > 0.42 * Math.abs(y)) keys.push(x > 0 ? 'd' : 'a');
    if (Math.abs(y) > 0.42 * Math.abs(x)) keys.push(y > 0 ? 's' : 'w');
    if (!keys.length) break;
    directions.push({ v, keys });
    for (const k of keys) await page.keyboard.down(k);
    try {
      await page.waitForTimeout(440);
    } finally {
      for (const k of keys) await page.keyboard.up(k);
    }
    const t = await page.evaluate(() => {
      const p = __BF3.G.p;
      return [Math.round(p.x), Math.round(p.z), Math.round(p.y), Math.round(p.hp)];
    });
    trace.push(t);
    if (await page.locator('#interactprompt:visible').count()) break;
  }
  const camera = await page.evaluate(() => {
    const r = window.walkCamera;
    window.walkCamera = null;
    return r;
  });
  return { trace, directions, camera };
}

export async function fresh(page, url, capture) {
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  await ready(page);
  await page.keyboard.press('Enter');
  const click = (sel) => page.locator(sel).first().click();
  await click('#mmNew');
  await click('[data-cls="mage"]');
  await capture(page, 'class');
  await click('#ccNext');
  await click('#ccNext');
  await capture(page, 'stats');
  await click('#ccNext');
  await page.fill('#ccName', 'Lyra');
  await page.keyboard.press('Enter');
  for (let i = 0; i < 6; i++) await click('#openingNext');
  await capture(page, 'intro');
  await click('#tutSkip');
  await click('#skipYes');
  await page.locator('#hubTour [data-skip]').waitFor();
  await page.waitForFunction(() => !BF_LOADING.active && !BFPortalTravel.blocking);
  const skip = page.locator('#hubTour [data-skip]');
  await skip.click();
  await page.waitForTimeout(450);
  // Slow devices can finish a transition as the first click lands.
  const repeatedSkip = await skip.isVisible();
  if (repeatedSkip) await skip.click();
  await waitWorld(page);
  await capture(page, 'waystation');
  await page.keyboard.press('Escape');
  await click('#optBtn');
  await page.locator('#settingsFind').fill('playtest');
  await click('#playtestBtn');
  await page.locator('#ptBook').waitFor();
  await page.keyboard.press('Escape');
  await click('#settingsBack');
  await click('#resBtn');
  await waitWorld(page);
  await page.keyboard.press('Escape');
  await click('#gearBtn');
  await capture(page, 'gear');
  await page.keyboard.press('Escape');
  await click('#bagBtnP');
  await capture(page, 'bag');
  await page.keyboard.press('Escape');
  await click('#resBtn');
  await waitWorld(page);
  const result = await scout(page, 10);
  await capture(page, 'walk');
  return { ...result, repeatedSkip };
}
export async function shopping(page, url, capture) {
  await setup(page, url);
  // Seed a merchant encounter with enough currency. Every transaction below
  // goes through real comparison, purchase and equipment controls.
  const before = await page.evaluate(async () => {
    const b = __BF3,
      g = b.G;
    await BFHubDialogue.ready;
    const n = g.hubNpcs.find((x) => x.id === 'quartermaster');
    Object.assign(g.p, { x: n.x + 90, z: n.z + 90 });
    b.meta.gold = 1000;
    b.openNpcTalk(n);
    return { weapon: g.p.weapon.name, gold: b.meta.gold, items: b.meta.stash.length };
  });
  const click = (selector) => page.locator(selector).first().click();
  await click('#hubGreetingContinue');
  await click('#hubService');
  for (const tab of ['tools', 'perks', 'hub', 'equipment']) {
    await click('[data-menu-tab="' + tab + '"]');
    await capture(page, 'shop-' + tab);
  }
  await click('[data-cmp="common"]');
  await capture(page, 'compare');
  const cost = Number((await page.locator('#buyC').innerText()).match(/([0-9]+)g/)?.[1]);
  await click('#buyC');
  await click('#shopBag');
  const bought = await page.evaluate(() => ({
    gold: __BF3.meta.gold,
    items: __BF3.meta.stash.length,
    name: __BF3.meta.stash.at(-1)?.weapon?.name,
  }));
  assert.equal(bought.gold, before.gold - cost);
  assert.equal(bought.items, before.items + 1);
  await click('[data-eq]');
  await capture(page, 'equipped');
  const after = await page.evaluate(() => __BF3.G.p.weapon.name);
  assert.equal(after, bought.name);
  return { before, bought, after };
}

// A few past reports need testing at the pixel and mouse-event level. The map
// is rendered by the real landmark painter on a clean canvas to exclude terrain.
export async function sight(page, url, capture) {
  await setup(page, url);
  const headings = await page.evaluate(() => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 320;
    const c = canvas.getContext('2d', { willReadFrequently: true });
    for (let n = 0; n < 8; n++) {
      const turn = (n * Math.PI) / 4;
      c.clearRect(0, 0, 320, 320);
      c.save();
      c.translate(160, 160);
      c.rotate(turn);
      BFAerth.landmarks({ healpads: [{ x: 75, z: 0 }] }, c, (q) => [q.x, q.z], turn);
      c.restore();
      const x = Math.round(160 + 75 * Math.cos(turn)),
        y = Math.round(160 + 75 * Math.sin(turn));
      const green = (i, j) => {
        const [r, g, b, a] = c.getImageData(x + i, y + j, 1, 1).data;
        return g > 235 && r < 150 && b < 190 && a > 200;
      };
      if (
        ![
          [0, 0],
          [7, 0],
          [-7, 0],
          [0, 7],
          [0, -7],
        ].every(([i, j]) => green(i, j)) ||
        [
          [6, 6],
          [-6, -6],
          [-6, 6],
          [6, -6],
        ].some(([i, j]) => green(i, j))
      )
        throw Error('Incorrect healing icon at heading ' + turn);
    }
    return 8;
  });
  await page.evaluate(() => __BF3.startTrial('mage', 0));
  await waitWorld(page);
  await page.waitForFunction(() => __BF3.G.time > 0.8 && !BF_LOADING.active);
  const looks = [];
  for (const cam of ['shoulder', 'fps']) {
    await page.evaluate((cam) => {
      __BF3.meta.camMode = cam;
    }, cam);
    await page.waitForTimeout(350);
    const read = () => page.evaluate(() => [__BF3.G.camYaw, __BF3.G.camPitch, !!document.pointerLockElement]);
    const a = await read();
    await page.mouse.click(621, 317);
    await page.waitForTimeout(140);
    await page.mouse.move(700, 337, { steps: 8 });
    await page.mouse.move(744, 381, { steps: 8 });
    await page.waitForTimeout(190);
    const b = await read();
    looks.push({ cam, before: a, after: b });
    await capture(page, 'mouse-' + cam);
    assert(Math.abs(a[0] - b[0]) > 0.01 && Math.abs(a[1] - b[1]) > 0.01, 'Missing mouse look in ' + cam);
    await page.evaluate(() => document.exitPointerLock());
    await page.waitForTimeout(180);
  }
  return { headings, looks };
}
