// The big shapes in the deep (Fathom). Most of what you see down there is only an outline: towers of black rock, arches you could sail a city through,
// the bones of something that came down here to rest, and once in a while the thing itself, still alive, going by a long way off with its lights on.
// None of it is near your line, and none of it follows you.
import * as THREE from './three.module.js';
import { HEAD, UNDER, HIDE } from './shaders.js';
import { height } from './terrain.js';
import { pathX, rng } from './course.js';
import { BASE } from './fathom.js';
import { soften } from './aqua.js';
const V3 = THREE.Vector3, V4 = THREE.Vector4, TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const nz = (x, y, z) => (Math.sin(x * 1.7 + y * 2.3 + z * 0.9) + Math.sin(y * 3.1 - z * 2.7 + x * 0.6 + 2) * 0.6 + Math.sin(z * 4.3 + x * 3.7 - y * 1.3 + 5) * 0.4 + Math.sin(x * 8.1 - z * 7.3 + y * 5.9) * 0.22) / 2.2;
const join = (l) => { let n = 0; const G = l.map((g) => { const q = soften(g, 0.2); n += q.attributes.position.count; return q; }), P = new Float32Array(n * 3), N = new Float32Array(n * 3); let o = 0; for (const g of G) { P.set(g.attributes.position.array, o); N.set(g.attributes.normal.array, o); o += g.attributes.position.array.length; } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); return g; };
const rough = (g, k, f) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); p.setXYZ(i, x + nz(x * f, y * f, z * f) * k, y + nz(y * f + 9, z * f, x * f) * k * 0.6, z + nz(z * f + 4, x * f, y * f + 7) * k); } return g; };
const tube = (pts, r, n, m) => { const c = new THREE.CatmullRomCurve3(pts), g = new THREE.TubeGeometry(c, n, 1, m, false), p = g.attributes.position; for (let i = 0; i <= n; i++) { const t = i / n, o = c.getPointAt(t), q = r(t); for (let j = 0; j <= m; j++) { const k = i * (m + 1) + j; p.setXYZ(k, o.x + (p.getX(k) - o.x) * q, o.y + (p.getY(k) - o.y) * q, o.z + (p.getZ(k) - o.z) * q); } } return g; };
// each about one unit tall, standing on y = 0
function shapes() {
  const R = rng(77), tower = [], needle = [], arch = [], bones = [];
  for (let i = 0; i < 13; i++) { const a = R() * TAU, d = Math.sqrt(R()) * 0.20, h = (1 - d * 2.6) * (0.55 + R() * 0.5), r = 0.055 + R() * 0.035, g = new THREE.CylinderGeometry(r * 0.72, r * 1.25, h + 0.1, 7, 9); g.rotateY(R() * 2); const p = g.attributes.position, tl = (R() - 0.5) * 0.12; for (let k = 0; k < p.count; k++) if (p.getY(k) > h * 0.45) p.setY(k, p.getY(k) + p.getX(k) * (R() < 2 ? tl * 6 : 0)); g.translate(Math.cos(a) * d, h / 2 - 0.1, Math.sin(a) * d); tower.push(rough(g, 0.012, 9)); }
  for (let i = 0; i < 4; i++) { const h = [1, 0.62, 0.45, 0.3][i], a = i * 2.2, d = i ? 0.10 + i * 0.03 : 0; needle.push(rough(tube([new V3(Math.cos(a) * d, -0.08, Math.sin(a) * d), new V3(Math.cos(a) * d * 1.1 + 0.02, h * 0.4, Math.sin(a) * d), new V3(Math.cos(a) * d * 1.3 - 0.03, h * 0.75, Math.sin(a) * d + 0.02), new V3(Math.cos(a) * d * 1.2 + 0.03, h, Math.sin(a) * d)], (t) => 0.085 * h * (1 - t) ** 0.8 * (1 + 0.25 * Math.sin(t * 23)) + 0.004, 40, 12), 0.018, 11)); }
  arch.push(rough(tube([new V3(-0.75, -0.1, 0), new V3(-0.66, 0.35, 0.03), new V3(-0.38, 0.80, 0.02), new V3(0.05, 0.94, -0.03), new V3(0.45, 0.74, 0), new V3(0.66, 0.3, 0.05), new V3(0.74, -0.1, 0.02)], (t) => 0.13 + 0.10 * Math.abs(t - 0.5) * 2 - 0.03 * Math.sin(t * 9), 70, 14), 0.05, 6)); for (let i = 0; i < 7; i++) { const t = 0.3 + i * 0.07, x = -0.5 + i * 0.16; arch.push(rough(tube([new V3(x, 0.80 - Math.abs(x) * 0.25, 0), new V3(x + 0.01, 0.66 - R() * 0.1, 0.02), new V3(x - 0.01, 0.50 - R() * 0.18, 0)], (u) => 0.030 * (1 - u) + 0.002, 10, 6), 0.008, 14)); }
  // it lay down on its side a very long time ago: a spine, ribs standing up out of the floor, and a long head
  { const sp = []; for (let i = 0; i <= 10; i++) sp.push(new V3(Math.sin(i * 0.5) * 0.10, 0.10 + 0.22 * Math.sin(i / 10 * 2.8), -1.9 + i * 0.36)); const c = new THREE.CatmullRomCurve3(sp); for (let i = 0; i < 38; i++) { const o = c.getPointAt(i / 37), s = 0.030 + 0.040 * Math.sin(i / 37 * 3.0); const g = new THREE.CylinderGeometry(s, s * 1.15, 0.066, 9, 2).rotateX(Math.PI / 2); bones.push(rough(g.translate(o.x, o.y, o.z), 0.006, 22)); bones.push(tube([new V3(o.x, o.y, o.z), new V3(o.x, o.y + s * 2.4, o.z - 0.02), new V3(o.x, o.y + s * 4.2, o.z - 0.07)], (t) => 0.012 * (1 - t) + 0.002, 5, 5)); }
    for (let i = 0; i < 15; i++) { const t = 0.20 + i * 0.038, o = c.getPointAt(t), w = 0.30 + 0.34 * Math.sin(i / 14 * Math.PI); for (const d of [1, -1]) { if (i === 5 && d > 0 || i === 11 && d < 0) continue; bones.push(rough(tube([new V3(o.x, o.y, o.z), new V3(o.x + d * w * 0.62, o.y + w * 0.35, o.z + 0.03), new V3(o.x + d * w, o.y + w * 0.95, o.z + 0.08), new V3(o.x + d * w * 0.78, o.y + w * 1.62, o.z + 0.14), new V3(o.x + d * w * 0.34, o.y + w * (1.92 - (i % 4 === 2 ? 0.5 : 0)), o.z + 0.19)], (u) => 0.026 * (1 - u * 0.75), 22, 7), 0.006, 15)); } }
    const h = c.getPointAt(1); for (const d of [1, -1]) { bones.push(rough(tube([h, new V3(h.x + d * 0.17, h.y + 0.06, h.z + 0.26), new V3(h.x + d * 0.13, h.y + 0.02, h.z + 0.62), new V3(h.x + d * 0.02, h.y - 0.05, h.z + 0.98)], (u) => 0.055 * (1 - u) + 0.014, 22, 8), 0.012, 13)); bones.push(rough(tube([new V3(h.x + d * 0.12, h.y - 0.10, h.z + 0.02), new V3(h.x + d * 0.24, h.y - 0.17, h.z + 0.34), new V3(h.x + d * 0.04, h.y - 0.20, h.z + 0.90)], (u) => 0.034 * (1 - u) + 0.010, 18, 7), 0.010, 13)); } }
  return [join(tower), join(needle), join(arch), join(bones)];
}
// iP: where, and how it is turned. iS: how big (across, up), which kind of stone, a number of its own
const VS = `${HEAD}${UNDER}attribute vec4 iP,iS; varying vec3 vP,vN,vL; varying float vG; varying vec4 vS;
void main(){ vec3 p=position*vec3(iS.x,iS.y,iS.x), n=normal/vec3(iS.x,iS.y,iS.x); float c=cos(iP.w), s=sin(iP.w); p.xz=mat2(c,-s,s,c)*p.xz; n.xz=mat2(c,-s,s,c)*n.xz; vP=iP.xyz+p; vN=n; vL=position*vec3(iS.x,iS.y,iS.x); vG=p.y; vS=iS; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`;
const FS = `${HEAD}${UNDER}${HIDE}varying vec3 vP,vN,vL; varying float vG; varying vec4 vS;
void main(){ vec3 rp=vP-cameraPosition, V=-normalize(rp), N=normalize(vN); if(!gl_FrontFacing) N=-N; float D=length(rp), bone=step(1.5,vS.z); vec3 nn=N; vec4 a=hid(vL,nn,.011), b=hid(vL,nn,.052); float ly=tx(vec2(vL.y*.012+vS.w,vL.x*.002)).r, near=smoothstep(420.,60.,D);
  float ck=smoothstep(.62,.9,a.b); vec3 al=mix(mix(vec3(.050,.062,.075),vec3(.13,.13,.13),ly*.6+b.a*.5),vec3(.44,.42,.36)*(.5+.6*b.a)*(.7+.4*a.a),bone)*(1.-.6*ck);
  { vec3 g=hgr(vL,nn,.011,vec2(1.1,1.2)*mix(1.,.35,bone))*smoothstep(1100.,200.,D)+hgr(vL,nn,.052,vec2(.34,.20)*mix(1.,.5,bone))*near; g-=nn*dot(g,nn); N=normalize(N-g*.9); }
  float up=max(N.y,0.), silt=smoothstep(.45,.9,N.y+(b.a-.5)*.5); al=mix(al,vec3(.20,.21,.19),silt*.75); // what has drifted down on it
  vec3 c=al*(uSunC*(max(dot(N,uSun),0.)*.8+.08)+uAmb*(.55+.45*N.y)); c=underL(c,vP,N,al);
  c+=uUwU*al*(up*1.3+pow(1.-abs(dot(N,V)),3.)*(.5+.5*N.y)*2.4); // the last of the blue from above catches the top edges
  // cold life in the cracks, thicker near the floor
  float lf=smoothstep(.70,.95,a.b)*smoothstep(.45,.70,tx(vL.xy*.004+vS.w).g)*exp(-max(vG,0.)*.009)*(.6+.4*sin(uTime*.5+vL.y*.05+vS.w*9.)); c+=mix(vec3(.05,.8,.68),vec3(.22,.35,1.),fract(vS.w*5.3))*lf*smoothstep(120.,300.,wlev(-vP.z)-vP.y)*mix(.55,.22,bone);
  // colonies that light the stone they sit on, in drifts up the sides, and a slow wave of brightness that climbs through them
  float dk=smoothstep(110.,260.,wlev(-vP.z)-vP.y); vec3 gl=vec3(0.); if(dk>.01){ vec2 q=vec2(vL.x+vL.z*.7,vL.y)*.0052+vS.w; float n=tx(q).r*.6+tx(q*2.7+.3).b*.4, co=smoothstep(.50,.66,n)*(1.-.6*bone), w=.45+.55*pow(.5+.5*sin(uTime*.55-vL.y*.045+n*9.+vS.w*6.),3.);
    float px=length(fwidth(vL)), cell=smoothstep(.10,.55,hid(vL,nn,.105).r)*smoothstep(.35,.85,tx(vL.xz*.07+vL.y*.09).g+.15), dots=mix(.30,cell,smoothstep(3.,.8,px)); vec3 gc=mix(vec3(.04,.85,.75),mix(vec3(.16,.30,1.),vec3(.75,.18,.95),step(.5,fract(vS.w*7.7))),smoothstep(.35,.65,tx(q*.61+.7).g)); gl=gc*co*w*(dots*.75+.26)*(.55+.45*a.g)*dk; }
  gl_FragColor=vec4(fogged(c,rp,vP.y+30.)+gl*exp(-D*vec3(.0085,.0046,.0040)),0.); }`;
