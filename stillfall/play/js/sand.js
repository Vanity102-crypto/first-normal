// real grains. Each one flies, hits the ground, loses most of its speed, then runs downhill until the slope lets it rest
import * as THREE from './three.module.js';
import { height, water } from './terrain.js';
const VS = `attribute vec4 iP; attribute vec3 iV; attribute vec4 iC; uniform float uPx; uniform vec3 uCv; varying vec4 vC; varying vec2 vQ; varying float vL;
uniform float uTime; uniform vec3 uSunC; void main(){ vec4 v=viewMatrix*vec4(iP.xyz,1.); vec3 w=mat3(viewMatrix)*(iV-uCv)*.011; float d=max(-v.z,.4), px=iP.w*uPx/d, m=clamp(px,1.05,uPx*.0042); vec2 a=w.xy-v.xy*(w.z/min(v.z,-.4)); a*=uPx/d; float l=length(a), k=min(l,m*6.); vec2 t=l>.01?a/l:vec2(1.,0.);
  vec2 q=position.xy*vec2(m+k*.5,m); vec2 o=t*q.x+vec2(-t.y,t.x)*q.y; vQ=position.xy; vL=1.+k*.5/m; float f=min(1.,px/m); float h1=fract(float(gl_InstanceID)*.6180339), h2=fract(float(gl_InstanceID)*.7548776); float tw=pow(max(sin(uTime*(5.+9.*h1)+h2*6.283),0.),7.); vC=vec4(iC.rgb*(.95+1.15*h1*h1)+(iC.rgb*.55+.05)*uSunC*tw*(.18+.5*h2),iC.a*f*mix(1.,.62,min(1.,k/(m*6.)))*smoothstep(.6,3.,d)); v.xy+=o*d/uPx; gl_Position=iP.w<=0.?vec4(2.,2.,2.,1.):projectionMatrix*v; }`;
