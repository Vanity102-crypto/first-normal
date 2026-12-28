// What grows and lives in open water you can see into or go under (not Fathom, which has its own, see abyss.js).
// Sea grass that leans away as you go through it, and three beings of the water (seafolk.js): cups with a flame in them, whose fronds fold in over it as you pass,
// coils, lengths of silk with a moon for a head that swim slow rings in the middle of the water and rise out of your way, and mantles, masked cloaks that go
// round their own patch of floor, lift their face to you and stir up a little sand when you come close.
// Nothing here follows you. Every one is placed by where it is, the same each time, and drawn in one go per kind.
import * as THREE from './three.module.js';
import { HEAD, UNDER, SURGE } from './shaders.js';
import { amp, floorAt as height } from './terrain.js'; // the floor as it is drawn
const foot = (x, s, r) => { let g = height(x, s); for (let i = 0; i < 6; i++) g = Math.min(g, height(x + Math.cos(i * 1.047) * r, s + Math.sin(i * 1.047) * r)); return g; }; // the lowest ground under something this wide, so its low side is in the sand on a slope too
import { soften } from './aqua.js';
import { mantle, mantleVS, mantleBody, coil, coilVS, coilBody, cup, cupVS, cupBody } from './seafolk.js';
const V3 = THREE.Vector3, TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const hash = (a, b) => { let n = (Math.imul(a | 0, 2654435761) ^ Math.imul(b | 0, 1597334677)) >>> 0; return () => { n = (n + 0x6D2B79F5) | 0; let t = Math.imul(n ^ (n >>> 15), 1 | n); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const col = (h) => { const c = new THREE.Color(h); return new V3(c.r, c.g, c.b); };
// [body, tip] for each kind, a few of each
const PAL = { grass: [['#2f6a3a', '#a8c86a'], ['#3a6a52', '#9ad8b0'], ['#5a6a2a', '#d8c870']], cup: [['#a83a5e', '#ffb0c8'], ['#b0602a', '#ffd27a'], ['#4a3a9a', '#9fd8ff'], ['#1f7a70', '#a8ffe0']],
  coil: [['#2a4fb8', '#9fe8ff'], ['#a83a68', '#ffd08a'], ['#4a3a9a', '#a8ffd8']], mantle: [['#2c2c50', '#8affe8'], ['#4a2430', '#ffb070'], ['#1f4444', '#c8a8ff']] };
// how near the droplet is, 0 far to 1 on top of it, and which way is away from it. uDeepS is the droplet (deep.js)
const NEAR = `float near(vec3 P,float r){ return smoothstep(r,r*.3,length(P-uDeepS.xyz)); }`;
// iP: where (x, floor, z, turn), iS: size, colour, phase, how deep the water is over it
const grassVS = `${HEAD}${UNDER}${SURGE}${NEAR}attribute vec4 iP,iS; attribute float aH; varying vec3 vP,vN; varying float vH; varying vec2 vC;
void main(){ float c=cos(iP.w), s=sin(iP.w); vec3 p=position*vec3(1.,iS.x,1.), n=normal; p.xz=mat2(c,-s,s,c)*p.xz; n.xz=mat2(c,-s,s,c)*n.xz; vec3 B=iP.xyz+p*vec3(iS.x,1.,iS.x);
  float h=aH*aH, t=uTime; vec3 su=surge(B,iS.w); B.xz+=(su.xz*1.15+vec2(sin(t*2.1+B.x*.3+iS.z),cos(t*1.7+B.z*.3))*.10)*h*iS.x; B.y-=dot(su,su)*.22*h*iS.x; /* the whole meadow lies over with each wave that goes by above it, and gets up again */
  vec2 d=B.xz-uDeepS.xz; float k=near(vec3(B.x,uDeepS.y,B.z),9.)*smoothstep(12.,2.,abs(uDeepS.y-B.y)); B.xz+=normalize(d+.001)*k*h*iS.x*2.4; B.y-=k*h*iS.x*.8; // it parts round you
  vP=B; vN=n; vH=aH; vC=iS.yw; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`;
const FS = (body, more = '') => `${HEAD}${UNDER}uniform vec3 uA[4],uB[4]; varying vec3 vP,vN; varying float vH; varying vec2 vC; ${more}
void main(){ vec3 rp=vP-cameraPosition; vec3 N=normalize(vN); if(!gl_FrontFacing) N=-N; vec3 V=-normalize(rp); int i=int(floor(vC.x+.02)); vec3 a=uA[i], b=uB[i]; vec3 al, gl=vec3(0.); ${body}
  float nl=max(dot(N,uSun),0.)*.7+.3, fr=pow(1.-abs(dot(N,V)),2.5); vec3 c=al*(uSunC*nl*.6+uAmb*1.15+.15*uDeep.x)+b*fr*.18; c=underL(c,vP,N,al); c+=gl*(.35+uDeep.y*1.8); gl_FragColor=vec4(fogged(c,rp,vP.y+30.),0.); }`;
const grassFS = FS(`al=mix(a*.45,b,smoothstep(0.,1.,vH)); al*=.85+.3*tx(vP.xz*.7).r;`);
const cupFS = FS(cupBody, 'varying vec4 vU; varying vec3 vL;'), coilFS = FS(coilBody, 'varying vec2 vU; varying vec3 vL;'), mantleFS = FS(mantleBody, 'varying vec3 vU,vL;');

function join(list) { const P = [], N = [], X = {}; let first = true; for (const [g, ex] of list) { const q = soften(g); const p = q.attributes.position.array, n = q.attributes.normal.array; for (let i = 0; i < p.length; i += 3) { P.push(p[i], p[i + 1], p[i + 2]); N.push(n[i], n[i + 1], n[i + 2]); const e = ex(p[i], p[i + 1], p[i + 2]); for (const k in e) (X[k] || (X[k] = [])).push(...[].concat(e[k])); } first = false; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); for (const k in X) g.setAttribute(k, new THREE.Float32BufferAttribute(X[k], X[k].length / (P.length / 3))); return g; }
function shapes() {
  const R = hash(11, 5);
  // a clump of blades, each a little curved and leaning out
  const blades = []; for (let i = 0; i < 11; i++) { const a = R() * TAU, d = R() * 0.6, h = 1.2 + R() * 1.8, g = new THREE.PlaneGeometry(0.13, h, 1, 6).translate(0, h / 2, 0); const p = g.attributes.position; for (let j = 0; j < p.count; j++) { const y = p.getY(j) / h; p.setX(j, p.getX(j) * (1 - 0.85 * y)); p.setZ(j, y * y * 0.4); } g.rotateY(a).translate(Math.cos(a) * d, 0, Math.sin(a) * d); blades.push([g, (x, y) => ({ aH: clamp(y / 3, 0, 1) })]); }
  const grass = join(blades);
  return { grass, cup: cup(), coil: coil(), mantle: mantle() };
}
const inst = (geo, n) => { const g = new THREE.InstancedBufferGeometry(); for (const k in geo.attributes) g.setAttribute(k, geo.attributes[k]); if (geo.index) g.setIndex(geo.index); const A = { iP: new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4), iS: new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4) }; g.setAttribute('iP', A.iP); g.setAttribute('iS', A.iS); g.instanceCount = 0; return [g, A]; };
// how many of each, at each picture quality
const CAP = { grass: [160, 280, 420], cup: [50, 90, 130], coil: [8, 14, 20], mantle: [6, 10, 14] };

