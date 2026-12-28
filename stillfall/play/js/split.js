// the ground parting for you. Where a wing cuts in, it opens at a point just ahead, stands up in a wall on each side, curls over and falls in again behind
import * as THREE from './three.module.js';
import { height } from './terrain.js';
import { HEAD, GROUND } from './shaders.js';
const NA = 10, NB = 44, N = NA + 1 + NB, M = 10, W = 4, AH = 15, sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const VS = `${HEAD}attribute vec4 iA; attribute vec4 iN; varying vec3 vP; varying vec4 vA,vN; void main(){ vP=position; vA=iA; vN=iN; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }`;
// iA: metres along, how far up the wall 0..1, how strong, metres up. iN: which way it faces, and how long ago it was cut
const FS = `${HEAD}${GROUND}uniform sampler2D uHid; uniform vec4 uSoil; varying vec3 vP; varying vec4 vA,vN;
void main(){ float k=vA.z; if(k<.012) discard; vec3 rp=vP-cameraPosition; float D=length(rp); vec3 V=-rp/D, N=normalize(vN.xyz); if(dot(N,V)<0.) N=-N; float u=vA.x, v=vA.y, h=vA.w, t=vN.w; vec2 p=vec2(vP.x,-vP.z);
  float w=front(p), wet=mix(uWet.x,uWet.y,w); vec4 big=ts(p*0.001220703125), md=ts(p*0.00634765625);
  vec4 a0=ts(vec2(u*.03,h*.02-uTime*.05)); vec4 a1=tx(vec2(u*.11+a0.g*.22+h*.012,h*mix(.085,.050,wet)-uTime*.24+a0.b*.25)), a2=tx(vec2(u*.37+a1.b*.20,h*mix(.26,.13,wet)-uTime*.50)); vec2 wp=(a1.gb-.5)*.9+(a2.rb-.5)*.35; float n3=clamp((tx(vec2(u*.83+h*.47,h*.61-u*.29-uTime*.95)+wp).b+tx(vec2(u*1.13-h*.39,h*.53+u*.41-uTime*1.35)-wp.yx).r-1.)*.80+.5,0.,1.), n1=a1.r, n2=a2.g; // two pictures at odd angles, pushed about by a third, so the holes never line up in rows
  vec3 alb=mix(mix(uSand2A,uSand2B,w),mix(uSandA,uSandB,w),smoothstep(.25,.72,big.r*.6+md.g*.4)); vec3 vn=mix(uVeinA,uVeinB,w);
  float e=v+(n1-.5)*mix(.62,.85,wet)+(n2-.5)*mix(.40,.60,wet)+t*mix(.30,.42,wet), a, bk=pow(max(dot(-V,uSun),0.),3.), nl=dot(N,uSun); vec3 col;
  N=normalize(N+vec3(a2.r-.5,a1.g-.5,a2.b-.5)*mix(.9,.7,wet));
  if(wet>.5){ // water: clear and green low down, breaking white along the top, with the sky in it
    float iv=1.-max(dot(N,V),0.), fr=.05+.95*iv*iv*iv*iv; vec3 R=reflect(-V,N); R.y=abs(R.y)+.01; float fo=smoothstep(.50,1.02,v+(n2-.5)*1.1+(n3-.5)*.35+t*.35), st=smoothstep(.56,.86,n2*.7+n1*.45)*.50;
    vec3 body=(alb*2.0+vec3(.015,.09,.085))*(uSunC*(.12+.75*bk*(.4+v)+.22*max(nl,0.))+uAmb*.55); col=mix(body,min(skyMap(normalize(R)),vec3(10.)),fr*.75); vec3 Hh=normalize(V+uSun); col+=uSunC*pow(max(dot(N,Hh),0.),180.)*1.6;
    float f=clamp(fo+st*(.3+v),0.,1.); col=mix(col,(uSunC*(.26+.34*max(nl,0.)+.40*bk)+uAmb*1.15)*.85,f); a=(1.-smoothstep(.62,1.0,e))*mix(.74,.95,f)*mix(1.,smoothstep(.22,.50,n3+(1.-v)*.75),smoothstep(.35,.9,v)); }
  else { // anything dry: a curtain of grains, thick at the foot and thin enough at the top for the sun to come through
    vec3 c=mix(alb,uSoil.rgb,uSoil.a); c=mix(c,vec3(dot(c,vec3(.35,.5,.15)))*vec3(1.12,1.,.86),.20); float sl=dot(uSunC,vec3(.35,.5,.15)); vec3 sun=mix(uSunC,vec3(sl)*1.05,.26); float cl=texture2D(uHid,vec2(u*.17+n1*.10,h*.17-uTime*.16)).g, dif=.30+.70*smoothstep(-.45,.85,nl);
    c*=(.62+.62*n1)*(.74+.42*n3)*mix(1.,.66+.60*cl,uSoil.a*.9+.18)*(.80+.28*v); col=c*(sun*(.14+.62*dif+.70*bk*(.25+v))+uAmb*1.35+mix(uHor,uMid,.5)*.10);
    col+=(sun*(.035+.10*bk)+mix(uHor,uMid,.4)*.06)*v*(.5+n1); float gr=smoothstep(.30,.72,n3+(1.-v)*.62-(t*.2)); a=(1.-smoothstep(.44,1.04,e)); a=mix(a,a*a*.6+.4*a,v)*mix(1.,gr,smoothstep(.10,.70,v)); a*=mix(1.,smoothstep(.30,.52,cl+(1.-v)*.75),uSoil.a);
    float vl=max(vn.r,max(vn.g,vn.b)); if(vl>.02) col+=vn*(1.-v)*(1.-v)*smoothstep(.62,.80,n1*.6+n2*.5)*.30; }
  if(uSoul>.01&&wet>.5) col=soulWall(col,p,v,N,V);
  a*=smoothstep(.012,.20,k)*smoothstep(1.2,4.2,D)*smoothstep(0.,.07,v)*smoothstep(1.,.80,v); if(a<.004) discard; col=fogged(col,rp,30.); gl_FragColor=vec4(col*a,a); }`;
