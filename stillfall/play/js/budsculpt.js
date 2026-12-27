// The seated one's stone, sculpted from distances: every part of it is a smooth shape, the shapes melt into each other, and weather wears all of it.
// Then the surface is found on a grid only where it is (the rest of the grid is never asked) and stitched into one smooth skin per piece.
// No three.js in here, only numbers, so it can run anywhere. Everything is in its own frame and in units of its height: x across, y up, z out in front.
// The pieces: the base (crossed legs, lap, robe and the rock it grew out of), the body from the waist up (it leans), the head (it turns),
// and for each arm the upper arm, the forearm and the open hand (they strike). See buddha.js for where each piece hinges.
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, mix = (a, b, k) => a + (b - a) * k;
// ---------- noise for the weather
const TB = (() => { const t = new Float32Array(32768); let h = 7; for (let i = 0; i < t.length; i++) { h = Math.imul(h ^ (h >>> 15), 2246822519) + 1013904223 | 0; h = Math.imul(h ^ (h >>> 13), 3266489917); t[i] = ((h ^ (h >>> 16)) >>> 0) / 4294967296; } return t; })();
const hash = (x, y, z) => TB[(x & 31) | (y & 31) << 5 | (z & 31) << 10];
function noise(x, y, z) { const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), u = x - X, v = y - Y, w = z - Z, fu = u * u * (3 - 2 * u), fv = v * v * (3 - 2 * v), fw = w * w * (3 - 2 * w);
  const a = hash(X, Y, Z), b = hash(X + 1, Y, Z), c = hash(X, Y + 1, Z), d = hash(X + 1, Y + 1, Z), e = hash(X, Y, Z + 1), f = hash(X + 1, Y, Z + 1), g = hash(X, Y + 1, Z + 1), h = hash(X + 1, Y + 1, Z + 1);
  return mix(mix(mix(a, b, fu), mix(c, d, fu), fv), mix(mix(e, f, fu), mix(g, h, fu), fv), fw) * 2 - 1; }
const fbm = (x, y, z) => noise(x, y, z) * 0.6 + noise(x * 2.1 + 3.1, y * 2.1 - 1.7, z * 2.1 + 5.3) * 0.28 + noise(x * 4.3 - 2.2, y * 4.3 + 7.1, z * 4.3 - 0.4) * 0.12;
// ---------- shapes
const ell = (x, y, z, cx, cy, cz, rx, ry, rz) => { const a = (x - cx) / rx, b = (y - cy) / ry, c = (z - cz) / rz, k0 = Math.sqrt(a * a + b * b + c * c), k1 = Math.sqrt(a * a / (rx * rx) + b * b / (ry * ry) + c * c / (rz * rz)); return k1 > 1e-9 ? k0 * (k0 - 1) / k1 : -Math.min(rx, ry, rz); };
// a limb: a line from a to b, thick r1 at a and r2 at b
const limb = (x, y, z, a, b, r1, r2) => { const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], px = x - a[0], py = y - a[1], pz = z - a[2], t = clamp((px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz), 0, 1); return Math.hypot(px - bx * t, py - by * t, pz - bz * t) - mix(r1, r2, t); };
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
const smax = (a, b, k) => -smin(-a, -b, k);
// a rounded slab, half sizes, for palms and the like
const slab = (x, y, z, cx, cy, cz, hx, hy, hz, r) => { const qx = Math.abs(x - cx) - hx + r, qy = Math.abs(y - cy) - hy + r, qz = Math.abs(z - cz) - hz + r; return Math.hypot(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qy, qz), 0) - r; };
// weather: lumps and wear everywhere, deeper low down and on the rock it sits on, gentle on the face
const wear = (x, y, z, k) => fbm(x * 9 + 11.3, y * 9, z * 9 - 4.1) * 0.010 * k + noise(x * 31, y * 31 + 2.7, z * 31) * 0.0008 * k;
// ---------- the pieces. Each is a distance, in its own units, from a point in the frame the piece is built in
const legs = (x, y, z) => { const s = Math.sign(x) || 1;
  let d = ell(x, y, z, 0, -0.1, 0.03, 0.7, 0.13, 0.55); // the rock it grew out of, under the snow
  d += fbm(x * 5, y * 5, z * 5) * 0.035 * clamp(1 - (y + 0.02) / 0.1, 0, 1);
  // thighs out to the knees, shins crossing back under to the far side, the feet up on top
  const th = (k) => limb(x, y, z, [k * 0.12, 0.13, -0.02], [k * 0.43, 0.075, 0.19], 0.115, 0.08), sh = (k, hy) => limb(x, y, z, [k * 0.43, 0.075, 0.19], [-k * 0.12, hy, 0.29], 0.07, 0.05), ft = (k, hy) => ell(x, y, z, -k * 0.16, hy + 0.025, 0.25, 0.085, 0.035, 0.05);
  d = smin(d, smin(th(1), th(-1), 0.05), 0.07); d = smin(d, smin(sh(1, 0.07), sh(-1, 0.115), 0.04), 0.05); d = smin(d, smin(ft(1, 0.07), ft(-1, 0.115), 0.03), 0.03);
  // the robe falls over all of it: one soft shape over the lap, folds running out from the waist
  const lap = ell(x, y, z, 0, 0.095, 0.08, 0.5, 0.095, 0.3), a = Math.atan2(x, z - 0.02), r = Math.hypot(x, z - 0.02), fold = Math.sin(a * 11 + r * 9) * 0.006 * clamp(r * 4 - 0.3, 0, 1) + Math.sin(a * 23 + 1.3) * 0.0025;
  d = smin(d, lap + fold, 0.06);
  // hips, a little of the waist
  d = smin(d, ell(x, y, z, 0, 0.19, -0.03, 0.27, 0.12, 0.21), 0.06);
  return d + wear(x, y, z, 1 + clamp(-y * 6, 0, 1.5)); };
