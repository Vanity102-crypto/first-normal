// The wolf of Cinder, how he is made. One smooth hide over a real dog's frame: a deep chest and a tucked waist, heavy shoulders and haunches,
// legs that stand on their toes with the dog's knee and hock, big paws, three necks out of one chest and three long wolf heads whose jaws open.
// The hide is not stacked shapes: it is one surface pulled over the bones like clay over an armature. The body is written as a sum of soft
// shapes (an egg for the ribs, cones for the legs and necks) blended into each other, and the skin is found where that sum crosses zero
// (surface nets). Each point of the skin then follows the bones it lies nearest, so a knee bends as a knee and not as two sticks.
// Hard things (horns, claws, teeth, spines, the iron on his necks) ride their bone whole. All of it is one mesh and one draw.
import * as THREE from './three.module.js';
const V3 = THREE.Vector3, Q4 = THREE.Quaternion, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k;
const v3 = (x, y, z) => new V3(x, y, z);

// ---------- his bones, at rest. Model units, ground at y 0, his front toward +z. [name, parent, x, y, z]
const SD = [-1, 1], NX = [-1, 0, 1];
const BONES = [['hips', null, 0, 90, -62], ['spine', 'hips', 0, 94, -22], ['chest', 'spine', 0, 98, 22]];
const NB = [[v3(-21, 102, 54), v3(-46, 113, 78), v3(-67, 119, 98)], [v3(0, 108, 60), v3(0, 135, 84), v3(0, 155, 103)], [v3(21, 102, 54), v3(46, 113, 78), v3(67, 119, 98)]]; // each neck: base, middle, the top where the skull sits
for (let i = 0; i < 3; i++) { const [b, m, a] = NB[i]; BONES.push([`na${i}`, 'chest', b.x, b.y, b.z], [`nb${i}`, `na${i}`, m.x, m.y, m.z], [`head${i}`, `nb${i}`, a.x, a.y, a.z], [`jaw${i}`, `head${i}`, a.x, a.y - 8, a.z + 7]); }
// fore leg: shoulder blade, the shoulder joint, elbow, wrist, the ball of the paw. Hind: hip, stifle (the dog knee), hock, the ball of the paw
const FL = (s) => ({ sc: v3(s * 20, 117, 32), sh: v3(s * 30, 78, 54), el: v3(s * 28, 49, 35), wr: v3(s * 27, 15, 46), pw: v3(s * 27, 6, 55) });
const HL = (s) => ({ hp: v3(s * 26, 86, -68), kn: v3(s * 30, 52, -50), hk: v3(s * 28, 27, -87), pw: v3(s * 28, 6, -77) });
for (const s of SD) { const f = FL(s), h = HL(s), n = s < 0 ? 'L' : 'R';
  BONES.push([`sc${n}`, 'chest', f.sc.x, f.sc.y, f.sc.z], [`hu${n}`, `sc${n}`, f.sh.x, f.sh.y, f.sh.z], [`fa${n}`, `hu${n}`, f.el.x, f.el.y, f.el.z], [`fp${n}`, `fa${n}`, f.wr.x, f.wr.y, f.wr.z], [`fw${n}`, `fp${n}`, f.pw.x, f.pw.y, f.pw.z]);
  BONES.push([`th${n}`, 'hips', h.hp.x, h.hp.y, h.hp.z], [`sh${n}`, `th${n}`, h.kn.x, h.kn.y, h.kn.z], [`mt${n}`, `sh${n}`, h.hk.x, h.hk.y, h.hk.z], [`hw${n}`, `mt${n}`, h.pw.x, h.pw.y, h.pw.z]); }
const TAIL = [v3(0, 97, -92), v3(0, 90, -118), v3(0, 77, -141), v3(0, 61, -158), v3(0, 46, -169)];
for (let i = 0; i < 4; i++) BONES.push([`t${i}`, i ? `t${i - 1}` : 'hips', TAIL[i].x, TAIL[i].y, TAIL[i].z]);
export const BI = Object.fromEntries(BONES.map((b, i) => [b[0], i]));
export const REST = BONES.map((b) => v3(b[2], b[3], b[4]));
export const PAR = BONES.map((b) => (b[1] == null ? -1 : BI[b[1]]));
export const HEAD = [0, 1, 2].map((i) => ({ a: NB[i][2], sc: i === 1 ? 1.42 : 1.24 })); // where each skull sits and how big it is
export const LEGS = { fore: FL, hind: HL };

