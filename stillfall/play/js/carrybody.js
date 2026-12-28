// One of the sun carriers (carry.js), sculpted as one skin (sculpt.js) in a worker. After Callum's drawing of the tall flat headed one:
// a head as flat and wide as a lens with a small knob on top of it, a thick neck, round shoulders like a coat, and four columns to stand on, two of them its arms.
// One of these is 10 metres. y is up, it looks along +z, and it is 150 tall.
import { E, C, chain, sculpt } from './sculpt.js';
const both = (f) => [1, -1].flatMap(f), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// where each limb turns, and where its foot stands: arms first
export const LIMB = [[40, 104, 0], [-40, 104, 0], [11.5, 62, 0], [-11.5, 62, 0]], TALL = 150, YOKE = [0, 116.5, -3];
const skin = [0, 0, 0, 1], face = [1, 0, 0, 1];
export function parts() {
  const torso = [
    E(0, 84, 0, 25, 40, 17, { k: 9, c: skin }), E(0, 104, -1, 33, 15, 16, { k: 9, c: skin }), E(0, 62, 0, 21, 24, 15, { k: 8, c: skin }), // a long coat with nothing in the middle of it
    ...both((d) => [C([d * 6, 113, -2], [d * 38, 104, 0], 11, 12.5, { k: 9, c: skin })]),
    C([0, 108, 0], [0, 133, 2.5], 13.5, 8.6, { k: 7, c: skin }), // the neck
    ...both((d) => chain([[d * 7, 118, 10], [d * 16, 92, 15], [d * 9, 62, 14.5]], [2.2, 2.6, 1.2], { k: 4, c: skin })), // folds down the front of it
  ];
  const head = [E(0, 137.5, 5, 22.5, 5.6, 13.5, { k: 3.2, c: face }), E(0, 139.6, 4, 15, 5.4, 10, { k: 3, c: face }), C([-5.5, 143, 3], [-5.5, 148.5, 3], 3.5, 3.1, { k: 1.4, c: face }), ...both((d) => [E(d * 9.2, 137.6, 17.4, 6.9, 1.9, 2.8, { k: 1.0, c: face })])];
  const arm = both((d) => [...chain([[d * 38, 104, 0], [d * 42, 72, 1.5], [d * 41.5, 36, 1], [d * 41, 8.5, 0]], [12.4, 9.8, 10.4, 13.2], { k: 6, c: skin }), E(d * 41, 6.5, 0.6, 13.6, 8.2, 14, { k: 5, c: skin })]);
  const leg = both((d) => [...chain([[d * 10, 62, 0], [d * 11.5, 34, 1], [d * 11.5, 7.5, 0]], [11, 8.2, 9.6], { k: 3.4, c: skin }), E(d * 11.5, 5.6, 0.8, 10.4, 7.0, 11.4, { k: 4, c: skin })]);
  return { torso, head, arm, leg };
}
export function body(h = 1.5) {
  const B = parts(), g = sculpt([...B.torso, ...B.head, ...B.arm, ...B.leg], h), n = g.P.length / 3, A = new Float32Array(n * 4), D = (l) => (x, y, z) => { let m = 1e9; for (const q of l) m = Math.min(m, q.d(x, y, z)); return m; };
  const dT = D([...B.torso, ...B.head]), na = B.arm.length / 2, nl = B.leg.length / 2, L = [B.arm.slice(0, na), B.arm.slice(na), B.leg.slice(0, nl), B.leg.slice(nl)].map(D);
  for (let i = 0; i < n; i++) { const x = g.P[i * 3], y = g.P[i * 3 + 1], z = g.P[i * 3 + 2]; let b = 0, bd = 1e9; L.forEach((f, k) => { const d = f(x, y, z); if (d < bd) { bd = d; b = k; } }); const w = clamp(0.5 + (dT(x, y, z) - bd) / 14, 0, 1); A[i * 4] = b; A[i * 4 + 1] = w * w * (3 - 2 * w); A[i * 4 + 2] = g.X[i * 4 + 2]; A[i * 4 + 3] = clamp((y - 118) / 14, 0, 1) * (Math.abs(x) < 30 ? 1 : 0); }
  return { P: new Float32Array(g.P), N: g.N, A, I: new Uint32Array(g.I) };
}
if (typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope) onmessage = (e) => { const g = body(e.data); postMessage(g, [g.P.buffer, g.N.buffer, g.A.buffer, g.I.buffer]); };
