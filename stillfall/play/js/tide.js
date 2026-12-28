// Water you can not go through, and water that moves. Plain numbers, so the droplet, the autopilot and the level checker all read the same thing (sim.js lid).
// Water is a floor you bounce and skim on, unless it is water you can go under and you hold on: then you dive, and when you let go it carries you back up and out.
// On top of that the water moves: a slow swell you ride (sections.js swell), wave pools of rolling crests, whirlpools that drag you round and down,
// and now and then a tidal wave: the sea draws back, a dark line comes up on the horizon, and a wall of water comes at you. Ride up its face, dive under it, or be over it.
import { amp, height, water, sea } from './terrain.js';
import { lid, hurt, toss, R0, DT } from './sim.js';
import { swell, NONE } from './sections.js';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ss = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };

// ---- a tidal wave. It starts when you reach o.s, comes up out of the sea lead seconds ahead of you, and meets you about then
// H: how tall, c: how fast it comes, W: how far it reaches either side, lead: seconds from the warning to the wall
export const TIDE = { c: 30, lead: 7.2, line: 1.2, up: 2.6, breakAt: 3.2, breakT: 2.4 };
const key = (o) => 'k' + Math.round(o.s);
// where it is and how tall, a seconds after it began: [crest along s at its middle, height now, how far it has broken (0 to 1)]
export function tideAt(o, st, T) {
  const a = T - st[0]; if (a < 0) return null; const life = TIDE.lead + TIDE.breakAt + TIDE.breakT; if (a > life + 1.5) return null;
  const sw = st[1] - o.c * a, grow = 0.06 + 0.94 * ss((a - TIDE.line) / TIDE.up), br = ss((a - TIDE.lead - TIDE.breakAt) / TIDE.breakT);
  return [sw, o.H * grow * (1 - 0.85 * br), br, a];
}
// the wall's height over the sea at x, s. Its face is the side coming at you, steepest just under the top, and a long back behind it.
// out: [height, crest here, height of the top here, which side: -1 the face, 1 the back]
const T4 = [0, 0, 0, 0];
// the face is short and hollow: flat at its foot, rising ever faster to near upright under the lip (tidefx.js draws the very same curve)
export const FACE = 1.05, HOL = 2.6;
export function tideH(o, w, x, s) {
  const dx = x - o.x, cs = w[0] + 0.00011 * dx * dx, e = 1 - Math.pow(Math.abs(dx) / o.W, 4); T4[0] = 0; if (e <= 0) return T4;
  const Hx = w[1] * e * (0.86 + 0.14 * Math.sin(dx * 0.0093 + o.ph)), F = o.H * FACE, B = o.H * 3.4, u = s - cs; T4[1] = cs; T4[2] = Hx;
  if (u < -F || u > B) return T4; if (u <= 0) { const v = (u + F) / F; T4[0] = Hx * Math.pow(v, HOL); T4[3] = -1; } else { const v = u / B; T4[0] = Hx * (1 - v * v * (3 - 2 * v)); T4[3] = 1; } return T4;
}
// ---- a wave pool: rows of crests rolling at you over a stretch of water. x, s its middle, L long, Wd half wide, A how tall, k how close together, c how fast
export function poolH(o, x, s, T) {
  const u = Math.abs(s - o.s) / o.L, v = Math.abs(x - o.x) / o.Wd; if (u > 1 || v > 1) return 0; const env = ss((1 - u) * 5) * ss((1 - v) * 4); let q = o.k * (s + o.c * T) + o.ph; q += 0.6 * Math.sin(q); // the face coming at you steep, the back long (tidefx.js draws the same)
  return o.A * env * Math.exp(2.2 * (Math.sin(q) - 1));
}
// ---- a whirlpool: the water sinks into a funnel and goes round. R how wide, D how deep in the middle, dir which way round
export function whirlH(o, x, s) { const r = Math.hypot(x - o.x, s - o.s); if (r >= o.R) return 0; const u = 1 - r / o.R; return -o.D * u * u * (3 - 2 * u); } // a wide shallow dish, not a shaft

