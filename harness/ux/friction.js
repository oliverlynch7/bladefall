// One sample per 30 simulation ticks. The first five fields match older traces.
// Keep the game-side recorder serializable for Playwright.
export function sampleRoute(g, b, move) {
  const p = g.p,
    t = BFPartyNavigation.target(g);
  const busy = !!(
    BFAerth.hold(g) ||
    g.voyage ||
    g.briarMill?.owner ||
    p.castPlantT > 0 ||
    g.boss?.akStage === 'charge' ||
    p.dragonRide ||
    (g.keep && g.keep.elapsed > 0 && g.keep.elapsed < 30)
  );
  const fight =
    p.atkTimer > 0 || p.hurtFlash > 0 || b.input.attack || p.charging || !!p.combatPose?.remaining;
  return [
    Math.round(p.x),
    Math.round(p.z),
    Math.round(p.y),
    Math.round(p.hp),
    g.kills || 0,
    move > 0.2 ? 1 : 0,
    fight ? 1 : 0,
    busy ? 1 : 0,
    t ? [Math.round(t.x), Math.round(t.z), t.key || t.navLabel || ''].join('/') : '',
    g.interact?.label || '',
  ];
}
const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export function friction(trace = []) {
  const events = [],
    seconds = { travel: 0, combat: 0, scripted: 0, idle: 0 };
  let origin,
    at,
    trail = [],
    length = 0,
    stop = null,
    prev;
  function reset() {
    origin = stop = null;
    trail = [];
    length = 0;
  }
  for (const [i, p] of trace.entries()) {
    if (p.length < 10) continue;
    const type = p[7] || p[9] ? 'scripted' : p[6] ? 'combat' : p[5] ? 'travel' : 'idle';
    seconds[type] += 0.5;
    const step = prev ? distance(prev, p) : 0;
    if (type !== 'travel' || !prev || step > 180 || prev[4] !== p[4] || prev[8] !== p[8] || prev[3] > p[3])
      reset();
    prev = p;
    if (type !== 'travel') continue;
    if (!origin || distance(origin, p) > 12) {
      origin = p;
      at = i;
      stop = null;
    }
    if (i - at >= 5) {
      if (!stop) {
        stop = { kind: 'blocked', at: at / 2, position: origin.slice(0, 3), target: p[8] };
        events.push(stop);
      }
      stop.seconds = (i - at) / 2;
    }
    if (trail.length) length += step;
    const loop = p[8] && trail.find((t) => i - t.i >= 8 && length - t.length > 420 && distance(t.p, p) < 55);
    if (loop) {
      events.push({
        kind: 'return',
        at: loop.i / 2,
        seconds: (i - loop.i) / 2,
        position: p.slice(0, 3),
        target: p[8],
        distance: Math.round(length - loop.length),
      });
      trail = [];
    }
    trail.push({ p, i, length });
  }
  return { events, seconds };
}
