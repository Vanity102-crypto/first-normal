// How the seated one in Hush looks and what flies off it (see buddha.js for what it does). Old stone the same as every ruin in the game,
// worn by the weather, with the snow lying wherever it can: in its lap, on its knees and shoulders and in every fold of the robe.
// It is the same carving as the mountain at the end of Hush (mountfx.js, mountskin.js), and it hinges where buddha.js says. It lives in the level maker (part W).
// The tells: its eyes open with a light in them, the hand it is about to strike with lights up the triangle worn into its palm,
// the shadow of that hand falls on your line and grows dark and sharp as it comes, snow pours off the arm, and a sweep drags its fingertips in the snow.
import * as THREE from './three.module.js';
import * as S from './shaders.js';
import { height } from './terrain.js';
import { BODY, BH, SLAM } from './buddha.js';
import { hang, poseHand } from './mountfx.js';
const V3 = THREE.Vector3, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), R = Math.random, r = (a, b) => a + (b - a) * R();
const TT = new THREE.Matrix4();
// the shadow of a hand on the ground: a grid laid on the land, darkest where the hand is over it. uDc: middle, half length, half width. uDa: which way is along. uDk: how dark, how sharp, which shape
const DVS = `${S.HEAD}uniform vec4 uDc; uniform vec2 uDa; varying vec2 vQ; varying vec3 vP; void main(){ vQ=position.xy; vec2 u=uDa, v=vec2(-u.y,u.x); vec2 p=uDc.xy+u*position.x*uDc.z*1.35+v*position.y*uDc.w*1.6; vec3 P=vec3(p.x,land(p).x+.35,-p.y); vP=P; gl_Position=projectionMatrix*viewMatrix*vec4(P,1.); }`;
const DFS = `${S.HEAD}uniform vec4 uDk; varying vec2 vQ; varying vec3 vP; void main(){ vec2 q=vQ*vec2(1.35,1.6); float b=mix(.55,.05,uDk.y), m;
  if(uDk.z<.5){ float palm=smoothstep(b,0.,max(abs(q.x+.45)-.55,abs(q.y)-1.)); float f=0.; for(int i=0;i<4;i++){ float y=-.72+float(i)*.48; f=max(f,smoothstep(b,0.,max(abs(q.x-.42)-.52+abs(y)*.18,abs(q.y-y)-.2))); } float th=smoothstep(b,0.,length((q-vec2(-.35,1.05))*vec2(1.,2.))-.35); m=max(max(palm,f),th); }
  else { m=smoothstep(1.,1.-b*1.4-.05,abs(q.y))*smoothstep(1.35,1.,abs(q.x)); float st=tx(vec2(q.x*.8-uTime*.9,q.y*.25)).r; m*=.75+.5*st; }
  float k=m*uDk.x*smoothstep(1.35,1.1,abs(q.x))*smoothstep(1.6,1.3,abs(q.y)); gl_FragColor=vec4(vec3(1.-k*.78),1.); }`;
const mul = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, side: THREE.DoubleSide };