// the great one. position.z runs along it, 0 at the head to 1. aF: 0 body, 1 a fin (y how far out, w which side), 2 its lights
const LVS = `${HEAD}${UNDER}attribute vec4 aF; uniform vec4 uLv,uLd; varying vec3 vP,vN; varying vec4 vF; varying float vU;
void main(){ float u=position.z, t=uTime*.23, L=uLv.w; vec3 f=vec3(uLd.x,0.,uLd.y), s=vec3(-uLd.y,0.,uLd.x), p=position, n=normal;
  float wy=sin(t*2.-u*5.)*.030*(.25+u*1.3), wx=sin(t*1.1-u*3.)*.035*u; vec3 c=vec3(wx,wy,0.);
  if(aF.x>.5&&aF.x<1.5){ float o=aF.y; p.y+=sin(t*3.2-u*13.-o*1.8)*.050*o*o+o*o*.012; p.x*=1.+.04*sin(t*3.-u*9.); n=normalize(vec3(-aF.w*.3,1.,cos(t*3.2-u*13.-o*1.8)*.5*o)); }
  vec3 q=(c+vec3(p.x,p.y,0.))*L; vP=uLv.xyz+s*q.x+vec3(0.,q.y,0.)-f*u*L; vN=s*n.x+vec3(0.,n.y,0.)-f*n.z; vF=aF; vU=u; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`;