// every piece of moving water in a list of things, found once for each list
const LISTS = new WeakMap();
export const wetOf = (items) => { let L = LISTS.get(items); if (!L || L.n !== items.length) { L = items.filter((o) => o.wet); L.n = items.length; LISTS.set(items, L); } return L; };
// the top of the water at x, s, ta seconds from now, as you are now (p). Out: W
const W = { top: 0, base: 0, lake: false, under: false, hz: 0, tide: 0, whirl: null };
function surf(p, list, x, s, ta) {
  const sec = typeof amp.sec === 'function' ? amp.sec(s) : null, T = p.t + ta; W.lake = !!sec && sec[10] > 0.5; W.hz = 0; W.tide = 0; W.whirl = null;
  if (W.lake) { const st = sea.t + ta * (sea.k || 1); W.base = sec[9] + swell(x, s, st, sec[14])[0] + (sea.up ? sea.up(x, s) : 0); W.under = sec[12] > 0.5; }
  else { if (!list.length) return null; W.base = height(x, s); W.under = false; } // on the open sea, or anything that looks like it
  let h = W.base;
  for (const o of list) {
    if (o.t === 'tide') { const st = p.tw?.[key(o)]; if (!st) continue; const w = tideAt(o, st, T); if (!w) continue; const q = tideH(o, w, x, s); if (q[0] > 0.02) { h += q[0]; W.tide = Math.max(W.tide, q[0]); if (q[3] < 0 && q[0] > 0.42 * q[2] && w[2] < 0.5) W.hz = 1; } }
    else if (o.t === 'pool') { if (Math.abs(s - o.s) < o.L) h += poolH(o, x, s, T); }
    else if (o.t === 'whirl') { if (Math.abs(s - o.s) < o.R && Math.abs(x - o.x) < o.R) { const d = whirlH(o, x, s); if (d < 0) { h += W.lake ? d : 0; W.whirl = o; } } }
  }
  W.top = h; return W;
}
// the water's top where you are now, if it is a floor to you right now: [lean along x, lean along s, height, how fast it rises]. Or null and the ground has its say
const OUT = [0, 0, 0, 0], E = 0.5;
function floor(p, items) {
  lid.items = items; const list = items ? wetOf(items) : [], w = surf(p, list, p.x, p.s, 0); if (!w) { p.uw = 0; return null; } const top = w.top, g = height(p.x, p.s); if (!w.lake && top - w.base < 0.02) return null; // nothing moving here: the ground as it always was
  if (top <= g + 0.05) { p.uw = 0; return null; } // the floor is above the water here
  if (w.under) { if (p.y < top - 0.5) { p.uw = 1; return null; } if (p.uw && p.vy > 1) return null; if (p.fall && !p.ride) { if (p.y < top + R0 + 0.2 && !p.dove) { p.dove = 1; lid.out.push(['wt_dive', { x: p.x, y: top, s: p.s, v: -p.vy, vs: p.vs }]); } return null; } }
  if (p.y > top + R0 + 3) { if (p.y > top + R0 + 6) { p.uw = 0; p.dove = 0; } return null; } // nowhere near it
  const hz = w.hz, tide = w.tide, wh = w.whirl, tp = (x, s, ta) => { const v = surf(p, list, x, s, ta); return v ? Math.max(v.top, height(x, s)) : height(x, s); }, a = tp(p.x + E, p.s, 0), b = tp(p.x - E, p.s, 0), c = tp(p.x, p.s + E, 0), d = tp(p.x, p.s - E, 0), f = tp(p.x, p.s, 0.02);
  OUT[0] = (a - b) / (2 * E); OUT[1] = (c - d) / (2 * E); OUT[2] = top; OUT[3] = (f - top) / 0.02;
  if (p.y <= top + R0) { // touching it
    if (p.uw) { p.uw = 0; p.air = 0; lid.out.push(['wt_up', { x: p.x, y: top, s: p.s, v: p.vy }]); }
    if (!p.grounded && p.air > 0.06 && !p.wetT) lid.out.push(['wt_touch', { x: p.x, y: top, s: p.s, v: -p.vy + OUT[3], vs: p.vs, tide }]);
    if (hz && !p.grounded && !p.fall && p.air > 0.15 && !(p.inv > 0) && (p.vy - OUT[3] - p.vs * OUT[1]) / Math.hypot(OUT[1], 1) < -48) p.slam = 1; p.wetT = 0.25; p.dove = 0; p.wh = wh; // slam: the wall hit you, you met its face from the air, hard
  }
  return OUT;
}
// after each step: the waves start, the wall hits you if you met it wrong, and a whirlpool drags you round
function after(p, items, ev) {
  if (p.wetT > 0) p.wetT -= DT; for (const e of lid.out) ev(e[0], e[1]); lid.out.length = 0;
  if (!items) return; const list = wetOf(items); if (!list.length) return;
  for (const o of list) {
    if (o.t === 'tide') { const k = key(o); if (!(p.tw && p.tw[k]) && p.s >= o.s && p.s < o.s + 400) { (p.tw || (p.tw = {}))[k] = [p.t, o.s + (Math.max(p.vs, 50) + o.c) * TIDE.lead]; ev('wt_tide', o); }
      const st = p.tw?.[k]; if (st && !st[2]) { const w = tideAt(o, st, p.t); if (w && w[3] > TIDE.lead + TIDE.breakAt) { st[2] = 1; ev('wt_break', { o, x: o.x, s: w[0] }); } } }
    else if (o.t === 'whirl') { const dx = p.x - o.x, ds = p.s - o.s, r = Math.hypot(dx, ds); if (r > o.R) { if (o.in && r > o.R + 30) o.in = 0; continue; } const sec = typeof amp.sec === 'function' ? amp.sec(p.s) : null, lk = sec && sec[10] > 0.5, lv = lk ? sec[9] : height(p.x, p.s);
      const up = p.y - lv + (lk ? o.D * Math.pow(1 - r / o.R, 2.4) : 0), u = 1 - r / o.R; if (up > 9 || up < -14) continue; const k = ss(u * 1.6) * ss((9 - up) / 6) * o.z;
      if (!o.in) { o.in = 1; ev('wt_whirl', o); }
      // round, in, and it eats your speed. Steering out and boosting both get you clear
      const tx = -ds / (r || 1) * o.dir, ts = dx / (r || 1) * o.dir; p.vx += (tx * 46 * u - dx / (r || 1) * 16) * k * DT * 2.2; p.vs += (ts * 30 * u - ds / (r || 1) * 10) * k * DT * 1.4; p.vs = Math.max(p.vs, 18); p.vs *= Math.exp(-DT * 0.45 * k);
      if (r < o.R * 0.16 && !(o.cd > p.t)) { o.cd = p.t + 2.5; if (lk && sec[12] > 0.5) { p.vy = Math.min(p.vy, -26); p.uw = 1; ev('wt_eye', { o, under: 1 }); } else { toss(p, true, 0, 1); p.vy = Math.max(p.vy, 44); ev('wt_eye', { o, under: 0 }); } } } // its eye takes you under, or throws you out
  }
  if (p.slam) { p.slam = 0; const x = p.x; hurt(p, ev, { t: 'tide', x, s: p.s }, 0); p.vy = Math.max(p.vy, 22); p.inv = Math.max(p.inv, 1.2); ev('wt_slam', { x, y: p.y, s: p.s }); }
}
// the autopilot reads it too: the top of the water a little ahead in time, and whether it is the wrong place to come down
function look(p, x, s, ta) { const w = surf(p, lid.items ? wetOf(lid.items) : [], x, s, ta); if (!w || w.under && amp.sec?.own) { lid.hz = 0; return -1e9; } lid.hz = w.hz; return w.top; } // in a world of its own the way on is down, so the autopilot dives as it always did
// skimming low over water it can dive into, the autopilot never holds on: it would only go under
function low(p) { if (amp.sec?.own) return false; const sec = typeof amp.sec === 'function' ? amp.sec(p.s) : null; return !!sec && sec[10] > 0.5 && sec[12] > 0.5 && p.y < sec[9] + 9 && !p.uw; }
// a wall coming and you in the air at the height it would hit you: the autopilot gets down to the water, the way a person would
function must(p) { if (!lid.items) return false; for (const o of wetOf(lid.items)) { if (o.t !== 'tide') continue; const st = p.tw?.[key(o)], w = st && tideAt(o, st, p.t); if (!w || w[2] > 0.4) continue; const cs = w[0] + 0.00011 * (p.x - o.x) ** 2, T = (cs - p.s) / (p.vs + o.c);
  if (T < 0 || T > 10) continue; const g = height(p.x, p.s), up = p.y - g; if (up > 3 && up < w[1] * 1.2 + 10) return true; } return false; }
