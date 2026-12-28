// What moves on the way through the soul stage, and what it does to you, as plain numbers: no drawing here, so a whole flight can be played without a picture (dev/r9-soul/fair.mjs).
// Slabs crack off the walls and fall across the way, the floor drops into the river, bridges come down, teeth of rock slide in and out, frames turn, doors wander, bells swing.
// Two rules hold for all of them. Whatever falls has come to rest at least a second and a half before you get there, however fast you are, and it always leaves a way
// through that is wide enough and marked with a gate of light. And nothing here takes anything from you but some speed, which the river gives back.
// u: metres from the start of the stage (soulland.js). Boxes are [middle x y u, three axes, half sizes].
import { HANDSET, RIDE, rideTop, near } from './soulreach.js';
import { S as L, lay, mid, half, floor, lip, wallW, isle, riverW, open, curl, groundU } from './soulland.js';
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ss = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }, lerp = (a, b, k) => a + (b - a) * k;
export const R0 = 1.6; // the droplet
// ---- the things on the way
// slabs: [where, which wall it comes off, how far it leans in the end (radians from upright)]. Each is just long enough to lie against the other wall
export const SLABS = [[2895, -1], [3155, 1], [3415, -1], [4170, 1], [4622, -1], [4872, 1]].map(([u, sd]) => [u, sd, 0.64]);
export const SLAB = { th: 5, dp: 11 }; // half as thick, half as deep along the way
export const TELL = 1.35, FALL = 1.25, REST = 1.9; // cracks glow this long, it falls this long, and it lies still this long before you come
// the floor that drops: rows of three plates from here to there
export const TILE = { u0: 3560, u1: 3935, len: 15, y0: -529, y1: -547 };
// bridges that come down ahead of you: [where, how high over the floor]
export const BRIDGES = [[1180, 96], [2835, 74], [3350, 80], [4060, 78], [4640, 70]];
// teeth: pairs of blocks in the walls that slide in and out. They never close past GAP
export const TEETH = Array.from({ length: 7 }, (_, i) => ({ u: 4335 + i * 34, ph: i * 0.9 })), GAP = 15, BITE = 13;
// frames that turn round the way: [where, corners (4 a square, 3 the droplet's own triangle), how fast, starts at]
export const FRAMES = [...Array.from({ length: 8 }, (_, i) => [7850 + i * 30, 4, 0.5, i * 0.16]), ...Array.from({ length: 8 }, (_, i) => [8530 + i * 31, i % 2 ? 4 : 3, i % 2 ? 0.45 : -0.5, i * 0.2])];
export const FR = { open: 31, beam: 6.5, deep: 5, up: 23 }; // half the opening, half a beam, half as deep, how high its middle is over the floor
// doors that wander: a wall across the hall with one gap in it. [where, how far it wanders, how fast, starts at]
export const DOORS = [[8300, 17, 0.55, 0], [9010, 19, 0.6, 2.1]], DOOR = { gap: 17, deep: 6, high: 96 };
// bells: [where, how far they swing (radians), how long a swing takes, starts at]
export const BELLS = [[8420, 0.42, 6.2, 0], [9190, 0.44, 6.4, 3.1]], BELL = { rope: 84, r: 9 };
// the bearers, who hold the river up over your head: [where, how far aside]. The water parts round their robes, and so do you
export const BEARERS = Array.from({ length: 7 }, (_, i) => [5225 + i * 160, i % 2 ? 30 : -30]), BK = 4.5, HANDS = 25.4 * BK;
export const robe = (y) => BK * (4.9 - 3.0 * Math.pow(clamp(y / (16 * BK), 0, 1), 0.55) + 0.9 * Math.exp(-y / BK * 1.1));
// how fast the river runs, and with it anything low over it: [from here on, metres a second]
const RUN = [[0, 96], [330, 118], [820, 96], [2700, 102], [5000, 112], [6300, 138], [7650, 112], [9300, 126], [10300, 150], [12000, 120]];
export const run = (u) => { let v = RUN[0][1]; for (let i = 0; i < RUN.length - 1; i++) if (u >= RUN[i][0]) v = lerp(RUN[i][1], RUN[i + 1][1], ss((u - RUN[i + 1][0] + 160) / 160)); return v; };
// gates of light: the good line through, [where, how far aside as a part of the half width, how high over the floor]
export const RINGS = [[420, 0, 14], [640, 0, 12], [905, 0, 26], [1160, 0, 24], [1450, -0.2, 26], [1735, 0.25, 26], [2035, -0.2, 26], [2320, 0.1, 24], [2590, 0, 18], [2790, 0, 14], [3640, 0, 9], [3985, 0, 8], [4040, 0, 16], [5060, 0, 16], ...BEARERS.map(([u, d]) => [u, d > 0 ? -0.3 : 0.3, 14]),
  [6500, 0, 16], [6830, 0.2, 20], [7090, -0.2, 20], [7370, 0.2, 18], [7640, 0, 15], [7790, 0, 14], [8110, 0, 16], [8500, 0, 15], [8810, 0, 15], [9560, 0.045, 40], [9700, 0.066, 34], [10560, 0.1, 14], [10740, 0, 26], [11100, 0, 26], [11455, 0, 26], [11775, 0, 26]];
