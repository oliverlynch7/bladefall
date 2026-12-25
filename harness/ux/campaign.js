import { traverse } from './mage-route.js';
import { sampleRoute } from './friction.js';
import { ready } from './browser.js';

// The driver runs simulated ticks in page JS. Hold only normal gameplay frames,
// allowing loading screens, transitions and menus to keep rendering.
export async function campaign(page, url, record) {
  await page.addInitScript(() => {
    window.__errs = [];
    addEventListener('error', (e) => __errs.push(e.message));
    const raf = requestAnimationFrame;
    window.requestAnimationFrame = (cb) =>
      cb.name !== 'frame'
        ? raf(cb)
        : raf(function loop(t) {
            if (window.__BF3?.mode === 'play' && !BF_LOADING?.active && !BFPortalTravel?.blocking) raf(loop);
            else cb(t);
          });
  });
  await page.addInitScript('window.sampleRoute=' + sampleRoute.toString());
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  await ready(page);
  await page.keyboard.press('Enter');
  const click = (id) => page.locator(id).first().click({ timeout: 12000 });
  await click('#mmNew');
  await click('[data-cls="mage"]');
  for (let i = 0; i < 3; i++) await click('#ccNext');
  await page.fill('#ccName', 'Lyra');
  await page.keyboard.press('Enter');
  for (let i = 0; i < 6; i++) await click('#openingNext');
  await click('#tutSkip');
  await click('#skipYes');
  await page.waitForTimeout(1300);
  await page.waitForSelector('#hubTour [data-skip]');
  await page.waitForFunction(() => !BF_LOADING.active && !BFPortalTravel.blocking);
  await click('#hubTour [data-skip]');
  await page.waitForTimeout(650);
  if (await page.locator('#hubTour').isVisible()) await page.evaluate(() => BFHubTour.close());
  await page.waitForTimeout(520);
  await page.evaluate(() => {
    const b = __BF3,
      step = b.update;
    window.route = [];
    b.update = function (...args) {
      const g = b.G,
        move = Math.hypot(b.input.jx, b.input.jz);
      const result = step.apply(b, args);
      if (++window.ticks % 30 === 0) {
        if (g === b.G && b.mode === 'play') route.push(window.sampleRoute(g, b, move));
      }
      return result;
    };
  });
  let last = -1,
    stalls = 0;
  const attempts = new Map();
  for (let j = 0; j < 100; j++) {
    await page.waitForFunction(() => !BF_LOADING.active && !BFPortalTravel.blocking, null, {
      timeout: 50000,
    });
    const s = await page.evaluate(() => {
      const b = __BF3,
        g = b.G,
        p = g.p;
      return {
        n: g.hub ? -1 : 3 * g.zone + (g.area < 0 ? 2 : g.area),
        mode: b.mode,
        progress: b.meta.zoneMax || 0,
        level: p.level,
        reward: !!document.getElementById('hubBtn'),
        weapon: p.weapon.name,
        grade: p.weapon.fieldGrade,
        gold: b.meta.gold,
        completed: Object.keys(b.meta.zoneDone || {}).filter((k) => b.meta.zoneDone[k]),
        errors: __errs.slice(-2),
      };
    });
    console.log('Mage', s.n, s.mode, s.level, s.weapon, s.completed.length);
    if (s.errors.length) throw Error(s.errors[0]);
    if (s.completed.length === 8) {
      await record({ ...s, finished: true });
      return;
    }
    if (['dying', 'dead'].includes(s.mode)) {
      const retry = 1 + (attempts.get(s.n) || 0);
      attempts.set(s.n, retry);
      await record({ ...s, retry });
      if (retry <= 3 && (await page.evaluate(() => __BF3.restartCampaignCheckpoint()))) {
        stalls = 0;
        await page.waitForTimeout(800);
        continue;
      }
    }
    if (s.mode === 'menu' && s.reward) {
      await page.waitForTimeout(550);
      await page.evaluate(() => {
        document.querySelector('#fieldUpgrade')?.click();
        document.querySelector('#hubBtn')?.click();
      });
      await page.waitForTimeout(1100);
      continue;
    }
    if (s.n < 0 && s.mode === 'play') {
      await page.evaluate(() => __BF3.openCampaignEntry(__BF3.meta.zoneMax));
      await page.waitForTimeout(565);
      await page.evaluate(() => {
        document.querySelector('#fieldUpgrade')?.click();
        document.querySelector('#fieldTravel')?.click();
      });
      await page.waitForTimeout(690);
      continue;
    }
    stalls = last === s.n ? stalls + 1 : 0;
    last = s.n;
    if (stalls === 4 && s.mode === 'play' && s.n >= 0) {
      const retry = 1 + (attempts.get(s.n) || 0);
      attempts.set(s.n, retry);
      await record({ ...s, retry, stalled: true });
      if (retry <= 3 && (await page.evaluate(() => __BF3.restartCampaignCheckpoint()))) {
        stalls = 0;
        await page.waitForTimeout(800);
        continue;
      }
    }
    if (stalls >= 4 || s.n < 0 || !['play', 'upgrade', 'npc'].includes(s.mode)) {
      const screen = await page.evaluate(() => document.body.innerText.slice(-400));
      await record({ ...s, blocked: true, screen });
      throw Error('Route stopped in area ' + s.n + ' · ' + screen.slice(-145));
    }
    if (s.mode === 'play' && s.level > 1) {
      await page.keyboard.press('c');
      await page.waitForTimeout(155);
    }
    await page.evaluate(() => {
      window.ticks = 0;
      route.length = 0;
    });
    const result = await page.evaluate(traverse);
    const trace = await page.evaluate(() => window.route);
    await record({ ...s, result, trace });
    await page.waitForTimeout(580);
  }
  throw Error('Campaign step budget reached');
}
