// Real local browser RTCDataChannels. Only signaling and the PeerJS adapter
// are replaced. The game owns all packet handlers, scene changes and rewards.
import { browserSession, withPage, ready } from './browser.js';
import assert from 'node:assert/strict';

function install() {
  const b = __BF3,
    m = b.MP;
  m.ensureIce = async () => ({ iceServers: [] });
  m.loadLib = async () => true;
  class Events {
    events = {};
    on(k, f) {
      (this.events[k] ??= []).push(f);
      return this;
    }
    emit(k, d) {
      for (const f of this.events[k] || []) f(d);
    }
  }
  class Conn extends Events {
    constructor(dc) {
      super();
      this.dc = dc;
      this.open = false;
      dc.onmessage = (e) => this.emit('data', JSON.parse(e.data));
      dc.onclose = () => {
        this.open = false;
        this.emit('close');
      };
      dc.onerror = () => this.emit('error', { type: 'channel' });
      dc.onopen = () => {
        this.open = true;
        this.emit('open');
      };
    }
    send(d) {
      this.dc.send(JSON.stringify(d));
    }
    close() {
      this.dc.close();
    }
  }
  window.Peer = class extends Events {
    constructor(id) {
      super();
      this.pc = new RTCPeerConnection({ iceServers: [] });
      this.pc.ondatachannel = (e) => this.emit('connection', new Conn(e.channel));
      queueMicrotask(() => this.emit('open', id));
    }
    connect() {
      return new Conn(this.pc.createDataChannel('party'));
    }
    destroy() {
      this.pc.close();
    }
  };
  window.signal = async (remote) => {
    const pc = m.peer.pc;
    if (remote) await pc.setRemoteDescription(remote);
    await pc.setLocalDescription();
    if (pc.iceGatheringState !== 'complete')
      await new Promise((resolve) => {
        pc.onicegatheringstatechange = () => {
          if (pc.iceGatheringState === 'complete') resolve();
        };
      });
    return pc.localDescription.toJSON();
  };
  window.place = () => [b.G.zone, b.G.area, b.G.runSeed, b.G.hub, b.G.boss?.hp];
  window.position = () => m.hostConn.send({ t: 'pos', p: m.selfState() });
}