const body = (x, y, z) => { const X = Math.abs(x);
  let d = ell(x, y, z, 0, 0.29, -0.01, 0.215, 0.13, 0.16); // belly
  d = smin(d, ell(x, y, z, 0, 0.45, -0.035, 0.23, 0.16, 0.155), 0.09); // chest
  d = smin(d, ell(x, y, z, 0, 0.19, -0.03, 0.25, 0.1, 0.19), 0.06); // down into the hips, so a lean never opens a gap
  d = smin(d, ell(X, y, z, 0.21, 0.52, -0.03, 0.08, 0.07, 0.08), 0.07); // the round of each shoulder the arm turns in
  d = smin(d, limb(x, y, z, [0, 0.56, -0.04], [0, 0.69, -0.005], 0.075, 0.062), 0.05); // neck
  // the hood and the cape: a heavy cowl over the head, open in front, that falls over the shoulders and down the back like the sides of a mountain
  const ho = ell(x, y, z, 0, 0.765, -0.025, 0.148, 0.17, 0.158), hi = ell(x, y, z, 0, 0.758, -0.012, 0.122, 0.148, 0.135), op = ell(x, y, z, 0, 0.75, 0.13, 0.1, 0.15, 0.13);
  let hood = 1e9; const a = Math.atan2(x, -(z + 0.04)), cape = limb(x, y, (z + 0.05) * 1.4, [0, 0.74, 0], [0, 0.34, 0], 0.1, 0.38) + Math.sin(a * 9 + y * 6) * 0.007 * clamp((0.72 - y) * 5, 0, 1); // folds run down it
  hood = smin(hood, smax(cape, -(z - 0.02 - (0.74 - y) * 0.12), 0.03), 0.05); hood = smax(hood, -(y - 0.3), 0.04); hood = smax(hood, y - 0.6, 0.05); // no cowl now, only the robe over the back and shoulders d = smin(d, hood, 0.03);
  // the robe across the front: a heavy fold from one shoulder down to the other hip, and the hem lying at the waist
  { const t = clamp(((x + 0.2) * 0.5 + (0.6 - y) * 0.6) / 0.62, 0, 1), cx = mix(-0.2, 0.22, t), cy = mix(0.6, 0.24, t), dd = Math.hypot(x - cx, (y - cy) * 0.9) - 0.03; d += (-0.012 * Math.exp(-dd * dd * 900) - 0.004 * Math.sin(t * 40) * Math.exp(-dd * dd * 300)) * (z > -0.05 ? 1 : 0.5); }
  d += -0.006 * Math.exp(-((y - 0.24) ** 2) * 2500) * (1 + 0.5 * Math.sin(Math.atan2(x, z) * 18));
  return d + wear(x, y, z, 0.8); };