// ---------- the soft shapes. e: an egg (centre, radii), c: a cone with round ends (a, ra, b, rb). k: how softly it melts into what came before. sub: carved away
const P = [], add = (o) => P.push(o);
const egg = (bone, c, r, k = 10) => add({ t: 'e', bone, c, r, k });
const cone = (bone, a, ra, b, rb, k = 8) => add({ t: 'c', bone, a, b, ra, rb, k });
const cut = (bone, c, r, k = 2) => add({ t: 'e', bone, c, r, k, sub: 1 });
// the trunk: ribs, the hump over the shoulders, the brisket, the loin, the haunches and croup
egg('chest', v3(0, 88, 24), v3(33, 31, 46), 0); egg('chest', v3(0, 107, 33), v3(24, 15, 30), 14); egg('chest', v3(0, 82, 57), v3(27, 25, 19), 12);
cone('spine', v3(0, 98, -2), 25, v3(0, 95, -48), 19, 16); egg('spine', v3(0, 101, -20), v3(17, 9, 30), 12);
egg('hips', v3(0, 90, -67), v3(26, 23, 25), 14); egg('hips', v3(0, 100, -60), v3(19, 10, 26), 12); cone('hips', v3(0, 96, -80), 14, v3(0, 97, -92), 10, 10);
// the ribs show a little through the hide along each side, and the belly line climbs to the waist
for (const s of SD) for (let j = 0; j < 4; j++) cone('chest', v3(s * 30, 102 - j * 2, 40 - j * 11), 4.5, v3(s * 28, 64 - j * 1, 28 - j * 9), 3.5, 7);
for (const s of SD) { const f = FL(s), h = HL(s);
  // shoulder blade and its muscle, the upper arm and the triceps behind it, the forearm, the pastern, the paw and its toes
  cone(`sc${s < 0 ? 'L' : 'R'}`, f.sc, 15, f.sh, 15, 12); egg(`sc${s < 0 ? 'L' : 'R'}`, v3(s * 30, 96, 44), v3(9, 20, 14), 8);
  const n = s < 0 ? 'L' : 'R';
  cone(`hu${n}`, f.sh, 15, f.el, 11, 9); cone(`hu${n}`, v3(s * 29, 74, 42), 13, v3(s * 28, 52, 33), 9, 8);
  cone(`fa${n}`, f.el, 11, f.wr, 7.5, 6); cone(`fa${n}`, v3(s * 28.5, 45, 40), 12, v3(s * 27.5, 27, 44), 8, 6); egg(`fa${n}`, v3(s * 28, 49, 33), v3(7, 7, 6), 4); // the point of the elbow
  cone(`fp${n}`, f.wr, 6.8, f.pw, 6.5, 4);
  egg(`fw${n}`, v3(s * 27, 6.5, 60), v3(15, 8, 15), 5); for (const [dx, dz] of [[-10, 8], [-3.5, 13], [3.5, 13], [10, 8]]) egg(`fw${n}`, v3(s * 27 + dx, 5, 60 + dz), v3(4.6, 5.6, 7), 1.6);
  // thigh and its great muscle, the second thigh down to the hock, the hock's point, the long bones of the foot, the paw
  cone(`th${n}`, h.hp, 20, h.kn, 12, 10); egg(`th${n}`, v3(s * 25, 74, -68), v3(14, 24, 21), 10); egg(`th${n}`, v3(s * 28, 68, -55), v3(9, 16, 10), 7);
  cone(`sh${n}`, h.kn, 11, h.hk, 6.5, 7); cone(`sh${n}`, v3(s * 29, 49, -62), 10.5, v3(s * 28, 31, -82), 6.5, 6);
  cone(`mt${n}`, h.hk, 6.5, h.pw, 6, 4); egg(`mt${n}`, v3(s * 28, 28.5, -91.5), v3(4.5, 5, 5), 3);
  egg(`hw${n}`, v3(s * 28, 6.2, -71), v3(13.5, 7.4, 14), 5); for (const [dx, dz] of [[-9, 7], [-3.2, 11], [3.2, 11], [9, 7]]) egg(`hw${n}`, v3(s * 28 + dx, 4.8, -71 + dz), v3(4.3, 5.2, 6.2), 1.6);
}
// the necks, thick and corded, a ruff where each leaves the chest
for (let i = 0; i < 3; i++) { const [b, m, a] = NB[i]; cone(`na${i}`, b.clone().add(v3(0, -4, -6)), 23, m, 16.5, 14); cone(`nb${i}`, m, 16.5, a, 12.5, 9); egg(`na${i}`, b.clone().add(v3(NX[i] * 4, 6, 2)), v3(17, 15, 15), 10); }
// the heads. In each head's own frame: x across, y up, z down the muzzle. The jaw hangs a little open at rest, so a mouth is really there
export const JAW0 = 0.24;
const hp = (i, x, y, z) => { const h = HEAD[i]; return h.a.clone().add(v3(x * h.sc, y * h.sc, z * h.sc)); };
for (let i = 0; i < 3; i++) { const h = `head${i}`, j = `jaw${i}`, s = HEAD[i].sc, P2 = (x, y, z) => hp(i, x, y, z);
  egg(h, P2(0, 6, 4), v3(13.5, 11.5, 15).multiplyScalar(s), 7); // the braincase
  cone(h, P2(0, -1, 13), 8.6 * s, P2(0, -3.8, 49), 3.9 * s, 5); cone(h, P2(0, 5, 14), 5.6 * s, P2(0, 0.2, 48), 2.9 * s, 3); // the muzzle and the bridge of the nose
  for (const x of [-1, 1]) { egg(h, P2(x * 9.5, -1, 11), v3(6.8, 7.6, 9).multiplyScalar(s), 4); cone(h, P2(x * 3.6, 7.2, 24), 1.9 * s, P2(x * 12, 13.5, 7), 3.4 * s, 2.5); // cheek, and the brow over the eye
    cone(h, P2(x * 8, 11, -1), 7.4 * s, P2(x * 16, 39, -9), 0.6 * s, 3); cone(h, P2(x * 13.5, 10, -4), 5 * s, P2(x * 16.4, 37, -9.5), 0.6 * s, 2.5); cut(h, P2(x * 12.4, 22, 2.2), v3(3.2, 10.5, 4.6).multiplyScalar(s), 1.5); } // ears, up and pricked
  egg(h, P2(0, -0.4, 50.5), v3(4.1, 3.3, 3.2).multiplyScalar(s), 1.6); // the nose
  for (const x of [-1, 1]) cut(h, P2(x * 9.2, 5.6, 18), v3(3.4, 2.2, 4.6).multiplyScalar(s), 1.4); // eye sockets
  // the jaw, hinged under the ear, a little open
  const c = Math.cos(JAW0), sn = Math.sin(JAW0), J = (x, y, z) => { const yy = y * c - z * sn, zz = y * sn + z * c; return P2(x, -8 + yy, 7 + zz); };
  cone(j, J(0, 0, 0), 7 * s, J(0, -2.6, 38), 3.3 * s, 1.2); for (const x of [-1, 1]) egg(j, J(x * 7, 1, 4), v3(5, 6, 8).multiplyScalar(s), 3);
}
// the tail, heavy at the root
for (let i = 0; i < 4; i++) cone(`t${i}`, TAIL[i], [10, 8.5, 7, 5.5][i], TAIL[i + 1], [8.5, 7, 5.5, 3][i], i ? 5 : 8);
export const PRIMS = P;

// ---------- distance to each shape
const _p = new V3();
function dPrim(o, x, y, z) {
  if (o.t === 'e') { const px = (x - o.c.x) / o.r.x, py = (y - o.c.y) / o.r.y, pz = (z - o.c.z) / o.r.z, k0 = Math.sqrt(px * px + py * py + pz * pz), qx = px / o.r.x, qy = py / o.r.y, qz = pz / o.r.z, k1 = Math.sqrt(qx * qx + qy * qy + qz * qz); return k1 > 1e-9 ? k0 * (k0 - 1) / k1 : -Math.min(o.r.x, o.r.y, o.r.z); }
  // a round cone (Inigo Quilez)
  const ax = o.a.x, ay = o.a.y, az = o.a.z, bx = o.b.x - ax, by = o.b.y - ay, bz = o.b.z - az, l2 = bx * bx + by * by + bz * bz, rr = o.ra - o.rb, a2 = l2 - rr * rr, il2 = 1 / l2, px = x - ax, py = y - ay, pz = z - az, yy = px * bx + py * by + pz * bz, zz = yy - l2;
  const cx = px * l2 - bx * yy, cy = py * l2 - by * yy, cz = pz * l2 - bz * yy, x2 = cx * cx + cy * cy + cz * cz, y2 = yy * yy * l2, z2 = zz * zz * l2, k = Math.sign(rr) * rr * rr * x2;
  if (Math.sign(zz) * a2 * z2 > k) return Math.sqrt(x2 + z2) * il2 - o.rb; if (Math.sign(yy) * a2 * y2 < k) return Math.sqrt(x2 + y2) * il2 - o.ra; return (Math.sqrt(x2 * a2 * il2) + yy * rr) * il2 - o.ra;
}
// the whole body. list: which shapes may matter here
function sdf(x, y, z, list) { let d = 1e9; for (const i of list) { const o = P[i], e = dPrim(o, x, y, z); if (o.sub) { const k = o.k, h = clamp(0.5 - 0.5 * (d + e) / k, 0, 1); d = lerp(d, -e, h) + k * h * (1 - h); } else if (o.k <= 0 || d > 1e8) d = Math.min(d, e); else { const k = o.k, h = Math.max(k - Math.abs(d - e), 0) / k; d = Math.min(d, e) - h * h * k * 0.25; } } return d; }
// a rough bound of each shape, to skip the far ones
const BND = P.map((o) => o.t === 'e' ? { c: o.c, r: Math.max(o.r.x, o.r.y, o.r.z) } : { c: o.a.clone().add(o.b).multiplyScalar(0.5), r: o.a.distanceTo(o.b) / 2 + Math.max(o.ra, o.rb) });

