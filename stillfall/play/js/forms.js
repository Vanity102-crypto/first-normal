// The droplet's other shapes. Each one has its own body, wings, halo, trail and look, and still flies as the droplet:
// round at the front, a point behind, two blades and the triangle. They are only made when somebody picks one.
// Skin is the part that lives on the View. shape() builds one on its own for the turning pictures on the Droplet screen (skinui.js).
import * as THREE from './three.module.js';
import { HEAD, GROUND, trailVS } from './shaders.js';
import { merged, frame } from './landmarks.js';
import { MORE } from './forms2.js'; // the later shapes, and what they look like
const V2 = THREE.Vector2, V3 = THREE.Vector3, TAU = Math.PI * 2;
const col = (h, k = 1) => { const c = new THREE.Color(h); return new V3(c.r * k, c.g * k, c.b * k); };

// ---------- shapes
const dropPts = (len = 3.6, r0 = 0.86, tail = 1.7, n = 60) => { const p = []; for (let i = 0; i <= n; i++) { const t = i / n, z = -1 + len * Math.pow(t, 1.35), u = (z + 1) / len, r = r0 * Math.sqrt(Math.max(0, 1 - Math.pow(1 - Math.min(u / 0.30, 1), 2))) * Math.pow(1 - Math.max(0, (u - 0.30) / 0.70), tail); p.push(new V2(Math.max(r, 1e-4), z)); } return p; };
const lathe = (pts, n) => { const g = new THREE.LatheGeometry(pts, n); g.rotateX(Math.PI / 2); g.computeVertexNormals(); return g; };
const tris = (T) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(T.flat(), 3)); return g; };
// parts, each [geometry, kind, flat], into one geometry with the kind on every corner (the shaders tell body, horn and feather apart by it)
function join(parts) {
  const P = [], N = [], K = []; for (const [g0, k, flat] of parts) { let g = g0.index ? g0.toNonIndexed() : g0; if (flat || !g.attributes.normal) g.computeVertexNormals(); const p = g.attributes.position.array, n = g.attributes.normal.array; for (let i = 0; i < p.length; i++) { P.push(p[i]); N.push(n[i]); } for (let i = 0; i < p.length / 3; i++) K.push(k); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('aK', new THREE.Float32BufferAttribute(K, 1)); return g;
}
// rings of points between a nose and a tail, in flat faces
function loft(nose, rings, tail) { const T = []; const a = rings[0], L = rings[rings.length - 1], n = a.length; for (let i = 0; i < n; i++) T.push(nose, a[(i + 1) % n], a[i]); for (let j = 0; j < rings.length - 1; j++) { const p = rings[j], q = rings[j + 1]; for (let i = 0; i < n; i++) { const k = (i + 1) % n; T.push(p[i], p[k], q[k], p[i], q[k], q[i]); } } for (let i = 0; i < n; i++) T.push(L[i], L[(i + 1) % n], tail); return tris(T); }
// a round tube along a curve that thins to r(t)
function tube(at, r, seg = 14, sides = 8) {
  const P = [], I = [], up = new V3(0, 1, 0), a = new V3(), b = new V3(), d = new V3(), u = new V3(), w = new V3();
  for (let i = 0; i <= seg; i++) { const t = i / seg; a.fromArray(at(Math.min(1, t + 0.01))); b.fromArray(at(Math.max(0, t - 0.01))); d.subVectors(a, b).normalize(); u.crossVectors(d, Math.abs(d.y) > 0.9 ? new V3(1, 0, 0) : up).normalize(); w.crossVectors(d, u); const c = at(t), rr = r(t); for (let k = 0; k < sides; k++) { const q = k / sides * TAU; P.push(c[0] + (u.x * Math.cos(q) + w.x * Math.sin(q)) * rr, c[1] + (u.y * Math.cos(q) + w.y * Math.sin(q)) * rr, c[2] + (u.z * Math.cos(q) + w.z * Math.sin(q)) * rr); } if (i < seg) for (let k = 0; k < sides; k++) { const p = i * sides + k, q = i * sides + (k + 1) % sides; I.push(p, q, p + sides, q, q + sides, p + sides); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
const bez = (A, B, C) => (t) => [0, 1, 2].map((i) => (1 - t) * (1 - t) * A[i] + 2 * (1 - t) * t * B[i] + t * t * C[i]);
// a long crystal: from a to b, widest a third of the way
function shard(a, b, w, th = 0.5) { const A = new V3(...a), B = new V3(...b), d = B.clone().sub(A), m = A.clone().addScaledVector(d, 0.32), u = new V3().crossVectors(d, new V3(0, 1, 0)).normalize().multiplyScalar(w), v = new V3().crossVectors(d, u).normalize().multiplyScalar(w * th); const R = [m.clone().add(u), m.clone().add(v), m.clone().sub(u), m.clone().sub(v)].map((p) => p.toArray()); return loft(a, [R], b); }
// a flat strip along points, as wide as w(t) across, lying in the plane of the wing
function strip(at, w, n = 16, lift = 0) { const T = [], side = new V3(), d = new V3(), up = new V3(0, 1, 0), row = []; for (let i = 0; i <= n; i++) { const t = i / n, c = new V3(...at(t)); d.fromArray(at(Math.min(1, t + 0.01))).sub(new V3(...at(Math.max(0, t - 0.01)))).normalize(); side.crossVectors(d, up).normalize().multiplyScalar(w(t) / 2); row.push([c.clone().add(side).toArray(), c.clone().addScaledVector(up, lift * w(t)).toArray(), c.clone().sub(side).toArray()]); } for (let i = 0; i < n; i++) { const p = row[i], q = row[i + 1]; for (let k = 0; k < 2; k++) T.push(p[k], p[k + 1], q[k + 1], p[k], q[k + 1], q[k]); } return tris(T); }
// the droplet's own blade, with the shape of it handed in
function blade(o = {}) { const n = o.n || 18, P = [], I = []; for (let i = 0; i <= n; i++) { const t = i / n, x = t * 3.5, le = o.le ? o.le(t, i) : -0.55 + 1.9 * Math.pow(t, 1.25), ch = (o.ch ? o.ch(t, i) : 0.95 * Math.pow(1 - t, 0.62) * (1 - 0.12 * t)) + 0.02, y = o.y ? o.y(t) : 0.30 * t * t, th = (o.th || 0.075) * (1 - t) + 0.008; P.push(x, y, le, x, y + th, le + ch * 0.4, x, y, le + ch, x, y - th, le + ch * 0.4); if (i < n) for (let k = 0; k < 4; k++) { const a = i * 4 + k, b = i * 4 + (k + 1) % 4; I.push(a, b, a + 4, b, b + 4, a + 4); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g; }
const tri = () => merged(frame(1, 0.021, 0.04, 0.01));
const ring = (r, t, n = 72) => new THREE.TorusGeometry(r, t, 8, n);
// ember: the droplet with a crust that bulges and cracks
function rough(g, k) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), r = Math.hypot(x, y); if (r < 0.02) continue; const a = Math.atan2(y, x), f = Math.sin(z * 6.3 + a * 3) * 0.5 + Math.sin(z * 11.1 - a * 5 + 1.3) * 0.3 + Math.sin(a * 9 + z * 2.7) * 0.2, s = 1 + k * f; p.setXY(i, x * s, y * s); } g.computeVertexNormals(); return g; }

// each shape: body, wing (the right one, the left is its mirror), halo, extras that spin, its colour, sparks off it, trail and look
export const SHAPES = {
  drop: () => ({ body: join([[lathe(dropPts(), 72), 0]]), wing: join([[blade(), 1]]), halo: tri(), core: col('#8fe8ff') }),
  crane: () => { // paper, folded. A ridge down the back, a tail and a neck that turn up, red at the tips
    const body = loft([0, 0.06, -1.2], [[[0, 0.64, -0.4], [0.8, 0, -0.3], [0, -0.52, -0.35], [-0.8, 0, -0.3]], [[0, 0.36, 0.75], [0.46, 0.02, 0.75], [0, -0.3, 0.75], [-0.46, 0.02, 0.75]]], [0, 0.06, 2.6]);
    const tail = tris([[0, 0.3, 0.8], [0.16, 0.18, 2.0], [0, 1.5, 2.9], [0, 0.3, 0.8], [-0.16, 0.18, 2.0], [0, 1.5, 2.9]]), neck = tris([[0.1, 0.4, -0.5], [0, 0.7, -0.25], [0, 1.25, -1.8], [-0.1, 0.4, -0.5], [0, 0.7, -0.25], [0, 1.25, -1.8], [0, 1.25, -1.8], [0.06, 1.15, -1.62], [0, 1.04, -2.1], [0, 1.25, -1.8], [-0.06, 1.15, -1.62], [0, 1.04, -2.1]]);
    const A = [0, 0, -0.42], C = [1.55, 0.32, 0.12], T = [3.45, 0.30, 1.3], E = [1.7, 0.04, 1.27], B = [0, 0, 1.15], F = [2.5, 0.36, 0.62];
    const wing = tris([A, C, B, C, E, B, C, F, E, F, T, E]);
    return { body: join([[body, 0, 1], [tail, 2, 1], [neck, 2, 1]]), wing: join([[wing, 1, 1]]), halo: tri(), core: col('#ffb08f', 1.25), trail: 'paper' }; },
  crystal: () => { // cut glass, eight sides. Each wing is three shards
    const pts = [[1e-4, -1.18], [0.42, -1.0], [0.74, -0.62], [0.84, -0.18], [0.70, 0.45], [0.40, 1.35], [1e-4, 2.65]].map(([r, z]) => new V2(r, z)), b = new THREE.LatheGeometry(pts, 8); b.rotateX(Math.PI / 2); b.rotateZ(Math.PI / 8);
    const wing = [[[0.1, 0, 0.0], [3.45, 0.29, 1.32], 0.26], [[0.25, 0.02, -0.1], [2.55, 0.62, 0.25], 0.2], [[0.2, -0.02, 0.25], [1.95, -0.1, 1.65], 0.17]].map(([a, c, w]) => [shard(a, c, w), 1, 1]);
    return { body: join([[b, 0, 1]]), wing: join(wing), halo: tri(), core: col('#9fe8ff', 1.4), trail: 'prism', spark: { rate: 7, c: [1.2, 1.6, 2.0], size: 0.22, life: 0.5 } }; },
  ember: () => ({ // molten Cinder: a crust with fire under it, jagged blades, and it sheds sparks
    body: join([[rough(lathe(dropPts(3.6, 0.9, 1.6, 44), 40), 0.10), 0]]), wing: join([[blade({ n: 26, th: 0.1, ch: (t, i) => 0.95 * Math.pow(1 - t, 0.62) * (1 - 0.12 * t) * (i % 2 ? 0.66 : 1), le: (t, i) => -0.55 + 1.9 * Math.pow(t, 1.25) + (i % 3 === 1 ? 0.05 : 0) }), 1]]), halo: tri(), core: col('#ff6a2a', 2.2), trail: 'fire',
    spark: { rate: 46, c: [2.6, 0.75, 0.16], size: 0.42, life: 0.75, grav: -5 } }),
  horn: () => { // the Warden's silver, with his horns swept back and blades like hooks
    const h = (s) => [tube(bez([s * 0.32, 0.38, -0.40], [s * 0.66, 1.12, -0.08], [s * 0.56, 1.36, 1.30]), (t) => 0.16 * Math.pow(1 - t, 0.8) + 0.003, 16, 8), 1];
    return { body: join([[lathe(dropPts(3.6, 0.86, 1.7, 60), 64), 0], h(1), h(-1)]), wing: join([[blade({ n: 22, le: (t) => -0.62 + 1.97 * Math.pow(t, 1.5), ch: (t) => 0.82 * Math.pow(1 - t, 0.5), y: (t) => 0.30 * t * t + 0.16 * Math.pow(t, 6) }), 2]]), halo: tri(), core: col('#ff4a26', 1.7), trail: 'steel' }; },
  gilt: () => { // gold for getting past the eye. Feathered wings, two rings that turn round you, an eye on the nose
    const arm = [[0.0, 0.0, -0.15], [2.3, 0.22, 0.25]], tips = [[0.9, 0.03, 1.45], [1.6, 0.08, 1.62], [2.3, 0.15, 1.66], [2.9, 0.22, 1.56], [3.45, 0.29, 1.32]], at = [0.1, 0.3, 0.52, 0.76, 1.0];
    const f = tips.map((c, j) => { const r = arm[0].map((v, i) => v + (arm[1][i] - v) * at[j]); return [strip((t) => r.map((v, i) => v + (c[i] - v) * t), (t) => 0.34 * Math.pow(Math.sin(Math.PI * Math.min(1, t * 0.9 + 0.1)), 0.6) + 0.01, 10, 0.12), 1, 1]; });
    f.push([strip((t) => arm[0].map((v, i) => v + (arm[1][i] - v) * t), () => 0.18, 6, 0.3), 1, 1]);
    return { body: join([[lathe(dropPts(3.6, 0.9, 1.7, 60), 64), 0]]), wing: join(f), halo: ring(1, 0.026, 64), rings: [[ring(1.34, 0.048), 0.2], [ring(1.62, 0.036, 84), 0.25]], core: col('#ffd27a', 1.8), trail: 'gold', spark: { rate: 9, c: [1.9, 1.4, 0.6], size: 0.26, life: 0.7 } }; },
  wisp: () => { // a soul. A small light with three tails that wave, and soft fins
    const tl = [0, 1, 2].map((j) => { const a = j / 3 * TAU + 0.5; return [tube((t) => [Math.cos(a + t * 1.3) * (0.22 + 0.95 * t), Math.sin(a + t * 1.3) * (0.22 + 0.95 * t), 0.5 + 3.0 * t], (t) => 0.22 * Math.pow(1 - t, 1.1) + 0.008, 18, 7), 1 + j]; });
    const fin = (c, w) => [strip((t) => [c[0] * t, c[1] * t * t, -0.25 + (c[2] + 0.25) * t], (t) => w * Math.pow(Math.sin(Math.PI * Math.min(1, t * 0.92 + 0.08)), 0.8) + 0.01, 14, 0.06), 4, 1];
    return { body: join([[lathe(dropPts(2.4, 0.78, 1.4, 40), 40), 0], ...tl]), wing: join([fin([3.45, 0.29, 1.32], 0.72), fin([2.6, 0.45, 0.55], 0.42)]), halo: tri(), core: col('#a8d8ff', 1.6), glow: 1, trail: 'soft', spark: { rate: 14, c: [0.5, 0.8, 1.2], size: 0.55, life: 1.1, grav: -2 } }; },
  stars: () => { // the river of time: a comet with the night inside it, crescent wings and a ring of points
    const cres = strip(bez([0, 0, -0.3], [2.4, 0.45, -0.55], [3.45, 0.29, 1.32]), (t) => 0.46 * Math.pow(Math.sin(Math.PI * t), 0.7) + 0.02, 22, 0.05);
    const pts = []; for (let i = 0; i < 18; i++) { const a = i / 18 * TAU, r = 1, s = i % 3 ? 0.05 : 0.1, c = [Math.cos(a) * r, Math.sin(a) * r, 0], o = [Math.cos(a) * s, Math.sin(a) * s, 0], q = [-Math.sin(a) * s, Math.cos(a) * s, 0]; pts.push([c[0] + o[0], c[1] + o[1], 0], [c[0] + q[0], c[1] + q[1], 0], [c[0] - o[0], c[1] - o[1], 0], [c[0] + o[0], c[1] + o[1], 0], [c[0] - o[0], c[1] - o[1], 0], [c[0] - q[0], c[1] - q[1], 0]); }
    return { body: join([[lathe(dropPts(4.2, 0.92, 2.2, 64), 64), 0]]), wing: join([[cres, 1, 1]]), halo: join([[ring(1, 0.012, 64), 2], [tris(pts), 2, 1]]), core: col('#9ab8ff', 1.5), trail: 'stars', spark: { rate: 16, c: [1.3, 1.4, 1.9], size: 0.22, life: 0.8 } }; }
};

// ---------- looks
const VS = (wave) => `attribute float aK; varying vec3 vP,vN,vO; varying float vK; uniform float uTime;
void main(){ vec3 p=position, n=normal; ${wave ? `if(aK>.5&&aK<3.5){ float k=smoothstep(.4,3.4,p.z)*.26; p.x+=sin(uTime*3.1-p.z*2.2+aK*2.1)*k; p.y+=cos(uTime*2.6-p.z*1.9+aK*1.3)*k; } if(aK>3.5){ p.y+=sin(uTime*3.4-p.x*1.6)*smoothstep(.5,3.4,p.x)*.14; }` : ''}
  vec4 q=modelMatrix*vec4(p,1.); vP=q.xyz; vO=p; vK=aK; vN=normalize(mat3(modelMatrix)*n); gl_Position=projectionMatrix*viewMatrix*q; }`;
// in the game a mirror sees the real sky and the real ground under you, with two looks at the ground and none of the droplet's long march
const GAME = `${HEAD}${GROUND}
vec3 SUN(){ return uSun; } vec3 SUNC(){ return uSunC; } vec3 AMB(){ return uAmb; }
vec3 env(vec3 P,vec3 R){ vec3 Q=normalize(vec3(R.x,max(R.y,.004),R.z)); vec3 c=deckRef(skyMap(Q),P,Q);
  if(R.y<.03){ float gy=land(vec2(P.x,-P.z)).x; float t=min((P.y-gy)/max(-R.y,.03),1400.); vec3 q=P+R*t; vec4 g=land(vec2(q.x,-q.z)); vec3 n=normalize(vec3(-g.y,1.,g.z)); float w=front(vec2(q.x,-q.z)); vec3 gc=mix(uSandA,uSandB,w)*(uSunC*smoothstep(-.1,.62,dot(n,uSun))*g.w+uAmb*.9); gc=fogged(gc,q-P,q.y+30.); c=mix(gc,c,smoothstep(-.06,.03,R.y)); }
  return min(c,vec3(9.))+uFlashC*uFlash*.12; }
#define OUT(c,a) gl_FragColor=vec4(c,0.)
`;
// on the Droplet screen: a soft studio, and its own tone, and a dark shape for one you have not earned yet
const STUDIO = `uniform float uTime,uLock; uniform sampler2D uTex; vec4 tx(vec2 p){ return texture2D(uTex,p); }
vec3 SUN(){ return normalize(vec3(.45,.8,.4)); } vec3 SUNC(){ return vec3(1.5,1.38,1.2); } vec3 AMB(){ return vec3(.26,.28,.38); }
vec3 env(vec3 P,vec3 R){ float y=R.y; vec3 c=mix(vec3(.07,.06,.10),vec3(.42,.40,.50),smoothstep(-.5,0.,y)); c=mix(c,vec3(1.,.88,.74),smoothstep(-.02,.06,y)*(1.-smoothstep(.06,.45,y))); c=mix(c,vec3(.20,.24,.46),smoothstep(.35,1.,y));
  c+=vec3(3.,2.7,2.2)*pow(max(dot(R,normalize(vec3(.6,.7,.45))),0.),70.)+vec3(.9,1.1,1.6)*smoothstep(.93,.99,dot(R,normalize(vec3(-.7,.25,.65)))); return c; }
vec3 tmap(vec3 c){ c=max(c,0.)*.9; c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14); return pow(clamp(c,0.,1.),vec3(1./2.2)); }
#define OUT(c,a) { vec3 _c=c; float _a=a; if(uLock>.5){ _c=vec3(.03,.03,.045)+vec3(.30,.33,.46)*pow(1.-max(dot(N,V),0.),2.); _a=1.; } gl_FragColor=vec4(tmap(_c),_a); }
`;
const COMMON = `uniform vec3 uCore,uTint; uniform float uCharge,uGone; varying vec3 vP,vN,vO; varying float vK;
float gone(){ float ed=0.; if(uGone>.5){ vec3 z=vO*2.3; float n=tx(z.xy*.31+z.z*.17).r*.6+tx(z.yz*.53+z.x*.2).g*.4-.5; float b=length((vO-vec3(.62,.34,.15))*vec2(1.,.8).xyx)-.62+n*.55; if(uGone>1.5) b=min(b,min(1.05-vO.z+n*.9,length(vO-vec3(-.7,.1,-.35))-.58+n*.5)); if(abs(vO.x)<1.3){ if(b<0.) discard; ed=1.-smoothstep(0.,.13,b); } } return ed; }
vec3 burn(float ed){ return mix(uCore,vec3(2.4,.5,.15),.6)*ed*1.4; }
float hsh(vec3 p){ return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453); }
float seam(){ return (1.-smoothstep(.012,.035,abs(vO.y)))*(1.-smoothstep(.2,1.7,vO.z))*smoothstep(-1.7,-.6,vO.z)*step(vK,.5); }
#define START float ed=gone(); vec3 V=normalize(cameraPosition-vP), N=normalize(vN); if(dot(N,V)<0.) N=-N; vec3 R=reflect(-V,N); float fr=pow(1.-max(dot(N,V),0.),5.), ndl=dot(N,SUN()), spc=max(dot(reflect(-SUN(),N),V),0.);
`;
const LOOK = {
  drop: `void main(){ START vec3 c=env(vP,R)*mix(uTint,vec3(1.),fr)*(.8+.2*N.y)+SUNC()*pow(spc,180.)*2.; c+=uCore*seam()*(1.2+uCharge*5.); OUT(c,1.); }`,
  crane: `void main(){ START
  vec3 pap=vec3(.94,.91,.85)*(.86+.18*(tx(vO.xz*1.3+vO.y*.7).r*.55+tx(vO.xy*3.7+vO.z*.9).g*.45));
  if(vK>1.5) pap=mix(pap,vec3(.95,.30,.24),smoothstep(.95,1.3,vO.y));
  if(vK>.5&&vK<1.5) pap=mix(pap,vec3(.78,.85,.98),smoothstep(1.6,3.4,vO.x)*.6);
  vec3 c=pap*(SUNC()*(max(ndl,0.)*.8+max(-ndl,0.)*.3)+AMB()*1.3+.05)+env(vP,R)*fr*.3;
  c+=uCore*(1.-smoothstep(0.,.03,abs(vO.x)))*step(vK,.5)*step(0.,vO.y)*(.5+uCharge*3.); c+=burn(ed); OUT(c,1.); }`,
  crystal: `void main(){ START
  float h=hsh(floor(N*5.+.5)); vec3 Rf=refract(-V,N,.68);
  vec3 inn=vec3(env(vP,normalize(Rf+N*.07)).r,env(vP,Rf).g,env(vP,normalize(Rf-N*.07)).b);
  vec3 c=inn*vec3(.55,.86,1.)*(.55+.35*h)+env(vP,R)*(.06+.94*fr)+SUNC()*pow(spc,300.)*(3.+4.*h);
  c+=uCore*(vK<.5?(1.-smoothstep(0.,.55,length(vO.xy))):.25)*(.3+uCharge*1.6); c+=burn(ed); OUT(c,1.); }`,
  ember: `void main(){ START
  vec2 a=vO.xz*.55+vec2(vO.y*.3,uTime*.035), b=vO.zy*1.1+vec2(-uTime*.06,vO.x*.4);
  float n=tx(a).r*.62+tx(b).g*.38, cr=max(1.-smoothstep(0.,.045,abs(n-.5)),(1.-smoothstep(0.,.03,abs(tx(b*2.3).b-.5)))*.6), pu=.75+.25*sin(uTime*5.+vO.z*3.);
  vec3 crust=vec3(.09,.065,.06)*(SUNC()*max(ndl,0.)*.9+AMB()*.9)+env(vP,R)*fr*.18;
  vec3 c=mix(crust,mix(vec3(2.4,.42,.08),vec3(3.4,1.9,.5),cr*cr)*(1.+uCharge*1.4)*pu,cr)+vec3(1.4,.3,.06)*pow(1.-max(dot(N,V),0.),2.)*.5*pu;
  c+=burn(ed); OUT(c,1.); }`,
  horn: `void main(){ START
  vec3 c=env(vP,R)*mix(vec3(.78,.82,.92),vec3(1.),fr)*(.72+.28*N.y)+SUNC()*pow(spc,240.)*2.4;
  if(vK<.5){ float d=abs(fract(vO.z*2.2+.25)-.5); c*=1.-.6*smoothstep(.45,.485,d)*step(vO.z,1.6); }
  if(vK>.5&&vK<1.5){ c*=mix(1.,.25,smoothstep(.5,1.3,vO.y)); c+=vec3(2.6,.55,.12)*smoothstep(1.1,1.34,vO.y)*(.7+uCharge*1.2); }
  c+=uCore*seam()*(1.2+uCharge*5.); c+=burn(ed); OUT(c,1.); }`,
  gilt: `void main(){ START
  vec3 g=vec3(1.,.70,.30), e=env(vP,R); vec3 c=e*mix(g*.85,vec3(1.,.92,.74),fr)*(.7+.3*N.y)+SUNC()*g*pow(spc,140.)*2.6;
  if(vK<.5){ float d=abs(fract(vO.z*1.6+.1)-.5); c*=1.-.45*smoothstep(.46,.49,d)*step(-.55,vO.z); float r=length(vO.xy), eye=1.-smoothstep(-.92,-.7,vO.z); c=mix(c,uCore*1.8,eye*(1.-smoothstep(0.,.05,abs(r-.30)))); c*=1.-eye*(1.-smoothstep(.10,.15,r))*.92; }
  if(vK>.5&&vK<1.5) c=mix(c,e*vec3(1.,.95,.88)*1.15,smoothstep(1.2,3.4,vO.x)*.65);
  if(vK>1.5) c+=g*(.55+uCharge*.8);
  c+=burn(ed); OUT(c,1.); }`,
  wisp: `void main(){ START
  float rim=pow(1.-max(dot(N,V),0.),1.6), sh=.5+.5*sin(vO.z*1.7-uTime*1.4+vK);
  vec3 cl=mix(vec3(.45,.85,1.25),vec3(.85,.55,1.3),sh); float fl=.8+.2*tx(vO.xz*.6+vec2(uTime*.07,0.)).r;
  float bd=vK<.5?1.:vK<3.5?1.-smoothstep(.8,3.6,vO.z):1.-smoothstep(1.5,3.5,vO.x)*.6;
  vec3 c=(cl*(rim*.95+.05)+uCore*(.05+uCharge*.25))*bd*fl+burn(ed)*.5; OUT(c*.9,clamp(max(max(c.r,c.g),c.b),0.,1.)); }`,
  stars: `float sp(vec3 p){ vec3 i=floor(p), f=fract(p)-.5; float h=hsh(i); vec3 o=(vec3(fract(h*13.1),fract(h*71.7),fract(h*37.3))-.5)*.6; return step(.86,h)*(1.-smoothstep(0.,.10,length(f-o)))*(.55+.45*sin(uTime*(1.5+h*3.)+h*40.)); }
  void main(){ START
  vec3 d=vO*2.6-V*1.4; float s=sp(d*1.6)+sp(d*3.1+17.)*.7+sp(d*5.3+41.)*.45;
  float nb=tx(vO.xz*.25+vO.y*.15+vec2(uTime*.004,0.)).r; vec3 c=mix(vec3(.02,.03,.11),vec3(.22,.08,.30),smoothstep(.45,.8,nb))+vec3(.05,.12,.22)*smoothstep(.55,.9,tx(vO.zy*.3).g);
  c+=vec3(1.,.95,.88)*s*2.2+env(vP,R)*fr*.5+vec3(.45,.65,1.3)*pow(1.-max(dot(N,V),0.),2.5)*.8;
  c+=uCore*(1.-smoothstep(0.,.06,abs(vO.y-.06*sin(vO.z*3.+uTime))))*step(vK,.5)*smoothstep(-1.,0.,vO.z)*(.8+uCharge*3.);
  if(vK>.5) c+=uCore*.6*(1.-smoothstep(0.,.35,abs(fract(vO.x*.5-uTime*.3)-.5)));
  c+=burn(ed); OUT(c,1.); }`
};
const TRAIL = {
  paper: 'c=uCol*a*(e*.7+smoothstep(.8,1.,e)*.9)*(.45+.55*step(.45,fract(vT.x*11.)));',
  prism: 'c=(.6+.5*cos(6.28*(vT.x*1.6+vT.y*.35+vec3(0.,.33,.67))))*uCol*.8*a*(e*e*.9+smoothstep(.75,1.,e)*1.2);',
  fire: 'c=mix(vec3(2.2,.3,.05),vec3(2.6,1.5,.4),vT.x*vT.x)*length(uCol)*.32*a*e*e*(.35+.65*step(.3,th(floor(vT.x*48.-uTime*9.))));',
  steel: 'c=mix(uCol,vec3(1.,1.,1.1)*length(uCol)*.6,smoothstep(.6,1.,e))*a*(e*e*.8+smoothstep(.8,1.,e)*1.4);',
  gold: 'c=uCol*a*(e*e*.8+smoothstep(.75,1.,e)*1.1)+uCol*step(.93,th(floor(vT.x*70.)+floor((vT.y+1.)*4.)*7.))*a*2.5;',
  soft: 'c=uCol*vT.x*vT.z*pow(e,1.5)*1.1;',
  stars: 'c=uCol*a*e*e*.45+vec3(1.,.95,.9)*step(.9,th(floor(vT.x*90.)*3.1+floor((vT.y+1.)*5.)))*(.5+.5*sin(uTime*8.+vT.x*40.))*vT.x*vT.z*1.8;'
};
const trailFS = (k) => `varying vec4 vT; uniform vec3 uCol; uniform float uTime; float th(float x){ return fract(sin(x*91.7)*4375.85); } void main(){ float e=1.-abs(vT.y), a=vT.x*vT.x*vT.z; vec3 c; ${TRAIL[k]} gl_FragColor=vec4(c,0.); }`;
export const fragment = (id, studio) => (studio ? STUDIO : GAME) + COMMON + LOOK[id];
export const vertex = (id) => VS(id === 'wisp' || MORE.wavy.includes(id));

// one shape on its own, posed with its wings open, for a picture. mats: { look, halo }
export function shape(id, look, halo) {
  const F = SHAPES[id](), g = new THREE.Group(); g.add(new THREE.Mesh(F.body, look));
  for (const d of [1, -1]) { const w = new THREE.Mesh(F.wing, look); w.scale.x = d; w.position.set(d * 0.52, 0.02, -0.1); w.rotation.z = d * 0.21; g.add(w); }
  const h = new THREE.Mesh(F.halo, halo); h.position.z = 0.5; h.scale.setScalar(1.95); g.add(h);
  const rings = (F.rings || []).map(([geo, z], i) => { const m = new THREE.Mesh(join([[geo, 2]]), look); m.position.z = z; m.rotation.x = i ? 1.0 : 0.35; g.add(m); return m; });
  g.userData = { F, rings }; return g;
}

// ---------- on the View: swaps what the droplet is made of, and keeps the colour and the finish you picked
export class Skin {
  constructor(V, mat, add) {
    this.V = V; this.mat = mat; this.add = add; this.id = 'drop'; this.made = {}; this.t = 0; this.acc = 0; this.fin = 0;
    const body = V.ship.children[0]; this.base = { bg: body.geometry, bm: body.material, wg: V.wings[0].children[0].geometry, hg: V.halo.geometry, tm: V.trails[0].m.material };
    this.extra = new THREE.Group(); V.ship.add(this.extra);
    const f = V.setFinish.bind(V); this.finish = f; V.setFinish = (i) => { this.fin = i; f(i); this.paint(); };
  }
  make(id) {
    const F = SHAPES[id](), V = this.V, side = THREE.DoubleSide, glow = F.glow ? { ...this.add, side } : { side };
    F.mat = this.mat(vertex(id), fragment(id), glow); F.tmat = this.mat(trailVS, trailFS(F.trail || 'soft'), { ...this.add, side }, { uCol: { value: new V3() } });
    F.ex = (F.rings || []).map(([geo, z], i) => { const m = new THREE.Mesh(join([[geo, 2]]), F.mat); m.position.z = z; m.frustumCulled = false; m.renderOrder = 3; m.userData.i = i; return m; });
    return F;
  }
  set(id) {
    const V = this.V, b = this.base; if (!SHAPES[id]) id = 'drop'; this.id = id; const F = id === 'drop' ? null : (this.made[id] ||= this.make(id));
    const body = V.ship.children[0]; body.geometry = F ? F.body : b.bg; body.material = F ? F.mat : b.bm;
    for (const w of V.wings) { const m = w.children[0]; m.geometry = F ? F.wing : b.wg; m.material = F ? F.mat : b.bm; }
    V.halo.geometry = F ? F.halo : b.hg; for (const T of V.trails) T.m.material = F ? F.tmat : b.tm;
    this.extra.clear(); if (F) for (const m of F.ex) this.extra.add(m);
    if (F) this.paint(); else this.finish(this.fin);
  }
  paint() { const F = this.id !== 'drop' && this.made[this.id]; if (!F) return; this.V.core = F.core.clone(); this.V.U.uCore.value.copy(F.core); }
  // every frame, after the droplet is posed: the rings turn, and some shapes shed light off their wing tips
  pose(st, dt) {
    const F = this.id !== 'drop' && this.made[this.id]; if (!F) return; this.t += dt;
    for (const m of F.ex) { const i = m.userData.i; m.rotation.set((i ? 1.0 : 0.35) + Math.sin(this.t * (0.7 + i * 0.4)) * 0.25, Math.sin(this.t * 0.5 + i) * 0.3, this.t * (i ? -0.9 : 0.6)); m.visible = this.V.halo.visible; }
    const S = F.spark; if (!S || st.hide || !(dt > 0)) return; this.acc = Math.min(this.acc + dt * S.rate, 6); const p = st.p, V = this.V, c = this._c || (this._c = new V3());
    const on = [0, 1].filter((i) => V.wings[i].visible); if (!on.length) { this.acc = 0; return; } // only off a wing you still have
    while (this.acc > 1) { this.acc--; const T = V.trails[on[Math.random() * on.length | 0]], h = T.h[0]; if (!h) break; const k = 0.6 + Math.random() * 0.6; c.set(S.c[0] * k, S.c[1] * k, S.c[2] * k); V.part(h[0], h[1], h[2], (Math.random() - 0.5) * 5, (Math.random() - 0.3) * 4, (p.vs || 0) * 0.86, c, 0, S.size * (0.6 + Math.random() * 0.6), S.life * (0.6 + Math.random() * 0.6), S.grav || 0); }
  }
}
// the later shapes (forms2.js) build from the same tools
export const kit = { V2, V3, TAU, col, dropPts, lathe, tris, join, loft, tube, bez, shard, strip, blade, tri, ring, rough };
Object.assign(SHAPES, MORE.shapes); Object.assign(LOOK, MORE.look); Object.assign(TRAIL, MORE.trail);
