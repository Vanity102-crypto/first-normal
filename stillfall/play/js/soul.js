// The soul stage, behind the gate of the warden of Cinder (warden.js). Beat him and his gate lets you through to here, and the gate at the end goes on to Shelf.
// The opposite of Cinder: a black lake that ends at an edge. Its river goes over and down, and you with it: down the stair of water, through a ravine that comes apart as you pass,
// under a river that hooded giants hold up over your head, out on top of it, through a hall that folds, over the giant's lake, and up again with the whole river into the gate.
// The ground of all that is soulland.js, what moves on it soulrun.js, how it looks soulview.js. In here: the lake, the souls and the creatures.
// A soul lifts off the water as you pass, glows for a few breaths and lets go. None of them ever follows you. At the end every soul left rises at once and they make the gate.
// Its creatures are from Callum's drawings (soulbeasts.js), and each one moves the water: see the hand, eye, ghost and head below. The giant is its own (cyclops.js), see lay.
// The way through is a river of souls (soulriver.js): streams that carry you, the drowned rising in rows with gates of light between them, arms at the end, and the gate.
// main.js hands over what it knows in g. The water's own light is in soulfx.js
import * as THREE from './three.module.js';
import * as S from './shaders.js';
import { WORLDS, SOUL, ORDER } from './worlds.js';
import { pathX, rng, long } from './course.js';
import { height, amp } from './terrain.js';
import { toss, slide } from './sim.js';
import { soulVS, soulFS, beastSoul } from './soulfx.js';
import { SOULKINDS, soulBeast } from './soulbeasts.js';
import { Flow, CLIMB } from './soulriver.js';
import * as LAND from './soulland.js';
import { Run } from './soulrun.js';
import { SoulView } from './soulview.js';
import { bearer } from './soulkit.js';
import { SoulMusic } from './soulmus.js';
import { hand as spiral } from './soulhands.js';

const V3 = THREE.Vector3, V4 = THREE.Vector4, TAU = Math.PI * 2, turn = (a) => a - Math.round(a / TAU) * TAU, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ex = (dt, r) => 1 - Math.exp(-dt * r), ease = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); }, lerp = (a, b, k) => a + (b - a) * k;
const SHELF = ORDER[ORDER.indexOf(SOUL) + 1]; // the world after the soul stage, where its way out comes down
// souls on the way, the ones that make the gate, the most drawn at once, how close you pass to wake one, the gate's size (the veil is 166 from middle to corner)
const NS = 2000, NE = 520, MAX = 4800, WAKE = 24, RT = 166;
// what a soul looks like: cold, mostly. A few are warmer, as if they remember a sun
const HUE = [[0.42, 0.74, 1.0], [0.55, 0.62, 1.0], [0.38, 1.0, 0.86], [0.72, 0.86, 1.0], [0.70, 0.52, 1.0], [1.0, 0.72, 0.46]], HW = [0.34, 0.22, 0.16, 0.14, 0.09, 0.05];
const hue = (u) => { let k = 0; for (; k < HW.length - 1; k++) { if (u < HW[k]) break; u -= HW[k]; } return HUE[k]; };
// where the creatures are, in metres from the start of the stage and from the path
// the giant starts on the river at giant and walks up it toward you so you pass under it at meet
const AT = { head: [9500, 74], hand: [9630, -34], eye: [9560, 0], ghost: [9930, 150], hand2: [10110, 30], giant: [10090, 0] }, MEET = 9870, SHORE = 9340; // all of them live on the giant's lake, far down

