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
// the ground he sits over is wide and open, so nothing stands between you and him. Long slopes run through it, to dive down
export const FLAT = [23, 20, 13, 0, 0, 56, 0, 36];
export const NEED = [3, 3, 4]; // lines to cut for each eye
const DIST = [6400, 6000, 5600]; // how far off he is with each eye open
// the eyes, in his own units. 0 his right (on your left), 1 his left, 2 the one between the brows
export const EYES = [[-0.0420, 0.787, 0.098], [0.0420, 0.787, 0.098], [0, 0.821, 0.114]];
// a palm of earth. L: from the wrist to the fingertips, in metres. The shape it hits with is the shape you see: the same bones as the sculpture
export const HL = 0.218, FING = [[-0.0355, -0.0960, -0.17, 0.0866, 0.0118], [-0.0120, -0.1010, -0.055, 0.1009, 0.0126], [0.0120, -0.1000, 0.055, 0.0952, 0.0123], [0.0345, -0.0930, 0.18, 0.0775, 0.0110]];
const THUMB = [[-0.026, -0.022], [-0.0840, -0.1010], 0.0140];
export const PALM = { form: 1.25, aim: 1.15, fall: 0.42, stay: 1.1, back: 1.4, high: 250 }; PALM.tell = PALM.form + PALM.aim + PALM.fall;
const BOLT = 1.7, ROW = 2.5, LEAP = 1.55, RB = 21; // how long a mark is on the ground before the lightning comes, and how wide it is
// the wind he breathes in is at your back: this is how fast you are carried when you do nothing at all, with each eye open. REACT: how long he gives you to see a thing before it counts
export const PACE = [112, 118, 124], REACT = 0.95;
// a hand that comes up out of the snow with its fingers apart, and the wind that goes through between them. GAP: from the middle of one gap to the next, in the hand's own units
export const STAND = { sc: 4600, gap: 0.0366, up: 2.4, lead: 6.4 };
// is a point (x across, y along, both in the hand's own units, the wrist at 0, fingers down -y) under the hand? m: how much wider than it is
export function under(x, y, m = 0) { if (y < 0.03 + m && y > -0.105 - m && Math.abs(x) < 0.047 + m) return true;
  for (const [fx, fy, a, l, r] of FING) { const s = Math.sin(a), c = Math.cos(a), dx = x - fx, dy = y - fy, t = clamp(dx * s - dy * c, 0, l); if (Math.hypot(dx - s * t, dy + c * t) < r + m) return true; }
  const [A, B, r] = THUMB, ex_ = B[0] - A[0], ey = B[1] - A[1], t = clamp(((x - A[0]) * ex_ + (y - A[1]) * ey) / (ex_ * ex_ + ey * ey), 0, 1); return Math.hypot(x - A[0] - ex_ * t, y - A[1] - ey * t) < r + m; }

