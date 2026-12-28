// The body of the giant in the soul stage (cyclops.js moves it), from Callum's drawing: a small head low between high hunched shoulders, one eye on top of it,
// a broad torso, arms so long and thin they end in needles that drag on the ground, a cloth from the waist and short heavy legs.
// It is sculpted as one skin (sculpt.js) and every point of it is tied to the bones under it, so it bends like flesh. Model metres, about 100 tall, it faces -z.
// This file also runs on its own as a worker, so the sculpting happens off to one side of the flying.
import * as THREE from './three.module.js';
import { E, C, sculpt } from './sculpt.js';
const both = (f) => [1, -1].flatMap(f), hyp = Math.hypot;
// the bones. L is +x. Each one turns about its own joint, J
export const BN = ['hip', 'spine', 'chest', 'head', 'eye', 'lid', 'upL', 'foL', 'ndL', 'upR', 'foR', 'ndR', 'thL', 'shL', 'ftL', 'thR', 'shR', 'ftR', 'clF', 'clB'];
export const B = Object.fromEntries(BN.map((n, i) => [n, i]));
const EYE = [0, 94.6, -19.4], ER = 3.35, EA = [0, 0.5, -0.866]; // the eye: where, how big, which way it looks when it is still
export const J = [[0, 31, 1], [0, 38, 0], [0, 54, -1], [0, 83, -9], EYE, EYE,
  [23.5, 84, -3], [26.6, 53, -6.2], [26.2, 24, -7.4], [-23.5, 84, -3], [-26.6, 53, -6.2], [-26.2, 24, -7.4],
  [9.6, 30, 0.5], [10.4, 16.5, -1.6], [10.8, 4.6, 0.6], [-9.6, 30, 0.5], [-10.4, 16.5, -1.6], [-10.8, 4.6, 0.6], [0, 37, -11], [0, 37, 10]];
export const TIP = [25.6, 0.4, -6.9]; // the needle's point on the left (the right one is the mirror)
export const EYEC = EYE, EYER = ER, EYEA = EA;
// what each part is made of, for the shader (aC.a): skin, needle, cloth, eye, lid, world
const SK = 0, ND = 1, CL = 2, EY = 3, LD = 4, WD = 5;
export const WC = [0, 101.5, 15.5], WR = 16.5; // the world: where it rests on the back, how big
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const SKIN = [0.58, 0.555, 0.545, 1], HORN = [0.60, 0.57, 0.52], CLOTH = [0.22, 0.19, 0.18];

// a ring of flesh round an axis (the rim round the eye)
const T = (c, a, R, r, o = {}) => { const [ax, ay, az] = a, M = R + r; return { ...o, box: [c[0] - M, c[1] - M, c[2] - M, c[0] + M, c[1] + M, c[2] + M], d: (p, q, s) => { const u = p - c[0], v = q - c[1], w = s - c[2], h = u * ax + v * ay + w * az, l = hyp(u - ax * h, v - ay * h, w - az * h); return hyp(l - R, h) - r; } }; };
// a lump with a hole cut in it: the head, with room for the eye to turn
const cut = (a, c, r) => ({ ...a, d: (p, q, s) => Math.max(a.d(p, q, s), r - hyp(p - c[0], q - c[1], s - c[2])) });

