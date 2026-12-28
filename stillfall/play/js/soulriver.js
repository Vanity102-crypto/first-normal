// The river of souls, the soul stage's own way through (soul.js runs it). Everything here is laid out in metres from the start of the stage.
// What it adds to the lake: a river of souls that glows under the mirror the whole way (soulfx.js draws it), streams of souls over the water that carry you
// if you fly into them, the drowned rising out of the water in rows with gates of light held between them, arms that come up where you are going,
// and at the end the whole river lifting off the water into one turning column over the gate. Every danger shows on the water a second before it can touch you.
import * as THREE from './three.module.js';
import { pathX, rng } from './course.js';
import { height } from './terrain.js';
import { SL, floor, mid, half } from './soulland.js';

const C2 = (t, j, w, k) => t[j + k] + (t[j + 3 + k] - t[j + k]) * w; // between two rows of the stream table
const V3 = THREE.Vector3, TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); }, lerp = (a, b, k) => a + (b - a) * k, fr = (x) => x - Math.floor(x);
// the stage is this long. The climax starts when the souls rise, 1450 before the end (soul.js)
export const CLIMB = 1640;
// how long the water warns you before something comes up, how long it takes to come up, and how early it starts (seconds ahead of you)
const TELL = 1.05, UP = 0.42, LEAD = TELL + UP + 0.08;
// the streams: where they start and end, how wide, how fast the souls in them go, and where they run [metres in, metres aside, metres up]
const STREAMS = [
  // off the edge of the lake and down the falls, two of them wound round each other
  { u0: 150, u1: 900, r: 8, v: 150, d: 0.6, helix: [11, 300, 0] }, { u0: 150, u1: 900, r: 8, v: 150, d: 0.6, helix: [11, 300, Math.PI] },
  // from step to step of the stair, up over the hollows and through the arches
  { u0: 1240, u1: 1960, r: 9, v: 150, d: 0.6, pts: [[1240, 40, 16], [1320, 26, 34], [1420, 8, 40], [1560, -16, 48], [1690, -22, 26], [1830, -8, 40], [1960, 20, 14]] },
  // round the bearers
  { u0: 5060, u1: 6330, r: 8, v: 158, d: 0.45, pts: [[5060, 0, 14], [5225, 26, 15], [5385, -26, 16], [5545, 26, 16], [5705, -26, 22], [5865, 26, 22], [6025, -26, 18], [6185, 26, 16], [6330, 0, 12]] },
  // over the giant's lake, past everything that lives there
  { u0: 9380, u1: 10290, r: 10, v: 160, d: 0.6, pts: [[9380, -40, 26], [9520, 34, 12], [9680, 60, 20], [9840, 20, 34], [9990, -20, 40], [10140, 0, 18], [10290, 0, 12]] },
  // the last one: it lifts off the water and runs on up into the gate
  { u0: SL - CLIMB + 60, u1: SL + 40, r: 13, v: 178, d: 0.55, end: 1 },
];
// the rows of the drowned: metres in, then the shape of the row. one: a single one where you are going. pair: two, with a gate of light between them.
// three: three, gates either side of the middle one. wall: six across, one gap with a gate in it. The number is how far aside the row stands
const ROWS = [[1085, 'pair', 0], [1365, 'pair', 0], [1655, 'three', 0], [1945, 'pair', 4], [2240, 'three', 0], [2520, 'wall', 0], [9400, 'pair', 0], [9470, 'three', 0], [9740, 'one', -8], [9860, 'pair', 0], [10030, 'wall', 0], [10190, 'pair', 0]];
const SHAPE = { one: [[0], []], pair: [[-14, 14], [0]], three: [[-27, 0, 27], [-13.5, 13.5]], wall: [[-58, -40, -22, 22, 40, 58], [0]] };
// figures: how big, how far their bodies reach out to you, how tall they stand. Arms: how big, how far they reach out
const FS = 2.0, FR = 2.4 * FS + 1.5, FH = 13.0 * FS, AS = 2.8, AR = 1.0 * AS + 1.5, AH = 10.2 * AS;

