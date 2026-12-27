// Where everything out in space is, and what it does to you. Nothing here draws (space.js does), so the tests can run it on its own.
// Every space part of a level gets its own sky full of things: a giant world far off over the horizon, a few small ones close enough to skim,
// a cloud of gas you fly into, a comet crossing far off, and rocks drifting out past the edges. What you put down in the maker comes on top.
// Small worlds pull you a little toward them, and skimming the thin air round one throws you on faster. Rocks and moons are hard, you bounce off.
// A black hole pulls hard and throws you out if you get too close, a star burns.
import { height } from './terrain.js';
import { pathX } from './course.js';
import { hurt, DT } from './sim.js';
import { SKIT, pkind } from './spacekit.js';
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ss = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
export const rnd = (a, b) => { let n = (Math.imul(a | 0, 1597334677) ^ Math.imul(b | 0, 3812015801)) >>> 0; n = Math.imul(n ^ (n >>> 15), 2246822519) >>> 0; n = Math.imul(n ^ (n >>> 13), 3266489917) >>> 0; return () => { n = (n + 0x6D2B79F5) | 0; let t = Math.imul(n ^ (n >>> 15), 1 | n); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const unit = (x, y, z) => { const l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l]; };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
// the highest ground under a round thing, so it floats clear of it
const floor = (x, s, r) => { let g = -1e9; for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) g = Math.max(g, height(x + i * r * 0.5, s + j * r * 0.5)); return g; };

// the level as laid out right now. B is every body, sorted by where it is along the way. t is the clock everything moves by
export const lay = { key: '', B: [], t: 0, fx: null, skim: 0, heat: 0, pull: 0, neb: 0, tail: 0 };

