import { sampleRoute } from './friction.js';
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { browserSession, withPage } from './browser.js';
import { traverse } from './mage-route.js';

// Assisted campaign. Combat and movement run at the normal fixed timestep.
// Stop the presentation loop in the isolated tab. No stat, gear, hit, player
// position, checkpoint or quest edits once a class starts.
async function prepare(page, url) {
  await page.addInitScript(() => {
    const raf = requestAnimationFrame;
    window.requestAnimationFrame = (f) => (f.name === 'frame' && window.__bfClassStudy ? 0 : raf(f));
    window.__errs = [];
    addEventListener('error', (e) => __errs.push(e.message));
  });
  await page.addInitScript('window.sampleRoute=' + sampleRoute.toString());
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.__BF3 && window.HERO3D?.ready, null, { timeout: 45000 });
  await page.evaluate(async () => {
    await __BF3.briarReady;
    window.__bfClassStudy = true;
  });
  await page.waitForTimeout(150);
}
function start({ id, seed, resume }) {
  const b = __BF3;
  let state = seed;
  Math.random = () => (state = (Math.imul(1664525, state) + 1013904223) >>> 0) / 4294967296;
  b.loadMode('rl');
  Object.assign(b.meta, {
    heroName: 'Vale',
    classId: id,
    classUnlocked: { [id]: true },
    classes: { [id]: { rank: 1, xp: 0, ch: {}, v2: 1 } },
    hero: null,
    originSeen: true,
    introSeen: true,
    hubTutDone: true,
    tutOff: true,
    run: null,
    bank: null,
    zoneMax: 0,
    zoneDone: {},
    gold: 0,
    camMode: 'shoulder',
    autoAttack: false,
    reduceMotion: true,
  });
  b.openHub();
  if (resume) {
    Object.assign(b.meta, resume.meta);
    b.continueRun();
    state = resume.rng;
  } else b.enterZone(0);
  window.__routeSeed = () => state;
  BFPortalTravel.reset();
  BF_LOADING.reset();
  const update = b.update;
  window.trace = [];
  window.metrics = { ticks: 0, damage: 0, healthLost: 0, kills: 0, low: 1, combat: 0, skills: 0 };
  b.update = function (dt) {
    const g = b.G,
      p = g.p,
      boss = g.boss,
      hp = p.hp,
      h = boss?.hp,
      k = g.kills || 0,
      move = Math.hypot(b.input.jx, b.input.jz);
    if (b.mode !== 'play' || BF_LOADING.active || BFPortalTravel.blocking) return;
    const result = update.call(b, dt),
      m = window.metrics;
    m.ticks++;
    m.healthLost += Math.max(0, hp - Math.max(0, p.hp));
    m.low = Math.min(m.low, Math.max(0, p.hp) / b.effMaxHp(p));
    m.kills += Math.max(0, (g.kills || 0) - k);
    if (boss) m.damage += Math.max(0, h - Math.max(0, boss.hp));
    const fight =
      p.atkTimer > 0 || p.hurtFlash > 0 || b.input.attack || p.charging || !!p.combatPose?.remaining;
    if (fight) m.combat++;
    if (m.ticks % 30 === 0) {
      trace.push(window.sampleRoute(g, b, move));
    }
    return result;
  };
  const skill = b.useSkill;
  b.useSkill = (i) => {
    const before = b.G.p.skillCd[i],
      result = skill(i);
    if (!(before > 0) && b.G.p.skillCd[i] > 0) metrics.skills++;
    return result;
  };
  return [b.meta.classId, b.G.p.weapon.name, b.G.p.weapon.cls, b.G.p.level, b.G.p.maxHp];
}
function snap() {
  const b = __BF3,
    g = b.G,
    p = g.p;
  return {
    area: g.hub ? -1 : g.zone * 3 + (g.area < 0 ? 2 : g.area),
    room: g.areaName,
    mode: b.mode,
    level: p.level,
    hp: Math.round(p.hp),
    max: b.effMaxHp(p),
    weapon: p.weapon.name,
    grade: BFFieldGear.offense(p),
    rank: b.meta.classes[b.meta.classId].rank,
    gold: b.meta.gold,
    done: b.ZONES.filter((z) => b.meta.zoneDone?.[z.id]).map((z) => z.id),
    reward: !!document.querySelector('#hubBtn'),
    errors: __errs.slice(-2),
  };
}
async function run(page, id, seed, out) {
  const log = { id, seed, started: new Date().toISOString(), rows: [] };
  const file = join(out, id + '.json');
  const save = () => writeFile(file, JSON.stringify(log));
  const retry = new Map();
  try {
    log.version = await page.evaluate(() => __BF3.snap().version);
    let resume;
    if (opt('resume')) {
      const prior = resolve(opt('resume'));
      resume = JSON.parse(await readFile(join(prior, id + '.checkpoint.json'), 'utf8'));
      if (resume.id !== id || resume.seed !== seed || !resume.meta.run?.checkpoint)
        throw Error('Unexpected checkpoint');
      const past = JSON.parse(await readFile(join(prior, id + '.json'), 'utf8'));
      log.rows = past.rows.slice(0, resume.index);
      log.start = past.start;
      log.resumed = resume.area;
    }
    const startState = await page.evaluate(start, { id, seed, resume });
    if (!log.start) log.start = startState;
    console.log(id, 'start', ...log.start);
    let last = -1,
      repeat = 0,
      restored = false;
    for (let i = 0; i < 155; i++) {
      await page.waitForFunction(() => BFPortalTravel.phase !== 'out', null, { timeout: 4500, polling: 30 });
      await page.evaluate(() => {
        BFPortalTravel.reset();
        BF_LOADING.reset();
      });
      const s = await page.evaluate(snap);
      if (s.errors.length) throw Error(s.errors[0]);
      if (s.done.length === 8) {
        log.finish = s;
        break;
      }
      if (s.reward && s.mode === 'menu') {
        await page.evaluate(() => {
          document.querySelector('#fieldUpgrade')?.click();
          document.querySelector('#hubBtn')?.click();
        });
        await page.waitForTimeout(160);
        continue;
      }
      if (s.area < 0 && s.mode === 'play') {
        await page.evaluate(() => {
          const b = __BF3;
          b.openCampaignEntry(b.meta.zoneMax);
          document.querySelector('#fieldUpgrade')?.click();
          document.querySelector('#fieldTravel')?.click();
        });
        await page.waitForTimeout(240);
        continue;
      }
      if ((s.area !== last || restored) && s.area >= 0 && s.mode === 'play') {
        restored = false;
        const saved = await page.evaluate(() => ({
          meta: JSON.parse(JSON.stringify(__BF3.meta)),
          rng: __routeSeed(),
        }));
        if (saved.meta.run?.checkpoint)
          await writeFile(
            join(out, id + '.checkpoint.json'),
            JSON.stringify({ id, seed, area: s.area, index: log.rows.length, ...saved }),
          );
      }
      repeat = last === s.area ? repeat + 1 : 0;
      last = s.area;
      if (['dying', 'dead'].includes(s.mode) || repeat >= 5) {
        const n = 1 + (retry.get(s.area) || 0);
        retry.set(s.area, n);
        log.rows.push({ ...s, retry: n, reason: ['dying', 'dead'].includes(s.mode) ? 'death' : 'stall' });
        if (
          n <= Number(opt('retries') || 4) &&
          (await page.evaluate(() => __BF3.restartCampaignCheckpoint()))
        ) {
          repeat = 0;
          restored = true;
          await page.waitForTimeout(250);
          continue;
        }
        throw Error('Retry limit ' + s.area + ' ' + s.mode);
      }
      if (s.area < 0 || !['play', 'upgrade', 'npc'].includes(s.mode))
        throw Error('Unexpected ' + s.mode + ' ' + s.area);
      if (s.mode === 'play' && s.level > 1) {
        await page.keyboard.press('c');
        await page.waitForTimeout(30);
      }
      await page.evaluate(() => {
        window.trace = [];
        for (const k in metrics) metrics[k] = k === 'low' ? 1 : 0;
      });
      await page.evaluate((n) => (window.__routeRetry = n), retry.get(s.area) || 0);
      const result = await page.evaluate(traverse);
      const info = await page.evaluate(() => ({ trace, metrics }));
      log.rows.push({ ...s, ...info, result });
      console.log(
        id,
        s.area,
        s.level,
        s.grade,
        info.metrics.ticks,
        JSON.stringify(result.slice(0, 2)).slice(0, 175),
      );
      await save();
      await page.waitForTimeout(230);
    }
    if (!log.finish) throw Error('Step budget');
    const visited = new Set(log.rows.filter((r) => r.result && r.area >= 0).map((r) => r.area));
    if (visited.size !== 24) throw Error('Incomplete room history');
  } catch (e) {
    log.error = e.message.slice(0, 450);
    log.screen = await page
      .evaluate(() => [
        document.body.innerText.slice(-260),
        BFPortalTravel.phase,
        BF_LOADING.active,
        __BF3.mode,
      ])
      .catch(() => null);
  }
  log.finished = new Date().toISOString();
  await save();
  console.log(id, log.error || 'CLEAR', log.finish?.level);
  return !log.error;
}
const opt = (k) => process.argv.find((a) => a.startsWith('--' + k + '='))?.slice(k.length + 3);
const out = resolve(opt('out') || join(import.meta.dirname, '../out/classes', Date.now().toString()));
await mkdir(out, { recursive: true });
const seed = Number(opt('seed') || 2433);
let failed = 0;
await browserSession(async (browser, url) => {
  let ids;
  await withPage(browser, { width: 860, height: 540 }, async (page) => {
    await prepare(page, url);
    const all = await page.evaluate(() => Object.keys(__BF3.CLASSES));
    ids = opt('only')?.split(',') || all;
    if (ids.some((id) => !all.includes(id))) throw Error('Invalid class');
  });
  const queue = ids.slice();
  await Promise.all(
    Array.from({ length: Math.min(4, Math.max(1, Number(opt('workers') || 2)), ids.length) }, async () => {
      while (queue.length) {
        const id = queue.shift();
        try {
          await withPage(browser, { width: 860, height: 540 }, async (p) => {
            await prepare(p, url);
            if (!(await run(p, id, seed, out))) failed++;
          });
        } catch (e) {
          failed++;
          console.log(id, e.message.slice(0, 240));
        }
      }
    }),
  );
});
if (failed) process.exitCode = 1;
