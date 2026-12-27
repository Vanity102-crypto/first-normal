// The wings touching the world, for real. Every step of the flight the wings you are wearing (their own mesh, whatever shape you fly as) are
// put where you are, at the bank they were drawn at, and a handful of points on each one (the tip, the front edge, the back edge, the belly
// and the top, at four places along it) are tested against the ground you can see and the water on it. Between steps the points are swept,
// so at full speed a crest can not slip between two of them. Where a wing goes in, how deep, how fast and at what angle then drive all of it:
// the groove it cuts (drawn along the exact path it took), what it throws and which way, how the flight answers, and what it sounds like.
import { height, crest, slope } from './terrain.js';
const DT = 1 / 120; // sim.js's step
import { Vector3 } from './three.module.js';
import { above } from './tide.js';
import { BEASTS } from './sim.js'; // the animals' bodies, the same ones the flight bumps into // the top of a made level's water, where it has one
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
// what each ground does when a wing goes into it. drag: how much it holds on, grip: how much of the groove stays, throw: how much flies,
// up: how high it goes, hang: how long the dust hangs, skip: how much it throws the wing back up (water and rock do, sand takes it in)
export const GROUND = {
  sand: { drag: 1, grip: 1, throw: 1, up: 1, hang: 1, skip: 0.15 },
  snow: { drag: 0.8, grip: 1.15, throw: 1.25, up: 1.3, hang: 1.8, skip: 0.1 },
  ash: { drag: 0.9, grip: 0.95, throw: 1.1, up: 1.15, hang: 1.5, skip: 0.1 },
  grass: { drag: 1.1, grip: 0.55, throw: 0.55, up: 0.8, hang: 0.5, skip: 0.25 },
  rock: { drag: 1.3, grip: 0.18, throw: 0.35, up: 0.7, hang: 0.6, skip: 0.6 },
  water: { drag: 0.55, grip: 0, throw: 1.3, up: 1.5, hang: 0.7, skip: 0.8 },
};
// which ground each world is: Amber, Tide, Bloom, Cinder, Hush, Horizon, Lull, Crown, Shelf, Squall, Vigil. The water worlds are found by their look
const BY = ['sand', 'sand', 'sand', 'ash', 'snow', 'sand', 'grass', 'sand', 'rock', 'sand', 'rock', 'sand', 'water', 'water', 'sand']; // and Made, River, Still (its lake), Fathom (its floor)
// a few points on a wing's own mesh, picked once for each shape: the tip, and at four places along it the front, back, bottom and top
const PICK = new WeakMap();
function pick(geo) {
  let P = PICK.get(geo); if (P) return P; const a = geo.attributes.position.array, n = a.length / 3; let x0 = 1e9, x1 = -1e9;
  for (let i = 0; i < n; i++) { x0 = Math.min(x0, a[i * 3]); x1 = Math.max(x1, a[i * 3]); }
  const B = 4, best = []; for (let b = 0; b < B; b++) best.push([-1, -1, -1, -1]); let tip = 0;
  const key = [(i) => -a[i * 3 + 2], (i) => a[i * 3 + 2], (i) => -a[i * 3 + 1], (i) => a[i * 3 + 1]]; // front edge (-z), back edge, belly, top
  for (let i = 0; i < n; i++) { const x = a[i * 3]; if (Math.abs(x) > Math.abs(a[tip * 3])) tip = i; const u = (x - x0) / ((x1 - x0) || 1); if (u < 0.22) continue; const b = Math.min(B - 1, Math.floor((u - 0.22) / 0.78 * B)), r = best[b];
    for (let k = 0; k < 4; k++) if (r[k] < 0 || key[k](i) > key[k](r[k])) r[k] = i; }
  const ids = [...new Set([tip, ...best.flat().filter((i) => i >= 0)])], out = new Float32Array(ids.length * 4);
  ids.forEach((i, j) => { out[j * 4] = a[i * 3]; out[j * 4 + 1] = a[i * 3 + 1]; out[j * 4 + 2] = a[i * 3 + 2]; out[j * 4 + 3] = (a[i * 3] - x0) / ((x1 - x0) || 1); });
  P = { p: out, n: ids.length }; PICK.set(geo, P); return P;
}
const MAXP = 24;
export class WingTouch {
  constructor(V, snd) {
    this.V = V; this.snd = snd; this.prev = [new Float32Array(MAXP * 3), new Float32Array(MAXP * 3)]; this.had = [0, 0];
    this.c = [this.blank(), this.blank()]; // what each wing touched this frame
    this.last = [null, null]; this.k = 0; this.kw = [0, 0]; this.in = [0, 0]; this.log = null; this.dust = [0, 0]; this.on = true; this.ex = [0, 0]; V.wtK = this.kw; // split.js opens the ground only where a wing is really in it
  }
  blank() { return { n: 0, path: [], d: 0, amt: 0, kind: null, vx: 0, vs: 0, out: 0 }; }
  kind(world, x, s) { const V = this.V; if (V.U.uWet.value.x > 0.5) return 'water'; return BY[world] || 'sand'; }
  // the ground you can see under a point: the solid land less the fine crests the picture carves into it
  top(x, s) { const g = height(x, s) + crest(x, s); if (this.lid > -1e8 && this.lid > g) { this.wet = 1; return this.lid; } return g; }
  // one step of the flight, right after sim.step. world: which ground, live: whether the flight should answer (off in a photo or a cutscene)
  step(p, world, live = true, items = null, from = 0) {
    if (items) this.brush(p, items, from, live);
    const V = this.V, sh = V.ship; if (!this.on || !sh || !sh.visible || p.dead || p.ride || p.hide) { this.had[0] = this.had[1] = 0; return; }
    { const w = above(p.s); this.lid = w > -1e8 && p.y > w ? w : -1e9; this.wet = 0; } // water on top you are flying over is the surface. Under it the wings are in the water already
    const g0 = this.top(p.x, p.s); if (p.y - g0 > 8.5) { this.had[0] = this.had[1] = 0; this.far = 1; return; } this.far = 0; // the wings reach about five down at a full bank. Above that, nothing to test
    const sx = sh.position.x, sy = sh.position.y, sz = sh.position.z, kind = this.wet ? 'water' : this.kind(world, p.x, p.s), G = GROUND[kind];
    for (let i = 0; i < 2; i++) {
      const w = V.wings[i]; if (!w || !w.visible) { this.had[i] = 0; continue; } const m = w.children[0], P = pick(m.geometry), e = m.matrixWorld.elements, pr = this.prev[i], n = Math.min(P.n, MAXP), c = this.c[i];
      let wd = 0, ax = 0, ay = 0, as = 0, dmax = 0, cnt = 0, u0 = 1, u1 = 0;
      for (let j = 0; j < n; j++) {
        const lx = P.p[j * 4], ly = P.p[j * 4 + 1], lz = P.p[j * 4 + 2];
        const X = e[0] * lx + e[4] * ly + e[8] * lz + e[12], Y = e[1] * lx + e[5] * ly + e[9] * lz + e[13], Z = e[2] * lx + e[6] * ly + e[10] * lz + e[14];
        const x = p.x + X - sx, y = p.y + Y - sy, s = p.s + (sz - Z); // in the flight's own x, height, distance
        let d = this.top(x, s) - y, hx = x, hy = y, hs = s;
        // swept: if this point went further than a metre since the last step, look between too, so a crest can not slip through
        if (this.had[i] && d <= 0) { const qx = pr[j * 3], qy = pr[j * 3 + 1], qs = pr[j * 3 + 2], L = Math.hypot(x - qx, s - qs); if (L > 1) { const N = Math.min(4, Math.ceil(L)); for (let k = 1; k < N; k++) { const t = k / N, mx = qx + (x - qx) * t, my = qy + (y - qy) * t, ms = qs + (s - qs) * t, dd = this.top(mx, ms) - my; if (dd > d) { d = dd; hx = mx; hy = my; hs = ms; } } } }
        pr[j * 3] = x; pr[j * 3 + 1] = y; pr[j * 3 + 2] = s;
        if (d > 0) { cnt++; wd += d; ax += hx * d; ay += (hy + d) * d; as += hs * d; if (d > dmax) dmax = d; const u = P.p[j * 4 + 3]; u0 = Math.min(u0, u); u1 = Math.max(u1, u); }
      }
      this.had[i] = 1;
      if (!cnt) { this.in[i] = 0; continue; }
      const cx = ax / wd, cy = ay / wd, cs = as / wd, d = Math.min(dmax, 2.2), v = Math.hypot(p.vs, p.vx), out = Math.sign(cx - p.x) || (i ? -1 : 1);
      c.n++; c.d = Math.max(c.d, d); c.ex = Math.max(c.ex || 0, dmax - 0.55); c.kind = kind; c.out = out; c.vx = p.vx; c.vs = p.vs; c.amt += d * Math.min(1.6, v / 90) * DT; c.path.push(cx, cy, cs, d, u1 - u0); if (!this.in[i]) c.fresh = Math.max(c.fresh || 0, d * v); this.in[i] = 1;
      if (this.log) this.log.push({ w: i, x: cx, y: cy, s: cs, d, kind, t: p.t });
      if (!live) continue;
      // how the flight answers. The ground holds that wing back, so you slow a little and swing toward it. A hard strike in the air lifts you off it
      const k = Math.min(1.2, d) * G.drag, span = clamp((u1 - u0) * 1.6 + 0.3, 0.3, 1);
      p.vs -= p.vs * 0.035 * k * span * DT; p.vx += out * 9 * k * span * DT;
      if (!p.grounded) { const lift = Math.min(d, 0.9) * (0.35 + G.skip); p.y += lift * 0.35; if (p.vy < 0) p.vy *= 1 - 0.25 * Math.min(1, d) * (0.4 + G.skip); p.vy += (6 + 30 * G.skip) * Math.min(1, d) * DT * Math.min(1.5, v / 80); }
    }
  }
  // a wing against an animal: the same body the flight bumps into, tested at the wing's own points (from the last ground test, or posed fresh up high).
  // Inside it but clear of the drop's own hit, the wing brushes along it: you are eased off that side, and it sheds a little light where it touched
  brush(p, items, from, live) {
    const V = this.V, sh = V.ship; if (!this.on || !sh || !sh.visible || p.dead || p.ride) return; let pts = null;
    for (let k = from; k < items.length; k++) { const o = items[k]; if (o.s > p.s + 60) break; if (o.t !== 'beast' || !o.on || o.bx == null || Math.abs(o.bs - p.s) > 45 || Math.abs(o.bx - p.x) > 45) continue; const B = BEASTS[o.k]; if (!B || B.long) continue; if (o.hit != null && p.t - o.hit < 0.1) continue; // its own hit already has you
      if (!pts) pts = this.points(p); const c = Math.cos(o.hd), q = Math.sin(o.hd), cy = o.by + B.y * o.z, RL = B.r * o.z * B.L, RC = B.r * o.z, RY = B.ry * o.z;
      for (const [x, y, s, i] of pts) { const X = x - o.bx, S = s - o.bs, Y = y - cy, al = (X * q + S * c) / RL, ac = (X * c - S * q) / RC, ay = Y / RY, f = Math.sqrt(al * al + ac * ac + ay * ay); if (f >= 1) continue;
        const sd = Math.sign(p.x - o.bx) || 1, pen = Math.min(1, 1 - f); if (live) { p.vx += sd * 40 * pen * DT; p.vs -= p.vs * 0.05 * pen * DT; }
        if (this.log) this.log.push({ w: i, x, y, s, d: pen, kind: 'beast', t: p.t });
        if (!o.wb || p.t - o.wb > 0.25) { o.wb = p.t; (this.rub || (this.rub = [])).push([x, y, s, sd, pen]); } break; } }
  }
  // the wings' points where they are now, posed from the last drawn frame
  points(p) { const V = this.V, sh = V.ship, out = []; for (let i = 0; i < 2; i++) { const w = V.wings[i]; if (!w || !w.visible) continue; const m = w.children[0], P = pick(m.geometry), e = m.matrixWorld.elements; for (let j = 0; j < P.n; j += 2) { const lx = P.p[j * 4], ly = P.p[j * 4 + 1], lz = P.p[j * 4 + 2]; out.push([p.x + e[0] * lx + e[4] * ly + e[8] * lz + e[12] - sh.position.x, p.y + e[1] * lx + e[5] * ly + e[9] * lz + e[13] - sh.position.y, p.s + sh.position.z - (e[2] * lx + e[6] * ly + e[10] * lz + e[14]), i]); } } return out; }
  // once a frame: draw what the steps found. The groove along the path, what it throws, the sound
  fx(dt, p, world) {
    const V = this.V, S = V.sand; let tot = 0;
    for (let i = 0; i < 2; i++) {
      const c = this.c[i], G = GROUND[c.kind || 'sand']; this.kw[i] += ((c.n ? Math.min(1, c.d * 1.2) : 0) - this.kw[i]) * (1 - Math.exp(-dt * 14)); tot = Math.max(tot, this.kw[i]);
      this.ex[i] = c.ex || 0;
      if (!c.n) { this.last[i] = null; this.c[i] = this.blank(); continue; }
      const path = c.path, kind = c.kind, wet = kind === 'water';
      // the groove, segment by segment, exactly where the wing went. Deeper cuts are wider and stay longer. Water closes over it
      if (G.grip > 0) { let L = this.last[i]; for (let j = 0; j < path.length; j += 5) { const x = path[j], s = path[j + 2], d = path[j + 3], w = (0.32 + 0.55 * Math.min(1, d) + 0.5 * path[j + 4]) * (kind === 'rock' ? 0.5 : 1); if (L && Math.hypot(x - L[0], s - L[1]) < 6) V.stamp(L[0], L[1], x, s, w, Math.min(1, (0.45 + 0.6 * d) * G.grip), c.out * 0.8, Math.min(1, d * G.grip)); L = [x, s]; } this.last[i] = L; }
      else this.last[i] = [path[path.length - 5], path[path.length - 3]];
      // what it throws: off the outer side of the cut, forward with the wing, up as hard as it went in. Picked along this frame's path so it reads as a line, not a puff
      const amt = c.amt * G.throw, N = path.length / 5, rate = [0.4, 0.7, 1][V.q ?? 2], col = this.col(kind), out = c.out;
      const pt = () => { const j = Math.floor(Math.random() * N) * 5; return [path[j], path[j + 1], path[j + 2], path[j + 3]]; };
      if (kind !== 'grass' && kind !== 'rock' && !wet) S.fan(amt * 2600, () => { const [x, y, s, d] = pt(), u = Math.random(), k = Math.random(); S.add(x + out * k * 0.6, y + 0.15, s - Math.random() * 1.2, out * (5 + (10 + 26 * k) * Math.min(1, d)) + c.vx * 0.6, (3 + (6 + 18 * u * u) * Math.min(1.2, d)) * G.up, c.vs * (0.35 + 0.45 * u), col, kind === 'snow' ? 0.07 : 0.04 + 0.05 * k, 0.9 + 1.4 * u, 0); });
      let n = Math.floor(amt * 160 * rate + Math.random());
      while (n-- > 0) { const [x, y, s, d] = pt(), u = Math.random(), k = Math.random();
        if (wet) { V.part(x + out * 0.3, y + 0.1, s, out * (6 + 22 * k * Math.min(1, d)) + c.vx * 0.5, (5 + 20 * u * Math.min(1.2, d)) * G.up, c.vs * (0.4 + 0.4 * k), col, 0.38, 0.5 + 1.1 * u, 0.5 + 0.6 * k, 30, 1.6); if (u < 0.3) V.part(x, y + 0.6, s - 1, out * 4, 2 + 3 * u, c.vs * 0.3, col, 0.12, 2.4 + 2 * u, 1.1 + k, -0.5, 2.8); }
        else if (kind === 'rock') { V.part(x, y + 0.1, s, out * (4 + 14 * k) + c.vx * 0.4, 3 + 9 * u, c.vs * (0.6 + 0.3 * k), u < 0.45 ? this.spark : col, u < 0.45 ? 0 : 0.25, u < 0.45 ? 0.3 : 1.4, 0.25 + 0.4 * k, u < 0.45 ? 20 : 4, u < 0.45 ? 0 : 2); }
        else { V.part(x + out * u, y + 0.2, s - Math.random(), out * (5 + (10 + 18 * k) * Math.min(1, d)) + c.vx * 0.55, (2.5 + 12 * u * Math.min(1.2, d)) * G.up, c.vs * (0.45 + 0.3 * k), col, kind === 'grass' ? 0.45 : 0.32, (0.7 + 1.3 * u) * (kind === 'snow' ? 1.5 : 1), 0.45 + 0.7 * k, kind === 'snow' ? 9 : 22, 2.6);
          if (kind === 'ash' && u < 0.25) V.part(x, y + 0.2, s, out * (3 + 10 * k), 6 + 14 * u, c.vs * 0.5, this.ember, 0, 0.35, 0.6 + 0.8 * k, -2, 0); }
      }
      // the dust that hangs behind a cut, low and slow, longer in snow and ash
      this.dust[i] += amt * 40 * G.hang; while (this.dust[i] > 1) { this.dust[i]--; const [x, y, s] = pt(); V.part(x + out * Math.random() * 2, y + 0.7, s - 2, out * 3, 1 + Math.random() * 2, c.vs * 0.22, col, wet ? 0.09 : 0.14, 3 + Math.random() * 3 * G.hang, (1.1 + Math.random()) * G.hang, -0.8, 2.4); }
      // the sound: a bite when it goes in, the hiss of the cut after it (that one is the wind's ground voice, see main.js)
      if (c.fresh && this.snd && this.snd.a) { const f = c.fresh, kd = kind; this.snd.wrap('wingcut', { x: path[0], s: path[2] }, () => this.bite(kd, Math.min(1, f / 120))); }
      this.c[i] = this.blank();
    }
    // the roll: the ground pushes a wing that went in too deep back up, so it rides its own groove about half a metre in and never sinks out of sight
    { let R = V.wtR || 0; const ex = this.ex; if (ex[0] > 0 || ex[1] > 0) R += (Math.atan((ex[0] - ex[1]) / 4.2) * 0.9) * (1 - Math.exp(-dt * 22)); else R *= Math.exp(-dt * 2.6); V.wtR = clamp(R, -0.7, 0.7); ex[0] = ex[1] = 0; }
    // a wing brushed an animal: a soft scatter of light off its skin and a muffled touch
    if (this.rub && this.rub.length) { const L = this.lite || (this.lite = new Vector3(1.4, 1.25, 1.0)); for (const [x, y, s, sd, pen] of this.rub) { for (let j = 0; j < 10; j++) V.part(x, y, s, sd * (3 + 8 * Math.random()), 1 + 5 * Math.random(), (p ? p.vs : 0) * (0.3 + 0.4 * Math.random()), L, 0, 0.35 + 0.4 * Math.random(), 0.3 + 0.4 * Math.random(), 2, 0); if (this.snd && this.snd.a) this.snd.wrap('wingbrush', { x, s }, () => { const t = this.snd.a.currentTime + 0.005; this.snd.hit(t, 0.05 + 0.05 * pen, 520, 0.8, 0.22, 'lowpass'); }); } this.rub.length = 0; }
    this.k = tot;
  }
  get spark() { return this._sp || (this._sp = new Vector3(2.2, 1.6, 0.9)); }
  get ember() { return this._em || (this._em = new Vector3(2.4, 0.8, 0.2)); }
  col(kind) { const V = this.V; if (kind === 'snow') return (this._sn || (this._sn = new Vector3())).copy(V.sandCol(1.25)).lerp(new Vector3(0.95, 0.97, 1.0), 0.55); if (kind === 'water') return (this._wa || (this._wa = new Vector3())).set(0.8, 0.9, 0.95).multiplyScalar(0.75); if (kind === 'ash') return (this._as || (this._as = new Vector3())).copy(V.sandCol(0.7)).lerp(new Vector3(0.12, 0.10, 0.10), 0.5); if (kind === 'grass') return (this._gr || (this._gr = new Vector3())).copy(V.sandCol(0.8)).lerp(new Vector3(0.18, 0.26, 0.10), 0.45); return V.sandCol(1.05); }
  bite(kind, v) { const a = this.snd, t = a.a.currentTime + 0.005, s = a;
    if (kind === 'water') { s.hit(t, 0.10 * v, 900, 0.7, 0.28, 'bandpass'); s.hit(t + 0.02, 0.06 * v, 3200, 0.6, 0.35, 'highpass'); }
    else if (kind === 'rock') { s.hit(t, 0.09 * v, 2600, 2.5, 0.12, 'bandpass'); s.hit(t + 0.01, 0.05 * v, 5200, 3, 0.08, 'bandpass'); }
    else if (kind === 'snow') { s.hit(t, 0.08 * v, 700, 0.5, 0.22, 'lowpass'); s.hit(t, 0.04 * v, 2400, 0.8, 0.16, 'bandpass'); }
    else { s.hit(t, 0.09 * v, kind === 'ash' ? 1100 : 1500, 0.8, 0.18, 'bandpass'); s.hit(t + 0.01, 0.04 * v, 4200, 0.9, 0.12, 'highpass'); } }
}
// the ground slope under a point, for tests
export const groundAt = (x, s) => [height(x, s) + crest(x, s), ...slope(x, s)];