// a world. k 0 gas, 1 ringed, 2 stone, 3 ice, 4 ember. g is how hard it pulls at the top of its air. far ones are only to look at
// side: it sits beside the way, so its moons go round over and under it, never out across the way
function planet(x, y, s, R, k, R2, far, side = false) {
  const ring = k === 1 || (k === 3 && R2() < 0.6) || (far && k === 0 && R2() < 0.4) ? [R * (1.45 + R2() * 0.15), R * (k === 3 ? 1.9 : 2.3 + R2() * 0.25)] : null, tl = (R2() - 0.5) * 0.9, tr = 0.25 + R2() * 0.35;
  const o = { k: 'pl', x, y, s, R, A: R * 1.25 + 8, kind: k, g: far ? 0 : 7, ring, rn: unit(Math.sin(tl) * Math.cos(tr), Math.cos(tl) * Math.cos(tr), Math.sin(tr) * (R2() < 0.5 ? 1 : -1)), seed: Math.floor(R2() * 1e4), far: !!far, moons: [], hue: R2() };
  const nm = far ? (R2() < 0.5 ? 1 : 0) : k === 0 ? 2 : k === 1 ? 0 : R2() < 0.6 ? 1 : 0;
  for (let i = 0; i < nm; i++) { const ax = side ? unit(1, (R2() - 0.5) * 0.2, (R2() - 0.5) * 0.2) : unit(R2() - 0.5, 2.5, R2() - 0.5), e1 = unit(...cross(ax, [0.3, 0.1, 0.95])), e2 = cross(ax, e1), d = (ring ? ring[1] : R) * (1.35 + i * 0.45 + R2() * 0.3); o.moons.push({ d, r: R * (0.1 + R2() * 0.09), w: (0.05 + R2() * 0.05) * (R2() < 0.5 ? 1 : -1) * Math.sqrt(R / d), ph: R2() * TAU, e1, e2, hit: -9 }); }
  return o;
}
// a belt of rocks across the way. W is how wide it reaches to each side, D how deep along the way, H how high. gap keeps the middle clear
function belt(x, y, s, W, D, H, n, R2, gap = 0, big = 1) {
  const v = (2.5 + R2() * 3) * (R2() < 0.5 ? 1 : -1), rocks = [];
  for (let i = 0; i < n; i++) { let u = (R2() * 2 - 1) * W; if (gap && Math.abs(u) < gap) u = Math.sign(u || 1) * (gap + R2() * (W - gap)); const m = R2(); rocks.push({ u, ds: (R2() * 2 - 1) * D, dy: (R2() * 2 - 1) * H * (0.4 + 0.6 * R2()), r: (m < 0.12 ? 7 + R2() * 7 : 1.4 + R2() * 4.2) * big, v: v * (0.7 + R2() * 0.6), ax: unit(R2() - 0.5, R2() - 0.5, R2() - 0.5), w: (0.2 + R2() * 0.9) * (R2() < 0.5 ? 1 : -1), ph: R2() * TAU, sh: Math.floor(R2() * 4), hit: -9 }); }
  return { k: 'belt', x, y, s, W, D, H, rocks, gap };
}
// where a moon is at t
export function moonAt(o, m, t, out) { const a = m.ph + m.w * t, c = Math.cos(a) * m.d, q = Math.sin(a) * m.d; out[0] = o.x + m.e1[0] * c + m.e2[0] * q; out[1] = o.y + m.e1[1] * c + m.e2[1] * q; out[2] = o.s + m.e1[2] * c + m.e2[2] * q; return out; }
// where a rock of a belt is at t. They drift round across the way, and come in and out at the far ends
export function rockAt(b, r, t, out) { const W = b.W, L = 2 * W; let u = r.u + r.v * t; u = ((u + W) % L + L) % L - W; if (b.gap && Math.abs(u) < b.gap) u = Math.sign(u) * b.gap * 2 - u; out[0] = b.x + u; out[1] = b.y + r.dy + Math.sin(t * 0.3 + r.ph) * 1.5; out[2] = b.s + r.ds; out[3] = r.r * ss((W - Math.abs(u)) / (W * 0.12)); return out; }
// where a comet's head is at t, and which way it is going
export function cometAt(c, t, out) { const S = c.span, u = ((t * c.v + c.ph * S * 2) % (2 * S)) - S; out[0] = c.x + c.dir[0] * u; out[1] = c.y + c.dir[1] * u; out[2] = c.s + c.dir[2] * u; out[3] = ss((S - Math.abs(u)) / (S * 0.18)); return out; }
function comet(x, y, s, z, v, R2, far) { const sd = R2() < 0.5 ? 1 : -1; return { k: 'com', x, y, s, r: (far ? 14 : 4.5) * z, L: (far ? 520 : 150) * z, v, dir: unit(sd, far ? -0.12 : -0.03, far ? -0.35 : 0.08), span: far ? 2600 : 850, ph: R2(), far: !!far, hit: -9, z }; }

