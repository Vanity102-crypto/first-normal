// Bodies for the things out to get you (see foes.js). Same clay and the same parts as creatures.js, which adds these to its list. They face -z.
import * as THREE from './three.module.js';
import { E, C } from './sculpt.js';
import { ball, tube, cone, flat, rand, ss, mixc, vane, field, onto, vein, limb, TAU, HANG, SPIN } from './clay.js';
const DARK = [0.05, 0.03, 0.04, 0.95], BONE = [0.92, 0.88, 0.78, 0.9];
export const FOES = {
  mawPlate() { // one plate of the mouth in the sand, hinged at its root and lying along -z. Its back is the colour of the ground, its inside (the -y side) is pale, with teeth down both edges and a light down the middle
    const B = [0.40, 0.25, 0.19, 0.9], B2 = [0.28, 0.17, 0.14, 0.9], P = [0.88, 0.82, 0.70, 0.92];
    const p = [E(0, 0, -2.2, 2.5, 0.55, 2.6, { k: 0.9, c: B }), E(0, 0, -6.2, 2.1, 0.5, 2.8, { k: 0.9, c: B }), E(0, 0, -10, 1.3, 0.42, 2.4, { k: 0.8, c: B }), E(0, 0, -12.4, 0.5, 0.3, 1.2, { k: 0.6, c: B }), E(0, 0.42, -6, 0.42, 0.3, 6.2, { k: 0.5, c: B2 }), E(0, 0.1, 0.2, 1.4, 0.9, 1.2, { k: 0.6, c: B2 })], q = [];
    // teeth rooted in the pale inside, just in from the edge, whatever shape the edge has there
    const f = field(p); for (const d of [1, -1]) for (let i = 0; i < 8; i++) { const z = -0.9 - i * 1.5, ed = onto(f, [d * 6, -0.05, z], [-d, 0, 0]), at = onto(f, [ed.p[0] * 0.80, -4, z], [0, 1, 0]), h = 0.8 + 0.5 * Math.sin(i * 1.3 + d) ** 2; if (at.hit) q.push([cone(0.24, h, 6).rotateX(Math.PI).rotateZ(-d * 0.28).translate(at.p[0], at.p[1] - h * 0.36, z), 0.05, 0, 0, 0, 0, 0, BONE]); }
    const half = (z) => Math.max(0.6, Math.abs(onto(f, [6, -0.05, z], [-1, 0, 0]).p[0]));
    q.push([tube([[0, -0.5, -0.4], [0, -0.48, -4], [0, -0.45, -8], [0, -0.36, -11.8]], 0.17, 16, 5, 0.35), 1.6, 0, 0, 0, 0, 0, [1, 0.86, 0.62, 0.9]]);
    for (const d of [1, -1]) for (let i = 0; i < 3; i++) { const z = -2.5 - i * 3; q.push([tube([[0, -0.48, z], [d * 0.8, -0.5, z - 0.9], [d * (half(z - 1.5) - 0.5), -0.48, z - 1.5]], 0.07, 6, 4, 0.3), 1.1, 0, 0, 0, 0, 0, [1, 0.86, 0.62, 0.9]]); }
    return [p, 0.2, (x, y, z, c, n) => mixc(c, P, ss(-0.05, -0.5, n[1])), q]; },
  mawBase() { // the pit the plates are hinged round, and the eye at the bottom of it that looks up at whatever goes over
    const B = [0.34, 0.21, 0.16, 0.9], p = [E(0, -0.5, 0, 5.4, 0.5, 5.4, { k: 0.6, c: DARK })], q = [];
    // the lip of the pit: one uneven ring of packed earth, with slabs of it cracked up on end
    const R = rand(77); for (let i = 0; i < 26; i++) { const a = i / 26 * TAU, b = (i + 1) / 26 * TAU, r = 6.3 + Math.sin(i * 1.7) * 0.35, s = 6.3 + Math.sin((i + 1) * 1.7) * 0.35; p.push(C([Math.cos(a) * r, 0.05, Math.sin(a) * r], [Math.cos(b) * s, 0.05, Math.sin(b) * s], 0.95, 0.95, { k: 0.7, c: B })); if (i % 2) p.push(E(Math.cos(a) * (r + 0.3), 0.75 + R() * 0.3, Math.sin(a) * (r + 0.3), 1.0 + R() * 0.4, 0.42, 0.75, { k: 0.35, c: [0.40, 0.26, 0.19, 0.9], rot: [(R() - 0.5) * 0.5, -a, 0.35 + R() * 0.3] })); }
    // the eye, sunk in the floor and looking straight up, with a slit in it and folds of lid round it
    p.push(...Array.from({ length: 20 }, (_, i) => { const a = i / 20 * TAU, b = (i + 1) / 20 * TAU; return C([Math.cos(a) * 2.35, -0.05, Math.sin(a) * 2.35], [Math.cos(b) * 2.35, -0.05, Math.sin(b) * 2.35], 0.55, 0.55, { k: 0.4, c: [0.22, 0.13, 0.11, 0.92] }); }));
    q.push([ball(2.0, 1.25, 2.0, 0, -0.15, 0, 24, 14), 0.9, 0, 0, 0, 0, 0, [0.95, 0.62, 0.22, 0.95]], [ball(0.42, 0.5, 1.5, 0, 0.72, 0, 14, 10), -1], [ball(0.2, 0.12, 0.2, 0.75, 0.98, -0.5, 7, 6), -1.8]);
    return [p, 0.25, null, q]; },
  holder() { // a storm cloud that has settled on the rising air and holds it down. A slit of light opens down its front when it breathes
    const W = [0.90, 0.88, 0.93, 0.85], U = [0.46, 0.42, 0.55, 0.88], p = [E(0, 0, 0, 6.6, 3.9, 6.2, { k: 2, c: W })], q = [], R = rand(31);
    // heaped up the way a real one is: big heads on top, smaller ones round the sides, flat and dark underneath
    for (let i = 0; i < 46; i++) { const v = 1 - 1.25 * (i + 0.5) / 46, a = i * 2.39996, s = Math.sqrt(Math.max(0, 1 - v * v)), z = Math.sin(a) * s, x = Math.cos(a) * s, r = (1.5 + R() * 1.1) * (0.75 + 0.55 * Math.max(0, v)); if (z < -0.86 && Math.abs(x) < 0.25) continue; p.push(E(x * 6.6, v * 4.6 + 0.4, z * 6.2, r * 1.1, r, r * 1.1, { k: 0.7, c: W })); }
    p.push(E(0, -2.9, 0, 6.4, 1.3, 6.0, { k: 1.6, c: U }));
    for (const d of [1, -1]) p.push(...limb([[d * 0.15, 4.3, -5.2], [d * 0.95, 2.6, -6.6], [d * 1.12, 0.4, -7.0], [d * 0.95, -1.7, -6.6], [d * 0.15, -3.2, -5.4]], [0.7, 0.72, 0.75, 0.7, 0.6], 16, { k: 0.5, c: W })); // the two lips of the slit
    q.push([ball(0.75, 2.75, 0.6, 0, 0.45, -6.85, 14, 16), 2.2, 0, 0, 0, 0, 0, [1, 0.92, 0.85, 0.9]]);
    // the veils: rain that hangs from it and never falls. They move with the air it is holding
    for (let i = 0; i < 30; i++) { const a = i * 2.39996, r = 0.8 + 4.6 * Math.sqrt(i / 30), x = Math.cos(a) * r, z = Math.sin(a) * r, L = 7 + (i * 7 % 5) * 2.0, m = [HANG, i * 0.9, -3.0, 0, 0.05]; q.push([tube([[x, -3.2, z], [x * 1.04, -3.4 - L * 0.4, z * 1.04], [x * 0.94, -3.4 - L * 0.8, z * 0.94], [x * 0.88, -3.4 - L, z * 0.88]], (u) => 0.20 * Math.sin(Math.min(1, u * 0.95 + 0.05) * Math.PI) ** 0.6 + 0.02, 14, 6), 0.10, ...m, [0.74, 0.72, 0.84, 0.75]]); }
    return [p, 0.42, (x, y, z, c, n) => mixc(c, U, ss(0.1, -0.7, n[1]) * ss(1.5, -2.5, y)), q]; },
  fin() { // one glass fin of the row on the Tide sea. It stands along z, swept back, with a light down its front edge
    const G = [0.52, 0.80, 0.84, 0.85], L = (u) => [0, -1.6 + 14.2 * u, -3.7 + 1.2 * u + 5.4 * u * u], T = (u) => [0, -1.6 + 14.2 * u, 3.6 - 1.6 * u + 0.9 * u * u + 0.12 * Math.sin(u * 26) * (1 - u)], q = [];
    q.push([vane(L, T, (u) => 0.85 * (1 - u) ** 0.8 + 0.06, [1, 0, 0], 40, 18), 0.05, 0, 0, 0, 0, 0, G], [tube([0.06, 0.3, 0.55, 0.8, 0.985].map(L), (u) => 0.20 * (1 - u) + 0.05, 24, 7), 1.7, 0, 0, 0, 0, 0, [0.75, 1, 0.95, 0.9]]);
    for (let i = 0; i < 6; i++) { const u = 0.18 + i * 0.12, a = L(u), b = T(Math.min(0.98, u + 0.10)); for (const d of [1, -1]) q.push([tube([0.04, 0.35, 0.7, 0.95].map((v) => [d * 0.95 * (0.85 * (1 - u) ** 0.8 + 0.06) * Math.sin(Math.PI * Math.acos(1 - 2 * v) / Math.PI) * (1 - 0.55 * v), a[1] + (b[1] - a[1]) * v, a[2] + (b[2] - a[2]) * v]), 0.075, 8, 5, 0.4), 0.55, 0, 0, 0, 0, 0, [0.75, 1, 0.95, 0.9]]); }
    return [null, 0, null, q]; },
  ember() { // a clinker of black rock, still burning inside, with the fire showing where it has split
    const K = [0.115, 0.095, 0.09, 0.95], K2 = [0.17, 0.13, 0.115, 0.95], R = rand(13), M = [SPIN, 0, 0, 0, 0.35], F = [1, 0.40, 0.08, 0.95], q = [[new THREE.IcosahedronGeometry(1.86, 2), 2.6, ...M, F]];
    // the crust, broken into plates that no longer meet. What you see between them is the fire
    const g = new THREE.IcosahedronGeometry(1, 1), P = g.attributes.position, mv = {}, at = (i) => { const k = [0, 1, 2].map((j) => P.getComponent(i, j).toFixed(3)).join(), m = mv[k] || (mv[k] = [R() - 0.5, R() - 0.5, R() - 0.5].map((v) => v * 0.26)); const v = [0, 1, 2].map((j) => P.getComponent(i, j) + m[j]), l = Math.hypot(...v); return v.map((c) => c / l); };
    for (let f = 0; f < 80; f += 4) { const T = [0, 1, 2, 3].map((k) => [0, 1, 2].map((v) => at((f + k) * 3 + v))), all = T.flat(), c = [0, 1, 2].map((j) => all.reduce((s, v) => s + v[j], 0) / 12), h = 2.18 + R() * 0.42, D = [], put = (v, r, k) => D.push(...v.map((x, j) => (c[j] + (x - c[j]) * k) * r));
      for (const t of T) for (const v of t) put(v, h + 0.14 * Math.sin(v[0] * 9 + v[1] * 7), 0.90); const E2 = {}; for (const t of T) for (let i = 0; i < 3; i++) { const a = t[i], b = t[(i + 1) % 3], ka = a.join(), kb = b.join(); if (E2[kb + ka]) delete E2[kb + ka]; else E2[ka + kb] = [a, b]; }
      for (const [a, b] of Object.values(E2)) { const hh = (v) => h + 0.14 * Math.sin(v[0] * 9 + v[1] * 7); put(b, hh(b), 0.90); put(a, hh(a), 0.90); put(a, 1.55, 0.97); put(b, hh(b), 0.90); put(a, 1.55, 0.97); put(b, 1.55, 0.97); }
      const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(D, 3)); G.computeVertexNormals(); q.push([G, 0, ...M, R() < 0.5 ? K : K2]); }
    return [null, 0, null, q]; },
};