// ---------- the skin: surface nets over the sum, then weights to the bones
// in steps, so it can be spread over many frames (yield: a little done). buildHide runs it straight through
export function buildHide(h = 2.6) { const g = hideSteps(h); let r; do r = g.next(); while (!r.done); return r.value; }
export function* hideSteps(h = 2.6) {
  const lo = v3(-100, -4, -182), hi = v3(100, 208, 182), nx = Math.ceil((hi.x - lo.x) / h) + 1, ny = Math.ceil((hi.y - lo.y) / h) + 1, nz = Math.ceil((hi.z - lo.z) / h) + 1, B = 6;
  const F = new Float32Array(nx * ny * nz).fill(1e3), id = (i, j, k) => (k * ny + j) * nx + i, all = P.map((_, i) => i), live = new Uint8Array(nx * ny * nz);
  // blocks of 6 cells: only those near the skin are filled in, each with only the shapes that can reach it
  for (let bk = 0; bk < nz; bk += B) for (let bj = 0; bj < ny; bj += B) { yield 1; for (let bi = 0; bi < nx; bi += B) {
    const cx = lo.x + (bi + B / 2) * h, cy = lo.y + (bj + B / 2) * h, cz = lo.z + (bk + B / 2) * h, R = B * h * 0.87; let best = 1e9; const dd = BND.map((b, i) => { const d = Math.hypot(cx - b.c.x, cy - b.c.y, cz - b.c.z) - b.r; if (!P[i].sub) best = Math.min(best, d); return d; });
    if (best > R + 2) continue; const list = all.filter((i) => dd[i] < best + 2 * R + 16); const d0 = sdf(cx, cy, cz, list); if (Math.abs(d0) > R + 1.5) { if (d0 < 0) for (let k = bk; k <= Math.min(nz - 1, bk + B); k++) for (let j = bj; j <= Math.min(ny - 1, bj + B); j++) for (let i = bi; i <= Math.min(nx - 1, bi + B); i++) F[id(i, j, k)] = -1e3; continue; }
    for (let k = bk; k <= Math.min(nz - 1, bk + B); k++) for (let j = bj; j <= Math.min(ny - 1, bj + B); j++) for (let i = bi; i <= Math.min(nx - 1, bi + B); i++) { const q = id(i, j, k); if (live[q]) continue; live[q] = 1; F[q] = sdf(lo.x + i * h, lo.y + j * h, lo.z + k * h, list); }
  } }
  // one point per cell the skin passes through, at the mean of where it crosses the cell's edges
  const VI = new Int32Array(nx * ny * nz).fill(-1), pos = [], E = [[0, 1], [0, 2], [0, 4], [1, 3], [1, 5], [2, 3], [2, 6], [3, 7], [4, 5], [4, 6], [5, 7], [6, 7]], co = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]], g = new Float32Array(8);
  for (let k = 0; k < nz - 1; k++) { yield 1; for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let m = 0; for (let c = 0; c < 8; c++) { g[c] = F[id(i + co[c][0], j + co[c][1], k + co[c][2])]; if (g[c] < 0) m |= 1 << c; } if (m === 0 || m === 255) continue;
    let sx = 0, sy = 0, sz = 0, n = 0; for (const [a, b] of E) { const ga = g[a], gb = g[b]; if ((ga < 0) === (gb < 0)) continue; const t = ga / (ga - gb); sx += co[a][0] + (co[b][0] - co[a][0]) * t; sy += co[a][1] + (co[b][1] - co[a][1]) * t; sz += co[a][2] + (co[b][2] - co[a][2]) * t; n++; }
    VI[id(i, j, k)] = pos.length / 3; pos.push(lo.x + (i + sx / n) * h, lo.y + (j + sy / n) * h, lo.z + (k + sz / n) * h);
  } }
  const idx = []; for (let k = 1; k < nz - 1; k++) { if (k % 3 === 0) yield 1; for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const a = F[id(i, j, k)] < 0;
    if ((F[id(i + 1, j, k)] < 0) !== a) { const q = [VI[id(i, j - 1, k - 1)], VI[id(i, j, k - 1)], VI[id(i, j, k)], VI[id(i, j - 1, k)]]; if (q.every((v) => v >= 0)) a ? idx.push(q[0], q[1], q[2], q[0], q[2], q[3]) : idx.push(q[0], q[2], q[1], q[0], q[3], q[2]); }
    if ((F[id(i, j + 1, k)] < 0) !== a) { const q = [VI[id(i - 1, j, k - 1)], VI[id(i - 1, j, k)], VI[id(i, j, k)], VI[id(i, j, k - 1)]]; if (q.every((v) => v >= 0)) a ? idx.push(q[0], q[1], q[2], q[0], q[2], q[3]) : idx.push(q[0], q[2], q[1], q[0], q[3], q[2]); }
    if ((F[id(i, j, k + 1)] < 0) !== a) { const q = [VI[id(i - 1, j - 1, k)], VI[id(i, j - 1, k)], VI[id(i, j, k)], VI[id(i - 1, j, k)]]; if (q.every((v) => v >= 0)) a ? idx.push(q[0], q[1], q[2], q[0], q[2], q[3]) : idx.push(q[0], q[2], q[1], q[0], q[3], q[2]); }
  } }
  // the normal from the slope of the sum, and the bones from how near each shape is: the nearest wins, the next ones share where two meet
  const N = pos.length / 3, nor = new Float32Array(N * 3), si = new Uint16Array(N * 4), sw = new Float32Array(N * 4), e = 0.6, wb = new Float32Array(BONES.length);
  const top = [0, 0, 0, 0];
  for (let v = 0; v < N; v++) { if (v % 250 === 0) yield 1; const x = pos[v * 3], y = pos[v * 3 + 1], z = pos[v * 3 + 2], list = []; for (let i = 0; i < P.length; i++) { const b = BND[i]; if (Math.hypot(x - b.c.x, y - b.c.y, z - b.c.z) - b.r < 16) list.push(i); }
    const gx = sdf(x + e, y, z, list) - sdf(x - e, y, z, list), gy = sdf(x, y + e, z, list) - sdf(x, y - e, z, list), gz = sdf(x, y, z + e, list) - sdf(x, y, z - e, list), gl = Math.hypot(gx, gy, gz) || 1; nor[v * 3] = gx / gl; nor[v * 3 + 1] = gy / gl; nor[v * 3 + 2] = gz / gl;
    wb.fill(0); let dm = 1e9; const ds = list.map((i) => { const d = P[i].sub ? 1e9 : dPrim(P[i], x, y, z); dm = Math.min(dm, d); return d; });
    list.forEach((i, n) => { if (P[i].sub) return; const s = P[i].bone.startsWith('jaw') || P[i].bone.startsWith('head') ? 1.4 : 3.2; wb[BI[P[i].bone]] += Math.exp(-(ds[n] - dm) / s); });
    top.fill(-1); for (let b = 0; b < wb.length; b++) { if (wb[b] <= 0) continue; for (let j = 0; j < 4; j++) if (top[j] < 0 || wb[b] > wb[top[j]]) { top.splice(j, 0, b); top.length = 4; break; } }
    let tw = 0; for (const b of top) if (b >= 0) tw += wb[b]; top.forEach((b, n) => { si[v * 4 + n] = Math.max(0, b); sw[v * 4 + n] = b >= 0 ? wb[b] / (tw || 1) : 0; });
  }
  return { pos: new Float32Array(pos), nor, idx, si, sw };
}