export class Flow {
  constructor(S) { this.S = S; this.on = false; this.hits = 0; this.M = new THREE.Matrix4(); this.N = new THREE.Matrix4(); this.B = new THREE.Matrix4(); this.q = new THREE.Quaternion(); this.e = new THREE.Euler(); this.p3 = new V3(); this.s3 = new V3(); this.t3 = new V3(); }
  // ---------- laid out once per visit, the same every time
  lay(a, b, wl) {
    const R = rng(777), r = (x, y) => x + (y - x) * R(); this.a = a; this.b = b; this.wl = wl; this.T = 0; this.cl = -1; this.climb = 0; this.cd = 0; this.hits = 0; this.log = []; this.gy = this.S.gate.y; this.gx = this.S.gate.x;
    this.streams = STREAMS.map((o, j) => { const L = o.u1 - o.u0, n = Math.round(L * o.d), m = []; for (let i = 0; i < n; i++) m.push({ k: (i + R()) / n, ph: R() * TAU, rr: Math.sqrt(R()), w: r(0.4, 1.4) * (R() < 0.5 ? -1 : 1), z: r(0.5, 1.3), c: this.S.hue(R() * 0.92) }); return { ...o, j, L, m, in: 0, was: 0 }; });
    // the rows, and a few more of the drowned off to either side, rising as you pass: they are only there to be seen
    this.figs = []; this.gates = [];
    for (const [u, k, o] of ROWS) { const s = a + u, [xs, gs] = SHAPE[k], px = mid(u) + o, row = []; for (const dx of xs) { const o = this.fig(px + dx, s + r(-2, 2), dx); row.push(o); this.figs.push(o); } for (const dx of gs) this.gates.push({ x: px + dx, y: height(px + dx, s) + 10.5, s, r: 8.5, k: 0, on: true, row, ph: R() * TAU }); }
    for (let u = 1000; u < 10260; u += r(42, 80)) { if (u > 2620 && u < 9360) { u = 9360; continue; } const s = a + u, sd = R() < 0.5 ? -1 : 1, w = Math.min(half(u), 210); this.figs.push(this.fig(mid(u) + sd * w * r(0.72, 0.96), s, 0, true)); }
    // the arms at the end: the ones that come up where you are going, and the ones that only reach for the gate
    this.arms = []; for (let u = SL - CLIMB + 150, i = 0; u < SL - 420; u += r(120, 150), i++) this.arms.push({ u, aim: true, sd: i % 2 ? 1 : -1, st: 'wait', t: 0, x: 0, s: a + u, h: 0, wl: 0, lean: 0, yaw: 0 });
    for (let u = SL - CLIMB + 100; u < SL - 60; u += r(40, 70)) { const s = a + u, sd = R() < 0.5 ? -1 : 1; this.arms.push({ u, aim: false, sd, st: 'wait', t: 0, x: mid(u) + sd * r(48, 88), s, wl: 0, h: 0, lean: r(0.05, 0.3), yaw: r(0, TAU) }); }
    this.arms.sort((p, q) => p.s - q.s); for (const o of this.arms) if (!o.aim) o.wl = height(o.x, o.s);
    // the column over the gate. Before the end it is a thin thread of souls going up into the sky, a mark to fly for
    this.col = []; for (let i = 0; i < 640; i++) this.col.push({ k: R(), ph: R() * TAU, rr: Math.sqrt(R()), z: r(0.5, 1.4), c: this.S.hue(R() * 0.9) });
  }
  fig(x, s, dx, far) { return { x, s, wl: height(x, s), dx, far: !!far, st: 'wait', t: 0, e: 0, arm: 0.12, gl: 0, yaw: Math.PI, sw: Math.random() * TAU, hit: false }; }

