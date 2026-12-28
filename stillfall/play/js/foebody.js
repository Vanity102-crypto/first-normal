// Bodies for the things out to get you (see foes.js). Same clay and the same parts as creatures.js, which adds these to its list. They face -z.
import * as THREE from './three.module.js';
import { E } from './sculpt.js';
const ball = (rx, ry, rz, x = 0, y = 0, z = 0, a = 14, b = 10) => new THREE.SphereGeometry(1, a, b).scale(rx, ry, rz).translate(x, y, z);
const tube = (pts, r, n = 14, k = 6, end = 1) => { const c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), g = new THREE.TubeGeometry(c, n, r, k, false); if (end !== 1) { const a = g.attributes.position, uv = g.attributes.uv, q = new THREE.Vector3(); for (let i = 0; i < a.count; i++) { const u = uv.getX(i), s = 1 + (end - 1) * u; c.getPointAt(Math.min(1, u), q); a.setXYZ(i, q.x + (a.getX(i) - q.x) * s, q.y + (a.getY(i) - q.y) * s, q.z + (a.getZ(i) - q.z) * s); } } return g; };
const cone = (r, h, n = 5) => new THREE.ConeGeometry(r, h, n).toNonIndexed();
const HANG = 6, SPIN = 5;
const DARK = [0.05, 0.03, 0.04, 0.95], BONE = [0.92, 0.88, 0.78, 0.9];
export const FOES = {
  mawPlate() { // one plate of the mouth in the sand, hinged at its root and lying along -z. Its back is the colour of the ground, its inside (the -y side) is pale, with teeth down both edges and a light down the middle
    const B = [0.40, 0.25, 0.19, 0.9], B2 = [0.28, 0.17, 0.14, 0.9], P = [0.88, 0.82, 0.70, 0.92];
    const p = [E(0, 0, -2.2, 2.5, 0.55, 2.6, { k: 0.9, c: B }), E(0, 0, -6.2, 2.1, 0.5, 2.8, { k: 0.9, c: B }), E(0, 0, -10, 1.3, 0.42, 2.4, { k: 0.8, c: B }), E(0, 0, -12.4, 0.5, 0.3, 1.2, { k: 0.6, c: B }), E(0, 0.42, -6, 0.42, 0.3, 6.2, { k: 0.5, c: B2 }), E(0, 0.1, 0.2, 1.4, 0.9, 1.2, { k: 0.6, c: B2 })], q = [];
    const half = (z) => z > -2 ? 2.35 : z > -6 ? 2.35 - (-2 - z) * 0.08 : z > -10 ? 2.0 - (-6 - z) * 0.2 : Math.max(0.3, 1.2 - (-10 - z) * 0.32);
    for (const d of [1, -1]) for (let i = 0; i < 7; i++) { const z = -0.8 - i * 1.65, x = d * (half(z) - 0.25), h = 0.7 + 0.5 * Math.sin(i * 1.3 + d) ** 2; q.push([cone(0.2, h).rotateX(Math.PI).rotateZ(-d * 0.35).translate(x, -0.4 - h * 0.45, z), 0.15, 0, 0, 0, 0, 0, BONE]); }
    q.push([tube([[0, -0.5, -0.4], [0, -0.48, -4], [0, -0.45, -8], [0, -0.36, -11.8]], 0.17, 16, 5, 0.35), 1.6, 0, 0, 0, 0, 0, [1, 0.86, 0.62, 0.9]]);
    for (const d of [1, -1]) for (let i = 0; i < 3; i++) { const z = -2.5 - i * 3; q.push([tube([[0, -0.48, z], [d * 0.8, -0.5, z - 0.9], [d * (half(z - 1.5) - 0.5), -0.48, z - 1.5]], 0.07, 6, 4, 0.3), 1.1, 0, 0, 0, 0, 0, [1, 0.86, 0.62, 0.9]]); }
    return [p, 0.2, (x, y, z, c, n) => n[1] < -0.3 ? P : c, q]; },
  mawBase() { // the pit the plates are hinged round, and the eye at the bottom of it that looks up at whatever goes over
    const B = [0.34, 0.21, 0.16, 0.9], p = [E(0, -0.5, 0, 5.4, 0.5, 5.4, { k: 0.6, c: DARK })], q = [];
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; p.push(E(Math.cos(a) * 6.3, 0.15 + (i % 2) * 0.2, Math.sin(a) * 6.3, 1.5, 0.75, 1.5, { k: 0.8, c: B })); }
    // the eye: a white that looks straight up, a pupil and a spark, and a ring of light round it
    q.push([ball(2.1, 1.3, 2.1, 0, 0.1, 0, 18, 10), -1.4], [ball(1.1, 0.9, 0.55, 0, 0.55, 0, 14, 8), -1], [ball(0.22, 0.16, 0.22, 0.4, 1.36, -0.3, 6, 5), -1.8]);
    q.push([new THREE.TorusGeometry(2.7, 0.2, 6, 28).rotateX(Math.PI / 2).translate(0, 0.15, 0), 1.8, 0, 0, 0, 0, 0, [1, 0.8, 0.5, 0.9]]);
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; q.push([ball(0.55, 0.45, 0.55, Math.cos(a) * 6.5, 0.5, Math.sin(a) * 6.5, 8, 6), 0.9, 0, 0, 0, 0, 0, [1, 0.8, 0.55, 0.9]]); }
    return [p, 0.25, null, q]; },
  holder() { // a cloud with a slit of light down its front and veils hanging under it. It sits on the rising air and holds it down
    const W = [0.94, 0.92, 0.96, 0.85], U = [0.70, 0.64, 0.78, 0.85], L = [0.42, 0.38, 0.48, 0.9];
    const p = [E(0, 0, 0, 7, 4.4, 6.6, { k: 3, c: W }), E(-4.4, 1.4, 1.2, 4.4, 3.4, 4.4, { k: 3, c: W }), E(4.4, 0.8, -0.8, 4.8, 3.6, 4.6, { k: 3, c: W }), E(0.4, 3.8, 0.6, 4.4, 3.4, 4.4, { k: 3, c: W }), E(-1, -2.6, 0, 5.6, 2, 5.6, { k: 2.5, c: U }), E(0, 0.4, -5.6, 1.4, 4, 1.4, { k: 1.2, c: L })], q = [];
    q.push([ball(0.38, 3.4, 0.4, 0, 0.4, -6.9, 8, 12), 2.4, 0, 0, 0, 0, 0, [1, 0.92, 0.85, 0.9]]);
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + 0.3; q.push([ball(0.42, 0.42, 0.42, Math.cos(a) * 4.2, -4.2, Math.sin(a) * 4.2, 8, 6), 1.5, 0, 0, 0, 0, 0, [1, 0.85, 0.9, 0.9]]); }
    // a crown of pale shards that floats over it and never touches it
    for (let i = 0; i < 11; i++) { const a = i / 11 * Math.PI * 2, h = 1.6 + (i % 3) * 0.7; q.push([cone(0.45, h, 4).translate(Math.cos(a) * 6.2, 8.6 + h / 2 + Math.sin(a * 3) * 0.3, Math.sin(a) * 6.2), 0.5, 0, 0, 0, 0, 0, [0.98, 0.94, 0.88, 0.9]]); }
    q.push([new THREE.TorusGeometry(6.2, 0.1, 4, 40).rotateX(Math.PI / 2).translate(0, 8.5, 0), 1.4, 0, 0, 0, 0, 0, [1, 0.9, 0.95, 0.9]]);
    // the veils. They hang into the air it is holding, and move with it
    for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2, r = 2 + (i % 3) * 1.5, x = Math.cos(a) * r, z = Math.sin(a) * r, L2 = 9 + (i % 4) * 2.5, m = [HANG, i * 0.9, -3.4, 0, 0.07];
      q.push([tube([[x, -3.4, z], [x * 1.05, -3.4 - L2 * 0.4, z * 1.05], [x * 0.9, -3.4 - L2 * 0.8, z * 0.9], [x * 0.8, -3.4 - L2, z * 0.8]], 0.32, 12, 5, 0.15), 0.35, ...m, [0.92, 0.88, 0.96, 0.8]]); }
    return [p, 0.4, (x, y, z, c, n) => n[1] < -0.45 ? U : c, q]; },
  fin() { // one glass fin of the row on the Tide sea. It stands along z, swept back, with a light down its front edge
    const G = [0.60, 0.84, 0.86, 0.85], G2 = [0.30, 0.52, 0.58, 0.9], p = [E(0, 6.2, 1.0, 0.32, 6.6, 2.6, { k: 0.9, c: G, rot: [0.28, 0, 0] }), E(0, 1.2, 0, 0.55, 2.6, 3.8, { k: 1, c: G2 }), E(0, 3, 0.8, 0.45, 3.4, 3.2, { k: 1, c: G, rot: [0.18, 0, 0] })], q = [];
    q.push([tube([[0, -1, -3.4], [0, 4, -2.6], [0, 9, -0.6], [0, 12.6, 2.6]], 0.22, 18, 5, 0.3), 1.9, 0, 0, 0, 0, 0, [0.75, 1, 0.95, 0.9]]);
    for (let i = 0; i < 4; i++) { const y = 2 + i * 2.6, z0 = -2.9 + i * 0.75; q.push([tube([[0.05, y, z0], [0.1, y + 0.4, z0 + 2], [0.05, y + 0.2, z0 + 3.6 - i * 0.3]], 0.06, 6, 4, 0.4), 0.7, 0, 0, 0, 0, 0, [0.75, 1, 0.95, 0.9]]); }
    return [p, 0.18, null, q]; },
  ember() { // a husk of black rock with fire in its cracks. It turns slowly as it drifts
    const K = [0.09, 0.07, 0.07, 0.95], m = { m: [SPIN, 0, 0, 0, 0.35] }, p = [E(0, 0, 0, 2.5, 2.2, 2.4, { k: 1.1, c: K, ...m }), E(1.1, 0.8, -0.6, 1.6, 1.4, 1.5, { k: 0.9, c: K, ...m }), E(-1.1, -0.7, 0.8, 1.5, 1.3, 1.6, { k: 0.9, c: K, ...m }), E(0.2, 1.4, 1.1, 1.1, 1, 1.1, { k: 0.8, c: K, ...m })], q = [], F = [1, 0.5, 0.18, 0.95], M = [SPIN, 0, 0, 0, 0.35];
    // the cracks: seams of fire that run round it, and the hottest places where they meet
    for (let i = 0; i < 7; i++) { const a = i * 0.9, b = a + 1.3, y = Math.sin(i * 2.1) * 1.4, R = 2.75 - Math.abs(y) * 0.25; q.push([tube([[Math.cos(a) * R, y, Math.sin(a) * R], [Math.cos((a + b) / 2) * (R + 0.25), y + 0.6 * Math.sin(i), Math.sin((a + b) / 2) * (R + 0.25)], [Math.cos(b) * R, y - 0.4, Math.sin(b) * R]], 0.2, 8, 4, 0.35), 3.2, ...M, F]); }
    for (let i = 0; i < 5; i++) { const a = i * 1.4 + 0.4, y = 1.3 - i * 0.65, R = 2.6 - Math.abs(y) * 0.3; q.push([ball(0.55, 0.42, 0.55, Math.cos(a) * R, y, Math.sin(a) * R, 6, 5), 3.6, ...M, F]); }
    return [p, 0.2, null, q]; },
};
