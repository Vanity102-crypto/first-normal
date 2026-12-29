// The Bakunawa, the serpent that eats moons, as plain numbers: where every length of it is, what it is doing, and what it does to the sea and to you. The picture is bakview.js.
// The story is a Visayan one, best known from Fernando Buyser's telling of 1913: there were seven moons, the serpent rose out of the sea and swallowed them one by one,
// and when it came for the last the people ran out with drums and gongs and made such a noise that it gave the moon back. So nobody kills it here. You make the noise.
//   calm    a still night, lantern boats, one gong to try. The sea starts to draw back
//   climb   it goes by under you, its coils come up as arches you fly through, it rears up over the horizon and takes the moon
//   dark    no light but what glows. Its tail comes down across your way, and moonlight rakes the sea from between its teeth. Gongs loosen its hold
//   shards  over the shoal. It bites the moon and spits the pieces at you, burning
//   maw     the sea turns into a whirlpool with its mouth at the bottom, and the last gong is the moon itself, stuck in its throat
//   free    the moon goes up, the tide comes home
import { height, sea } from './terrain.js';
import { hurt as bump, slide, R0 } from './sim.js';
import { pathX, rng } from './course.js';
import { S as SEA, BASE, END, MW, P as PART, reset as seaReset, level, put } from './ebb.js';
import { WORLDS, EBB } from './worlds.js';
const W = WORLDS[EBB], TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ss = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }, ex = (dt, r) => 1 - Math.exp(-dt * r), mix = (a, b, t) => a + (b - a) * t;
export const HS = 24; // the head: how many metres one unit of its model is (bakhead.js). About 2.4 km from the back of its skull to its nose
export const NP = 96, GR = 30, GY = 31; // points along a length of it; how big a gong is, and how high its middle hangs over the water
export const NEED = [3, 6]; // how many gongs end the dark, and how many end the fall of the moon
export const NECK = 20.5 * HS, SKY = [4 * Math.PI / 180, 15.5 * Math.PI / 180, 6000, 0.066]; // how thick it is behind the head. Where the moon hangs: across, up, how far, how big
// the attacks. tell: from the first sign to when it can hurt you
export const ATK = { tail: { tell: 3.1, len: 1900, r: 34 }, blade: { tell: 2.5, run: 1.35, high: 46, far: 1500 }, shard: { tell: 3.2, r: 40, hot: 1.5 }, eddy: { tell: 2.8, R: 340, D: 105, eye: 54, pull: 44 } };
const tailAt = (u) => 15 + 48 * Math.pow(1 - u, 0.85) + 34 * Math.exp(-u * 11); // how thick its tail is along it
export class Bak {
  constructor() { this.see = false; this.reset(); }
  reset() {
    this.st = 'off'; this.T = 0; this.t = 0; this.ext = 0; this.hold = false; this.done = false; this.rung = 0; this.hits = 0; this.over = false; this.dark = 0; this.flash = 0; this.pain = 0; this.its = null; this.po = null; this.streak = 0;
    this.H = { x: 0, y: -1400, s: 0, vx: 0, vy: 0, vs: 0, fx: 0, fy: 0, fs: -1, jaw: 0, jawT: 0, on: false, bx: 0, bs: 0, br: 1, w: 0, throat: 0 }; this.arches = []; this.gongs = []; this.boats = []; this.shards = []; this.tail = null; this.blade = null; this.eddy = null; this.wait = false; this.wt = 0; this.moon = { k: 0, in: 0, x: 0, y: 0, s: 0, r: 520, sky: 1, bites: 0, out: 0 }; this.waves = []; this.coils = 0; this.next = 0; this.n = 0; this.gT = 0; this.lvT = 0; this.lvR = 0.3; this.said = {}; this.R = rng(77); this.lump = { w: 0, k: 0, want: 1 }; this.next = 0; this.heard = 0; this.spitT = 0; this.shoal = 0; this.huts = null; this.prc = []; this.ai = -1; this.end = 0; this.inside = 0; seaReset();
  }
  // three hits: back to the start of the part you were in, with the gongs you had
  back() { return this.st === 'off' || this.st === 'calm' || this.st === 'free' ? undefined : { st: this.st === 'maw' ? 'maw' : this.rung >= NEED[0] ? 'shards' : this.dark > 0.5 ? 'dark' : 'climb', rung: this.rung }; }
  resume(b, p) { if (!b) return; this.back0 = b; } // called after the flight is set up again (main.js again)
  go(st) { if (st === 'maw' || st === 'free') this.gongs = this.gongs.filter((g) => g.rung); this.st = st; this.T = 0; this.n = 0; this.next = 0; this.ev('bk_act', { st }); if (this.hits > 0 && this.hits < 3 && (st === 'dark' || st === 'shards' || st === 'maw')) { this.hits--; this.ev('bk_heal', { n: this.hits }); } } // each new part gives you back a wing
  // ---- once a step
  step(dt, w) {
    if (!w.live) { if (this.st !== 'off') this.reset(); return; } const p = w.p, H = this.H; this.ev = w.ev; this.chill = w.chill; this.t += dt; this.T += dt; this.s0 = w.s0; this.p = p;
    if (this.its !== w.items) { this.its = w.items; let m = Infinity; for (const o of w.items) if (o.t === 'portal' && o.s >= w.s0 && o.s < m) { m = o.s; this.po = this.po && w.items.includes(this.po) ? this.po : o; } }
    if (this.st === 'off') { SEA.on = true; H.s = p.s + 4000; const b = this.back0; this.back0 = null; if (b) { this.rung = b.rung; this.start(b.st, p); } else this.go('calm'); if (this.st === 'calm') this.village(w.s0); }
    this.hold = !this.done; const d = p.s - w.s0;
    // the whole sea is on the move here, and it takes you along: quicker than flat water has any right to be
    { const v = this.st === 'calm' ? 74 : 84; if (!p.dead && p.vs < v && SEA.lv - p.y < 1) p.vs += (v - p.vs) * dt * 0.9 + 14 * dt; else if (!p.dead && SEA.lv - p.y > 2 && p.vs < 80) p.vs += (84 - p.vs) * dt * 4;
      if (this.st !== 'maw') { const dp = SEA.lv - p.y; if (dp > 3 && !p.fall) p.vy += 16 * dt; if (dp > 34) p.vy += (dp - 34) * 1.6 * dt; } } // and it never lets you sink out of the fight
    this['do_' + this.st](p, dt, d);
    // the tide
    const lv = SEA.lv + clamp((this.lvT - SEA.lv) * ex(dt, 0.9), -this.lvR * 40 * dt, this.lvR * 40 * dt); if (Math.abs(lv - SEA.lv) > 1e-6) level(lv);
    this.lump.w += ((this.lump.want ?? 1) - this.lump.w) * ex(dt, 0.7); this.pain = Math.max(0, this.pain - dt * 0.9); this.flash = Math.max(0, this.flash - dt * 0.55);
    this.body(p, dt); this.sound(p, dt); this.rings(p, dt); this.attacks(p, dt); this.swirl(p, dt); this.swell(p, dt); this.solid(p);
    // the way out stays far off until it is over
    const po = this.po; if (po) { if (!this.done) { const far = Math.max(w.s0 + w.base, p.s + 7000); po.s = far; } po.x = 0; po.y = height(po.x, po.s); po.on = true; this.ext = po.s - (w.s0 + w.base); put(PART.out, po.s - BASE + MW * 0.5 + 60); }
  }
  // start again at a part
  start(st, p) {
    if (st !== 'climb') { this.dark = 1; this.moon.in = 1; this.moon.sky = 0; this.lump.k = 1; put(PART.deep, -3000); if (st === 'dark') { this.H.y = -500; } } else put(PART.deep, -3000);
    if (st === 'shards') { put(PART.deep, -9000); put(PART.shoal, -3000); } if (st === 'maw') { put(PART.deep, -9000); put(PART.shoal, -8000); put(PART.deep2, -3000); } this.go(st); if (st !== 'climb') this.ev('bk_wake', {});
  }
  // ---- the parts
  do_calm(p, dt, d) {
    const H = this.H; H.on = false; if (!this.n && d > 260) { this.n = 1; this.gong(1050, p, 20); }
    if (d > 1450) { this.lvT = -21; this.lvR = 0.12; if (!this.said.draw) { this.ev('bk_draw', {}); } }
    if (d > 2750) this.go('climb');
  }
  do_climb(p, dt) {
    if (this.wait && this.T > 13.9 && this.wt < 20) { this.wt += dt; this.T = 13.9; } /* its head is still being made: it stays down */ const H = this.H, T = this.T, M = this.moon; H.on = true;
    if (T < 11) { // it goes by under you, faster than you, and on ahead
      const u = T / 11; if (!this.said.pass) { this.said.pass = 1; H.sd = p.x > 0 ? -1 : 1; H.x = p.x + H.sd * 700; H.s = p.s - 1300; H.y = -640; H.w = 0; this.ev('bk_pass', {}); } const v = 300 + 130 * u; H.tx = p.x + H.sd * 690; H.x += (H.tx - H.x) * ex(dt, 1.2); H.s += v * dt; H.y = mix(-640, -1500, ss((u - 0.60) / 0.40)); H.fx = -0.05; H.fy = -0.10 * ss((u - 0.5) / 0.5); H.fs = 1; H.swim = 1; H.jawT = 0.03; this.lvT = -8; }
    else if (T < 11.1) { H.swim = 0; H.y = -1500; }
    for (const [i, at] of [[0, 4.5], [1, 9], [2, 13.5]]) if (this.n === i && T > at) { this.n = i + 1; const s = p.s + 1500, side = i % 2 ? 1 : -1; this.arch(pathX(s) + side * 40, s, side * (0.15 + 0.2 * i), 940 + i * 140, 860 + i * 150, 270 + i * 40); }
    if (T >= 11.1) { // up over the horizon, and the moon comes down into its mouth
      const u = ss((T - 14) / 8), k = ss((T - 19) / 7.5); H.D = mix(5600, 5100, u); this.pose(p, dt, { x: mix(250, -560, ss((T - 16) / 6)) * (1 - ss((T - 28.4) / 3)), y: mix(-2600, 1060, u) + 480 * ss((T - 17) / 5) * (1 - ss((T - 28) / 3)), D: H.D, slow: 1.1, sway: 40 }); H.jawT = 1.22 * ss((T - 18) / 3.5) * (1 - ss((T - 26.75) / 0.35)); M.shut = ss((T - 25.9) / 1.1); H.wide = ss((T - 18.5) / 3) * (1 - ss((T - 28.2) / 2)); this.streak = ss((T - 18) / 3) * (1 - ss((T - 28) / 1.5)); M.pull = k; H.up = ss((T - 17) / 5) * (1 - ss((T - 28.3) / 3)); if (T > 14.2) this.ev1('rear', 'bk_rear'); if (T > 18.4) { this.ev1('inhale', 'bk_inhale'); this.lvT = -16; }
      if (T > 27.5) { this.dark = Math.max(this.dark, ss((T - 27.5) / 0.9)); if (!this.said.shut) { this.said.shut = 1; M.in = 1; M.sky = 0; this.lump.k = 1; this.flash = 0.0; this.ev('bk_shut', {}); this.lvT = 5; this.lvR = 0.6; this.waves.push({ x: H.bx, s: H.bs, r: 700, a: 24, w: 170, v: 520, big: 1 }); } }
      if (T > 31.5) { this.ev('bk_wake', {}); this.go('dark'); } } }
  do_dark(p, dt) {
    const T = this.T; this.dark += (1 - this.dark) * ex(dt, 2); this.H.on = true; this.lvT = 3 + 5 * Math.sin(this.t * 0.21); this.lvR = 0.2; this.streak *= Math.exp(-dt); this.H.up = 0; this.H.wide = (this.H.wide || 0) * Math.exp(-dt);
    this.pose(p, dt, { x: 620 * Math.sin(this.t * 0.17), y: this.blade ? 760 : 1050, D: this.blade ? 3300 : 3700, sway: 180 }); this.lump.want = 1 - 0.19 * Math.min(3, this.rung);
    if (this.rung >= NEED[0] && !(this.heard > 0) && this.pain < 0.3 && !this.busy()) { this.go('shards'); return; } if (T > 3.5) this.fight(p, dt, ['tail', 'eddy', 'blade', 'tail', 'arch', 'eddy', 'blade'], { gap: 0.8 }); }
  do_shards(p, dt) {
    const T = this.T, H = this.H; this.dark += (1 - this.dark) * ex(dt, 2); H.on = true; H.up = 0; if (!this.said.shoal) { this.said.shoal = 1; put(PART.shoal, p.s - BASE + 1700); put(PART.deep2, 1e7 + 9000); this.shoal = p.s + 1900; } const on = p.s > this.shoal; this.lvT = on ? -24 + 9 * Math.sin(this.t * 0.33) : 2; this.lvR = 0.22;
    this.pose(p, dt, { x: -520 * Math.cos(this.t * 0.15), y: 1180, D: 3900, sway: 200 }); this.lump.want = Math.max(0, 0.40 - 0.14 * Math.max(0, this.rung - 2)); H.wide = 0.25;
    if (this.rung >= NEED[1] && !(this.heard > 0) && this.pain < 0.3 && !this.busy()) { this.go('maw'); return; } if (T > 1.5) this.fight(p, dt, on ? ['shards', 'eddy', 'tail', 'blade', 'eddy', 'tail'] : ['tail', 'arch', 'eddy'], { gap: 0.55, many: 5 }); }
  do_maw(p, dt) {
    const T = this.T, H = this.H, w = SEA.wh; this.dark += (1 - this.dark) * ex(dt, 2); H.on = true; this.lump.want = 0; this.lvT = 0; this.lvR = 0.3; if (!this.said.maw) { this.said.maw = 1; put(PART.shoal, Math.min(W.parts[PART.shoal].at, p.s - BASE - 3000)); put(PART.deep2, p.s - BASE + 1700); w.x = pathX(p.s + 3000); w.s = p.s + 5200; w.R = 2100; w.D = 0; this.ev('bk_whirl', { x: w.x, s: w.s }); this.cl = 0; }
    // the whirlpool opens ahead of you and keeps its distance, and then it does not
    const go = T > 9; if (!go) { const q = p.s + mix(5200, 4300, ss(T / 9)); w.s += (q - w.s) * ex(dt, 2) + p.vs * dt; w.s = Math.min(w.s, p.s + 5400); w.x += (pathX(w.s) * 0.4 - w.x) * ex(dt, 0.3); } else w.s -= 70 * ss((T - 9) / 3) * dt; w.D = 390 * ss(T / 9); this.streak = ss((T - 3) / 4) * 1.2; const near = w.s - p.s;
    // its mouth, at the bottom of it, nose up, coming at you
    const u = ss((T - 4) / 7), a = ex(dt, 1.4); H.vx = H.vy = H.vs = 0; H.x += (w.x - H.x) * a; H.s += (w.s - H.s) * (go ? 1 : a) ; const lvw = SEA.lv - w.D; H.y += (mix(-2200, lvw + 5.5 * HS, u) - H.y) * ex(dt, 1.6); const k = ex(dt, 1.8); H.fx += (0 - H.fx) * k; H.fy += (0.40 - H.fy) * k; H.fs += (-0.917 - H.fs) * k; H.up = 0; const inn = this.loc(p); H.jawT = 1.16 * ss((T - 6) / 3) - (inn[2] < 34 && inn[2] > -40 && go ? 0.62 * ss((34 - inn[2]) / 30) : 0); H.wide = 0.75;
    if (T > 1 && T < 5 && !this.busy() && T > this.next) { this.next = T + 3; this.slam(p); }
    // the pull: faster, and in towards the middle
    if (go) { const q = ss((3400 - near) / 1800); if (p.vs < 120 + 110 * q) p.vs += (70 + 110 * q) * dt; p.vx += clamp(H.x - p.x, -90, 90) * 0.9 * q * dt; const lift = ss((T - 9) / 2); if (inn[2] >= 62) { const ty = Math.max(this.mouthY(62) + 6 + Math.max(0, near - 1500) * 0.16, SEA.lv + sea.up(p.x, p.s) + 8); p.grounded = false; p.vy += (clamp((ty - p.y) * 0.9, -60, 60) - p.vy) * dt * 1.5 * lift + 17 * dt * lift; } const ty = this.mouthY(inn[2]); if (inn[2] < 62) { p.grounded = false; p.vy += ((ty - p.y) * 1.6 - p.vy * 1.1) * dt + 14 * dt; p.fallK = 0; } this.inside += ((inn[2] < 46 ? 1 : 0) - this.inside) * ex(dt, 3);
      // its teeth and its cheeks
      if (inn[2] < 60 && inn[2] > -24) { const hw = (inn[2] > 46 ? 6.5 : mix(12.5, 8.6, clamp((inn[2] - 4) / 42, 0, 1))) * (1 + 0.34 * H.wide), over = Math.abs(inn[0]) - hw; if (over > 0) { p.vx = -Math.sign(inn[0]) * 40; if (inn[2] > 26) this.slap(p, H.x + Math.sign(inn[0]) * 999, p.s, 'teeth'); else p.x -= Math.sign(inn[0]) * Math.min(over * HS, 3); } }
      const m = this.moonIn(), dx = p.x - m[0], dy = p.y - m[1], ds = p.s - m[2]; if (Math.hypot(dx, dy, ds) < m[3] + 5 || inn[2] < -20) { this.rung = 7; this.ev('bk_gong', { x: m[0], y: m[1], s: m[2], n: 7 }); this.go('free'); } } }
  // you in the head's own frame, in its own units: across, up, along
  loc(p) { const H = this.H, F = this.frame(), x = (p.x - H.x) / HS, y = (p.y - H.y) / HS, s = (p.s - H.s) / HS; return [x * F[0][0] + y * F[0][1] + s * F[0][2], x * F[1][0] + y * F[1][1] + s * F[1][2], x * F[2][0] + y * F[2][1] + s * F[2][2]]; }
  frame() { const H = this.H, l = Math.hypot(H.fx, H.fy, H.fs) || 1, f = [H.fx / l, H.fy / l, H.fs / l]; let x = [-f[2], 0, f[0]]; const q = Math.hypot(...x) || 1; x = x.map((v) => v / q); const u = [x[1] * f[2] - x[2] * f[1], x[2] * f[0] - x[0] * f[2], x[0] * f[1] - x[1] * f[0]]; const sg = u[1] < 0 ? -1 : 1; return [x.map((v) => v * sg), u.map((v) => v * sg), f]; } // across, up, forward
  from(a, b, c) { const H = this.H, F = this.frame(); return [0, 1, 2].map((i) => [H.x, H.y, H.s][i] + (F[0][i] * a + F[1][i] * b + F[2][i] * c) * HS); }
  moonIn() { return [...this.from(0, -6, -10), 9 * HS]; }
  mouthY(z) { const q = this.from(0, z > 20 ? -9 : mix(-6, -9, clamp((z + 10) / 30, 0, 1)), z); return q[1]; }
  do_free(p, dt) {
    const T = this.T, H = this.H, M = this.moon; if (!this.said.free) { this.said.free = 1; SEA.wh.D = 0; SEA.wh.k = 0; level(0); this.lvT = 0; this.shards = []; this.tail = this.blade = this.eddy = null; this.arches = []; this.gongs = []; this.waves = []; H.x = -620; H.y = 1150; H.s = p.s + 4300; H.vx = H.vy = H.vs = 0; H.fx = 0.74; H.fy = 0.5; H.fs = -0.45; H.jaw = H.jawT = 1.15; H.up = 1; p.y = 70; p.x = clamp(pathX(p.s), -200, 200); p.vy = 16; p.vx = 0; p.vs = 95; p.grounded = false; p.inv = 4; M.out = 0.0001; M.in = 0; this.inside = 0; this.lump.k = 0; this.streak = 0; put(PART.deep2, -9000); put(PART.home, p.s - BASE - 2600); this.waves.push({ x: H.x, s: H.s, r: 900, a: 15, w: 190, v: 420, big: 1 }); this.ev('bk_free', {}); }
    this.dark += (0 - this.dark) * ex(dt, 0.9); M.out = Math.min(1, M.out + dt / 6.5); H.jawT = 1.15 * (1 - ss((T - 3.5) / 2.5)); H.wide = 0.8 * (1 - ss((T - 3) / 2)); H.up = 1 - ss((T - 4.5) / 3);
    if (T < 6.5) this.pose(p, dt, { x: -620, y: 1150, D: 4300, slow: 0.8, sway: 40 }); else { const u = ss((T - 6.5) / 11); H.x += dt * 26; H.y -= (40 + 260 * u) * dt; H.s += (p.vs + 90) * dt; H.fy += (-0.5 * u - H.fy) * ex(dt, 0.5); if (H.y < -2600) H.on = false; if (T > 9) this.ev1('sink', 'bk_sink'); }
    if (T > 2.5 && !this.done) { this.done = true; this.po.s = p.s + 3900; const keep = this.R; for (let i = 0; i < 70; i++) { const sd = i % 2 ? 1 : -1, s = p.s + 420 + i * 48 + keep() * 40; this.boats.push({ x: pathX(s) + sd * (30 + keep() * 260), s, a: keep() * TAU, z: 0.8 + keep() * 0.7, ph: keep() * 9, joy: 1 }); } } }
  ev1(k, n, d = {}) { if (this.said[k]) return; this.said[k] = 1; this.ev(n, d); }
  // where the head wants to be: x off your way, y up, D ahead of you
  pose(p, dt, o) {
    const H = this.H, r = o.slow ?? 1.6, t = this.t; const wx = o.x + Math.sin(t * 0.31) * (o.sway ?? 120), tx = pathX(p.s) * 0.5 + wx, ty = o.y + Math.sin(t * 0.47) * 60 + this.pain * 260, ts = p.s + o.D + Math.sin(t * 0.23) * 90 + this.pain * 380;
    const a = r * r; H.vx += ((tx - H.x) * a - H.vx * 2 * r) * dt; H.vy += ((ty - H.y) * a - H.vy * 2 * r) * dt; const vs = p.vs; H.vs += ((ts - H.s) * a + (vs - H.vs) * 2 * r) * dt; if (Math.abs(H.s - ts) > 7000) { H.s = ts; H.vs = vs; H.x = tx; } H.x += H.vx * dt; H.y += H.vy * dt; H.s += H.vs * dt;
    // it looks at you, or up at the moon
    const M = this.moon, up = H.up || 0; let ax = p.x - H.x, ay = (p.y + (o.aim ?? 0)) - H.y, as = p.s + 200 - H.s; let l = Math.hypot(ax, ay, as) || 1; ax /= l; ay /= l; as /= l; const ux = 0.80, uy = 0.46, us = -0.38; /* side on to you, so you see its jaws close on it */ ax = mix(ax, ux, up); ay = mix(ay, uy, up); as = mix(as, us, up); const q = ex(dt, o.turn ?? 1.7); H.fx += (ax - H.fx) * q; H.fy += (ay - H.fy) * q; H.fs += (as - H.fs) * q; l = Math.hypot(H.fx, H.fy, H.fs) || 1; H.fx /= l; H.fy /= l; H.fs /= l;
  }
  fight(p, dt, pat, o) {
    // one gong always on its way to you, and something always coming at you between them
    if (!this.gongs.some((g) => !g.rung && g.s > p.s - 10) && this.T > this.gT) this.gong(960 + this.R() * 120, p, 46); if (this.T < this.next || this.busy()) return; const k = pat[this.n % pat.length];
    // nothing is thrown at you that would still be going on when you get to the gong: first you dodge, then you ring
    { let m = 1e9; for (const g of this.gongs) if (!g.rung && g.s > p.s) m = Math.min(m, (g.s - p.s) / Math.max(62, p.vs)); if (m < ({ tail: 3.8, blade: 6.0, shards: 5.5, eddy: 5.6 }[k] || 0) + 1.7) return; } if (k === 'blade' && p.y - SEA.lv > 85) return; /* never while you are up in the air: there would be no way down in time */ this.n++; this.next = this.T + (o.gap ?? 1.4) * (this.chill ? 1.8 : 1);
    if (k === 'tail') this.slam(p); else if (k === 'blade') this.rake(p); else if (k === 'eddy') this.whirl(p); else if (k === 'shards') this.volley(p, o.many ?? 5); else if (k === 'arch') { const s = p.s + 1500; this.arch(pathX(s) + (this.R() - 0.5) * 120, s, (this.R() - 0.5) * 0.5, 980, 900, 290); this.next += 1.2; }
  }
  busy() { return !!(this.tail && this.tail.t < ATK.tail.tell + 0.8 || this.blade || this.eddy && !this.eddy.out || this.shards.some((q) => q.t < q.T + 0.5)); }
  // ---- gongs. A great bronze one in a bamboo frame on a raft, with boats round it. at: how far ahead, off: how far off your way it can be
  gong(at, p, off) { const s = p.s + at, x = clamp(pathX(s) + (this.R() * 2 - 1) * off, -260, 260), g = { x, s, y: 0, rung: 0, t: 0, sw: 0, sv: 0, k: 0, id: this.gid = (this.gid || 0) + 1 }; this.gongs.push(g); for (let i = 0; i < 9; i++) { const sd = i % 2 ? 1 : -1; this.boats.push({ x: x + sd * (62 + this.R() * 190), s: s + (this.R() - 0.45) * 330, a: this.R() * TAU, z: 0.8 + this.R() * 0.6, ph: this.R() * 9, g: g.id }); } this.ev('bk_raft', g); return g; }
  village(s0) { const R = this.R; for (let i = 0; i < 26; i++) { const sd = i % 2 ? 1 : -1, s = s0 + 120 + i * 74 + R() * 50; this.boats.push({ x: pathX(s) + sd * (46 + R() * 210), s, a: R() * TAU, z: 0.8 + R() * 0.7, ph: R() * 9 }); } this.huts = []; for (let i = 0; i < 30; i++) { const sd = R() < 0.5 ? 1 : -1, s = s0 + 160 + (i / 30) * 1750 + R() * 60; this.huts.push({ x: pathX(s) + sd * (125 + R() * 230), s, a: R() * TAU, z: 0.85 + R() * 0.5, k: i }); } }
  sound(p, dt) { // the gongs, and the boats on the water
    for (const g of this.gongs) { const top = SEA.lv + sea.up(g.x, g.s); g.y += (top - g.y) * ex(dt, 3); g.t += dt; g.k += (1 - g.k) * ex(dt, 1.2); g.sv += (-g.sw * 18 - g.sv * (g.t < 2 ? 0.9 : 0.6)) * dt; g.sw += g.sv * dt; const was = g.ps ?? 1, ds = g.s - p.s; g.ps = ds;
      if (!g.rung && was > 0 && ds <= 0) { const q = Math.hypot(p.x - g.x, p.y - (g.y + GY)); if (q < GR + 5) this.ring(g, p); else { this.ev('bk_miss', g); this.gT = this.T + 1.2; } } }
    this.gongs = this.gongs.filter((g) => g.s > p.s - 900); this.boats = this.boats.filter((b) => b.s > p.s - 260); if (this.huts) this.huts = this.huts.filter((b) => b.s > p.s - 260);
    for (const b of this.boats) { const top = SEA.lv + sea.up(b.x, b.s), g = height(b.x, b.s); b.y = b.y == null ? top : b.y + (Math.max(top, g + 1) - b.y) * ex(dt, 4); b.lean = (b.lean || 0) + ((top < g + 0.5 ? 0.32 * (b.ph > 4.5 ? 1 : -1) : 0) - (b.lean || 0)) * ex(dt, 1.5); } }
  ring(g, p) {
    g.rung = 1; g.sv = 7.5; this.rung++; const n = this.rung; p.boost = Math.max(p.boost, 1.1); p.water = 1; p.vs += 16; p.vy = Math.max(p.vy, 20); p.inv = Math.max(p.inv, 1.4); p.grounded = false; this.waves.push({ x: g.x, s: g.s, r: 20, a: 5.5, w: 34, v: 620, ring: 1 }); this.ev('bk_gong', { x: g.x, y: g.y + GY, s: g.s, n }); this.gT = this.T + (this.st === 'shards' ? 3.5 : 2.5);
    // the sound crosses the water, then it gets there
    this.heard = this.st === 'calm' ? 2.4 : clamp((this.H.s - p.s) / 1500, 0.6, 2.4); }
  // ---- what it throws at you
  slam(p) { const A = ATK.tail, tell = A.tell * (this.chill ? 1.35 : 1); const lead = clamp(p.x + p.vx * 0.55, -380, 380), s = p.s + p.vs * tell; this.tail = { x: lead, s: s + 760, t: 0, tell, side: this.R() < 0.5 ? 1 : -1, hit: 0 }; this.ev('bk_tail', this.tail); }
  rake(p) { const A = ATK.blade; this.blade = { t: 0, tell: A.tell * (this.chill ? 1.3 : 1), hit: 0, s: p.s + A.far }; this.H.jawT = 0.5; this.ev('bk_charge', { x: this.H.x, y: this.H.y, s: this.H.s }); }
  // the sea falls in on itself where it breathes: a whirlpool on your line. It takes hold of you from far out, and in the middle of it there is no way through. Go round close, and it slings you on
  whirl(p) { const A = ATK.eddy, T = A.tell * (this.chill ? 1.4 : 1), V = clamp(p.vs, 74, 125); this.eddy = { x: clamp(p.x + p.vx * 0.5 + (this.R() * 2 - 1) * 26, -230, 230), s: p.s + V * (T + 1.3), t: 0, tell: T, out: 0, R: A.R * (this.chill ? 0.8 : 1), sp: this.R() < 0.5 ? 1 : -1 }; this.ev('bk_eddy', this.eddy); }
  swirl(p, dt) { const e = this.eddy, w = SEA.wh, A = ATK.eddy; if (!e || this.st === 'maw' || this.st === 'free') { this.eddy = null; return; } e.t += dt; if (e.out) e.out += dt; const k = ss(e.t / e.tell) * (1 - ss((e.out - 0.15) / 1.6)); w.x = e.x; w.s = e.s; w.R = e.R; w.D = A.D * k; if (e.out > 2) { w.D = 0; this.eddy = null; return; }
    const dx = e.x - p.x, ds = e.s - p.s, l = Math.hypot(dx, ds) || 1, q = clamp(1 - l / (e.R * 1.3), 0, 1) * k; if (q > 0 && !p.dead) p.x += dx / l * A.pull * Math.sqrt(q) * (this.chill ? 0.5 : 1) * dt; if (k > 0.55 && l < A.eye + 2 && p.y < SEA.lv + 70) this.slap(p, e.x, p.s, 'eddy'); if (!e.out && ds < -10) { e.out = 1e-3; if (Math.abs(dx) < A.eye + 60 && Math.abs(dx) > A.eye) { p.boost = Math.max(p.boost, 0.9); p.water = Math.min(1, p.water + 0.35); this.ev('bk_sling', { x: p.x, y: p.y, s: p.s }); } } }
  volley(p, n) { const A = ATK.shard, T = A.tell * (this.chill ? 1.3 : 1), lane = (this.R() * 2 - 1) * 70, gapAt = Math.floor(this.R() * n); this.moon.bites = Math.min(6, this.moon.bites + 1); this.ev('bk_bite', { n: this.moon.bites }); this.H.jawT = 0.85; this.spitT = 1.2;
    const V = clamp(p.vs, 56, 118), wd = 98, open = 1 + gapAt % (n - 1), mid = clamp(p.x + p.vx * 0.5, -300, 300); for (let i = 0; i < n; i++) { const dl = i * 0.24, t = T + dl, s = p.s + V * t + 130 + (this.R() - 0.5) * 40, x = mid + (i - (n - 1) / 2) * wd + (i >= open ? 34 : -34) + (this.R() - 0.5) * 14; this.shards.push({ x, s, t: -dl, T, r: A.r * (0.82 + this.R() * 0.36), hit: 0, land: 0, q: this.R(), hx: this.H.x, hy: this.H.y, hs: this.H.s, g: 0 }); } }
  slap(p, x, s, why) { // a piece of you comes off
    if (p.inv > 0 || this.over || p.dead) return; this.hits++; if (this.chill) this.hits = Math.min(this.hits, 2); p.inv = 2.4; p.vs *= 0.62; p.vx = (p.x >= x ? 1 : -1) * 38; p.vy = Math.max(p.vy, 26); p.grounded = false; p.boost = 0; p.water = Math.max(p.water, 0.4); this.over = this.hits >= 3; this.ev('slap', { n: Math.min(3, this.hits), over: this.over, x, s, by: why }); }
  attacks(p, dt) {
    const H = this.H, lv = SEA.lv;
    const t = this.tail; if (t) { t.t += dt; const A = ATK.tail; if (t.t >= t.tell && !t.hit) { t.hit = 1; this.ev('bk_slam', t); for (let i = 0; i < 4; i++) this.waves.push({ x: t.x, s: t.s - 260 - i * 330, r: 14, a: 13, w: 40, v: 150, fade: 0.9 }); }
      if (t.t >= t.tell - 0.05 && t.t < t.tell + 0.28 && Math.abs(p.x - t.x) < this.tailR(p.s) * 0.72 + 4 && p.s > t.s - A.len && p.s < t.s - 60 && p.y < lv + 110 && p.y > lv - 60) this.slap(p, t.x, p.s, 'tail'); else if (t.t > t.tell && t.t < t.tell + 1.6 && p.s > t.s - A.len && p.s < t.s) { const r = this.tailR(p.s), dx = p.x - t.x, dy = p.y - lv - 6, l = Math.hypot(dx, dy) || 1; if (l < r + 2) slide(p, dx / l, Math.max(0, dy / l), 0, r + 2 - l, dx >= 0 ? 1 : -1, 0.97, 4); } if (t.t > t.tell + 3.6) this.tail = null; }
    const b = this.blade; if (b) { const A = ATK.blade; b.t += dt; const u = (b.t - b.tell) / A.run; H.jawT = b.t < b.tell ? 0.34 + 0.2 * ss(b.t / b.tell) : 0.62; if (u < 0) b.s = p.s + A.far; else { if (!b.fire) { b.fire = 1; b.s0 = p.s + A.far; b.v = (A.far + 340) / A.run; this.ev('bk_blade', { x: H.x, y: H.y, s: H.s }); } const was = b.s - p.s; b.s = b.s0 - b.v * (b.t - b.tell) + 0; const now = b.s - p.s; if (was > 0 && now <= 0) { const y = p.y - lv - sea.up(p.x, p.s); if (y > -2.5 && y < A.high) this.slap(p, p.x - 1, p.s, 'blade'); else this.ev('bk_under', { low: y < 0 }); } if (u > 1.15) { this.blade = null; H.jawT = 0; } } }
    if (this.spitT > 0 && (this.spitT -= dt) <= 0) H.jawT = 0;
    for (const q of this.shards) { q.t += dt; const u = q.t / q.T; if (u < 1) { const e = clamp(u, 0, 1); q.gy = Math.max(height(q.x, q.s), lv - 40); q.px = mix(q.hx, q.x, e); q.ps = mix(q.hs, q.s, e); q.py = mix(q.hy, q.gy, e * e) + 900 * e * (1 - e); }
      else { if (!q.land) { q.land = 1; q.px = q.x; q.ps = q.s; q.py = q.gy; this.ev('bk_land', q); this.waves.push({ x: q.x, s: q.s, r: 12, a: 11, w: 30, v: 120, fade: 1.1 }); } const a = q.t - q.T, dx = p.x - q.x, ds = p.s - q.s, l = Math.hypot(dx, ds); if (a < ATK.shard.hot && l < q.r * (1 - 0.35 * a / ATK.shard.hot) + 3 && p.y < lv + 120) this.slap(p, q.x, q.s, 'shard'); else { const R = q.r * 0.80, dy = p.y - q.gy - q.r * 0.1, D = Math.hypot(l, dy); if (D < R + 2) { const k = 1 / (D || 1); slide(p, dx * k, dy * k, ds * k, R + 2 - D, dx >= 0 ? 1 : -1, 0.94); if (!q.bump) { q.bump = 1; this.ev('bk_scrape', q); } } } } }
    this.shards = this.shards.filter((q) => q.s > p.s - 200 || q.t < q.T);
  }
  // rings running out over the sea
  rings(p, dt) { for (const w of this.waves) { w.r += w.v * dt; w.a *= Math.exp(-dt * (w.fade ?? (w.big ? 0.05 : 0.35))); if (w.ring) w.a = Math.max(0, w.a - dt * 1.1); } this.waves = this.waves.filter((w) => w.a > 0.25 && w.r < 9000); this.waves.sort((a, b) => (b.big || 0) - (a.big || 0)); SEA.ring = this.waves.slice(0, 6).map((w) => ({ x: w.x, s: w.s, r: w.r, a: w.a * ss(w.r / (w.w * 1.2)), w: w.w }));
    if (this.heard > 0 && (this.heard -= dt) <= 0) this.flinch(p); }
  flinch(p) { const n = this.rung; if (this.st === 'calm') { this.ev('bk_answer', {}); return; } this.pain = 1; this.flash = 0.75; this.H.jaw = Math.max(this.H.jaw, 0.4); this.H.jv = 3; if (this.blade && !this.blade.fire) this.blade = null; this.ev('bk_flinch', { n, x: this.H.x, y: this.H.y, s: this.H.s }); }
  // ---- the moon: in the sky, on its way down into its mouth, or on its way back. [x, y, s, radius], seen from c
  moonAt(c) { const M = this.moon, [az, el, R, rr] = SKY, sk = [c.x + Math.sin(az) * Math.cos(el) * R, c.y + Math.sin(el) * R, c.s + Math.cos(az) * Math.cos(el) * R, R * rr]; if (M.out > 0) { const m = this.from(0, -6, 20), u = M.out, e = u * u * (3 - 2 * u), h = [m[0], m[1], m[2], 11.5 * HS]; return sk.map((v, i) => h[i] + (v - h[i]) * e + (i === 1 ? 900 * e * (1 - e) : 0)); }
    if (M.pull > 0 && !M.in) { const c1 = M.shut || 0, m = this.from(0, mix(-19, -5, c1), mix(31, 3, c1)), e = M.pull * M.pull * (3 - 2 * M.pull), h = [m[0], m[1], m[2], mix(12, 7.2, c1) * HS]; return sk.map((v, i) => v + (h[i] - v) * e); } return sk; }
  // ---- the coils
  arch(x, s, yaw, span, H, r) { this.arches.push({ x, s, yaw, span, H, r, t: 0, k: 0, w: this.R() * 40, out: 0, i: 1 + (this.ai = ((this.ai ?? -1) + 1) % 3) }); this.arches = this.arches.filter((a, i, L) => L.findLastIndex((b) => b.i === a.i) === i); this.ev('bk_arch', { x, s }); }
  archAt(a, u) { const q = -0.30 + u * (Math.PI + 0.60), c = Math.cos(q), n = Math.sin(q), cy = Math.cos(a.yaw), sy = Math.sin(a.yaw), wv = Math.sin(this.t * 0.5 + u * 5 + a.w) * 22 * a.k; return [a.x - c * a.span * cy + wv * sy, SEA.lv * 0.5 + n * a.H * a.k - (1 - a.k) * a.r * 1.9 + Math.sin(this.t * 0.7 + u * 3) * 10 * a.k, a.s - c * a.span * sy + wv * cy, a.r * (0.93 + 0.07 * Math.sin(u * 9 + a.w))]; }
  // its neck, from under the sea (u 0) to the back of its skull (u 1). While it swims it is the whole length of it trailing behind
  neck(u) {
    const H = this.H, t = this.t, E = this.from(0, 2.5, -28), l = Math.hypot(H.fx, H.fy, H.fs) || 1, fx = H.fx / l, fy = H.fy / l, fs = H.fs / l;
    if (H.swim) { const d = (1 - u) * 6200, k = Math.min(1, d / 1500); return [E[0] - fx * d + Math.sin(d * 0.0019 + t * 1.5) * 170 * k * (H.sd || 1), E[1] - fy * d * 0.4 + Math.sin(d * 0.0013 + t * 1.05) * 130 * k, E[2] - fs * d, NECK * (0.94 + 0.10 * k) * Math.pow(Math.min(1, 0.12 + u * 1.5), 0.6)]; }
    const a = [H.bx, SEA.lv - 1150, H.bs], up = clamp(E[1] + 1300, 300, 1750), b = [a[0] + Math.sin(t * 0.33) * 260, a[1] + up * 1.1, a[2] + 240], q = [E[0] - fx * 1250, E[1] - fy * 1250 + 120, E[2] - fs * 1250], v = 1 - u, A = v * v * v, B = 3 * v * v * u, C = 3 * v * u * u, D = u * u * u, sw = Math.sin(u * 3.4 - t * 0.75) * 85 * v * u * 4;
    return [a[0] * A + b[0] * B + q[0] * C + E[0] * D + sw, a[1] * A + b[1] * B + q[1] * C + E[1] * D, a[2] * A + b[2] * B + q[2] * C + E[2] * D, NECK * (1.13 - 0.17 * u + 0.04 * Math.sin(u * 7 - t * 1.1))]; }
  // its tail as it comes over: up out of the sea like a tower, back, and down along the line it has picked. u: 0 where it leaves the water, 1 its tip
  tailCurve() {
    const T = this.tail, A = ATK.tail, w = T.t / T.tell, e = ss(w / 0.46), k = Math.pow(clamp((w - 0.60) / 0.40, 0, 1), 2.1), wind = ss((w - 0.18) / 0.36) * (1 - k), z = Math.max(0, T.t - T.tell - 1.1), n = 48, P = [], L = A.len, y0 = SEA.lv - 190 * (1 - k) + 12 * k - (1 - e) * L * 1.02 - 95 * z * z - 20 * z; let y = y0, s = T.s;
    for (let i = 0; i <= n; i++) { const u = i / n; P.push([T.x + Math.sin(u * 4.4 + T.t * 2.2) * 130 * u * u * (1 - k) * T.side, y, s, tailAt(u)]); const th = Math.PI / 2 * Math.pow(k, 1 + 0.75 * u) - 0.50 * wind * (0.25 + u) + (w > 1 ? -0.10 * Math.exp(-(T.t - T.tell) * 5) * Math.sin((T.t - T.tell) * 22 - u * 6) * u : 0); y += Math.cos(th) * L / n; s -= Math.sin(th) * L / n; } return P; }
  tailR(s) { const u = clamp((this.tail.s - s) / ATK.tail.len, 0, 1); return tailAt(u); }
  body(p, dt) { const T = this.T; { const H = this.H, E = [H.x, H.y, H.s], tx = E[0] * 0.55 + (this.st === 'free' ? -300 : 0), ts = E[2] + 1500; if (Math.abs(H.bs - ts) > 4000 || !H.nk) { H.bx = tx; H.bs = ts; H.nk = 1; } H.bx += (tx - H.bx) * ex(dt, 0.6); H.bs += (ts - H.bs) * ex(dt, 1.2) + p.vs * dt * 0.97; H.bs = Math.min(H.bs, ts + 500); if (H.swim) H.nk = 0; }
    for (const a of this.arches) { a.t += dt; const near = a.s - p.s; if (near < -260) a.out = 1; const want = a.out ? 0 : 1; a.kv = (a.kv || 0) + ((want - a.k) * 1.5 - (a.kv || 0) * 2.3) * dt; a.k = clamp(a.k + a.kv * dt, 0, 1.05); a.w += dt * (0.35 + 0.5 * Math.abs(a.kv)); if (!a.up && a.k > 0.10) { a.up = 1; this.ev('bk_rise', a); } }
    this.arches = this.arches.filter((a) => a.s > p.s - 1700); const H = this.H; H.jv = (H.jv || 0) + ((H.jawT - H.jaw) * 60 - (H.jv || 0) * 13) * dt; H.jaw = clamp(H.jaw + H.jv * dt, 0, 1.3); H.w += dt * 0.12; }
  // swells over what is moving under the sea, and white water where it goes in
  swell(p, dt) { const B = [], q = this.prc = []; for (const a of this.arches) for (const u of [0.095, 0.905]) { const e = this.archAt(a, u); B.push({ x: e[0], s: e[2], r: a.r * 1.7, h: 9 + 16 * clamp(a.kv * 4, 0, 1) }); q.push([e[0], e[2], a.r * 1.05, clamp(a.t * 0.6, 0, 1) * (0.55 + 0.9 * clamp(Math.abs(a.kv) * 4, 0, 1))]); }
    const H = this.H; if (H.on && H.swim) for (const d of [250, 700, 1200]) B.push({ x: H.x, s: H.s - d * 1.6, r: 520, h: 8 }); else if (H.on) { B.push({ x: H.bx, s: H.bs, r: 1000, h: 34 }); q.push([H.bx, H.bs, (H.br || 500) * 1.06, 1]); } SEA.bul = B.sort((a, b) => Math.abs(a.s - p.s) - Math.abs(b.s - p.s)).slice(0, 10); }
  // its hide is solid
  solid(p) { for (const a of this.arches) { if (Math.abs(a.s - p.s) > 900 || a.k < 0.05) continue; let bd = 1e9, bq = null; for (let i = 0; i <= 40; i++) { const e = this.archAt(a, i / 40), d = Math.hypot(p.x - e[0], p.y - e[1], p.s - e[2]) - e[3]; if (d < bd) { bd = d; bq = e; } } if (bd < 2.5) { const dx = p.x - bq[0], dy = p.y - bq[1], ds = p.s - bq[2], l = Math.hypot(dx, dy, ds) || 1; slide(p, dx / l, dy / l, ds / l, 2.5 - bd, dx >= 0 ? 1 : -1, 0.97, 3); if (!(a.cd > this.t)) this.ev('bk_scrape', { x: p.x, y: p.y, s: p.s, hide: 1 }); a.cd = this.t + 0.6; } } }
}
