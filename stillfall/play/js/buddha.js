// The seated one in Hush. A whole mountain that sits with its legs crossed and its eyes shut, snow in its lap and in the folds of its robe.
// It never gets up. As you come by it opens its eyes, and its hands come up out of its lap and strike at you: an open palm that comes down flat on
// the way you are flying, a sweep low across it, and the other palm as you leave. Every one shows you first: the hand goes up where you can see it,
// its shadow falls on your line and darkens as it comes, the wind turns, the ground hums. Steer out of the shadow, get down under the sweep.
// This is where it is and what it does. How it looks is budfx.js, how it sounds budsnd.js. Everything here is in its own frame: x across it,
// y up, z out in front of it, in units of its height (H metres), so the picture and the fight are always the same shape.
import { height } from './terrain.js';
import { pathX } from './course.js';
import { slide } from './sim.js';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ss = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }, ex = (dt, r) => 1 - Math.exp(-dt * r);
// its body, in its own units. SH: where the shoulders are. WP: the waist it leans from. NK: the top of the neck. L1, L2: upper arm and forearm
export const BODY = { SH: [0.225, 0.53, -0.03], WP: [0, 0.24, -0.02], NK: [0, 0.665, 0.0], L1: 0.32, L2: 0.29, HAND: 0.20, PC: 0.088, PW: 0.05, PT: 0.02 };
export const BH = 430; // how tall it sits, in metres
// how long each thing takes. rise: the hand comes up, aim: it hangs over your line and its shadow comes, fall: it comes down
export const SLAM = { rise: 0.75, aim: 0.95, fall: 0.26, stay: 0.9, back: 1.6 }, SWEEP = { rise: 0.8, aim: 1.0, swing: 0.7, back: 1.6 };
SLAM.tell = SLAM.rise + SLAM.aim + SLAM.fall; SWEEP.tell = SWEEP.rise + SWEEP.aim + 0.38; // a sweep crosses the middle of the way about this far into its swing
export const WAKE = 1500; // how far off it opens its eyes
const LOW = 17; // how high the bottom of the sweep passes over the ground

// ---------- small sums in three numbers
const v3 = (x = 0, y = 0, z = 0) => [x, y, z], add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], len = (a) => Math.hypot(a[0], a[1], a[2]), nrm = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
export const V = { add, sub, mul, dot, crs, len, nrm, mix };
// turn a point about the waist: lean forward (pitch), turn (yaw), lean to the side (roll)
function rot(p, pit, yaw, rol) { let [x, y, z] = p; let c = Math.cos(pit), s = Math.sin(pit); [y, z] = [y * c - z * s, y * s + z * c]; c = Math.cos(rol); s = Math.sin(rol); [x, y] = [x * c - y * s, x * s + y * c]; c = Math.cos(yaw); s = Math.sin(yaw); [x, z] = [x * c + z * s, -x * s + z * c]; return [x, y, z]; }
export const turn = rot;
// how it leans into a strike at l with the hand on side sd: forward, the striking shoulder turned on towards it, and over to that side
const lean0 = (l, sd) => { const q = sub(l, BODY.WP); return [0.46, clamp(-Math.atan2(q[0], q[2]) * 0.35, -0.4, 0.4), sd * -0.18]; };
// two bones from S to W, the elbow out toward the pole. If W is out of reach the hand stops short, straight along the way to it
function ik(S, W, pole, L1, L2) { let d = sub(W, S), l = len(d); const lo = Math.abs(L1 - L2) + 1e-3, hi = (L1 + L2) * 0.995; if (l > hi) { W = add(S, mul(d, hi / l)); d = sub(W, S); l = hi; } if (l < lo) { W = add(S, mul(nrm(d), lo)); d = sub(W, S); l = lo; }
  const u = mul(d, 1 / l), a = (L1 * L1 - L2 * L2 + l * l) / (2 * l), h = Math.sqrt(Math.max(0, L1 * L1 - a * a)); let q = sub(pole, mul(u, dot(pole, u))); q = nrm(q); return { E: add(add(S, mul(u, a)), mul(q, h)), W }; }