// ---------- the hard parts. Each is a list of triangles on one bone. kind: 1 horn, 2 claw or tooth, 3 eye, 4 iron, 5 spine, 6 mouth's inside
// a tube along a curve that thins to a point, its normals smooth. Each point knows how far along it is (aQ), which the heat climbs
function sweep(pts, r0, r1, n = 7, m = 16, pw = 1, flat = 1) {
  const c = new THREE.CatmullRomCurve3(pts), F = c.computeFrenetFrames(m, false), P2 = [], Nn = [], Q = [], I = [];
  for (let i = 0; i <= m; i++) { const u = i / m, o = c.getPointAt(u), r = Math.max(0.05, lerp(r0, r1, Math.pow(u, pw))); for (let j = 0; j < n; j++) { const a = j / n * Math.PI * 2, dx = Math.cos(a), dy = Math.sin(a) * flat, nn = F.normals[i].clone().multiplyScalar(dx).addScaledVector(F.binormals[i], dy); P2.push(o.x + nn.x * r, o.y + nn.y * r, o.z + nn.z * r); const nm = F.normals[i].clone().multiplyScalar(dx * flat).addScaledVector(F.binormals[i], Math.sin(a)).normalize(); Nn.push(nm.x, nm.y, nm.z); Q.push(u); } }
  for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) { const a = i * n + j, b = i * n + (j + 1) % n; I.push(a, a + n, b, b, a + n, b + n); }
  return { P: P2, N: Nn, Q, I };
}
function blob(c, r, n = 8) { const g = new THREE.SphereGeometry(1, n, Math.max(4, n >> 1)); g.scale(r.x, r.y, r.z).translate(c.x, c.y, c.z); const p = g.attributes.position.array, nn = g.attributes.normal.array; return { P: [...p], N: [...nn], Q: new Array(p.length / 3).fill(0), I: [...g.index.array] }; }
function ring(c, ax, R, r, n = 20, m = 6) { const g = new THREE.TorusGeometry(R, r, m, n); g.lookAt(ax.clone().normalize()); g.translate(c.x, c.y, c.z); const p = g.attributes.position.array, nn = g.attributes.normal.array; return { P: [...p], N: [...nn], Q: new Array(p.length / 3).fill(0.5), I: [...g.index.array] }; }

