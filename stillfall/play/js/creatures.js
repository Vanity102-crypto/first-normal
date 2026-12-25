// The animals, built from round shapes and moved in the shader. They face -z.
import * as THREE from './three.module.js';
const ball = (rx, ry, rz, x = 0, y = 0, z = 0, a = 18, b = 12) => new THREE.SphereGeometry(1, a, b).scale(rx, ry, rz).translate(x, y, z);
const limb = (r0, r1, h, x, y, z, n = 8) => new THREE.CylinderGeometry(r1, r0, h, n, 3).translate(x, y - h / 2, z); // hangs down from y
const tube = (pts, r, n = 14, k = 8) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), n, r, k, false);
// part: [geometry, glow, how it moves (0 still, 1 leg, 2 head, 3 ears and tail), phase, pivot y, pivot z, how much]
function join(parts) {
  const P = [], N = [], E = [], G = [], M = [];
  for (const [g0, e = 0, m = 0, ph = 0, py = 0, pz = 0, am = 0] of parts) { const g = g0.index ? g0.toNonIndexed() : g0, a = g.attributes.position.array, b = g.attributes.normal.array; for (let i = 0; i < a.length; i++) { P.push(a[i]); N.push(b[i]); } for (let i = 0; i < a.length / 3; i++) { E.push(e); M.push(m); G.push(ph, py, pz, am); } }
  const g = new THREE.BufferGeometry(), at = (n, a, k) => g.setAttribute(n, new THREE.Float32BufferAttribute(a, k)); at('position', P, 3); at('normal', N, 3); at('aE', E, 1); at('aM', M, 1); at('aG', G, 4); return g;
}
const eyes = (x, y, z, r) => [[ball(r, r * 1.25, r, x, y, z, 8, 6), 1.6], [ball(r, r * 1.25, r, -x, y, z, 8, 6), 1.6]];
const headEyes = (x, y, z, r, py, pz, am = 0.10) => eyes(x, y, z, r).map(([g, e]) => [g, e, 2, 0, py, pz, am]);
export function creatures() {
  const S = {};
  { // a walking table, four storeys up. You can fly under it
    const p = [[ball(6.0, 3.9, 8.2, 0, 18.6, 0), 0], [ball(4.4, 1.6, 6.4, 0, 21.6, 0.6), 0]]; for (const [x, z, ph] of [[4.2, -5, 0], [-4.2, -5, 3.14], [4.2, 5, 3.14], [-4.2, 5, 0]]) { p.push([limb(0.50, 1.15, 19, x, 18.5, z), 0, 1, ph, 18.5, z, 0.32], [ball(1.0, 0.6, 1.2, x, 0, z - 0.3, 10, 6), 0, 1, ph, 18.5, z, 0.32], [ball(0.85, 0.85, 0.85, x, 9.4, z, 10, 8), 0, 1, ph, 18.5, z, 0.32]); }
    p.push([tube([[0, 19, -6.6], [0, 20.4, -9.6], [0, 23.4, -11.2], [0, 25.6, -11.6]], 0.95), 0, 2, 0, 19, -7, 0.12], [ball(1.5, 1.35, 2.3, 0, 26.0, -12.4), 0, 2, 0, 19, -7, 0.12], ...headEyes(1.25, 26.4, -13.2, 0.34, 19, -7, 0.12), [tube([[0, 19.4, 7.6], [0, 18, 10.4], [0, 14.4, 11.6]], 0.34, 10, 6), 0, 3, 0, 19, 7.6, 0.25]); for (let i = -2; i < 3; i++) p.push([ball(0.55, 0.3, 0.55, 0, 23.1 - Math.abs(i) * 0.18, i * 2.1 + 0.6, 8, 6), 1.2]); S.strider = join(p); }
  { // eats all day
    const p = [[ball(3.3, 3.0, 5.4, 0, 5.6, 0), 0], [ball(2.4, 1.6, 2.6, 0, 7.6, -1.8), 0]]; for (const [x, z, ph] of [[1.9, -3, 0], [-1.9, -3, 3.14], [1.9, 3.2, 3.14], [-1.9, 3.2, 0]]) p.push([limb(0.62, 0.95, 5, x, 4.6, z), 0, 1, ph, 4.6, z, 0.42], [ball(0.85, 0.6, 1.0, x, -0.2, z - 0.15, 10, 6), 0, 1, ph, 4.6, z, 0.42]);
    p.push([tube([[0, 6.4, -4.2], [0, 6.2, -6.4], [0, 4.4, -8.0], [0, 3.0, -8.8]], 1.0), 0, 2, 0, 6.4, -4.2, 0.20], [ball(1.15, 1.1, 1.9, 0, 2.5, -9.3), 0, 2, 0, 6.4, -4.2, 0.20], ...headEyes(1.0, 2.9, -9.6, 0.26, 6.4, -4.2, 0.20), [tube([[0.9, 3.4, -8.6], [2.4, 4.6, -8.4], [2.9, 6.2, -9.0]], 0.24, 10, 6), 0, 2, 0, 6.4, -4.2, 0.20], [tube([[-0.9, 3.4, -8.6], [-2.4, 4.6, -8.4], [-2.9, 6.2, -9.0]], 0.24, 10, 6), 0, 2, 0, 6.4, -4.2, 0.20], [tube([[0, 6.4, 5.0], [0, 5.4, 6.6], [0, 3.4, 7.2]], 0.22, 8, 5), 0, 3, 0, 6.4, 5, 0.5]); S.grazer = join(p); }
  { // mostly round
    const p = [[ball(2.9, 2.7, 2.9, 0, 2.8, 0), 0], [ball(1.7, 1.4, 1.2, 0, 2.2, -2.1), 0]]; for (const d of [1, -1]) p.push([ball(0.42, 1.9, 0.72, d * 1.15, 6.2, 0.2, 10, 8).rotateZ(-d * 0.16), 0, 3, d, 4.8, 0.2, 0.30], [ball(0.9, 0.42, 1.5, d * 1.3, 0.3, -0.7, 10, 6), 0]); p.push(...eyes(1.05, 3.5, -2.45, 0.34), [ball(0.9, 0.9, 0.9, 0, 2.4, 2.9, 10, 8), 0]); S.puff = join(p); }
  { // holds its ground
    const p = [[ball(2.6, 2.5, 3.8, 0, 4.8, 0), 0], [ball(2.9, 1.6, 3.2, 0, 5.8, 0.2), 0]]; for (const [x, z, ph] of [[1.4, -2.2, 0], [-1.4, -2.2, 3.14], [1.4, 2.4, 3.14], [-1.4, 2.4, 0]]) p.push([limb(0.36, 0.6, 4.2, x, 3.9, z), 0, 1, ph, 3.9, z, 0.45], [ball(0.52, 0.42, 0.62, x, -0.2, z - 0.1, 10, 6), 0, 1, ph, 3.9, z, 0.45]);
    p.push([ball(1.15, 1.25, 1.75, 0, 6.6, -4.4), 0, 2, 0, 5.8, -3, 0.12], ...headEyes(1.02, 7.0, -4.9, 0.24, 5.8, -3, 0.12)); for (const d of [1, -1]) p.push([tube([[d * 0.6, 7.6, -4.2], [d * 1.7, 8.8, -3.4], [d * 2.7, 8.0, -2.4], [d * 2.8, 6.4, -2.6], [d * 2.4, 5.6, -3.6], [d * 2.5, 6.0, -4.6]], 0.42, 22, 7), 0.10, 2, 0, 5.8, -3, 0.12]); S.ram = join(p); }
  { // low, heavy, warm underneath
    const p = [[new THREE.SphereGeometry(1, 20, 8, 0, 6.2832, 0, 1.5708).scale(5.2, 4.7, 6.6).translate(0, 1.0, 0), 0], [new THREE.TorusGeometry(1, 0.045, 6, 30).rotateX(Math.PI / 2).scale(5.1, 6, 6.5).translate(0, 1.0, 0), 1.5]]; for (let i = 0; i < 3; i++) for (const d of [1, -1]) p.push([tube([[d * 3.6, 1.4, i * 3.2 - 3.4], [d * 6.6, 2.7, i * 3.6 - 3.9], [d * 7.8, -0.3, i * 3.8 - 4.2]], 0.42, 9, 6), 0, 1, i * 2.1 + (d > 0 ? 0 : 3.14), 1.4, i * 3.2 - 3.4, 0.22]);
    p.push([ball(1.5, 1.0, 1.7, 0, 1.6, -6.7), 0, 2, 0, 1.4, -5, 0.08], ...headEyes(0.95, 2.2, -7.6, 0.28, 1.4, -5, 0.08)); for (let i = 0; i < 3; i++) p.push([new THREE.TorusGeometry(1, 0.03, 5, 24, Math.PI).scale([3.5, 4.7, 3.7][i], [3.35, 4.6, 3.5][i], 3).translate(0, 1.1, i * 3.3 - 3.2), 0.9]); S.crawler = join(p); }
  { // an island that would rather be somewhere else
    const p = [[new THREE.SphereGeometry(1, 20, 8, 0, 6.2832, 0, 1.5708).scale(5.8, 3.5, 7.2).translate(0, 0.2, 0), 0], [ball(5.4, 0.9, 6.8, 0, 0.1, 0), 0], [ball(1.4, 1.2, 1.9, 0, 0.9, -8.6), 0, 2, 0, 0.5, -7, 0.14], ...headEyes(1.0, 1.4, -9.4, 0.26, 0.5, -7, 0.14)]; for (const [x, z, s, ph] of [[5.6, -4.2, 1, 0], [-5.6, -4.2, 1, 0.4], [4.6, 5.0, 0.6, 2], [-4.6, 5.0, 0.6, 2.4]]) p.push([ball(3.4 * s, 0.32, 1.3 * s, x * 1.25, 0.2, z, 12, 6), 0, 1, ph, 0.2, z, 0.25]);
    for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; p.push([ball(0.7, 0.28, 0.85, Math.cos(a) * 2.9, 2.95, Math.sin(a) * 3.6, 8, 5), 0.8]); } p.push([ball(1.0, 0.3, 1.2, 0, 3.62, 0, 8, 5), 0.8]); S.turtle = join(p); }
  // one hump of the long one. The view strings five of them together
  { const p = [[ball(3.3, 3.3, 7.4, 0, 0, 0), 0], [ball(0.5, 1.9, 3.4, 0, 3.0, 0.8, 8, 8), 0.12]]; for (const d of [1, -1]) p.push([ball(0.3, 0.3, 3.4, d * 3.1, 0.7, 0, 6, 8), 1.0]); S.serpent = join(p); }
  { const p = [[ball(2.9, 2.6, 4.2, 0, 1.2, 0), 0], [ball(2.0, 1.3, 2.8, 0, 0.4, -3.2), 0], ...eyes(2.2, 2.4, -2.6, 0.5)]; for (const d of [1, -1]) p.push([tube([[d * 1.4, 3.2, -0.6], [d * 2.6, 5.2, 1.4], [d * 2.6, 6.2, 4.2]], 0.36, 10, 6), 0.15, 3, d, 3.2, -0.6, 0.10]); S.serpentHead = join(p); }
  return S;
}
