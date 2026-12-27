// How a ravine looks (see ravine.js for where it is and cut.js for the cut). The walls are the ground's own, shaded in shaders.js through cut.js.
// Here: the stream in its bed along the floor, roots hanging down the walls that sway and part as you go by, the old bridge, and the light
// coming down through the gap overhead. Built once per ravine the first time it comes near, from the same ground the droplet touches.
import * as THREE from './three.module.js';
import * as S from './shaders.js';
import { height } from './terrain.js';
import { merged } from './landmarks.js';
import { CUT, midX, floorW, RIN, ROUT, CH } from './cut.js';
import { bridgeOf, BRIDGE, ravIn, floorY, lipY } from './ravine.js';
const V3 = THREE.Vector3, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), TAU = Math.PI * 2;
const add = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor };
// ---- the stream. aW: across (-1 to 1), how far along, how wide here, how fast it runs here
const WVS = `${S.HEAD}attribute vec4 aW; varying vec3 vP; varying vec4 vW; void main(){ vec4 q=modelMatrix*vec4(position,1.); vP=q.xyz; vW=aW; gl_Position=projectionMatrix*viewMatrix*q; }`;
const WFS = `${S.HEAD}${S.GROUND}varying vec3 vP; varying vec4 vW; uniform vec3 uRw; void main(){ vec3 rp=vP-cameraPosition; float D=length(rp); vec3 V=-rp/D; vec2 p=vec2(vP.x,-vP.z); float a=vW.x, u=vW.y, sp=vW.w, t=uTime*sp;
  vec2 q1=vec2(a*vW.z*.11,u*.045-t*.055), q2=vec2(a*vW.z*.31+.3,u*.13-t*.16); float n1=tx(q1).r, n2=tx(q2).g, e=.012;
  vec2 g=vec2(n1-tx(q1+vec2(e,0.)).r,n1-tx(q1+vec2(0.,e)).r)*2.4+vec2(n2-tx(q2+vec2(e,0.)).g,n2-tx(q2+vec2(0.,e)).g)*1.1; vec3 N=normalize(vec3(g.x,1.,-g.y)*vec3(1.,1.,1.));
  vec4 L=land(p); float sh=clamp(L.w,0.,1.)*cloudSh(vP), up=clamp(uRw.x,0.,1.); vec3 R=reflect(-V,N); float fr=.04+.96*pow(1.-max(dot(N,V),0.),5.);
  // what it mirrors: the walls nearly everywhere, the strip of sky straight up
  vec3 wall=uAmb*.16+uSunC*.025, sky=skyMap(normalize(vec3(R.x,max(R.y,.02),R.z))); vec3 rf=mix(wall,sky,max(smoothstep(.55,.92,R.y),smoothstep(.06,.30,R.y)*smoothstep(.55,.15,abs(R.x)))*up);
  vec3 bed=uSand2A*vec3(.35,.45,.32)*(uSunC*.25*sh+uAmb*.55)*(.7+.6*n2); vec3 c=mix(bed,rf,fr);
  float fo=smoothstep(.62,.95,abs(a)+(n2-.5)*.45)*.8+smoothstep(.72,.9,n1*.7+n2*.5)*.35*sp; c=mix(c,(uSunC*(.3+.6*sh)+uAmb*1.1)*.75,clamp(fo,0.,1.)*.75);
  c+=uSunC*pow(max(dot(R,uSun),0.),160.)*sh*3.; float ed=smoothstep(1.,.80,abs(a)); c=fogged(c,rp,vP.y+30.); gl_FragColor=vec4(c,0.); if(ed<.02) discard; }`;
// ---- the roots. Each one a thin tapering tube down the face of the wall through four points worked out here
const RVS = `${S.HEAD}attribute vec4 iA,iB,iC,iD; attribute vec2 aR; uniform vec4 uRs; varying vec3 vP,vN; varying float vT,vS; void main(){ float t=aR.x, th=aR.y;
  vec3 a=iA.xyz,b=iB.xyz,c=iC.xyz,d=iD.xyz; float u=1.-t; vec3 P=u*u*u*a+3.*u*u*t*b+3.*u*t*t*c+t*t*t*d, T=normalize(3.*u*u*(b-a)+6.*u*t*(c-b)+3.*t*t*(d-c)+vec3(0.,-.001,0.));
  vec3 Pw=(modelMatrix*vec4(P,1.)).xyz; vec3 sv=Pw-uRs.xyz; float pd=length(sv), push=uRs.w*exp(-pd*pd*.004); vec3 sw=vec3(sin(uTime*.9+iA.w*7.),0.,cos(uTime*.7+iA.w*5.))*.9+normalize(sv+vec3(0.,.1,0.))*push*7.;
  P+=sw*t*t*(.4+.6*iD.w/20.); vec3 X=normalize(cross(T,vec3(0.,0.,1.))+vec3(.001)), Y=cross(T,X); float r=iB.w*(1.-t*.85)*(1.+.15*sin(t*40.+iA.w*9.)); vec3 n=X*cos(th)+Y*sin(th); P+=n*r;
  vec4 q=modelMatrix*vec4(P,1.); vP=q.xyz; vN=n; vT=t; vS=iA.w; gl_Position=projectionMatrix*viewMatrix*q; }`;
