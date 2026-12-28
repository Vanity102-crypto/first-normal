// The head of the Bakunawa (bak.js), sculpted as one skin (sculpt.js). It runs as a worker, off to one side of the flying.
// Its own beast, not a copy of anyone's: a long low skull, eyes set in under heavy brows that sweep back into horns, and one horn curling up off its nose
// the way the serpents carved on old sword hilts from Panay carry theirs. The mouth is sculpted half open, and every point knows how much it belongs to the jaw,
// so the corners of the mouth stretch when it opens. Model units: it looks along +z, y is up, about 100 long from the back of the skull to the nose.
import { E, C, chain, sculpt } from './sculpt.js';
import { limb } from './clay.js';
const both = (f) => [1, -1].flatMap(f), mx = Math.max, mn = Math.min, clamp = (v, a, b) => mx(a, mn(b, v));
export const HINGE = [0, -2, -22], OPEN0 = 0.52; // where the jaw turns, and how far open it was sculpted
export const EYES = [[15.6, 12.2, 9], [-15.6, 12.2, 9]], EYR = 4.7; // where the eyes sit
export const THROAT = [0, -1, -30];
const co = Math.cos(OPEN0), si = Math.sin(OPEN0);
// a point of the jaw, given as if the mouth were shut, turned open about the hinge
export const jaw = (x, y, z, a = OPEN0) => { const c = Math.cos(a), s = Math.sin(a), Y = y - HINGE[1], Z = z - HINGE[2]; return [x, HINGE[1] + Y * c - Z * s, HINGE[2] + Y * s + Z * c]; };
// what a part is made of: 0 hide, 1 the inside of the mouth, 2 horn
const HIDE = [0, 0, 0, 1], GUM = [1, 0, 0, 1], HORN = [0, 1, 0, 1];
const sub = (a, L) => ({ ...a, d: (p, q, r) => { let d = a.d(p, q, r); for (const [b, k] of L) { const e = -b.d(p, q, r), h = clamp(0.5 + 0.5 * (e - d) / k, 0, 1); d = d + (e - d) * h + k * h * (1 - h); } return d; } });
// the upper head: skull, snout, brows, horns, lips
// a ring of flesh round an axis
const ring = (c, a, R, r, o) => { const l = Math.hypot(...a), [ax, ay, az] = a.map((v) => v / l), M = R + r; return { ...o, box: [c[0] - M, c[1] - M, c[2] - M, c[0] + M, c[1] + M, c[2] + M], d: (p, q, s) => { const u = p - c[0], v = q - c[1], w = s - c[2], h = u * ax + v * ay + w * az; return Math.hypot(Math.hypot(u - ax * h, v - ay * h, w - az * h) - R, h) - r; } }; };
export function upper() {
  const S = 0.94, roof = [[E(0, -4.5, 24, 11.5, 5.2, 34), 2.5], [E(0, -7, -12, 13, 9, 24), 3]], sock = both((d) => [[E(d * 17.6, 12.2, 10.0, 5.6, 5.0, 6.0), 1.6]]), nos = both((d) => [[E(d * 5.0, 11.2, 55.5, 1.6, 1.3, 2.6, { rot: [0.3, d * 0.5, 0] }), 0.8]]);
  const cut = [...roof, ...sock, ...nos], s = (a) => sub(a, cut);
  const L = [
    s(E(0, 7, -24, 21, 15.5, 25, { k: 7, c: HIDE })), s(E(0, 9.5, -2, 17.5, 11.5, 22, { k: 7, c: HIDE })), s(E(0, 7.2, 20, 12.8, 8.6, 22, { k: 6, c: HIDE })), s(E(0, 5.6, 40, 9.8, 6.4, 18, { k: 5, c: HIDE })), s(E(0, 6.2, 54, 8.2, 5.4, 7.5, { k: 4, c: HIDE })),
    // a keel down the middle of the snout, and the nostrils raised on it
    s(C([0, 15, 14], [0, 11.5, 46], 2.6, 2.2, { k: 5, c: HIDE })), ...both((d) => [s(E(d * 4.6, 10.4, 54, 2.9, 2.3, 4.2, { k: 2.4, c: HIDE }))]),
    // cheeks, where the jaw's muscle is, and the ridge under the eye
    ...both((d) => [s(E(d * 16.5, 1.5, -22, 7.5, 10.5, 15, { k: 6, c: HIDE })), s(C([d * 13.5, 5.8, 27], [d * 19.5, 5.0, 0], 1.7, 3.0, { k: 3.2, c: HIDE })), s(C([d * 19.5, 5.0, 0], [d * 22.5, 3.2, -22], 3.0, 3.4, { k: 3.6, c: HIDE }))]),
    // the brow: thick over the eye, swept back into a horn
    ...both((d) => [s(C([d * 8.5, 15.2, 25], [d * 14.6, 18.6, 11], 1.8, 3.6, { k: 3.2, c: HIDE })), s(C([d * 14.6, 18.6, 11], [d * 18.4, 20.4, -6], 3.6, 4.0, { k: 3, c: HIDE })),
      ...limb([[d * 18.4, 20.2, -6], [d * 22.4, 24.5, -24], [d * 25.6, 32, -43], [d * 25.8, 42.5, -60], [d * 22.6, 54, -73]], [3.9, 3.3, 2.5, 1.5, 0.35], 22, { k: 1.6, c: HORN }),
      // two smaller horns under it, off the back of the cheek
      ...limb([[d * 22.0, 8, -25], [d * 27.5, 9, -39], [d * 31.5, 13.5, -52], [d * 32.5, 20, -62]], [3.0, 2.4, 1.5, 0.3], 22, { k: 1.4, c: HORN }), ...limb([[d * 20.0, -3, -26], [d * 25.5, -5, -38], [d * 29.8, -4.5, -49], [d * 32, -1.5, -57]], [2.6, 2.0, 1.2, 0.3], 22, { k: 1.4, c: HORN })]),
    // the lids: a thick rim of hide all round each eye, so the ball sits in the skull and not on it
    ...both((d) => [ring([EYES[0][0] * d + d * 0.9, 12.4, 9.5], [d * 0.90, 0.10, 0.42], 4.3, 1.45, { k: 1.6, c: HIDE })]),
    // the nose horn, curling forward and up and back over itself
    ...limb([[0, 11, 47], [0, 14.6, 50.5], [0, 18.6, 52.4], [0, 22.4, 51.6], [0, 25.0, 48.4], [0, 26.0, 44.4], [0, 25.4, 40.6]], [4.0, 3.2, 2.6, 2.0, 1.4, 0.9, 0.3], 22, { k: 1.8, c: HORN }),
    // a row of low knobs down the skull
    ...[-6, -16, -26, -36].map((z, i) => E(0, 21.5 - i * 0.2, z, 1.9, 3.6 - i * 0.1, 3.4, { k: 2, c: HORN, rot: [-0.5, 0, 0] })),
    // lips
    ...both((d) => [...chain([[0.0, 0.8, 60.2], [d * 5.8, 0.6, 57.5], [d * 8.8, 0.2, 46], [d * 10.8, 0.4, 28], [d * 13.4, 0.0, 8], [d * 15.8, -1.2, -10]], [1.6, 1.7, 1.7, 1.8, 2.0, 2.2], { k: 1.6, c: HIDE }), ...chain([[d * 5.0, 0.2, 55.5], [d * 7.4, -0.2, 46], [d * 9.2, 0.0, 28], [d * 11.4, -0.4, 8]], [1.1, 1.2, 1.2, 1.3], { k: 1.0, c: GUM })]),
    // the ridges on the roof of the mouth
    ...[46, 38, 30, 22, 14, 6].map((z) => C([-6.5, 1.4, z], [6.5, 1.4, z], 0.8, 0.8, { k: 1.4, c: GUM })),
  ];
  return L;
}
// the lower jaw, turned open
export function lower() {
  const J = (a) => jaw(a[0], a[1], a[2]), R = { rot: [OPEN0, 0, 0] }, e = (x, y, z, a, b, c, o) => { const [X, Y, Z] = J([x, y, z]); return E(X, Y, Z, a, b, c, { ...o, ...R }); }, ch = (P, r, o) => chain(P.map(J), r, o);
  const bowl = [[e(0, -1.0, 20, 9.6, 5.2, 32, {}), 2]], s = (a) => sub(a, bowl);
  return [
    s(e(0, -7.4, 14, 11.6, 5.6, 32, { k: 5, c: HIDE })), s(e(0, -6.8, 44, 7.0, 4.4, 12, { k: 4, c: HIDE })), s(e(0, -8.5, -10, 15, 7.2, 20, { k: 6, c: HIDE })),
    ...both((d) => [...ch([[d * 17.5, -5, -20], [d * 14.6, -5.6, 2], [d * 11.4, -5.4, 26], [d * 7.4, -4.6, 46], [0, -4.0, 55]], [5.4, 4.4, 3.4, 2.9, 3.0], { k: 3, c: HIDE }), ...ch([[d * 14.2, -2.6, 2], [d * 10.8, -2.4, 26], [d * 6.8, -1.9, 46], [0, -1.6, 53.5]], [1.7, 1.6, 1.5, 1.5], { k: 1.2, c: GUM })]),
    // the chin's keel, and two short horns off the angle of the jaw
    ...ch([[0, -11.5, 6], [0, -12.6, 26], [0, -10.4, 46]], [2.2, 2.4, 1.6], { k: 4, c: HIDE }), ...both((d) => ch([[d * 16.5, -9, -8], [d * 20, -14, -19], [d * 21.5, -17, -30]], [2.6, 1.7, 0.3], { k: 1.4, c: HORN })),
    // the tongue
    ...ch([[0, -5.6, -12], [0, -4.2, 6], [0, -3.4, 24], [0, -4.0, 38]], [5.2, 4.6, 3.6, 1.6], { k: 2.2, c: GUM }),
  ];
}
// the cheeks: skin between the two, that belongs half to each
function skin() { return both((d) => [E(d * 15.5, -6.5, -17, 4.2, 9.5, 10, { k: 6, c: HIDE }), E(d * 14.2, -8.5, -6, 1.6, 7.0, 5.5, { k: 4, c: GUM })]); }
const dist = (L) => (x, y, z) => { let d = 1e9; for (const p of L) { const b = p.box; if (x < b[0] - 14 || y < b[1] - 14 || z < b[2] - 14 || x > b[3] + 14 || y > b[4] + 14 || z > b[5] + 14) continue; d = mn(d, p.d(x, y, z)); } return d; };
// the finished skin: where, which way, [how much jaw, shade, inside of the mouth, horn], and the triangles
export function head(h = 1.25) {
  const U = upper(), L = lower(), M = skin(), g = sculpt([...U, ...L, ...M], h), dU = dist(U), dL = dist(L), V = g.P.length / 3, A = new Float32Array(V * 4);
  for (let i = 0; i < V; i++) { const x = g.P[i * 3], y = g.P[i * 3 + 1], z = g.P[i * 3 + 2], a = dU(x, y, z), b = dL(x, y, z), w = clamp(0.5 + (a - b) / 13, 0, 1); A[i * 4] = w * w * (3 - 2 * w); A[i * 4 + 1] = g.X[i * 4 + 2]; A[i * 4 + 2] = g.C[i * 4]; A[i * 4 + 3] = g.C[i * 4 + 1]; }
  return { P: new Float32Array(g.P), N: g.N, A, I: new Uint32Array(g.I) };
}
// the teeth: [x, y, z, how long, how thick, lean out, lean back, jaw]. The jaw's are given shut, and turn with it
export function teeth() {
  const T = [], up = [[0, 0.8, 60], [5.6, 0.4, 57], [8.4, 0, 46], [10.3, 0.2, 28], [12.9, -0.2, 8]], dn = [[0, -2.2, 55], [6.9, -2.4, 46], [10.9, -2.8, 26], [14.2, -3.0, 4]];
  const at = (P, u) => { const L = []; let n = 0; for (let i = 0; i + 1 < P.length; i++) { const l = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][2] - P[i][2]); L.push(l); n += l; } let d = u * n; for (let i = 0; i < L.length; i++) { if (d <= L[i] || i === L.length - 1) { const t = d / L[i]; return P[i].map((v, k) => v + (P[i + 1][k] - v) * t); } d -= L[i]; } };
  const lens = [6.5, 13.5, 8, 5.2, 9.5, 5.5, 12, 6.5, 8.5, 5.4, 7.6, 4.6, 6.2, 4.0, 5.0, 3.6], len2 = [5, 7.5, 14.5, 6.5, 9, 5.2, 10.5, 6, 7.8, 5, 6.6, 4.4, 5.4, 3.8];
  for (const d of [1, -1]) { lens.forEach((l, i) => { const p = at(up, (i + 0.55) / lens.length); T.push([p[0] * d, p[1], p[2], l * (d > 0 ? 1 : 0.93), 0.95 + l * 0.085, d * (0.10 + 0.14 * (i % 3) / 3), 0.22 + 0.10 * ((i * 7) % 5) / 5, 0]); }); len2.forEach((l, i) => { const p = at(dn, (i + 0.5) / len2.length); T.push([p[0] * d, p[1], p[2], l * (d > 0 ? 0.95 : 1), 0.95 + l * 0.08, d * (0.12 + 0.12 * (i % 2)), 0.16 + 0.10 * ((i * 5) % 4) / 4, 1]); });
    // a second row further in, small and crowded
    for (let i = 0; i < 12; i++) { const p = at(up, (i + 1.6) / 14); T.push([p[0] * d * 0.72, p[1] + 0.6, p[2] - 1.5, 2.6 + (i * 5 % 3) * 0.7, 0.8, -d * 0.1, 0.5, 0]); } }
  return T;
}
if (typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope) onmessage = (e) => { const g = head(e.data); postMessage(g, [g.P.buffer, g.N.buffer, g.A.buffer, g.I.buffer]); };