export class Mountain {
  constructor() { this.see = false; this.from = 0; this.met = false; this.reset(); }
  reset() { Object.assign(this, { st: 'off', flat: false, T: 0, t: 0, b: null, ext: 0, hold: false, done: false, veil: 0, eye: 0, cuts: 0, wound: 0, over: false, lid: [0.30, 0.30, 0], want: [0.30, 0.30, 0], flash: [0, 0, 0], palms: [], lines: [], marks: [], rows: 0, plan: null, pT: 0, halo: 0, haloW: 0, fold: 0, foldW: 0, calm: 0, storm: 0, shiver: 0, breath: 0, look: [0, 0.1], lean: [0.02, 0, 0], arms: null, gate: null, po: null, its: null, lift: 0, hand: null, cine: 0, D: 13000, told: 0, n: 0, queue: [], wheels: [], winds: [], wayS: 0, wayK: 0, stand: null, chain: 0, aimX: 0, blink: 3, sigh: 0 }); }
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
    if (this.st === 'wake' || this.st === 'fight' || this.st === 'turn') this.carry(dt, p); this.wheel(dt, p); if (this.stand) this.standing(this.stand, dt, p);
    // the gate waits past the end of all of it
    if (this.po) { const o = this.po; if (!this.gate) this.gate = { x: o.x, s: o.s }; if (this.st !== 'done') this.gate.s = Math.max(end, p.s + 2400); o.s = this.gate.s; o.x = this.gate.x; o.y = height(o.x, o.s); o.on = true; o.quiet = this.st !== 'done'; this.ext = Math.max(0, this.gate.s - end); }
  }
  wake(w) { this.st = 'wake'; this.T = 0; this.eye = this.from; this.n = 0; this.wound = 0; this.short = this.met; this.met = true; this.want = [0, 0, 0]; for (let i = 0; i < 3; i++) if (i < this.eye) this.want[i] = 0; this.haloW = this.eye > 1 ? 1 : 0; this.wayS = w.p.s + 700;
    for (let i = w.items.length - 1; i >= 0; i--) { const o = w.items[i]; if (o.s > w.p.s + 60 && o.t !== 'portal') w.items.splice(i, 1); } this.ev('bm_wake', { ...this.mark(), short: this.short }); }
  // his eyes come open one at a time, the snow comes off his shoulders, and you see all of him once
  waking(dt, p) { const t = this.T, e = this.short ? 2.6 : 8.0; p.inv = Math.max(p.inv, 0.4); this.cine = this.short ? 0 : clamp(Math.min(t / 0.01, (e - 0.9 - t) / 0.01), 0, 1); const o = this.short ? 0.8 : 3.4; if (t > o) { if (!this.told) { this.told = 1; this.ev('bm_eye', { ...this.mark(EYES[this.eye]), i: this.eye }); } this.want[this.eye] = 1; } if (t > e) this.go(); }
  go() { this.st = 'fight'; this.T = 0; this.cine = 0; this.cuts = 0; this.pT = 0; this.step_ = 0; this.plan = PLAN[this.eye]; this.want[this.eye] = 1; this.ev('bm_go', { eye: this.eye }); }
  fight(dt, p) { this.pT += dt * (this.chill ? 0.8 : [1.2, 1.3, 1.4][this.eye] ?? 1.3); this.storm += ((this.eye === 0 ? 0 : 1) - this.storm) * ex(dt, 0.5); if (this.over) return; const P = this.plan, n = P.length - 1;
    while (this.step_ < n && this.pT >= P[this.step_][0]) { const [, k, a, b] = P[this.step_++]; this['a_' + k](p, a, b); } if (this.pT >= P[n]) { this.pT -= P[n]; this.step_ = 0; }
    // nothing falls on you until there is somewhere to go. What waits is tried again, a little to one side or a little later
    for (const q of this.queue) q.at -= dt; if (this.stand && this.stand.s > p.s - 60) return; const q = this.queue[0]; if (q && q.at <= 0) { if (this.serve(q, p)) this.queue.shift(); else { q.at = 0.15; if (++q.tries > 40) this.queue.shift(); } } }
  // ---------- one eye shuts and the next one opens
  shut(p) { const i = this.eye; this.want[i] = 0; this.flash[i] = 1; for (const o of this.palms) if (o.t < PALM.tell * this.slowK) o.t = Math.max(o.t, o.end - PALM.back); for (const l of this.lines) if (l.st !== 'cut') this.part(l, 0.2, true); this.marks = this.marks.filter((m) => m.t > m.T); this.T = 0; this.queue = [];
    if (i >= 2) { this.st = 'end'; this.ev('bm_end', this.mark(EYES[i])); return; } this.st = 'turn'; this.ev('bm_shut', { ...this.mark(EYES[i]), i }); }
  turning(dt, p) { const t = this.T; p.inv = Math.max(p.inv, 0.2); this.storm += (1 - this.storm) * ex(dt, 0.4); if (t < 90 && (this.eye === 0 && t > 2.4 || this.eye === 1 && t > 3.4)) { this.eye++; this.from = this.eye; this.cuts = 0; this.wound = 0; this.half = 1; this.want[this.eye] = 1; this.ev('bm_eye', { ...this.mark(EYES[this.eye]), i: this.eye }); this.T = 100; }
    if (this.eye === 1 && t > 0.8 && t < 90) this.haloW = 1; if (t > 101.9) this.go(); }
  // ---------- what he does. [when, what, how many, spacing]
  reach(p) { return clamp((22 + p.vs * 0.5) / 60, 0.55, 1); } // how fast you can get to one side. What he brings down is never wider than you have time to leave
  spot(p, T, k = 0.5) { const at = p.s + Math.max(p.vs, 45) * T, c = pathX(at); return [clamp(p.x + p.vx * T * k, c - 170, c + 170), at]; }
  // silk: from the eye to the snow ahead, a little to one side of you
  // until the first line is cut, wheels stand in a row on the way to it and one behind it: whoever flies through them flies through the silk, and has seen what it does
  a_silk(p, n) { for (let k = 0; k < n; k++) { const T = 3.5 + k * 0.95, [x, at] = this.spot(p, T, 0.25), sd = (this.n++ & 1 ? 1 : -1) * (this.eye === 0 && this.cuts === 0 ? 0.6 : 1); const X = x + sd * (24 + 22 * rnd(this.n)); this.throw_(X, at, k * 0.38); if (this.eye === 0 && !this.cuts && !k) { this.wheels = this.wheels.filter((o) => Math.abs(o.s - at) > 300); for (const q of [-250, -165, -80, 90]) this.wheels.push(this.ring_(X, at + q, 15)); } } this.ev('bm_silk', { ...this.mark(EYES[this.eye]), n }); }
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
  count(p) { this.cuts++; const i = this.eye, n = NEED[i]; this.want[i] = 1 - 0.72 * this.cuts / n; this.flash[i] = 0.7; this.flinch = 1; p.water = Math.min(1, p.water + 0.3); p.flow++; p.boost = Math.max(p.boost, 0.35); this.ev('bm_cut', { x: p.x, y: p.y, s: p.s, n: this.cuts, of: n }); if (this.cuts >= n) this.shut(p); }
  // a monk rides his line down hand over hand, lets go when you are near and comes at you with an open palm. Cut the line and he falls
  monk(l, m, dt, p) { m.t += dt; const A = this._b || (this._b = []);
    if (m.st === 'ride') { if (l.t < 0.55) { m.s = l.E[2]; return; } l.v += ((l.u > 330 ? 235 : 60) - l.v) * ex(dt, 1.6); l.u = Math.max(70, l.u - l.v * dt); this.on(l, l.u, A); m.x = A[0]; m.y = A[1]; m.s = A[2]; m.a = l.u;
      if (l.st === 'taut' && !this.over && m.s - p.s < 60 + p.vs * (LEAP + 0.2) && m.s > p.s + 30 && !(m.wait > this.t) && !(this.stand && this.stand.s > p.s - 60)) { const T = LEAP * this.slowK, at = p.s + p.vs * T, tx = clamp(p.x + p.vx * T * 0.4, m.x - 110, m.x + 110); if (!this.open(p, [{ t: T, x0: tx - 15, x1: tx + 15, s0: at - 15, s1: at + 15 }])) { m.wait = this.t + 0.12; return; } m.st = 'leap'; m.t = 0; m.T = T; m.tx = tx; m.ts = at; m.ty = height(m.tx, at) + 2; m.x0 = m.x; m.y0 = m.y; m.s0 = m.s; this.ev('bm_leap', { x: m.tx, y: m.ty, s: at }); } }
    else if (m.st === 'leap') { const u = clamp(m.t / m.T, 0, 1), e = u * u * (1.6 - 0.6 * u); m.x = lerp(m.x0, m.tx, ss(u)); m.s = lerp(m.s0, m.ts, ss(u)); m.y = lerp(m.y0, m.ty, e) + Math.sin(u * Math.PI) * 26 * (1 - u); 
      if (u >= 1) { m.st = 'land'; m.t = 0; this.ev('bm_land', { x: m.x, y: m.ty, s: m.s }); if (Math.hypot(p.x - m.x, p.s - m.s) < 15 && p.y - m.ty < 34) this.strike(p, 'monk', m.x); } }
    else if (m.st === 'land') { if (m.t < 0.5 && Math.hypot(p.x - m.x, p.s - m.s) < 8 && p.y - m.ty < 15) this.strike(p, 'monk', m.x); if (m.t > 2.4) m.st = 'gone'; }
    else if (m.st === 'fall') { m.vy -= 62 * dt; m.x += m.vx * dt; m.y += m.vy * dt; m.s += m.vs * dt; m.a += m.spin * dt; const g = height(m.x, m.s) + 1; if (m.y < g) { m.y = g; m.st = 'gone'; m.t = 0; this.ev('bm_break', { x: m.x, y: g, s: m.s }); } } }
  // a palm of earth: it gathers out of the air over your way, its shadow falls, and it comes down flat
  a_palm(p, n = 1, gap = 0) { for (let k = 0; k < n; k++) this.queue.push({ k: 'palm', at: k * gap, L: n > 2 ? 230 : n > 1 ? 280 : 360, off: k ? (k & 1 ? 1 : -1) * 34 : 0, tries: 0 }); }
  drop(x, s, L, sd) { this.n++; const yaw = sd * 0.14, sc = L / HL; let g = -1e9; for (let i = -2; i <= 2; i++) for (let j = -3; j <= 3; j++) g = Math.max(g, height(x + i * L * 0.12, s + j * L * 0.15)); g = Math.min(g, height(x, s) + 9);
    const o = { x, s: s + L * 0.5, g, L, sc, yaw, sd, t: 0, th: 0.0155 * sc, y: g + PALM.high, sh: 0, st: 'form', end: (PALM.form + PALM.aim) * this.slowK + PALM.fall + PALM.stay + PALM.back, id: this.n }; this.palms.push(o); this.press = { i: sd > 0 ? 1 : 0, t: 0, o };
    // the air it pushes out has to go somewhere: a stream of it down each side. You see it before the hand comes down, and it is the way out
    o.winds = [1, -1].map((e) => { const hw = (e === sd ? 0.063 : 0.101) * sc + 33, D = L + 330, s0 = o.s - L - 130, X = (q) => o.x - (q - o.s) * Math.tan(yaw) + e * hw / Math.cos(yaw), y = height(X(s0), s0) + 13; let y1 = y; for (let u = 0.25; u <= 1; u += 0.25) y1 = Math.max(y1, height(X(s0 + D * u), s0 + D * u) + 14); return this.blow({ x: X(s0), x1: X(s0 + D), s: s0, D, y, y1: y1 + 6, r: 29, pre: 1 }); }); }
  palm(o, dt, p) { o.t += dt; if (o.t < 0) return; const k = this.slowK, t1 = PALM.form * k, t2 = t1 + PALM.aim * k, t3 = t2 + PALM.fall, t4 = t3 + PALM.stay, t = o.t; if (!o.ev0) { o.ev0 = 1; this.ev('bm_palm', { x: o.x, y: o.y, s: o.s, T: t3 }); }
    if (t < t2) { const u = t / t2; o.y = o.g + o.th + PALM.high * (1 - 0.16 * ss(u)) + 10 * Math.sin(u * 5) * (1 - u) + 26 * ss((t - t2 + 0.22) / 0.22); o.st = t < t1 ? 'form' : 'aim'; o.sh = ss(t / t1) * 0.55 + 0.25 * ss((t - t1) / (t2 - t1)); } // it draws back up a little just before it comes
    else if (t < t3) { const u = (t - t2) / PALM.fall; if (o.y1 == null) o.y1 = o.y; o.st = 'fall'; o.y = lerp(o.y1, o.g + o.th, u * u); o.sh = 0.8 + 0.2 * u; }
    else if (t < t4) { o.y = o.g + o.th - 1.5; o.sh = 1; if (o.st !== 'down') { o.st = 'down'; for (const w of o.winds) { w.on = true; w.pre = 0; } for (const h of this.wheels) if (!h.hit && this.in(o, h, 6)) h.gone = h.gone || 0.01; this.ev('bm_slam', { x: o.x, y: o.g, s: o.s - o.L * 0.5, w: o.L * 0.45, l: o.L, yaw: o.yaw }); const dx = p.x - o.x, ds = p.s - (o.s - o.L * 0.5), r = Math.hypot(dx, ds); if (r < 260 && p.y - o.g < 120 && !this.in(o, p, 1.5)) { const f = 1 - r / 260; p.vx += Math.sign(dx || 1) * 26 * f; p.vy += 13 * f; if (r < 150 && p.inv <= 0) { p.boost = Math.max(p.boost, 0.6); p.water = Math.min(1, p.water + 0.2); p.flow++; this.ev('bm_graze', { x: p.x, y: p.y, s: p.s }); } } } }
    else { o.st = 'go'; o.sh = Math.max(0, 1 - (t - t4) / 0.6); o.y = o.g + o.th - 1.5 - o.th * 1.6 * ss((t - t4) / PALM.back); if (!o.ev1) { o.ev1 = 1; this.ev('bm_crumble', { x: o.x, y: o.g + o.th, s: o.s - o.L * 0.5, l: o.L, o }); } return; }
    // under it the air presses you flat
    if (t < t3 && t > t2 - 0.35 && p.y < o.y && this.in(o, p, 10)) { p.vy -= (34 + 60 * o.sh) * dt; }
    // once it lies there it is ground like any other: run at it and it throws you up over its back
    if (o.st === 'down' && t > t3 + 0.12 && !p.dead) { const top = o.y + o.th + 2; if (p.y < top && this.in(o, p, 2)) { p.vy = Math.max(p.vy, 44); p.y += Math.min(top - p.y, 120 * dt); p.grounded = false; if (!o.rode) { o.rode = 1; p.boost = Math.max(p.boost, 0.4); this.ev('bm_graze', { x: p.x, y: p.y, s: p.s }); } } return; }
    if ((o.st === 'fall' || o.st === 'down') && Math.abs(p.y - o.y) < o.th + 1.8 && this.in(o, p, 1.4)) this.strike(p, 'palm', o.x); }
  in(o, p, m) { const dx = p.x - o.x, ds = p.s - o.s, c = Math.cos(o.yaw), s = Math.sin(o.yaw), lx = (dx * c + ds * s) / o.sc * o.sd, ly = (-dx * s + ds * c) / o.sc; return under(lx, ly, m / o.sc); } // fingers towards you
  // ---------- ways to go faster. The wind at your back, prayer wheels hung in the air, streams of wind, air that rises off the snow, and a hand whose fingers the storm blows through
  carry(dt, p) { if (p.dead || this.over) return; const v = PACE[this.eye] * (this.chill ? 0.9 : 1); if (p.vs < v) p.vs += Math.min(v - p.vs, (18 + (v - p.vs) * 1.7) * dt); // knocked back or stuck on a climb, you are up to speed again in a second or so
    if (this.st === 'wake' || this.over) return; if (this.wayS < p.s + 260) this.wayS = p.s + 260; if (this.wayS < p.s + 1500 && !this.stand) this.way(p); }
  blow(o) { const w = { t: 'tunnel', on: !o.pre, mt: 1, ...o }; if (this.its) { let i = this.its.length; while (i > 0 && this.its[i - 1].s > w.s) i--; this.its.splice(i, 0, w); this.p.far = Math.max(this.p.far || 0, w.D + 90); } return w; }
  ring_(x, s, up, z = 1) { return { x, s, y: height(x, s) + up, z, r: 23 * z, t: 0, ph: rnd(this.n + s) * 6.28, id: ++this.n }; }
  way(p) { const k = this.wayK++ % 5, s = this.wayS, c = (q) => pathX(q) * 0.75 + clamp(p.x, -150, 150) * 0.4, sd = rnd(this.wayK * 3.1) < 0.5 ? -1 : 1, x0 = c(s) + sd * (18 + 46 * rnd(this.wayK + 0.3)), W = (x, q, up, z) => this.wheels.push(this.ring_(x, q, up, z));
    if (k === 0 || k === 3) { for (let i = 0; i < 5; i++) W(x0 + Math.sin(i * 0.8) * 24 * sd, s + i * 82, 15 + 3 * Math.sin(i)); this.wayS = s + 700; } // a string of them, low, to run along
    else if (k === 1) { // up on the warm air, and a long dive down through four of them
      const w = { t: 'lift', on: true, x: x0, y: height(x0, s), s, r: 30, top: 92, v: 64, mt: 1 }; if (this.its) { let i = this.its.length; while (i > 0 && this.its[i - 1].s > s) i--; this.its.splice(i, 0, w); } for (let i = 0; i < 4; i++) W(x0 + sd * i * 12, s + 130 + i * 105, [92, 74, 46, 18][i], i === 3 ? 1.2 : 1); this.wayS = s + 760; }
    else { const D = 470, x1 = c(s + D) - sd * 30; let y1 = height(x1, s + D) + 40; for (let u = 0.2; u < 1; u += 0.2) y1 = Math.max(y1, height(x0 + (x1 - x0) * u, s + D * u) + 18); this.blow({ x: x0, x1, s, D, y: height(x0, s) + 15, y1, r: 30 }); W(x0, s - 34, 15); W(x1 + (x1 - x0) * 0.04, s + D + 30, y1 - height(x1, s + D + 30) + 8, 1.15); this.wayS = s + D + 330; } }
  wheel(dt, p) { for (const o of this.wheels) { o.t += dt; if (o.hit) { o.hit += dt; continue; } if (o.gone) { o.gone += dt; continue; } const ds = o.s - p.s, was = o.ds; o.ds = ds; if (ds > 0 && ds < 620) { const g = height(o.x, o.s), y = clamp(p.y + p.vy * 0.4, g + 14, g + 78); o.y += clamp(y - o.y, -46 * dt, 46 * dt); } // they drift up or down to meet you, so a wheel in front of you is one you can reach
       
        if (was > 0 && ds <= 0 && !p.dead) { const dx = p.x - o.x, dy = p.y - o.y; if (Math.abs(dx) < o.r + 3 && Math.abs(dy) < o.r + 9) { o.hit = 0.001; this.chain = this.t - (this.last || -9) < 1.6 ? this.chain + 1 : 0; this.last = this.t; p.boost = Math.max(p.boost, 0.75 + 0.1 * Math.min(4, this.chain)); p.vs += 15 + 3 * Math.min(4, this.chain); p.water = Math.min(1, p.water + 0.16); p.flow++; this.ev('bm_wheel', { x: o.x, y: o.y, s: o.s, n: this.chain, o }); } } }
    this.wheels = this.wheels.filter((o) => o.s > p.s - 90 && !(o.hit > 1.2) && !(o.gone > 0.9)); }
  raise(p) { const v = Math.max(p.vs, PACE[this.eye]), s = p.s + v * STAND.lead, g = STAND.gap * STAND.sc, e = Math.round(clamp(p.x, -200, 200) / g) * 0, x = clamp(p.x + e + (rnd(++this.n) - 0.5) * 50, -230, 230); let y = 1e9; for (let i = -3; i <= 3; i++) y = Math.min(y, height(x + i * g * 0.5, s)); this.wayS = Math.max(this.wayS, s + 520); this.wheels = this.wheels.filter((o) => o.s < s - 330 || o.s > s + 330);
    const o = this.stand = { x, s, y, t: 0, sc: STAND.sc, k: 0, id: this.n }; o.winds = [-1, 0, 1].map((i) => { const X = x + i * g, s0 = s - 270; let y1 = 0; for (let u = 0; u <= 1; u += 0.125) y1 = Math.max(y1, height(X, s0 + 560 * u) + 15); return this.blow({ x: X, x1: X, s: s0, D: 560, y: height(X, s0) + 14, y1: y1 + 16, r: 28, pre: 1 }); }); for (const i of [-1, 0, 1]) this.wheels.push(this.ring_(x + i * g, s + 24, 34, 1.1)); this.ev('bm_stand', { x, y, s }); }
  // you cannot run into it: the wind takes you round the fingers, into the nearest gap or past the outside
  standing(o, dt, p) { o.t += dt; o.k = ss(o.t / STAND.up); if (o.t > STAND.up * 0.8) for (const w of o.winds) if (w.pre) { w.pre = 0; w.on = true; } const ds = o.s - p.s, g = STAND.gap * o.sc; if (ds > -45 && ds < 300 && !p.dead) { const i = clamp(Math.round((p.x - o.x) / g), -2, 2), lx = o.x + i * g, d = Math.abs(i) > 1 && Math.abs(p.x - o.x) > 2 * g ? 0 : p.x - lx, room = 20; if (Math.abs(d) > room) { const T = Math.max(0.12, (ds + 45 - 60) / Math.max(p.vs, 40)), v = -(d - Math.sign(d) * room * 0.7) / T; p.vx += (clamp(v, -130, 130) - p.vx) * ex(dt, 9); if (ds < 62 && Math.abs(d) > room + 9) p.x -= Math.sign(d) * Math.min(Math.abs(d) - room - 9, 170 * dt); } }
    if (ds < -500 || this.st === 'end') this.stand = null; else if (ds < -140) o.sink = (o.sink || 0) + dt; }
  // lightning where he looks
  a_bolt(p, n, gap = 0.6) { for (let k = 0; k < n; k++) this.queue.push({ k: 'bolt', at: k * gap, off: 0, e: this.eye === 2 && k & 1 ? 2 : this.eye, tries: 0 }); this.ev('bm_gaze', this.mark(EYES[this.eye])); }
  a_row(p) { this.queue.push({ k: 'row', at: 0, off: (rnd(++this.n) < 0.5 ? -1 : 1) * (40 + 30 * rnd(this.n + 5)), tries: 0 }); }
  a_stand(p) { this.queue.push({ k: 'stand', at: 0, off: 0, tries: 0 }); }
  // what is on its way: when it comes, in seconds from now, and the ground it takes. For a palm that depends on how far along it you are, because it lies at an angle
  hz() { const H = [], k = this.slowK; for (const o of this.palms) { const t = (PALM.form + PALM.aim) * k + PALM.fall - o.t; if (t > -0.12) H.push(this.palmBox(o, t)); } for (const m of this.marks) if (m.T - m.t > 0) H.push({ o: m, t: m.T - m.t, x0: m.x - m.r - 1, x1: m.x + m.r + 1, s0: m.s - m.r - 1, s1: m.s + m.r + 1 }); for (const l of this.lines) if (l.m.st === 'leap') H.push({ o: l.m, t: l.m.T - l.m.t, x0: l.m.tx - 15, x1: l.m.tx + 15, s0: l.m.ts - 15, s1: l.m.ts + 15 }); return H; }
  palmBox(o, t) { const c = Math.cos(o.yaw), a = -0.101 * o.sc / c, b = 0.063 * o.sc / c, [l, r] = o.sd > 0 ? [a, b] : [-b, -a]; return { o, t, s0: o.s - o.L, s1: o.s + 0.034 * o.sc, x0: o.x + l, x1: o.x + r, tn: -Math.tan(o.yaw), sm: o.s }; }
  // what part of the way across is taken by h, for somebody who gets there between a and b
  over_(h, a, b) { if (h.s1 < a || h.s0 > b) return null; if (!h.tn) return [h.x0, h.x1]; const u = (Math.max(a, h.s0) - h.sm) * h.tn, v = (Math.min(b, h.s1) - h.sm) * h.tn; return [h.x0 + Math.min(u, v), h.x1 + Math.max(u, v)]; }
  // is there a way out of all of it? Asked before anything new is let go, for somebody who needs REACT seconds to see it, flies no faster than the wind carries them and only steers. Two ways: could it be done at all,
  // and would it be done by just going for the nearest open snow, which is what you do when there is a hand over you
  open(p, add = []) { const H = [...this.hz(), ...add].filter((h) => h.t > 0).sort((a, b) => a.t - b.t), v = clamp(p.vs, 62, 230), lat = 0.64 * (22 + Math.min(v, 150) * 0.5), M = 8, LIM = 405, x0 = clamp(p.x + p.vx * 0.22, -LIM, LIM), go = (t) => Math.max(0, t - REACT); let I = [[x0, x0]], t = 0; const B = [];
    for (const h of H) { const g = lat * (go(h.t) - go(t)); t = h.t; I = I.map(([a, b]) => [Math.max(-LIM, a - g), Math.min(LIM, b + g)]); const c = this.over_(h, p.s + v * 0.70 * h.t - 6, p.s + v * 1.45 * h.t + 10); if (!c) continue; const a = c[0] - M, b = c[1] + M; B.push([h.t, a, b]); I = I.flatMap(([l, r]) => [[l, Math.min(r, a)], [Math.max(l, b), r]].filter(([m, n]) => n - m > 0.01 || m === n && (m <= a || m >= b))); if (!I.length) return false; }
    // quick people and slow ones do not end up in the same place: a fast hand runs further the wrong way before the first palm is down
    for (const [re, k] of [[0.3, 1.5], [0.6, 1.45], [0.8, 1.2], [REACT, 1]]) { let x = x0; for (let q = 0; q < t; q += 0.1) { const L = B.filter((e) => e[0] >= q); for (const e of L) if (e[0] < q + 0.1 && x > e[1] + 1 && x < e[2] - 1) return false; if (q < re) continue; if (L.some((e) => x > e[1] && x < e[2])) { const C = L.flatMap((e) => [e[1], e[2]]).filter((c) => Math.abs(c) < LIM && !L.some((e) => c > e[1] + 0.01 && c < e[2] - 0.01)); if (!C.length) return false; const c = C.reduce((m, n) => (Math.abs(n - x) < Math.abs(m - x) ? n : m)), d = lat * k * 0.1; x += clamp(c - x, -d, d); } } }
    return true; }
  serve(q, p) { const k = this.slowK;
    if (q.k === 'stand') { if (this.palms.length || this.marks.length || this.lines.some((l) => l.m.st === 'leap') || this.stand) return false; this.raise(p); return true; }
    for (const e of [0, 34, -34, 68, -68, 105, -105, 145, -145]) {
      if (q.k === 'palm') { const T = PALM.tell * k, [x, at] = this.spot(p, T, 0.5), L = q.L * this.reach(p), sd0 = this.n & 1 ? 1 : -1; for (const sd of [sd0, -sd0]) { const X = x + q.off + e - sd * 0.020 * L / HL, o = { x: X, s: at + 24 + L * 0.5, L, sc: L / HL, yaw: sd * 0.14, sd }; if (this.open(p, [this.palmBox(o, T)])) { this.drop(X, at + 24, L, sd); return true; } } }
      else if (q.k === 'bolt') { const T = BOLT * k, [x, s] = this.spot(p, T, 0.45), r = RB * lerp(0.7, 1, (this.reach(p) - 0.55) / 0.45), X = x + e; if (this.open(p, [{ t: T, x0: X - r - 1, x1: X + r + 1, s0: s - r, s1: s + r }])) { this.marks.push({ t: 0, T, r, k: 0, e: q.e, x: X, s, y: height(X, s) }); this.ev('bm_mark', { x: X, y: height(X, s), s, T }); return true; } }
      else { const T = ROW * k, [x0, at] = this.spot(p, T, 0.3), n = 9, o = x0 + q.off + e, L = []; for (let i = -(n - 1) / 2; i <= (n - 1) / 2; i++) if (i) { const x = o + (Math.abs(i) + 0.45) * 46 * Math.sign(i); L.push({ t: 0, T: T + Math.abs(i) * 0.05, r: RB, x, s: at, y: height(x, at), k: 1, e: 3 }); }
        if (this.open(p, L.map((m) => ({ t: m.T, x0: m.x - m.r - 1, x1: m.x + m.r + 1, s0: m.s - m.r, s1: m.s + m.r })))) { this.marks.push(...L); this.ev('bm_gaze', { ...this.mark(EYES[2]), row: 1 }); this.wheels.push(this.ring_(o, at, 15, 1.25)); return true; } } } // the one gap in the row has a wheel in it
    return false; }
  bolt(m, dt, p) { m.t += dt; if (m.t < 0) return;  if (!m.hit && m.t >= m.T) { m.hit = 1; m.from = m.e === 3 ? null : this.eyeAt(Math.min(2, m.e)); this.flash[Math.min(2, this.eye)] = 1; this.ev('bm_bolt', { x: m.x, y: m.y, s: m.s, from: m.from, m }); if (Math.hypot(p.x - m.x, p.s - m.s) < m.r + 1 && p.y - m.y < 150) this.strike(p, 'bolt', m.x); } }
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
  // something this heavy starts slowly, runs on a little past where it meant to stop, and settles. w: how quick, z: how much it is held back
  spr(x, v, to, dt, w, z) { for (let i = 0; i < x.length; i++) { v[i] += ((to[i] - x[i]) * w * w - v[i] * 2 * z * w) * dt; x[i] += v[i] * dt; } }
  move(dt, p) { dt = Math.min(dt, 0.05); const act = this.st === 'fight' || this.st === 'wake' || this.st === 'turn', calm = this.calm;
    for (let i = 0; i < 3; i++) { this.lid[i] += (this.want[i] - this.lid[i]) * ex(dt, this.want[i] < 0.05 ? 1.1 : this.st === 'wake' ? 0.65 : 1.7); this.flash[i] = Math.max(0, this.flash[i] - dt * 1.7); }
    this.halo += clamp(this.haloW - this.halo, -dt / 3.2, dt / 3.6); this.fold += (this.foldW - this.fold) * ex(dt, 1.1); if (!this.arms) this.armsRest(); if (!this.vL) { this.vL = [0, 0, 0]; this.vK = [0, 0]; this.gaze = [0, 0]; }
    // he breathes: in slowly, a stop at the top, out quicker. While a hand is up he holds it, and lets it go when it lands
    const pr = this.press, fT = PALM.tell * this.slowK; if (pr) pr.t += dt; const pt_ = pr ? pr.t : 99, hold = act && pt_ > 0.7 && pt_ < fT; this.breath += dt * (0.95 - 0.4 * calm) * (hold ? 0.12 : 1); const bp = this.breath % 6.2832, br = (bp < 3.5 ? ss(bp / 3.2) : 1 - ss((bp - 3.6) / 2.2)) * 0.011 - 0.004; this.br = br; if (bp > 3.7 && !this.out) { this.out = 1; this.puff = (this.puff || 0) + 1; } if (bp < 3) this.out = 0;
    // a slow blink now and then, never while he is aiming
    this.blink -= dt; if (this.blink < 0) this.blink = 4.5 + 4 * rnd(this.breath); const bl = this.blink > 0.42 || hold ? 0 : Math.sin(this.blink / 0.42 * Math.PI); this.bk = act ? bl : bl * 0.6;
    if (this.flinch > 0) this.flinch = Math.max(0, this.flinch - dt / 1.5);
    // his eyes find you first and his head comes round after them. When a hand goes up he looks at where it will land, so you know
    const see = pr && act && pt_ > 0.15 && pt_ < fT + 0.25 ? [pr.o.x, pr.o.g, pr.o.s - pr.o.L * 0.5] : [p.x, p.y, p.s], l = this.loc(see), yw = clamp(Math.atan2(l[0], l[2]) * (act ? 2.6 : 0.6), -0.42, 0.42), pt = act ? 0.27 + 0.05 * this.eye + (hold ? 0.05 : 0) : this.st === 'end' ? 0.34 : 0.12; this.gaze[0] += (yw - this.gaze[0]) * ex(dt, 4.5); this.gaze[1] += (pt - this.gaze[1]) * ex(dt, 3); this.spr(this.look, this.vK, this.gaze, dt, 1.35, 0.85);
    let ly = 0, lr = 0, lp = act ? 0.03 + 0.025 * this.eye : 0.02;
    this.arms.forEach((a, i) => { const s = i ? 1 : -1, T = this.t; if (!a.V) a.V = [0, 0, 0]; let W = [s * 0.075, 0.205 - i * 0.012, 0.225], D = nrm([-s, -0.05, 0.2]), N = [0, 1, 0], w = 1.5, z = 0.9, sp = 0; let c = [0, 1, 2, 3].map((j) => 0.30 + 0.20 * Math.max(0, Math.sin(T * 0.85 - j * 0.65)) ** 2); // in his lap the fingers go over beads that are not there
      if (act && !i) { const f = this.flinch || 0, k = Math.sin(f * Math.PI); W = [-0.215 - 0.02 * k, 0.445 + 0.012 * Math.sin(T * 0.6) + 0.02 * k, 0.255 - 0.05 * k]; D = nrm([-0.10 + 0.03 * Math.sin(T * 0.43), 1, 0.04]); N = [0.05, 0.05, 1]; c = [0, 1, 2, 3].map((j) => [0.10, 0.07, 0.09, 0.14][j] + 0.05 * Math.sin(T * 0.55 - j * 0.7) + 0.75 * ss((f - 0.12 * j) / 0.3) * ss((1.15 - f) / 0.4 + 0.12 * j)); sp = 0.4; } // one hand up, open toward you: do not be afraid. Cut one of his lines and it closes, one finger at a time, and opens again
      if (act && pr && pr.i === i && pt_ < fT + 3.2 && pt_ > 0) { const k = this.slowK, t = pt_ / k, W0 = W, D0 = D, N0 = N, c0 = c, up = ss(t / 1.35), dr = ss((t - 1.35) / 0.85), dn = ss((pt_ - fT + PALM.fall) / PALM.fall), af = pt_ - fT, bk = ss((af - 0.9) / 1.6);
        // up from the lap, past the shoulder and back, where it waits a moment, and then all of him goes down behind it
        W = mix(mix(mix(W, [s * 0.27, 0.66, 0.40], up), [s * 0.31, 0.77, 0.30], dr), [s * 0.19, 0.335, 0.52], dn); W = mix(W, W0, bk); D = nrm(mix(mix(mix(D, [-s * 0.15, 0.75, 0.6], up), [-s * 0.10, 1, -0.05], dr), [-s * 0.15, 0.02, 1], dn)); D = nrm(mix(D, D0, bk)); N = nrm(mix(mix(mix(N, [0, 0.05, 1], up), [0, -0.35, 0.9], dr), [0, -1, 0.05], dn)); N = nrm(mix(N, N0, bk));
        c = c0.map((v, j) => { const o = ss((t - 0.35 - 0.16 * (3 - j)) / 0.7); return lerp(lerp(v, lerp(0.75, 0.05, o), ss(t / 0.5)), v, ss((af - 0.5 - 0.17 * j) / 0.9)) * (1 - dn * (1 - ss((af - 0.4) / 0.5)) * 0.8); }); sp = 0.5 + 0.9 * dr * (1 - bk); w = dn > 0.02 && bk < 0.05 ? 13 : bk > 0 ? 1.7 : 3.2; z = dn > 0.02 && bk < 0.05 ? 0.9 : 0.72;
        lp += -0.045 * up * (1 - dn) - 0.035 * dr * (1 - dn) + 0.15 * dn * (1 - bk); ly = -s * (0.10 * up + 0.07 * dr) * (1 - dn) + s * 0.10 * dn * (1 - bk); lr = s * 0.05 * (up + dr) * (1 - dn) - s * 0.05 * dn * (1 - bk); }
      if (this.fold > 0.02) { const k = ss(this.fold); W = mix(W, [s * 0.021, 0.44, 0.225], k); D = nrm(mix(D, [-s * 0.05, 1, 0.10], k)); N = nrm(mix(N, [-s, 0.05, 0.02], k)); c = c.map((v, j) => lerp(v, 0.02, ss(k * 1.6 - j * 0.15))); w = Math.max(w, 2); z = 1; sp *= 1 - k; }
      W = add(W, [0, br * 1.3, 0]); this.spr(a.W, a.V, W, dt, w, z); const k = ex(dt, w * 1.5); a.D = nrm(mix(a.D, D, k)); a.N = nrm(mix(a.N, N, k)); a.sp = (a.sp || 0) + (sp - (a.sp || 0)) * ex(dt, 4); a.c = a.c.map((v, j) => v + (c[j] - v) * ex(dt, 9)); });
    const fast = act && pr && pt_ > fT - PALM.fall && pt_ < fT + 0.4; this.spr(this.lean, this.vL, [lp + br * 0.8, ly, lr], dt, fast ? 6.5 : 1.9, fast ? 0.8 : 0.62);
    this.arms.forEach((a, i) => { const s = i ? 1 : -1, B = BODY, S = add(B.WP, turn(sub([s * B.SH[0], B.SH[1] + br, B.SH[2]], B.WP), ...this.lean)), r = ik(S, a.W, [s, -0.55, -0.55], B.L1, B.L2); a.S = S; a.E = r.E; a.Wr = r.W; a.N = nrm(sub(a.N, mul(a.D, dot(a.N, a.D)))); }); }
  // for the one flying by itself: out from under a palm, off a mark, and into a line
  pilot(p, input) { if (this.st !== 'fight') return; let k = 0; for (const o of this.palms) if (o.t > 0.25 && o.t < PALM.tell * this.slowK + 1 && o.s - p.s > -20 && o.s - o.L - p.s < 260 && Math.abs(p.x - o.x) < 0.09 * o.sc) k += (p.x >= o.x ? 1 : -1) * 3;
    for (const m of this.marks) if (m.x != null && m.t < m.T && m.s - p.s < 320 && m.s - p.s > -30 && Math.abs(p.x - m.x) < m.r + 9) k += p.x >= m.x ? 1 : -1; for (const l of this.lines) if (l.m.st === 'leap' && Math.abs(p.x - l.m.tx) < 22) k += p.x >= l.m.tx ? 1 : -1;
    if (k) { input.steer = clamp(k, -1, 1); return; } let b = null; for (const l of this.lines) if (l.st !== 'cut' && l.s + 260 > p.s && (!b || l.s < b.s)) b = l; if (b) { const d = Math.max(p.s - b.s, 40), q = this.on(b, d, []); input.steer = clamp((q[0] - p.x) / 16, -1, 1); if (p.s > b.s) { input.fall = p.y > q[1] + 6; } } }
}
let RS = 0; const rnd = (k) => { const x = Math.sin(k * 12.9898 + 4.137) * 43758.5453; return x - Math.floor(x); };
const PLAN = [
  [[0.4, 'silk', 1], [4.4, 'palm', 1], [8.0, 'silk', 2], [12.4, 'palm', 2, 1.9], [17.4, 'stand'], [21.5, 'silk', 1], 25.5],
  [[0.4, 'bolt', 3, 0.6], [3.4, 'silk', 2], [7.4, 'palm', 1], [10.8, 'bolt', 4, 0.6], [13.8, 'silk', 2], [17.2, 'palm', 2, 1.6], [22.0, 'stand'], 29.5],
  [[0.3, 'palm', 5, 1.15], [8.4, 'silk', 3], [12.4, 'row'], [15.2, 'row'], [16.6, 'silk', 2], [19.4, 'bolt', 3, 0.6], [22.2, 'palm', 3, 1.3], [27.0, 'stand'], [31.0, 'silk', 1], 34.0],
];