export class BudView {
  constructor(V, bud) {
    this.V = V; this.bud = bud; this.g = null; this.t = 0; const v = (value) => ({ value });
    { const n = 40, P = [], I = []; for (let y = 0; y <= n; y++) for (let x = 0; x <= n; x++) P.push(x / n * 2 - 1, y / n * 2 - 1, 0); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = y * (n + 1) + x; I.push(i, i + 1, i + n + 1, i + 1, i + n + 2, i + n + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I);
      this.dec = [0, 1].map(() => { const u = { uDc: v(new THREE.Vector4()), uDa: v(new THREE.Vector2(0, 1)), uDk: v(new THREE.Vector4()) }, m = new THREE.Mesh(g, V.mat(DVS, DFS, mul, u)); m.frustumCulled = false; m.renderOrder = 4; m.visible = false; m.u = u; V.scene.add(m); return m; }); }
  }
  // the same carving as the mountain at the end of Hush (mountfx.js), at the size of a hill
  build(M) {
    const V = this.V, v = (value) => ({ value }), V4 = THREE.Vector4, G = this.g = new THREE.Group(); this.M = M; const air = this.air = v(new V4(0, 0.0002, 0, 1)), k4 = this.k4 = v(new V4(0, 1, 1, BH)), own = this.own = { uAir: air, uK4: k4, uSk: v(new V4(1, 0, 0.8, 1)), uKeyC: v(new V3()), uGl: v([new V4(), new V4(), new V4()]) }, N = { NEAR: 1 }, bones = (n) => Array.from({ length: n }, () => new THREE.Matrix4());
    this.lean = v(new V4()); G.add(M.mesh('fig', M.mat({ MAP: 1, FIG: 1, ...N }, { ...M.nm('fig'), ...own, uLean: this.lean }))); const h = M.makeHead(k4, air, own, N); this.head = h.H; this.eyes = h.eyes; G.add(h.H);
    this.arm = [0, 1].map((i) => { const ab = v(bones(2)), hb = v(bones(16)), sk = v(new V4(0.8, 0, 1.6, 1)), a = M.mesh(i ? 'arm' : 'bare', M.mat({ NB: 2, ...N }, { ...own, uBn: ab })), q = M.mesh('hand', M.mat({ NB: 16, MAP: 1, BACK: 1, ...N }, { ...own, uBn: hb, ...M.nm('hand'), uNb: v(M.handb), uSk: sk })); G.add(a, q); return { ab, hb, sk, h: q, c: 0.35 }; });
    G.visible = false; G.matrixAutoUpdate = false; V.scene.add(G); }
  update(st, dt) {
    const V = this.V, b = this.bud, p = st.p, o = b.o || (st.items && b.peek(st.items, p)); this.t += dt; for (const d of this.dec) d.visible = false;
    if (!o || !o.h) { if (this.g) this.g.visible = false; return; } if (!this.g) { V.mount.ask(); if (V.mount.ready) this.build(V.mount); return; }
    const G = this.g, H = o.H, [fx, fs] = o.F, W = BODY.WP, K = BODY.NK, day = V.U.uSunC.value, am = V.U.uAmb.value; G.visible = true; G.matrix.makeBasis(new V3(-fs, 0, -fx), new V3(0, 1, 0), new V3(fx, 0, -fs)).scale(new V3(H, H, H)).setPosition(o.x, o.y, -(o.s - V.O)); G.matrixWorldNeedsUpdate = true;
    this.air.value.x = o.y; this.k4.value.w = H; this.own.uKeyC.value.set(am.x * 0.62 + day.x * 0.13, am.y * 0.64 + day.y * 0.13, am.z * 0.66 + day.z * 0.13); this.lean.value.set(o.pit, o.yaw, o.rol, 0.004 * Math.sin(this.t * 0.5));
    this.head.matrix.makeTranslation(W[0], W[1], W[2]).multiply(TT.makeRotationY(o.yaw)).multiply(TT.makeRotationZ(o.rol)).multiply(TT.makeRotationX(o.pit)).multiply(TT.makeTranslation(K[0] - W[0], K[1] - W[1], K[2] - W[2])).multiply(TT.makeRotationY(o.look[0])).multiply(TT.makeRotationX(o.look[1] + 0.08)).multiply(TT.makeTranslation(-K[0], -K[1], -K[2])); this.head.matrixWorldNeedsUpdate = true; for (const e of this.eyes) this.M.poseEye(e, o.eye, 1, o.flash, 0);
    o.h.forEach((h, i) => { const A = this.arm[i], B = BODY; hang(A.ab.value[0], h.S, V3sub(h.E, h.S), [0, -0.3, 1], 1, i); hang(A.ab.value[1], h.E, V3sub(h.Wr, h.E), h.N, 1, i); A.ab.value[1].multiply(TT.makeTranslation(0, 0.32, 0)); hang(A.h.matrix, h.Wr, h.D, h.N, 1, i); A.h.matrixWorldNeedsUpdate = true; A.c += ((h.act ? 0.04 : 0.35) - A.c) * Math.min(1, dt * 4); poseHand(A.hb.value, A.c, h.act ? 1.15 : 1, A.c * 0.5);
      const a = h.act, lit = a ? (a.k === 'slam' ? (a.down ? 1.6 * Math.max(0, 1 - (a.t - SLAM.tell) / 1.2) : 0.25 + 1.4 * (a.sh || 0)) : 0.3 + 1.2 * (a.sh || 0)) : 0; A.sk.value.y += (lit - A.sk.value.y) * Math.min(1, dt * 8);
      // its shadow on your line
      if (a && a.sh > 0.01) { const d = this.dec[i], u = d.u; d.visible = true; if (a.k === 'slam') { const c = b.world(o, a.c), dw = b.dirW(o, a.dir), l = Math.hypot(dw[0], dw[2]) || 1; u.uDc.value.set(c[0], c[2] - V.O, B.HAND * H * 0.5, B.PW * H); u.uDa.value.set(dw[0] / l, dw[2] / l); u.uDk.value.set(a.sh * 0.95, a.sh, 0, 0); }
        else { const c0 = b.world(o, a.c), c1 = b.world(o, a.c1), mx = (c0[0] + c1[0]) / 2, ms = (c0[2] + c1[2]) / 2, dx = c1[0] - c0[0], ds = c1[2] - c0[2], l = Math.hypot(dx, ds) || 1; u.uDc.value.set(mx, ms - V.O, l * 0.5, B.PW * H * 0.8); u.uDa.value.set(dx / l, ds / l); u.uDk.value.set(a.sh * 0.6, 0.5, 1, 0); } } });
    this.trail(o, dt, p);
  }
  // snow off the arms while they move, the fingertips dragging in it on a sweep, breath of snow round it while it sits
  trail(o, dt, p) { const V = this.V, b = this.bud, c = V.sandCol(1.6), H = o.H;
    for (const h of o.h) { const a = h.act; if (!a || dt <= 0) continue; const vel = h.pw ? Math.hypot(...V3sub(h.Wr, h.pw)) * H / dt : 0; h.pw = h.Wr.slice(); if (vel < 25) continue; let n = Math.floor(dt * Math.min(40, vel * 0.18) * V.sand.rate() + R());
      while (n--) { const t = R(), l = [h.E[0] + (h.Wr[0] - h.E[0]) * t, h.E[1] + (h.Wr[1] - h.E[1]) * t, h.E[2] + (h.Wr[2] - h.E[2]) * t], w = b.world(o, l); V.part(w[0] + r(-8, 8), w[1] - r(2, 12), w[2] + r(-8, 8), r(-4, 4), r(-6, 0), r(-4, 4), c, 0.30, r(4, 11), r(1.6, 3.2), 14, 2.4); }
      if (a.k === 'sweep' && a.sh > 0.2) { const tip = b.world(o, [h.Wr[0] + h.D[0] * BODY.HAND, h.Wr[1] + h.D[1] * BODY.HAND, h.Wr[2] + h.D[2] * BODY.HAND]), g = height(tip[0], tip[2]); if (tip[1] - g < 40) { let k = Math.floor(dt * (a.go ? 260 : 60) * V.sand.rate() + R()); while (k--) V.part(tip[0] + r(-16, 16), g + r(1, 8), tip[2] + r(-20, 20), r(-30, 30), r(8, 34), r(-30, 30), c, 0.34, r(3, 9), r(1.2, 2.6), 12, 2.6); } } } }
  // what each thing it does throws up, and how hard it shakes you. [shake, blur, camera kick, hold]
  fx(n, d, p, chill) {
    const V = this.V, o = this.bud.o, Z = [0, 0, 0, 0]; if (!d || !o) return Z; const D = Math.hypot(d.x - p.x, d.s - p.s), near = clamp(1 - D / 700, 0, 1), g = chill ? 0.6 : 1, c = V.sandCol(1.7);
    if (n === 'bd_wake') { V.pulse(o.x, o.s, 2.6, 200); for (const l of [[0.25, 0.6, 0], [-0.25, 0.6, 0], [0, 0.98, -0.02], [0.3, 0.12, 0.25], [-0.3, 0.12, 0.25]]) { const w = this.bud.world(o, l); V.burst(w[0], w[1], w[2], 40, 26, c, 0.32, 9, 3.2, 0, 10, 2.4); } return [0.45, 0.25, 0, 0]; }
    if (n === 'bd_rise' || n === 'bd_wind') return [0.25 * near + 0.1, 0, 0, 0];
    if (n === 'bd_aim' || n === 'bd_low') { V.pulse(d.x, d.s, 0.6, 60); return [0.12, 0.15, 0, 0]; }
    if (n === 'bd_slam') { V.pulse(d.x, d.s, 2.8, 230); V.pulse(d.x, d.s, 1.7, 130); V.pulse(d.x, d.s, 1.0, 70); const y = d.y;
      V.sand.fan(V.sand.room(1400), () => { const a = R() * 6.283, rr = r(0.5, 1.1) * d.l * 0.6, v = r(20, 70); V.sand.add(d.x + Math.cos(a) * rr, y + 1, d.s + Math.sin(a) * rr, Math.cos(a) * v, r(6, 40), Math.sin(a) * v, c, 0.14, r(1.6, 3.2)); });
      for (let i = 0; i < 70; i++) { const a = R() * 6.283, v = r(24, 90); V.part(d.x + Math.cos(a) * d.l * 0.45, y + r(2, 10), d.s + Math.sin(a) * d.l * 0.45, Math.cos(a) * v, r(10, 46), Math.sin(a) * v, c, 0.36, r(6, 18), r(1.6, 3.4), 9, 3.2); }
      for (let i = 0; i < 26; i++) { const a = R() * 6.283, v = r(30, 80); V.part(d.x, y + 4, d.s, Math.cos(a) * v, r(30, 70), Math.sin(a) * v, V.U.uStone.value.clone().multiplyScalar(0.5), 0.9, r(1.2, 3), r(1.4, 2.4), 60, 0); }
      return [(1.5 * near * near + 0.35) * g, 0.9 * near, -16 * near * g, 0.05 * near * g]; }
    if (n === 'bd_swing') return [0.5 * near * g, 0.45 * near, 0, 0];
    if (n === 'bd_hit') { V.burst(p.x, p.y, p.s, 60, 40, c, 0.3, 3, 1.2, p.vs * 0.6, 14, 2); return [1.0 * g, 0.7, 10, 0.1 * g]; }
    if (n === 'bd_graze') { const em = new V3(2.4, 1.8, 1.0); for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283; V.part(p.x + Math.cos(a) * 1.6, p.y + Math.sin(a) * 1.6, p.s, Math.cos(a) * 9, Math.sin(a) * 9, p.vs * 0.85, em, 0, r(0.15, 0.3), r(0.4, 0.7), 0, 0); } return [0.12, 0.55, -7, 0]; }
    if (n === 'bd_lift') { V.burst(d.x, d.y + 20, d.s, 50, 22, c, 0.3, 10, 2.6, 0, 8, 2.6); return [0.15 * near, 0, 0, 0]; }
    return Z;
  }
}
const V3sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