export class Split {
  constructor(V, mat, put, pre) {
    const g = this.g = new THREE.BufferGeometry(), at = (k) => new THREE.BufferAttribute(new Float32Array(W * N * M * k), k).setUsage(THREE.DynamicDrawUsage), I = [];
    for (let w = 0; w < W; w++) for (let i = 0; i < N - 1; i++) for (let j = 0; j < M - 1; j++) { const a = (w * N + i) * M + j; I.push(a, a + 1, a + M, a + 1, a + M + 1, a + M); }
    this.P = at(3); this.A = at(4); this.B = at(4); g.setAttribute('position', this.P); g.setAttribute('iA', this.A); g.setAttribute('iN', this.B); g.setIndex(I);
    this.V = V; this.soil = { value: new THREE.Vector4(0.2, 0.12, 0.07, 0) }; this.m = put(new THREE.Mesh(g, mat(VS, FS, { ...pre, side: THREE.DoubleSide }, { uSoil: this.soil })), 11); this.m.visible = false; this.clear();
  }
  clear() { this.H = []; this.k = [0, 0]; this.o = [3, 3]; this.u = 0; this.last = null; this.l = [null, null]; this.up = 0; }
  update(st, dt) {
    const V = this.V, p = st.p, k = this.k, o = this.o, H = this.H, vx = p.vx || 0, vs = p.vs || 0, v = Math.hypot(vx, vs) || 1, dx = vx / v, ds = vs / v, nx = ds, ns = -dx, hide = st.hide || p.dead; // n points to your right
    if (this.last && (Math.abs(this.last[0] - p.x) > 60 || Math.abs(this.last[1] - p.s) > 60)) this.clear();
    const sp = Math.min(1.25, Math.max(0, (v - 30) / 62)), wet = V.U.uWet.value.x > 0.5 ? 1 : 0, reed = V.U.uReed.value.x > 0.3 && !wet; this.wet = wet;
    if (dt > 0) {
      const d = this.last ? Math.hypot(p.x - this.last[0], p.s - this.last[1]) : 0; this.u += d; this.last = [p.x, p.s];
      // only a wing that is really in the ground opens it (V.wtK from wingtouch.js), not one that is merely near it
      for (let i = 0; i < 2; i++) { const sg = i ? -1 : 1, T = V.trails[i].h[0], gone = i ? V.gone >= 2 : V.gone >= 1; let c = 0, w = 1.7; if (T && !gone) { w = Math.max(1.5, Math.abs((T[0] - p.x) * nx + (T[2] - p.s) * ns)); c = V.wtK ? Math.min(1, V.wtK[i] * 1.6) : 1 - sm(0.7, 3.0, T[1] - height(T[0], T[2])); } if (p.grounded) { c = Math.max(c, gone ? 0.6 : 0.95); w = Math.max(w, 2.7); } const to = hide || V.deep?.under ? 0 : /* under water the floor comes up as silt (deep.js) */ c * Math.min(1.15, sp * 1.25) * (1 + 0.45 * Math.max(0, -sg * (st.steer || 0)) * (p.grounded ? 1 : 0.4)); k[i] += (to - k[i]) * (1 - Math.exp(-dt * (to > k[i] ? 15 : 9))); o[i] += (w - o[i]) * (1 - Math.exp(-dt * 12)); }
      for (const h of H) h.t += dt; while (H.length && H[H.length - 1].t > 1.5) H.pop();
      if (!H.length || Math.hypot(p.x - H[0].x, p.s - H[0].s) > 0.9) { H.unshift({ x: p.x, s: p.s, nx, ns, u: this.u, t: 0, k: [...k], o: [...o] }); if (H.length > 110) H.pop(); }
      const K = Math.max(k[0], k[1]); this.quiet = K < 0.12 ? (this.quiet || 0) + dt : this.quiet; if (K > 0.45 && this.quiet > 0.35) { this.quiet = 0; this.opened = K; }
      this.throw(p, dt, nx, ns, dx, ds, v, sp, wet, reed);
    }
    // the wall only stands when you are going fast enough to throw one. Slow, or through grass, it is only grains and turned earth
    const vis = reed || this.bare ? 0 : sm(0.28, 0.72, sp); let any = 0; for (const h of H) any = Math.max(any, h.k[0], h.k[1]); any = Math.max(any, k[0], k[1]); this.m.visible = any > 0.03 && vis > 0.02 && !st.hide; if (!this.m.visible) return;
    if (reed) { const a = V.U.uSandA.value; this.soil.value.set(0.13 + a.x * 0.25, 0.075 + a.y * 0.16, 0.04 + a.z * 0.22, 0.85); } else this.soil.value.w = 0;
    const O = V.O, P = this.P.array, A = this.A.array, B = this.B.array, u0 = Math.floor(this.u / 100) * 100, big = 1.0 + 4.0 * Math.min(1.1, sp);
    for (let i = 0; i < N; i++) {
      let x, s, qx = nx, qs = ns, u, t = 0, ks = k, os = o, op = 1, rise = 1;
      if (i < NA) { const L = AH * Math.pow((NA - i) / NA, 1.25), r = 1 - L / AH; x = p.x + dx * L; s = p.s + ds * L; u = this.u + L; op = 0.06 + 0.94 * sm(0, 1, r); rise = Math.pow(r, 1.5); }
      else if (i === NA || !H.length) { x = p.x; s = p.s; u = this.u; }
      else { const h = H[Math.min(H.length - 1, Math.round(Math.pow((i - NA) / NB, 1.2) * (H.length - 1)))]; x = h.x; s = h.s; qx = h.nx; qs = h.ns; u = h.u; t = h.t; const m = H.indexOf(h), e = H[Math.max(0, m - 2)], f = H[Math.min(H.length - 1, m + 2)]; ks = [(e.k[0] + h.k[0] * 2 + f.k[0]) / 4, (e.k[1] + h.k[1] * 2 + f.k[1]) / 4]; os = [(e.o[0] + h.o[0] * 2 + f.o[0]) / 4, (e.o[1] + h.o[1] * 2 + f.o[1]) / 4]; }
      const fall = 1 - sm(0.42, 1.30, t), grow = 1 + 0.45 * (1 - Math.exp(-t * 7));
      for (let w = 0; w < W; w++) {
        const R = w & 1, inn = w > 1, sg = R ? -1 : 1, a = ks[R], b = ks[1 - R], K = (inn ? a * (1 - Math.min(1, b * 1.7)) * 0.62 : a) * rise, lm = 0.82 + 0.18 * Math.sin(u * 0.31 + w * 2.1) + 0.12 * Math.sin(u * 0.83 + w), hh = Math.max(0.02, K * big * grow * fall * lm), dir = inn ? -1 : 1, base = Math.max(inn ? 0.1 : 0, os[R] * op + dir * (0.35 + (t > 0 ? 5.5 * (1 - Math.exp(-t * 2.4)) : 0) * (inn ? 0.35 : 1)));
        const bx = x + qx * sg * base, bs = s + qs * sg * base, gy = height(bx, bs) - 0.30;
        for (let j = 0; j < M; j++) {
          const q = j / (M - 1), out = dir * hh * (0.10 * q + 0.52 * q * q), y = (hh + 0.30) * q * (1.10 - 0.10 * q), dO = dir * hh * (0.10 + 1.04 * q), dY = (hh + 0.30) * (1.10 - 0.20 * q), l = Math.hypot(dO, dY) || 1, c = (w * N + i) * M + j, c3 = c * 3, c4 = c * 4;
          P[c3] = bx + qx * sg * out; P[c3 + 1] = gy + y; P[c3 + 2] = -(bs + qs * sg * out - O); A[c4] = u - u0; A[c4 + 1] = q; A[c4 + 2] = Math.min(1, K * 1.6) * fall * vis; A[c4 + 3] = y; B[c4] = -qx * sg * dY / l; B[c4 + 1] = dO / l * dir + 0.25; B[c4 + 2] = qs * sg * dY / l; B[c4 + 3] = t;
        }
      }
    }
    this.P.needsUpdate = this.A.needsUpdate = this.B.needsUpdate = true;
  }
  // what tears off the top edge, and the groove that is left
  throw(p, dt, nx, ns, dx, ds, v, sp, wet, reed) {
    const V = this.V, S = V.sand, k = this.k, big = 1.0 + 4.0 * Math.min(1.1, sp), gc = V.sandCol(wet ? 1.9 : 1.15), pc = V.sandCol(wet ? 1.25 : 0.95); if (reed) for (const c of [gc, pc]) { const l = c.x * 0.4 + c.y * 0.45 + c.z * 0.15; c.set(l * 1.10, l * 0.72, l * 0.46); }
    for (let i = 0; i < 2; i++) {
      const K = k[i], sg = i ? -1 : 1; if (K < 0.06) { this.l[i] = null; continue; } const w = this.o[i] + 0.4, H = K * big;
      S.fan(dt * 1900 * K, () => { const L = -1 + 9 * Math.random() ** 1.4 - 0, q = 0.35 + 0.75 * Math.random(), e = w + H * (0.1 * q + 0.52 * q * q), x = p.x - dx * L + nx * sg * e, s = p.s - ds * L + ns * sg * e, a = 3 + 12 * Math.random() * (0.5 + K * 0.5), f = v * (0.45 + 0.35 * Math.random()); S.add(x, height(x, s) + H * q, s, nx * sg * a + dx * f, 2 + (3 + 9 * Math.random()) * K, ns * sg * a + ds * f, gc, 0.045 + 0.055 * Math.random(), 0.9 + 0.9 * Math.random(), wet); });
      let n = Math.floor(dt * 34 * K * S.rate() + Math.random()); while (n-- > 0) { const r = Math.random(), e = w + H * 0.5 * r, L = 1 + r * 6, x = p.x - dx * L + nx * sg * e, s = p.s - ds * L + ns * sg * e; V.part(x, height(x, s) + H * (0.5 + 0.5 * r), s, nx * sg * (4 + 6 * r) + dx * v * 0.4, 1.5 + 3 * r, ns * sg * (4 + 6 * r) + ds * v * 0.4, pc, wet ? 0.13 : 0.16, 1.4 + 2.2 * r, 0.7 + 0.7 * r, 4, 2.4); }
      const x = p.x + nx * sg * this.o[i], s = p.s + ns * sg * this.o[i], l = this.l[i]; if (l && Math.hypot(l[0] - x, l[1] - s) < 14) V.stamp(l[0], l[1], x, s, 1.5 + 0.7 * K, Math.min(1, 0.55 + 0.45 * K), 0, 0); this.l[i] = [x, s];
    }
  }
}
