// The Dozer, from Callum's drawing: a square stone gate on two short legs, with a sleepy oval face over the way through and one long lid across both eyes.
// A unit is a tenth of the page: x = (315 - px) / 10, y = (835 - py) / 10. It faces -z.
import * as THREE from './three.module.js';
import { E, B as Box } from './sculpt.js';
import { limb } from './clay.js';
import { Body, sheet, ss, clamp, STONE, EYE } from './beingkit.js';
export const DB = { root: 0, head: 1, lid: 2, eyeL: 3, eyeR: 4, low: 5 }, DJ = [[0, 0, 0], [0, 22, 0], [0, 36.5, -7.2], [5.0, 32.2, -4.2], [-3.4, 32.4, -4.2], [0, 30, -7]];
const ROCK = [0.56, 0.45, 0.38, 1], FACE = [0.66, 0.555, 0.47, 1], DARKR = [0.40, 0.32, 0.29, 1];
const lump = (x, y, z, s) => Math.sin(x * s + 1.3 * Math.sin(y * s * 0.7)) * Math.sin(y * s * 1.1 + 0.9 * Math.sin(z * s)) * Math.sin(z * s * 0.9 + 0.7 + x * s * 0.3);
export function dozerBody() {
  const B = new Body(), b = DB, L = [], add = (q, ...a) => { for (const x of a) { x.b = q; x.c = x.c || ROCK; L.push(x); } }, worn = (p, k = 0.5) => { const f = p.d; p.d = (x, y, z) => { const m = f(x, y, z); return m > 4 ? m : m + lump(x, y, z, 0.42) * k + lump(x, y, z, 1.3) * k * 0.3; }; return p; };
  // the legs: two blocks, not quite the same, standing a little apart from what they carry
  add(b.root, worn(Box(17.4, 7.0, 0.4, 5.0, 12.6, 5.6, 1.1, { k: 0.3 })), worn(Box(-15.2, 8.0, -0.2, 4.5, 13.8, 5.4, 1.1, { k: 0.3 })), worn(Box(17.6, -6, 0.4, 6.4, 2.2, 7.0, 0.9, { k: 0.6, c: DARKR })), worn(Box(-15.4, -6, -0.2, 6.0, 2.0, 6.8, 0.9, { k: 0.6, c: DARKR })));
  // the block across the top, its lower edge bowed, and the oval face standing out of it
  const slab = worn(Box(0, 32.4, 0, 15.6, 9.2, 5.4, 1.2, { k: 0.4 })); { const f = slab.d; slab.d = (x, y, z) => Math.max(f(x, y, z), Math.abs(x) < 14 && Math.abs(z) < 9 ? (1.6 * Math.cos(clamp(x / 14, -1, 1) * 1.57) - (y - 22.4)) * 0.7 : -9); } add(b.head, slab);
  add(b.head, worn(E(0, 32.0, -4.6, 11.8, 6.6, 3.6, { k: 0.5, c: FACE }), 0.12), E(0, 27.4, -6.4, 6.5, 1.7, 1.7, { k: 1.4, c: FACE }));
  { const ring = new THREE.CatmullRomCurve3(Array.from({ length: 24 }, (_, i) => { const a = i / 24 * 6.2832; return new THREE.Vector3(Math.cos(a) * 12.4, 32 + Math.sin(a) * 7.1, -5.6); }), true).getPoints(40).map((p) => [p.x, p.y, p.z]); add(b.head, ...limb(ring, ring.map(() => 0.62), 40, { k: 0.5, c: DARKR })); } // the rim round it
  const eyes = [[5.0, 32.2, -4.2], [-3.4, 32.4, -4.2]], cut = [...eyes.map(([x, y, z]) => (p, q, r) => 3.55 - Math.hypot(p - x, (q - y) * 1.0, r - z)), ...[0.65, -0.55].map((x) => (p, q, r) => 0.30 - Math.hypot(p - x, q - 28.9, (r + 8.1) * 0.5))];
  for (const p of L) { const f = p.d; p.d = (x, y, z) => { let m = f(x, y, z); if (y > 24 && z < 0) for (const c of cut) m = Math.max(m, c(x, y, z)); return m; }; }
  B.clay(L, 0.36, STONE, 0.4);
  // one long lid over both eyes, straight across, the way he drew it, and a thin one that comes up from under
  B.clay([worn(Box(0.7, 35.6, -6.9, 9.3, 2.1, 1.7, 0.55, { b: b.lid, c: FACE, k: 0.4, rot: [0, 0, 0] }), 0.10)], 0.22, STONE, 0.5); for (const [x, y, z] of eyes) B.clay([worn(E(x, y - 3.5, z - 2.6, 3.5, 0.9, 1.4, { b: b.low, c: FACE, k: 0.4 }), 0.06)], 0.2, STONE, 0.5);
  eyes.forEach((c, i) => { const g = new THREE.SphereGeometry(3.3, 40, 28).rotateX(Math.PI / 2).translate(...c); B.shape(g, i ? b.eyeR : b.eyeL, EYE, [1, 1, 1], (x, y, z) => [x - c[0], y - c[1], z - c[2], 0], (x, y) => 0.4 + 0.6 * ss(c[1] + 2.4, c[1] - 0.4, y)); });
  return B.done();
}
