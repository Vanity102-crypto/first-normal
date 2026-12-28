// The wild ones that do not walk in herds. Things that hang on the cliffs, a ring of fliers that spins up the wind under it,
// and a long one that lives under the ground and only comes up at night. Where they are and what they do to you lives here,
// how they look is in kin.js (the bodies) and wildfx.js (everything they throw up). Like the herds, where one is is only a matter of time.
import { height, slope, water, ground } from './terrain.js';
import { toss, slide, hurt } from './sim.js';
import { rng, pathX } from './course.js';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ss = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, PAD = 2.8;
// how big each one is: r how wide, y how far the middle of it sits off what it stands on
export const KIN = { climber: { r: 3.4, y: 2.4 }, whirl: { r: 2.4 }, delver: { r: 3.3 }, twin: { r: 4.4 }, keeper: { r: 5.6, y: 5 } };
// which world gets what. climb: how many on the cliffs. flock: how many rings of fliers. Night ones go wherever the late sky is a night sky
const WHO = { Shelf: { climb: 7 }, Crown: { climb: 7, peak: 1 }, Squall: { flock: 4 }, Lull: { twins: 4 }, Hush: { keeper: 1 } };
export const nightLate = (w) => !w.made && !w.cos && !w.boss && (w.wet || 0) < 0.5 && !(w.land[8] > 3) && (w.late?.star ?? w.star) >= 0.5;

// laid out with the rest of the course, from a seed of its own so nothing else on the course moves
export function wilds(world, s0, L, seed, add, chill, out = []) {
  const R = rng(seed * 13 + 777), r = (a, b) => a + (b - a) * R(), w = WHO[world.name] || {};
  if (w.climb) { // on the steepest rock near the path, spread out along the way
    const n = w.climb, span = (L - 720) / n; for (let i = 0; i < n; i++) { let best = null;
      for (let k = 0; k < 30; k++) { const q = s0 + 420 + span * (i + R()), sd = R() < 0.5 ? -1 : 1, off = r(35, 210), x = pathX(q) + sd * off, [gx, gs] = slope(x, q), g = Math.hypot(gx, gs), h = height(x, q), lo = Math.min(height(x - gx / g * 30, q - gs / g * 30), h), up = h - lo, v = g * (w.peak ? 1 + h / 260 : 1) + up * 0.01 - off * 0.003;
        if (g > (w.peak ? 0.85 : 0.75) && up > 10 && (!best || v > best.v)) best = { x, s: q, v }; }
      if (best) add({ t: 'climber', wild: 1, x: best.x, s: best.s, y: 0, z: r(1.0, 1.45), ph: r(0, 6.28), go: r(14, 24), sp: r(0.10, 0.16) * (R() < 0.5 ? -1 : 1) }); } }
  if (w.flock) for (let i = 0; i < w.flock; i++) { const s = s0 + 700 + (L - 1300) * (i + 0.25 + 0.5 * R()) / w.flock, x = pathX(s) + (R() < 0.5 ? -1 : 1) * r(8, 60); add({ t: 'flock', wild: 1, x, s, gy: height(x, s), y: r(34, 46), R: r(15, 21), n: 5 + (R() * 3 | 0), z: r(0.95, 1.2), ph: r(0, 6.28), dir: R() < 0.5 ? -1 : 1 }); }
  if (w.twins) for (let i = 0; i < w.twins; i++) { const s = s0 + 600 + (L - 1100) * (i + 0.3 + 0.4 * R()) / w.twins, x = pathX(s) + r(-25, 25), o = add({ t: 'twins', wild: 1, x, s, gy: height(x, s), y: r(10, 17), a: r(-0.35, 0.35), L: r(11, 14), z: r(1, 1.15), ph: r(0, 6.28) }), e = o.L * o.z;
    // they hang over the ground under each of them, not only under the middle, so neither one is ever in a dune
    for (const k of [-1, 1]) o.gy = Math.max(o.gy, ground(x + Math.cos(o.a) * e * k, s + Math.sin(o.a) * e * k) + 2); }
  if (w.keeper) { const e = out.filter((o) => o.t === 'echo').sort((a, b) => a.n - b.n)[1]; if (e) { const px = pathX(e.s), d = Math.sign(e.x - px) || 1, x = e.x - d * 62, s = e.s - 30; add({ t: 'keeper', wild: 1, x, s, gy: ground(x, s), z: 1.55, yaw: d > 0 ? -1.2 : 1.2, ph: r(0, 6.28) }); } }
  if (nightLate(world)) { const at = world.name === 'Cinder' ? [0.6] : [0.66, 0.87]; for (const f of at) { const cs = s0 + L * f + r(-80, 80), sd = R() < 0.5 ? -1 : 1, a = r(-0.45, 0.45), dx = -sd * Math.cos(a), ds = Math.sin(a), x0 = pathX(cs) - dx * 128, q0 = cs - ds * 128, z = r(1.0, 1.25);
    // the way it goes under the ground and out again: a tall rise off to one side where it stops to look, then two low stitches across the path
    add({ t: 'delver', wild: 1, x: pathX(cs), s: cs + 60, cs, x0, s0: q0, dx, ds, z, r: KIN.delver.r * z, len: 74 * z, arch: [[0, 34, 44 * z], [96, 62, 15 * z], [176, 46, 10 * z]], end: 240, ph: r(0, 6.28) }); } }
}