Object.assign(lid, { f: floor, after, h: look, no: low, must, out: [] });

// ---- putting them down. In a made level (course.js made), and the one big wave in Tide and in Squall
export const KITW = {
  v: (x, s, z, a, n) => ({ t: 'whirl', wet: 1, x, s, y: 0, R: 70 * z, D: 6 * z, z: clamp(0.7 + z * 0.3, 0.8, 1.3), dir: n % 2 ? 1 : -1, r: 70 * z }),
  p: (x, s, z, a, n) => ({ t: 'pool', wet: 1, x, s: s + 150 * z, y: 0, L: 150 * z + 60, Wd: 160 * z + 60, A: 3.5 + 4.5 * z * (0.4 + a / 166), k: 0.06 / Math.sqrt(z), c: 13, ph: n * 1.7, r: 30 }),
  T: (x, s, z, a, n) => ({ t: 'tide', wet: 1, x, s, y: 0, H: 30 * z, c: TIDE.c, W: 2600, ph: n * 0.9, r: 30 }),
};
// the main worlds that have one: Tide and Squall, once each, a little past the middle
const BIG = { Tide: [0.58, 74], Squall: [0.5, 84] }; // where along, and how tall: well over anything else on that sea
export function tides(world, s0, L, add, pathX) { const b = BIG[world.name]; if (!b) return; const s = s0 + L * b[0]; add({ t: 'tide', wet: 1, x: pathX(s + 400), s, y: 0, H: b[1], c: TIDE.c, W: 3000, ph: 1.3, r: 30 }); }
export { NONE };
// the top of still water at s, if there is any, for starting a flight above it rather than in it
export const above = (s) => { const sec = typeof amp.sec === 'function' ? amp.sec(s) : null; return sec && sec[10] > 0.5 ? sec[9] : -1e9; };