// ---------- where it sits. One in Hush, a little past the middle, off to one side, turned a little towards you as you come
export const SEAT = { Hush: { at: 0.62 } };
export function seated(world, s0, L, seed, add) {
  const w = SEAT[world.name]; if (w && !world.made) { const R = (k) => { const x = Math.sin((seed % 997) * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };
    const az = (world.sun?.[0] ?? 0) * Math.PI / 180, sx = Math.sin(az), sun = (q) => -q * sx; // the side where its face is towards the sun
    let best = null; for (let k = 0; k < 18; k++) { const s = s0 + L * (w.at + (R(k) - 0.5) * 0.08), sd = sun(1) >= sun(-1) ? 1 : -1, d = BH * (0.42 + R(k + 80) * 0.03), x = pathX(s) + sd * d, g = ground(x, s, BH), lo = Math.min(...[-1, 0, 1].map((e) => height(pathX(s + e * 260), s + e * 260))), v = -Math.abs(g.hi - g.lo) - Math.max(0, g.lo - lo - 40) * 2 + R(k + 120) * 10; if (!best || v > best.v) best = { s, x, sd, v, g }; }
    add(make(best.x, best.s, best.sd, 1, best.g)); }
  // a level out of the maker: [X, x off the path, where, -, size]. It sits on whichever side of the path you put it, facing in
  if (world.made) for (const [c, x, at, , z] of world.made.things) if (c === 'W' && at < (world.len || 5200)) { const s = s0 + at, sd = x >= 0 ? 1 : -1, X = pathX(s) + sd * Math.max(Math.abs(x), 150 * z + 90); add(make(X, s, sd, z, ground(X, s, BH * z))); }
}
// how the ground lies under where it sits
function ground(x, s, H) { const r = H * 0.42; let lo = 1e9, hi = -1e9; for (let k = 0; k < 9; k++) { const a = k * 0.785, h = k === 8 ? height(x, s) : height(x + Math.cos(a) * r, s + Math.sin(a) * r * 0.8); lo = Math.min(lo, h); hi = Math.max(hi, h); } return { lo, hi }; }
function make(x, s, sd, z, g) { const H = BH * z, fx = -sd, fs = -0.12, l = Math.hypot(fx, fs); return { t: 'buddha', x, s, y: g.lo + (g.hi - g.lo) * 0.35 - H * 0.02, H, sd, z, F: [fx / l, fs / l], r: H * 0.6, st: 'sleep', T: 0 }; }
// nothing else stands in its lap, in its reach or on the line it strikes. The ice, the stones and the old things go somewhere else,
// and there is no rising air there, so nobody is carried up out of its reach
export function budFill(keep) {
  const B = keep.filter((o) => o.t === 'buddha'); if (!B.length) return keep;
  return keep.filter((o) => { if (o.t === 'buddha' || o.t === 'portal' || o.t === 'gate' || o.t === 'cipher') return true; for (const b of B) { const ds = o.s - b.s, near = Math.hypot(o.x - b.x, ds) < b.H * 0.75 + (o.r || 10), line = ds > -b.H * 1.6 && ds < b.H * 2.3 && Math.abs(o.x - pathX(o.s)) < 140 + (o.r || 0);
    if (near || (line && (o.t === 'spire' || o.t === 'stone' || o.t === 'ice' || o.t === 'ruin' || o.t === 'lift' || o.t === 'beast' && o.big || o.t === 'keeper' || o.t === 'echo'))) return false; } return true; });
}

// ---------- the fight
export class Seated {
  constructor() { this.o = null; this.list = null; }
  // its own frame: where a point of it is in the world (x, y, s)
  world(o, l) { const H = o.H, [fx, fs] = o.F; return [o.x + (-fs * l[0] + fx * l[2]) * H, o.y + l[1] * H, o.s + (fx * l[0] + fs * l[2]) * H]; }
  local(o, w) { const H = o.H, [fx, fs] = o.F, dx = w[0] - o.x, ds = w[2] - o.s; return [(-fs * dx + fx * ds) / H, (w[1] - o.y) / H, (fx * dx + fs * ds) / H]; }
  dirL(o, w) { const [fx, fs] = o.F; return [-fs * w[0] + fx * w[2], w[1], fx * w[0] + fs * w[2]]; } // a direction in the world, in its frame
  dirW(o, l) { const [fx, fs] = o.F; return [-fs * l[0] + fx * l[2], l[1], fx * l[0] + fs * l[2]]; }
  // the one near you, if there is one
  find(items, p) { if (items !== this.list || !(this.n-- > 0)) { this.list = items; this.n = 60; this.c = items.filter((o) => o.t === 'buddha'); } for (const o of this.c) if (o.s > p.s - 2600 && o.s < p.s + 4200) return o; return null; }
  // for the level maker, where nothing moves: the one in view, sat as it sits
  peek(items, p) { const o = this.find(items, p); if (o && !o.h) this.reset(o); return o; }
  reset(o) { const R0 = (i) => { const sd = i ? -1 : 1; return { W: [sd * 0.075, 0.205 - i * 0.016, 0.205], D: nrm([-sd, -0.05, 0.18]), N: [0, 1, 0], act: null, free: 0 }; };
    Object.assign(o, { st: 'sleep', T: 0, eye: 0, look: [0, -0.25], pit: 0.07, yaw: 0, rol: 0, tp: 0.07, ty: 0, tr: 0, h: [R0(0), R0(1)], q: null, done: 0, flash: 0, hum: 0, bk: 0, bn: 0, bo: null }); this.monkInit(o); this.pose(o); }
  // what it does. live: someone is flying, not just watching
  step(dt, w) {
    const p = w.p, o = this.find(w.items, p); this.o = o; if (!o) return; if (!o.h) this.reset(o); o.T += dt; this.ev = w.ev; o.chill = w.chill;
    const d = o.s - p.s;
    if (o.st === 'sleep' && d < WAKE && d > -o.H) { o.st = 'wake'; o.T = 0; this.ev('bd_wake', this.mark(o, [0, 0.8, 0.12])); o.q = w.chill ? ['slam0', 'slam1'] : ['slam0', 'sweep1', 'slam1']; } // the near hand, the far hand low across, the far hand again as you go
    if (o.st === 'wake' || o.st === 'fight') { const eT = o.bo ? (o.bo.t < o.bo.T + 0.25 ? 1 : 0.25) : 0.25; o.eye += (eT - o.eye) * ex(dt, o.bo && o.bo.t < o.bo.T ? 1 / Math.max(0.3, o.bo.T * 0.45) : 1.6); if (o.st === 'wake' && o.T > 1.0) o.st = 'fight'; }
    if (o.st === 'fight') this.fight(o, p, dt);
    if (o.st !== 'sleep') { this.monks(o, p, dt, w); this.eyes(o, p, dt, w); }
    if (o.st === 'rest') { o.eye = Math.max(0, o.eye - dt / 3); o.tp = 0.02; o.ty = 0; o.tr = 0; }
    // the head turns to watch you go by, as far as a neck that size turns
    if (o.st !== 'sleep') { const l = this.local(o, [p.x, p.y, p.s]), nk = rot(sub(BODY.NK, BODY.WP), o.pit, o.yaw, o.rol), q = sub(l, add(BODY.WP, nk)), yw = clamp(Math.atan2(q[0], Math.max(0.05, q[2])) - o.yaw, -0.75, 0.75), pt = clamp(-Math.atan2(q[1], Math.hypot(q[0], q[2])) - o.pit, -0.2, 0.55);
      const k = o.st === 'rest' ? 0 : 1; o.look[0] += (yw * k - o.look[0]) * ex(dt, 2.2); o.look[1] += ((k ? pt : 0.25) - o.look[1]) * ex(dt, 1.6); }
    o.pit += (o.tp - o.pit) * ex(dt, 2.4); o.yaw += (o.ty - o.yaw) * ex(dt, 2.0); o.rol += (o.tr - o.rol) * ex(dt, 2.0); o.flash = Math.max(0, o.flash - dt * 1.5);
    this.hands(o, p, dt); this.pose(o); if (w.live !== false) this.hit(o, p, w);
  }
  // the next strike, once you are close enough for it to land where you will be, and the hand for it is free
  fight(o, p, dt) {
    if (!o.q.length) { if (!o.h[0].act && !o.h[1].act && o.bk >= o.bn && !o.bo) { o.st = 'rest'; this.ev('bd_rest', this.mark(o, [0, 0.8, 0.12])); } return; }
    const k = o.q[0], i = +k.slice(-1), H = o.h[i], sl = k.startsWith('slam'), T = (sl ? SLAM.tell : SWEEP.tell) * (o.chill ? 1.25 : 1); let at = p.s + Math.max(p.vs, 40) * T; const want = o.s + o.H * (sl ? (i ? 0.36 : -0.30) : 0.03);
    if (H.act && !H.act.back || at < want) return; o.q.shift(); let x = clamp(p.x + p.vx * T * 0.5, pathX(at) - 90, pathX(at) + 90); if (sl) [x, at] = this.reach(o, i, x, at); H.act = { k: sl ? 'slam' : 'sweep', t: 0, T, at, x, gy: this.floor(at, x, sl ? 1 : 0, o), from: H.W.slice() }; this.ev(sl ? 'bd_rise' : 'bd_wind', { ...this.mark(o, this.local(o, [x, H.act.gy, at])), i, T });
  }
  // a palm only comes down where it can reach, so its shadow is never a lie: anything further is pulled in towards the shoulder
  reach(o, i, x, s) { const B = BODY, sd = i ? -1 : 1, top = (B.L1 + B.L2) * 0.95;
    for (let k = 0; k < 40; k++) { const g = height(x, s), T = this.local(o, [x, g, s]), L = lean0(T, sd), S = add(B.WP, rot(sub([sd * B.SH[0], B.SH[1], B.SH[2]], B.WP), ...L)), f = nrm(this.dirL(o, [0, 0, 1])), W = add(add(T, mul([f[0], 0, f[2]], -B.PC)), [0, B.PT, 0]); if (len(sub(W, S)) < top) break; const Sw = this.world(o, S); x += (Sw[0] - x) * 0.035; s += (Sw[2] - s) * 0.035; } return [x, s]; }
  // the ground a strike comes down on: under the palm for a slam, the highest across the way for a sweep
  floor(s, x, slam, o) { if (slam) { let g = -1e9; for (const [a, b] of [[0, 0], [-16, -30], [16, -30], [-16, 30], [16, 30], [0, 40], [0, -40]]) g = Math.max(g, height(x + a, s + b)); return g; } let g = -1e9; for (let e = -110; e <= 110; e += 22) g = Math.max(g, height(x + e, s), height(x + e, s - 18), height(x + e, s + 18)); return g; }
  // where each hand wants to be, and how it gets there
  hands(o, p, dt) {
    const B = BODY; let lean = [0.02, 0, 0];
    o.h.forEach((H, i) => { const sd = i ? -1 : 1, rest = { W: [sd * 0.075, 0.205 - i * 0.016, 0.205], D: nrm([-sd, -0.05, 0.18]), N: [0, 1, 0] }, a = H.act; let W = rest.W, D = rest.D, N = rest.N, sp = 3;
      if (a) { a.t += dt; const t = a.t, up = [0, 1, 0], fwd = nrm(this.dirL(o, [0, 0, 1])), aside = nrm(this.dirL(o, [1, 0, 0]));
        if (a.k === 'slam') { const R = SLAM, cT = this.local(o, [a.x, a.gy, a.at]), Df = nrm([fwd[0], -0.04, fwd[2]]), pc = add(cT, mul(Df, -B.PC)), hov = 0.46 * (o.chill ? 1.1 : 1), r1 = R.rise * (o.chill ? 1.25 : 1), r2 = r1 + R.aim * (o.chill ? 1.25 : 1), r3 = r2 + R.fall;
          const over = add(pc, [0, hov, 0]);
          if (t < r1) { const u = ss(t / r1); W = add(mix(a.from, over, u), [0, Math.sin(u * Math.PI) * 0.12, 0]); D = nrm(mix(rest.D, Df, u)); N = nrm(mix([0, 1, 0], [0, -1, 0.2], u)); sp = 30; }
          else if (t < r2) { const u = (t - r1) / (r2 - r1); W = add(over, [0, 0.03 * Math.sin(u * 9) * (1 - u) + 0.05 * u * u, 0]); D = Df; N = [0, -1, 0]; sp = 14; if (!a.aim) { a.aim = 1; this.ev('bd_aim', { ...this.mark(o, cT), i }); } }
          else if (t < r3) { const u = (t - r2) / R.fall; W = add(pc, [0, (hov + 0.05) * (1 - u * u) + B.PT, 0]); D = Df; N = [0, -1, 0]; sp = 80; }
          else if (t < r3 + R.stay) { W = add(pc, [0, B.PT, 0]); D = Df; N = [0, -1, 0]; sp = 60; if (!a.down) { a.down = 1; o.flash = 1; this.ev('bd_slam', { ...this.mark(o, cT), x: a.x, s: a.at, y: a.gy, i, w: o.H * B.PW * 2, l: o.H * B.HAND }); } }
          else if (t < r3 + R.stay + R.back) { a.back = 1; const u = ss((t - r3 - R.stay) / R.back); W = mix(add(pc, [0, B.PT + 0.2 * Math.sin(u * 2.6), 0]), rest.W, u); D = nrm(mix(Df, rest.D, u)); N = nrm(mix([0, -1, 0], rest.N, u)); sp = 12; if (!a.up) { a.up = 1; this.ev('bd_lift', { ...this.mark(o, cT), i }); } }
          else { H.act = null; }
          // it leans into it, and turns towards where it is going to hit
          const L = lean0(cT, sd), e = (t < r3 + R.stay ? 1 : 0.4) * Math.min(1, t / r1); lean = [0.06 + (L[0] - 0.06) * e, L[1] * e, L[2] * e];
          a.sh = t < r1 ? 0.15 * ss(t / r1) : t < r2 ? 0.15 + 0.6 * ss((t - r1) / (r2 - r1)) : t < r3 ? 0.75 + 0.25 * (t - r2) / R.fall : t < r3 + R.stay ? 1 : Math.max(0, 1 - (t - r3 - R.stay) / 0.5); a.c = cT; a.dir = Df; }
        else { const R = SWEEP, r1 = R.rise * (o.chill ? 1.25 : 1), r2 = r1 + R.aim * (o.chill ? 1.25 : 1), r3 = r2 + R.swing, far = o.sd, xa = pathX(a.at) + o.sd * 150, xb = pathX(a.at) - o.sd * 120, x0 = xa, gy = a.gy, tip = LOW;
          const P0 = this.local(o, [x0, gy + tip, a.at]), P1 = this.local(o, [xb, gy + tip, a.at]), mv = nrm(sub(P1, P0)), Dd = nrm([mv[0] * 0.35, -1, mv[2] * 0.35]), Nn = nrm(sub(mv, mul(Dd, dot(mv, Dd)))), lift = mul(Dd, -B.HAND); // fingertips down at the bottom
          if (t < r1) { const u = ss(t / r1); W = add(mix(a.from, add(add(P0, lift), [0, 0.18, 0]), u), [0, Math.sin(u * Math.PI) * 0.1, 0]); D = nrm(mix(rest.D, Dd, u)); N = nrm(mix(rest.N, Nn, u)); sp = 30; }
          else if (t < r2) { const u = (t - r1) / (r2 - r1); W = add(add(P0, lift), [0, 0.18 * (1 - ss(u * 1.6)), 0]); D = Dd; N = Nn; sp = 16; if (!a.aim) { a.aim = 1; this.ev('bd_low', { ...this.mark(o, P0), i }); } }
          else if (t < r3) { const u = (t - r2) / R.swing, e = ss(u); W = add(add(mix(P0, P1, e), lift), [0, 0.02 * Math.sin(e * Math.PI), 0]); D = Dd; N = Nn; sp = 90; if (!a.go) { a.go = 1; this.ev('bd_swing', { ...this.mark(o, P0), i }); } }
          else if (t < r3 + R.back) { a.back = 1; const u = ss((t - r3) / R.back); W = mix(add(add(P1, lift), [0, 0.25 * Math.sin(u * 2.4), 0]), rest.W, u); D = nrm(mix(Dd, rest.D, u)); N = nrm(mix(Nn, rest.N, u)); sp = 10; }
          else H.act = null;
          lean = [0.16, clamp(Math.atan2(P0[0], P0[2]) * 0.3, -0.4, 0.4), sd * -0.05]; a.sh = t < r1 ? 0 : t < r2 ? ss((t - r1) / (r2 - r1)) : t < r3 ? 1 : 0; a.c = P0; a.c1 = P1; a.y = gy + tip; } }
      // a hand on its way somewhere follows a little behind, so a fast one still has weight; one that is striking is exactly where the strike is
      const k = a && sp > 40 ? 1 : ex(dt, sp); H.W = mix(H.W, W, k); H.D = nrm(mix(H.D, D, k)); H.N = nrm(mix(H.N, N, k)); });
    const busy = o.h.some((H) => H.act); if (busy) { o.tp = lean[0]; o.ty = lean[1]; o.tr = lean[2]; } else if (o.st === 'fight' || o.st === 'wake') { o.tp = 0.05; o.ty = 0; o.tr = 0; }
  }
  // the arms, from where the shoulders are now that it leans
  pose(o) { const B = BODY; o.h.forEach((H, i) => { const sd = i ? -1 : 1, S = add(B.WP, rot(sub([sd * B.SH[0], B.SH[1], B.SH[2]], B.WP), o.pit, o.yaw, o.rol)); let N = sub(H.N, mul(H.D, dot(H.N, H.D))); N = nrm(N); H.N = N;
    const r = ik(S, H.W, add([sd * 1.0, -0.5, -0.7], [0, 0, 0]), B.L1, B.L2); H.S = S; H.E = r.E; H.Wr = r.W; }); }
  mark(o, l) { const w = this.world(o, l); return { x: w[0], y: w[1], s: w[2], bx: w[0], bs: w[2], H: o.H }; }
  // what it does to you. The hands and arms hurt, the body is a mountain you slide off, and a strike that only just missed is worth something
  hit(o, p, w) {
    const B = BODY, H0 = o.H, P = [p.x, p.y, p.s], l = this.local(o, P); if (p.dead) return;
    for (const H of o.h) { const a = H.act; if (!a && dot(sub(H.Wr, [0, 0.2, 0.2]), sub(H.Wr, [0, 0.2, 0.2])) < 0.02) continue; // in its lap it is out of the way
      const W = H.Wr, D = H.D, N = H.N, Bx = crs(D, N), q = sub(l, W), aa = dot(q, D) * H0, bb = dot(q, Bx) * H0, cc = dot(q, N) * H0, m = 1.6, inHand = aa > -4 && aa < B.HAND * H0 + m && Math.abs(bb) < B.PW * H0 + m && Math.abs(cc) < B.PT * H0 + m;
      const seg = (A, C, r) => { const d = sub(C, A), t = clamp(dot(sub(l, A), d) / dot(d, d), 0, 1); return len(sub(l, add(A, mul(d, t)))) * H0 < r * H0 + m; }, inArm = seg(H.E, W, 0.048) || seg(H.S, H.E, 0.062);
      if ((inHand || inArm) && p.inv <= 0) { const wd = this.dirW(o, N); if (a && a.k === 'slam' && !a.down) { p.vy = Math.min(p.vy, -30); } else if (a && a.k === 'sweep') { p.vx += wd[0] * 50; p.vs *= 0.8; } w.hurt(p, w.ev, { t: 'palm', x: p.x, y: p.y, s: p.s }, -wd[0] || (p.x - o.x)); w.ev('bd_hit', { x: p.x, y: p.y, s: p.s }); continue; }
      // the near miss: it came down or went by right next to you
      if (a && !a.gz && ((a.k === 'slam' && a.down && a.t - SLAM.tell * (o.chill ? 1.25 : 1) < 0.15) || (a.k === 'sweep' && a.go))) { const near = Math.abs(cc) < 30 && aa > -20 && aa < B.HAND * H0 + 20 && Math.abs(bb) < B.PW * H0 + 26 || a.k === 'slam' && Math.hypot(p.x - a.x, p.s - a.at) < B.HAND * H0 * 0.6 + 28; if (near && p.inv <= 0) { a.gz = 1; p.boost = Math.max(p.boost, 0.6); p.water = Math.min(1, p.water + 0.25); p.flow++; p.best = Math.max(p.best, p.flow); w.ev('bd_graze', { x: p.x, y: p.y, s: p.s }); } }
      // the air it pushes out of the way when it lands
      if (a && a.k === 'slam' && a.down === 1) { a.down = 2; const dx = p.x - a.x, ds = p.s - a.at, r = Math.hypot(dx, ds), g = height(p.x, p.s); if (r < 160 && p.y - g < 120) { const k = (1 - r / 160) * (o.chill ? 0.5 : 1); p.vx += Math.sign(dx || 1) * 34 * k; p.vy += 16 * k; } } }
    // the body itself: lap, chest, head. You slide off it like off any mountain
    for (const [c, r] of [[[0, 0.09, 0.08], [0.56, 0.16, 0.36]], [[0, 0.40, -0.02], [0.30, 0.26, 0.2]], [[0, 0.78, 0.03], [0.12, 0.15, 0.13]]]) { const e = [(l[0] - c[0]) / r[0], (l[1] - c[1]) / r[1], (l[2] - c[2]) / r[2]], f = len(e); if (f < 1) { const n = nrm(this.dirW(o, [e[0] / r[0], e[1] / r[1], e[2] / r[2]])); slide(p, n[0], n[1], n[2], (1 - f) * Math.min(r[0], r[1], r[2]) * H0, Math.sign(n[0]) || 1, 0.9); } }
  }

  // ---------- the stone monks. They sleep in the folds of its robe and come down silk lines from its shoulders and its hands as you pass,
  // hand under hand, and hang over the way you are flying, swinging. No two the same: size, how they hang, how fast they climb, how they swing
  monkInit(o) { const R = (k) => { const x = Math.sin((o.s % 997) * 3.17 + k * 41.73) * 43758.5453; return x - Math.floor(x); }, n = o.chill ? 3 : 4; o.mk = [];
    for (let i = 0; i < n; i++) { const at = o.s + o.H * (0.66 + i * 0.17 + (R(i) - 0.5) * 0.05), src = [[0, 'S'], [1, 'S'], [0, 'W'], [1, 'S']][i % 4];
      o.mk.push({ i, at, side: src[0], src: src[1], off: (i % 2 ? -1 : 1) * (2 + R(i + 9) * 14), hy: 0, sc: 0.75 + R(i + 50) * 0.6, hy0: 1 + R(i + 40) * 4, dur: 3.6 + R(i + 60) * 2.2, go: 850 + R(i + 70) * 350, f: 0.03, ft: 0, w: 2.2 + R(i + 80) * 1.3, ph: R(i + 90) * 6.28, amp: 3 + R(i + 100) * 6, pose: R(i + 110), run: 0, kick: 0, kv: 0, P: null, A: null, G: null }); } }
  monks(o, p, dt, w) { const live = w.live !== false;
    for (const m of o.mk) { const H = o.h[m.side], Al = m.src === 'S' ? add(H.S, [0, 0.01, -0.01]) : [m.side ? -0.21 : 0.21, 0.22, 0.12], A = this.world(o, Al), sP = m.at, gy = height(pathX(sP) + m.off, sP), Pt = [pathX(sP) + m.off, gy, sP];
      Pt[1] += 9 * m.sc + m.hy0; const G = add(A, mul(sub(Pt, A), 1.3)); m.A = A; m.G = G; const ft = len(sub(Pt, A)) / len(sub(G, A));
      if (!m.run && o.st !== 'sleep' && sP - p.s < Math.max(m.go, p.vs * 7.5)) { m.run = 1; this.ev('bd_monk', { x: A[0], y: A[1], s: A[2], H: o.H, k: m.sc }); }
      if (m.run && m.f < ft) { m.ft += dt; const u = Math.min(1, m.ft / m.dur), e = u * u * (3 - 2 * u), climb = 0.012 * Math.sin(m.ft * 5.5 + m.ph) * (1 - u); m.f = Math.min(ft, 0.03 + (ft - 0.03) * e + climb); }
      m.amp0 = (m.amp0 ?? 0) + ((m.run ? m.amp * Math.min(1, m.ft / m.dur) : 0) - (m.amp0 ?? 0)) * ex(dt, 0.8);
      m.kv += (-m.kick * 7 - m.kv * 1.4) * dt; m.kick += m.kv * dt; // a knocked one swings away and comes back
      const L = sub(G, A), sideW = nrm([-L[2], 0, L[0]]), sw = Math.sin(o.T * 6.283 / m.w + m.ph) * m.amp0 + m.kick; m.P = add(add(A, mul(L, m.f)), mul(sideW, sw)); m.sw = sw; m.side3 = sideW;
      // bumping one knocks you aside. It is stone, but it is small and it is hanging, so it gives
      if (live && m.run && !p.dead) { const c = add(m.P, [0, -4.5 * m.sc, 0]), d = sub([p.x, p.y, p.s], c), r = len(d); m.cool = Math.max(0, (m.cool || 0) - dt);
        if (r < 4.2 * m.sc + 1.6 && !m.cool) { m.cool = 1.2; const sx = Math.sign(d[0] || 1); p.vx += sx * 30; p.vs *= 0.86; p.vy += Math.sign(d[1] || 1) * 8; m.kv -= sx * 9 * Math.sign(sideW[0] || 1); this.ev('bd_knock', { x: c[0], y: c[1], s: c[2], k: m.sc }); } } } }
  // ---------- the eyes. As you leave it opens them for the first time all the way. The light gathers in them, a mark burns on your way ahead,
  // the air hums, and lightning comes down out of its eyes onto the mark. Then they close again
  eyes(o, p, dt, w) { if (!o.bn) o.bn = o.chill ? 1 : 2; const b = o.bo;
    if (!b && o.bk < o.bn && p.s > o.s + o.H * (1.32 + o.bk * 0.42) && p.s < o.s + o.H * 3) { const T = 1.4 * (o.chill ? 1.3 : 1), at = p.s + Math.max(p.vs, 40) * T, x = clamp(p.x + p.vx * T * 0.4, pathX(at) - 80, pathX(at) + 80);
      o.bo = { t: 0, T, at, x, gy: height(x, at), k: o.bk }; this.ev('bd_eye', { ...this.mark(o, [0, 0.79, 0.12]), T, mx: x, ms: at }); }
    if (!o.bo) return; const B = o.bo; B.t += dt; o.hum = B.t < B.T ? B.t / B.T : Math.max(0, 1 - (B.t - B.T) * 3);
    if (B.t >= B.T && !B.hit) { B.hit = 1; o.flash = 1; this.ev('bd_bolt', { x: B.x, y: B.gy, s: B.at, H: o.H }); }
    if (B.hit && B.t < B.T + 0.2 && w.live !== false && !p.dead && p.inv <= 0 && Math.hypot(p.x - B.x, p.s - B.at) < 17 && p.y - B.gy < 400) { w.hurt(p, w.ev, { t: 'bolt', x: B.x, y: p.y, s: B.at }, p.x - B.x); w.ev('bd_hit', { x: p.x, y: p.y, s: p.s }); }
    if (B.hit && !B.gz && B.t < B.T + 0.2 && Math.hypot(p.x - B.x, p.s - B.at) < 45 && p.inv <= 0) { B.gz = 1; p.boost = Math.max(p.boost, 0.5); w.ev('bd_graze', { x: p.x, y: p.y, s: p.s }); }
    if (B.t > B.T + 1.1) { o.bo = null; o.bk++; } }
  // where its eyes are, in the world, for the lightning
  eyeAt(o) { return this.world(o, [0, 0.786, 0.12]); }
  // for the autopilot: get out of a shadow, get down under a sweep, keep off a monk, get off the mark
  pilot(p, input) { const o = this.o; if (!o || !o.h) return; for (const H of o.h) { const a = H.act; if (!a) continue;
    if (a.k === 'slam' && !a.back && a.t > (o.chill ? 1.25 : 1) * SLAM.rise * 0.6) { const ds = a.at - p.s; if (ds > -BODY.HAND * o.H * 0.6 && ds < 900 && Math.abs(p.x - a.x) < 70) input.steer = o.sd > 0 ? -1 : 1; } // out, away from the arm
    if (a.k === 'sweep' && !a.done && a.t > SWEEP.rise * 0.5) { if (a.at - p.s < 700 && a.at - p.s > -60) { input.fall = true; input.aim = -1; } } }
    for (const m of o.mk || []) if (m.run && m.P) { const ds = m.P[2] - p.s; if (ds > -10 && ds < 260 && Math.abs(p.x - m.P[0]) < 4.2 * m.sc + 9 && Math.abs(p.y - m.P[1] + 4.5 * m.sc) < 4.2 * m.sc + 12) input.steer = p.x >= m.P[0] ? 1 : -1; }
    if (o.bo && !o.bo.hit) { const B = o.bo; if (Math.abs(p.x - B.x) < 32 && B.at - p.s < 600 && B.at - p.s > -30) input.steer = p.x >= B.x ? 1 : -1; } }
}