export class Soul {
  constructor(V, g) {
    this.V = V; this.g = g; this.a = null; this.b = null; this.on = 0; this.T = 0; this.wl = 0; this.souls = []; this.end = []; this.rings = []; this.zoo = null; this.chime = 0; this.risen = -1; this.form = 0; this.ls = -1e18;
    const U = V.U, v = (x) => ({ value: x });
    Object.assign(U, { uSoulR: v(new V4(-1e9, -1e9, 0, 0)), uSoulQ: v(new V4()), uSoul: v(0), uSoulZ: v(new V4(-1e9, -1e9, 0, 0)), uSoulL: v(Array.from({ length: 8 }, () => new V4())), uSoulC: v(Array.from({ length: 8 }, () => new V3())), uSoulW: v(Array.from({ length: 16 }, () => new V4())) });
    this.run = new Run(); this.view = new SoulView(V, this.run); Object.assign(U, this.view.O); this.run.fx = (k, d) => this.happen(k, d);
    const keys = ['uSoul', 'uSoulZ', 'uSoulL', 'uSoulC', 'uSoulW', 'uSoulR', 'uSoulQ', ...Object.keys(this.view.O)], hook = (m) => { if (!m?.uniforms) return; for (const k of keys) m.uniforms[k] = U[k]; m.needsUpdate = true; };
    V.scene.traverse((o) => { const m = o.material; Array.isArray(m) ? m.forEach(hook) : hook(m); }); [V.panM, V.skyA, V.skyB, V.dm, V.cm, V.bm].forEach(hook);
    { const f = V.tone.bind(V), g0 = V.prep.bind(V); V.tone = (dt) => { f(dt); if (this.a != null && LAND.S.on) this.view.tone(this.cu ?? 0, this.lk ?? 0); }; V.prep = (w) => { if (w === SOUL) this.early(); return g0(w); }; } // the light of each stretch, and everything built while you are still in the world before
    const put = (m, o) => { m.frustumCulled = false; m.renderOrder = o; m.visible = false; V.scene.add(m); return m; }, H = (t) => t.replace('@HEAD@', S.HEAD);
    this.own = { uWl: v(0) }; this.hue = hue; this.flow = new Flow(this);
    // the giant that walks across the lake is made elsewhere (cyclops.js). If it is missing or breaks, the stage goes on without it
    this.cy = null; try { import('./cyclops.js').then((m) => { try { const c = new m.Cyclops(V); if (c?.obj) { c.obj.visible = false; V.scene.add(c.obj); } this.cy = c; this.cyAt = null; } catch (e) { console.warn('cyclops', e); } }).catch(() => {}); } catch { /* no giant */ }
    // the souls, and the souls again upside down in the water
    { const q = new THREE.InstancedBufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0], 3)); q.setIndex([0, 1, 2, 1, 3, 2]); this.iP = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 4), 4).setUsage(THREE.DynamicDrawUsage); this.iC = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 4), 4).setUsage(THREE.DynamicDrawUsage); q.setAttribute('iP', this.iP); q.setAttribute('iC', this.iC); q.instanceCount = 0; this.sq = q;
      const add = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor };
      this.sm = put(new THREE.Mesh(q, V.mat(H(soulVS), H(soulFS), add, this.own)), 13); this.mm = put(new THREE.Mesh(q, V.mat('#define MIRROR\n' + H(soulVS), '#define MIRROR\n' + H(soulFS), add, this.own)), 12); }
    // the creatures' clay, lit by the souls, and their reflections
    { const [a, b] = beastSoul(S.beastVS, S.beastFS, false), [c, d] = beastSoul(S.beastVS, S.beastFS, true); this.bm = V.mat(a, b); this.bmm = V.mat(c, d, { side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor }, this.own); }
    setTimeout(() => this.hatch(), 9000); // sculpted early, so they are there the first time
    // water thrown up here is dark silver, not the bright spray of a sunlit sea
    { const f = V.sandCol.bind(V); V.sandCol = (k) => { const c = f(k); return this.on > 0.02 && this.a != null && this.g.p && this.g.p.s > this.from ? c.lerp(new V3(0.13, 0.16, 0.22).multiplyScalar(k), this.on * 0.8) : c; }; }
    this.mk = {}; this.M = new THREE.Matrix4(); this.N = new THREE.Matrix4(); this.B = new THREE.Matrix4(); this.R = new THREE.Matrix4(); this.q = new THREE.Quaternion(); this.e = new THREE.Euler(); this.p3 = new V3(); this.s3 = new V3(); this.t3 = new V3();
    for (const k of SOULKINDS) { const n = k === 'neck' ? 4 : k === 'hand' ? 2 : k === 'figure' ? 18 : k === 'farm' ? 40 : k === 'arm' ? 28 : 1, geo = () => { const g = new THREE.BufferGeometry(); for (const [a, c] of [['position', 3], ['normal', 3], ['aX', 4], ['aG', 4], ['aC', 4]]) g.setAttribute(a, new THREE.BufferAttribute(new Float32Array(c * 3), c)); return g; }, gi = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4).setUsage(THREE.DynamicDrawUsage), li = new THREE.InstancedBufferAttribute(new Float32Array(n * 2), 2);
      const m = put(new THREE.InstancedMesh(geo(), this.bm, n), 1), r = put(new THREE.InstancedMesh(geo(), this.bmm, n), 2); for (const o of [m, r]) { o.geometry.setAttribute('iG', gi); o.geometry.setAttribute('iL', li); o.count = 0; } this.mk[k] = { m, r, n, i: 0, gi, ready: false }; }
  }
  // the creatures are sculpted off to one side the first time the stage comes near
  hatch() {
    if (this.zoo) return; this.zoo = 1; const got = (k, g) => { if (BIG[k]) { this.view.sculpted(k, g); return; } const o = this.mk[k]; for (const m of [o.m, o.r]) { g.setAttribute('iG', o.gi); g.setAttribute('iL', o.m.geometry.attributes.iL); m.geometry = g; } o.ready = true; };
    const BIG = { bearer, spiral }, L = ['bearer', 'spiral', 'figure', 'farm', 'boat', 'ferryman', 'oar', 'head', 'arm', 'hand', 'neck', 'eye', 'ghost', 'ghostMouth', 'wheel'].filter((k) => BIG[k] || SOULKINDS.includes(k)); let w = null; // in the order you meet them
    try { w = new Worker(new URL('./soulsculptor.js', import.meta.url), { type: 'module' }); } catch { w = null; }
    const plain = () => { const k = L.shift(); if (!k) return; try { got(k, BIG[k] ? BIG[k]() : soulBeast(k)); } catch (e) { console.error(e); } setTimeout(plain, 40); };
    if (!w) { plain(); return; } w.onmessage = ({ data }) => { const g = new THREE.BufferGeometry(); for (const n in data.a) g.setAttribute(n, new THREE.BufferAttribute(...data.a[n])); g.setIndex(new THREE.BufferAttribute(data.i, 1)); got(data.k, g); const k = L.shift(); if (k) w.postMessage(k); else w.terminate(); }; w.onerror = () => { w.terminate(); plain(); }; w.postMessage(L.shift());
  }
  // where the stage is, if it is anywhere near: in it, about to be (the warden's gate is open), or just out of it into Shelf
  zone() {
    const g = this.g, p = g.p; if (!p) return null;
    if (g.world === SOUL) return [g.s0, g.s0 + g.len]; if (g.next === SOUL) return [g.s0 + g.len, g.s0 + g.len + long(WORLDS[SOUL])];
    if (this.a != null && g.world === SHELF && p.s > this.b - 200 && p.s < this.b + 1500) return [this.a, this.b]; return null;
  }
  // lay the stage out. The same every time, like any course
  lay(a, b) {
    this.a = a; this.b = b; this.T = 0; this.risen = -1; this.form = 0; this.rings = []; this.lk = null; this.gT = null; this.hatch(); const R = rng(4242), r = (x, y) => x + (y - x) * R();
    this.from = this.g.world === SOUL ? a - 2000 : a - 150; if (amp.s0 === a && amp.w === 900 && this.g.world !== SOUL) amp.w = 300; // out of the furnace and onto the water, and the mirror only once it is flat
    LAND.lay(a); this.run.reset(); LAND.S.ring.length = 0; LAND.S.on = false; this.ground(true); this.wl = LAND.floor(9800); // wl: the giant's lake, where the creatures are
    const L = b - a, lie = (x, s) => (s < a + LAND.U0 ? 0 : height(x, s)); this.souls = []; for (let i = 0; i < NS; i++) { const u = (i + R()) / NS, s = a + 40 + u * (L - 420), v = s - a, far = R() < 0.24, w = Math.min(LAND.half(v), v < LAND.U0 ? 130 : 210), gs = (R() + R() + R() - 1.5) * 0.62, x = LAND.mid(v) + (far ? r(-0.92, 0.92) : gs) * w; this.souls.push({ s, x, y0: lie(x, s) + r(0.6, 2.4), c: hue(R()), k: r(0.55, 1.25), ph: R() * TAU, t: -1, dx: 0, ds: 0, z: r(0.75, 1.25) }); }
    const cx = 0, cy = 62; this.gate = { x: cx, y: cy, s: b }; this.end = [];
    for (let i = 0; i < NE; i++) { const e = i / NE * 3, k = Math.floor(e), f = e - k, A = Math.PI / 2 + k * TAU / 3, B = A + TAU / 3, in_ = R() < 0.18, w = in_ ? r(0.15, 0.85) : 1, tx = cx + (Math.cos(A) * (1 - f) + Math.cos(B) * f) * RT * w, ty = Math.max(2.4, cy + (Math.sin(A) * (1 - f) + Math.sin(B) * f) * RT * w), d = r(70, 560), an = R() * TAU, s0 = b - 340 + Math.sin(an) * d * 0.5, v = s0 - a, X = LAND.mid(v) + clamp(Math.cos(an) * d, -LAND.half(v) * 0.9, LAND.half(v) * 0.9);
      this.end.push({ x: X, s: s0, y0: lie(X, s0) + r(0.6, 2), tx, ty, ts: b + r(-2, 2), c: hue(R()), k: r(0.8, 1.3), ph: R() * TAU, dl: d / 560 * 2.2 + R() * 0.9, du: r(3.0, 4.6), in: in_ }); }
    const at = (k) => { const [d, o] = AT[k]; return [pathX(a + d) + o, a + d]; };
    this.beasts = [];
    { const [x, s] = at('head'); this.beasts.push({ k: 'head', x, s, y: this.wl + 30, y0: this.wl + 30, sc: 1.9, yaw: Math.PI, pit: 0, r: 8.6, st: 'look', t: 0, dk: 0 }); }
    for (const n of ['hand', 'hand2']) { const [x, s] = at(n); this.beasts.push({ k: 'hand', x, s, sc: 1.65, yaw: Math.PI, fi: 0, cd: 0, n: 0, heads: [0, 1].map((i) => ({ i, st: 'rest', t: 0, th: 0.1, rl: 0, gl: 0, tip: new V3(), hit: false })) }); }
    for (const o of this.beasts) if (o.k === 'hand') this.aim(o);
    { const [x, s] = at('eye'); this.beasts.push({ k: 'eye', x, s, sc: 1.35, vx: 0, vs: 0, cur: 1, q: new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.PI + 0.25, 0)), gl: 0, run: 0, hit: -9 }); }
    { const [x, s] = at('ghost'); this.beasts.push({ k: 'ghost', x, s, sc: 1.5, yaw: -1.2, v: 0, st: 'roll', t: 0, cd: 2, mo: 0, wa: 0, dir: 0, gl: 0, rp: 0 }); }
    // the giant's place: off to one side of the river, a little past the middle. It walks on its own from there (cyclops.js)
    { const [x, s] = at('giant'); this.giant = [x, s]; this.lays = (this.lays || 0) + 1; }
    // a few souls keep to each of them, circling slowly. They are all the light the creatures have
    this.keep = []; for (const o of this.beasts) { const big = false, n = 7, R0 = o.k === 'head' ? 26 : o.k === 'hand' ? 20 : 18; for (let i = 0; i < n; i++) this.keep.push({ o, r: R0 * r(0.85, 1.3), h: big ? r(-40, 40) : r(-4, 16), w: r(0.05, 0.14) * (R() < 0.5 ? -1 : 1), ph: i / n * TAU + r(-0.3, 0.3), c: hue(R() * 0.75), k: r(0.6, 1.0) }); }
    this.flow.lay(a, b, this.wl); // the river of souls and all that comes up out of it, soulriver.js
  }

  // ---------- the flight: fixed steps, from main.js tick
  step(dt) {
    const g = this.g, p = g.p, Z = this.zone(); if (!Z) { this.a = null; return; }
    if (this.a !== Z[0] || this.b !== Z[1] || p.s < this.ls - 30) { this.lay(Z[0], Z[1]); if (g.world === SOUL && p.s > this.a + LAND.U0) { const h = height(p.x, p.s); if (Math.abs(p.y - h) > 60) { p.x += LAND.mid(p.s - this.a) - pathX(p.s); p.y = height(p.x, p.s) + 14; this.g.snap?.(); } } } this.ls = p.s; // laid again for a new go, even at the same place
    this.ground(); if (p.s < this.a - 2500 || p.dead) return; this.T += dt; const u = this.cu = p.s - this.a;
    for (const r of LAND.S.ring) { r.r += r.v * dt; r.h *= Math.exp(-dt * 0.42); } if (LAND.S.ring.length) LAND.S.ring = LAND.S.ring.filter((r) => r.h > 0.3);
    if (u > -200 && u < LAND.SL) { this.run.step(dt, p, u, g.mode === 'play'); this.air(dt, p, u); }
    if (u > SHORE - 700 && u < 10900) for (const o of this.beasts) this[o.k](o, p, dt);
    this.flow.step(dt, p);
    // at the end every soul left rises at once, and they make the gate
    if (this.risen < 0 && p.s > this.b - CLIMB) { this.risen = this.T; this.sfx('gate', {}); for (const o of this.souls) if (o.t < 0 && o.s > p.s - 200) o.t = 0.001 + Math.random() * 0.8; }
  }
  // the ground is ours from a little before the gate of Cinder to a little past the end, and nobody else's. The land's own maps have to be told
  ground(now) { const p = this.g.p, on = this.a != null && p && p.s > this.a - 900 && p.s < this.b + 400 && (this.g.world === SOUL || this.g.next === SOUL || p.s > this.b - 60); if (on === LAND.S.on && !now) return; if (on === LAND.S.on) return; LAND.S.on = on; this.view.O.uSoA.value.y = on ? 1 : 0; this.view.O.uSoA.value.x = this.a - this.V.O; if (!on) { this.view.O.uSoHole.value.set(1e9, 1e9); return; } this.view.table(); if (p.s > this.a - 60) this.V.maps.forEach((m) => { m.x = null; }); else this.V.renew(this.a + LAND.U0 - 20); }
  // every shader and shape of the way down made ready, a few at a time
  async early() { const v = this.view; this.hatch(); if (v.made && v.ready) return; v.make(); const L = v.ms.slice(); for (let i = 0; i < L.length; i += 3) { await this.V.precompile(L.slice(i, i + 3)); await new Promise((y) => setTimeout(y, 100)); } v.ready = true; }
  // little things in the air that show what the place does to you: grit where a wall is about to go, spray where the river takes hold of you
  air(dt, p, u) {
    const V = this.V, R = this.run, W = this.view.own.uWmC.value; for (const o of R.slabs) { if (o.st !== 'crack' && o.st !== 'fall' || Math.random() > dt * 26) continue; const y = o.hy + 20 + Math.random() * o.len * 0.7; V.part(o.hx - o.sd * 3, y, this.a + o.u + (Math.random() - 0.5) * 24, -o.sd * (4 + Math.random() * 16), -4, (Math.random() - 0.5) * 8, Math.random() < 0.5 ? W.clone().multiplyScalar(0.5) : this.spray(1.2), 0.4, 0.7 + Math.random() * 1.4, 1.4 + Math.random(), 30, 0.2); }
    const c = this.view.curtain; if (c && !c.hit && u > c[0] - 2 && u < c[0] + 20 && Math.abs(p.x - c[1]) < 30) { c.hit = 1; p.vs += 10; p.water = 1; this.sfx('curtain', { x: p.x, s: p.s }); const w = this.spray(1.6); for (let i = 0; i < 130; i++) { const a = Math.random() * TAU, q = 6 + Math.random() * 22; V.part(p.x, p.y, p.s, Math.cos(a) * q, Math.sin(a) * q, p.vs * (0.4 + 0.8 * Math.random()), w, 0.25, 0.7 + Math.random() * 1.5, 0.7 + Math.random() * 0.7, 14, 1.2); } } else if (c && u < c[0] - 200) c.hit = 0;
  }
  // what happens on the way (soulrun.js), as light, spray, a shake and a sound. d.u is along the stage
  happen(k, d) {
    const V = this.V, p = this.g.p, s = this.a + (d.u ?? 0), dist = Math.abs(s - p.s), near = clamp(1 - dist / 420, 0, 1), W = this.view.own.uWmC.value, w = this.spray(1.3);
    const dust = (x, y, n, q, up, c, sz, g = 22) => { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = q * (0.3 + Math.random()); V.part(x + Math.cos(a) * 4, y, s + Math.sin(a) * 4, Math.cos(a) * v, up * Math.random(), Math.sin(a) * v, c, 0.3, sz * (0.6 + Math.random()), 1 + Math.random() * 1.2, g, 1.6); } };
    if (k === 'crack') this.sfx('so_crack', { x: d.hx, s }); else if (k === 'break') { this.sfx('so_break', { x: d.hx, s }); this.g.kick(0.25 * near, 0.3 * near); }
    else if (k === 'slab') { const x = d.hx - d.sd * Math.sin(d.end) * d.len, y = d.hy + Math.cos(d.end) * d.len; dust(x, y, 60, 30, 20, w, 3.4); dust(x, y, 40, 40, 34, W.clone().multiplyScalar(0.8), 0.8); dust(d.hx, d.hy + 8, 50, 26, 22, w, 3); this.sfx('so_slab', { x: d.hx, s }); this.g.kick(0.7 * near, 0.8 * near); this.ring(d.hx, s, 3, 30, 0.8, 0.5); }
    else if (k === 'tilecrack') { if (d.i % 3 === 0) this.sfx('so_tick', { x: p.x, s }); } else if (k === 'tile') { this.sfx('so_tile', { x: p.x, s }); dust(LAND.mid(d.u), -550, 10, 22, 10, W.clone().multiplyScalar(0.5), 1); this.g.kick(0.14, 0.12); }
    else if (k === 'bridge') this.sfx('so_break', { x: d.x, s }); else if (k === 'splash') { dust(d.x, d.y + 2, 26, 16, 46, w, 2.4); this.ring(d.x, s, 3, 26, 0.9, 0.5); this.sfx('so_splash', { x: d.x, s }); }
    else if (k === 'tooth') { if (dist < 260) this.sfx('so_grind', { x: p.x, s }); } else if (k === 'bell') this.sfx('so_bell', { x: d.x, s, u: d.u });
    else if (k === 'ring') { this.g.ev('gate', { x: d.x, y: d.y, s, r: d.r }); this.flow.burst(d.x, s, 0.5, d.y); }
    else if (k === 'wind') { const c = this.spray(1.5); for (let i = 0; i < 90; i++) { const a = i * 0.42, r = 4 + i * 0.32, q = 26 + i * 0.3; V.part(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r * 0.7 + 4, p.s + 20 + i * 1.6, -Math.sin(a) * q, Math.cos(a) * q * 0.7, p.vs * 1.05, c, 0.3, 0.5 + Math.random() * 0.9, 0.9 + Math.random() * 0.6, 0, 1.0); } this.sfx('so_wind', { x: d.x, s }); }
    else if (k === 'scrape') { const c = W.clone().multiplyScalar(0.8); for (let i = 0; i < 26; i++) V.part(d.x + d.sd * 1.5, d.y, p.s, -d.sd * (4 + Math.random() * 16), (Math.random() - 0.3) * 18, p.vs * (0.5 + 0.5 * Math.random()), c, 0, 0.35 + Math.random() * 0.4, 0.4 + Math.random() * 0.4, 18, 0.2); this.sfx('so_scrape', { x: d.x, s: p.s }); this.g.kick(0.2, 0.25); }
    else if (k === 'lost') this.sfx('so_lift', { x: p.x, s: p.s });
    else if (k === 'hit') { this.g.ev('thud', { hit: 1 }); this.g.kick(0.8, 1.0); this.sfx('chill', { x: p.x, s: p.s }); const c = this.spray(2.4); for (let i = 0; i < 50; i++) { const a = Math.random() * TAU, q = 8 + Math.random() * 24; V.part(p.x, p.y, p.s, Math.cos(a) * q, (Math.random() - 0.3) * q, Math.sin(a) * q + p.vs * 0.4, c, 0.2, 0.6 + Math.random() * 1.2, 0.6 + Math.random() * 0.6, 14, 1.0); } }
  }
  // touching something solid. It throws you if you came down on it, and you go round it if you came at its side
  touch(o, p, x, y, s, r, big, k) {
    const X = p.x - x, Y = p.y - y, Sd = p.s - s, d = Math.hypot(X, Y, Sd); if (d > r + 1.5 || d < 1e-3) return false; const nx = X / d, ny = Y / d, ns = Sd / d, fresh = o.ht == null || p.t - o.ht > 0.6, sd = X >= 0 ? 1 : -1;
    if (ny > 0.42 && fresh && !p.ride) { const vx = p.vx; toss(p, true, sd, big ? 1.15 : 1); p.vx = vx + nx * 16; } else slide(p, nx, ny, ns, r + 1.5 - d, sd, fresh ? 0.94 : 1); if (fresh) { this.g.ev('bounce', { k, big: big ? 1 : 0, bx: x, bs: s, side: ny <= 0.42 }); o.ht = p.t; } return true;
  }
  // a hand in the water. When you come close one of its heads rears up and slams down where you are going, and the water jumps out in a ring
  hand(o, p, dt) {
    // it aims at where you will be when the head comes down, about a second from when it rears up, and holds still while a head is coming down
    const up = o.heads.find((h) => h.st === 'up'), lead = up ? Math.max(0, 0.98 - up.t) : 0.98, fx = p.x + p.vx * lead, fs = p.s + p.vs * lead, d = Math.hypot(p.x - o.x, p.s - o.s), df = Math.hypot(fx - o.x, fs - o.s);
    const want = (d < 300 ? Math.atan2(-(fx - o.x), fs - o.s) : o.yaw) + (up ? Math.atan2(up.lat, up.far) : 0); if (!o.heads.some((h) => h.st === 'slam' || h.st === 'down')) o.yaw += turn(want - o.yaw) * ex(dt, up ? 7 : d < 120 ? 3 : 1.2); o.cd -= dt; let lean = 0; o.reach = o.reach || 12.6 * o.sc;
    for (const h of o.heads) {
      h.t += dt; const other = o.heads[1 - h.i];
      if (h.st === 'rest') { h.th = lerp(h.th, 0.1 + 0.09 * Math.sin(this.T * 0.9 + h.i * 2.2), ex(dt, 3)); h.gl = Math.max(0, h.gl - dt); if (o.cd <= 0 && other.st === 'rest' && Math.abs(df - o.reach) < 3.5 && d < 70 && this.g.mode === 'play' && h.i === o.n % 2) { h.st = 'up'; h.t = 0; o.n++; this.sfx('rear', { x: o.x, s: o.s }); } }
      else if (h.st === 'up') { const u = ease(h.t / 0.78); h.th = lerp(0.1, -0.62, u); h.gl = u * 2.4; lean = Math.min(lean, -0.16 * u); if (h.t > 0.78) { h.st = 'slam'; h.t = 0; } }
      else if (h.st === 'slam') { const u = clamp(h.t / 0.2, 0, 1); h.th = lerp(-0.62, 2.12, u * u); lean = Math.max(lean, 0.52 * u); h.gl = 2.4; if (u >= 1) { h.st = 'down'; h.t = 0; this.slam(o, h, p); o.reach = Math.hypot(h.tip.x - o.x, h.tip.s - o.s); } }
      else if (h.st === 'down') { h.th = 2.12 + Math.sin(h.t * 30) * 0.04 * Math.exp(-h.t * 6); lean = Math.max(lean, 0.52); h.gl = Math.max(0, h.gl - dt * 3); if (h.t > 0.5) { h.st = 'back'; h.t = 0; } }
      else if (h.st === 'back') { const u = ease(h.t / 1.2); h.th = lerp(2.12, 0.1, u); lean = Math.max(lean, 0.52 * (1 - u)); if (u >= 1) { h.st = 'rest'; h.t = 0; o.cd = 0.9; } }
    }
    o.fi += (lean - o.fi) * ex(dt, o.heads.some((h) => h.st === 'slam') ? 30 : 5);
    // where everything on it is now, and whether you are inside any of it
    this.pose(o); for (const h of o.heads) { const t = h.tip; this.touch(h, p, t.x, t.y, t.s, 2.1 * o.sc, false, 'hand'); if (h.st === 'slam' && !h.hit && Math.hypot(p.x - t.x, p.y - t.y, p.s - t.s) < 3.4 * o.sc) this.knock(h, p, t); }
    this.touch(o, p, o.px, o.py, o.ps, 3.2 * o.sc, true, 'hand');
  }
  // where each head comes down, in the hand's own frame, so it can turn to put it on you: how far to the side, how far out
  aim(o) { const k = [o.x, o.s, o.yaw, o.fi], H = o.heads.map((h) => h.th); o.x = 0; o.s = 0; o.yaw = 0; o.fi = 0.52; for (const h of o.heads) h.th = 2.12; this.pose(o); for (const h of o.heads) { h.lat = h.tip.x; h.far = h.tip.s; } [o.x, o.s, o.yaw, o.fi] = k; o.heads.forEach((h, i) => { h.th = H[i]; }); this.pose(o); }
  // the hand's frame, its palm, and the tip of each head, in the world
  pose(o) {
    const M = this.M, sc = o.sc; this.e.set(-o.fi, o.yaw, 0, 'YXZ'); this.q.setFromEuler(this.e); M.compose(this.p3.set(o.x, this.wl - 1.2, -o.s), this.q, this.s3.setScalar(sc)); o.mx = (o.mx || new THREE.Matrix4()).copy(M);
    const c = this.t3.set(0, 7.6, 0).applyMatrix4(M); o.px = c.x; o.py = c.y; o.ps = -c.z;
    for (const h of o.heads) { const N = this.neck(o, h, this.N), t = this.t3.set(0, 12, -0.3).applyMatrix4(N); h.tip.set(t.x, t.y, -t.z); h.tip.s = -t.z; h.mx = (h.mx || new THREE.Matrix4()).copy(N); }
  }
  neck(o, h, out) { const k = h.i ? [-0.45, 10.3, 0] : [-2.05, 10.0, 0], r = h.i ? -0.14 : 0.2; this.e.set(-h.th, 0, r + Math.sin(this.T * 0.7 + h.i) * 0.03, 'XYZ'); this.q.setFromEuler(this.e); out.compose(this.p3.set(...k), this.q, this.s3.setScalar(1)); return out.premultiply(o.mx); }
  slam(o, h, p) {
    const t = h.tip, x = t.x, s = t.s, d = Math.hypot(x - p.x, s - p.s), V = this.V, y = this.wl + 0.2; this.ring(x, s, 4, 26, 1.2, 0.30); this.ring(x, s, 2, 15, 0.8, 0.45); this.ring(x, s, 1, 8, 0.5, 0.7);
    // the ring of water thrown out sideways, and a column of it straight up
    const c = this.spray(1.1), w = this.spray(1.7); V.sand.fan(900, () => { const a = Math.random() * TAU, u = Math.random(), q = 14 + 26 * u, r0 = 3 + Math.random() * 3; V.sand.add(x + Math.cos(a) * r0, y, s + Math.sin(a) * r0, Math.cos(a) * q, 6 + 22 * Math.random() * (1.2 - u), Math.sin(a) * q, w, 0.10 + 0.08 * Math.random(), 1.6 + Math.random(), 1); });
    for (let i = 0; i < 80; i++) { const a = Math.random() * TAU, u = Math.random(); V.part(x + Math.cos(a) * 4, y, s + Math.sin(a) * 4, Math.cos(a) * (10 + 22 * u), 4 + 30 * Math.random() * (1 - u * 0.6), Math.sin(a) * (10 + 22 * u), i % 5 ? c : w, 0.32, 1.2 + 2.6 * Math.random(), 0.8 + Math.random(), 26, 1.6); }
    V.pulse(x, s, 0.8, 70); this.stir(x, s, 46); this.g.kick(clamp(0.9 - d / 160, 0, 0.6), clamp(1.4 - d / 90, 0.08, 1.2)); this.sfx('slam', { x, s });
  }
  // a head came down on you: you are shoved down and aside, and lose some speed. It takes nothing off you
  knock(h, p, t) { h.hit = true; if (p.inv > 0 || this.g.mode !== 'play') return; const sd = p.x >= t.x ? 1 : -1; p.vy = Math.min(p.vy, -28); p.vx += sd * 30; p.vs = Math.max(30, p.vs * 0.72); p.inv = 1.2; p.ride = null; this.g.ev('thud', { hit: 1 }); this.g.kick(1.2, 1.4); }
  // the eye. It floats, and it rolls when hit, faster the harder. It leaves a wake in the mirror
  eye(o, p, dt) {
    const r = 7.2 * o.sc, v = Math.hypot(o.vx, o.vs); o.y = this.wl + r * 0.42 + Math.sin(this.T * 0.6) * 0.4; o.gl = Math.max(0, o.gl - dt * 0.7);
    if (v > 0.05) { o.x += o.vx * dt; o.s += o.vs * dt; const f = Math.exp(-dt * (0.22 + 0.5 / (1 + v))); o.vx *= f; o.vs *= f; const ax = this.t3.set(-o.vs, 0, -o.vx).normalize(); this.q.setFromAxisAngle(ax, v / r * dt); o.q.premultiply(this.q); o.run += v * dt;
      if (o.run > 3.2) { o.run = 0; const k = clamp(v / 26, 0.1, 1); this.ring(o.x - o.vx / v * r * 0.7, o.s - o.vs / v * r * 0.7, r * 0.8, 7 + v * 0.3, 0.55 * k, 0.6); this.stir(o.x, o.s, r + 10); } this.foam(o, v, r, dt); }
    // the river carries it on, rolling, until you knock it out of the way
    if (o.cur && p.s > o.s - 900) { const w = clamp(1 - Math.hypot(o.vx, o.vs - 22) / 30, 0, 1); o.vs += (22 - o.vs) * dt * 0.5 * w; o.vx += (pathX(o.s) - o.x) * dt * 0.05 * w; }
    const px = pathX(o.s); if (Math.abs(o.x - px) > 420) { o.vx = -o.vx * 0.5; o.x = px + Math.sign(o.x - px) * 420; }
    const X = p.x - o.x, Y = p.y - o.y, Sd = p.s - o.s, d = Math.hypot(X, Y, Sd); if (d < r + 1.5 && d > 0.01) { const vn = -(p.vx * X + p.vy * Y + p.vs * Sd) / d; if (vn > 0) { const J = 2 + vn * 0.42; o.vx -= X / d * J; o.vs -= Sd / d * J; o.gl = Math.min(1.6, o.gl + J / 22); if (p.t - o.hit > 0.4) { o.hit = p.t; this.sfx('gong', { x: o.x, s: o.s, k: clamp(J / 40, 0.2, 1) }); this.ring(o.x, o.s, r, 16, clamp(J / 40, 0.3, 1), 0.4); } } this.touch(o, p, o.x, o.y, o.s, r, true, 'eye'); }
  }
  foam(o, v, r, dt) { if (Math.random() > dt * v * 0.8) return; const V = this.V, c = this.spray(0.35 + Math.random() * 0.4), a = Math.atan2(o.vs, o.vx), sd = Math.random() < 0.5 ? -1 : 1, b = a + sd * 1.3, x = o.x + Math.cos(b) * r * 0.85, s = o.s + Math.sin(b) * r * 0.85; V.part(x + (Math.random() - 0.5) * 3, this.wl + 0.3, s + (Math.random() - 0.5) * 3, Math.cos(b) * (2 + Math.random() * 5) + o.vx * 0.3, 0.5 + Math.random() * 3, Math.sin(b) * (2 + Math.random() * 5) + o.vs * 0.3, c, 0.25, 0.8 + Math.random() * 2.4, 0.8 + Math.random() * 0.9, 4, 1.8); }
  // the ghost on its wheel. It rolls out to meet you, opens its mouth wide, and breathes. The breath fogs the water and ripples it, and pushes you back
  ghost(o, p, dt) {
    const sc = o.sc, d = Math.hypot(p.x - o.x, p.s - o.s), ahead = p.s < o.s + 20; o.t += dt; o.cd -= dt; o.gl = Math.max(0, o.gl - dt);
    if (o.st === 'roll') { let want = o.yaw; if (d < 1100 && ahead) { const tx = pathX(Math.max(p.s + 120, o.s - 60)), ts = Math.max(p.s + 120, o.s - 60); want = Math.atan2(-(tx - o.x), ts - o.s); } o.yaw += clamp(turn(want - o.yaw), -dt * 0.7, dt * 0.7); o.v = lerp(o.v, d < 1100 && ahead ? 13 : 3, ex(dt, 0.8));
      if (o.cd <= 0 && ahead && d < 78) { o.st = 'open'; o.t = 0; this.sfx('moan', { x: o.x, s: o.s }); } }
    else { o.v = lerp(o.v, 0, ex(dt, 3)); const want = Math.atan2(-(p.x - o.x), p.s - o.s); o.yaw += clamp(turn(want - o.yaw), -dt * 1.2, dt * 1.2); }
    if (o.st === 'open') { o.mo = ease(o.t / 0.6); o.gl = o.mo * 1.4; if (o.t > 0.6) { o.st = 'breathe'; o.t = 0; this.sfx('breath', { x: o.x, s: o.s }); } }
    else if (o.st === 'breathe') { o.mo = 1 + Math.sin(o.t * 9) * 0.06; o.gl = 1.6; this.breath(o, p, dt); if (o.t > 1.7) { o.st = 'close'; o.t = 0; } }
    else if (o.st === 'close') { o.mo = 1 - ease(o.t / 0.5); if (o.t > 0.5) { o.st = 'roll'; o.t = 0; o.cd = 3.4; } }
    else o.mo = Math.max(0, o.mo - dt * 2);
    const fx = -Math.sin(o.yaw), fs = Math.cos(o.yaw); o.x += fx * o.v * dt; o.s += fs * o.v * dt; o.wa += o.v / (2.55 * sc) * dt; o.rp += o.v * dt; if (o.rp > 2.6 && o.v > 1) { o.rp = 0; this.ring(o.x, o.s, 1.5, 6, 0.22, 0.8); }
    for (const [y, r] of [[7.4, 3.1], [12.6, 3.4]]) this.touch(o, p, o.x, this.wl + y * sc, o.s, r * sc, false, 'ghost');
  }
  breath(o, p, dt) {
    const V = this.V, sc = o.sc, fx = -Math.sin(o.yaw), fs = Math.cos(o.yaw), mx = o.x + fx * 3.4 * sc, my = this.wl + 11.4 * sc, ms = o.s + fs * 3.4 * sc, dy = -0.16, c = new V3(0.085, 0.11, 0.15), n = Math.round(dt * 150 * V.sand.rate() + Math.random());
    for (let i = 0; i < n; i++) { const sp = 30 + Math.random() * 14, a = (Math.random() - 0.5) * 0.34, b = (Math.random() - 0.5) * 0.24, cx = fx * Math.cos(a) - fs * Math.sin(a), cs = fs * Math.cos(a) + fx * Math.sin(a); V.part(mx, my, ms, cx * sp, (dy + b) * sp, cs * sp, c, 0.22, 2.0 + Math.random() * 2.5, 1.3 + Math.random() * 0.8, 0, 3.2); }
    // where the breath comes down on the water, it fogs it and rings it
    if (Math.random() < dt * 14) { const L = 12 + Math.random() * 46; this.ring(mx + fx * L, ms + fs * L, 0.5, 5, 0.25, 0.9); for (let i = 0; i < 6; i++) V.part(mx + fx * L + (Math.random() - 0.5) * 8, this.wl + 0.6, ms + fs * L + (Math.random() - 0.5) * 8, (Math.random() - 0.5) * 6 + fx * 6, 0.3, (Math.random() - 0.5) * 6 + fs * 6, c, 0.3, 4 + Math.random() * 4, 2.4, -0.2, 2.2); this.stir(mx + fx * L, ms + fs * L, 14); }
    // and it pushes you back
    if (this.g.mode !== 'play') return; const X = p.x - mx, Y = p.y - my, Sd = p.s - ms, al = X * fx + Sd * fs, lat = Math.hypot(X - fx * al, Sd - fs * al, Y - dy * al); if (al > 0 && al < 70 && lat < 4 + al * 0.2) { const k = 1 - al / 70; p.vs = Math.max(22, p.vs - 75 * k * dt); p.vx += (X - fx * al >= 0 ? 1 : -1) * 30 * k * dt; p.vy += 8 * k * dt; this.g.kick(0.25 * k, 0.25 * k); }
  }
  // the head. It turns to look at whatever is closest: you, a soul, another of them.
  // When you come near it sinks to its lip and drinks: the water runs in to it in rings, the souls round it go into its mouth, and it pulls at you a little.
  // Once you are past it comes back up and breathes it all out again, cold, in one long ring
  head(o, p, dt) {
    o.t += dt; const d = Math.hypot(p.x - o.x, p.s - o.s);
    if (o.st === 'look' && p.s > o.s - 330 && p.s < o.s) { o.st = 'drink'; o.t = 0; this.sfx('drink', { x: o.x, s: o.s }); }
    else if (o.st === 'drink' && (p.s > o.s + 30 || o.t > 6)) { o.st = 'blow'; o.t = 0; this.sfx('blow', { x: o.x, s: o.s }); this.ring(o.x, o.s, 6, 34, 1.0, 0.35); this.ring(o.x, o.s, 3, 20, 0.6, 0.5); this.V.pulse(o.x, o.s, 1.1, 90); for (const q of this.souls) if (q.t < 0 && Math.abs(q.s - o.s) < 160 && Math.hypot(q.x - o.x, q.s - o.s) < 160) q.t = 0.001 + Math.random() * 0.5; const c = this.spray(0.9); for (let i = 0; i < 120; i++) { const a = Math.random() * TAU, u = Math.random(); this.V.part(o.x + Math.cos(a) * 9, this.wl + 1, o.s + Math.sin(a) * 9, Math.cos(a) * (16 + 30 * u), 2 + 10 * Math.random(), Math.sin(a) * (16 + 30 * u), c, 0.3, 3 + 5 * Math.random(), 1.6 + Math.random(), -0.4, 2.2); } }
    else if (o.st === 'blow' && o.t > 4) o.st = 'done';
    o.dk = clamp(o.dk + (o.st === 'drink' ? dt * 0.7 : -dt * 0.5), 0, 1); o.y = o.y0 - ease(o.dk) * 22;
    if (o.st === 'drink') { this.rk = (this.rk || 0) - dt; if (this.rk <= 0) { this.rk = 0.45; this.ring(o.x, o.s, 70, -26, 0.35 * ease(o.dk), 0.4); }
      for (const q of this.souls) { if (q.s < o.s - 150) continue; if (q.s > o.s + 150) break; if (q.t >= 0) continue; const X = o.x - q.x, Sd = o.s - q.s, l = Math.hypot(X, Sd); if (l < 150 && l > 6) { const k = dt * 22 * ease(o.dk) / l; q.x += X * k; q.s += Sd * k; } else if (l <= 6) q.t = 99; }
      if (this.g.mode === 'play' && d < 170) { const k = (1 - d / 170) * ease(o.dk); p.vx += Math.sign(o.x - p.x) * 16 * k * dt; } }
    o.yb = o.y + Math.sin(this.T * 0.37) * 1.6; let best = null, bd = 1e9; const near = (x, y, s) => { const d = Math.hypot(x - o.x, y - o.yb, s - o.s); if (d < bd) { bd = d; best = [x, y, s]; } };
    near(p.x, p.y, p.s); for (const b of this.beasts) if (b !== o) near(b.x, b.k === 'ghost' ? this.wl + 12 : b.y ?? this.wl + 10, b.s); if (this.lit) for (const L of this.lit) near(L.x, L.y, L.s);
    if (best) { const [x, y, s] = best, h = Math.hypot(x - o.x, s - o.s); o.ty = Math.atan2(-(x - o.x), s - o.s); o.tp = Math.atan2(y - o.yb, h); }
    o.yaw += turn((o.ty ?? 0) - o.yaw) * ex(dt, 1.4); o.pit += (clamp(o.tp ?? 0, -0.7, 0.7) - o.pit) * ex(dt, 1.4); this.touch(o, p, o.x, o.yb, o.s, o.r * o.sc, true, 'head');
  }
  // a ring running out over the water: where, how big to start, how fast, how strong, how quickly it fades
  ring(x, s, r, v, k, f) { this.rings.push({ x, s, r, v, k, f }); if (this.rings.length > 48) { this.rings.sort((a, b) => b.k - a.k); this.rings.length = 40; } }
  // whatever shakes the water wakes the souls on it
  stir(x, s, R) { for (const o of this.souls) { if (o.s < s - R) continue; if (o.s > s + R) break; if (o.t < 0 && Math.hypot(o.x - x, o.s - s) < R) o.t = 0.001 + Math.random() * 0.4; } }
  spray(k) { return new V3(0.17, 0.22, 0.31).multiplyScalar(k); }
  sfx(k, d) {
    const n = this.g.snd; if (!n.a || n.a.state !== 'running' || !this.g.live) return; const a = n.a, t = a.currentTime + 0.01, p = this.g.p, dist = d.d ?? Math.hypot((d.x ?? p.x) - p.x, (d.s ?? p.s) - p.s), v = clamp(1 - dist / 700, 0.05, 1), hz = (m) => 440 * 2 ** ((m - 69) / 12), o = [n.fx, n.rev];
    if (k === 'wake') { const m = n.note(d.n); n.osc('sine', hz(m + 12), t, 0.015, 2.4, 0.011, o); n.osc('sine', hz(m + 24), t, 0.01, 1.1, 0.004, o); }
    else if (k === 'rear') { for (const det of [-12, 9]) { const c = n.osc('triangle', 150, t, 0.25, 1.1, 0.05 * v, o, det); c.frequency.exponentialRampToValueAtTime(420, t + 0.8); } n.hit(t, 0.05 * v, 900, 3, 0.9); }
    else if (k === 'slam') { const c = n.osc('sine', 62, t, 0.006, 1.4, 0.55 * v, o); c.frequency.exponentialRampToValueAtTime(30, t + 0.9); n.hit(t, 0.5 * v, 260, 0.5, 1.2, 'lowpass'); n.hit(t + 0.03, 0.22 * v, 1800, 0.4, 1.6, 'bandpass', n.rev); }
    else if (k === 'gong') { const c = n.osc('sine', 96, t, 0.004, 2.4, 0.32 * d.k * v, o); c.frequency.exponentialRampToValueAtTime(58, t + 1.6); n.osc('sine', 241, t, 0.004, 1.2, 0.06 * d.k * v, o); }
    else if (k === 'moan') { for (const det of [-7, 6]) { const c = n.osc('triangle', 98, t, 0.4, 2.2, 0.06 * v, [n.rev], det); c.frequency.linearRampToValueAtTime(142, t + 1.1); } }
    else if (k === 'stomp') { const c = n.osc('sine', 44, t, 0.02, 2.6, 0.6 * v, o); c.frequency.exponentialRampToValueAtTime(26, t + 1.8); n.hit(t, 0.45 * v, 180, 0.4, 1.8, 'lowpass', n.rev); n.hit(t + 0.08, 0.16 * v, 900, 0.6, 1.4, 'bandpass', n.rev); }
    else if (k === 'breath') n.hit(t, 0.22 * v, 700, 0.35, 2.0, 'bandpass', n.rev);
    else if (k === 'gate') { for (const [m, dl] of [[0, 0], [4, 0.6], [7, 1.2], [11, 1.8], [14, 2.4]]) n.osc('triangle', hz(n.note(m) + 12), t + dl, 2.2, 8, 0.03, [n.rev]); }
    else this.flow.sfx(n, k, d, t, v, hz, o);
  }

  // ---------- the picture: every frame, from view.js
  update(st, dt) {
    const V = this.V, U = V.U, O = V.O, Z = this.a != null ? [this.a, this.b] : null, want = Z ? 1 : 0; this.on += clamp(want - this.on, -dt * 0.8, dt * 1.5); U.uSoul.value = this.on;
    const vis = this.on > 0.001 && !!Z; this.sm.visible = this.mm.visible = vis; for (const k in this.mk) { const o = this.mk[k]; o.m.count = o.r.count = 0; o.m.visible = o.r.visible = vis && o.ready; }
    { const m = this.g.mode, on = LAND.S.on && this.g.world === SOUL && (m === 'play' || m === 'pause' || m === 'photo') && this.g.live !== false && this.cu > -40 && this.cu < LAND.SL - 30; (this.mus ||= new SoulMusic(this.g.snd)).tick(on ? this.cu : null); }
    if (LAND.S.on && this.cu > -200 && this.cu < LAND.SL - 60 && U.uReed) U.uReed.value.set(0, 0); // nothing grows down there
    this.portal(vis); this.giantUp(vis, st, dt); if (!vis || !LAND.S.on) this.view.off(); if (!vis) { U.uSoulZ.value.set(-1e9, -1e9, 0, 0); U.uSoulR.value.z = 0; return; }
    { const want = LAND.S.on && this.cu > -40 && this.cu < LAND.SL + 40 ? 1 : 0; this.lk = this.lk == null ? want : this.lk + clamp(want - this.lk, -dt * 0.5, dt * 0.7); } const lakeY = st.cam.s < this.a + LAND.U0 + 10 || st.cam.s > this.a + LAND.U1 - 40 ? 0 : st.cam.s > this.a + SHORE - 1100 && st.cam.s < this.a + 10330 ? this.wl : null; this.own.uWl.value = lakeY ?? -9e3; this.mir = lakeY != null; this.mm.visible = vis && this.mir; if (LAND.S.on) this.view.update(st.cam.s - this.a, st.cam, dt, this.run.T);
    // the lake is empty to the far shore: whatever stands in the world after it only shows up once you are nearly at the gate
    if (this.g.world === SOUL && st.p.s < this.b - 60) { for (const k in V.inst) { V.inst[k].count = 0; V.inst[k].visible = false; } for (const k in V.zoo) { V.zoo[k].count = 0; V.zoo[k].visible = false; } for (const m of [...V.lifts, ...V.beacons]) m.visible = false; }
    U.uSoulZ.value.set(this.from - O, this.b - O, lakeY ?? 0, 0); const c = st.cam, p = st.p; this.lit = [];
    // the souls that keep to the creatures, then the gate's, then the rest of them, nearest first: lift, glow, let go
    const P = this.iP.array, Cc = this.iC.array; let n = 0; const T = this.T, lo = c.s - 300, hi = c.s + 3000, best = [];
    const RB = this.rings.filter((r) => r.v > 20 && r.k > 0.05), bob = (o) => { let b = 0; for (const r of RB) { const e = Math.hypot(o.x - r.x, o.s - r.s) - r.r; if (Math.abs(e) < 30) b += Math.sin(e * 0.2) * r.k * 1.4; } return b; };
    for (const q of this.keep) { const o = q.o; if (Math.abs(o.s - c.s) > 2600) continue; const big = false, a = q.ph + T * q.w, cx = big ? o.wx ?? o.x : o.x, cs = big ? o.ws ?? o.s : o.s, cy = big ? o.wh ?? this.wl + 400 : (o.k === 'head' ? o.yb ?? o.y : this.wl + 6), x = cx + Math.cos(a) * q.r, s = cs + Math.sin(a) * q.r, y = Math.max(this.wl + 1.5, cy + q.h + Math.sin(T * 0.5 + q.ph) * 2), b = q.k * (0.62 + 0.2 * Math.sin(T * 1.7 + q.ph * 4)), k = n * 4;
      P[k] = x; P[k + 1] = y; P[k + 2] = -(s - O); P[k + 3] = (0.6 + b * 0.8) * (big ? 9 : 1.2); Cc[k] = q.c[0]; Cc[k + 1] = q.c[1]; Cc[k + 2] = q.c[2]; Cc[k + 3] = b * (big ? 1.6 : 1.1); n++; if (!big) best.push({ x, y, s, b: b * 0.9, c: q.c }); }
    // the head lights up inside as it drinks the souls in
    for (const o of this.beasts) if (o.k === 'head' && o.dk > 0.02 && Math.abs(o.s - c.s) < 1500) best.push({ x: o.x, y: o.yb - 4, s: o.s - 6, b: 1.8 * ease(o.dk), c: [0.55, 0.8, 1.0] });
    // the river of souls: its streams, the warnings on the water, the gates of light and the column over the gate (soulriver.js)
    n = this.flow.sprites(P, Cc, n, MAX - 900, c, O, best); this.flow.water(U, O);
    n = this.gates(P, Cc, n, c, O, best);
    // the gate: when the souls rise for it they come from everywhere and line up on it
    this.form = 0; if (this.risen >= 0) { const t = T - this.risen; let done = 0;
      for (const o of this.end) { if (n >= MAX) break; const u = clamp((t - o.dl) / o.du, 0, 1), e = ease(u), lift = ease(clamp((t - o.dl) / 1.2, 0, 1)), x = lerp(o.x, o.tx, e), s = lerp(o.s, o.ts, e), y = lerp(o.y0 + lift * 14, o.ty, e) + Math.sin(e * Math.PI) * 60 + (u >= 1 ? Math.sin(T * 2 + o.ph) * 1.2 : 0), b = (0.25 + 0.95 * lift) * o.k * (o.in ? 0.55 : 1) * (0.85 + 0.15 * Math.sin(T * 3 + o.ph * 5)), k = n * 4; if (u >= 1) done++;
        P[k] = x + (u >= 1 ? Math.sin(T * 1.3 + o.ph) * 1.4 : 0); P[k + 1] = y; P[k + 2] = -(s - O); P[k + 3] = (1.2 + b * 1.1) * (o.in ? 0.8 : 1.3); Cc[k] = o.c[0]; Cc[k + 1] = o.c[1]; Cc[k + 2] = o.c[2]; Cc[k + 3] = b * 2.4; n++; if (e > 0.98 && !o.in && (n & 7) === 0) best.push({ x, y, s, b: b * 0.7, c: o.c }); }
      this.form = ease(done / this.end.length * 1.25); }
    else for (const o of this.end) { if (n >= MAX || o.s < lo || o.s > hi) continue; const b = 0.12 + 0.05 * Math.sin(T * 1.1 + o.ph), k = n * 4; P[k] = o.x; P[k + 1] = o.y0 + Math.sin(T * 0.7 + o.ph) * 0.25; P[k + 2] = -(o.s - O); P[k + 3] = 0.6; Cc[k] = o.c[0]; Cc[k + 1] = o.c[1]; Cc[k + 2] = o.c[2]; Cc[k + 3] = b * 2.2; n++; }
    let i0 = 0, i1 = this.souls.length; while (i0 < i1) { const m = (i0 + i1) >> 1; if (this.souls[m].s < lo) i0 = m + 1; else i1 = m; }
    for (let i = i0; i < this.souls.length && n < MAX; i++) {
      const o = this.souls[i]; if (o.s > c.s + 2000) break; if (o.t > 9) continue; let y = o.y0 + Math.sin(T * 0.7 + o.ph) * 0.25, b = 0.13 + 0.05 * Math.sin(T * 1.3 + o.ph * 3), z = o.z;
      if (o.t < 0 && Math.abs(p.s - o.s) < WAKE && Math.hypot(p.x - o.x, p.s - o.s) < WAKE && p.y - o.y0 < 70) { o.t = 0.001; }
      if (o.t >= 0) { if (o.t < 0.01) { this.ring(o.x, o.s, 0.3, 3.5, 0.10, 1.4); if (this.chime <= 0) { this.chime = 0.08; this.sfx('wake', { n: Math.floor(o.ph * 3) % 10 }); } } o.t += dt; const t = o.t, up = ease(t / 2.4) * (7 + 6 * o.k), go = Math.max(0, t - 3.6); y += up + go * go * 2.6; b = lerp(b, 1.15 * o.k, ease(t / 0.5)) * (1 - ease(go / 2.4)); z *= 1 + 0.5 * ease(t / 0.8); o.dx = Math.sin(o.ph + t * 0.5) * 1.6 * ease(t / 2); }
      else y += bob(o) * 0.5;
      if (b < 0.004) continue; const x = o.x + (o.dx || 0), k = n * 4; P[k] = x; P[k + 1] = y; P[k + 2] = -(o.s - O); P[k + 3] = (0.55 + b * 0.75) * z; Cc[k] = o.c[0]; Cc[k + 1] = o.c[1]; Cc[k + 2] = o.c[2]; Cc[k + 3] = b * 1.25; n++;
      if (b > 0.3) best.push({ x, y, s: o.s, b, c: o.c });
    }
    if (this.lant2 && n < MAX) { const k = n * 4, L = this.lant2, f = 1 + 0.08 * Math.sin(T * 7.3) * Math.sin(T * 3.1); P[k] = L[0]; P[k + 1] = L[1]; P[k + 2] = -(L[2] - O); P[k + 3] = 3.6 * f; Cc[k] = 1.0; Cc[k + 1] = 0.72; Cc[k + 2] = 0.4; Cc[k + 3] = 3.2 * f; n++;if (n < MAX) { const j = n * 4; P[j] = L[0]; P[j + 1] = L[1]; P[j + 2] = -(L[2] - O); P[j + 3] = 15 * f; Cc[j] = 1.0; Cc[j + 1] = 0.6; Cc[j + 2] = 0.3; Cc[j + 3] = 0.32 * f; n++; } } // and a soft warm haze round it, so you see him from far down the river // the flame of his lamp, flickering
    this.sq.instanceCount = n; this.iP.needsUpdate = this.iC.needsUpdate = true; this.chime -= dt;
    // the brightest near you light the water and the creatures
    if (this.lant && Math.abs(this.lant[2] - c.s) < 1500) best.push({ x: this.lant[0], y: this.lant[1], s: this.lant[2], b: 2.4, c: [0.7, 0.88, 1.0] }); // the ferryman's lantern
    if (this.lant2 && Math.abs(this.lant2[2] - c.s) < 1500) best.push({ x: this.lant2[0], y: this.lant2[1], s: this.lant2[2], b: 5.4, c: [1.0, 0.7, 0.38], pri: 4 }); // the small warm lamp he holds by his hands, so you see his hood, robe, oar and boat
    for (const o of best) o.w = o.b * (o.pri || 1) / (1 + Math.hypot(o.x - c.x, o.y - c.y, o.s - c.s) / 70); best.sort((a, b) => b.w - a.w); this.lit = best.slice(0, 8);
    for (let i = 0; i < 8; i++) { const o = this.lit[i], L = U.uSoulL.value[i]; if (!o) { L.w = 0; continue; } L.set(o.x, o.y, -(o.s - O), o.b * 1.6); U.uSoulC.value[i].set(o.c[0], o.c[1], o.c[2]); }
    // rings: run out, fade, and the strongest near you go to the water
    for (const r of this.rings) { r.r += r.v * dt; r.k *= Math.exp(-dt * r.f); } this.rings = this.rings.filter((r) => r.k > 0.01 && r.r < 3600 && r.r > 0.5);
    const W = this.rings.map((r) => [r, r.k / (1 + Math.max(0, Math.hypot(r.x - c.x, r.s - c.s) - r.r) / 300)]).sort((a, b) => b[1] - a[1]); for (let i = 0; i < 16; i++) { const r = W[i]?.[0], w = U.uSoulW.value[i]; if (!r) { w.w = 0; continue; } w.set(r.x, r.s - O, r.r, r.k); }
    // your own wake on it when you skim the water
    { const h = p.y - height(p.x, p.s); this.wk = (this.wk || 0) - dt; if (h < 6 && this.wk <= 0 && p.s > this.a && p.s < this.b) { this.wk = 0.09; this.ring(p.x, p.s, 0.6, 7 + p.vs * 0.05, 0.28 * (1 - h / 6), 1.1); } }
    this.draw();
  }
  // the gates of light along the way: a ring of souls each, turning
  gates(P, Cc, n, c, O, best) { const T = this.T, put = (x, y, s, sz, col, b) => { if (n >= MAX - 600) return; const k = n * 4; P[k] = x; P[k + 1] = y; P[k + 2] = -(s - O); P[k + 3] = sz; Cc[k] = col[0]; Cc[k + 1] = col[1]; Cc[k + 2] = col[2]; Cc[k + 3] = b; n++; };
    for (const o of this.run.rings) { const s = this.a + o.u; if (s < c.s - 20 || s > c.s + 900 || o.k < 0.02 || !o.on) continue; const N = 40, f = o.k * clamp((c.s + 900 - s) / 200, 0, 1); for (let i = 0; i < N; i++) { const a = i / N * TAU + T * 0.7 + o.u, w = 1 + 0.07 * Math.sin(T * 3 + i); put(o.x + Math.cos(a) * o.r * w, o.y + Math.sin(a) * o.r * w, s, 1.25, [0.85, 0.94, 1.0], f * (0.85 + 0.2 * Math.sin(T * 4 + i * 1.7)) * 1.7); } best.push({ x: o.x, y: o.y, s, b: 1.8 * f, c: [0.8, 0.92, 1.0] }); } return n; }
  // the creatures, and their reflections under them
  draw() {
    const O = this.V.O, M = this.M, R = this.R.makeScale(1, -1, 1).setPosition(0, 2 * this.wl, 0), mk = this.mk;
    const put = (k, m, gl = 0, seed = 0.3) => { const o = mk[k]; if (!o.ready || o.i >= o.n) return; const i = o.i++; m.elements[14] += O; o.m.setMatrixAt(i, m); this.N.multiplyMatrices(R, m); o.r.setMatrixAt(i, this.N); o.gi.array.set([0, 0, gl, seed], i * 4); o.m.count = o.r.count = o.i; o.m.instanceMatrix.needsUpdate = o.r.instanceMatrix.needsUpdate = true; o.gi.needsUpdate = true; m.elements[14] -= O; };
    for (const k in mk) mk[k].i = 0; const cs = this.g.p.s; this.flow.bodies(put, cs); const cu = cs - this.a;
    if (cu > SHORE - 1500 && cu < 11000) for (const o of this.beasts) {
      if (Math.abs(o.s - cs) > 3600) continue;
      if (o.k === 'hand') { if (!o.mx) this.pose(o); put('hand', o.mx, 0, 0.2); for (const h of o.heads) put('neck', h.mx, h.gl, 0.4 + h.i * 0.3); }
      else if (o.k === 'eye') { M.compose(this.p3.set(o.x, o.y, -o.s), o.q, this.s3.setScalar(o.sc)); put('eye', M, o.gl); }
      else if (o.k === 'head') { this.e.set(o.pit, o.yaw, 0, 'YXZ'); this.q.setFromEuler(this.e); M.compose(this.p3.set(o.x, o.yb ?? o.y, -o.s), this.q, this.s3.setScalar(o.sc)); put('head', M, 0, 0.6); }
      else if (o.k === 'ghost') { const sc = o.sc; this.e.set(0, o.yaw, Math.sin(this.T * 1.7) * 0.04, 'YXZ'); this.q.setFromEuler(this.e); M.compose(this.p3.set(o.x, this.wl, -o.s), this.q, this.s3.setScalar(sc)); const B = this.B.copy(M); put('ghost', M, 0, 0.5);
        this.e.set(0, 0, 0); M.compose(this.p3.set(0, 11.2, -3.05), this.q.identity(), this.s3.set(1 + 0.35 * o.mo, 0.25 + 1.55 * o.mo, 1)).premultiply(B); put('ghostMouth', M, o.gl, 0.5);
        this.e.set(-o.wa, 0, 0); this.q.setFromEuler(this.e); M.compose(this.p3.set(0, 2.55, 0), this.q, this.s3.setScalar(1)).premultiply(B); put('wheel', M, 0, 0.5); }
    }
    if (!this.mir) for (const k in mk) mk[k].r.count = 0; this.ferry(put, cs);
  }
  // the ferryman, rowing his boat slowly down the river toward the gate, off to one side of your way. He never touches you. Each stroke leaves rings
  ferry(put, cs) {
    if (this.gT == null || cs < this.a + 8300) { this.gT = this.T; this.lant = this.lant2 = null; return; } const T = this.T, w = T * 1.15, bs = this.a + 9560 + (T - this.gT) * 9 + 2.2 * Math.sin(w - 2.9); if (Math.abs(bs - cs) > 3000 || bs > this.a + 10290) { this.lant = this.lant2 = null; return; } const M = this.M, B = this.B, sc = 2.1; // he surges a little on each pull
    // his lane keeps clear of whatever rises out of the water: he eases round it, never through it
    let tx = pathX(bs) - 96; for (const o of this.beasts) { const r = (o.r || 14) * (o.sc || 1) + 30; if (Math.abs(o.s - bs) < 160 + r && Math.abs(o.x - tx) < r) tx = o.x + (tx >= o.x ? r : -r); }
    const dT = clamp(T - (this.fT ?? T), 0, 0.2); this.fT = T; this.fx = this.fx == null || dT === 0 && Math.abs(this.fx - tx) > 400 ? tx : this.fx + (tx - this.fx) * ex(dT, 0.5); const bx = this.fx, head = Math.atan2(-((tx - bx) * 0.08 + pathX(bs + 40) - pathX(bs)), 40);
    this.e.set(Math.sin(T * 0.8) * 0.02 - Math.cos(w - 2.9) * 0.015, head + Math.sin(w) * 0.03, Math.sin(T * 0.6 + 1) * 0.025, 'YXZ'); this.q.setFromEuler(this.e); M.compose(this.p3.set(bx, this.wl + 0.9 + Math.sin(T * 0.8) * 0.25, -bs), this.q, this.s3.setScalar(sc)); B.copy(M); put('boat', M, 0.15, 0.4); { const h = (this.h3 || (this.h3 = new THREE.Vector3())).set(0, 3.25, -12.95).applyMatrix4(B); this.lant = [h.x, h.y, -h.z]; }
    const N = this.N2 || (this.N2 = new THREE.Matrix4()), lean = Math.sin(w) * 0.09; this.e.set(lean, Math.sin(w) * 0.05, 0, 'XYZ'); this.q.setFromEuler(this.e); M.compose(this.p3.set(0, 1.0, 6.4), this.q, this.s3.setScalar(1)).premultiply(B); N.copy(M); put('ferryman', M, 0.3, 0.5);
    { const h = this.h3.set(0, 4.45, -2.45).applyMatrix4(N); this.lant2 = [h.x, h.y, -h.z]; } // his lamp, where it hangs from his hands
    // the oar goes out over his right side, clear of his robe. Each stroke the blade dips in, pulls back through the water and lifts out dripping, and comes forward through the air
    this.e.set(0.27 * Math.cos(w), 1.1 + Math.sin(w) * 0.28, Math.sin(w) * 0.1, 'YXZ'); this.q.setFromEuler(this.e); M.compose(this.p3.set(0, 5.4, -2.3), this.q, this.s3.setScalar(1)).premultiply(N); put('oar', M, 0, 0.5);
    { const h = this.h3.set(0, -7.2, 8.7).applyMatrix4(M), y = h.y - this.wl, was = this.by ?? y, V = this.V; this.by = y; const x = h.x, s = -h.z;
      if (was > 0.5 && y <= 0.5) { this.ring(x, s, 0.8, 9, 0.32, 0.8); this.ring(x, s, 0.4, 4, 0.18, 1.2); if (V.part) for (let j = 0; j < 10; j++) { const a = Math.random() * TAU; V.part(x + Math.cos(a) * 1.5, this.wl + 0.4, s + Math.sin(a) * 1.5, Math.cos(a) * 4, 5 + Math.random() * 6, Math.sin(a) * 4, this.spray(0.9), 0.3, 1 + Math.random(), 0.8 + Math.random() * 0.5, 20, 0.6); } } // the blade goes in
      else if (was < 2 && y >= 2) { this.ring(x, s, 0.6, 6, 0.16, 1.0); if (V.part) for (let j = 0; j < 8; j++) V.part(x + (Math.random() - 0.5) * 2, h.y - 2.5 + Math.random() * 4, s + (Math.random() - 0.5) * 2, 0, -1 - Math.random() * 3, 0, this.spray(0.9), 0.3, 0.8 + Math.random() * 0.8, 0.7 + Math.random() * 0.4, 20, 0.5); } } // and comes out, running with water
  }
  // the giant (cyclops.js), if there is one: put down at its place the first time the stage is laid, shown only while the stage is, and left to walk
  giantUp(vis, st, dt) {
    const c = this.cy; if (!c) return; try { if (c.obj) c.obj.visible = vis; if (!vis || !this.giant || this.cu < 8500 || this.cu > 11400) { if (c.obj) c.obj.visible = false; return; } if (this.cyAt !== this.lays) { this.cyAt = this.lays; const [x, s] = this.giant; c.route = { meet: this.a + MEET, x: pathX }; c.hd = Math.PI; c.place(x, s, () => this.wl); c.on = (k, d) => this.giantStep(k, d); } c.update(dt, this.T, st.p);
    // you can not fly through its legs, only between them: you slide round them, or come off one if you hit it from above
    if (c.ready && this.g.mode === 'play' && c.home) { const p = st.p; for (const [ax, ay, as, bx, by, bs, r] of c.legs()) { const X = bx - ax, Y = by - ay, Sd = bs - as, l2 = X * X + Y * Y + Sd * Sd, u = clamp(((p.x - ax) * X + (p.y - ay) * Y + (p.s - as) * Sd) / l2, 0, 1); this.touch(c, p, ax + X * u, ay + Y * u, as + Sd * u, r, true, 'giant'); } } }
    catch (e) { console.warn('cyclops', e); if (c.obj) { c.obj.visible = false; this.V.scene.remove(c.obj); } this.cy = null; }
  }
  // each step of the giant: the mirror rings out from its foot, the souls near it wake, you feel it in the camera if you are near, and you hear it a long way off
  giantStep(k, d) {
    if (k !== 'step') return; const p = this.g.p, dist = Math.hypot(d.x - p.x, d.s - p.s);
    LAND.S.ring.push({ x: d.x, u: d.s - this.a, r: 24, w: 34, h: 8.5, v: 92 }); if (LAND.S.ring.length > 6) LAND.S.ring.shift(); // his step sends a swell over the lake, and you can ride it
    this.ring(d.x, d.s, 10, 95, 0.95, 0.32); this.ring(d.x, d.s, 4, 55, 0.55, 0.5); this.stir(d.x, d.s, 260);
    if (this.g.mode === 'play' && dist < 1400) this.g.ev('cy_step', { k: 0.55 * clamp(1 - dist / 1400, 0, 1) ** 1.5 }); this.sfx('stomp', { x: d.x, s: d.s, d: dist * 0.45 });
  }
  // where the autopilot steers here: round whatever is coming up out of the water, and through the gates of light. null when it has no opinion
  // the camera stays between the walls
  inside(c) { if (!LAND.S.on || this.a == null) return; const u = c.s - this.a; if (u < 420 || u > 11900 || LAND.open(u) > 0.5 || LAND.lip(u) < LAND.floor(u) + 25) return; const m = LAND.mid(u), w = LAND.half(u) - 1.5; c.x = clamp(c.x, m - w, m + w); }
  steer(p) { return this.a != null && p.s > this.a && p.s < this.b ? this.flow.steer(p) ?? this.run.steer(p, p.s - this.a) : null; }
  // the gate at the end is made of souls: the stone frame stays hidden here, and the window in it opens as they arrive
  portal(vis) {
    const V = this.V, po = V.po, here = vis && po && Math.abs(po.s - this.b) < 20; if (here) { V.portal.visible = false; V.veil.visible = this.form > 0.01; V.veil.scale.setScalar(166 * (0.2 + 0.8 * this.form)); V.pm.uniforms.uK.value = this.form; } else if (this.vk) { V.veil.scale.setScalar(166); V.pm.uniforms.uK.value = 1; } this.vk = here;
  }
}