// ------------------------------------------------------------------------------------
export class Run {
  constructor() { this.fx = () => {}; if (!L.T) lay(0); this.reset(); }
  // everything back to how it stands before anyone comes. Which side the light is on is worked out once
  reset() {
    this.T = 0; this.hits = 0; this.log = []; this.lit = -1;
    this.slabs = SLABS.map(([u, sd, end]) => { const w = half(u), len = (2 * w + 6) / Math.sin(end) + 8, hx = mid(u) + sd * (w + 1), hy = floor(u) - 5; return { k: 'slab', u, sd, end, len, hx, hy, th: 0.07, st: 'wait', t: 0, gl: 0, q: Math.abs(Math.sin(u * 12.9)) }; });
    this.tiles = []; const n = Math.floor((TILE.u1 - TILE.u0) / TILE.len); for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) this.tiles.push({ i, j, u: TILE.u0 + (i + 0.5) * TILE.len, st: 0, t: 0, y: 0, rx: 0, rz: 0, q: Math.abs(Math.sin(i * 7.7 + j * 3.3)) });
    this.bridges = BRIDGES.map(([u, up]) => ({ u, x: mid(u), y: floor(u) + up, st: 0, t: 0, parts: Array.from({ length: 7 }, (_, i) => ({ i, dl: 0.12 * Math.abs(i - 3) + 0.1 * Math.abs(Math.sin(i * 5 + u)), y: 0, v: 0, r: 0, w: 0 })) }));
    this.teeth = TEETH.map((o) => ({ ...o, g: GAP + BITE })); this.frames = FRAMES.map(([u, n, w, ph]) => ({ u, n, w, ph, a: ph, x: mid(u), y: floor(u) + FR.up, on: 0 }));
    this.doors = DOORS.map(([u, A, w, ph]) => ({ u, A, w, ph, x: mid(u), y: floor(u), c: 0 })); this.bells = BELLS.map(([u, A, T, ph]) => ({ u, A, T, ph, a: 0, px: mid(u), py: floor(u) + BELL.rope + 8, x: 0, y: 0, was: 0 }));
    this.rings = RINGS.map(([u, a, y]) => ({ u, x: mid(u) + a * half(u), y: floor(u) + y, r: 11, k: 1, on: true, ps: null })); for (const o of this.slabs) this.rings.push({ u: o.u, x: mid(o.u) - o.sd * half(o.u) * 0.42, y: floor(o.u) + 13, r: 11, k: 0, on: true, ps: null, of: o }); for (const o of this.doors) this.rings.push({ u: o.u, x: o.x, y: floor(o.u) + 15, r: 13, k: 1, on: true, ps: null, door: o });
    this.rings.sort((a, b) => a.u - b.u); L.tile = (u, d) => this.tileAt(u, d); L.palm = (d, u, f) => f + rideTop(d, u); this.hands = HANDSET.map(([u, sd, bk, y, k, out], i) => ({ k, u, sd, bk, x: mid(u) + sd * (half(u) + out), y: floor(u) + y, gl: 0, cl: 0, q: Math.abs(Math.sin(i * 5.3 + 1)), was: 0 })); this.palm = { gl: 0, on: 0 }; this.flow = 0; this.wall = 0; this.lost = 0;
  }
  tileAt(u, d) { if (u < TILE.u0 || u >= TILE.u1) return null; const i = Math.floor((u - TILE.u0) / TILE.len), w = half(u), j = clamp(Math.floor((d + w) / (2 * w) * 3), 0, 2), o = this.tiles[i * 3 + j]; return o && o.st < 2 ? lerp(TILE.y0, TILE.y1, (u - TILE.u0) / (TILE.u1 - TILE.u0)) : null; }
  // the box a slab is right now
  slabBox(o, b = o.b || (o.b = { c: [0, 0, 0], a: [[0, 0, 0], [0, 0, 0], [0, 0, 1]], h: [0, 0, 0] })) { const s = Math.sin(o.th), c = Math.cos(o.th), l = o.len / 2; b.c[0] = o.hx - o.sd * s * l; b.c[1] = o.hy + c * l; b.c[2] = o.u; b.a[0][0] = -o.sd * s; b.a[0][1] = c; b.a[1][0] = c; b.a[1][1] = o.sd * s; b.h[0] = l; b.h[1] = SLAB.th; b.h[2] = SLAB.dp; return b; }
  // ---- once a step. p is the player, u where they are, play whether they can be touched
  step(dt, p, u, play) {
    this.T += dt; L.py = p.y; const T = this.T, vs = Math.max(42, p.vs), eta = (q) => (q - u) / vs, fx = this.fx;
    // slabs
    for (const o of this.slabs) {
      if (o.st === 'rest' && u > o.u + 400) continue; o.t += dt; const e = eta(o.u);
      if (o.st === 'wait') { o.gl = Math.max(0, o.gl - dt); if (e > 0 && e < REST + FALL + TELL) { o.st = 'crack'; o.t = 0; fx('crack', o); } }
      else if (o.st === 'crack') { o.gl = ss(o.t / 0.5); o.th = 0.07 + 0.012 * Math.sin(o.t * 46) * ss(o.t / TELL); if (o.t > TELL || e < REST + FALL) { o.st = 'fall'; o.t = 0; fx('break', o); } }
      else if (o.st === 'fall') { const k = clamp(o.t / FALL, 0, 1); o.th = lerp(0.07, o.end, k * k * (0.35 + 0.65 * k)); if (k >= 1) { o.st = 'rest'; o.t = 0; fx('slab', o); } }
      else { o.th = o.end + Math.exp(-o.t * 5) * Math.sin(o.t * 26) * 0.018; o.gl = Math.max(0.25, o.gl - dt * 0.4); }
      if (play && Math.abs(o.u - u) < 40) this.box(this.slabBox(o), p, u, o, -o.sd);
    }
    // the floor. The first rows hold until you are on them and go behind you, the rest go just before you get there, so you come down with them
    if (u > TILE.u0 - 700 && u < TILE.u1 + 500) for (const o of this.tiles) { const hold = o.i < 5, e = eta(o.u) + (o.q - 0.5) * (hold ? 0.05 : 0.22); if (o.st === 0) { if (e < (hold ? -0.14 : 1.1) && u > TILE.u0 - 160) { o.st = 1; o.t = 0; if (o.j === 1) fx('tilecrack', o); } } else { o.t += dt; if (o.st === 1) { o.y = -0.35 * ss(o.t / 0.2) + 0.12 * Math.sin(o.t * 60 + o.q * 9); if (hold || o.t > 0.45) { o.st = 2; o.t = 0; if (o.j !== 1 || o.i % 2) fx('tile', o); } } else if (o.t < 4) { o.y -= (6 + 62 * o.t) * dt; o.rx += (o.q - 0.5) * 2.2 * dt; o.rz += (o.j - 1) * 0.9 * dt + (o.q - 0.5) * dt; } } }
    // bridges: they start to go when you are three seconds off, and the water has closed over them before you come
    for (const o of this.bridges) { const e = eta(o.u); if (o.st === 0) { if (e > 0 && e < 3.6) { o.st = 1; o.t = 0; fx('bridge', o); } continue; } o.t += dt; if (o.t > 7) continue; const fl = floor(o.u); for (const q of o.parts) { if (q.i === 0 || q.i === 6 || o.t < q.dl) continue; q.v += (q.w ? 9 : 52) * dt; if (q.w) q.v = Math.min(q.v, 30); q.y -= q.v * dt; q.r += (q.i - 3) * 0.25 * dt + (q.i % 2 ? 0.5 : -0.4) * dt; if (!q.w && o.y + q.y < fl + 4) { q.w = 1; q.v = 24; fx('splash', { x: o.x + (q.i - 3) * 9, u: o.u, y: fl }); } } }
    // teeth, frames, doors, bells
    for (const o of this.teeth) { const was = o.g; o.g = GAP + BITE * (0.5 + 0.5 * Math.sin(T * 1.5 + o.ph)); if (Math.abs(o.u - u) > 60) continue; const m = mid(o.u), y = floor(o.u); if (play) for (const sd of [-1, 1]) this.box(this.bb(m + sd * (o.g + 26), y + 40, o.u, 26, 54, 9), p, u, o, -sd); if ((was - GAP - 1) * (o.g - GAP - 1) < 0 && o.g < was) fx('tooth', o); }
    for (const o of this.frames) { o.a = o.ph + o.w * T; if (play && Math.abs(o.u - u) < 30) this.ring(o, p, u); }
    for (const o of this.doors) { o.c = o.A * Math.sin(T * o.w + o.ph); if (play && Math.abs(o.u - u) < 30) for (const sd of [-1, 1]) this.box(this.bb(o.x + o.c + sd * (DOOR.gap + 60), o.y + DOOR.high / 2, o.u, 60, DOOR.high / 2, DOOR.deep), p, u, o, -sd); }
    for (const o of this.bells) { const w = TAU / o.T, a = o.A * Math.sin(T * w + o.ph), v = Math.cos(T * w + o.ph); if (v * o.was < 0 && Math.abs(o.u - u) < 900) fx('bell', o); o.was = v; o.a = a; o.x = o.px + Math.sin(a) * BELL.rope; o.y = o.py - Math.cos(a) * BELL.rope; if (play && Math.abs(o.u - u) < 20) this.ball(o, p, u, BELL.r + R0); }
    // the bearers' robes: you go round them
    if (play && u > BEARERS[0][0] - 60 && u < BEARERS[6][0] + 60) for (const [bu, bx] of BEARERS) { const S = u - bu; if (Math.abs(S) > 40) continue; const x = mid(bu) + bx, y = p.y - floor(bu); if (y > HANDS) continue; const r = robe(y) + R0, X = p.x - x, d = Math.hypot(X, S); if (d < r && d > 0.01) this.touch(p, this._be ||= { k: 'robe', u: bu }, X / d, 0, S / d, r - d, X >= 0 ? 1 : -1); }
    // the spiral hands: they wake as you come, their fingers beckon, and as you go under one its spirals turn as wind and send you on
    for (const o of this.hands) { const ds = o.u - u, e = ds / vs; if (ds > 1600 || ds < -260) { o.gl = Math.max(0, o.gl - dt); o.was = 0; continue; } o.gl += ((e < 3.2 ? 1 : 0.12) - o.gl) * (1 - Math.exp(-dt * 2.2)); o.cl = 0.10 * Math.sin(T * 0.6 + o.q * 40) + 0.55 * o.gl * ss(1 - Math.abs(ds) / 420);
      if (!play) continue; if (Math.abs(ds) < 90) p.vs += Math.max(0, Math.min(40, (run(u) + 26 - p.vs) * 1.4)) * dt; if (ds < 6 && !o.was) { o.was = 1; p.boost = Math.max(p.boost, 0.8); p.water = Math.min(1, p.water + 0.3); fx('wind', o); }
      if (Math.abs(ds) < o.k * 6) { const n = this._n ||= [0, 0, 0], d = near(o, p.x, p.y, -ds, n) - R0; if (d < 0) this.touch(p, this._ha ||= { k: 'hand', u: o.u }, n[0], n[1], n[2], -d, -o.sd); } }
    // and the one that lies in the giant's lake: ride up its arm and off the ends of its fingers
    if (u > 9250 && u < 9860) { const t = rideTop(p.x - mid(u), u), on = Math.max(t, rideTop(p.x - mid(u) + 5, u), rideTop(p.x - mid(u) - 5, u)) > -4 && p.y < floor(u) + Math.max(t, 0) + 8; this.palm.gl += ((u > RIDE.u - 420 ? 1 : 0) - this.palm.gl) * (1 - Math.exp(-dt * 1.6)); if (on && play) { if (!this.palm.on) fx('wind', { x: p.x, y: p.y, u, bk: 0, sd: 0, k: RIDE.k }); this.palm.on = 1; p.vs = Math.max(p.vs + Math.max(0, 165 - p.vs) * 1.2 * dt, 92); p.water = Math.min(1, p.water + dt); } else if (t < -50) this.palm.on = 0; }
    // the gates of light
    for (const o of this.rings) { if (o.u < u - 60) continue; if (o.u > u + 900) break; if (o.of) o.k = clamp(o.k + (o.of.st === 'wait' ? -dt : dt * 1.6), 0, 1); if (o.door) o.x = o.door.x + o.door.c; const ds = o.u - u; if (o.on && o.k > 0.3 && o.ps > 0 && ds <= 0 && Math.hypot(p.x - o.x, p.y - o.y) < o.r + 2) { o.on = false; p.boost = Math.max(p.boost, 0.8); p.water = Math.min(1, p.water + 0.25); p.vs += 8; fx('ring', o); } o.ps = ds; }
    this.water(dt, p, u, play); this.sides(dt, p, u);
    // everything that falls comes to rest down here, and so do you: high over the floor the place draws you down, and what you lose in height you get back as speed
    if (!p.ride && u > 340 && u < 11900) { const h = p.y - floor(u) - 34; if (h > 0) { const k = Math.min(66, h * 1.2) * dt; p.vy -= k * (p.vy > -95 ? 1 : 0); if (p.vs < 150) p.vs += k * 0.42; } }
  }
  // for the autopilot: through the next gate of light, or down the middle
  steer(p, u) { if (u < 340 || u > 11900) return null; const o = this.rings.find((r) => r.on && r.k > 0.3 && r.u > u + 6 && r.u < u + 240); return clamp(((o ? o.x : mid(u + 80)) - p.x - p.vx * 0.18) / 8, -1, 1); }
  // the river carries anything low over it, and picks up the slow quickest
  water(dt, p, u) {
    const g = groundU(p.x, u), h = p.y - g, d = Math.abs(p.x - mid(u)), r = Math.min(riverW(u), 380) + 8, k = (1 - ss((h - 7) / 9)) * (1 - ss((d - r * 0.7) / (r * 0.5))), v = run(u); this.flow += (k - this.flow) * (1 - Math.exp(-dt * 6)); if (k < 0.02 || p.ride) return;
    if (p.vs < v) p.vs += Math.min(70, (v - p.vs) * 1.9 + 8) * k * dt;
  }
  // the walls are stone and the edge of the high river holds you
  sides(dt, p, u) {
    const m = mid(u), w = half(u), W = wallW(u), d = p.x - m, sd = Math.sign(d) || 1, f = floor(u), H = lip(u), op = open(u); this.wall = Math.max(0, this.wall - dt * 3);
    if (op > 0.5) { // nothing outside but the drop: it turns you back at the edge, and if you do go over, the souls bring you up again
      const e = Math.abs(d) - (w - 7), top = f + curl(u); if (e > 0 && p.y > f - 4) { p.vx -= sd * Math.min(170, e * 24) * dt; if (Math.abs(d) > w + 5 && p.y < top + 9) { p.x = m + sd * (w + 5); if (p.vx * sd > 0) p.vx = 0; } }
      if (Math.abs(d) > w - 2 && p.y < f - 4) { if (!this.lost) this.fx('lost', { x: p.x, y: p.y, u }); this.lost = 1; }
      if (this.lost) { p.vy += (62 - p.vy) * dt * 6; p.vs = Math.max(p.vs, 64); p.grounded = false; p.air = Math.max(p.air, 0.2); const over = p.y > top + 10; p.vx += ((over ? -d * 1.7 : 0) - p.vx) * dt * 6; if (over && Math.abs(d) < w * 0.6) this.lost = 0; } return; }
    this.lost = 0;
    { const I = isle(u); if (I > 2) { const x = I + 6, by = x - Math.abs(d); if (by > 0 && p.y < f + 70) { const v = -p.vx * sd; p.x += sd * Math.min(by, 0.5 + 120 * dt); if (v > 0) { if (v > 22 && this.wall <= 0) this.fx('scrape', { x: p.x, y: p.y, u, sd: -sd, v }); p.vx = sd * Math.min(16, v * 0.25 + 4); this.wall = 1; } } } }
    if (H < f + 25) return; const x = w + W * 0.10; if (Math.abs(d) > x && p.y < H - 6) { const v = p.vx * sd, by = Math.abs(d) - x; p.x -= sd * Math.min(by, 0.4 + 90 * dt); if (v > 0) { if (v > 22 && this.wall <= 0) this.fx('scrape', { x: p.x, y: p.y, u, sd, v }); p.vx = -sd * Math.min(16, v * 0.25 + 4); p.vs *= 1 - Math.min(0.03, v * 0.0006); this.wall = 1; } } }
  // ---- touching. n: the way out of it, pen: how far in you are, to: which side the way through is on
  bb(x, y, u, a, b, c) { const o = this._b || (this._b = { c: [0, 0, 0], a: [[1, 0, 0], [0, 1, 0], [0, 0, 1]], h: [0, 0, 0] }); o.c[0] = x; o.c[1] = y; o.c[2] = u; o.h[0] = a; o.h[1] = b; o.h[2] = c; return o; }
  box(b, p, u, o, to) {
    const D = [p.x - b.c[0], p.y - b.c[1], u - b.c[2]]; let best = 1e9, ax = 0, sg = 1, out = 0, q = [0, 0, 0];
    for (let i = 0; i < 3; i++) { const a = b.a[i], v = D[0] * a[0] + D[1] * a[1] + D[2] * a[2], e = b.h[i] + R0 - Math.abs(v); if (e <= 0) return false; q[i] = v; const c = Math.max(0, Math.abs(v) - b.h[i]); out += c * c; if (e < best) { best = e; ax = i; sg = v < 0 ? -1 : 1; } } if (out > R0 * R0) return false;
    const a = b.a[ax]; this.touch(p, o, a[0] * sg, a[1] * sg, a[2] * sg, best, to); return true;
  }
  ball(o, p, u, r) { const X = p.x - o.x, Y = p.y - o.y, S = u - o.u, d = Math.hypot(X, Y, S); if (d > r || d < 1e-3) return false; this.touch(p, o, X / d, Y / d, S / d, r - d, X >= 0 ? 1 : -1); return true; }
  // a frame: its beams, each one a box turned about the way
  ring(o, p, u) { const n = o.n, ap = n === 3 ? FR.open * 0.98 : FR.open, R = ap + FR.beam, ln = (ap + FR.beam * 2) * Math.tan(Math.PI / n), b = o.b || (o.b = { c: [0, 0, 0], a: [[0, 0, 0], [0, 0, 0], [0, 0, 1]], h: [0, 0, 0] }); for (let i = 0; i < n; i++) { const a = o.a + i / n * TAU, c = Math.cos(a), s = Math.sin(a); b.c[0] = o.x + c * R; b.c[1] = o.y + s * R; b.c[2] = o.u; b.a[0][0] = c; b.a[0][1] = s; b.a[1][0] = -s; b.a[1][1] = c; b.h[0] = FR.beam; b.h[1] = ln; b.h[2] = FR.deep; if (this.box(b, p, u, o, p.x > o.x ? -1 : 1)) return true; } return false; }
  touch(p, o, nx, ny, ns, pen, to) {
    if (o.k === 'hand') { p.x += to * Math.min(2, pen + 0.3); p.y -= Math.min(1, pen); p.vx = to * Math.max(30, Math.abs(p.vx)); p.vy = Math.min(p.vy, -14); if (p.inv > 0) return; p.inv = 0.6; this.log.push('hand ' + Math.round(o.u) + ' soft'); this.fx('scrape', { x: p.x, y: p.y, u: o.u, sd: -to, v: 30 }); return; } // the hands only turn you aside
    const head = ns < -0.5; p.x += nx * Math.min(pen, 1.2); p.y += ny * Math.min(pen, 1.2); p.s += ns * Math.min(pen, 1.2); const v = p.vx * nx + p.vy * ny + p.vs * ns; if (v < 0) { p.vx -= v * nx; p.vy -= v * ny; if (!head) p.vs = Math.max(30, p.vs - v * ns); }
    if (head) { p.vs = Math.max(26, p.vs * 0.5); p.vx = to * Math.max(34, Math.abs(p.vx)); p.x += to * 0.5; } // flown into the front of it: you come off it on the side that is open
    if (p.inv > 0) return; p.inv = 0.9; if (!head) p.vs *= 0.86; p.vx += nx * 14; this.hits++; this.log.push((o.k || (o.n ? 'frame' : o.T ? 'bell' : o.A ? 'door' : 'tooth')) + ' ' + Math.round(o.u) + (head ? ' head' : ' side')); this.fx('hit', { x: p.x, y: p.y, u: o.u, head, o }); }
}