// what is in a level, worked out again whenever it changes
export function sync(w, s0) {
  if (!w || !w.parts) { if (lay.key) { lay.key = ''; lay.B = []; } return lay; }
  const T = w.made?.things || []; let h = T.length * 7 + (w.len || 0) + (w.seed || 0) * 13 + w.parts.length * 101; for (const t of T) h = (h * 31 + t[1] * 3 + t[2] * 7 + t[3] * 11 + t[4] * 97 + t[5] * 5 + t[0].charCodeAt(0)) % 1e9; for (const q of w.parts) h = (h * 17 + q.at + q.q.kind * 3 + q.q.pl * 7 + q.q.rk * 99 + q.q.st * 77) % 1e9;
  const key = s0 + ':' + h; if (key === lay.key && lay.w === w) return lay; lay.key = key; lay.w = w; lay.B = build(w, s0); return lay;
}
function build(w, s0) {
  const B = [], P = w.parts, L = w.len || 5200, seed = (w.seed || 1) + L * 7 + P.length * 3, T = (w.made?.things || []).filter((t) => !SKIT[t[0]]).map((t) => [t[1], s0 + t[2], t[3]]);
  // is this spot clear of the rings and things somebody put down
  const clear = (x, y, s, r) => !T.some(([tx, ts, up]) => Math.hypot(tx - x, ts - s) < r && true);
  P.forEach((p, i) => {
    const q = p.q; if (q.kind !== 4) return; const a = p.at, b = i + 1 < P.length ? P[i + 1].at : L, len = b - a, R2 = rnd(seed * 977 + i * 131, 41);
    // a giant world off over the edge of the ground, rising over it as you go by
    if (q.pl > 0) { const sd = R2() < 0.5 ? -1 : 1, s = s0 + a + len * (0.3 + R2() * 0.4), R = 650 + R2() * 650, x = sd * (2300 + R2() * 1300), g = height(x, s); B.push(planet(x, g + R * (0.1 + R2() * 0.5) + 200, s + 900, R, [0, 1, 3, 4][Math.floor(R2() * 4)], R2, true)); }
    // small worlds near the way, near enough to skim
    const n = q.pl > 0 ? Math.min(q.pl, Math.max(1, Math.floor(len / 1050))) : 0;
    for (let j = 0; j < n; j++) { const R = 46 + R2() * 70, k = [2, 1, 3, 4, 0][Math.floor(R2() * 5)], A = R * 1.25 + 8; let s = s0 + a + len * (j + 0.35 + R2() * 0.3) / n, sd = (j + i) % 2 ? 1 : -1, ok = null;
      for (let tr = 0; tr < 8 && !ok; tr++) { const off = A + 40 + R2() * 50 + tr * 22, x = pathX(s) + sd * off; let y = floor(x, s, R) + R + 30 + R2() * 110; if (clear(x, y, s, A + 30)) ok = [x, y]; else if (tr === 3) sd = -sd; }
      if (ok) B.push(planet(ok[0], ok[1], s, R, k, R2, false, true)); }
    // a cloud of gas over the way, to fly into
    if (len > 1100) { const s = s0 + a + len * (0.45 + R2() * 0.2), x = pathX(s); B.push({ k: 'neb', x, y: height(x, s) + 70 + R2() * 60, s, R: 230 + R2() * 90, seed: Math.floor(R2() * 1e4), hue: R2() }); }
    // a comet far off, crossing the sky
    if (q.st > 0.3) { const s = s0 + a + len * (0.2 + R2() * 0.5); B.push(comet(pathX(s) + (R2() - 0.5) * 600, height(0, s) + 500 + R2() * 500, s + 2200, 1, 70 + R2() * 40, R2, true)); }
    // rocks drifting out past the edges, clear of the middle
    if (q.rk > 0.15) for (let j = 0, m = Math.max(1, Math.round(len / 1600)); j < m; j++) { const s = s0 + a + len * (j + 0.5) / m, x = pathX(s); B.push(belt(x, height(x, s) + 50 + R2() * 90, s, 700, 60, 70, Math.round(26 + 40 * q.rk), R2, 150)); }
  });
  // and what was put down in the maker
  (w.made?.things || []).forEach(([c, x, at, up, z, a], n) => {
    if (!SKIT[c] || at > L) return; const s = s0 + at, g = height(x, s), R2 = rnd(seed * 31 + n, 977 + at);
    if (c === 'O') { const R = 60 * z; B.push(Object.assign(planet(x, Math.max(g + up, floor(x, s, R) + R + 4), s, R, pkind(a), R2, false), { g: 9, mine: n })); }
    else if (c === 'Q') B.push(Object.assign(belt(x, g + up, s, 260 * z, 30 * z, 24 * z, Math.round(clamp(14 + a * 0.36, 8, 120)), R2), { mine: n }));
    else if (c === 'U') { const R = 9 * z; B.push({ k: 'bh', x, y: Math.max(g + up, floor(x, s, R * 4) + R * 4), s, R, P: 0.4 + clamp(a, 0, 300) / 300 * 1.2, mine: n, hit: -9 }); }
    else if (c === 'V') { const R = 36 * z; B.push({ k: 'sun', x, y: Math.max(g + up, floor(x, s, R) + R * 1.5), s, R, mine: n, seed: Math.floor(R2() * 1e4), hit: -9 }); }
    else if (c === 'X') B.push({ k: 'neb', x, y: g + up, s, R: 200 * z, seed: Math.floor(R2() * 1e4), hue: R2(), mine: n });
    else if (c === 'Z') B.push(Object.assign(comet(x, g + up, s, z, 26 + clamp(a, 0, 300) * 0.3, R2, false), { mine: n }));
  });
  return B.sort((p, q) => p.s - q.s);
}

