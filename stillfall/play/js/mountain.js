// The seated mountain at the end of Hush. He is on the skyline from the moment you arrive, and he never gets up. You fly at him the whole way.
// He is what the old story says about flying out of an open palm: however far you go, you are still in it.
// How it goes: silk runs down from the eye that is open to the snow ahead of you, and stone monks climb down it. Fly through a line and it parts, the monk falls,
// and the lid it was holding up drops a little. When every line of an eye is cut that eye closes. Two eyes, then the one between them, and he is at rest.
// Meanwhile palms of earth come down flat on your way, and from the second eye on, lightning falls where he looks. Everything shows where it will be before it is there.
// This is where everything is and what it does to you. How it looks is mountfx.js, how it sounds mountsnd.js.
import { height } from './terrain.js';
import { pathX } from './course.js';
import { BODY, V as W3, ik, turn } from './buddha.js';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k, ss = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }, ex = (dt, r) => 1 - Math.exp(-dt * r), { add, sub, mul, dot, len, nrm, mix } = W3;
export const HUSH = 4, MH = 7000; // the world he is in, and how tall he sits, in metres. Nothing else in the game is anywhere near it
const SIT = 8600, WAKE = 9200; // how far past the end of the level he sits, and how near you are when he opens his eyes
// the ground he sits over is wide and open, so nothing stands between you and him. It lies down while you are being shown him
export const FLAT = [20, 17, 10, 0, 0, 34, 0, 36];
export const NEED = [3, 3, 4]; // lines to cut for each eye
const DIST = [6400, 6000, 5600]; // how far off he is with each eye open
// the eyes, in his own units. 0 his right (on your left), 1 his left, 2 the one between the brows
export const EYES = [[-0.0350, 0.787, 0.104], [0.0350, 0.787, 0.104], [0, 0.821, 0.114]];
// a palm of earth. L: from the wrist to the fingertips, in metres. The shape it hits with is the shape you see: the same bones as the sculpture
export const HL = 0.206, FING = [[-0.0355, -0.0960, -0.17, 0.0760, 0.0118], [-0.0120, -0.1010, -0.055, 0.0885, 0.0126], [0.0120, -0.1000, 0.055, 0.0835, 0.0123], [0.0345, -0.0930, 0.18, 0.0680, 0.0110]];
const THUMB = [[-0.026, -0.022], [-0.0840, -0.1010], 0.0140];
export const PALM = { form: 1.1, aim: 1.0, fall: 0.42, stay: 1.3, back: 1.4, high: 460 }; PALM.tell = PALM.form + PALM.aim + PALM.fall;
const BOLT = 1.2, ROW = 1.8, RB = 21; // how long a mark is on the ground before the lightning comes, and how wide it is
// is a point (x across, y along, both in the hand's own units, the wrist at 0, fingers down -y) under the hand? m: how much wider than it is
export function under(x, y, m = 0) { if (y < 0.03 + m && y > -0.105 - m && Math.abs(x) < 0.047 + m) return true;
  for (const [fx, fy, a, l, r] of FING) { const s = Math.sin(a), c = Math.cos(a), dx = x - fx, dy = y - fy, t = clamp(dx * s - dy * c, 0, l); if (Math.hypot(dx - s * t, dy + c * t) < r + m) return true; }
  const [A, B, r] = THUMB, ex_ = B[0] - A[0], ey = B[1] - A[1], t = clamp(((x - A[0]) * ex_ + (y - A[1]) * ey) / (ex_ * ex_ + ey * ey), 0, 1); return Math.hypot(x - A[0] - ex_ * t, y - A[1] - ey * t) < r + m; }

