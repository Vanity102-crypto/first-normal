// Checking a level while you make it. The autopilot flies it once without drawing it, then has a few goes at every ring you put down
// that it flew past, the way a person would: steering for it and holding on or letting go to meet it. A ring nobody can get through is marked.
// It also looks at each thing where it stands: a ring half in the ground, a creature under water or on a cliff, a thing past the end.
// Plain numbers only, so it runs in a worker (checkw.js) and in node for the built-in levels.
import { WORLDS, MADE } from './worlds.js';
import { amp, height, sea, slope, water } from './terrain.js';
import { build, long, pathX, LEN } from './course.js';
import { newState, step, pilot, FLOAT_G, FALL_G, DT, BEASTS } from './sim.js';
import { apply, KIT } from './levels.js';
import { NONE, weights } from './sections.js';
import { above } from './tide.js'; // water you can not go through, and water that moves: the droplet reads it through sim.js lid
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ss = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
// the water holds you up and space lets go a little. The same as Deep.move in deep.js, without the splashes
export function deep(p, w, k) {
  if (!w.sec) return; const Q = w.sec(p.s), lv = Q[10] > 0.5 ? Q[9] : NONE; weights(w.parts, p.s - amp.s0, k); let gr = 0; w.parts.forEach((q, i) => { gr += q.q.grav * k[i]; });
  const g = p.fall ? FALL_G : FLOAT_G, d = lv - p.y;
  if (lv > NONE + 1 && d > 0) { const want = p.fall ? 20 : -(w.own ? 17 : 30) * ss(d / 3.5), dr = Math.exp(-DT * (p.fall ? 0.9 : 1.6)); p.vy += (g - want) * DT; p.vy *= dr; p.vx *= Math.exp(-DT * 0.8); if (p.vs < 46) p.vs += (46 - p.vs) * DT * 1.2; p.vs *= Math.exp(-DT * 0.05); p.water = Math.min(1, p.water + DT * 0.06); }
  else if (gr < 0.999 && !p.grounded && !p.ride) p.vy += g * (1 - gr) * DT;
}
// set the ground to a level, the way the game does when you fly it
export function ready(l, s0 = MADE * LEN) { const w = apply(l); Object.assign(amp, { a: w.land, b: w.land, s0, w: 900, sec: w.sec }); sea.t = 0; return w; }
export const start = (w, s0, at = 0) => { const q = newState(s0 + at); q.x = pathX(q.s); q.y = Math.max(height(q.x, q.s) + 34, above(q.s) + 20); q.sky = w.sky ? 1 : 0;
  if (w.high && !at) { let g = -1e9; for (let d = 0; d < 1800; d += 60) g = Math.max(g, height(pathX(q.s + d), q.s + d)); q.y = g + 640; q.vy = -4; q.vs = Math.max(q.vs, 125); q.boost = 1.6; q.water = Math.max(q.water, 0.7); q.grounded = false; } return q; };