export class Reef {
  constructor(D, V, put) {
    this.D = D; this.V = V; const G = shapes(), v = (value) => ({ value }), mat = V.mat; this.cell = null; this.wasO = null; this.near = {};
    const VS = { grass: grassVS, cup: cupVS, coil: coilVS, mantle: mantleVS }, FSs = { grass: grassFS, cup: cupFS, coil: coilFS, mantle: mantleFS };
    this.k = {}; for (const k in VS) { const [g, A] = inst(G[k], CAP[k][2]), P = PAL[k], u = { uA: v([0, 1, 2, 3].map((i) => col(P[i % P.length][0]))), uB: v([0, 1, 2, 3].map((i) => col(P[i % P.length][1]))) }; const m = put(new THREE.Mesh(g, mat(VS[k], FSs[k], { side: THREE.DoubleSide }, u)), 1); m.visible = false; this.k[k] = { g, A, m, n: P.length }; }
  }
  off() { for (const k in this.k) this.k[k].m.visible = false; this.cell = null; }
  // patches round the camera, the same each time you pass. Only in water you can see into or go under, and never in a world of its own
  draw(st, dt) {
    const D = this.D, c = st.cam, O = this.V.O, q = this.V.q; if (!D.parts || D.w?.own) { this.off(); return; }
    if (O !== this.wasO) { this.wasO = O; this.cell = null; } const S = 34, cx = Math.floor(c.x / S), cs = Math.floor(c.s / S), key = cx + ',' + cs + ',' + q; if (this.cell === key) { this.react(st, dt); return; } this.cell = key;
    const r = [5, 6, 8][q], n = { grass: 0, cup: 0, coil: 0, mantle: 0 }, put = (k, x, y, s, a, sz, ci, ph, d) => { const o = this.k[k], i = n[k]; if (i >= CAP[k][q]) return; o.A.iP.array.set([x, y, -(s - O), a], i * 4); o.A.iS.array.set([sz, ci % o.n, ph, d], i * 4); n[k]++; };
    for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) { if (i * i + j * j > r * r) continue; const X = cx + i, Z = cs + j, R = hash(X * 7 + 3, Z * 13 + 1), x0 = (X + R()) * S, s0 = (Z + R()) * S; if (Math.abs(x0) > 900) continue; const Q = amp.sec ? amp.sec(s0) : null; if (!Q || Q[10] < 0.6) continue;
      const g0 = height(x0, s0), d = Q[9] - g0; if (d < 2) continue; const lush = 0.5 + 0.5 * Math.sin(X * 0.37 + Z * 0.21) * Math.cos(Z * 0.13 - X * 0.07);
      // a meadow of grass in the shallows, thinning out deeper
      const ng = Math.floor((d < 40 ? 3 : d < 90 ? 1 : 0) * lush + R() * 1.2); for (let t = 0; t < ng; t++) { const x = x0 + (R() - 0.5) * S * 0.9, s = s0 + (R() - 0.5) * S * 0.9; put('grass', x, foot(x, s, 0.7) - 0.1, s, R() * TAU, (0.8 + R() * 0.9) * Math.min(1, (d - 1) / 4), Math.floor(R() * 3), R() * TAU, d); }
      if (d > 3 && R() < 0.24 + 0.26 * lush) { const m = 1 + Math.floor(R() * 2.4); for (let t = 0; t < m; t++) { const x = x0 + (R() - 0.5) * 10, s = s0 + (R() - 0.5) * 10; put('cup', x, foot(x, s, 0.8) - 0.12, s, R() * TAU, 0.8 + R() * 1.1, Math.floor(R() * 4), R() * TAU, d); } }
      if (d > 14 && R() < 0.06) put('coil', x0, g0 + 4 + R() * Math.min(30, d - 8), s0, 0, 0.8 + R() * 0.7, Math.floor(R() * 3), R() * TAU, d);
      if (d > 6 && R() < 0.04) put('mantle', x0, g0, s0, 0, 1.4 + R() * 1.6, Math.floor(R() * 3), R() * TAU, d); }
    for (const k in this.k) { const o = this.k[k]; o.g.instanceCount = n[k]; o.A.iP.needsUpdate = o.A.iS.needsUpdate = true; o.m.visible = n[k] > 0; } this.react(st, dt);
  }
  // the moment one of them notices you: a mantle lifts off and leaves a little sand hanging
  react(st, dt) {
    const p = st.p; if (!p || p.y == null || st.hide) return; const O = this.V.O, V = this.V;
    for (const k of ['mantle', 'coil']) { const o = this.k[k]; if (!o.m.visible) continue; const A = o.A.iP.array, S = o.A.iS.array;
      for (let i = 0; i < o.g.instanceCount; i++) { let y = A[i * 4 + 1]; const x = A[i * 4], s = O - A[i * 4 + 2], ph = S[i * 4 + 2], key = k + Math.round(x) + ',' + Math.round(s); let cx = x, cs = s;
        if (k === 'mantle') { const R = 6 + (ph * 3.1 % 1) * 8, g = V.U.uTime.value * (0.07 + (ph * 1.7 % 1) * 0.05) + ph; cx += Math.cos(g) * R; cs -= Math.sin(g) * R; const h = Math.max(height(cx, cs), height(cx + 2, cs), height(cx - 2, cs)); A[i * 4 + 3] += (h - A[i * 4 + 3]) * (dt > 0 && Math.abs(h - A[i * 4 + 3]) < 6 ? 1 - Math.exp(-dt * 2.5) : 1); y = A[i * 4 + 3]; }
        const d = Math.hypot(cx - p.x, y - p.y, cs - p.s), was = this.near[key] || 0, now = d < (k === 'mantle' ? 14 : 18) * S[i * 4];
        if (now && !was) { if (k === 'mantle') for (let j = 0; j < 12; j++) { const a = Math.random() * TAU, r = (0.8 + Math.random()) * S[i * 4]; V.part(cx + Math.cos(a) * r, y + 0.3, cs + Math.sin(a) * r, Math.cos(a) * 1.6, 0.6 + Math.random(), Math.sin(a) * 1.6, V.sandCol(0.8), 0.25, 0.9 + Math.random() * 0.8, 1.8 + Math.random(), 0.3, 1.5); }
          this.D.ev('wt_' + k, { x: cx, y, s: cs, d }); }
        this.near[key] = now ? 1 : 0; } if (k === 'mantle') o.A.iP.needsUpdate = true; } if (Object.keys(this.near).length > 400) this.near = {};
  }
}