const head = (x, y, z) => { const c = Math.cos(0.12), s = Math.sin(0.12), yy = (y - 0.77) * c - (z - 0.02) * s + 0.77, zz = (y - 0.77) * s + (z - 0.02) * c + 0.02, X = Math.abs(x); y = yy; z = zz;
  let d = ell(x, y, z, 0, 0.778, 0.012, 0.088, 0.112, 0.102); // the skull, inside the hood
  d = smin(d, ell(x, y, z, 0, 0.71, 0.052, 0.066, 0.05, 0.066), 0.035); // jaw and chin
  d = smin(d, ell(X, y, z, 0.046, 0.742, 0.07, 0.034, 0.032, 0.038), 0.02); // cheeks
  d = smin(d, limb(x, y, z, [0, 0.79, 0.113], [0, 0.749, 0.133], 0.010, 0.018), 0.012); // the nose, long and straight
  d = smin(d, ell(x, y, z, 0, 0.745, 0.13, 0.022, 0.011, 0.013), 0.008); // and its tip
  d = smin(d, limb(X, y, z, [0.011, 0.799, 0.103], [0.062, 0.799, 0.083], 0.013, 0.010), 0.013); // brow
  d = smax(d, -ell(X, y, z, 0.036, 0.782, 0.104, 0.025, 0.007, 0.015), 0.006); // the shut eyes, a long crease under the brow
  d = smin(d, ell(X, y, z, 0.036, 0.777, 0.098, 0.023, 0.009, 0.011), 0.004); // the lids
  d = smax(d, -limb(X, y, z, [0, 0.724, 0.114], [0.026, 0.727, 0.105], 0.0033, 0.003), 0.004); // mouth, a line that is nearly a smile
  d = smin(d, ell(x, y, z, 0, 0.714, 0.113, 0.019, 0.0075, 0.0075), 0.006); // the lower lip
  d = smin(d, limb(x, y, z, [0, 0.6, -0.03], [0, 0.71, -0.005], 0.07, 0.06), 0.03); // the top of the neck, inside the body's
  d = smin(d, limb(X, y, z, [0.086, 0.79, 0.0], [0.094, 0.67, 0.012], 0.018, 0.022), 0.014); d = smax(d, -ell(X, y, z, 0.1, 0.75, 0.018, 0.008, 0.05, 0.012), 0.006); // long ears, the lobes hanging nearly to the jaw
  d = smin(d, ell(x, y, z, 0, 0.8, -0.004, 0.094, 0.1, 0.1) + noise(x * 140, y * 140, z * 140) * 0.0025, 0.012); // close curls of hair over the crown
  d = smin(d, ell(x, y, z, 0, 0.905, -0.008, 0.05, 0.05, 0.05), 0.03); // the topknot
  const face = clamp((z - 0.07) * 20, 0, 1) * clamp(1 - (y - 0.82) * 20, 0, 1); return d + wear(x, y, z, mix(0.7, 0.2, face)); };
// the arm pieces hang down -y from their hinge, the front of the arm is +z. Upper arm from the shoulder, forearm from the elbow
const upper = (x, y, z) => { let d = limb(x, y, z, [0, 0, 0], [0, -0.32, 0], 0.066, 0.054); d = smin(d, ell(x, y, z, 0.004, -0.05, 0, 0.072, 0.1, 0.07), 0.04); d = smin(d, ell(x, y, z, 0, -0.16, 0.016, 0.06, 0.09, 0.06), 0.03); d = smin(d, ell(x, y, z, 0, -0.32, 0, 0.055, 0.055, 0.055), 0.02); return d + wear(x, y, z, 0.8); };
const fore = (x, y, z) => { let d = limb(x, y, z, [0, 0, 0], [0, -0.29, 0], 0.056, 0.038); d = smin(d, ell(x, y, z, 0, -0.06, 0.008, 0.062, 0.085, 0.056), 0.035); d = smin(d, ell(x, y, z, 0, 0.0, -0.01, 0.05, 0.05, 0.05), 0.02); return d + wear(x, y, z, 0.7); };
// the open hand: palm toward +z, fingers down -y, held together and a little cupped, the thumb along the edge
const hand = (x, y, z) => { const cup = 0.012 * ((x / 0.05) ** 2);
  let d = slab(x, y, z - cup * 0.5, 0, -0.05, 0, 0.047, 0.05, 0.016, 0.012); d = smin(d, ell(x, y, z, 0, 0.0, 0, 0.038, 0.03, 0.026), 0.02); // palm and wrist
  for (const [fx, L] of [[-0.033, 0.078], [-0.011, 0.092], [0.011, 0.088], [0.032, 0.07]]) { const t0 = -0.098, t1 = t0 - L; d = smin(d, limb(x, y, z, [fx * 0.95, t0, 0], [fx * 1.05, t1, 0.012], 0.0115, 0.0088), 0.008); }
  d = smin(d, limb(x, y, z, [0.04, -0.025, 0.008], [0.064, -0.085, 0.022], 0.016, 0.011), 0.014); d = smin(d, ell(x, y, z, 0.026, -0.04, 0.012, 0.024, 0.035, 0.016), 0.012); // thumb and the pad under it
  return d + wear(x, y, z, 0.45); };
