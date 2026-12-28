// Fathom, the deep (worlds.js DEEP). The way down, as plain numbers the ground, the droplet and the picture all read.
// It is laid out the way a made level is, in parts that melt into each other (sections.js), only its parts are fixed and it always starts in the same place.
// Sunlit weed, then a reef, then the reef stops at a wall and the floor drops away into the blue, then the blue goes out over the abyss,
// where the vents are. The vents' heat comes up as one great current along a slope, and it carries you back to the light and out into the open sea and the way out.
import { WORLDS, DEEP, ORDER } from './worlds.js';
import { profile } from './sections.js';
import { LEN, pathX, rng } from './course.js';
import { amp, height } from './terrain.js';

const W = WORLDS[DEEP], clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ss = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
export const BASE = DEEP * LEN, END = W.len, MW = 300; // where it starts, how long it is, and how long each melt from one part to the next takes
export const NEXT = ORDER[ORDER.indexOf(DEEP) + 1]; // the way out goes on to the world after this one
export const SEA = 0; // the water's top, everywhere in here
const nine = (l) => [...l, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0].slice(0, 13);
// the parts: where each starts, its land, how deep the floor sinks under the water, water colour, how clear, reef, weed, and the deep look (0 sun, 1 twilight, 2 the dark)
const sea = { ...W, sand: '#1b6a74', sand2: '#0c3c52', stone: '#1e3444' };
const PARTS = [
  [0, [6, 11, 0, 0, 0, 70, 0, 0, 0, 15, 7, 0.6, 16], 30, '#1f9ab4', 0.86, 0.45, 1.0, 0],
  [1500, [6, 14, 0, 0, 30, 80, 0, 0, 0, 17, 8, 0.8, 18], 32, '#17a8c2', 0.9, 1.0, 0.25, 0],
  [2700, [6, 22, 0, 0, 0, 150, 0, 0, 0, 40, 14, 0.7, 90], 440, '#0b5a9c', 0.92, 0.15, 0, 1],
  [4300, [9, 26, 0, 46, 0, 210, 0, 0, 0, 46, 16, 0.5, 110], 880, '#05204c', 0.95, 0.0, 0, 2],
  [7120, [7, 20, 0, 0, 0, 150, 0, 0, 0, 36, 12, 0.6, 80], 390, '#0b5a9c', 0.92, 0.1, 0, 1],
  [7760, [6, 14, 0, 0, 24, 80, 0, 0, 0, 16, 8, 0.8, 17], 34, '#19a2be', 0.88, 0.9, 0.2, 0],
  [8550, [3, 6, 0, 0, 0, 40, 0, 0, 14, 0, 0, 0, 0], 0, '#1a92b4', 0.8, 0, 0, -1], // the open sea: no clear water, the waves are the ground
];
W.parts = PARTS.map(([at, land, dep, wc, cl, cor, kelp, band]) => { const lake = band >= 0; return { at, lake, wat: SEA, wc, band, w: band < 0 ? sea : W,
  q: { land, kind: lake ? 3 : 1, dep: lake ? dep : 0, sw: 0.15, wv: 1, ch: band === 0 ? 0.18 : 0, cl, fish: 0, cor, kelp, grav: 1, rk: 0, pl: 0, st: 0, day: 2, band } }; });
// past the way out the ground is already the next world's, so nothing moves under you on the way through
{ const n = WORLDS[NEXT]; W.parts.push({ at: END + MW * 0.5 + 60, lake: false, wat: SEA, wc: '#1a92b4', band: -1, w: n, q: { land: nine(n.land), kind: 0, dep: 0, wv: 1, ch: 0, cl: 0.7, fish: 0, cor: 0, kelp: 0, grav: 1, rk: 0, pl: 0, st: 0, day: 2, band: -1 } }); }
W.sec = profile(W.parts, MW, BASE); W.sec.own = W;

