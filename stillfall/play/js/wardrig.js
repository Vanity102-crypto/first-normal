// How the warden of Cinder is made and how he moves (warden.js runs the fight, this is his body).
// A magical beast, not a machine: a deep chest with a ribcage you can see under the armour, a spine of plates down his back,
// shoulders that turn in their sockets, elbows and wrists, hands with knuckles and claws, three necks of stacked collars that bend,
// three diamond heads each with a jaw that opens under its eye, and below the furnace in his belly a pelvis, two hind legs that hang or brace
// and a long tail of overlapping plates. Every part is a hard piece that turns about its own joint, the way an armadillo's bands slide over each other.
// The arms and legs reach for points (two bone reach, the elbow or knee bending toward a hint), the necks share each turn between their collars,
// and everything moves on springs, so a sharp move overshoots a little and settles, and the parts that trail behind trail behind.
import * as THREE from './three.module.js';
const V3 = THREE.Vector3, V2 = THREE.Vector2, Q4 = THREE.Quaternion, TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k, ease = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
export const v3 = (x, y, z) => new V3(x, y, z);

// ---------- the shapes he is cut from. Flat faces, so the light catches every one
const Y = new V3(0, 1, 0);
const aim = (g, d) => g.applyQuaternion(new Q4().setFromUnitVectors(Y, d.clone().normalize()));
// a tapered prism from a to b
export function seg(a, b, r0, r1, n = 6, tw = 0) { const d = new V3().subVectors(b, a), L = d.length(), g = new THREE.CylinderGeometry(r1, r0, L, n, 1); g.rotateY(tw); g.translate(0, L / 2, 0); aim(g, d); return g.translate(a.x, a.y, a.z); }
// an open collar from a to b, wider at a, for necks and limbs whose plates overlap
function ring(a, b, r0, r1, n = 6) { const d = new V3().subVectors(b, a), L = d.length(), g = new THREE.CylinderGeometry(r1, r0, L, n, 1, true); g.translate(0, L / 2, 0); aim(g, d); return g.translate(a.x, a.y, a.z); }
// an armour band: black glass, with a thin silver lip along its wide edge where it lies over the band before it
const band = (a, b, r0, r1, n = 6) => { const L = a.distanceTo(b), e = a.clone().lerp(b, Math.min(0.3, 2.6 / L)); return [[ring(a, b, r0, r1, n), 0], [ring(a, e, r0 * 1.05, r0 * 1.03, n), 1]]; };
// a flat blade along +y with its base at the origin
function blade(L, W, T, at = 0.3) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, W / 2, L * at, 0, 0, L, 0, -W / 2, L * at, 0, 0, L * at, T / 2, 0, L * at, -T / 2], 3)); g.setIndex([0, 1, 4, 1, 2, 4, 2, 3, 4, 3, 0, 4, 0, 5, 1, 1, 5, 2, 2, 5, 3, 3, 5, 0]); return g; }
export const bladeAt = (p, d, L, W, T, at) => aim(blade(L, W, T, at), d).translate(p.x, p.y, p.z);
// a diamond slab, its face toward +z. hole: the size of a diamond cut out of it
export function dia(w, h, d, bev = 0, hole) { const q = (a, b) => [new V2(0, -b / 2), new V2(a / 2, 0), new V2(0, b / 2), new V2(-a / 2, 0)], s = new THREE.Shape(q(w, h)); if (hole) s.holes.push(new THREE.Path(q(hole[0], hole[1]).reverse())); const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: bev > 0, bevelThickness: bev, bevelSize: bev, bevelSegments: 1, steps: 1 }); return g.translate(0, 0, -d / 2); }
// a flat plate from a polygon, d thick
export function plate(pts, d) { const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([x, y]) => new V2(x, y))), { depth: d, bevelEnabled: false }); return g.translate(0, 0, -d / 2); }
// a tube along a curve that thins to a point. Each point knows how far along it is (aP), which is what the horn fire climbs. sq flattens it into a band
export function sweep(pts, r0, r1, n = 5, m = 22, pw = 1, sq = 1) { const c = new THREE.CatmullRomCurve3(pts.map((a) => (a.isVector3 ? a : v3(...a)))), F = c.computeFrenetFrames(m, false), P = [], A = [], I = []; for (let i = 0; i <= m; i++) { const u = i / m, o = c.getPointAt(u), N = F.normals[i], B = F.binormals[i], r = lerp(r0, r1, Math.pow(u, pw)); for (let j = 0; j < n; j++) { const a = j / n * TAU + Math.PI / n, ca = Math.cos(a) * r, sa = Math.sin(a) * r * sq; P.push(o.x + N.x * ca + B.x * sa, o.y + N.y * ca + B.y * sa, o.z + N.z * ca + B.z * sa); A.push(u); } } for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) { const a = i * n + j, b = i * n + (j + 1) % n; I.push(a, b, a + n, b, b + n, a + n); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aP', new THREE.Float32BufferAttribute(A, 1)); g.setIndex(I); return g; }
export const ico = (r, p, d = 0, s = [1, 1, 1]) => new THREE.IcosahedronGeometry(r, d).scale(...s).translate(p.x, p.y, p.z);
// all the parts of one piece into one geometry, about its joint. kind: 0 black glass, 1 silver, 2 eye, 3 horn, 4 furnace, 5 iron, 6 sinew, 7 claw or tooth, 8 blue seam, 9 the inside of a mouth, 10 belly bars
// aR: where each point is on him at rest, so patterns and the cracks of light run across every piece without a seam
export function mk(parts, piv) { const P = [], N = [], S = [], Hh = [], Q = [], R = []; for (const [g0, k, h = -1] of parts) { const g = g0.index ? g0.toNonIndexed() : g0; const a0 = g.attributes.position.array; for (let i = 0; i < a0.length; i++) R.push(a0[i]); if (piv) g.translate(-piv.x, -piv.y, -piv.z); g.computeVertexNormals(); const a = g.attributes.position.array, n = g.attributes.normal.array, q = g.attributes.aP ? g.attributes.aP.array : null; for (let i = 0; i < a.length; i++) { P.push(a[i]); N.push(n[i]); } for (let i = 0; i < a.length / 3; i++) { S.push(k); Hh.push(h); Q.push(q ? q[i] : 0); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('aS', new THREE.Float32BufferAttribute(S, 1)); g.setAttribute('aH', new THREE.Float32BufferAttribute(Hh, 1)); g.setAttribute('aP', new THREE.Float32BufferAttribute(Q, 1)); g.setAttribute('aR', new THREE.Float32BufferAttribute(R, 3)); return g; }

// ---------- where everything is on him at rest. His own frame: metres times 1/K, the furnace in his belly at the middle, his front toward +z
const SH = (sd) => v3(sd * 80, 84, -8), EL = (sd) => v3(sd * 104, 40, -30), WR = (sd) => v3(sd * 108, -4, 18); // shoulder, elbow, wrist
const HIP = (sd) => v3(sd * 40, -58, -26), KN = (sd) => v3(sd * 50, -100, 6), HK = (sd) => v3(sd * 52, -142, -30), BALL = (sd) => v3(sd * 52, -170, -10); // hip, knee, hock, the ball of the foot
const NROOT = [v3(-30, 106, -4), v3(0, 114, 0), v3(30, 106, -4)], NDIR = [v3(-0.55, 0.78, 0.30).normalize(), v3(0, 0.88, 0.47).normalize(), v3(0.55, 0.78, 0.30).normalize()], NL = [13, 14, 13], NR = [[14, 11], [16, 12.5], [14, 11]];
const ATLAS = [0, 1, 2].map((i) => NROOT[i].clone().addScaledVector(NDIR[i], NL[i] * 4));
export const HEADS = [0, 1, 2].map((i) => { const w = i === 1 ? 52 : 42, h = i === 1 ? 80 : 64, d = i === 1 ? 48 : 44; return { a: ATLAS[i], c: ATLAS[i].clone().add(v3(0, h * 0.30, 14)), w, h, d, i }; });
export const CROWN = [0, 270, 18];
// the horns. The side heads each have a crescent that curls in to the crown, the middle one a tall spike and two short ones beside it
const hc = (i) => HEADS[i].c;
export const HORNS = [
  [[-71, 186, 26], [-92, 200, 20], [-101, 222, 16], [-92, 244, 14], [-62, 260, 14], [-15, 266, 16]].map(([x, y, z]) => [x + hc(0).x + 58.6, y + hc(0).y - 165.8, z + hc(0).z - 25.6]),
  [[0, 222, 36], [0, 238, 30], [0, 254, 24], [0, 270, 18]],
  [[-15, 214, 36], [-32, 224, 31], [-41, 240, 27], [-36, 256, 25]],
  [[15, 214, 36], [32, 224, 31], [41, 240, 27], [36, 256, 25]],
  [[71, 186, 26], [92, 200, 20], [101, 222, 16], [92, 244, 14], [62, 260, 14], [15, 266, 16]].map(([x, y, z]) => [x + hc(2).x - 58.6, y + hc(2).y - 165.8, z + hc(2).z - 25.6])], HORNH = [0, 1, 1, 1, 2];
export const CHAIN = v3(0, 56, -68); // the ring on his back the chain is made fast to

// a head: the skull with its eye, and under it the muzzle. The jaw is a piece of its own that hinges at the back
function headParts(o) {
  const { c, w, h, d, i } = o, H = [], J = [], T = (g) => g.translate(c.x, c.y, c.z), z = d / 2, sc = w / 42;
  H.push([T(dia(w, h, d, 3.6)), 0, i]); // the skull, black glass
  H.push([T(dia(w * 1.04, h * 1.04, 3.4, 1, [w * 0.62, h * 0.70]).translate(0, 0, z + 2.6)), 1, i]); // a silver face round a dark socket
  H.push([T(dia(w * 0.42, h * 0.52, 3, 1.6).translate(0, h * 0.01, z + 3.8)), 2, i]); // the eye
  for (const sd of [-1, 1]) {
    H.push([T(bladeAt(v3(sd * w * 0.03, h * 0.19, z + 4.6), v3(sd * 0.86, 0.46, 0.05), w * 0.46, 7.5, 3.4, 0.4)), 1, i]); // brows, low and angry
    H.push([T(bladeAt(v3(sd * w * 0.44, -h * 0.02, z - 3), v3(sd * 1, -0.10, -0.8), w * 0.85, 10, 4)), 1, i]); // blades off the cheeks, swept back
    H.push([T(bladeAt(v3(sd * w * 0.30, -h * 0.22, z - 6), v3(sd * 0.7, -0.5, -0.6), w * 0.5, 8, 3.4)), 1, i]); // and lower ones, like the back of a jaw
    H.push([T(seg(v3(sd * w * 0.47, -h * 0.03, z + 2.2), v3(sd * w * 0.06, -h * 0.47, z + 2.2), 0.7, 0.7, 4)), 8, i]); // a blue line down each cheek
  }
  H.push([T(bladeAt(v3(0, h * 0.28, -z * 0.5), v3(0, 0.4, -1), h * 0.55, 11, 5)), 1, i]); // a crest down the back of the skull
  // the muzzle, coming forward from under the eye. Square across and stood on a corner, so it reads as a diamond from the front
  const m0 = v3(c.x, c.y - h * 0.30, c.z + z * 0.30), m1 = v3(c.x, c.y - h * 0.44, c.z + z + 30 * sc), md = m1.clone().sub(m0).normalize();
  H.push([seg(m0, m1, 10.5 * sc, 4.6 * sc, 4), 0, i], [bladeAt(m0.clone().add(v3(0, 7 * sc, 0)), md, m0.distanceTo(m1) * 1.02, 17 * sc, 4, 0.2), 1, i]); // the snout and the silver plate along its top
  H.push([seg(m0.clone().add(v3(0, -5 * sc, 2)), m1.clone().add(v3(0, -3.5 * sc, -2)), 6 * sc, 2.4 * sc, 4), 9, i]); // the roof of the mouth, hot
  for (const sd of [-1, 1]) {
    H.push([seg(m1.clone().add(v3(sd * 5 * sc, 2 * sc, -4)), m1.clone().add(v3(sd * 7 * sc, 5 * sc, -18 * sc)), 0.6, 0.6, 4), 8, i]); // a nostril, a blue slit
    H.push([bladeAt(m1.clone().add(v3(sd * 4.2 * sc, -3 * sc, -5)), v3(sd * 0.12, -1, 0.18), 13 * sc, 4.2, 2.4), 7, i]); // the fangs
    for (let k = 0; k < 3; k++) { const q = m0.clone().lerp(m1, 0.32 + k * 0.18); H.push([bladeAt(q.add(v3(sd * 6 * sc * (1 - k * 0.15), -6 * sc * (1 - k * 0.12), 0)), v3(sd * 0.1, -1, 0.1), 6.5 * sc, 3, 2), 7, i]); }
  }
  // the jaw, hinged under the back of the skull
  const jp = v3(c.x, c.y - h * 0.36, c.z - z * 0.1), j1 = v3(c.x, c.y - h * 0.56, c.z + z + 22 * sc), jd = j1.clone().sub(jp).normalize();
  J.push([seg(jp, j1, 8.5 * sc, 4 * sc, 4), 0, i], [bladeAt(jp.clone().add(v3(0, -6 * sc, 0)), jd, jp.distanceTo(j1) * 0.95, 13 * sc, 4, 0.35), 1, i]);
  J.push([seg(jp.clone().lerp(j1, 0.15).add(v3(0, 5 * sc, 0)), j1.clone().add(v3(0, 3 * sc, -3)), 5 * sc, 2 * sc, 4), 9, i]); // the tongue, hot
  for (const sd of [-1, 1]) { J.push([bladeAt(j1.clone().add(v3(sd * 3.6 * sc, 2 * sc, -6)), v3(sd * 0.1, 1, 0.12), 10 * sc, 3.6, 2.2), 7, i]); for (let k = 0; k < 3; k++) { const q = jp.clone().lerp(j1, 0.45 + k * 0.16); J.push([bladeAt(q.add(v3(sd * 4.5 * sc, 4 * sc, 0)), v3(sd * 0.1, 1, 0.1), 5 * sc, 2.6, 1.8), 7, i]); } }
  return { H, J, eye: v3(c.x, c.y + h * 0.01, c.z + z + 6), jaw: jp, mouth: m1.clone().lerp(j1, 0.5) };
}

// every piece of him: where it turns, what it hangs from, what it is made of
function build() {
  const tips = [[], []], N = new Map(), node = (name, piv, parent) => { const o = { name, piv, parent, parts: [] }; N.set(name, o); return o.parts; };
  const body = node('body', v3(0, 0, 0), null), chest = node('chest', v3(0, 60, -16), 'body'), belly = node('belly', v3(0, 0, 0), 'body');
  // the chest: a deep keel of black glass, a sternum down the front, and the ribs over it, silver bands from the spine round to the breastbone
  chest.push([ico(1, v3(0, 70, -14), 2, [58, 46, 42]), 0], [ico(1, v3(0, 34, -18), 1, [52, 30, 40]), 0]);
  chest.push([dia(18, 70, 10, 1.4).translate(0, 70, 33), 1], [dia(4.4, 56, 2).translate(0, 70, 38.4), 8]);
  for (let k = 0; k < 5; k++) { const y = 100 - k * 13, f = 1 + k * 0.04; for (const sd of [-1, 1]) chest.push([sweep([[sd * 6, y + 4, -58], [sd * 38 * f, y, -50], [sd * 60 * f, y - 9, -22], [sd * 55 * f, y - 16, 2], [sd * 44 * f, y - 20, 16]], 3.0, 1.6, 4, 16, 1, 1.7 - k * 0.08), 0], [sweep([[sd * 30 * f, y + 4.6, -52], [sd * 56 * f, y - 2.5, -32], [sd * 61 * f, y - 7, -16], [sd * 57 * f, y - 12, -2]], 0.9, 0.6, 4, 10), 1]); }
  // over the front of the ribs, the breast: two great plates of black glass edged in silver, over the deep keel
  for (const sd of [-1, 1]) { chest.push([dia(56, 62, 10, 2).rotateZ(sd * 0.5).rotateY(sd * 0.42).translate(sd * 26, 76, 26), 0], [dia(58, 64, 3, 1, [50, 56]).rotateZ(sd * 0.5).rotateY(sd * 0.42).translate(sd * 26.6, 76, 30.4), 1], [dia(34, 28, 8, 1.5).rotateZ(sd * 0.9).rotateY(sd * 0.5).translate(sd * 34, 44, 22), 0]); }
  // the floating ribs, which curve round the furnace and stop short of it
  for (const [y, f] of [[38, 1.10], [24, 1.12]]) for (const sd of [-1, 1]) chest.push([sweep([[sd * 6, y + 4, -60], [sd * 40 * f, y, -52], [sd * 58 * f, y - 8, -24], [sd * 50 * f, y - 14, 0], [sd * 40, y - 16, 12]], 2.6, 0.8, 4, 14, 1, 1.6), 0]);
  // a collar of overlapping plates where the necks come out, and the long muscles from the neck to the shoulders
  for (let k = 0; k < 5; k++) { const a = (k - 2) * 0.42; chest.push([dia(30, 22, 5, 1).rotateX(-0.9).rotateY(a).translate(Math.sin(a) * 34, 108 - Math.abs(k - 2) * 3, -8 + Math.cos(a) * 30), 1]); }
  for (const sd of [-1, 1]) chest.push([seg(v3(sd * 24, 112, -14), v3(sd * 70, 94, -12), 15, 13, 6), 0], [plate([[0, -8], [46, -4], [54, 6], [0, 10]].map(([x, y]) => [x * sd, y]), 4).rotateX(-1.2).translate(sd * 24, 114, -14), 1]);
  // his spine: a plate on each bone, down his back and on to the tail
  for (let k = 0; k < 9; k++) { const y = 118 - k * 17, z = -56 - Math.sin(k * 0.4) * 6, L = 34 - k * 2.4; body.push([ico(6 - k * 0.3, v3(0, y, z), 0), 0], [bladeAt(v3(0, y, z - 3), v3(0, 0.55, -1), L, 13 - k * 0.6, 4.4, 0.3), 1]); }
  body.push([new THREE.TorusGeometry(16, 4.8, 6, 18).translate(CHAIN.x, CHAIN.y, CHAIN.z + 4), 5], [new THREE.BoxGeometry(12, 28, 18).translate(CHAIN.x, CHAIN.y, CHAIN.z + 14), 5]); // the ring the chain is made fast to
  // the furnace: a round black belly, a silver rim, a glowing bowl and the bars across it. Overlapping bands above and below it, like an armadillo's
  belly.push([ico(1, v3(0, -2, -30), 2, [50, 46, 30]), 0], [new THREE.TorusGeometry(32, 5.4, 6, 32).translate(0, 0, 13), 1], [new THREE.TorusGeometry(29.4, 2, 4, 32).translate(0, 0, 11), 5], [new THREE.TorusGeometry(38.5, 1, 4, 48).translate(0, 0, 9), 8]);
  belly.push([new THREE.SphereGeometry(29.6, 30, 10, 0, TAU, 0, Math.PI / 2).rotateX(-Math.PI / 2).scale(1, 1, 0.3).translate(0, 0, 11), 4]);
  for (let i = 0; i < 9; i++) belly.push([new THREE.BoxGeometry(3.2, 64, 3.2).translate((i - 4) * 6.6, 0, 13.5), 10]);
  belly.push([new THREE.BoxGeometry(60, 2.6, 2.6).translate(0, 15, 13), 10], [new THREE.BoxGeometry(60, 2.6, 2.6).translate(0, -15, 13), 10]);
  for (let k = 0; k < 4; k++) { const y = -30 - k * 8, r = 44 - k * 3; belly.push([new THREE.CylinderGeometry(r, r + 4, 10, 10, 1, true, -1.25, 2.5).translate(0, y, -18), 0], [new THREE.CylinderGeometry(r + 4.2, r + 4.6, 1.6, 10, 1, true, -1.25, 2.5).translate(0, y - 4.4, -18), 1]); }
  for (const sd of [-1, 1]) belly.push([new THREE.CylinderGeometry(20, 22, 44, 6, 1, true, 0, 1.6).rotateZ(sd * 0.25).translate(sd * 38, -4, -16).rotateY(sd * 0.35), 0]);
  // the fans of blades behind his shoulders, each with a blue line through it
  const fans = [0, 1].map((k) => node('fan' + k, v3((k ? 1 : -1) * 24, 86, -44), 'body'));
  for (const sd of [-1, 1]) for (const [an, L] of [[0.78, 136], [1.22, 154], [1.68, 120]]) { const d = v3(sd * Math.sin(an), Math.cos(an), -0.3), b = v3(sd * Math.sin(an) * 30, 82 + Math.cos(an) * 12, -44); fans[(sd + 1) / 2].push([bladeAt(b, d, L, 22, 5.5, 0.26), 1], [bladeAt(b.clone().add(d.clone().normalize().multiplyScalar(8)), d, L * 0.76, 3.4, 6.8, 0.4), 8]); }
  // the pelvis and the bands down to it
  const pel = node('pelvis', v3(0, -30, -24), 'body');
  pel.push([ico(1, v3(0, -54, -32), 1, [46, 26, 34]), 0]);
  for (const sd of [-1, 1]) pel.push([dia(40, 30, 8, 2).rotateY(sd * 1.1).rotateZ(sd * 0.3).translate(sd * 46, -56, -24), 1], [bladeAt(v3(sd * 30, -66, -52), v3(sd * 0.4, 0.2, -1), 30, 12, 4), 1]);
  // the hind legs: a thigh, a shin that runs back to the hock, and a long foot with three clawed toes. They hang when he floats and brace when he comes down
  for (const [k, sd] of [[0, -1], [1, 1]]) {
    const H = HIP(sd), K = KN(sd), A = HK(sd), F = BALL(sd), th = node('thigh' + k, H, 'pelvis'), sh = node('shin' + k, K, 'thigh' + k), ft = node('foot' + k, A, 'shin' + k);
    th.push([ico(17, H, 0), 0], [seg(H, K, 20, 13, 6), 0], [ico(1, H.clone().lerp(K, 0.3).add(v3(sd * 3, 0, -4)), 1, [25, 30, 27]), 0], ...band(H.clone().lerp(K, 0.08), H.clone().lerp(K, 0.62), 23, 19, 6), ...band(H.clone().lerp(K, 0.5), H.clone().lerp(K, 0.95), 18, 15, 6), [dia(20, 14, 8, 1).translate(K.x, K.y + 2, K.z + 12), 1]);
    sh.push([ico(12, K, 0), 6], [seg(K, A, 13, 8.5, 6), 0], ...band(K.clone().lerp(A, 0.12), K.clone().lerp(A, 0.7), 15, 12, 5), [bladeAt(A.clone().add(v3(0, 4, -4)), v3(0, 0.3, -1), 26, 9, 4), 1]);
    ft.push([ico(9, A, 0), 6], [seg(A, F, 9, 7, 6), 0], ...band(A.clone().lerp(F, 0.1), A.clone().lerp(F, 0.8), 11, 9.5, 5), [ico(9, F, 0, [1.2, 0.8, 1.2]), 0]);
    for (const j of [-1, 0, 1]) { const b = F.clone().add(v3(j * 7, -2, 6)), t = b.clone().add(v3(j * 6, -4, 16)); ft.push([seg(b, t, 4.8, 3.6, 5), 0], [ico(4.4, t, 0), 1], [sweep([t, t.clone().add(v3(j * 2, -2, 8)), t.clone().add(v3(j * 3, -10, 12))], 3.6, 0.4, 4, 10), 7]); }
  }
  // the tail: bones of black glass, each under a silver plate that lies over the next one, and a blade at the end
  { let p = v3(0, -64, -58), d = v3(0, -0.55, -0.83).normalize(), r = 12, par = 'pelvis'; for (let k = 0; k < 10; k++) { const L = 18 - k * 0.6, q = p.clone().addScaledVector(d, L), t = node('tail' + k, p.clone(), par); t.push([seg(p, q.clone().addScaledVector(d, 2), r, r * 0.86, 6), 0], ...band(p.clone().addScaledVector(d, -1), q.clone().addScaledVector(d, 3), r * 1.32, r * 1.08, 6), [bladeAt(p.clone().add(v3(0, 0, -r * 0.6)), v3(0, 0.25, -1).add(d.clone().multiplyScalar(0.6)), r * 1.8, r * 0.9, 3, 0.3), 1]); if (k === 9) t.push([bladeAt(q, d.clone().add(v3(0, 0.2, 0.4)), 46, 16, 5, 0.25), 7], [bladeAt(q, v3(1, 0.4, -0.3), 22, 8, 3), 7], [bladeAt(q, v3(-1, 0.4, -0.3), 22, 8, 3), 7]); p = q; r *= 0.86; d.add(v3(0, 0.07, 0.12)).normalize(); par = 'tail' + k; } }
  // the arms: a ball in its socket under a pauldron, the upper arm in overlapping bands, an elbow with a spur, the forearm, and a hand
  for (const [k, sd] of [[0, -1], [1, 1]]) {
    const S = SH(sd), E = EL(sd), W = WR(sd), up = node('up' + k, S, 'body'), fo = node('fore' + k, E, 'up' + k), ha = node('hand' + k, W, 'fore' + k);
    up.push([ico(19, S, 1), 6], [seg(S, E, 19, 14, 6), 0], [ico(1, S.clone().lerp(E, 0.45).add(v3(sd * 2, 0, 6)), 1, [19, 26, 21]), 0], ...band(S.clone().lerp(E, 0.18), S.clone().lerp(E, 0.6), 22, 19, 6), ...band(S.clone().lerp(E, 0.5), S.clone().lerp(E, 0.92), 19, 16, 6));
    up.push([dia(52, 24, 32, 3).rotateX(-0.25).rotateZ(sd * 0.42).translate(sd * 84, 98, -8), 1], [dia(40, 18, 28, 2).rotateZ(sd * 0.62).translate(sd * 96, 84, -6), 0], [seg(v3(sd * 58, 108, 10), v3(sd * 108, 86, 8), 0.9, 0.9, 4), 8], [bladeAt(v3(sd * 98, 104, -12), v3(sd * 0.55, 1, -0.25), 46, 14, 6), 1]);
    fo.push([ico(13, E, 0), 6], [seg(E, W, 15, 11, 6), 0], [ico(1, E.clone().lerp(W, 0.3), 1, [15, 17, 22]), 0], ...band(E.clone().lerp(W, 0.1), E.clone().lerp(W, 0.55), 18, 15.5, 6), ...band(E.clone().lerp(W, 0.48), E.clone().lerp(W, 0.9), 15.5, 13, 6), [bladeAt(E, v3(sd * 0.3, 0.1, -1), 28, 10, 4.4), 1], [seg(E.clone().lerp(W, 0.2), E.clone().lerp(W, 0.86), 0.8, 0.8, 4).translate(sd * 10, 0, 6), 8]);
    // the hand: a palm, four fingers in two joints each with a knuckle and a claw, and a thumb
    ha.push([ico(11, W, 0, [1.2, 0.9, 1.1]), 6], [seg(W, W.clone().add(v3(0, -8, 20)), 13, 11, 6), 0], [dia(26, 20, 6, 1).rotateX(-1.1).translate(W.x, W.y + 4, W.z + 12), 1]);
    for (let j = 0; j < 4; j++) {
      const o = (j - 1.5) * sd, kn = W.clone().add(v3(o * 8.5, -9 - Math.abs(o) * 1.5, 26 - Math.abs(o) * 2)), d = v3(o * 0.16, -0.42, 0.9).normalize(), k1 = kn.clone().addScaledVector(d, 13), d2 = d.clone().add(v3(0, -0.5, 0)).normalize(), k2 = k1.clone().addScaledVector(d2, 9);
      const a = node(`f${k}_${j}a`, kn, 'hand' + k), b = node(`f${k}_${j}b`, k1, `f${k}_${j}a`);
      a.push([ico(5.2, kn, 0), 1], [seg(kn, k1, 4.8, 4, 5), 0]); if (j === 0 || j === 3) tips[k].push(k2.clone().addScaledVector(d2, 20).add(v3(0, -20, -4))); b.push([ico(4.2, k1, 0), 1], [seg(k1, k2, 4, 3.4, 5), 0], [sweep([k2, k2.clone().addScaledVector(d2, 10).add(v3(0, 2, 0)), k2.clone().addScaledVector(d2, 18).add(v3(0, -8, 0)), k2.clone().addScaledVector(d2, 20).add(v3(0, -20, -4))], 3.6, 0.4, 4, 12), 7]);
    }
    { const tb = W.clone().add(v3(-sd * 11, -4, 10)), d = v3(-sd * 0.62, -0.45, 0.65).normalize(), t1 = tb.clone().addScaledVector(d, 12), th = node('th' + k, tb, 'hand' + k); th.push([ico(4.6, tb, 0), 1], [seg(tb, t1, 4.4, 3.4, 5), 0], [sweep([t1, t1.clone().addScaledVector(d, 9), t1.clone().addScaledVector(d, 13).add(v3(0, -9, 0))], 3, 0.35, 4, 10), 7]); }
  }
  // the necks: four collars each, stacked like the bands of an armadillo, and a head at the top of each
  const hp = HEADS.map(headParts);
  for (let i = 0; i < 3; i++) {
    let par = 'body'; for (let j = 0; j < 4; j++) { const a = NROOT[i].clone().addScaledVector(NDIR[i], NL[i] * j), b = a.clone().addScaledVector(NDIR[i], NL[i]), r = lerp(NR[i][0], NR[i][1], j / 3), n = node(`n${i}_${j}`, a, par); n.push([seg(a.clone().addScaledVector(NDIR[i], -2), b.clone().addScaledVector(NDIR[i], 3), r, r * 0.92, 6), 0], ...band(a.clone().addScaledVector(NDIR[i], -1), b.clone().addScaledVector(NDIR[i], 2), r * 1.34, r * 1.1, 6), [bladeAt(a.clone().lerp(b, 0.4).add(v3(0, 2, -r * 0.9)), v3(NDIR[i].x * 0.4, 0.5, -1), r * 1.6, r * 0.8, 3, 0.3), 1]); par = `n${i}_${j}`; }
    const h = node('head' + i, ATLAS[i], `n${i}_3`), jw = node('jaw' + i, hp[i].jaw, 'head' + i); h.push(...hp[i].H); jw.push(...hp[i].J);
  }
  HORNS.forEach((hh, j) => N.get('head' + HORNH[j]).parts.push([sweep(hh, j === 1 ? 8 : j === 0 || j === 4 ? 6.8 : 4.6, 0.5, 5, 26, 1.1), 3, HORNH[j]]));
  return { N, hp, tips };
}

// a spring: stiffness k, damping z (1 settles without overshooting, less overshoots and settles)
class Sp { constructor(x = 0, k = 30, z = 0.6) { this.x = x; this.v = 0; this.k = k; this.z = z; } go(t, dt, k = this.k, z = this.z) { const n = Math.min(8, Math.ceil(dt / 0.017) || 1), h = dt / n, c = 2 * Math.sqrt(k) * z; for (let i = 0; i < n; i++) { this.v += (k * (t - this.x) - c * this.v) * h; this.x += this.v * h; } return this.x; } }
class SpV { constructor(x, k = 30, z = 0.6) { this.x = x.clone(); this.v = new V3(); this.k = k; this.z = z; } go(t, dt, k = this.k, z = this.z) { const n = Math.min(8, Math.ceil(dt / 0.017) || 1), h = dt / n, c = 2 * Math.sqrt(k) * z; for (let i = 0; i < n; i++) { this.v.x += (k * (t.x - this.x.x) - c * this.v.x) * h; this.v.y += (k * (t.y - this.x.y) - c * this.v.y) * h; this.v.z += (k * (t.z - this.x.z) - c * this.v.z) * h; this.x.addScaledVector(this.v, h); } return this.x; } }

// two bones reaching for a point. S, E, W: the joints at rest. T: where the end should go, P: which way the middle joint should bend. Writes the two turns
const _a = new V3(), _b = new V3(), _c = new V3(), _d = new V3(), _n = new V3(), _q = new Q4(), _q2 = new Q4(), _qi = new Q4();
function reach(S, E, W, T, P, qU, qL) {
  const L1 = S.distanceTo(E), L2 = E.distanceTo(W), d = _a.subVectors(T, S); let D = d.length(); D = clamp(D, Math.abs(L1 - L2) + 2, L1 + L2 - 0.6); d.normalize();
  const ca = clamp((L1 * L1 + D * D - L2 * L2) / (2 * L1 * D), -1, 1), an = Math.acos(ca); _n.crossVectors(d, P); if (_n.lengthSq() < 1e-6) _n.set(1, 0, 0); _n.normalize();
  const u = _b.copy(d).applyAxisAngle(_n, an), el = _c.copy(S).addScaledVector(u, L1), l = _d.copy(S).addScaledVector(d, D).sub(el).normalize();
  const u0 = new V3().subVectors(E, S).normalize(), l0 = new V3().subVectors(W, E).normalize(), n0 = new V3().crossVectors(u0, l0).normalize();
  qU.setFromUnitVectors(u0, u); const n1 = n0.applyQuaternion(qU), nd = new V3().crossVectors(u, l).normalize(); if (n1.dot(nd) < -0.999) _q2.setFromAxisAngle(u, Math.PI); else _q2.setFromUnitVectors(n1, nd); qU.premultiply(_q2);
  _qi.copy(qU).invert(); qL.setFromUnitVectors(l0, l.clone().applyQuaternion(_qi));
}

export class Rig {
  // m: his material. root: the group that carries his place, lean and turn
  constructor(m, root) {
    const { N, hp, tips } = build(); this.o = {}; this.hp = hp; this.tips = tips; this.root = root;
    for (const [k, n] of N) { const par = n.parent ? this.o[n.parent] : root, pp = n.parent ? N.get(n.parent).piv : v3(0, 0, 0); let ob; if (n.parts.length) { ob = new THREE.Mesh(mk(n.parts, n.piv), m); ob.frustumCulled = false; ob.renderOrder = 1; } else ob = new THREE.Group(); ob.position.subVectors(n.piv, pp); ob.userData.p0 = ob.position.clone(); ob.userData.piv = n.piv; ob.name = k; par.add(ob); this.o[k] = ob; }
    const S = (x) => new Sp(x, 30, 0.6);
    this.look = [0, 1, 2].map(() => ({ y: S(0), p: S(0.3), r: S(0), j: new Sp(0, 60, 0.5) }));
    this.hand = [-1, 1].map((sd) => new SpV(WR(sd), 26, 0.55)); this.grip = [S(0.3), S(0.3)]; this.foot = [-1, 1].map((sd) => new SpV(HK(sd), 22, 0.6));
    this.tl = S(1); this.bph = 0; this.lastHits = 0; this.scr = -9; this.roar = -9; this.sh = -9; this.gl = { t: 2, i: 0, j: 1, on: 0 }; this.sn = [3, 5, 7]; this.snOn = [0, 0, 0]; this.cr = new Sp(0, 6, 1); this.crK = 0; this.flare = S(0); this.bh = S(0); this.pl = S(0);
    this.mouths = hp.map((h) => h.mouth); this.eyes = hp.map((h) => h.eye); this.maw = [0, 0, 0]; this.br = 0; this.furn = 0.5;
  }
  // a point on a piece of him, at rest, to the world
  world(name, p, out = new V3()) { const n = this.o[name]; return out.copy(p).sub(n.userData.piv).applyMatrix4(n.matrixWorld); }
  // P: where you are, in his own frame. gnd(x, y, z): the ground under a point of his own frame, also in his frame. w: the fight (warden.js)
  pose(w, dt, T, P, gnd) {
    const o = this.o, a = w.act, k = a ? a.k : '', st = w.st, lunge = k === 'lunge', fire = k === 'fire', flood = k === 'flood', reel = k === 'reel', fight = st === 'fight', asleep = st === 'sleep', beaten = st === 'beaten';
    if (w.hits > this.lastHits) { this.scr = 0; this.sh = [0, 2, 1][w.hits - 1]; this.roar = 0; this.crK = 1; } if (w.hits < this.lastHits || asleep) { this.scr = this.roar = -9; } this.lastHits = w.hits;
    if (this.scr > -1) this.scr += dt; if (this.roar > -1) this.roar += dt; this.crK = Math.max(0, this.crK - dt * 0.55);
    const roar = this.roar > 0.45 && this.roar < 2.4 ? ease((this.roar - 0.45) / 0.3) * (1 - ease((this.roar - 2.0) / 0.4)) : 0, scream = this.scr >= 0 && this.scr < 1.3 ? 1 - ease((this.scr - 0.7) / 0.6) : 0;
    const wroar = st === 'wake' ? ease((w.T - 2.0) / 0.3) * (1 - ease((w.T - 3.2) / 0.5)) : 0, R = Math.max(roar, wroar);
    // breathing: slow asleep, quicker when he fights and quicker still as he is hurt, a great breath in before a roar
    const rate = asleep ? 0.16 : beaten ? 0.12 : fight ? 0.42 + 0.1 * w.stage + (reel ? 0.4 : 0) : 0.3; this.bph += dt * rate * TAU; let br = Math.sin(this.bph) * (beaten ? 0.6 : 1); const inh = this.roar > 0 && this.roar < 0.45 ? ease(this.roar / 0.45) : 0; br = lerp(br, 1.6, Math.max(inh, R * 0.5) * 0.8) - (R > 0 ? 0 : 0); this.br = br;
    o.chest.scale.set(1 + 0.022 * br, 1 + 0.010 * br, 1 + 0.030 * br); o.belly.scale.setScalar(1 + 0.008 * br);
    for (let i = 0; i < 3; i++) o[`n${i}_0`].position.y = o[`n${i}_0`].userData.p0.y + 1.4 * br; for (const s of [0, 1]) o['up' + s].position.y = o['up' + s].userData.p0.y + 1.0 * br;
    // the furnace burns with his breath, hotter as he warns and wide open when it pours
    this.furn = asleep ? 0.18 + 0.06 * br : beaten ? 0.12 : 0.55 + 0.12 * br + 0.9 * w.warn + 1.4 * w.open + 0.5 * R + 0.4 * w.hitT;
    // cracks of light: wider every time you get through him, and they flash when it happens
    this.cr.go([0, 80, 150, 270][w.hits] ?? 270, dt); this.crack = this.cr.x; this.crackK = this.crK;
    // the whole body: shifting his weight on the chain, hunching to pour, throwing his chest out to roar
    this.bh.go(flood ? 0.10 : R > 0 ? -0.14 : lunge && a.ph === 0 ? -0.08 : 0, dt, 18, 0.7); o.body.rotation.set(this.bh.x + 0.012 * br, 0.03 * Math.sin(T * 0.31), 0.03 * Math.sin(T * 0.5) + (reel && a.hit && a.t < 0.6 ? 0.08 * Math.sin(a.t * 22) * (1 - a.t / 0.6) : 0));
    this.pl.go(lunge ? (a.ph === 0 ? 0.32 : a.ph === 1 ? -0.3 : 0) : asleep ? 0.3 : beaten ? 0.35 : reel && a.hit && a.t < 0.7 ? 0.4 : 0.04, dt, 26, 0.5); o.pelvis.rotation.set(this.pl.x + 0.02 * br, -0.02 * Math.sin(T * 0.31), -0.035 * Math.sin(T * 0.5));
    // the blades on his back fan out when he is angry
    const fl = this.flare.go(Math.min(1, w.horn * 1.3) * 0.55 + w.taut * 0.25 + R * 0.6 + w.warn * 0.3 - (asleep || beaten ? 0.4 : 0), dt, 40, 0.45); for (const s of [0, 1]) { const sd = s ? 1 : -1; o['fan' + s].rotation.set(0.05 * Math.sin(T * 0.5 + s) - 0.2 * w.reach, 0, -sd * (fl * 0.42 - 0.04 + 0.03 * Math.sin(T * 0.7 + s))); }
    // ---- the heads. Each looks at you on its own spring, and each has its own temper: the left slow and wary, the middle steady, the right quick and twitchy
    this.gl.t -= dt; if (this.gl.t <= 0) { if (this.gl.on) { this.gl.on = 0; this.gl.t = 2.5 + Math.random() * 4; } else { this.gl.on = 1; this.gl.t = 0.5 + Math.random() * 0.5; this.gl.i = Math.floor(Math.random() * 3); this.gl.j = (this.gl.i + (Math.random() < 0.5 ? 1 : 2)) % 3; } }
    const calm = fight && !a && w.sl.every((s) => s < 0.5) || fight && reel && !a.hit && a.t > 0.9;
    for (let i = 0; i < 3; i++) {
      const L = this.look[i], s = w.sl[i], sd = i - 1, at = HEADS[i].a, dx = P.x - at.x, dy = P.y - at.y, dz = Math.max(30, P.z - at.z);
      let yaw = clamp(Math.atan2(dx, dz), -0.9, 0.9) + sd * 0.12, pit = clamp(-Math.atan2(dy, Math.hypot(dx, dz)), -0.6, 0.7) + 0.06, roll = sd * -0.08, jaw = 0.04 + 0.03 * Math.sin(T * 0.9 + i * 2);
      if (i === 2) { yaw += 0.05 * Math.sin(T * 7.1) * Math.sin(T * 0.6); pit += 0.03 * Math.sin(T * 5.3); } if (i === 0) roll += 0.1 * Math.sin(T * 0.4);
      // a glance at another head, a snarl now and then
      if (calm && this.gl.on && this.gl.i === i && w.sl[this.gl.j] < 0.5) { yaw = (this.gl.j - i) * 0.75; pit = 0.1; roll = (this.gl.j - i) * -0.25; }
      this.sn[i] -= dt; if (this.sn[i] <= 0) { this.snOn[i] = this.snOn[i] ? 0 : 1; this.sn[i] = this.snOn[i] ? 0.45 + Math.random() * 0.4 : 2 + Math.random() * 5; } if (calm && this.snOn[i]) { jaw = 0.38; pit -= 0.14; }
      if (fire) { const h = w.horn, sh = a.i > 0 && a.t - a.last < 0.35 ? 1 - (a.t - a.last) / 0.35 : 0; yaw = lerp(yaw, -sd * 0.06, ease(h * 1.6)); pit = lerp(pit, -0.42, ease(h * 1.4)) + 0.55 * sh; jaw = Math.max(jaw, 0.25 + 0.45 * h + 0.4 * sh); roll = lerp(roll, sd * 0.06, h); }
      if (flood) { if (a.ph === 0) { pit = lerp(pit, 0.75, ease(a.t / 0.5)); jaw = 0.2 + 0.3 * w.warn; yaw = lerp(yaw, -sd * 0.2, 0.6); } else if (a.ph === 1) { pit = 0.5; jaw = 0.6; } else { const u = ease((a.t - a.o) / 0.4); pit = lerp(0.5, -0.5, u) + (u >= 1 ? 0.06 * Math.sin(T * 13 + i) : 0); jaw = 0.95; } }
      if (lunge) { if (a.ph === 0) { pit -= 0.3 * ease(a.t / a.W); jaw = 0.25 + 0.55 * ease(a.t / a.W); } else if (a.ph === 1) { pit += 0.25; jaw = 1; } else jaw = (a.t - a.t0) < 0.12 ? 1 : 0; }
      if (R > 0) { pit = lerp(pit, -0.75 + 0.1 * i, R); yaw = lerp(yaw, sd * 0.35, R) + 0.07 * Math.sin(T * 9 + i * 2) * R; jaw = lerp(jaw, 1, R); }
      if (this.sh === i && scream > 0) { pit = lerp(pit, -1.0, scream); yaw += sd * 0.2 * scream; jaw = Math.max(jaw, scream); roll += sd * 0.4 * scream * Math.sin(this.scr * 18) * (1 - this.scr / 1.3); }
      // asleep: chin down, jaw slack, the head rolled to one side
      const sl = this.sh === i && scream > 0 ? s * (1 - scream) : s; pit = lerp(pit, 0.95, sl); yaw = lerp(yaw, sd * 0.35, sl); roll = lerp(roll, sd * 0.45, sl); jaw = lerp(jaw, 0.22, sl);
      const kk = [5, 7, 11][i], zz = [0.75, 0.62, 0.5][i], ky = fire || R > 0 || scream > 0 ? 16 : kk; L.y.go(yaw, dt, ky, zz); L.p.go(pit, dt, ky, zz); L.r.go(roll, dt, kk, 0.7); L.j.go(jaw, dt, lunge && a.ph === 2 ? 220 : 60, 0.55);
      for (let j = 0; j < 4; j++) { const wv = 0.025 * Math.sin(T * 1.3 + j * 0.7 + i * 2.1); o[`n${i}_${j}`].rotation.set(L.p.x * 0.12 + wv, L.y.x * 0.13, L.r.x * 0.14, 'YXZ'); }
      o['head' + i].rotation.set(L.p.x * 0.5, L.y.x * 0.46, L.r.x * 0.44, 'YXZ'); o['jaw' + i].rotation.set(clamp(L.j.x, -0.05, 1.2) * 0.72, 0, 0);
      this.maw[i] = clamp(L.j.x, 0, 1) * (1 - s) * (fire ? 1.6 : 1) + 0.12 * (1 - s);
    }
    // ---- the arms reach for points in front of him
    for (let s = 0; s < 2; s++) {
      const sd = s ? 1 : -1, t = this._t || (this._t = new V3()); let g = 0.35 + 0.25 * Math.sin(T * 1.7 + s * 2), kk = 26, zz = 0.55;
      t.set(sd * 110, -6 + 5 * Math.sin(T * 0.8 + s), 32 + 6 * Math.sin(T * 0.6 + s)); // at ease: forward and low, the claws flexing
      if (asleep) { t.set(sd * 64, -48, 34); g = 0.7; }
      else if (st === 'wake') { const u = ease((w.T - 1.4) / 0.9), v = ease((w.T - 2.7) / 0.4); t.set(sd * lerp(64, 146, u), lerp(-48, 40, u), lerp(34, 18, u)); g = lerp(0.7, -0.4, u); if (v > 0) { t.lerp(v3(sd * 120, 40, -40), v); } }
      else if (beaten) { t.set(sd * 84, -74, 24); g = 0.15; kk = 10; }
      else if (fire) { const h = ease(w.horn * 1.2), sh = a.i > 0 && a.t - a.last < 0.4; t.lerp(v3(sd * 150, 96, 6), h); g = lerp(g, -0.45, h); if (sh) { t.set(sd * 122, 58, 84); kk = 60; } }
      else if (flood) { if (a.ph === 0) { t.set(sd * 40, 4, 30); g = 0.95; kk = 40; } else if (a.ph === 1) { t.set(sd * 60, -2, 34); g = 1; kk = 60; } else { t.set(sd * 128, -26, 44); g = -0.3; } }
      else if (lunge) { if (a.ph === 0) { t.set(sd * 124, 76, -34); g = -0.4; } else if (a.ph === 1) { const u = clamp((a.t - a.t0) / 0.55, 0, 1); t.set(sd * 44, 8, 150); g = u > 0.6 ? 1.05 : -0.4; kk = 80; zz = 0.45; } }
      else if (reel && a.hit && a.t < 0.9) { t.set(sd * 150, 56, -22); g = -0.45; kk = 50; }
      if (R > 0 && !flood) { t.lerp(v3(sd * 140, 70, 10), R * 0.7); g = lerp(g, -0.45, R); }
      const h = this.hand[s].go(t, dt, kk, zz), gg = this.grip[s].go(g, dt, 30, 0.6);
      const qU = o['up' + s].quaternion, qL = o['fore' + s].quaternion; reach(SH(sd), EL(sd), WR(sd), h, v3(sd * 0.5, 0.15, -1), qU, qL);
      // the hand keeps its palm down and forward whatever the arm is doing, and bends at the wrist as the claws open and close
      _q.copy(qU).multiply(qL).invert(); _q2.setFromEuler(new THREE.Euler(-0.25 * gg + (lunge && a.ph === 1 ? -0.5 : 0) + (fire ? -0.4 * w.horn : 0), sd * 0.15, 0)); o['hand' + s].quaternion.copy(_q).multiply(_q2);
      for (let j = 0; j < 4; j++) { const sp = (j - 1.5) * 0.1 * (1 - clamp(gg, 0, 1)), fx = Math.sin(T * 2.3 + j * 1.3 + s) * 0.06; o[`f${s}_${j}a`].rotation.set(clamp(gg, -0.5, 1.1) * 0.8 + fx, 0, sd * sp); o[`f${s}_${j}b`].rotation.set(clamp(gg, -0.4, 1.1) * 0.9 + fx * 0.5, 0, 0); }
      o['th' + s].rotation.set(clamp(gg, -0.4, 1) * 0.6, -sd * 0.3 * clamp(gg, 0, 1), 0);
    }
    // ---- the legs hang under him, coil before he lunges, trail after, and brace on the ground when he comes down to it
    for (let s = 0; s < 2; s++) {
      const sd = s ? 1 : -1, t = this._u || (this._u = new V3()); let kk = 22;
      t.set(sd * 54, -136 + 3 * Math.sin(T * 0.7 + s * 1.7), -36 + 5 * Math.sin(T * 0.55 + s * 2.3));
      if (lunge) { if (a.ph === 0) t.set(sd * 48, -110, -4); else if (a.ph === 1) { t.set(sd * 44, -148, -84); kk = 40; } }
      if (reel && a.hit && a.t < 0.8) { t.set(sd * 66, -112, 14); kk = 45; } if (asleep || beaten) t.set(sd * 58, -116, 10);
      if (flood) t.x = sd * 66;
      // this foot's ground, in the pelvis's own frame near enough
      const g = gnd(t.x, t.y, t.z) + 30; if (t.y < g) { t.y = g; t.z += 6; }
      const f = this.foot[s].go(t, dt, kk, 0.6); // into the pelvis's own frame
      const pq = o.pelvis.quaternion, pv = o.pelvis.position, fl = f.clone().sub(pv).applyQuaternion(_qi.copy(pq).invert()).add(pv);
      const qU = o['thigh' + s].quaternion, qL = o['shin' + s].quaternion; reach(HIP(sd), KN(sd), HK(sd), fl, v3(sd * 0.25, 0.2, 1), qU, qL);
      _q.copy(pq).multiply(qU).multiply(qL).invert(); _q2.setFromEuler(new THREE.Euler(lunge && a.ph === 1 ? 0.6 : asleep || beaten ? -0.5 : 0.08 * Math.sin(T * 0.7 + s), 0, 0)); o['foot' + s].quaternion.copy(_q).multiply(_q2);
    }
    // ---- the tail: a slow wave down it, straight out behind when he lunges, a lash when he is hit, curled when he sleeps
    const lash = Math.max(0, 1 - this.scr / 1.4) * (this.scr >= 0 ? 1 : 0), amp = this.tl.go(1 + 2.2 * lash + (lunge ? 0.5 : 0) + R * 0.8, dt, 12, 0.7);
    for (let j = 0; j < 10; j++) { const u = j / 9; o['tail' + j].rotation.set((asleep || beaten ? 0.16 : lunge && a.ph === 1 ? -0.10 : 0.02) + Math.sin(T * 1.25 - j * 0.55) * 0.05 * amp, (asleep || beaten ? 0.14 : 0) + Math.sin(T * 0.85 - j * 0.45 + lash * 9) * (0.05 + 0.08 * u) * amp, 0, 'YXZ'); }
  }
}
