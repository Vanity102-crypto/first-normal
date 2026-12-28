// The Peng, the bird the size of a mountain range, as plain numbers: where every part of it is, what it is doing, and what it does to you. The picture is pengview.js.
// It is the oldest story in the Zhuangzi: a bird whose back is no one knows how many thousand miles across, that waits for the great wind and then beats its way up
// until its wings hang over the sky like clouds. What is ours is why it is still down here. Winter got to it first, and pinned it to the mountains with seven spikes of ice.
// It is not your enemy. It is in pain and half asleep, and you are something crawling on its back. Break the ice and it can fly.
//   calm    a snowy ridge with one spike of ice in it. Hold to dive, and go through it
//   wake    the ridge gets up. The mountains drop away, both sides of the valley turn out to be wings, and a head comes round to see what bit it
//   climb   up out of the valley. Feathers stand up in rows, a wing rakes the ridge, two more spikes
//   storm   into the cloud. It leans over, ice comes off its wings, three more
//   beak    out on top. It goes for you with its beak until it gets stuck, and then its beak is a road: up it, and through the ice on its brow
//   free    it flies
import { height } from './terrain.js';
import { slide, R0 } from './sim.js';
import { pathX, rng } from './course.js';
import { TIP, BROW } from './penghead.js';
import { S as FL, reset as flReset, on as flOn, floor, TR, BL } from './roost.js';
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ss = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }, ex = (dt, r) => 1 - Math.exp(-dt * r), mix = (a, b, t) => a + (b - a) * t;
export const HS = 26, NP = 64, NECK = 14.5 * HS; // metres to one unit of its head (penghead.js), so about 2.5 km from the back of its skull to its beak
export const NEED = [1, 3, 6]; // how many spikes end each part
export const PIN = { r: 25, h: 96 }; // a spike of ice
// the attacks. tell: from the first sign to when it can hurt you
export const ATK = { quill: { tell: 2.7, gap: 62, high: 64 }, sweep: { tell: 2.2, run: 1.45, high: 30, far: 1700 }, ice: { tell: 2.9, r: 38, cold: 1.1 }, peck: { tell: 2.5, r: 84 } };
export class Peng {
  constructor() { this.see = false; this.tipAt = TIP; this.browAt = BROW; this.tops = null; this.reset(); }
  reset() {
    this.st = 'off'; this.T = 0; this.t = 0; this.ext = 0; this.hold = false; this.done = false; this.rung = 0; this.hits = 0; this.over = false; this.its = null; this.po = null; this.lift = 0; this.storm = 0; this.dawn = 0; this.flash = 0; this.pain = 0; this.quake = 0; this.next = 0; this.n = 0; this.gT = 0; this.said = {}; this.R = rng(91); this.pins = []; this.rows = []; this.sweep = null; this.shards = []; this.peck = null; this.stuck = null; this.pecks = 0; this.heard = 0; this.lean = 0; this.leanT = 0; this.crown = 1;
    this.H = { x: 0, y: -2600, s: 0, vx: 0, vy: 0, vs: 0, fx: 0, fy: 0, fs: -1, jaw: 0.02, jawT: 0.02, on: false, lid: 1, bx: 0, bs: 0 }; this.W = { fold: 1, ph: 0, rate: 0, amp: 0, base: 0.5, beat: 0, a: [0, 0], over: [0, 0] }; this.th = { x: 0, s: 0, r: 1e6, from: 0, to: 0 }; this.end = 0; flReset();
  }
  // three hits: back to the start of the part you were in, with the ice you had broken
  back() { return this.st === 'off' || this.st === 'calm' || this.st === 'free' ? undefined : { st: this.rung >= NEED[2] ? 'beak' : this.rung >= NEED[1] ? 'storm' : 'climb', rung: this.rung }; }
  resume(b) { if (b) this.back0 = b; }
  say(k, t, n) { if (this.said[k]) return; this.said[k] = 1; this.ev('pg_say', { t, n }); }
  ev1(k, n, d = {}) { if (this.said[k]) return; this.said[k] = 1; this.ev(n, d); }
  go(st) { this.st = st; this.T = 0; this.n = 0; this.next = 0; this.gT = 0; this.ev('pg_act', { st }); if (this.hits > 0 && this.hits < 3 && (st === 'storm' || st === 'beak')) { this.hits--; this.ev('pg_heal', { n: this.hits }); } }
  // ---- once a step
  step(dt, w) {
    if (!w.live) { if (this.st !== 'off') this.reset(); return; } const p = w.p, H = this.H; this.ev = w.ev; this.chill = w.chill; this.t += dt; this.T += dt; this.s0 = w.s0; this.p = p;
    if (this.its !== w.items) { this.its = w.items; let m = Infinity; for (const o of w.items) if (o.t === 'portal' && o.s >= w.s0 && o.s < m) { m = o.s; this.po = this.po && w.items.includes(this.po) ? this.po : o; } }
    if (this.st === 'off') { flOn(); const b = this.back0; this.back0 = null; if (b) { this.rung = b.rung; this.start(b.st, p); } else { this.go('calm'); } p.y = Math.max(p.y, floor(p.x, p.s) + 30); }
    this.hold = !this.done; if (!p.dead && p.vs < 82 && !this.stuck) p.vs += (82 - p.vs) * dt * 0.9 + 10 * dt; // the wind is at your back all the way up it
    this['do_' + this.st](p, dt, p.s - w.s0);
    this.wings(p, dt); this.ground(p, dt); this.ice(p, dt); this.attacks(p, dt); this.body(p, dt);
    this.pain = Math.max(0, this.pain - dt * 0.8); this.flash = Math.max(0, this.flash - dt * 0.6); this.th.r += dt * 620;
    const po = this.po; if (po) { if (!this.done) po.s = Math.max(w.s0 + w.base, p.s + 7000); po.x = 0; po.y = floor(0, po.s); po.on = true; this.ext = po.s - (w.s0 + w.base); FL.lim = po.s + 260; }
  }
  start(st, p) { this.lift = 1; this.W.fold = 0; this.W.amp = 1; this.th.from = this.th.to = this.rung / 7; this.H.on = true; this.H.lid = 0; this.H.y = 500; if (st === 'storm') this.storm = 1; this.go(st); this.gT = 1.2; }
  // ---- the parts
  do_calm(p, dt, d) { if (!this.pins.length && this.rung === 0 && d > 180) this.pin(this.said.first ? 900 : 820, p, 10); if (this.pins.length) this.said.first = 1; if (d > 420) this.say('ice', 'Hold to dive, and go through the ice', 4); this.quake = Math.max(0, 0.12 * Math.sin(this.t * 0.7) - 0.05); if (this.rung >= NEED[0] && !(this.heard > 0)) this.go('wake'); }
  do_wake(p, dt) {
    const T = this.T, H = this.H, W = this.W; this.quake = ss(T / 1.5) * (1 - ss((T - 15) / 5)); this.lift = ss((T - 2.5) / 11); W.fold = 1 - ss((T - 4) / 7); W.amp = ss((T - 11) / 3); W.base = mix(0.95, 0.5, ss((T - 13) / 5)); if (T > 0.6) this.ev1('quake', 'pg_quake'); if (T > 4) this.ev1('unfold', 'pg_unfold'); if (T > 6.5) this.say('alive', 'This is not a mountain', 3.4);
    H.on = T > 9; if (H.on) { const u = ss((T - 9) / 8); H.lid = 1 - ss((T - 16.2) / 0.8); this.pose(p, dt, { x: 380, y: mix(-2400, 1950, u), D: mix(4600, 3300, u), slow: 1.1, sway: 60 }); H.jawT = 0.95 * ss((T - 18) / 0.6) * (1 - ss((T - 21) / 0.9)); if (T > 9.6) this.ev1('rise', 'pg_rise'); if (T > 18) this.ev1('cry', 'pg_cry'); } else { H.x = 380; H.s = p.s + 5200; H.y = -2400; }
    if (T > 23) this.go('climb'); }
  do_climb(p, dt) { this.stand(p, dt, 1850, 3200); if (this.T > 1.5) this.say('pins', 'Winter has it pinned. Break the ice', 3.6); if (this.rung >= NEED[1] && !(this.heard > 0) && !this.busy()) { this.go('storm'); return; } if (this.T > 3) this.fight(p, ['quill', 'sweep', 'quill', 'ice'], 1.3); }
  do_storm(p, dt) { this.storm += (1 - this.storm) * ex(dt, 0.45); this.stand(p, dt, 1650, 2900); if (this.T > 1) this.say('hangon', 'Hang on', 2); if (this.T > this.leanAt && !this.busy() || this.leanAt == null) { this.leanAt = this.T + 11; if (this.T > 3) { this.leanT = 6; this.leanD = this.R() < 0.5 ? 1 : -1; this.ev('pg_lean', { d: this.leanD }); } } if (this.rung >= NEED[2] && !(this.heard > 0) && !this.busy()) { this.go('beak'); return; } if (this.T > 2.2) this.fight(p, ['ice', 'sweep', 'quill', 'ice', 'quill'], 0.9, 5); }
  do_beak(p, dt) {
    const T = this.T; this.storm += (0 - this.storm) * ex(dt, 0.6); this.dawn += (0.45 - this.dawn) * ex(dt, 0.4); if (T > 1.5) this.say('crown', 'The last of it is on its brow', 3.6);
    if (this.stuck) this.road(p, dt); else if (this.peck) this.lunge(p, dt); else { this.stand(p, dt, 1550, 2700); if (T > 4 && T > this.next && !this.busy()) this.strike(p); } }
  do_free(p, dt) {
    const T = this.T, H = this.H, W = this.W; if (!this.said.free) { this.said.free = 1; this.stuck = null; this.peck = null; this.rows = []; this.shards = []; this.sweep = null; this.pins = []; FL.bk = null; FL.hump.h = 0; FL.ring = []; p.y = floor(p.x, p.s) + 640; p.vy = 34; p.vx = 0; p.vs = Math.max(p.vs, 112); p.grounded = false; p.inv = 5; this.crown = 0; this.pain = 0; H.jawT = 0.9; this.ev('pg_free', {}); }
    this.dawn += (1 - this.dawn) * ex(dt, 0.55); this.storm = 0; W.base = 0.16; W.amp = 1; this.leanT = 0; H.jawT = 0.8 * (1 - ss((T - 3.5) / 1)); this.pose(p, dt, { x: 0, y: mix(1100, 900, ss(T / 8)), D: 3900 + 500 * ss(T / 6), slow: 0.9, sway: 40, away: ss((T - 3) / 4) }); if (p.y - floor(p.x, p.s) > 60 && T < 12) p.vy += 15 * dt; // it has you on its wind: you come down slowly
    if (T > 1.6) this.say('fly', 'It has waited a long time for this wind', 4); if (T > 5 && !this.done) { this.done = true; this.po.s = p.s + 3200; } }
  // ---- how it holds its head while it is not using it
  stand(p, dt, y, D) { const H = this.H; H.on = true; H.lid *= Math.exp(-dt * 3); H.jawT = this.cry > 0 ? 0.85 : 0.05; if (this.cry > 0) this.cry -= dt; this.pose(p, dt, { x: 420 * Math.sin(this.t * 0.16), y, D, sway: 160 }); }
  // where the head wants to be: x off your way, y up, D ahead of you. away: it stops looking at you and looks where it is going
  pose(p, dt, o) {
    const H = this.H, r = o.slow ?? 1.5, t = this.t, tx = pathX(p.s) * 0.5 + o.x + Math.sin(t * 0.31) * (o.sway ?? 120), ty = o.y + Math.sin(t * 0.47) * 50 + this.pain * 240 + 60 * Math.sin(this.W.ph), ts = p.s + o.D + Math.sin(t * 0.23) * 80 + this.pain * 420, a = r * r; H.vx += ((tx - H.x) * a - H.vx * 2 * r) * dt; H.vy += ((ty - H.y) * a - H.vy * 2 * r) * dt; H.vs += ((ts - H.s) * a + (p.vs - H.vs) * 2 * r) * dt; if (Math.abs(H.s - ts) > 7000) { H.s = ts; H.vs = p.vs; H.x = tx; } H.x += H.vx * dt; H.y += H.vy * dt; H.s += H.vs * dt;
    let ax = p.x - H.x, ay = p.y + (o.aim ?? 0) - H.y, as = p.s + 160 - H.s, l = Math.hypot(ax, ay, as) || 1; const k = o.away || 0; ax = mix(ax / l, 0.05, k); ay = mix(ay / l, 0.06, k); as = mix(as / l, 1, k); if (k > 0.2 && k < 0.8) ax += 0.5; const q = ex(dt, o.turn ?? 1.7); H.fx += (ax - H.fx) * q; H.fy += (ay - H.fy) * q; H.fs += (as - H.fs) * q; l = Math.hypot(H.fx, H.fy, H.fs) || 1; H.fx /= l; H.fy /= l; H.fs /= l; }
  frame() { const H = this.H, l = Math.hypot(H.fx, H.fy, H.fs) || 1, f = [H.fx / l, H.fy / l, H.fs / l]; let x = [-f[2], 0, f[0]]; const q = Math.hypot(...x) || 1; x = x.map((v) => v / q); const u = [x[1] * f[2] - x[2] * f[1], x[2] * f[0] - x[0] * f[2], x[0] * f[1] - x[1] * f[0]], sg = u[1] < 0 ? -1 : 1; return [x.map((v) => v * sg), u.map((v) => v * sg), f]; } // across, up, forward
  from(a, b, c) { const H = this.H, F = this.frame(); return [0, 1, 2].map((i) => [H.x, H.y, H.s][i] + (F[0][i] * a + F[1][i] * b + F[2][i] * c) * HS); }
  // ---- the ice
  pin(at, p, off) { const s = p.s + at, x = clamp(pathX(s) + (this.R() * 2 - 1) * off, -190, 190), g = { x, s, y: floor(x, s), t: 0, k: 0, a: this.R() * TAU, id: this.gid = (this.gid || 0) + 1 }; this.pins.push(g); this.ev('pg_pin', g); return g; }
  ice(p, dt) {
    for (const g of this.pins) { g.t += dt; g.k += (1 - g.k) * ex(dt, 1.6); g.y = floor(g.x, g.s); if (g.hit) { g.ht += dt; continue; } const dx = p.x - g.x, ds = p.s - g.s, l = Math.hypot(dx, ds), hold = !!p.fall && !p.ride; if (l < PIN.r + (hold ? 9 : 3) && p.y < g.y + PIN.h + 4 && !p.dead) { if (hold) this.smash(g, p); else { const k = 1 / (l || 1); slide(p, dx * k, 0.12, ds * k, PIN.r + 3 - l, dx >= 0 ? 1 : -1, 0.9); if (!(g.cd > this.t)) { this.ev('pg_knock', { x: p.x, y: p.y, s: p.s }); this.ev('pg_say', { t: 'Hold to go through it', n: 2.2 }); } g.cd = this.t + 1; } } else if (ds > PIN.r + 30 && !g.gone) { g.gone = 1; this.gT = this.T + 1; this.ev('pg_miss', g); } }
    this.pins = this.pins.filter((g) => g.s > p.s - 260 && !(g.hit && g.ht > 3)); if (this.heard > 0 && (this.heard -= dt) <= 0) this.flinch(p); }
  smash(g, p) { g.hit = 1; g.ht = 0; this.rung++; const n = this.rung; p.boost = Math.max(p.boost, 1.2); p.water = 1; p.vs += 18; p.vy = Math.max(p.vy, 30); p.inv = Math.max(p.inv, 1.4); p.grounded = false; this.ripple(g.x, g.s, 9, 30, 520); this.thaw(g.x, g.s, n / 7); this.ev('pg_smash', { x: g.x, y: g.y, s: g.s, n }); this.gT = this.T + 2.6; this.heard = 0.7; }
  thaw(x, s, to) { this.th = { x, s, r: 0, from: this.th.to, to }; }
  ripple(x, s, a, w, v) { FL.ring.unshift({ x, s, r: 8, a, w, v }); FL.ring.length = Math.min(4, FL.ring.length); }
  flinch(p) { this.pain = 1; this.cry = 1.6; this.H.jv = 3; if (this.st === 'calm') return; if (this.sweep && !this.sweep.fire) this.sweep = null; this.ev('pg_flinch', { n: this.rung, x: this.H.x, y: this.H.y, s: this.H.s }); this.say('looser', 'It can feel that', 2.2); }
  // ---- what it throws at you
  fight(p, pat, gap, many = 4) {
    if (!this.pins.some((g) => !g.hit && !g.gone) && this.T > this.gT) this.pin(980 + this.R() * 140, p, 60); if (this.T < this.next || this.busy()) return; const k = pat[this.n % pat.length];
    // nothing that would still be going on when you get to the ice: first you dodge, then you break it
    let m = 1e9; for (const g of this.pins) if (!g.hit && g.s > p.s) m = Math.min(m, (g.s - p.s) / Math.max(64, p.vs)); if (m < ({ quill: 3.6, sweep: 4.2, ice: 5.0 })[k] + 1.5) return; this.n++; this.next = this.T + gap * (this.chill ? 1.8 : 1); if (k === 'quill') this.quill(p); else if (k === 'sweep') this.rake(p); else this.volley(p, many); }
  busy() { return !!(this.rows.length || this.sweep || this.peck || this.shards.some((q) => q.t < q.T + 0.5)); }
  quill(p) { const A = ATK.quill, tell = A.tell * (this.chill ? 1.3 : 1), s = p.s + clamp(p.vs, 60, 130) * tell + 90, c = clamp(p.x + p.vx * 0.4, -170, 170), d = 58 + this.R() * 52, sd = c > 60 ? -1 : c < -60 ? 1 : this.R() < 0.5 ? 1 : -1, r = { s, gx: clamp(c + sd * d, -230, 230), t: 0, tell, q: this.R(), ps: 1 }; this.rows.push(r); this.ev('pg_quill', { x: r.gx, s, tell }); this.say('quill', 'Find the gap', 2.4); }
  rake(p) { const A = ATK.sweep; this.sweep = { t: 0, tell: A.tell * (this.chill ? 1.3 : 1), sd: this.R() < 0.5 ? 1 : -1, s: p.s + A.far }; this.ev('pg_raise', { x: this.sweep.sd * 900, s: p.s + 900 }); this.say('sweep', 'Get down', 2.4); }
  volley(p, n) { const A = ATK.ice, T = A.tell * (this.chill ? 1.3 : 1), gapAt = Math.floor(this.R() * n), sd = this.R() < 0.5 ? 1 : -1, V = clamp(p.vs, 56, 118), wd = 96, open = 1 + gapAt % (n - 1), mid = clamp(p.x + p.vx * 0.5, -240, 240); this.ev('pg_shed', { x: sd * 900, s: p.s + 1100, d: sd });
    for (let i = 0; i < n; i++) { const dl = i * 0.22, s = p.s + V * (T + dl) + 130 + (this.R() - 0.5) * 40, x = mid + (i - (n - 1) / 2) * wd + (i >= open ? 34 : -34) + (this.R() - 0.5) * 14; this.shards.push({ x, s, t: -dl, T, r: A.r * (0.82 + this.R() * 0.36), hit: 0, land: 0, q: this.R(), hx: sd * (900 + this.R() * 700), hy: 900 + this.R() * 500, hs: s + 500 + this.R() * 700 }); } this.say('shed', 'Stay out of the rings', 2.6); }
  slap(p, x, s, why) { if (p.inv > 0 || this.over || p.dead) return; this.hits++; if (this.chill) this.hits = Math.min(this.hits, 2); p.inv = 2.4; p.vs *= 0.62; p.vx = (p.x >= x ? 1 : -1) * 38; p.vy = Math.max(p.vy, 26); p.grounded = false; p.boost = 0; p.water = Math.max(p.water, 0.4); this.over = this.hits >= 3; this.ev('slap', { n: Math.min(3, this.hits), over: this.over, x, s, by: why }); }
  attacks(p, dt) {
    for (const r of this.rows) { r.t += dt; const u = r.t / r.tell; r.k = u < 0.55 ? 0.10 + 0.10 * ss(u / 0.55) + 0.03 * Math.sin(r.t * 40) * u : 0.2 + 0.8 * ss((u - 0.55) / 0.35); if (r.t > r.tell * 0.86 && !r.up) { r.up = 1; this.ev('pg_stand', r); } const ds = r.s - p.s; if (r.ps > 0 && ds <= 0) { const h = p.y - floor(p.x, p.s), d = Math.abs(p.x - r.gx); if (r.k > 0.5 && d > ATK.quill.gap + 1 && h < ATK.quill.high) this.slap(p, r.gx > p.x ? p.x + 1 : p.x - 1, p.s, 'quill'); else this.ev('pg_through', { x: p.x, s: p.s }); r.out = r.t; } r.ps = ds; if (r.out) r.k *= Math.exp(-(r.t - r.out) * 0.6); }
    this.rows = this.rows.filter((r) => r.s > p.s - 240);
    const b = this.sweep; if (b) { const A = ATK.sweep; b.t += dt; const u = (b.t - b.tell) / A.run; if (u < 0) b.s = p.s + A.far; else { if (!b.fire) { b.fire = 1; b.s0 = p.s + A.far; b.v = (A.far + 420) / A.run; this.ev('pg_sweep', { x: 0, s: p.s + 600, d: b.sd }); } const was = b.s - p.s; b.s = b.s0 - b.v * (b.t - b.tell); const now = b.s - p.s; if (was > 0 && now <= 0) { const h = p.y - floor(p.x, p.s); if (h > A.high && h < 520) this.slap(p, p.x + b.sd, p.s, 'wing'); else this.ev('pg_under', {}); } if (u > 1.25) this.sweep = null; } }
    for (const q of this.shards) { q.t += dt; const e = clamp(q.t / q.T, 0, 1); q.gy = floor(q.x, q.s); if (e < 1) { q.px = mix(q.hx, q.x, e); q.ps = mix(q.hs, q.s, e); q.py = mix(q.hy, q.gy, e * e) + 260 * e * (1 - e); } else { if (!q.land) { q.land = 1; q.px = q.x; q.ps = q.s; this.ev('pg_land', q); this.ripple(q.x, q.s, 6, 22, 130); } q.py = q.gy; const a = q.t - q.T, dx = p.x - q.x, ds = p.s - q.s, l = Math.hypot(dx, ds); if (a < ATK.ice.cold && l < q.r * (1 - 0.35 * a / ATK.ice.cold) + 3 && p.y < q.gy + 110) this.slap(p, q.x, q.s, 'ice'); else { const R = q.r * 0.80, dy = p.y - q.gy - q.r * 0.1, D = Math.hypot(l, dy); if (D < R + 2) { const k = 1 / (D || 1); slide(p, dx * k, dy * k, ds * k, R + 2 - D, dx >= 0 ? 1 : -1, 0.94); if (!q.bump) { q.bump = 1; this.ev('pg_knock', { x: p.x, y: p.y, s: p.s }); } } } } }
    this.shards = this.shards.filter((q) => q.s > p.s - 200 || q.t < q.T);
  }
  // ---- its beak
  strike(p) { const A = ATK.peck, tell = A.tell * (this.chill ? 1.3 : 1); this.pecks++; const last = this.pecks > 2, s = p.s + p.vs * tell + (last ? 720 : 30); this.peck = { x: last ? clamp(pathX(s) * 0.6, -60, 60) : clamp(p.x + p.vx * 0.5, -260, 260), s, t: 0, tell: last ? tell * 0.9 : tell, last, r: A.r }; this.ev('pg_aim', this.peck); this.say('peck', 'Get out of its shadow', 2.4); }
  lunge(p, dt) {
    const H = this.H, q = this.peck, A = ATK.peck; q.t += dt; const u = q.t / q.tell; // it draws back, holds, and comes down
    const wind = ss(u / 0.5), dn = Math.pow(clamp((u - 0.80) / 0.20, 0, 1), 1.7), up = q.hit && !q.last ? ss((q.t - q.tell - 0.30) / 1.5) : 0, D = 0.13; // how far its beak is tipped down when it lands
    const fy = -Math.sin(D + 0.75 * (1 - dn) * wind), fs = -Math.cos(D + 0.75 * (1 - dn) * wind), tipY = floor(q.x, q.s) - (q.last ? 17 * HS : 12), land = this.origin(q.x, tipY, q.s, D), hi = [q.x * 0.6 + 60, 1650 + 250 * wind, p.s + 2700]; if (!q.from) q.from = [H.x, H.y, H.s - p.s];
    const pre = [mix(q.from[0], hi[0], wind), mix(q.from[1], hi[1], wind), p.s + mix(q.from[2], 2700, wind)]; for (const [i, k] of [[0, 'x'], [1, 'y'], [2, 's']]) H[k] = mix(mix(pre[i], land[i], dn), hi[i], up); H.vx = H.vy = 0; H.vs = p.vs; const l = ex(dt, 9); H.fx += (0 - H.fx) * l; H.fy += (mix(fy, -0.35, up) - H.fy) * l; H.fs += (fs - H.fs) * l; H.jawT = u < 0.8 ? 0.55 * wind : q.last ? 0.04 : 0.1; H.lid = 0;
    if (q.t >= q.tell && !q.hit) { q.hit = 1; H.fx = 0; H.fy = -Math.sin(D); H.fs = -Math.cos(D); this.ripple(q.x, q.s, 16, 40, 260); this.ev('pg_peck', q); if (q.last) { this.stuck = { x: q.x, s: q.s, t: 0, D, o: land }; FL.hump = { x: q.x, s: q.s + 8 * HS, r: 170, h: 26 }; [H.x, H.y, H.s] = land; this.peck = null; FL.bk = this.ramp(q.x, tipY, q.s, land, D); this.ev('pg_stuck', this.stuck); this.say('up', 'It is stuck. Up its beak', 3.4); return; } }
    if (Math.abs(q.t - q.tell) < 0.14 && Math.hypot(p.x - q.x, (p.s - q.s) * 0.8) < q.r && p.y < floor(q.x, q.s) + 260) this.slap(p, q.x, q.s, 'beak');
    if (q.hit && up >= 1) { this.peck = null; this.next = this.T + 1.6; } }
  // where the head has to be for the point of its beak to be at x, y, s, tipped down by D and facing you
  origin(x, y, s, D) { const c = Math.cos(D), n = Math.sin(D), Y = this.tipAt[1] * HS, Z = this.tipAt[2] * HS; return [x, y - (Y * c - Z * n), s + (Z * c + Y * n)]; }
  // its beak as a road: how high the top of its head is over every place, read off the sculpted head itself (pengview.js fills in tops), or a plain slope until that is ready
  ramp(x, y, s, o, D) { const c = Math.cos(D), n = Math.sin(D), self = this; return { at(X, SS) { const lx = (X - o[0]) / HS, ls = -(SS - o[2]) / HS; if (Math.abs(lx) > 24 || ls > 62 || ls < -30) return -1e9; const T = self.tops; if (T) { const v = T.at(lx, ls); return v == null ? -1e9 : o[1] + v * HS; } return Math.abs(lx) > 15 - ls * 0.16 || ls > 57 ? -1e9 : o[1] + (21 - 0.26 * Math.max(0, ls) - 14 * ss((ls - 40) / 18) - lx * lx * 0.05) * HS; } }; }
  road(p, dt) {
    const K = this.stuck, H = this.H; K.t += dt; [H.x, H.y, H.s] = K.o; H.y += Math.sin(K.t * 23) * 0.25; H.jawT = 0.04; const b = this.from(0, this.browAt[1], this.browAt[2]), dx = p.x - b[0], ds = p.s - b[2], toB = b[2] - p.s; K.b = b;
    if (p.s > K.s - 500 && toB > 0) { p.vs += (p.vs < 96 ? 60 : 0) * dt; const w = clamp(K.x - p.x, -80, 80); if (toB < 1150) p.vx += w * 0.9 * dt * (p.s > K.s ? 1.4 : 0.7); if (p.s > K.s && p.grounded && p.vs < 80) p.vs += 40 * dt; } // the wind carries you up it
    if (toB < 420) this.say('through', 'Through the ice', 2);
    if (Math.hypot(dx, ds) < 150 && Math.abs(p.y - b[1]) < 230) { this.rung = 7; p.water = 1; this.crown = 0; this.thaw(p.x, p.s, 1); this.ev('pg_smash', { x: b[0], y: b[1], s: b[2], n: 7 }); this.go('free'); return; }
    if (toB < -260) { this.stuck = null; FL.bk = null; FL.hump.h = 0; this.pecks = 1; this.next = this.T + 2.5; this.ev('pg_loose', {}); } }
  // ---- its wings. fold: 1 while they lie along the ridge as if they were hills. a: how far up each one is now (radians)
  wings(p, dt) {
    const W = this.W, rate = this.st === 'free' ? 0.95 : this.st === 'storm' ? 1.35 : 1.15; W.rate += (rate * (W.fold < 0.4 ? 1 : 0) - W.rate) * ex(dt, 1.2); const was = Math.sin(W.ph); W.ph += W.rate * dt; const now = Math.sin(W.ph); if (was > 0 && now <= 0 && W.amp > 0.4) this.ev('pg_beat', { k: W.amp });
    for (const i of [0, 1]) { const sd = i ? -1 : 1, b = this.sweep && this.sweep.sd === sd ? this.sweep : null; const up = b ? (b.t < b.tell ? ss(b.t / (b.tell * 0.7)) : 1 - ss((b.t - b.tell - ATK.sweep.run) / 0.5)) : 0; W.over[i] += (up - W.over[i]) * ex(dt, 7); W.a[i] = W.base + 0.56 * Math.cos(W.ph) * W.amp + this.lean * sd * 1.6; } }
  ground(p, dt) {
    const W = this.W, k = W.amp * (1 - W.fold), A = (this.st === 'free' ? 20 : this.st === 'storm' ? 17 : 12) * k; FL.A += (A - FL.A) * ex(dt, 1.2); FL.om = W.rate; FL.ph = (W.ph + TAU * 64) % TAU; const br = 3.2 * Math.sin(this.t * 0.9) * (1 - k) + this.quake * 2.2 * Math.sin(this.t * 31) * Math.sin(this.t * 7.3); FL.v = dt > 0 ? clamp((br - FL.br) / dt, -12, 12) * 0.5 : 0; FL.br = br; if (this.leanT > 0) this.leanT -= dt; const L = this.leanT > 0 ? 0.17 * this.leanD * ss(this.leanT / 1.5) * ss((6 - this.leanT) / 1.5) : 0; this.lean += (L - this.lean) * ex(dt, 2.5); FL.tilt = this.lean; if (!p.dead && Math.abs(this.lean) > 0.01) p.vx -= this.lean * 95 * dt;
    for (const r of FL.ring) { r.r += r.v * dt; r.a *= Math.exp(-dt * 1.1); } FL.ring = FL.ring.filter((r) => r.a > 0.2 && r.r < 1600); }
  // ---- the neck, from between its shoulders (u 0) to the back of its skull (u 1), and where the ridge ends
  neck(u) {
    const H = this.H, t = this.t, E = this.from(0, 1, -26), l = Math.hypot(H.fx, H.fy, H.fs) || 1, f = [H.fx / l, H.fy / l, H.fs / l], a = [H.bx, floor(clamp(H.bx, -200, 200), Math.min(H.bs, FL.nk + 300)) - 360, H.bs], rise = clamp(E[1] - a[1], 200, 2600), far = this.stuck || this.peck ? 1 : 0; this.farK = (this.farK || 0) + (far - (this.farK || 0)) * 0.02; const b = [a[0], a[1] + rise * 0.55 + 700, a[2] + 500 + 700 * this.farK], q = [E[0] - f[0] * 1050, E[1] - f[1] * 1050 + 420 + 500 * this.farK, E[2] - f[2] * 1050], v = 1 - u, A = v * v * v, B = 3 * v * v * u, C = 3 * v * u * u, D = u * u * u, sw = Math.sin(u * 3.2 - t * 0.6) * 40 * v * u * 4;
    return [a[0] * A + b[0] * B + q[0] * C + E[0] * D + sw, a[1] * A + b[1] * B + q[1] * C + E[1] * D, a[2] * A + b[2] * B + q[2] * C + E[2] * D, NECK * (1.05 + 1.1 * Math.pow(v, 2.2))]; }
  body(p, dt) { const H = this.H, ts = this.st === 'calm' || this.st === 'wake' && this.T < 9 ? p.s + 5600 : this.st === 'free' && this.T > 2 ? p.s + 2600 : Math.max(p.s + 3600, H.s + 1500), sh = p.s + (this.st === 'free' ? 1500 : 1850); H.sh = H.sh == null || Math.abs(H.sh - sh) > 5000 ? sh : H.sh + (sh - H.sh) * ex(dt, 1) + p.vs * dt * 0.98; if (Math.abs(H.bs - ts) > 6000) H.bs = ts; H.bs += (ts - H.bs) * ex(dt, 1) + p.vs * dt * (this.stuck ? 0 : 0.98);  H.bx += (pathX(H.bs) * 0.2 - H.bx) * ex(dt, 1); FL.nk = H.bs - 350; H.jv = (H.jv || 0) + ((H.jawT - H.jaw) * 70 - (H.jv || 0) * 13) * dt; H.jaw = clamp(H.jaw + H.jv * dt, 0, 1.1); }
}