function prims() {
  const L = [], add = (b, ...a) => { for (const x of a) { x.b = b; x.c = x.c || SKIN; L.push(x); } };
  // the trunk: a deep barrel of a chest bent forward, a heavy hump of back, the waist narrower under it
  add(B.hip, E(0, 33, 2.5, 13.5, 7.5, 9.5, { k: 3 }), ...both((d) => [E(d * 7, 31, 5, 7.5, 7, 7, { k: 2.5 })]));
  add(B.spine, E(0, 41, -0.5, 10.8, 8, 9.0, { k: 3.5 }), E(0, 47.5, -4, 9.6, 9, 7.2, { k: 3, rot: [0.12, 0, 0] }), ...both((d) => [E(d * 8.6, 44, -2, 3.8, 8.5, 5.6, { k: 2.5, rot: [0, 0, d * 0.18] })]));
  add(B.chest, E(0, 63, -2.5, 15, 13.5, 10.5, { k: 4, rot: [0.28, 0, 0] }), E(0, 75.5, 4, 16.5, 10.5, 10, { k: 4.5, rot: [0.5, 0, 0] }), E(0, 82, 0.5, 11, 6, 8, { k: 3.5 }),
    ...both((d) => [E(d * 12.6, 68.5, 0.6, 5.6, 16, 7.2, { k: 4, rot: [0.12, 0, d * -0.30] }), E(d * 10.5, 86.2, -0.5, 9.8, 5, 6.6, { k: 3.2, rot: [0, 0, d * -0.36] }),
      ]));
  // the stomach in three rows, the way he drew it
  for (const [y, z, w] of [[57.2, -10.5, 3.5], [51.2, -10.2, 3.3], [45.2, -9.6, 3.1]]) add(B.spine, ...both((d) => [E(d * 3.3, y, z, w, 3.0, 1.2, { k: 2.6 })]));
  // the head: small, carried forward and low on a thick neck, like someone who has held a weight up for a long time. The eye sits on top of it in a socket ringed with flesh
  const ax = EA, so = [EYE[0] + ax[0] * 0.4, EYE[1] + ax[1] * 0.4, EYE[2] + ax[2] * 0.4];
  add(B.head, cut(E(0, 90.3, -15.8, 6.6, 6.3, 6.5, { k: 2.0 }), so, ER + 0.35), cut(E(0, 86.4, -17.4, 4.9, 3.2, 4.3, { k: 2.0 }), so, ER + 0.35),
    cut(T([EYE[0] - ax[0] * 0.25, EYE[1] - ax[1] * 0.25, EYE[2] - ax[2] * 0.25], ax, ER + 0.95, 1.25, { k: 1.5 }), so, ER + 0.35));
  add(B.head, C([0, 82, -7.5], [0, 87.6, -12.6], 5.3, 4.5, { k: 2.2 })); add(B.chest, C([0, 77, -1.5], [0, 82.5, -7.6], 6.6, 5.5, { k: 3 }), ...both((d) => [C([d * 3.4, 86.4, -11.0], [d * 2.2, 77.2, -10.6], 1.25, 1.0, { k: 1.6 }), C([d * 2.4, 76.8, -10.4], [d * 17.5, 82.0, -6.4], 1.5, 1.3, { k: 3.0 })]), E(0, 80.5, -7.6, 7.2, 4.6, 4.6, { k: 3 }), ...both((d) => [E(d * 8.5, 82.4, -4.6, 6.5, 4.0, 4.4, { k: 3 })]), ...both((d) => [E(d * 7.4, 71.8, -8.6, 9.0, 5.6, 3.0, { k: 3.0, rot: [0.34, d * -0.24, d * 0.06] })]));
  // shoulders: the back slopes down into them, and the muscle over the joint runs on into the arm. Nothing is stuck on
  for (const d of [1, -1]) { const u = d > 0 ? B.upL : B.upR;
    add(B.chest, C([d * 3.5, 85.6, -4.0], [d * 18.6, 82.6, -2.2], 4.0, 4.4, { k: 4 }), C([d * 9, 73.5, -8.2], [d * 19.6, 78.4, -4.8], 3.2, 3.0, { k: 3.4 }), C([d * 12, 70, 4.6], [d * 19.8, 78.6, 0.2], 4.4, 3.2, { k: 3.6 }));
    add(u, E(d * 21.9, 80.6, -2.9, 4.6, 5.2, 4.9, { k: 3.8, rot: [0, 0, d * 0.5] }), C([d * 21.4, 81.2, -3.0], [d * 24.9, 69.6, -4.2], 4.7, 3.0, { k: 3.2 })); }
  for (const d of [1, -1]) {
    const S = (p) => [p[0] * d, p[1], p[2]], u = d > 0 ? B.upL : B.upR, f = d > 0 ? B.foL : B.foR, n = d > 0 ? B.ndL : B.ndR;
    add(u, C(S([22.6, 80, -3]), S([26.6, 54, -6.2]), 3.7, 2.4, { k: 1.6 }), E(d * 25.6, 70, -6.2, 2.4, 7.5, 2.2, { k: 1.6 }), E(d * 25.1, 72, -1.2, 2.6, 8, 2.5, { k: 1.6 }), E(d * 27.2, 53.4, -4.9, 2.1, 2.4, 2.0, { k: 0.8 }));
    add(f, C(S([26.6, 52.5, -6.2]), S([26.2, 25, -7.4]), 2.35, 1.45, { k: 0.8 }), E(d * 27.6, 46, -6.9, 2.1, 6.5, 1.9, { k: 0.8, rot: [0, 0, d * 0.04] }));
    // where a hand would be, the fingers have grown into one: a knot, and the needle comes out of it (needle() below)
    add(n, E(d * 26.2, 23.6, -7.4, 1.9, 2.8, 1.8, { k: 0.9 }), ...[-1, 0, 1].map((i) => C(S([26.2 + i * 0.75, 25, -7.4 + i * 0.25]), S([26.1 + i * 0.25, 19.8, -7.2]), 0.62, 0.45, { k: 0.6 })));
  }
  // legs: short, thick, set wide, and big flat feet to carry it all
  for (const d of [1, -1]) {
    const S = (p) => [p[0] * d, p[1], p[2]], t = d > 0 ? B.thL : B.thR, s = d > 0 ? B.shL : B.shR, f = d > 0 ? B.ftL : B.ftR;
    add(t, C(S([9.6, 31, 0.5]), S([10.4, 17, -1.6]), 6.6, 4.6, { k: 1.6 }), E(d * 10.6, 24, -3.3, 5.0, 7.0, 4.0, { k: 1.4 }), E(d * 12.8, 25, 0.8, 3.6, 6.5, 4, { k: 1.4 }));
    add(s, E(d * 10.5, 16.2, -2.8, 3.6, 3.4, 3.2, { k: 1.2 }), C(S([10.4, 16, -1.4]), S([10.8, 5, 0.6]), 4.2, 3.0, { k: 1.2 }), E(d * 10.9, 12, 2.4, 3.8, 5.6, 3.3, { k: 1.4 }));
    add(f, E(d * 10.8, 4.6, 0.6, 3.2, 2.6, 3.2, { k: 1.4 }), E(d * 10.9, 2.3, -2.6, 5.0, 2.4, 6.8, { k: 1.6 }), E(d * 10.8, 2.6, 2.8, 3.3, 2.7, 2.8, { k: 1.2 }),
      ...[-1.5, -0.5, 0.5, 1.5].flatMap((i) => [E(d * (10.9 + i * 2.55), 1.55, -9.0 + Math.abs(i) * 0.7, 1.3, 1.35, 2.3, { k: 0.55 }), E(d * (10.9 + i * 2.55), 1.9, -10.9 + Math.abs(i) * 0.7, 0.9, 0.55, 0.7, { k: 0.3, c: [0.2, 0.18, 0.17, 1] })]));
  }
  return L;
}

