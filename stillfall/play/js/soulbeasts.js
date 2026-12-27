// The creatures of the soul stage, from Callum's drawings. Sculpted in the same clay as the animals (creatures.js, sculpt.js). They face -z.
// Each one is in parts, so a part can move on its own: soul.js puts every part where it goes, every frame.
import * as THREE from './three.module.js';
import { E, C, chain, sculpt } from './sculpt.js';
import { join, ball, tube, cyl, hoop, both } from './creatures.js';
const rand = (q) => () => (q = (q * 16807) % 2147483647) / 2147483647;
// colours: [r, g, b, how much of it over the world's own]
const PALE = [0.74, 0.73, 0.72, 0.5], BONE = [0.86, 0.83, 0.78, 0.75], DK = [0.02, 0.02, 0.03, 0.97], GHOST = [0.80, 0.88, 1.0, 0.92], COLD = [0.72, 0.9, 1.0, 0.95], WARM = [1.0, 0.72, 0.42, 0.96];
const SKIN = [0.78, 0.70, 0.66, 0.82], LIP = [0.62, 0.42, 0.44, 0.85], STONE = [0.42, 0.44, 0.50, 0.75], ROCK = [0.18, 0.2, 0.26, 0.9], CLOTH = [0.10, 0.10, 0.13, 0.9];
const MAKE = {
  // a hand that grew up out of the lake. Two of its fingers are necks, with a screaming head on each. See neck
  hand() {
    const S = PALE, p = [C([0, -4, 0.5], [0, 5.2, 0], 2.1, 2.4, { k: 1.2, c: S }), E(0, 7.6, 0, 3.4, 3.1, 1.7, { k: 1.5, c: S }),
      ...chain([[-2.7, 6.0, -0.3], [-4.0, 7.9, -1.4], [-3.2, 9.5, -2.5], [-1.9, 9.8, -2.7]], [1.05, 0.9, 0.75, 0.62], { k: 0.5, c: S }),
      ...chain([[0.9, 10.0, 0], [1.1, 11.7, -1.0], [1.0, 11.0, -2.5], [0.8, 9.6, -2.6]], [0.95, 0.85, 0.75, 0.6], { k: 0.45, c: S }),
      ...chain([[2.5, 9.5, 0.2], [2.9, 10.8, -0.8], [2.8, 10.1, -2.0], [2.5, 8.9, -2.1]], [0.82, 0.72, 0.62, 0.5], { k: 0.45, c: S }),
      E(-2.05, 10.0, 0, 1.25, 1.1, 1.15, { k: 0.7, c: S }), E(-0.45, 10.3, 0, 1.25, 1.1, 1.15, { k: 0.7, c: S })];
    // creases across the palm and the wrist, and a few knuckle lines
    const q = [[tube([[-2.6, 6.4, -1.55], [-0.6, 7.3, -1.68], [1.6, 7.0, -1.6], [2.8, 6.2, -1.3]], 0.07, 14, 4), 0, 0, 0, 0, 0, 0, DK], [tube([[-1.8, 4.6, -1.62], [0.2, 5.4, -1.78], [2.2, 5.0, -1.55]], 0.06, 12, 4), 0, 0, 0, 0, 0, 0, DK], [tube([[-2.2, 1.6, -1.9], [0, 1.9, -2.3], [2.2, 1.6, -1.9]], 0.06, 12, 4), 0, 0, 0, 0, 0, 0, DK]];
    return [p, 0.24, q];
  },
  // a finger that is a neck. The head on it is long like a fingertip, with two holes for eyes and a mouth stuck open
  neck() {
    const S = PALE, p = [...chain([[0, -0.6, 0], [0, 3.6, 0.25], [0, 7.4, 0.1], [0, 10.4, -0.3]], [1.02, 0.9, 0.82, 0.86], { k: 0.5, c: S }), E(0, 12.0, -0.3, 1.5, 2.15, 1.38, { k: 0.9, c: S }), E(0, 3.8, -0.1, 1.08, 0.42, 1.06, { k: 0.3, c: BONE }), E(0, 7.5, -0.1, 1.0, 0.4, 0.98, { k: 0.3, c: BONE })];
    const q = [...both((d) => [[ball(0.34, 0.5, 0.24, d * 0.56, 12.75, -1.5, 12, 9), 1.1, 0, 0, 0, 0, 0, COLD]]), [ball(0.52, 0.78, 0.3, 0, 11.35, -1.42, 14, 10), 0.35, 0, 0, 0, 0, 0, DK], [ball(0.3, 0.5, 0.2, 0, 11.35, -1.38, 10, 8), 0.9, 0, 0, 0, 0, 0, COLD]];
    return [p, 0.2, q];
  },
  // a huge eye, shut. When something hits it, it rolls
  eye() {
    const L = BONE, p = [E(0, 0, 0, 7, 7.6, 7, { k: 1, c: L }), E(0.5, 1.1, -0.3, 6.3, 6.7, 6.5, { k: 2.2, c: L }), E(0, -1.2, -5.2, 5.4, 2.6, 2.2, { k: 2.4, c: L })];
    const sk = (x, y) => -Math.sqrt(Math.max(0.1, 7.55 * 7.55 - x * x - y * y)), cr = []; for (let i = 0; i <= 14; i++) { const u = i / 14 * 2 - 1, x = u * 5.4, y = -0.5 - 1.5 * (1 - u * u) + 0.7 * u; cr.push([x, y, sk(x, y)]); }
    const q = [[tube(cr, 0.24, 30, 6), 0.2, 0, 0, 0, 0, 0, DK]]; for (let i = 1; i < 14; i += 2) { const [x, y, z] = cr[i], u = i / 14 * 2 - 1, l = 0.9 + 0.5 * (1 - Math.abs(u)); q.push([new THREE.ConeGeometry(0.13, l, 5).translate(0, -l / 2, 0).rotateZ(-u * 0.6).rotateX(0.5).translate(x, y, z - 0.05), 0, 0, 0, 0, 0, 0, DK]); }
    for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28 + 0.4, b = rand(i + 5)(); q.push([tube([[Math.cos(a) * 3.2, Math.sin(a) * 3.2 - 1, -6.8], [Math.cos(a + 0.2) * 4.6, Math.sin(a + 0.2) * 4.6 - 1, -5.6 + b], [Math.cos(a + 0.1) * 6.0, Math.sin(a + 0.1) * 6.0 - 1, -3.2]], 0.045, 10, 3), 0, 0, 0, 0, 0, 0, [0.62, 0.28, 0.30, 0.6]]); }
    return [p, 0.3, q];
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
      ...[1, -1].map((d) => E(d * 1.62, 8.75, 0.1, 0.85, 0.62, 0.85, { k: 0.8, ...L })),
      // the hood: a shell round the head, its front edge drawn forward, and the cloth falling from it down the back and over the shoulders
      E(0, 11.2, -0.05, 1.26, 1.62, 1.45, { k: 0.7, c: W, e: 0.302 }), E(0, 10.1, -1.15, 1.18, 0.5, 0.5, { k: 0.5, c: W, e: 0.302 }), E(0, 12.25, -0.75, 1.0, 0.55, 0.75, { k: 0.6, c: W, e: 0.302 }),
      C([0, 11.9, 0.7], [0, 6.2, 1.35], 1.05, 1.7, { k: 1.2, c: W, e: 0.302 }), ...[1, -1].map((d) => C([d * 0.9, 10.6, 0.2], [d * 1.75, 8.6, 0.25], 0.55, 0.8, { k: 0.9, c: W, e: 0.302 }))];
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
    return [p, 0.1, []];
  },
  // a bare arm reaching up out of the lake at the end, drowned pale: shoulder, a long upper arm, the knot of the elbow, a forearm that thins to the wrist,
  // and a hand with its fingers half closed, as if it meant to catch something. Hanging down from the shoulder like farm, turned over it reaches up
  arm() {
    const K = [0.60, 0.63, 0.70, 0.9], o = { c: K, e: 0.302 }, p = [E(0, -0.1, 0.05, 1.0, 1.15, 0.95, { k: 0.6, ...o }), C([0, -0.4, 0.05], [0, -4.25, 0.15], 0.78, 0.5, { k: 0.6, ...o }), E(0, -2.1, -0.28, 0.58, 1.3, 0.52, { k: 0.6, ...o }),
      E(0, -4.35, 0.32, 0.46, 0.42, 0.42, { k: 0.4, ...o }), C([0, -4.4, 0.1], [0, -7.55, -0.02], 0.6, 0.33, { k: 0.5, ...o }), E(0.08, -5.15, -0.04, 0.6, 1.05, 0.52, { k: 0.5, ...o }), E(0, -7.7, 0, 0.36, 0.2, 0.27, { k: 0.2, ...o }),
      E(0, -8.45, -0.05, 0.5, 0.72, 0.21, { k: 0.3, ...o }), ...chain([[0.44, -8.15, -0.12], [0.78, -8.75, -0.48], [0.8, -9.35, -0.82]], [0.15, 0.13, 0.11], { k: 0.1, ...o })];
    for (let i = 0; i < 4; i++) { const x = -0.36 + i * 0.24, l = [1.15, 1.45, 1.4, 1.05][i]; p.push(...chain([[x, -9.05, -0.04], [x * 1.08, -9.05 - l * 0.5, -0.36], [x * 1.1, -9.05 - l * 0.78, -0.95], [x * 1.1, -9.05 - l * 0.86, -1.35]], [0.12, 0.11, 0.095, 0.08], { k: 0.07, ...o })); }
    return [p, 0.1, []];
  },
  // the ferryman's boat: long and low, a dark hull with its prow curled up like a fern, and a lantern hung off the curl. It faces -z
  boat() {
    const W = STONE, p = [E(0, 0, 0, 2.5, 1.25, 10, { k: 1.2, c: W }), E(0, 0.55, 0, 2.7, 0.45, 9.6, { k: 0.6, c: W }), ...chain([[0, 0.6, -9.2], [0, 2.6, -11.2], [0, 5.2, -11.6], [0, 6.4, -10.2], [0, 5.6, -9.2]], [0.62, 0.5, 0.42, 0.34, 0.26], { k: 0.4, c: W }),
      ...chain([[0, 0.5, 9.0], [0, 1.6, 10.6], [0, 2.4, 11.0]], [0.55, 0.42, 0.3], { k: 0.4, c: W }), ...chain([[0, 6.0, -11.2], [0, 5.2, -12.4], [0, 3.9, -12.6]], [0.09, 0.08, 0.07], { k: 0.05, c: DK })];
    const q = [[ball(2.1, 0.3, 8.6, 0, 0.95, 0, 20, 8), 0, 0, 0, 0, 0, 0, DK], [cyl(0.12, 0.12, 4.4, 0, 0, 0, 6).rotateZ(Math.PI / 2).translate(0, 1.0, -2.4), 0, 0, 0, 0, 0, 0, CLOTH], [cyl(0.12, 0.12, 4.4, 0, 0, 0, 6).rotateZ(Math.PI / 2).translate(0, 1.0, 3.2), 0, 0, 0, 0, 0, 0, CLOTH],
      [ball(0.62, 0.8, 0.62, 0, 3.2, -12.6, 12, 9), 1.4, 0, 0, 0, 0, 0, COLD], [ball(0.75, 0.16, 0.75, 0, 4.05, -12.6, 10, 5), 0, 0, 0, 0, 0, 0, DK]];
    return [p, 0.3, q];
  },
  // the ferryman: tall, in a long black robe and a deep hood with nothing in it but two cold points. He stands at the stern with his hands
  // together in front of him, where the oar is (oar)
  ferryman() {
    const R = [0.12, 0.125, 0.15, 0.85], p = [C([0, 0, 0], [0, 7.0, -0.1], 2.1, 1.0, { k: 1.0, c: R }), E(0, 7.4, 0, 1.75, 0.95, 1.15, { k: 0.8, c: R }), E(0, 9.0, -0.15, 1.15, 1.45, 1.25, { k: 0.6, c: R }), E(0, 10.1, 0.35, 0.5, 0.6, 0.55, { k: 0.4, c: R }),
      ...both((d) => chain([[d * 1.6, 7.3, 0], [d * 1.75, 5.6, -0.9], [d * 0.55, 5.4, -2.1]], [0.62, 0.55, 0.5], { k: 0.4, c: R })), E(0, 0.2, 0.1, 2.3, 0.5, 2.0, { k: 0.8, c: R })];
    const q = [[ball(0.78, 1.0, 0.5, 0, 8.85, -1.15, 14, 10), 0, 0, 0, 0, 0, 0, [0.045, 0.045, 0.055, 0.97]], // the dark in his hood: just light enough that the shader does not take it for horn and ring it with ridges ...both((d) => [[ball(0.13, 0.11, 0.08, d * 0.32, 9.0, -1.5, 6, 5), 1.6, 0, 0, 0, 0, 0, COLD]]),
      ...both((d) => [[ball(0.32, 0.36, 0.3, d * 0.3, 5.4, -2.35, 8, 6), 0, 0, 0, 0, 0, 0, BONE]]),
      [cyl(0.03, 0.03, 0.5, 0, 0, 0, 4).translate(0, 5.0, -2.45), 0, 0, 0, 0, 0, 0, DK], [ball(0.34, 0.42, 0.34, 0, 4.45, -2.45, 10, 8), 1.6, 0, 0, 0, 0, 0, WARM], [ball(0.4, 0.1, 0.4, 0, 4.9, -2.45, 10, 4), 0, 0, 0, 0, 0, 0, DK], [ball(0.36, 0.08, 0.36, 0, 4.0, -2.45, 10, 4), 0, 0, 0, 0, 0, 0, DK]]; // and the small warm lamp hung from his joined hands on a short cord
    return [p, 0.2, q];
  },
  // his oar: a long pole held at the top, going down behind the boat into the water, with a flat blade. Turns about his hands
  oar() {
    const W = ROCK, p = [...chain([[0, 1.4, -0.6], [0, -2.6, 3.6], [0, -6.4, 7.8]], [0.17, 0.16, 0.15], { k: 0.1, c: W }), E(0, -7.2, 8.7, 0.16, 1.5, 0.75, { k: 0.2, c: W })];
    return [p, 0.08, []];
  },
  // a head with nothing under it. It stares at whatever is closest
  head() {
    const F = SKIN, p = [E(0, 0.6, 0, 7.4, 8.6, 7.6, { k: 2, c: F }), E(0, -5, -1.6, 5.8, 3.6, 5.6, { k: 2.2, c: F }), ...both((d) => [E(d * 4.6, -2.2, -3.6, 2.8, 2.6, 2.8, { k: 1.5, c: F }), E(d * 7.6, 0, 0.2, 1.1, 2.4, 1.7, { k: 0.8, c: F })]), E(0, 3.5, -6.0, 5.8, 1.3, 2.0, { k: 1.2, c: F }),
      C([0, 1.8, -7.0], [0, -1.3, -8.3], 0.9, 1.35, { k: 0.8, c: F }), E(0, -1.9, -8.0, 1.6, 1.0, 1.15, { k: 0.6, c: F }), E(0, -4.4, -6.9, 2.9, 0.8, 1.3, { k: 0.5, c: LIP }), E(0, -5.6, -6.6, 2.6, 0.8, 1.2, { k: 0.5, c: LIP }), E(0, -7.8, -4.2, 2.1, 1.4, 1.6, { k: 1.2, c: F })];
    const q = [...both((d) => [[ball(1.75, 1.75, 1.0, d * 2.9, 1.2, -6.5, 20, 14), -1.4], [hoop(1.2, 0.11, d * 2.9, 1.2, -7.42), -1], [hoop(0.78, 0.09, d * 2.9, 1.2, -7.48), -1], [ball(0.5, 0.5, 0.3, d * 2.9, 1.2, -7.5, 12, 9), -1], [ball(0.17, 0.17, 0.1, d * 2.9 - 0.4, 1.65, -7.6, 6, 5), -1.8], [ball(0.24, 0.3, 0.2, d * 0.75, -2.3, -8.75, 8, 6), 0, 0, 0, 0, 0, 0, DK]]), [ball(2.7, 0.14, 0.4, 0, -5.0, -7.55, 16, 6), 0, 0, 0, 0, 0, 0, DK]];
    // short hair across the top, like the drawing
    const R = rand(19); for (let i = 0; i < 260; i++) { const v = 1 - 2 * (i + 0.5) / 260, a = i * 2.39996, s = Math.sqrt(1 - v * v), x = Math.cos(a) * s, z = Math.sin(a) * s; if (v < 0.42 || z < -0.62 && v < 0.75) continue; const r = 0.22 + R() * 0.12, P = [x * 7.45, 0.6 + v * 8.65, z * 7.65]; q.push([new THREE.ConeGeometry(r, 0.7 + R() * 0.5, 4).translate(0, 0.3, 0).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(x, v, z))).translate(...P), 0, 0, 0, 0, 0, 0, [0.07, 0.06, 0.06, 0.9]]); }
    return [p, 0.28, q];
  },
};
export const SOULKINDS = Object.keys(MAKE);
export function soulBeast(k) { const [p, h, q] = MAKE[k](); return join(q, p ? sculpt(p, h, null) : null); }
