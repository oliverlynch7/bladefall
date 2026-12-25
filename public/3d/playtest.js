// The rolling window lives only in memory. A deliberate mark writes to its own
// IndexedDB database, never to save slots, cloud saves, or the game server.
(() => {
  'use strict';
  const WINDOW_MS = 15000,
    LIMIT = 20;
  const $ = (id) => document.getElementById(id),
    now = () => Math.round(performance.now());
  const round = (x) => (Number.isFinite(x) ? Math.round(x * 100) / 100 : null);
  const pos = (p) => (p ? [round(p.x), round(p.y), round(p.z)] : null);
  const mode = () => api?.state().mode;
  let api,
    drawer,
    dbPromise,
    previous = 0,
    lastShot = 0,
    lastSample = 0,
    longest = 0,
    frames = 0,
    lastMark = -1000;
  let samples = [],
    events = [],
    images = [],
    items = [],
    selected = null,
    preview,
    history = false;
  try {
    history = localStorage.getItem('bf-playtest-frames') === '1';
  } catch {}
  function database() {
    if (!dbPromise)
      dbPromise = new Promise((ok, fail) => {
        const req = indexedDB.open('bladefall-playtest', 1);
        req.onupgradeneeded = () =>
          req.result.createObjectStore('issues', { keyPath: 'id', autoIncrement: true });
        req.onerror = () => fail(req.error);
        req.onsuccess = () => {
          const db = req.result;
          db.onversionchange = () => {
            db.close();
            dbPromise = null;
          };
          ok(db);
        };
      }).catch((e) => {
        dbPromise = null;
        throw e;
      });
    return dbPromise;
  }
  async function storage(action, value) {
    const db = await database();
    return new Promise((ok, fail) => {
      const tx = db.transaction('issues', action === 'read' ? 'readonly' : 'readwrite');
      const store = tx.objectStore('issues');
      const req =
        action === 'read'
          ? store.getAll()
          : action === 'delete'
            ? store.delete(value)
            : action === 'note'
              ? store.put(value)
              : store.add(value);
      if (action === 'add') {
        const keys = store.getAllKeys();
        keys.onsuccess = () => {
          for (const id of keys.result.slice(0, -LIMIT)) store.delete(id);
        };
      }
      tx.oncomplete = () => ok(req.result);
      tx.onabort = () => fail(tx.error);
    });
  }
  function prune(t) {
    for (const list of [samples, events, images])
      while (list.length && list[0].t < t - WINDOW_MS) list.shift();
  }
  function clear() {
    armed=false;lastScene=null;
    samples = [];
    events = [];
    images = [];
    previous = lastSample = lastShot = longest = frames = 0;
  }
  function takeImage(t, state, full = false) {
    if (!state.g?.p || state.online || !['play', 'npc'].includes(state.mode) || state.loading) return;
    const source = $('gl');
    if (!source?.width) return;
    try {
      preview ??= document.createElement('canvas');
      const width = Math.min(source.width, full ? 960 : 448);
      preview.width = width;
      preview.height = Math.max(1, Math.min(960, Math.round((width * source.height) / source.width)));
      preview.getContext('2d').drawImage(source, 0, 0, width, preview.height);
      const jpeg = preview.toDataURL('image/jpeg', 0.76);
      if (jpeg.startsWith('data:image/jpeg')) return { t, jpeg };
    } catch {} // The report still works if a canvas is unavailable.
  }
  function sample(t, s) {
    const { g, meta } = s,
      p = g?.p;
    const snap = { t, mode: s.mode, frameMs: round(longest), frames, view: meta?.camMode };
    if (!p) return snap;
    Object.assign(snap, {
      zone: g.zone,
      area: g.area,
      trial: g.trial || null,
      side: !!g.side,
      hub: !!g.hub,
      position: pos(p),
      hp: round(p.hp),
      mana: round(p.mana),
      yaw: round(p.yaw),
      attack: round(p.atkTimer),
      dodge: round(p.dodgeTimer),
      skills: p.skillCd?.slice?.(0, 4).map(round),
      eye: pos(g.eye),
      camYaw: round(g.camYaw),
      pitch: round(g.camPitch),
      obstruction: round(g.cameraObstruction),
      shots: g.projectiles?.length || 0,
      foes: [],
    });
    if (s.mode !== 'play' || s.loading) return snap;
    snap.velocity = [round(p.vx), round(p.vz)];
    snap.attackHeld = !!(p.attackHeld || s.input.attack);
    snap.aimLocked = !!document.pointerLockElement;
    snap.dodgeCooldown = round(p.dodgeCdT);
    const near = [];
    for (const e of g.enemies || []) {
      if (!e || e.dummy || e.dead || e.hp <= 0) continue;
      const d = (p.x - e.x) ** 2 + (p.z - e.z) ** 2;
      if (d > 700 ** 2 || (near.length === 4 && d >= near[3].d)) continue;
      near.push({ d, e });
      near.sort((a, b) => a.d - b.d);
      if (near.length > 4) near.pop();
    }
    for (const { e } of near)
      snap.foes.push({
        kind: e.type,
        position: pos(e),
        hp: round(e.hp),
        attack: round(e.atkTimer ?? e.attackT),
        windup: round(e.windT),
        boss: !!e.boss,
      });
    return snap;
  }
  // Group slow frames into incidents. Keep these in the existing local
  // rolling journal, with a bounded summary for automated playtests.
  const hitches=[];
  let lastScene=null,armed=false;
  function monitor(s,snap,gap){
    const g=s.g;
    const active=s.mode==='play'&&!s.loading&&!!g?.p;
    if(active&&armed&&lastScene===g&&gap>=50){
      const combat=!!(snap.attackHeld||snap.attack>0||snap.shots||snap.foes.some(f=>f.windup>0||f.attack>0));
      const type=combat?'combat':snap.velocity?.some(v=>Math.abs(v)>8)?'travel':'idle';
      snap.hitch=type;
      const prev=hitches.at(-1);
      if(prev&&prev.type===type&&prev.zone===g.zone&&prev.area===g.area&&prev.room===g.areaName&&snap.t-prev.t<500){
        prev.t=snap.t;prev.peak=Math.max(prev.peak,gap);prev.count++;
      }else{
        hitches.push({t:snap.t,type,zone:g.zone,area:g.area,room:g.areaName,peak:gap,count:1,position:snap.position});
        if(hitches.length>48)hitches.shift();
      }
    }
    lastScene=g;armed=active;
  }
  function frame() {
    if (!api || drawer?.open || document.hidden) {previous=0;armed=false;return;}
    const t = now();
    if (previous) longest = Math.max(longest, t - previous);
    previous = t;
    frames++;
    if (t - lastSample < 100) return;
    try {
      prune(t);
      const s = api.state();
      if (s.mode === 'title' && !s.g) {
        if (samples.length) clear();
        return;
      }
      const snap=sample(t,s);
      monitor(s,snap,longest);
      samples.push(snap);
      lastSample = t;
      longest = frames = 0;
      if (history && t - lastShot >= 2000) {
        const shot = takeImage(t, s);
        if (shot) images.push(shot);
        lastShot = t;
      }
    } catch {
      clear();
    }
  }
  function action(e) {
    if (
      !api ||
      drawer?.open ||
      mode() !== 'play' ||
      e.repeat ||
      e.ctrlKey ||
      e.altKey ||
      e.metaKey ||
      e.target?.isContentEditable ||
      e.target?.closest?.('textarea,input,select,[contenteditable]')
    )
      return;
    // Record bound game actions only. Never store key names, typed strings or DOM content.
    const pointer = e.type.startsWith('pointer');
    if (pointer && e.target !== $('gl') && !document.pointerLockElement) return;
    const name = api.action(pointer ? 'Mouse' + e.button : e.code);
    if (name) {
      const t = now();
      prune(t);
      events.push({ t, action: name, down: e.type.endsWith('down') });
      if (events.length > 400) events.shift();
    }
  }
  function announce(message) {
    let box = $('ptNotice');
    if (!box) {
      box = document.createElement('div');
      box.id = 'ptNotice';
      box.setAttribute('role', 'status');
      document.body.append(box);
    }
    box.textContent = message;
    box.hidden = false;
    clearTimeout(box.timer);
    box.timer = setTimeout(() => (box.hidden = true), 3400);
  }
  function gear(item) {
    return item
      ? {
          name: item.name,
          art: item.art,
          kind: item.arche || item.type,
          rarity: item.rarity,
          grade: item.fieldGrade,
          level: item.level,
        }
      : null;
  }
  function pack() {
    const t = now(),
      s = api.state(),
      p = s.g?.p;
    prune(t);
    const shot = takeImage(t, s, true),
      all = shot ? [...images, shot] : images;
    const relative = (entry) => ({ ...entry, t: entry.t - t });
    const zone = s.zones?.[s.g?.zone];
    const where = s.g?.hub
      ? 'Waystation'
      : s.g?.trial
        ? s.g.trial + ' trial'
        : s.g?.side
          ? zone?.side?.name
          : s.g?.area === -1
            ? zone?.boss?.name || zone?.name
            : zone?.areas?.[s.g?.area]?.name || zone?.name;
    const scene = typeof where === 'string' ? where : s.mode;
    const objective = $('questbox');
    return {
      schema: 'bladefall-playtest/1',
      version: s.version,
      date: new Date().toISOString(),
      scene,
      mode: s.mode,
      viewport: [innerWidth, innerHeight],
      online: s.online,
      heroClass: s.meta?.classId,
      level: p?.level,
      weapon: gear(p?.weapon),
      armor: Object.fromEntries(Object.entries(p?.gear || {}).map(([k, v]) => [k, gear(v)])),
      objective:
        !s.online && objective?.getClientRects().length ? objective.innerText.trim().slice(0, 300) : '',
      note: '',
      samples: [...samples, sample(t, s)].map(relative),
      events: events.map(relative),
      images: all.map(relative),
    };
  }
  let writes = Promise.resolve();
  function mark() {
    if (!api || now() - lastMark < 700) return;
    lastMark = now();
    let report;
    try {
      report = pack();
    } catch {
      announce('Could not capture this moment.');
      return;
    }
    writes = writes.then(async () => {
      try {
        await storage('add', report);
        announce('Moment saved locally · Shift + F8 to review');
      } catch {
        announce('Storage unavailable · Shift + F8 to export this moment');
        unsaved = report;
      }
    });
    return writes;
  }
  let unsaved;
  function drawAt(index) {
    const record = selected,
      s = record.samples[index],
      entry = record.images.filter((x) => x.t <= s.t).at(-1);
    const pic = $('ptPicture');
    pic.hidden = !entry;
    if (entry) {
      pic.src = entry.jpeg;
      pic.alt = 'Game world ' + (-entry.t / 1000).toFixed(1) + ' seconds before the flag';
    }
    const line = record.events.filter((x) => x.t <= s.t && x.t > s.t - 1000 && x.down).map((x) => x.action);
    $('ptTime').textContent = s.t ? (-s.t / 1000).toFixed(1) + 's before' : 'At flag';
    $('ptReadout').textContent =
      [
        s.view && ({ far: 'Overhead', fps: 'First person', shoulder: 'Shoulder' }[s.view] || s.view),
        s.position?.map(Math.round).join(', '),
        s.hp != null && Math.ceil(s.hp) + ' HP',
        s.foes?.length > 0 && s.foes.length + ' foes nearby',
        s.frameMs > 0 && s.frameMs + ' ms peak',
        s.hitch && 'Slow frame during '+s.hitch,
        line.join(' + '),
      ]
        .filter(Boolean)
        .join(' · ') || s.mode;
  }
  function choose(index) {
    selected = items[index];
    const list = $('ptList');
    list.replaceChildren();
    for (const [i, it] of items.entries()) {
      const button = document.createElement('button');
      button.type = 'button';
      button.setAttribute('aria-pressed', String(i === index));
      button.textContent = it.scene + ' · ' + new Date(it.date).toLocaleString();
      button.onclick = () => {
        if (!dirty() || confirm('Discard unsaved note changes?')) choose(i);
      };
      list.append(button);
    }
    $('ptDetails').hidden = !selected;
    $('ptDelete').textContent = 'Delete';
    $('ptSave').textContent = 'Save note';
    $('ptEmpty').hidden = !!selected;
    if (!selected) return;
    $('ptNote').value = selected.note;
    $('ptHeadline').textContent = [
      selected.heroClass,
      selected.weapon?.name || selected.weapon?.art,
      selected.mode,
      'v' + selected.version,
    ]
      .filter(Boolean)
      .join('  ·  ');
    $('ptGoal').textContent = selected.objective;
    const range = $('ptRange');
    range.max = selected.samples.length - 1;
    range.value = range.max;
    range.disabled = selected.samples.length < 2;
    drawAt(Number(range.value));
    range.oninput = () => drawAt(Number(range.value));
  }
  function dirty() {
    return selected && $('ptNote').value !== selected.note;
  }
  function download() {
    if (!selected) return;
    const data = { ...selected, note: $('ptNote').value };
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: 'application/json' }));
    a.download = 'Bladefall-' + selected.date.replace(/[:.]/g, '-') + '.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  }
  function close() {
    if (dirty() && !confirm('Discard unsaved note changes?')) return;
    drawer.close();
    drawer.remove();
    drawer = null;
    items = [];
    selected = null;
    clear();
  }
  function build() {
    drawer = document.createElement('dialog');
    drawer.id = 'ptBook';
    drawer.setAttribute('aria-labelledby', 'ptTitle');
    drawer.innerHTML = `<header><div><small>LOCAL TO THIS BROWSER</small><h2 id="ptTitle">Playtest journal</h2></div>
 <button id="ptClose" aria-label="Close playtest journal">Close</button></header>
 <p><b>F8</b> flags a moment. <b>Shift + F8</b> opens this journal. The latest 20 flags stay here until deleted or replaced.
 Each keeps up to 15 seconds of game actions, camera and combat data, plus a world image when available.</p>
 <label class="ptSwitch"><input type="checkbox" id="ptFrames"> Include earlier world images every two seconds in solo play</label>
 <div class="ptGrid"><div id="ptList" aria-label="Saved moments"></div>
 <section id="ptDetails" hidden>
 <b id="ptHeadline"></b><img id="ptPicture" hidden>
 <div class="ptRow"><input type="range" id="ptRange" min="0" step="1" aria-label="Review timeline"><output id="ptTime"></output></div>
 <div id="ptReadout"></div><div id="ptGoal"></div>
 <label for="ptNote">What felt wrong?</label>
 <textarea id="ptNote" maxlength="600" rows="2" placeholder="Optional note"></textarea>
 <div class="ptRow"><button id="ptSave">Save note</button><button id="ptExport">Export JSON</button><button id="ptDelete">Delete</button></div>
 </section><p id="ptEmpty">No flags yet. Press F8 when you notice an issue. It won’t interrupt the game.</p></div>
 <div role="status" id="ptStatus"></div>`;
    document.body.append(drawer);
    drawer.oncancel = (e) => {
      e.preventDefault();
      close();
    };
    $('ptClose').onclick = close;
    $('ptFrames').checked = history;
    $('ptFrames').onchange = (e) => {
      history = e.target.checked;
      if (!history) images = [];
      try {
        localStorage.setItem('bf-playtest-frames', history ? '1' : '0');
      } catch {
        $('ptStatus').textContent = 'Applies to this tab only.';
      }
    };
    $('ptNote').oninput = () => {
      $('ptSave').textContent = 'Save note';
    };
    $('ptSave').onclick = async () => {
      const item = selected,
        updated = { ...item, note: $('ptNote').value };
      try {
        if (item.id) await storage('note', updated);
        item.note = updated.note;
        if (selected === item) $('ptSave').textContent = item.id ? 'Saved' : 'In memory only';
      } catch {
        if (drawer) $('ptStatus').textContent = 'Could not save. Export to keep your note.';
      }
    };
    $('ptExport').onclick = download;
    $('ptDelete').onclick = async () => {
      const item = selected;
      if (!item || !confirm('Delete this playtest flag and its images?')) return;
      try {
        if (item.id) await storage('delete', item.id);
        else unsaved = null;
        if (drawer) {
          items = items.filter((x) => x !== item);
          choose(0);
        }
      } catch {
        if (drawer) $('ptStatus').textContent = 'Could not delete this flag.';
      }
    };
    drawer.showModal();
  }
  async function review() {
    if (!api || drawer?.open) return;
    if (api.state().loading) {
      announce('Wait for travel to finish, then press Shift + F8.');
      return;
    }
    if (mode() === 'play') api.pause();
    if (document.pointerLockElement) document.exitPointerLock();
    build();
    const current = drawer;
    await writes;
    let records = [];
    try {
      records = await storage('read');
    } catch {
      if (current === drawer)
        $('ptStatus').textContent = 'Local storage unavailable. You can still export the latest flag.';
    }
    if (current !== drawer) return;
    items = records.reverse();
    if (unsaved) items.unshift(unsaved);
    if (unsaved) $('ptStatus').textContent = 'The latest flag is in memory only. Export it before leaving.';
    choose(0);
  }
  function key(e) {
    if (drawer?.open) {
      e.stopImmediatePropagation();
      if (e.type === 'keydown' && e.code === 'Escape') {
        e.preventDefault();
        close();
      }
      return;
    }
    if (
      !api ||
      e.code !== 'F8' ||
      e.ctrlKey ||
      e.metaKey ||
      e.altKey ||
      api.blocked() ||
      (!e.shiftKey && api.action('F8'))
    )
      return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (e.type === 'keydown' && !e.repeat) {
      if (e.shiftKey) review();
      else mark();
    }
  }
  for (const type of ['keydown', 'keyup']) window.addEventListener(type, key, true);
  for (const type of ['keydown', 'keyup', 'pointerdown', 'pointerup'])
    window.addEventListener(type, action, true);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) clear();
  });
  window.BFPlaytest = { hitches:()=>structuredClone(hitches), configure: (adapter) => (api = adapter), frame, review };
})();
