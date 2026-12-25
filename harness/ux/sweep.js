import { mkdir, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { browserSession, withPage, waitWorld } from './browser.js';
import { setup } from './journeys.js';
import { enter, sceneList } from './scenes.js';
import { installMotion } from './motion.js';
import { failed, writeReport } from './motion-report.js';

// Runs synchronously inside one frame. Simulation time, enemy AI and particle
// ages stay fixed while the real renderer is driven through a short camera path.
// The next room is entered from the normal, unmodified spawn.
function inspect({ cam, anchor }) {
  const b = __BF3,
    g = b.G,
    p = g.p;
  const special = window.expeditionProbe;
  const restore = special?.cam.clone();
  const gl = special ? special.renderer.getContext() : __BF_GL;
  const canvas = gl.canvas,
    read = document.createElement('canvas');
  read.width = 320;
  read.height = 180;
  const ctx = read.getContext('2d', { willReadFrequently: true });
  const old = {
    camera: g.cam,
    yaw: g.camYaw,
    pitch: g.camPitch,
    boom: g._cameraBoom,
    mode: b.meta.camMode,
    pos: [p.x, p.y, p.z, p.yaw],
  };
  const row = { cam, room: anchor.name, at: [anchor.x, anchor.y, anchor.z] };
  const frames = [],
    perView = [],
    angle = anchor.yaw;
  const strip = document.createElement('canvas');
  strip.width = 1600;
  strip.height = 180;
  const film = strip.getContext('2d');
  let shot;
  try {
    window.BFAerth?.stop();
    b.meta.camMode = cam;
    g.camPitch = 0.15;
    g._cameraBoom = null;
    for (const [step, offset] of [-48, -24, -1, -0.5, 0, 0.5, 1, 24, 48].entries()) {
      // Start the fine pass on its own boom. Otherwise easing from the
      // previous 24-unit jump can swamp a half-unit precision probe.
      if (step === 2) g._cameraBoom = null;
      const x = anchor.x + offset * Math.cos(angle),
        z = anchor.z - offset * Math.sin(angle);
      let state;
      if (special) {
        const { renderer, scene, cam: camera } = special;
        camera.position.set(x, anchor.y + anchor.rise, z + anchor.back);
        camera.lookAt(anchor.x, anchor.y, anchor.z);
        renderer.render(scene, camera);
        state = {
          view: camera.matrixWorldInverse.elements,
          projection: camera.projectionMatrix.elements,
          depth: gl.getParameter(gl.DEPTH_BITS),
        };
      } else {
        p.x = x;
        p.z = z;
        p.y = anchor.y;
        p.yaw = g.camYaw = angle + offset * 0.004;
        g.cam = { x, y: p.y, z };
        b.renderFrame();
        state = b.renderState();
      }
      const v = state.view,
        proj = state.projection;
      const eye = [0, 1, 2].map((i) => -(v[4 * i] * v[12] + v[4 * i + 1] * v[13] + v[4 * i + 2] * v[14]));
      if (![...v, ...proj, ...eye].every(Number.isFinite)) throw Error('Invalid camera matrix');
      perView.push(eye);
      if (step < 2 || step > 6) continue;
      ctx.drawImage(canvas, 0, 0, 320, 180);
      const raw = ctx.getImageData(0, 0, 320, 180).data,
        lum = new Uint8Array(320 * 180);
      for (let j = 0; j < lum.length; j++) lum[j] = (raw[j * 4] + 2 * raw[j * 4 + 1] + raw[j * 4 + 2]) >> 2;
      film.drawImage(read, frames.length * 320, 0);
      frames.push(lum);
      if (step === 4) {
        row.depth = [state.depth, state.bloom];
        row.near = +(proj[14] / (proj[10] - 1)).toFixed(2);
        row.range = Math.max(...lum) - Math.min(...lum);
        shot = read.toDataURL('image/jpeg', 0.8);
      }
    }
    const dist = (a, c) => Math.hypot(...a.map((v, i) => v - c[i]));
    row.travel = +perView
      .slice(1)
      .reduce((sum, a, i) => sum + dist(a, perView[i]), 0)
      .toFixed(2);
    row.micro = +Math.max(...perView.slice(3, 7).map((x, i) => dist(x, perView[i + 2]))).toFixed(2);
    row.motion = __bfMeasureMotion(frames, 320, 2);
    row.frames = perView.length;

    row.gl = gl.getError();
    if (gl.isContextLost() || window.__BF_GRAPHICS_LOST) throw Error('Graphics context lost');
    const review = row.motion.repeated >= 4 || row.motion.pct >= 0.05;
    return { row, shot, sequence: review ? strip.toDataURL('image/png') : null };
  } finally {
    if (special) special.cam.copy(restore);
    [p.x, p.y, p.z, p.yaw] = old.pos;
    g.cam = old.camera;
    g.camPitch = old.pitch;
    g.camYaw = old.yaw;
    g._cameraBoom = old.boom;
    b.meta.camMode = old.mode;
  }
}

function anchors() {
  const b = __BF3,
    g = b.G,
    p = g.p;
  const result = [];
  const add = (a, name, angle) => {
    const { x, z } = a,
      y = a.y ?? a.hFloor ?? 0;
    if (![x, y, z].every(Number.isFinite)) return;
    result.push({ name: a.name || name, x, y, z, yaw: angle ?? Math.PI });
  };
  add(p, 'Entry', g.camYaw ?? p.yaw);
  const rooms = g.rooms421?.places?.length ? g.rooms421.places : g.rooms || [];
  for (const [i, r] of rooms.entries()) {
    const next = rooms[i + 1] || rooms[i - 1];
    add(r, 'Room ' + (i + 1), next ? Math.atan2(next.x - r.x, next.z - r.z) : undefined);
  }
  if (g.bonusActive) for (const [i, r] of (g.bonusPath || []).entries()) add(r, 'Jump ' + (i + 1));
  if (g.escape?.plan?.rooms) for (const [id, r] of Object.entries(g.escape.plan.rooms)) add(r, id);
  if (g.hub)
    for (const n of g.hubNpcs || []) {
      const d = Math.max(1, Math.hypot(n.x, n.z)),
        offset = Math.min(54, d * 0.42) / d;
      add({ ...n, x: n.x * (1 - offset), z: n.z * (1 - offset) }, n.name || n.id, Math.atan2(-n.x, -n.z));
    }
  if (result.length <= 2) {
    for (const s of (g.segments || []).filter((x) => x.w > 130 && x.d > 130).slice(0, 6)) add(s, 'Floor');
    if (g.boss) add(g.boss, 'Boss position', Math.atan2(p.x - g.boss.x, p.z - g.boss.z));
  }
  return result;
}

async function extra(page, room) {
  await page.evaluate((r) => {
    const b = __BF3;
    b.openHub();
    if (r.id === 'rift') b.enterWaystation(true);
    if (r.id === 'sparring') b.G.hubNpcs.find((n) => n.id === 'sparring').open();
    if (r.id === 'sprint') b.startHubSprint({ seed: 4231 });
    if (r.map) {
      b.ARENA_LOADOUT.map = r.map;
      b.enterArena();
    }
    if (r.id.startsWith('rush-')) b.startBossRush('normal', { idx: r.idx, runSeed: 4127 });
    if (r.id.startsWith('descent-')) b.startEndless({ floor: r.floor, runSeed: 4127 });
    if (r.id.startsWith('prison-')) {
      b.startDelve('mage');
      if (r.floor > 1) b.loadDelveFloor(r.floor);
    }
  }, room);
  await waitWorld(page);
  await page.waitForTimeout(360);
  if (await page.locator('#aerthSkip:visible').count()) await page.locator('#aerthSkip').click();
  const ok = await page.evaluate(({ id, map, floor }) => {
    if (map) return __BF3.G.arenaMap === map;
    const g = __BF3.G;
    if (id.startsWith('rush-')) return g.bossRush;
    if (id.startsWith('descent-')) return g.endless;
    if (id.startsWith('prison-')) return !!g.escape && g.floor === floor;
    return { hub: g.hub, rift: g.riftHall, sparring: g.sparringRoom, sprint: g.bonusActive, arena: g.arena }[
      id
    ];
  }, room);
  if (!ok) throw Error('Wrong scene for ' + room.id);
}

// These two modes own an independent Three context and camera.
async function expedition(page, room) {
  await page.evaluate(async (type) => {
    const noop = () => {};
    await window.__deepRoom({
      type,
      meta: __BF3.meta,
      record: {},
      returnTo: noop,
      valid: () => true,
      reward: noop,
      close: noop,
      chime: noop,
      onReady: (probe) => {
        window.expeditionProbe = probe;
      },
    });
    if (!window.expeditionProbe) throw Error('Expedition scene missing');
  }, room.id);
  if (room.id === 'crown') {
    await page.locator('#deepRoom .launch').click({ timeout: 25000 });
    await page.locator('#deepRoom .roster').waitFor({ timeout: 25000 });
  }
  await page.waitForTimeout(400);
  const scene = await page.evaluate(() => ({ stats: window.expeditionProbe.surfaces[0] }));
  const targets =
    room.id === 'reef'
      ? [
          ['Descent', 0, 396, 860],
          ['Bell', -784, 168, -149],
          ['Grotto', 789, 131, -279],
          ['Temple', 0, 127, -954],
        ]
      : [
          ['Centre', 0, 12, 0],
          ['North', 0, 40, -570],
          ['West', -530, 40, 0],
          ['East', 530, 40, 0],
          ['South', 0, 40, 525],
        ];
  const stops = targets.map(([name, x, y, z]) => ({
    name,
    x,
    y,
    z,
    yaw: 0,
    rise: room.id === 'reef' ? 82 : 600,
    back: room.id === 'reef' ? 290 : 502,
  }));
  return { scene, stops };
}

const args = process.argv.slice(2);
const opt = (k) => args.find((a) => a.startsWith('--' + k + '='))?.slice(k.length + 3);
const out = resolve(
  opt('out') || join(import.meta.dirname, '../out/movement', new Date().toISOString().replace(/[:.]/g, '-')),
);
const only = opt('only')?.split(',');
const data = { started: new Date().toISOString(), scenes: [] };
async function save() {
  await writeFile(join(out, 'results.json'), JSON.stringify(data, null, 2));
}
await mkdir(join(out, 'images'), { recursive: true });
await browserSession(async (browser, url) =>
  withPage(browser, { width: 960, height: 540 }, async (page) => {
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (e) => {
      if (e.type() === 'error' && /webgl|three\.js|shader error/i.test(e.text()))
        errors.push(e.text().slice(0, 400));
    });
    await installMotion(page);
    await setup(page, url);
    data.version = await page.evaluate(() => __BF3.snap().version);
    data.browser = browser.version();
    const main = await sceneList(page);
    const extras = [
      { id: 'hub', name: 'Waystation' },
      { id: 'rift', name: 'Rift Hall' },
      { id: 'sparring', name: 'Sparring Room' },
      { id: 'sprint', name: 'Treasure Sprint' },
      ...[1, 2, 3].map((floor) => ({ id: 'prison-' + floor, name: 'Prison ' + floor, floor })),
      ...[1, 2, 3, 4, 5, 7, 9, 11, 13, 15, 17].map((floor) => ({
        id: 'descent-' + floor,
        name: 'Descent ' + floor,
        floor,
      })),
      ...Array.from({ length: await page.evaluate(() => __BF3.BOSS_RUSH_SEQ.length) }, (_, idx) => ({
        id: 'rush-' + idx,
        name: 'Gauntlet ' + (idx + 1),
        idx,
      })),
      ...['flat', 'parkour', 'lava'].map((map) => ({ id: 'arena-' + map, name: 'Arena ' + map, map })),
    ].map((r) => ({ ...r, kind: 'additional' }));
    const separate = [
      { id: 'reef', name: 'The Sunken Fleet', kind: 'expedition' },
      { id: 'crown', name: 'Crownfall', kind: 'expedition' },
    ];
    const plan = [extras[0], ...main, ...extras.slice(1), ...separate].filter(
      (r) => !only || only.includes(r.id),
    );
    if (!plan.length || only?.some((id) => !plan.find((r) => id === r.id)))
      throw Error('Unknown scene in ' + only);
    data.expected = plan.map((r) => r.id);
    for (const room of plan) {
      const result = { ...room, rows: [] };
      data.scenes.push(result);
      try {
        let scene, stops;
        const standalone = room.kind === 'expedition';
        if (standalone) {
          await setup(page, url);
          ({ scene, stops } = await expedition(page, room));
        } else {
          if (room.kind === 'additional') {
            if (
              room.map ||
              room.id === 'rift' ||
              room.id === 'prison-1' ||
              room.id === 'descent-1' ||
              room.id === 'rush-0'
            )
              await setup(page, url);
            await extra(page, room);
          } else await enter(page, room);
          await page.waitForFunction(() => window.__world3d?.().ready || window.__world3d?.().err, null, {
            timeout: 13000,
          });
          await page.evaluate(() => {
            __BF3.G.p.invuln = 9999;
            __BF3.meta.autoAttack = false;
          });
          scene = await page.evaluate(() => {
            const w = __world3d();
            return { err: w.err, stats: w.surfaces, built: w.built?.slice(0, 66) };
          });
          stops = await page.evaluate(anchors);
        }
        if (scene.err || !scene.stats) throw Error(scene.err || 'Missing world surfaces');
        Object.assign(result, scene);
        const modes = standalone ? ['dedicated'] : ['far', 'shoulder', 'fps'];
        result.stops = stops.length;
        for (const [i, anchor] of stops.entries()) {
          for (const cam of modes) {
            const { row, shot, sequence } = await page.evaluate(inspect, { cam, anchor });
            result.rows.push(row);
            if (sequence) {
              row.sequence = 'images/' + room.id + '-' + i + '-' + cam + '-motion.png';
              await writeFile(join(out, row.sequence), Buffer.from(sequence.split(',')[1], 'base64'));
            }
            if (i === 0 || sequence || row.range < 15 || row.travel < 0.1 || row.gl) {
              row.file = 'images/' + room.id + '-' + i + '-' + cam + '.jpg';
              await writeFile(join(out, row.file), Buffer.from(shot.split(',')[1], 'base64'));
            }
          }
        }
        if (standalone) {
          await page.locator('#deepRoom .leave').click();
          await page.locator('#deepRoom').waitFor({ state: 'detached' });
          await page.evaluate(() => {
            delete window.expeditionProbe;
          });
        }
        if (await page.evaluate(() => __BF3.mode !== 'play' || !!window.__BF_GRAPHICS_LOST))
          throw Error('Camera run left play');
        if (!result.rows.length) throw Error('No motion samples');
        if (result.rows.length !== result.stops * modes.length) throw Error('Missing camera');
      } catch (e) {
        result.error = e.message.slice(0, 340);
      }
      if (errors.length) result.errors = errors.splice(0, 6);
      console.log(
        room.id,
        result.rows.length,
        result.stats?.faces,
        result.stats?.unresolved,
        result.error || '',
        result.errors || '',
      );
      await save();
      if (result.error && room !== plan.at(-1)) await setup(page, url);
    }
  }),
);
data.finished = new Date().toISOString();
await save();
await writeReport(out, data);
console.log(out);
if (data.scenes.length !== data.expected.length || data.scenes.some(failed)) process.exitCode = 1;
