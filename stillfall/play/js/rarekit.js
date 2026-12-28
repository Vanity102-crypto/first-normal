// What the rare ones (rare.js) share to be drawn with: soft pieces of dust and mist, soft lights, and long ribbons. All of it made once, off to the side, before it is needed.
import * as THREE from './three.module.js';
import { HEAD } from './shaders.js';
const V3 = THREE.Vector3;
export const PRE = { transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor };
export const ADD = { ...PRE, blendDst: THREE.OneFactor };
const glowVS = `attribute vec4 iG,iH; varying vec2 vU; varying vec4 vC; void main(){ vU=position.xy; vC=iH; vec4 v=viewMatrix*vec4(iG.xyz,1.); vC.w*=smoothstep(iG.w*.4,iG.w*1.8,-v.z); v.xy+=position.xy*iG.w; v.z+=min(iG.w*.3,-v.z*.3); gl_Position=projectionMatrix*v; }`;
const glowFS = `varying vec2 vU; varying vec4 vC; void main(){ float r=length(vU); if(r>1.) discard; float a=pow(1.-r,2.8)*.5+pow(max(1.-r*3.2,0.),2.)*.8; gl_FragColor=vec4(vC.xyz*a*vC.w,0.); }`;
export const puffVS = `attribute vec4 iP,iC; attribute float iR; varying vec2 vU; varying vec4 vC; varying vec3 vP; varying float vR; void main(){ vU=position.xy; vC=iC; vR=iR; vP=iP.xyz; vec4 v=viewMatrix*vec4(iP.xyz,1.); float a=iR*6.28,c=cos(a),s=sin(a); v.xy+=mat2(c,s,-s,c)*position.xy*iP.w; vP=(vec4(v.xyz-viewMatrix[3].xyz,0.)*viewMatrix).xyz; gl_Position=projectionMatrix*v; }`;
// each piece is thick in the middle and torn at the edges, lit from the side the sun is on, and thins out where it meets the ground
export const puffFS = `${HEAD}varying vec2 vU; varying vec4 vC; varying vec3 vP; varying float vR; void main(){ float r=length(vU); if(r>1.) discard; float n=ts(vU*.21+vR*7.).r*.55+ts(vU*.57+vR*3.+uTime*.008).g*.45, n2=ts(vU*1.4+vR*11.).b; float th=smoothstep(1.,.05,r+(n-.5)*1.15+(n2-.5)*.22), a=th*vC.w; vec3 rp=vP-cameraPosition; float D=length(rp); a*=smoothstep(8.,90.,D)*smoothstep(-3.,14.,vP.y-land(vec2(vP.x,-vP.z)).x); if(a<.003) discard;
  vec3 V=-rp/D; float bk=max(dot(-V,uSun),0.); vec3 c=vC.xyz*(uSunC*(.20+.35*(1.-th)+1.1*pow(bk,5.)*(1.-.6*th))*cloudS0(vP)+uAmb*(1.0+.5*vU.y*th))*(.62+.75*n); gl_FragColor=vec4(fogged(c,rp,vP.y+30.)*a,a); }`;
