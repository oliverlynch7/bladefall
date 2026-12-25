import { friction } from './friction.js';
import { writeFile, mkdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
const esc = (s) =>
  String(s ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
const list = (items, fn) => items.map(fn).join('');
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

export function pathStats(trace) {
  let length = 0,
    returns = 0,
    still = 0,
    streak = 0,
    prev = null;
  const tiles = new Map();
  for (const [i, p] of trace.entries()) {
    if (i) {
      const step = dist(p, trace[i - 1]);
      length += step;
      streak = step < 4 ? streak + 1 : 0;
      still = Math.max(still, streak);
    }
    const key = Math.floor(p[0] / 120) + ',' + Math.floor(p[1] / 120);
    if (key !== prev && tiles.has(key) && i - tiles.get(key) > 6) returns++;
    tiles.set(key, i);
    prev = key;
  }
  return { distance: Math.round(length), revisits: returns, longestStill: still, tiles: tiles.size };
}

function chapterName(data, n) {
  const room = data.rooms.find(
    (r) => (r.kind === 'campaign' || r.kind === 'boss') && r.zone * 3 + (r.area === -1 ? 2 : r.area) === n,
  );
  return room?.name || 'Campaign area ' + (n + 1);
}

export function findings(data) {
  const issues = [];
  const add = (priority, area, detail) => issues.push({ priority, area, detail });
  for (const c of data.tests) if (c.error) add('1', c.name, c.error);
  for (const x of data.focus?.losses || [])
    add(
      '1',
      'Creator · ' + x.option,
      'Selection ' + x.selected + ' · Next Tab reached ' + x.nextTab + ' · ' + x.extra + ' extra presses',
    );
  if (data.fresh?.repeatedSkip) add('2', 'Waystation tour', 'Skip needed a second click on arrival.');
  for (const s of data.rooms) {
    if (s.error) {
      add('1', s.name, s.error);
      continue;
    }
    for (const v of s.views) {
      if (v.mode !== 'play' || v.scripted) {
        add('3', s.name, 'Scripted camera during ' + v.cam + ' sample. Recheck in play.');
        continue;
      }
      if (v.contrast < 12) add('2', s.name, 'Low image contrast in ' + v.cam + '. Check the scene capture.');
      if (v.offscreen > 3)
        add('2', s.name, 'Hero projected outside ' + v.cam + ' view in ' + v.offscreen + ' of 9 samples.');
      if (v.pitchStep > 12 || v.distanceStep > 80)
        add(
          '2',
          s.name,
          v.cam + ' camera moved ' + v.pitchStep + '° and ' + v.distanceStep + ' units in a frame.',
        );
      if (v.flickerPct >= 1)
        add(
          '3',
          s.name,
          v.cam +
            ' had ' +
            v.flickerPct +
            '% brightness reversals after motion compensation. Review animation and surface overlap.',
        );
    }
    const motion = s.walk?.camera;
    if (motion && (motion.angleStep > 12 || motion.distanceStep > 80))
      add(
        '2',
        s.name,
        'Camera step during movement · ' +
          motion.angleStep +
          '° and ' +
          motion.distanceStep +
          ' units. Check the ' +
          motion.frameMs +
          ' ms peak interval.',
      );
    const route = s.walk?.trace || [];
    if (route.length >= 5 && pathStats(route).distance < 30)
      add('2', s.name, 'Little movement toward the visible map marker across ' + route.length + ' inputs.');
  }
  for (const a of data.combat) {
    if (a.error || a.invalidPose) add('1', a.id, a.error || 'Non-finite weapon transform');
    else if (!a.hit) add('2', a.id, 'Basic attack registered without a confirmed hit on the test target.');
    else if (Math.max(a.dodge, a.response) > 150)
      add(
        '3',
        a.id,
        'Input response exceeded 150 ms on this machine. Repeat without other browser workloads.',
      );
  }
  for (const r of data.campaign) {
    if (r.retry)
      add(
        '2',
        chapterName(data, r.n),
        (r.stalled ? 'Stalled route retry ' : 'Checkpoint retry ') +
          r.retry +
          ' during the assisted run. Review the previous route and equipment.',
      );
    if (r.trace && r.n % 3 !== 2) {
      for (const e of friction(r.trace).events.slice(0, 4))
        add(
          e.kind === 'blocked' ? '2' : '3',
          chapterName(data, r.n),
          (e.kind === 'blocked'
            ? 'Movement held with little progress'
            : 'Revisited the same spot after ' + e.distance + ' units') +
            ' for ' +
            e.seconds +
            's near ' +
            e.position.join(', ') +
            (e.target ? ' heading to ' + e.target : '') +
            '.',
        );
    }
  }
  for (const s of data.ui || [])
    if (s.blocked.length || s.overflow.length || s.unnamed.length)
      add(
        '3',
        s.name,
        [
          s.blocked.length && 'Covered controls · ' + s.blocked.slice(0, 5).join(', '),
          s.overflow.length && 'Clipped labels · ' + s.overflow.slice(0, 5).join(', '),
          s.unnamed.length && s.unnamed.length + ' buttons without an accessible label',
        ]
          .filter(Boolean)
          .join(' / '),
      );
  return issues.sort((a, b) => a.priority.localeCompare(b.priority));
}
function heatmap(path) {
  if (!path?.length) return '';
  const xs = path.map((p) => p[0]),
    zs = path.map((p) => p[1]),
    x = Math.min(...xs),
    z = Math.min(...zs);
  const scale = Math.min(282 / Math.max(1, Math.max(...xs) - x), 154 / Math.max(1, Math.max(...zs) - z));
  const points = path.map((p) => [Math.round(14 + (p[0] - x) * scale), Math.round(12 + (p[1] - z) * scale)]);
  return (
    '<svg viewBox="0 0 312 180" role="img" aria-label="Movement path with dwell intensity">' +
    '<polyline stroke="#63caac" stroke-width="1.7" fill="none" points="' +
    points.join(' ') +
    '"/>' +
    list(points, (p) => '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="4" fill="#f5b74b" opacity=".12"/>') +
    list(
      [points[0], points.at(-1)],
      (p, i) => '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="4" fill="' + (i ? '#ff8471' : '#fff') + '"/>',
    ) +
    '</svg>'
  );
}
const style = `*{box-sizing:border-box}body{background:#081621;color:#d7e5e9;margin:0 auto;padding:40px 4vw 72px;max-width:1480px;font:15px/1.55 system-ui}h1,h2,h3,summary{font-family:Georgia,serif;font-weight:500;line-height:1.16;color:#f6dfae;margin:0 0 16px}h1{font-size:clamp(32px,5vw,68px)}h2,summary{font-size:26px;margin:28px 0 14px}h3{font-size:20px}small{color:#81cfba;letter-spacing:1.5px}p{color:#b4cad3}summary{cursor:pointer}section,article{background:#102532;border:1px solid #264553;padding:17px;border-radius:10px;overflow-wrap:anywhere}section{margin-top:14px}.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(269px,100%),1fr));gap:12px}.metric{color:#fcdfae;font:34px Georgia;display:block}a,b{color:#91e1c7}img,svg{width:100%;height:auto;border-radius:7px;background:#09151d}figure{margin:0}figcaption{font-size:13px;color:#bcd6de}.issue{display:grid;grid-template-columns:minmax(120px,26%) 1fr;gap:16px;padding:11px 0;border-top:1px solid #38505d;white-space:pre-wrap}.p1{color:#ff9e95}.p2{color:#f4ca83}.p3{color:#92c9df}table{border-collapse:collapse;width:100%;font-variant-numeric:tabular-nums}td,th{text-align:left;padding:8px;border-bottom:1px solid #264553}.scroll{overflow-x:auto}pre{white-space:pre-wrap}details{border-top:1px solid #315565;margin-top:24px}code{color:#ffd49d}`;
const html = (title, body) =>
  '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' +
  esc(title) +
  '</title><style>' +
  style +
  '</style><main>' +
  body +
  '</main></html>';
export async function save(out, data) {
  const flags = findings(data);
  data.findings = flags;
  await mkdir(out, { recursive: true });
  await writeFile(join(out, 'results.json'), JSON.stringify(data, null, 2));
  const paths = data.campaign.filter((x) => x.trace?.length);
  const metrics = [
    [data.tests.filter((t) => !t.error).length + ' / ' + data.tests.length, 'Checks completed'],
    [data.rooms.length, 'Scene entries'],
    [data.combat.length, 'Combat fixtures'],
    [flags.length, 'Review items'],
  ];
  const body =
    '<small>BLADEFALL &nbsp; / &nbsp; ' +
    esc(data.version) +
    ' &nbsp; / &nbsp; ' +
    esc(data.started) +
    '</small><h1>Playtest field notes</h1>' +
    '<p>' +
    esc(data.scope) +
    ' · <a href="results.json">Raw measurements</a></p>' +
    '<div class="cards">' +
    list(
      metrics,
      ([value, label]) => '<article><span class="metric">' + esc(value) + '</span>' + label + '</article>',
    ) +
    '</div>' +
    (data.notes?.length
      ? '<h2>Retest notes</h2><section>' + list(data.notes, (n) => '<p>' + esc(n) + '</p>') + '</section>'
      : '') +
    '<h2>Review queue</h2><p>1 · failed checks &nbsp; 2 · replay first &nbsp; 3 · inspect visually. Timing and image changes are leads. Confirm them in context before changing the game.</p>' +
    '<section>' +
    (list(
      flags,
      (f) =>
        '<div class="issue"><strong class="p' +
        f.priority +
        '">' +
        f.priority +
        ' &nbsp; ' +
        esc(f.area) +
        '</strong><span>' +
        esc(f.detail) +
        '</span></div>',
    ) || 'No flags from completed checks.') +
    '</section>' +
    '<h2>Coverage</h2><section>' +
    list(
      data.tests,
      (t) =>
        '<div class="issue"><b>' + esc(t.name) + '</b><span>' + esc(t.error || t.summary) + '</span></div>',
    ) +
    '</section>' +
    (data.rooms.length
      ? '<details><summary>Scene entries and camera samples</summary><p>Assisted area entry. Scout decisions use visible map colors. A missing marker or an immediate interaction ends the short walk.</p><div class="cards">' +
        list(
          data.rooms,
          (r) =>
            '<article><small>' +
            esc(r.kind.toUpperCase()) +
            '</small><h3>' +
            esc(r.name) +
            '</h3>' +
            shot(data, r.id + '-far') +
            '<p>' +
            esc(
              r.error ||
                r.views.length +
                  ' views · ' +
                  (r.walk?.trace.length || 0) +
                  ' steps · ' +
                  r.entry?.pads +
                  ' pads',
            ) +
            '</p>' +
            esc(r.entry?.objective) +
            '</article>',
        ) +
        '</div></details>'
      : '') +
    (paths.length
      ? '<details open><summary>Assisted Mage routes</summary><p>World positions every half second of simulation. White marks the start, coral the finish and amber the most visited points. Each map fits its own route. Stops include combat and puzzle work.</p><div class="cards">' +
        list(paths, (r) => {
          const p = pathStats(r.trace);
          return (
            '<article><small>AREA ' +
            (r.n + 1) +
            ' &nbsp; · &nbsp; LEVEL ' +
            r.level +
            '</small><h3>' +
            esc(chapterName(data, r.n)) +
            '</h3>' +
            heatmap(r.trace) +
            '<p>' +
            esc(r.weapon) +
            ' · grade ' +
            esc(r.grade ?? 0) +
            '</p>' +
            p.distance +
            ' units · ' +
            p.revisits +
            ' return visits</article>'
          );
        }) +
        '</div></details>'
      : '') +
    (data.combat.length
      ? '<details><summary>Attack and dodge response</summary><p>Observed browser milliseconds from key press to first sampled change against a stationary enemy. Renderer speed affects these figures. An empty cell means the signal was unavailable.</p><section class="scroll"><table><tr><th>Class</th><th>Attack</th><th>Dodge</th><th>Hit</th><th>Grip frames</th></tr>' +
        list(
          data.combat,
          (r) =>
            '<tr>' +
            list([r.id, r.response, r.dodge, r.hit, r.gripFrames], (x) => '<td>' + esc(x) + '</td>') +
            '</tr>',
        ) +
        '</table></section></details>'
      : '') +
    '<details><summary>Screenshot gallery</summary><div class="cards">' +
    list(
      data.shots,
      (s) => '<figure>' + shot(data, s.name) + '<figcaption>' + esc(s.name) + '</figcaption></figure>',
    ) +
    '</div></details>' +
    '<p>All runs use isolated, muted browsers. Fixtures, simulated travel, observations from visible input and player reports have different evidence. No multiplayer or audio quality conclusion follows from a solo run.</p>';
  await writeFile(join(out, 'index.html'), html('Bladefall playtest', body));
}
function shot(data, name) {
  const f = data.shots.find((x) => x.name === name)?.file;
  return f
    ? '<a href="' + esc(f) + '"><img loading="lazy" src="' + esc(f) + '" alt="' + esc(name) + '"></a>'
    : '';
}

// An exported report is data, never a script or a source of browser actions.
export async function review(file, out) {
  const f = JSON.parse(await readFile(file, 'utf8'));
  if (f.schema !== 'bladefall-playtest/1' || !Array.isArray(f.samples) || !f.samples.length)
    throw Error('Expected a Bladefall playtest export');
  const samples = f.samples.slice(-200),
    trace = samples
      .filter((s) => s.position?.every(Number.isFinite))
      .map((s) => [s.position[0], s.position[2]]);
  const rows = samples
    .map((s, i) => {
      const a = samples[i - 1];
      const eye =
        a?.eye && s.eye && a.view === s.view && a.mode === s.mode
          ? Math.round(Math.hypot(...s.eye.map((n, i) => n - a.eye[i])))
          : null;
      const actions = f.events
        .filter((e) => e.t > (a?.t ?? -15001) && e.t <= s.t)
        .map((e) => e.action + (e.down ? ' ↓' : ' ↑'))
        .join(' ');
      return (
        '<tr>' +
        list(
          [
            s.t,
            s.mode,
            s.view,
            s.position?.join(', '),
            s.hp,
            s.mana,
            eye,
            s.frameMs,
            actions,
            s.aimLocked == null ? '' : s.aimLocked ? 'Yes' : 'No',
            s.shots,
            s.foes?.map((e) => e.kind).join(', '),
          ],
          (v) => '<td>' + esc(v) + '</td>',
        ) +
        '</tr>'
      );
    })
    .join('');
  await mkdir(out, { recursive: true });
  await writeFile(
    join(out, 'index.html'),
    html(
      'Bladefall flag',
      '<small>LOCAL FLAG &nbsp; / &nbsp; ' +
        esc(f.date) +
        ' · ' +
        esc(f.version) +
        '</small><h1>' +
        esc(f.scene) +
        '</h1><section>' +
        esc(f.note || 'No note') +
        '<p>' +
        esc(f.objective) +
        '</p>' +
        esc(
          [
            f.heroClass,
            f.level && 'Level ' + f.level,
            f.weapon?.name || f.weapon?.art,
            f.mode,
            f.viewport?.join(' × '),
          ]
            .filter(Boolean)
            .join(' · '),
        ) +
        '</section><h2>Movement and world images</h2><div class="cards">' +
        heatmap(trace) +
        list(
          f.images.slice(-9).filter((x) => /^data:image\/jpeg;base64,[a-zA-Z0-9+/=]+$/.test(x.jpeg)),
          (x) =>
            '<figure><img alt="World" src="' +
            x.jpeg +
            '"><figcaption>' +
            esc(x.t) +
            ' ms</figcaption></figure>',
        ) +
        '</div><h2>Event timeline</h2><p>Times are relative to the flag. Eye travel is the distance between samples. Peak frame interval is in milliseconds.</p><section class="scroll"><table><tr><th>ms</th><th>Mode</th><th>View</th><th>Position</th><th>HP</th><th>Mana</th><th>Eye travel</th><th>Peak frame</th><th>Actions</th><th>Mouse captured</th><th>Projectiles</th><th>Nearby foes</th></tr>' +
        rows +
        '</table></section>',
    ),
  );
}