  // ---------- where a stream runs at s: middle x, y and how strong it is there (0 off its ends)
  at(o, s) {
    const u = s - this.a; if (u < o.u0 - 1 || u > o.u1 + 1) return null; const f = (u - o.u0) / o.L, k = ease(f * o.L / 90) * ease((1 - f) * o.L / 120); let dx = 0, dy = 9;
    if (o.pts) { const P = o.pts; let i = 0; while (i < P.length - 2 && P[i + 1][0] < u) i++; const A = P[Math.max(0, i - 1)], B = P[i], C = P[i + 1], D = P[Math.min(P.length - 1, i + 2)], t = clamp((u - B[0]) / (C[0] - B[0]), 0, 1), cr = (a, b, c, d) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t); dx = cr(A[1], B[1], C[1], D[1]); dy = cr(A[2], B[2], C[2], D[2]); }
    else if (o.helix) { const [A, L, ph] = o.helix, w = u / L * TAU + ph; dx = Math.cos(w) * A; dy = 13 + Math.sin(w) * A * 0.62; }
    let x = mid(u) + dx, y = floor(u) + dy;
    if (o.end) { const e2 = ease((u - (SL - 420)) / 420); x = lerp(mid(u) + Math.sin(u / 140) * 14, this.gx, e2); y = lerp(floor(u) + 13 + Math.sin(u / 90) * 4, this.gy, e2 * e2); }
    return [x, y, k];
  }

  // ---------- the flight, fixed steps
  step(dt, p) {
    const S = this.S, g = S.g, play = g.mode === 'play'; this.T += dt; this.cd -= dt; const T = this.T;
    // the streams carry you: they bring you up to their speed, hold you up and draw you to their middle. Falling lets you out
    for (const o of this.streams) { o.was = o.in; o.in = 0; const c = this.at(o, p.s); if (!c || p.ride) continue; const [x, y, k] = c, d = Math.hypot(p.x - x, p.y - y), R = o.r + 2; if (d > R || k < 0.05) continue;
      const w = k * ease((1 - d / R) * 1.6); o.in = w; if (p.vs < o.v) p.vs += (o.v - p.vs) * dt * 1.9 * w; p.vx += (x - p.x) * 3.2 * dt * w; if (!p.fall) { p.vy += ((p.gNow || 19) + (y - p.y) * 3 - p.vy * 1.4) * dt * w; p.grounded = false; p.air = Math.max(p.air, 0.4); } p.water = Math.min(1, p.water + dt * 0.25 * w);
      if (!o.was && w > 0.25 && this.cd <= 0) { this.cd = 1.2; S.sfx('stream', { x, s: p.s }); S.ring(p.x, p.s, 1, 18, 0.25, 0.7); } }
    // the drowned. Each one waits until you are about to reach it, then the water warns you, then it comes up
    for (const o of this.figs) {
      o.t += dt; const ds = o.s - p.s;
      if (o.st === 'wait') { if (ds > 0 && ds < Math.max(70, (p.vs + 22) * LEAD) && T > 0.2) { o.st = 'tell'; o.t = 0; S.ring(o.x, o.s, 22, -16, 0.18, 0.6); if (!o.far) S.sfx('tell', { x: o.x, s: o.s, n: (o.dx / 13.5 | 0) + 3 }); } continue; }
      if (o.st === 'tell') { o.gl = ease(o.t / TELL) * 0.3; if (o.t > TELL) { o.st = 'up'; o.t = 0; this.burst(o.x, o.s, o.far ? 0.4 : 1.0, null, o.wl); S.sfx('rise', { x: o.x, s: o.s, far: o.far }); } continue; }
      if (o.st === 'up') { o.e = 1 - (1 - clamp(o.t / UP, 0, 1)) ** 3; o.gl = 0.3; if (o.t > UP) { o.st = 'stand'; o.t = 0; } }
      else if (o.st === 'stand') { o.e = 1; o.gl = Math.max(0.06, o.gl - dt * 0.3); o.arm = lerp(o.arm, 2.35, 1 - Math.exp(-dt * 2.2)); if (o.t > 2.6 || ds < -160) { o.st = 'down'; o.t = 0; } }
      else if (o.st === 'down') { o.e = 1 - ease(o.t / 1.7); o.arm = lerp(o.arm, 0.12, 1 - Math.exp(-dt * 2)); if (o.t > 1.7) { o.st = 'gone'; o.e = 0; } }
      if (o.st === 'up' || o.st === 'stand') o.arm = o.st === 'up' ? lerp(0.12, 0.9, o.e) : o.arm;
      // it turns a little to look at you as you go by
      if (o.e > 0.05) { const w = Math.atan2(-(p.x - o.x), p.s - o.s); o.yaw += Math.atan2(Math.sin(w - o.yaw), Math.cos(w - o.yaw)) * (1 - Math.exp(-dt * 1.2)) * (ds > 0 ? 1 : 0.2); }
      if (o.e > 0.12) this.solid(o, p, o.x, o.s, FR, o.wl - 4 + (FH + 4) * o.e, 'fig');
    }
    // the gates of light between them: through one and you are thrown on
    for (const o of this.gates) { const up = o.row.every((f) => f.st === 'stand' || f.st === 'up' && f.e > 0.6); o.k = clamp(o.k + (up && o.on ? dt * 2.2 : -dt * 1.5), 0, 1); const ds = o.s - p.s;
      if (o.on && o.k > 0.4 && o.ps > 0 && ds <= 0 && Math.hypot(p.x - o.x, p.y - o.y) < o.r + 1.5) { o.on = false; p.boost = Math.max(p.boost, 1.0); p.water = Math.min(1, p.water + 0.3); p.vs += 12; g.ev('gate', { x: o.x, y: o.y, s: o.s, r: o.r }); this.burst(o.x, o.s, 0.5, o.y); S.ring(o.x, o.s, 3, 30, 0.5, 0.5); }
      o.ps = ds; }
    // the end. Once the souls rise (soul.js) the river comes up off the water with them
    if (S.risen >= 0 && this.cl < 0) { this.cl = T; S.sfx('climax', {}); }
    this.climb = this.cl < 0 ? 0 : ease((T - this.cl) / 5);
    for (const o of this.arms) {
      o.t += dt;
      if (o.st === 'wait') { const lead = (p.vs + 22) * LEAD; if (this.cl < 0 || o.s - p.s > (o.aim ? lead : lead + 140) || o.s < p.s) continue;
        if (o.aim) { const t = clamp((o.s - p.s) / Math.max(30, p.vs), 0.6, 2.2); o.x = clamp(p.x + p.vx * t * 0.5, mid(o.u) - 60, mid(o.u) + 60) + o.sd * 1.5; o.yaw = Math.atan2(o.sd, 0) + Math.PI; o.lean = 0.12; } if (o.aim) o.wl = height(o.x, o.s);
        o.st = 'tell'; o.t = 0; S.ring(o.x, o.s, 16, -12, 0.22, 0.6); if (o.aim) S.sfx('bubble', { x: o.x, s: o.s }); continue; }
      if (o.st === 'tell') { if (o.t > TELL) { o.st = 'up'; o.t = 0; this.burst(o.x, o.s, o.aim ? 0.8 : 0.3, null, o.wl); S.sfx('grab', { x: o.x, s: o.s, far: !o.aim }); } continue; }
      if (o.st === 'up') { o.h = 1 - (1 - clamp(o.t / 0.36, 0, 1)) ** 3; if (o.t > 0.36) { o.st = 'hold'; o.t = 0; } }
      else if (o.st === 'hold') { o.h = 1; if (o.t > 1.5 || o.s < p.s - 120) { o.st = 'down'; o.t = 0; } }
      else if (o.st === 'down') { o.h = 1 - ease(o.t / 1.2); if (o.t > 1.2) { o.st = 'gone'; o.h = 0; } }
      if (o.h > 0.15) { const top = o.wl - 4 + (AH + 2) * o.h; this.solid(o, p, o.x, o.s, AR, top, 'arm'); }
    }
  }
  // something standing up out of the water. Come down on its top and it throws you. Fly into its side and it knocks you back and slows you
  solid(o, p, x, s, R, top, k) {
    const dx = p.x - x, ds = p.s - s, d = Math.hypot(dx, ds); if (d > R + 4 || p.y > top + 3) return;
    if (p.y > top - 2.5 && d < R) { this.S.touch(o, p, x, top - 2, s, 3.2, true, 'soul'); return; }
    if (d > R || o.hit || p.inv > 0 || this.S.g.mode !== 'play') return; o.hit = true; this.hits++; (this.log ||= []).push(k + ' ' + Math.round(s - this.a)); const sd = dx >= 0 ? 1 : -1;
    p.vx = sd * 34; p.vs = Math.max(34, p.vs * 0.7); p.vy = Math.max(p.vy, 6); p.boost = 0; p.inv = 1.0; p.x = x + (dx / (d || 1)) * (R + 0.2); if (!d) p.x = x + sd * (R + 0.2);
    o.gl = 0.7; this.S.g.ev('thud', { hit: 1 }); this.S.g.kick(0.7, 1.0); this.S.sfx('chill', { x, s }); const V = this.S.V, c = new V3(0.5, 0.7, 1.0);
    for (let i = 0; i < 40; i++) { const a = Math.random() * TAU, q = 8 + Math.random() * 20; V.part(p.x, p.y, p.s, Math.cos(a) * q, (Math.random() - 0.3) * q, Math.sin(a) * q + p.vs * 0.5, c, 0, 0.5 + Math.random() * 0.6, 0.6 + Math.random() * 0.5, 0, 1.2); }
  }
  // water thrown up where one of them comes through: a column straight up, a ring out, and the souls round it woken
  burst(x, s, k, y, wl) {
    const S = this.S, V = S.V, w = S.spray(1.3), c = S.spray(0.8), y0 = y ?? wl ?? height(x, s);
    if (y == null) { if (k > 0.5) V.sand.fan(Math.round(500 * k), () => { const a = Math.random() * TAU, u = Math.random(), q = (6 + 18 * u) * k, r0 = 3 + Math.random() * 3; V.sand.add(x + Math.cos(a) * r0, y0, s + Math.sin(a) * r0, Math.cos(a) * q, (14 + 30 * Math.random() * (1.2 - u)) * k, Math.sin(a) * q, w, 0.10 + 0.08 * Math.random(), 1.6 + Math.random(), 1); });
      for (let i = 0; i < 60 * k; i++) { const a = Math.random() * TAU, u = Math.random(); V.part(x + Math.cos(a) * 3, y0, s + Math.sin(a) * 3, Math.cos(a) * (4 + 10 * u), (18 + 34 * Math.random()) * k, Math.sin(a) * (4 + 10 * u), i % 4 ? c : w, 0.3, 1.4 + 2.6 * Math.random(), 1 + Math.random(), 24, 1.4); }
      S.ring(x, s, 3, 24, 0.9 * k, 0.4); if (k > 0.5) { S.ring(x, s, 1, 12, 0.5 * k, 0.7); V.pulse(x, s, 0.6 * k, 60); } S.stir(x, s, 40); }
    else { const L = new V3(0.6, 0.85, 1.4); for (let i = 0; i < 70; i++) { const a = i / 70 * TAU, q = 16 + Math.random() * 14; V.part(x + Math.cos(a) * 8, y0 + Math.sin(a) * 8, s, Math.cos(a) * q, Math.sin(a) * q, this.S.g.p.vs * 0.6, L, 0, 0.6 + Math.random() * 0.6, 0.7 + Math.random() * 0.5, 0, 1.4); } }
  }
  // where the autopilot (and the dodging test) steers: away from anything coming up where it is going that it has seen for react seconds, else into the next gate of light
  steer(p, react = 0.25) {
    // what it has seen coming up in the next two seconds, as stretches of the way across that are shut, and the gates in among them
    const hz = [], add = (x, s, R, top, age) => { if (age < react || s < p.s - 2) return; const t = (s - p.s) / Math.max(20, p.vs); if (t > 1.9 || p.y > top + 3) return; hz.push([t, x - R - 3.5, x + R + 3.5]); };
    for (const o of this.figs) { if (o.st === 'tell') add(o.x, o.s, FR, o.wl + FH, o.t); else if (o.st === 'up' || o.st === 'stand') add(o.x, o.s, FR, o.wl + FH, 9); }
    for (const o of this.arms) { if (o.st === 'tell') add(o.x, o.s, AR, o.wl + AH, o.t); else if (o.st === 'up' || o.st === 'hold') add(o.x, o.s, AR, o.wl + AH, 9); }
    const gate = this.gates.find((o) => o.on && o.s > p.s + 8 && o.s < p.s + 200 && Math.abs(o.x - p.x) < 40), toGate = gate ? clamp((gate.x - p.x) / 9, -1, 1) : null;
    if (!hz.length) return toGate;
    // the first lot to reach: if where it is going is shut, the nearest place across that is open, a gate if there is one close by
    const t0 = Math.min(...hz.map((h) => h[0])), iv = hz.filter((h) => h[0] < t0 + 0.35), shut = (x) => iv.some((h) => x > h[1] && x < h[2]), px = p.x + p.vx * 0.12;
    if (!shut(px) && !shut(p.x + p.vx * 0.35)) return toGate != null && !shut(gate.x) ? toGate : null;
    let tgt = px, bd = 1e9; for (const h of iv) for (const x of [h[1] - 0.5, h[2] + 0.5]) if (!shut(x) && Math.abs(x - px) < bd) { bd = Math.abs(x - px); tgt = x; }
    if (gate && !shut(gate.x) && Math.abs(gate.x - px) < bd + 12) tgt = gate.x;
    return clamp((tgt - p.x) / 5, -1, 1);
  }
  // ---------- the picture. Souls into the soul sprites, from n on. Returns how many there are now
  sprites(P, Cc, n, MAX, c, O, best) {
    const T = this.T, lo = c.s - 80, hi = c.s + 1500, put = (x, y, s, sz, col, b) => { if (n >= MAX) return; const k = n * 4; P[k] = x; P[k + 1] = y; P[k + 2] = -(s - O); P[k + 3] = sz; Cc[k] = col[0]; Cc[k + 1] = col[1]; Cc[k + 2] = col[2]; Cc[k + 3] = b; n++; };
    // the streams: every soul in one runs along it, turning slowly round its middle
    // (where each one runs is worked out every 6 metres once a frame, and the souls in it read from that)
    const tb = this.tb || (this.tb = new Float32Array(3 * 300));
    for (const o of this.streams) { const s0 = Math.max(lo, this.a + o.u0), s1 = Math.min(hi, this.a + o.u1); if (s1 <= s0) continue; const sp = o.v / o.L, nt = Math.min(299, Math.ceil((s1 - s0) / 6));
      for (let i = 0; i <= nt; i++) { const C = this.at(o, Math.min(s1, s0 + i * 6)) || [0, 0, 0]; tb[i * 3] = C[0]; tb[i * 3 + 1] = C[1]; tb[i * 3 + 2] = C[2]; }
      for (const m of o.m) { const f = fr(m.k + T * sp), s = this.a + o.u0 + f * o.L; if (s < s0 || s > s1) continue; const q = (s - s0) / 6, i = Math.min(nt - 1, q | 0), w = q - i, j = i * 3, k = C2(tb, j, w, 2); if (k < 0.01) continue;
        const a = m.ph + T * m.w, rr = m.rr * o.r * 0.85, b = k * (0.55 + 0.25 * Math.sin(T * 2.3 + m.ph * 5)); put(C2(tb, j, w, 0) + Math.cos(a) * rr, C2(tb, j, w, 1) + Math.sin(a) * rr * 0.8, s, (0.5 + b * 0.5) * m.z, m.c, b * 1.15); }
      const C = this.at(o, c.s + 40); if (C && C[2] > 0.2) best.push({ x: C[0], y: C[1], s: c.s + 40, b: 1.2 * C[2], c: [0.55, 0.78, 1.0] }); }
    // the water warns you: souls drawn in to the place where something is about to come up, faster as it gets near
    const warn = (x, s, t, R, big, wl) => { const u = clamp(t / TELL, 0, 1); for (let i = 0; i < (big ? 22 : 12); i++) { const a = i / (big ? 22 : 12) * TAU + T * 1.5, r = R * (1.6 - 1.4 * u) + 1, b = (0.4 + 0.9 * u) * (big ? 1 : 0.7); put(x + Math.cos(a) * r, wl + 0.8 + u * 2, s + Math.sin(a) * r, 0.9 + u * 0.6, [0.62, 0.86, 1.0], b); } best.push({ x, y: wl + 2, s, b: 0.6 + u * 1.6, c: [0.6, 0.85, 1.0] }); };
    for (const o of this.figs) if (o.st === 'tell' && o.s > lo && o.s < hi) warn(o.x, o.s, o.t, FR, !o.far, o.wl);
    for (const o of this.arms) if (o.st === 'tell' && o.s > lo && o.s < hi) warn(o.x, o.s, o.t, AR, o.aim, o.wl);
    // the gates of light: a ring of souls, turning
    for (const o of this.gates) { if (o.k < 0.01 || o.s < lo || o.s > hi) continue; const N = 44; for (let i = 0; i < N; i++) { const a = i / N * TAU + T * 0.6 + o.ph, w = 1 + 0.08 * Math.sin(T * 3 + i), b = o.k * (o.on ? 1 : 0.3) * (0.8 + 0.2 * Math.sin(T * 4 + i * 1.7)); put(o.x + Math.cos(a) * o.r * w, o.y + Math.sin(a) * o.r * w, o.s, 1.0, [0.8, 0.92, 1.0], b * 1.6); } if (o.on) best.push({ x: o.x, y: o.y, s: o.s, b: 1.6 * o.k, c: [0.75, 0.9, 1.0] }); }
    // the column over the gate: a thread going up into the sky the whole way, and at the end everything turning round it
    { const cx = this.gx, cs = this.b + 90, K = this.climb, H = 1100; for (const m of this.col) { const f = fr(m.k + T * (0.012 + K * 0.03)), y = f * H, rad = lerp(9 + f * 26, 26 + f * 420, K) * m.rr + 4, a = m.ph + T * (0.25 + K * 0.6) * (1.5 - m.rr), b = (0.30 + K * 0.9) * (1 - f * 0.7) * ease(f * 12) * m.z;
      put(cx + Math.cos(a) * rad, y, cs + Math.sin(a) * rad, (3.0 + K * 3.4) * m.z, m.c, b); } }
    return n;
  }
  // the drowned and the arms, through soul.js's put (kind, matrix, glow, seed)
  bodies(put, cs) {
    const M = this.M, B = this.B, e = this.e, q = this.q;
    for (const o of this.figs) { if (o.e <= 0.004 || Math.abs(o.s - cs) > 2400) continue; const y = o.wl - 4 - (1 - o.e) * (FH + 6) + Math.sin(this.T * 0.9 + o.sw) * 0.4 * o.e, lean = (1 - o.e) * 0.25 - 0.06;
      e.set(lean, o.yaw, Math.sin(this.T * 0.7 + o.sw) * 0.03, 'YXZ'); q.setFromEuler(e); M.compose(this.p3.set(o.x, y, -o.s), q, this.s3.setScalar(FS)); B.copy(M); put('figure', M, o.gl, 0.3 + (o.sw % 0.4));
      for (const d of [1, -1]) { const a = o.arm + Math.sin(this.T * 1.1 + o.sw + d) * 0.06; e.set(a, 0, d * (0.10 + 0.22 * clamp(o.arm - 1.2, 0, 1)), 'XYZ'); q.setFromEuler(e); M.compose(this.p3.set(d * 1.8, 8.9, 0.1), q, this.s3.setScalar(1)).premultiply(B); put('farm', M, o.gl, 0.5); } }
    for (const o of this.arms) { if (o.h <= 0.004 || Math.abs(o.s - cs) > 2400) continue; const y = o.wl - 4 - (1 - o.h) * (AH + 6); e.set(Math.PI - o.lean * o.h - Math.sin(this.T * 1.3 + o.u) * 0.05, o.yaw, 0, 'YXZ'); q.setFromEuler(e); M.compose(this.p3.set(o.x, y, -o.s), q, this.s3.setScalar(AS)); put('arm', M, o.aim ? 0.12 : 0.04, 0.6); }
  }
  // the river under the mirror, for soulfx.js: where it runs from and to, how bright, the flow, and how far it has lifted off at the end
  water(U, O) { const R = U.uSoulR.value, Q = U.uSoulQ.value; R.set(this.a + 150 - O, this.b - O, 1, this.T); Q.set(fr(O / 410 / TAU) * TAU, fr(O / 173 / TAU) * TAU, this.climb, 0); }
  // the sounds, through soul.js (so they go through the mix). n is the sound engine, t when, v how loud for the distance, hz a note to hertz, o where to
  sfx(n, k, d, t, v, hz, o) {
    if (k === 'stream') { n.breath(t, 0.07, 500, 2400, 1.4, 0.25, 0.6); n.glow(t + 0.05, [7, 11, 14], 0.012, 2.6, 0.15, 0.07); }
    else if (k === 'tell') { const m = n.note(d.n ?? 3) + 24, c = n.osc('sine', hz(m), t, TELL * 0.9, TELL + 0.6, 0.02 * v, o); c.frequency.exponentialRampToValueAtTime(hz(m + 7), t + TELL); n.breath(t, 0.05 * v, 200, 900, TELL + 0.2, 0.9, 0.7); }
    else if (k === 'rise') { const w = d.far ? 0.35 : 1; n.hit(t, 0.32 * v * w, 300, 0.6, 1.5, 'lowpass'); n.deep(t, 0.30 * v * w, 58, 36, 1.6); for (const [m, det] of [[0, -6], [7, 5], [12, -3]]) n.osc('triangle', hz(n.note(m) + 12), t + 0.05, 0.5, 3.2, 0.018 * v * w, [n.rev], det); }
    else if (k === 'bubble') { for (let i = 0; i < 6; i++) n.hit(t + i * 0.15 + Math.random() * 0.05, 0.05 * v, 300 + i * 90, 6, 0.12, 'bandpass'); n.breath(t, 0.06 * v, 150, 500, TELL, 0.95, 0.8); }
    else if (k === 'grab') { const w = d.far ? 0.3 : 1; n.hit(t, 0.38 * v * w, 420, 0.7, 1.0, 'lowpass'); n.hit(t, 0.16 * v * w, 1300, 1.2, 0.5, 'bandpass', n.rev); n.deep(t, 0.26 * v * w, 80, 44, 0.9); }
    else if (k === 'chill') { n.hit(t, 0.28, 2600, 0.8, 0.7, 'highpass'); n.deep(t, 0.4, 150, 50, 0.8); const c = n.osc('sine', hz(n.note(1) + 24), t, 0.005, 1.4, 0.03, [n.rev]); c.frequency.exponentialRampToValueAtTime(hz(n.note(1) + 12), t + 1.2); }
    else if (k === 'drink') { n.breath(t, 0.12 * v, 900, 160, 2.4, 0.85, 0.6); n.deep(t, 0.18 * v, 46, 36, 2.6, 1.6); }
    else if (k === 'blow') { n.hit(t, 0.34 * v, 800, 0.5, 1.8, 'bandpass', n.rev); n.breath(t, 0.08 * v, 300, 1600, 2.2, 0.08, 0.5); n.deep(t, 0.3 * v, 70, 32, 1.4); }
    // the way down giving way, each with a voice of its own. What is about to go crackles faster and faster, and it is quiet for a moment before it lands
    else if (k === 'so_crack') { n.tick(t, 1.35, 26, 0.16 * v, 900, 3600); n.swell('sawtooth', 58, 116, t, 1.3, 1.6, 0.07 * v, 160, 900); n.deep(t, 0.22 * v, 40, 60, 1.6, 1.2); }
    else if (k === 'so_break') { n.hit(t, 0.42 * v, 1400, 0.5, 0.4); n.hit(t, 0.4 * v, 220, 0.4, 1.3, 'lowpass'); n.deep(t, 0.3 * v, 110, 40, 1.2); n.breath(t, 0.10 * v, 260, 900, 1.25, 0.95, 0.7); }
    else if (k === 'so_slab') { n.deep(t, 0.62 * v, 74, 26, 2.2, 0.006); n.hit(t, 0.5 * v, 240, 0.4, 1.6, 'lowpass'); n.hit(t + 0.02, 0.2 * v, 1100, 0.4, 1.8, 'bandpass', n.rev); n.tick(t + 0.1, 1.4, 9, 0.07 * v, 500, 1800); }
    else if (k === 'so_tick') n.tick(t, 0.5, 9, 0.12, 700, 2600);
    else if (k === 'so_tile') { n.knock(t, 70 + Math.random() * 30, 0.26, 0.5, 700); n.hit(t, 0.12, 300, 0.5, 0.8, 'lowpass', n.rev); }
    else if (k === 'so_splash') { n.hit(t, 0.28 * v, 900, 0.4, 1.1, 'bandpass'); n.hit(t + 0.05, 0.2 * v, 260, 0.5, 1.2, 'lowpass'); n.breath(t + 0.1, 0.06 * v, 1800, 500, 1.4, 0.1, 0.5); }
    else if (k === 'so_grind') { n.breath(t, 0.16 * v, 130, 240, 0.9, 0.6, 1.6); n.hit(t + 0.75, 0.16 * v, 180, 0.6, 0.4, 'lowpass'); }
    else if (k === 'so_bell') n.bell(t, d.u > 9000 ? 87 : 116, 0.16 * v * v, 6);
    else if (k === 'so_scrape') { n.breath(t, 0.16, 1400, 500, 0.45, 0.1, 0.9); n.tick(t, 0.3, 5, 0.06, 1200, 3200); }
    else if (k === 'so_lift') { n.breath(t, 0.16, 300, 2200, 1.8, 0.6, 0.6); n.glow(t, [0, 4, 7, 11], 0.02, 2.6, 0.3, 0.1); }
    else if (k === 'so_wind') { n.breath(t, 0.18, 260, 2600, 1.5, 0.35, 0.8); n.breath(t + 0.12, 0.10, 900, 3400, 1.2, 0.4, 2.4); n.glow(t, [7, 11, 14, 18], 0.016, 2.2, 0.12, 0.07); }
    else if (k === 'curtain') { n.breath(t, 0.24, 700, 3200, 0.9, 0.1, 0.4); n.hit(t, 0.2, 400, 0.4, 0.7, 'lowpass'); }
    else if (k === 'climax') { for (const [m, dl] of [[0, 0], [7, 0.15], [12, 0.3], [16, 0.5], [19, 0.7], [24, 1.0]]) { n.osc('triangle', hz(n.note(0) + m), t + dl, 1.8, 9, 0.022, [n.rev], -5); n.osc('sine', hz(n.note(0) + m), t + dl, 2.2, 9, 0.016, [n.rev], 6); } n.deep(t, 0.3, 41, 30, 8, 2.5); n.breath(t, 0.06, 200, 3000, 7, 0.6, 0.4); }
  }
}