export function buildHard() { const g = hardSteps(); let r; do r = g.next(); while (!r.done); return r.value; }
// the same a little at a time, like the hide and the coat
export function* hardSteps() {
  const out = [], put = (bone, kind, g, h = -1) => out.push({ bone, kind, g, h }), C = (a) => new THREE.CatmullRomCurve3(a);
  for (let i = 0; i < 3; i++) { const P2 = (x, y, z) => hp(i, x, y, z), h = `head${i}`, j = `jaw${i}`, s = HEAD[i].sc;
    // horns: each head a pair that sweeps back off the brow and curls up and forward, like a ram's but sharper. The middle one also has a blade between them
    for (const x of [-1, 1]) yield put(h, 1, sweep([P2(x * 6, 13, 3), P2(x * 13, 21, -8), P2(x * 23, 29, -14), P2(x * 30, 42, -8), P2(x * 26, 55, 6)], 4.8 * s, 0.25, 8, 18, 1.2), i);
    if (i === 1) put(h, 1, sweep([P2(0, 13, 13), P2(0, 25, 9), P2(0, 42, 4), P2(0, 66, 2)], 6.2, 0.15, 6, 12, 1.1, 0.4), i);
    yield; // eyes, set into their sockets and a little slanted
    for (const x of [-1, 1]) { const c0 = P2(x * 7.7, 5.7, 18.4), e = blob(v3(0, 0, 0), v3(2.5 * s, 1.35 * s, 3.9 * s), 12), o = new V3(), rt = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.5, -x * 0.3, 0)); for (const A of [e.P, e.N]) for (let k = 0; k < A.length; k += 3) { o.fromArray(A, k).applyQuaternion(rt); if (A === e.P) o.add(c0); o.toArray(A, k); } put(h, 3, e, i); }
    // teeth: the long ones at the corners, a row of small ones behind
    const c = Math.cos(JAW0), sn = Math.sin(JAW0), J = (x, y, z) => { const yy = y * c - z * sn, zz = y * sn + z * c; return P2(x, -8 + yy, 7 + zz); };
    for (const x of [-1, 1]) { yield; put(h, 2, sweep([P2(x * 3.6, -6.2, 44), P2(x * 3.9, -11.5, 44.6), P2(x * 3.5, -16.5, 43.2)], 1.5 * s, 0.1, 5, 4), i); put(j, 2, sweep([J(x * 3.6, 2.5, 30), J(x * 3.8, 6.5, 30.5), J(x * 3.4, 9.5, 29.8)], 1.1 * s, 0.1, 5, 4), i);
      for (let k = 0; k < 4; k++) { put(h, 2, sweep([P2(x * (5.6 + k * 0.4), -6, 34 - k * 5), P2(x * (5.6 + k * 0.4), -9, 34 - k * 5)], 0.9 * s, 0.1, 4, 2), i); put(j, 2, sweep([J(x * (4.6 + k * 0.5), 2.5, 25 - k * 5), J(x * (4.6 + k * 0.5), 5, 25 - k * 5)], 0.8 * s, 0.1, 4, 2), i); } }
    yield; // the inside of the mouth: a dark tongue and throat that light up red before he breathes
    put(j, 6, blob(J(0, 3, 16), v3(5.5 * s, 2.4 * s, 14 * s), 10), i); put(h, 6, blob(P2(0, -6.5, 24), v3(5.5 * s, 2.2 * s, 17 * s), 10), i);
    // an iron collar at the root of each neck, spiked, with the ring the chain is fixed to
    const b = NB[i][0], m = NB[i][1], ax = m.clone().sub(b).normalize(), cc = b.clone().lerp(m, 0.42); put(`na${i}`, 4, ring(cc, ax, 18.5, 2.6, 22, 6), i);
    yield; for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2 + 0.3, side = v3(1, 0, 0).applyAxisAngle(ax, 0), u = side.clone().applyAxisAngle(ax, a), q = cc.clone().addScaledVector(u, 19); put(`na${i}`, 4, sweep([q, q.clone().addScaledVector(u, 9)], 2.2, 0.1, 5, 2), i); }
    put(`na${i}`, 4, ring(cc.clone().add(v3(NX[i] * 6, -17, 8)), v3(1, 0, 0), 5, 1.6, 12, 5), i);
    yield; // spines down the back of each neck
    for (let k = 0; k < 4; k++) { const u = 0.2 + k * 0.22, q = b.clone().lerp(NB[i][2], u).add(v3(0, 13 - k * 1.5, -9)), d = v3(NX[i] * 0.2, 0.8, -0.6).normalize(); put(k < 2 ? `na${i}` : `nb${i}`, 5, sweep([q, q.clone().addScaledVector(d, 10 - k), q.clone().addScaledVector(d, 18 - k * 2).add(v3(0, 0, -4))], 2.8, 0.1, 5, 4)); }
  }
  // spines down the back, tallest over the shoulders, then down the tail
  const back = [[0, 121, 44, 'chest', 22], [0, 123, 30, 'chest', 26], [0, 121, 16, 'chest', 24], [0, 116, 2, 'spine', 20], [0, 111, -12, 'spine', 17], [0, 108, -26, 'spine', 15], [0, 109, -40, 'hips', 15], [0, 111, -54, 'hips', 16], [0, 109, -68, 'hips', 13], [0, 104, -82, 'hips', 10]];
  for (const [x, y, z, b, L] of back) { yield; const q = v3(x, y - 3, z), d = v3(0, 0.82, -0.57); put(b, 5, sweep([q, q.clone().addScaledVector(d, L * 0.55).add(v3(0, 0, -1)), q.clone().addScaledVector(d, L).add(v3(0, -2, -5))], L * 0.17, 0.12, 6, 6)); }
  for (let i = 0; i < 4; i++) for (const u of [0.3, 0.8]) { yield; const q = TAIL[i].clone().lerp(TAIL[i + 1], u), r = [8.5, 7, 5.5, 4][i]; put(`t${i}`, 5, sweep([q.clone().add(v3(0, r - 1.5, 0)), q.clone().add(v3(0, r + 5 - i, -6)), q.clone().add(v3(0, r + 7 - i, -12))], 1.8 - i * 0.25, 0.1, 5, 4)); }
  // the shoulders and haunches each carry a short ridge of blades, like the plates on the pictures
  for (const s of SD) { const n = s < 0 ? 'L' : 'R'; for (let k = 0; k < 3; k++) { yield; const q = v3(s * 36, 98 - k * 9, 46 - k * 6), d = v3(s * 0.7, 0.5, -0.5).normalize(); put(`sc${n}`, 5, sweep([q, q.clone().addScaledVector(d, 9), q.clone().addScaledVector(d, 15).add(v3(0, -1, -3))], 2.6, 0.1, 5, 4)); }
    for (let k = 0; k < 3; k++) { yield; const q = v3(s * 39, 88 - k * 8, -62 + k * 4), d = v3(s * 0.75, 0.45, -0.5).normalize(); put(`th${n}`, 5, sweep([q, q.clone().addScaledVector(d, 8), q.clone().addScaledVector(d, 13).add(v3(0, -1, -3))], 2.3, 0.1, 5, 4)); }
    put(`fa${n}`, 5, sweep([v3(s * 28, 50, 28), v3(s * 28.5, 49, 21), v3(s * 29, 45, 14)], 2.4, 0.1, 5, 4)); // a spur off the elbow
    // claws, curved down into the ground, and the dew claw higher up
    for (const [dx, dz] of [[-10, 8], [-3.5, 13], [3.5, 13], [10, 8]]) { yield; const a = v3(s * 27 + dx * 1.03, 6.4, 64 + dz), b = a.clone().add(v3(dx * 0.16, 1.2, 9)), c = a.clone().add(v3(dx * 0.26, -5.8, 17)); put(`fw${n}`, 2, sweep([a, b, c], 3.3, 0.12, 6, 8)); }
    for (const [dx, dz] of [[-9, 7], [-3.2, 11], [3.2, 11], [9, 7]]) { yield; const a = v3(s * 28 + dx * 1.03, 6, -67 + dz), b = a.clone().add(v3(dx * 0.14, 1, 7.5)), c = a.clone().add(v3(dx * 0.22, -5.4, 14)); put(`hw${n}`, 2, sweep([a, b, c], 2.9, 0.12, 6, 8)); }
    put(`fp${n}`, 2, sweep([v3(s * 31.5, 14, 48), v3(s * 33, 12, 52), v3(s * 33, 9, 53.5)], 1.4, 0.1, 5, 4));
  }
  // the ring on his back the gate's chain is made fast to
  put('spine', 4, ring(v3(0, 120, -10), v3(0, 0, 1), 7, 2, 14, 6));
  void C; return out;
}