const FS = `varying vec4 vC; varying vec2 vQ; varying float vL; void main(){ float e=1.-abs(vQ.x), r=vQ.y*vQ.y; float a=vC.a*(1.-r*r)*smoothstep(0.,.75,e); gl_FragColor=vec4(vC.rgb*(1.15-.45*r)*a,a); }`;
export class Sand {
  constructor(V, put, pre) {
    const n = this.n = 9000, g = new THREE.InstancedBufferGeometry(), at = (k) => new THREE.InstancedBufferAttribute(new Float32Array(n * k), k).setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0], 3)); g.setIndex([0, 1, 2, 1, 3, 2]); this.P = at(4); this.W = at(3); this.C = at(4); g.setAttribute('iP', this.P); g.setAttribute('iV', this.W); g.setAttribute('iC', this.C); g.instanceCount = 0;
    this.V = V; this.g = g; this.u = { uPx: V.U.uPx, uTime: V.U.uTime, uSunC: V.U.uSunC, uCv: { value: new THREE.Vector3() } }; this.m = put(new THREE.Mesh(g, new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, uniforms: this.u, side: THREE.DoubleSide, ...pre })), 12);
    // x y s, speed, where the ground is under it and which way it leans, life, size, what it is made of
    const f = () => new Float32Array(n); Object.assign(this, { x: f(), y: f(), s: f(), vx: f(), vy: f(), vs: f(), h: f(), hx: f(), hs: f(), px: f(), ps: f(), t: f(), T: f(), z: f(), r: f(), b: f(), c: new Float32Array(n * 3), on: new Uint8Array(n) }); this.k = 0; this.f = 0; this.O = V.O; this.live = 0; this.nt = { a: new Int32Array(16384), b: new Int32Array(16384), f: new Int32Array(16384), h: new Float32Array(16384) };
  }
  // c: colour, wet: it breaks up when it lands
  add(x, y, s, vx, vy, vs, c, size, life, wet = 0) {
    const i = this.k; this.k = (i + 1) % this.n; const j = (0.5 + Math.random() * 0.55) * (!wet && Math.random() < 0.05 ? 2.4 : 1), m = (c.x * 0.4 + c.y * 0.45 + c.z * 0.15) * 1.05; this.x[i] = x; this.y[i] = y; this.s[i] = s - this.V.O; this.vx[i] = vx; this.vy[i] = vy; this.vs[i] = vs; this.t[i] = this.T[i] = life; this.z[i] = size * (0.85 + Math.random() * 1.0); this.r[i] = Math.random(); this.b[i] = wet;
    this.c[i * 3] = (c.x * 0.62 + m * 0.40) * j; this.c[i * 3 + 1] = (c.y * 0.62 + m * 0.38) * j; this.c[i * 3 + 2] = (c.z * 0.62 + m * 0.33) * j; this.on[i] = 1; this.look(i);
  }
  // the height of the land at the corners of a net a metre wide, kept for a third of a second: thousands of grains lie over the same few metres, and each asked for three heights of its own
  net(a, b) { const N = this.nt, k = ((a * 73856093) ^ (b * 19349663)) & 16383; if (N.a[k] === a && N.b[k] === b && N.f[k] > this.f) return N.h[k]; N.a[k] = a; N.b[k] = b; N.f[k] = this.f + 24; return N.h[k] = height(a, b); }
  look(i, far) {
    const x = this.x[i], s = this.s[i] + this.V.O; if (water(s) > 0) return this.look3(i, far); // the sea never holds still for that
    const a = Math.floor(x), b = Math.floor(s), u = x - a, v = s - b, h0 = this.net(a, b), h1 = this.net(a + 1, b), h2 = this.net(a, b + 1), h3 = this.net(a + 1, b + 1), p = h0 + (h1 - h0) * u, q = h2 + (h3 - h2) * u; this.h[i] = p + (q - p) * v; this.hx[i] = (h1 - h0) * (1 - v) + (h3 - h2) * v; this.hs[i] = q - p; this.px[i] = x; this.ps[i] = this.s[i];
  }
  look3(i, far) { const O = this.V.O, x = this.x[i], s = this.s[i] + O, h = height(x, s); this.h[i] = h; if (!far) { this.hx[i] = (height(x + 0.8, s) - h) / 0.8; this.hs[i] = (height(x, s + 0.8) - h) / 0.8; } this.px[i] = x; this.ps[i] = this.s[i]; } // far: well up in the air, the old slope will do
  rate() { return [0.35, 0.7, 1][this.V.q]; }
  // how much of a big continuous spray to throw now, so the pool never fills and starts eating grains that are still in the air
  room(n) { return Math.min(n, Math.max(0, this.n * 0.8 - this.live) * 0.3); }
  // a fan of it, thrown the way a plough throws it
  fan(N, f) { let n = N * this.rate(); n = Math.floor(n + Math.random()); while (n-- > 0) f(); }
  update(dt, wx, ws, cv) {
    const V = this.V; if (V.O !== this.O) { const d = V.O - this.O; this.O = V.O; for (let i = 0; i < this.n; i++) { this.s[i] -= d; this.ps[i] -= d; } } this.u.uCv.value.copy(cv); if (!(dt > 0)) return; dt = Math.min(dt, 0.05);
    const P = this.P.array, W = this.W.array, C = this.C.array, G = 30, fr = this.f++; let m = 0;
    for (let i = 0; i < this.n; i++) {
      if (!this.on[i]) continue; this.t[i] -= dt; if (this.t[i] <= 0) { this.on[i] = 0; continue; }
      let gy = this.h[i] + (this.x[i] - this.px[i]) * this.hx[i] + (this.s[i] - this.ps[i]) * this.hs[i];
      // the ground under it is looked up again every few frames, once it has moved far enough for the slope it last saw to be wrong. High up, only now and then
      if (this.on[i] < 3 && ((i + fr) & 3) === 0) { const d = Math.abs(this.x[i] - this.px[i]) + Math.abs(this.s[i] - this.ps[i]); if (d > 16 || (this.on[i] === 2 || this.y[i] - gy < 6 + Math.abs(this.vy[i]) * 0.3) && d > 1.2) { this.look(i, this.on[i] === 1 && this.y[i] - gy > 3 + Math.abs(this.vy[i]) * 0.12); gy = this.h[i]; } }
      const hx = this.hx[i], hs = this.hs[i];
      if (this.on[i] === 1) { // in the air. Small ones feel the wind more
        const d = Math.exp(-dt * (0.5 + this.r[i] * 0.9)); this.vy[i] -= G * dt; this.vx[i] = wx + (this.vx[i] - wx) * d; this.vs[i] = ws + (this.vs[i] - ws) * d; this.vy[i] *= Math.exp(-dt * 0.35); this.x[i] += this.vx[i] * dt; this.y[i] += this.vy[i] * dt; this.s[i] += this.vs[i] * dt;
        if (this.y[i] < gy && this.vy[i] < hx * this.vx[i] + hs * this.vs[i]) { this.y[i] = gy + 0.03; if (this.b[i]) { this.t[i] = Math.min(this.t[i], 0.06); this.vx[i] *= 0.3; this.vs[i] *= 0.3; this.vy[i] = 2; continue; }
          const l = 1 / Math.sqrt(1 + hx * hx + hs * hs), nx = -hx * l, ny = l, ns = -hs * l, vn = this.vx[i] * nx + this.vy[i] * ny + this.vs[i] * ns, e = 0.14 + this.r[i] * 0.16, k = 0.62; this.vx[i] = (this.vx[i] - vn * nx) * k - vn * nx * e; this.vy[i] = (this.vy[i] - vn * ny) * k - vn * ny * e; this.vs[i] = (this.vs[i] - vn * ns) * k - vn * ns * e; if (-vn * e < 2.2) this.on[i] = 2; }
      } else if (this.on[i] === 2) { // running over the surface: the slope pulls, the sand under it holds
        const l2 = 1 + hx * hx + hs * hs, ax = -G * hx / l2, as = -G * hs / l2, v = Math.hypot(this.vx[i], this.vs[i]), mu = (0.24 + this.r[i] * 0.22) * G / Math.sqrt(l2); this.vx[i] += ax * dt; this.vs[i] += as * dt; const q = Math.hypot(this.vx[i], this.vs[i]), w = Math.max(0, q - mu * dt) / (q || 1); this.vx[i] *= w; this.vs[i] *= w; this.x[i] += this.vx[i] * dt; this.s[i] += this.vs[i] * dt; this.vy[i] = hx * this.vx[i] + hs * this.vs[i]; this.y[i] = this.h[i] + (this.x[i] - this.px[i]) * hx + (this.s[i] - this.ps[i]) * hs + 0.03; if (v < 0.25 && w === 0) { this.on[i] = 3; this.t[i] = Math.min(this.t[i], 0.5); }
      }
      const a = m * 4, b = m * 3, c = i * 3, u = Math.min(1, this.t[i] * 3.2); P[a] = this.x[i]; P[a + 1] = this.y[i]; P[a + 2] = -this.s[i]; P[a + 3] = this.z[i]; W[b] = this.vx[i]; W[b + 1] = this.vy[i]; W[b + 2] = -this.vs[i]; C[a] = this.c[c]; C[a + 1] = this.c[c + 1]; C[a + 2] = this.c[c + 2]; C[a + 3] = u * (this.b[i] ? 0.6 : 0.95); m++;
    }
    this.live = this.g.instanceCount = m; this.m.visible = m > 0; for (const [q, k] of [[this.P, 4], [this.W, 3], [this.C, 4]]) { q.clearUpdateRanges(); q.addUpdateRange(0, m * k); q.needsUpdate = true; }
  }
  clear() { this.on.fill(0); }
}
