import * as THREE from './three.module.js';
import * as S from './shaders.js';
import { phases, NPH, amp, height } from './terrain.js';
import { shapes, merged, frame, triShape, PLACES } from './landmarks.js';
import { WORLDS } from './worlds.js';
import { rng, pathX } from './course.js';
import { creatures } from './creatures.js';
import { BEASTS, beastAt } from './sim.js';
const V2 = THREE.Vector2, V3 = THREE.Vector3, V4 = THREE.Vector4, C = THREE.Color, TAU = Math.PI * 2;
const col = (h, k = 1) => { const c = new C(h); return new V3(c.r * k, c.g * k, c.b * k); };
const FIX = 'float ssx(float a,float b,float x){float t=clamp((x-a)/(b-a),0.,1.);return t*t*(3.-2.*t);}\n';
// reversed smoothstep edges are undefined in GLSL, so every shader uses its own
const fx = (s) => { const t = s.replace(/smoothstep\(/g, 'ssx('); return t.startsWith('#define FULLSKY') ? t.replace('#define FULLSKY\n', '#define FULLSKY\n' + FIX) : FIX + t; };

function noise() {
  const N = 256, d = new Uint8Array(N * N * 4), R = rng(7);
  for (let ch = 0; ch < 4; ch++) {
    const f = new Float32Array(N * N); let a = 1, lo = 9, hi = -9;
    for (let g = 4; g <= 128; g *= 2) {
      const t = new Float32Array(g * g).map(R);
      for (let y = 0; y < N; y++) { const v = y / N * g, y0 = v | 0, y1 = (y0 + 1) % g; let w = v - y0; w = w * w * w * (w * (w * 6 - 15) + 10);
        for (let x = 0; x < N; x++) { const u = x / N * g, x0 = u | 0, x1 = (x0 + 1) % g; let q = u - x0; q = q * q * q * (q * (q * 6 - 15) + 10); const p = t[y0 * g + x0], r = t[y1 * g + x0]; f[y * N + x] += a * ((p + (t[y0 * g + x1] - p) * q) * (1 - w) + (r + (t[y1 * g + x1] - r) * q) * w); } }
      a *= 0.52;
    }
    for (const v of f) { if (v < lo) lo = v; if (v > hi) hi = v; }
    for (let i = 0; i < f.length; i++) d[i * 4 + ch] = (f[i] - lo) / (hi - lo) * 255;
  }
  const t = new THREE.DataTexture(d, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}
const dir = (az, el) => { const a = az * Math.PI / 180, e = el * Math.PI / 180; return new V3(Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e)); };
function palette(w) {
  const pd = dir(w.planet[0], w.planet[1]), sun = dir(...w.sun), side = Math.sign(sun.x - pd.x) || 1;
  return { uSun: sun, uSunC: col(...w.sunC), uZen: col(w.zen), uMid: col(w.mid), uHor: col(w.hor), uAmb: col(...w.amb), uGlow: w.glow, uDisc: w.disc, uFog: w.fog, uMist: w.mist, uStar: w.star, uNebK: w.neb[2], uNeb1: col(w.neb[0]), uNeb2: col(w.neb[1]), uCloud: w.cloud, uCloudC: col(w.cloudC), uAur: w.aur, uBH: w.bh, uBHd: w.bhd,
    uPl: new V4(pd.x, pd.y, pd.z, w.planet[2]), uPlA: col(w.pl[0]), uPlB: col(w.pl[1]), uPlC: col(w.pl[2]), uPlL: new V3(side * 0.72, 0.42, 0.55).normalize(), uRing: new V4(...w.ring),
    uStone: col(w.stone), uEmis: col(...w.emis), uAirC: col(w.air[0]), uAirK: w.air[1], uReed: new V2(...w.reed), sa: col(w.sand), sb: col(w.sand2), sv: col(...w.veins), uRc1: col(w.reedC[0]), uRc2: col(w.reedC[1]), uRg: w.reedC[2], uCap: w.cap || 0, uBand: w.band || 0, uBc1: col(w.beast[0]), uBc2: col(w.beast[1]), uGr: new V3(...w.grade) };
}
const PAL = WORLDS.map(palette), LATE = WORLDS.map((w) => palette({ ...w, ...w.late })), SK = [['sa', 'uSand'], ['sb', 'uSand2'], ['sv', 'uVein']];
const lerpPal = (o, A, B, t) => { for (const k in A) { const x = A[k], y = B[k]; if (typeof x === 'number') o[k] = x + (y - x) * t; else (o[k] || (o[k] = x.clone())).lerpVectors(x, y, t); } return o; };
const prog = (v) => { const t = Math.max(0, Math.min(1, (v - 0.22) / 0.56)); return t * t * (3 - 2 * t); };
const SAND = WORLDS.map((w) => ({ wet: w.wet, sp: w.spark }));
const NN = 640, NS = 512, FN = 512, FS_ = 4096, PST = 16; // map sizes in texels and metres, sky slices

export const FINISHES = [
  { name: 'Mirror', need: 0, tint: '#f4f8ff', core: ['#8fe8ff', 1] }, { name: 'Gold', need: 3, tint: '#ffc25e', core: ['#fff0c0', 1] }, { name: 'Rose', need: 7, tint: '#ff9fae', core: ['#ffd0e8', 1] },
  { name: 'Obsidian', need: 12, tint: '#3c4152', core: ['#ff7a40', 1.3] }, { name: 'Verdigris', need: 18, tint: '#6fe8c0', core: ['#d8fff0', 1.2] },
  { name: 'Ink', tint: '#4a4f6a', core: ['#8fa0ff', 1.1], need: 0, day: 1 },
  { name: 'Peach', tint: '#ffb08a', core: ['#ff8a5a', 1.6], need: 0, day: 3 },
  { name: 'Moss', tint: '#a9d36b', core: ['#7bd84a', 1.5], need: 0, day: 5 },
  { name: 'Cinder', tint: '#ff5a3a', core: ['#ff3a1a', 2.0], need: 0, day: 9 },
  { name: 'First normal', tint: '#ffffff', core: ['#ffe9a8', 2.4], need: 0, day: 15 },
  { name: 'Rain', need: 26, tint: '#a8dcff', core: ['#5ac8ff', 1.8] }
];
export class View {
  constructor(canvas) {
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', alpha: false, depth: false, stencil: false });
    r.outputColorSpace = THREE.LinearSRGBColorSpace; r.toneMapping = THREE.NoToneMapping; r.autoClear = false; r.info.autoReset = false;
    this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(64, 1, 0.5, 9000); this.O = 0; this.time = 0; this.q = 2; this.scale = 1;
    const v = (value) => ({ value }), rt = (a, b, o) => new THREE.WebGLRenderTarget(a, b, { type: THREE.HalfFloatType, depthBuffer: false, generateMipmaps: false, ...o }), rep = { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping };
    this.near = rt(NN, NN, rep); this.far = rt(FN, FN, rep); this.trk = rt(512, 512, rep); this.mkPan = () => { this.pans?.forEach((t) => t.dispose()); const w = [1536, 2048, 3072][this.q]; this.pans = [0, 1, 2].map(() => rt(w, w / 3)); }; this.mkPan();
    const U = this.U = { uTex: v(noise()), uTime: v(0), uFlash: v(0), uFogY: v(0), uPh: v(new Float32Array(NPH)), uAmp: v(new V2()), uLa: v(new V4()), uLb: v(new V4()), uLc: v(new V4()), uLd: v(new V4()), uBst: v(Array.from({ length: 12 }, () => new V4())), uPanA: v(null), uPanB: v(null), uPanK: v(0), uMapN: v(this.near.texture), uMapF: v(this.far.texture), uTrk: v(this.trk.texture), uMapC: v(new V2()), uPx: v(600), uAirM: v(0), uLit: v(1),
      uSandA: v(new V3()), uSandB: v(new V3()), uSand2A: v(new V3()), uSand2B: v(new V3()), uVeinA: v(new V3()), uVeinB: v(new V3()), uWet: v(new V2()), uSpark: v(new V2()), uFront: v(new V4(0, 0, -9999, 0)), uPulse: v([0, 1, 2, 3, 4, 5].map(() => new V4())), uShip: v(new V4()), uShipL: v(new V3()), uBeam: v(new V4()),
      uTint: v(new V3(1, 1, 1)), uCore: v(new V3(1, 1, 1)), uCharge: v(0), uArc: v(new V3(-0.3, 0, 0)) };
    for (const k in PAL[0]) if (k[0] === 'u') U[k] = v(typeof PAL[0][k] === 'number' ? PAL[0][k] : PAL[0][k].clone());
    const mat = (vs, fs, o = {}, own = {}) => { const m = new THREE.ShaderMaterial({ vertexShader: fx(vs), fragmentShader: fx(fs), uniforms: { ...U, ...own }, ...o }); return m; };
    const add = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor };
    const pre = { ...add, blendDst: THREE.OneMinusSrcAlphaFactor };
    this.mat = mat; const sc = this.scene, put = (m, o = 0) => { m.frustumCulled = false; m.renderOrder = o; m.matrixAutoUpdate = m.matrixAutoUpdate; sc.add(m); return m; };
    // ground
    const grid = (hole) => { const n = 128, P = [], I = []; for (let y = 0; y <= n; y++) for (let x = 0; x <= n; x++) P.push(x - 64, y - 64, 0); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { if (hole && x >= 35 && x < 93 && y >= 35 && y < 93) continue; const i = y * (n + 1) + x; I.push(i, i + 1, i + n + 1, i + 1, i + n + 2, i + n + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); return g; };
    const g0 = grid(false), g1 = grid(true); this.rings = [];
    for (let i = 0; i < 7; i++) { const own = { uCell: v(1.1 * 2 ** i), uOrg: v(new V2()) }; const m = put(new THREE.Mesh(i ? g1 : g0, mat(S.terrainVS, S.terrainFS, { side: THREE.DoubleSide }, own)), 2); this.rings.push(own); }
    // sky
    const quad = new THREE.PlaneGeometry(2, 2); this.sky = put(new THREE.Mesh(quad, mat(S.skyVS, S.skyFS, { depthWrite: false })), 5); this.skyA = this.sky.material; this.skyB = mat(S.skyVS, S.skyLiveFS, { depthWrite: false });
    // instanced stone
    const G = shapes(), om = mat(S.objVS, S.objFS, { side: THREE.DoubleSide }); this.inst = {}; this.om = om; const cap = { spire0: 60, spire1: 60, spire2: 60, ruin0: 30, ruin1: 30, ruin2: 30, ruin3: 30, dish: 24, tree: 30, lattice: 24, pillars: 30, ribs: 36, shards: 30, barrels: 24, steps: 24, rings: 24, node: 10, gate: 18, stone: 60 };
    for (const k in cap) { const m = put(new THREE.InstancedMesh(G[k], om, cap[k]), 1); m.count = 0; this.inst[k] = m; }
    this.portal = put(new THREE.Mesh(G.portal, om), 1); this.array = put(new THREE.Mesh(G.array, om), 1); this.array.visible = false;
    const pm = this.pm = mat(S.dropVS, S.portalFS, pre && { transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor }, { uN1: v(new V3()), uN2: v(new V3()), uN3: v(new V3()), uK: v(1) });
    { const g = new THREE.BufferGeometry(), p = triShape(1); g.setAttribute('position', new THREE.Float32BufferAttribute(p.flatMap((a) => [a.x, a.y, 0]), 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1], 3)); this.veil = put(new THREE.Mesh(g, pm), 8); this.veil.scale.setScalar(166); }
    this.placeG = new Map(); this.spots = [0, 1].map(() => { const m = put(new THREE.Mesh(G.stone, om), 1); m.visible = false; return m; });
    const tube = new THREE.CylinderGeometry(1, 1, 1, 32, 1, true), am = (f, k) => mat(S.dropVS, f, { ...add, side: THREE.DoubleSide }, { uCol: k }); this.liftC = v(new V3()); this.lifts = Array.from({ length: 20 }).map(() => { const m = put(new THREE.Mesh(tube, am(S.liftFS, this.liftC)), 12); m.visible = false; return m; }); this.beacons = [0, 1].map(() => { const m = put(new THREE.Mesh(tube, am(S.beaconFS, this.liftC)), 12); m.visible = false; return m; });
    this.beam = put(new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 40, 1, true), mat(S.dropVS, S.beamFS, { ...add, side: THREE.DoubleSide }, { uCol: v(new V3(1, 0.42, 0.16)), uK: v(1) })), 12); this.beam.visible = false;
    // the watchers' ring
    { const g = new THREE.InstancedBufferGeometry(), f = merged(frame(1, 0.12, 0.2).slice(0, 1)); g.setAttribute('position', f.attributes.position); g.setAttribute('normal', f.attributes.normal); const n = 250, a = new Float32Array(n * 4), R = rng(3); for (let i = 0; i < n; i++) { const big = i % 14 === 0; a.set([Math.PI * i / n, R(), R(), big ? 1.5 : 0.35 + R() * 0.35], i * 4); } g.setAttribute('iR', new THREE.InstancedBufferAttribute(a, 4)); g.instanceCount = n; put(new THREE.Mesh(g, mat(S.arcVS, S.arcFS, { side: THREE.DoubleSide, depthWrite: false })), 6); }
    this.buildDrop(mat, add); this.buildSmall(mat, add, pre);
    // post
    this.fsq = new THREE.Mesh(quad); this.fsq.frustumCulled = false; this.ps = new THREE.Scene(); this.ps.add(this.fsq); this.pc = new THREE.Camera();
    const pmk = (f, u) => new THREE.ShaderMaterial({ vertexShader: S.quadVS, fragmentShader: fx(f), uniforms: u, depthTest: false, depthWrite: false });
    this.P = { down: pmk(S.downFS, { a: v(null), px: v(new V2()), first: v(0) }), up: pmk(S.upFS, { a: v(null), b: v(null), px: v(new V2()), k: v(1) }), rays: pmk(S.raysFS, { a: v(null), sun: v(new V2()), k: v(0) }), fin: pmk(S.finalFS, { a: v(null), b: v(null), r: v(null), res: v(new V2()), uBl: v(0.5), uRad: v(0), uDark: v(0), uT: v(0), uFade: v(0), uExp: v(1), uGr: U.uGr, uFlC: v(new V3(1, 1, 1)) }) };
    this.bm = new THREE.ShaderMaterial({ vertexShader: S.quadVS, fragmentShader: fx(S.bakeFS), depthTest: false, depthWrite: false, uniforms: { ...U, uShift: v(new V2()), uTexel: v(1), uDk: v(1), uOcc: v(Array.from({ length: 24 }, () => new V4())), uOch: v(new Float32Array(24)) } });
    this.panM = new THREE.ShaderMaterial({ vertexShader: S.quadVS, fragmentShader: fx(S.panFS), depthTest: false, depthWrite: false, uniforms: { ...U } });
    { const mx = { transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendEquation: THREE.MaxEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor }; this.tm = new THREE.ShaderMaterial({ vertexShader: S.trkVS, fragmentShader: fx(S.trkFS), uniforms: { uA: v(new V2()), uB: v(new V2()), uOff: v(new V2()), uW: v(3), uKind: v(new V4()) }, ...mx }); this.tq = new THREE.Mesh(quad, this.tm); this.tq.frustumCulled = false; this.ts = new THREE.Scene(); this.ts.add(this.tq); }
    this.maps = [{ rt: this.near, n: NN, tx: NS / NN, ahead: 178, dk: 1, x: null, s: null, roll: 0 }, { rt: this.far, n: FN, tx: FS_ / FN, ahead: 1580, dk: 0.4, x: null, s: null, roll: 0 }]; this.items = []; this.stamps = []; this.panN = 0; this.panI = 0; this.cur = {};
    this.pulses = []; this.setWorld(0, 0); this.resize();
  }
  buildDrop(mat, add) {
    // round at the nose, drawn out to a needle behind
    const pts = []; for (let i = 0; i <= 60; i++) { const t = i / 60, a = t * Math.PI; const r = Math.sin(a) * Math.pow(Math.sin(a / 2), 1.0) * 0; const z = -1.0 + 3.6 * Math.pow(t, 1.35); const u = (z + 1) / 3.6; const rr = 0.86 * Math.sqrt(Math.max(0, 1 - Math.pow(1 - Math.min(u / 0.30, 1), 2))) * Math.pow(1 - Math.max(0, (u - 0.30) / 0.70), 1.7) * (1); pts.push(new V2(Math.max(rr, 0.0001), z)); }
    const body = this.bodyG = new THREE.LatheGeometry(pts, 72); body.rotateX(Math.PI / 2); body.computeVertexNormals();
    const dm = this.dm = mat(S.dropVS, S.dropFS, { side: THREE.DoubleSide }), gm = this.gm = mat(S.dropVS, S.glowFS, { side: THREE.DoubleSide }, { uK: { value: 2 } });
    const s = this.ship = new THREE.Group(); s.add(new THREE.Mesh(body, dm)); this.wings = [];
    const blade = () => { // a thin swept blade, with a little thickness so the mirror catches it
      const n = 18, P = [], I = []; for (let i = 0; i <= n; i++) { const t = i / n, x = t * 3.5, le = -0.55 + 1.9 * Math.pow(t, 1.25), ch = 0.95 * Math.pow(1 - t, 0.62) * (1 - 0.12 * t) + 0.02, y = 0.30 * t * t, th = 0.075 * (1 - t) + 0.008; P.push(x, y, le, x, y + th, le + ch * 0.4, x, y, le + ch, x, y - th, le + ch * 0.4); if (i < n) for (let k = 0; k < 4; k++) { const a = i * 4 + k, b = i * 4 + (k + 1) % 4; I.push(a, b, a + 4, b, b + 4, a + 4); } }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g; };
    for (const d of [1, -1]) { const w = new THREE.Group(), m = new THREE.Mesh(blade(), dm); m.scale.x = d; w.add(m); w.position.set(d * 0.55, 0.02, -0.1); s.add(w); this.wings.push(w); }
    const hal = this.halo = new THREE.Mesh(merged(frame(1, 0.021, 0.04, 0.01)), gm); hal.position.z = 0.5; s.add(hal);
    s.traverse((o) => { o.frustumCulled = false; o.renderOrder = 3; }); s.scale.setScalar(1.12); this.scene.add(s);
  }
  buildSmall(mat, add, pre) {
    const v = (value) => ({ value }), sc = this.scene, put = (m, o) => { m.frustumCulled = false; m.renderOrder = o; sc.add(m); return m; };
    { const g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(2, 2); g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('uv', q.attributes.uv); this.mP = new THREE.InstancedBufferAttribute(new Float32Array(260 * 4), 4).setUsage(THREE.DynamicDrawUsage); this.mC = new THREE.InstancedBufferAttribute(new Float32Array(260 * 3), 3).setUsage(THREE.DynamicDrawUsage); g.setAttribute('iP', this.mP); g.setAttribute('iC', this.mC); this.mG = g; put(new THREE.Mesh(g, mat(S.moteVS, S.moteFS, add)), 14); }
    { const n = this.pn = 2400, g = new THREE.BufferGeometry(); this.pp = new Float32Array(n * 3); this.pc4 = new Float32Array(n * 4); this.pz = new Float32Array(n); this.pv = new Float32Array(n * 3); this.pl = new Float32Array(n); this.pm0 = new Float32Array(n * 6); this.ph = 0; g.setAttribute('position', new THREE.BufferAttribute(this.pp, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('aC', new THREE.BufferAttribute(this.pc4, 4).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('aZ', new THREE.BufferAttribute(this.pz, 1).setUsage(THREE.DynamicDrawUsage)); this.pG = g; put(new THREE.Points(g, mat(S.partVS, S.partFS, pre)), 13); }
    { const n = 1100, a = new Float32Array(n * 3).map(Math.random), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(a, 3)); this.air = put(new THREE.Points(g, mat(S.airVS, S.airFS, add)), 11); }
    { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, -.85, .35, 0, .85, .35, 0, -.6, .7, 0, .6, .7, 0, 0, 1, 0], 3)); g.setIndex([0, 1, 2, 1, 3, 2, 2, 3, 4, 3, 5, 4, 4, 5, 6]); const n = 26000, a = new Float32Array(n * 4), Q = rng(11); let cx = 0, cy = 0, cw = 0; for (let i = 0; i < n; i++) { if (i % 9 === 0) { cx = Q(); cy = Q(); cw = Q(); } a.set([cx + (Q() - 0.5) * 0.0045, cy + (Q() - 0.5) * 0.0045, Q(), cw], i * 4); } g.setAttribute('iR', new THREE.InstancedBufferAttribute(a, 4)); this.reedG = g; g.instanceCount = n; this.reeds = put(new THREE.Mesh(g, mat(S.reedVS, S.reedFS, { side: THREE.DoubleSide })), 1); }
    { const q = new THREE.PlaneGeometry(2, 2, 40, 14), P = [...q.attributes.position.array], I = [...q.index.array]; let b = P.length / 3; for (let i = 0; i <= 14; i++) { P.push(-1, 0, Math.max(i / 14, .001), 1, 0, Math.max(i / 14, .001)); if (i < 14) I.push(b, b + 1, b + 2, b + 1, b + 3, b + 2), b += 2; } const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); this.wA = new THREE.InstancedBufferAttribute(new Float32Array(5 * 4), 4); this.wB = new THREE.InstancedBufferAttribute(new Float32Array(5 * 4), 4); g.setAttribute('iA', this.wA); g.setAttribute('iB', this.wB); g.instanceCount = 0; this.wG = g; put(new THREE.Mesh(g, mat(S.rayVS, S.rayFS, { side: THREE.DoubleSide })), 1);
      { const G = creatures(), bm = mat(S.beastVS, S.beastFS); this.zoo = {}; for (const k in G) { G[k].setAttribute('iG', new THREE.InstancedBufferAttribute(new Float32Array(160), 4).setUsage(THREE.DynamicDrawUsage)); const m = this.zoo[k] = put(new THREE.InstancedMesh(G[k], bm, 40), 1); m.count = 0; } this.herd = []; }
      { const g = new THREE.InstancedBufferGeometry(), n = this.rn = 90; g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, -1, 0, 0, 1, 0, 0, -1, 1, 0, 1, 1, 0], 3)); g.setIndex([0, 1, 2, 1, 3, 2, 2, 3, 4, 3, 5, 4]); this.rP = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4).setUsage(THREE.DynamicDrawUsage); this.rL = new THREE.InstancedBufferAttribute(new Float32Array(n), 1).setUsage(THREE.DynamicDrawUsage); g.setAttribute('iP', this.rP); g.setAttribute('iL', this.rL); g.instanceCount = n; this.rushU = { uDir: v(new V2(0, 1)), uCol: v(new V3(1, 1, 1)) }; this.rush = put(new THREE.Mesh(g, mat(S.rushVS, S.rushFS, { ...add, side: THREE.DoubleSide }, this.rushU)), 12); this.rs = Array.from({ length: n }, () => ({ s: -1e9, a: 0 })); this.rush.visible = false; }
      this.whales = [0, 1, 2, 3, 4].map((i) => ({ x: [-34, 42, -170, 190, 20][i], y: [46, 62, 104, 88, 135][i], ds: [150, 330, 420, 560, 760][i], s: [52, 40, 84, 60, 120][i], ph: i * 1.9, on: 0 })); }
    { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, .7, 0, 0, -.35, 0, 1.25, -.5, 0, 0, .7, 0, -1.25, -.5, 0, 0, -.35, 0], 3)); const n = 90, a = this.birds = new Float32Array(n * 4).map(Math.random); g.setAttribute('iR', new THREE.InstancedBufferAttribute(a, 4)); g.instanceCount = n; this.flock = { u: { uFlock: v(new V4()), uScat: v(0) }, x: -40, s: 400, y: 40, v: 46 }; put(new THREE.Mesh(g, mat(S.birdVS, S.birdFS, { side: THREE.DoubleSide }, this.flock.u)), 1); }
    this.trails = [0, 1].map(() => { const n = 90, g = new THREE.BufferGeometry(), I = []; for (let i = 0; i < n - 1; i++) { const a = i * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } const p = new THREE.BufferAttribute(new Float32Array(n * 6), 3).setUsage(THREE.DynamicDrawUsage), t = new THREE.BufferAttribute(new Float32Array(n * 8), 4).setUsage(THREE.DynamicDrawUsage); g.setAttribute('position', p); g.setAttribute('aT', t); g.setIndex(I); const m = put(new THREE.Mesh(g, mat(S.trailVS, S.trailFS, { ...add, side: THREE.DoubleSide }, { uCol: v(new V3()) })), 10); return { n, p, t, m, h: [] }; });
  }
  resize(w = innerWidth, h = innerHeight) {
    this.w = w; this.h = h; const pr = Math.min(devicePixelRatio || 1, [1, 1.3, 1.6][this.q], Math.sqrt([0.95e6, 1.8e6, 3.0e6][this.q] / (w * h))) * this.scale, W = this.W = Math.max(2, Math.round(w * pr)), H = this.H = Math.max(2, Math.round(h * pr));
    this.r.setPixelRatio(1); this.r.setSize(W, H, false); const T = (a, b, o) => new THREE.WebGLRenderTarget(Math.max(1, a), Math.max(1, b), { type: THREE.HalfFloatType, depthBuffer: false, generateMipmaps: false, ...o });
    this.main?.dispose(); this.dn?.forEach((t) => t.dispose()); this.upT?.forEach((t) => t.dispose()); this.rayT?.dispose(); this.ray2?.dispose();
    this.main = T(W, H, { depthBuffer: true, samples: [0, 2, pr > 1.4 ? 2 : 4][this.q] }); this.dn = []; this.upT = []; let a = W, b = H; for (let i = 0; i < 6; i++) { a = a >> 1; b = b >> 1; this.dn.push(T(a, b)); if (i < 5) this.upT.push(T(a, b)); }
    this.rayT = T(W >> 2, H >> 2); this.ray2 = T(W >> 2, H >> 2); this.cam.aspect = W / H; this.cam.updateProjectionMatrix();
  }
  setQuality(q) { this.q = q; this.reedG.instanceCount = [7000, 15000, 26000][q]; this.mkPan(); this.panFull = true; this.resize(this.w, this.h); }
  // --- worlds
  // each world has two skies: the one you arrive under and the one it turns into
  tone(dt) { const U = this.U, C0 = this.cur, a = lerpPal(this._a || (this._a = {}), PAL[this.world], LATE[this.world], prog(this.tr >= 0 ? 1 : this.pr)), t = this.tr >= 0 ? Math.min(1, this.tr) : 0, e = t * t * (3 - 2 * t);
    lerpPal(C0, a, PAL[this.to], e); for (const k in C0) { if (k[0] !== 'u') continue; if (typeof C0[k] === 'number') U[k].value = C0[k]; else U[k].value.copy(C0[k]); } U.uSun.value.normalize(); const p = U.uPl.value, l = Math.hypot(p.x, p.y, p.z); p.x /= l; p.y /= l; p.z /= l;
    for (const [k, n] of SK) { U[n + 'A'].value.copy(a[k]); U[n + 'B'].value.copy(this.tr >= 0 ? PAL[this.to][k] : a[k]); } const w = SAND[this.world], z = SAND[this.to]; U.uWet.value.set(w.wet, z.wet); U.uSpark.value.set(w.sp, z.sp); U.uAirM.value = WORLDS[t < 0.5 ? this.world : this.to].air[2]; this.liftC.value.copy(U.uEmis.value).multiplyScalar(0.55 / Math.max(U.uEmis.value.x, U.uEmis.value.y, U.uEmis.value.z)); }
  setWorld(i, pr = this.pr) { this.world = this.to = i; this.tr = -1; this.pr = pr; this.U.uFront.value.set(0, 0, -9999, 0); this.tone(0); }
  fresh() { this.maps.forEach((m) => { m.x = null; }); this.panFull = true; this.trkS = null; }
  change(to, x, s, quiet) { this.to = to; this.tr = 0; this.fs = s; this.fk = quiet ? 0.002 : 1; this.U.uFront.value.set(x, s - this.O, 0, this.fk); }
  pulse(x, s, k = 1, sp = 95) { this.pulses.push({ x, s, r: 2, k, sp }); if (this.pulses.length > 6) this.pulses.shift(); }
  setFinish(i) { const f = FINISHES[i] || FINISHES[0]; this.U.uTint.value.copy(col(f.tint)); this.core = col(...f.core); this.U.uCore.value.copy(this.core); }
  // --- particles. k is coverage: 0 glows, 1 hides what is behind
  part(x, y, s, vx, vy, vs, c, k, size, life, grav = 0, grow = 0) { const i = this.ph = (this.ph + 1) % this.pn, a = i * 3; this.pp[a] = x; this.pp[a + 1] = y; this.pp[a + 2] = -(s - this.O); this.pv[a] = vx; this.pv[a + 1] = vy; this.pv[a + 2] = -vs; this.pl[i] = life; this.pm0.set([life, c.x, c.y, c.z, k, size], i * 6); this.pg = this.pg || new Float32Array(this.pn * 2); this.pg[i * 2] = grav; this.pg[i * 2 + 1] = grow; }
  burst(x, y, s, n, sp, c, k, size, life, vs = 0, grav = 0, grow = 0) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, u = Math.random() * 2 - 1, r = Math.sqrt(1 - u * u), q = sp * (0.3 + Math.random() * 0.7); this.part(x, y, s, Math.cos(a) * r * q, u * q, Math.sin(a) * r * q + vs, c, k, size * (0.5 + Math.random()), life * (0.5 + Math.random() * 0.6), grav, grow); } }
  parts(dt) { const p = this.pp, v = this.pv, c = this.pc4, m = this.pm0, g = this.pg; if (!g) return; for (let i = 0; i < this.pn; i++) { if (this.pl[i] <= 0) { if (this.pz[i]) { this.pz[i] = 0; c[i * 4] = c[i * 4 + 1] = c[i * 4 + 2] = c[i * 4 + 3] = 0; } continue; } this.pl[i] -= dt; const a = i * 3, b = i * 6, L = m[b], u = Math.max(0, this.pl[i] / L), dr = Math.exp(-dt * 1.4); v[a + 1] -= g[i * 2] * dt; v[a] *= dr; v[a + 1] *= dr; v[a + 2] *= dr; p[a] += v[a] * dt; p[a + 1] += v[a + 1] * dt; p[a + 2] += v[a + 2] * dt; const f = u * u * (3 - 2 * u) * Math.min(1, (1 - u) * 12), k = m[b + 4]; c[i * 4] = m[b + 1] * f; c[i * 4 + 1] = m[b + 2] * f; c[i * 4 + 2] = m[b + 3] * f; c[i * 4 + 3] = k * f; this.pz[i] = m[b + 5] * (1 + (1 - u) * g[i * 2 + 1]); } for (const k of ['position', 'aC', 'aZ']) this.pG.attributes[k].needsUpdate = true; }
  sandCol(k = 1) { const U = this.U, a = this.tr >= 0 ? U.uSandB.value : U.uSandA.value, s = U.uSunC.value, m = U.uAmb.value, w = this.tr >= 0 ? U.uWet.value.y : U.uWet.value.x; return w > 0.5 ? new V3(0.55, 0.85, 0.85).multiplyScalar(0.55 * k) : new V3(a.x * (s.x * 0.45 + m.x), a.y * (s.y * 0.45 + m.y), a.z * (s.z * 0.45 + m.z)).multiplyScalar(k); }
  // --- everything that stands on the ground
  hideX(o) { const c = this.cam.position, d = this._f || (this._f = new V3()); const dx = o.x - c.x, dz = -(o.s - this.O) - c.z, l = Math.hypot(dx, dz), m = (o.h || o.r || 40) * 1.2 + 30; if (l < m) return false; return (dx * d.x + dz * d.z) / l < this._fc - m / l; }
  place(items, s0, cur) {
    const M = this._m || (this._m = new THREE.Matrix4()), q = this._q || (this._q = new THREE.Quaternion()), e = this._e || (this._e = new THREE.Euler()), p = this._p || (this._p = new V3()), z = this._z || (this._z = new V3()), n = {}; for (const k in this.inst) n[k] = 0; let portal = null, nl = 0, ne = 0; this.items = items; this.herd = [];
    for (let i = Math.max(0, cur - 8); i < items.length; i++) {
      const o = items[i]; if (o.s < s0 - 130) continue; if (o.s > s0 + 3400) break; const t = o.t; if (t === 'ruin' && !o.big && o.s > s0 + 2000 && o.h < 90) continue; if (this.hideX(o)) continue;
      if (t === 'cipher' || t === 'beam') continue; if (t === 'beast') { if (o.s < s0 + 1500) this.herd.push(o); continue; } if (t === 'portal') { if (!o.quiet) portal = portal || o; continue; }
      if (t === 'lift') { if (nl < 20 && o.s < s0 + 1650) { const m = this.lifts[nl++], H = o.top + 20; m.visible = true; m.position.set(o.x, o.y + H / 2 - 5, -(o.s - this.O)); m.scale.set(o.r * 0.9, H, o.r * 0.9); } continue; }
      if (t === 'echo') { if (o.s > s0 + 2300 || ne > 1) continue; const m = this.spots[ne], b = this.beacons[ne]; ne++; const key = o.w * 3 + o.n; let g = this.placeG.get(key); if (!g) { g = merged(PLACES[o.w][o.n]()); this.placeG.set(key, g); } m.geometry = g; m.visible = true; m.position.set(o.x, o.y, -(o.s - this.O)); m.rotation.set(0, o.a, 0); m.updateMatrixWorld(); b.visible = o.on; b.position.set(o.x, o.y + 320, m.position.z); const w = 2.4 + Math.min(1, (o.s - s0) / 900) * 4; b.scale.set(w, 640, w); if (key === 17) { if (!this.first) { this.first = new THREE.Mesh(this.bodyG, this.dm); this.first.frustumCulled = false; this.first.renderOrder = 3; this.scene.add(this.first); } this.firstOn = true; this.first.scale.setScalar(17); this.first.rotation.set(Math.PI / 2, 0, 0); this.first.position.set(o.x, o.y + 44 + Math.sin(this.time * 0.5) * 2, m.position.z); this.first.updateMatrixWorld(); } continue; }
      if (t !== 'ruin' && o.s > s0 + 1900 && t !== 'gate') continue; if (t === 'gate' && !o.on) continue;
      const k = t === 'spire' ? t + o.k : t === 'ruin' ? o.k : t, m = this.inst[k]; if (!m || n[k] >= m.instanceMatrix.count) continue; p.set(o.x, o.y, -(o.s - this.O)); e.set(0, o.a || 0, 0); z.setScalar(1);
      if (t === 'spire') { p.y -= 3; z.set(o.r * 1.15, o.h + 3, o.r * 1.15); } else if (t === 'stone') { e.set(o.a, o.a * 2 + this.time * 0.07, 0); z.setScalar(o.r); p.y += Math.sin(this.time * 0.6 + o.a) * 0.7; } else if (t === 'gate') e.set(0, 0, 0);
      else if (k === 'ruin0') { p.y -= 8; z.set(o.r, o.h * 1.2, o.r); } else if (k === 'ruin1') { e.set(0.12, (o.a % 1) - 0.5, (o.a % 0.7) - 0.35); z.setScalar(o.h * 0.55); } else if (k === 'ruin2') { e.set(0, (o.a % 1.2) - 0.6, 0.1); z.setScalar(o.h * 0.55); } else if (k === 'ruin3') { p.y -= 6; z.set(o.h * 0.22, o.h, o.h * 0.22); } else if (t === 'ruin') { p.y -= o.h * 0.03; z.setScalar(o.h * { dish: 0.45, tree: 0.8, lattice: 0.42, pillars: 0.6, ribs: 0.8, shards: 0.8, barrels: 0.7, steps: 0.8, rings: 0.8 }[k]); if (k === 'ribs' || k === 'barrels') e.y = (o.a % 1.4) - 0.7; if (k === 'shards') p.y += Math.sin(this.time * 0.4 + o.a) * 1.2; }
      M.compose(p, q.setFromEuler(e), z); m.setMatrixAt(n[k]++, M);
    }
    for (const k in this.inst) { this.inst[k].count = n[k]; this.inst[k].visible = n[k] > 0; this.inst[k].instanceMatrix.needsUpdate = true; } for (let i = nl; i < this.lifts.length; i++) this.lifts[i].visible = false; for (let i = ne; i < 2; i++) this.spots[i].visible = this.beacons[i].visible = false; if (this.first) { this.first.visible = !!this.firstOn; this.firstOn = false; }
    this.po = portal; this.portal.visible = this.veil.visible = !!portal; if (portal) { this.portal.position.set(portal.x, portal.y + 62, -(portal.s - this.O)); this.veil.position.copy(this.portal.position); }
  }
  // the animals walk whether you look or not
  walk(t, dt) {
    const M = this._m, q = this._q, e = this._e, p = this._p, z = this._z, n = {}, S = this.U.uBst.value; let sh = 0; for (const k in this.zoo) n[k] = 0;
    const put = (k, x, y, s, yaw, pit, sc, g, sq, gl, seed) => { const m = this.zoo[k]; if (n[k] >= 40) return; M.compose(p.set(x, y, -(s - this.O)), q.setFromEuler(e.set(pit, yaw, 0, 'YXZ')), z.setScalar(sc)); m.setMatrixAt(n[k], M); m.geometry.attributes.iG.setXYZW(n[k]++, g, sq, gl, seed); };
    for (const o of this.herd) { const B = beastAt(o, t), h = o.hit != null ? t - o.hit : 9, sq = h < 1.6 ? Math.exp(-h * 3.2) * Math.cos(h * 15) : B.hop ? 0.18 - o.up * 0.3 : 0, gl = h < 2 ? 2.5 * Math.exp(-h * 2) : 0, yaw = -o.hd; o.gt = (o.gt ?? o.ph) + dt * B.gait * (2 + o.v * 0.9) / Math.sqrt(o.z);
      if (B.long) for (let j = 0; j < B.long; j++) { const w = j * 1.25 - t * 1.6 + o.ph, back = (j - (B.long - 1) / 2) * 8.5 * o.z, d = B.long - 1 - j; put(j === B.long - 1 ? 'serpentHead' : 'serpent', o.bx - Math.sin(o.hd) * -back, o.by + B.y * o.z + Math.sin(d * 1.25 - t * 1.6 + o.ph) * 3.2 * o.z, o.bs + Math.cos(o.hd) * back, yaw, -Math.cos(d * 1.25 - t * 1.6 + o.ph) * 0.42, o.z * (0.62 + 0.38 * Math.sin((j + 1) / B.long * 2.6)), 0, sq * 0.6, gl, o.ph); }
      else put(o.k, o.bx, o.by - 0.25 * o.z, o.bs, yaw, 0, o.z, o.gt, sq, gl, o.ph);
      if (sh < 12 && o.bs > this.sh0 - 40) S[sh++].set(o.bx, o.by + B.y * o.z, -(o.bs - this.O), B.r * o.z * (B.long ? 1.4 : 1.1)); }
    if (sh < 12) S[sh].w = 0; for (const k in this.zoo) { const m = this.zoo[k]; m.count = n[k]; m.visible = n[k] > 0; m.instanceMatrix.needsUpdate = m.geometry.attributes.iG.needsUpdate = true; }
  }
  // where the skin of a glider is, over a point on the ground. null if there is nothing there
  rayY(w, x, s) { const dx = (x - w.px) / w.s, dz = -(s - w.s0) / w.s, u = Math.abs(dx) / 1.02; if (u >= 0.98) return null; const le = -0.62 + 0.95 * Math.pow(u, 1.45), ch = 1.04 * Math.pow(1 - u, 0.72) * (1 - 0.30 * Math.sin(u * 3.14)) + 0.012, t = (dz - le) / ch; if (t < 0 || t > 1) return null; const th = Math.sin(3.14159 * t), rl = w.rl || 0; return w.py + w.s * (0.17 * th * Math.exp(-u * u * 20) + 0.03 * th * (1 - u) + Math.sin((this.time % 3600) * 0.95 + w.ph - u * 1.5) * u * u * 0.36 + 0.05 * u + dx * Math.tan(rl)); }
  // build the next landmarks while nothing else is happening, never in the middle of a turn
  prep(w) { const go = window.requestIdleCallback ? (f) => requestIdleCallback(f, { timeout: 4000 }) : (f) => setTimeout(f, 200); const q = [0, 1, 2].map((n) => [w * 3 + n, PLACES[w][n]]).filter(([k]) => !this.placeG.has(k)); const next = () => { const j = q.shift(); if (!j) return; if (!this.placeG.has(j[0])) this.placeG.set(j[0], merged(j[1]())); go(next); }; go(next); }
  // draw everything once behind the loading screen so no shader is met for the first time in flight
  warm(st) { const l = []; this.herd = []; this.placeG.set(-1, null); this.placeG.delete(-1); this.scene.traverse((o) => { if (o.isMesh || o.isPoints) { l.push([o, o.visible, o.count]); o.visible = true; if (o.isInstancedMesh) o.count = 1; } }); this.cam.position.set(0, 60, 0); this.r.setRenderTarget(this.main); this.r.render(this.scene, this.cam); for (const [o, v, c] of l) { o.visible = v; if (o.isInstancedMesh) o.count = c; } const t = new THREE.Scene(); t.add(new THREE.Mesh(this.sky.geometry, this.skyB)); this.r.compileAsync?.(t, this.cam).catch(() => {}); }
  // --- the baked land. Only the strips that scroll into view are drawn, plus a few rows a frame to follow the light
  strip(m, x0, x1, s0, s1) { // absolute texel ranges
    const r = this.r, n = m.n, U = this.bm.uniforms, Or = this.O / m.tx; U.uTexel.value = m.tx; U.uDk.value = m.dk;
    if (m.tx < 2) { const a = s0 * m.tx - 40, b = s1 * m.tx + 420; let k = 0; for (const o of this.items) { if (o.s < a) continue; if (o.s > b || k > 23) break; const st = o.t === 'stone', w = st || o.t === 'spire' ? o.r : o.t === 'node' ? 4 : o.t === 'ruin' ? (o.k === 'ruin0' ? o.r : o.k === 'ruin3' ? o.h * 0.09 : o.k === 'tree' ? 3 : 0) : 0; if (!w) continue; U.uOcc.value[k].set(o.x, o.y, -(o.s - this.O), w); U.uOch.value[k] = st ? -1 : o.t === 'node' ? 18 : o.h; k++; } for (; k < 24; k++) U.uOcc.value[k].w = 0; }
    const mod = (a) => ((a % n) + n) % n; this.fsq.material = this.bm; m.rt.scissorTest = true;
    for (let a = x0; a < x1;) { const u = mod(a), w = Math.min(x1 - a, n - u); for (let b = s0; b < s1;) { const t = mod(b), h = Math.min(s1 - b, n - t); m.rt.scissor.set(u, t, w, h); U.uShift.value.set(a - u, b - t - Or); r.setRenderTarget(m.rt); r.render(this.ps, this.pc); b += h; } a += w; }
  }
  bake(cx, cs) {
    for (const m of this.maps) { const n = m.n, x = Math.floor(cx / m.tx) - n / 2, s = Math.floor((cs + m.ahead) / m.tx) - n / 2;
      if (m.x == null || Math.abs(x - m.x) >= n || Math.abs(s - m.s) >= n) { m.x = x; m.s = s; this.strip(m, x, x + n, s, s + n); }
      else { const ds = s - m.s, dx = x - m.x; m.s = s; m.x = x; if (ds > 0) this.strip(m, x, x + n, s + n - ds, s + n); else if (ds < 0) this.strip(m, x, x + n, s, s - ds); if (dx > 0) this.strip(m, x + n - dx, x + n, s, s + n); else if (dx < 0) this.strip(m, x, x - dx, s, s + n);
        const k = this.tr >= 0 ? 14 : 3; m.roll = (m.roll + k) % n; this.strip(m, x, x + n, s + m.roll, Math.min(s + n, s + m.roll + k)); } }
    const m = this.maps[0]; this.U.uMapC.value.set((m.x + m.n / 2) * m.tx, (m.s + m.n / 2) * m.tx - this.O);
  }
  paint(live) { // the sky, one slice a frame, cross-fading between finished paintings
    const U = this.U, r = this.r, P = this.pans, w = P[0].width, h = P[0].height, draw = (t, a, b) => { t.scissorTest = true; t.scissor.set(a, 0, b - a, h); this.fsq.material = this.panM; r.setRenderTarget(t); r.render(this.ps, this.pc); };
    if (this.panFull) { this.panFull = false; draw(P[0], 0, w); draw(P[1], 0, w); this.panI = 0; this.panN = 0; }
    const i = this.panI, A = P[i], B = P[(i + 1) % 3], D = P[(i + 2) % 3]; draw(D, Math.floor(w * this.panN / PST), Math.floor(w * (this.panN + 1) / PST)); U.uPanA.value = A.texture; U.uPanB.value = B.texture; U.uPanK.value = this.panN / PST; if (++this.panN >= PST) { this.panN = 0; this.panI = (i + 1) % 3; }
    this.sky.material = live ? this.skyB : this.skyA;
  }
  // --- marks in the sand. kind: 0 a groove between two points, 1 a crater
  stamp(x0, s0, x1, s1, w, k, lean = 0, edge = 0, kind = 0) { this.stamps.push([x0, s0, x1, s1, w, k, lean, edge, kind]); }
  track(p) {
    const r = this.r, t = this.trk, res = 4, wipe = (x0, x1, s0, s1) => { t.scissorTest = true; const n = 512, mod = (a) => ((a % n) + n) % n; for (let a = x0; a < x1;) { const u = mod(a), w = Math.min(x1 - a, n - u); for (let b = s0; b < s1;) { const y = mod(b), h = Math.min(s1 - b, n - y); t.scissor.set(u, y, w, h); r.setRenderTarget(t); r.clear(true, false, false); b += h; } a += w; } };
    const X = Math.floor(p.x * res) - 256, Y = Math.floor(p.s * res) - 256; r.setClearColor(0x000000, 0);
    if (this.trkS == null || Math.abs(Y - this.trkS) >= 512 || Math.abs(X - this.trkX) >= 512) wipe(X, X + 512, Y, Y + 512); else { const dy = Y - this.trkS, dx = X - this.trkX; if (dy > 0) wipe(X, X + 512, Y + 512 - dy, Y + 512); else if (dy < 0) wipe(X, X + 512, Y, Y - dy); if (dx > 0) wipe(X + 512 - dx, X + 512, Y, Y + 512); else if (dx < 0) wipe(X, X - dx, Y, Y + 512); } this.trkS = Y; this.trkX = X;
    if (this.stamps.length) { t.scissorTest = false; r.setRenderTarget(t); const u = this.tm.uniforms, f = (v) => v - Math.floor(v / 128) * 128; for (const [x0, s0, x1, s1, w, k, lean, edge, kind] of this.stamps) { const ax = f(x0), ay = f(s0); u.uA.value.set(ax, ay); u.uB.value.set(ax + x1 - x0, ay + s1 - s0); u.uW.value = w; u.uKind.value.set(kind, k, lean, edge); for (const ox of ax < w * 2 ? [0, 128] : ax > 128 - w * 2 ? [0, -128] : [0]) for (const oy of ay < w * 2 + 4 ? [0, 128] : ay > 124 - w * 2 ? [0, -128] : [0]) { u.uOff.value.set(ox, oy); r.render(this.ts, this.pc); } } this.stamps.length = 0; }
  }
  rebase(s) { const O = Math.floor(s / 4096) * 4096; if (O === this.O) return; const d = O - this.O; this.O = O; for (let i = 0; i < this.pn; i++) this.pp[i * 3 + 2] += d; const f = this.U.uFront.value; f.y -= d; }
  // st: {p, items, cur, cam:{x,y,s,tx,ty,ts,roll,fov}, open, dark, fade, rad, next, beam}
  render(st, dt) {
    const U = this.U, p = st.p, c = st.cam; this.time += dt; U.uTime.value = this.time % 3600; this.rebase(c.s); const O = this.O;
    U.uPh.value.set(phases(O)); U.uAmp.value.set(amp.s0 - O, amp.w); U.uLa.value.fromArray(amp.a); U.uLb.value.fromArray(amp.a, 4); U.uLc.value.fromArray(amp.b); U.uLd.value.fromArray(amp.b, 4);
    if (this.tr >= 0) { this.tr += dt / 5.5; const t = Math.min(1, this.tr); U.uFront.value.z = 40 + 5200 * t * t; U.uFront.value.w = Math.max(0.0005, (1 - t) * (this.fk ?? 1)); if (this.tr >= 1) this.setWorld(this.to, 0); } if (this.tr < 0 && st.pr != null) this.pr = st.pr; this.tone(dt); this.items = st.items;
    this.bake(c.x, c.s); this.paint(st.live); this.track(p);
    this.pulses.forEach((u) => { u.r += u.sp * dt; u.k *= Math.exp(-dt * 0.95); }); this.pulses = this.pulses.filter((u) => u.k > 0.02); for (let i = 0; i < 6; i++) { const u = this.pulses[i]; if (u) U.uPulse.value[i].set(u.x, u.s - O, u.r, u.k); else U.uPulse.value[i].w = 0; }
    this.cam.position.set(c.x, c.y, -(c.s - O)); this.cam.up.set(Math.sin(c.roll || 0), Math.cos(c.roll || 0), 0); this.cam.lookAt(c.tx, c.ty, -(c.ts - O)); this.cam.fov = c.fov * (this.cam.aspect < 1 ? 1.18 : 1); this.cam.updateProjectionMatrix(); this.cam.updateMatrixWorld();
    U.uPx.value = this.H / (2 * Math.tan(this.cam.fov * Math.PI / 360)); for (const r of this.rings) { const q = r.uCell.value * 2, off = 0; r.uOrg.value.set(Math.floor(c.x / q) * q, Math.floor((c.s - O + off) / q) * q); }
    { const d = this.cam.getWorldDirection(this._f || (this._f = new V3())), l = Math.hypot(d.x, d.z) || 1; d.x /= l; d.z /= l; this._fc = Math.abs(d.y) > 0.6 ? -2 : Math.cos(Math.min(3, Math.atan(Math.tan(this.cam.fov * Math.PI / 360) * Math.max(1, this.cam.aspect)) * 1.12)); } this.poseShip(st, dt); this.motes(st); this.life(st, dt); this.parts(dt); this.place(st.items, c.s, st.cur); this.sh0 = c.s; this.walk(p.t || 0, dt); this.lines(st, dt);
    const nx = PAL[st.next ?? this.to]; this.pm.uniforms.uN1.value.copy(nx.uHor); this.pm.uniforms.uN2.value.copy(nx.uMid); this.pm.uniforms.uN3.value.copy(nx.uZen);
    // beams from the arrays
    const b = st.beam; this.array.visible = this.beam.visible = false; U.uBeam.value.w = 0; if (b) { const y = height(b.x, b.s), f = b.fire, k = f < 2.1 ? f / 2.1 : 1 + Math.min(1.9, (f - 2.1) * 1.3); U.uBeam.value.set(b.x, b.s - O, b.r, k); this.array.visible = true; const up = Math.min(1, f * 1.6); this.array.position.set(b.x, y + 330 - 90 * (1 - Math.pow(1 - up, 3)) + 0, -(b.s - O)); this.array.rotation.set(-Math.PI / 2, 0, this.time * 0.4 * (1 + k * 3)); this.array.scale.setScalar(0.001 + up); const on = f > 2.1 && f < 3.6; this.beam.visible = f > 0.5; const r = on ? b.r * (0.95 + Math.sin(this.time * 50) * 0.05) * Math.min(1, (f - 2.1) * 12) * Math.min(1, (3.6 - f) * 5) : 0.35 + k * 0.5; this.beam.scale.set(r, 300, r); this.beam.position.set(b.x, y + 130, -(b.s - O)); this.beam.material.uniforms.uK.value = on ? 3.4 : 0.7 * k; if (f > 3.6) this.beam.visible = false; }
    U.uFlash.value *= Math.exp(-dt * 7); if ((this.to === 3 || WORLDS[this.to].flash) && Math.random() < dt * 0.28) { U.uFlash.value = 1.6; this.onFlash?.(); }
    this.post(st);
  }
  poseShip(st, dt) {
    const U = this.U, p = st.p, s = this.ship, o = this.open = (this.open ?? 1) + ((st.open ? 1 : 0) - (this.open ?? 1)) * (1 - Math.exp(-dt * (st.open ? 6 : 13)));
    s.position.set(p.x, p.y, -(p.s - this.O)); const pit = Math.atan2(p.vy, p.vs); this.pit = (this.pit ?? 0) + (pit - (this.pit ?? 0)) * (1 - Math.exp(-dt * 9)); const bank = -(st.steer || 0) * 0.62 - p.vx * 0.0085, lead = (st.steer || 0) * 0.30, spin = p.roll > 0 ? -p.rollD * TAU * (1 - (p.roll * p.roll * (3 - 2 * p.roll))) : 0; this.bank = (this.bank ?? 0) + (bank - (this.bank ?? 0)) * (1 - Math.exp(-dt * 10)); this.yaw = (this.yaw ?? 0) + (-Math.atan2(p.vx, p.vs) * 0.9 - lead - (this.yaw ?? 0)) * (1 - Math.exp(-dt * 11)); s.rotation.set(this.pit, this.yaw, this.bank + spin, 'YXZ');
    this.oS = (this.oS ?? 1) + ((st.open ? 1 : 0) - (this.oS ?? 1)) * (1 - Math.exp(-dt * 3.2)); this.wings.forEach((w, i) => { const d = i ? -1 : 1, fl = Math.sin(this.time * 2.1) * 0.035 * o; w.rotation.set(0, -d * (1 - o) * 1.22, d * (0.05 + 0.16 * o + fl - (1 - o) * 0.1)); w.scale.set(0.42 + 0.58 * o, 1, 0.75 + 0.25 * o); w.position.x = d * (0.18 + 0.34 * o); });
    const hs = 0.6 + o * 1.35; this.halo.scale.setScalar(hs);  this.halo.position.z = 0.9 - o * 0.4; const jet = Math.min(1, (p.jet || 0) * 1.6), ch = jet + Math.min(1, (p.vs - 50) / 70) + Math.min(p.flow || 0, 8) * 0.07; U.uCharge.value = Math.max(0, ch) * 0.6 + (1 - o) * 0.5; this.gm.uniforms.uK.value = (0.9 + o * 1.2 + ch) ;
    U.uShip.value.set(p.x, p.y, -(p.s - this.O), 1); U.uShipL.value.copy(this.core).multiplyScalar((0.16 + 0.35 * Math.max(0, ch))); s.visible = !st.hide;
    s.updateMatrixWorld(); const fl = Math.min(1.6, 0.12 + Math.min(p.flow || 0, 8) * 0.10 + jet * 0.9 + (st.hard || 0) * 0.55);
    this.trails.forEach((T, i) => { const tip = this._t || (this._t = new V3()); tip.set((i ? -1 : 1) * 3.4, 0.28, 1.3).applyMatrix4(this.wings[i].matrixWorld); if (dt > 0) { T.h.unshift([tip.x, tip.y, this.O - tip.z, 0.25 + o * 0.75]); if (T.h.length > T.n) T.h.pop(); }
      const wd = 0.10 + fl * 0.22; for (let k = 0; k < T.n; k++) { const h = T.h[Math.min(k, T.h.length - 1)]; if (!h) break; const u = 1 - k / T.n, z = -(h[2] - this.O), w = wd * (0.5 + 1.6 * (1 - u)); const g = T.h[Math.min(k + 1, T.h.length - 1)], e = T.h[Math.max(k - 1, 0)] || h; const cp = this.cam.position; let ax = e[0] - g[0], ay = e[1] - g[1], az = g[2] - e[2], bx = h[0] - cp.x, by = h[1] - cp.y, bz = z - cp.z, nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx; const nl = Math.hypot(nx, ny, nz) || 1, ww = w * Math.max(1, Math.hypot(bx, by, bz) / 26) / nl; nx *= ww; ny *= ww; nz *= ww; const Pa = T.p.array, j = k * 6; Pa[j] = h[0] + nx; Pa[j + 1] = h[1] + ny; Pa[j + 2] = z + nz; Pa[j + 3] = h[0] - nx; Pa[j + 4] = h[1] - ny; Pa[j + 5] = z - nz; const Ta = T.t.array, l = k * 8; Ta[l] = Ta[l + 4] = u; Ta[l + 1] = 1; Ta[l + 5] = -1; Ta[l + 2] = Ta[l + 6] = h[3]; } T.p.needsUpdate = T.t.needsUpdate = true; T.m.material.uniforms.uCol.value.copy(this.core).multiplyScalar(0.5 + fl * 1.7); T.m.visible = !st.hide; });
  }
  motes(st) {
    let n = 0; const A = this.mP.array, B = this.mC.array, w = this._mc || (this._mc = new V3()), em = this.U.uEmis.value, m = Math.max(em.x, em.y, em.z, 0.01); w.copy(em).multiplyScalar(1 / m).lerp(new V3(1, 0.93, 0.78), 0.45);
    for (let i = st.cur; i < st.items.length && n < 258; i++) { const o = st.items[i]; if (o.s > st.cam.s + 760) break; if (!o.on || o.t !== 'cipher') continue; const f = Math.min(1, (st.cam.s + 760 - o.s) / 160); const cp = o.t === 'cipher'; A.set([o.x, o.y, -(o.s - this.O), (cp ? 3.4 + Math.sin(this.time * 3) * 0.4 : 1) * f], n * 4); if (cp) B.set([0.75, 0.9, 1.5], n * 3); else B.set([w.x, w.y, w.z], n * 3); n++; }
    this.mG.instanceCount = n; this.mP.needsUpdate = this.mC.needsUpdate = true;
  }
  life(st, dt) {
    const has = WORLDS[this.to].rays, c = st.cam; let n = 0; for (const w of this.whales) { const i = this.whales.indexOf(w), want = i < has ? 1 : 0; w.on += (want - w.on) * (1 - Math.exp(-dt * 0.6)); if (w.on < 0.02) continue; if (w.s0 == null || w.s0 < c.s - 230) { w.s0 = c.s + w.ds + 260; w.g = null; w.side = 0; } if (w.s0 > c.s + 2200) w.s0 = c.s + w.ds; w.s0 += (st.p.vs * 0.80 + 4 + Math.sin(this.time * 0.13 + w.ph) * 6) * dt; const x = pathX(w.s0) + w.x + Math.sin(this.time * 0.11 + w.ph) * 34, g = Math.max(height(x, w.s0), height(x, w.s0 + 90), height(x, w.s0 + 180)); if (w.g == null || Math.abs(w.g - g) > 160) w.g = g; w.g += (g - w.g) * (1 - Math.exp(-dt * 0.9)); w.dip = (w.dip || 0) + (w.dv || 0) * dt; w.dv = (w.dv || 0) + (-(w.dip) * 14 - (w.dv || 0) * 2.4) * dt; const y = w.g + w.y + Math.sin(this.time * 0.23 + w.ph) * 7 + (1 - w.on) * 200 + w.dip; w.px = x; w.py = y; w.rl = Math.cos(this.time * 0.11 + w.ph) * -0.16; this.wA.array.set([x, y, -(w.s0 - this.O), w.ph], n * 4); this.wB.array.set([w.s, w.rl, 0, 0], n * 4); n++; }
    this.wG.instanceCount = n; this.wA.needsUpdate = this.wB.needsUpdate = true;
    const f = this.flock; if (f.s < c.s - 90 || f.s > c.s + 1500) { f.s = c.s + 620 + Math.random() * 300; f.x = (Math.random() - 0.5) * 120; f.y = height(f.x, f.s) + 7; f.v = 8; f.up = 0; } const d = f.s - st.p.s; if (d < 190) { f.up = Math.min(1, f.up + dt * 0.7); } f.v += ((f.up ? st.p.vs * 0.86 : 8) - f.v) * dt * 0.9; f.s += f.v * dt; f.y += (height(f.x, f.s) + 9 + f.up * 32 - f.y) * dt * 1.2; f.u.uFlock.value.set(f.x, f.y, -(f.s - this.O), 1); f.u.uScat.value = f.up * 0.6;
  }
  // k: how low and how fast. The lines hug the ground and lean the way you are going
  lines(st, dt) { const p = st.p, k = st.low || 0; this.rk = (this.rk || 0) + (k - (this.rk || 0)) * (1 - Math.exp(-dt * 6)); const m = this.rush; m.visible = this.rk > 0.03; if (!m.visible) return; const A = this.rP.array, c = st.cam, v = Math.hypot(p.vx, p.vs) || 1; this.rushU.uDir.value.set(p.vx / v, p.vs / v); this.rushU.uCol.value.copy(this.sandCol(1)).lerp(this.U.uSunC.value, 0.12).multiplyScalar(0.55);
    this.rs.forEach((r, i) => { if (r.s < c.s - 6 || r.s > c.s + 260) { r.s = c.s + 30 + Math.random() * 200; const side = (Math.random() < 0.5 ? -1 : 1) * (2.5 + Math.random() * Math.random() * 46); r.x = p.x + p.vx / p.vs * (r.s - p.s) + side; r.h = 0.4 + Math.random() * Math.random() * 7; r.l = 3 + Math.random() * 9; r.a = 0; } r.a = Math.min(1, r.a + dt * 5); A[i * 4] = r.x; A[i * 4 + 1] = height(r.x, r.s) + r.h; A[i * 4 + 2] = -(r.s - this.O); A[i * 4 + 3] = r.a * this.rk; this.rL.array[i] = r.l * (0.5 + p.vs / 110); }); this.rP.needsUpdate = this.rL.needsUpdate = true; }
  pass(m, t) { this.fsq.material = m; this.r.setRenderTarget(t); this.r.render(this.ps, this.pc); }
  post(st) {
    const r = this.r, P = this.P; r.info.reset(); r.setRenderTarget(this.main); r.clear(true, true, false); r.render(this.scene, this.cam);
    let src = this.main.texture, w = this.W, h = this.H; this.dn.forEach((t, i) => { const u = P.down.uniforms; u.a.value = src; u.px.value.set(1 / w, 1 / h); u.first.value = i ? 0 : 1; this.pass(P.down, t); src = t.texture; w = t.width; h = t.height; });
    for (let i = 4; i >= 0; i--) { const u = P.up.uniforms; u.a.value = i === 4 ? this.dn[5].texture : this.upT[i + 1].texture; u.b.value = this.dn[i].texture; u.px.value.set(1 / this.dn[i + 1].width, 1 / this.dn[i + 1].height); u.k.value = 0.82; this.pass(P.up, this.upT[i]); }
    // sunlight streaming past whatever stands in front of it
    const s = this._s || (this._s = new V3()); s.copy(this.U.uSun.value).multiplyScalar(5000).add(this.cam.position).project(this.cam); const fw = this.U.uSun.value.dot(this.cam.getWorldDirection(this._d || (this._d = new V3()))); const e = Math.max(Math.abs(s.x), Math.abs(s.y)), k = fw > 0 ? Math.max(0, Math.min(1, (1.7 - e) / 0.8)) : 0;
    const ru = P.rays.uniforms; ru.a.value = this.main.texture; ru.sun.value.set(s.x * 0.5 + 0.5, s.y * 0.5 + 0.5); ru.k.value = k * 0.22 * (1 + this.U.uMist.value * 0.6); this.pass(P.rays, this.rayT);
    const f = P.fin.uniforms; f.a.value = this.main.texture; f.b.value = this.upT[0].texture; f.r.value = this.rayT.texture; f.uRad.value = st.rad || 0; f.uDark.value = st.dark || 0; f.uFade.value = st.fade || 0; if (st.fadeC) f.uFlC.value.copy(st.fadeC); f.uT.value = this.time; f.uBl.value = 0.115; f.uExp.value = st.exp || 1; this.pass(P.fin, null);
  }
}
