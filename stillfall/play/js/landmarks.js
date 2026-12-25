// Every built thing in the six worlds, made from the same few motifs: triangles, drops, rings, and gaps where things float.
import * as THREE from './three.module.js';
import { rng } from './course.js';
const TAU = Math.PI * 2, V2 = THREE.Vector2;
export function merged(parts) { // [geometry, emissive]
  const P = [], N = [], E = [], Q = [];
  parts.forEach(([g, e], i) => { const n = g.index ? g.toNonIndexed() : g; n.computeVertexNormals(); const a = n.attributes.position.array, b = n.attributes.normal.array; for (let k = 0; k < a.length; k++) { P.push(a[k]); N.push(b[k]); } for (let k = 0; k < a.length / 3; k++) { E.push(e); Q.push(i * 0.37 % 1); } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('aE', new THREE.Float32BufferAttribute(E, 1)); g.setAttribute('aS', new THREE.Float32BufferAttribute(Q, 1)); return g;
}
export const triShape = (R) => [0, 1, 2].map((i) => { const a = Math.PI / 2 + i * TAU / 3; return new V2(Math.cos(a) * R, Math.sin(a) * R); });
export function frame(R, w, d, glow = 0.12) {
  const mk = (o, i, z) => { const sh = new THREE.Shape(triShape(o)); sh.holes.push(new THREE.Path(triShape(i).reverse())); const g = new THREE.ExtrudeGeometry(sh, { depth: z, bevelEnabled: false }); g.translate(0, 0, -z / 2); return g; };
  return [[mk(R, R - w * 2, d), 0], [mk(R - w * 2 + 0.01 * R, R - w * 2 - glow * w * 2, d * 0.5), 1]];
}
const cone = (r0, r1, h, y = 0, n = 3) => new THREE.CylinderGeometry(r1, r0, h, n, 1).translate(0, y + h / 2, 0);
const box = (w, h, d, x = 0, y = 0, z = 0) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
const arc = (a0, a1, R, w, n = 26) => new THREE.TorusGeometry(R, w, 4, n, a1 - a0).rotateZ(a0);
const oct = (r, x = 0, y = 0, z = 0) => new THREE.OctahedronGeometry(r).translate(x, y, z);
const flat = (R, w, y = 0, n = 48) => new THREE.TorusGeometry(R, w, 4, n).rotateX(Math.PI / 2).translate(0, y, 0);
const move = (ps, x, y, z, s = 1, ry = 0, rx = 0, rz = 0) => ps.map(([g, e]) => [g.clone().scale(s, s, s).rotateZ(rz).rotateX(rx).rotateY(ry).translate(x, y, z), e]);
const rock = (R, s, k = 1) => { const st = new THREE.IcosahedronGeometry(1, 1), p = st.attributes.position, h = new Map(); for (let i = 0; i < p.count; i++) { const q = [p.getX(i), p.getY(i), p.getZ(i)].map((v) => v.toFixed(2)).join(); if (!h.has(q)) h.set(q, 0.78 + R() * 0.34); const m = h.get(q); p.setXYZ(i, p.getX(i) * m, p.getY(i) * m * (p.getY(i) < 0 ? 1.25 * k : 0.7), p.getZ(i) * m); } return st.scale(s, s, s); };
const hour = (r, h) => [[cone(r, r * 0.08, h * 0.48), 0], [cone(r * 0.08, r, h * 0.48, h * 0.52), 0], [oct(r * 0.24, 0, h * 0.5, 0), 1.5]];
const dish = () => { // ribs of a bowl round a caught light
  const P = []; for (let i = 0; i < 15; i++) { const g = new THREE.TorusGeometry(1, 0.022, 3, 14, Math.PI * 0.42).rotateZ(-Math.PI / 2).rotateY(i / 15 * TAU).translate(0, 1, 0); P.push([g, 0]); } P.push([flat(0.97, 0.03, 0.76), 0], [flat(0.93, 0.012, 0.80), 1], [flat(0.62, 0.018, 0.22), 0], [cone(0.34, 0.12, 0.26, -0.18, 6), 0], [oct(0.13, 0, 0.72, 0), 2.2]); return P; };
const tree = (seed) => { const R = rng(seed), P = []; const grow = (x, y, z, dx, dy, dz, l, r, d) => { const n = Math.hypot(dx, dy, dz); dx /= n; dy /= n; dz /= n; const g = new THREE.CylinderGeometry(r * 0.62, r, l, d > 2 ? 5 : 3, 1).translate(0, l / 2, 0), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx, dy, dz)); g.applyQuaternion(q).translate(x, y, z); P.push([g, 0]); x += dx * l; y += dy * l; z += dz * l; if (!d) { P.push([oct(0.010 + R() * 0.012, x, y, z), 1.1]); return; } const k = d > 2 ? 3 : 2; for (let i = 0; i < k; i++) { const a = R() * TAU + i * TAU / k; grow(x, y, z, dx * 0.9 + Math.cos(a) * 0.75, dy + 0.12, dz * 0.9 + Math.sin(a) * 0.75, l * (0.66 + R() * 0.16), r * 0.6, d - 1); } }; grow(0, -0.05, 0, 0.05, 1, 0, 0.36, 0.05, 5); return P; };
const lattice = (k) => { const g = new THREE.IcosahedronGeometry(1, 1), e = new THREE.EdgesGeometry(g, 1).attributes.position, P = []; const a = new THREE.Vector3(), b = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0); for (let i = 0; i < e.count; i += 2) { a.fromBufferAttribute(e, i); b.fromBufferAttribute(e, i + 1); if (a.y < -0.35 && b.y < -0.35) continue; const d = b.clone().sub(a), l = d.length(); P.push([new THREE.CylinderGeometry(k, k, l, 3, 1).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(up, d.normalize())).translate((a.x + b.x) / 2, (a.y + b.y) / 2 + 0.35, (a.z + b.z) / 2), 0]); } return P; };

