// The tools every body is made with, on top of the clay itself (sculpt.js): small shapes, skins stretched over a path, and a way to set things
// exactly on the skin (onto), so an eye, a tooth or a crack is never left hanging in the air or lost inside.
import * as THREE from './three.module.js';
import { E, C } from './sculpt.js';
export const TAU = Math.PI * 2;
export const ball = (rx, ry, rz, x = 0, y = 0, z = 0, a = 16, b = 12) => new THREE.SphereGeometry(1, a, b).scale(rx, ry, rz).translate(x, y, z);
export const curve = (pts) => new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
// a tube along a path. r: how thick, a number or a function of how far along it is
export const tube = (pts, r, n = 16, k = 8, end = 1) => { const c = curve(pts), g = new THREE.TubeGeometry(c, n, 1, k, false), a = g.attributes.position, uv = g.attributes.uv, q = new THREE.Vector3(), R = typeof r === 'function' ? r : (u) => r * (1 + (end - 1) * u); for (let i = 0; i < a.count; i++) { const u = uv.getX(i), s = R(u); c.getPointAt(Math.min(1, u), q); a.setXYZ(i, q.x + (a.getX(i) - q.x) * s, q.y + (a.getY(i) - q.y) * s, q.z + (a.getZ(i) - q.z) * s); } return g; };
export const cone = (r, h, n = 7) => new THREE.ConeGeometry(r, h, n);
export const flat = (g) => { g = g.index ? g.toNonIndexed() : g; g.computeVertexNormals(); return g; };
export const both = (f) => [1, -1].flatMap(f);
export const rand = (q) => () => (q = (q * 16807) % 2147483647) / 2147483647;
export const ss = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const mixc = (a, b, t) => a.map((v, i) => v + ((b[i] ?? 0.85) - v) * t);
// a closed skin round a path: f(u, a) gives the point, u along it 0..1, a round it 0..2pi
export const loft = (n, m, f) => { const P = [], I = []; for (let i = 0; i <= n; i++) for (let j = 0; j < m; j++) P.push(...f(i / n, j / m * TAU)); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * m + j, b = i * m + (j + 1) % m; I.push(a, b, a + m, b, b + m, a + m); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g; };
// the other way out: some skins come out of loft inside out, depending on which way round they were given
export const turn = (g) => { const x = g.index.array; for (let i = 0; i < x.length; i += 3) { const t = x[i + 1]; x[i + 1] = x[i + 2]; x[i + 2] = t; } g.computeVertexNormals(); return g; };
// a skin that is always the right way out: it looks at which way most of it faces and turns itself over if it has to
export const skin = (n, m, f) => { const g = loft(n, m, f), p = g.attributes.position.array, x = g.index.array; let v = 0; for (let i = 0; i < x.length; i += 3) { const [a, b, c] = [x[i] * 3, x[i + 1] * 3, x[i + 2] * 3]; v += p[a] * (p[b + 1] * p[c + 2] - p[b + 2] * p[c + 1]) + p[a + 1] * (p[b + 2] * p[c] - p[b] * p[c + 2]) + p[a + 2] * (p[b] * p[c + 1] - p[b + 1] * p[c]); } return v < 0 ? turn(g) : g; };
// a fin, a wing or a leaf: thin, with a rounded front edge and a sharp back one. root to tip along u: lead(u) and trail(u) are its two edges, th(u) how thick, up which way it is thin
export const vane = (lead, trail, th, up, n = 14, m = 12) => { const g = loft(n, m, (u, a) => { const L = lead(u), T = trail(u), c = 0.5 - 0.5 * Math.cos(a), s = Math.sin(a) * (1 - 0.55 * c), k = th(u); return [0, 1, 2].map((i) => L[i] + (T[i] - L[i]) * c + up[i] * s * k); }); // is it the right way out? look at one point
  const P = g.attributes.position, N = g.attributes.normal, i = Math.floor(n / 2) * m + 3; const s = up[0] * N.getX(i) + up[1] * N.getY(i) + up[2] * N.getZ(i); return s < 0 ? turn(g) : g; };
export const lerp3 = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);
// how far a point is from the skin that these shapes melt into. The same sum sculpt.js does
export const field = (prims) => (x, y, z) => { let d = 1e9; for (const p of prims) { const e = p.d(x, y, z), k = p.k ?? 0.5; if (e - d > k) continue; if (d - e > k) { d = e; continue; } const t = 0.5 + 0.5 * (d - e) / k; d = d + (e - d) * t - k * t * (1 - t); } return d; };
// walk from a point outside along a direction until it meets the skin. Gives the point and which way the skin faces there
export function onto(prims, from, dir, max = 40) { const f = typeof prims === 'function' ? prims : field(prims), l = Math.hypot(...dir), D = dir.map((v) => v / l); let t = 0, p = from; for (let i = 0; i < 90 && t < max; i++) { p = from.map((v, j) => v + D[j] * t); const d = f(...p); if (d < 0.004) break; t += Math.max(d * 0.7, 0.004); }
  const e = 0.05, n = [0, 1, 2].map((j) => { const a = [...p], b = [...p]; a[j] += e; b[j] -= e; return f(...a) - f(...b); }), m = Math.hypot(...n) || 1; return { p, n: n.map((v) => v / m), hit: t < max }; }
