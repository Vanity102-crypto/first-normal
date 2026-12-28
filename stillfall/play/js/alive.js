// What makes a world feel like you are in it. The weather going past your face, and things that happen near you.
import * as THREE from './three.module.js';
import * as S from './shaders.js';
import { height, ground } from './terrain.js';
import { pathX } from './course.js';
const V3 = THREE.Vector3, V4 = THREE.Vector4, TAU = Math.PI * 2, R = Math.random, r = (a, b) => a + R() * (b - a), clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const col = (h, k = 1) => new THREE.Color(h).multiplyScalar(k), v3 = (h, k = 1) => { const c = col(h, k); return new V3(c.r, c.g, c.b); };
// air: [colour, light, how many, size, how long, shape, sway, wind x y s]. shape 0 a streak, 1 a petal, 2 a spark
// roll: [colour, how thick, how big, wind x, wind s] what blows along the ground
// lens: [drops, frost, heat]
const W = [
  { air: [['#ffd9a0', 0.55, 1500, 0.035, 0.020, 0, 0.6, [-26, 0.5, -9]], ['#e8b070', 0.7, 60, 0.16, 0, 1, 2.0, [-20, 0, -8]]], roll: ['#f0b878', 0.34, 26, -24, -6], lens: [0, 0, 0.55], does: { devil: 6, weed: 5 }, gust: 1, late: { lens: [0, 0, 0.2] } },
  { air: [['#e8fff8', 0.5, 900, 0.035, 0.014, 0, 0.5, [-9, -3, -12]]], roll: ['#d8f4f0', 0.20, 24, -10, -8], lens: [0, 0, 0], does: { spout: 7 }, gust: 0.8 },
  { air: [['#8affe0', 1.5, 420, 0.07, 0, 2, 2.6, [-1.5, 0.6, -1]], ['#ff8ae8', 0.9, 170, 0.15, 0, 1, 3.0, [-3, -1.2, -2]]], roll: ['#5a48c8', 0.30, 30, -4, -3], lens: [0, 0, 0], does: { spore: 2.4, spout: 14 }, gust: 0.4 },
  { air: [['#ff9a40', 2.2, 700, 0.055, 0.012, 2, 2.2, [-9, 7, -6]], ['#5a5058', 0.55, 420, 0.075, 0, 1, 2.4, [-8, -2.6, -5]]], roll: ['#6a3a30', 0.34, 34, -13, -6], lens: [0, 0, 1], does: { lava: 2.8, rock: 2.6 }, gust: 0.8 },
  { air: [['#ffffff', 0.9, 2300, 0.06, 0.016, 0, 1.3, [-30, -7, -14]], ['#ffffff', 0.8, 260, 0.10, 0, 2, 2.4, [-20, -5, -9]]], roll: ['#f4f8ff', 0.46, 32, -30, -10], lens: [0, 0.75, 0], does: { drift: 2.2, puffs: 5 }, gust: 1.4 },
  { air: [['#ffdca0', 1.6, 700, 0.045, 0.02, 0, 0.8, [0, 16, 2]], ['#b088ff', 1.4, 260, 0.06, 0, 2, 2.4, [2, 9, 0]]], roll: ['#7a6048', 0.26, 34, 8, 14], lens: [0, 0, 0.35], does: { rise: 1.3, rock: 7 }, gust: 0.7 },
  { air: [['#fffef0', 0.95, 300, 0.085, 0, 1, 2.6, [-6, 0.5, -3]], ['#ffd860', 0.8, 120, 0.12, 0, 1, 3.2, [-5, 0.2, -3]]], roll: ['#f4ffd8', 0.07, 30, -9, -4], lens: [0, 0, 0], does: { spore: 3.2 }, gust: 0.9 },
  { air: [['#ffffff', 0.85, 1500, 0.05, 0.015, 0, 1.0, [-22, -3, -9]], ['#ffc8d8', 0.85, 130, 0.13, 0, 1, 2.6, [-14, -2, -6]]], roll: ['#fff0f4', 0.42, 36, -20, -6], lens: [0, 0.30, 0], does: { drift: 2.4, puffs: 7 }, gust: 1.2 },
  { air: [['#f0b890', 0.55, 1100, 0.035, 0.018, 0, 0.7, [-20, 0.5, 4]], ['#c89050', 0.8, 110, 0.13, 0, 1, 2.4, [-16, 0.5, 2]]], roll: ['#e09468', 0.30, 26, -18, 5], lens: [0, 0, 0.45], does: { devil: 8, weed: 2.8, rockfall: 5 }, gust: 1 },
  { air: [['#d8ecf4', 0.75, 2600, 0.028, 0.026, 0, 0.3, [-20, -46, -14]]], roll: ['#c8dce0', 0.34, 34, -24, -12], lens: [0.9, 0, 0], does: { spout: 5 }, gust: 1.6 },
  { air: [['#fff2c8', 1.2, 900, 0.05, 0.03, 0, 0.8, [-8, 4, -30]], ['#ffffff', 0.9, 160, 0.16, 0, 1, 3.0, [-5, 1.5, -8]]], roll: ['#fff6e0', 0.34, 44, -10, -14], lens: [0, 0, 0], does: { puffs: 5 }, gust: 1.1 },
  // Vigil in a storm, at night, and at the end
  { air: [['#dcecff', 0.85, 2700, 0.030, 0.030, 0, 0.4, [-34, -58, -20]], ['#ffffff', 0.7, 200, 0.10, 0.02, 0, 1.6, [-40, -20, -20]]], roll: ['#a8b8cc', 0.55, 60, -40, -16], lens: [1.0, 0, 0], does: { puffs: 3 }, gust: 2.0 },
  { air: [['#ffdc90', 1.9, 1300, 0.050, 0, 2, 1.8, [-2, -3, -3]], ['#a8b8ff', 1.2, 300, 0.085, 0, 2, 3.0, [3, 1, -2]]], roll: ['#5a60b0', 0.30, 50, -5, -6], lens: [0, 0.35, 0], does: { spore: 3 }, gust: 0.4 },
  { air: [['#ffc060', 2.4, 1900, 0.055, 0.018, 2, 1.6, [3, 24, -6]], ['#fff4d8', 1.2, 500, 0.16, 0, 1, 3.0, [-6, 8, -8]]], roll: ['#ffd8a0', 0.40, 56, -14, -20], lens: [0, 0, 0.7], does: { rise: 1.0 }, gust: 1.2 },
];
// the soul stage (worlds.js SOUL, like 14): almost nothing in the air, a few cold motes over still water, no wind
W[14] = { air: [['#b8d4f0', 0.16, 240, 0.03, 0.0, 2, 0.6, [-0.6, 0.5, -0.8]]], roll: ['#0c1422', 0.0, 20, -1, -1], lens: [0, 0, 0], does: {}, gust: 0.1 };
// under the water: a little drifting plankton, sparse and small so the water itself shows (alive.js W[15], used by deep.js)
W[15] = { air: [['#cfeaf2', 0.16, 60, 0.014, 0.0, 2, 0.5, [-0.4, 0.3, -0.5]]], roll: ['#0e2a34', 0.0, 20, -1, -1], lens: [0, 0, 0], does: {}, gust: 0.1 };
export class Alive {
  constructor(V, mat, put, pre) {
    this.V = V; this.U = { uGale: { value: new V4() } }; const v = (value) => ({ value }), quad = [-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0], q = Array.from({ length: 4 * 2700 }, R);
    this.fl = [2700, 800].map((n) => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(quad, 3)); g.setIndex([0, 1, 2, 1, 3, 2]); g.setAttribute('iR', new THREE.InstancedBufferAttribute(new Float32Array(q.slice(0, n * 4)), 4)); g.instanceCount = 0; const u = { uOff: v(new V3()), uRel: v(new V3()), uFwd: v(new V3(0, 0, -1)), uSh: v(new V4()), uCol: v(new V3()), uK: v(0) }; const m = put(new THREE.Mesh(g, mat(S.flakeVS, S.flakeFS, { ...pre, side: THREE.DoubleSide }, u)), 11); return { m, g, u, off: new V3(), n: 0, k: 0 }; });
    { const n = this.sn = 56, g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(quad, 3)); g.setIndex([0, 1, 2, 1, 3, 2]); this.sA = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4).setUsage(THREE.DynamicDrawUsage); this.sB = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4).setUsage(THREE.DynamicDrawUsage); g.setAttribute('iA', this.sA); g.setAttribute('iB', this.sB); g.instanceCount = n; this.sU = { uCol: v(new V3()) }; this.sm = put(new THREE.Mesh(g, mat(S.rollVS, S.rollFS, { ...pre, side: THREE.DoubleSide }, this.sU)), 10); this.sh = Array.from({ length: n }, () => ({ s: -1e9 })); }
    this.now = -1; this.lateNow = 0; this.k = 0; this.t = {}; this.jobs = []; this.g = 0; this.gp = R() * 9; this.lens = [0, 0, 0]; this.cv = new V3(); this.out = []; this.ev = () => {};
  }
  get cfg() { const w = W[this.now] || W[0]; return this.lateNow && w.late ? { ...w, ...w.late } : w; }
  static cast(i) { return W[i].does.weed ? ['weed'] : []; }
  update(st, dt, world, pr) {
    const V = this.V, U = V.U, c = st.cam, p = st.p, soft = st.soft ?? 1, late = pr > 0.55 ? 1 : 0; dt = Math.min(dt, 0.1);
    // one world's air dies down before the next one's gets up
    const want = this.now === world && (this.lateNow === late || !W[world].late); this.k = clamp(this.k + (want ? dt : -dt) / 1.6, 0, 1); if (!want && this.k <= 0 || this.now < 0) { this.now = world; this.lateNow = late; this.sh.forEach((o) => { if (!o.job) o.s = -1e9; }); }
    const C = this.cfg, q = V.q, amt = [0.35, 0.7, 1][q];
    this.gp += dt; const g0 = Math.max(0, Math.sin(this.gp * 0.41) + 0.55 * Math.sin(this.gp * 0.93 + 2) + 0.25 * Math.sin(this.gp * 2.3)); this.g += (Math.min(1.4, g0) * C.gust * (soft < 1 ? 0.5 : 1) - this.g) * (1 - Math.exp(-dt * 2)); const Sl = 1 - (this.still || 0), G = (0.55 + this.g * 0.8) * Sl; // where Egel stands the snow hangs in the air
    U.uGale.value.set(C.roll[3], C.roll[4], this.g, 0); U.uGaleT.value += dt * (0.6 + this.g * 1.5);
    if (dt > 0) { if (this.lc) { const k = 1 / dt, x = (c.x - this.lc[0]) * k, y = (c.y - this.lc[1]) * k, s = (c.s - this.lc[2]) * k; if (Math.hypot(x, y, s) < 500) this.cv.lerp(this._c || (this._c = new V3()), 0).set(this.cv.x + (x - this.cv.x) * 0.2, this.cv.y + (y - this.cv.y) * 0.2, this.cv.z + (s - this.cv.z) * 0.2); } this.lc = [c.x, c.y, c.s]; }
    const sun = U.uSunC.value, amb = U.uAmb.value, fwd = V.cam.getWorldDirection(this._d || (this._d = new V3()));
    this.fl.forEach((f, i) => { const a = C.air[i], m = f.m; m.visible = !!a && this.k > 0.01; if (!m.visible) return; const [h, l, n, size, len, shape, sway, w] = a; f.g.instanceCount = Math.min(i ? 800 : 2700, Math.round(n * amt * (soft < 1 ? 0.6 : 1))); const wx = w[0] * G, wy = w[1] * (0.7 + 0.3 * G) * Sl, ws = w[2] * G; f.off.x = (f.off.x + wx * dt) % 1100; f.off.y = (f.off.y + wy * dt) % 1100; f.off.z = (f.off.z - ws * dt) % 1100; const u = f.u; u.uOff.value.copy(f.off); u.uRel.value.set(wx - this.cv.x * 0.8, wy - this.cv.y * 0.8, -(ws - this.cv.z * 0.8)).multiplyScalar(len); u.uFwd.value.copy(fwd); u.uSh.value.set(size, shape, sway, 1.1 / V.H); const k = shape === 2 && l > 1.2 ? 1 : 0, b = v3(h, l), L = k ? 1 : 0.30 * Math.max(sun.x, sun.y, sun.z) + 0.55 * Math.max(amb.x, amb.y, amb.z); u.uCol.value.copy(b).multiplyScalar(L); u.uK.value = this.k * (k ? 0.25 : 1); });
    this.rolls(st, dt, C, G); this.happen(st, dt, C, soft);
    for (let i = 0; i < 3; i++) this.lens[i] += (C.lens[i] * (soft < 1 && i < 2 ? 0.5 : 1) - this.lens[i]) * (1 - Math.exp(-dt * 0.8));
  }
  // sheets of sand, snow or spray along the ground, and any smoke a job wants
  rolls(st, dt, C, G) {
    const V = this.V, c = st.cam, [h, k, size, wx, ws] = C.roll, U = V.U, L = 0.32 * U.uSunC.value.x + 0.6 * U.uAmb.value.x; this.sU.uCol.value.copy(v3(h)).multiplyScalar(Math.max(0.12, L)); const n = [16, 28, 38][V.q];
    this.sh.forEach((o, i) => { if (o.job) { o.life -= dt; if (o.life <= 0) { o.job = 0; o.s = -1e9; o.a = 0; return; } o.x += o.vx * dt; o.y += o.vy * dt; o.s += o.vs * dt; o.z += o.gz * dt; const u = o.life / o.L; this.sA.array.set([o.x, o.y, -(o.s - V.O), o.z], i * 4); this.sB.array.set([o.k * Math.min(1, (1 - u) * 6) * u, o.q, o.c, 1], i * 4); return; }
      if (i >= n) { this.sB.array[i * 4] = 0; return; } if (o.s < c.s - 12 || o.s > c.s + 420 || Math.abs(o.x - c.x) > 190) { const first = o.s < -1e8; o.s = c.s + (first ? r(20, 380) : r(200, 400)); o.x = c.x + (st.p.vx || 0) * 2 + r(-150, 150); o.z = size * r(0.6, 1.5); o.q = R(); o.a = 0; } o.a = Math.min(1, o.a + dt * 0.7); o.x += wx * G * dt; o.s += ws * G * dt; o.y = height(o.x, o.s) + o.z * 0.16; this.sA.array.set([o.x, o.y, -(o.s - V.O), o.z], i * 4); this.sB.array.set([o.a * k * this.k * (0.45 + this.g * 0.75), o.q, 0, 0], i * 4); });
    this.sA.needsUpdate = this.sB.needsUpdate = true;
  }
  puff(x, y, s, z, k, life, vx = 0, vy = 0, vs = 0, gz = 3, c = 0) { let o = null; for (let i = this.sn - 1; i >= 0; i--) { const q = this.sh[i]; if (!q.job && (i >= 38 || q.s < -1e8)) { o = q; break; } } if (!o) return; Object.assign(o, { job: 1, x, y, s, z, k, life, L: life, vx, vy, vs, gz, c, q: R() }); }
  // things that go on near your path whether you are looking or not
  happen(st, dt, C, soft) {
    if (dt <= 0) return; const V = this.V, p = st.p, T = this.t; this.out.length = 0;
    if (this.k > 0.9 && !p.dead) for (const k in C.does) { T[k] = (T[k] ?? C.does[k] * r(0.2, 0.8)) - dt; if (T[k] < 0) { T[k] = C.does[k] * r(0.6, 1.4); this.start(k, p, soft); } }
    this.jobs = this.jobs.filter((j) => { j.t += dt; return this.run(j, dt, p) !== false && j.t < j.end && j.s > p.s - 80; });
  }
  start(k, p, soft) {
    const V = this.V, s = p.s + r(150, 330) + p.vs * 0.9, sd = R() < 0.5 ? -1 : 1, x = pathX(s) + sd * r(16, 85), y = ground(x, s), j = { k, x, s, y, t: 0, end: 4, sd, e: 0 }; if (this.jobs.length > 22) return;
    if (k === 'devil') { j.end = 15; j.h = r(38, 85); j.r = r(5, 9); j.v = -sd * r(3, 9); } else if (k === 'weed') { for (let i = 0; i < 3; i++) this.jobs.push({ ...j, x: x + r(-18, 18) + 40, s: s + r(-30, 30), z: r(1.4, 2.8), v: r(14, 26), ph: r(0, 6), end: 14, a: 0 }); return; }
    else if (k === 'spout') { j.end = 1.5; j.c = this.now === 2 ? v3('#7affe0', 1.3) : V.U.uSunC.value.clone().multiplyScalar(0.28).add(V.U.uAmb.value.clone().multiplyScalar(0.7)); j.v = r(26, 44); this.ev('spout', j); }
    else if (k === 'lava') { j.end = r(1.6, 3.2); j.v = r(30, 62); j.c = new V3(3.4, 1.05, 0.16); V.pulse(x, s, 1.6, 70); this.ev('lava', j); }
    else if (k === 'rock') { j.fall = 1; j.y0 = y; j.x = x + sd * 170; j.y = y + 330; j.s = s + 160; j.d = r(1.5, 2.1); j.end = j.d + 0.05; j.tx = x; j.ts = s; }
    else if (k === 'spore') { j.end = 0.1; const c = this.now === 2 ? V.U.uEmis.value.clone().multiplyScalar(0.9) : v3('#fffff0', 0.75), n = this.now === 2 ? 46 : 30; for (let i = 0; i < n; i++) V.part(x + r(-9, 9), y + r(0.5, 3), s + r(-9, 9), r(-4, 4) - 3, r(5, 17), r(-4, 4), c, this.now === 2 ? 0 : 0.6, r(0.35, 0.9), r(2.2, 4.6), 1.2, 0); if (this.now === 2) V.pulse(x, s, 0.9, 46); }
    else if (k === 'drift') { const c = 0; for (let i = 0; i < 5; i++) this.puff(x + r(-20, 20) + 20, y + r(3, 10), s + r(-24, 24), r(10, 20), 0.75, r(2, 3.6), -26 - this.g * 16, r(1, 5), -6, 12, c); const w = V.sandCol(1.1); for (let i = 0; i < 40; i++) V.part(x + r(-26, 26), y + r(0.5, 5), s + r(-26, 26), r(-46, -20), r(2, 12), r(-10, 2), w, 0.6, r(0.3, 0.9), r(0.9, 2), 8, 1); return; }
    else if (k === 'puffs') { j.end = 2.4; const w = V.sandCol(1.05); j.c = w; }
    else if (k === 'rise') { j.end = 0.1; const c = v3('#ffd8a0', 0.9), w = V.sandCol(0.7); V.pulse(x, s, 0.6, 40); for (let i = 0; i < 26; i++) V.part(x + r(-14, 14), y + r(0, 3), s + r(-14, 14), 0, r(6, 30), r(0, 8), i % 3 ? w : c, i % 3 ? 0.9 : 0, r(0.4, 1.7), r(2, 4), -22, 0); }
    else if (k === 'rockfall') { j.end = 2.2; j.c = V.sandCol(0.8); this.ev('rumble', j); }
    this.jobs.push(j);
  }
  run(j, dt, p) {
    const V = this.V, k = j.k, every = (n, f) => { j.e += dt * n; while (j.e > 1) { j.e--; f(); } };
    if (k === 'devil') { j.x += j.v * dt; j.s += 5 * dt; j.y = ground(j.x, j.s); const a = Math.min(1, j.t, (j.end - j.t) * 0.6), c = V.sandCol(1.0); every(74 * a, () => { const h = Math.pow(R(), 1.4), t = j.t * 5 + R() * TAU, q = j.r * (0.25 + h * 1.5), v = 21 * (1 - h * 0.4); V.part(j.x + Math.cos(t) * q + Math.sin(j.t * 1.3 + h * 4) * h * 7, j.y + h * j.h, j.s + Math.sin(t) * q, -Math.sin(t) * v, 8 + 6 * h, Math.cos(t) * v, c, 0.42, 1.0 + 2.6 * h, r(0.4, 0.9), 0, 2); if (R() < 0.05) this.puff(j.x + Math.sin(j.t * 1.3 + h * 4) * h * 7, j.y + h * j.h * 0.9, j.s, 4 + 9 * h, 0.6 * a, 1.3, 0, 7, 0, 3); }); const d = Math.hypot(p.x - j.x, p.s - j.s); if (d < j.r * 1.6 && p.y < j.y + j.h && !p.ride && !j.hit) { j.hit = 1; this.ev('devil', j); } }
    else if (k === 'weed') { j.x -= (j.v + this.g * 16) * dt; j.s += 3 * dt; j.a = Math.min(1, j.a + dt * 2); const b = Math.abs(Math.sin(j.t * 3.2 + j.ph)); j.y = ground(j.x, j.s) + j.z * 0.85 + b * 2.6; this.out.push(['weed', j.x, j.y, j.s, Math.PI / 2, -j.t * 7 - j.ph, j.z * j.a, 0, 0, 0, j.ph / 7]); if (b < 0.12) V.part(j.x, j.y - j.z, j.s, r(-6, 2), 3, 0, V.sandCol(1), 0.4, 1.2, 0.6, 0, 2); }
    else if (k === 'spout') { const a = Math.sin(Math.min(1, j.t / j.end) * Math.PI); every(150, () => V.part(j.x + r(-1.5, 1.5), j.y + 1, j.s + r(-1.5, 1.5), r(-4, 4), j.v * a * r(0.7, 1.05), r(-4, 4), j.c, this.now === 2 ? 0 : 0.35, r(0.6, 1.8), r(0.9, 1.9), 26, 2)); if (R() < dt * 5) this.puff(j.x, j.y + 8, j.s, 6, 0.35, 1.8, -4, 9, 0, 9); }
    else if (k === 'lava') { const a = Math.min(1, j.t * 4) * Math.min(1, (j.end - j.t) * 2); every(135 * a, () => { const t = R() * TAU, q = R() * 0.24; V.part(j.x, j.y + 1, j.s, Math.cos(t) * j.v * q, j.v * r(0.55, 1.05), Math.sin(t) * j.v * q, j.c, 0, r(0.7, 1.9), r(1.4, 2.8), 32, 0); }); if (R() < dt * 7) this.puff(j.x, j.y + r(8, 26), j.s, 9, 0.55, 2.8, -6, 12, 0, 9, 1); }
    else if (k === 'rock') { const u = j.t / j.d, X = j.x + (j.tx - j.x) * u, Y = j.y + (j.y0 - j.y) * u, Z = j.s + (j.ts - j.s) * u, c = this._l || (this._l = new V3(3.2, 1.0, 0.2)); if (u >= 1) { if (!j.hit) { j.hit = 1; V.pulse(j.tx, j.ts, 1.7, 110); V.burst(j.tx, j.y0 + 1, j.ts, 70, 46, c, 0, 1.4, 1.7, 0, 30); V.burst(j.tx, j.y0 + 1, j.ts, 26, 24, V.sandCol(0.8), 0.85, 2.4, 1.5, 0, 14, 5); this.puff(j.tx, j.y0 + 5, j.ts, 9, 0.7, 2.4, 0, 6, 0, 12, 1); this.ev('impact', { x: j.tx, s: j.ts, d: Math.hypot(p.x - j.tx, p.s - j.ts) }); } return false; } every(150, () => V.part(X + r(-1, 1), Y + r(-1, 1), Z + r(-1, 1), r(-3, 3), r(0, 8), r(-3, 3), c, 0, r(0.8, 2.4), r(0.4, 1.1), 0, 0)); }
    else if (k === 'puffs') { every(70, () => { const a = j.t / j.end; V.part(j.x + r(-14, 14) - 16 * a, j.y + 1, j.s + r(-14, 14), r(-26, -8), r(6, 22), r(-6, 6), j.c, 0.6, r(0.6, 2), r(0.8, 1.6), 9, 3); }); }
    else if (k === 'rockfall') { every(26, () => V.part(j.x + r(-12, 12), j.y + 20 * (1 - j.t / j.end) + 3, j.s + r(-12, 12), r(-9, 9) - j.sd * 12, r(-4, 10), r(-9, 9), j.c, 1, r(0.6, 2.2), 1.5, 34, 0)); if (R() < dt * 8) this.puff(j.x + r(-10, 10), j.y + 4, j.s + r(-10, 10), 7, 0.55, 2, -4, 4, 0, 7); }
  }
}
