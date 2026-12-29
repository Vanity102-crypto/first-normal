// Klin, as plain numbers: where every part of the fight is, what it is doing, and what it does to you. The picture is klinview.js.
// He is a face made of drones, from Callum's drawing, as many of them as there are stars, and he has settled over the middle of a galaxy and shut its light in behind him.
// The worlds of that galaxy are what he throws. You fly down one arm of it, a river of stars, under everything he has.
//   calm    a galaxy, and nobody in it. Then its middle goes dark
//   rise    what is in front of the light opens, pours out over the river, and closes up into his face
//   war     three times: his guns walk their fire up the river, his sword comes down, and he hauls whole worlds out of their places and rolls them at you
//   cut     he puts a world in your way and splits it with one blow. The split is the only way on
//   world   inside it is one machine, a city built on the inside of a shaft, and it moves to stop you. At the bottom is its core. Hold to dive, and go through it
//   burst   the world goes, and you are thrown clear of it. That was a part of him
//   dive    when he has no worlds left he comes himself, and you go in through his eye
//   eye     the storm he is on the inside, and the star he keeps in it. Twice through it
//   free    every drone lets go, and the galaxy has its light back
import { slide } from './sim.js';
import { pathX, rng } from './course.js';
import { S as FL, reset as flReset, on as flOn, floor, HALL, EDGE } from './mooring.js';
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ss = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }, ex = (dt, r) => 1 - Math.exp(-dt * r), mix = (a, b, t) => a + (b - a) * t, turn = (a) => a - Math.round(a / TAU) * TAU;
export const PARTS = 5, WORLDSN = 3; // what he has to lose: three worlds, and his star twice
export const DF = 7300, BIG = 1500; // how far off he stands, and how big the world he splits is
export const CORE = { r: 44, y: 42 }, NODE = { r: 20, h: 60 };
// the attacks. tell: from the first sign to when it can hurt you. A list has one number for each part of the war, the last for the inside of him
export const ATK = {
  salvo: { tell: 2.7, n: [9, 12, 15, 8], gap: 84, half: [60, 52, 46, 54], step: 40, high: 84 }, // rows of fire, with one way through that wanders
  sword: { tell: [2.0, 1.88, 1.8], n: [2, 4, 5], beat: [1.35, 1.1, 0.98], w: 32, burn: 1.0, high: 70 }, // a line across the river, and the blade on it
  boulder: { tell: 4.2, n: [3, 4, 6], beat: [1.9, 1.65, 1.5], half: [62, 56, 50], r: [150, 205], roll: 150, step: 66 }, // worlds
  row: { gap: [66, 58, 52, 54], sway: [55, 75, 88, 80], w: [0.55, 0.65, 0.72, 0.7], high: 100 }, // towers coming up out of the floor with a gap that will not hold still
  iris: { n: [3, 3, 4, 4], w: [0.62, 0.8, 0.8, 0.95], half: 0.135 }, // blades turning round the middle of the shaft, right down to the floor
};
const PLAN = [['salvo', 'sword', 'boulder'], ['sword', 'boulder', 'salvo', 'sword'], ['salvo', 'sword', 'boulder', 'sword', 'salvo']];
const CITY = [['row', 'iris', 'row'], ['iris', 'row', 'salvo', 'iris', 'row'], ['row', 'iris', 'row', 'salvo', 'iris', 'row'], ['iris', 'row', 'iris'], ['iris', 'salvo', 'row', 'iris', 'iris']];
export class Klin {
  constructor() { this.reset(); }
  reset() {
    this.st = 'off'; this.T = 0; this.t = 0; this.ext = 0; this.hold = false; this.done = false; this.rung = 0; this.chip = 0; this.hits = 0; this.over = false; this.its = null; this.po = null; this.flash = 0; this.pain = 0; this.quake = 0; this.next = 0; this.n = 0; this.said = {}; this.R = rng(47);
    this.shut = 0; this.end = 0; this.beat = 0; this.bph = 0; this.lub = 0; this.salvos = []; this.cuts = []; this.combo = null; this.rocks = []; this.obs = []; this.nodes = []; this.seq = null; this.last = 0;
    this.M = { on: false, x: 0, y: 0, s: 0, cut: 0, wx: 0, burst: -1, k: 0 }; this.F = { x: 0, y: 0, s: 0, vx: 0, vy: 0, vs: 0, on: false, lx: 0, ly: 0, eye: 0, shout: 0, come: 0, gath: 0 }; this.Q = { on: false, x: 0, y: 0, s: 0, hurt: 0, cd: 0 }; flReset();
  }
  get hp() { return Math.max(0, 1 - (this.rung + this.chip) / PARTS); }
  get k() { return Math.min(2, this.rung); }
  // three hits: back to the start of the part you were in, with the worlds you had broken
  back() { return this.st === 'off' || this.st === 'calm' || this.st === 'free' ? undefined : { st: this.rung >= WORLDSN ? 'eye' : 'war', rung: this.rung }; }
  resume(b) { if (b) this.back0 = b; }
  ev1(k, n, d = {}) { if (this.said[k]) return; this.said[k] = 1; this.ev(n, d); }
  clear() { this.salvos = []; this.cuts = []; this.combo = null; this.rocks = []; this.obs = []; this.nodes = []; this.seq = null; }
  go(st) { this.st = st; this.T = 0; this.n = 0; this.next = 0; this.ev('kl_act', { st }); if (this.hits > 0 && this.hits < 3 && (st === 'burst' || st === 'dive')) { this.hits--; this.ev('kl_heal', { n: this.hits }); } }
  // ---- once a step
  step(dt, w) {
    if (!w.live) { if (this.st !== 'off') this.reset(); return; } const p = w.p; this.ev = w.ev; this.chill = w.chill; this.t += dt; this.T += dt; this.s0 = w.s0; this.p = p;
    if (this.its !== w.items) { this.its = w.items; let m = Infinity; for (const o of w.items) if (o.t === 'portal' && o.s >= w.s0 && o.s < m) { m = o.s; this.po = this.po && w.items.includes(this.po) ? this.po : o; } }
    if (this.st === 'off') { flOn(); const b = this.back0; this.back0 = null; if (b) { this.rung = b.rung; this.start(b.st, p); } else this.go('calm'); p.y = Math.max(p.y, floor(p.x, p.s) + 30); }
    this.hold = !this.done; if (!p.dead && this.st !== 'dive') { const lo = this.st === 'free' ? 90 : FL.in ? 126 + 6 * this.k : this.st === 'calm' ? 88 : 100 + 5 * this.k; if (p.vs < lo) p.vs += (lo - p.vs) * dt * 0.9 + 10 * dt; } // the river runs toward him
    this['do_' + this.st](p, dt, p.s - w.s0);
    this.pulse(p, dt); this.big(p, dt); this.him(p, dt); this.shells(p, dt); this.swords(p, dt); this.roll(p, dt); this.city(p, dt); this.ground(p, dt);
    if (FL.in && !p.dead) { const o = Math.abs(p.x) - EDGE; if (o > 0) { p.x -= Math.sign(p.x) * o; if (p.vx * p.x > 0) p.vx *= -0.2; if (!(this.kn > this.t)) this.ev('kl_knock', {}); this.kn = this.t + 1; } } // the city stands there
    this.pain = Math.max(0, this.pain - dt * 0.6); this.flash = Math.max(0, this.flash - dt * 0.8); this.F.shout = Math.max(0, this.F.shout - dt);
    const po = this.po; if (po) { if (!this.done) po.s = Math.max(w.s0 + w.base, p.s + 7600); po.x = 0; po.y = floor(0, po.s); po.on = true; this.ext = po.s - (w.s0 + w.base); FL.lim = po.s + 260; }
  }
  // set down in the middle of it: after three hits, and for tests
  start(st, p) { const F = this.F; this.shut = 1; F.on = true; F.s = p.s + DF; F.y = 0; F.vs = p.vs; F.eye = F.come = F.gath = 1; if (st === 'world' || st === 'eye') this.inside(p, st === 'eye' ? 2 : 1); if (st === 'free') this.rung = PARTS; this.go(st); this.next = 2.4; }
  // ---- the parts
  do_calm(p, dt) { if (this.T > 8.5) this.go('rise'); }
  do_rise(p, dt) {
    const T = this.T, F = this.F; this.quake = ss(T / 1.5) * (1 - ss((T - 13) / 4)) * 0.8; if (T > 0.4) this.ev1('dark', 'kl_dark'); this.shut = ss((T - 0.4) / 4); if (!F.on && T > 2) { F.on = true; F.x = 0; F.y = 0; F.s = p.s + DF; F.vs = p.vs; F.vx = F.vy = 0; } if (T > 3.2) this.ev1('him', 'kl_him');
    F.come = ss((T - 2.6) / 3.6); F.gath = clamp((T - 5.2) / 6, 0, 1); F.eye = ss((T - 11.4) / 0.6); if (T > 11.4) this.ev1('eyes', 'kl_eyes'); if (T > 13) this.ev1('shout', 'kl_shout'); if (T > 13 && T < 13.1) F.shout = 2.2; if (T > 16) this.go('war'); }
  do_war(p, dt) { if (this.T < 1.6 || this.busy()) { this.free = this.T; return; } if (this.T < this.next || this.T - (this.free || 0) < 0.35) return; const L = PLAN[this.k]; if (this.n >= L.length) { this.go('cut'); return; } const a = L[this.n++]; this.next = this.T + (this.chill ? 1.6 : 0.5); if (a === 'salvo') this.salvo(p, this.k); else if (a === 'sword') this.draw(p); else this.haul(p); }
  busy() { return !!(this.salvos.length || this.combo || this.cuts.length || this.rocks.length); }
  // one world in the way, as wide as the sky, and one blow. Where the blow went in is lit all the way down
  do_cut(p, dt) {
    const T = this.T, M = this.M, V = clamp(p.vs, 80, 160), end = 9.4; if (!M.on) { Object.assign(M, { on: true, cut: 0, burst: -1, k: this.k, hit: 0, wx: clamp(-Math.sign(p.x || 1) * (70 + 70 * this.R()), -150, 150), x: 0 }); this.ev('kl_haul', { big: 1 }); }
    if (T > 2.6) this.ev1('rs' + this.rung, 'kl_raise', { tell: 1.6, big: 1 }); if (T > 4.2 && !M.hit) { M.hit = 1; this.quake = 1; this.flash = 0.5; this.ev('kl_cleave', { x: M.wx, s: p.s + 1500 }); this.ripple(M.wx, p.s + 1100, 14, 46, 420); } M.cut = ss((T - 4.2) / 1.6); this.quake = Math.max(0.12, this.quake - dt * 0.6);
    const left = Math.max(0, end - T) * V + 30, want = p.s + left + Math.sqrt(BIG * BIG - 160 * 160); M.s += (want - M.s) * (M.go ? ex(dt, 3) : 1); M.go = 1; M.x = M.wx; M.y = mix(2600, 160, ss(T / 2.6)); M.gap = 58 - 4 * this.k;
    if (T > end - 0.05) { const miss = Math.abs(p.x - M.wx) > M.gap; if (miss) this.slap(p, M.wx > p.x ? p.x - 1 : p.x + 1, p.s, 'cut'); this.ev('kl_in', { k: this.k }); M.on = false; M.go = 0; this.inside(p, 1); this.go('world'); } }
  inside(p, how) { this.clear(); FL.in = how; FL.ring = []; const c = how === 2 ? this.rung : this.k; p.x = clamp(p.x, -120, 120); p.y = floor(p.x, p.s) + 130; p.vy = -6; p.vx = 0; p.vs = Math.max(p.vs, 120); p.grounded = false; p.inv = Math.max(p.inv, 1.5); this.F.on = false; this.M.on = false; this.quake = 0.3; Object.assign(this.Q, { on: false, hurt: 0, cd: 0 }); this.chip = 0; this.seq = CITY[Math.min(4, c)].slice(); this.last = p.s + 150; }
  do_world(p, dt) { this.run(p, dt); }
  do_eye(p, dt) { this.run(p, dt); }
  // down the shaft: one thing after another, two of them always in sight, and then the core
  run(p, dt) {
    const T = this.T, Q = this.Q, k = this.st === 'eye' ? 3 : this.k, V = clamp(p.vs, 90, 190); this.quake = 0.10 + 0.05 * k; if (Q.cd > 0) Q.cd -= dt; if (T < 0.6) return;
    const left = this.obs.filter((o) => o.s > p.s).length + (this.salvos.length ? 2 : 0); if (this.seq.length && (this.seq[0] === 'salvo' ? !left : left < 2)) { const a = this.seq.shift(); if (a === 'salvo') this.salvo(p, 3); else { const s = Math.max(this.last + V * 2.9, p.s + V * 3.5); this.put(a, s, k, p); this.last = s; if (this.st === 'world' && this.nodes.filter((q) => q.k === this.rung).length < 3) { const q = s + V * 1.35, x = clamp((this.R() * 2 - 1) * 170, -170, 170); this.nodes.push({ x, s: q, y: floor(x, q), t: 0, k: this.rung }); } } }
    if (!this.seq.length && !Q.on && !this.obs.some((o) => o.s > p.s - 40) && !this.salvos.length && !(Q.cd > 0)) { Object.assign(Q, { on: true, s: p.s + V * 5.2, x: clamp((this.R() * 2 - 1) * 90, -90, 90), t: 0 }); this.ev('kl_near', Q); }
    if (Q.on) { Q.t += dt; Q.y = floor(Q.x, Q.s) + CORE.y; const dx = p.x - Q.x, ds = p.s - Q.s, l = Math.hypot(dx, ds), hold = !!p.fall && !p.ride;
      if (l < CORE.r + (hold ? 10 : 3) && p.y < Q.y + CORE.r + 14 && !p.dead) { if (hold) this.strike(Q, p); else { const n = 1 / (l || 1); slide(p, dx * n, 0.15, ds * n, CORE.r + 3 - l, dx >= 0 ? 1 : -1, 0.9); if (!(Q.kn > this.t)) this.ev('kl_knock', { x: p.x, y: p.y, s: p.s }); Q.kn = this.t + 1; } }
      else if (ds > CORE.r + 40) { Q.on = false; Q.cd = 0.4; this.seq = this.chill ? ['row'] : ['row', 'iris']; this.last = p.s; this.ev('kl_missq', {}); } } }
  put(t, s, k, p) { const o = { t, s, k, a: this.R() * TAU, t0: this.t, seen: 0 }; if (t === 'row') { const A = ATK.row; o.x = clamp((this.R() * 2 - 1) * 130, -130, 130); o.half = A.gap[k] * (this.chill ? 1.4 : 1); o.A = A.sway[k] * (this.chill ? 0.4 : 1); o.w = A.w[k]; } else { const A = ATK.iris; o.n = this.chill ? 2 : A.n[k]; o.w = A.w[k] * (this.R() < 0.5 ? -1 : 1) * (this.chill ? 0.6 : 1); } this.obs.push(o); this.ev('kl_row', { x: 0, s, tell: 3, iris: t === 'iris' }); }
  gapAt(o) { return o.x + o.A * Math.sin(o.w * this.t + o.a); }
  // how far a place in the shaft is from the nearest blade, in turns round the middle of it
  bladeAt(o, x, y) { const a = Math.atan2(x, HALL - y); let m = 9; for (let i = 0; i < o.n; i++) m = Math.min(m, Math.abs(turn(a - o.a - o.w * this.t - i * TAU / o.n))); return m; }
  city(p, dt) {
    if (!FL.in) return;
    for (const o of this.obs) { const ds = o.s - p.s; if (!o.seen && ds < 420) { o.seen = 1; this.ev('kl_stand', o); } if (o.ps > 0 && ds <= 0 && !p.dead) { let bad; if (o.t === 'row') { const g = this.gapAt(o); bad = Math.abs(p.x - g) > o.half + 1 && p.y - floor(p.x, p.s) < ATK.row.high; if (bad) this.slap(p, p.x < g ? p.x - 1 : p.x + 1, p.s, 'row'); } else { bad = this.bladeAt(o, p.x, p.y) < ATK.iris.half; if (bad) this.slap(p, p.x + 1, p.s, 'iris'); } o.out = this.t; if (!bad) this.ev('kl_through', { x: p.x, s: p.s }); } o.ps = ds; } this.obs = this.obs.filter((o) => o.s > p.s - 260);
    // the lamps that feed the core. Dive through one and he feels it
    for (const g of this.nodes) { g.t += dt; g.y = floor(g.x, g.s); if (g.hit) { g.ht += dt; continue; } const dx = p.x - g.x, ds = p.s - g.s; if (p.fall && Math.hypot(dx, ds) < NODE.r + 11 && p.y < g.y + NODE.h && !p.dead) { g.hit = 1; g.ht = 0; this.chip = Math.min(0.45, this.chip + 0.15); p.boost = Math.max(p.boost, 0.6); p.vs += 12; p.vy = Math.max(p.vy, 22); p.grounded = false; p.water = Math.min(1, p.water + 0.4); this.ev('kl_chip', { x: g.x, y: g.y, s: g.s }); } } this.nodes = this.nodes.filter((g) => g.s > p.s - 260 && !(g.hit && g.ht > 2)); }
  strike(Q, p) {
    this.rung++; this.chip = 0; const n = this.rung, last = n >= PARTS; p.boost = Math.max(p.boost, 1.2); p.water = 1; p.vs += 16; p.vy = Math.max(p.vy, 26); p.inv = Math.max(p.inv, 2); p.grounded = false; this.ripple(Q.x, Q.s, 9, 30, 420); this.pain = 1; this.lub = 1; this.ev('kl_strike', { x: Q.x, y: Q.y, s: Q.s, n, last }); this.F.shout = 1.8;
    if (last) { this.go('free'); return; } if (this.st === 'world') { this.wait = 0.85; this.go('burst'); return; } Object.assign(Q, { on: false, hurt: 1, cd: 1.2 }); this.seq = CITY[4].slice(); this.last = p.s + 200; if (this.hits > 0) { this.hits--; this.ev('kl_heal', { n: this.hits }); } }
  // out of it, with the whole of it coming apart round you
  do_burst(p, dt) {
    const T = this.T, M = this.M, F = this.F, W = this.wait; if (T < W) { this.quake = 1; p.inv = Math.max(p.inv, 1); return; }
    if (FL.in) { FL.in = 0; FL.ring = []; this.clear(); this.Q.on = false; p.y = floor(p.x, p.s) + 560; p.vy = 16; p.vx = 0; p.vs = Math.max(p.vs, 130); p.grounded = false; p.inv = 5; Object.assign(M, { on: true, burst: 0, cut: 1, x: 0, y: 420, s: p.s + 950, k: Math.max(0, this.rung - 1), go: 0 }); F.on = true; F.x = 0; F.y = 0; F.s = p.s + DF; F.vs = p.vs; F.vx = F.vy = 0; F.eye = F.come = F.gath = 1; F.shout = 2.4; this.pain = 1.2; this.flash = 0.8; this.quake = 0.6; this.ev('kl_burst', { n: this.rung }); }
    M.burst = T - W; M.s += p.vs * 0.82 * dt; this.quake *= Math.exp(-dt); if (T > W + 5.4) { M.on = false; M.burst = -1; this.go(this.rung >= WORLDSN ? 'dive' : 'war'); } }
  // he comes down over the river, closer than anything that size should be, and you go up into his eye
  do_dive(p, dt) { const T = this.T, F = this.F; if (T < 3.4) { this.quake = 0.5 * ss(T / 3); if (T > 0.8) this.ev1('come', 'kl_shout'); F.eye = 1 + 0.6 * ss(T / 3); return; } p.inv = Math.max(p.inv, 1); this.ev1('up', 'kl_fall'); const k = ss((T - 3.4) / 2); p.vy += (mix(p.vy, 40 + 120 * ss((T - 4) / 3), k) - p.vy) * ex(dt, 3) + 19 * k * dt; p.vs += (190 - p.vs) * ex(dt, 0.6) * k; p.vx += (clamp(-p.x, -60, 60) - p.vx) * ex(dt, 1) * k; if (T > 3.8) { p.grounded = false; p.air = Math.max(p.air, 0.4); } this.quake = 0.5; if (T > 8.6) { this.ev('kl_in', { k: 3 }); this.inside(p, 2); this.go('eye'); } }
  do_free(p, dt) {
    const T = this.T, F = this.F; if (!this.said.free) { this.said.free = 1; this.clear(); FL.in = 0; FL.ring = []; this.Q.on = false; this.M.on = false; p.y = floor(p.x, p.s) + 640; p.vy = 26; p.vx = 0; p.vs = Math.max(p.vs, 120); p.grounded = false; p.inv = 9; F.on = true; F.come = F.gath = F.eye = 1; F.x = F.y = 0; F.s = p.s + DF; F.vs = p.vs; F.vx = F.vy = 0; this.shut = 1; this.quake = 0; this.ev('kl_free', {}); }
    if (T > 1.2) this.ev1('draw', 'kl_draw'); if (T > 1.4 && T < 1.5) F.shout = 3; const k = ss((T - 2.2) / 5); this.end = k; F.eye = 1 - ss((T - 2) / 1.4); if (T > 3.4) { this.ev1('shut', 'kl_shut'); } this.shut = 1 - ss((T - 3) / 2.6);
    if (p.y - floor(p.x, p.s) > 60 && T < 12) p.vy += 13 * dt; if (T > 9 && !this.done) { this.done = true; this.po.s = p.s + 3200; } }
  // ---- the core's beat, and the wave each fifth one sends down the river
  pulse(p, dt) { const rate = FL.in ? 1.0 + 0.12 * this.rung : 0.5; if (this.st !== 'calm') { const was = this.bph; this.bph += rate * dt; if (Math.floor(this.bph) > Math.floor(was)) { this.beat = 1; this.ev('kl_beat', { k: FL.in ? 1 : 0.4 }); } } this.beat *= Math.exp(-dt * 5); this.lub = Math.max(0, this.lub - dt * 0.8); }
  // something heavy, on a long spring: it goes along with you, and gets to where it should be in its own time
  glide(o, tx, ty, ts, r, p, dt) { const a = r * r; o.vx += ((tx - o.x) * a - o.vx * 2 * r) * dt; o.vy += ((ty - o.y) * a - o.vy * 2 * r) * dt; o.vs += ((ts - o.s) * a + (p.vs - o.vs) * 2 * r) * dt; if (Math.abs(ts - o.s) > 9000) { o.s = ts; o.vs = p.vs; } o.x += o.vx * dt; o.y += o.vy * dt; o.s += o.vs * dt; }
  big() { /* where the world he splits is, is worked out in do_cut and do_burst */ }
  him(p, dt) { const F = this.F; if (!F.on) return; const T = this.T, t = this.t, dv = this.st === 'dive' ? ss((T - 0.4) / 8) : 0, c = this.cuts[0]; this.glide(F, mix(pathX(p.s) * 0.2 + 160 * Math.sin(t * 0.13) + (c ? c.x * 0.5 : 0), p.x, dv), 30 * Math.sin(t * 0.5) - 140 * this.pain - 1500 * dv * dv, p.s + mix(DF, 900, dv * dv) + this.pain * 260, this.st === 'dive' ? 2.4 : 0.9, p, dt);
    const D = Math.max(400, F.s - p.s), e = ex(dt, 2.4); F.lx += (clamp((p.x - F.x) / D * 2.2, -0.6, 0.6) - F.lx) * e; F.ly += (clamp((p.y - (F.y + 3000)) / D, -0.8, 0.4) - F.ly) * e; }
  ripple(x, s, a, w, v) { FL.ring.unshift({ x, s, r: 8, a, w, v }); FL.ring.length = Math.min(4, FL.ring.length); }
  // ---- the guns. A way through that wanders, and everything beside it burns: a row at a time, just ahead of you, for as long as he likes
  way(n, step, lim, c) { const L = [c]; let d = this.R() < 0.5 ? -1 : 1; for (let i = 1; i < n; i++) { if (this.R() < 0.34) d = -d; let x = L[i - 1] + d * step * (0.55 + 0.45 * this.R()); if (Math.abs(x) > lim) { d = -d; x = L[i - 1] + d * step * 0.8; } L.push(x); } return L; }
  salvo(p, k) { const A = ATK.salvo, V = clamp(p.vs, 80, 170), g = A.gap * V / 105, n = this.chill ? 6 : A.n[k], c = this.way(n, A.step * (this.chill ? 0.5 : 1), FL.in ? 150 : 220, clamp(p.x + p.vx * 0.5, -200, 200)), o = { t: 0, tell: A.tell, s: p.s + V * A.tell, gap: g, half: A.half[k] * (this.chill ? 1.3 : 1), V, c, i: 0, k, rows: c.map((x, i) => ({ x, s: p.s + V * A.tell + i * g, hit: 0, q: this.R() })) }; this.salvos.push(o); this.ev('kl_salvo', { x: 0, s: o.s, tell: A.tell, n }); }
  shells(p, dt) {
    for (const o of this.salvos) { o.t += dt; const V = clamp(p.vs, 80, 170); for (const r of o.rows) { const ds = r.s - p.s; r.left = ds / V - 0.42; if (r.left <= 0 && !r.hit) { r.hit = 1e-3; this.ev('kl_shell', { x: r.x, s: r.s, half: o.half }); } if (r.hit) r.hit += dt; if (r.ps > 0 && ds <= 0 && !p.dead) { const d = Math.abs(p.x - r.x); if (d > o.half + 2 && p.y - floor(p.x, p.s) < ATK.salvo.high) this.slap(p, r.x > p.x ? p.x - 1 : p.x + 1, p.s, 'salvo'); } r.ps = ds; } }
    this.salvos = this.salvos.filter((o) => o.rows[o.rows.length - 1].s > p.s - 60); }
  // ---- the sword: a line lit on the river, and then the blade on it. He does not strike once
  draw(p) { const A = ATK.sword, k = this.k; this.combo = { n: this.chill ? 1 : A.n[k], i: 0, t: 0, sd: this.R() < 0.5 ? 1 : -1, k }; this.ev('kl_raise', { tell: A.tell[k] }); }
  swords(p, dt) {
    const A = ATK.sword, C = this.combo; if (C) { C.t += dt; if (C.i < C.n && C.t >= C.i * A.beat[C.k]) { const tell = A.tell[C.k] * (this.chill ? 1.4 : 1), V = clamp(p.vs, 80, 170), i = C.i++, down = i % 3 === 0, a = down ? 0.10 * C.sd : (i % 2 ? 1 : -1) * C.sd * (0.80 + 0.12 * this.R()), x = clamp(p.x + p.vx * 0.4, -230, 230), s = p.s + V * tell; this.cuts.push({ x, s, a, t: 0, tell, w: A.w, L: down ? 900 : 640, sd: C.sd * (i % 2 ? -1 : 1), id: this.cid = (this.cid || 0) + 1, down }); this.ev('kl_line', { x, s, tell }); } if (C.i >= C.n && !this.cuts.length) this.combo = null; }
    for (const c of this.cuts) { const was = c.t; c.t += dt; const h = p.y - floor(p.x, p.s), d = this.off(c, p.x, p.s); if (was < c.tell && c.t >= c.tell) { this.ev('kl_slam', { x: c.x, s: c.s, a: c.a, L: c.L, w: c.w }); this.ripple(c.x, c.s, 9, 34, 300); if (Math.abs(d) < c.w + 2 && h < A.high * 2) this.slap(p, p.x - Math.sign(d || 1), p.s, 'sword'); } else if (c.t > c.tell && c.t < c.tell + A.burn && c.down && h < A.high && Math.abs(d) < 9) this.slap(p, p.x - Math.sign(d || 1), p.s, 'burn'); }
    this.cuts = this.cuts.filter((c) => c.t < c.tell + A.burn + 0.4); }
  // how far a place is from the line of a cut, and on which side. Past its ends it is a long way off
  off(c, x, s) { const dx = x - c.x, ds = s - c.s, al = dx * Math.sin(c.a) + ds * Math.cos(c.a); if (Math.abs(al) > c.L) return 1e4; return dx * Math.cos(c.a) - ds * Math.sin(c.a); }
  // ---- the worlds. His drones have hold of them. They come over in a long arc, land on the river, and roll
  haul(p) { const A = ATK.boulder, k = this.k, n = this.chill ? 2 : A.n[k], V = clamp(p.vs, 85, 160), h = A.half[k] * (this.chill ? 1.4 : 1), c = this.way(n, A.step, 150, clamp(p.x, -140, 140)); c.forEach((x, i) => { const tm = A.tell + i * A.beat[k], put = (sd, r) => { this.rocks.push({ x: x + sd * (h + r), c: x, r, tm, sm: p.s + V * tm, t: 0, u: this.t, kind: Math.floor(this.R() * 97), seed: this.R(), hx: (this.R() * 2 - 1) * 2600, hy: 2600 + 1500 * this.R(), id: this.rid = (this.rid || 0) + 1 }); }; const sd = x > 20 ? -1 : x < -20 ? 1 : this.R() < 0.5 ? 1 : -1, r = mix(A.r[0], A.r[1], this.R()); put(sd, r); if (k > 0 && i % 2 || k > 1) put(-sd, r * (0.6 + 0.3 * this.R())); }); this.ev('kl_haul', { tell: A.tell }); }
  roll(p, dt) {
    const A = ATK.boulder; for (const o of this.rocks) { o.t += dt; const u = clamp(o.t / (o.tm * 0.62), 0, 1), e = u * u, s1 = o.sm + (o.tm - o.t) * A.roll; o.s = mix(p.s + 5200, s1, ss(u)); const g = floor(clamp(o.x, -420, 420), o.s) + o.r * 0.30; o.y = mix(o.hy, g, e); o.X = mix(o.hx, o.x, ss(u)); o.k = u; if (u >= 1 && !o.land) { o.land = 1; this.ev('kl_land', { x: o.x, s: o.s, r: o.r }); this.ripple(o.x, o.s, 8, 40, 260); }
      const dx = p.x - o.X, dy = p.y - o.y, ds = p.s - o.s, d = Math.hypot(dx, dy, ds); if (u < 0.9 || p.dead) { o.pd = ds; continue; } if (d < o.r * 3 && d > o.r) p.vx -= dx / d * 15 * (1 - (d - o.r) / (2 * o.r)) * dt; // it is a world, and it pulls
      if (d < o.r + 2) { this.slap(p, o.X, p.s, 'world'); const n = 1 / (d || 1); slide(p, dx * n, Math.max(0.05, dy * n), ds * n, o.r + 2 - d, dx >= 0 ? 1 : -1, 0.95); } else if (o.pd < 0 && ds >= 0) { const near = Math.abs(dx) - o.r; if (near < 60) { p.boost = Math.max(p.boost, 0.7); p.water = Math.min(1, p.water + 0.3); this.ev('kl_graze', { x: o.X, y: o.y, s: o.s }); } else this.ev('kl_pass', { x: o.X, s: o.s }); } o.pd = ds; }
    this.rocks = this.rocks.filter((o) => !(o.k >= 1 && o.s < p.s - 420)); }
  slap(p, x, s, why) { if (p.inv > 0 || this.over || p.dead) return; this.hits++; if (this.chill) this.hits = Math.min(this.hits, 2); p.inv = 2.2; p.vs *= 0.72; p.vx = (p.x >= x ? 1 : -1) * 34; p.vy = Math.max(p.vy, 24); p.grounded = false; p.boost = 0; p.water = Math.max(p.water, 0.4); this.over = this.hits >= 3; this.ev('slap', { n: Math.min(3, this.hits), over: this.over, x, s, by: why }); }
  ground(p, dt) { const q = this.quake * 1.3 * Math.sin(this.t * 31) * Math.sin(this.t * 7.3); FL.qv = dt > 0 ? clamp((q - FL.q) / dt, -8, 8) * 0.4 : 0; FL.q = q; for (const r of FL.ring) { r.r += r.v * dt; r.a *= Math.exp(-dt * 0.9); } FL.ring = FL.ring.filter((r) => Math.abs(r.a) > 0.2 && r.r < 2600); }
}
