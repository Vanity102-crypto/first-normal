// How the seated one in Hush looks and what flies off it (see buddha.js for what it does). Old stone the same as every ruin in the game,
// worn by the weather, with the snow lying wherever it can: in its lap, on its knees and shoulders and in every fold of the robe.
// The pieces are sculpted in a worker (budw.js, budsculpt.js) the first time a world with one in it comes near, and hinge where buddha.js says.
// The tells: its eyes open with a light in them, the hand it is about to strike with lights up the triangle worn into its palm,
// the shadow of that hand falls on your line and grows dark and sharp as it comes, snow pours off the arm, and a sweep drags its fingertips in the snow.
import * as THREE from './three.module.js';
import * as S from './shaders.js';
import { height } from './terrain.js';
import { BODY, BH, SLAM } from './buddha.js';
import { sculpt, glow } from './budsculpt.js';
import { Monks } from './budmonk.js';
const V3 = THREE.Vector3, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), R = Math.random, r = (a, b) => a + (b - a) * R();
const NAMES = ['legs', 'body', 'head', 'upper', 'fore', 'hand'];
// the shadow of a hand on the ground: a grid laid on the land, darkest where the hand is over it. uDc: middle, half length, half width. uDa: which way is along. uDk: how dark, how sharp, which shape
const DVS = `${S.HEAD}uniform vec4 uDc; uniform vec2 uDa; varying vec2 vQ; varying vec3 vP; void main(){ vQ=position.xy; vec2 u=uDa, v=vec2(-u.y,u.x); vec2 p=uDc.xy+u*position.x*uDc.z*1.35+v*position.y*uDc.w*1.6; vec3 P=vec3(p.x,land(p).x+.35,-p.y); vP=P; gl_Position=projectionMatrix*viewMatrix*vec4(P,1.); }`;
const DFS = `${S.HEAD}uniform vec4 uDk; varying vec2 vQ; varying vec3 vP; void main(){ vec2 q=vQ*vec2(1.35,1.6); float b=mix(.55,.05,uDk.y), m;
  if(uDk.z<.5){ float palm=smoothstep(b,0.,max(abs(q.x+.45)-.55,abs(q.y)-1.)); float f=0.; for(int i=0;i<4;i++){ float y=-.72+float(i)*.48; f=max(f,smoothstep(b,0.,max(abs(q.x-.42)-.52+abs(y)*.18,abs(q.y-y)-.2))); } float th=smoothstep(b,0.,length((q-vec2(-.35,1.05))*vec2(1.,2.))-.35); m=max(max(palm,f),th); }
  else { m=smoothstep(1.,1.-b*1.4-.05,abs(q.y))*smoothstep(1.35,1.,abs(q.x)); float st=tx(vec2(q.x*.8-uTime*.9,q.y*.25)).r; m*=.75+.5*st; }
  float k=m*uDk.x*smoothstep(1.35,1.1,abs(q.x))*smoothstep(1.6,1.3,abs(q.y)); gl_FragColor=vec4(vec3(1.-k*.78),1.); }`;
