// The head of the Kunpeng (peng.js), sculpted as one skin (sculpt.js), as a worker, off to one side of the flying.
// In the oldest telling it is a fish so big nobody knows its length, and it changes into a bird. So it is one animal on its way from the one to the other: a whale's long broad jaw
// and pleated throat, that harden into a hooked tip in front and run out into feathers behind. It looks along +z, y is up, and it is about 100 long.
// The mouth is sculpted a little open, and every point knows how much it belongs to the lower half.
import { E, C, chain, sculpt } from './sculpt.js';
const both = (f) => [1, -1].flatMap(f), mx = Math.max, mn = Math.min, clamp = (v, a, b) => mx(a, mn(b, v));
export const HINGE = [0, -4, -6], OPEN0 = 0.34; // where the lower beak turns, and how far open it was sculpted
export const EYES = [[17.0, 4.4, 7.4], [-17.0, 4.4, 7.4]], EYR = 6.0, TIP = [0, -15.6, 66]; // the eyes, and the point of its beak
export const BROW = [0, 21, 6]; // where the last of the ice sits
const co = Math.cos(OPEN0), si = Math.sin(OPEN0), jaw = ([x, y, z]) => { const Y = y - HINGE[1], Z = z - HINGE[2]; return [x, HINGE[1] + Y * co - Z * si, HINGE[2] + Y * si + Z * co]; };
// what a part is made of: 0 skin and feathers (which of the two is up to where it is: pengbody.js), 1 the inside of its mouth, 2 horn, both the comb it strains the sea through
const PLUME = [0, 0, 0, 1], GUM = [1, 0, 0, 1], HORN = [0, 1, 0, 1], COMB = [1, 1, 0, 1];
const sub = (a, L) => ({ ...a, d: (p, q, r) => { let d = a.d(p, q, r); for (const [b, k] of L) { const e = -b.d(p, q, r), h = clamp(0.5 + 0.5 * (e - d) / k, 0, 1); d = d + (e - d) * h + k * h * (1 - h); } return d; } });
export function upper() {
  const roof = [[E(0, -8.5, 20, 12.5, 6.0, 29), 2.0]], sock = both((d) => [[E(d * 20.8, 4.6, 9.8, 5.2, 5.6, 6.4, { rot: [0, d * 0.5, 0] }), 1.6]]), blow = both((d) => [[E(d * 2.7, 19.4, -3, 1.3, 3.4, 4.2, { rot: [0.35, d * 0.3, 0] }), 1.2]]), s = (a) => sub(a, [...roof, ...sock, ...blow]);
  return [
    // the skull, and the thick neck behind it
    s(E(0, 5, -13, 23, 15, 22, { k: 9, c: PLUME })), s(E(0, 2, -32, 23.5, 20, 21, { k: 10, c: PLUME })), ...both((d) => [s(E(d * 15, -3, -9, 9.5, 11, 17, { k: 7, c: PLUME }))]),
    // the long jaw: broad and flat like a whale's, drawing in to the front
    s(E(0, 4.4, 13, 17.5, 9.4, 25, { k: 7, c: PLUME })), s(E(0, 3.4, 31, 13.0, 7.2, 21, { k: 6, c: PLUME })), s(E(0, 1.4, 46, 8.6, 5.6, 13, { k: 5, c: PLUME })),
    // the lip: it arches over the mouth and drops away under the eye, so the corners of the mouth turn down
    ...both((d) => chain([[d * 22.0, -15.0, -15], [d * 20.6, -8.6, -3], [d * 17.6, -3.6, 9], [d * 15.0, -1.4, 23], [d * 12.4, -1.2, 36], [d * 8.6, -2.2, 48], [d * 3.0, -3.6, 57]], [2.0, 3.0, 2.9, 2.6, 2.4, 2.0, 1.6], { k: 3, c: PLUME }).map(s)),
    // three keels down the top of it. The middle one is horn, and it is what the hook grows out of
    ...chain([[0, 15.6, 4], [0, 14.6, 16], [0, 12.0, 30], [0, 8.4, 44], [0, 3.0, 56]], [1.4, 1.8, 1.8, 1.7, 1.6], { k: 2.4, c: HORN }).map(s), ...both((d) => chain([[d * 9.4, 13.0, 6], [d * 8.6, 10.6, 21], [d * 6.0, 7.2, 38], [d * 2.6, 3.2, 53]], [1.5, 1.6, 1.4, 1.0], { k: 2.6, c: PLUME }).map(s)),
    ...chain([[0, 3.6, 48], [0, 2.2, 56], [0, -1.6, 62], [0, -7.4, 65.6], [0, -13.0, 66.6], [0, -16.4, 65.8]], [4.8, 3.9, 2.9, 2.0, 1.1, 0.3], { k: 2.4, c: HORN }).map(s),
    // the rim round the holes it breathes through
    s(C([0, 18.4, -8], [0, 18.8, 4], 2.0, 3.4, { k: 3.4, c: PLUME })), ...both((d) => [s(C([d * 5.2, 17.4, -9], [d * 4.0, 18.0, 4], 1.4, 2.0, { k: 2.6, c: PLUME }))]),
    // the brow: a long ridge over each eye that sweeps back into a horn of feathers
    ...both((d) => [s(C([d * 11.4, 8.4, 23], [d * 17.6, 12.4, 13], 1.6, 3.2, { k: 2.8, c: PLUME })), s(C([d * 17.6, 12.4, 13], [d * 23.4, 14.4, -1], 3.2, 3.7, { k: 2.8, c: PLUME })), s(C([d * 23.4, 14.4, -1], [d * 28.5, 22.5, -28], 3.7, 0.6, { k: 3, c: PLUME })), s(C([d * 15.6, -1.0, 14], [d * 21.6, -2.0, 0], 1.6, 2.8, { k: 3.4, c: PLUME }))]),
    // and the comb hanging inside the lip
    ...both((d) => [[13.6, 4, 0.10], [12.2, 12, 0.18], [10.4, 20, 0.22], [8.4, 28, 0.26], [6.2, 36, 0.30]].map(([x, z, a]) => E(d * x, -7.2 + z * 0.03, z, 1.5, 5.0 - z * 0.05, 5.6, { rot: [0, -d * a, 0], k: 1.6, c: COMB }))),
  ];
}
export function lower() {
  const J = jaw, R = { rot: [OPEN0, 0, 0] }, e = (x, y, z, a, b, c, o) => { const [X, Y, Z] = J([x, y, z]); return E(X, Y, Z, a, b, c, { ...o, ...R }); }, ch = (P, r, o) => chain(P.map(J), r, o), bowl = [[e(0, -4.6, 20, 10.6, 5.6, 27, {}), 2.0]], s = (a) => sub(a, bowl);
  return [ // the pouch of the throat, as wide as the head, and the rim that shuts against the lip
    s(e(0, -13.6, 20, 14.6, 10.0, 34, { k: 6, c: PLUME })), s(e(0, -16.6, -2, 19.6, 14.0, 28, { k: 9, c: PLUME })), s(e(0, -16.6, -26, 21.0, 16, 20, { k: 10, c: PLUME })),
    ...both((d) => ch([[d * 21.0, -15.0, -11], [d * 19.0, -9.4, 1], [d * 16.6, -6.0, 15], [d * 13.8, -5.6, 30], [d * 9.4, -7.6, 45], [d * 4.0, -9.6, 53], [0, -10.0, 55]], [3.0, 3.4, 3.4, 3.0, 2.5, 2.2, 2.2], { k: 2.6, c: PLUME }).map(s)),
    ...ch([[0, -10.4, 46], [0, -11.4, 53], [0, -14.4, 58], [0, -18.6, 60.6], [0, -21.4, 60.6]], [3.6, 2.7, 1.8, 0.9, 0.3], { k: 2.2, c: HORN }), ...ch([[0, -9.8, -4], [0, -8.6, 10], [0, -8.0, 24], [0, -8.2, 33]], [5.2, 4.8, 3.6, 1.2], { k: 2, c: GUM }) ]; // and its tongue
}
const dist = (L) => (x, y, z) => { let d = 1e9; for (const p of L) { const b = p.box; if (x < b[0] - 14 || y < b[1] - 14 || z < b[2] - 14 || x > b[3] + 14 || y > b[4] + 14 || z > b[5] + 14) continue; d = mn(d, p.d(x, y, z)); } return d; };
// the finished skin: where, which way, [how much lower beak, shade, inside of the mouth, horn], and the triangles
export function head(h = 1.1) {
  const U = upper(), L = lower(), g = sculpt([...U, ...L], h), dU = dist(U), dL = dist(L), V = g.P.length / 3, A = new Float32Array(V * 4);
  for (let i = 0; i < V; i++) { const x = g.P[i * 3], y = g.P[i * 3 + 1], z = g.P[i * 3 + 2], w = clamp(0.5 + (dU(x, y, z) - dL(x, y, z)) / 10, 0, 1); A[i * 4] = w * w * (3 - 2 * w); A[i * 4 + 1] = g.X[i * 4 + 2]; A[i * 4 + 2] = g.C[i * 4]; A[i * 4 + 3] = g.C[i * 4 + 1]; }
  return { P: new Float32Array(g.P), N: g.N, A, I: new Uint32Array(g.I) };
}
if (typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope) onmessage = (e) => { const g = head(e.data); postMessage(g, [g.P.buffer, g.N.buffer, g.A.buffer, g.I.buffer]); };