export class Mountain {
  constructor() { this.see = false; this.from = 0; this.met = false; this.reset(); }
  reset() { Object.assign(this, { st: 'off', flat: false, T: 0, t: 0, b: null, ext: 0, hold: false, done: false, veil: 0, eye: 0, cuts: 0, wound: 0, over: false, lid: [0.30, 0.30, 0], want: [0.30, 0.30, 0], flash: [0, 0, 0], palms: [], lines: [], marks: [], rows: 0, plan: null, pT: 0, halo: 0, haloW: 0, fold: 0, foldW: 0, calm: 0, storm: 0, shiver: 0, breath: 0, look: [0, 0.1], lean: [0.02, 0, 0], arms: null, gate: null, po: null, its: null, lift: 0, hand: null, cine: 0, D: 13000, told: 0, n: 0 }); }
  get busy() { return this.st !== 'off' && this.st !== 'far' && !this.done; }
  // three hits and you come back to the eye you were on
  back() { if ((this.st === 'fight' || this.st === 'wake' || this.st === 'turn') && this.base) { this.from = this.eye; this.met = true; return this.base + SIT - WAKE - 300; } return undefined; }
  wpt(l, o = this.b) { return [o.x + l[0] * MH, o.y + l[1] * MH, o.s - l[2] * MH]; } // a point of his in the world: x, y, how far along
  loc(w, o = this.b) { return [(w[0] - o.x) / MH, (w[1] - o.y) / MH, (o.s - w[2]) / MH]; }
  // his head turns a little, so the eyes do too
  eyeAt(i) { const nk = [BODY.NK[0], BODY.NK[1], BODY.NK[2]], q = turn(sub(EYES[i], nk), this.look[1], this.look[0], 0); return this.wpt(add(add(BODY.WP, turn(sub(nk, BODY.WP), ...this.lean)), turn(q, ...this.lean))); }
  mark(l = [0, 0.75, 0.1]) { const w = this.wpt(l); return { x: w[0], y: w[1], s: w[2] }; }
  step(dt, w) {
    const p = w.p; this.ev = w.ev; this.chill = w.chill; this.p = p; this.slowK = w.chill ? 1.3 : 1;
    if (!w.here) { this.hold = false; if (this.st !== 'off') { this.veil = Math.max(0, this.veil - dt / 1.2); if (this.veil <= 0) { const f = this.from, m = this.met; this.reset(); this.from = f; this.met = m; } } return; }
    if (this.st !== 'off' && (this.s0 !== w.s0 || p.t < this.pt)) { const f = this.from, m = this.met; this.reset(); this.from = f; this.met = m; } this.pt = p.t;
    this.s0 = w.s0; this.base = w.base; const end = w.s0 + w.base; this.t += dt; this.T += dt;
    if (this.st === 'off') { this.st = 'far'; this.T = 0; const s = end + SIT; this.b = { x: pathX(end) * 0.3, y: Math.min(height(0, s), height(300, s), height(-300, s)) - 40, s }; this.armsRest(); }
    this.live = w.live; this.hold = w.live && !this.done; const B = this.b;
    if (!w.live) { this.st = 'far'; B.s = Math.max(end + SIT, p.s + 10500); this.veil += (1 - this.veil) * ex(dt, 0.5); this.idle(dt, p); this.ext = 0; return; } // on the skyline and nothing more: endless, the daily fall, the start screen
    if (this.its !== w.items) { this.its = w.items; if (!this.po || !w.items.includes(this.po)) { this.po = null; let m = Infinity; for (const o of w.items) if (o.t === 'portal' && o.s >= end - 1 && o.s < m) { m = o.s; this.po = o; } } }
    this.veil += (1 - this.veil) * ex(dt, 0.6);
    if (this.st === 'far') { this.D = B.s - p.s; this.idle(dt, p); if (this.D < WAKE) { if (w.ready) this.wake(w); else B.s = p.s + WAKE; } }
    else { // however fast you go he is no nearer, until he wants to be
      const want = this.st === 'wake' ? 6600 : this.st === 'end' || this.st === 'done' ? 10500 : DIST[this.eye]; this.D += (want - this.D) * ex(dt, 0.45); B.s = p.s + this.D; B.x += (pathX(p.s) * 0.55 + p.x * 0.25 - B.x) * ex(dt, 0.12);
      if (this.st === 'wake') this.waking(dt, p); else if (this.st === 'turn') this.turning(dt, p); else if (this.st === 'fight') this.fight(dt, p); else if (this.st === 'end') this.ending(dt, p, w); else this.after(dt, p, w); }
    this.move(dt, p);
    for (const o of this.palms) this.palm(o, dt, p); this.palms = this.palms.filter((o) => o.t < o.end);
    for (const o of this.lines) this.line(o, dt, p); this.lines = this.lines.filter((o) => !o.off);
    for (const o of this.marks) this.bolt(o, dt, p); this.marks = this.marks.filter((o) => o.t < o.T + 1.6);
    // the gate waits past the end of all of it
    if (this.po) { const o = this.po; if (!this.gate) this.gate = { x: o.x, s: o.s }; if (this.st !== 'done') this.gate.s = Math.max(end, p.s + 2400); o.s = this.gate.s; o.x = this.gate.x; o.y = height(o.x, o.s); o.on = true; o.hide = this.st !== 'far' && this.st !== 'done'; this.ext = Math.max(0, this.gate.s - end); }
  }
  wake(w) { this.st = 'wake'; this.T = 0; this.eye = this.from; this.n = 0; this.wound = 0; this.short = this.met; this.met = true; this.want = [0, 0, 0]; for (let i = 0; i < 3; i++) if (i < this.eye) this.want[i] = 0; this.haloW = this.eye > 1 ? 1 : 0;
    for (let i = w.items.length - 1; i >= 0; i--) { const o = w.items[i]; if (o.s > w.p.s + 60 && o.t !== 'portal') w.items.splice(i, 1); } this.ev('bm_wake', { ...this.mark(), short: this.short }); }
  // his eyes come open one at a time, the snow comes off his shoulders, and you see all of him once
  waking(dt, p) { const t = this.T, e = this.short ? 2.6 : 8.0; p.inv = Math.max(p.inv, 0.4); this.cine = this.short ? 0 : clamp(Math.min(t / 0.01, (e - 0.9 - t) / 0.01), 0, 1); const o = this.short ? 0.8 : 3.4; if (t > o) { if (!this.told) { this.told = 1; this.ev('bm_eye', { ...this.mark(EYES[this.eye]), i: this.eye }); } this.want[this.eye] = 1; } if (t > e) this.go(); }
  go() { this.st = 'fight'; this.T = 0; this.cine = 0; this.cuts = 0; this.pT = 0; this.step_ = 0; this.plan = PLAN[this.eye]; this.want[this.eye] = 1; this.ev('bm_go', { eye: this.eye }); }
  fight(dt, p) { this.pT += dt / (this.chill ? 1.25 : 1); this.storm += ((this.eye === 0 ? 0 : 1) - this.storm) * ex(dt, 0.5); if (this.over) return; const P = this.plan, n = P.length - 1;
    while (this.step_ < n && this.pT >= P[this.step_][0]) { const [, k, a, b] = P[this.step_++]; this['a_' + k](p, a, b); } if (this.pT >= P[n]) { this.pT -= P[n]; this.step_ = 0; } }
  // ---------- one eye shuts and the next one opens
  shut(p) { const i = this.eye; this.want[i] = 0; this.flash[i] = 1; for (const o of this.palms) if (o.t < PALM.tell * this.slowK) o.t = Math.max(o.t, o.end - PALM.back); for (const l of this.lines) if (l.st !== 'cut') this.part(l, 0.2, true); this.marks = this.marks.filter((m) => m.t > m.T); this.T = 0;
    if (i >= 2) { this.st = 'end'; this.ev('bm_end', this.mark(EYES[i])); return; } this.st = 'turn'; this.ev('bm_shut', { ...this.mark(EYES[i]), i }); }
  turning(dt, p) { const t = this.T; p.inv = Math.max(p.inv, 0.2); this.storm += (1 - this.storm) * ex(dt, 0.4); if (t < 90 && (this.eye === 0 && t > 2.4 || this.eye === 1 && t > 3.4)) { this.eye++; this.from = this.eye; this.cuts = 0; this.wound = 0; this.half = 1; this.want[this.eye] = 1; this.ev('bm_eye', { ...this.mark(EYES[this.eye]), i: this.eye }); this.T = 100; }
    if (this.eye === 1 && t > 0.8 && t < 90) this.haloW = 1; if (t > 101.9) this.go(); }
  // ---------- what he does. [when, what, how many, spacing]
  reach(p) { return clamp((22 + p.vs * 0.5) / 60, 0.55, 1); } // how fast you can get to one side. What he brings down is never wider than you have time to leave
  spot(p, T, k = 0.5) { const at = p.s + Math.max(p.vs, 45) * T, c = pathX(at); return [clamp(p.x + p.vx * T * k, c - 170, c + 170), at]; }
  // silk: from the eye to the snow ahead, a little to one side of you
  a_silk(p, n) { for (let k = 0; k < n; k++) { const T = 3.5 + k * 0.95, [x, at] = this.spot(p, T, 0.25), sd = (this.n++ & 1 ? 1 : -1) * (this.eye === 0 && this.cuts === 0 ? 0.6 : 1); this.throw_(x + sd * (24 + 22 * rnd(this.n)), at, k * 0.38); } this.ev('bm_silk', { ...this.mark(EYES[this.eye]), n }); }
  throw_(x, s, wait) { this.lines.push({ x, s, y: height(x, s) - 1.5, e: this.eye, t: -wait, st: 'cast', u: 900 + 160 * rnd(this.n + 3), v: 0, ph: rnd(this.n + 7) * 6.28, wob: 0, m: { st: 'ride', x: 0, y: 0, s: 0, vx: 0, vy: 0, vs: 0, a: 0, t: 0, spin: 0 }, cutU: 0, cutT: 0, id: this.n }); }
  // a point on a line, d metres up from where it is tied. It hangs, and it shakes when it is hit
  on(l, d, o = []) { const E = l.E || (l.E = this.eyeAt(l.e)), L = E[2] - l.s, q = clamp(d / L, 0, 1), sag = 0.115 * L * 4 * q * (1 - q), w = l.wob * Math.sin(q * 60 - l.t * 34) * Math.min(1, q * 30); o[0] = lerp(l.x, E[0], q) + w; o[1] = lerp(l.y, E[1], q) - sag + w * 0.4; o[2] = l.s + (E[2] - l.s) * q; return o; }
  line(l, dt, p) {
    l.t += dt; if (l.t < 0) return; l.E = this.eyeAt(l.e); l.wob *= Math.exp(-dt * 2.6); const m = l.m, A = this._a || (this._a = []);
    if (l.st === 'cast' && l.t > 0.55) { l.st = 'taut'; l.wob = 2.4; this.ev('bm_tie', { x: l.x, y: l.y + 2, s: l.s }); }
    if (l.st === 'taut') { const d = p.s - l.s; // where the line is as you go by it
      if (d > 0 && d < 1500 && !p.dead) { this.on(l, d, A); const R = this.chill ? 19 : 14; if (Math.abs(A[0] - p.x) < R && Math.abs(A[1] - p.y) < R * 1.25) { this.part(l, d); this.count(p); } }
      if (d > 420) { l.st = 'cut'; l.cutT = 0; l.cutU = 0; l.miss = 1; } }
    if (l.st === 'cut') { l.cutT += dt; if (l.cutT > 1.5 && (m.st === 'gone' || m.st === 'ride')) l.off = true; }
    this.monk(l, m, dt, p); }
  part(l, d, quiet) { l.st = 'cut'; l.cutT = 0; l.cutU = d; const m = l.m; if (m.st === 'ride') { m.st = 'fall'; m.t = 0; m.vx = (rnd(l.id + 11) - 0.5) * 34; m.vy = 9; m.vs = quiet ? 60 : Math.max(70, this.p.vs * 0.72); m.spin = (rnd(l.id + 5) - 0.5) * 5; } }
  count(p) { this.cuts++; const i = this.eye, n = NEED[i]; this.want[i] = 1 - 0.72 * this.cuts / n; this.flash[i] = 0.7; p.water = Math.min(1, p.water + 0.3); p.flow++; p.boost = Math.max(p.boost, 0.35); this.ev('bm_cut', { x: p.x, y: p.y, s: p.s, n: this.cuts, of: n }); if (this.cuts >= n) this.shut(p); }
  // a monk rides his line down hand over hand, lets go when you are near and comes at you with an open palm. Cut the line and he falls
  monk(l, m, dt, p) { m.t += dt; const A = this._b || (this._b = []);
    if (m.st === 'ride') { if (l.t < 0.55) { m.s = l.E[2]; return; } l.v += ((l.u > 330 ? 235 : 60) - l.v) * ex(dt, 1.6); l.u = Math.max(70, l.u - l.v * dt); this.on(l, l.u, A); m.x = A[0]; m.y = A[1]; m.s = A[2]; m.a = l.u;
      if (l.st === 'taut' && !this.over && m.s - p.s < 60 + p.vs * 1.25 && m.s > p.s + 30) { m.st = 'leap'; m.t = 0; const T = m.T = 1.05 * this.slowK, at = p.s + p.vs * T; m.tx = clamp(p.x + p.vx * T * 0.4, m.x - 90, m.x + 90); m.ts = at; m.ty = height(m.tx, at) + 2; m.x0 = m.x; m.y0 = m.y; m.s0 = m.s; this.ev('bm_leap', { x: m.tx, y: m.ty, s: at }); } }
    else if (m.st === 'leap') { const u = clamp(m.t / m.T, 0, 1), e = u * u * (1.6 - 0.6 * u); m.x = lerp(m.x0, m.tx, ss(u)); m.s = lerp(m.s0, m.ts, ss(u)); m.y = lerp(m.y0, m.ty, e) + Math.sin(u * Math.PI) * 26 * (1 - u); 
      if (u >= 1) { m.st = 'land'; m.t = 0; this.ev('bm_land', { x: m.x, y: m.ty, s: m.s }); if (Math.hypot(p.x - m.x, p.s - m.s) < 15 && p.y - m.ty < 34) this.strike(p, 'monk', m.x); } }
    else if (m.st === 'land') { if (m.t < 0.5 && Math.hypot(p.x - m.x, p.s - m.s) < 8 && p.y - m.ty < 15) this.strike(p, 'monk', m.x); if (m.t > 2.4) m.st = 'gone'; }
    else if (m.st === 'fall') { m.vy -= 62 * dt; m.x += m.vx * dt; m.y += m.vy * dt; m.s += m.vs * dt; m.a += m.spin * dt; const g = height(m.x, m.s) + 1; if (m.y < g) { m.y = g; m.st = 'gone'; m.t = 0; this.ev('bm_break', { x: m.x, y: g, s: m.s }); } } }
  // a palm of earth: it gathers out of the air over your way, its shadow falls, and it comes down flat
  a_palm(p, n = 1, gap = 0) { for (let k = 0; k < n; k++) { const T = PALM.tell * this.slowK + k * gap, [x, at] = this.spot(p, T, 0.5); this.drop(x + (k ? (k & 1 ? 1 : -1) * 46 : 0), at + 24, (n > 2 ? 230 : n > 1 ? 280 : 360) * this.reach(p), k * gap, k); } }
  drop(x, s, L, wait, k) { const sd = (this.n++ + k) & 1 ? 1 : -1, yaw = sd * 0.14, sc = L / HL; x -= sd * 0.020 * sc; /* you are always nearer the side without the thumb, so there is a short way out */ let g = -1e9; for (let i = -2; i <= 2; i++) for (let j = -3; j <= 3; j++) g = Math.max(g, height(x + i * L * 0.12, s + j * L * 0.15)); g = Math.min(g, height(x, s) + 9);
    const o = { x, s: s + L * 0.5, g, L, sc, yaw, sd, t: -wait, th: 0.0155 * sc, y: g + PALM.high, sh: 0, st: 'form', end: (PALM.form + PALM.aim) * this.slowK + PALM.fall + PALM.stay + PALM.back, id: this.n }; this.palms.push(o); this.press = { i: sd > 0 ? 1 : 0, t: -wait, o }; }
  palm(o, dt, p) { o.t += dt; if (o.t < 0) return; const k = this.slowK, t1 = PALM.form * k, t2 = t1 + PALM.aim * k, t3 = t2 + PALM.fall, t4 = t3 + PALM.stay, t = o.t; if (!o.ev0) { o.ev0 = 1; this.ev('bm_palm', { x: o.x, y: o.y, s: o.s, T: t3 }); }
    if (t < t2) { const u = t / t2; o.y = o.g + o.th + PALM.high * (1 - 0.16 * ss(u)) + 10 * Math.sin(u * 5) * (1 - u) + 26 * ss((t - t2 + 0.22) / 0.22); o.st = t < t1 ? 'form' : 'aim'; o.sh = ss(t / t1) * 0.55 + 0.25 * ss((t - t1) / (t2 - t1)); } // it draws back up a little just before it comes
    else if (t < t3) { const u = (t - t2) / PALM.fall; if (o.y1 == null) o.y1 = o.y; o.st = 'fall'; o.y = lerp(o.y1, o.g + o.th, u * u); o.sh = 0.8 + 0.2 * u; }
    else if (t < t4) { o.y = o.g + o.th - 1.5; o.sh = 1; if (o.st !== 'down') { o.st = 'down'; this.ev('bm_slam', { x: o.x, y: o.g, s: o.s - o.L * 0.5, w: o.L * 0.45, l: o.L, yaw: o.yaw }); const dx = p.x - o.x, ds = p.s - (o.s - o.L * 0.5), r = Math.hypot(dx, ds); if (r < 260 && p.y - o.g < 120 && !this.in(o, p, 1.5)) { const f = 1 - r / 260; p.vx += Math.sign(dx || 1) * 26 * f; p.vy += 13 * f; if (r < 150 && p.inv <= 0) { p.boost = Math.max(p.boost, 0.6); p.water = Math.min(1, p.water + 0.2); p.flow++; this.ev('bm_graze', { x: p.x, y: p.y, s: p.s }); } } } }
    else { o.st = 'go'; o.sh = Math.max(0, 1 - (t - t4) / 0.6); o.y = o.g + o.th - 1.5 - o.th * 1.6 * ss((t - t4) / PALM.back); if (!o.ev1) { o.ev1 = 1; this.ev('bm_crumble', { x: o.x, y: o.g + o.th, s: o.s - o.L * 0.5, l: o.L, o }); } return; }
    // under it the air presses you flat
    if (t < t3 && t > t1 * 0.6 && p.y < o.y && this.in(o, p, 10)) { p.vy -= (34 + 60 * o.sh) * dt; }
    // once it lies there it is ground like any other: run at it and it throws you up over its back
    if (o.st === 'down' && t > t3 + 0.12 && !p.dead) { const top = o.y + o.th + 2; if (p.y < top && this.in(o, p, 2)) { p.vy = Math.max(p.vy, 44); p.y += Math.min(top - p.y, 120 * dt); p.grounded = false; if (!o.rode) { o.rode = 1; p.boost = Math.max(p.boost, 0.4); this.ev('bm_graze', { x: p.x, y: p.y, s: p.s }); } } return; }
    if ((o.st === 'fall' || o.st === 'down') && Math.abs(p.y - o.y) < o.th + 1.8 && this.in(o, p, 1.4)) this.strike(p, 'palm', o.x); }
  in(o, p, m) { const dx = p.x - o.x, ds = p.s - o.s, c = Math.cos(o.yaw), s = Math.sin(o.yaw), lx = (dx * c + ds * s) / o.sc * o.sd, ly = (-dx * s + ds * c) / o.sc; return under(lx, ly, m / o.sc); } // fingers towards you
  // lightning where he looks
  a_bolt(p, n, gap = 0.5) { for (let k = 0; k < n; k++) this.marks.push({ t: -k * gap, T: BOLT * this.slowK, r: RB * lerp(0.7, 1, (this.reach(p) - 0.55) / 0.45), k: 0, e: this.eye === 2 && k & 1 ? 2 : this.eye }); this.ev('bm_gaze', this.mark(EYES[this.eye])); }
  a_row(p) { const T = ROW * this.slowK, [x0, at] = this.spot(p, T, 0.3), n = 9, u = rnd(++this.n), o = x0 + (u < 0.5 ? -1 : 1) * (58 + 34 * Math.abs(u * 2 - 1)) * this.reach(p); for (let k = -(n - 1) / 2; k <= (n - 1) / 2; k++) { const x = o + (Math.abs(k) + 0.45) * 46 * Math.sign(k || 1); if (k === 0) continue; this.marks.push({ t: 0, T: T + Math.abs(k) * 0.05, r: RB, x, s: at, y: height(x, at), k: 1, e: 3 }); } this.ev('bm_gaze', { ...this.mark(EYES[2]), row: 1 }); }
  bolt(m, dt, p) { m.t += dt; if (m.t < 0) return; if (m.x == null) { const [x, s] = this.spot(p, m.T, 0.45); m.x = x; m.s = s; m.y = height(x, s); this.ev('bm_mark', { x, y: m.y, s, T: m.T }); }
    if (!m.hit && m.t >= m.T) { m.hit = 1; m.from = m.e === 3 ? null : this.eyeAt(Math.min(2, m.e)); this.flash[Math.min(2, this.eye)] = 1; this.ev('bm_bolt', { x: m.x, y: m.y, s: m.s, from: m.from, m }); if (Math.hypot(p.x - m.x, p.s - m.s) < m.r + 1 && p.y - m.y < 150) this.strike(p, 'bolt', m.x); } }
  strike(p, k, x) { if (this.see || p.inv > 0 || this.over || p.roll > 0.2 && k !== 'palm' || this.st === 'end' || this.st === 'done') return; const c = this.chill; this.wound = c ? Math.min(2, this.wound + 1) : this.wound + 1; p.inv = c ? 2.6 : 1.9; p.ride = null; p.flow = 0; p.boost = 0; p.water *= 0.6; p.vio = 0; p.vs *= 0.82; p.vx += (p.x >= x ? 1 : -1) * 44; p.vy = k === 'palm' ? Math.min(p.vy, -20) : Math.max(p.vy, 16); if (this.wound >= 3) this.over = true; this.ev('slap', { n: this.wound, over: this.over, k: 'mount_' + k }); }
  // ---------- the last eye shuts. The storm stops where it is, and the ground you have been flying over all this time closes its fingers round you
  ending(dt, p, w) { const t = this.T; p.inv = 1; this.storm *= Math.exp(-dt * 0.8); this.foldW = t > 1.2 && t < 15 ? 1 : 0; this.haloW = t > 4.0 ? 0 : 1; this.calm += ((t > 0.6 ? 1 : 0) - this.calm) * ex(dt, 0.9);
    if (t > 3.2 && !this.hand) { this.hand = { x: p.x, s: p.s + 420, y: height(p.x, p.s) - 900, rise: 0, curl: 0.15, open: 0, L: 1900 }; this.ev('bm_hand', { x: p.x, s: p.s }); }
    if (this.hand) { const h = this.hand; h.x += (p.x - h.x) * ex(dt, 2); h.s = p.s; h.rise = ss((t - 3.2) / 4.6); h.curl = lerp(0.15, 1, ss((t - 3.6) / 3.4)) * (1 - ss((t - 10.5) / 3.2)); h.open = ss((t - 10.5) / 3.2); }
    this.lift = ss((t - 4.6) / 4) * (1 - ss((t - 13.2) / 2.4)); this.cine = clamp((t - 3.4) / 0.01, 0, 1) * clamp((14.6 - t) / 0.01, 0, 1);
    // you are carried: nothing to steer, nothing to dodge
    if (t > 4.4) { const g = height(p.x, p.s), y = g + 30 + 330 * this.lift; p.vy += ((y - p.y) * 1.6 - p.vy) * ex(dt, 3); p.y += (y - p.y) * ex(dt, 1.2); p.vs += (lerp(62, 128, ss((t - 12.6) / 2)) - p.vs) * ex(dt, 1.4); p.vx *= Math.exp(-dt * 1.6); p.grounded = false; }
    if (t > 10.6 && !this.told2) { this.told2 = 1; this.ev('bm_open', { x: p.x, s: p.s + 900 }); }
    if (t > 14.6) { this.st = 'done'; this.done = true; this.cine = 0; this.from = 0; this.met = false; this.gate = { x: pathX(p.s + 1100) * 0.4 + p.x * 0.4, s: p.s + 1100 }; this.ev('bm_done', { x: this.gate.x, s: this.gate.s }); } }
  after(dt) { this.hand = null; this.calm *= Math.exp(-dt * 0.25); this.haloW = 0; this.foldW = 0; }
  // ---------- how he holds himself
  idle(dt, p) { const B = this.b; this.want = [0.30, 0.30, 0]; this.haloW = 0; this.D = B.s - p.s; this.move(dt, p); }
  armsRest() { this.arms = [0, 1].map((i) => { const s = i ? 1 : -1; return { W: [s * 0.075, 0.205 - i * 0.012, 0.225], D: nrm([-s, -0.05, 0.2]), N: [0, 1, 0], c: [0.35, 0.35, 0.35, 0.35] }; }); }
  move(dt, p) { this.breath += dt * (0.55 - 0.25 * this.calm); for (let i = 0; i < 3; i++) { this.lid[i] += (this.want[i] - this.lid[i]) * ex(dt, this.want[i] < 0.05 ? 1.1 : 1.7); this.flash[i] = Math.max(0, this.flash[i] - dt * 1.7); }
    this.halo += clamp(this.haloW - this.halo, -dt / 3.2, dt / 3.6); this.fold += (this.foldW - this.fold) * ex(dt, 1.1); if (!this.arms) this.armsRest(); const br = 0.004 * Math.sin(this.breath);
    // he follows you with his head, slowly, as something that size would
    const l = this.loc([p.x, p.y, p.s]), act = this.st === 'fight' || this.st === 'wake' || this.st === 'turn', yw = clamp(Math.atan2(l[0], l[2]) * (act ? 1.6 : 0.5), -0.3, 0.3), pt = act ? 0.27 + 0.05 * this.eye : this.st === 'end' ? 0.34 : 0.12; this.look[0] += (yw - this.look[0]) * ex(dt, 0.8); this.look[1] += (pt - this.look[1]) * ex(dt, 0.7);
    // where the hands are: in his lap, or raised and pressing down with every palm of earth, or open at his sides under the thousand, or together at the end
    const pr = this.press; if (pr) pr.t += dt; const fT = PALM.tell * this.slowK; let ly = 0, lp = act ? 0.03 + 0.025 * this.eye : 0.02;
    this.arms.forEach((a, i) => { const s = i ? 1 : -1; let W = [s * 0.075, 0.205 - i * 0.012, 0.225], D = nrm([-s, -0.05, 0.2]), N = [0, 1, 0], c = 0.35, r = 1.5;
      if (act && !i) { W = [-0.215, 0.445, 0.255]; D = nrm([-0.10, 1, 0.04]); N = [0.05, 0.05, 1]; c = [0.10, 0.07, 0.09, 0.14]; } // one hand up, open toward you: do not be afraid. The other stays in his lap
      if (act && pr && pr.i === i && pr.t < fT + 1.6 && pr.t > 0) { const W0 = W, D0 = D, N0 = N, t = pr.t / this.slowK, up = ss(t / 1.3), dn = ss((pr.t - fT + PALM.fall) / PALM.fall), bk = ss((pr.t - fT - 0.7) / 0.9); W = mix(mix(W, [s * 0.27, 0.70, 0.40], up), [s * 0.20, 0.36, 0.50], dn); W = mix(W, W0, bk); D = nrm(mix(mix(D, [-s * 0.15, 0.75, 0.6], up), [-s * 0.15, 0.1, 1], dn)); D = nrm(mix(D, D0, bk)); N = nrm(mix(mix([0, 0.05, 1], [0, -0.6, 0.8], up), [0, -1, 0.1], dn)); N = nrm(mix(N, N0, bk)); r = 7; lp = lp + 0.10 * dn * (1 - bk) - 0.05 * up * (1 - dn); ly = -s * 0.10 * up * (1 - bk); }
      if (this.fold > 0.02) { const k = ss(this.fold); W = mix(W, [s * 0.021, 0.44, 0.225], k); D = nrm(mix(D, [-s * 0.05, 1, 0.10], k)); N = nrm(mix(N, [-s, 0.05, 0.02], k)); c = 0.02; r = Math.max(r, 2); }
      W = add(W, [0, br * 1.5, 0]); const k = ex(dt, r); a.W = mix(a.W, W, k); a.D = nrm(mix(a.D, D, k)); a.N = nrm(mix(a.N, N, k)); a.c = a.c.map((v, j) => v + ((c[j] ?? c) - v) * k); });
    this.lean[0] += (lp + br - this.lean[0]) * ex(dt, 2.2); this.lean[1] += (ly - this.lean[1]) * ex(dt, 1.6);
    this.arms.forEach((a, i) => { const s = i ? 1 : -1, B = BODY, S = add(B.WP, turn(sub([s * B.SH[0], B.SH[1] + br, B.SH[2]], B.WP), ...this.lean)), r = ik(S, a.W, [s, -0.55, -0.55], B.L1, B.L2); a.S = S; a.E = r.E; a.Wr = r.W; a.N = nrm(sub(a.N, mul(a.D, dot(a.N, a.D)))); }); }
  // for the one flying by itself: out from under a palm, off a mark, and into a line
  pilot(p, input) { if (this.st !== 'fight') return; let k = 0; for (const o of this.palms) if (o.t > 0.25 && o.t < PALM.tell * this.slowK + 1 && o.s - p.s > -20 && o.s - o.L - p.s < 260 && Math.abs(p.x - o.x) < 0.09 * o.sc) k += (p.x >= o.x ? 1 : -1) * 3;
    for (const m of this.marks) if (m.x != null && m.t < m.T && m.s - p.s < 320 && m.s - p.s > -30 && Math.abs(p.x - m.x) < m.r + 9) k += p.x >= m.x ? 1 : -1; for (const l of this.lines) if (l.m.st === 'leap' && Math.abs(p.x - l.m.tx) < 22) k += p.x >= l.m.tx ? 1 : -1;
    if (k) { input.steer = clamp(k, -1, 1); return; } let b = null; for (const l of this.lines) if (l.st !== 'cut' && l.s + 260 > p.s && (!b || l.s < b.s)) b = l; if (b) { const d = Math.max(p.s - b.s, 40), q = this.on(b, d, []); input.steer = clamp((q[0] - p.x) / 16, -1, 1); if (p.s > b.s) { input.fall = p.y > q[1] + 6; } } }
}
let RS = 0; const rnd = (k) => { const x = Math.sin(k * 12.9898 + 4.137) * 43758.5453; return x - Math.floor(x); };
const PLAN = [
  [[0.4, 'silk', 1], [4.6, 'palm', 1], [7.8, 'silk', 2], [12.0, 'palm', 2, 1.6], 17.0],
  [[0.5, 'bolt', 3, 0.55], [2.9, 'silk', 2], [6.6, 'palm', 1], [9.4, 'bolt', 4, 0.5], [12.0, 'silk', 2], [14.6, 'palm', 2, 1.2], 19.2],
  [[0.3, 'palm', 5, 0.8], [6.0, 'silk', 3], [9.6, 'row'], [11.2, 'row'], [12.2, 'silk', 2], [13.4, 'bolt', 3, 0.45], [16.2, 'palm', 3, 0.9], [17.6, 'silk', 1], 22.0],
];