// ---------- the one on the cliffs. It goes round a loop on the rock face, holding on with the tentacles
export function climbAt(o, t) {
  if (o.ux == null) { const [gx, gs] = slope(o.x, o.s), g = Math.hypot(gx, gs) || 1; o.ux = gx / g; o.us = gs / g; } if (o.ct === t) return o; o.ct = t; const a = o.ph + t * o.sp, ux = o.ux, us = o.us; // uphill, and along the face
  o.bx = o.x + ux * Math.sin(a) * o.go * 0.55 - us * Math.cos(a) * o.go; o.bs = o.s + us * Math.sin(a) * o.go * 0.55 + ux * Math.cos(a) * o.go;
  const vx = ux * Math.cos(a) * 0.55 + us * Math.sin(a), vs = us * Math.cos(a) * 0.55 - ux * Math.sin(a), f = Math.sign(o.sp); o.mx = vx * f; o.ms = vs * f;
  const [hx, hs] = slope(o.bx, o.bs), l = Math.hypot(hx, hs, 1); o.nx = -hx / l; o.ny = 1 / l; o.ns = -hs / l; o.gy = ground(o.bx, o.bs); o.gt = o.ph * 3 + t * 1.7; return o; }
// where the middle of its body is
const mid = (o, k) => [o.bx + o.nx * k, o.gy + o.ny * k, o.bs + o.ns * k];

// ---------- the ring of fliers and the wind under them. It wakes as you come, the ring pulls in and the funnel comes down to the water
export const spin = (o, ps) => ss(560, 260, o.s - ps);
export function twistAt(o, t, ps, u) { // the middle of the funnel at a height 0..1 of the way from the water up to them, and how wide it is there. It hangs down from them
  const k = spin(o, ps), w = Math.sin(t * 0.7 + o.ph) * 5 * u + Math.sin(t * 1.9 + o.ph * 2) * 2 * u * u, H = o.y + 4, top = o.gy + H;
  return [o.x + w * (1 - u * 0.4), top - (1 - u) * H * k, o.s + Math.cos(t * 0.6 + o.ph) * 4 * u, (3.4 + 1.1 * Math.sin(u * 9 - t * 6) * u + u * u * 14) * (0.4 + 0.6 * k)];
}
export function birdAt(o, i, t, ps, q = [0, 0, 0, 0, 0]) {
  const k = spin(o, ps), a = o.ph + i * 6.2832 / o.n + t * o.dir * (0.45 + 0.75 * k), R = o.R * (1 - 0.3 * k) + Math.sin(t * 0.9 + i * 2) * 1.5, b = o.gy;
  q[0] = o.x + Math.cos(a) * R; q[1] = b + o.y + Math.sin(t * 1.4 + i * 1.7) * 2.2 + (i % 2) * 3; q[2] = o.s + Math.sin(a) * R; q[3] = Math.atan2(-Math.sin(a) * o.dir, Math.cos(a) * o.dir); q[4] = -o.dir * (0.35 + 0.4 * k); return q;
}

