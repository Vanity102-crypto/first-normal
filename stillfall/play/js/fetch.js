// The Fetch. In the old Irish stories it is your own double, seen by somebody, or by you. This one is as wide as a valley and black, and it hangs in front of the light in Horizon.
// What it is for: it is the only thing in the game made out of your own flight. It does what you did, a moment later and a hundred times the size.
// It never attacks. You find out what it is by moving. A stone with one narrow gap in it stands ahead: if you line up with the gap, so does it, and it does not fit.
// Everything here is plain numbers. How it looks is fetchview.js, what it sounds like is raresnd.js.
import { height } from './terrain.js';
import { slide, DT } from './sim.js';
import { pathX } from './course.js';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ss = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }, mix = (a, b, t) => a + (b - a) * t;
export const HS = 104, SPAN = 4.1 * HS, AHEAD = 860, LATE = 1.55, COME = 5.6; // one of your metres is this many of its. Half as wide as it is. How far ahead it keeps. How late it is. How long it takes to go over you
export const STONE = { gap: 31, w: 150, d: 58, h: 660 }; // the cloven stone: half the gap, how wide each half is, how thick, how high
// the broken edge, the same line on both halves, as on anything that was once one piece. Used for what you see and for what you hit
export const jag = (y) => 9 * Math.sin(y * 0.0121 + 0.7) + 5 * Math.sin(y * 0.0313 + 2.1) + 2.2 * Math.sin(y * 0.083);
export const inner = (y, sd) => STONE.gap + sd * jag(y) * 0.55 + 7 * ss((y - 380) / 280); // from the middle of the gap to the stone, on each side
export const outer = (y) => STONE.gap + STONE.w * (1 - 0.42 * ss(y / STONE.h) * (y / STONE.h)) + 14 * Math.max(0, 1 - y / 90);
const RISE = 0.98; // how far it leans back once it is in its place. It does not need to fly to stay up, so it hangs there like a blade on a wall, and you see the whole spread of it
const N = Math.ceil(LATE / DT) + 8;