// what space does to the droplet, after each step of it
const _v = [0, 0, 0, 0];
export function move(p, ev, chill) {
  const t = lay.t = p.t; lay.tick = (lay.tick || 0) + 1; let skim = 0, heat = 0, pull = 0, neb = 0, tail = 0; const fx = lay.fx || (() => {});
  for (const o of lay.B) {
    const ds = p.s - o.s; if (ds > 2600 || ds < -2600) continue;
    if (o.k === 'pl') { if (o.far) continue; const dx = p.x - o.x, dy = p.y - o.y, r = Math.hypot(dx, dy, ds) || 1;
      if (r < o.A * 3.4) { const a = o.g * Math.min(1, (o.A / r) ** 2); p.vx -= dx / r * a * DT; p.vy -= dy / r * a * DT; p.vs = Math.max(24, p.vs - ds / r * a * DT * 0.35); pull = Math.max(pull, a / 12); }
      if (r < o.A && r > o.R + 1.8) { const k = 1 - (r - o.R) / (o.A - o.R); p.vs = Math.min(p.vs + 16 * k * DT, 150); p.water = Math.min(1, p.water + 0.05 * k * DT); if (skim < 0.05 && k > 0.05 && !(o.in > 0)) fx('skim', o); skim = Math.max(skim, k); o.in = 1; } else o.in = 0;
      if (r < o.R + 1.8) { const nx = dx / r, ny = dy / r, ns = ds / r, vn = p.vx * nx + p.vy * ny + p.vs * ns, out = o.R + 1.8 - r; p.x += nx * out; p.y += ny * out; p.s += ns * out; if (vn < 12) { const d = 12 - vn; p.vx += nx * d; p.vy += ny * d; p.vs = Math.max(24, p.vs + ns * d); } if (t - (o.gr ?? -9) > 0.35) { o.gr = t; fx('graze', { x: p.x, y: p.y, s: p.s, o }); ev('nudge', o); } skim = 1; }
      if (o.ring && Math.abs(ds) < o.ring[1] + 10) { const d = dx * o.rn[0] + dy * o.rn[1] + ds * o.rn[2], rr = Math.sqrt(Math.max(0, r * r - d * d)); const inR = Math.abs(d) < 2.2 && rr > o.ring[0] && rr < o.ring[1]; if (inR && !o.rin) { fx('ring', { x: p.x, y: p.y, s: p.s, o }); p.vs *= 0.97; } o.rin = inR; }
      for (const m of o.moons) { moonAt(o, m, t, _v); const mx = p.x - _v[0], my = p.y - _v[1], ms = p.s - _v[2], mr = Math.hypot(mx, my, ms) || 1; if (mr < m.r + 1.6) bounce(p, mx / mr, my / mr, ms / mr, m.r + 1.6 - mr, m, t, ev, fx, chill, _v, m.r); }
    } else if (o.k === 'belt') { if (ds > o.D + 30 || ds < -o.D - 30 || Math.abs(p.x - o.x) > o.W + 20) continue;
      for (const r of o.rocks) { rockAt(o, r, t, _v); const R = _v[3] * 0.92 + 1.4, X = p.x - _v[0]; if (X > R || X < -R) continue; const Y = p.y - _v[1], S = p.s - _v[2], d = Math.hypot(X, Y, S); if (d < R && d > 1e-3) bounce(p, X / d, Y / d, S / d, R - d, r, t, ev, fx, chill, _v, _v[3]); }
    } else if (o.k === 'bh') { const dx = p.x - o.x, dy = p.y - o.y, r = Math.hypot(dx, dy, ds) || 1; if (r > o.R * 40) continue;
      const a = Math.min(40, 26 * o.P * (o.R * 4 / r) ** 2); p.vx -= dx / r * a * DT; p.vy -= dy / r * a * DT; p.vs = Math.max(24, p.vs - ds / r * a * DT * 0.5); pull = Math.max(pull, a / 14);
      if (r < o.R * 1.5 && t - o.hit > 0.8) { o.hit = t; const nx = dx / r, ny = dy / r; p.x = o.x + nx * o.R * 1.6; p.y = o.y + ny * o.R * 1.6; p.vx = nx * 45; p.vy = Math.max(ny * 45, 12); p.vs = Math.max(p.vs, 95); fx('fling', o); hurt(p, ev, o, -nx); p.boost = Math.max(p.boost || 0, 1); } }
    else if (o.k === 'sun') { const dx = p.x - o.x, dy = p.y - o.y, r = Math.hypot(dx, dy, ds) || 1; if (r > o.R * 6) continue; const a = 8 * Math.min(1, (o.R * 1.6 / r) ** 2); p.vx -= dx / r * a * DT; p.vy -= dy / r * a * DT; heat = Math.max(heat, ss((o.R * 2.2 - r) / (o.R * 1.2)));
      if (r < o.R + 2.5) { const nx = dx / r, ny = dy / r, ns = ds / r; p.x = o.x + nx * (o.R + 3); p.y = o.y + ny * (o.R + 3); p.s = o.s + ns * (o.R + 3); p.vx = nx * 40; p.vy = Math.max(ny * 40, 10); if (t - o.hit > 0.6) { o.hit = t; fx('burn', o); hurt(p, ev, o, -nx); } } }
    else if (o.k === 'neb') { const r = Math.hypot(p.x - o.x, (p.y - o.y) * 1.8, ds); if (r < o.R) { const k = 1 - r / o.R; neb = Math.max(neb, k); p.water = Math.min(1, p.water + 0.04 * k * DT); } }
    else if (o.k === 'com') { if (o.far) continue; cometAt(o, t, _v); if (_v[3] < 0.3) continue; const X = p.x - _v[0], Y = p.y - _v[1], S = p.s - _v[2], d = Math.hypot(X, Y, S) || 1;
      if (d < o.r + 1.6) bounce(p, X / d, Y / d, S / d, o.r + 1.6 - d, o, t, ev, fx, chill, _v, o.r);
      const along = -(X * o.dir[0] + Y * o.dir[1] + S * o.dir[2]); if (along > 0 && along < o.L) { const side = Math.sqrt(Math.max(0, d * d - along * along)), rad = 3 + 9 * o.z * (along / o.L) ** 0.5; if (side < rad) { const k = 1 - along / o.L; p.vs = Math.min(p.vs + 46 * k * DT, 170); p.water = Math.min(1, p.water + 0.12 * k * DT); if (!(o.tin > 0)) fx('tail', o); o.tin = 1; tail = Math.max(tail, k); } else o.tin = 0; } else o.tin = 0; }
  }
  lay.skim = skim; lay.heat = heat; lay.pull = pull; lay.neb = neb; lay.tail = tail;
}
// off something hard. A crunch, some dust, a little of your water, and you keep going
function bounce(p, nx, ny, ns, pen, o, t, ev, fx, chill, at, size) {
  p.x += nx * pen; p.y += ny * pen; p.s += ns * pen; const vn = p.vx * nx + p.vy * ny + p.vs * ns; if (vn < 0) { const e = 1.35; p.vx -= vn * nx * e; p.vy -= vn * ny * e; p.vs = Math.max(26, p.vs - vn * ns * e); }
  if (t - (o.hit ?? -9) < 0.5) return; o.hit = t; p.vs = Math.max(26, p.vs * 0.9); if (!chill && !(p.inv > 0)) p.water = Math.max(0, p.water - 0.05);
  fx('crunch', { x: at[0], y: at[1], s: at[2], r: size, nx, ny, ns, px: p.x, py: p.y, ps: p.s }); ev('bounce', { x: at[0], y: at[1], s: at[2], side: true, big: size > 9, k: 'ram' }); // the game's own knock, shake and stone chips (foefx.js)
}
// the nearest danger ahead, for the tests: how far off it is when it first shows
export function bodies() { return lay.B; }
