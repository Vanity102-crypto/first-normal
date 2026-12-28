// Levels that lay themselves out, for a first go in the maker, and rings laid along a flight that has really been flown.
// The game's own pilot flies what is there so far, and rings only go where that flight went, so every one of them can be reached.
import { WORLDS, MADE } from './worlds.js';
import { LEN, build, pathX, rng } from './course.js';
import { step } from './sim.js';
import { height } from './terrain.js';
import { ready, start, deep, auto, trouble, solids, check } from './check.js';
import { clean, SHAPES } from './levels.js';
import { LOOKS, TURNS } from './air.js';
const cl = (v, a, b) => Math.max(a, Math.min(b, v)), S0 = MADE * LEN, px = (at) => pathX(S0 + at), shape = (n) => SHAPES.find(([k]) => k === n)[1].slice();
// where one flight is at every metre: [x, height over the ground, how fast it climbs]. It moves the ground about (amp), so whoever calls this lays the land again after
export function trace(l, from = 0, upto = l.len) {
  const w = ready(clean(l), S0), it = build(w, S0, 5000 + (l.seed || 1) * 13), q = start(w, S0, from), c = { i: 0 }, inp = { fall: false, steer: 0, dash: 0, boost: false, aim: 0 }, k = [], T = [], opt = { wet: w.wet > 0.5 };
  for (let n = 0; n < 40000 && q.s < S0 + Math.min(l.len - 40, upto + 30) && !q.dead; n++) { if (n % 12 === 0) { auto(q, it, c, inp, w); if (w.sec) opt.wet = w.sec(q.s)[8] > 3; } step(q, inp, it, c, () => {}, opt); deep(q, w, k); const a = Math.round(q.s - S0); if (T[a] == null) T[a] = [q.x, q.y - height(q.x, q.s), q.vy]; }
  let last = T.find(Boolean) || [0, 20, 0]; for (let i = 0; i <= l.len; i++) last = T[i] ||= last; return T;
}
// how high a ring has to be so none of it is in the ground
const clear = (x, at, h, z) => { const s = S0 + at, g = height(x, s), R = 13 * z; let hi = g; for (let i = 0; i < 12; i++) hi = Math.max(hi, height(x + Math.cos(i * 0.5236) * R, s + Math.sin(i * 0.5236) * R)); return Math.max(h, hi - g + R * 0.72); };
const along = (l, T, a, b, gap, up) => { const out = []; for (let at = a; at <= b && at < l.len - 120; at += gap) { const [x, h] = T[Math.round(at)], X = Math.round(cl(x, -600, 600)); out.push([up ? 'u' : 'g', X, Math.round(at), Math.round(cl(clear(X, at, h, 1), 13, 390)), 1, 100]); } return out; };
// rings along the flight from a to b, a little apart
export const rings = (l, a, b, gap = 95, up) => along(l, trace(l, Math.max(0, a - 160), b), a, b, gap, up);
// anything standing where it can not stand looks for a better place close by, and goes if there is none
function tidy(l) {
  const w = ready(clean(l), S0), it = build(w, S0, 5000 + l.seed * 13), sol = solids(it), out = new Set(); for (const o of it) { if (o.mine == null || o.t !== 'beast' || !trouble(w, o, sol, S0, l.len)) continue; const t = l.things[o.mine]; let ok = false;
    for (let k = 20; k <= 260 && !ok; k += 24) for (let i = 0; i < 10 && !ok; i++) { const a = i * 0.628 + k * 0.1, x = o.x + Math.cos(a) * k, s = o.s + Math.sin(a) * k; if (Math.abs(x) > 590 || Math.abs(x - pathX(s)) < (o.big ? 190 : 26) || s < S0 + 200 || s > S0 + l.len - 90) continue; if (!trouble(w, { ...o, x, s }, sol, S0, l.len)) { t[1] = Math.round(x); t[2] = Math.round(s - S0); ok = true; } } if (!ok) out.add(o.mine); }
  l.things = l.things.filter((_, i) => !out.has(i)); }
// a world, the shape of its land, what kind of place it is, skies that suit it, who lives there, what stands there
const PLACE = [
  { look: 0, land: 'Dunes', sky: ['Golden hour', 'Dawn', 'Dusk', ''], who: 'AIC', big: 'LM', ruin: '041' }, { look: 6, land: 'Hills', sky: ['Noon', 'Dawn', 'Golden hour', ''], who: 'BHCJ', big: 'M', ruin: '159' },
  { look: 2, land: 'Hills', sky: ['Violet dream', 'Northern lights', ''], who: 'CKHA', big: 'NM', ruin: '785' }, { look: 7, land: 'Mountains', sky: ['Dawn', 'Noon', 'Dusk', ''], who: 'DIH', big: 'N', ruin: '053' },
  { look: 4, land: 'Hills', sky: ['Moonlight', 'Northern lights', 'Lost in fog', ''], who: 'DCH', big: 'NM', ruin: '159' }, { look: 8, land: 'Flat tops', sky: ['Dusk', 'Golden hour', ''], who: 'BEIJ', big: 'L', ruin: '352' },
  { look: 3, land: 'Dunes', sky: ['Fire sky', 'Dusk', ''], who: 'EAI', big: 'L', ruin: '30' }, { look: 1, sea: { kind: 1, see: 1, under: 1, dep: 90, wat: 14, cl: 0.75, fish: 6, cor: 0.8, land: [6, 14, 0, 0, 0, 50, 0, 0, 0] }, sky: ['Dawn', 'Noon', 'Moonlight', ''], who: 'FKG', big: 'N', ruin: '6' },
  { look: 9, sea: { kind: 1, land: [4, 6, 0, 0, 0, 70, 0, 50, 42], ch: 0.2 }, sky: ['Dusk', 'Thunder', 'Dawn'], who: 'FKG', big: 'N', ruin: '6' }, { look: 5, sea: { kind: 4, grav: 0.5, pl: 2, rk: 0.4, st: 0.8, land: [6, 14, 0, 0, 30, 130, 0.5, 0, 0] }, sky: [''], who: 'AIK', big: 'L', ruin: '189' }];
