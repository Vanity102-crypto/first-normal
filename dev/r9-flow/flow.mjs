// How a world feels to travel, in numbers. No drawing. node flow.mjs [worlds, or all] [json out]
// Two pilots fly every world from the menu's start: quick (the autopilot, with boosts, going for rings) and slow (sees everything 0.35 s late,
// gets a third of its choices wrong, never boosts, wanders 40 m off the line). Then the slow one is set down at walking speed every 130 m and timed until it is quick again.
// flat: ground within a stretch 300 m long rises and falls less than FLAT m on the line. dull: seconds in which nothing happens (no ring, wind, creature, clean landing, long leap, or drop of 25 m, and no wind or current carrying you).
const J = new URL('../../stillfall/play/js/', import.meta.url).href, C = await import(J + 'course.js'), W = await import(J + 'worlds.js'), T = await import(J + 'terrain.js'), S = await import(J + 'sim.js');
const FLAT = 14, DULL = 4, FAST = 85, WALK = 52, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), copy = (o) => JSON.parse(JSON.stringify(o));
const lay = (w) => { const L = W.WORLDS[w], s0 = w * C.LEN; Object.assign(T.amp, { a: L.land, b: L.land, s0, w: 900, sec: null }); T.sea.t = 0; return [L, s0, C.build(L, s0, 1000 + w * 77)]; };
function steer(q, it, c, off, eager) { let t = null; if (eager) for (let i = c.i; i < it.length; i++) { const o = it[i]; if (o.s > q.s + 170) break; if (o.on && o.s > q.s + 14 && o.t === 'gate' && Math.abs(o.x - q.x) < 90) { t = o; break; } } let v = t ? clamp((t.x - q.x) / 14, -1, 1) : clamp((C.pathX(q.s + 60) + off - q.x) / 20, -1, 1);
  for (let i = c.i; i < it.length; i++) { const o = it[i]; if (o.s > q.s + 110) break; if (o.on && (o.t === 'spire' || o.t === 'stone' || o.t === 'beam') && o.s > q.s && Math.abs(o.x - q.x) < o.r + 6) v = o.x > q.x ? -1 : 1; } return v; }
export function fly(w, kind, at = 0, till = null, stop = null) {
  const [L, s0, all] = lay(w), it = all, len = C.long(L), q = S.newState(s0 + at), c = { i: 0 }, inp = { fall: false, steer: 0, dash: 0, boost: false }, opt = { wet: L.wet > 0.5 }, slow = kind !== 'quick', R = C.rng(77 + w * 13 + at);
  q.x = C.pathX(q.s); q.y = T.height(q.x, q.s) + (at ? 3 : 34); q.sky = L.sky ? 1 : 0; if (at) { q.vs = WALK; q.water = 0; } if ((q.sky || L.high) && !at) { let g = -1e9; for (let d = 0; d < 1800; d += 60) g = Math.max(g, T.height(C.pathX(q.s + d), q.s + d)); q.y = g + 640; q.vy = -4; q.vs = 125; q.boost = 1.6; q.water = 0.7; }
  const ev = [], log = []; const say = (n) => { if (['gate', 'lift', 'tunnel', 'clean', 'bounce', 'jet', 'pop', 'cipher', 'node', 'echo', 'stream'].includes(n)) ev.push([q.t, q.s - s0, n]); };
  let late = [], gust = 0, air = 0, hi = 0, wrong = 0, hurt = 0; const end = s0 + (till ?? len - 40);
  for (let k = 0; k < 90000 && q.s < end && q.t < 400; k++) {
    if (k % 12 === 0) { let f = S.pilot(q) && !q.lift; if (slow) { if (R() < 0.33 * 0.1 && wrong <= 0) wrong = 0.5; if (wrong > 0) { wrong -= 0.1; f = !f; } late.push(f); f = late.length > 3 ? late[late.length - 4] : false; } inp.fall = f; inp.boost = !slow && q.water >= 1 && !q.fall; inp.steer = steer(q, it, c, slow ? 40 * Math.sin(q.s / 400 + w) : 0, !slow || at > 0); }
    S.step(q, inp, it, c, (n, d) => { if (n === 'hurt') hurt++; say(n, d); }, opt);
    if (q.stream > 0.3 && k % 60 === 0) ev.push([q.t, q.s - s0, 'carried']);
    if (q.air > 1.6 && air <= 1.6) ev.push([q.t, q.s - s0, 'air']); air = q.air; hi = Math.max(hi, q.y); if (q.grounded) { if (hi - q.y > 25) ev.push([q.t, q.s - s0, 'drop']); hi = q.y; }
    if (k % 30 === 0) log.push([q.t, q.s - s0, Math.hypot(q.vs, q.vy), q.y - T.height(q.x, q.s)]);
    if (stop && stop(q)) return { t: q.t, ok: true, s: q.s - s0 }; }
  return { t: q.t, ev, log, hurt, s: q.s - s0, len };
}
export function relief(w) { const [L, s0] = lay(w), len = C.long(L), out = [], sd = []; const H = []; for (let s = 0; s <= len; s += 10) H.push(T.height(C.pathX(s0 + s), s0 + s));
  for (let a = 0; a + 300 <= len; a += 50) { const z = H.slice(a / 10, a / 10 + 31); let up = 0; for (let i = 1; i < z.length; i++) up += Math.max(0, z[i] - z[i - 1]); out.push([a, Math.max(...z) - Math.min(...z), up]); }
  // up and down across the way too: what is there to carve on, 120 m to each side
  for (let a = 0; a <= len; a += 100) { const x = C.pathX(s0 + a); let lo = 1e9, hi = -1e9; for (let d = -120; d <= 120; d += 12) { const h = T.height(x + d, s0 + a); lo = Math.min(lo, h); hi = Math.max(hi, h); } sd.push(hi - lo); } return { out, side: sd }; }