// its stone. Layers it was laid down in, rain run down it, lichen in the damp, grit close up, and snow (or whatever the ground of the place is) lying on
// everything that faces up and deepest in the folds. aO: how open to the sky each point is, worked out when it was sculpted. aE: what glows
const BVS = `${S.HEAD}attribute float aO,aE; varying vec3 vP,vN,vL,vM,vX,vY,vZ; varying float vO,vE; void main(){ vec4 q=modelMatrix*vec4(position,1.); vP=q.xyz; vN=normalize(mat3(modelMatrix)*normal); vX=normalize(mat3(modelMatrix)*vec3(1.,0.,0.)); vY=normalize(mat3(modelMatrix)*vec3(0.,1.,0.)); vZ=normalize(mat3(modelMatrix)*vec3(0.,0.,1.)); vL=position; vM=normal; vO=aO; vE=aE; gl_Position=projectionMatrix*viewMatrix*q; }`;
const BFS = `${S.HEAD}${S.GROUND}uniform float uLit; uniform vec3 uEmC,uStone; varying vec3 vP,vN,vL,vM,vX,vY,vZ; varying float vO,vE;
float tri(vec3 p,vec3 w){ return tx(p.zy).r*w.x+tx(p.xz+.37).g*w.y+tx(p.xy+.71).b*w.z; }
void main(){ vec3 rp=vP-cameraPosition; float D=length(rp); vec3 V=-rp/D, N=normalize(vN); if(dot(N,V)<0.) N=-N; vec3 q=vL, w=pow(abs(normalize(vM))+.001,vec3(4.)); w/=w.x+w.y+w.z;
  float n1=tri(q*.0041,w), n2=tri(q*.019,w), n3=tri(q*.083,w), n4=tri(q*.31,w), cl=smoothstep(600.,60.,D);
  // grit that catches the light: the surface tips by the slope of the noise
  vec3 g=vec3(tri((q+vec3(.6,0.,0.))*.083,w)-n3,tri((q+vec3(0.,.6,0.))*.083,w)-n3,tri((q+vec3(0.,0.,.6))*.083,w)-n3)*3.+vec3(tri((q+vec3(.15,0.,0.))*.31,w)-n4,tri((q+vec3(0.,.15,0.))*.31,w)-n4,tri((q+vec3(0.,0.,.15))*.31,w)-n4)*1.6*cl;
  N=normalize(N-mat3(vX,vY,vZ)*g*.4*smoothstep(1600.,200.,D));
  float ly=tx(vec2(q.y*.011+n1*.25,.37+n2*.05)).r, run=tx(vec2(q.x*.021+q.z*.021,q.y*.0018)).g;
  vec3 al=uStone*mix(.62,1.18,ly)*(.80+.40*n2)*(.85+.3*n4*cl); al*=mix(1.,.72,smoothstep(.5,.8,run)*(1.-abs(N.y)));
  float li=smoothstep(.62,.8,n2+(1.-vO)*.25)*smoothstep(.0,.5,N.y+.3); al=mix(al,mix(uSand2A,vec3(.42,.48,.36),.5)*.9,li*.35);
  // snow on whatever faces up, more of it where the folds hold it
  float up=N.y, sn=smoothstep(.36,.72,up+(n2-.5)*.55+(n3-.5)*.2+(1.-vO)*.30-max(0.,.35-vO)*1.2); vec3 sw=uSandA*(1.03+.06*n4);
  float gy=vP.y-land(vec2(vP.x,-vP.z)).x; sn=max(sn,smoothstep(26.,0.,gy+n2*26.)*.95);
  al=mix(al,sw,sn);
  float sh=cloudSh(vP), nl=dot(N,uSun), dif=smoothstep(-.12,.75,nl)*sh, bk=pow(max(dot(-V,uSun),0.),3.);
  vec3 am=(uAmb*(.55+.45*N.y)+uHor*.16*(1.-N.y)+uMid*.08)*vO*1.05+uSandA*uSunC*.10*max(-N.y,0.)*vO;
  vec3 c=al*(uSunC*dif+am); float fr=pow(1.-max(dot(N,V),0.),4.); c+=skyBase(reflect(-V,N))*fr*.18*vO*(.4+sn);
  c+=al*uSunC*bk*sh*fr*.9; c+=uSunC*pow(max(dot(N,normalize(V+uSun)),0.),40.)*(.04+sn*.22)*sh;
  if(sn>.4&&D<900.){ vec3 cq=floor(q*1.4); float r0=fract(sin(dot(cq,vec3(12.9,78.2,37.7)))*43758.5); if(r0>.985) c+=uSunC*sh*pow(max(dot(N,normalize(V+uSun)),0.),12.)*smoothstep(900.,80.,D)*1.4; }
  c+=uEmC*vE*uLit*(.85+.15*sin(uTime*2.3+q.y*.04));
  gl_FragColor=vec4(fogged(c,rp,vP.y+30.),0.); }`;
const mul = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, side: THREE.DoubleSide };