// the needles: long and hard, with a ridge or two, as one smooth turned shape
function needle(d) {
  const a = new THREE.Vector3(26.2 * d, 22, -7.4), b = new THREE.Vector3(TIP[0] * d, TIP[1], TIP[2]), n = 40, m = 10, P = [], I = [], up = b.clone().sub(a).normalize(), x = new THREE.Vector3(1, 0, 0).cross(up).normalize(), y = up.clone().cross(x);
  for (let i = 0; i <= n; i++) { const t = i / n, r = 1.25 * Math.pow(1 - t, 0.85) * (1 + 0.12 * Math.exp(-Math.pow((t - 0.18) / 0.05, 2)) + 0.07 * Math.exp(-Math.pow((t - 0.42) / 0.04, 2))) + 0.03, c = a.clone().lerp(b, t).addScaledVector(x, Math.sin(t * Math.PI) * 0.5 * d);
    for (let j = 0; j < m; j++) { const q = j / m * Math.PI * 2, f = r * (1 + 0.06 * Math.cos(q * 3)); P.push(c.x + (x.x * Math.cos(q) + y.x * Math.sin(q)) * f, c.y + (x.y * Math.cos(q) + y.y * Math.sin(q)) * f, c.z + (x.z * Math.cos(q) + y.z * Math.sin(q)) * f); } }
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const A = i * m + j, Bq = i * m + (j + 1) % m; I.push(A, A + m, Bq, Bq, A + m, Bq + m); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
// the cloth: wrapped round the waist, a long flap hanging in front and behind, torn at the bottom. Two sided
function cloth() {
  const n = 84, m = 20, P = [], U = [], I = [], R = (q) => (q = Math.sin(q * 127.1) * 43758.5453) - Math.floor(q);
  for (let j = 0; j <= m; j++) { const v = j / m; for (let i = 0; i <= n; i++) { const u = i / n, a = u * Math.PI * 2, fr = Math.pow(Math.max(0, Math.cos(a)), 3), bk = Math.pow(Math.max(0, -Math.cos(a)), 3), len = 24 + 4 * fr + 3 * bk - 4 * (1 - fr - bk), tear = (R(i * 0.37 + 3) * 2.2 + R(Math.floor(i / 3) + 9) * 1.6) * v * v, y = 39.5 - v * (len - tear),
      fold = 1 + 0.035 * Math.sin(a * 11) * v + 0.02 * Math.sin(a * 23 + 1) * v, fl = 1 + v * (0.16 + 0.10 * fr + 0.06 * bk), rx = 14.4 * fl * fold, rz = (Math.cos(a) > 0 ? 11.8 : 11.0) * fl * fold;
      P.push(Math.sin(a) * rx, y, -Math.cos(a) * rz + 0.3 - fr * v * 1.5); U.push(u, v); } }
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i; I.push(a, a + n + 1, a + 1, a + 1, a + n + 1, a + n + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g;
}
// a belt of rope over it, as a ring of lumps
function belt() { const L = []; for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2; L.push(E(Math.sin(a) * 14.0, 39.6 + Math.sin(a * 2) * 0.3, -Math.cos(a) * (Math.cos(a) > 0 ? 11.4 : 10.6) + 0.3, 2.1, 1.3, 2.1, { k: 0.6, c: [0.16, 0.13, 0.11, 1], b: B.hip })); } return L; }

// weights: each point is pulled by the bones of the shapes closest to it, softly, the four strongest kept
function weigh(P, L, tau) {
  const V = P.length / 3, Bi = new Float32Array(V * 4), Bw = new Float32Array(V * 4), w = new Float64Array(BN.length);
  for (let v = 0; v < V; v++) { const x = P[v * 3], y = P[v * 3 + 1], z = P[v * 3 + 2]; let best = 1e9; w.fill(1e9); for (const p of L) { const d = p.d(x, y, z); if (d < w[p.b]) w[p.b] = d; if (d < best) best = d; }
    const o = []; for (let i = 0; i < w.length; i++) if (w[i] < best + tau * 5) o.push([i, Math.exp(-(w[i] - best) / tau)]); o.sort((a, b) => b[1] - a[1]); o.length = Math.min(4, o.length); const s = o.reduce((a, b) => a + b[1], 0); o.forEach(([i, k], j) => { Bi[v * 4 + j] = i; Bw[v * 4 + j] = k / s; }); }
  return [Bi, Bw];
}
export function build(h = 0.42) {
  const L = prims(), Lb = belt(), body = sculpt([...L, ...Lb], h, null), A = [], push = (P, N, col, ao, kind, Bi, Bw, I) => A.push({ P, N, col, ao, kind, Bi, Bw, I });
  { const V = body.P.length / 3, [Bi, Bw] = weigh(body.P, [...L, ...Lb], 1.1), col = new Float32Array(V * 3), ao = new Float32Array(V), kd = new Float32Array(V); for (let v = 0; v < V; v++) { col.set(body.C.subarray ? body.C.subarray(v * 4, v * 4 + 3) : body.C.slice(v * 4, v * 4 + 3), v * 3); ao[v] = body.X[v * 4 + 2]; const y = body.P[v * 3 + 1]; kd[v] = SK; }
    // the bottom of the arms is still skin, the needles start below the knot
    push(body.P, body.N, col, ao, kd, Bi, Bw, body.I); }
  const rigid = (g, b, kind, c, aoF) => { const P = g.attributes.position.array, N = g.attributes.normal.array, V = P.length / 3, Bi = new Float32Array(V * 4), Bw = new Float32Array(V * 4), col = new Float32Array(V * 3), ao = new Float32Array(V), kd = new Float32Array(V).fill(kind); for (let v = 0; v < V; v++) { Bi[v * 4] = b; Bw[v * 4] = 1; col.set(c.slice(0, 3), v * 3); ao[v] = aoF ? aoF(P[v * 3], P[v * 3 + 1], P[v * 3 + 2]) : 1; } push(P, N, col, ao, kd, Bi, Bw, g.index ? g.index.array : null); };
  for (const d of [1, -1]) rigid(needle(d), d > 0 ? B.ndL : B.ndR, ND, HORN, (x, y) => 0.6 + 0.4 * Math.min(1, (22 - y) / 6));
  // the eye: a ball that turns in its socket, and a lid over the top of it that comes down when it blinks
  { const g = new THREE.SphereGeometry(ER, 40, 28); g.rotateX(Math.PI / 2); const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, -1), new THREE.Vector3(...EA)); g.applyQuaternion(q); g.translate(...EYE); rigid(g, B.eye, EY, [1, 1, 1]); }
  // it is a band that runs from the front edge up over the ball and far down behind it, so when it closes nothing opens at the back
  { const g = new THREE.SphereGeometry(ER + 0.3, 40, 26, 0, 2.9, 0.1, Math.PI - 0.2), p = g.attributes.position, nn = g.attributes.normal; for (const at of [p, nn]) for (let i = 0; i < p.count; i++) { const x = at.getY(i), a0 = at.getX(i), b0 = at.getZ(i), c = Math.cos(0.39), s = Math.sin(0.39); /* x = -cos, z = sin of the sweep: from the front (-z) up (+y) and back */ const f = -a0, u = b0; at.setXYZ(i, x, f * s + u * c, -(f * c - u * s)); } const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, -1), new THREE.Vector3(...EA)); g.applyQuaternion(q); g.translate(...EYE); rigid(g, B.lid, LD, SKIN, () => 0.8); }
  // the world it carries on its back, rough as a stone, with the lights of whoever still lives on it (the shader finds them)
  { const g = new THREE.SphereGeometry(1, 64, 44), P = g.attributes.position, R = (x, y, z) => Math.sin(x * 2.1 + Math.sin(z * 3.3)) * Math.sin(y * 2.7 + 1.3) * Math.sin(z * 1.9 + Math.sin(x * 4.1)) + 0.4 * Math.sin(x * 7.3 + y * 5.1) * Math.sin(z * 6.7 - y * 3.9);
    for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), r = WR * (1 + 0.035 * R(x, y, z) + 0.012 * Math.sin(x * 23 + y * 17) * Math.sin(z * 19)); P.setXYZ(i, x * r + WC[0], y * r + WC[1], z * r + WC[2]); } g.computeVertexNormals(); rigid(g, B.chest, WD, [0.30, 0.31, 0.33], (x, y, z) => clamp01(0.45 + 0.55 * (y - WC[1] + WR) / (WR * 1.3))); }
  { const g = new THREE.TorusGeometry(WR * 1.32, 0.16, 6, 160); g.rotateX(Math.PI / 2 - 0.35); g.rotateZ(0.42); g.translate(...WC); rigid(g, B.chest, 6, [0.5, 0.6, 0.7]); }
  // the cloth hangs from the hips; lower down it follows the thighs and its own two flaps
  { const g = cloth(), P = g.attributes.position.array, N = g.attributes.normal.array, uv = g.attributes.uv.array, V = P.length / 3, Bi = new Float32Array(V * 4), Bw = new Float32Array(V * 4), col = new Float32Array(V * 3), ao = new Float32Array(V), kd = new Float32Array(V).fill(CL);
    for (let v = 0; v < V; v++) { const u = uv[v * 2], t = uv[v * 2 + 1], a = u * Math.PI * 2, fr = Math.max(0, Math.cos(a)), bk = Math.max(0, -Math.cos(a)), sd = Math.sin(a), k = Math.min(1, t * 1.25), side = Math.abs(sd) * Math.abs(sd), fl = (1 - side);
      const ws = [[B.hip, 1 - k], [B.clF, k * fl * fr / Math.max(1e-3, fr + bk)], [B.clB, k * fl * bk / Math.max(1e-3, fr + bk)], [sd > 0 ? B.thL : B.thR, k * side]].filter((q) => q[1] > 1e-3).sort((a, b) => b[1] - a[1]).slice(0, 4), s = ws.reduce((a, b) => a + b[1], 0);
      ws.forEach(([i, w], j) => { Bi[v * 4 + j] = i; Bw[v * 4 + j] = w / s; }); const r = (Math.sin(u * 140) * 0.5 + 0.5) * 0.15; col.set([CLOTH[0] + r * 0.2, CLOTH[1] + r * 0.18, CLOTH[2] + r * 0.18], v * 3); ao[v] = 0.55 + 0.45 * t; }
    push(P, N, col, ao, kd, Bi, Bw, g.index.array); }
  // all of it as one list of points
  let nV = 0, nI = 0; for (const a of A) { nV += a.P.length / 3; nI += a.I ? a.I.length : a.P.length / 3; }
  const out = { P: new Float32Array(nV * 3), N: new Float32Array(nV * 3), C: new Float32Array(nV * 4), Bi: new Float32Array(nV * 4), Bw: new Float32Array(nV * 4), I: new Uint32Array(nI) }; let ov = 0, oi = 0;
  for (const a of A) { const V = a.P.length / 3; out.P.set(a.P, ov * 3); out.N.set(a.N, ov * 3); out.Bi.set(a.Bi, ov * 4); out.Bw.set(a.Bw, ov * 4); for (let v = 0; v < V; v++) out.C.set([a.col[v * 3], a.col[v * 3 + 1], a.col[v * 3 + 2], a.kind[v] + Math.min(0.999, a.ao[v]) * 0.5], (ov + v) * 4); const I = a.I || Array.from({ length: V }, (_, i) => i); for (let i = 0; i < I.length; i++) out.I[oi + i] = I[i] + ov; ov += V; oi += I.length; }
  return out;
}
export function geometry(o) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(o.P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(o.N, 3)); g.setAttribute('aC', new THREE.BufferAttribute(o.C, 4)); g.setAttribute('aBi', new THREE.BufferAttribute(o.Bi, 4)); g.setAttribute('aBw', new THREE.BufferAttribute(o.Bw, 4)); g.setIndex(new THREE.BufferAttribute(o.I, 1)); return g; }
// as a worker: sculpt it and send it back
if (typeof window === 'undefined' && typeof self !== 'undefined' && typeof self.postMessage === 'function' && typeof document === 'undefined' && self.name === 'cyclops') self.onmessage = ({ data }) => { const o = build(typeof data === 'number' && data > 0.2 ? data : undefined); self.postMessage(o, [o.P.buffer, o.N.buffer, o.C.buffer, o.Bi.buffer, o.Bw.buffer, o.I.buffer]); };
