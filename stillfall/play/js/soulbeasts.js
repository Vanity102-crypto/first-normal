// The creatures of the soul stage, from Callum's drawings. Sculpted in the same clay as the animals (creatures.js, sculpt.js). They face -z.
// Each one is in parts, so a part can move on its own: soul.js puts every part where it goes, every frame.
import * as THREE from './three.module.js';
import { E, C, chain, sculpt } from './sculpt.js';
import { join, cyl, hoop } from './creatures.js';
import { ball, tube, both, ss, loft, turn, vane, field, onto, plant, vein, limb, mixc, TAU } from './clay.js';
const rand = (q) => () => (q = (q * 16807) % 2147483647) / 2147483647;
// colours: [r, g, b, how much of it over the world's own]
const PALE = [0.74, 0.73, 0.72, 0.5], BONE = [0.86, 0.83, 0.78, 0.75], DK = [0.02, 0.02, 0.03, 0.97], GHOST = [0.80, 0.88, 1.0, 0.92], COLD = [0.72, 0.9, 1.0, 0.95], WARM = [1.0, 0.72, 0.42, 0.96];
const SKIN = [0.78, 0.70, 0.66, 0.82], LIP = [0.62, 0.42, 0.44, 0.85], STONE = [0.42, 0.44, 0.50, 0.75], ROCK = [0.18, 0.2, 0.26, 0.9], CLOTH = [0.10, 0.10, 0.13, 0.9];
const MAKE = {
  // a hand that grew up out of the lake. Two of its fingers are necks, with a screaming head on each. See neck
  hand() {
    const S = PALE, S2 = [0.62, 0.58, 0.58, 0.6], o = { k: 0.35, c: S }, p = [...limb([[0, -4, 0.5], [0, 1.5, 0.35], [0, 4.6, 0.2]], [2.2, 1.95, 1.9], 8, { k: 0.6, c: S }), E(0, 7.4, 0.15, 3.0, 3.3, 1.35, { k: 1.2, c: S }), E(-1.9, 6.4, -0.55, 1.35, 1.9, 1.1, { k: 0.9, c: S }), E(1.8, 6.2, -0.4, 1.1, 2.0, 0.95, { k: 0.9, c: S }), E(0.2, 9.5, -0.35, 2.7, 0.75, 1.0, { k: 0.8, c: S }),
      ...limb([[-2.2, 5.9, -0.2], [-3.7, 7.2, -0.9], [-4.1, 8.8, -1.7], [-3.4, 10.1, -2.3]], [1.15, 0.92, 0.82, 0.62], 14, o), // the thumb
      ...limb([[1.05, 9.3, 0.2], [1.2, 11.6, -0.3], [1.2, 12.4, -1.6], [1.0, 11.4, -2.8]], [0.98, 0.86, 0.80, 0.62], 16, o), ...limb([[2.45, 8.9, 0.25], [2.95, 10.7, -0.2], [3.0, 11.3, -1.3], [2.75, 10.5, -2.3]], [0.84, 0.74, 0.68, 0.52], 16, o),
      E(-2.05, 10.0, 0, 1.25, 1.15, 1.15, { k: 0.7, c: S }), E(-0.45, 10.3, 0, 1.25, 1.15, 1.15, { k: 0.7, c: S }), ...[-2.05, -0.5, 1.05, 2.45].map((x) => C([x * 0.5, 5.2, 1.35], [x, 9.5, 1.05], 0.28, 0.4, { k: 0.5, c: S }))]; // the cords in the back of it
    const q = [], ln = (P, r) => q.push([vein(p, P.map(([x, y]) => [x, y, -8]), [0, 6.5, 40], r, 22, 0.35, -r * 0.35), 0, 0, 0, 0, 0, 0, S2]); ln([[-2.7, 7.9], [-1.0, 8.3], [0.9, 8.1], [2.6, 7.3]], 0.10); ln([[-2.5, 7.2], [-0.8, 7.2], [0.9, 6.3], [1.8, 5.0]], 0.10); ln([[-1.2, 7.6], [-0.75, 6.4], [-0.95, 5.2], [-1.3, 4.3]], 0.10); ln([[-1.6, 3.9], [0, 3.7], [1.6, 3.9]], 0.08); ln([[-1.6, 3.5], [0, 3.3], [1.6, 3.5]], 0.07);
    return [p, 0.2, q];
  },
  // a finger that is a neck. The head on it is long like a fingertip, with two holes for eyes and a mouth stuck open
  neck() {
    const S = PALE, p = [...chain([[0, -0.6, 0], [0, 3.6, 0.25], [0, 7.4, 0.1], [0, 10.4, -0.3]], [1.02, 0.9, 0.82, 0.86], { k: 0.5, c: S }), E(0, 12.0, -0.3, 1.5, 2.15, 1.38, { k: 0.9, c: S }), E(0, 3.7, 0.22, 1.06, 0.75, 1.05, { k: 0.6, c: S }), E(0, 7.4, 0.12, 0.98, 0.7, 0.97, { k: 0.6, c: S })];
    const q = [...both((d) => [[ball(0.34, 0.5, 0.24, d * 0.56, 12.75, -1.5, 12, 9), 1.1, 0, 0, 0, 0, 0, COLD]]), [ball(0.52, 0.78, 0.3, 0, 11.35, -1.42, 14, 10), 0.35, 0, 0, 0, 0, 0, DK], [ball(0.3, 0.5, 0.2, 0, 11.35, -1.38, 10, 8), 0.9, 0, 0, 0, 0, 0, COLD]];
    return [p, 0.2, q];
  },
  // a huge eye, shut. When something hits it, it rolls
  eye() {
    const L = BONE, hy = Math.hypot, seam = (x) => -0.4 - 2.3 * (1 - Math.min(1, (x / 6.2) ** 2)), front = (z) => ss(1.5, -3.5, z);
    // the ball itself, and over the front of it a heavy upper lid that comes down past the middle and closes on the lower one
    const lid = { k: 0.22, c: [0.80, 0.70, 0.66, 0.78], box: [-8, -4, -8.4, 8, 8.2, 3], d: (x, y, z) => Math.max(hy(x, y, z) - 7.05 - 0.75 * front(z), (seam(x) - y) * 0.9, (z - 1.5) * 0.8) }, low = { k: 0.22, c: [0.76, 0.66, 0.63, 0.78], box: [-8, -8, -8.2, 8, 1, 3], d: (x, y, z) => Math.max(hy(x, y, z) - 7.0 - 0.42 * front(z), (y - seam(x) + 0.32) * 0.9, (z - 1.5) * 0.8) };
    const p = [E(0, 0, 0, 7.05, 7.3, 7.05, { k: 1, c: L }), lid, low, ...limb([-1, -0.6, 0, 0.6, 1].map((u) => { const x = u * 5.4, y = 3.0 - 2.2 * u * u, r = 7.55; return [x, y, -Math.sqrt(Math.max(0.5, r * r - x * x - y * y))]; }), [0.15, 0.42, 0.5, 0.42, 0.15], 18, { k: 0.5, c: [0.80, 0.70, 0.66, 0.78] })], f = field(p), q = [];
    const S = (u) => { const x = u * 5.9, y = seam(x) - 0.14; return onto(f, [x * 1.6, y * 1.6, -14 + Math.abs(u) * 4], [-x * 0.6, -y * 0.6, 14 - Math.abs(u) * 4]).p; };
    q.push([tube(Array.from({ length: 15 }, (_, i) => S(i / 7 - 1)), 0.17, 40, 6), 0, 0, 0, 0, 0, 0, DK]);
    for (let i = 0; i < 27; i++) { const u = (i / 26 * 2 - 1) * 0.93, a = S(u), l = 1.5 + 0.9 * (1 - u * u) + (i % 3) * 0.18, n = a.map((v) => v / 7.6); q.push([tube([a.map((v, j) => v - n[j] * 0.15), [a[0] + n[0] * l * 0.6 + u * 0.35, a[1] - l * 0.42, a[2] + n[2] * l * 0.62], [a[0] + n[0] * l * 0.95 + u * 0.8, a[1] - l * 0.34, a[2] + n[2] * l * 1.05]], (v) => 0.13 * (1 - v) + 0.02, 8, 5), 0, 0, 0, 0, 0, 0, DK]); }
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + 0.3, w = rand(i + 5)() - 0.5, up = Math.sin(a) > 0; q.push([vein(p, [0.62, 0.74, 0.86, 0.97].map((r, j) => [Math.cos(a + w * j * 0.12) * r * 7, Math.sin(a + w * j * 0.12) * r * 7 + (up ? 0.6 : -0.9), -11 + r * 6]), [0, 0, 0], 0.055, 14, 0.2), 0, 0, 0, 0, 0, 0, [0.58, 0.32, 0.34, 0.7]]); }
    return [p, 0.27, q];
  },
  // the ghost on a wheel: two soft lumps, two dark eyes, and a mouth that opens wide (ghostMouth). The wheel is a part of its own
  ghost() {
    const G = GHOST, p = [E(0, 7.4, 0, 3.2, 3.0, 2.9, { k: 1.6, c: G, e: 0.04 }), E(0, 12.6, 0, 3.5, 3.4, 3.2, { k: 1.7, c: G, e: 0.04 }), C([0, 3.6, 0], [0, 5.8, 0], 0.55, 1.3, { k: 0.8, c: G }), E(0, 9.9, 0, 2.6, 1.2, 2.5, { k: 1.4, c: G, e: 0.04 })];
    const q = [...both((d) => [[ball(0.62, 0.98, 0.3, d * 1.35, 13.3, -2.98, 14, 10), 0, 0, 0, 0, 0, 0, DK], [ball(0.17, 0.2, 0.1, d * 1.2, 13.75, -3.22, 6, 5), -1.8]]), [cyl(0.5, 0.5, 1.7, 0, -0.85, 0, 10).rotateZ(Math.PI / 2).translate(0, 2.55, 0), 0, 0, 0, 0, 0, 0, STONE]];
    return [p, 0.2, q];
  },
  ghostMouth() { return [null, 0, [[ball(1.0, 1.0, 0.36, 0, 0, 0, 18, 12), 0.25, 0, 0, 0, 0, 0, DK], [ball(0.62, 0.62, 0.3, 0, 0, 0.12, 14, 10), 1.6, 0, 0, 0, 0, 0, COLD], [hoop(1.0, 0.13, 0, 0, -0.08), 0, 0, 0, 0, 0, 0, [0.6, 0.66, 0.78, 0.85]]]]; },
  wheel() { const q = [[hoop(2.55, 0.42, 0, 0, 0, 0, Math.PI / 2), 0, 0, 0, 0, 0, 0, STONE], [hoop(1.9, 0.12, 0, 0, 0, 0, Math.PI / 2), 0, 0, 0, 0, 0, 0, STONE], [ball(0.6, 0.6, 0.6, 0, 0, 0, 12, 9), 0.2, 0, 0, 0, 0, 0, STONE]]; for (let i = 0; i < 6; i++) q.push([cyl(0.13, 0.13, 2.3, 0, 0, 0, 6).rotateX(i / 6 * Math.PI * 2), 0, 0, 0, 0, 0, 0, STONE]); return [null, 0, q]; },
  // one of the drowned, rising out of the lake. Tall and narrow, in a long robe that runs on down into the water, the head bowed under a hood
  // that falls to the shoulders. Where the face should be is a dark hollow with two small cold lights far back in it.
  // Its arms are parts of their own (farm), so they can lift. Shoulders at x 1.8, y 8.9. The robe sways below the waist
  figure() {
    const R = [0.31, 0.34, 0.41, 0.94], W = [0.40, 0.43, 0.50, 0.94], L = { c: R, e: 0.302 }, sw = { m: [6, 0, 4, 0, 0.03] }, p = [C([0, -8, 0.15], [0, 4.4, 0], 3.3, 1.45, { k: 1.4, ...L, ...sw }), E(0, 6.6, 0.15, 1.7, 2.5, 1.15, { k: 1.3, ...L }), E(0, 8.2, -0.15, 1.55, 1.0, 1.0, { k: 0.9, c: W, e: 0.302 }),
      ...[1, -1].flatMap((d) => [C([d * 0.4, 9.4, 0.1], [d * 1.7, 8.75, 0.1], 0.8, 0.72, { k: 1.0, ...L }), C([d * 1.75, 8.7, 0.1], [d * 1.8, 7.6, 0.12], 0.72, 0.6, { k: 0.8, ...L })]),
      // the hood: a shell round the head, its front edge drawn forward, and the cloth falling from it down the back and over the shoulders
      E(0, 11.2, -0.05, 1.26, 1.62, 1.45, { k: 0.7, c: W, e: 0.302 }), E(0, 10.1, -1.15, 1.18, 0.5, 0.5, { k: 0.5, c: W, e: 0.302 }), E(0, 12.25, -0.75, 1.0, 0.55, 0.75, { k: 0.6, c: W, e: 0.302 }),
      ...limb([[0, 11.5, 0.55], [0, 9.2, 0.95], [0, 5.4, 0.55], [0, 2.0, 0.2]], [1.0, 1.3, 1.35, 1.5], 10, { k: 1.0, c: W, e: 0.302 }), ...[1, -1].map((d) => C([d * 0.9, 10.6, 0.2], [d * 1.75, 8.6, 0.25], 0.55, 0.8, { k: 0.9, c: W, e: 0.302 }))];
    // the folds of the robe, long and soft, standing out from it all the way round
    for (let i = 0; i < 11; i++) { const a = i / 11 * Math.PI * 2 + 0.2, r = 2.3; p.push(C([Math.cos(a) * (r + 0.8), -7.5, Math.sin(a) * (r + 0.8)], [Math.cos(a) * r * 0.55, 4.0, Math.sin(a) * r * 0.55], 0.55, 0.22, { k: 0.8, ...L, ...sw })); }
    const q = [[ball(0.9, 1.2, 0.75, 0, 10.95, -0.92, 16, 12), 0, 0, 0, 0, 0, 0, DK], ...[1, -1].map((d) => [ball(0.11, 0.07, 0.06, d * 0.3, 11.25, -1.5, 8, 6), 1.3, 0, 0, 0, 0, 0, COLD])];
    return [p, 0.18, q];
  },
  // its arm, hanging straight down from the shoulder: a narrow sleeve to the wrist, then a long thin hand. Turned about x it lifts
  farm() {
    const R = [0.31, 0.34, 0.41, 0.94], K = [0.62, 0.64, 0.70, 0.9], o = { c: K, e: 0.302 }, p = [C([0, 0.25, 0], [0, -3.4, 0.15], 0.62, 0.7, { k: 0.6, c: R, e: 0.302 }), C([0, -3.4, 0.15], [0, -6.3, 0.0], 0.7, 0.92, { k: 0.5, c: R, e: 0.302 }), C([0, -5.6, 0], [0, -6.9, -0.05], 0.36, 0.32, { k: 0.3, ...o }),
      E(0, -7.55, -0.05, 0.46, 0.66, 0.2, { k: 0.3, ...o }), ...chain([[0.45, -7.3, -0.12], [0.74, -7.9, -0.42], [0.82, -8.45, -0.62]], [0.15, 0.13, 0.11], { k: 0.1, ...o })];
    for (let i = 0; i < 4; i++) { const x = -0.36 + i * 0.24, l = [1.2, 1.5, 1.45, 1.1][i]; p.push(...chain([[x, -8.1, -0.05], [x * 1.1, -8.1 - l * 0.55, -0.22], [x * 1.15, -8.1 - l, -0.55]], [0.11, 0.1, 0.085], { k: 0.08, ...o })); }
    return [p, 0.075, []];
  },
  // a bare arm reaching up out of the lake at the end, drowned pale: shoulder, a long upper arm, the knot of the elbow, a forearm that thins to the wrist,
  // and a hand with its fingers half closed, as if it meant to catch something. Hanging down from the shoulder like farm, turned over it reaches up
  arm() {
    const K = [0.60, 0.63, 0.70, 0.9], o = { c: K, e: 0.302 }, p = [E(0, -0.1, 0.05, 1.0, 1.15, 0.95, { k: 0.6, ...o }), C([0, -0.4, 0.05], [0, -4.25, 0.15], 0.78, 0.5, { k: 0.6, ...o }), E(0, -2.1, -0.28, 0.58, 1.3, 0.52, { k: 0.6, ...o }),
      E(0, -4.35, 0.32, 0.46, 0.42, 0.42, { k: 0.4, ...o }), C([0, -4.4, 0.1], [0, -7.55, -0.02], 0.6, 0.33, { k: 0.5, ...o }), E(0.08, -5.15, -0.04, 0.6, 1.05, 0.52, { k: 0.5, ...o }), E(0, -7.7, 0, 0.36, 0.2, 0.27, { k: 0.2, ...o }),
      E(0, -8.45, -0.05, 0.5, 0.72, 0.21, { k: 0.3, ...o }), ...chain([[0.44, -8.15, -0.12], [0.78, -8.75, -0.48], [0.8, -9.35, -0.82]], [0.15, 0.13, 0.11], { k: 0.1, ...o })];
    for (let i = 0; i < 4; i++) { const x = -0.36 + i * 0.24, l = [1.15, 1.45, 1.4, 1.05][i]; p.push(...chain([[x, -9.05, -0.04], [x * 1.08, -9.05 - l * 0.5, -0.36], [x * 1.1, -9.05 - l * 0.78, -0.95], [x * 1.1, -9.05 - l * 0.86, -1.35]], [0.12, 0.11, 0.095, 0.08], { k: 0.07, ...o })); }
    return [p, 0.072, []];
  },
  // the ferryman's boat: long and low, a dark hull with its prow curled up like a fern, and a lantern hung off the curl. It faces -z
  boat() {
    const W = [0.34, 0.30, 0.29, 0.86], W2 = [0.25, 0.215, 0.21, 0.9], P2 = [0.42, 0.37, 0.34, 0.86], q = [], L = 10.2, wd = (u) => 2.55 * Math.max(0, 1 - Math.abs(u) ** 2.7) ** 0.75 + 0.05, gun = (u) => 0.95 + 1.55 * Math.abs(u) ** 3.2, dep = (u) => 1.85 * (1 - 0.35 * Math.abs(u) ** 2);
    // one hollow hull: down the outside, over the edge and back up the inside
    const hull = loft(44, 32, (t, a) => { const u = t * 2 - 1, inn = a >= Math.PI, f = inn ? TAU - a : a, s = Math.sin(f), c = Math.cos(f), w = Math.max(0.03, wd(u) - (inn ? 0.24 : 0)), d = dep(u) - (inn ? 0.28 : 0); return [Math.sign(c) * Math.abs(c) ** 0.72 * w, gun(u) - s ** 0.85 * d, u * L]; });
    { const P = hull.attributes.position, N = hull.attributes.normal, i = 22 * 32 + 2; if (P.getX(i) * N.getX(i) < 0) turn(hull); } q.push([hull, 0, 0, 0, 0, 0, 0, W]);
    for (const d of [1, -1]) { q.push([tube(Array.from({ length: 21 }, (_, i) => { const u = i / 10 - 1; return [d * (wd(u) - 0.10), gun(u) + 0.03, u * L]; }), 0.15, 60, 7), 0, 0, 0, 0, 0, 0, W2]); for (const h of [0.35, 0.7]) q.push([tube(Array.from({ length: 19 }, (_, i) => { const u = (i / 9 - 1) * 0.96, s = h * 1.35, c = Math.cos(s); return [d * c ** 0.72 * wd(u) * 1.005, gun(u) - Math.sin(s) ** 0.85 * dep(u), u * L]; }), 0.045, 50, 5), 0, 0, 0, 0, 0, 0, W2]); }
    const bd = (w, h, l, x, y, z, c) => q.push([new THREE.BoxGeometry(w, h, l).translate(x, y, z), 0, 0, 0, 0, 0, 0, c]);
    for (let i = -2; i <= 2; i++) bd(0.52, 0.08, 12.4 - Math.abs(i) * 1.6, i * 0.56, -0.42, 0, i % 2 ? W : P2); // the boards you would stand on
    for (const z of [-5.4, -2.4, 0.6, 3.2]) bd(wd(z / L) * 2 - 0.3, 0.12, 0.62, 0, 0.55, z, P2); for (let i = 0; i < 5; i++) { const z = 5.1 + i * 0.66; bd(wd(z / L) * 2 - 0.34, 0.12, 0.58, 0, 0.9, z, i % 2 ? W : P2); } // the seats, and the deck he stands on
    const p = [...limb([[0, 1.75, -8.9], [0, 2.9, -10.3], [0, 4.8, -10.9], [0, 6.5, -11.7], [0, 7.0, -13.2], [0, 6.1, -14.1], [0, 5.2, -13.5], [0, 5.5, -12.8]], [0.55, 0.5, 0.42, 0.36, 0.31, 0.26, 0.22, 0.16], 40, { k: 0.2, c: W }), ...limb([[0, 1.75, 8.9], [0, 2.6, 10.1], [0, 3.5, 10.7], [0, 4.0, 10.3]], [0.5, 0.42, 0.32, 0.2], 16, { k: 0.2, c: W })];
    q.push([cyl(0.045, 0.045, 1.15, 0, 4.1, -12.95, 6), 0, 0, 0, 0, 0, 0, DK], [ball(0.52, 0.66, 0.52, 0, 3.25, -12.95, 14, 10), 1.4, 0, 0, 0, 0, 0, COLD], [cyl(0.66, 0.16, 0.34, 0, 3.86, -12.95, 10), 0, 0, 0, 0, 0, 0, DK], [cyl(0.36, 0.5, 0.2, 0, 2.5, -12.95, 10), 0, 0, 0, 0, 0, 0, DK]); for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + 0.78; q.push([cyl(0.04, 0.04, 1.3, Math.cos(a) * 0.53, 2.6, -12.95 + Math.sin(a) * 0.53, 5), 0, 0, 0, 0, 0, 0, DK]); }
    return [p, 0.15, q];
  },
  // the ferryman: tall, in a long black robe and a deep hood with nothing in it but two cold points. He stands at the stern with his hands
  // together in front of him, where the oar is (oar)
  ferryman() {
    const R = [0.12, 0.125, 0.15, 0.85], R2 = [0.17, 0.175, 0.205, 0.85], p = [...limb([[0, 0.55, 0.05], [0, 3.0, 0.05], [0, 5.6, -0.05], [0, 7.4, -0.05]], [1.45, 1.22, 1.05, 1.15], 12, { k: 0.9, c: R }), E(0, 0.32, 0.08, 1.75, 0.36, 1.55, { k: 0.6, c: R }), E(0, 7.35, 0, 1.6, 0.85, 1.05, { k: 0.8, c: R }), E(0, 9.0, 0.05, 1.12, 1.4, 1.12, { k: 0.6, c: R }), E(0, 9.15, -0.5, 1.02, 1.3, 0.85, { k: 0.5, c: R }), ...limb([[0, 9.9, 0.3], [0, 10.35, 0.95], [0, 9.9, 1.6]], [0.75, 0.48, 0.16], 8, { k: 0.4, c: R }),
      // the edge of the hood, drawn well forward of the hollow inside it
      ...limb(Array.from({ length: 15 }, (_, i) => { const a = i / 14 * TAU + Math.PI / 2; return [Math.cos(a) * 0.86, 8.95 + Math.sin(a) * 1.14, -1.12 - 0.20 * Math.sin(a)]; }), Array(15).fill(0.27), 40, { k: 0.3, c: R2 }), ...both((d) => limb([[d * 1.45, 7.45, 0], [d * 1.9, 6.0, -0.5], [d * 1.25, 5.4, -1.6], [d * 0.62, 5.42, -2.15]], [0.62, 0.62, 0.62, 0.56], 14, { k: 0.4, c: R })),
      ...both((d) => limb([[d * 1.3, 5.2, -1.5], [d * 1.2, 4.2, -1.45], [d * 1.05, 3.5, -1.3]], [0.5, 0.42, 0.18], 6, { k: 0.4, c: R }))]; // the sleeves hang from his forearms
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + 0.26; p.push(C([Math.cos(a) * 1.55, 0.25, 0.05 + Math.sin(a) * 1.4], [Math.cos(a) * 0.95, 5.2, Math.sin(a) * 0.85], 0.24, 0.12, { k: 0.4, c: i % 2 ? R : R2 })); }
    const q = [[ball(0.80, 1.06, 0.40, 0, 8.95, -1.02, 16, 12), 0, 0, 0, 0, 0, 0, [0.045, 0.045, 0.055, 0.97]]]; // the dark in his hood: just light enough that the shader does not take it for horn and ring it with ridges
    q.push(...both((d) => [[ball(0.12, 0.09, 0.08, d * 0.31, 9.12, -1.40, 8, 6), 1.8, 0, 0, 0, 0, 0, COLD]]));
    // two thin hands, closed one over the other round the pole
    const hd = [], SK = [0.60, 0.57, 0.52, 0.9]; for (const d of [1, -1]) { const y = 5.42 + d * 0.30; hd.push(...limb([[d * 0.75, 5.42 + d * 0.1, -2.1], [d * 0.42, y, -2.42]], [0.24, 0.20], 4, { k: 0.1, c: SK }), E(d * 0.32, y, -2.52, 0.19, 0.29, 0.20, { k: 0.12, c: SK })); for (let i = 0; i < 4; i++) { const Y = y + 0.24 - i * 0.16; hd.push(...limb([[d * 0.34, Y, -2.64], [d * 0.12, Y - 0.01, -2.80], [-d * 0.14, Y - 0.03, -2.72], [-d * 0.17, Y - 0.05, -2.50]], [0.088, 0.082, 0.072, 0.058], 10, { k: 0.03, c: SK })); } } const H2 = sculpt(hd, 0.042, null);
    q.push([cyl(0.03, 0.03, 0.7, 0, 4.35, -2.5, 5), 0, 0, 0, 0, 0, 0, DK], [ball(0.30, 0.38, 0.30, 0, 3.86, -2.5, 12, 9), 1.6, 0, 0, 0, 0, 0, WARM], [cyl(0.40, 0.10, 0.22, 0, 4.18, -2.5, 9), 0, 0, 0, 0, 0, 0, DK], [cyl(0.22, 0.32, 0.12, 0, 3.42, -2.5, 9), 0, 0, 0, 0, 0, 0, DK]); // and the small warm lamp hung from his joined hands on a short cord
    return [p, 0.15, q, [H2]];
  },
  // his oar: a long pole held at the top, going down behind the boat into the water, with a flat blade. Turns about his hands
  oar() {
    const W = [0.36, 0.31, 0.28, 0.88], at = (t) => [0, 1.4 - 0.68 * t, -0.6 + 0.733 * t], q = [[tube([0, 4, 8, 11.6].map(at), (u) => 0.17 - 0.03 * u, 20, 8), 0, 0, 0, 0, 0, 0, W], [ball(0.24, 0.24, 0.24, ...at(-0.05), 10, 8), 0, 0, 0, 0, 0, 0, W]];
    q.push([vane((u) => { const p = at(10.6 + 4 * u), w = 0.62 * Math.sin(Math.min(1, u * 0.78 + 0.16) * Math.PI) ** 0.5; return [p[0], p[1] - 0.733 * w, p[2] - 0.68 * w]; }, (u) => { const p = at(10.6 + 4 * u), w = 0.62 * Math.sin(Math.min(1, u * 0.78 + 0.16) * Math.PI) ** 0.5; return [p[0], p[1] + 0.733 * w, p[2] + 0.68 * w]; }, () => 0.09, [1, 0, 0], 14, 12), 0, 0, 0, 0, 0, 0, W]);
    return [null, 0, q];
  },
  // a head with nothing under it. It stares at whatever is closest
  head() {
    const F = SKIN, p = [E(0, 0.6, 0, 7.4, 8.6, 7.6, { k: 2, c: F }), E(0, -5, -1.6, 5.8, 3.6, 5.6, { k: 2.2, c: F }), ...both((d) => [E(d * 4.6, -2.2, -3.6, 2.8, 2.6, 2.8, { k: 1.5, c: F }), E(d * 7.6, 0, 0.2, 1.1, 2.4, 1.7, { k: 0.8, c: F })]), E(0, 3.5, -6.0, 5.8, 1.3, 2.0, { k: 1.2, c: F }),
      C([0, 1.8, -7.0], [0, -1.3, -8.3], 0.9, 1.35, { k: 0.8, c: F }), E(0, -1.9, -8.0, 1.6, 1.0, 1.15, { k: 0.6, c: F }), E(0, -4.4, -6.9, 2.9, 0.8, 1.3, { k: 0.5, c: LIP }), E(0, -5.6, -6.6, 2.6, 0.8, 1.2, { k: 0.5, c: LIP }), E(0, -7.8, -4.2, 2.1, 1.4, 1.6, { k: 1.2, c: F })];
    const q = [...both((d) => [[ball(1.75, 1.75, 1.0, d * 2.9, 1.2, -6.5, 20, 14), -1.4], [hoop(1.2, 0.11, d * 2.9, 1.2, -7.42), -1], [hoop(0.78, 0.09, d * 2.9, 1.2, -7.48), -1], [ball(0.5, 0.5, 0.3, d * 2.9, 1.2, -7.5, 12, 9), -1], [ball(0.17, 0.17, 0.1, d * 2.9 - 0.4, 1.65, -7.6, 6, 5), -1.8], [ball(0.24, 0.3, 0.2, d * 0.75, -2.3, -8.75, 8, 6), 0, 0, 0, 0, 0, 0, DK]]), [ball(2.7, 0.14, 0.4, 0, -5.0, -7.55, 16, 6), 0, 0, 0, 0, 0, 0, DK]];
    // short hair across the top, like the drawing
    const R = rand(19), HN = 1500; for (let i = 0; i < HN; i++) { const v = 1 - 2 * (i + 0.5) / HN, a = i * 2.39996, s = Math.sqrt(1 - v * v), x = Math.cos(a) * s, z = Math.sin(a) * s; if (v < 0.42 || z < -0.62 && v < 0.75) continue; const r = 0.13 + R() * 0.07, P = [x * 7.40, 0.6 + v * 8.6, z * 7.6]; q.push([new THREE.ConeGeometry(r, 0.9 + R() * 0.5, 3, 1, true).translate(0, 0.35, 0).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(x + (R() - 0.5) * 0.5, v + 0.1, z + 0.35 + (R() - 0.5) * 0.4).normalize())).translate(...P), 0, 0, 0, 0, 0, 0, [0.07, 0.06, 0.06, 0.9]]); }
    return [p, 0.28, q];
  },
};
export const SOULKINDS = Object.keys(MAKE);
const COAT = { hand: 2, neck: 2, eye: 2, head: 2, ghost: 3, boat: 1, oar: 1, ferryman: 1 };
export function soulBeast(k) { const [p, h, q, more = []] = MAKE[k](); return join(q, p ? [sculpt(p, h, null), ...more] : more, COAT[k]); }