// pull a shape made round the origin, y up, onto the skin there, standing on it
export const plant = (g, at, sink = 0, spin = 0) => { const N = new THREE.Vector3(...at.n); return g.rotateY(spin).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), N)).translate(...at.p.map((v, i) => v - at.n[i] * sink)); };
// a line drawn on the skin: each point is dropped onto it from outside, toward the middle given
export const vein = (prims, pts, mid, r, n = 14, end = 0.3, lift = 0) => { const f = field(prims); return tube(pts.map((p) => { const h = onto(f, p, mid.map((v, i) => v - p[i])); return h.p.map((v, i) => v + h.n[i] * lift); }), r, n, 5, end); };
// an animal's eye, sunk in its socket: dark and wet, a coloured ring if it has one, and one spark. It blinks (see beastVS, below -0.7)
export const eye = (prims, x, y, z, dir, r, m = [0], iris = null) => { const f = field(prims), h = onto(f, [x, y, z], dir), c = h.p.map((v, i) => v - h.n[i] * r * 0.42), n = h.n, o = [[ball(r, r, r, ...c, 14, 10), iris ? iris[4] ?? 0.25 : -1, ...m, ...(iris ? [iris.slice(0, 4)] : [])]];
  while (iris && o[0].length < 8) o[0].splice(o[0].length - 1, 0, 0); // the colour is the eighth thing
  if (iris) o.push([ball(r * 0.62, r * 0.62, r * 0.62, ...c.map((v, i) => v + n[i] * r * 0.47), 10, 8), -1, ...m]); o.push([ball(r * 0.17, r * 0.17, r * 0.17, ...c.map((v, i) => v + n[i] * r * 0.92 + (i === 1 ? r * 0.36 : 0)), 6, 5), -1.8, ...m]); return o; };
// a limb, a neck or a trunk with no knots in it: one smooth path, thick where you say, as a single shape
export const limb = (pts, rs, n, o = {}) => { const c = curve(pts), k = pts.length - 1, P = [], T = []; for (let i = 0; i <= n; i++) { const u = i / n, v = c.getPoint(u), j = Math.min(k - 1, Math.floor(u * k)), f = u * k - j, g = f * f * (3 - 2 * f) * 0.5 + f * 0.5; P.push([v.x, v.y, v.z]); T.push(rs[j] + (rs[j + 1] - rs[j]) * g); }
  const S = P.slice(1).map((b, i) => { const a = P[i], X = b[0] - a[0], Y = b[1] - a[1], Z = b[2] - a[2]; return [a[0], a[1], a[2], X, Y, Z, X * X + Y * Y + Z * Z || 1]; }), R = Math.max(...rs) * 1.1, box = [0, 1, 2].map((i) => Math.min(...P.map((p) => p[i])) - R).concat([0, 1, 2].map((i) => Math.max(...P.map((p) => p[i])) + R));
  return [{ ...o, T, box, d: (p, q, r) => { let m = 1e9; for (let i = 0; i < n; i++) { const s = S[i], u = p - s[0], v = q - s[1], w = r - s[2], t = Math.max(0, Math.min(1, (u * s[3] + v * s[4] + w * s[5]) / s[6])), e = Math.hypot(u - s[3] * t, v - s[4] * t, w - s[5] * t) - (T[i] + (T[i + 1] - T[i]) * t); if (e < m) m = e; } return m; } }]; };
// how things move (beastVS in shaders.js): leg, head, ears and tail, arm, spin, hang, swish, a wing, a swimming tail, a foot that crawls
export const LEG = 1, HEAD = 2, EAR = 3, ARM = 4, SPIN = 5, HANG = 6, SWISH = 7, FLAP = 10, SWIM = 11, CRAWL = 12;
// colours: r, g, b, how much of it over the world's own. Past 1 the colour also differs a little from one animal to the next
export const DARK = [0.10, 0.085, 0.085, 0.92], BONE = [0.90, 0.84, 0.70, 0.88], CREAM = [0.90, 0.84, 0.73, 0.85], MOSS = [0.30, 0.38, 0.18, 0.8];
export const AMBER = [0.98, 0.66, 0.20, 0.95, 0.9];
export const HOOF = [0.13, 0.11, 0.10, 0.95];
// four legs: a haunch in the body, a knee half way (where the shader bends it), a shank, and a hoof flat on the ground. at: [x at the hip, x of the foot, z, step]
export const legs = (at, hip, am, w, o = {}) => at.flatMap(([hx, x, z, ph, zh = z]) => { const m = [LEG, ph, hip, z, am], s = Math.sign(x), kn = hip * 0.5, mx = hx * 0.45 + x * 0.55 + s * (o.out ?? 0.1) * w, kz = z + (o.kz ?? -0.5) * w * (z < 0 ? 1 : -0.6), c = o.c, f = o.f ?? 1;
  return [E(hx * 0.92, hip * 0.98, zh, w * 1.25, w * 1.9, w * 1.55, { k: w * 1.2, c }), C([hx, hip * 0.93, zh], [mx, kn + w * 0.4, kz], w * 1.15, w * 0.62, { m, c, k: w * 0.9 }), E(mx, kn, kz - w * 0.08, w * 0.66, w * 0.74, w * 0.68, { m, c, k: w * 0.4 }), C([mx, kn, kz], [x, w * 1.3 * f, z + w * 0.18], w * 0.56, w * 0.40, { m, c: o.c2 || c, k: w * 0.4 }),
    E(x, w * 1.2 * f, z + w * 0.1, w * 0.5, w * 0.42, w * 0.54, { m, c: o.c2 || c, k: w * 0.25 }), C([x, w * 0.85 * f, z - w * 0.05], [x, w * 0.24 * f, z - w * 0.24], w * 0.46, w * 0.64 * f, { m, c: HOOF, k: w * 0.12 })]; });