// ---------- the one under the ground. One line across the path; it slides along it, up into the air where the arches are and down under the ground between them
export function trackY(o, u) { // how far over the ground the middle of the body is, at this far along
  const A = o.arch, D = o.r * 2.6 + 5; if (u < A[0][0]) return -D * Math.min(1, (A[0][0] - u) / 20);
  for (let i = 0; i < A.length; i++) { const [a, w, h] = A[i], e = a + w; if (u <= e) return h * Math.pow(Math.max(0, Math.sin(Math.PI * (u - a) / w)), 0.55); const n = A[i + 1]; if (n && u < n[0]) return -D * Math.sin(Math.PI * (u - e) / (n[0] - e)); }
  const l = A[A.length - 1]; return -D * Math.min(1, (u - l[0] - l[1]) / 20); }
export function trackAt(o, u, q = [0, 0, 0]) { if (!o.g) { o.g = []; for (let i = 0; i <= o.end + 100; i += 2) o.g.push(height(o.x0 + o.dx * (i - 60), o.s0 + o.ds * (i - 60))); }
  const f = clamp((u + 60) / 2, 0, o.g.length - 1.001), i = Math.floor(f), g = o.g[i] + (o.g[i + 1] - o.g[i]) * (f - i); q[0] = o.x0 + o.dx * u; q[1] = g + trackY(o, u); q[2] = o.s0 + o.ds * u; return q; }
// where the head is along the line. It comes up, stops at the top of the first arch to look round, then goes on. It never runs late: by the time you get there it is crossing
const APEX = (o) => o.arch[0][0] + o.arch[0][1] * 0.5;
export function delveAt(o, t, ps) {
  const T = t - o.t0, a0 = o.arch[0][0], a = APEX(o), tl = 1.5, t1 = tl + (a - a0) / 30;
  const h = T < tl ? a0 - 14 + T * 9 : T < t1 ? a0 - 0.5 + (T - tl) * 30 : T < t1 + 1.5 ? a - 0.5 + (T - t1) * 2 : a + 2.5 + (T - t1 - 1.5) * 42; // the bulge, out, a look round, and on
  const want = o.arch[1][0] + o.arch[1][1] * 0.75 - (o.cs - ps) * 0.75; o.h = Math.max(o.h ?? -99, h, Math.min(want, o.end + 20)); return o.h; }
// the spine, head first: [x, y, s, r] every so far back along the body
export const SEG = 40;
export function spine(o, h, out) { const st = o.len / (SEG - 1); for (let i = 0; i < SEG; i++) { const u = h - i * st, q = trackAt(o, u, out[i] || (out[i] = [0, 0, 0, 0])), f = i / (SEG - 1); q[3] = o.r * (f < 0.12 ? 0.8 + 1.7 * f : 1 - 0.85 * Math.pow(Math.max(0, f - 0.4) / 0.6, 1.3)); } return out; }

