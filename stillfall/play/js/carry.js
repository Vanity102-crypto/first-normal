// The sun carriers. All through Amber there is a sun low in the haze. This is the evening you see what holds it up:
// two giants a mile high, walking, with a pole across their shoulders and the sun hung from it. You fly between them, under it, and after that it is night in Amber, because they took it with them.
// What it is for: it is only something to see. Nothing about it can touch you, nothing asks anything of you, and it changes the light of the whole world behind you.
// Plain numbers. How they look is carryview.js and carrybody.js, what they sound like is raresnd.js.
import { height } from './terrain.js';
import { slide } from './sim.js';
import { pathX } from './course.js';
import { LIMB } from './carrybody.js';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ss = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }, mix = (a, b, t) => a + (b - a) * t;
export const U = 10, APART = 860, HANG = 610, SUN = 112, SHOW = 6.5; // how many metres one of the sculpture's is. Half as far apart as they walk. How high the middle of the sun is, and how big. How long until you see what they are
const FAR = 2700, STRIDE = 250;

export class Carry {
  static id = 'carry'; static world = 0;
  constructor() { this.stop(); }
  stop() { this.st = 'off'; this.T = 0; this.men = []; this.k = 0; this.night = 0; this.show = 0; }
  plan(s0, L, R, items) { const S = s0 + 4180 + R() * 260; return { S, end: s0 + L, from: S - FAR + 380, must: S - FAR + 760, last: S - FAR + 1150, a: S - 1900, L: s0 + L }; }
  // the worms and the other giants of this stretch stay home, so nothing is bigger than it means to be next to these
  static room(o, q) { const s = o.cs ?? o.s; if (s < q.a || s > q.S + 700) return false; return o.t === 'worm' || (o.big && o.t === 'beast') || (o.t === 'ruin' && o.h > 260); }
  start(c, q, sun) {
    const p = c.p; this.stop(); this.st = 'come'; this.q = q; const a = sun ? Math.atan2(sun.x, -sun.z) : 0.5; this.az = a; // it starts exactly where the sun has been all this time
    this.S = p.s + 1750; this.sd = Math.sign(a) || 1; this.D = FAR; this.x = p.x + Math.sin(a) * FAR; this.s = p.s + Math.cos(a) * FAR; this.el = sun ? sun.y : 0.18; this.v = 30; this.hd = Math.atan2(-this.x + pathX(this.S), this.S - this.s); this.g = this.low(); this.bob = 0; this.sw = [0, 0, 0, 0]; this.ph = 0; this.near = 1e9; this.done = 0;
    this.men = [1, -1].map((d, i) => ({ d, i, feet: LIMB.map(() => null), y: null, k: [0, 0, 0, 0], look: 0 })); this.pose(0, c, true); c.ev('xr_come', { id: 'carry' }); }
  low() { let g = 0; for (let i = -2; i < 3; i++) g += height(this.x + i * 200, this.s) / 5; return g; }
  step(dt, c) {
    const p = c.p; this.T += dt; const T = this.T; this.p = p; this.show = ss((T - 1.6) / SHOW); this.k = ss(T / 3.5);
    // they do not wait for you, but they are in no hurry either: they go as fast as it takes to be over the way when you are
    const left = this.S - p.s, mx = pathX(this.S) + this.sd * 150, dx = mx - this.x, ds = this.S - this.s, far = Math.hypot(dx, ds), t = Math.max(3, left / Math.max(50, p.vs)), want = left > 0 && !this.met ? clamp(far / t, 20, 72) : 30; this.v += (want - this.v) * (1 - Math.exp(-dt * 0.5));
    if (!this.met && (p.s > this.s - 60 || far < 60)) { this.met = 1; c.ev('xr_under', { x: this.x, s: this.s }); } const to = this.met ? Math.PI - this.sd * 0.10 : Math.atan2(dx, ds), dh = Math.atan2(Math.sin(to - this.hd), Math.cos(to - this.hd)); this.hd += clamp(dh, -0.10, 0.10) * dt * (this.met ? 1 : 1.2);
    this.x += Math.sin(this.hd) * this.v * dt; this.s += Math.cos(this.hd) * this.v * dt; this.g += (this.low() - this.g) * (1 - Math.exp(-dt * 0.5)); this.ph += this.v * dt / STRIDE;
    this.pose(dt, c); this.swing(dt); const D = Math.hypot(this.x - p.x, this.s - p.s); this.near = D; this.touch(p, c.ev);
    // once it is behind you it takes the light away with it, slowly, the way it does
    if (p.s > this.s + 260) this.gone = Math.min(1, (this.gone || 0) + dt / 15); else this.gone = this.gone || 0; if (this.gone > 0 && !this.dusk) { this.dusk = 1; c.ev('xr_dusk', {}); } this.night = ss(this.gone);
    if (p.s > this.q.L - 40 || p.s < this.q.a - 3000) { this.stop(); } }
  // where each foot stands. A foot that is down stays exactly there until it is lifted, and only one of the four is ever up
  pose(dt, c, first) {
    const cs = Math.cos(this.hd), sn = Math.sin(this.hd), rx = cs, rs = -sn; // to its left (+x of the sculpture) as it walks
    for (const m of this.men) { m.x = this.x + rx * m.d * APART; m.s = this.s + rs * m.d * APART; let sum = 0; const ph0 = this.ph + (m.d > 0 ? 0 : 0.37);
      LIMB.forEach((L, i) => { const off = [0, 0.5, 0.75, 0.25][i], u = ph0 + off, n = Math.floor(u), f = u - n, D = 0.74, X = L[0] * U, at = (z) => { const x = m.x + rx * X + sn * z, s = m.s + rs * X + cs * z; return [x, height(x, s), s]; }; let F = m.feet[i];
        if (!F || first) { F = m.feet[i] = { n, p: at(STRIDE * (D / 2 - f) * 1.0), a: null, up: 0 }; }
        if (f < D) { if (F.a) { F.p = F.b; F.a = null; F.up = 0; if (!first) c.ev('xr_step', { x: F.p[0], s: F.p[2], y: F.p[1], who: m.i, d: Math.hypot(F.p[0] - c.p.x, F.p[2] - c.p.s) }); } F.q = F.p; F.up = 0; }
        else { const w = (f - D) / (1 - D); if (!F.a) { F.a = F.p; } F.b = at(STRIDE * (1 - w) * (1 - D) + STRIDE * D / 2); const e = ss(w), h = 90 * Math.sin(Math.PI * Math.pow(w, 0.8)) * (i < 2 ? 0.8 : 1); F.q = [mix(F.a[0], F.b[0], e), mix(F.a[1], F.b[1], e) + h, mix(F.a[2], F.b[2], e)]; F.up = h; }
        sum += (F.up ? F.b[1] : F.p[1]) / 4; });
      const y = sum - 14 + 13 * Math.sin(this.ph * 4 * 6.2832 + m.i * 2.3); m.y = m.y == null ? y : m.y + (y - m.y) * (1 - Math.exp(-dt * 1.6)); m.roll = 0.018 * Math.sin((ph0 + 0.1) * 6.2832);
      m.feet.forEach((F, i) => { const dx = F.q[0] - m.x, ds = F.q[2] - m.s; m.k[i] = [dx * rx + ds * rs - LIMB[i][0] * U, F.q[1] - m.y, dx * sn + ds * cs, F.up]; });
      const a = Math.atan2(c.p.x - m.x, c.p.s - m.s) - this.hd, w = clamp(Math.atan2(Math.sin(a), Math.cos(a)), -0.75, 0.75); m.look += (w - m.look) * (1 - Math.exp(-dt * 0.35)); } }
  // the sun on its rope: a slow heavy swing, pushed by every step
  swing(dt) { const w = this.sw, k = 0.055, ax = 0.10 * Math.sin(this.ph * 6.2832), az = 0.07 * Math.sin(this.ph * 12.566); w[2] += (-k * w[0] * 6 - w[2] * 0.10 + ax * k * 3) * dt; w[3] += (-k * w[1] * 6 - w[3] * 0.10 + az * k * 3) * dt; w[0] += w[2] * dt; w[1] += w[3] * dt;
    const [a, b] = this.men, px = (a.x + b.x) / 2, ps = (a.s + b.s) / 2, top = (a.y + b.y) / 2 + 1165, R = top - this.g - HANG; const rise = ss(this.T / 6); this.top = [px, top - 34, ps]; this.sun = [px + w[0] * R, top - R * Math.cos(Math.hypot(w[0], w[1])), ps + w[1] * R]; const y0 = this.p ? this.p.y + this.D * Math.tan(Math.asin(clamp(this.el, 0.02, 0.6))) : this.sun[1]; this.sun[1] = mix(y0, this.sun[1], rise); this.size = SUN * mix(0.36, 1, ss((this.T - 0.5) / 7)); }
  // their feet are as solid as they look
  touch(p, ev) { for (const m of this.men) for (const F of m.feet) { const q = F.q, dx = p.x - q[0], ds = p.s - q[2], r = 150, d = Math.hypot(dx, ds); if (d < r && p.y > q[1] - 5 && p.y < q[1] + 900) { const fresh = !F.t || p.t - F.t > 0.6; slide(p, dx / d, 0, ds / d, r - d, dx > 0 ? 1 : -1, fresh ? 0.9 : 1); if (fresh) ev('xr_knock', { x: p.x, s: p.s }); F.t = p.t; } } }
}