export function shapes() {
  const R = rng(5), slab = (x, y, z, w, h, d, rz = 0) => new THREE.BoxGeometry(w, h, d).rotateZ(rz).translate(x, y, z);
  const S = {
    spire0: [[cone(1, 0.1, 1), 0]],
    spire1: [[cone(1, 0.52, 0.62), 0], [cone(0.46, 0.44, 0.012, 0.632), 1], [cone(0.5, 0.05, 0.33, 0.68), 0]],
    spire2: [[cone(0.8, 0.06, 1).rotateZ(0.05), 0], [cone(0.55, 0.05, 0.62).translate(0.75, 0, 0.3), 0]],
    ruin0: [[cone(1, 0.55, 0.60), 0], [cone(0.5, 0.48, 0.008, 0.612), 1], [cone(0.54, 0.40, 0.17, 0.645), 0], [cone(0.38, 0.36, 0.006, 0.826), 1], [cone(0.39, 0.03, 0.17, 0.85), 0]],
    ruin1: move(frame(1, 0.09, 0.14), 0, 0.28, 0),
    ruin2: [[arc(0.15, 2.45, 1, 0.075), 0], [arc(0.15, 2.45, 0.93, 0.012), 1]],
    ruin3: [[cone(1, 0.06, 0.46), 0], [cone(0.06, 1, 0.46, 0.5), 0], [oct(0.09, 0, 0.48, 0), 1]],
    dish: dish(), tree: tree(3), lattice: [...lattice(0.022), [oct(0.12, 0, 0.35, 0), 1.6]],
    pillars: Array.from({ length: 9 }, (_, i) => { const a = i / 9 * TAU, h = 0.35 + R() * 0.65; return [cone(0.075, 0.05, h, -0.05, 5).translate(Math.cos(a) * 0.5, 0, Math.sin(a) * 0.5), 0]; }).concat([[flat(0.5, 0.008, 0.62), 1]]),
    ribs: Array.from({ length: 5 }, (_, i) => [arc(0.25, Math.PI * 0.72, 0.62 - Math.abs(i - 2) * 0.07, 0.035, 14).translate(0, -0.05, (i - 2) * 0.30), 0]),
    shards: Array.from({ length: 7 }, (_, i) => [rock(R, 0.07 + R() * 0.13, 1.6).translate((R() - 0.5) * 0.9, 0.15 + i * 0.13, (R() - 0.5) * 0.9), 0]).concat([[oct(0.045, 0, 0.55, 0), 1.6]]),
    barrels: Array.from({ length: 4 }, (_, i) => [cone(0.085, 0.06, 1, -0.1, 6).rotateX(-0.62).translate((i - 1.5) * 0.3, 0, 0), 0]).concat(Array.from({ length: 4 }, (_, i) => [cone(0.045, 0.045, 0.012, 0.90, 6).rotateX(-0.62).translate((i - 1.5) * 0.3, 0, 0), 1.4]), [[box(1.3, 0.12, 0.3, 0, 0.02, 0), 0]]),
    steps: Array.from({ length: 11 }, (_, i) => [slab(Math.cos(i * 0.5) * 0.36, i * 0.09, Math.sin(i * 0.5) * 0.36, 0.26, 0.022, 0.13), 0]),
    rings: [[arc(0, TAU, 0.5, 0.02, 48).rotateX(0.4).translate(0, 0.62, 0), 0], [arc(0, TAU, 0.36, 0.016, 40).rotateX(1.2).translate(0, 0.62, 0), 0], [arc(0, TAU, 0.24, 0.007, 32).rotateY(0.9).translate(0, 0.62, 0), 1], [cone(0.12, 0.02, 0.4, -0.1), 0]],
    node: [[cone(5, 0.4, 9, -1), 0], [cone(0.4, 5, 9, 9.6), 0], [oct(1.1, 0, 8.8, 0), 1.6], [flat(6.4, 0.16, 8.8), 1.2]],
    gate: frame(20, 0.95, 1.6, 0.35), stone: [[rock(rng(5), 1), 0]], portal: frame(190, 13, 26, 0.10), array: frame(70, 5, 8, 0.22),
  }; const o = {}; for (const k in S) o[k] = merged(S[k]); return o;
}
// the thirty places, in metres, one builder each so they load only when they come into view
const T = (R, w, d) => frame(R, w, d);
export const PLACES = [
  [() => { const d = move(dish(), 0, -4, 0, 62); return d.concat(Array.from({ length: 8 }, (_, i) => { const a = i / 8 * TAU; return [cone(4, 1.4, 46, -6).rotateZ(-0.22).rotateY(a).translate(Math.cos(a) * 78, 0, -Math.sin(a) * 78), 0]; })); },
    () => { const R = rng(9), p = move(T(74, 7, 12), 0, 34, 0, 1, 0.25, 0.10, 0.42); for (let i = 0; i < 16; i++) p.push([rock(R, 2 + R() * 5, 1.3).translate(20 + (R() - 0.3) * 60, 30 + R() * 74, (R() - 0.5) * 40), 0]); return p; },
    () => { const p = [[cone(5, 0.6, 118, -8, 3).rotateZ(-0.5).translate(-26, 0, 0), 0], [cone(0.9, 0.5, 100, 6, 3).rotateZ(-0.5).translate(-22, 2, 0), 1]]; for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; p.push([box(i % 6 ? 3 : 6, i % 6 ? 14 : 30, 3, 0, i % 6 ? 4 : 9, 0).rotateY(-a).translate(Math.cos(a) * 70, 0, Math.sin(a) * 70), 0]); } p.push([flat(62, 0.5, 5), 1]); return p; }],
  [() => { const p = []; for (let i = 0; i < 13; i++) { const u = i / 12 * 2 - 1, r = 46 * Math.sqrt(1 - u * u * 0.8); for (const s of [0.18, Math.PI - 1.35]) p.push([arc(s, s + 1.17, r, 1.6 + (1 - Math.abs(u)), 12).scale(1, 1.25, 1).translate(0, -4, u * 92), 0]); } p.push([box(3, 3, 190, 0, -2, 0), 0], [box(0.8, 0.8, 176, 0, 1, 0), 1.2]); return p; },
    () => { const p = [], H = [[0, 0, 74], [-34, 14, 52], [30, 22, 46], [-20, -34, 38], [40, -24, 58], [12, 48, 34], [-54, -14, 30]]; H.forEach(([x, z, h]) => p.push(...move(hour(0.17 * h, h), x, -3, z))); [22, 40, 58].forEach((r, i) => p.push([flat(r, 0.35, 26 + i * 7, 60), 1.1])); return p; },
    () => { const p = []; [88, 66, 44].forEach((r, i) => { p.push([new THREE.TorusGeometry(r, 4 - i * 0.7, 5, 60).rotateY(i * 0.5).rotateX(0.16 * (i + 1)).translate(0, 12, 0), 0], [new THREE.TorusGeometry(r - 4.4, 0.5, 4, 60).rotateY(i * 0.5).rotateX(0.16 * (i + 1)).translate(0, 12, 0), 1.2]); }); p.push([oct(7, 0, 24, 0), 1.8]); return p; }],
  [() => move(tree(8), 0, -5, 0, 118).concat([[flat(34, 0.4, 3), 1.2], [flat(52, 0.3, 2), 1]]),
    () => { const p = []; for (let r = 0; r < 3; r++) for (let i = 0; i < 10 + r * 5; i++) { const a = i / (10 + r * 5) * TAU + r, d = 24 + r * 22, h = 14 + r * 9 + (i * 7 % 5) * 3; p.push([box(4.4, h, 1.1, 0, h / 2 - 3, 0).rotateY(-a).translate(Math.cos(a) * d, 0, Math.sin(a) * d), 0]); for (let k = 0; k < 4; k++) p.push([box(1.0 + (i * 3 + k * 5) % 3, 0.6, 1.4, 0, h * (0.3 + k * 0.15), 0).rotateY(-a).translate(Math.cos(a) * d, 0, Math.sin(a) * d), 1.3]); } return p; },
    () => { const p = move(lattice(0.016), 0, 2, 0, 66); for (let i = 0; i < 5; i++) p.push([new THREE.SphereGeometry(8, 10, 8).scale(0.8, 1.15, 0.8).translate(Math.cos(i * 1.26) * 17, 8, Math.sin(i * 1.26) * 17), i === 2 ? 0.8 : 0]); p.push([flat(28, 0.4, 4), 1.4]); return p; }],
  [() => { const p = [[cone(4, 62, 74, 46, 4), 0], [cone(0.6, 4, 12, 32, 4), 1.6], [cone(40, 26, 16, -8, 4), 0], [cone(25, 25, 1.2, 8, 4), 1.8]]; [66, 84, 100].forEach((y, i) => p.push([cone(22 + i * 14.5, 23 + i * 14.5, 1.4, y, 4), 1])); return p; },
    () => { const f = T(92, 9, 14), p = move(f, -26, 18, 0, 1, 0.2, 0, -0.5), R = rng(4); p.push(...move(T(40, 7, 14), 56, 14, 24, 1, 0.7, 0.3, 1.2)); for (let i = 0; i < 14; i++) p.push([rock(R, 3 + R() * 6).translate(20 + R() * 60, 30 + R() * 60, (R() - 0.5) * 50), i % 4 ? 0 : 0.5]); return p; },
    () => { const p = []; for (let i = 0; i < 7; i++) { const x = (i - 3) * 27, z = Math.abs(i - 3) * 9; p.push([cone(6, 4, 92, -10, 6).rotateX(-0.55).translate(x, 0, z), 0], [cone(3, 3, 1.4, 81.6, 6).rotateX(-0.55).translate(x, 0, z), 1.6], [box(18, 9, 22, x, 0, z), 0]); } return p; }],
  [() => { const p = []; for (let i = 0; i < 46; i++) { const a = i * 0.26, r = 40 - i * 0.35; p.push([box(17, 1.5, 7, 0, i * 3.6, 0).rotateY(-a).translate(Math.cos(a) * r, 0, Math.sin(a) * r), 0]); if (i % 5 === 0) p.push([box(17.4, 0.4, 0.5, 0, i * 3.6 - 1, 3.6).rotateY(-a).translate(Math.cos(a) * r, 0, Math.sin(a) * r), 1]); } return p; },
    () => { const R = rng(12), p = []; for (let i = 0; i < 90; i++) { const u = R(), v = R() - 0.5, c = u * 2.4; p.push([rock(R, 2 + R() * R() * 11, 1.2).rotateY(R() * 6).translate(-70 + u * 150, 74 * Math.sin(Math.PI * Math.min(1, 0.45 + u * 0.5)) - c * 7 + R() * 26, v * 130), 0]); } return p; },
    () => { const p = []; [[0, 0, 1], [-38, 18, 0.7], [36, 10, 0.8], [-16, -40, 0.55], [22, -34, 0.65], [58, -18, 0.45]].forEach(([x, z, s]) => p.push([new THREE.CylinderGeometry(4 * s, 15 * s, 32 * s, 7, 1, true).translate(x, 44 + 26 * (1 - s), z), 0], [oct(3.4 * s, x, 26 + 34 * (1 - s), z), 1.4], [flat(16 * s, 0.4, 28 + 34 * (1 - s) - s * 1, 24).translate(x, 0, z), 1])); return p; }],
  [() => { const p = []; for (let i = 0; i < 7; i++) p.push(...move(T(78 - i * 3, 4.5, 6), 0, 34 + i, -90 + i * 32, 1, 0, 0, i * 0.17)); return p; },
    () => { const p = [[new THREE.IcosahedronGeometry(9, 1).translate(0, 58, 0), 1.2], [cone(9, 1.5, 46, -6), 0]]; [22, 34, 46, 58, 70, 82].forEach((r, i) => { const t = (g) => g.rotateX(0.16 * i - 0.3).rotateZ(0.1 * i).translate(0, 58, 0); p.push([t(new THREE.TorusGeometry(r, 0.45, 4, 64).rotateX(Math.PI / 2)), i % 2 ? 0 : 1]); if (i !== 4) p.push([t(new THREE.SphereGeometry(3 + i * 0.7, 12, 8).translate(Math.cos(i * 2.1) * r, 0, Math.sin(i * 2.1) * r)), 0]); }); return p; },
    () => { const p = []; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; p.push([cone(3.4, 0.6, 30 + (i % 3) * 16, -5).rotateZ(0.14).rotateY(-a).translate(Math.cos(a) * 56, 0, Math.sin(a) * 56), 0]); } p.push([flat(30, 0.5, 6), 1.4], [flat(40, 0.3, 4), 1]); return p; }],
  // Lull
  [() => { const p = []; for (const d of [-1, 1]) p.push([box(11, 92, 11, d * 44, 38, 0), 0], [box(1, 80, 1, d * 38, 38, -5.8), 1.2]); p.push([box(112, 10, 13, 0, 88, 0), 0], [box(74, 0.8, 1, 0, 81, -6.6), 1.4]); for (let i = 0; i < 9; i++) for (const d of [-1, 1]) p.push([box(1.4, 7, 1.4, d * 24, 0, i * 15 - 60), 0]); return p; },
    () => { const p = [[cone(5, 2, 78, -6, 6), 0], [oct(5, 0, 74, -5), 1.5]]; for (let i = 0; i < 9; i++) p.push([box(5, 44, 0.8, 0, 25, 0).rotateY(0.5).rotateZ(i / 9 * TAU).translate(0, 74, -6), 0]); p.push([arc(0, TAU, 49, 0.7, 60).translate(0, 74, -6), 1]); return p; },
    () => { const p = [[cone(24, 24, 4, 6, 24), 0], [flat(24.4, 0.5, 10.2), 1.2], [cone(5, 10, 12, -4, 8), 0]]; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; p.push([box(8, 20, 7, 0, 6, 0).rotateY(-a).translate(Math.cos(a) * 44, 0, Math.sin(a) * 44), 0]); } return p; }],
  // Crown
  [() => { const R = rng(21), p = []; for (let i = 0; i < 150; i++) { const u = Math.pow(R(), 1.6), a = R() * TAU, d = (1 - u) * 46 * Math.sqrt(R()); p.push([rock(R, 3 + R() * 5).translate(Math.cos(a) * d, u * 74, Math.sin(a) * d), i % 19 ? 0 : 0.5]); } return p; },
    () => { const p = []; for (const d of [-1, 1]) p.push([box(3, 190, 3, d * 13, 88, 0), 0]); for (let i = 0; i < 21; i++) p.push([box(26, 1.6, 2, 0, i * 9 - 4, 0), i % 5 ? 0 : 1.2]); return move(p, 0, 0, 0, 1, 0.3, 0.10, 0); },
    () => { const p = [[cone(15, 6, 86, -10, 6), 0], [cone(12, 12, 3, 76, 6), 0], [oct(8, 0, 92, 0), 2.2], [cone(14, 1, 16, 104, 6), 0]]; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; p.push([cone(0.8, 0.8, 27, 78, 4).translate(Math.cos(a) * 10.5, 0, Math.sin(a) * 10.5), 0]); } p.push([flat(34, 0.4, 92), 1]); return p; }],
  // Shelf
  [() => { const p = [[box(34, 5, 34, 0, 58, 0), 0], [box(20, 0.6, 20, 0, 55, 0), 1.6]]; for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) p.push([box(4, 170, 4, x * 22, 76, z * 22), 0], [box(0.6, 150, 0.6, x * 19.6, 76, z * 19.6), 0.9]); p.push([box(56, 6, 56, 0, 162, 0), 0]); return p; },
    () => { const R = rng(31), p = []; for (let i = 0; i < 26; i++) p.push([box(58 + R() * 34, 3.4, 26 + R() * 12, (R() - 0.5) * 16, i * 4 - 4, (R() - 0.5) * 8), 0], ...(i % 3 ? [] : [[box(40, 0.5, 0.6, (R() - 0.5) * 20, i * 4 - 1.8, -19), 1.1]])); return p; },
    () => { const p = [[new THREE.CylinderGeometry(34, 38, 26, 28, 1, true).translate(0, 5, 0), 0], [flat(35, 2, 18.6, 40), 0], [cone(29, 29, 0.4, 13, 28), 0.7]]; for (const d of [-1, 1]) p.push([box(4, 62, 4, d * 38, 26, 0), 0]); p.push([box(84, 4, 4, 0, 58, 0), 0], [box(0.6, 34, 0.6, 0, 40, 0), 0], [oct(4, 0, 22, 0), 1.8]); return p; }],
  // Squall
  [() => { const p = move([[arc(Math.PI * 1.05, Math.PI * 1.95, 52, 6, 26), 0], [box(9, 118, 9, 0, 0, 0), 0], [arc(0, TAU, 13, 3.4, 24).translate(0, 70, 0), 0], [box(58, 7, 7, 0, 44, 0), 0], [box(1, 96, 1, 0, 0, -5), 1.2]], 0, 48, 0, 1, 0.4, 0.2, 0.35); for (let i = 0; i < 11; i++) p.push([arc(0, TAU, 6, 1.5, 12).rotateY(i % 2 ? 1.5 : 0).translate(-32 - i * 9, 110 - i * 10.5, i * 3), 0]); return p; },
    () => { const p = []; [[0, 0, 104], [-64, 26, 82], [58, 34, 68]].forEach(([x, z, h]) => p.push([cone(h * 0.10, h * 0.055, h, -6, 8).translate(x, 0, z), 0], [cone(h * 0.09, h * 0.09, 2, h - 6, 8).translate(x, 0, z), 0], [oct(h * 0.055, x, h + 2, z), 2.4], [cone(h * 0.085, 0.4, h * 0.09, h + 8, 8).translate(x, 0, z), 0])); return p; },
    () => { const p = []; for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; p.push([cone(1.6, 1.2, 84, -8, 5).rotateZ(0.10).rotateY(-a).translate(Math.cos(a) * 40, 0, Math.sin(a) * 40), 0]); } [10, 42, 74].forEach((y) => p.push([flat(40 - y * 0.10, 1.1, y), 0])); p.push([new THREE.SphereGeometry(15, 18, 12).scale(1.2, 0.8, 1).translate(0, 26, 0), 0.8]); return p; }],
];