// ---------- two yellow faces and the thread between them. When one is hit, every one near it stops smiling for a while
export const mood = { t: -99, s: 0 };
export const sad = (o, t) => t - mood.t < 7 && t >= mood.t && Math.abs(o.s - mood.s) < 900;
export function twinAt(o, k, t, q = [0, 0, 0]) { const b = Math.sin(t * 0.9 + o.ph + k) * 1.2, L = o.L * o.z; q[0] = o.x + Math.cos(o.a) * L * k; q[1] = o.gy + o.y + b; q[2] = o.s + Math.sin(o.a) * L * k; return q; }
// ---------- the keeper: a frog by a place worth finding. It ignores you until you hit it. Then for a while, while you are close,
// it crouches with the blade shining and spins round once with it, again and again. The blade reaches BLADE out each side
export const BLADE = 18.4;
export function keep(o, t) { const out = o.st || (o.st = { k: 'idle', n: 0, yaw: o.yaw, u: 0 }), T = o.mad == null ? -1 : t - o.mad; out.yaw = o.yaw + Math.sin(t * 0.21 + o.ph) * 0.25;
  if (T < 0 || T > 9) { out.k = 'idle'; out.u = 0; return out; } const c = 2.9, n = Math.floor(T / c), u = T - n * c; out.n = n + 1; // wind up, spin, rest
  if (u < 1.1) { out.k = 'wind'; out.u = u / 1.1; } else if (u < 1.8) { out.k = 'spin'; out.u = (u - 1.1) / 0.7; out.yaw += ss(0, 1, out.u) * Math.PI * 2; } else { out.k = 'rest'; out.u = (u - 1.8) / 1.1; } return out; }