const ribVS = `attribute vec4 aT; varying vec4 vT; void main(){ vT=aT; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }`;
const ribFS = `${HEAD}varying vec4 vT; uniform vec3 uCol; void main(){ float e=1.-abs(vT.y), n=ts(vec2(vT.w*.7,vT.y*.12+.3)).r; float a=vT.x*vT.x*vT.z*(.45+1.1*n); gl_FragColor=vec4(uCol*a*(e*e*.7+smoothstep(.8,1.,e)*.9),0.); }`;
const NL = 120, NU = 230;
export class RareKit {
  constructor(V, put) {
    this.V = V; const at = (g, k, n, s) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(n * s), s).setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); return a; };
    const quad = () => { const q = new THREE.PlaneGeometry(2, 2), g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', q.attributes.position); g.setIndex(q.index); g.instanceCount = 0; return g; };
    { const g = quad(); this.gl = { g, P: at(g, 'iG', NL, 4), C: at(g, 'iH', NL, 4), k: 0, m: put(new THREE.Mesh(g, V.mat(glowVS, glowFS, ADD)), 13) }; }
    { const g = quad(); this.pu = { g, P: at(g, 'iP', NU, 4), C: at(g, 'iC', NU, 4), R: at(g, 'iR', NU, 1), L: [], m: put(new THREE.Mesh(g, V.mat(puffVS, puffFS, PRE)), 12) }; }
    this.ribs = []; this.put = put; }
  start() { this.gl.k = 0; }
  glow(x, y, s, r, c, k) { const G = this.gl; if (G.k >= NL || k < 0.004) return; G.P.setXYZW(G.k, x, y, -(s - this.V.O), r); G.C.setXYZW(G.k++, c[0], c[1], c[2], k); }
  puff(x, y, s, vx, vy, vs, r, grow, life, c, a, grav = 0) { const L = this.pu.L; if (L.length >= NU) L.shift(); L.push({ x, y, s, vx, vy, vs, r, grow, life, t: 0, c, a, grav, R: Math.random() }); }
  // a long flat streak through the places something has been. n: how many places it remembers
  ribbon(n, own = ribFS) { const g = new THREE.BufferGeometry(), P = new THREE.BufferAttribute(new Float32Array(n * 6), 3).setUsage(THREE.DynamicDrawUsage), T = new THREE.BufferAttribute(new Float32Array(n * 8), 4).setUsage(THREE.DynamicDrawUsage), I = []; for (let i = 0; i < n - 1; i++) I.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); g.setAttribute('position', P); g.setAttribute('aT', T); g.setIndex(I); const u = { uCol: { value: new V3() } }, r = { n, P, T, h: [], u, d: 0, m: this.put(new THREE.Mesh(g, this.V.mat(ribVS, own, ADD, u)), 12) }; this.ribs.push(r); return r; }
  trail(r, x, y, s, w, k, col, step = 6) { const h = r.h; if (!h.length || Math.hypot(h[0][0] - x, h[0][1] - y, h[0][2] - s) > step) { if (h.length) r.d += Math.hypot(h[0][0] - x, h[0][1] - y, h[0][2] - s) * 0.002; h.unshift([x, y, s, w, k, r.d]); if (h.length > r.n) h.pop(); } else { h[0][0] = x; h[0][1] = y; h[0][2] = s; } r.u.uCol.value.copy(col); }
  end(dt) {
    const O = this.V.O, P = this.pu, c = this.V.cam.position, G = this.gl; G.g.instanceCount = G.k; G.P.needsUpdate = G.C.needsUpdate = true; G.m.visible = G.k > 0;
    for (const q of P.L) { q.t += dt; const d = Math.exp(-dt * 0.8); q.vx *= d; q.vy = q.vy * d - q.grav * dt; q.vs *= d; q.x += q.vx * dt; q.y += q.vy * dt; q.s += q.vs * dt; q.r += q.grow * dt; q.grow *= Math.exp(-dt * 0.5); } P.L = P.L.filter((q) => q.t < q.life); let n = 0; const L = P.L.slice().sort((a, b) => b.s - a.s); // far ones first
    for (const q of L) { const u = q.t / q.life; P.P.setXYZW(n, q.x, q.y, -(q.s - O), q.r); P.C.setXYZW(n, q.c[0], q.c[1], q.c[2], q.a * Math.min(1, u * 9) * (1 - u) * (1 - u * 0.3)); P.R.setX(n, q.R); n++; } P.g.instanceCount = n; P.m.visible = n > 0; P.P.needsUpdate = P.C.needsUpdate = P.R.needsUpdate = true;
    for (const r of this.ribs) { const h = r.h; r.m.visible = h.length > 2 && r.u.uCol.value.lengthSq() > 1e-6; if (!r.m.visible) continue; const A = r.P.array, T = r.T.array; for (let k = 0; k < r.n; k++) { const i = Math.min(k, h.length - 1), q = h[i], a = h[Math.min(i + 1, h.length - 1)], b = h[Math.max(i - 1, 0)], z = -(q[2] - O), ax = b[0] - a[0], ay = b[1] - a[1], az = a[2] - b[2], bx = q[0] - c.x, by = q[1] - c.y, bz = z - c.z; let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx; const u = 1 - i / (r.n - 1), l = q[3] * (0.5 + 1.8 * (1 - u)) / (Math.hypot(nx, ny, nz) || 1); nx *= l; ny *= l; nz *= l; const j = k * 6, m = k * 8; A[j] = q[0] + nx; A[j + 1] = q[1] + ny; A[j + 2] = z + nz; A[j + 3] = q[0] - nx; A[j + 4] = q[1] - ny; A[j + 5] = z - nz; T[m] = T[m + 4] = u; T[m + 1] = 1; T[m + 5] = -1; T[m + 2] = T[m + 6] = q[4]; T[m + 3] = T[m + 7] = q[5]; } r.P.needsUpdate = r.T.needsUpdate = true; } }
  clear() { this.pu.L.length = 0; this.gl.k = 0; for (const r of this.ribs) { r.h.length = 0; r.m.visible = false; } this.gl.m.visible = this.pu.m.visible = false; }
}