// ---------- the coat: overlapping blades of black glass that lie the way a wolf's fur lies, long in the ruff and over the shoulders, along the back
// and the tail, short on the legs, none on the muzzle, the belly or the paws. Each grows from one point of the hide and moves with it.
// They are what breaks his outline into a pelt, and their flat faces are what catches the light. H: the hide
export function buildCoat(H) { const g = coatSteps(H); let r; do r = g.next(); while (!r.done); return r.value; }
// the same a little at a time, so no frame has to wait for it
export function* coatSteps(H) {
  let sd = 77; const R = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; }, n = H.pos.length / 3, ord = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [ord[i], ord[j]] = [ord[j], ord[i]]; }
  const P2 = [], Nn = [], K2 = [], RT = [], I = [], cell = 9, G = new Map(), key = (x, y, z) => `${Math.floor(x / cell)},${Math.floor(y / cell)},${Math.floor(z / cell)}`, p = v3(), N = v3(), t = v3(), sde = v3(), q = v3();
  const at = (a, b, c) => p.clone().addScaledVector(sde, a).addScaledVector(t, b).addScaledVector(N, c);
  let cnt = 0; for (const v of ord) { if (++cnt % 100 === 0) yield 0; p.fromArray(H.pos, v * 3); N.fromArray(H.nor, v * 3); let b = 0; for (let k = 1; k < 4; k++) if (H.sw[v * 4 + k] > H.sw[v * 4 + b]) b = k; const nm = BONES[H.si[v * 4 + b]][0], g = nm.slice(0, 2); let L = 0, lift = 0.22, wd = 0.42;
    if (g === 'fw' || g === 'hw') { if (N.y < -0.35 || p.y < 5) continue; t.set(0, -0.35, 1); L = 6.5; lift = 0.2; wd = 0.6; }
    else if (nm.startsWith('head')) { const i = +nm[4], h = HEAD[i], x = (p.x - h.a.x) / h.sc, y = (p.y - h.a.y) / h.sc, z = (p.z - h.a.z) / h.sc; if (nm.length < 5) continue; const ey = Math.hypot(Math.abs(x) - 8.6, y - 5.8, (z - 18.4) * 0.6);
      if (z > 47 || ey < 4.2 || y > 17 || (z > 12 && N.y < -0.45)) continue; const bk = clamp((47 - z) / 42, 0, 1); L = lerp(5.5, y > 6 ? 10 : 15, bk * bk) * h.sc; t.set(Math.sign(x) * 0.35 * bk, z < 8 && y < -2 ? -0.5 : 0.06, -1); lift = lerp(0.1, 0.42, bk * bk); wd = lerp(0.62, 0.36, bk); }
    else if (nm.startsWith('jaw')) { if (N.y > -0.1) continue; t.set(0, -0.35, -1); L = 9; lift = 0.3; }
    else if (g === 'na' || g === 'nb') { const i = +nm[2], [B, , A] = NB[i]; t.copy(B).sub(A).normalize(); const under = N.y < -0.25; if (under) t.y -= 0.5; L = g === 'na' ? 25 : 20; if (under) L *= 0.8; lift = 0.5; }
    else if (g === 't0' || g === 't1' || g === 't2' || g === 't3') { const i = +nm[1]; t.copy(TAIL[i + 1]).sub(TAIL[i]).normalize(); L = 19 - i; lift = 0.45; wd = 0.34; }
    else if (nm === 'chest') { const top = p.y > 100 ? 1 : 0; t.set(0, N.z > 0.45 ? -1.2 : -0.35, N.z > 0.45 ? -0.2 : -1); L = top ? 24 : N.z > 0.45 ? 18 : p.y < 72 ? 11 : 13; lift = top ? 0.42 : 0.24; }
    else if (nm === 'spine' || nm === 'hips') { const top = N.y > 0.55; t.set(0, -0.3, -1); L = top ? 19 : N.y < -0.45 ? 14 : 12; lift = top ? 0.36 : 0.2; }
    else if (g === 'sc' || g === 'hu') { t.set(0, -0.75, -0.7); L = g === 'sc' ? 17 : 12; lift = 0.26; }
    else if (g === 'th') { t.set(0, -0.8, -0.6); L = 14; lift = 0.26; }
    else if (g === 'fa' || g === 'sh') { if (p.y < 20) continue; const bk = N.z < -0.3; t.set(0, -1, bk ? -0.7 : -0.15); L = bk ? 10 : 6; lift = bk ? 0.42 : 0.14; }
    else if (g === 'mt') { if (N.z > -0.2) continue; t.set(0, -1, -0.5); L = 8; lift = 0.4; } else continue;
    // room for it: none closer than about half its length
    const gap = L * 0.25, cx = Math.floor(p.x / cell), cy = Math.floor(p.y / cell), cz = Math.floor(p.z / cell); let ok = true; for (let a = -1; a < 2 && ok; a++) for (let c = -1; c < 2 && ok; c++) for (let d = -1; d < 2 && ok; d++) { const l = G.get(`${cx + a},${cy + c},${cz + d}`); if (l) for (const o of l) if (o.distanceToSquared(p) < gap * gap) { ok = false; break; } } if (!ok) continue; const kk = key(p.x, p.y, p.z); G.has(kk) ? G.get(kk).push(p.clone()) : G.set(kk, [p.clone()]);
    L *= 0.55 + 0.35 * R(); t.x += (R() - 0.5) * 0.35; t.y += (R() - 0.5) * 0.25; t.addScaledVector(N, -t.dot(N)); if (t.lengthSq() < 0.02) continue; t.normalize(); sde.crossVectors(t, N).normalize(); const w = L * wd * (0.85 + 0.3 * R()), lf = L * lift * (0.75 + 0.5 * R()), id = R(), bow = (R() - 0.5) * w * 0.5;
    const rl = at(-w * 0.42, -L * 0.08, -1.2), rr = at(w * 0.42, -L * 0.08, -1.2), rc = at(0, -L * 0.1, w * 0.12), ml = at(-w * 0.5 + bow * 0.4, L * 0.42, lf * 0.3), mr = at(w * 0.5 + bow * 0.4, L * 0.42, lf * 0.3), mc = at(bow * 0.4, L * 0.45, lf * 0.3 + w * 0.24), tp = at(bow, L, lf);
    for (const [a, c, d, e] of [[rl, rc, ml, mc], [rc, rr, mc, mr]]) { const o = P2.length / 3, nn = q.copy(c).sub(a).cross(d.clone().sub(a)).normalize(); if (nn.dot(N) < 0) nn.negate(); const fl = nn.clone(); for (const [vv, u] of [[a, 0], [c, 0], [d, 0.45], [e, 0.45], [tp, 1]]) { P2.push(vv.x, vv.y, vv.z); Nn.push(fl.x, fl.y, fl.z); K2.push(7, id, u); RT.push(v); } I.push(o, o + 1, o + 2, o + 1, o + 3, o + 2, o + 2, o + 3, o + 4); }
  }
  return { P: P2, N: Nn, K: K2, root: RT, I };
}