export class BudView {
  constructor(V, bud) {
    this.V = V; this.bud = bud; this.g = null; this.geo = {}; this.asked = false; this.t = 0; const v = (value) => ({ value });
    const om = (lit, em) => V.mat(BVS, BFS, { side: THREE.DoubleSide }, { uLit: v(lit), uEmC: v(em) });
    this.mA = om(0, new V3(2.2, 1.7, 1.05)); this.mH = [om(0, new V3(2.4, 1.8, 1.0)), om(0, new V3(2.4, 1.8, 1.0))];
    { const n = 40, P = [], I = []; for (let y = 0; y <= n; y++) for (let x = 0; x <= n; x++) P.push(x / n * 2 - 1, y / n * 2 - 1, 0); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = y * (n + 1) + x; I.push(i, i + 1, i + n + 1, i + 1, i + n + 2, i + n + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I);
      this.dec = [0, 1].map(() => { const u = { uDc: v(new THREE.Vector4()), uDa: v(new THREE.Vector2(0, 1)), uDk: v(new THREE.Vector4()) }, m = new THREE.Mesh(g, V.mat(DVS, DFS, mul, u)); m.frustumCulled = false; m.renderOrder = 4; m.visible = false; m.u = u; V.scene.add(m); return m; }); this.mk = new Monks(V, this.mA, DVS, g); }
  }
  // the pieces, made away from the frame. Until they are all here nothing is drawn
  ask() { if (this.asked) return; this.asked = true; const got = (k, pos, nor, ao, idx) => { const g = new THREE.BufferGeometry(), n = pos.length / 3, E = new Float32Array(n); for (let i = 0; i < n; i++) E[i] = glow(k, pos[i * 3] / BH, pos[i * 3 + 1] / BH, pos[i * 3 + 2] / BH) * (k === 'head' ? 2.6 : 2.2);
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('aE', new THREE.BufferAttribute(E, 1)); g.setAttribute('aO', new THREE.BufferAttribute(ao, 1)); g.setIndex(new THREE.BufferAttribute(idx, 1)); this.geo[k] = g; if (NAMES.every((q) => this.geo[q])) this.build(); };
    let w = null; try { w = new Worker(new URL('./budw.js', import.meta.url), { type: 'module' }); } catch { w = null; }
    const left = NAMES.slice(); const slow = () => { const k = left.shift(); if (!k) return; const q = sculpt(k, BH); got(k, q.pos, q.nor, q.ao, q.idx); setTimeout(slow, 30); };
    if (!w) return slow(); w.onmessage = ({ data }) => { got(data.k, data.pos, data.nor, data.ao, data.idx); const k = left.shift(); if (k) w.postMessage({ k, H: BH }); else w.terminate(); }; w.onerror = () => { w.terminate(); slow(); }; w.postMessage({ k: left.shift(), H: BH }); }
  build() {
    const V = this.V, G = this.g = new THREE.Group(), m = (k, mt) => { const x = new THREE.Mesh(this.geo[k], mt); x.frustumCulled = false; x.renderOrder = 1; return x; }, B = BODY;
    G.add(m('legs', this.mA)); const bd = this.bd = new THREE.Group(); bd.position.set(...B.WP.map((v) => v * BH)); const bm = m('body', this.mA); bm.position.set(...B.WP.map((v) => -v * BH)); bd.add(bm); G.add(bd);
    const hd = this.hd = new THREE.Group(); hd.position.set(...B.NK.map((v, i) => (v - B.WP[i]) * BH)); const hm = m('head', this.mA); hm.position.set(...B.NK.map((v) => -v * BH)); hd.add(hm); bd.add(hd);
    this.arm = [0, 1].map((i) => { const a = { u: m('upper', this.mA), f: m('fore', this.mA), h: m('hand', this.mH[i]) }; for (const k in a) { a[k].matrixAutoUpdate = false; G.add(a[k]); } return a; });
    G.traverse((o) => { o.frustumCulled = false; }); G.visible = false; V.scene.add(G); }
  // a piece hung from p, pointing down along d, its front toward f. mirror for the other hand
  hang(o, p, d, f, sc, mir) { const Y = new V3(-d[0], -d[1], -d[2]).normalize(), Z = new V3(...f), X = new V3(); Z.addScaledVector(Y, -Z.dot(Y)); if (Z.lengthSq() < 1e-6) Z.set(0, 0, 1).addScaledVector(Y, -Y.z); Z.normalize(); X.crossVectors(Y, Z); if (mir) X.negate(); o.matrix.makeBasis(X, Y, Z); o.matrix.setPosition(p[0] * sc, p[1] * sc, p[2] * sc); }
  update(st, dt) {
    const V = this.V, b = this.bud, p = st.p, o = b.o || (st.items && b.peek(st.items, p)); this.t += dt; for (const d of this.dec) d.visible = false;
    if (!o || !o.h) { if (this.g) this.g.visible = false; this.mk.hide(); return; } this.ask(); if (!this.g) { this.mk.hide(); return; }
    const G = this.g, H = o.H, sc = BH, [fx, fs] = o.F; G.visible = true; G.position.set(o.x, o.y, -(o.s - V.O)); G.matrix.makeBasis(new V3(-fs, 0, -fx), new V3(0, 1, 0), new V3(fx, 0, -fs)).scale(new V3(H / BH, H / BH, H / BH)).setPosition(G.position); G.matrixAutoUpdate = false; G.matrixWorldNeedsUpdate = true;
    this.bd.rotation.set(o.pit, o.yaw, o.rol, 'YZX'); this.hd.rotation.set(o.look[1] + 0.08, o.look[0], 0, 'YXZ');
    o.h.forEach((h, i) => { const A = this.arm[i], B = BODY; this.hang(A.u, h.S, V3sub(h.E, h.S), [0, -0.3, 1], sc, i); this.hang(A.f, h.E, V3sub(h.Wr, h.E), h.N, sc, i); this.hang(A.h, h.Wr, h.D, h.N, sc, i);
      const a = h.act, lit = a ? (a.k === 'slam' ? (a.down ? 1.6 * Math.max(0, 1 - (a.t - SLAM.tell) / 1.2) : 0.25 + 1.4 * (a.sh || 0)) : 0.3 + 1.2 * (a.sh || 0)) : 0; this.mH[i].uniforms.uLit.value += (lit - this.mH[i].uniforms.uLit.value) * Math.min(1, dt * 8);
      // its shadow on your line
      if (a && a.sh > 0.01) { const d = this.dec[i], u = d.u; d.visible = true; if (a.k === 'slam') { const c = b.world(o, a.c), dw = b.dirW(o, a.dir), l = Math.hypot(dw[0], dw[2]) || 1; u.uDc.value.set(c[0], c[2] - V.O, B.HAND * H * 0.5, B.PW * H); u.uDa.value.set(dw[0] / l, dw[2] / l); u.uDk.value.set(a.sh * 0.95, a.sh, 0, 0); }
        else { const c0 = b.world(o, a.c), c1 = b.world(o, a.c1), mx = (c0[0] + c1[0]) / 2, ms = (c0[2] + c1[2]) / 2, dx = c1[0] - c0[0], ds = c1[2] - c0[2], l = Math.hypot(dx, ds) || 1; u.uDc.value.set(mx, ms - V.O, l * 0.5, B.PW * H * 0.8); u.uDa.value.set(dx / l, ds / l); u.uDk.value.set(a.sh * 0.6, 0.5, 1, 0); } } });
    this.mA.uniforms.uLit.value = o.eye * (1.3 + 0.5 * Math.sin(this.t * 1.3)) + o.flash * 1.5;
    this.trail(o, dt, p); this.mk.update(o, b, dt, p);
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
    if (n === 'bd_monk') { V.burst(d.x, d.y, d.s, 18, 8, c, 0.3, 5, 2.2, 0, 6, 2.2); return Z; }
    if (n === 'bd_knock') { V.burst(d.x, d.y, d.s, 30, 18, V.U.uStone.value.clone().multiplyScalar(0.7), 0.6, 1.6, 1.6, p.vs * 0.4, 20, 1.4); V.burst(d.x, d.y, d.s, 16, 10, c, 0.3, 4, 1.8, p.vs * 0.3, 4, 2); return [0.5 * g, 0.3, 6, 0.06 * g]; }
    if (n === 'bd_eye') { const e = this.bud.eyeAt(o); V.burst(e[0], e[1], e[2], 12, 6, new V3(2.4, 1.8, 1.0), 0, 2, 1.2, 0, -2, 1); V.pulse(d.mx, d.ms, 0.5, 50); return [0.15, 0.1, 0, 0]; }
    if (n === 'bd_bolt') { V.pulse(d.x, d.s, 3.2, 260); V.pulse(d.x, d.s, 1.4, 110); const em = new V3(2.6, 2.2, 1.6);
      for (let i = 0; i < 60; i++) { const a = R() * 6.283, v = r(20, 80); V.part(d.x + Math.cos(a) * 4, d.y + r(1, 6), d.s + Math.sin(a) * 4, Math.cos(a) * v, r(14, 60), Math.sin(a) * v, c, 0.36, r(5, 14), r(1.4, 3), 9, 3); }
      for (let i = 0; i < 40; i++) { const a = R() * 6.283, v = r(30, 120); V.part(d.x, d.y + 3, d.s, Math.cos(a) * v, r(20, 90), Math.sin(a) * v, em, 0, r(0.5, 1.4), r(0.3, 0.8), 40, 0); }
      return [(1.2 * near * near + 0.3) * g, 0.7 * near, -10 * near * g, 0.04 * near * g]; }
    if (n === 'bd_lift') { V.burst(d.x, d.y + 20, d.s, 50, 22, c, 0.3, 10, 2.6, 0, 8, 2.6); return [0.15 * near, 0, 0, 0]; }
    return Z;
  }
}
const V3sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
