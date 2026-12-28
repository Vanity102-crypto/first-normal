// What you can run into is what you can see. Every landmark's own shape is cut into a fine grid of cells once, and the droplet is kept out of the cells there is stone in:
// so an arch lets you through and its legs do not. sim.js asks through `solid`, because it may not load any shapes itself. Loaded by main.js, medalw.js and checkw.js.
import * as THREE from './three.module.js';
import { shapes, merged, PLACES } from './landmarks.js';
import { solid } from './sim.js';
const N = 60, R = 1.35, G = new Map(), SZ = { dish: 0.45, tree: 0.8, lattice: 0.42, pillars: 0.6, ribs: 0.8, shards: 0.8, barrels: 0.7, steps: 0.8, rings: 0.8 };
let S = null; export const src = { shape: null, place: null }; // main.js gives the shapes it already has
// how a thing on the course stands: turn, size and how far under o.y. view.js draws by the same numbers
export function stance(o, k, e, z) {
  e.set(0, o.a || 0, 0); z.setScalar(1);
  if (o.t === 'spire') { z.set(o.r * 1.15, o.h + 3, o.r * 1.15); return -3; }
  if (k === 'ruin0') { z.set(o.r, o.h * 1.2, o.r); return -8; }
  if (k === 'ruin1') { e.set(0.12, (o.a % 1) - 0.5, (o.a % 0.7) - 0.35); z.setScalar(o.h * 0.55); return 0; }
  if (k === 'ruin2') { e.set(0, (o.a % 1.2) - 0.6, 0.1); z.setScalar(o.h * 0.55); return 0; }
  if (k === 'ruin3') { z.set(o.h * 0.22, o.h, o.h * 0.22); return -6; }
  if (o.t === 'ruin') { z.setScalar(o.h * SZ[k]); if (k === 'ribs' || k === 'barrels') e.y = (o.a % 1.4) - 0.7; return -o.h * 0.03; }
  return 0; }
// a shape as cells. The surface is walked over closely enough that no cell of it is missed. Lights (aE) are not solid
export function cells(g) {
  const p = g.attributes.position.array, E = g.attributes.aE?.array, lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < p.length; i++) { const k = i % 3; if (p[i] < lo[k]) lo[k] = p[i]; if (p[i] > hi[k]) hi[k] = p[i]; }
  const c = Math.max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / N, n = [0, 1, 2].map((k) => Math.ceil((hi[k] - lo[k]) / c) + 1), B = new Uint8Array(n[0] * n[1] * n[2]);
  for (let i = 0; i < p.length; i += 9) { if (E && E[i / 3] > 0.8) continue; const ax = p[i], ay = p[i + 1], az = p[i + 2], ux = p[i + 3] - ax, uy = p[i + 4] - ay, uz = p[i + 5] - az, vx = p[i + 6] - ax, vy = p[i + 7] - ay, vz = p[i + 8] - az, m = Math.ceil(Math.max(Math.hypot(ux, uy, uz), Math.hypot(vx, vy, vz), Math.hypot(ux - vx, uy - vy, uz - vz)) / c * 1.5) || 1;
    for (let a = 0; a <= m; a++) for (let b = 0; b <= m - a; b++) { const u = a / m, v = b / m; B[((ax + ux * u + vx * v - lo[0]) / c | 0) + n[0] * (((ay + uy * u + vy * v - lo[1]) / c | 0) + n[1] * ((az + uz * u + vz * v - lo[2]) / c | 0))] = 1; } }
  return { B, n, c, lo, hi, far: Math.hypot(...[0, 1, 2].map((k) => Math.max(Math.abs(lo[k]), Math.abs(hi[k])))) }; }
const grid = (o, k) => { const id = o.t === 'echo' ? 'p' + (o.w * 3 + o.n) : k; let g = G.get(id); if (g) return g; let q; if (o.t === 'echo') q = src.place ? src.place(o.w * 3 + o.n) : PLACES[o.w]?.[o.n] && merged(PLACES[o.w][o.n]()); else q = (src.shape || (S ||= shapes()))[k]; if (!q) return null; g = cells(q); G.set(id, g); return g; };
export const ready = (k) => { if (G.has(k) || !src.shape?.[k]) return; G.set(k, cells(src.shape[k])); }; // ahead of time, one at a time
const e = new THREE.Euler(), z = new THREE.Vector3(), q = new THREE.Quaternion(), v = new THREE.Vector3(), w = new THREE.Vector3(), a = new THREE.Vector3();
// where you touch it: [out x, out y, out s, how deep], or null
export function touch(p, o) {
  const k = o.t === 'spire' ? 'spire' + o.k : o.k, g = grid(o, k); if (!g) return null; let T = o._st; if (!T) { const d = stance(o, k, e, z); T = o._st = { d, z: z.clone(), q: new THREE.Quaternion().setFromEuler(e), r: g.far * Math.max(z.x, z.y, z.z) + R }; T.i = T.q.clone().invert(); }
  v.set(p.x - o.x, p.y - o.y - T.d, -(p.s - o.s)); if (v.lengthSq() > T.r * T.r) return null; v.applyQuaternion(T.i); const { B, n, c, lo } = g, cx = c * T.z.x, cy = c * T.z.y, cz = c * T.z.z, X = v.x / cx - lo[0] / c, Y = v.y / cy - lo[1] / c, Z = v.z / cz - lo[2] / c, ax = R / cx, ay = R / cy, az = R / cz;
  const x0 = Math.max(0, Math.floor(X - ax)), x1 = Math.min(n[0] - 1, Math.floor(X + ax)), y0 = Math.max(0, Math.floor(Y - ay)), y1 = Math.min(n[1] - 1, Math.floor(Y + ay)), z0 = Math.max(0, Math.floor(Z - az)), z1 = Math.min(n[2] - 1, Math.floor(Z + az)); if (x0 > x1 || y0 > y1 || z0 > z1) return null;
  let best = R; w.set(0, 0, 0); a.set(0, 0, 0); let some = 0; for (let l = z0; l <= z1; l++) for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) { if (!B[i + n[0] * (j + n[1] * l)]) continue; const dx = (X - i - Math.min(0.85, Math.max(0.15, X - i))) * cx, dy = (Y - j - Math.min(0.85, Math.max(0.15, Y - j))) * cy, dz = (Z - l - Math.min(0.85, Math.max(0.15, Z - l))) * cz, d = Math.hypot(dx, dy, dz); some = 1; a.x += (X - i - 0.5) * cx; a.y += (Y - j - 0.5) * cy; a.z += (Z - l - 0.5) * cz; if (d < best) { best = d; w.set(dx, dy, dz); } }
  if (!some || best >= R) return null; if (best < 1e-4) w.copy(a); if (w.lengthSq() < 1e-8) w.set(0, 1, 0); w.normalize().applyQuaternion(T.q); return [w.x, w.y, -w.z, R - best]; }
solid.touch = touch;
