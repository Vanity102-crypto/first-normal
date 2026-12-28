// What grows and lives in open water you can see into or go under (not Fathom, which has its own, see abyss.js).
// Sea grass that leans away as you go through it, anemones that draw their arms in as you pass and open again behind you,
// ribbon eels that swim slow rings in the middle of the water and rise out of your way, and rays that glide round their own patch of floor
// with the edge of their wings rippling, and throw up a little sand when you come close.
// Nothing here follows you. Every one is placed by where it is, the same each time, and drawn in one go per kind.
import * as THREE from './three.module.js';
import { HEAD, UNDER, SURGE } from './shaders.js';
import { amp, floorAt as height } from './terrain.js'; // the floor as it is drawn
import { soften } from './aqua.js';
const V3 = THREE.Vector3, TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const hash = (a, b) => { let n = (Math.imul(a | 0, 2654435761) ^ Math.imul(b | 0, 1597334677)) >>> 0; return () => { n = (n + 0x6D2B79F5) | 0; let t = Math.imul(n ^ (n >>> 15), 1 | n); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const col = (h) => { const c = new THREE.Color(h); return new V3(c.r, c.g, c.b); };
// [body, tip] for each kind, a few of each
const PAL = { grass: [['#2f6a3a', '#a8c86a'], ['#3a6a52', '#9ad8b0'], ['#5a6a2a', '#d8c870']], cup: [['#c84a7a', '#ffd0f0'], ['#d8703a', '#ffe2a0'], ['#6a4ad0', '#b8f0ff'], ['#2a9a8a', '#d0fff0']],
  coil: [['#1c46c8', '#ffd040'], ['#15181f', '#ffcf3a'], ['#2a7466', '#d6eea0']], mantle: [['#6b5a43', '#e6d6a8'], ['#465362', '#a9c6d6'], ['#54422f', '#d9b070']] };
// how near the droplet is, 0 far to 1 on top of it, and which way is away from it. uDeepS is the droplet (deep.js)
const NEAR = `float near(vec3 P,float r){ return smoothstep(r,r*.3,length(P-uDeepS.xyz)); }`;
// iP: where (x, floor, z, turn), iS: size, colour, phase, how deep the water is over it
const grassVS = `${HEAD}${UNDER}${SURGE}${NEAR}attribute vec4 iP,iS; attribute float aH; varying vec3 vP,vN; varying float vH; varying vec2 vC;
void main(){ float c=cos(iP.w), s=sin(iP.w); vec3 p=position*vec3(1.,iS.x,1.), n=normal; p.xz=mat2(c,-s,s,c)*p.xz; n.xz=mat2(c,-s,s,c)*n.xz; vec3 B=iP.xyz+p*vec3(iS.x,1.,iS.x);
  float h=aH*aH, t=uTime; vec3 su=surge(B,iS.w); B.xz+=(su.xz*1.15+vec2(sin(t*2.1+B.x*.3+iS.z),cos(t*1.7+B.z*.3))*.10)*h*iS.x; B.y-=dot(su,su)*.22*h*iS.x; /* the whole meadow lies over with each wave that goes by above it, and gets up again */
  vec2 d=B.xz-uDeepS.xz; float k=near(vec3(B.x,uDeepS.y,B.z),9.)*smoothstep(12.,2.,abs(uDeepS.y-B.y)); B.xz+=normalize(d+.001)*k*h*iS.x*2.4; B.y-=k*h*iS.x*.8; // it parts round you
  vP=B; vN=n; vH=aH; vC=iS.yw; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`;
const cupVS = `${HEAD}${UNDER}${SURGE}${NEAR}attribute vec4 iP,iS; attribute vec4 aA; varying vec3 vP,vN; varying float vH; varying vec2 vC;
// aA: x the angle round the cup, y how far out along a frond (0 the stalk), z how far round the rim, w 1 for a frond
void main(){ float t=uTime, sz=iS.x, k=near(iP.xyz+vec3(0.,1.4*sz,0.),13.*sz); vec3 p=position, n=normal;
  if(aA.w>.5){ float a=aA.x, u=aA.y; vec3 rim=vec3(cos(a)*aA.z,.60,sin(a)*aA.z), op=normalize(vec3(cos(a)*(.25+aA.z*2.2),1.,sin(a)*(.25+aA.z*2.2))), cl=normalize(vec3(-cos(a)*.7,.55,-sin(a)*.7)), dir=normalize(mix(op,cl,k));
    float L=(.72+.2*sin(a*3.+iS.z+aA.z*9.))*(1.-.45*k), wv=sin(t*1.7+a*2.+iS.z+u*3.)*.12*u*(1.-k); vec3 sd=normalize(cross(dir,vec3(0.,1.,.001))), up=cross(sd,dir);
    float th=1.+.8*smoothstep(.86,.95,u)*smoothstep(1.02,.97,u); p=rim+dir*u*L-vec3(0.,u*u*aA.z*.75*(1.-k),0.)+sd*(position.x*th+wv)+up*position.z*th; n=normalize(sd*normal.x+up*normal.z+dir*normal.y*.3); }
  else { p.xz*=1.-.25*k; p.y*=1.-.2*k; }
  float c=cos(iP.w), s=sin(iP.w); p.xz=mat2(c,-s,s,c)*p.xz; n.xz=mat2(c,-s,s,c)*n.xz; vP=iP.xyz+p*sz; vN=n; vH=aA.w>.5?.4+aA.y*.6:position.y*.3; vP.xz+=surge(vP,iS.w).xz*vH*vH*.8*sz; vC=vec2(iS.y,k); gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`;
// a ribbon eel. aU: how far along it (0 the nose), and the angle round it
const coilVS = `${HEAD}${UNDER}${NEAR}attribute vec4 iP,iS; attribute vec2 aU; varying vec3 vP,vN; varying float vH; varying vec2 vC,vU;
vec3 eel(float u,float k){ float t=uTime, ph=iS.z, sz=iS.x, sg=fract(ph*2.7)<.5?-1.:1., R=(4.+fract(ph*5.3)*4.)*sz, g=sg*(t*1.5*sz/R-u*4.4*sz/R)+ph, w=sin(u*10.-t*3.6+ph)*.30*sz*(.18+u*.95);
  return iP.xyz+vec3(cos(g)*(R+w),sin(g*2.+ph)*1.1*sz+k*3.*sz*(1.-u*.5),sin(g)*(R+w)); }
void main(){ float sz=iS.x, k=near(iP.xyz,20.*sz), u=aU.x, a=aU.y; vec3 c=eel(u,k), tg=normalize(eel(u-.012,k)-eel(u+.012,k)), sd=normalize(cross(tg,vec3(0.,1.,0.))), up=cross(sd,tg);
  float r=.17*sz*pow(smoothstep(-.004,.05,u),.6)*(1.-.18*smoothstep(.05,.10,u))*(1.-pow(u,2.4)*.93), y=sin(a), fin=pow(max(y,0.),10.)*smoothstep(.09,.17,u)*smoothstep(1.,.9,u)*.85+pow(max(-y,0.),14.)*smoothstep(.45,.55,u)*smoothstep(1.,.9,u)*.5;
  vP=c+sd*cos(a)*r*mix(.80,.50,u)+up*y*r*(1.+fin); vN=normalize(sd*cos(a)*1.4+up*y); vH=u; vC=vec2(iS.y,k); vU=aU; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`;
// a ray. aM: x how far back (0 the nose, 1 where the tail starts, on past 1 down the tail, 9 the eyes), y how far out along the wing
const mantleVS = `${HEAD}${UNDER}${NEAR}attribute vec4 iP,iS; attribute vec2 aM; varying vec3 vP,vN; varying float vH; varying vec2 vC,vU; varying vec3 vL;
void main(){ float t=uTime, ph=iS.z, sz=iS.x, R=6.+fract(ph*3.1)*8., w=.07+fract(ph*1.7)*.05, g=t*w+ph; vec3 o=iP.xyz+vec3(cos(g)*R,0.,sin(g)*R); // round its own patch, slowly
  float k=near(o+vec3(0.,1.,0.),16.*sz), sk=aM.y, tl=aM.x<8.?max(aM.x-1.,0.):0.; vec3 p=position, n=normal; vL=position;
  float wv=aM.x*7.-t*(2.6+k*1.)+ph; p.y+=sk*sk*(sin(wv)*.20+.10+k*.25); n.z+=sk*sk*cos(wv)*.6; p.x+=sin(t*1.3-tl*2.6+ph)*tl*tl*.10; p.y+=tl*.10; // a wave runs back along the edge of its wings
  float c=cos(g), s=-sin(g); vec3 q=p*sz; q.xz=mat2(c,-s,s,c)*q.xz; n.xz=mat2(c,-s,s,c)*n.xz; vP=vec3(o.x,0.,o.z)+q; vP.y+=iP.w+(.35+k*1.2)*sz; vN=n; vH=1.-sk; vC=vec2(iS.y,k); vU=aM; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`;
const FS = (body) => `${HEAD}${UNDER}uniform vec3 uA[4],uB[4]; varying vec3 vP,vN; varying float vH; varying vec2 vC; ${body.includes('vU') ? 'varying vec2 vU;' : ''}${body.includes('vL') ? 'varying vec3 vL;' : ''}
void main(){ vec3 rp=vP-cameraPosition; vec3 N=normalize(vN); if(!gl_FrontFacing) N=-N; vec3 V=-normalize(rp); int i=int(floor(vC.x+.02)); vec3 a=uA[i], b=uB[i]; vec3 al, gl=vec3(0.); ${body}
  float nl=max(dot(N,uSun),0.)*.7+.3, fr=pow(1.-abs(dot(N,V)),2.5); vec3 c=al*(uSunC*nl*.6+uAmb*1.15+.15*uDeep.x)+b*fr*.18; c=underL(c,vP,N,al); c+=gl*(.35+uDeep.y*1.8); gl_FragColor=vec4(fogged(c,rp,vP.y+30.),0.); }`;
const grassFS = FS(`al=mix(a*.45,b,smoothstep(0.,1.,vH)); al*=.85+.3*tx(vP.xz*.7).r;`);
const cupFS = FS(`al=mix(a*.6,mix(a,b,.6),smoothstep(.3,1.,vH)); al*=.82+.3*tx(vP.xz*.9+vP.y).r; gl=b*smoothstep(.93,1.,vH)*(1.-vC.y*.7)*.16;`);
const coilFS = FS(`float y=sin(vU.y), x=abs(cos(vU.y)); al=mix(a,a*1.7+.06,smoothstep(-.2,-.9,y)); al=mix(al,b,smoothstep(.80,.93,y)*smoothstep(.05,.10,vH)); al=mix(al,b,smoothstep(.045,.02,vH)*.8); al*=.85+.3*tx(vec2(vH*9.,vU.y*.3)).g; al*=1.-.6*smoothstep(.05,.0,abs(y+.25+vH*1.5))*step(vH,.075);
  { float d=length(vec2((vH-.045)*26.,(y-.42)*1.25)); al=mix(al,vec3(.9,.85,.6),smoothstep(.38,.32,d)); al=mix(al,vec3(.004),smoothstep(.24,.19,d)); }`);
const mantleFS = FS(`float m=tx(vL.xz*.16+vC.x*.3).r, f=tx(vL.xz*.61+.2).g, tp=smoothstep(-.2,.3,vN.y); al=a*(.55+.75*m)*(.8+.4*f); float sp=smoothstep(.60,.68,tx(vL.xz*.23+.5).b+.25*f-.1); al=mix(al,b,sp*.55); al=mix(al,b*.9,smoothstep(.10,.02,vH)*.35); al*=mix(1.,.72,smoothstep(.22,.0,abs(vL.x))*tp); al=mix(vec3(.78,.76,.70),al,tp); if(vU.x>8.) al=length(vL.yz-vec2(.30,.60))<.045?vec3(.004):mix(a*.6,b,.4); else if(vU.x>1.02) al*=.7+.25*sin(vU.x*24.);`);

function join(list) { const P = [], N = [], X = {}; let first = true; for (const [g, ex] of list) { const q = soften(g); const p = q.attributes.position.array, n = q.attributes.normal.array; for (let i = 0; i < p.length; i += 3) { P.push(p[i], p[i + 1], p[i + 2]); N.push(n[i], n[i + 1], n[i + 2]); const e = ex(p[i], p[i + 1], p[i + 2]); for (const k in e) (X[k] || (X[k] = [])).push(...[].concat(e[k])); } first = false; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); for (const k in X) g.setAttribute(k, new THREE.Float32BufferAttribute(X[k], X[k].length / (P.length / 3))); return g; }
function shapes() {
  const R = hash(11, 5);
  // a clump of blades, each a little curved and leaning out
  const blades = []; for (let i = 0; i < 11; i++) { const a = R() * TAU, d = R() * 0.6, h = 1.2 + R() * 1.8, g = new THREE.PlaneGeometry(0.13, h, 1, 6).translate(0, h / 2, 0); const p = g.attributes.position; for (let j = 0; j < p.count; j++) { const y = p.getY(j) / h; p.setX(j, p.getX(j) * (1 - 0.85 * y)); p.setZ(j, y * y * 0.4); } g.rotateY(a).translate(Math.cos(a) * d, 0, Math.sin(a) * d); blades.push([g, (x, y) => ({ aH: clamp(y / 3, 0, 1) })]); }
  const grass = join(blades);
  // a cup on a short stalk, and fronds round its rim
  // an anemone: a short soft column with folds in it, a mouth in the middle, and three rings of arms
  const colm = new THREE.LatheGeometry([[0.50, 0], [0.46, 0.05], [0.38, 0.18], [0.37, 0.34], [0.43, 0.50], [0.50, 0.58], [0.47, 0.62], [0.30, 0.60], [0.12, 0.60], [0.06, 0.55], [0.02, 0.50]].map((q) => new THREE.Vector2(...q)), 36), cp = colm.attributes.position; for (let i = 0; i < cp.count; i++) { const a = Math.atan2(cp.getZ(i), cp.getX(i)), y = cp.getY(i), k = 1 + 0.045 * Math.cos(a * 12) * (y < 0.55 ? 1 : 0.3); cp.setX(i, cp.getX(i) * k); cp.setZ(i, cp.getZ(i) * k); } colm.computeVertexNormals();
  const parts = [[colm, () => ({ aA: [0, 0, 0, 0] })]];
  for (const [n, r0] of [[20, 0.45], [15, 0.34], [9, 0.22]]) for (let i = 0; i < n; i++) { const a = i / n * TAU + R() * 0.22 + r0 * 9, r = r0 + (R() - 0.5) * 0.05; parts.push([new THREE.CylinderGeometry(0.020, 0.046, 1, 6, 9, false).translate(0, 0.5, 0), (x, y) => ({ aA: [a, y, r, 1] })]); }
  const cup = join(parts);
  // the eel: rings along it, put in place by the shader
  { const n = 72, m = 14; var coil = new THREE.BufferGeometry(); const P = [], U = [], I = []; for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { P.push(0, 0, 0); U.push((i / n) ** 1.25, j / m * TAU); if (i < n && j < m) { const a = i * (m + 1) + j; I.push(a, a + m + 1, a + 1, a + 1, a + m + 1, a + m + 2); } } coil.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); coil.setAttribute('aU', new THREE.Float32BufferAttribute(U, 2)); coil.setIndex(I); }
  // the ray: a flat body that thins out into wings, a whip of a tail, and two eyes up on its back. Nose to +z
  { const na = 34, nr = 30, P = [], M = [], I = [], span = (v) => 0.04 + 1.72 * (v < 0.52 ? Math.sin(v / 0.52 * Math.PI / 2) ** 1.15 : Math.cos((v - 0.52) / 0.48 * Math.PI / 2) ** 0.75), hi = (v) => Math.sin(Math.PI * Math.min(1, v ** 0.72 * 0.96 + 0.03));
    for (const d of [1, -1]) { const b0 = P.length / 3; for (let j = 0; j <= na; j++) { const v = j / na, w = span(v); for (let i = 0; i <= nr; i++) { const u = i / nr * 2 - 1, o = Math.abs(u), x = u * w, th = hi(v) * Math.max(0, 1 - (Math.abs(x) / 1.05) ** 1.5); P.push(x, d > 0 ? 0.27 * th * th + 0.02 * (1 - o) : -0.07 * th - 0.012 * (1 - o), 1 - v * 1.95 - 0.10 * Math.abs(x)); M.push(v, clamp(Math.abs(x) / 1.72, 0, 1)); if (j < na && i < nr) { const a = b0 + j * (nr + 1) + i; d > 0 ? I.push(a, a + 1, a + nr + 1, a + 1, a + nr + 2, a + nr + 1) : I.push(a, a + nr + 1, a + 1, a + 1, a + nr + 1, a + nr + 2); } } } }
    { const n = 26, m = 7, b0 = P.length / 3; for (let j = 0; j <= n; j++) { const v = j / n, r = 0.058 * (1 - v) ** 0.9 + 0.006; for (let i = 0; i <= m; i++) { const a = i / m * TAU; P.push(Math.cos(a) * r, Math.sin(a) * r + 0.02, -0.82 - v * 2.7); M.push(1 + v * 2, 0); if (j < n && i < m) { const q = b0 + j * (m + 1) + i; I.push(q, q + m + 1, q + 1, q + 1, q + m + 1, q + m + 2); } } } }
    for (const d of [1, -1]) { const g = new THREE.SphereGeometry(0.085, 12, 9), p = g.attributes.position, b0 = P.length / 3; for (let i = 0; i < p.count; i++) { P.push(p.getX(i) + d * 0.24, p.getY(i) * 0.9 + 0.265, p.getZ(i) * 1.25 + 0.56); M.push(9, 0); } for (const q of g.index.array) I.push(b0 + q); }
    var mantle = new THREE.BufferGeometry(); mantle.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); mantle.setAttribute('aM', new THREE.Float32BufferAttribute(M, 2)); mantle.setIndex(I); mantle.computeVertexNormals(); }
  return { grass, cup, coil, mantle };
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
      const ng = Math.floor((d < 40 ? 3 : d < 90 ? 1 : 0) * lush + R() * 1.2); for (let t = 0; t < ng; t++) { const x = x0 + (R() - 0.5) * S * 0.9, s = s0 + (R() - 0.5) * S * 0.9; put('grass', x, height(x, s) - 0.1, s, R() * TAU, (0.8 + R() * 0.9) * Math.min(1, (d - 1) / 4), Math.floor(R() * 3), R() * TAU, d); }
      if (d > 3 && R() < 0.5 + 0.3 * lush) { const m = 1 + Math.floor(R() * 3); for (let t = 0; t < m; t++) { const x = x0 + (R() - 0.5) * 10, s = s0 + (R() - 0.5) * 10; put('cup', x, height(x, s) - 0.15, s, R() * TAU, 0.8 + R() * 1.1, Math.floor(R() * 4), R() * TAU, d); } }
      if (d > 14 && R() < 0.06) put('coil', x0, g0 + 4 + R() * Math.min(30, d - 8), s0, 0, 0.8 + R() * 0.7, Math.floor(R() * 3), R() * TAU, d);
      if (d > 6 && R() < 0.04) put('mantle', x0, g0, s0, 0, 1.4 + R() * 1.6, Math.floor(R() * 3), R() * TAU, d); }
    for (const k in this.k) { const o = this.k[k]; o.g.instanceCount = n[k]; o.A.iP.needsUpdate = o.A.iS.needsUpdate = true; o.m.visible = n[k] > 0; } this.react(st, dt);
  }
  // the moment one of them notices you: a ray lifts off and leaves a little sand hanging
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
