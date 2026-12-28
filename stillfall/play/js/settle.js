// Making sure what was laid out makes sense once it starts moving. A herd walks as one and keeps its spacing, nobody wanders into a ruin,
// a rock or a ring, the big ones look for ground flat enough to stand on, and nothing stands on a slope with half of its base in the air.
// It runs after the course is laid out and draws from its own seed, so the course itself (rings, lights, trouble) stays where it was.
import { height, ground, water } from './terrain.js';
import { BEASTS } from './sim.js';
import { rng, pathX } from './course.js';
// how far out each piece of scenery reaches near the ground, for its size (see view.js for how each one is scaled)
const FOOT = { ruin1: 0.3, ruin2: 0.6, ruin3: 0.25, dish: 0.26, tree: 0.08, lattice: 0.41, pillars: 0.4, ribs: 0.3, shards: 0.42, barrels: 0.47, steps: 0.41, rings: 0.28 };
const foot = (o) => o.t === 'ruin' ? (o.k === 'ruin0' ? o.r * 1.1 : o.h * (FOOT[o.k] ?? 0.3)) : o.t === 'spire' ? o.r * 1.5 : o.t === 'echo' ? o.r * 0.8 : o.t === 'node' ? o.r * 0.55 : o.t === 'lift' ? 9 : o.r;
const rough = (x, s, R) => { let lo = 1e9, hi = -1e9; for (let k = 0; k < 12; k++) { const a = k * 0.5236, h = height(x + Math.cos(a) * R, s + Math.sin(a) * R); lo = Math.min(lo, h); hi = Math.max(hi, h); } return hi - lo; };
const body = (o) => { const B = BEASTS[o.k]; return B.r * o.z * (1 + Math.min(B.L, 1.8)) * 0.5; };
const top = (o) => { const B = BEASTS[o.k]; return B.fly ? B.fly[1] + B.ry * o.z : (B.y + B.ry) * o.z + (B.hop || 0) * o.z; };
// how much of a thing may go under the ground on the low side before it is better moved: a share of how tall it is
const deep = (o) => o.t === 'node' ? 1.4 : o.t === 'spire' ? Math.max(4, o.h * 0.2) : o.t === 'echo' ? 12 : (o.h || 60) * (o.big ? 0.15 : 0.25);
function sit(o, R) {
  const F = o.t === 'node' ? 5 : foot(o), top = (x, s) => { let lo = 1e9, hi = -1e9; for (let k = 0; k < 10; k++) { const a = k * 0.6283, h = ground(x + Math.cos(a) * F, s + Math.sin(a) * F); lo = Math.min(lo, h); hi = Math.max(hi, h); } const c = ground(x, s); return [Math.min(lo, c), Math.max(hi, c)]; };
  let [lo, hi] = top(o.x, o.s);
  if (R && o.t === 'ruin' && hi - lo > deep(o)) { const px = pathX(o.s), sd = Math.sign(o.x - px) || 1, n = o.big ? 18 : 14, far = o.big ? 300 : Math.max(40, F * 1.6); let best = hi - lo, bx = o.x, bs = o.s;
    for (let i = 0; i < n; i++) { const x = o.x + sd * far * R(), s = o.s + (R() * 2 - 1) * far, [a, b] = top(x, s), q = b - a + Math.hypot(x - o.x, s - o.s) * 0.01; if (q < best) { best = q; bx = x; bs = s; lo = a; hi = b; } }
    o.x = bx; o.s = bs; }
  // stand on the lowest ground under it, and a little into it so the edge does not show, but never sink more than a share of it under the middle
  const y = Math.max(lo, ground(o.x, o.s) - deep(o)) - (o.t === 'node' ? 0.3 : o.t === 'spire' ? 0.5 : Math.min(1.5, (o.h || 60) * 0.01)), k = o.y - y; o.y = y; if (o.h && k > 0) o.h += k;
}
// all at once, or (settling) with places to stop on the way, see builder() in course.js
export function settle(out, seed) { const g = settling(out, seed); let r; do r = g.next(); while (!r.done); return r.value; }
export function* settling(out, seed) {
  const R = rng(seed * 7 + 4242), r = (a, b) => a + (b - a) * R(), sea = out.some((o) => o.hy != null), Rs = rng(seed * 7 + 4343);
  // scenery sits down into the slope it is on, on the ground as it is drawn, so no side of its base hangs in the air.
  // Where the slope is too steep for that (a mesa edge, the side of a range) a ruin first looks a little further out and along for a gentler place
  for (const o of out) if ((o.t === 'ruin' || o.t === 'echo' || o.t === 'spire' || o.t === 'node') && !o.sat && o.mine == null && !(water(o.s) > 0)) { o.sat = 1; sit(o, Rs); yield; }
  // what was put down in the maker stays where it was put, and only sits into the slope
  for (const o of out) if ((o.t === 'ruin' || o.t === 'echo' || o.t === 'spire' || o.t === 'node') && !o.sat && o.mine != null && !(water(o.s) > 0)) { o.sat = 1; sit(o, null); yield; }
  // the animals, a herd at a time
  const G = new Map(); for (const o of out) if (o.t === 'beast' && o.hg != null && BEASTS[o.k]) { if (!G.has(o.hg)) G.set(o.hg, []); G.get(o.hg).push(o); }
  const gs = [...G.values()].map((m) => { const B = BEASTS[m[0].k], j = B.big ? 0 : 2.5, c = m[0];
    // spread out enough that two never stand in the same place
    for (let it = 0; it < 24; it++) { let moved = false; for (let a = 0; a < m.length; a++) for (let b = a + 1; b < m.length; b++) { const p = m[a], q = m[b], need = (body(p) + body(q)) * 1.05 + j * 2; let dx = q.x - p.x, ds = q.s - p.s, d = Math.hypot(dx, ds); if (d >= need) continue; if (d < 0.01) { dx = Math.cos(q.ph); ds = Math.sin(q.ph); d = 1; } const k = (need - d) / d, w = a === 0 ? 1 : 0.5; q.x += dx * k * w; q.s += ds * k * w; if (a) { p.x -= dx * k * 0.5; p.s -= ds * k * 0.5; } moved = true; } if (!moved) break; }
    for (const o of m) { o.wp = c.ph; o.j = j; } const e = Math.max(...m.map((o) => Math.hypot(o.x - c.x, o.s - c.s) + body(o))) + j;
    return { m, B, c, e, go: B.go, min: B.go * 0.35, top: Math.max(...m.map(top)), big: !!B.big, pin: m.some((o) => o.pin) }; });
  // a herd would rather walk somewhere else than stand still, so it moves first (up to a point) and only then wanders less
  const shift = (g, dx, ds) => { for (const o of g.m) { o.x += dx; o.s += ds; } g.moved += Math.hypot(dx, ds); }, away = (g, dx, ds, d, want) => { const k = Math.min(want, Math.max(0, (g.pin ? 10 : 140) - g.moved)) / d; if (k > 0) shift(g, dx * k, ds * k); return k * d; };
  for (const g of gs) g.moved = 0;
  // the big ones look for ground that is flat enough to stand on
  for (const g of gs) { if (!g.big || g.B.fly || g.pin) continue; const c = g.c, lim = g.B.ry * c.z * 0.55, rad = g.e * 0.7 + g.go * 0.5; let best = rough(c.x, c.s, rad); if (best <= lim) continue; let bx = 0, bs = 0;
    for (let i = 0; i < 32; i++) { if (i % 8 === 0) yield; const dx = r(-380, 380), ds = r(-200, 200), q = rough(c.x + dx, c.s + ds, rad) + Math.hypot(dx, ds) * 0.02; if (q < best) { best = q; bx = dx; bs = ds; } } shift(g, bx, bs); }
  // the things in the way: scenery, the columns of rising air, and rocks and rings low enough to walk into
  yield; const st = out.filter((o) => (o.t === 'ruin' && !o.big) || o.t === 'spire' || o.t === 'echo' || o.t === 'node' || o.t === 'stone' || o.t === 'gate' || o.t === 'cipher' || o.t === 'lift').map((o) => ({ x: o.x, s: o.s, f: foot(o), up: o.t === 'stone' || o.t === 'gate' || o.t === 'cipher' ? o.y - (sea ? -1e9 : height(o.x, o.s)) - o.r : 0 }));
  for (let pass = 0; pass < 5; pass++) { yield;
    for (const g of gs) for (const o of st) { if (o.up > g.top || Math.abs(o.s - g.c.s) > 900) continue; const dx = g.c.x - o.x, ds = g.c.s - o.s, d = Math.hypot(dx, ds) || 0.01; let room = d - g.e - o.f; if (room >= g.go) continue; room += away(g, dx, ds, d, g.go - room + 1); if (room >= g.go) continue; g.go = Math.max(g.min, room); if (room < g.min) shift(g, dx / d * (g.min - room + 1), ds / d * (g.min - room + 1)); }
    for (let a = 0; a < gs.length; a++) for (let b = a + 1; b < gs.length; b++) { const A = gs[a], B = gs[b], dx = B.c.x - A.c.x, ds = B.c.s - A.c.s; if (Math.abs(ds) > 900) continue; const d = Math.hypot(dx, ds) || 0.01; let room = d - A.e - B.e; if (room >= A.go + B.go) continue; const M = A.e > B.e ? B : A, sg = M === B ? 1 : -1; room += away(M, dx * sg, ds * sg, d, A.go + B.go - room + 1); if (room >= A.go + B.go) continue; const k = Math.max(0, room) / (A.go + B.go); A.go = Math.max(A.min, A.go * k); B.go = Math.max(B.min, B.go * k); const need = A.min + B.min - room; if (need > 0) shift(M, dx * sg / d * (need + 1), ds * sg / d * (need + 1)); } }
  // last word goes to the scenery: whatever the herds did to each other, nobody ends up inside a ruin
  for (const g of gs) for (const o of st) { if (o.up > g.top || Math.abs(o.s - g.c.s) > 900) continue; const dx = g.c.x - o.x, ds = g.c.s - o.s, d = Math.hypot(dx, ds) || 0.01, room = d - g.e - o.f; if (room >= g.go) continue; g.go = Math.max(g.min, room); if (room < g.min) shift(g, dx / d * (g.min - room + 1), ds / d * (g.min - room + 1)); }
  for (const g of gs) if (g.go < g.B.go) for (const o of g.m) o.go = g.go;
  return out;
}