export const PIECES = {
  legs: { f: legs, lo: [-0.72, -0.12, -0.32], hi: [0.72, 0.3, 0.6], c: 0.0085 },
  body: { f: body, lo: [-0.36, 0.08, -0.32], hi: [0.36, 0.96, 0.18], c: 0.0062 },
  head: { f: head, lo: [-0.13, 0.58, -0.12], hi: [0.13, 0.98, 0.16], c: 0.0036 },
  upper: { f: upper, lo: [-0.1, -0.39, -0.1], hi: [0.1, 0.09, 0.1], c: 0.0048 },
  fore: { f: fore, lo: [-0.075, -0.34, -0.075], hi: [0.075, 0.07, 0.07], c: 0.004 },
  hand: { f: hand, lo: [-0.07, -0.205, -0.04], hi: [0.09, 0.04, 0.05], c: 0.0024 },
};
// ---------- finding the skin: surface nets on a grid, asked only in the blocks the surface goes through
export function sculpt(name, H = 1) {
  const P = PIECES[name], f = P.f, c = P.c, o = P.lo, nx = Math.ceil((P.hi[0] - o[0]) / c), ny = Math.ceil((P.hi[1] - o[1]) / c), nz = Math.ceil((P.hi[2] - o[2]) / c), sx = nx + 1, sy = ny + 1, B = 4;
  const val = new Float32Array(sx * sy * (nz + 1)), got = new Uint8Array(sx * sy * (nz + 1)), id = (i, j, k) => i + sx * (j + sy * k), bx = Math.ceil(nx / B), by = Math.ceil(ny / B), bz = Math.ceil(nz / B), near = new Uint8Array(bx * by * bz), cen = new Float32Array(bx * by * bz), R = Math.sqrt(3) * B * c * 0.5 * 1.25 + 0.0025;
  for (let K = 0; K < bz; K++) for (let J = 0; J < by; J++) for (let I = 0; I < bx; I++) { const q = I + bx * (J + by * K), d = f(o[0] + (I + 0.5) * B * c, o[1] + (J + 0.5) * B * c, o[2] + (K + 0.5) * B * c); cen[q] = d; near[q] = Math.abs(d) < R ? 1 : 0; }
  for (let K = 0; K < bz; K++) for (let J = 0; J < by; J++) for (let I0 = 0; I0 < bx; I0++) { if (!near[I0 + bx * (J + by * K)]) continue;
    for (let k = K * B; k <= Math.min(nz, K * B + B); k++) for (let j = J * B; j <= Math.min(ny, J * B + B); j++) for (let i = I0 * B; i <= Math.min(nx, I0 * B + B); i++) { const p = id(i, j, k); if (got[p]) continue; got[p] = 1; val[p] = f(o[0] + i * c, o[1] + j * c, o[2] + k * c); } }
  for (let k = 0; k <= nz; k++) for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const p = id(i, j, k); if (!got[p]) val[p] = cen[Math.min(bx - 1, Math.floor(i / B)) + bx * (Math.min(by - 1, Math.floor(j / B)) + by * Math.min(bz - 1, Math.floor(k / B)))]; }
  // a point on the skin in every cell the skin goes through
  const vid = new Int32Array(nx * ny * nz).fill(-1), V = [], E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]], cid = (i, j, k) => i + nx * (j + ny * k), cv = new Float32Array(8);
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { let m = 0; for (let q = 0; q < 8; q++) { const v = val[id(i + (q & 1), j + (q >> 1 & 1), k + (q >> 2))]; cv[q] = v; if (v < 0) m |= 1 << q; } if (m === 0 || m === 255) continue;
    let x = 0, y = 0, z = 0, n = 0; for (const [a, b] of E) { const va = cv[a], vb = cv[b]; if ((va < 0) === (vb < 0)) continue; const t = va / (va - vb); x += (a & 1) + ((b & 1) - (a & 1)) * t; y += (a >> 1 & 1) + ((b >> 1 & 1) - (a >> 1 & 1)) * t; z += (a >> 2) + ((b >> 2) - (a >> 2)) * t; n++; }
    vid[cid(i, j, k)] = V.length / 3; V.push(o[0] + (i + x / n) * c, o[1] + (j + y / n) * c, o[2] + (k + z / n) * c); }
  // stitch: a face across every edge of the grid the skin crosses
  const I = [], quad = (a, b, d, e, flip) => { if (a < 0 || b < 0 || d < 0 || e < 0) return; if (flip) I.push(a, d, b, b, d, e); else I.push(a, b, d, b, e, d); };
  for (let k = 1; k < nz; k++) for (let j = 1; j < ny; j++) for (let i = 1; i < nx; i++) { const v0 = val[id(i, j, k)] < 0;
    if (i < nx) { const v1 = val[id(i + 1, j, k)] < 0; if (v0 !== v1) quad(vid[cid(i, j - 1, k - 1)], vid[cid(i, j, k - 1)], vid[cid(i, j - 1, k)], vid[cid(i, j, k)], v0); }
    if (j < ny) { const v1 = val[id(i, j + 1, k)] < 0; if (v0 !== v1) quad(vid[cid(i - 1, j, k - 1)], vid[cid(i - 1, j, k)], vid[cid(i, j, k - 1)], vid[cid(i, j, k)], !v0); }
    if (k < nz) { const v1 = val[id(i, j, k + 1)] < 0; if (v0 !== v1) quad(vid[cid(i - 1, j - 1, k)], vid[cid(i, j - 1, k)], vid[cid(i - 1, j, k)], vid[cid(i, j, k)], v0); } }
  // smooth normals straight from the shape, and the whole thing to size
  const nv = V.length / 3, pos = new Float32Array(V.length), nor = new Float32Array(V.length), e = c * 0.6;
  for (let q = 0; q < nv; q++) { const x = V[q * 3], y = V[q * 3 + 1], z = V[q * 3 + 2], a = f(x + e, y - e, z - e), b = f(x - e, y - e, z + e), d = f(x - e, y + e, z - e), g = f(x + e, y + e, z + e), gx = a - b - d + g, gy = -a - b + d + g, gz = -a + b - d + g, l = Math.hypot(gx, gy, gz) || 1; nor[q * 3] = gx / l; nor[q * 3 + 1] = gy / l; nor[q * 3 + 2] = gz / l; pos[q * 3] = x * H; pos[q * 3 + 1] = y * H; pos[q * 3 + 2] = z * H; }
  // how open each point is to the sky: step out along the normal and see how soon something else is in the way. Folds and the lap come out dark
  const ao = new Float32Array(nv); for (let q = 0; q < nv; q++) { const x = V[q * 3], y = V[q * 3 + 1], z = V[q * 3 + 2], nx = nor[q * 3], ny = nor[q * 3 + 1], nz = nor[q * 3 + 2]; let o = 0, w = 1; for (let i = 1; i <= 5; i++) { const h = i * 0.011; o += (h - f(x + nx * h, y + ny * h, z + nz * h)) * w; w *= 0.6; } ao[q] = clamp(1 - o * 28, 0.12, 1); }
  return { pos, nor, ao, idx: nv > 65535 ? new Uint32Array(I) : new Uint16Array(I) };
}
// what glows: the shut eyes when it opens them, and the triangle worn into each palm as it strikes
export function glow(name, x, y, z) {
  if (name === 'head') { const c = Math.cos(0.12), s = Math.sin(0.12), yy = (y - 0.77) * c - (z - 0.02) * s + 0.77, zz = (y - 0.77) * s + (z - 0.02) * c + 0.02, a = (Math.abs(x) - 0.038) / 0.03, b = (yy - 0.786) / 0.012, e = (zz - 0.11) / 0.03; const d = a * a + b * b + e * e; return d < 1 ? 1 - d * 0.6 : 0; }
  if (name === 'hand') { if (z < 0.008) return 0; const px = x / 0.03, py = (y + 0.055) / 0.03, t = [0, 1, 2].map((i) => { const an = -Math.PI / 2 + i * Math.PI * 2 / 3; return Math.cos(an) * px + Math.sin(an) * py; }), m = Math.max(...t); return Math.abs(m - 0.5) < 0.16 ? 1 : 0; }
  return 0; }
