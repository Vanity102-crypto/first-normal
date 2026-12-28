// Bodies for the wild ones (see wild.js). Same clay and same parts as creatures.js, which adds these to its list. They face -z.
import * as THREE from './three.module.js';
import { E, C, H, chain } from './sculpt.js';
const ball = (rx, ry, rz, x = 0, y = 0, z = 0, a = 16, b = 12) => new THREE.SphereGeometry(1, a, b).scale(rx, ry, rz).translate(x, y, z);
const tube = (pts, r, n = 14, k = 7, end = 1) => { const c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), g = new THREE.TubeGeometry(c, n, r, k, false); if (end !== 1) { const a = g.attributes.position, uv = g.attributes.uv, q = new THREE.Vector3(); for (let i = 0; i < a.count; i++) { const u = uv.getX(i), s = 1 + (end - 1) * u; c.getPointAt(Math.min(1, u), q); a.setXYZ(i, q.x + (a.getX(i) - q.x) * s, q.y + (a.getY(i) - q.y) * s, q.z + (a.getZ(i) - q.z) * s); } } return g; };
const cone = (r, h, n = 6) => new THREE.ConeGeometry(r, h, n).toNonIndexed();
const both = (f) => [1, -1].flatMap(f);
const LEG = 1, HEAD = 2, EAR = 3, HANG = 6, FLAP = 10, SWIM = 11;
const DARK = [0.06, 0.05, 0.06, 0.92], BONE = [0.90, 0.85, 0.72, 0.85];
// an eye that looks up out of the body instead of forward: a white, a pupil, a spark
const upEye = (x, y, z, r, m = [0]) => [[ball(r, r * 0.8, r * 1.1, x, y, z, 14, 10), -1.4, ...m], [ball(r * 0.6, r * 0.45, r * 0.7, x, y + r * 0.52, z - r * 0.15, 12, 9), -1, ...m], [ball(r * 0.15, r * 0.1, r * 0.15, x - r * 0.18, y + r * 0.93, z - r * 0.35, 6, 5), -1.8, ...m]];
export const MORE = {
  climber() { // all arms and two eyes. It lies flat on the rock and goes up it hand over hand, and the rock gives a little where it holds on
    const S = [0.27, 0.26, 0.38, 0.85], S2 = [0.52, 0.48, 0.62, 0.8], G = [0.55, 0.85, 0.80, 0.9], p = [E(0, 1.9, 1.2, 2.5, 1.7, 3.6, { k: 0.9, c: S, rot: [-0.18, 0, 0] }), E(0, 2.2, -1.4, 2.3, 1.75, 2.0, { k: 0.9, c: S }), E(0, 0.8, 0.2, 2.6, 0.7, 3.2, { k: 0.6, c: S2 })], q = [];
    // four that hold on: two reach up the rock, two push from below. They take turns
    const arms = [[1, -1, [2.6, 0.55, -3.8], [3.6, 0.42, -6.6], [3.1, 0.3, -9.2], 0], [-1, -1, [-2.6, 0.55, -3.8], [-3.6, 0.42, -6.6], [-3.1, 0.3, -9.2], 3.14], [1, 1, [3.0, 0.5, 2.6], [4.6, 0.38, 4.4], [5.2, 0.3, 6.8], 3.14], [-1, 1, [-3.0, 0.5, 2.6], [-4.6, 0.38, 4.4], [-5.2, 0.3, 6.8], 0]];
    for (const [d, f, a, b, c, ph] of arms) { const z0 = f < 0 ? -1.6 : 1.6, m = [LEG, ph, 1.6, z0, 0.30]; p.push(...chain([[d * 1.5, 1.1, z0], a, b, c], [0.9, 0.62, 0.42, 0.26], { m, k: 0.45, c: S })); p.push(E(c[0], 0.22, c[2] + f * 0.4, 0.75, 0.32, 0.95, { m, k: 0.25, c: S2 }));
      for (let i = 1; i < 6; i++) { const u = i / 6, x = a[0] + (c[0] - a[0]) * u, z = a[2] + (c[2] - a[2]) * u; q.push([ball(0.16, 0.08, 0.16, x - d * 0.25, 0.08, z, 6, 4), 1.1, ...m, G]); } }
    // two that do not hold anything. They curl and feel about behind it
    for (const d of [1, -1]) q.push([tube([[d * 0.9, 1.0, 4.2], [d * 1.4, 1.2, 7.0], [d * 0.8, 1.6, 9.6], [d * 1.8, 2.4, 11.4], [d * 2.6, 2.0, 10.8]], 0.42, 26, 8, 0.25), 0.05, SWIM, 1.6 + d * 0.3, 0, 0, 0.18, S]);
    q.push(...upEye(1.15, 3.35, -1.9, 0.82), ...upEye(-1.15, 3.35, -1.9, 0.82));
    // a row of lights down its back, and stony knobs either side of it
    for (let i = 0; i < 7; i++) { const z = 0.2 + i * 0.75, y = 3.62 - i * i * 0.035; q.push([ball(0.2, 0.14, 0.26, 0, y, z, 6, 4), 1.4, 0, 0, 0, 0, 0, G]); for (const d of [1, -1]) p.push(E(d * (0.9 + i * 0.12), y - 0.25 - i * 0.05, z + 0.3, 0.42, 0.3, 0.42, { k: 0.35, c: S2 })); }
    return [p, 0.2, null, q]; },
  whirl() { // a white mask with a long beak, and wings made of almost nothing. They fly in a ring and the air under the ring starts to turn
    const M = [0.88, 0.86, 0.80, 0.85], W = [0.20, 0.24, 0.30, 0.85], h = [HEAD, 0, 0.5, -1.6, 0.12], p = [E(0, 0, 0.4, 0.75, 0.62, 2.0, { k: 0.5, c: W }), E(0, 0.35, -1.7, 0.95, 0.95, 0.95, { k: 0.4, c: M, m: h }), C([0, 0.2, -2.4], [0, 0.0, -5.6], 0.34, 0.04, { k: 0.15, c: M, m: h })], q = [];
    q.push([ball(0.32, 0.36, 0.2, 0.42, 0.45, -2.5, 10, 8), 0, ...h, DARK], [ball(0.32, 0.36, 0.2, -0.42, 0.45, -2.5, 10, 8), 0, ...h, DARK], [ball(0.12, 0.12, 0.08, 0.42, 0.45, -2.66, 6, 5), 2.2, ...h], [ball(0.12, 0.12, 0.08, -0.42, 0.45, -2.66, 6, 5), 2.2, ...h]);
    for (const d of [1, -1]) { const f = [FLAP, 2.6, d * 0.7, 0, 0.32]; q.push([ball(6.4, 0.10, 1.5, d * 6.6, 0.1, 0.9, 20, 8), 0.12, ...f, W], [tube([[d * 0.6, 0.2, -0.2], [d * 4.5, 0.55, -0.9], [d * 9.0, 0.35, -0.2], [d * 13.0, 0.1, 1.2]], 0.13, 20, 5, 0.3), 0.2, ...f, M], [ball(0.2, 0.2, 0.2, d * 13.0, 0.1, 1.2, 6, 5), 2.0, ...f]);
      for (let i = 0; i < 3; i++) q.push([tube([[d * (4.5 + i * 2.6), 0.45, -0.7], [d * (5 + i * 2.8), 0.2, 1.2], [d * (5.2 + i * 3), 0.1, 2.4]], 0.05, 8, 4, 0.4), 0.5, ...f, M]); }
    for (const d of [1, 0, -1]) q.push([tube([[d * 0.2, 0, 2.2], [d * 0.6, -0.2, 5.0], [d * 0.4, -0.4, 8.0 - Math.abs(d)]], 0.07, 14, 4, 0.2), 0.6, SWIM, 2.4, 0, 0, 0.3, M]);
    return [p, 0.12, null, q]; },
  delverHead() { // the one that lives under the ground. A long pale beak, a grin full of teeth, and fronds behind the jaw like the leaves of something growing
    const K = [0.10, 0.09, 0.12, 0.9], P = [0.86, 0.82, 0.74, 0.85], h = [EAR, 0, 0, 1, 0.025], p = [E(0, 0, 1.0, 2.9, 2.6, 3.2, { k: 1.2, c: K }), E(0, 0.3, -1.6, 2.3, 2.0, 2.4, { k: 1.0, c: K }), C([0, 0.4, -3.0], [0, -0.1, -9.0], 1.5, 0.35, { k: 0.8, c: P }), C([0, -0.9, -2.6], [0, -1.0, -7.4], 1.1, 0.3, { k: 0.7, c: P }), E(0, 1.9, -0.8, 1.2, 0.7, 2.0, { k: 0.8, c: K })], q = [];
    // the grin, with teeth all along it, and a mean little eye on each side
    for (const d of [1, -1]) { q.push([tube([[d * 0.5, -0.5, -8.2], [d * 1.3, -0.45, -5.5], [d * 1.9, -0.3, -2.6], [d * 1.9, 0.1, -1.2]], 0.14, 16, 5), 0, 0, 0, 0, 0, 0, DARK]);
      for (let i = 0; i < 9; i++) { const u = i / 8, z = -7.8 + u * 6.2, x = d * (0.6 + u * 1.25); q.push([cone(0.16 + u * 0.06, 0.6 + u * 0.3).rotateX(Math.PI).translate(x, -0.55 - u * 0.05, z), 0.15, 0, 0, 0, 0, 0, BONE]); }
      q.push([ball(0.5, 0.2, 0.36, d * 1.75, 1.0, -1.7, 10, 6), -1.4], [ball(0.12, 0.16, 0.09, d * 2.03, 1.02, -1.78, 6, 5), 2.4]);
      // the fronds. They move like weed in a current, even in the air
      for (let i = 0; i < 3; i++) { const f = [HANG, i + d, 1.2, 0.5, 0.05]; q.push([ball(0.85 - i * 0.12, 0.08, 3.4 - i * 0.5, 0, 0, 0, 12, 6).rotateY(d * (0.5 + i * 0.25)).rotateZ(d * (0.35 - i * 0.3)).translate(d * (2.6 + i * 0.2), 0.6 - i * 0.9, 2.6 + i * 0.7), 0.35, ...f, [0.20, 0.42, 0.34, 0.8]], [tube([[d * 2.2, 0.6 - i * 0.9, 0.6 + i * 0.6], [d * (3.1 + i * 0.3), 0.6 - i * 0.9, 3.2 + i * 0.7], [d * (3.8 + i * 0.4), 0.6 - i * 0.9, 5.6 + i * 0.6]], 0.06, 8, 4, 0.2), 1.2, ...f]); } }
    for (let i = 0; i < 6; i++) q.push([ball(0.18, 0.18, 0.18, 0, 2.3 - i * 0.05, 0.4 - i * -0.65, 6, 5), 1.6, ...h]);
    return [p, 0.2, null, q]; },
  keeper() { // a frog the size of a house, sitting by a place worth finding, with a long blade held across its mouth. It leaves you alone, unless you hit it
    const T = [0.16, 0.30, 0.29, 0.85], Bl = [0.78, 0.76, 0.60, 0.8], Wd = [0.24, 0.14, 0.09, 0.9], St = [0.80, 0.84, 0.90, 0.9], p = [E(0, 4.2, 1.6, 4.6, 3.6, 5.2, { k: 1.4, c: T }), E(0, 3.2, -1.2, 3.8, 2.4, 4.0, { k: 1.2, c: Bl }), E(0, 6.9, -3.2, 5.3, 3.0, 4.0, { k: 1.3, c: T }), E(0, 5.3, -5.4, 3.0, 1.6, 1.8, { k: 1.0, c: Bl }), ...both((d) => [E(d * 2.9, 9.2, -3.0, 1.8, 1.7, 1.8, { k: 0.8, c: T }), ...chain([[d * 3.2, 4.0, -3.4], [d * 4.3, 1.8, -5.2], [d * 4.5, 0.5, -6.2]], [1.25, 0.9, 0.7], { k: 0.6, c: T }), ...[-0.5, 0, 0.5].map((a) => C([d * 4.5, 0.4, -6.2], [d * (4.5 + Math.sin(a + d * 0.3) * 1.9), 0.15, -6.2 - Math.cos(a) * 1.9], 0.42, 0.3, { k: 0.3, c: T })), E(d * 4.8, 2.6, 3.4, 2.4, 2.3, 3.6, { k: 1.0, c: T }), E(d * 5.3, 0.45, 0.4, 1.6, 0.45, 2.8, { k: 0.5, c: T })])], q = [];
    // the eyes, the mouth, and the spots on its back
    for (const d of [1, -1]) q.push([ball(1.25, 1.25, 0.9, d * 2.95, 9.3, -4.3, 14, 10), -1.4], [ball(0.95, 0.32, 0.4, d * 2.95, 9.3, -5.05, 12, 8), -1], [ball(0.2, 0.2, 0.12, d * 2.75, 9.6, -5.35, 6, 5), -1.8]);
    q.push([tube([[-4.6, 6.1, -5.6], [-2.4, 5.5, -6.9], [0, 5.35, -7.25], [2.4, 5.5, -6.9], [4.6, 6.1, -5.6]], 0.2, 20, 6), 0, 0, 0, 0, 0, 0, DARK]);
    for (let i = 0; i < 14; i++) { const a = i * 2.4, rr = 1.2 + (i % 5) * 0.75; q.push([ball(0.55, 0.22, 0.55, Math.cos(a) * rr * 1.1, 7.6 + Math.sin(i) * 0.3 - rr * 0.15, 2.0 + Math.sin(a) * rr * 1.2, 8, 5), 0.9, 0, 0, 0, 0, 0, [0.85, 0.95, 0.55, 0.85]]); }
    // the blade: a long shaft through the corners of the mouth, a curved edge at one end and a heavy cap at the other
    q.push([tube([[-15, 5.9, -6.8], [12.4, 5.9, -6.8]], 0.26, 12, 8), 0, 0, 0, 0, 0, 0, Wd], [ball(0.5, 0.5, 0.5, -15.1, 5.9, -6.8, 10, 8), 0.2, 0, 0, 0, 0, 0, St], [new THREE.TorusGeometry(0.75, 0.16, 6, 16).rotateY(Math.PI / 2).translate(12.4, 5.9, -6.8), 0.3, 0, 0, 0, 0, 0, [0.75, 0.6, 0.3, 0.9]]);
    for (let i = 0; i < 6; i++) q.push([new THREE.TorusGeometry(0.3, 0.07, 5, 10).rotateY(Math.PI / 2).translate(5 + i * 1.1, 5.9, -6.8), 0, 0, 0, 0, 0, 0, [0.6, 0.18, 0.15, 0.9]]);
    { const g = ball(3.4, 0.62, 0.11, 0, 0, 0, 24, 8), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), u = (x + 3.4) / 6.8; a.setXY(i, x, a.getY(i) * (1.15 - u * 0.85) + u * u * 1.8); } g.computeVertexNormals(); q.push([g.translate(15.8, 6.0, -6.8), 0.35, 0, 0, 0, 0, 0, St]); }
    return [p, 0.22, null, q]; },
  twin() { return twin(1); }, twinSad() { return twin(-1); },
  thread() { return [null, 0, null, [[new THREE.CylinderGeometry(0.3, 0.3, 1, 8, 1, true).rotateX(Math.PI / 2).translate(0, 0, -0.5), 1.8]]]; },
};
// two yellow six sided faces with a thread between them. Hit one and every one of them stops smiling
function twin(m) { const Y = [0.98, 0.78, 0.16, 0.95], p = [H(0, 0, 0, 4.2, 0.55, 0.55, { k: 0.2, c: Y })], q = [[new THREE.TorusGeometry(4.25, 0.12, 6, 6).rotateZ(Math.PI / 6 + Math.PI / 2).translate(0, 0, -0.9), 0.8, 0, 0, 0, 0, 0, [1, 0.9, 0.5, 0.9]]];
  for (const d of [1, -1]) q.push([new THREE.CapsuleGeometry(0.26, 1.1, 4, 8).translate(d * 1.25, 0.9, -1.12), 0, 0, 0, 0, 0, 0, DARK], [ball(0.32, 0.32, 0.32, d * 4.85, 0, 0, 8, 6), 1.6]);
  q.push([tube(m > 0 ? [[-1.4, -0.7, -1.15], [-0.6, -1.55, -1.2], [0.6, -1.55, -1.2], [1.4, -0.7, -1.15]] : [[-1.4, -1.75, -1.15], [-0.6, -1.0, -1.2], [0.6, -1.0, -1.2], [1.4, -1.75, -1.15]], 0.17, 14, 5), 0, 0, 0, 0, 0, 0, DARK]);
  if (m < 0) for (const d of [1, -1]) q.push([tube([[d * 0.7, 2.25, -1.15], [d * 1.8, 1.85, -1.15]], 0.12, 4, 4), 0, 0, 0, 0, 0, 0, DARK]); return [p, 0.14, null, q]; }
