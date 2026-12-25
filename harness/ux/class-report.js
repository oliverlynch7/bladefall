import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { friction } from './friction.js';

// Merge campaigns continued from their saved checkpoint. The last supplied
// file for a class is its active route. Keep failed attempts separately.
const args = process.argv.slice(2),
  folders = args.filter((a) => !a.startsWith('--'));
if (!folders.length) throw Error('Supply one or more ux:classes output folders in run order');
const out = resolve(args.find((a) => a.startsWith('--out='))?.slice(6) || folders.at(-1));
const classes = new Map(),
  history = [];
for (const folder of folders) {
  for (const name of await readdir(folder)) {
    if (!/^[a-z]+\.json$/.test(name)) continue;
    const d = JSON.parse(await readFile(join(folder, name), 'utf8'));
    if (!d.id || !d.rows) continue;
    const steps = d.rows.filter((r) => r.metrics),
      last = steps.at(-1);
    const rooms = new Map();
    for (const r of steps) {
      const c = rooms.get(r.area) || {
        area: r.area,
        room: r.room,
        gear: r.grade,
        level: r.level,
        rank: r.rank,
        weapon: r.weapon,
        seconds: 0,
        combat: 0,
        skills: 0,
        kills: 0,
        damageTaken: 0,
        deaths: 0,
        events: [],
      };
      const f = friction(r.trace);
      c.seconds += r.metrics.ticks / 60;
      c.combat += r.metrics.combat / 60;
      c.skills += r.metrics.skills;
      c.kills += r.metrics.kills;
      c.damageTaken += Math.round(r.metrics.healthLost);
      if (['dying', 'dead'].includes(r.result[0][0])) c.deaths++;
      if (r.area % 3 !== 2) c.events.push(...f.events);
      rooms.set(r.area, c);
    }
    const route = [...rooms.values()];
    const sum = (k) => Math.round(route.reduce((v, c) => v + c[k], 0));
    const cleared = d.finish?.done?.length === 8 && route.length === 24;
    const attempt = route.filter((c) => c.area >= (d.resumed ?? 0));
    const stats = {
      id: d.id,
      seed: d.seed,
      version: d.version,
      clear: !!cleared,
      started: d.started,
      resumed: d.resumed,
      attemptDeaths: attempt.reduce((n, r) => n + r.deaths, 0),
      areas: route.length,
      errors: d.error?.split('\n')[0],
      last: last?.room,
      level: d.finish?.level || last?.level,
      rank: d.finish?.rank || last?.rank,
      grade: last?.grade,
      seconds: sum('seconds'),
      combat: sum('combat'),
      deaths: sum('deaths'),
      kills: sum('kills'),
      stalls: d.rows.filter((r) => r.reason === 'stall').length,
      flags: route.reduce((n, r) => n + r.events.length, 0),
    };
    history.push(stats);
    classes.set(d.id, { ...stats, route });
  }
}
const players = Array.from(classes.values()).sort((a, b) => a.id.localeCompare(b.id));
const count = players.filter((r) => r.clear).length;
const esc = (s) =>
  String(s ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
function table(head, rows) {
  return (
    '<table><thead><tr>' +
    head.map((k) => '<th>' + esc(k) + '</th>').join('') +
    '</tr></thead><tbody>' +
    rows.map((row) => '<tr>' + row.map((v) => '<td>' + esc(v) + '</td>').join('') + '</tr>').join('') +
    '</tbody></table>'
  );
}
const html = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<title>Bladefall campaign study</title><style>
body{background:#101822;color:#f5eee1;font:16px/1.5 system-ui;margin:4% auto;padding:0 4%;max-width:1120px}
h1,h2,summary{font-family:Georgia,serif;color:#ebca87}p{color:#c4cfda;max-width:83ch}
div,details{overflow:auto}summary{padding:12px 0;font-size:21px;cursor:pointer}
table{border-collapse:collapse;width:100%;text-align:left}td,th{padding:7px;border-bottom:1px solid #364653;font-variant-numeric:tabular-nums}
th{color:#9adbc7}tr:hover{background:#222e3b}td:first-child,summary{text-transform:capitalize}</style>
<h1>Bladefall campaign study</h1><h2>${count} of ${players.length} classes cleared eight regions</h2>
<p>Each class starts with its own equipment. A scripted driver follows authored paths, chooses upgrades and plays at 60 simulation ticks per second. These are assisted runs on isolated saves. Rendering, manual discovery and matchmaking are outside this test.</p>
<p>Each row shows the last supplied route for that class, including its saved history. Time includes combat and retries on that route. The attempt log below also records earlier runs. The driver and game changed during testing, so these figures describe individual journeys and should not be used to rank classes.</p>
<div>${table(
  ['Class', 'Result', 'Rooms seen', 'Level', 'Rank', 'Gear tier', 'Deaths', 'Stalls', 'Minutes', 'Flags'],
  players.map((p) => [
    p.id,
    p.clear ? 'Cleared' : p.last || p.errors,
    p.areas,
    p.level,
    p.rank,
    p.grade,
    p.deaths,
    p.stalls,
    Math.round(p.seconds / 60),
    p.flags,
  ]),
)}</div>
<details><summary>Attempt log</summary><p>The death count here covers only the rooms played during each attempt. A continuation uses the checkpoint earned by that class. A dash indicates a fresh character.</p>${table(
  ['Class', 'Start (UTC)', 'From room', 'Deaths', 'Outcome'],
  history.map((h) => [
    h.id,
    h.started?.slice(11, 19),
    h.resumed == null ? '-' : h.resumed + 1,
    h.attemptDeaths,
    h.clear ? 'Campaign cleared' : (h.last || 'Setup') + ' / ' + (h.errors || 'Stopped'),
  ]),
)}</details>
<h2>Room details</h2><p>Flags identify prolonged movement without progress or a substantial loop toward the same target. They exclude tactical boss circling. Coordinates are X, Z and height.</p>
${players
  .map(
    (p) =>
      '<details><summary>' +
      esc(p.id) +
      '</summary><p>' +
      esc(p.errors) +
      '</p>' +
      table(
        ['Room', 'Level', 'Weapon', 'Tier', 'Seconds', 'Combat s', 'Kills', 'HP lost', 'Deaths'],
        p.route.map((r) => [
          r.room,
          r.level,
          r.weapon,
          r.gear,
          Math.round(r.seconds),
          Math.round(r.combat),
          r.kills,
          r.damageTaken,
          r.deaths,
        ]),
      ) +
      (p.flags
        ? table(
            ['Room', 'Signal', 'Seconds', 'Position', 'Target'],
            p.route.flatMap((r) =>
              r.events.map((e) => [r.room, e.kind, e.seconds, e.position.join(', '), e.target]),
            ),
          )
        : '') +
      '</details>',
  )
  .join('')}</html>`;
await mkdir(out, { recursive: true });
await writeFile(join(out, 'campaign-study.json'), JSON.stringify({ count, players, history }, null, 2));
await writeFile(join(out, 'campaign-study.html'), html);
console.log(count, 'clears in', players.length, 'classes. Review', join(out, 'campaign-study.html'));
