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
  // a strange cyclops, too big to be near. It holds the world up on needles for arms. Legs are parts of their own
  cyclops() {
    const K = STONE, p = [E(0, 29, 0, 5.6, 3.6, 3.8, { k: 2, c: K }), E(0, 35, 0.3, 6.4, 5.2, 4.4, { k: 2.6, c: K }), E(0, 42.5, 0, 9.6, 5.6, 5.0, { k: 3, c: K }), ...both((d) => [E(d * 9.4, 46.2, 0, 3.6, 3.0, 3.3, { k: 2, c: K })]), C([0, 47, 0], [0, 52, -0.3], 3.0, 2.3, { k: 1.6, c: K }), E(0, 55.6, -0.3, 3.7, 4.6, 3.8, { k: 1.8, c: K }), E(0, 57.6, -2.4, 3.0, 1.4, 1.6, { k: 1.2, c: K }),
      ...both((d) => chain([[d * 10.2, 46.5, 0], [d * 9.8, 55, 0.6], [d * 7.8, 64.5, 0.4], [d * 5.5, 74.5, 0]], [1.9, 1.25, 0.65, 0.1], { k: 0.6, c: K })), E(0, 25.6, 0, 6.6, 4.4, 4.8, { k: 1.5, c: CLOTH }), ...both((d) => [E(d * 3.1, 37, -3.7, 2.6, 2.2, 1.2, { k: 1.4, c: K }), E(d * 3.6, 42.5, -4.4, 3.6, 2.4, 1.3, { k: 1.8, c: K })])];
    const q = [[ball(1.65, 1.65, 1.0, 0, 57.9, -3.75, 18, 12), 1.5, 0, 0, 0, 0, 0, COLD], [ball(0.72, 0.85, 0.45, 0, 57.9, -4.55, 12, 9), 0, 0, 0, 0, 0, 0, DK], [hoop(1.75, 0.16, 0, 57.9, -3.95), 0, 0, 0, 0, 0, 0, DK]];
    return [p, 0.5, q];
  },
  leg() { return [[...chain([[0, 1, 0], [0.4, -13.5, -0.9], [0, -26, 0.3]], [3.2, 2.4, 1.9], { k: 1.2, c: STONE }), E(0, -27.2, -1.4, 2.5, 1.2, 3.6, { k: 1, c: STONE })], 0.48, []]; },
  // the world it carries. Somebody still lives on it: the lights are theirs
  world() {
    const R = rand(77), p = [E(0, 0, 0, 14, 14, 14, { k: 1, c: ROCK })], q = []; for (let i = 0; i < 9; i++) { const v = 1 - 2 * R(), a = R() * 6.283, s = Math.sqrt(1 - v * v), r = 3 + R() * 4; p.push(E(Math.cos(a) * s * 13.2, v * 13.2, Math.sin(a) * s * 13.2, r, r * 0.55, r, { k: 2.2, c: [0.28, 0.3, 0.3, 0.9] })); }
    for (let i = 0; i < 70; i++) { const v = 1 - 2 * (i + 0.5) / 70, a = i * 2.39996, s = Math.sqrt(1 - v * v), r = 14.05, k = 0.12 + R() * 0.16; if (R() < 0.35) continue; q.push([ball(k, k, k, Math.cos(a) * s * r, v * r, Math.sin(a) * s * r, 5, 4), 2.2, 0, 0, 0, 0, 0, WARM]); }
    q.push([hoop(17.5, 0.10, 0, 0, 0, 1.25, 0.3), 0.8, 0, 0, 0, 0, 0, COLD]); return [p, 0.5, q];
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
