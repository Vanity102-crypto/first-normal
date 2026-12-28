// The head of the bird (peng.js), sculpted as one skin (sculpt.js), as a worker, off to one side of the flying.
// An eagle's build taken to the size of a mountain: a low flat brow like a cliff over each eye, a deep beak with a hooked tip and a hard ridge along the top of it.
// It looks along +z, y is up, and it is about 100 long. The beak is sculpted a little open, and every point knows how much it belongs to the lower half.
import { E, C, chain, sculpt } from './sculpt.js';
const both = (f) => [1, -1].flatMap(f), mx = Math.max, mn = Math.min, clamp = (v, a, b) => mx(a, mn(b, v));
export const HINGE = [0, -4, -6], OPEN0 = 0.34; // where the lower beak turns, and how far open it was sculpted
export const EYES = [[12.6, 7.0, 10.5], [-12.6, 7.0, 10.5]], EYR = 5.2, TIP = [0, -13.5, 58]; // the eyes, and the point of its beak
export const BROW = [0, 21, 6]; // where the last of the ice sits
const co = Math.cos(OPEN0), si = Math.sin(OPEN0), jaw = ([x, y, z]) => { const Y = y - HINGE[1], Z = z - HINGE[2]; return [x, HINGE[1] + Y * co - Z * si, HINGE[2] + Y * si + Z * co]; };
// what a part is made of: 0 feathers, 1 the inside of its mouth, 2 horn
const PLUME = [0, 0, 0, 1], GUM = [1, 0, 0, 1], HORN = [0, 1, 0, 1];
const sub = (a, L) => ({ ...a, d: (p, q, r) => { let d = a.d(p, q, r); for (const [b, k] of L) { const e = -b.d(p, q, r), h = clamp(0.5 + 0.5 * (e - d) / k, 0, 1); d = d + (e - d) * h + k * h * (1 - h); } return d; } });
export function upper() {
  const roof = [[E(0, -7.5, 24, 7.6, 5.4, 26), 1.6]], sock = both((d) => [[E(d * 15.6, 7.0, 13.6, 5.6, 5.0, 6.6, { rot: [0, d * 0.5, 0] }), 1.3]]), nos = both((d) => [[E(d * 6.2, 6.2, 25.5, 1.5, 1.5, 3.0, { rot: [0.25, d * 0.2, 0] }), 0.7]]), s = (a) => sub(a, [...roof, ...sock, ...nos]);
  return [
    // the skull and the thick neck feathers behind it
    s(E(0, 6, -14, 19, 16, 21, { k: 8, c: PLUME })), s(E(0, 9.0, 1, 17.5, 9.6, 17, { k: 6, c: PLUME })), s(E(0, 2, -30, 19, 19, 20, { k: 9, c: PLUME })), ...both((d) => [s(E(d * 11, -1, -6, 8.5, 10, 15, { k: 6, c: PLUME }))]),
    // the brow: a shelf of bone that throws the eye into shadow
    ...both((d) => [s(C([d * 6.4, 10.0, 24], [d * 13.8, 13.2, 17.5], 1.9, 3.3, { k: 2.4, c: PLUME })), s(C([d * 13.8, 13.2, 17.5], [d * 20.6, 15.6, 3], 3.3, 3.4, { k: 2.4, c: PLUME })), s(C([d * 20.6, 15.6, 3], [d * 24.5, 21.5, -20], 3.4, 0.6, { k: 2.4, c: PLUME })), s(C([d * 9.4, 0.8, 18], [d * 18.0, 1.8, 5], 1.8, 3.4, { k: 3, c: PLUME })), s(C([d * 18.0, 1.8, 5], [d * 23.0, -2.0, -14], 3.4, 2.0, { k: 4, c: PLUME }))]),
    // the waxy skin at the root of the beak
    s(E(0, 4.6, 21, 10.6, 8.6, 8.0, { k: 3.2, c: [0, 0.75, 0, 1] })),
    // the beak: deep, narrow, a hard ridge along the top, and a hook that comes down past the lower half
    ...chain([[0, 5.8, 20], [0, 6.6, 32], [0, 4.8, 43], [0, 0.6, 51.5], [0, -5.4, 56.4], [0, -11.4, 57.6], [0, -14.6, 57.2]], [9.0, 7.9, 6.5, 4.9, 3.2, 1.6, 0.3], { k: 2.2, c: HORN }).map(s),
    ...chain([[0, 12.6, 22], [0, 13.0, 33], [0, 10.0, 44], [0, 4.6, 53], [0, -2.0, 58.2]], [1.5, 1.4, 1.2, 1.0, 0.6], { k: 1.8, c: HORN }).map(s),
    // the edge of it, with a tooth in it the way a falcon has
    ...both((d) => chain([[d * 14.0, -3.0, 4], [d * 10.4, -2.4, 19], [d * 8.0, -3.0, 33], [d * 5.6, -4.6, 43.5], [d * 3.3, -4.6, 50], [d * 1.4, -9.0, 55.5]], [1.8, 1.5, 1.3, 1.6, 1.0, 0.7], { k: 1.6, c: HORN }).map(s)),
  ];
}
export function lower() {
  const J = jaw, R = { rot: [OPEN0, 0, 0] }, e = (x, y, z, a, b, c, o) => { const [X, Y, Z] = J([x, y, z]); return E(X, Y, Z, a, b, c, { ...o, ...R }); }, ch = (P, r, o) => chain(P.map(J), r, o), bowl = [[e(0, -4.4, 20, 5.2, 3.4, 22, {}), 1.4]], s = (a) => sub(a, bowl);
  return [ s(e(0, -8.0, 18, 6.6, 4.4, 21, { k: 3, c: HORN })), s(e(0, -8.6, 34, 4.2, 3.0, 10, { k: 2.6, c: HORN })), s(e(0, -9.5, -6, 13, 7.0, 16, { k: 6, c: PLUME })), s(e(0, -14, -20, 14, 10, 17, { k: 8, c: PLUME })),
    ...both((d) => ch([[d * 13.0, -5.4, 0], [d * 9.0, -5.0, 17], [d * 6.0, -5.2, 32], [d * 1.8, -6.0, 42.5]], [2.0, 1.6, 1.3, 1.1], { k: 1.5, c: HORN }).map(s)), ...ch([[0, -7.2, -4], [0, -5.6, 12], [0, -5.0, 26], [0, -5.6, 34]], [3.4, 2.9, 2.0, 0.6], { k: 1.6, c: GUM }) ]; // and its tongue
}
const dist = (L) => (x, y, z) => { let d = 1e9; for (const p of L) { const b = p.box; if (x < b[0] - 14 || y < b[1] - 14 || z < b[2] - 14 || x > b[3] + 14 || y > b[4] + 14 || z > b[5] + 14) continue; d = mn(d, p.d(x, y, z)); } return d; };
// the finished skin: where, which way, [how much lower beak, shade, inside of the mouth, horn], and the triangles
export function head(h = 1.1) {
  const U = upper(), L = lower(), g = sculpt([...U, ...L], h), dU = dist(U), dL = dist(L), V = g.P.length / 3, A = new Float32Array(V * 4);
  for (let i = 0; i < V; i++) { const x = g.P[i * 3], y = g.P[i * 3 + 1], z = g.P[i * 3 + 2], w = clamp(0.5 + (dU(x, y, z) - dL(x, y, z)) / 10, 0, 1); A[i * 4] = w * w * (3 - 2 * w); A[i * 4 + 1] = g.X[i * 4 + 2]; A[i * 4 + 2] = g.C[i * 4]; A[i * 4 + 3] = g.C[i * 4 + 1]; }
  return { P: new Float32Array(g.P), N: g.N, A, I: new Uint32Array(g.I) };
}
if (typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope) onmessage = (e) => { const g = head(e.data); postMessage(g, [g.P.buffer, g.N.buffer, g.A.buffer, g.I.buffer]); };
