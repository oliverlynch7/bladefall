// Assisted, authored routes from the Legends Mage balance run. Runs inside an isolated page.
// Uses game targets and simulated controller inputs. Never count these as unaided navigation.
export async function traverse() {
  const b = __BF3,
    melee = b.G.p.weapon.cls === 'melee' && b.meta.classId !== 'pyromancer',
    g = b.G,
    p = g.p,
    I = b.input,
    q = () => BFPartyNavigation.target(g),
    d = (o) => Math.hypot(p.x - o.x, p.z - o.z),
    pt = (o) =>
      o && [~~o.x, ~~o.z, ~~o.y, o.navLabel || o.label || o.key || o.id || o.type].filter((v) => v != null),
    es = () =>
      g.enemies.filter((e) => !e.dead && !e.dummy && e.hp > 0 && !e.untargetable).sort((a, b) => d(a) - d(b)),
    btn = () =>
      [...document.querySelectorAll('button')]
        .filter((a) => a.offsetWidth)
        .slice(-9)
        .map((j) => j.id || j.innerText.slice(0, 12)),
    st = () => [
      b.mode,
      g.zone,
      g.area,
      pt(p),
      ~~p.hp,
      ~~p.maxHp,
      p.level,
      g.kills,
      pt(q()),
      g.interact?.label,
      pt(g.portal),
      BF_LOADING.active || __errs.at(-1),
    ];
  let saveMana = false;
  const heldGround = new WeakMap(),
    retries = window.__routeRetry || 0;
  if (window.__bfClassStudy) b.meta.autoAttack = melee && g.zone === 4 && !g.boss && retries % 3 === 0;
  // Melee cannot score travel kills at bow range. Stop to finish nearby
  // encounters instead of leaving every pack alive on the way to a boss.
  function engage(e) {
    if (
      !melee ||
      g.boss ||
      g.zone === 4 ||
      p.y < -80 ||
      !p.onGround ||
      Math.abs(e.y - p.y) > 44 ||
      d(e) > Math.min(80, p.weapon.range + 7) ||
      !e.active
    )
      return false;
    const ticks = heldGround.get(e) || 0;
    if (ticks >= 95) return false;
    heldGround.set(e, ticks + 1);
    return true;
  }
  // Detour to a visible, charged rest pad on the same floor. Never steer
  // off a moving platform, a jump or the middle of a boss mechanic.
  const visited = new Set();
  const move = (target = 0, n = 600, r = 34, op = '') => {
      let i = 0,
        old = g.kills || 0;
      if (op.includes('j')) I.jump = I.jumpEdge = true;
      for (; i < n && b.mode === 'play' && g === b.G && !BF_LOADING.active && !BFPortalTravel.blocking; i++) {
        if (target && !op && !g.boss && !g.voyage && p.onGround && p.hp < p.maxHp * 0.79 && i % 20 === 0) {
          const pad = g.healpads?.find(
            (h) =>
              !visited.has(h) && !h.locked && h.charge > 0 && Math.abs(p.y - (h.y || 0)) < 23 && d(h) < 148,
          );
          if (pad && (!g.furnace?.escortActive || p.hp < p.maxHp * 0.48)) {
            visited.add(pad);
            move(pad, 85, 9, 's');
            move(0, 75, 9, 's');
            if (b.mode !== 'play' || BF_LOADING.active || BFPortalTravel.blocking) break;
          }
        }
        const e =
            (g.furnace?.escortActive && es().find((e) => e.furnaceEscort && d(e) < 170)) ||
            es().find((e) => Math.abs(e.y - p.y) < 126 && !(e.invuln > 0)),
          a =
            target === 'hunt'
              ? e
              : target === 'nav'
                ? q()
                : Array.isArray(target)
                  ? { x: target[0], z: target[1] }
                  : target;
        if (
          (target && (!a || (target !== 'hunt' && d(a) < r))) ||
          (target === 'hunt' && g.trial && g.trialKills >= 6)
        )
          break;
        const fight = !op.includes('n') && e && d(e) < 370;
        const guardStairs = g.ascent && b.meta.classId === 'bladedancer';
        if (
          guardStairs &&
          fight &&
          p.y < 1870 &&
          !(p.bdParryT > 0) &&
          !(p.invuln > 0) &&
          ((e.meleeW > 0 && d(e) < 156) || d(e) < 103)
        ) {
          const slot = [2, 0, 3].find((j) => !(p.skillCd[j] > 0));
          if (slot != null) b.useSkill(slot);
        }
        if (
          g.furnace?.pedalHeld &&
          i === 3 &&
          p.onGround &&
          !p.jump &&
          es().some((t) => t.meleeW > 0 && t.meleeW < 0.22 && d(t) < 105)
        )
          I.jump = I.jumpEdge = true;
        if (
          fight &&
          g.zone === 4 &&
          melee &&
          !op &&
          p.onGround &&
          !g.boss &&
          e.meleeW > 0 &&
          e.meleeW < 0.2 &&
          d(e) < 107 &&
          !g.furnace?.pedalHeld
        )
          I.jump = I.jumpEdge = true;
        if (
          !saveMana &&
          fight &&
          i % 44 === 8 &&
          b.meta.classes[b.meta.classId].ch?.[8] &&
          !(p.skillCd[3] > 0) &&
          p.mana > 55
        )
          b.useSkill(3);
        if (
          !saveMana &&
          fight &&
          i % 20 === 3 &&
          b.meta.classes[b.meta.classId].ch?.[6] &&
          !/dash|step/.test(b.meta.classes[b.meta.classId].ch[6]) &&
          !(p.skillCd[2] > 0) &&
          !(p.shieldHp > 10) &&
          p.mana > 42
        )
          b.useSkill(2);
        if (
          fight &&
          !g.boss &&
          g.zone === 1 &&
          g.area === 0 &&
          e.meleeW > 0 &&
          e.meleeW < 0.17 &&
          p.onGround &&
          !op
        )
          I.jump = I.jumpEdge = true;
        if (
          fight &&
          !g.boss &&
          !op &&
          e.meleeW > 0 &&
          e.meleeW < 0.12 &&
          d(e) < 120 &&
          !(p.dodgeCdT > 0) &&
          p.onGround &&
          !(g.ascent && b.meta.classId === 'bladedancer') &&
          (g.voyage || g.keep || (g.zone !== 1 && g.zone !== 3 && g.zone !== 4 && retries > 0))
        )
          I.dodgeEdge = true;
        if (fight) g.camYaw = Math.atan2(e.x - p.x, e.z - p.z);
        const dist = a ? d(a) : 0,
          spd =
            dist < 3 || (fight && !op && engage(e)) || (target === 'hunt' && dist < (melee ? 49 : 135))
              ? 0
              : Math.min(1, dist / 21),
          dx = a ? ((a.x - p.x) * spd) / (dist || 1) : 0,
          dz = a ? ((a.z - p.z) * spd) / (dist || 1) : 0,
          an = b.meta.camMode === 'far' ? Math.PI : (g.camYaw ?? Math.PI);
        I.jx = -dx * Math.cos(an) + dz * Math.sin(an);
        I.jz = -dx * Math.sin(an) - dz * Math.cos(an);
        I.attack =
          !b.meta.autoAttack &&
          !!fight &&
          ((melee && !(g.zone === 4 && retries % 3 === 2)) || g.voyage || b.meta.classId === 'pyromancer'
            ? i % 7 < 5
            : i % 83 < 63);
        if (
          !saveMana &&
          fight &&
          i % 20 === 4 &&
          d(e) < (b.meta.classId === 'paladin' ? 255 : 160) &&
          p.mana > 34 &&
          !(p.skillCd[1] > 0) &&
          b.meta.classes[b.meta.classId].ch?.[4] &&
          !/step|dive|dash|rise|charge/.test(b.meta.classes[b.meta.classId].ch[4])
        )
          b.useSkill(1);
        if (
          !saveMana &&
          fight &&
          !(b.meta.classId === 'ninja' && g.zone === 3) &&
          i % 12 === 1 &&
          b.skillUnlocked(0) &&
          d(e) < (melee ? 141 : 310)
        )
          b.useSkill(0);
        if (i % 69 === 51 && dist > 45 && Math.hypot(p.vx, p.vz) < 13 && p.onGround && !op.includes('s'))
          I.jump = I.jumpEdge = true;
        if (i % 69 === 35) I.jump = false;
        if (g.boss?.markState === 'aim' && g.boss.markClock < 0.34 && p.onGround) I.jump = I.jumpEdge = true;
        b.update(1 / 60);
      }
      I.jx = I.jz = 0;
      I.attack = I.jump = I.jumpEdge = false;
      if (g === b.G && b.mode === 'play') b.updateInteract();
      return [pt(p), ~~p.hp, i, g.kills - old];
    },
    M = (...args) =>
      args.map((a) =>
        Array.isArray(a)
          ? move(a, a[2] || 460, a[3] || 25, a[4] || '')
          : a === 'e'
            ? E()
            : typeof a === 'number'
              ? move(0, a)
              : move(a),
      ),
    E = () => {
      b.updateInteract();
      let a = g.interact?.label;
      b.doInteract();
      return a;
    };
  const obs = (w = 85) =>
    g.obstacles
      .filter((o) => Math.abs(o.x - p.x) < o.w / 2 + w && Math.abs(o.z - p.z) < o.d / 2 + w && o.h > p.y + 3)
      .slice(0, 7)
      .map((o) => [o.x, o.z, o.w, o.d, o.h]);
  const alloc = () => {
      for (let i = 0; i < 40; i++) {
        let a = document.querySelector(
          '#statChoices [data-stat="' +
            ['attack', 'health', 'attack', 'defense', 'attack'][i % 5] +
            '"][data-delta="1"]',
        );
        if (!a || a.disabled) break;
        a.click();
      }
      document.querySelector('#statApply')?.click();
      return p.allocation;
    },
    pick = (k) => {
      b.openClassChoice(k);
      return [...document.querySelectorAll('.c2opt')].map((a) => a.dataset.pick);
    };
  const duel = (limit = 4200) => {
    let e = g.boss,
      kills = 0,
      states = [],
      side = retries % 2 ? -1 : 1;
    for (let i = 0; i < limit && b.mode === 'play' && !e.dead && !p.dead && !BFAerth.hold(g); i++) {
      const target =
        [...g.enemies]
          .filter((a) => a.hp > 0 && !a.dead && !a.untargetable && a.active)
          .sort((a, c) => Math.hypot(p.x - a.x, p.z - a.z) - Math.hypot(p.x - c.x, p.z - c.z))[0] || e;
      const d = Math.hypot(p.x - e.x, p.z - e.z),
        aim = Math.atan2(target.x - p.x, target.z - p.z),
        a = Math.atan2(e.x - p.x, e.z - p.z);
      g.camYaw = aim;
      let f = Math.max(-1, Math.min(1, (d - (melee && !e.bruteOrchard ? 60 : 225 + retries * 13)) / 79)),
        r = d < 440 ? side * 0.67 : 0;
      const state = e.bruteState;
      if (e.fallenDuel && e.fallState === 'stagger') {
        r = 0;
        f = d > (melee ? 52 : 130) ? 1 : 0;
        if (d > 175 && melee && !(p.dodgeCdT > 0)) I.dodgeEdge = true;
        if (i % 7 === 1 && d < 160 && b.meta.classes[b.meta.classId].ch?.[4] && !(p.skillCd[1] > 0))
          b.useSkill(1);
      }
      if (states.at(-1) !== state) states.push(state);
      if ((state === 'wind' && e.bruteClock < 0.39) || (state === 'charge' && d < 180)) {
        r = side;
        f = 0;
        if (!(p.dodgeCdT > 0)) I.dodgeEdge = true;
      }
      if ((state === 'stagger' || (state === 'recover' && e.bruteStaggers)) && melee) {
        r = 0;
        if (state === 'stagger' && d > 175 && !(p.dodgeCdT > 0)) I.dodgeEdge = true;
        f = d > (p.weapon.range < 64 ? 50 : 66) ? 1 : 0;
      } else if (state === 'stagger') f = d > 165 ? 0.68 : 0;
      if (state === 'slam') {
        f = d < 225 ? -1 : 0;
        r = 0;
        if (e.bruteClock < 0.28 && !(p.dodgeCdT > 0)) I.dodgeEdge = true;
      }
      if (
        (state === 'slam' && e.bruteClock < 0.22) ||
        g.shockwaves?.some((w) => Math.abs(Math.hypot(w.x - p.x, w.z - p.z) - w.r) < 96)
      ) {
        if (p.onGround) I.jumpEdge = true;
        I.jump = true;
      } else I.jump = false;
      if (Math.abs(p.x) > 880 || Math.abs(p.z) > 835) {
        const t = Math.atan2(-p.x, -p.z) - a;
        f = Math.cos(t);
        r = -Math.sin(t);
        if (i % 36 === 1) side *= -1;
      }
      I.jz = -Math.cos(a - aim) * f - Math.sin(a - aim) * r;
      I.jx = -Math.sin(a - aim) * f + Math.cos(a - aim) * r;
      if (!melee && i % 91 === 17 && p.mana > 48) b.useSkill(2);
      if (i % 146 === 43 && b.meta.classes[b.meta.classId].rank >= 8) b.useSkill(3);
      I.attack = !b.meta.autoAttack && (melee || (e.fallenDuel && retries % 2) ? i % 6 !== 0 : i % 82 < 59);
      if (
        (!e.fallenDuel || e.fallState === 'stagger' || (e.fallState === 'thrust' && e.fallClock < 0.24)) &&
        (!melee || !e.bruteOrchard || state === 'stagger') &&
        i % 9 === 0 &&
        d < (melee ? 123 : 630) &&
        b.skillUnlocked(0) &&
        !(p.skillCd[0] > 0)
      )
        b.useSkill(0);
      b.update(1 / 60);
    }
    I.jz = I.jx = 0;
    I.attack = I.jump = I.jumpEdge = I.dodgeEdge = false;
    return [e.hp, e.maxHp, ~~p.hp, states.slice(-8), ~~g.time, BFAerth.hold(g)];
  };
  const climb = (steps) => {
    let out = [];
    for (let a of steps) {
      let [x, z, y] = Array.isArray(a) ? a : [a.x, a.z, a.y];
      const target = { x, z };
      for (let i = 0; i < 122 && b.mode === 'play'; i++) {
        let dist = d(target),
          s = dist > 10 ? Math.min(1, dist / 23) : 0,
          an = b.meta.camMode === 'far' ? Math.PI : (g.camYaw ?? Math.PI),
          dx = ((x - p.x) * s) / (dist || 1),
          dz = ((z - p.z) * s) / (dist || 1);
        I.jx = -dx * Math.cos(an) + dz * Math.sin(an);
        I.jz = -dx * Math.sin(an) - dz * Math.cos(an);
        if (i === 0) I.jumpEdge = true;
        I.jump = i < 23;
        b.update(1 / 60);
        if (i > 8 && p.onGround && d(target) < 18 && Math.abs(y - p.y) < 10) break;
      }
      out.push(pt(p));
      I.jz = I.jx = 0;
      I.jump = I.jumpEdge = false;
      if (Math.abs(y - p.y) > 12 || d(target) > 38) break;
    }
    b.updateInteract();
    return out;
  };
  const marks = (n = 2400) => {
    let e = g.boss,
      i = 0;
    for (; i < n && b.mode === 'play' && !e.dead && !['relocate', 'glide'].includes(e.markState); i++) {
      g.camYaw = Math.atan2(e.x - p.x, e.z - p.z);
      if (e.markState === 'aim' && e.markClock < 0.26 && p.onGround) {
        I.jump = I.jumpEdge = true;
      }
      if (p.vy < 0) I.jump = false;
      if (melee) {
        g.camYaw = Math.atan2(e.x - p.x, e.z - p.z);
        I.jz = d(e) > 59 ? -1 : 0;
      }
      I.attack = melee ? i % 5 !== 0 : i % 80 < 58;
      if (i % 18 === 1 && b.skillUnlocked(0) && !(p.skillCd[0] > 0)) b.useSkill(0);
      if (
        !melee &&
        i % 52 === 2 &&
        d(e) < 175 &&
        b.meta.classes[b.meta.classId].ch?.[4] &&
        !(p.skillCd[1] > 0)
      )
        b.useSkill(1);
      b.update(1 / 60);
    }
    I.jz = 0;
    I.jump = I.jumpEdge = I.attack = false;
    return [i, e.hp, e.markState];
  };
  const path = (name, ...keys) => {
    let paths = globalThis['BF' + name].paths;
    return keys.map((k) => {
      let seq = Array.isArray(k) ? k : k.startsWith('-') ? [...paths[k.slice(1)]].reverse() : paths[k];
      let log = [];
      for (let [x, z] of seq) {
        if (Math.hypot(x - p.x, z - p.z) < 38) continue;
        let out = move([x, z], 670, 22);
        if (Math.hypot(x - p.x, z - p.z) > 78 || b.mode !== 'play') {
          log.push(out);
          break;
        }
      }
      return [k, pt(p), ~~p.hp, log.length];
    });
  };
  const ice = (n = 4200, rad = 285) => {
    let i = 0;
    for (; i < n && b.mode === 'play' && !BFAerth.hold(g); i++) {
      const targets = es().filter((e) => e.active !== false);
      if (!targets.length) break;
      let e = targets.find((e) => Math.abs(e.y - p.y) < 80) || targets[0];
      let vulnerable = targets.find(
        (v) =>
          v.offState === 'recover' &&
          (v.frostOfficer === 'spear' ||
            (v.frostOfficer === 'shield' &&
              (p.x - v.x) * Math.sin(v.yaw) + (p.z - v.z) * Math.cos(v.yaw) < -d(v) * 0.15) ||
            !targets.some((v) => v.frostOfficer === 'shield')),
      );
      if (vulnerable) e = vulnerable;
      let a = Math.atan2(e.x - p.x, e.z - p.z);
      g.camYaw = a;
      let rot = Math.atan2(p.x, p.z) + 0.74,
        dx = Math.sin(rot) * rad - p.x,
        dz = Math.cos(rot) * rad - p.z,
        mag = Math.hypot(dx, dz) || 1;
      dx /= mag;
      dz /= mag;
      let sh = targets.find((v) => v.frostOfficer === 'shield');
      if (sh?.offState === 'recover' && d(sh) < 490 && !vulnerable) {
        let x = sh.x - 165 * Math.sin(sh.yaw) - p.x,
          z = sh.z - 165 * Math.cos(sh.yaw) - p.z;
        let m = Math.hypot(x, z) || 1;
        if (Math.abs(p.x + x) < 410 && Math.abs(p.z + z) < 510) {
          dx = x / m;
          dz = z / m;
        }
      }
      if (melee && vulnerable) {
        dx = Math.sin(a) * (d(e) < 62 ? 0 : 1);
        dz = Math.cos(a) * (d(e) < 62 ? 0 : 1);
      }
      if (melee && !(p.skillCd[2] > 0) && p.mana > 30) b.useSkill(2);
      I.jx = -dx * Math.cos(a) + dz * Math.sin(a);
      I.jz = -dx * Math.sin(a) - dz * Math.cos(a);
      let alarm = targets.some(
        (e) =>
          (e.offState === 'wind' && e.offClock < 0.26 && e.frostOfficer !== 'shield') ||
          (e.offState === 'strike' &&
            e.frostOfficer === 'shield' &&
            Math.hypot(p.x - e.offX, p.z - e.offZ) < 35 + 295 * (1 - e.offClock / 0.9) + 94),
      );
      I.jump = alarm || p.vy > 0;
      if (alarm && p.onGround) I.jumpEdge = true;
      I.attack = melee ? i % 5 !== 0 : i % 78 < 58;
      if (melee && vulnerable && d(e) < 145 && !(p.skillCd[1] > 0) && i % 19 === 8) b.useSkill(1);
      if (vulnerable && i % 10 === 0 && b.skillUnlocked(0) && !(p.skillCd[0] > 0) && d(e) < 480)
        b.useSkill(0);
      if (
        !melee &&
        vulnerable &&
        i % 14 === 9 &&
        b.meta.classes[b.meta.classId].ch?.[4] &&
        !(p.skillCd[1] > 0) &&
        d(e) < 168 &&
        p.mana > 33
      )
        b.useSkill(1);
      b.update(1 / 60);
    }
    I.jx = I.jz = 0;
    I.attack = I.jumpEdge = I.jump = false;
    return [
      i,
      es()
        .slice(0, 3)
        .map((e) => [e.type, ~~e.hp]),
      ~~p.hp,
    ];
  };
  const forge = (n = 3650) => {
    let e = g.boss,
      i = 0;
    for (; i < n && !e.dead && b.mode === 'play'; i++) {
      const a = Math.atan2(e.x - p.x, e.z - p.z);
      g.camYaw = a;
      I.jx = melee && e.fcExposed ? 0.39 : 0.99;
      I.jz = Math.max(-1, Math.min(1, ((melee && e.fcExposed ? 86 : 285) - d(e)) / 42));
      I.attack = melee && retries % 2 === 0 ? i % 5 !== 0 : i % 78 < 56;
      if (melee && e.fcExposed && i % 13 === 0 && d(e) < 135 && !(p.skillCd[1] > 0)) b.useSkill(1);
      if (e.fcState === 'wind' && e.fcClock < 0.1 && !(p.dodgeCdT > 0)) I.dodgeEdge = true;
      if (e.fcState === 'wind' && e.fcClock < 0.33 && p.onGround && e.fcKind === 'sweep' && p.dodgeCdT > 0)
        I.jump = I.jumpEdge = true;
      else if (p.vy < 0) I.jump = false;
      if (i % 20 === 3 && !(p.skillCd[2] > 0) && p.mana > 44 && d(e) < 355) b.useSkill(2);
      if (e.fcExposed && i % 10 === 1 && !(p.skillCd[0] > 0)) b.useSkill(0);
      if (e.fcExposed && i % 60 === 15 && !(p.skillCd[3] > 0)) b.useSkill(3);
      b.update(1 / 60);
    }
    I.jx = I.jz = 0;
    I.attack = I.jumpEdge = I.jump = false;
    return [i, ~~e.hp, e.fcState, e.fcKind, e._fcCool, e.fcBreak];
  };
  const sail = (n = 6500) => {
    let v = g.voyage,
      i = 0;
    for (; i < n && b.mode === 'play' && v === g.voyage && !BF_LOADING.active && !v.failed; i++) {
      let x = BFShipCrossing.view(v);
      if (x.kind === 'steer') {
        let o = x.obstacles.find((o) => o.z > v.distance - 11);
        I.jx = o ? Math.max(-1, Math.min(1, (-Math.sign(o.x) * 11 - v.x - v.vx * 0.19) * 0.45)) : 0;
        b.update(1 / 60);
      } else if (x.kind === 'fight') {
        if (p.onGround && !(p.dodgeCdT > 0) && es().some((e) => e.meleeW > 0 && e.meleeW < 0.15))
          I.dodgeEdge = true;
        if (melee) {
          move('hunt', 14, 10);
          move(0, 18);
        } else {
          const theta = i / (retries % 2 ? 69 : 45);
          move([95 * Math.cos(theta), 135 * Math.sin(theta)], 28, 12);
          if (retries % 2 && i % 3 === 0) move(0, 17);
        }
        i += 27;
      } else if (x.kind === 'rest') {
        I.jx = 0;
        const bt = [...document.querySelectorAll('#voyagehud button')].find(
          (a) => !a.disabled && a.offsetWidth,
        );
        if (bt) bt.click();
        else break;
        b.update(1 / 60);
      } else break;
    }
    I.jx = 0;
    return [i, v.stage, v.hull, ~~v.distance, v.failed, pt(es()[0])];
  };
  const mc = () => {
      const e = g.boss;
      return [
        e.mcState,
        e.mcKind,
        Math.round(e.mcClock * 10) / 10,
        e.mcFractures,
        e.mcScreens,
        ~~e.hp,
        ~~p.hp,
      ];
    },
    marble = (n = 450) => {
      let e = g.boss,
        i = 0;
      for (; i < n && b.mode === 'play' && !e.dead && !e.mcExposed; i++) {
        if (e.mcKind === 'fall' && e.mcState === 'wind' && Math.hypot(p.x - e.mcX, p.z - e.mcZ) < 191) {
          const side = e.mcX > 0 ? -1 : 1;
          move([side * 225, 836], 100, 10, 'ns');
        } else if (
          (e.mcKind === 'fall' && e.mcState === 'recover') ||
          (e.mcKind === 'hammer' && e.mcState === 'wind')
        )
          move([0, 850], 18, 9, 'ns');
        move(0, 1);
      }
      return mc();
    };
  const ascend = (a, bn) => {
    let i = a;
    const { path, gaps } = BFLongAscent;
    while (i < bn && b.mode === 'play') {
      let j = Math.min(i + 3, bn),
        gap = gaps.find((v) => v > i && v <= j + 1);
      if (gap && gap <= bn) j = i === gap - 1 ? gap + 1 : gap - 1;
      const t = path[j];
      if (gap && j === gap + 1) {
        move(path[i], 70, 7);
        move(0, 16);
        climb([t]);
      } else if (j >= 150 && j <= 180) {
        // Stay over the stair centerline. Aiming at a ground-floor guard
        // or sliding sideways after a hit can drop a whole storey here.
        move(t, 160, 15, 's');
        if (Math.abs(p.y - t[2]) < 90 && Math.hypot(p.x - t[0], p.z - t[1]) > 52) move(t, 105, 17, 'js');
      } else move(t, 172, j % 30 === 0 ? 12 : 25);
      if (Math.hypot(p.x - t[0], p.z - t[1]) > 92 || Math.abs(p.y - t[2]) > 77) break;
      i = j;
    }
    return [i, pt(p), ~~p.hp, g.kills];
  };
  const ak = () => {
    let e = g.boss;
    return [
      e.akStage,
      e.akState,
      e.akKind,
      ~~(e.akClock * 10) / 10,
      e.akSeq,
      e.akEnvSeq,
      ~~e.hp,
      ~~p.hp,
      pt(e)?.slice(0, 2),
      ~~p.shieldHp,
      ~~p.mana,
    ];
  };
  const king1 = (n = 4200) => {
    let e = g.boss,
      i = 0,
      log = [],
      last;
    for (; i < n && b.mode === 'play' && e.akStage === 'fight1'; i++) {
      let state = e.akState,
        kind = e.akKind;
      const expose = state === 'recover' && e.akEnvSeq === e.akSeq && e.akEnvPhase === 1;
      let x = 601,
        z = 638;
      if ((state === 'wind' || state === 'strike') && kind === 'sweep') {
        x = 689;
        z = 765;
        if (state === 'wind' && e.akClock < 0.26 && p.onGround) I.jump = I.jumpEdge = true;
        if (p.vy < 0) I.jump = false;
      }
      if ((state === 'wind' || state === 'strike') && kind === 'burst') {
        x = 680;
        z = e.akZ > 525 ? 234 : 739;
      }
      if (expose) {
        x = p.z > 451 ? 620 : 494;
        z = 302;
        if (melee) {
          x = e.x;
          z = e.z + 57;
        } else if (retries % 2 === 1) {
          x = e.x + 40;
          z = e.z - 122;
        }
      }
      if ((state === 'wind' && kind === 'line') || (state === 'strike' && kind === 'line')) {
        x = 600;
        z = 640;
      }
      if (state === 'recover' && kind === 'line' && !expose) {
        x = 600;
        z = 640;
      }
      let dx = x - p.x,
        dz = z - p.z,
        l = Math.hypot(dx, dz) || 1,
        a = Math.atan2(e.x - p.x, e.z - p.z);
      g.camYaw = a;
      dx /= Math.max(l, 24);
      dz /= Math.max(l, 24);
      I.jx = -dx * Math.cos(a) + dz * Math.sin(a);
      I.jz = -dx * Math.sin(a) - dz * Math.cos(a);
      I.attack =
        expose &&
        (b.meta.classId === 'skylancer' ? i % 55 < 43 : retries % 2 === 0 ? i % 76 < 55 : i % 6 !== 0);
      if (
        expose &&
        d(e) < 245 &&
        i % 18 === 4 &&
        !(p.skillCd[1] > 0) &&
        !/step|dash|dive/.test(b.meta.classes[b.meta.classId].ch?.[4])
      )
        b.useSkill(1);
      if (
        !expose &&
        state === 'wind' &&
        kind === 'sweep' &&
        !(p.skillCd[2] > 0) &&
        /guard|barrier|shield/.test(b.meta.classes[b.meta.classId].ch?.[6])
      )
        b.useSkill(2);
      if (expose && d(e) < 410) {
        for (let k of [3, 0]) if (!(p.skillCd[k] > 0) && i % 16 === k) b.useSkill(k);
      }
      if (e.akSeq !== last) {
        last = e.akSeq;
        log.push([last, kind, ~~e.hp, ~~p.hp]);
      }
      b.update(1 / 60);
    }
    I.jx = I.jz = 0;
    I.attack = false;
    return [i, ak(), log.slice(-5)];
  };
  const king2 = (n = 3200) => {
    let e = g.boss,
      i = 0,
      log = [],
      last;
    for (; i < n && b.mode === 'play' && e.akStage === 'fight2'; i++) {
      let state = e.akState,
        kind = e.akKind,
        wind = state === 'wind' || state === 'strike',
        v = state === 'recover' && e.akEnvSeq === e.akSeq && e.akEnvPhase === 2;
      let x = e.x,
        z = e.z + 220;
      if (wind && kind === 'wave') {
        if (state === 'wind' && e.akClock < 0.254 && p.onGround) I.jump = I.jumpEdge = true;
        else if (p.vy < 0) I.jump = false;
      } else I.jump = false;
      if (wind && kind === 'sweep') {
        x = e.x - 30;
        z = e.z + 515;
      }
      if (wind && kind === 'burst') {
        x = e.akX > e.x - 110 ? e.x - 300 : e.x + 85;
        z = e.z + 125;
      }
      if (wind && kind === 'line') {
        x = e.akDX > -0.15 ? e.x - 285 : e.x + 150;
        z = e.z + 125;
      }
      const adds = state === 'adds';
      let target = adds ? es().find((o) => o !== e) || e : e;
      if (v && melee) z = e.z + 55;
      if (adds) {
        x = target.x - (melee ? 31 : 90);
        z = target.z + (melee ? 33 : 85);
      }
      let dx = x - p.x,
        dz = z - p.z,
        l = Math.hypot(dx, dz) || 1,
        a = Math.atan2(target.x - p.x, target.z - p.z);
      g.camYaw = a;
      dx /= Math.max(l, 24);
      dz /= Math.max(l, 24);
      I.jx = -dx * Math.cos(a) + dz * Math.sin(a);
      I.jz = -dx * Math.sin(a) - dz * Math.cos(a);
      I.attack = (v || adds) && (retries % 2 === 0 ? i % 78 < 55 : i % 6 !== 0);
      if ((v || adds) && d(target) < 410) {
        for (let k of [3, 0]) if (!(p.skillCd[k] > 0) && i % 16 === k) b.useSkill(k);
      }
      if (adds && i % 45 === 15 && !(p.skillCd[2] > 0) && p.mana > 35) b.useSkill(2);
      if (e.akSeq !== last) {
        last = e.akSeq;
        log.push([last, kind, ~~e.hp, ~~p.hp]);
      }
      b.update(1 / 60);
    }
    I.jx = I.jz = 0;
    I.attack = I.jump = I.jumpEdge = false;
    return [i, ak(), log.slice(-6)];
  };
  const wait = (ms = 110) =>
      new Promise((done) => setTimeout(done, window.__bfClassStudy && ms === 440 ? 25 : ms)),
    story = async () => {
      for (let j = 0; j < 18 && b.mode === 'npc'; j++) {
        await wait(440);
        if (document.querySelector('#hubReveal:not([hidden])')) {
          document.querySelector('#hubReveal').click();
          await wait(40);
        }
        for (let k = 0; k < 10 && document.querySelector('#hubDialogue[data-dialogue-arming=true]'); k++)
          await wait(32);
        let t =
          document.querySelector('#hubChoices button[data-dialogue-category=main]:not([disabled])') ||
          [...document.querySelectorAll('#hubChoices button')].find((x) =>
            /leave conversation|continue|finish|back to/i.test(x.innerText),
          ) ||
          document.querySelector('#hubLeave');
        if (t) t.click();
        else break;
      }
    },
    follow = async (n = 14, r = 40) => {
      let out = [],
        old = pt(p),
        stalls = 0;
      for (let j = 0; j < n; j++) {
        if (b.mode === 'npc') await story();
        if (b.mode !== 'play' || BF_LOADING.active || BFPortalTravel.blocking || b.G !== g) break;
        move(0, 13);
        if (g.briarMill?.owner) {
          const offset = g.briarMill.offset;
          move([130 - offset.x, -1880 - offset.z], 295, 7, 'ns');
          move(0, 74);
          if (g.briarMill.owner) E();
          continue;
        }
        let t = BFExpedition.guide(g, q()) || g.portal;
        if (!t) break;
        if (
          g.iron &&
          g.storyState.flags['ih.cart'] &&
          g.storyState.flags['ih.workers.safe'] &&
          !g.storyState.flags['ih.line.open']
        )
          break;
        if (
          g.iceCaves &&
          g.storyState?.items?.['ic.lock.level'] === 2 &&
          !g.storyState.flags['ic.lock.frozen']
        )
          break;
        let a = move(t, Math.min(650, ~~(d(t) / 2.4) + 70), r);
        if (b.mode !== 'play' || BF_LOADING.active || b.G !== g) break;
        if (!p.onGround) move(0, 28);
        if (!t.journeyVia && g.interact && d(t) < 101 && p.onGround) {
          out.push(E());
          move(0, 34);
          if (out.at(-1) === out.at(-3)) break;
          continue;
        }
        if (d(t) < 145 && es().some((e) => d(e) < 260))
          move(melee && /guard|clear/i.test(t.navLabel || '') ? 'hunt' : 0, 153);
        if (Math.hypot(old[0] - p.x, old[1] - p.z) < 16) {
          if (++stalls >= 2) break;
        } else stalls = 0;
        old = pt(p);
      }
      return out;
    };
  const go = async (...args) => [
    M(...args),
    await follow(37, 13),
    st(),
    pt(BFExpedition.guide(g, q())),
    obs(32).slice(0, 2),
  ];
  const done = () => [
    document.querySelector('#aerthSkip')?.click(),
    move(0, 83),
    g.portal && move(g.portal, 740, 15, 'jn'),
    st(),
  ];
  const gear = async () => {
    let log = [];
    for (let i = 0; i < 10 && b.mode === 'upgrade'; i++) {
      await wait(465);
      let opts = [...document.querySelectorAll('.c2opt')];
      if (!opts[0]) {
        document.querySelector('#tutGo')?.click();
        break;
      }
      let item = opts.find((o) => /shield|barrier|potent|meteor/i.test(o.dataset.pick)) || opts[0];
      item.click();
      log.push(item.dataset.pick);
      await wait(450);
      document.querySelector('#classChoiceConfirm')?.click();
    }
    return log;
  };
  const hyd = (n = 4800) => {
    let h = g.hydraArena,
      log = [];
    for (let i = 0; i < n && b.mode === 'play' && !h.freed; i++) {
      let e = es().find((e) => e.hydraIndex === h.head);
      I.jx = I.jz = 0;
      if (!e) {
        I.attack = false;
        b.update(1 / 60);
        continue;
      }
      g.camYaw = Math.atan2(e.x - p.x, e.z - p.z);
      let open = BFHydra.exposed(g, e);
      if (!open && !(p.skillCd[2] > 0) && !p.shieldHp) b.useSkill(2);
      if (melee || b.meta.classId === 'pyromancer') {
        let x = e.x,
          z = e.z;
        if (Math.abs(x - p.x) > 190) {
          z = -397;
          if (p.z > -344) x = p.x;
        }
        let dx = x - p.x,
          dz = z - p.z,
          dist = Math.hypot(dx, dz),
          a = g.camYaw;
        if (dist > 57) {
          I.jx = (-dx * Math.cos(a) + dz * Math.sin(a)) / dist;
          I.jz = (-dx * Math.sin(a) - dz * Math.cos(a)) / dist;
          if (p.onGround && i % 43 === 12 && Math.hypot(p.vx, p.vz) < 17) I.jump = I.jumpEdge = true;
        }
        if (open && d(e) < 151 && i % 41 === 0) b.useSkill(3);
      }
      if (open && (!melee || d(e) < 153) && i % 7 === 0 && !(p.skillCd[0] > 0)) b.useSkill(0);
      I.attack = !!open && (b.meta.classId === 'pyromancer' ? i % 6 !== 0 : i % 76 < 56);
      if ((h.state === 'wind' && h.clock < 0.38) || (h.second?.state === 'wind' && h.second.clock < 0.36)) {
        if (p.onGround) I.jumpEdge = I.jump = true;
      } else if (p.vy < 0) I.jump = false;
      if (h.state === 'wind' && h.clock < 0.05 && h.clock > 0.025 && !(p.dodgeCdT > 0) && p.onGround)
        I.dodgeEdge = true;
      if (log.at(-1)?.[0] !== h.seq) log.push([h.seq, h.head, ~~p.hp]);
      b.update(1 / 60);
    }
    I.jx = I.jz = 0;
    I.attack = I.jump = I.jumpEdge = false;
    return [h.freed, es().map((e) => [e.hydraIndex, ~~e.hp]), log.slice(-4), st()];
  };
  const cycle = (n = 6) => {
    let r = [];
    while (n-- > 0 && b.mode === 'play' && !g.boss.dead) {
      if (!g.boss.mcExposed) marble(830);
      if (!g.boss.mcExposed) break;
      M(
        [0, 596, 130, 12],
        'e',
        [116, 581, 86, 11],
        [118, 266, 145, 15],
        [melee ? 33 : 118, melee ? 111 : 266, 98, 12],
      );
      if (b.meta.classId !== 'bladedancer') b.useSkill(3);
      else b.useSkill(1);
      move(0, melee ? 159 : 216);
      r.push(mc());
      if (g.boss.dead) break;
      M([119, 266, 94, 11], [119, 585, 141, 9], [0, 613, 60, 16], 'e', [0, 861, 130, 10]);
    }
    return [r.slice(-2), mc(), st()];
  };
  const learn = async () => {
    if (b.mode === 'upgrade') await gear();
    const cs = b.meta.classes[b.meta.classId];
    for (let i = 2; i <= Math.min(cs.rank, 9) && b.mode === 'play'; i++)
      if (!cs.ch?.[i]) {
        pick(i);
        await gear();
      }
  };
  const cut = () => document.querySelector('#aerthSkip')?.click();
  if (document.getElementById('statChoices')) alloc();
  if (b.mode === 'npc') await story();
  if (b.mode === 'play' || b.mode === 'upgrade') await learn();
  const k = g.zone * 3 + (g.area < 0 ? 2 : g.area);
  // Each region has two story chapters followed by its boss.
  switch (k) {
    case 0: {
      await go();
      if (g.briarMill?.owner || /Release the grain/.test(g.interact?.label)) {
        const m = g.briarMill;
        if (m.offset) {
          move([130 - m.offset.x, -1880 - m.offset.z], 240, 7, 'ns');
          move(0, 75);
          if (m.owner) E();
          move(0, 42);
        }
      }
      await go();
      break;
    }
    case 1: {
      await go();
      await go(160);
      break;
    }
    case 2: {
      move(0, 155);
      duel(6700);
      cut();
      move('hunt', 1640);
      await go();
      if (g.portal) done();
      break;
    }
    case 3: {
      if (b.meta.classId === 'berserker') {
        await follow(5, 20);
        M(
          [-1000, -1450],
          [-740, -1570],
          [-440, -1500],
          [-300, -1770],
          [-670, -2070],
          [-390, -2395],
          [0, -2450],
          [-35, -2223],
          83,
        );
      }
      await follow(27, 18);
      if (!g.cliffs.bridge) {
        if (p.z > -1730 && retries % 2 === 1) M([-680, -1550, 280, 20], [-700, -1820, 120, 15, 'j']);
        M([-775, -1820, 225, 20, 'j'], [-318, -1825, 212, 16, 'j'], [-325, -1540]);
        await follow(23, 18);
      }
      if (g.cliffs.bridge) {
        if (p.z > -3020) M([0, -2650], [0, -3050], [-480, -3100]);
        if (melee && retries % 2 === 0) {
          M(
            [0, -3050],
            [150, -3200],
            [410, -3500],
            [920, -3540],
            [850, -3900],
            [610, -4280],
            [220, -4340],
            [0, -4500],
          );
        } else M([-1000, -3320], [-1060, -3660], [-450, -3900], 150);
        await go();
      }
      break;
    }
    case 4: {
      await go();
      if (!g.storyState.flags['lc.entry']) {
        if (p.z < -980 && p.y < 70)
          M(
            [650, -1770],
            [820, -1520],
            [1020, -1330],
            [1290, -935],
            [1190, -480],
            [725, -240],
            [245, -260],
            [0, -420],
          );
        M([0, -650], [55, -854], 'e', 315, 'e', 50);
        for (let j = 0; j < 6 && !g.storyState.flags['lc.entry'] && b.mode === 'play'; j++) {
          const t = q();
          if (!t) break;
          if (t.key === 'lc.gate') {
            if (p.z < -940) move([80, -790], 140, 6, 'jn');
            M([0, -620, 250, 15, 'jn'], [80, -868, 150, 15, 'n'], 15);
          } else {
            move(t, 180, 14);
            move(0, 70);
          }
          E();
          await story();
        }
      }
      if (!g.storyState.flags['lc.entry']) break;
      M([0, -1370], [450, -1750], 95);
      await go();
      await go(300);
      M([-727, -1970], [0, -1770], [450, -1750], 157, [980, -2295], 14);
      climb(BFLostCanyon.alarmJumps.slice(1));
      M([0, -2500, 190, 39], 'e', 35, [985, -2410, 350, 30, 'j'], [1000, -2910]);
      await go();
      M([-135, -4950, 130, 12, 'j'], [0, -5250]);
      break;
    }
    case 5: {
      M(150, [-705, 460], [-1060, 400], [-1070, 83], [-1180, -185], [-1050, -450], [-735, -450, 144, 14], 65);
      marks(3100);
      M(
        [-1050, -450],
        [-1330, -460],
        [-1410, -610],
        [-1190, -1170],
        [-350, -1200],
        [120, -1380],
        [550, -1120],
        530,
        [1180, -850],
        [1210, -1200],
        [1030, -1535],
        [720, -1550, 248, 20],
      );
      marks(3200);
      if (g.boss.dead && !g.portal) move('hunt', 800);
      cut();
      M(112, [470, -1840], [0, -2000]);
      break;
    }
    case 6: {
      if (g.storyState?.flags?.['rk.breach.done']) {
        await go();
        break;
      }
      M([-300, 220], [-300, -433]);
      E();
      await story();
      M([0, -450], [360, -126], [410, -220], [805, -346], [855, -570], [850, -800], [716, -1002]);
      for (let i = 0; i < 6 && b.mode === 'play'; i++) {
        const archer = es().find((e) => e.keepGuard === 'arrow');
        if (!archer) break;
        move(archer, 135, melee ? 40 : 125);
        move(0, 90);
      }
      M(
        55,
        [730, -1030, 320, 13],
        'e',
        75,
        [850, -800],
        [855, -570],
        [805, -346],
        [410, -220],
        [0, -450],
        [0, -814],
        'e',
      );
      await go();
      // Stay with the prisoners. Intercept attackers at each gap, then
      // finish the remaining casters after the group reaches cover.
      if (g.keep && !g.portal && p.z < -1300) {
        for (let j = 0; j < 215 && b.mode === 'play'; j++) {
          const k = g.keep,
            z = -1650 - Math.min(1, k.elapsed / 30) * 1250;
          const attackers = es().filter((e) => e.keepGuard === 'breach');
          if (k.elapsed >= 30 && !attackers.length) break;
          const guard = attackers.find((e) => e.keepEscort) || attackers[0];
          const chase =
            guard && (melee || b.meta.classId === 'pyromancer' || k.elapsed >= 30 || d(guard) > 280);
          move(chase ? guard : [Math.sin(j * 0.34) * 103, z], 16, chase ? (melee ? 43 : 125) : 25);
          if ((chase && d(guard) < (melee ? 53 : 145)) || (!chase && Math.hypot(p.x, p.z - z) < 30))
            move(0, 18);
        }
      } else
        M(
          65,
          [0, -2200],
          220,
          [0, -2480],
          380,
          [0, -2800],
          425,
          [0, -2930],
          154,
          [200, -2420],
          130,
          [-200, -2335],
          150,
        );
      await go();
      break;
    }
    case 7: {
      await go();
      await go(310);
      if (!/Release/.test(g.interact?.label || '')) E();
      Array.from({ length: 38 }, (_, i) =>
        move([88 * Math.cos(i * 0.38), -2500 + 88 * Math.sin(i * 0.38)], 22, 10),
      );
      move(0, 520);
      move([0, -2500], 87, 6);
      for (let i = 0; i < 1170 && p.y < 359; i++) move(0, 1);
      if (p.y < 315) break;
      M(10, [0, -3020, 220, 18, 'jn'], [0, -3400], [0, -4000], [0, -4700]);
      break;
    }
    case 8: {
      move(0, 153);
      duel(6700);
      done();
      if (p.x > 570) M([668, 148], [350, 145], [0, 24], [0, -650]);
      break;
    }
    case 9: {
      await go();
      move(0, 100);
      climb(g.peaks.corniceRidge);
      E();
      move(0, 60);
      await go([-320, -5350, 125, 10], 39);
      break;
    }
    case 10: {
      await go();
      path('IceCaves', 'descent');
      await go();
      if (g.storyState.items?.['ic.lock.level'] !== 2) {
        M([230, -3450], 170);
      } else {
        move([0, -3890], 260, 9, 'n');
        move(0, 16, 1, 'n');
      }
      M(
        [0, -3890, 200, 7, 'n'],
        [72, -4100, 110, 12, 'jn'],
        16,
        'e',
        [0, -4190, 120, 10],
        [0, -4440, 161, 8, 'jn'],
        [120, -4500],
        'e',
        45,
      );
      path('IceCaves', 'exit');
      move([0, -5550]);
      break;
    }
    case 11: {
      move(0, 160);
      ice(10900, 283);
      ice(11000, 245);
      done();
      M([600, 510], [600, -80], [600, -520], [320, -740], [0, -740]);
      break;
    }
    case 12: {
      await go();
      if (melee && p.z < -3360 && !g.portal) {
        M([220, -3550, 140, 12], [220, -3880, 220, 12], 86);
        for (let j = 0; j < 5 && b.mode === 'play'; j++) {
          const guard = es().find((e) => d(e) < 340 && Math.abs(e.y - p.y) < 60);
          if (!guard) break;
          move(guard, 145, 45);
          move(0, 95);
        }
      }
      if (!g.storyState.flags['ih.cart'] || !g.storyState.flags['ih.workers.safe']) break;
      if (!melee) M([220, -3880], 177);
      for (let i = 0; i < 3 && b.mode === 'play' && !g.storyState.flags['ih.line.open']; i++) {
        const z = g.iron.sledZ + 104;
        if (p.z < z - 60) move([p.x < 0 ? -165 : 165, z], 210, 13, 's');
        move([0, z], 190, 8, 's');
        move(0, 14);
        const t = g.iron.clock % 5.5;
        if (t > 0.65 && t < 3.35) move(0, Math.ceil((3.35 - t) * 60));
        move([0, -4380], 420, 16, 's');
      }
      if (!g.storyState.flags['ih.line.open']) break;
      M([0, -4550, 164, 20, 'j']);
      path('IronHalls', 'exit');
      move(g.portal);
      break;
    }
    case 13: {
      path('GreatFurnace', 'entry');
      M([220, -1310], 'e');
      await story();
      M([0, -1750], [0, -2180], [210, -2080], 'e');
      await story();
      M(
        [0, -2200],
        [-695, -2700],
        [-1190, -2880],
        58,
        'e',
        [-955, -2890, 130, 10],
        [-914, -2690, 145, 10, 'jn'],
        [-1480, -2600],
        [-1920, -2720],
        [-2080, -3220],
        [-2040, -3510],
        'e',
        [-1780, -4080],
        [-750, -4120],
        [-1080, -3710],
        95,
        'e',
        210,
      );
      if (melee) {
        for (let j = 0; j < 4 && b.mode === 'play' && !g.furnace.evacuated; j++) {
          if (!g.furnace.escortActive) {
            if (p.z > -2800 && p.hp < p.maxHp * 0.7)
              M([0, -2200], [320, -2070], 82, [0, -2200], [-700, -2700]);
            M([-900, -3000], [-930, -3300], [-1130, -3740], 84, [-1130, -3740], 'e', 18);
          }
          for (let i = 0; i < 165 && g.furnace.escortActive && b.mode === 'play'; i++) {
            const e = es().find((t) => t.furnaceEscort) || es().find((t) => t.furnaceEscortWave);
            if (b.meta.classId === 'paladin' && e && d(e) < 255 && !(p.skillCd[1] > 0)) b.useSkill(1);
            const k = g.furnace.escortT;
            const next =
              k < 2 ? [-1150, -3080] : k < 8 ? [-620, -2650] : k < 14 ? [-335, -2390] : g.ironWorkers[1];
            move(e || next, 14, 40);
            move(0, e && d(e) < 75 ? 19 : 4);
          }
        }
        if (!g.furnace.evacuated) break;
      }
      if (melee && g.furnace?.evacuated && p.z > -3100) {
        M([0, -2210], [320, -2070], 83, [0, -2210], [-700, -2700], [-900, -3010], 80);
      } else M([-1120, -3130], 130, [-344, -2375], 325, [-567, -2440], 177, [-178, -2420], 148);
      M(
        [-700, -2700],
        [-1050, -3450],
        [-750, -4120],
        [0, -4520],
        [-235, -4740],
        82,
        [-260, -4940],
        [0, -5150, 340, 12],
      );
      if (melee && g.furnace?.evacuated) {
        // Stay on the plate while sidestepping shots. Chase the saboteurs
        // only after the water has reached the stopped machinery.
        for (let i = 0; i < 125 && !g.furnace.cooled && b.mode === 'play'; i++) {
          const a = (retries % 2 ? 1 : -1) * i * 0.53;
          move([98 * Math.cos(a), -5150 + 98 * Math.sin(a)], 19, 9, 's');
        }
      } else move(0, 845);
      M(
        [0, -4520],
        [850, -4450],
        [1300, -4020],
        [1557, -3915],
        190,
        [1330, -4060],
        [1910, -4390],
        [2160, -4870],
        311,
      );
      if (melee) {
        for (let i = 0; i < 4; i++) {
          const guard = es().find((e) => d(e) < 285 && Math.abs(e.y - p.y) < 80);
          if (!guard) break;
          move(guard, 150, 38);
          move(0, 85);
        }
      }
      M([2290, -5080], 'e');
      M(
        [2160, -4870],
        [1910, -4390],
        [1300, -4020],
        [940, -3630],
        [1320, -3100],
        [1010, -2360],
        [510, -2120],
        [210, -2080],
        'e',
      );
      await story();
      M(
        [0, -2200],
        [-700, -2700],
        [-1050, -3450],
        [-750, -4120],
        [0, -4520],
        [-260, -4940],
        [0, -5150],
        [0, -5506, 155, 8],
      );
      climb([
        [0, -5642, 160],
        [0, -5778, 180],
        [0, -5914, 200],
      ]);
      M([0, -6040], [0, -6835]);
      break;
    }
    case 14: {
      move(0, 169);
      b.useSkill(2);
      M([-350, 80, 350, 30], 'e', 10);
      forge(14500);
      if (!g.boss.dead) break;
      cut();
      M(73, [-400, -650], [-350, 100], [-400, 720]);
      path('FurnaceColossus', 'west');
      move(g.portal);
      break;
    }
    case 15: {
      await follow(37, 13);
      M([876, -726], [300, -320], 'e', 53, [-300, -840]);
      await follow(42, 15);
      if (g.voyage) sail(12500);
      if (!g.voyage && p.x < -1100) {
        M([-1390, -2420, 157, 16, 'j'], 'e', 45);
        await go();
        await go();
        if (g.voyage) sail(13000);
      }
      break;
    }
    case 16: {
      await go();
      break;
    }
    case 17: {
      cut();
      M(154, [0, -421, 354, 8, 'n']);
      hyd(3800);
      cut();
      move(0, 122);
      const bank = p.x < -175 ? -1 : 1;
      if (Math.abs(p.x) < 280) M([bank * 148, -412], [bank * 450, -412, 128, 17, 'jn']);
      M([bank * 555, -152], [bank * 810, -185], [bank * 624, -598], [bank * 310, -1120], [0, -1140]);
      break;
    }
    case 18: {
      if (!g.storyState.flags['pc.grace.met'] && p.z > 100)
        M([-320, 195], [-380, -320], [0, -760], [395, -950], [0, -1400], [-220, -1320]);
      await go();
      M([-420, -3650], 'e', 20, [-330, -3890], 'e', 30, [330, -4120], 'e', 61, [0, -4240], 'e', 88);
      move(g.portal);
      break;
    }
    case 19: {
      await go();
      break;
    }
    case 20: {
      cut();
      M(121, [0, 584], 'e');
      marble();
      cycle(26);
      if (!g.boss.dead) break;
      cut();
      move(0, 120);
      path('MarbleGuardian', 'east', 'orb');
      E();
      await story();
      done();
      break;
    }
    case 21: {
      if (!g.storyState.flags['cg.bridge.open']) {
        g.camYaw = Math.PI;
        path('CastleGates', 'landing');
        M([-760, -910], 'e');
        await story();
        path('CastleGates', 'yard');
        M(
          [-700, -3000],
          [-805, -3142, 155, 11],
          52,
          [-950, -3430, 110, 12, 'jn'],
          [-1050, -3390],
          'e',
          56,
          [-970, -3390],
          [-707, -3010, 180, 17, 'jn'],
          [0, -2780],
          [-120, -2850],
          'e',
          90,
        );
      }
      // The court bell is a supported alternative to the disguise route. Do not
      // follow an optional supply marker back over the drain after the bridge opens.
      if (g.storyState.flags['cg.bridge.open']) {
        if (!g.storyState.flags['cg.alarm'] && !g.storyState.flags['cg.entry']) {
          path('CastleGates', 'bridge');
          M([390, -4140], [410, -4530], [0, -4800], [-270, -4890], 'e', 40);
          await story();
        }
        // Keep moving across the court while the guard waves are active.
        for (let i = 0; i < 8500 && b.mode === 'play' && !g.storyState.flags['cg.entry']; i++) {
          const enemy = es().find((e) => e.castleWave);
          if (!enemy && g.castleGates.wave === 3) break;
          if (!enemy) {
            I.attack = false;
            I.jx = I.jz = 0;
            b.update(1 / 60);
            continue;
          }
          const a = (g.camYaw = Math.atan2(enemy.x - p.x, enemy.z - p.z));
          const angle = Math.atan2(p.z + 4530, p.x) + 0.72;
          const x = (melee ? enemy.x : 270 * Math.cos(angle)) - p.x,
            z = (melee ? enemy.z : -4530 + 275 * Math.sin(angle)) - p.z;
          const length = Math.hypot(x, z) || 1;
          I.jx = (-x * Math.cos(a) + z * Math.sin(a)) / length;
          I.jz = (-x * Math.sin(a) - z * Math.cos(a)) / length;
          I.attack = melee ? i % 5 !== 0 : i % 53 < 39;
          if (p.onGround && (melee ? d(enemy) > 115 && i % 45 === 0 : i % 2 === 0))
            I.jump = I.jumpEdge = true;
          else if (p.vy < 0) I.jump = false;
          if (
            i % 14 === 0 &&
            d(enemy) < (melee ? 128 : 420) &&
            !(p.skillCd[0] > 0) &&
            p.mana > (melee ? 21 : 74)
          )
            b.useSkill(0);
          if (i % 18 === 0 && d(enemy) < 260 && !(p.skillCd[2] > 0) && p.mana > 38) b.useSkill(2);
          if (i % 60 === 5 && d(enemy) < 320 && !(p.skillCd[3] > 0) && p.mana > (melee ? 38 : 60))
            b.useSkill(3);
          if (melee && p.hp < p.maxHp * 0.58 && g.healpads?.[2]?.charge > 0.2) {
            const pad = g.healpads[2];
            move(pad, 450, 10, 's');
            move(0, 85, 10, 's');
            if (d(pad) > 40) break;
          }
          if (melee && d(enemy) < 85) {
            I.jx = retries % 2 === 0 ? 0.9 : -0.9;
            I.jz = d(enemy) > 55 ? -0.55 : 0.05;
          }
          if (melee && (enemy.meleeW > 0 || i % 72 === 3) && p.onGround && retries % 2 === 0)
            I.jump = I.jumpEdge = true;
          if (melee && enemy.meleeW > 0 && enemy.meleeW < 0.14 && p.onGround) I.jump = I.jumpEdge = true;
          if (
            melee &&
            !/charge|dash/.test(b.meta.classes[b.meta.classId].ch?.[4]) &&
            i % 9 === 2 &&
            d(enemy) < 110 &&
            !(p.skillCd[1] > 0) &&
            p.mana > 40
          )
            b.useSkill(1);
          if (!melee && d(enemy) < 105 && !(p.dodgeCdT > 0)) I.dodgeEdge = true;
          b.update(1 / 60);
        }
        I.attack = I.dodgeEdge = I.jump = I.jumpEdge = false;
        I.jx = I.jz = 0;
        if (g.castleGates.wave === 3 && !es().some((e) => e.castleWave))
          M([0, -4950], [0, -5150], [-350, -5150], 'e', 65);
        if (g.storyState.flags['cg.entry']) M([0, -5120], [0, -5580]);
      } else await go();
      break;
    }
    case 22: {
      if (b.meta.classId === 'bladedancer') saveMana = true;
      M([-170, 900], 105, [0, 936]);
      ascend(0, 30);
      M([1340, 50], 177, [940, 0]);
      ascend(30, 56);
      M([-350, -1190, 295, 17, 'jn'], 'e', [-143, -951]);
      ascend(63, 90);
      M([-1130, 80], 154, [-940, 0]);
      ascend(90, 120);
      M([180, 940], 119);
      ascend(123, 180);
      M([120, -1090], 98, [350, -1190], 'e', [0, -945]);
      saveMana = true;
      ascend(180, 231);
      saveMana = false;
      if (b.meta.classId === 'bladedancer' && p.y > 1870) {
        // A Blade Dancer needs the guards to swing before committing Riposte.
        // Stacking all three parries wastes two of the openings.
        saveMana = true;
        move([-200, 980], 200, 14, 'js');
        for (let k = 0; k < 420 && b.mode === 'play'; k++) {
          const guards = es().filter((t) => t.ascentGuard === 'summit');
          if (!guards.length) break;
          const target = guards.find((t) => t.type === 'royalarcanist') || guards[0];
          if (
            p.bdRiposte &&
            d(target) < 146 &&
            !(p.skillCd[1] > 0) &&
            p.x < -100 &&
            p.x > -610 &&
            p.z > 910 &&
            p.z < 1090
          )
            b.useSkill(1);
          if (
            !(p.bdParryT > 0) &&
            !(p.invuln > 0) &&
            (guards.some((t) => t.meleeW > 0 && d(t) < 130) || d(target) < 94)
          ) {
            const slot = [2, 3, 0].find((j) => !(p.skillCd[j] > 0));
            if (slot != null) b.useSkill(slot);
          }
          const pad = g.healpads.find((pad) => pad.y === 2000 && pad.charge > 0.1);
          if (pad && p.hp < p.maxHp * 0.6 && d(pad) < 340) move(pad, 9, 8, 's');
          else {
            if (p.onGround && !(p.bdParryT > 0) && guards.some((t) => t.meleeW > 0 && t.meleeW < 0.2))
              I.jumpEdge = I.jump = true;
            move(target, 8, 37, 's');
          }
          move(0, 7, 10, 's');
        }
        saveMana = false;
      } else {
        b.useSkill(2);
        ascend(231, 235);
        b.useSkill(3);
      }
      M(
        105,
        [-620, 1050],
        retries % 2 ? 120 : 352,
        [-200, 980, 206, 18, 'j'],
        retries % 2 ? 84 : 370,
        [-430, 1010],
        retries % 2 ? 190 : 640,
        [0, 1090],
        'e',
        84,
      );
      if (!g.portal && b.mode === 'play') {
        await follow(16, 15);
      }
      move(g.portal);
      break;
    }
    case 23: {
      move(0, 180);
      await story();
      M([530, 638, 250, 13, 'n']);
      king1(24400);
      move(0, 32);
      await story();
      move(0, 334);
      king2(17400);
      move(0, 401);
      await story();
      move(0, 4);
      // The sword charge requires separate presses. Holding the attack input
      // leaves the encounter waiting at one HP, even after winning both fights.
      if (g.boss?.akStage === 'charge') {
        document.querySelector('[data-charge-start]')?.click();
        for (let i = 0; i < 66 && g.boss.akCharge?.state === 'charging'; i++) {
          document
            .querySelector('[data-charge-press]')
            ?.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
          for (let j = 0; j < 8; j++) b.update(1 / 60);
        }
        move(0, 600);
        await story();
        move(0, 4);
      }
      break;
    }
  }
  return [
    st(),
    g.boss && [~~g.boss.hp, ~~g.boss.maxHp],
    btn().slice(-2),
    p.allocation,
    b.meta.classes[b.meta.classId]?.rank,
    g.briarMill && [g.briarMill.x, g.briarMill.z, g.briarMill.offset, g.briarMill.latched],
  ];
}