// ---------- the rig: bones, the skin over them, and how he stands, steps and looks
const _q = new Q4(), _q2 = new Q4(), _e = new THREE.Euler(), _a = new V3(), _b = new V3(), _c = new V3(), _m = new THREE.Matrix4();
const AX = new V3(1, 0, 0), qx = (a, o = new Q4()) => o.setFromAxisAngle(AX, a);
const eu = (x, y, z, o = new Q4()) => o.setFromEuler(_e.set(x, y, z, 'YXZ'));
export const PAWS = ['fwL', 'fwR', 'hwL', 'hwR'], PAIR = [1, 0, 3, 2];
export class WolfRig {
  // his skin, the hard parts and the coat put together as one mesh, a piece at a time
  static *geoSteps() {
    const H = WolfRig.hide || (WolfRig.hide = buildHide()), K = WolfRig.hard || (WolfRig.hard = buildHard()), F = WolfRig.coat || (WolfRig.coat = buildCoat(H));
    let n = H.pos.length / 3; for (const o of K) n += o.g.P.length / 3; n += F.root.length;
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), si = new Uint16Array(n * 4), sw = new Float32Array(n * 4), kd = new Float32Array(n * 3); let ni = H.idx.length + F.I.length; for (const o of K) ni += o.g.I.length; const idx = new Uint32Array(ni); idx.set(H.idx); let at = H.idx.length; yield 0;
    pos.set(H.pos); nor.set(H.nor); si.set(H.si); sw.set(H.sw); let v = H.pos.length / 3; for (let i = 0; i < v; i++) kd[i * 3 + 1] = -1;
    for (const o of K) { const b = BI[o.bone], m = o.g.P.length / 3; for (let i = 0; i < m; i++) { pos.set(o.g.P.slice(i * 3, i * 3 + 3), (v + i) * 3); nor.set(o.g.N.slice(i * 3, i * 3 + 3), (v + i) * 3); si[(v + i) * 4] = b; sw[(v + i) * 4] = 1; kd[(v + i) * 3] = o.kind; kd[(v + i) * 3 + 1] = o.h; kd[(v + i) * 3 + 2] = o.g.Q[i]; } for (const j of o.g.I) idx[at++] = v + j; v += m; yield 0; }
    pos.set(F.P, v * 3); nor.set(F.N, v * 3); kd.set(F.K, v * 3); yield 0; for (let i = 0; i < F.root.length; i++) { const h = F.root[i]; for (let k = 0; k < 4; k++) { si[(v + i) * 4 + k] = H.si[h * 4 + k]; sw[(v + i) * 4 + k] = H.sw[h * 4 + k]; } if (i % 6000 === 5999) yield 0; } for (const j of F.I) idx[at++] = v + j; yield 0;
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('aR', new THREE.BufferAttribute(pos.slice(), 3)); g.setAttribute('aK', new THREE.BufferAttribute(kd, 3));
    g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4)); g.setIndex(new THREE.BufferAttribute(idx, 1)); g.boundingSphere = new THREE.Sphere(new V3(0, 80, -10), 260); return g; }
  // mat: a material made for a skinned mesh (warden.js). The hide is built once, the first time a wolf is made
  constructor(mat) { if (!WolfRig.geo) { const it = WolfRig.geoSteps(); let r; do r = it.next(); while (!r.done); WolfRig.geo = r.value; } const g = WolfRig.geo, nB = BONES.length;
    this.bones = BONES.map((b, i) => { const o = new THREE.Bone(); o.name = b[0]; const p = PAR[i]; o.position.copy(REST[i]).sub(p < 0 ? _a.set(0, 0, 0) : REST[p]); return o; });
    this.bones.forEach((o, i) => { if (PAR[i] >= 0) this.bones[PAR[i]].add(o); });
    const mesh = this.mesh = new THREE.SkinnedMesh(g, mat); mesh.frustumCulled = false; mesh.add(this.bones[0]); mesh.updateMatrixWorld(true); mesh.bind(new THREE.Skeleton(this.bones));
    this.o = { body: this.bones[BI.chest] }; this.Q = REST.map(() => new Q4()); this.P = REST.map((p) => p.clone()); this.nB = nB;
    this.feet = PAWS.map((nm) => ({ b: BI[nm], w: null, st: null, up: 0, lift: 0 })); this.t = 0; this.step = null; this.air = 0;
  }
  // a point on him at rest, carried by its bone, in the world
  world(name, p, out = new V3()) { const b = typeof name === 'number' ? name : BI[name]; return out.copy(p).sub(REST[b]).applyMatrix4(this.bones[b].matrixWorld); }
  // the world's origin has moved on by d (view.js rebase): the places his paws stand on move with it, or he would hang in the air with his legs folded until he had stepped all the way back to them
  shift(d) { for (const f of this.feet) for (const v of [f.w, f.cur, f.st?.a, f.st?.b]) if (v) v.z += d; }
  // where a bone is now, in the world
  at(name, out = new V3()) { return out.setFromMatrixPosition(this.bones[BI[name]].matrixWorld); }
  // set bone b to model rotation q, and carry its children's model positions along
  put(b, q) { this.Q[b].copy(q); const ch = this.kids || (this.kids = REST.map((_, i) => PAR.map((p, j) => (p === i ? j : -1)).filter((j) => j >= 0))); for (const c of ch[b]) this.P[c].copy(REST[c]).sub(REST[b]).applyQuaternion(q).add(this.P[b]); }
  inh(b) { return PAR[b] < 0 ? _q2.identity() : _q2.copy(this.Q[PAR[b]]); }
  // turn bone b, from the way it would hang off its parent, the shortest way round so that child c lies toward point t
  aim(b, c, t, k = 1) { const qi = this.inh(b).clone(), d0 = _a.copy(REST[c]).sub(REST[b]).applyQuaternion(qi).normalize(), d1 = _b.copy(t).sub(this.P[b]).normalize(); _q.setFromUnitVectors(d0, d1); if (k < 1) _q.slerp(new Q4(), 1 - k); this.put(b, _q.multiply(qi)); }
  // two bones from a to t, the middle joint bending toward pole. Returns the middle joint
  ik(a, la, lb, t, pole) { const d = _c.copy(t).sub(a), L = clamp(d.length(), Math.abs(la - lb) + 0.5, la + lb - 0.05); d.normalize(); const ca = (la * la + L * L - lb * lb) / (2 * la * L), sa = Math.sqrt(Math.max(0, 1 - ca * ca)), pp = pole.clone().addScaledVector(d, -pole.dot(d)).normalize(); return a.clone().addScaledVector(d, la * ca).addScaledVector(pp, la * sa); }
  // I: what he is doing (warden.js). M: his root, model to world. gr(x, z): the ground under a model point, in model y
  pose(I, dt, M, gr) {
    this.t += dt; const B = this.bones, Q = this.Q, P = this.P, R = REST, bi = BI;
    // the trunk
    // his weight goes over the feet that are down: the side whose paw is off the ground drops, and the shoulders and hips swing against each other
    let sx = 0, sr = 0, tw = 0, dp = 0; if (I.air < 0.5) this.feet.forEach((f, k) => { if (!f.st) return; const u = Math.sin(Math.PI * f.st.t), sd = k % 2 ? 1 : -1; sx -= sd * u * 5.5; sr += sd * u * 0.045; tw += sd * u * (k < 2 ? 0.05 : -0.05); dp += u; });
    const W = this.wt || (this.wt = [0, 0, 0, 0, 0]), wk = 1 - Math.exp(-dt * 5); [sx, sr, tw, dp].forEach((v, i) => { W[i] += (v - W[i]) * wk; }); W[4] *= Math.exp(-dt * 3.2); // W[4]: how hard a paw has just come down, taken up in his shoulders
    I.hip.x += W[0]; I.hip.y -= W[3] * 2.2 + W[4] * 7; I.roll += W[1]; I.twist += W[2]; I.bend += W[4] * 0.05;
    P[0].copy(R[0]).add(I.hip); this.put(0, eu(I.pitch, I.twist, I.roll));
    this.put(bi.spine, eu(I.bend * 0.5, I.twist * 0.6 - W[2] * 2.2, -I.roll * 0.3 - W[1] * 0.6, new Q4()).premultiply(Q[0]));
    this.put(bi.chest, eu(I.bend * 0.5 + I.chest, I.twist * 0.6 + W[2] * 2.6, -I.roll * 0.4 + W[1] * 1.1, new Q4()).premultiply(Q[bi.spine]));
    // the necks and heads: each turns a part of the way, the head the rest. Then a nod of its own, and the jaw
    for (let i = 0; i < 3; i++) { const na = bi[`na${i}`], nb = bi[`nb${i}`], hd = bi[`head${i}`], jw = bi[`jaw${i}`];
      for (const b of [na, nb, hd]) this.put(b, this.inh(b).clone()); // hang as at rest first, to see where the head would point
      const fw = _a.set(0, -0.18, 1).normalize().applyQuaternion(Q[hd]), to = _b.copy(I.look[i]).sub(P[hd]).normalize(); const r = new Q4().setFromUnitVectors(fw, to), wk = I.lookW[i];
      const lim = (q, m) => { const ang = 2 * Math.acos(clamp(Math.abs(q.w), 0, 1)); return ang > m ? new Q4().slerp(q, m / ang) : q; }; const rr = lim(r, 1.5).slerp(new Q4(), 1 - wk);
      const qc = Q[bi.chest].clone(), np = eu(I.neck[i] * 0.5, 0, 0, new Q4()), np2 = np.clone().multiply(np); // each part of the neck turns a share of the way, the skull all of it
      this.put(na, new Q4().slerp(rr, 0.32).multiply(qc).multiply(np)); this.put(nb, new Q4().slerp(rr, 0.62).multiply(qc).multiply(np2)); this.put(hd, rr.clone().multiply(qc).multiply(np2).multiply(eu(I.nod[i], 0, I.tilt[i], new Q4())));
      this.put(jw, qx(-JAW0 + I.jaw[i] * 0.78 + 0.04 * Math.sin(this.t * 9 + i) * I.jaw[i]).premultiply(Q[hd])); }
    // the tail
    for (let i = 0; i < 4; i++) { const b = bi[`t${i}`], w = Math.sin(this.t * I.wagF - i * 0.7) * I.wag * (0.3 + i * 0.25); this.put(b, eu(I.tail + i * I.tailC, w, 0, new Q4()).premultiply(this.inh(b).clone())); }
    // the feet. Each stands where it was put down until it has been left too far behind, then steps, two at most at once and never two of a pair
    const Mi = _m.copy(M).invert(), home = (f) => { const b = this.feet[f].b, hx = f < 2 ? I.wide : I.wideH; return _c.set(R[b].x * hx, 0, R[b].z).applyMatrix4(M).clone(); };
    const T = [], ground = I.air < 0.5; this.air = I.air;
    this.feet.forEach((f, k) => { const front = k < 2, lift = front ? I.front : 0, hw = home(k);
      if (!f.w || Math.hypot(f.w.x - hw.x, f.w.z - hw.z) > 1500 && ground && !f.up) { f.w = hw.clone(); f.st = null; } // set down somewhere new
      if (!ground) { f.st = null; f.up = 1; } // in the air: the feet go where the pose says, and are put down where they are when he lands
      else if (lift > 0.02) { f.st = null; f.up = Math.max(f.up, lift); }
      else { if (f.up > 0) { f.up = 0; f.w.copy(f.cur || hw); f.w.y = 0; this.onStep?.(k, f.w, I.slam || 1); } // put down hard
        if (f.st) { f.st.t += dt / f.st.T; if (f.st.t >= 1) { f.w.copy(f.st.b); f.st = null; W[4] = Math.min(1, W[4] + 0.55); this.onStep?.(k, f.w, 0.35 + 0.4 * I.heavy); } }
        else { const far = Math.hypot(f.w.x - hw.x, f.w.z - hw.z), busy = this.feet.filter((o) => o.st).length; if (far > I.stride && busy < (I.walk ? 1 : 2) && !this.feet[PAIR[k]].st && !(I.walk && this.feet.some((o, j) => j !== k && !o.st && Math.hypot(o.w.x - home(j).x, o.w.z - home(j).z) > far + 1))) { const v = I.vel || _a.set(0, 0, 0), T2 = I.stepT; f.st = { a: f.w.clone(), b: hw.clone().addScaledVector(v, T2 * 0.6), t: 0, T: T2 }; } } }
      // where the foot is now, in his own frame
      let w; if (f.st) { const u = f.st.t, e = u * u * (3 - 2 * u); w = f.st.a.clone().lerp(f.st.b, e); w.y = 0; } else w = f.w.clone();
      const m = w.clone().applyMatrix4(Mi); m.y = gr(m.x, m.z) + 0; let up = f.st ? Math.pow(Math.sin(Math.PI * Math.pow(f.st.t, 1.25)), 0.8) * I.stepH : 0, curl = f.st ? Math.sin(Math.PI * f.st.t) : 0;
      if (!ground || lift > 0.02) { const pr = R[f.b], tk = front ? I.tuckF : I.tuckH, kk = ground ? lift : 1; const want = _a.set(pr.x * (front ? I.wide : I.wideH), pr.y + tk.y, pr.z + tk.z).add(I.hip); if (!ground) m.copy(want); else m.lerp(want, kk); curl = Math.max(curl, kk * (front ? 0.9 : 0.4)); up = 0; f.cur = m.clone().applyMatrix4(M); }
      m.y += up + R[f.b].y; T.push([m, curl]); });
    // fore legs: the blade swings with the stride, the elbow bends back. Hind: the stifle bends forward and the hock back
    for (let k = 0; k < 4; k++) { const n = k % 2 ? 'R' : 'L', [t, curl] = T[k];
      if (k < 2) { const sc = bi[`sc${n}`], hu = bi[`hu${n}`], fa = bi[`fa${n}`], fp = bi[`fp${n}`], fw = bi[`fw${n}`];
        const sw = clamp((t.z - R[fw].z - I.hip.z) / 60, -0.5, 0.5) * 0.35; this.put(sc, qx(sw).premultiply(Q[bi.chest]));
        const pv = _a.copy(R[fw]).sub(R[fp]).applyQuaternion(qx(curl * 1.3)), wr = t.clone().sub(pv), el = this.ik(P[hu].clone(), R[fa].distanceTo(R[hu]), R[fp].distanceTo(R[fa]), wr, v3(0, -0.15, -1).applyQuaternion(Q[bi.chest]));
        this.aim(hu, fa, el); this.aim(fa, fp, wr); this.aim(fp, fw, t); this.put(fw, qx(curl * 1.1 + I.pawP)); }
      else { const th = bi[`th${n}`], sh = bi[`sh${n}`], mt = bi[`mt${n}`], hw = bi[`hw${n}`];
        const mv = _a.copy(R[hw]).sub(R[mt]).applyQuaternion(qx(-curl * 0.5)), hk = t.clone().sub(mv), kn = this.ik(P[th].clone(), R[sh].distanceTo(R[th]), R[mt].distanceTo(R[sh]), hk, v3(0, 0.1, 1).applyQuaternion(Q[0]));
        this.aim(th, sh, kn); this.aim(sh, mt, hk); this.aim(mt, hw, t); this.put(hw, qx(curl * 0.8 + I.pawP)); } }
    // model rotations and places to the bones' own
    for (let i = 0; i < this.nB; i++) { const p = PAR[i], b = B[i]; if (p < 0) { b.position.copy(P[i]); b.quaternion.copy(Q[i]); } else { b.quaternion.copy(Q[p]).invert().multiply(Q[i]); b.position.copy(R[i]).sub(R[p]); } }
    this.mesh.updateMatrixWorld(true);
  }
}
// what he does when nothing tells him otherwise
export function stance() { return { hip: new V3(), pitch: 0, roll: 0, twist: 0, bend: 0, chest: 0, look: [0, 1, 2].map((i) => new V3(NX[i] * 60, 120, 400)), lookW: [1, 1, 1], jaw: [0, 0, 0], nod: [0, 0, 0], tilt: [0, 0, 0], neck: [0, 0, 0], tail: 0.15, tailC: 0.12, wag: 0.12, wagF: 1.3, air: 0, front: 0, tuckF: new V3(0, 30, 10), tuckH: new V3(0, 30, -10), wide: 1, wideH: 1, stride: 26, stepT: 0.42, stepH: 12, heavy: 0.5, vel: null, pawP: 0, slam: 1 }; }