const join = (l, step, w) => { const r = []; for (const a of l) { const z = r[r.length - 1]; if (z && a <= z[1] + 1) z[1] = a + w; else r.push([a, a + w]); } return r; };
export function look(w) {
  const wet = W.WORLDS[w].land[8] > 3, rl = relief(w), flat = join(rl.out.filter((o) => o[1] < FLAT).map((o) => o[0]), 50, 300), len = C.long(W.WORLDS[w]), r = { name: W.WORLDS[w].name, len };
  const cov = new Set(); for (const [a, b] of flat) for (let s = a; s < b; s += 50) cov.add(s); r.flat = Math.round(cov.size * 50 / len * 100); r.flatAt = flat; const med = (l) => [...l].sort((a, b) => a - b)[l.length >> 1]; r.rise = Math.round(med(rl.out.map((o) => o[1]))); r.side = Math.round(med(rl.side));
  for (const k of ['quick', 'slow']) { const f = fly(w, k), v = f.log.map((o) => o[2]); let last = 0, ls = 0; const gaps = []; for (const e of [...f.ev, [f.t, f.s]]) { if (e[0] - last > DULL) gaps.push([Math.round(ls), Math.round(e[1]), +(e[0] - last).toFixed(1)]); last = e[0]; ls = e[1]; }
    const sec = gaps.reduce((a, g) => a + g[2], 0), low = f.log.filter((o) => o[2] < 70).length / f.log.length; const n = {}; for (const e of f.ev) n[e[2]] = (n[e[2]] || 0) + 1; r[k] = { t: +f.t.toFixed(1), v: Math.round(v.reduce((a, b) => a + b, 0) / v.length), low: Math.round(low * 100), dull: Math.round(sec / f.t * 100), gaps, n, hurt: f.hurt, air: Math.round(f.log.filter((o) => o[3] > 6).length / f.log.length * 100) }; }
  const back = []; for (let at = 260; at < len - 900; at += 130) { const f = fly(w, 'back', at, len - 40, (q) => Math.hypot(q.vs, q.vy) > FAST || q.t > 20); back.push([at, f.ok ? +f.t.toFixed(1) : 20]); } r.back = med(back.map((o) => o[1])); r.worst = Math.max(...back.map((o) => o[1])); r.stuck = back.filter((o) => o[1] > 6); r.stuckShare = Math.round(r.stuck.length / back.length * 100); return r; }
if (process.argv[1]?.endsWith('flow.mjs')) {
  const a = process.argv[2] || 'all', l = a === 'all' ? [0, 6, 1, 2, 7, 3, 8, 4, 9, 5, 10] : a.split(',').map(Number), out = [];
  console.log('world      flat%  rise side | quick: t  v slow% dull% air% | slow: t  v slow% dull% air% hurt | back to speed: median worst over6s%');
  for (const w of l) { const r = look(w), p = (v, n = 5) => String(v).padStart(n); out.push(r); console.log(r.name.padEnd(9), p(r.flat), p(r.rise), p(r.side), ' |', p(r.quick.t, 6), p(r.quick.v, 4), p(r.quick.low), p(r.quick.dull), p(r.quick.air), ' |', p(r.slow.t, 6), p(r.slow.v, 4), p(r.slow.low), p(r.slow.dull), p(r.slow.air), p(r.slow.hurt, 4), ' |', p(r.back), p(r.worst), p(r.stuckShare));
    if (process.env.V) { console.log('   flat', JSON.stringify(r.flatAt)); console.log('   dull quick', JSON.stringify(r.quick.gaps), 'slow', JSON.stringify(r.slow.gaps)); console.log('   stuck', JSON.stringify(r.stuck)); console.log('   ', JSON.stringify(r.quick.n), JSON.stringify(r.slow.n)); } }
  if (process.argv[3]) (await import('fs')).writeFileSync(process.argv[3], JSON.stringify(out));
}