const RFS = `${S.HEAD}varying vec3 vP,vN; varying float vT,vS; uniform vec3 uRc; void main(){ vec3 rp=vP-cameraPosition; vec3 V=-normalize(rp), N=normalize(vN); if(dot(N,V)<0.) N=-N; float n=tx(vec2(vT*3.+vS,vS*7.)).r;
  vec3 al=uRc*(.55+.6*n)*mix(1.,.55,vT); float sh=clamp(land(vec2(vP.x,-vP.z)).w*.6+.4*(1.-vT),0.,1.)*cloudSh(vP); float nl=smoothstep(-.2,.9,dot(N,uSun)), bk=pow(max(dot(-V,uSun),0.),3.);
  vec3 c=al*(uSunC*(nl*.8+bk*.6)*sh+uAmb*(.55+.3*N.y)*(1.-vT*.35)); gl_FragColor=vec4(fogged(c,rp,vP.y+30.),0.); }`;
// ---- the light down through the gap: long soft sheets along the sun, standing on the line from the sky to the floor
const LVS = `${S.HEAD}attribute vec4 iA,iB; attribute vec2 aQ; varying vec2 vQ; varying float vK,vH; varying vec3 vP; void main(){ vec3 a=iA.xyz, d=-uSun; float L=iA.w, W=iB.x; vec3 P=(modelMatrix*vec4(a,1.)).xyz+d*L*aQ.y; vec3 v=normalize(cameraPosition-P), s=normalize(cross(d,v)); P+=s*W*aQ.x; vQ=aQ; vK=iB.y; vH=iB.z; vP=P; gl_Position=projectionMatrix*viewMatrix*vec4(P,1.); }`;
const LFS = `${S.HEAD}varying vec2 vQ; varying float vK,vH; varying vec3 vP; uniform float uLk; void main(){ vec3 rp=vP-cameraPosition; float D=length(rp); float e=1.-abs(vQ.x); e=e*e*(3.-2.*e); float n=tx(vec2(vQ.x*.6+vK*7.,vQ.y*1.8-uTime*.03)).r*.6+tx(vec2(vQ.x*1.7+vK*3.,vQ.y*5.-uTime*.07)).g*.5;
  float a=e*smoothstep(0.,.12,vQ.y)*smoothstep(1.,.55,vQ.y)*smoothstep(.25,.75,n)*smoothstep(6.,40.,D)*smoothstep(vH-2.,vH+12.,vP.y)*uLk*cloudSh(vP); vec3 c=uSunC*a*.055; gl_FragColor=vec4(c,0.); }`;