const LFS = `${HEAD}${UNDER}uniform sampler2D uHid; varying vec3 vP,vN; varying vec4 vF; varying float vU;
void main(){ vec3 rp=vP-cameraPosition, V=-normalize(rp), N=normalize(vN); if(dot(N,V)<0.) N=-N; vec4 h=texture2D(uHid,vec2(vU*9.,vF.z*1.3+vF.y*.6)); float fin=step(.5,vF.x)*step(vF.x,1.5), fr=pow(1.-abs(dot(N,V)),2.);
  vec3 al=mix(vec3(.060,.075,.095),vec3(.16,.17,.19),smoothstep(.2,-.7,vN.y))*(.6+.7*h.a)*(1.-.4*h.b); vec3 c=al*(uAmb*(.6+.5*N.y)+uSunC*.4)+uUwU*(max(N.y,0.)*.10+fr*.16*(.4+.6*N.y)); c=underL(c,vP,N,al);
  float run=pow(.5+.5*sin(vU*22.-uTime*.9),4.); vec3 lc=mix(vec3(.10,.95,.85),vec3(.45,.55,1.),vU);
  if(fin>.5){ float rb=smoothstep(.80,1.,abs(sin(vU*150.))); c+=lc*(smoothstep(.90,1.,vF.y)*(.5+1.6*run)+rb*vF.y*.05*(.4+run)); }
  if(vF.x>1.5) c=lc*(2.2+5.*run); gl_FragColor=vec4(fogged(c*1.,rp*.72,vP.y+30.),0.); }`;