const NAMES = [['Quiet', 'Long', 'Bright', 'Hollow', 'Slow', 'Far', 'Second', 'Silver', 'Sleeping', 'Early'], ['Morning', 'Drift', 'Shore', 'Lantern', 'Ridge', 'Tide', 'Ember', 'Garden', 'Horizon', 'Echo']];
export function surprise(seed = 1 + Math.floor(Math.random() * 9998)) {
  const R = rng(seed * 31 + 7), pick = (a) => a[Math.floor(R() * a.length)], r = (a, b) => a + (b - a) * R(), len = Math.round(r(36, 52)) * 100, A = pick(PLACE), two = R() < 0.4, B = two ? pick(PLACE.filter((q) => q !== A && !q.sea === !!A.sea)) || pick(PLACE) : null;
  const part = (q) => { const o = { look: q.look, day: 2, cloud: +r(0.7, 1.4).toFixed(2), land: q.land ? shape(q.land) : [5, 9, 0, 0, 0, 70, 0, 0, 0], kind: 0, ...q.sea }; const n = pick(q.sky), sk = LOOKS.find(([k]) => k === n); if (sk) o.air = { ...sk[1] }; return o; };
  const l = { name: `${pick(NAMES[0])} ${pick(NAMES[1]).toLowerCase()}`, line: '', len, seed: 1 + Math.floor(R() * 9998), fill: { r: 0, w: 0, a: 1, s: 1, t: 0 }, ...part(A), things: [], sec: B ? [{ at: Math.round(len * r(0.45, 0.58)), ...part(B) }] : [] };
  if (!two && !A.sea && R() < 0.5) { const t = pick(TURNS.slice(0, 4)); l.air = { ...t[1] }; l.eve = { ...t[2] }; }
  const put = (k, dx, at, up = 0, z = 1, a = 100) => l.things.push([k, Math.round(cl(px(at) + dx, -600, 600)), Math.round(at), Math.round(up), +z.toFixed(2), Math.round(a)]), side = () => (R() < 0.5 ? -1 : 1), place = (at) => (B && at > l.sec[0].at ? B : A);
  // four beats: a run of rings, something that lifts you, a stretch with something in the way, and a last run in
  const lift = r(0.24, 0.32) * len, high = place(lift).sea?.kind !== 4 && R() < 0.8; if (high) put('l', 0, lift, 0, 1.1, r(40, 80)); else put('t', 0, lift, 20, 1, r(20, 70));
  const mid = r(0.55, 0.66) * len, Q = place(mid); if (Q.sea?.kind === 4) { put('Q', 120, mid, 180, 1, 60); put('O', 330 * side(), mid + 300, 260, 1.3, r(0, 290)); } else if (Q.sea) { put('v', 60 * side(), mid, 0, 1); put('p', 0, mid + 320, 0, 1, 90); } else for (let i = 0; i < 6; i++) put('s', (i % 2 ? 1 : -1) * r(30, 62), mid + i * 55, 0, r(0.8, 1.5));
  for (const at of [r(0.12, 0.2) * len, r(0.42, 0.5) * len, r(0.76, 0.86) * len]) { const P = place(at), k = pick([...P.who]), sd = side(), n = 2 + Math.floor(R() * 3); for (let i = 0; i < n; i++) put(k, sd * r(34, 80), at + i * r(22, 40), 0, r(1, 1.6)); }
  { const at = r(0.35, 0.5) * len, P = place(at), k = pick([...P.big]); put(k, side() * r(230, 330), at, 0, { L: 6, M: 4.4, N: 4.5 }[k]); } for (const at of [0.2, 0.68]) { const P = place(at * len); put(pick([...P.ruin]), side() * r(70, 170), at * len, 0, r(1, 1.8), r(0, 299)); }
  tidy(l); const run = (a, b, gap, up) => l.things.push(...along(l, trace(l, 0, b), a, b, gap, up)); // one after the other, because every ring changes the flight after it
  run(250, 250 + 90 * (3 + Math.floor(R() * 3)), 90); run(lift + (high ? 170 : 440), lift + (high ? 170 : 440) + 360, 115); run(mid + 430, mid + 700, 130, true); run(len - 760, len - 260, 100); return clean(l);
}
// the same, and then the maker's own check over it: whatever that would mark is taken out again
export function ready1(seed) { const l = surprise(seed), r = check(l), out = new Set([...r.miss, ...r.issues.map(([n]) => n)]); l.things = l.things.filter((_, i) => !out.has(i)); return l; }