export class Ravines {
  constructor(V, mat, put) {
    this.V = V; this.done = new Map(); this.t = 0; const v = (value) => ({ value }); this.mat = mat; this.put = put;
    this.wm = mat(WVS, WFS, {}, { uRw: v(new V3(1, 0, 0)) });
    this.rm = mat(RVS, RFS, { side: THREE.DoubleSide }, { uRs: v(new THREE.Vector4()), uRc: v(new V3(0.17, 0.12, 0.08)) });
    this.lm = mat(LVS, LFS, { ...add, side: THREE.DoubleSide }, { uLk: v(1) });
    { const P = [], I = [], n = 12, m = 5; for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) P.push(i / n, j / m * TAU); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j; I.push(a, a + m + 1, a + 1, a + 1, a + m + 1, a + m + 2); } this.rootG = [P, I]; }
    this.sfx = null; this.was = 0; this.under = null; this.spT = 0;
  }
  // everything one ravine needs, made from the ground it is in
  make(c) {
    const V = this.V, L = c.b - c.a, g = new THREE.Group(), put = this.put; const out = { g, c, parts: [] };
    // the stream: from the foot of the dive to the foot of the ramp out, in the bed down the middle
    { const P = [], A = [], I = [], u0 = RIN * 0.75, u1 = L - ROUT * 0.55, du = 3; let n = 0; for (let u = u0; u <= u1; u += du) { const s = c.a + u, x = midX(c, u), f = floorW(c, u), hw = f * 0.20, bk = (height(x - f * 0.3, s) + height(x + f * 0.3, s)) * 0.5, y = bk - CH * 0.42, sp = 0.8 + 0.5 * Math.sin(u * 0.02 + c.q) + clamp((height(x, s - 8) - height(x, s + 8)) * 0.3, 0, 1.2), w = Math.min(1, (u - u0) / 30, (u1 - u) / 30);
        for (const k of [-1, 0, 1]) { P.push(x + k * hw * (0.3 + 0.7 * w), y + (k ? 0.05 : 0), -u); A.push(k, u, hw, sp); } if (n) { const a = (n - 1) * 3; I.push(a, a + 3, a + 1, a + 1, a + 3, a + 4, a + 1, a + 4, a + 2, a + 2, a + 4, a + 5); } n++; }
      const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('aW', new THREE.Float32BufferAttribute(A, 4)); G.setIndex(I); const m = new THREE.Mesh(G, this.wm); m.frustumCulled = false; m.renderOrder = 2; g.add(m); }
    // the roots, down both walls from just under the lip, thickest where the wall is steepest
    { const n = Math.round(L / 11), A = [[], [], [], []], R = (k) => { const x = Math.sin(k * 91.7 + c.q * 13.1) * 43758.5; return x - Math.floor(x); };
      for (let i = 0; i < n; i++) { const u = RIN * 0.9 + (L - RIN - ROUT * 0.8) * (i + R(i)) / n, s = c.a + u, sd = R(i + 0.5) < 0.5 ? -1 : 1, x0 = midX(c, u), f = floorW(c, u), lip = lipY(c, s), fl = floorY(c, s), dep = lip - fl; if (dep < 24) continue;
        const len = 7 + R(i + 0.2) ** 1.6 * Math.min(34, dep * 0.55), at = (h) => { let lo = 0, hi = c.W * 1.4; for (let k = 0; k < 14; k++) { const m = (lo + hi) / 2; height(x0 + sd * (f + m), s) > h ? hi = m : lo = m; } return x0 + sd * (f + lo - 0.7 - R(i + 0.9) * 0.8); };
        const y0 = lip - 2 - R(i + 0.3) * 6, pts = [0, 0.33, 0.66, 1].map((k) => { const y = y0 - len * k; return [at(y) - sd * k * k * 1.6, y, -(u + (R(i + 0.7) - 0.5) * 3 * k)]; });
        const th = 0.22 + R(i + 0.6) * 0.42; for (let j = 0; j < 3; j++) { const dz = (R(i + j * 0.13) - 0.5) * 4.5, dl = 1 - j * 0.28; pts.forEach((q, k) => A[k].push(q[0] - sd * j * 0.35, k ? q[1] + (y0 - q[1]) * (1 - dl) : q[1], q[2] + dz, k === 0 ? R(i + 0.4 + j) : k === 1 ? th * (1 - j * 0.3) : k === 3 ? len * dl : 0)); } }
      const G = new THREE.InstancedBufferGeometry(), [P, I] = this.rootG; G.setAttribute('aR', new THREE.Float32BufferAttribute(P, 2)); G.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(P.length / 2 * 3), 3)); G.setIndex(I);
      ['iA', 'iB', 'iC', 'iD'].forEach((k, j) => G.setAttribute(k, new THREE.InstancedBufferAttribute(new Float32Array(A[j]), 4))); G.instanceCount = A[0].length / 4; const m = new THREE.Mesh(G, this.rm); m.frustumCulled = false; m.renderOrder = 1; g.add(m); }
    // the light: a sheet every so often along the middle, from as high as the lip
    { const A = [], B = [], n = Math.round(L / 70); for (let i = 0; i < n; i++) { const u = RIN + (L - RIN - ROUT * 0.6) * (i + 0.5) / n + Math.sin(i * 3.1) * 20, s = c.a + u, x = midX(c, u) + Math.sin(i * 2.3) * floorW(c, u) * 0.6, top = lipY(c, s) + 30; A.push(x, top, -u, 150); B.push(6 + (i * 7 % 5) * 2.2, i * 0.37 % 1, floorY(c, s), 0); }
      const G = new THREE.InstancedBufferGeometry(); G.setAttribute('aQ', new THREE.Float32BufferAttribute([-1, 0, 1, 0, -1, 1, 1, 1], 2)); G.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(12), 3)); G.setIndex([0, 1, 2, 1, 3, 2]); G.setAttribute('iA', new THREE.InstancedBufferAttribute(new Float32Array(A), 4)); G.setAttribute('iB', new THREE.InstancedBufferAttribute(new Float32Array(B), 4)); G.instanceCount = A.length / 4;
      const m = new THREE.Mesh(G, this.lm); m.frustumCulled = false; m.renderOrder = 12; g.add(m); }
    // the bridge: one old span, its feet sunk in the walls, a low wall along each side with pieces gone, and a triangle cut over the middle of the arch
    const b = bridgeOf(c); if (b) { const sh = new THREE.Shape(), W = b.half + 9, H = b.y - b.fl, N = 40; sh.moveTo(-W, -H * 0.42); sh.lineTo(-W, 0); sh.lineTo(W, 0); sh.lineTo(W, -H * 0.42); for (let i = 0; i <= N; i++) { const x = W - i / N * 2 * W, d = clamp(x / b.half, -1, 1); sh.lineTo(x, Math.max(-H * 0.42, -BRIDGE.th - H * 0.30 * d ** 4 - (Math.abs(x) > b.half ? (Math.abs(x) - b.half) * 2 : 0))); }
      const dep = BRIDGE.half * 2, eg = new THREE.ExtrudeGeometry(sh, { depth: dep, bevelEnabled: true, bevelThickness: 0.35, bevelSize: 0.35, bevelSegments: 1, curveSegments: 4 }); eg.translate(0, 0, -dep / 2); const parts = [[eg, 0]];
      for (const z of [-1, 1]) for (let x = -b.half - 2; x < b.half + 2; x += 3.1) { const k = Math.sin(x * 1.7 + z * 2.1 + c.q * 5); if (k > 0.72) continue; const h = 1.5 + (k < -0.6 ? -0.5 : 0); parts.push([new THREE.BoxGeometry(2.9, h, 0.75).translate(x + 1.5, h / 2, z * (BRIDGE.half - 0.4)), 0]); }
      { const t = new THREE.Shape(); [0, 1, 2].forEach((i) => { const a = Math.PI / 2 + i * TAU / 3; (i ? t.lineTo : t.moveTo).call(t, Math.cos(a) * 2.2, Math.sin(a) * 2.2 - 6.4); }); for (const z of [-1, 1]) parts.push([new THREE.ExtrudeGeometry(t, { depth: 0.12, bevelEnabled: false }).translate(0, 0, z * (BRIDGE.half + 0.36) - 0.06), 1.4]); }
      const G = merged(parts); const m = new THREE.Mesh(G, V.om); m.position.set(b.x, b.y, -(b.s - c.a)); m.frustumCulled = false; m.renderOrder = 1; g.add(m);
      // and its own roots, hanging off the underside
      out.br = b; }
    g.traverse((o) => { o.frustumCulled = false; }); g.visible = false; V.scene.add(g); this.done.set(c, out); return out;
  }
  update(st, dt) {
    const V = this.V, p = st.p, O = V.O, U = this.rm.uniforms.uRs.value; this.t += dt; let inside = 0;
    if (CUT.v !== this.v) { this.v = CUT.v; V.fresh(); for (const [c, o] of this.done) if (!CUT.L.includes(c)) { V.scene.remove(o.g); o.g.traverse((m) => m.geometry?.dispose()); this.done.delete(c); } } // the maker changed one: the ground is drawn again
    for (const c of CUT.L) { const near = p.s > c.a - 3200 && p.s < c.b + 300; let o = this.done.get(c); if (!near) { if (o) { o.g.visible = false; if (p.s > c.b + 2000) { V.scene.remove(o.g); o.g.traverse((m) => m.geometry?.dispose()); this.done.delete(c); } } continue; }
      if (!o) o = this.make(c); o.g.visible = true; o.g.position.set(0, 0, -(c.a - O)); }
    // the roots lean away from you as you pass
    U.set(p.x, p.y, -(p.s - O), clamp((p.vs || 0) / 120, 0.3, 1.2));
    inside = ravIn(p.x, p.y, p.s); this.k = inside; this.wm.uniforms.uRw.value.x = 1;
    // spray off the stream if you skim it
    if (inside > 0.8 && dt > 0) { const c = CUT.L.find((q) => p.s > q.a && p.s < q.b); if (c) { const u = p.s - c.a, x = midX(c, u), f = floorW(c, u), bk = (height(x - f * 0.3, p.s) + height(x + f * 0.3, p.s)) * 0.5 - CH * 0.42; if (Math.abs(p.x - x) < f * 0.2 && p.y - bk < 4.5 && u > RIN && u < c.b - c.a - ROUT * 0.55) { const k = 1 - (p.y - bk) / 4.5, col = V.sandCol(1.7); this.wet = k; let n = Math.floor(dt * 160 * k * V.sand.rate() + Math.random()); while (n--) { const d = Math.random() < 0.5 ? -1 : 1, q = Math.random(); V.part(p.x + d * (0.6 + q * 1.6), bk + 0.3, p.s - 2 - q * 3, d * (5 + 12 * q) + p.vx * 0.3, 5 + 14 * q * k, p.vs * (0.4 + 0.3 * q), col, 0.22, 0.6 + q * 1.1, 0.5 + q * 0.5, 22, 1.6); } } else this.wet = 0; } } else this.wet = 0;
  }
}