const copy = (o) => JSON.parse(JSON.stringify(o));
// the autopilot from the title screen: falls when it pays, steers for the next ring and round anything that hurts
export function auto(q, it, c, inp, w) {
  inp.fall = pilot(q) && !q.lift; inp.boost = q.water >= 1 && !q.fall && Math.round(q.t * 10) % 120 < 2; let t = null;
  for (let i = c.i; i < it.length; i++) { const o = it[i]; if (o.s > q.s + 170) break; if (o.on && o.s > q.s + 14 && o.t === 'gate' && Math.abs(o.x - q.x) < 90) { t = o; break; } }
  inp.steer = t ? clamp((t.x - q.x) / 14, -1, 1) : clamp((pathX(q.s + 60) - q.x) / 20, -1, 1);
  for (let i = c.i; i < it.length; i++) { const o = it[i]; if (o.s > q.s + 110) break; if (o.on && (o.t === 'spire' || o.t === 'stone' || o.t === 'beam') && o.s > q.s && Math.abs(o.x - q.x) < o.r + 6) inp.steer = o.x > q.x ? -1 : 1; }
  if (w.sec) { const Q = w.sec(q.s); if (Q[10] > 0.5 && q.y < Q[9] - 2) inp.fall = false; } // under water it comes back up for air
}
// someone going for one ring: steer at it, and hold on or let go so as to cross its line at its height. Far off it flies like the autopilot.
// With help (rising air or a tunnel of wind before the ring) it goes through that first, and only turns for the ring once it is high enough
function seek(q, o, far, boost, help, w) {
  const inp = { steer: 0, fall: false, boost: false, dash: 0, aim: 0 };
  if (help && q.s < help.s + (help.D || help.r * 0.6)) { inp.steer = clamp((help.x - q.x) / 10, -1, 1); inp.fall = help.t === 'tunnel' ? false : Math.abs(help.s - q.s) > 260 && pilot(q); return inp; }
  const ds = o.s - q.s, T = ds / Math.max(q.vs, 20); inp.steer = clamp((o.x + (o.x - q.x) * 0.15 - q.x) / 12, -1, 1);
  if (help && q.lift && q.y < o.y + 0.5 * FLOAT_G * T * T * 0.8) return inp; // ride it up as far as it is needed
  if (T > far) { if (!help) inp.fall = pilot(q) && !q.lift; else if (help.how) { inp.fall = help.how === 1 && !q.lift; inp.aim = 1; } if (!help || help.how) return inp; }
  // which way of holding on gets there at the right height: floating, a slow sink with the nose up, a plain drop, or a dive
  const aim = o.y + (o.up ? 0 : -o.r * 0.15), Q = w?.sec ? w.sec(o.s) : null, lv = Q && Q[10] > 0.5 ? Q[9] : NONE; let best = 1e9;
  for (const [f, a] of [[0, 0], [1, 1], [1, 0.5], [1, 0], [1, -1]]) { if (f && q.lift) continue; const e = Math.abs(fly1(q, T, f, a, lv) - aim); if (e < best - 0.5) { best = e; inp.fall = !!f; inp.aim = a; } }
  if (boost && fly1(q, T, 0, 0, lv) < aim - o.r * 0.5 && q.water > 0.45 && T < 2.2) { inp.boost = true; inp.fall = false; } return inp;
}
// how high you would be in T seconds, holding on one way the whole time. Like sim.js and deep(), without the ground. lv is the water level, if any
function fly1(q, T, f, a, lv = NONE) { let y = q.y, vy = q.vy; const h = 0.05, g = f ? FALL_G * (a < 0 ? 1 - 0.9 * a : 1 - 0.55 * a) : FLOAT_G, sink = a > 0 ? 95 - 86 * Math.pow(a, 0.55) : 95 - 55 * a, k = 1 - Math.exp(-h * (a > 0 ? 1 + 5 * a : 1)); if (f && !q.fall && !q.grounded && y > lv) vy -= 8 * (a < 0 ? 1 - a : 1 - 0.75 * a);
  for (let t = 0; t < T; t += h) { if (y < lv) { vy += (f ? FALL_G - 20 - g : 17 * ss((lv - y) / 3.5)) * h; if (f && vy < -sink) vy += (-sink - vy) * k; vy *= Math.exp(-h * (f ? 0.9 : 1.6)); } else { vy -= g * h; if (f && vy < -sink) vy += (-sink - vy) * k; } y += vy * h; } return y; }
