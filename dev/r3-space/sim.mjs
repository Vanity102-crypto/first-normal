// flies a level in node: the game's own step, the space gravity of deep.js, and spacelay's move. bot: 'auto' (follows the path like the autopilot), 'human' (0.25 s late, dodges what it sees)
const J='/home/claude/r3-space/stillfall/play/js/';
const L=await import(J+'levels.js'), W=await import(J+'worlds.js'), S=await import(J+'spacelay.js'), T=await import(J+'terrain.js'), Sim=await import(J+'sim.js'), C=await import(J+'course.js'), SEC=await import(J+'sections.js');
const { DT, FLOAT_G, FALL_G } = Sim;
export function fly(lv, { bot = 'auto', from = 0, to = null, react = 0.25, log = false, chill = false, start = null, aimX = null, hold = null, free = false, trace = null } = {}) {
  const w = L.apply(L.clean(lv)), s0 = 10000; Object.assign(T.amp, { a: w.land, b: w.land, s0, w: 900, sec: w.sec }); const items = C.build(w, s0, 5000 + (w.seed || 1) * 13, false), cur = { i: 0 };
  S.sync(w, s0); const p = Sim.newState(s0 + from); p.x = C.pathX(p.s); p.y = T.height(p.x, p.s) + 34; if (start) { p.x = start.x; p.y = start.y; p.vy = start.vy ?? 0; p.vs = start.vs ?? p.vs; } const ev = [], E = (k, d) => ev.push([k, +(p.s - s0).toFixed(0), d?.k || d?.t || '']); const end = s0 + (to ?? w.len - 100);
  const hist = []; let dodge = null, minD = { rock: 1e9, bh: 1e9, sun: 1e9, moon: 1e9, com: 1e9 }, n = 0, wasT = 0; const input = { fall: false, steer: 0, boost: false, aim: 0 };
  const parts = w.parts, grav = (s) => { const k = SEC.weights(parts, s - s0, []); let g = 0; parts.forEach((q, i) => { g += q.q.grav * k[i]; }); return g; };
  const v = [0, 0, 0, 0];
  while (p.s < end && n < 120 * 400) { n++;
    hist.push({ x: p.x, y: p.y, s: p.s, vx: p.vx, vy: p.vy, vs: p.vs, t: p.t }); const lag = bot === 'human' ? Math.round(react / DT) : 0, seen = hist[Math.max(0, hist.length - 1 - lag)];
    if (n % 6 === 0) { input.fall = aimX != null ? false : Sim.pilot(p) && !p.lift; let tx = aimX ?? C.pathX(p.s + 60), ty = null;
      if (aimX == null) for (let i = cur.i; i < items.length; i++) { const o = items[i]; if (o.s > p.s + 170) break; if (o.on && o.s > p.s + 14 && o.t === 'gate' && Math.abs(o.x - p.x) < 80) { tx = o.x; break; } }
      if (bot === 'human') { // what it saw a moment ago: anything hard it would meet in the next 1.6 s if nothing changed, and which way is clear
        let thr = null; const H = []; for (const o of S.lay.B) { const ds = o.s - seen.s; if (ds > 900 || ds < -400) continue;
          if (o.k === 'belt') for (const r of o.rocks) H.push([(t) => S.rockAt(o, r, t, [0, 0, 0, 0]), r.r + 1.4]);
          else if (o.k === 'bh') H.push([() => [o.x, o.y, o.s], o.R * 3]); else if (o.k === 'sun') H.push([() => [o.x, o.y, o.s], o.R * 1.25]);
          else if (o.k === 'pl' && !o.far) { H.push([() => [o.x, o.y, o.s], o.R + 2]); for (const m of o.moons) H.push([(t) => S.moonAt(o, m, t, [0, 0, 0]), m.r + 1.6]); }
          else if (o.k === 'com' && !o.far) H.push([(t) => { const q = S.cometAt(o, t, [0, 0, 0, 0]); return q[3] > 0.3 ? q : [1e9, 1e9, 1e9]; }, o.r + 1.6]); }
        for (let tt = 0; tt <= 1.6 && !thr; tt += 0.1) { const px = seen.x + seen.vx * tt, py = seen.y + seen.vy * tt, ps = seen.s + seen.vs * tt; for (const [f, r] of H) { const q = f(seen.t + tt); const d = Math.hypot(px - q[0], py - q[1], ps - q[2]); if (d < r + 5) { thr = { cx: q[0], cy: q[1], r, tt }; break; } } }
        if (thr) { dodge = { x: seen.x + (seen.x >= thr.cx ? 1 : -1) * (thr.r + 25), up: seen.y >= thr.cy, until: p.t + 0.6 }; }
        if (dodge && p.t < dodge.until) { tx = dodge.x; input.fall = !dodge.up; if (dodge.up && p.water > 0.2 && !p.jet) input.boost = true; } }
      input.steer = free ? 0 : Math.max(-1, Math.min(1, (tx - p.x) / 14)); if (aimX == null && p.water > 0.95 && p.y - T.height(p.x, p.s) < 60 && n % 600 < 6) input.boost = true; }
    if (hold != null) p.vy = (hold - p.y) * 3;
    Sim.step(p, input, items, cur, E, { wet: false });
    const gr = grav(p.s); if (gr < 0.999 && !p.grounded && !p.ride) { const g = p.fall ? FALL_G : FLOAT_G; p.vy += Math.min(g, p.gNow ?? g) * (1 - Math.max(0, gr)) * DT; }
    S.move(p, E, chill); if (trace) trace(p, S.lay);
    for (const o of S.lay.B) { const ds = o.s - p.s; if (ds > 300 || ds < -300) continue;
      if (o.k === 'belt') for (const r of o.rocks) { S.rockAt(o, r, p.t, v); if (v[3] > 0.1) minD.rock = Math.min(minD.rock, Math.hypot(p.x - v[0], p.y - v[1], p.s - v[2]) - v[3]); }
      else if (o.k === 'bh') minD.bh = Math.min(minD.bh, Math.hypot(p.x - o.x, p.y - o.y, ds) / o.R); else if (o.k === 'sun') minD.sun = Math.min(minD.sun, Math.hypot(p.x - o.x, p.y - o.y, ds) - o.R); }
    if (!Number.isFinite(p.x + p.y + p.s + p.vs)) return { bad: true, at: p.s - s0 };
  }
  const hits = ev.filter(([k]) => k === 'bounce' || k === 'hurt' || k === 'nudge');
  return { done: p.s >= end, t: +p.t.toFixed(1), at: Math.round(p.s - s0), hits: hits.length, list: hits.slice(0, 12).map((e) => e.join(':')).join(' '), minD: Object.fromEntries(Object.entries(minD).map(([k, v]) => [k, +v.toFixed(1)])), gates: ev.filter(([k]) => k === 'gate').length };
}
