import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { watch } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, resolve } from 'node:path';
import { browserSession, withPage } from './browser.js';
import { fresh, shopping, companion, sight } from './journeys.js';
import { rooms, combat, arrival } from './scenes.js';
import { focus } from './focus.js';
import { campaign } from './campaign.js';
import { save, review } from './report.js';

const args = process.argv.slice(2),
  full = args.includes('--full'),
  filters = args
    .find((x) => x.startsWith('--only='))
    ?.slice(7)
    .split(',');
const root = resolve(import.meta.dirname, '../..'),
  folder = resolve(args.find((x) => x.startsWith('--out='))?.slice(6) || join(root, 'harness/out/ux'));
const version = (await readFile(join(root, 'public/3d/index.html'), 'utf8')).match(
  /const VERSION3D='([^']+)'/,
)[1];
const sceneFilter = args.find((a) => a.startsWith('--scene='))?.slice(8);
const commands = [
  'rules',
  'creator',
  'fresh',
  'journal',
  'shop',
  'dialogue',
  'sight',
  'rooms',
  'arrival',
  'combat',
  'corridors',
  'campaign',
];
if (filters?.some((s) => !commands.includes(s))) throw Error('Choose from ' + commands.join(', '));
function selected(id) {
  return filters ? filters.includes(id) : full || !['corridors', 'campaign'].includes(id);
}
const rules = [
  'control-windows',
  'field-flow',
  'iron-halls',
  'great-furnace',
  'campaign-farming',
  'friction.mjs',
  'keep-journey',
  'floor-surfaces',
  'scenery-surfaces.mjs',
  'render-stability.mjs',
  'camera-controls',
  'creator-camera',
  'menu-close',
  'menu-experience',
  'menu-shortcuts',
  'menu-routing',
  'onboarding-controls',
  'onboarding-narration',
  'first-steps',
  'first-arrival',
  'journey-followthrough',
  'campaign-replay',
  'minimap-heading',
  'projectile-aim',
  'overhead-camera',
  'overhead-controls',
  'bag-browser',
  'bag-equip',
  'first-shop-upgrade',
  'save-safety',
  'campaign-interaction',
  'boss-opening-readability',
  'trial-mentor-map',
  'rift-portal-icons',
  'expeditions',
];
function tests(data) {
  data.rules = [];
  for (const name of rules) {
    try {
      execFileSync(process.execPath, ['scripts/test-' + name + (name.endsWith('.mjs') ? '' : '.cjs')], {
        cwd: root,
        stdio: 'pipe',
        timeout: 40000,
      });
      data.rules.push({ name, ok: true });
    } catch (e) {
      data.rules.push({ name, ok: false, error: String(e.stderr || e.message).slice(0, 320) });
    }
  }
  const failures = data.rules.filter((t) => !t.ok);
  if (failures.length) throw Error(failures.map((t) => t.name + ' · ' + t.error).join('\n'));
  return rules.length + ' focused checks across input, HUD, shops, combat, saves and navigation.';
}
// Only trusted repository Playwright CLI scripts are adapted here. Issue
// exports use the separate data-only reader in report.js.
async function existing(page, url, name) {
  const code = await readFile(join(root, 'scripts/qa-' + name + '.cjs'), 'utf8');
  const script = await import(
    'data:text/javascript;base64,' + Buffer.from('export default ' + code).toString('base64')
  );
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  return script.default(page);
}
async function layout(page, name) {
  return page.evaluate((name) => {
    const out = { name, viewport: [innerWidth, innerHeight], blocked: [], overflow: [], unnamed: [] };
    const layer =
      ['dialog[open]', '#hubDialogue', '#hubTour', '#overlay:not(.hide)', '#ovcard']
        .map((q) => document.querySelector(q))
        .find((node) => node?.getClientRects().length) || document;
    for (const b of layer.querySelectorAll('button:not(:disabled),select,[role=button]')) {
      const rect = b.getBoundingClientRect(),
        x = rect.x + rect.width / 2,
        y = rect.y + rect.height / 2;
      if (
        !rect.width ||
        !rect.height ||
        x < 0 ||
        y < 0 ||
        x >= innerWidth ||
        y >= innerHeight ||
        !b.checkVisibility({ opacityProperty: true, visibilityProperty: true })
      )
        continue;

      let hidden = false;
      for (let p = b.parentElement; p; p = p.parentElement) {
        const r = p.getBoundingClientRect(),
          s = getComputedStyle(p);
        if (
          (s.pointerEvents === 'none' && getComputedStyle(b).pointerEvents === 'none') ||
          (s.overflowY !== 'visible' && (y < r.top || y >= r.bottom)) ||
          (s.overflowX !== 'visible' && (x < r.left || x >= r.right))
        ) {
          hidden = true;
          break;
        }
      }
      if (hidden) continue;
      const label = (
        b.getAttribute('aria-label') ||
        b.innerText ||
        b.title ||
        b.querySelector('img[alt]')?.alt ||
        ''
      )
        .trim()
        .slice(0, 55);
      if (!label && !b.hasAttribute('aria-labelledby') && !b.labels?.length)
        out.unnamed.push(b.id || b.tagName);
      if (!b.contains(document.elementFromPoint(x, y))) out.blocked.push(label || b.id);
      if (b.scrollWidth > b.clientWidth + 3 && getComputedStyle(b).overflowX === 'hidden')
        out.overflow.push(label || b.id);
    }
    return out;
  }, name);
}
async function run() {
  const started = new Date().toISOString();
  const out = join(folder, started.replace(/[:.]/g, '-'));
  await mkdir(join(out, 'images'), { recursive: true });
  const data = {
    started,
    version,
    scope: (full ? 'Full' : 'Quick') + ' sweep · ' + commands.filter(selected).join(' / '),
    tests: [],
    shots: [],
    ui: [],
    rooms: [],
    combat: [],
    campaign: [],
  };
  async function capture(page, name) {
    const file = 'images/' + name + '.jpg';
    if (!name.startsWith('combat-')) await page.waitForTimeout(180);
    await page.screenshot({ path: join(out, file), quality: 82, timeout: 10000 });
    data.shots.push({ name, file });
    if (!name.startsWith('combat-') && !/-(far|shoulder|fps)$/.test(name))
      data.ui.push(await layout(page, name));
  }
  async function check(id, name, fn) {
    if (!selected(id)) return;
    console.log(name);
    const row = { name, id };
    data.tests.push(row);
    try {
      row.summary = await fn();
      console.log(row.summary);
    } catch (e) {
      row.error = e.message.slice(0, 560);
      console.error(row.error);
    }
    await save(out, data);
  }
  await check('rules', 'Regression suites', () => tests(data));
  await browserSession(async (browser, url) => {
    const play = (id, name, fn) =>
      check(id, name, () =>
        withPage(browser, { width: 1280, height: 720 }, async (page) => {
          const errors = [];
          page.on('pageerror', (e) => errors.push(e.message));
          page.on('console', (m) => {
            if (/Shader Error|CONTEXT_LOST_WEBGL/.test(m.text())) errors.push(m.text().slice(0, 150));
          });
          try {
            const summary = await fn(page);
            if (errors.length) throw Error([...new Set(errors)].join('\n'));
            return summary;
          } catch (e) {
            await capture(page, id + '-error').catch(() => {});
            throw e;
          }
        }),
      );
    await check('creator', 'Keyboard navigation', async () => {
      const res = (data.focus = await focus(browser, url, capture));
      if (res.errors.length) throw Error(res.errors.join('\n'));
      return (
        res.runs.reduce((total, r) => total + r.checks.length, 0) +
        ' options checked across two sizes · ' +
        res.losses.length +
        ' problems'
      );
    });
    await play('fresh', 'Fresh character and Waystation', async (page) => {
      data.fresh = await fresh(page, url, capture);
      if (!data.fresh.trace.length) throw Error('Scout could not acquire a visible map marker');
      return (
        'Real menu input through creation, intro, movement during training, Skip Training, Waystation, settings, gear and bag. ' +
        data.fresh.trace.length +
        ' steps steered by visible minimap colors.'
      );
    });
    await play('journal', 'F8 and local history', async (page) => {
      const r = (data.journal = await companion(page, url, capture, async (sample) => {
        const file = join(out, 'sample.json');
        await writeFile(file, JSON.stringify(sample));
        await review(file, join(out, 'sample'));
      }));
      return (
        'Isolated save · ' +
        r.samples +
        ' samples · ' +
        r.frames +
        ' world shots · note, export, reload and deletion verified.'
      );
    });
    await play('shop', 'Quartermaster purchase', async (page) => {
      const r = (data.shopping = await shopping(page, url, capture));
      return (
        'Seeded visit · compared and purchased ' +
        r.after +
        ' for ' +
        (r.before.gold - r.bought.gold) +
        'g and equipped it from the bag.'
      );
    });
    await play('dialogue', 'NPC camera', async (page) => {
      const r = (data.dialogue = await existing(page, url, 'dialogue-orbit'));
      return r.checks + ' mouse and keyboard checks in two conversations with assisted entry.';
    });
    await play('sight', 'Mouse look and healing icon', async (page) => {
      const r = (data.sight = await sight(page, url, capture));
      return r.headings + ' map rotations and real mouse movement in both close cameras.';
    });
    for (const [id, name, fn] of [
      ['rooms', 'Area inspection', rooms],
      ['combat', 'Basic attack and dodge', combat],
    ]) {
      await play(id, name, async (page) => {
        const count = await fn(
          page,
          url,
          (r) => data[id].push(r),
          capture,
          full || !!sceneFilter,
          (r) => !sceneFilter || r.id === sceneFilter,
        );
        if (!count) throw Error('No matching fixtures for ' + sceneFilter);
        return count + ' assisted fixtures · ' + data[id].filter((x) => !x.error).length + ' completed.';
      });
    }
    await play('arrival', 'First visit to Castle Gates', async (page) => {
      const result = (data.arrival = await arrival(page, url, capture));
      return 'Story and directions both visible in sequence · ' + result.samples + ' frames inspected.';
    });
    await play('corridors', 'Trial wall clearance', async (page) => {
      const r = (data.corridors = await existing(page, url, 'overhead-hallways'));
      return (
        r.samples +
        ' assisted corridor placements across ' +
        r.trials +
        ' trials · ' +
        r.modeChecks +
        ' camera checks.'
      );
    });
    await play('campaign', 'Campaign progression', async (page) => {
      await campaign(page, url, async (r) => {
        data.campaign.push(r);
        await writeFile(join(out, 'progress.json'), JSON.stringify(data.campaign));
      });
      return 'Eight regions completed with an assisted Mage using game state, authored routes, simulated ticks and checkpoint retries.';
    });
  });
  await save(out, data);
  console.log(join(out, 'index.html'));
  process.exitCode = data.findings.some((f) => f.priority === '1') ? 1 : 0;
}
if (args.includes('--review')) {
  const out = join(folder, 'flag-' + Date.now());
  await review(args[args.indexOf('--review') + 1], out);
  console.log(join(out, 'index.html'));
} else if (args.includes('--watch')) {
  let running = false,
    pending = false,
    timer;
  const next = async () => {
    if (running) {
      pending = true;
      return;
    }
    running = true;
    try {
      await run();
    } catch (e) {
      console.error(e.message);
    } finally {
      running = false;
      if (pending) {
        pending = false;
        void next();
      }
    }
  };
  watch(join(root, 'public/3d'), { recursive: true }, (_, path) => {
    if (!/\.(js|html|css|json)$/.test(path || '')) return;
    clearTimeout(timer);
    timer = setTimeout(next, 3500);
  });
  await next();
} else await run();