// ---- the currents. Lines of moving water you can ride: [metres along, metres off the path, height] each, then how wide and how fast
// They pull you along them, and push you back in if you are near the middle. Off to the side they are nothing at all
const LINES = [
  { k: 'fall', r: 46, v: 30, pts: [[2560, 0, -6], [2760, 0, -60], [3000, 6, -190], [3320, 0, -300], [3700, -20, -360]] }, // over the wall and down the face of it
  { k: 'river', r: 60, v: 34, pts: [[3700, -20, -360], [4000, 10, -380], [4250, 0, -440], [4500, -10, -640], [4800, 0, -790]] }, // the twilight river, and down off the second wall
  { k: 'rise', r: 95, v: 40, pts: [[6380, 0, -845], [6650, 0, -812], [6820, 0, -755], [6900, 0, -650], [6965, 0, -515], [7050, 0, -395], [7220, 0, -300], [7450, 0, -150], [7700, 0, -50]] }, // the vents' heat, all of it, going back up the slope
  { k: 'breach', r: 42, v: 52, pts: [[8140, 0, -34], [8220, 0, -24], [8275, 0, -2], [8310, 0, 26]] }, // and out
];
// the vents on the abyss floor, each with its own column of warm water going straight up. Made once, the first time anybody asks with the deep's ground under them
let VENTS = null;
export function vents() {
  if (VENTS) return VENTS; if (amp.sec !== W.sec) return []; const R = rng(4711), out = [];
  for (let s = 4950; s < 6450; s += 70 + R() * 90) { const side = R() < 0.5 ? -1 : 1, off = side * (8 + R() * 150), x = pathX(BASE + s) + off; let g = height(x, BASE + s); for (let i = 0; i < 6; i++) g = Math.min(g, height(x + Math.cos(i * 1.047) * 3.4, BASE + s + Math.sin(i * 1.047) * 3.4)); /* its low side goes into the slope too */ out.push({ s, off, x, g, h: 7 + R() * 16, r: 2.2 + R() * 2.4, hot: 0.6 + R() * 0.6, ph: R() * 6.28 }); }
  return (VENTS = out);
}
// every line cut into short straight pieces, for asking quickly
const SEG = []; for (const L of LINES) for (let i = 0; i + 1 < L.pts.length; i++) { const [a, b] = [L.pts[i], L.pts[i + 1]]; SEG.push({ L, a, b, i, n: L.pts.length - 1 }); }
export const currents = () => LINES;
// how much current there is at a place, and which way: [vx, vy, vs, how much]. Off the lines, and in the vents' columns
const out4 = [0, 0, 0, 0];
export function flow(x, y, s) {
  const y0 = s - BASE; out4[0] = out4[1] = out4[2] = out4[3] = 0; if (y0 < 2400 || y0 > 8500) return out4;
  for (const g of SEG) { const { a, b, L } = g; if (y0 < a[0] - L.r || y0 > b[0] + L.r) continue;
    const ax = pathX(BASE + a[0]) + a[1], bx = pathX(BASE + b[0]) + b[1], ds = b[0] - a[0], dx = bx - ax, dy = b[2] - a[2], l2 = ds * ds + dx * dx + dy * dy;
    let t = ((y0 - a[0]) * ds + (x - ax) * dx + (y - a[2]) * dy) / l2; t = clamp(t, 0, 1); const qx = ax + dx * t, qy = a[2] + dy * t, qs = a[0] + ds * t, d = Math.hypot(x - qx, y - qy, y0 - qs); if (d > L.r) continue;
    // stronger in the middle, and it fades in at the start of a line and out at the end
    const u = (g.i + t) / g.n, k = ss(1 - d / L.r) * ss(u * 6) * ss((1 - u) * 5), l = Math.sqrt(l2), v = L.v * k;
    if (k > out4[3]) { out4[0] = dx / l * v + (qx - x) * k * 1.2; out4[1] = dy / l * v + (qy - y) * k * 1.4; out4[2] = ds / l * v; out4[3] = k; } }
  if (y0 > 4800 && y0 < 6600) for (const o of vents()) { const q = Math.abs(y0 - o.s); if (q > 40) continue; const d = Math.hypot(x - o.x, y0 - o.s), up = y - o.g - o.h; if (d > o.r * 5 || up < -2 || up > 190) continue;
    const k = ss(1 - d / (o.r * 5)) * ss((190 - up) / 120) * o.hot; if (k > out4[3]) { out4[0] = (o.x - x) * k * 0.6; out4[1] = 26 * k; out4[2] = 0; out4[3] = k; } }
  return out4;
}
// how deep in a place is, and which look it has: 0 sunlit, 1 the twilight, 2 the dark. Water deeper than this is twilight, deeper again is night
export const TWI = 150, NIGHT = 520;
export const band = (dm) => dm < TWI ? 0 : dm < NIGHT ? 1 : 2;
// the droplet in here, after the water has had its say (deep.js move): the currents carry you, and down deep everything is slower and the water holds you less
export function move(p, DT) {
  const f = flow(p.x, p.y, p.s), k = f[3]; p.cur = k; if (k <= 0.01) return;
  p.vx += (f[0] - p.vx * 0.3) * k * 3 * DT; p.vy += (f[1] - p.vy) * k * 5 * DT + p.vy * k * 1.6 * DT; // the water's own drag does not hold you back inside one
  if (f[2] > p.vs) p.vs += (f[2] - p.vs) * k * 1.8 * DT; else if (f[1] > 5) p.vs += (Math.max(f[2], 18) - p.vs) * k * 1.6 * DT; // going up, it takes your speed and turns it into height
  if (p.fall && f[1] > 0) p.vy -= 10 * k * DT; // hold to fight your way out of it
}