async function test(host, guest, url) {
  const errors = [],
    both = (fn) => Promise.all([host, guest].map(fn));
  const wait = (page, fn, arg) => page.waitForFunction(fn, arg, { polling: 40, timeout: 7000 });
  await both(async (p) => {
    p.on('pageerror', (e) => errors.push(e.message));
    await p.addInitScript(() => {
      const raf = requestAnimationFrame;
      window.requestAnimationFrame = (f) => (window.freeze && f.name === 'frame' ? 0 : raf(f));
    });
    await p.goto(url, { waitUntil: 'domcontentloaded' });
    await ready(p);
    await p.evaluate(
      async (name) => {
        const b = __BF3;
        await b.briarReady;
        window.freeze = true;
        b.loadMode('rl');
        Object.assign(b.meta, {
          heroName: name,
          originSeen: true,
          introSeen: true,
          hubTutDone: true,
          tutOff: true,
          classUnlocked: { warrior: true },
          classId: 'warrior',
          hero: null,
          run: null,
          bank: null,
          gold: 40,
        });
        b.openHub();
      },
      p === host ? 'Host' : 'Guest',
    );
    await p.evaluate(install);
  });
  const reset = () =>
    both((p) =>
      p.evaluate(() => {
        BFPortalTravel.reset();
        BF_LOADING.reset();
      }),
    );
  await reset();
  const code = await host.evaluate(
    () => new Promise((ok, fail) => __BF3.MP.host((yes, id) => (yes ? ok(id) : fail(id)))),
  );
  const join = async () => {
    await guest.evaluate((code) => {
      __BF3.MP.join(code);
    }, code);
    await wait(guest, () => __BF3.MP.hostConn && !__BF3.MP.active);
    const offer = await guest.evaluate(() => signal());
    const answer = await host.evaluate((s) => signal(s), offer);
    await guest.evaluate((s) => __BF3.MP.peer.pc.setRemoteDescription(s), answer);
    await wait(host, () => __BF3.MP.conns.length === 1 && Object.keys(__BF3.MP.peers).length === 1);
  };
  const sync = async () => {
    await guest.evaluate(() => position());
    await host.waitForTimeout(85);
    await host.evaluate(() => {
      __BF3.syncCampaignPartyHealth();
      __BF3.MP.broadcast();
    });
    await guest.waitForTimeout(135);
  };
  const scene = async (area) => {
    await wait(guest, (a) => !__BF3.G.hub && __BF3.G.zone === 0 && __BF3.G.area === a, area);
    await reset();
    await sync();
    const [a, b] = await both((p) => p.evaluate(() => place()));
    assert.deepEqual(a, b);
  };
  await join();
  console.log('Two clients joined on local WebRTC');
  await host.evaluate(() => __BF3.enterZone(0));
  await scene(0);
  const id = await guest.evaluate(() => __BF3.MP.myId);
  await guest.evaluate(() => {
    __BF3.MP.goDown();
    position();
  });
  await wait(host, (id) => __BF3.MP.peers[id]?.downed, id);
  assert.ok(await host.evaluate((id) => __BF3.MP.doRevive(id), id));
  await wait(guest, () => !__BF3.G.p.downed && __BF3.G.p.hp > 0);
  console.log('Down and revive passed');
  await guest.evaluate(() => {
    const b = __BF3,
      n = b.G.storyNpcs.find((n) => n.id === 'thomas');
    Object.assign(b.G.p, { x: n.x + 50, z: n.z + 40, y: 0 });
    position();
    b.briarRequest('open', { npc: 'thomas' });
  });
  await wait(guest, () => __BF3.mode === 'npc');
  for (const choice of ['protect', 'prepare']) {
    await guest.evaluate((choice) => {
      const b = __BF3;
      b.briarRequest('choose', { line: b.G.storyState.conversation.node, choice });
    }, choice);
    await sync();
  }
  await guest.evaluate(() => __BF3.briarRequest('close'));
  await sync();
  const flags = await both((p) => p.evaluate(() => __BF3.G.storyState.flags));
  assert.deepEqual(flags[1], flags[0]);
  assert.ok(flags[0]['thomas.ready']);
  console.log('Guest quest and shared flags passed', Object.keys(flags[0]));
  const status = () => both((p) => p.evaluate(() => [__BF3.G.kills, __BF3.G.p.xp, __BF3.meta.gold]));
  const before = await status();
  await host.evaluate(() => {
    const b = __BF3,
      e = b.G.enemies.find((q) => !q.dead && !q.dummy && !q.boss);
    e.active = true;
    e.invuln = 0;
    e.dropT = 0;
    b.hitEnemy(e, 10000, b.G.p, 0, 0, null);
  });
  await sync();
  const after = await status();
  console.log('Kill and earnings', before, after);
  for (let i = 0; i < 2; i++) {
    assert.ok(after[i][0] > before[i][0]);
    assert.ok(after[i][1] > before[i][1]);
    assert.ok(after[i][2] > before[i][2]);
  }
  await sync();
  assert.deepEqual(await status(), after);
  await host.evaluate(() => __BF3.nextArea());
  await scene(1);
  await host.evaluate(() => __BF3.nextArea());
  await scene(-1);
  const health = () => both((p) => p.evaluate(() => __BF3.G.boss.hp));
  const initial = await health();
  const strike = async () => {
    await guest.evaluate(() => {
      const b = __BF3;
      b.hitEnemy(b.G.boss, 55, b.G.p, 0, 0, null);
    });
    await sync();
  };
  await strike();
  assert.deepEqual(await health(), initial);
  await host.evaluate(() =>
    Object.assign(__BF3.G.boss, { bruteStaggers: 1, bruteState: 'stagger', bruteClock: 3 }),
  );
  await sync();
  await strike();
  const hp = await health();
  assert.equal(hp[0], hp[1]);
  assert.ok(hp[0] < initial[0]);
  console.log('Shared boss guard and opening passed', initial[0], hp[0]);
  const earnings = await status();
  await guest.evaluate(() => __BF3.MP.hostConn.close());
  await wait(host, () => !__BF3.MP.conns.length);
  await wait(guest, () => !__BF3.MP.active);
  assert.equal(await host.evaluate(() => Object.keys(__BF3.MP.peers).length), 0);
  assert.deepEqual((await status())[1].slice(1), earnings[1].slice(1));
  await join();
  await scene(-1);
  assert.deepEqual(await health(), hp);
  assert.deepEqual((await status())[1].slice(1), earnings[1].slice(1));
  assert.deepEqual(errors, []);
  console.log('Disconnect and rejoin passed');
}
const viewport = { width: 900, height: 540 };
await browserSession((browser, url) =>
  withPage(browser, viewport, (h) => withPage(browser, viewport, (g) => test(h, g, url))),
);