// ---------- what happens to you. Called from sim.js for every one of these near you
const S = [];
export function meet(p, o, ev, dt, ride) {
  const fresh = o.hit == null || p.t - o.hit > 0.7;
  if (o.t === 'climber') { if (ride || Math.abs(p.x - o.x) > o.go + 40 || Math.abs(p.s - o.s) > o.go + 40) return; climbAt(o, p.t); const z = o.z, [cx, cy, cs] = mid(o, KIN.climber.y * z), X = p.x - cx, Y = p.y - cy, Z = p.s - cs, R = KIN.climber.r * z + PAD, d = Math.hypot(X, Y, Z); if (d >= R) return;
    const nx = X / d, ny = Y / d, ns = Z / d; if (fresh) { if (ny > 0.35 || p.vy < -14) toss(p, true, X >= 0 ? 1 : -1, 1); else { slide(p, nx, ny, ns, R - d, X >= 0 ? 1 : -1, 0.94); toss(p, false, X >= 0 ? 1 : -1, 1); } ev('bounce', { k: 'climber', bx: cx, bs: cs, side: ny <= 0.35 }); o.hit = p.t; } else slide(p, nx, ny, ns, R - d, X >= 0 ? 1 : -1, 1); return; }
  if (o.t === 'flock') { const k = spin(o, p.s); if (k < 0.05) return; const b = o.gy, u = (p.y - b) / (o.y + 4), lo = Math.max(height(o.x, o.s), b + (o.y + 4) * (1 - k)) - 2;
    if (!ride && p.y > lo && u < 1.05) { const [cx, , cs, rr] = twistAt(o, p.t, p.s, clamp(u, 0, 1)), X = p.x - cx, Z = p.s - cs, d = Math.hypot(X, Z); if (d < rr + 2.5 && (o.tw == null || p.t - o.tw > 1.2)) { // into the wind: it takes you round and throws you up and out
      const sd = X >= 0 ? 1 : -1; toss(p, true, sd, 1.15 * k); p.vx += o.dir * Math.sign(Z || 1) * -22 * k + sd * 14; p.vy = Math.max(p.vy, 44 * k); o.tw = p.t; ev('twist', { k: 'whirl', x: cx, s: cs, y: p.y }); ev('bounce', { k: 'whirl', big: 1, bx: cx, bs: cs }); } }
    if (Math.abs(p.y - b - o.y) > 14) return; for (let i = 0; i < o.n; i++) { const q = birdAt(o, i, p.t, p.s, S), X = p.x - q[0], Y = p.y - q[1], Z = p.s - q[2], R = KIN.whirl.r * o.z * 1.6 + PAD, d = Math.hypot(X, Y, Z); if (d < R && fresh) { toss(p, Y > 0, X >= 0 ? 1 : -1, 1); o.hit = p.t; o.hb = i; ev('bounce', { k: 'whirl', bx: q[0], bs: q[2], side: Y <= 0 }); break; } } return; }
  if (o.t === 'twins') { const c = Math.cos(o.a), sn = Math.sin(o.a), Y = o.gy + o.y; let hit = false;
    for (const k of [1, -1]) { const [x, y, s] = twinAt(o, k, p.t), X = p.x - x, Yy = p.y - y, Z = p.s - s, R = KIN.twin.r * o.z + PAD, d = Math.hypot(X, Yy, Z); if (d < R) { hit = true; if (fresh) { toss(p, Yy > 0.3 * d, X >= 0 ? 1 : -1, 1); o.hit = p.t; o.hk = k; mood.t = p.t; mood.s = o.s; ev('bounce', { k: 'twin', bx: x, bs: s, side: Yy <= 0.3 * d }); } else slide(p, X / d, Yy / d, Z / d, R - d, X >= 0 ? 1 : -1, 1); } }
    // through the thread between them, as long as nobody has spoiled it
    const side = (p.x - o.x) * -sn + (p.s - o.s) * c, along = (p.x - o.x) * c + (p.s - o.s) * sn; if (o.ps != null && Math.sign(side) !== Math.sign(o.ps) && Math.abs(along) < o.L * o.z - 4 && Math.abs(p.y - Y) < 7 && !hit && !o.got && !sad(o, p.t)) { o.got = p.t; p.boost = Math.max(p.boost, 1.1); p.water = Math.min(1, p.water + 0.35); ev('gate', { x: p.x, y: p.y, s: p.s }); } o.ps = side; return; }
  if (o.t === 'keeper') { if (ride) return; const st = keep(o, p.t), [cx, cy, cs] = [o.x, o.gy + KIN.keeper.y * o.z, o.s], X = p.x - cx, Yy = p.y - cy, Z = p.s - cs, R = KIN.keeper.r * o.z + PAD, d = Math.hypot(X, Yy, Z);
    if (d < R) { if (fresh) { toss(p, Yy > 0.4 * d, X >= 0 ? 1 : -1, 1.05); o.hit = p.t; if (o.mad == null || p.t - o.mad > 1.5) { o.mad = p.t; ev('wd_warn', o); } ev('bounce', { k: 'keeper', big: 1, bx: cx, bs: cs, side: Yy <= 0.4 * d }); } else slide(p, X / d, Yy / d, Z / d, R - d, X >= 0 ? 1 : -1, 1); return; }
    if (st.k === 'spin') { const bl = BLADE * o.z, hd = Math.hypot(X, Z), by = o.gy + 6 * o.z; if (!o.sw || o.sw !== st.n) { o.sw = st.n; ev('swing', o); } if (hd < bl + 3 && hd > 4 * o.z && Math.abs(p.y - by) < 4 + 1.5 * o.z) { const pa = Math.atan2(X, Z); for (const e of [st.yaw + Math.PI / 2, st.yaw - Math.PI / 2]) { const df = Math.atan2(Math.sin(pa - e), Math.cos(pa - e)); if (Math.abs(df) < 0.28) { hurt(p, ev, o, -X); break; } } } }
    else if (st.k === 'wind' && o.wn !== st.n) { o.wn = st.n; ev('wd_warn', o); } return; }
  if (o.t === 'delver') { if (o.t0 == null) { o.t0 = p.t; ev('delve', o); } const h = delveAt(o, p.t, p.s), sp = spine(o, h, o.sp || (o.sp = []));
    for (let i = 0; i < SEG; i++) { const q = sp[i], X = p.x - q[0], Y = p.y - q[1], Z = p.s - q[2], R = q[3] + PAD; if (X * X + Y * Y + Z * Z > R * R) continue; if (q[1] + q[3] < height(q[0], q[2])) continue; const d = Math.hypot(X, Y, Z) || 1, nx = X / d, ny = Y / d, ns = Z / d;
      if (ny > 0.4 && fresh && !ride) toss(p, true, 0, 1.1); else slide(p, nx, ny, ns, R - d, X >= 0 ? 1 : -1, fresh ? 0.94 : 1); if (fresh) ev('bounce', { k: 'delver', big: 1, bx: q[0], bs: q[2], side: ny <= 0.4 }); o.hit = p.t; break; } }
}
