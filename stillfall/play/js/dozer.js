// The Dozer, from Callum's drawing: a square stone gate on two short legs, with a sleepy oval face over the way through and one long lid across both eyes.
// A unit is a tenth of the page: x = (315 - px) / 10, y = (835 - py) / 10. It faces -z.
import * as THREE from './three.module.js';
import { E, B as Box } from './sculpt.js';
import { limb } from './clay.js';
import { Body, sheet, ss, clamp, STONE, EYE } from './beingkit.js';
export const DB = { root: 0, head: 1, lid: 2, eyeL: 3, eyeR: 4, low: 5 }, DJ = [[0, 0, 0], [0, 22, 0], [0, 32, -3.0], [4.6, 32.2, -3.8], [-3.6, 32.4, -3.8], [0, 30, -7]];
const ROCK = [0.50, 0.43, 0.38, 1], FACE = [0.92, 0.92, 0.74, 1], DARKR = [0.38, 0.32, 0.29, 1];
const lump = (x, y, z, s) => Math.sin(x * s + 1.3 * Math.sin(y * s * 0.7)) * Math.sin(y * s * 1.1 + 0.9 * Math.sin(z * s)) * Math.sin(z * s * 0.9 + 0.7 + x * s * 0.3);
export function dozerBody() {
  const B = new Body(), b = DB, L = [], add = (q, ...a) => { for (const x of a) { x.b = q; x.c = x.c || ROCK; L.push(x); } }, worn = (p, k = 0.75) => { const f = p.d; p.d = (x, y, z) => { const m = f(x, y, z); return m > 4 ? m : m + lump(x, y, z, 0.42) * k + lump(x, y, z, 1.3) * k * 0.3; }; return p; };
  // the legs: two blocks, not quite the same, standing a little apart from what they carry
  add(b.root, worn(Box(17.4, 7.0, 0.4, 5.0, 12.6, 5.6, 1.1, { k: 0.3 })), worn(Box(-15.2, 8.0, -0.2, 4.5, 13.8, 5.4, 1.1, { k: 0.3 })), worn(Box(17.6, -6, 0.4, 6.4, 2.2, 7.0, 0.9, { k: 0.6, c: DARKR })), worn(Box(-15.4, -6, -0.2, 6.0, 2.0, 6.8, 0.9, { k: 0.6, c: DARKR })));
  // the block across the top, its lower edge bowed, and the oval face standing out of it
  const slab = worn(Box(0, 32.4, 0, 15.6, 9.2, 5.4, 1.2, { k: 0.4 })); { const f = slab.d; slab.d = (x, y, z) => Math.max(f(x, y, z), Math.abs(x) < 14 && Math.abs(z) < 9 ? (1.6 * Math.cos(clamp(x / 14, -1, 1) * 1.57) - (y - 22.4)) * 0.7 : -9); } add(b.head, slab);
  // the oval is let into the block: a deep hollow, and in it a smooth pale face, domed, older than the gate it was set in
  const oval = (x, y, a, q) => Math.hypot(x / a, (y - 32) / q), dome = (g) => { const f = E(0, 32, -3.0, 11.2 + g, 6.2 + g, 4.6 + g * 1.6, {}).d; return (x, y, z) => f(x, y, z); };
  { const f = slab.d; slab.d = (x, y, z) => { const m = f(x, y, z), o = (1 - oval(x, y, 12.9, 7.5)) * 7.5; return Math.max(m, Math.min(o, -(z + 2.6))); }; }
  const F = [worn(E(0, 32, -3.0, 11.2, 6.2, 4.6, { k: 0.5, c: FACE, b: b.head }), 0.05), E(0, 27.9, -5.2, 4.2, 1.2, 1.2, { k: 1.8, c: FACE, b: b.head }), E(0.5, 31.6, -7.2, 1.0, 2.6, 0.8, { k: 1.6, c: FACE, b: b.head })];
  const eyes = [[4.6, 32.2, -4.5], [-3.6, 32.4, -4.5]], cut = [...eyes.map(([x, y, z]) => (p, q, r) => 2.86 - Math.hypot(p - x, q - y, (r - z) * 0.8)), ...[0.9, -0.3].map((x) => (p, q, r) => 0.30 - Math.hypot(p - x, q - 29.0, (r + 7.0) * 0.5))];
  // corners the wind and the years have taken: flat breaks, none of them alike
  const br = [[15.6, 41.6, -5.4, 0.7, 0.62, -0.36, 1.5], [-15.6, 41.6, 0, -0.62, 0.78, 0.1, 2.0], [-15.6, 23.4, -5.4, -0.6, -0.35, -0.72, 1.2], [-19.7, 21.8, -5.6, -0.66, 0.6, -0.45, 1.6], [22.4, 19.6, -5.2, 0.62, 0.6, -0.5, 1.7], [12.4, 19.6, -5.2, -0.5, 0.5, -0.7, 0.9], [22.4, -2, -5.2, 0.7, 0, -0.71, 1.1], [-10.7, 6, -5.6, 0.7, 0.1, -0.7, 0.9], [0, 41.6, -5.4, 0.1, 0.75, -0.65, 0.7]];
  for (const p of F) { const f = p.d; p.d = (x, y, z) => { let m = f(x, y, z); if (z < 0) for (const c of cut) m = Math.max(m, c(x, y, z)); return m; }; }
  for (const p of L) { const f = p.d; p.d = (x, y, z) => { let m = f(x, y, z); if (m < 4) for (const [a, e, g, u, v, w, t] of br) { const far = Math.hypot(x - a, y - e, z - g); if (far < 12) m = Math.max(m, (x - a) * u + (y - e) * v + (z - g) * w + t * 1.3 + lump(x, y, z, 0.8) * 0.4 - Math.max(0, far - 3.5) * 1.1); } return m; }; }
  B.clay(L, 0.36, STONE, 0.4); B.clay(F, 0.17, STONE, 0.5);
  // one long lid over both eyes: the upper half of the face itself, cut straight across the way he drew it, and it rolls up like a shutter
  { const f = dome(0.55), g = dome(-0.35); B.clay([{ ...E(0, 34, -4, 11, 5, 5, { b: b.lid, c: FACE, k: 0.3 }), d: (x, y, z) => Math.max(f(x, y, z), -g(x, y, z), 33.0 + x * 0.035 - y, z + 3.2) + lump(x, y, z, 1.1) * 0.04 }], 0.2, STONE, 0.4); }
  eyes.forEach(([X, Y, Z], i) => { const c = [X, Y, Z + 0.7]; /* set back in their sockets */ const g = new THREE.SphereGeometry(2.75, 40, 28).rotateX(Math.PI / 2).translate(...c); B.shape(g, i ? b.eyeR : b.eyeL, EYE, [1, 1, 1], (x, y, z) => [x - c[0], y - c[1], z - c[2], 0], (x, y) => 0.4 + 0.6 * ss(c[1] + 1.9, c[1] - 0.6, y)); });
  return B.done();
}
