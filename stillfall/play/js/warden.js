// The warden at the end of Cinder. Three heads cut like diamonds, a furnace for a belly, and a chain to the gate he keeps.
// He cannot leave this world. The chain is what holds him here, and it is also what he throws himself about on.
import * as THREE from './three.module.js';
import { HEAD } from './shaders.js';
import { height } from './terrain.js';
import { pathX } from './course.js';
const V3 = THREE.Vector3, V2 = THREE.Vector2, TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k, ease = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); }, ex = (dt, r) => 1 - Math.exp(-dt * r), rnd = (a, b) => a + (b - a) * Math.random();
export const WARD = 3; // Cinder
// K: his size, model metres to world metres. He wakes when the gate is AWAKE off, and can be seen asleep from SEEN off
const K = 0.8, AWAKE = 1450, SEEN = 3600, R0 = 640, LEASH = 430, BELLY = 32, CROWN = [0, 232, 10];

// ---------- the fight
export class Warden {
  constructor() { this.see = false; this.reset(); }
  reset() { this.st = 'off'; this.T = 0; this.ext = 0; this.hold = false; this.done = false; this.hits = 0; this.stage = 0; this.wound = 0; this.over = false; this.gate = null; this.b = null; this.act = null; this.next = 0; this.q = []; this.balls = []; this.flood = null; this.pour = 0; this.sl = [1, 1, 1]; this.slT = [1, 1, 1]; this.aw = [0, 0, 0]; this.horn = 0; this.arm = 0; this.reach = 0; this.bars = 0; this.open = 0; this.warn = 0; this.taut = 0; this.life = 0.25; this.hitT = 0; this.lowY = false; this.leanT = 0.3; this.leash = LEASH; this.pp = null; this.its = null; this.po = null; this.lift = null; this.told = 0; this.seeA = this.seeA || 0; }
  // where to come back to after three hits: a little before he wakes, if he was already awake
  back() { return (this.st === 'wake' || this.st === 'fight') && this.base ? this.base - AWAKE - 260 : undefined; }
  // a point on him, from his own frame (metres, his front is +z) to the world
  at(lx, ly, lz, o = {}) { const B = this.b, cl = Math.cos(B.lean), sl = Math.sin(B.lean), cy = Math.cos(B.yaw), sy = Math.sin(B.yaw), y1 = ly * cl - lz * sl, z1 = ly * sl + lz * cl, x2 = lx * cy + z1 * sy, z2 = -lx * sy + z1 * cy; o.x = B.x + x2 * K; o.y = B.y + y1 * K; o.s = B.s - z2 * K; return o; }
  step(dt, w) {
    const p = w.p; this.ev = w.ev; this.chill = w.chill;
    if (!w.live) { if (this.st !== 'off') this.reset(); this.hold = false; return; }
    this.hold = !this.done; this.base = w.base; this.s0 = w.s0;
    if (this.its !== w.items) { this.its = w.items; if (!this.po || !w.items.includes(this.po)) { this.po = null; let m = Infinity; for (const o of w.items) if (o.t === 'portal' && o.s >= w.s0 + w.base - 1 && o.s < m) { m = o.s; this.po = o; } } } // keep his own gate once the next world's is in the list too
    const po = this.po, d = p.s - w.s0;
    if (this.st === 'off') { if (d < w.base - SEEN && !this.see) return; this.st = 'sleep'; const gs = w.s0 + w.base, gx = po ? po.x : 0; this.gate = { s: gs, x: gx, bars: 0, bv: 0, want: 0, hold: false }; this.b = { x: gx, y: 0, s: gs - 170, yaw: 0, lean: 0.34 }; this.park(); this.b.y = this.pk; }
    const G = this.gate, B = this.b; this.T += dt; this.hitT = Math.max(0, this.hitT - dt * 1.4);
    if (this.st === 'sleep' && d >= w.base - AWAKE) { this.st = 'wake'; this.T = 0; G.want = 1; this.ev('wd_wake', this.mark()); this.clear(w.items, p); }
    // the gate's bars: they fall like a weight and come up slowly
    if (G.want > G.bars) { G.bv += 10 * dt; G.bars += G.bv * dt; if (G.bars >= 1) { G.bars = 1; if (G.bv > 0.6) { this.ev('wd_lock', { x: G.x, s: G.s, y: height(G.x, G.s) }); G.bv = -G.bv * 0.10; } else G.bv = 0; } } else if (G.want < G.bars) { G.bv = 0; G.bars = Math.max(G.want, G.bars - dt / 2.8); } else if (G.bv < 0) { G.bars += G.bv * dt; G.bv += 10 * dt; if (G.bars >= 1) { G.bars = 1; G.bv = 0; } }
    const as = Math.min(1, innerWidth / innerHeight / 1.5), far = R0 + (1 - as) * 150;
    if (this.st !== 'sleep' && !G.hold) { const tg = p.s + far + LEASH; if (tg > G.s) G.s += (tg - G.s) * ex(dt, this.st === 'wake' ? 1.3 : 2.2); G.s = Math.max(G.s, p.s + 330); G.x += (clamp(B.x * 0.6 + pathX(G.s) * 0.4, -300, 300) - G.x) * ex(dt, 0.35); }
    if (this.st === 'sleep') { this.park(); B.s = G.s - 170; B.x = G.x; B.y += (this.pk - B.y) * ex(dt, 2); this.slT = [1, 1, 1]; this.leanT = 0.34; this.life = 0.25; this.arm = -0.25; }
    else if (this.st === 'wake') this.waking(p, dt);
    else if (this.st === 'fight') this.fight(p, dt);
    else if (this.st === 'beaten') this.asleep(p, dt);
    for (let i = 0; i < 3; i++) { this.sl[i] += (this.slT[i] - this.sl[i]) * ex(dt, this.st === 'beaten' ? 0.9 : 2.2); }
    B.lean += (this.leanT - B.lean) * ex(dt, 3); if (this.st !== 'sleep') { const yw = clamp(Math.atan2(p.x - B.x, Math.max(60, B.s - p.s)), -0.45, 0.45) * (this.st === 'beaten' ? 0.3 : 1); B.yaw += (yw - B.yaw) * ex(dt, 2); }
    this.fly(p, dt); this.spread(p, dt);
    if (po) { po.s = G.s; po.x = G.x; po.y = height(G.x, G.s); po.on = true; }
    this.ext = this.st === 'sleep' ? 0 : this.done ? G.s - (w.s0 + w.base) : Math.max(0, G.s - (w.s0 + w.base)); // once he is down the world ends at his gate, even if it came back towards you this.pp = { x: p.x, y: p.y, s: p.s };
  }
  // nothing else in the way once he is awake: no spires, stones or beams between you and him
  clear(items, p) { for (let i = items.length - 1; i >= 0; i--) { const o = items[i]; if (o.s > p.s + 80 && (o.t === 'spire' || o.t === 'stone' || o.t === 'beam')) items.splice(i, 1); } }
  park() { const G = this.gate, s = G.s - 170; this.pk = Math.max(height(G.x, s), height(G.x, s - 80), height(G.x + 60, s), height(G.x - 60, s)) + 108; }
  mark() { const c = this.b ? this.at(0, 40, 0) : { x: 0, y: 0, s: 0 }; return { x: c.x, y: c.y, s: c.s }; }
  home(p) { const G = this.gate, hs = G.s - this.leash, hx = this.see ? p.x : p.x + 26 * Math.sin(this.T * 0.31), g = Math.max(height(hx, hs), height(hx - 70, hs), height(hx + 70, hs), height(hx, hs - 90), height(hx, hs + 60)); return { x: hx, s: hs, g, y: this.lowY ? g + 112 : Math.max(p.y + 58, g + 152) + Math.sin(this.T * 0.9) * 4 }; }
  go(H, dt, rs = 3, rx = 0.9, ry = 1.4) { const B = this.b; B.s += (H.s - B.s) * ex(dt, rs); B.x += (H.x - B.x) * ex(dt, rx); B.y += (H.y - B.y) * ex(dt, ry); }
  // the gate slams, his eyes come on one by one, then he throws himself out on the chain
  waking(p, dt) {
    const t = this.T, B = this.b, G = this.gate; this.life = lerp(0.25, 1, ease((t - 0.9) / 1.6));
    for (let i = 0; i < 3; i++) { const at = 1.0 + [0, 0.55, 1.1][i]; if (t >= at && this.slT[i] > 0) { this.slT[i] = 0; this.ev('wd_eye', { i, ...this.mark() }); } this.aw[i] += ((t >= at ? 1 : 0) - this.aw[i]) * ex(dt, 3); }
    this.arm = lerp(-0.25, 0.5, ease((t - 1.4) / 1.0)) * (1 - ease((t - 3.2) / 1.0)); this.leanT = lerp(0.34, -0.1, ease((t - 1.6) / 1.0));
    if (t < 2.7) { this.park(); B.s += (G.s - 170 - B.s) * ex(dt, 4); B.y += (this.pk + 20 * ease((t - 1.6) / 1.1) - B.y) * ex(dt, 2); this.slT = this.slT.map((v, i) => t >= 1.0 + [0, 0.55, 1.1][i] ? 0 : 1); this.life = lerp(0.25, 1, ease((t - 0.9) / 1.6)); return; }
    if (!this.lift) { this.lift = { t: 0, x: B.x, y: B.y, s: B.s }; this.ev('wd_leap', this.mark()); }
    const L = this.lift, H = this.home(p); L.t += dt; const u = ease(L.t / 1.25); B.s = lerp(L.s, H.s, u); B.x = lerp(L.x, H.x, u); B.y = lerp(L.y, H.y, u) + Math.sin(u * Math.PI) * 70; this.taut = Math.sin(u * Math.PI); this.leanT = 0.25 * Math.sin(u * Math.PI);
    if (t > 4.2) { this.st = 'fight'; this.next = this.see ? 1e9 : 1.2; this.q = []; this.lift = null; }
  }
  fight(p, dt) {
    const a = this.act; if (!a && !this.see && !this.over) { this.next -= dt; if (this.next <= 0) { if (!this.q.length) this.q = this.plan(); this['s' + this.q.shift()](p); } }
    if (!this.act || this.act.k !== 'flood') { this.warn = Math.max(0, this.warn - dt * 2); this.open = Math.max(0, this.open - dt * 1.6); this.bars = Math.max(0, this.bars - dt * 1.8); this.lowY = false; }
    if (!this.act || this.act.k !== 'fire') { this.horn = Math.max(0, this.horn - dt * 1.4); }
    if (!this.act || this.act.k !== 'lunge') this.reach = Math.max(0, this.reach - dt * 1.5);
    this.taut = Math.max(0, this.taut - dt * 0.9); this.arm += (0.1 + 0.06 * Math.sin(this.T * 0.7) - this.arm) * ex(dt, 1.2); this.leanT = 0.05;
    let own = false; if (this.act) { const r = this['u' + this.act.k](this.act, p, dt); own = r === 'own'; if (r === true) { this.act = null; this.next = (this.chill ? 2.9 : 2.3) - 0.35 * this.stage; } }
    if (!own) this.go(this.home(p), dt);
  }
  plan() { const s = this.stage, r = Math.random() < 0.5; return s === 0 ? ['Fire', 'Flood'] : s === 1 ? (r ? ['Fire', 'Lunge', 'Flood'] : ['Lunge', 'Fire', 'Flood']) : (r ? ['Lunge', 'Fire', 'Flood'] : ['Fire', 'Lunge', 'Fire', 'Flood']); }
  // the horns. The fire climbs them, meets over his heads and comes at where you will be
  sFire() { const n = this.chill ? 1 : [1, 2, 3][this.stage], T = (this.chill ? 2.2 : 1.65) - 0.12 * this.stage; this.act = { k: 'fire', t: 0, n, i: 0, T, last: 0 }; this.ev('wd_charge', { T, ...this.mark() }); }
  ufire(a, p, dt) {
    a.t += dt; if (a.i === 0) { this.horn = clamp(a.t / a.T, 0, 1); if (a.t >= a.T + 0.4) this.shoot(a, p); } else if (a.i < a.n) { const u = (a.t - a.last) / 0.9; this.horn = 0.62 + 0.38 * ease(u); if (u >= 1) this.shoot(a, p); } else { this.horn = Math.max(0, 1 - (a.t - a.last) / 0.45); if (a.t - a.last > 1.0) return true; }
    this.arm = Math.max(this.arm, 0.15 + 0.75 * ease(a.t / a.T)); this.leanT = -0.10 * Math.min(1, this.horn * 1.4); return false; }
  shoot(a, p) { const c = this.at(...CROWN), T = (this.chill ? 1.95 : 1.5) - 0.08 * this.stage, tx = p.x + p.vx * T * 0.9, ts = p.s + p.vs * T, ty = Math.max(p.y + p.vy * T * 0.4, height(tx, ts) + 5); this.balls.push({ x: c.x, y: c.y, s: c.s, vx: (tx - c.x) / T, vy: (ty - c.y) / T, vs: (ts - c.s) / T, t: 0 }); a.i++; a.last = a.t; if (a.i < a.n) this.horn = 0.62; this.ev('wd_fire', { x: c.x, y: c.y, s: c.s, i: a.i }); }
  fly(p, dt) { const q = this.pp || p; this.balls = this.balls.filter((o) => { if (o.boom) { o.boom += dt; return o.boom < 1.2; }
    const ox = o.x - q.x, oy = o.y - q.y, os = o.s - q.s; o.x += o.vx * dt; o.y += o.vy * dt; o.s += o.vs * dt; o.t += dt; const dx = o.x - p.x - ox, dy = o.y - p.y - oy, ds = o.s - p.s - os, L = dx * dx + dy * dy + ds * ds, u = L > 0 ? clamp(-(ox * dx + oy * dy + os * ds) / L, 0, 1) : 1, m = Math.hypot(ox + dx * u, oy + dy * u, os + ds * u);
    if (m < (this.chill ? 8 : 11) && !this.see && p.inv <= 0) { o.boom = 0.001; this.ev('wd_boom', { x: o.x, y: o.y, s: o.s, d: 0 }); this.strike(p, 'fire', o.x); return true; }
    const g = height(o.x, o.s); if (o.y < g + 3 || o.s < p.s - 240 || o.t > 6) { o.boom = 0.001; o.y = Math.max(o.y, g + 3); this.ev('wd_boom', { x: o.x, y: o.y, s: o.s, d: Math.hypot(o.x - p.x, o.s - p.s) }); } return true; }); }
  // the belly. The bars glow and rattle, then drop, and what comes out runs along the ground at you
  sFlood() { this.act = { k: 'flood', t: 0, W: (this.chill ? 2.0 : 1.6) - 0.15 * this.stage, ph: 0 }; this.ev('wd_warn', this.mark()); }
  uflood(a, p, dt) {
    a.t += dt; this.lowY = true; this.leanT = 0.12; this.arm += (0.35 - this.arm) * ex(dt, 2); const G = this.gate, c = this.at(0, 0, 12);
    if (a.ph === 0) { this.warn = ease(a.t / a.W); if (a.t >= a.W) { a.ph = 1; if (!this.see) G.hold = true; this.ev('wd_bars', { x: c.x, y: c.y, s: c.s }); } return false; }
    if (a.ph === 1) { this.bars = clamp((a.t - a.W) / 0.45, 0, 1); this.warn = Math.max(0.5, this.warn - dt); if (this.bars >= 1) { a.ph = 2; a.o = a.t; this.ev('wd_pour', { x: c.x, y: c.y, s: c.s }); } return false; }
    const k = a.t - a.o; this.open = Math.min(1, this.open + dt * 2.5); this.warn = Math.max(0, this.warn - dt); this.pour = 1;
    if (k > 0.8 && !a.fl) { a.fl = 1; const H = this.chill ? 15 : 24 + 4 * this.stage; this.flood = { x: c.x, src: c.s - 8, f: c.s - 8, w: 30, W: (this.chill ? 150 : 185) + 30 * this.stage, v: (this.chill ? 115 : 150) + 25 * this.stage + p.vs * 0.15, H, t: 0, k: 1, cut: 0, by: false }; this.ev('wd_flood', { x: c.x, s: c.s, y: c.y }); }
    // you come in over the flood. A little lift helps you up to the open belly
    const rs = c.s - p.s; if (!this.see && rs > 0 && rs < 240) { const need = (c.y - p.y) / Math.max(0.6, rs / Math.max(60, p.vs)); if (need > 4 && p.vy < need + 6) { p.vy = Math.min(need + 6, p.vy + 85 * dt); if (p.grounded && need > 12) { p.grounded = false; p.y += 0.5; } } p.vx += clamp(c.x - p.x, -30, 30) * 1.1 * dt; }
    if (!this.see && this.pp && this.pp.s < c.s && p.s >= c.s) { const dx = (p.x - c.x) / K, dy = (p.y - c.y) / K; if (dx * dx + dy * dy < (BELLY / K * (this.chill ? 1.3 : 1)) ** 2) { this.belly(p, c); return 'own'; } const hit = Math.abs(dx) < 62 && dy > -40 && dy < 150 || Math.abs(dx) < 30 && dy <= -40 && dy > -150; if (hit) this.strike(p, 'body', c.x); this.reel(false); return 'own'; }
    if (k > (this.see ? 4.5 : 10)) { this.reel(false, true); return 'own'; } return false; }
  spread(p, dt) { const f = this.flood; if (!f) return; f.t += dt; const was = f.f; f.f -= f.v * dt; f.w = Math.min(f.W, f.w + dt * 240); if (f.cut || f.f < p.s - 500 || f.t > 7) f.k = Math.max(0, f.k - dt * (f.cut ? 0.5 : 0.7)); if (f.k <= 0) { this.flood = null; return; }
    if (!f.by && was > p.s && f.f <= p.s) { f.by = true; const low = p.y - height(p.x, p.s) < f.H, inside = Math.abs(p.x - f.x) < f.w * 0.95; this.ev('wd_wave', { x: f.x, s: p.s, y: p.y, near: inside }); if (low && inside && !this.see) this.strike(p, 'flood', f.x); } }
  belly(p, c) { this.hits++; this.stage = Math.min(2, this.hits); this.slT[[0, 2, 1][this.hits - 1]] = 1; this.hitT = 1; this.ev('wd_hit', { n: this.hits, x: c.x, y: c.y, s: c.s }); p.inv = Math.max(p.inv, 2.4); p.vy = Math.max(p.vy, 34); p.water = 1; p.boost = Math.max(p.boost || 0, 1.4); this.q = []; if (this.hits >= 3) this.win(p); else this.reel(true); }
  // back he goes to the gate, on the chain. Harder when it hurt
  reel(hit, quiet) { this.act = { k: 'reel', t: 0, hit }; if (this.flood) this.flood.cut = 1; this.pour = 0; this.lowY = false; this.gate.hold = false; if (!quiet) this.ev('wd_snap', { ...this.mark(), hit: hit ? 1 : 0 }); }
  ureel(a, p, dt) { a.t += dt; const G = this.gate, B = this.b; this.taut = Math.max(this.taut, 1 - a.t / 1.5); this.bars = Math.max(0, this.bars - dt * 2); this.open = Math.max(0, this.open - dt * 2); this.warn = 0; this.leanT = a.t < 0.7 ? (a.hit ? -0.55 : -0.3) : 0.05; this.arm += ((a.t < 0.8 ? -0.3 : 0.1) - this.arm) * ex(dt, 4);
    if (a.t < 0.8) { const H = this.home(p); H.s = Math.max(H.s, G.s - (a.hit ? 120 : 260)); this.go(H, dt, 5, 1.2, 1.5); return a.t > 0.8 ? true : 'own'; } return a.t > (a.hit ? 2.8 : 1.7); }
  // he rears back on the chain, then throws himself at where you are going to be, and the chain hauls him home
  sLunge() { this.act = { k: 'lunge', t: 0, ph: 0, W: (this.chill ? 1.9 : 1.45) - 0.1 * this.stage }; this.ev('wd_rear', this.mark()); }
  ulunge(a, p, dt) {
    const B = this.b; a.t += dt;
    if (a.ph === 0) { const u = ease(a.t / a.W), H = this.home(p); H.s += 110 * u; H.y += 34 * u; this.go(H, dt, 3, 1.4, 2); this.leanT = -0.42 * u; this.taut = Math.max(this.taut, u); this.arm += (0.6 * u - this.arm) * ex(dt, 3);
      if (a.t >= a.W - 0.25 && !a.to) { const D = 0.8; a.to = { x: p.x + p.vx * D * 0.85, y: Math.max(p.y + p.vy * D * 0.3, height(p.x, p.s) + 40) - 25 * K, s: p.s + p.vs * D + 30 }; }
      if (a.t >= a.W) { a.ph = 1; a.t0 = a.t; a.from = { x: B.x, y: B.y, s: B.s }; this.ev('wd_lunge', this.mark()); } return 'own'; }
    if (a.ph === 1) { const u = clamp((a.t - a.t0) / 0.55, 0, 1), e = u * u * (2 - u); a.to.s = Math.max(a.to.s, p.s + 30); B.x = lerp(a.from.x, a.to.x, e); B.y = lerp(a.from.y, a.to.y, e); B.s = lerp(a.from.s, a.to.s, e); this.leanT = 0.42; this.reach = Math.min(1, this.reach + dt * 4); this.taut = 1;
      if (!a.hit && B.s - p.s < 60) { a.hit = 1; const dx = p.x - B.x, dy = p.y - (B.y + 30 * K); if (!this.see && Math.abs(dx) < (this.chill ? 26 : 34) && Math.abs(dy) < 80 && !(p.roll > 0)) this.strike(p, 'lunge', B.x); }
      if (u >= 1) { a.ph = 2; a.t0 = a.t; this.ev('wd_snap', this.mark()); } return 'own'; }
    this.go(this.home(p), dt, 4.5, 2, 2.5); this.leanT = -0.15; this.taut = Math.max(this.taut, 1 - (a.t - a.t0) / 1.3); return a.t - a.t0 > 1.5 ? true : 'own'; }
  // three times through the belly and he sleeps. The bars go up and the way on is open
  win(p) { this.st = 'beaten'; this.T = 0; this.act = null; this.balls.forEach((o) => { o.boom = o.boom || 0.001; }); if (this.flood) this.flood.cut = 1; this.pour = 0; this.slT = [1, 1, 1]; this.gate.hold = false; this.gate.surge = p.s + 980; this.side = (this.b.x > this.gate.x ? 1 : -1); this.ev('wd_sleep', this.mark()); }
  asleep(p, dt) {
    const t = this.T, G = this.gate, B = this.b; this.life += (0.15 - this.life) * ex(dt, 0.8); this.horn = Math.max(0, this.horn - dt); this.open = Math.max(0, this.open - dt); this.bars = Math.max(0, this.bars - dt); this.warn = 0; this.reach = Math.max(0, this.reach - dt); this.arm += (-0.35 - this.arm) * ex(dt, 1); this.leanT = 0.5; this.taut = Math.max(0, 1 - t / 1.8); this.lowY = false; this.aw = this.aw.map((v) => v * Math.exp(-dt * 0.8));
    if (this.see) G.hold = false; else if (t < 1.6 && G.surge != null) G.s += (G.surge - G.s) * ex(dt, 2.6); else if (!G.hold) { G.hold = true; this.done = true; G.want = 0; this.ev('wd_open', { x: G.x, s: G.s, y: height(G.x, G.s) }); }
    const x = G.x + this.side * 175, s = G.s - 150, g = Math.max(height(x, s), height(x, s - 60)); this.go({ x, s, y: g + 62 }, dt, 2.2, 0.8, 0.7); }
  strike(p, k, x) { if (this.see || p.inv > 0 || this.over) return; const c = this.chill; this.wound = c ? Math.min(2, this.wound + 1) : this.wound + 1; p.inv = c ? 2.6 : 1.9; p.ride = null; p.flow = 0; p.boost = 0; p.water *= 0.5; p.vio = 0; p.vs *= 0.8; p.vx += (p.x >= x ? 1 : -1) * 46; p.vy = Math.max(p.vy, 18); if (this.wound >= 3) { this.over = true; this.act = null; } this.ev('slap', { n: this.wound, over: this.over, k }); }
  // for the page that shows him on his own
  cmd(k, p) { if (this.st === 'off' || this.st === 'sleep') { if (k === 'idle' || k === 'lock') { this.st = 'wake'; this.T = 0; this.gate.want = 1; this.ev('wd_wake', this.mark()); } return; }
    if (k === 'lock') { this.gate.want = 1; this.gate.bv = 0; this.gate.bars = Math.min(this.gate.bars, 0.02); return; } if (k === 'open') { this.gate.want = 0; this.ev('wd_open', { x: this.gate.x, s: this.gate.s, y: 0 }); return; }
    if (k === 'sleep') { if (this.st !== 'beaten') { this.st = 'beaten'; this.T = 9; this.act = null; this.slT = [1, 1, 1]; this.side = 1; this.ev('wd_sleep', this.mark()); } return; }
    if (this.st === 'beaten') { this.st = 'fight'; this.slT = [0, 0, 0]; this.aw = [1, 1, 1]; this.life = 1; this.gate.hold = false; }
    if (this.st !== 'fight') return; this.act = null; this.horn = 0; if (k === 'fire') this.sFire(p); else if (k === 'flood') this.sFlood(p); else if (k === 'lunge') this.sLunge(p); }
  // a slow orbit round him, for the page that shows him on his own
  look(cam, dt) { if (!this.b) return; this.seeA += dt * 0.11; const G = this.gate, c = this.seeG && G ? { x: G.x, y: height(G.x, G.s) + 70, s: G.s } : this.at(0, 40, 0), a = this.seeA, y = Math.sin(a) * 1.05, d = (this.seeD || 520) + 70 * Math.sin(a * 0.63); cam.x = c.x + Math.sin(y) * d; cam.s = c.s - Math.cos(y) * d; cam.y = Math.max(c.y - 30 + 40 * Math.sin(a * 0.41) + (this.seeH || 0), height(cam.x, cam.s) + 10); cam.tx = c.x; cam.ty = c.y + 12; cam.ts = c.s; cam.roll = 0; cam.fov = 50; }
}