function great() {
  const P = [], F = [], I = [], n = 84, m = 18, rad = (u) => 0.062 * Math.pow(Math.sin(Math.PI * Math.min(1, Math.pow(u, 0.50) * 0.97 + 0.02)), 0.9) + 0.0015;
  for (let i = 0; i <= n; i++) { const u = i / n, r = rad(u); for (let k = 0; k <= m; k++) { const a = k / m * TAU, y = Math.sin(a); P.push(Math.cos(a) * r * 1.25, y * r * (y < 0 ? 0.92 + 0.05 * Math.sin(a * 24) : 0.80) + (Math.abs(Math.cos(a)) < 0.12 && y > 0 ? 0.006 * Math.sin(u * 3) : 0), u); F.push(0, 0, k / m, 0); if (i < n && k < m) { const v = i * (m + 1) + k; I.push(v, v + 1, v + m + 1, v + 1, v + m + 2, v + m + 1); } } }
  const fin = (u0, u1, w, lean) => { for (const d of [1, -1]) { const b = P.length / 3, N = 40, M = 7; for (let i = 0; i <= N; i++) for (let k = 0; k <= M; k++) { const t = i / N, o = k / M, u = u0 + (u1 - u0) * t, W = w * Math.pow(Math.sin(Math.PI * Math.min(1, t * 0.86 + 0.09)), 0.75); P.push(d * (rad(u) * 1.15 + o * W), -rad(u) * 0.15 - o * W * 0.10, u + o * W * lean); F.push(1, o, t, d); if (i < N && k < M) { const v = b + i * (M + 1) + k; I.push(v, v + 1, v + M + 1, v + 1, v + M + 2, v + M + 1); } } } };
  fin(0.13, 0.42, 0.19, 0.55); fin(0.50, 0.70, 0.075, 0.8); fin(0.80, 0.985, 0.11, 0.7);
  for (const d of [1, -1]) for (let i = 0; i < 46; i++) { const u = 0.05 + i * 0.0195, r = rad(u), g = new THREE.OctahedronGeometry(i % 5 ? 0.0011 : 0.0021, 1), b = P.length / 3, p = g.attributes.position; for (let k = 0; k < p.count; k++) { P.push(p.getX(k) + d * r * 1.24, p.getY(k) - r * 0.10 + 0.004 * Math.sin(i * 1.3), p.getZ(k) + u); F.push(2, 0, 0, d); I.push(b + k); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aF', new THREE.Float32BufferAttribute(F, 4)); g.setIndex(I); g.computeVertexNormals(); return g;
}
export class Big {
  constructor(V, put) {
    this.V = V; this.put = put; this.on = false; const v = (x) => ({ value: x }); this.u = { uLv: v(new V4()), uLd: v(new V4(0, -1, 0, 0)) };
    this.m = V.mat(VS, FS, { side: THREE.DoubleSide }); this.lm = V.mat(LVS, LFS, { side: THREE.DoubleSide }, this.u);
  }
  // only made the first time you go into the deep
  build() {
    const G = shapes(), put = this.put; this.k = G.map((g) => { const q = new THREE.InstancedBufferGeometry(); q.setAttribute('position', g.attributes.position); q.setAttribute('normal', g.attributes.normal); const A = [0, 1].map(() => new THREE.InstancedBufferAttribute(new Float32Array(40 * 4), 4).setUsage(THREE.DynamicDrawUsage)); q.setAttribute('iP', A[0]); q.setAttribute('iS', A[1]); q.instanceCount = 0; const m = put(new THREE.Mesh(q, this.m), 1); m.visible = false; return { q, A, m }; }); this.g = put(new THREE.Mesh(great(), this.lm), 1); this.g.visible = false;
    const R = rng(909), L = this.lay = []; let last = 0; for (let s = 2850; s < 7300; s += 34 + R() * 46) { const sd = last = R() < 0.72 ? -Math.sign(last || 1) : Math.sign(last || 1), deep = s > 4300 && s < 6900, r = R(), k = r < 0.46 ? 0 : r < 0.80 ? 1 : 2, off = k === 2 ? 210 + R() * 160 : 105 + R() ** 1.4 * 330, h = (k === 2 ? 170 + R() * 120 : k ? 110 + R() * 210 : 80 + R() * 190) * (deep ? 1.15 : 0.9), x = pathX(BASE + s) + sd * off, y = height(x, BASE + s); if (y > -190) continue; L.push({ k, s, x, y: y - 6, a: k === 2 ? 0.5 + R() * 0.7 : R() * TAU, w: h * (k === 2 ? 1 : 0.9 + R() * 0.7), h: Math.min(h, -y - 40), q: R() }); }
    // the bones: two of them, close enough to pass along
    for (const [s, off, w] of [[4920, -78, 120], [6050, 92, 150]]) { const x = pathX(BASE + s) + off; L.push({ k: 3, s, x, y: height(x, BASE + s) - 9, a: off > 0 ? 2.8 : 0.25, w, h: w, q: 0.3 }); } L.sort((a, b) => a.s - b.s); this.cell = null;
  }
  off() { if (!this.k) return; for (const o of this.k) o.m.visible = false; this.g.visible = false; }
  draw(c, O, t, dt) {
    const y = c.s - BASE; if (y < 1700 || y > 7700) return this.off(); if (!this.k) this.build(); const key = Math.floor(y / 60) + ',' + O;
    if (key !== this.cell) { this.cell = key; const n = [0, 0, 0, 0]; for (const o of this.lay) { if (o.s < y - 260 || o.s > y + 1100 || n[o.k] >= 40) continue; const K = this.k[o.k], i = n[o.k]++; K.A[0].array.set([o.x, o.y, -(BASE + o.s - O), o.a], i * 4); K.A[1].array.set([o.w, o.h, o.k === 3 ? 2 : 0, o.q], i * 4); } this.k.forEach((K, i) => { K.q.instanceCount = n[i]; K.A[0].needsUpdate = K.A[1].needsUpdate = true; K.m.visible = n[i] > 0; }); }
    // where the great one is: it comes the other way, slowly, first on one side of you over the wall and later on the other, lower down
    const w = y < 4350 ? [3950, 235, -255, -1] : [5650, -260, -640, -1], s = w[0] - (t % 400) * 0 + (w[0] - y) * 0.25, x = pathX(BASE + s) + w[1] + (w[0] - y) * 0.05 * Math.sign(w[1]); this.g.visible = Math.abs(y - s) < 1300; this.u.uLv.value.set(x, w[2] + Math.sin(t * 0.05) * 14, -(BASE + s - O), 330); const a = 0.16 * Math.sign(w[1]); this.u.uLd.value.set(Math.sin(a), Math.cos(a), 0, 0);
  }
}