// one try at a ring from a moment of the autopilot's flight. True if it went through
function attempt(w, snap, all, o, far, boost, k, help) {
  const q = copy(snap.q), lo = snap.s - 700, it = all.filter((x) => x.s > lo && x.s < o.s + 120).map(copy), mine = it.find((x) => x.id === o.id), h = help && Object.assign(it.find((x) => x.id === help.id) || {}, { how: help.how }), c = { i: 0 }, opt = { wet: w.wet > 0.5 }; if (!mine) return false;
  let hit = false; const ev = (n, d) => { if (n === 'gate' && d === mine) hit = true; }; let inp = null;
  for (let n = 0; n < 1500 && q.s < o.s + 8 && !hit; n++) { if (n % 6 === 0) { inp = seek(q, mine, far, boost, h, w); if (w.sec) opt.wet = w.sec(q.s)[8] > 3; } step(q, inp, it, c, ev, opt); deep(q, w, k); }
  return hit;
}
// lowest and highest ground under a circle
const span = (x, s, R) => { let lo = height(x, s), hi = lo; for (let i = 0; i < 8; i++) { const a = i * 0.785, h = height(x + Math.cos(a) * R, s + Math.sin(a) * R); lo = Math.min(lo, h); hi = Math.max(hi, h); } return [lo, hi]; };
// what is wrong with one thing where it stands, if anything. o is laid out the way course.js lays it out. solid: the scenery it could be standing in
export function trouble(w, o, solid, s0, len) {
  const s = o.s, lake = w.sec ? w.sec(s) : null, lv = lake && lake[10] > 0.5 ? lake[9] : NONE;
  if (s > s0 + len - 40) return 'end';
  if (o.t === 'gate' || o.t === 'stone') { const [, hi] = water(s) > 0 ? [0, height(o.x, s)] : span(o.x, s, o.r * 0.8); if (o.y - o.r * 0.6 < hi) return 'low'; } // out on the sea it rides the wave under its middle
  if (o.t === 'beast') { const B = BEASTS[o.k]; if (!B) return null; const g = height(o.x, s);
    if (!B.fly && lv > g + B.y * o.z + B.ry * o.z * 0.5 && o.k !== 'turtle' && o.k !== 'serpent') return 'wet';
    if (!B.fly) { const R = B.r * o.z * (B.big ? 1.6 : 1.2), [lo, hi] = span(o.x, s, R); if (hi - lo > (B.big ? Math.max(6, B.ry * o.z * 0.9) : Math.max(10, R * 1.5))) return 'steep'; }
    if (!B.fly && solid.some((r) => r !== o && Math.hypot(r.x - o.x, r.s - s) < (r.t === 'ruin' ? r.r * 0.7 : r.r * 1.5) + B.r * o.z * 0.6)) return 'inside'; }
  return null;
}
export const solids = (it) => it.filter((o) => o.t === 'ruin' && !o.big || o.t === 'spire');
// what is wrong with each thing you put down
function look(w, it, l, s0) { const out = [], len = long(w), solid = solids(it); for (const o of it) { if (o.mine == null) continue; const k = trouble(w, o, solid, s0, len); if (k) out.push([o.mine, k]); } return out; }
// the whole check. what: 'look' only looks, anything else flies too
export function check(l, o = {}) {
  const s0 = o.s0 ?? MADE * LEN, w = ready(l, s0), all = build(w, s0, 5000 + (l.seed || 1) * 13), res = { len: long(w), issues: look(w, all, l, s0) };
  if (o.what === 'look' || w.boss) return Object.assign(res, { done: true, t: 0, hurt: 0, rings: 0, took: [], miss: [], skip: 1 }); return fly(w, all, s0, res, o);
}
// a main world, the way it is laid out from the menu: for checking the courses themselves
export function checkWorld(i, o = {}) { const W = WORLDS[i], s0 = i * LEN; Object.assign(amp, { a: W.land, b: W.land, s0, w: 900, sec: null }); sea.t = 0; return fly(W, build(W, s0, 1000 + i * 77), s0, { len: long(W), issues: [] }, o); }
function fly(w, all, s0, res, o) {
  const len = res.len, k = []; Object.assign(res, { done: false, t: 0, hurt: 0, rings: 0, took: [], miss: [] });
  // the autopilot's own flight, with where it was every half second
  const it = all.map(copy), q = start(w, s0), c = { i: 0 }, inp = { fall: false, steer: 0, dash: 0, boost: false, aim: 0 }, opt = { wet: w.wet > 0.5 }, snaps = [], took = new Set();
  const ev = (n, d) => { if (n === 'gate') took.add(d.id); else if (n === 'hurt') res.hurt++; };
  for (let n = 0; n < 60000 && q.s < s0 + len - 40; n++) { if (n % 12 === 0) { auto(q, it, c, inp, w); if (w.sec) opt.wet = w.sec(q.s)[8] > 3; } if (n % 60 === 0) snaps.push({ s: q.s, q: copy(q) }); step(q, inp, it, c, ev, opt); deep(q, w, k); if (q.dead) break; }
  res.done = q.s >= s0 + len - 40 && !q.dead; res.t = +q.t.toFixed(2);
  // then every ring it missed, a few ways, from a little way back
  const rings = all.filter((x) => x.t === 'gate' && (o.every || x.mine != null) && x.s < s0 + len - 40); res.rings = rings.length;
  const key = (r) => r.mine ?? 'c' + r.id; for (const r of rings) { if (took.has(r.id)) { res.took.push(key(r)); continue; } let ok = false;
    const snap = (S) => { let j = snaps.length - 1; while (j > 0 && snaps[j].s > S) j--; return snaps[j]; };
    // rising air or wind just before it, that reaches as high as it is
    const help = all.filter((h) => (h.t === 'lift' && h.s < r.s - 20 && h.s > r.s - 700 || h.t === 'tunnel' && h.s + h.D < r.s && h.s + h.D > r.s - 600) && Math.abs(h.x - r.x) < 320).sort((a, b) => b.s - a.s).slice(0, 2);
    // and as a last go, from the line a little way back at an ordinary speed, the way most people come in
    const plain = (S) => { const q = start(w, s0, S - s0); q.x = pathX(S); q.y = height(q.x, S) + 24; q.vs = 85; q.water = 0.6; q.grounded = false; return { s: S, q }; };
    for (const h of help) { const sn = snap(h.s - 3 * 60); if (sn) for (const [far, how] of [[1.6, 0], [2.6, 0], [1.2, 1], [1.2, 2], [2.2, 1]]) if (attempt(w, sn, all, r, far, true, k, { ...h, how })) { ok = true; break; } if (ok) break; }
    if (!ok) for (const back of [3.2, 1.8, 5]) { const sn = snap(r.s - back * 70); if (!sn) continue;
      for (const [far, b] of [[1.4, true], [2.6, true], [1.4, false], [9, true]]) { if (attempt(w, sn, all, r, far, b, k)) { ok = true; break; } } if (ok) break; }
    if (!ok) for (const h of help) { for (const [far, how] of [[1.6, 0], [1.2, 1], [1.2, 2]]) if (attempt(w, plain(h.s - 260), all, r, far, true, k, { ...h, how })) { ok = true; break; } if (ok) break; }
    if (!ok) for (const back of [260, 420]) { if (attempt(w, plain(r.s - back), all, r, 1.6, true, k)) { ok = true; break; } }
    (ok ? res.took : res.miss).push(key(r)); if (!ok && o.every) res.where = (res.where || []).concat([[Math.round(r.s - s0), Math.round(r.y - height(r.x, r.s)), Math.round(r.r), r.up ? 1 : 0]]); }
  return res;
}
