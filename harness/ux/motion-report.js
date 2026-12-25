import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const esc = (s) =>
  String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
export function failed(s) {
  return !!(
    s.error ||
    s.errors?.length ||
    s.stats?.unresolved ||
    !s.rows.length ||
    s.rows.some((q) => q.gl || q.travel < 0.1 || q.range < 15)
  );
}
const mode = { far: 'Overhead', shoulder: 'Shoulder', fps: 'First person', dedicated: 'Scene camera' };
const preview = (r, strip = false) => {
  const path = esc(strip ? r.sequence : r.file);
  return (
    '<a href="' +
    path +
    '"><img loading="lazy" src="' +
    path +
    '" alt="' +
    esc(r.room + ' / ' + mode[r.cam]) +
    '"></a>'
  );
};

export async function writeReport(out, data) {
  const { scenes } = data,
    rows = scenes.flatMap((s) => s.rows);
  const queue = scenes
    .flatMap((s) => s.rows.filter((r) => r.sequence).map((r) => ({ ...r, scene: s.name })))
    .sort((a, b) => b.motion.repeated - a.motion.repeated || b.motion.pct - a.motion.pct);
  const failures = scenes.filter(failed).length;
  const pending = data.expected.filter((id) => !scenes.some((s) => s.id === id));
  const stat = (value, label) => '<div><strong>' + esc(value) + '</strong>' + label + '</div>';
  const title = 'Bladefall · Moving camera review';
  const head = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${title}</title><style>
    *{box-sizing:border-box}body{margin:0 auto;background:#10161d;color:#f5efe4;max-width:1190px;font:16px/1.5 system-ui;padding:4vw}
    h1,h2,strong{font:normal clamp(28px,4vw,50px)/1.15 Georgia,serif;margin:.35em 0}
    h2,strong{font-size:29px}h2{margin:1.45em 0 .55em}p,small,span{color:#b7c4ce}small{font-size:14px}
    b,a,strong{color:#f2c386}strong{display:block}a{text-underline-offset:4px}
    nav,section,header,article{display:flex;gap:14px;flex-wrap:wrap}nav{gap:22px;margin:25px 0}
    header>div{flex:1;min-width:110px;padding-bottom:18px;border-bottom:1px solid #47535d}
    article{padding:18px 0;align-items:center;border-bottom:1px solid #35414e}article>div{flex:1;min-width:205px}
    article>a{width:20%}img{width:100%;display:block;border-radius:4px}img:hover{outline:2px solid #f2c386}
    details{background:#19232e;padding:16px;margin:8px 0;border-radius:6px}
    summary{cursor:pointer}summary span{font-size:14px;margin-left:12px}
    .bad{color:#ff9879}.good{color:#85debf}p{max-width:80ch}figure{margin:0 0 20px}figcaption{margin:0 0 8px}
    @media(max-width:740px){article>div{min-width:100%}article>a{width:29%}}
  </style><body>
  <small>BLADEFALL &nbsp; / &nbsp; ${esc(data.version)} &nbsp; / &nbsp; CHROME ${esc(data.browser)}</small>
  <h1>Moving camera review</h1><p>Local run started ${esc(data.started)}. The camera moves through nine positions at each stop. The five central frames isolate small shifts across scenery while the simulation is held still.</p>
  <header>${stat(scenes.length + ' / ' + data.expected.length, 'scenes')}${stat(
    scenes.reduce((n, s) => n + (s.stops || 0), 0),
    'stops',
  )}${stat(rows.length, 'camera paths')}${stat(rows.reduce((n, r) => n + r.frames, 0).toLocaleString('en-US'), 'frames rendered')}${stat(failures, 'failed scenes')}${stat(queue.length, 'review strips')}</header>
  <nav><a href="#review">Inspect frame strips</a><a href="#gallery">Scene gallery</a><a href="results.json">Raw measurements</a></nav>
  ${pending.length ? '<p class="bad">Missing ' + esc(pending.join(', ')) + '</p>' : ''}
  ${data.notes?.map((n) => '<p>' + esc(n) + '</p>').join('') || ''}
  <h2 id="review">Frame strips</h2>
  <p>Follow each strip from left to right. Select it to enlarge the frames. The detector tracks nearby edges and measures brightness reversals at 320 × 180. Four repeating pixels or 0.05% of the inner image in one sample trigger a review. Foreground characters, water and sharp moving edges can also trigger it.</p>
  <p>Missing scenes, invalid or static cameras, low contrast, graphics errors and unresolved geometry conflicts fail the run. Visual candidates need inspection. These assisted views sample the listed layouts and seeds. They do not test every route or device.</p>`;
  const evidence = queue
    .map(
      (r) =>
        `<figure><figcaption><b>${esc(r.scene)}</b> &nbsp; ${esc(r.room)} · ${mode[r.cam]} &nbsp; <small>${r.motion.repeated} repeating pixels · peak ${r.motion.pct}%</small></figcaption>${preview(r, true)}</figure>`,
    )
    .join('');
  const gallery = scenes
    .map(
      (s) => `<article><div><b>${esc(s.name)}</b><br>
    <small>${esc(s.id)} · ${s.stops || 0} stops · ${s.rows.length} paths</small><br>
    <small class="${failed(s) ? 'bad' : 'good'}">${failed(s) ? esc(s.error || s.errors || 'Check measurements') : 'Render checks passed'}</small><br>
    <small>${s.stats?.faces || 0} faces separated · ${s.stats?.duplicates || 0} duplicates removed</small></div>
    ${s.rows
      .slice(0, s.kind === 'expedition' ? 1 : 3)
      .filter((r) => r.file)
      .map((r) => preview(r))
      .join('')}</article>`,
    )
    .join('');
  await writeFile(
    join(out, 'index.html'),
    head +
      (evidence || '<p>No strips flagged.</p>') +
      '<h2 id="gallery">Scene gallery</h2><p>Overhead, shoulder and first person at entry. Standalone expeditions use their own camera.</p>' +
      gallery +
      '</body></html>',
  );
}