export class Fetch {
  static id = 'fetch'; static world = 5;
  constructor() { this.h = new Float32Array(N * 6); this.stone = null; this.stop(); }
  stop() { this.st = 'off'; this.T = 0; this.dec = null; this.sd = 0; this.dark = 0; this.stone = null; this.lands = []; this.rolls = []; this.jets = []; this.spin = 0; this.surge = 0; }
  // room for it: from where it comes to a little past the stone
  plan(s0, L, R, items) {
    let best = null; for (let i = 0; i < 24; i++) { const S = s0 + 3250 + R() * 1250, x = pathX(S), g = Math.min(...[-150, -75, 0, 75, 150].map((d) => height(x + d, S))), g1 = height(x, S), up = height(pathX(S - 260), S - 260); let hi = 0; for (let d = 60; d < 900; d += 60) hi = Math.max(hi, height(pathX(S - d), S - d) - g1); const v = -Math.max(0, hi - 25) - Math.abs(g1 - g) * 0.5 - Math.abs(up - g1) * 0.2; if (!best || v > best.v) best = { v, S, x, g }; }
    const { S, x, g } = best; return { S, x, g, end: S + 400, from: S - 3150, must: S - 2600, last: S - 2250, a: S - 3250 }; }
  // what may not be there: whatever would fight for your attention or stand in its way, for as long as it is up
  static room(o, q) { const s = o.cs ?? o.s; if (s < q.a - (o.t === 'worm' ? 500 : 0) || s > q.S + 330) return false; const off = Math.abs((o.x ?? 0) - pathX(o.s));
    if (o.t === 'worm' || o.t === 'beam') return true; if (o.big && o.t === 'beast') return off < 420; if (o.t === 'ruin') return Math.abs(o.x - q.x) < 330 && Math.abs(o.s - q.S) < 190 || off < 330 && o.h > 70 && o.s > q.S - 2300; if (o.t === 'lift' || o.t === 'spire' || o.t === 'stone' || o.t === 'beast' || o.t === 'gate') return Math.abs(o.s - q.S) < 210; return false; }
  start(c, q) { const p = c.p; this.stop(); this.st = 'come'; this.q = q; this.stone = { x: q.x, g: q.g - 14, s: q.S, hit: 0, lean: 0 }; this.p = p; for (let i = 0; i < N; i++) this.log(p, i); this.hi = 0;
    this.x = p.x * 0.6 + pathX(p.s) * 0.4 - 26; this.y = p.y + 210; this.s = p.s - 720; this.vx = 0; this.vy = 0; this.vs = p.vs; this.pit = 0; this.bank = 0; this.yaw = 0; this.open = 1; this.lastDip = -9; this.dip = null; this.whole = true; this.k = 0; this.a0 = p.t; c.ev('xr_come', { id: 'fetch', s: p.s, x: p.x }); }
  log(p, i) { const h = this.h, k = i * 6; h[k] = p.x - pathX(p.s); h[k + 1] = p.y - height(p.x, p.s); h[k + 2] = p.vx; h[k + 3] = p.vy; h[k + 4] = p.fall ? 0 : 1; h[k + 5] = p.vs; }
  hear(n, d, p) { if (this.st === 'off' || !this.whole) return; const t = this.T; if (n === 'clean' || n === 'land' || n === 'thud') this.lands.push({ t: t + LATE + 0.45, k: n === 'land' ? 0.7 : 1 }); else if (n === 'roll') this.rolls.push({ t: t + LATE, d: p.rollD }); else if (n === 'jet') this.jets.push({ t: t + LATE, k: d.sup ? 1 : d.k }); }
  // before it comes the stone is already standing out there. It is only a stone
  idle(dt, c, q) { this.stone ||= { x: q.x, g: q.g - 14, s: q.S, hit: 0, lean: 0 }; }
  missed() { this.stone = null; }
  step(dt, c) {
    const p = c.p, ev = c.ev; this.p = p; this.T += dt; const T = this.T, st = this.stone; this.log(p, this.hi); this.hi = (this.hi + 1) % N; const h = this.h, k = this.hi * 6; // the oldest there is: you, that long ago
    if (this.whole) this.fly(dt, c, h, k); else { this.Tb += dt; st.lean = 0.030 * (1 - Math.exp(-this.Tb * 3) * Math.cos(this.Tb * 7)); }
    // how much of the light it takes away: as it goes over you, and less once it hangs in front of the sun
    const over = Math.exp(-((((this.s - p.s) - 60) / 300) ** 2)) * (this.st === 'come' ? 1 : 0), front = this.whole ? 0.32 * ss((this.s - p.s) / 600) : 0; this.dark += (Math.max(over, front) - this.dark) * (1 - Math.exp(-dt * (this.whole ? 3.5 : 7)));
    this.touch(p, ev); if (p.s > st.s + 620 && this.st !== 'come' && this.st !== 'echo' || p.s > st.s + 1500 || p.s < st.s - 5000) { ev('xr_done', { id: 'fetch' }); this.stop(); } }
  fly(dt, c, h, k) {
    const p = c.p, T = this.T, ev = c.ev, e = (r) => 1 - Math.exp(-dt * r), S = this.stone.s; let gap = AHEAD;
    // coming: from behind and over you, faster than anything that size should be, and then it slows down until it only keeps ahead
    if (this.st === 'come') { const u = ss(T / COME); gap = mix(-720, AHEAD, u * u * 0.35 + u * 0.65); if (T > COME) { this.st = 'echo'; ev('xr_settle', { s: this.s }); } }
    for (const j of this.jets) if (!j.done && T > j.t) { j.done = 1; this.surge = Math.max(this.surge, 0.4 + 0.6 * j.k); ev('xr_jet', { k: j.k }); } this.surge = Math.max(0, this.surge - dt * 0.55); gap += 190 * ss(this.surge * 1.4);
    if (this.st === 'leave') gap = AHEAD + 90 * (T - this.tl) ** 1.6; // it goes on without you, into the light
    this.vs += ((p.s + gap - this.s) * 2.2 + (p.vs - this.vs) * 2.6) * dt; if (this.st === 'come') { this.s = p.s + gap; this.vs = p.vs + 260 * (1 - Math.abs(2 * T / COME - 1)); } else this.s += this.vs * dt;
    const gx = pathX(this.s), g = Math.max(height(this.x, this.s), height(this.x - 150, this.s + 40), height(this.x + 150, this.s + 40)), left = S - this.s, me = h[k], full = ss(T / COME * 1.2 - 0.2);
    // what you did, a moment ago
    let tx = gx + clamp(me * 2.4, -290, 290), up = 250 + clamp(h[k + 1] * 2.2, 0, 330), bk = clamp(-h[k + 2] * 0.0215, -0.95, 0.95), pt = clamp(Math.atan2(h[k + 3], h[k + 5]) * 0.9 + RISE, 0.35, 1.45), op = h[k + 4];
    // the stone is ahead of it. It goes where you went, so if you were on the line of the gap it is too, and it is far too wide
    if (this.st === 'echo' && left < 1000 && this.dec == null) { this.dec = Math.abs(p.x - this.stone.x) < 74 || Math.abs(me + gx - this.stone.x) < 74 ? 1 : 0; ev('xr_line', { on: this.dec }); }
    if (this.dec === 1 && left < 900) { const w = ss((900 - left) / 520); tx = mix(tx, this.stone.x, w); up = mix(up, this.stone.g + 268 - g, w); bk *= 1 - w; op = Math.max(op, w); pt = mix(pt, 0.80, w); }
    if (this.dec === 0) { const w = ss((900 - left) / 640), sd = this.sd ||= Math.sign(this.x - this.stone.x) || 1; tx = mix(tx, this.stone.x + sd * 640, w); up = mix(up, 420, w); if (left < -60 && this.st === 'echo') { this.st = 'leave'; this.tl = T; ev('xr_leave', {}); } if (this.st === 'leave') { tx = gx * 0.4; up = 420 + 60 * (T - this.tl); } }
    // your landing, in its size. It starts to come down before it has to be down, as something that heavy would
    if (!this.dip && (this.st === 'echo') && left > 760) { const l = this.lands.find((q) => !q.done && q.t > T && q.t - T < 1.5); if (l && l.t - this.lastDip > 3.6) { l.done = 1; this.dip = { t0: T, t1: l.t, y0: this.y, k: l.k }; ev('xr_fall', { t: l.t - T }); } }
    this.lands = this.lands.filter((q) => q.t > T);
    let ty = g + up; if (this.dip) { const d = this.dip, u = (T - d.t0) / (d.t1 - d.t0), low = g + 92; if (u < 1) { this.y = mix(this.y, mix(d.y0, low, u * u), ss(u * 3)); this.vy = -(d.y0 - low) * 2 * u / (d.t1 - d.t0); pt = -0.34 * ss(u * 1.6); op = 1 - ss(u * 2.4); ty = null; } else { if (!d.hit) { d.hit = 1; this.lastDip = T; this.vy = 74; ev('xr_slam', { x: this.x, s: this.s + 40, g, k: d.k, d: this.s - p.s }); } const a = T - d.t1; op = ss(a * 1.6); pt = mix(0.5, RISE, ss(a / 2.2)); if (a > 2.6) this.dip = null; } }
    this.vx += ((tx - this.x) * 3.0 - this.vx * 3.1) * dt; this.x += this.vx * dt; if (ty != null) { this.vy += ((ty - this.y) * (this.dip ? 0.8 : 2.0) - this.vy * (this.dip ? 0.9 : 2.5)) * dt; this.y += this.vy * dt; if (this.st === 'come') this.y = Math.max(this.y, p.y + 185); } this.y = Math.max(this.y, g + 90);
    // a roll of yours takes it a long time
    const r = this.rolls.find((q) => q.t < T); if (r) { const u = (T - r.t) / 1.7; if (!r.said) { r.said = 1; ev('xr_roll', {}); } this.spin = -r.d * 6.2832 * ss(u); if (u >= 1) { this.rolls.splice(this.rolls.indexOf(r), 1); this.spin = 0; } }
    this.bank += (bk * full - this.bank) * e(2.0); this.pit += (pt * ss((T - COME * 0.62) / 2.4) - this.pit) * e(this.dip ? 3.4 : 1.7); this.yaw += (clamp(-this.vx * 0.0016, -0.4, 0.4) - this.yaw) * e(2); this.open += (op - this.open) * e(2.3);
    if (this.dec === 1 && left < 60) { this.whole = false; this.st = 'broken'; this.Tb = 0; this.stone.hit = 1; ev('xr_break', { x: this.x, y: this.y, s: this.s, v: this.vs }); } }
  // the two halves of the stone are stone. You go round them, or between them
  touch(p, ev) {
    const o = this.stone; if (!o || Math.abs(p.s - o.s) > 120) { if (o && this.st === 'broken' && !this.thru && p.s > o.s) { this.thru = 1; } return; } const y = p.y - o.g; if (y > STONE.h + 4) return;
    const PAD = 3.2; for (const sd of [-1, 1]) { const a = inner(y, sd) - PAD, b = outer(y) + PAD, u = (p.x - o.x) * sd, d = STONE.d / 2 + PAD, w = p.s - o.s; if (u < a || u > b || Math.abs(w) > d) continue; const pi = u - a, po = b - u, pf = w + d; const fresh = o.t == null || p.t - o.t > 0.6;
      if (pi < pf && pi <= po) slide(p, -sd, 0, 0, pi, -sd, 0.97); else if (po < pf) slide(p, sd, 0, 0, po, sd, 0.97); else slide(p, 0, 0.1, -1, pf, pi < po ? -sd : sd, fresh ? 0.86 : 1); if (fresh) ev('xr_knock', { x: p.x, s: p.s }); o.t = p.t; }
    if (!this.thru && p.s > o.s && Math.abs(p.x - o.x) < STONE.gap + 8) { this.thru = 1; if (this.st === 'broken') { p.water = 1; p.vio = 1; p.boost = Math.max(p.boost, 1.6); p.vs += 34; ev('xr_thru', { x: p.x, y: p.y, s: p.s }); } } }
}