// ---------- how he is made. Everything is built from a few shapes, cut flat so the light catches every face
const Y = new V3(0, 1, 0), v3 = (x, y, z) => new V3(x, y, z);
const aim = (g, d) => g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(Y, d.clone().normalize()));
// a tapered prism from a to b
function seg(a, b, r0, r1, n = 6, tw = 0) { const d = new V3().subVectors(b, a), L = d.length(), g = new THREE.CylinderGeometry(r1, r0, L, n, 1); g.rotateY(tw); g.translate(0, L / 2, 0); aim(g, d); return g.translate(a.x, a.y, a.z); }
// a flat blade along +y with its base at the origin
function blade(L, W, T, at = 0.3) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, W / 2, L * at, 0, 0, L, 0, -W / 2, L * at, 0, 0, L * at, T / 2, 0, L * at, -T / 2], 3)); g.setIndex([0, 1, 4, 1, 2, 4, 2, 3, 4, 3, 0, 4, 0, 5, 1, 1, 5, 2, 2, 5, 3, 3, 5, 0]); return g; }
const bladeAt = (p, d, L, W, T, at) => aim(blade(L, W, T, at), d).translate(p.x, p.y, p.z);
// a diamond slab, its face toward +z. hole: the size of a diamond cut out of it
function dia(w, h, d, bev = 0, hole) { const q = (a, b) => [new V2(0, -b / 2), new V2(a / 2, 0), new V2(0, b / 2), new V2(-a / 2, 0)], s = new THREE.Shape(q(w, h)); if (hole) s.holes.push(new THREE.Path(q(hole[0], hole[1]).reverse())); const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: bev > 0, bevelThickness: bev, bevelSize: bev, bevelSegments: 1, steps: 1 }); return g.translate(0, 0, -d / 2); }
// a flat plate from a polygon, d thick
function plate(pts, d) { const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([x, y]) => new V2(x, y))), { depth: d, bevelEnabled: false }); return g.translate(0, 0, -d / 2); }
// a tube along a curve that thins to a point. Each point knows how far along it is (aP), which is what the fire climbs
function sweep(pts, r0, r1, n = 5, m = 22, pw = 1) { const c = new THREE.CatmullRomCurve3(pts.map((a) => v3(...a))), F = c.computeFrenetFrames(m, false), P = [], A = [], I = []; for (let i = 0; i <= m; i++) { const u = i / m, o = c.getPointAt(u), N = F.normals[i], B = F.binormals[i], r = lerp(r0, r1, Math.pow(u, pw)); for (let j = 0; j < n; j++) { const a = j / n * TAU; P.push(o.x + (N.x * Math.cos(a) + B.x * Math.sin(a)) * r, o.y + (N.y * Math.cos(a) + B.y * Math.sin(a)) * r, o.z + (N.z * Math.cos(a) + B.z * Math.sin(a)) * r); A.push(u); } } for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) { const a = i * n + j, b = i * n + (j + 1) % n; I.push(a, b, a + n, b, b + n, a + n); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aP', new THREE.Float32BufferAttribute(A, 1)); g.setIndex(I); return g; }
const ico = (r, p, d = 0, s = [1, 1, 1]) => new THREE.IcosahedronGeometry(r, d).scale(...s).translate(p.x, p.y, p.z);
// all the parts into one geometry. kind: 0 black glass, 1 silver, 2 eye, 3 horn, 4 furnace, 5 iron, 7 claw, 8 blue seam, 10 belly bars
function mk(parts, piv) { const P = [], N = [], S = [], E = [], Hh = [], Q = []; for (const [g0, k, h = -1] of parts) { const g = g0.index ? g0.toNonIndexed() : g0; if (piv) g.translate(-piv.x, -piv.y, -piv.z); g.computeVertexNormals(); const a = g.attributes.position.array, n = g.attributes.normal.array, q = g.attributes.aP ? g.attributes.aP.array : null; for (let i = 0; i < a.length; i++) { P.push(a[i]); N.push(n[i]); } for (let i = 0; i < a.length / 3; i++) { S.push(k); E.push(0); Hh.push(h); Q.push(q ? q[i] : 0); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('aS', new THREE.Float32BufferAttribute(S, 1)); g.setAttribute('aE', new THREE.Float32BufferAttribute(E, 1)); g.setAttribute('aH', new THREE.Float32BufferAttribute(Hh, 1)); g.setAttribute('aP', new THREE.Float32BufferAttribute(Q, 1)); return g; }
// where his parts hang from
const PIV = { head: [v3(-48, 92, 4), v3(0, 104, 6), v3(48, 92, 4)], arm: [v3(-76, 68, -8), v3(76, 68, -8)], low: v3(0, -28, -12), fan: [v3(-24, 86, -44), v3(24, 86, -44)] };
const HEADS = [{ c: v3(-62, 114, 14), w: 42, h: 64, d: 44, i: 0 }, { c: v3(0, 138, 18), w: 52, h: 80, d: 48, i: 1 }, { c: v3(62, 114, 14), w: 42, h: 64, d: 44, i: 2 }];
// the horns, in his own frame. Side heads have a crescent each that curls in to the crown, the middle one a tall spike and two short ones
const HORNS = [[[-70, 136, 8], [-88, 156, 4], [-94, 180, 2], [-82, 202, 5], [-54, 216, 7], [-15, 222, 8]], [[0, 172, 14], [0, 196, 12], [0, 220, 9]], [[-15, 168, 10], [-32, 178, 8], [-41, 195, 8], [-36, 210, 9]], [[15, 168, 10], [32, 178, 8], [41, 195, 8], [36, 210, 9]], [[70, 136, 8], [88, 156, 4], [94, 180, 2], [82, 202, 5], [54, 216, 7], [15, 222, 8]]], HORNH = [0, 1, 1, 1, 2];
function headParts(o) {
  const { c, w, h, d, i } = o, P = [], T = (g) => g.translate(c.x, c.y, c.z), z = d / 2;
  P.push([T(dia(w, h, d, 3.6)), 0, i]); // the skull, black glass
  P.push([T(dia(w * 1.04, h * 1.04, 3.4, 1, [w * 0.62, h * 0.70]).translate(0, 0, z + 2.6)), 1, i]); // a silver face round a dark socket
  P.push([T(dia(w * 0.42, h * 0.52, 3, 1.6).translate(0, h * 0.01, z + 3.8)), 2, i]); // the eye
  for (const sd of [-1, 1]) {
    P.push([T(bladeAt(v3(sd * w * 0.03, h * 0.19, z + 4.6), v3(sd * 0.86, 0.46, 0.05), w * 0.46, 7.5, 3.4, 0.4)), 1, i]); // brows, low and angry
    P.push([T(bladeAt(v3(sd * w * 0.44, -h * 0.02, z - 3), v3(sd * 1, -0.10, -0.8), w * 0.85, 10, 4)), 1, i]); // blades off the cheeks, swept back
    P.push([T(bladeAt(v3(sd * w * 0.11, -h * 0.35, z), v3(sd * 0.2, -1, 0.45), h * 0.32, 6.5, 3)), 7, i]); // two fangs under the point
    P.push([T(seg(v3(sd * w * 0.47, -h * 0.03, z + 2.2), v3(sd * w * 0.06, -h * 0.47, z + 2.2), 0.7, 0.7, 4)), 8, i]); // a blue line down each jaw
  }
  P.push([T(bladeAt(v3(0, h * 0.28, -z * 0.5), v3(0, 0.4, -1), h * 0.55, 11, 5)), 1, i]); // a crest down the back of the skull
  return P;
}
function build() {
  const torso = [], low = [], bars = [], arms = [[], []], heads = [[], [], []], fans = [[], []];
  // the furnace: a round black body with a silver rim, a glowing bowl inside it and the bars across it
  torso.push([ico(1, v3(0, -2, -30), 2, [50, 46, 30]), 0]);
  torso.push([new THREE.TorusGeometry(32, 5.4, 6, 32).translate(0, 0, 13), 1]);
  torso.push([new THREE.TorusGeometry(29.4, 2, 4, 32).translate(0, 0, 11), 5]);
  torso.push([new THREE.TorusGeometry(38.5, 1, 4, 48).translate(0, 0, 9), 8]);
  torso.push([new THREE.SphereGeometry(29.6, 30, 10, 0, TAU, 0, Math.PI / 2).rotateX(-Math.PI / 2).scale(1, 1, 0.3).translate(0, 0, 11), 4]);
  for (let i = 0; i < 10; i++) { const a = (i + 0.5) / 10 * TAU, lg = i % 2 === 0, r0 = 36, r1 = lg ? 54 : 46, w0 = 7, w1 = lg ? 9 : 7.5; torso.push([plate([[r0, -w0], [r1, -w1], [r1 + (lg ? 9 : 3), 0], [r1, w1], [r0, w0]], 3).rotateY(0.45).rotateZ(a).translate(0, 0, 9), 1]); }
  for (let i = 0; i < 9; i++) bars.push([new THREE.BoxGeometry(3.2, 64, 3.2).translate((i - 4) * 6.6, 0, 13.5), 10]);
  bars.push([new THREE.BoxGeometry(60, 2.6, 2.6).translate(0, 15, 13), 10], [new THREE.BoxGeometry(60, 2.6, 2.6).translate(0, -15, 13), 10]);
  // a deep black chest, its plates and shoulders
  torso.push([new THREE.CylinderGeometry(50, 33, 58, 6).scale(1.46, 1, 1.0).translate(0, 54, -14), 0]);
  torso.push([new THREE.CylinderGeometry(34, 50, 24, 6).scale(1.46, 1, 1.0).translate(0, 95, -14), 0]);
  torso.push([new THREE.CylinderGeometry(30, 46, 14, 6).scale(1.5, 1, 1.05).translate(0, 106, -18), 1]);
  for (const sd of [-1, 1]) {
    torso.push([plate([[4, 40], [46, 56], [54, 74], [28, 82], [4, 74]].map(([x, y]) => [x * sd, y]), 4).rotateY(-0.42 * sd).translate(0, 0, 34), 1]);
    torso.push([plate([[6, 28], [34, 40], [34, 47], [6, 36]].map(([x, y]) => [x * sd, y]), 3).rotateY(-0.3 * sd).translate(0, 0, 29), 1]);
    torso.push([seg(v3(sd * 7, 43, 37), v3(sd * 46, 60, 20), 0.9, 0.9, 4), 8]);
    torso.push([ico(26, v3(sd * 72, 70, -8)), 0]);
    torso.push([dia(74, 30, 40, 3).rotateZ(sd * 0.40).translate(sd * 78, 88, -6), 1], [dia(56, 24, 36, 3).rotateZ(sd * 0.6).translate(sd * 92, 70, -4), 0], [seg(v3(sd * 54, 102, 14), v3(sd * 108, 78, 12), 0.9, 0.9, 4), 8]);
    torso.push([bladeAt(v3(sd * 96, 98, -10), v3(sd * 0.55, 1, -0.25), 52, 16, 6), 1]);
    torso.push([seg(v3(sd * 32, 80, -4), v3(sd * 48, 94, 4), 17, 14, 6), 0], [dia(22, 13, 10, 1).rotateZ(sd * 0.7).translate(sd * 42, 88, 14), 1]);
    // blades fanned out behind his shoulders, each with a blue line through it
    for (const [an, L] of [[0.78, 150], [1.22, 168], [1.68, 132]]) { const d = v3(sd * Math.sin(an), Math.cos(an), -0.3), b = v3(sd * Math.sin(an) * 30, 82 + Math.cos(an) * 12, -44); fans[(sd + 1) / 2].push([bladeAt(b, d, L, 24, 5.5, 0.26), 1], [bladeAt(b.clone().add(d.clone().normalize().multiplyScalar(8)), d, L * 0.76, 3.4, 6.8, 0.4), 8]); }
    torso.push([dia(34, 16, 24, 2).rotateZ(sd * 0.5).translate(sd * 32, -28, -6), 1]);
  }
  torso.push([seg(v3(0, 82, -6), v3(0, 106, 6), 19, 15, 6), 0], [dia(16, 50, 8, 1).translate(0, 60, 36), 1], [dia(4, 38, 2).translate(0, 60, 40.2), 8], [dia(32, 16, 12, 1.5).translate(0, 102, 20), 1]);
  torso.push([dia(56, 16, 30, 2).translate(0, -36, -6), 1]);
  // the ring on his back the chain is made fast to
  torso.push([new THREE.TorusGeometry(16, 4.8, 6, 18).translate(0, 56, -64), 5], [new THREE.BoxGeometry(12, 28, 18).translate(0, 56, -54), 5]);
  // under the furnace: a tapering armoured body, a curled sting, and two long legs that end in blades
  low.push([seg(v3(0, -34, -16), v3(0, -66, -20), 38, 30, 6), 0], [seg(v3(0, -56, -19), v3(0, -66, -20), 34, 32.5, 6), 1]);
  low.push([seg(v3(0, -66, -20), v3(0, -96, -22), 29, 21, 6), 0], [seg(v3(0, -88, -21.5), v3(0, -96, -22), 24, 22.5, 6), 1]);
  low.push([seg(v3(0, -96, -22), v3(0, -122, -16), 20, 12, 6), 0], [sweep([[0, -118, -16], [0, -144, -10], [0, -166, 4], [0, -180, 24]], 12, 0.6, 5), 7]);
  for (const sd of [-1, 1]) { low.push([seg(v3(sd * 30, -32, -8), v3(sd * 66, -78, 6), 17, 12, 5), 0], [seg(v3(sd * 38, -42, -5), v3(sd * 62, -72, 4), 20, 15, 4), 1], [bladeAt(v3(sd * 66, -78, 6), v3(sd * 0.7, 0.3, -1), 30, 11, 5), 1], [sweep([[sd * 66, -78, 6], [sd * 80, -104, 12], [sd * 88, -132, 24], [sd * 84, -154, 42]], 11, 0.5, 4), 7]); }
  // arms: black under silver, and three long talons on each hand
  for (const [k, sd] of [[0, -1], [1, 1]]) {
    const A = arms[k], sh = v3(sd * 76, 68, -8), el = v3(sd * 112, 30, 6), wr = v3(sd * 118, -12, 36);
    A.push([seg(sh, el, 22, 17, 6), 0], [seg(sh.clone().lerp(el, 0.2), sh.clone().lerp(el, 0.78), 24, 19, 4, 0.4), 1], [bladeAt(el, v3(sd * 0.5, -0.1, -1), 30, 10, 4.4), 1]);
    A.push([seg(el, wr, 17, 13, 6), 0], [seg(el.clone().lerp(wr, 0.16), el.clone().lerp(wr, 0.86), 21, 16, 4, 0.4), 1], [seg(el.clone().lerp(wr, 0.2), el.clone().lerp(wr, 0.8), 0.8, 0.8, 4).translate(sd * 12, 0, 9), 8]);
    A.push([ico(16, wr, 0, [1.2, 0.9, 1.1]), 0]);
    for (const j of [-1, 0, 1]) { const b = wr.clone().add(v3(j * 10, -8, 10)); A.push([sweep([[b.x, b.y, b.z], [b.x + j * 12, b.y - 18, b.z + 18], [b.x + j * 16, b.y - 40, b.z + 24], [b.x + j * 17, b.y - 58, b.z + 12]], 6.4, 0.5, 4), 7]); }
    const t = wr.clone().add(v3(-sd * 9, 0, 6)); A.push([sweep([[t.x, t.y, t.z], [t.x - sd * 12, t.y - 10, t.z + 10], [t.x - sd * 16, t.y - 24, t.z + 8]], 4.2, 0.4, 4), 7]);
  }
  for (const o of HEADS) heads[o.i].push(...headParts(o));
  HORNS.forEach((h, j) => heads[HORNH[j]].push([sweep(h, j === 1 ? 8 : j === 0 || j === 4 ? 6.8 : 4.6, 0.5, 5, 26, 1.1), 3, HORNH[j]]));
  return { fans: fans.map((a, i) => mk(a, PIV.fan[i])), torso: mk(torso), bars: mk(bars), low: mk(low, PIV.low), arms: arms.map((a, i) => mk(a, PIV.arm[i])), heads: heads.map((a, i) => mk(a, PIV.head[i])) };
}

// ---------- how he is drawn
const BVS = `attribute float aS,aE,aH,aP; uniform float uDrop; varying vec3 vP,vN,vO; varying float vS,vH,vQ; void main(){ vec3 p=position; if(aS>9.5) p.y-=uDrop*66.; vO=p; vec4 q=modelMatrix*vec4(p,1.); vP=q.xyz; vN=mat3(modelMatrix)*normal; vS=aS; vH=aH; vQ=aP; gl_Position=projectionMatrix*viewMatrix*q; }`;
const BFS = `${HEAD}uniform vec3 uEye; uniform float uHorn,uOpen,uWarn,uLife,uHit,uTaut; varying vec3 vP,vN,vO; varying float vS,vH,vQ;
void main(){ float k=floor(vS+.5); if(k>9.5&&length(vO.xy)>29.4) discard;
  vec3 rp=vP-cameraPosition, V=-normalize(rp), N=normalize(vN); if(dot(N,V)<0.) N=-N; float nv=max(dot(N,V),0.);
  float eb=vH<-.5?1.:vH<.5?uEye.x:vH<1.5?uEye.y:uEye.z; vec3 al=vec3(.03), em=vec3(0.); float sp=70., gl=.45, me=0., rim=1.;
  if(k<.5){ vec2 q=vO.xy*.034+vO.z*.021; float n=tx(q).r*.62+tx(q*2.7+.37).g*.38, cr=smoothstep(.026,.0,abs(n-.5))*smoothstep(.35,.75,tx(vO.zy*.013+.2).b); al=vec3(.030,.029,.042); em=vec3(1.,.30,.05)*cr*(.55+.45*sin(uTime*1.1+vO.y*.04))*(.2+1.1*uLife); gl=.65; sp=120.; }
  else if(k<1.5){ float w=tx(vO.xy*.021+vO.z*.013).r; al=vec3(.50,.55,.66)*(.80+.32*w); gl=1.; sp=150.; me=1.; }
  else if(k<2.5){ al=vec3(.02,.03,.05); float f=nv*nv; em=mix(vec3(.10,.42,1.9),vec3(.75,1.25,3.1),f*f)*(1.+1.3*f)*eb*(1.+.12*sin(uTime*3.1+vH*2.)); gl=1.3; sp=300.; rim=.15; }
  else if(k<3.5){ al=mix(vec3(.76,.74,.72),vec3(.18,.17,.20),smoothstep(.2,1.,vQ)); gl=.9; sp=90.; me=.6; float h=uHorn*1.06, on=step(.01,uHorn)*mix(.15,1.,eb), fl=tx(vec2(vQ*3.-uTime*1.7,vO.x*.05+vO.z*.05)).r, lit=smoothstep(h,h-.08,vQ)*on; em=mix(vec3(2.4,.5,.07),vec3(3.2,2.1,.9),vQ*.6+fl*.4)*lit*(.65+.6*fl); em+=vec3(3.5,2.6,1.6)*exp(-pow((vQ-h)*15.,2.))*on*step(vQ,1.02); }
  else if(k<4.5){ float r=length(vO.xy)/29.6, a=atan(vO.y,vO.x), n=tx(vec2(a*.48+uTime*.05,r*.6-uTime*.22)).r*.6+tx(vec2(a*1.1-uTime*.08,r*1.4-uTime*.4)).g*.4, h=.8+.9*uOpen+.6*uWarn, sw=smoothstep(.25,.75,tx(vec2(a*.8-r*1.6+uTime*.3,r*.9-uTime*.5)).b); em=mix(vec3(2.8,.5,.05),vec3(3.4,1.6,.35),smoothstep(.9,.1,r)*.7+n*.3)*mix(.35+.9*n,.12+1.3*n*(.5+.8*sw),uOpen)*h; al=vec3(.04,.015,.01); rim=0.; }
  else if(k<5.5||k>9.5){ al=vec3(.05,.047,.05); gl=.55; sp=50.; me=.3; float hot=k>9.5?uWarn*(.65+.35*sin(uTime*13.))+.3*uOpen:uTaut*.7; em=vec3(2.2,.42,.06)*hot*(.7+.3*smoothstep(10.,-20.,vO.y)); }
  else if(k<7.5){ al=mix(vec3(.07,.07,.09),vec3(.84,.86,.92),smoothstep(.35,1.,vQ)); gl=1.; sp=140.; me=.8; }
  else { em=vec3(.16,.52,1.7)*(.75+.25*sin(uTime*2.+vO.y*.05))*(.25+1.1*uLife); al=vec3(.02,.04,.08); rim=.3; }
  vec3 Lk=normalize(vec3(-.40,.78,.48)), Ck=vec3(.62,.75,1.15), H=normalize(Lk+V), R=reflect(-V,N); float dk=max(dot(N,Lk),0.), du=max(-N.y,0.), ds=max(dot(N,uSun),0.); vec3 env=skyBase(R);
  vec3 c=al*(Ck*dk*.95+vec3(1.,.38,.12)*du*.85+uSunC*ds*.22+uAmb*.55+uHor*.12);
  c+=(Ck*pow(max(dot(N,H),0.),sp)*2.+uSunC*pow(max(dot(N,normalize(uSun+V)),0.),sp)*.5)*gl*mix(vec3(.05),al+.15,me)+env*al*me*.2+env*.03*gl*(1.-me);
  float fr=pow(1.-nv,3.); c+=(vec3(.25,.52,1.15)*(.45+.55*uLife)*1.3+vec3(1.,.42,.15)*du*.5)*fr*rim;
  c+=em+vec3(.6,.85,1.6)*uHit*.8*(.3+fr);
  gl_FragColor=vec4(fogged(c,rp*.45,vP.y+60.),0.); }`;
// the gate's bars: heavy iron, hot at the bottom like an old furnace. Only what is inside the triangle is drawn
const GVS = `uniform float uLift; varying vec3 vP,vN,vO; void main(){ vec3 p=position; p.y+=uLift*272.; vO=p; vec4 q=modelMatrix*vec4(p,1.); vP=q.xyz; vN=mat3(modelMatrix)*normal; gl_Position=projectionMatrix*viewMatrix*q; }`;
const GFS = `${HEAD}uniform float uHot; varying vec3 vP,vN,vO; void main(){ vec2 o=vO.xy; float R=163.; if(o.y<-R*.5||dot(o,vec2(.866,.5))>R*.5||dot(o,vec2(-.866,.5))>R*.5) discard;
  vec3 rp=vP-cameraPosition, V=-normalize(rp), N=normalize(vN); if(dot(N,V)<0.) N=-N; float nv=max(dot(N,V),0.); vec3 al=vec3(.10,.092,.09)*(.75+.5*tx(o*.031+vO.z*.1).r), Lk=normalize(vec3(-.4,.78,.48));
  vec3 c=al*(vec3(.66,.74,1.)*max(dot(N,Lk),0.)*.9+uAmb*.6+uSunC*max(dot(N,uSun),0.)*.25+vec3(1.,.4,.12)*max(-N.y,0.)*.7)+vec3(.66,.74,1.)*pow(max(dot(N,normalize(Lk+V)),0.),40.)*.35;
  float b=o.y+R*.5, heat=(exp(-b/26.)+.22*exp(-b/110.))*uHot; c+=vec3(2.8,.6,.08)*heat*(.75+.25*sin(uTime*3.+o.x*.1)); c+=vec3(.3,.5,1.)*pow(1.-nv,3.)*.35; gl_FragColor=vec4(fogged(c,rp*.7,vP.y+30.),0.); }`;
// the chain: links in a row, glowing where it is pulled tight
const CVS = `attribute float iU; varying vec3 vP,vN; varying float vU; void main(){ vec4 q=modelMatrix*instanceMatrix*vec4(position,1.); vP=q.xyz; vN=mat3(modelMatrix)*mat3(instanceMatrix)*normal; vU=iU; gl_Position=projectionMatrix*viewMatrix*q; }`;
const CFS = `${HEAD}uniform float uTaut; varying vec3 vP,vN; varying float vU; void main(){ vec3 rp=vP-cameraPosition, V=-normalize(rp), N=normalize(vN); if(dot(N,V)<0.) N=-N; float nv=max(dot(N,V),0.); vec3 Lk=normalize(vec3(-.4,.78,.48)); vec3 c=vec3(.10,.095,.10)*(vec3(.66,.74,1.)*max(dot(N,Lk),0.)+uAmb*.6+vec3(1.,.4,.12)*max(-N.y,0.)*.8)+vec3(.7,.8,1.)*pow(max(dot(N,normalize(Lk+V)),0.),50.)*.5;
  float pul=smoothstep(.55,1.,.5+.5*sin(vU*46.-uTime*10.)); c+=vec3(2.4,.5,.07)*uTaut*(.30+.9*pul)+vec3(.9,.18,.03)*.12; c+=vec3(.3,.5,1.)*pow(1.-nv,3.)*.3; gl_FragColor=vec4(fogged(c,rp*.6,vP.y+30.),0.); }`;
// a ball of fire
const FVS = `varying vec3 vP,vN,vO; void main(){ vec4 q=modelMatrix*vec4(position,1.); vP=q.xyz; vN=mat3(modelMatrix)*normal; vO=position; gl_Position=projectionMatrix*viewMatrix*q; }`;
const FFS = `${HEAD}uniform float uK; varying vec3 vP,vN,vO; void main(){ vec3 o=normalize(vO); float nv=abs(dot(normalize(vN),normalize(cameraPosition-vP))); float n=tx(vec2(atan(o.z,o.x)*.3+uTime*.4,o.y*.5-uTime*.9)).r*.6+tx(vec2(atan(o.x,o.y)*.5-uTime*.3,o.z*.7+uTime*.6)).g*.4; vec3 c=mix(vec3(2.6,.55,.06),vec3(4.,3.,1.9),pow(nv,1.5)*.75+n*.35)*(.75+.55*n)*uK; gl_FragColor=vec4(c,0.); }`;
// soft light, drawn flat to the camera and added on top
const LVS = `attribute vec4 iA,iC; varying vec4 vC; varying vec2 vU; varying float vF; uniform float uFog; void main(){ vec3 r=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]), u=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]); vec3 p=iA.xyz+(r*position.x+u*position.y)*iA.w; vU=position.xy; vC=iC; float D=distance(iA.xyz,cameraPosition); vF=exp(-pow(D*uFog,1.35)*.8); vec4 v=viewMatrix*vec4(p,1.); v.z+=iA.w*.5; gl_Position=projectionMatrix*v; }`;
const LFS = `varying vec4 vC; varying vec2 vU; varying float vF; void main(){ float d=length(vU); if(d>1.) discard; float a=vC.w>.5?exp(-d*d*9.)*1.6+exp(-d*3.)*.25:exp(-d*d*4.)*(1.-d); gl_FragColor=vec4(vC.rgb*a*vF,0.); }`;
// the flood. A sheet on the ground with a rolling front. uF: x, where it comes from and where its front is, half its width. uG: age, how hot, how tall the front, its length
const DVS = `${HEAD}uniform vec4 uF,uG; varying vec3 vP; varying vec2 vU; varying float vD,vR; void main(){ float u=position.x, v=position.y, z=mix(uF.y,uF.z,v), w=uF.w*(.22+.78*smoothstep(0.,.45,v))*(1.+.06*sin(v*31.+uG.x*1.3)); float x=uF.x+u*w; float g=land(vec2(x,-z)).x; float dF=(1.-v)*uG.w; float th=1.8+uG.z*exp(-dF/20.)*smoothstep(0.,5.,dF)*(1.-pow(abs(u),6.)); float D=distance(vec3(x,g,z),cameraPosition); vP=vec3(x,g+th*uG.y+.9+clamp((D-80.)*.03,0.,26.),z); vU=vec2(u,v); vD=dF; vR=v*uG.w; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`;
const DFS = `${HEAD}uniform vec4 uF,uG; varying vec3 vP; varying vec2 vU; varying float vD,vR; void main(){ float e=tx(vec2(vP.x*.013,vR*.011)).r; if(abs(vU.x)>.80+.2*e) discard; if(e*.9+.1<1.-uG.y) discard;
  vec2 q=vec2(vP.x*.020,vR*.018-uTime*.55); float n=tx(q).r*.6+tx(q*2.3+.3).g*.4, cr=smoothstep(.40,.62,n), front=exp(-vD/24.), heat=clamp(front*1.2+.35+.3*(1.-vU.y),0.,1.5)*uG.y;
  vec3 hot=mix(vec3(2.2,.45,.05),vec3(3.6,2.2,.8),front*.8+(1.-cr)*.3), crust=vec3(.06,.025,.02)*(uSunC*.3+uAmb*.8)+vec3(.9,.15,.02)*.2; vec3 c=mix(hot*heat,crust,cr*(1.-front*.9)*smoothstep(.2,1.,uG.y+.3)); c+=vec3(3.,2.,1.)*exp(-vD/5.)*.8*uG.y;
  gl_FragColor=vec4(fogged(c,(vP-cameraPosition)*.6,vP.y+30.),0.); }`;
// the lava falling out of him. uA top and its size, uB bottom
const PVS = `uniform vec4 uA,uB; varying vec3 vP; varying vec2 vU; void main(){ float u=.5-position.y, a=atan(position.x,position.z); vec3 c=mix(uA.xyz,uB.xyz,u*u)+vec3(0.,0.,uB.w)*sin(u*3.1416)*(1.-u*.5); float r=uA.w*(.65+.55*u+.15*sin(a*3.+u*9.)); vP=c+vec3(sin(a),0.,cos(a))*r; vU=vec2(a*.159+.5,u); gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`;
const PFS = `${HEAD}uniform vec4 uA; varying vec3 vP; varying vec2 vU; void main(){ float n=tx(vec2(vU.x*3.,vU.y*.9-uTime*1.6)).r*.6+tx(vec2(vU.x*7.+.3,vU.y*2.-uTime*2.4)).g*.4; if(n<.32+.2*vU.y) discard; vec3 c=mix(vec3(2.4,.55,.06),vec3(3.6,2.4,1.),smoothstep(.5,.85,n))*(.7+.4*n); gl_FragColor=vec4(fogged(c,(vP-cameraPosition)*.6,vP.y+30.),0.); }`;

// a wall of fire along the front of the flood, so you can see it coming over the hills
const WVS = `${HEAD}uniform vec4 uF,uG; varying vec2 vU; varying vec3 vP; void main(){ float u=position.x, v=position.y, x=uF.x+u*uF.w*(1.+.04*sin(u*20.+uG.x)), z=uF.z+sin(u*9.+uG.x*2.)*4.; float g=land(vec2(x,-z)).x, H=uG.z*3.4*(1.-pow(abs(u),4.))*(.7+.3*sin(u*13.+uG.x*3.)); vP=vec3(x,g+v*H,z); vU=vec2(u,v); gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`;
const WFS = `${HEAD}uniform vec4 uF,uG; varying vec2 vU; varying vec3 vP; void main(){ vec2 q=vec2(vP.x*.028,vU.y*1.1-uTime*1.7); float n=tx(q).r*.6+tx(q*2.1+.5).g*.4, a=smoothstep(.15+vU.y*.75,.85,n+.3*(1.-vU.y))*(1.-vU.y)*(1.-abs(vU.x))*uG.y; vec3 c=mix(vec3(2.6,.6,.08),vec3(3.2,2.2,.9),(1.-vU.y)*n)*a; float D=length(vP-cameraPosition); gl_FragColor=vec4(c*exp(-pow(D*uFog,1.35)*.8),0.); }`;

export class WardenView {
  constructor(V, w) {
    this.V = V; this.w = w; const v = (value) => ({ value }), sc = V.scene, put = (m, o = 1) => { m.frustumCulled = false; m.renderOrder = o; sc.add(m); return m; }, add = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor };
    const G = build(), u = this.u = { uEye: v(new V3()), uHorn: v(0), uOpen: v(0), uWarn: v(0), uLife: v(0), uHit: v(0), uTaut: v(0), uDrop: v(0) }, m = V.mat(BVS, BFS, { side: THREE.DoubleSide }, u);
    const root = this.root = new THREE.Group(), mesh = (g, p) => { const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 1; if (p) o.position.copy(p); root.add(o); return o; };
    this.torso = mesh(G.torso); this.bars = mesh(G.bars); this.low = mesh(G.low, PIV.low); this.arms = G.arms.map((g, i) => mesh(g, PIV.arm[i])); this.heads = G.heads.map((g, i) => mesh(g, PIV.head[i])); this.fans = G.fans.map((g, i) => mesh(g, PIV.fan[i])); sc.add(root); root.visible = false;
    // the gate: bars across the triangle, and a block on the ground the chain is fixed to
    const gp = []; for (let i = -10; i <= 10; i++) gp.push(new THREE.BoxGeometry(4.2, 280, 4.6).translate(i * 14.2, 50, 7)); for (const y of [-46, 24, 94, 164]) gp.push(new THREE.BoxGeometry(300, 4.6, 3.2).translate(0, y, 9.5)); for (let i = -10; i <= 10; i++) gp.push(new THREE.ConeGeometry(3.4, 14, 4).rotateX(Math.PI).translate(i * 14.2, -95, 7));
    const gg = new THREE.BufferGeometry(), pa = []; for (const g of gp) { const n = g.index ? g.toNonIndexed() : g; pa.push(...n.attributes.position.array); } gg.setAttribute('position', new THREE.Float32BufferAttribute(pa, 3)); gg.computeVertexNormals();
    this.gu = { uLift: v(1), uHot: v(0) }; this.grate = put(new THREE.Mesh(gg, V.mat(GVS, GFS, { side: THREE.DoubleSide }, this.gu)));
    this.stake = put(new THREE.Mesh(mk([[new THREE.TorusGeometry(9, 2.6, 6, 14), 5], [new THREE.BoxGeometry(26, 9, 16).translate(0, -10, 0), 5], [new THREE.CylinderGeometry(6, 9, 14, 6).translate(0, -16, 0), 0]]), m));
    // the chain
    const lk = new THREE.TorusGeometry(7, 2.3, 5, 10).scale(1.6, 1, 1).toNonIndexed(); lk.computeVertexNormals(); const NC = this.NC = 190; this.iu = new THREE.InstancedBufferAttribute(new Float32Array(NC), 1); lk.setAttribute('iU', this.iu); this.cu = { uTaut: v(0) }; this.chain = put(new THREE.InstancedMesh(lk, V.mat(CVS, CFS, { side: THREE.DoubleSide }, this.cu), NC)); this.chain.count = 0;
    // fire
    const fu = { uK: v(1) }, fg = new THREE.SphereGeometry(1, 22, 14); this.fm = V.mat(FVS, FFS, {}, fu); this.balls = Array.from({ length: 5 }, () => { const o = put(new THREE.Mesh(fg, this.fm)); o.visible = false; return o; });
    { const g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(2, 2); g.index = q.index; g.setAttribute('position', q.attributes.position); this.la = new THREE.InstancedBufferAttribute(new Float32Array(64 * 4), 4).setUsage(THREE.DynamicDrawUsage); this.lc = new THREE.InstancedBufferAttribute(new Float32Array(64 * 4), 4).setUsage(THREE.DynamicDrawUsage); g.setAttribute('iA', this.la); g.setAttribute('iC', this.lc); g.instanceCount = 0; this.lg = g; this.glow = put(new THREE.Mesh(g, V.mat(LVS, LFS, add)), 13); }
    // the flood and the fall of lava that feeds it
    { const n = 40, m2 = 90, P = [], I = []; for (let j = 0; j <= m2; j++) for (let i = 0; i <= n; i++) P.push(i / n * 2 - 1, Math.pow(j / m2, 0.8), 0); for (let j = 0; j < m2; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i; I.push(a, a + 1, a + n + 1, a + 1, a + n + 2, a + n + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); this.du = { uF: v(new THREE.Vector4()), uG: v(new THREE.Vector4()) }; this.sheet = put(new THREE.Mesh(g, V.mat(DVS, DFS, { side: THREE.DoubleSide }, this.du))); this.sheet.visible = false; }
    { const n = 48, m2 = 10, P = [], I = []; for (let j = 0; j <= m2; j++) for (let i = 0; i <= n; i++) P.push(i / n * 2 - 1, j / m2, 0); for (let j = 0; j < m2; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i; I.push(a, a + 1, a + n + 1, a + 1, a + n + 2, a + n + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); this.wall = put(new THREE.Mesh(g, V.mat(WVS, WFS, { ...add, side: THREE.DoubleSide }, this.du)), 12); this.wall.visible = false; }
    this.pu = { uA: v(new THREE.Vector4()), uB: v(new THREE.Vector4()) }; this.fall = put(new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 18, 24, true), V.mat(PVS, PFS, { side: THREE.DoubleSide }, this.pu))); this.fall.visible = false;
    this.o3 = new THREE.Object3D(); this.tv = new V3(); this.done = false; this.hide();
  }
  hide() { this.wall.visible = this.root.visible = this.grate.visible = this.stake.visible = this.chain.visible = this.sheet.visible = this.fall.visible = false; this.balls.forEach((b) => { b.visible = false; }); this.lg.instanceCount = 0; }
  // where a point of the world is drawn
  z(s) { return -(s - this.V.O); }
  update(st, dt) {
    const w = this.w, V = this.V, u = this.u, T = V.time; if (w.st === 'off' || !w.b) { if (this.root.visible || this.grate.visible) this.hide(); this.done = false; return; }
    if (w.done && !this.done) { V.maps.forEach((m) => { m.x = null; }); V.panFull = true; } this.done = w.done;
    if (w.see) V.ship.visible = false;
    // the cloud opens round him
    const B = w.b, r = this.root; r.visible = true; { const U = V.U, n = U.uHoleN.value | 0; if (n < 8) { U.uHole.value[n].set(B.x, B.s - V.O, 560, 1); U.uHoleN.value = n + 1; } } r.position.set(B.x, B.y, this.z(B.s)); r.rotation.set(B.lean, B.yaw, Math.sin(T * 0.37) * 0.015, 'YXZ'); r.scale.setScalar(K);
    // heads look at you, nod a little, and hang when asleep
    const p = st.p; this.heads.forEach((h, i) => { const s = w.sl[i], sd = i - 1, br = Math.sin(T * 0.8 + i * 1.7) * 0.04; h.rotation.set(-0.10 * Math.min(1, w.horn * 1.4) + 0.62 * s + br + w.reach * 0.12 * (1 - s), sd * (0.22 - 0.1 * w.horn) * (1 - s * 0.4), -sd * 0.28 * s + sd * 0.04 * Math.sin(T * 0.5 + i), 'YXZ'); });
    this.arms.forEach((a, i) => { const sd = i ? 1 : -1, k = w.arm, re = w.reach; a.rotation.set(-0.9 * re - 0.25 * Math.max(0, k) + Math.sin(T * 0.6 + i) * 0.04, -sd * 0.35 * re, sd * (0.55 * Math.max(0, k) - 0.25 * Math.min(0, k)) + sd * 0.03 * Math.sin(T * 0.9 + i)); });
    this.fans.forEach((f, i) => { const sd = i ? 1 : -1, k = Math.min(1, w.horn * 1.3) * 0.5 + w.taut * 0.25 - Math.max(0, -w.arm) * 0.4; f.rotation.set(0.05 * Math.sin(T * 0.5 + i) - 0.2 * w.reach, 0, -sd * (k * 0.42 - 0.04 + 0.03 * Math.sin(T * 0.7 + i))); }); // the blades on his back fan out when he is angry
    this.low.rotation.set(0.10 * Math.sin(T * 0.45) - 0.25 * w.reach, 0, 0.06 * Math.sin(T * 0.33)); this.bars.position.set(0, 0, 0);
    const eye = (i) => w.aw[i] * (1 - w.sl[i]) * (w.st === 'sleep' ? 0.04 + 0.03 * Math.sin(T * 1.3 + i) : 1) + 0.06 * (w.st === 'sleep' ? 1 : 0);
    u.uEye.value.set(eye(0), eye(1), eye(2)).multiplyScalar(1 + 0.6 * w.horn + 0.8 * w.taut * (w.act && w.act.k === 'lunge' ? 1 : 0)); u.uHorn.value = w.horn; u.uOpen.value = w.open; u.uWarn.value = w.warn; u.uLife.value = w.life; u.uHit.value = w.hitT * w.hitT; u.uTaut.value = w.taut; u.uDrop.value = ease(w.bars);
    r.updateMatrixWorld(true);
    // the gate
    const po = V.po, G = w.gate; this.grate.visible = this.stake.visible = !!po; if (po) { this.grate.position.set(po.x, po.y + 62, this.z(po.s)); this.gu.uLift.value = 1 - G.bars; this.gu.uHot.value = 0.35 + 0.65 * G.bars; }
    // the chain, from the ring on his back down to the block in front of the gate
    const A = this.tv.set(0, 56, -66).applyMatrix4(this.torso.matrixWorld).clone(), gs = G.s - 16, gx = G.x, Bz = new V3(gx, height(gx, gs) + 7, this.z(gs)); this.stake.position.copy(Bz); this.stake.rotation.set(0, 0, 0); this.chainAt(A, Bz, w);
    // light
    const L = []; for (let i = 0; i < 3; i++) { const e = eye(i); if (e > 0.02) { const o = HEADS[i], q = this.tv.set(o.c.x - PIV.head[i].x, o.c.y + o.h * 0.02 - PIV.head[i].y, o.c.z + o.d / 2 + 6 - PIV.head[i].z).applyMatrix4(this.heads[i].matrixWorld); L.push([q.x, q.y, q.z, (24 + 10 * w.horn) * K * Math.min(1.4, e), 0.3 * e, 0.75 * e, 2.2 * e, 1], [q.x, q.y, q.z, 70 * K * Math.min(1.4, e), 0.03 * e, 0.09 * e, 0.3 * e, 0]); } }
    { const g = w.at(0, 70, -70); L.push([g.x, g.y, this.z(g.s), 330 * K, 0.03 * (0.3 + w.life), 0.08 * (0.3 + w.life), 0.26 * (0.3 + w.life), 0]); } // a cold light behind him, so he stands out from the fire
    const cr = w.at(...CROWN), cz = this.z(cr.s); if (w.horn > 0.02) { const k = clamp((w.horn - 0.55) / 0.45, 0, 1), a = w.act; L.push([cr.x, cr.y, cz, (16 + 60 * k) * K, 2.4 * k, 1.0 * k, 0.28 * k, 1], [cr.x, cr.y, cz, (80 + 120 * k) * K, 0.6 * w.horn, 0.16 * w.horn, 0.02, 0]); this.ball(4, cr.x, cr.y, cz, k * k * 18 * K * (a && a.k === 'fire' && a.i >= a.n ? 0 : 1)); for (let j = 0; j < 5 && dt > 0; j++) this.sparkHorn(w, j); } else this.balls[4].visible = false;
    const bl = w.at(0, 0, 18), bz = this.z(bl.s), hb = w.open * 1.3 + w.warn * 0.6; if (hb > 0.02) L.push([bl.x, bl.y, bz, 70 * K * (0.6 + 0.4 * hb), 1.6 * hb, 0.5 * hb, 0.08 * hb, 0], [bl.x, bl.y, bz, 26 * K, 1.4 * w.open, 0.8 * w.open, 0.3 * w.open, 1]);
    if (po && G.bars > 0.05) L.push([po.x, po.y - 18, this.z(po.s) + 12, 160, 0.30 * G.bars, 0.07 * G.bars, 0.01, 0]);
    // fireballs
    w.balls.forEach((o, i) => { if (i > 3) return; const k = o.boom ? Math.max(0, 1 - o.boom * 5) : 1, z = this.z(o.s); this.ball(i, o.x, o.y, z, 16 * K * (o.boom ? 1 + o.boom * 4 : 1) * k); if (k > 0.01) L.push([o.x, o.y, z, 130 * k, 1.5 * k, 0.45 * k, 0.06 * k, 0], [o.x, o.y, z, 44 * k, 2.6 * k, 1.6 * k, 0.6 * k, 1]); if (!o.boom && dt > 0) for (let j = 0; j < 12; j++) { const c = Math.random() < 0.65 ? new V3(2.6, 0.8, 0.14) : new V3(0.22, 0.18, 0.18), b = Math.random() * dt; V.part(o.x - o.vx * b + rnd(-7, 7), o.y - o.vy * b + rnd(-7, 7), o.s - o.vs * b + rnd(-7, 7), rnd(-10, 10), rnd(-4, 12), o.vs * 0.12 + rnd(-6, 6), c, c.x > 1 ? 0 : 0.8, c.x > 1 ? rnd(5, 11) : rnd(10, 20), rnd(0.5, 1.2), -6, 4); } });
    for (let i = w.balls.length; i < 4; i++) this.balls[i].visible = false;
    this.lava(w, dt, L);
    const n = Math.min(64, L.length); for (let i = 0; i < n; i++) { const q = L[i]; this.la.setXYZW(i, q[0], q[1], q[2], q[3]); this.lc.setXYZW(i, q[4], q[5], q[6], q[7]); } this.lg.instanceCount = n; this.la.needsUpdate = this.lc.needsUpdate = true;
  }
  ball(i, x, y, z, r) { const b = this.balls[i]; b.visible = r > 0.05; if (!b.visible) return; b.position.set(x, y, z); b.scale.setScalar(r); b.rotation.set(this.V.time * 0.7, this.V.time * 1.1, 0); }
  sparkHorn(w, j) { const h = HORNS[[0, 4, 1, 2, 3][j]], hi = HORNH[[0, 4, 1, 2, 3][j]]; if (w.sl[hi] > 0.5) return; const f = clamp(w.horn, 0, 1) * (h.length - 1), k = Math.floor(f), a = h[Math.min(k, h.length - 1)], b = h[Math.min(k + 1, h.length - 1)], q = f - k, c = w.at(lerp(a[0], b[0], q), lerp(a[1], b[1], q), lerp(a[2], b[2], q)); if (Math.random() < 0.5) this.V.part(c.x + rnd(-3, 3), c.y, c.s, rnd(-6, 6), rnd(8, 26), rnd(-5, 5), new V3(2.6, 0.9, 0.15), 0, rnd(1.5, 3.5), rnd(0.3, 0.7), -10); }
  chainAt(A, Bz, w) { const d = A.distanceTo(Bz), Lr = Math.max(d, 560), sag = Math.sqrt(Math.max(0, Lr * Lr - d * d)) * 0.42, n = Math.min(this.NC, Math.ceil(d / 8.6) + 2), M = this.o3, P = [], V = this.V;
    for (let i = 0; i <= 40; i++) { const t = i / 40, q = A.clone().lerp(Bz, t); q.y -= sag * 4 * t * (1 - t); const g = height(q.x, V.O - q.z) + 3; if (q.y < g) q.y = g; P.push(q); }
    const C = new THREE.CatmullRomCurve3(P), len = C.getLength(), cnt = Math.min(this.NC, Math.floor(len / 19)); for (let i = 0; i < cnt; i++) { const t = (i + 0.5) / cnt, p = C.getPointAt(t), tg = C.getTangentAt(t); M.position.copy(p); M.quaternion.setFromUnitVectors(new V3(1, 0, 0), tg); M.rotateX(i % 2 ? Math.PI / 2 : 0); M.scale.setScalar(1); M.updateMatrix(); this.chain.setMatrixAt(i, M.matrix); this.iu.array[i] = t; }
    this.chain.count = cnt; this.chain.visible = cnt > 0; this.chain.instanceMatrix.needsUpdate = this.iu.needsUpdate = true; this.cu.uTaut.value = Math.max(w.taut, sag < 30 ? 0.3 : 0); void n; }
  lava(w, dt, L) {
    const V = this.V, f = w.flood, pour = w.pour && w.open > 0.3; this.fall.visible = !!pour; let top = null;
    if (pour) { top = w.at(0, -22, 18); const g = height(top.x, top.s - 30); this.pu.uA.value.set(top.x, top.y, this.z(top.s), 9 * K); this.pu.uB.value.set(top.x, g + 1, this.z(top.s - 34), 26); L.push([top.x, (top.y + g) / 2, this.z(top.s) + 14, 80, 0.9, 0.25, 0.03, 0]); if (dt > 0) for (let i = 0; i < 6; i++) V.part(top.x + rnd(-12, 12), g + 2, top.s - 34 + rnd(-12, 12), rnd(-20, 20), rnd(10, 40), rnd(-20, 20), new V3(2.4, 0.7, 0.1), 0, rnd(2, 5), rnd(0.4, 0.9), 40); }
    this.sheet.visible = this.wall.visible = !!f; if (!f) return; const len = Math.max(1, f.src - f.f); this.du.uF.value.set(f.x, this.z(f.src), this.z(f.f), f.w); this.du.uG.value.set(f.t, f.k, f.H, len);
    if (dt > 0 && f.k > 0.3) { const gF = height(f.x, f.f); for (let i = 0; i < 16; i++) { const x = f.x + rnd(-1, 1) * f.w * 0.8, g = height(x, f.f); V.part(x, g + rnd(2, f.H), f.f - rnd(0, 6), rnd(-10, 10), rnd(10, 40), -f.v * 0.3 + rnd(-10, 10), i % 3 ? new V3(2.6, 0.8, 0.12) : new V3(0.22, 0.16, 0.15), i % 3 ? 0 : 0.85, i % 3 ? rnd(2, 5) : rnd(8, 16), rnd(0.4, 1.1), i % 3 ? 30 : -4, i % 3 ? 0 : 4); } L.push([f.x, gF + f.H * 0.6, this.z(f.f), f.w * 1.1, 0.9 * f.k, 0.25 * f.k, 0.03, 0]); }
  }
  // what the flight does when he does something: sparks, a shake, a flash. Returns [shake, flash]
  fx(n, d, p) {
    const V = this.V, w = this.w, F = (x, y, s, k = 1) => Math.max(0.15, 1 - Math.hypot(x - p.x, s - p.s) / (900 * k)); if (!d) return [0, 0];
    if (n === 'wd_lock') { for (let i = -6; i <= 6; i++) V.burst(d.x + i * 22, d.y + 4, d.s, 14, 40, new V3(2.6, 1.0, 0.2), 0, 2.4, 1.1, 0, 50); V.pulse(d.x, d.s, 1.6, 140); return [0.9 * F(d.x, d.y, d.s, 1.6), 0.25]; }
    if (n === 'wd_eye') return [0.15, 0.05]; if (n === 'wd_wake') return [0.3, 0];
    if (n === 'wd_leap') { V.pulse(d.x, d.s, 1.2, 120); return [0.5, 0.15]; }
    if (n === 'wd_fire') { V.burst(d.x, d.y, d.s, 50, 40, new V3(2.6, 1.0, 0.2), 0, 3, 0.8, -60, 0); return [0.25, 0.15]; }
    if (n === 'wd_boom') { const k = F(d.x, d.y, d.s, 0.6); V.burst(d.x, d.y, d.s, 90, 55, new V3(2.6, 0.9, 0.15), 0, 3.6, 1.0, 0, 20); V.burst(d.x, d.y, d.s, 40, 30, new V3(0.22, 0.17, 0.16), 0.85, 12, 1.8, 0, -6, 6); V.pulse(d.x, d.s, 1.4, 110); return [1.4 * k, 0.5 * k]; }
    if (n === 'wd_warn' || n === 'wd_charge' || n === 'wd_rear') return [0.12, 0];
    if (n === 'wd_bars') { V.burst(d.x, d.y - 20, d.s, 60, 34, new V3(2.6, 1.0, 0.2), 0, 2.6, 1.2, 0, 40); return [0.5, 0.2]; }
    if (n === 'wd_pour' || n === 'wd_flood') { V.pulse(d.x, d.s, 1.8, 120); return [0.6, 0.25]; }
    if (n === 'wd_wave') { if (d.near) V.burst(p.x, p.y - 4, p.s, 50, 40, new V3(2.6, 0.9, 0.12), 0, 3, 0.8, p.vs * 0.5, 30); return [d.near ? 1.1 : 0.5, d.near ? 0.5 : 0.2]; }
    if (n === 'wd_lunge') return [0.8, 0.45]; if (n === 'wd_snap') return [d.hit ? 0.9 : 0.5, 0.2];
    if (n === 'wd_hit') { V.burst(d.x, d.y, d.s, 160, 70, new V3(2.8, 1.4, 0.4), 0, 3.4, 1.4, p.vs * 0.4, 10); V.burst(d.x, d.y, d.s, 90, 60, new V3(0.5, 1.0, 2.8), 0, 3, 1.6, p.vs * 0.4, 0); for (const [k, v] of [[2.4, 260], [1.6, 160]]) V.pulse(d.x, d.s, k, v); return [2.2, 1.8]; }
    if (n === 'wd_sleep') { V.burst(d.x, d.y, d.s, 120, 50, new V3(0.5, 1.0, 2.8), 0, 3, 2.4, 0, -4); for (const [k, v] of [[2.8, 320], [1.8, 200]]) V.pulse(d.x, d.s, k, v); return [1.6, 1.4]; }
    if (n === 'wd_open') { V.burst(d.x, d.y + 30, d.s, 60, 20, new V3(2.2, 1.0, 0.3), 0, 2.4, 2.4, 0, -10); return [0.3, 0.3]; }
    void w; return [0, 0];
  }
}

// the buttons on the page that shows him on his own
export function seeUI(w, sf, wake) {
  const d = document.createElement('div'); d.id = 'wdSee'; d.style.cssText = 'position:fixed;left:50%;bottom:14px;transform:translateX(-50%);display:flex;flex-wrap:wrap;justify-content:center;gap:6px;z-index:60;font:500 13px system-ui,sans-serif;max-width:96vw';
  for (const [t, k] of [['Idle', 'idle'], ['Horn fire', 'fire'], ['Flood', 'flood'], ['Lunge', 'lunge'], ['Lock gate', 'lock'], ['Open gate', 'open'], ['Asleep', 'sleep']]) { const b = document.createElement('button'); b.textContent = t; b.style.cssText = 'padding:8px 12px;border-radius:9px;border:1px solid #9cc4ff66;background:#0c0f1acc;color:#dfe8ff;cursor:pointer'; b.onclick = () => { wake(); w.cmd(k, sf.s.p); }; d.append(b); }
  document.body.append(d);
}
