// The animals. Bodies are sculpted in one piece (see sculpt.js), small hard things are stuck on after. They face -z.
import * as THREE from './three.module.js';
import { sculpt, E, C, H, B, chain } from './sculpt.js';
import { STRANGE } from './strange.js'; // everything on land
import { MORE } from './kin.js'; // the wild ones
import { FOES } from './foebody.js'; // the ones out to get you
const ball = (rx, ry, rz, x = 0, y = 0, z = 0, a = 18, b = 12) => new THREE.SphereGeometry(1, a, b).scale(rx, ry, rz).translate(x, y, z);
const tube = (pts, r, n = 14, k = 8, end = 1) => { const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), n, r, k, false); if (end !== 1) { const c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), a = g.attributes.position, uv = g.attributes.uv, q = new THREE.Vector3(); for (let i = 0; i < a.count; i++) { const u = uv.getX(i), s = 1 + (end - 1) * u; c.getPointAt(Math.min(1, u), q); a.setXYZ(i, q.x + (a.getX(i) - q.x) * s, q.y + (a.getY(i) - q.y) * s, q.z + (a.getZ(i) - q.z) * s); } } return g; };
const cyl = (r0, r1, h, x, y, z, n = 12) => new THREE.CylinderGeometry(r1, r0, h, n, 1).translate(x, y + h / 2, z);
const box = (w, h, d, x = 0, y = 0, z = 0) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
const flat = (g) => { g = g.index ? g.toNonIndexed() : g; g.computeVertexNormals(); return g; };
// how things move: leg, head, ears and tail, arm, spin, hang, swish
export const LEG = 1, HEAD = 2, EAR = 3, ARM = 4, SPIN = 5, HANG = 6, SWISH = 7, FLAP = 10, SWIM = 11;
// part: [geometry, glow, how it moves, phase, pivot y, pivot z, how much, colour]. aC past 1.5 means a colour of their own, see beastVS
// coat: what it is covered in. 0 scales and stone, 1 hair, feathers or grain, 2 wet skin, 3 plain. Kept with the shade in aX.z, two to a kind
function join(parts, body, coat = 0) {
  const P = [], N = [], X = [], G = [], K = [], I = [];
  for (const b of [].concat(body || [])) { const o = P.length / 3; for (const [d, s] of [[P, b.P], [N, b.N], [X, b.X], [G, b.G], [K, b.C]]) for (let i = 0; i < s.length; i++) d.push(coat && d === X && i % 4 === 2 ? s[i] + coat * 2 : s[i]); for (const i of b.I) I.push(i + o); }
  for (const [g, e = 0, m = 0, ph = 0, py = 0, pz = 0, am = 0, c = null] of parts) { const o = P.length / 3, a = g.attributes.position.array, b = g.attributes.normal.array, n = a.length / 3; let cx = 0, cy = 0, cz = 0; if (e < -0.7) { g.computeBoundingBox(); const q = g.boundingBox; cx = 0; cy = (q.min.y + q.max.y) / 2; cz = 0; }
    for (let i = 0; i < a.length; i++) { P.push(a[i]); N.push(b[i]); } const ty = coat && c && 0.3 * c[0] + 0.6 * c[1] + 0.1 * c[2] < 0.8 && c[0] + c[1] + c[2] > 0.34 ? coat * 2 : 0; for (let i = 0; i < n; i++) { X.push(e, m, 1 + ty, 1); G.push(ph, py, pz, am); if (e < -0.7) K.push(cx, cy, cz, 0); else if (c) K.push(c[0], c[1], c[2], c[3] ?? 0.9); else K.push(1, 1, 1, 0); } if (g.index) for (const i of g.index.array) I.push(i + o); else for (let i = 0; i < n; i++) I.push(i + o); }
  const g = new THREE.BufferGeometry(), at = (n, a, k) => g.setAttribute(n, new THREE.Float32BufferAttribute(a, k)); at('position', P, 3); at('normal', N, 3); at('aX', X, 4); at('aG', G, 4); at('aC', K, 4); g.setIndex(I); return g;
}
const both = (f) => [1, -1].flatMap(f);
// proper eyes: a white, a pupil, and a spark in it. They blink
const look = (x, y, z, r, m = [0], out = 0) => both((d) => [[ball(r, r * 1.12, r * 0.8, d * x, y, z, 14, 10), -1.4, ...m], [ball(r * 0.62, r * 0.74, r * 0.42, d * (x + out * r * 0.42), y, z - r * 0.55, 12, 9), -1, ...m], [ball(r * 0.17, r * 0.17, r * 0.12, d * (x + out * r * 0.42) - r * 0.2, y + r * 0.28, z - r * 0.98, 6, 5), -1.8, ...m]]);
const DARK = [0.07, 0.055, 0.06, 0.92], CREAM = [0.95, 0.90, 0.80, 0.8], PINK = [0.95, 0.56, 0.56, 0.8], BONE = [0.90, 0.83, 0.68, 0.85], WOOL = [0.98, 0.96, 0.92, 0.8];
const TINT = [2, 0, 0, 2], TINT2 = [3, 0, 0, 3], FUR = [4, 0, 0, 4], FUR2 = [5, 0, 0, 5]; // picked per animal
const rand = (q) => () => (q = (q * 16807) % 2147483647) / 2147483647;
// lumps of wool or feathers all over an egg
const fluff = (n, x, y, z, a, b, c, r, o, keep = () => true) => { const L = [], R = rand(n * 7 + 3); for (let i = 0; i < n; i++) { const v = 1 - 2 * (i + 0.5) / n, t = i * 2.39996, s = Math.sqrt(1 - v * v), X = Math.cos(t) * s, Z = Math.sin(t) * s; if (!keep(X, v, Z)) continue; const q = r * (0.8 + R() * 0.45); L.push(E(x + X * a, y + v * b, z + Z * c, q, q, q, o)); } return L; };
// four legs with a knee and a foot in them. at: [x, z, phase, thick, how far the knee sits forward]
const legs = (at, top, am, th, o = {}) => at.flatMap(([x, z, ph, w = 1, kn = 0]) => { const m = [LEG, ph, top, z, am], s = Math.sign(x), ky = top * 0.5, c = o.c, k = o.k ?? 0.5; return [C([x, top * 0.98, z], [x - s * 0.05, ky, z + kn], th * w * 1.35, th * 0.78, { m, c, k }), C([x - s * 0.05, ky, z + kn], [x - s * 0.08, th * 1.1, z + kn * 0.35], th * 0.78, th * 0.66, { m, c: o.c2 || c, k: k * 0.5 }), E(x - s * 0.08, th * 0.55, z + kn * 0.35 - th * 0.25, th * 0.95, th * 0.62, th * 1.15, { m, c: o.hoof || DARK, k: 0.12 })]; });
// a ring, a triangle, and something that looks at you without having a face
const hoop = (R, r, x = 0, y = 0, z = 0, rx = 0, ry = 0) => new THREE.TorusGeometry(R, r, 8, 44).rotateX(rx).rotateY(ry).translate(x, y, z);
const tri = (R, r, x = 0, y = 0, z = 0) => new THREE.TorusGeometry(R, r, 6, 3).rotateZ(Math.PI / 2).translate(x, y, z);
const glim = (x, y, z, r, m = [0]) => [[hoop(r, r * 0.13, x, y, z), 0.9, ...m], [ball(r * 0.40, r * 0.40, r * 0.40, x, y, z, 14, 10), 2.0, ...m]];
const MAKE = {
  ...STRANGE,
  skywhale() { // it was here before the sky was. It rows
    const p = [...chain([[0, 0, -11], [0, 0.2, -4], [0, 0.4, 4], [0, 0.5, 11], [0, 0.6, 19]], [3.5, 4.9, 4.2, 2.3, 0.5], { k: 3 }), ...Array.from({ length: 28 }, (_, i) => { const a = i / 28 * 6.2832, b = (i + 1) / 28 * 6.2832; return C([Math.cos(a) * 5.2, Math.sin(a) * 4.7, -13.4], [Math.cos(b) * 5.2, Math.sin(b) * 4.7, -13.4], 0.75, 0.75, { k: 1.0 }); }), ...Array.from({ length: 6 }, (_, i) => { const a = i / 6 * 6.2832 + 0.52; return C([Math.cos(a) * 5.0, Math.sin(a) * 4.5, -13.4], [Math.cos(a) * 4.0, Math.sin(a) * 3.6, -6.5], 0.8, 0.8, { k: 1.2 }); }), ...Array.from({ length: 6 }, (_, i) => C([0, 3.8 - Math.abs(i - 1.5) * 0.35, i * 3.4 - 7], [0, 7.4 - Math.abs(i - 1.5) * 0.8, i * 3.4 - 4.6], 1.0, 0.08, { k: 1.0 })), ...Array.from({ length: 6 }, (_, i) => both((d) => { const z = i * 3.5 - 8, l = 15.5 - Math.abs(i - 1.8) * 2.0, m = [FLAP, 1.15 + i * 0.05, d * 3.8, 0, 0.34]; return [C([d * 3.2, -0.6, z], [d * (3.4 + l * 0.6), -0.9, z + 1.6], 0.95, 0.62, { k: 0.9, m }), E(d * (3.4 + l * 0.8), -0.9, z + 2.4, l * 0.29, 0.62, 1.7, { k: 0.5, m, rot: [0, -d * 0.24, 0] })]; })).flat()];
    const q = [[ball(2.3, 2.3, 2.3, 0, 0, -13.2, 22, 16), 2.0], [hoop(3.7, 0.16, 0, 0, -13.8), 1.2, SPIN, 0, 0, 0, 0.3], [tri(4.0, 0.14, 0, 0, -14.1), 1.0, SPIN, 0, 0, 0, -0.2]]; for (const d of [1, -1]) for (let i = 0; i < 9; i++) q.push([ball(0.22, 0.5, 0.5, d * (4.75 - Math.pow(Math.abs(i - 3), 2) * 0.09), 1.0, i * 1.9 - 8.6, 8, 6), 1.6]); for (let i = 0; i < 5; i++) { const a = i / 5 * 6.2832; q.push([tube([[0, 0.6, 17], [Math.cos(a) * 2.2, 0.6 + Math.sin(a) * 2.2, 24], [Math.cos(a) * 3.4, 0.6 + Math.sin(a) * 3.0, 33], [Math.cos(a) * 3.0, 0.6 + Math.sin(a) * 2.4, 43]], 0.34, 40, 6, 0.1), i % 2 ? 0.7 : 0.2, SWIM, 1.4, 0, 0, 0.022]); }
    return [p, 0.62, (x, y, z, c) => c[3] < 0.1 && Math.abs(x) < 5.2 && z > -11 && z < 14 && Math.sin(z * 1.1 + Math.abs(x) * 0.8) > 0.72 ? [0.96, 0.90, 0.76, 0.45] : null, q]; },
  weed() { // going somewhere
    const q = [], Q = rand(77); for (let i = 0; i < 22; i++) q.push([new THREE.TorusGeometry(0.62 + Q() * 0.36, 0.035, 4, 16, 3.4 + Q() * 2.8).rotateX(Q() * 6).rotateY(Q() * 6).rotateZ(Q() * 6).translate(Q() * 0.2 - 0.1, Q() * 0.2 - 0.1, Q() * 0.2 - 0.1), 0, 0, 0, 0, 0, 0, i % 3 ? [0.52, 0.36, 0.18, 0.9] : [0.70, 0.52, 0.28, 0.9]]); return [null, 0, null, q]; },
};
Object.assign(MAKE, MORE);
Object.assign(MAKE, FOES);
export const KINDS = Object.keys(MAKE);
const COAT = { whirl: 1, keeper: 2, climber: 2, holder: 3, twin: 3, twinSad: 3,  strider: 1, grazer: 1, puff: 3, turtle: 3, snail: 2, pip: 1, moa: 1, longneck: 1, jelly: 3 };
export function creature(k) { const [p, h, paint, q] = MAKE[k](); return join(q, p ? sculpt(p, h, paint) : null, COAT[k]); }
// the arch the long ones are bent into. See wormVS for what the numbers mean
export function wormShape() {
  const P = [], Q = [], I = [], add = (g, n) => { const b = P.length / 3; for (const v of g) { P.push(v[0], v[1], v[2]); Q.push(v[3], v[4], v[5], v[6]); } for (const i of n) I.push(b + i); };
  { const v = [], n = [], A = 22, U = 300; for (let j = 0; j <= U; j++) for (let i = 0; i <= A; i++) v.push([i / A * 6.28319, 1, j / U, 0, 0, 0, 0]); for (let j = 0; j < U; j++) for (let i = 0; i < A; i++) { const a = j * (A + 1) + i; n.push(a, a + 1, a + A + 1, a + 1, a + A + 2, a + A + 1); } add(v, n); }
  { const v = [], n = []; for (let i = 0; i <= 22; i++) v.push([i / 22 * 6.28319, 0.98, 0.002, 0, 0, 0, 0]); const c = v.length; v.push([0, 0.0, 0.03, 0, 0, 0, 0]); for (let i = 0; i < 22; i++) n.push(i, i + 1, c); add(v, n); }
  for (let k = 0; k < 6; k++) { const v = [], n = []; for (let j = 0; j <= 10; j++) for (let i = 0; i <= 6; i++) v.push([i / 3 - 1, j / 10, 0, 1, k / 6 * 6.28319, 0, 0]); for (let j = 0; j < 10; j++) for (let i = 0; i < 6; i++) { const a = j * 7 + i; n.push(a, a + 1, a + 7, a + 1, a + 8, a + 7); } add(v, n); for (let t = 0; t < 7; t++) for (const x of [-0.75, -0.25, 0.25, 0.75]) { const l = 0.16 + t * 0.12; add([[x - 0.09, l, 0, 1, k / 6 * 6.28319, 1, 0], [x + 0.09, l, 0, 1, k / 6 * 6.28319, 1, 0], [x, l + 0.05, 0, 1, k / 6 * 6.28319, 1, 1]], [0, 1, 2]); } }
  for (let j = 0; j < 46; j++) for (const [th, s] of [[1.5708, 1], [1.05, 0.55], [2.09, 0.55]]) { const u = 0.035 + j * 0.0195, h = s * (0.8 + 0.7 * Math.sin(j * 0.55) ** 2) * (1 - u * 0.6); add([[th, 0, u, 2, h, 0, 0], [th, 0, u + 0.016, 2, h, 0, 0], [th, 1, u + 0.010, 2, h, -1.1, 0]], [0, 1, 2]); }
  for (const d of [1, -1]) { const g = new THREE.SphereGeometry(1, 12, 10), a = g.attributes.position, v = []; for (let i = 0; i < a.count; i++) v.push([a.getX(i), a.getY(i), 0, 3, d, a.getZ(i), 1]); add(v, g.index.array); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aQ', new THREE.Float32BufferAttribute(Q, 4)); g.setIndex(I); return g;
}
// the soul stage builds its own creatures out of the same clay (soulbeasts.js)
export { join, ball, tube, cyl, flat, hoop, both };
