// The light under water. One patch of waves is worked out here every frame, and everything reads from it: the ripples of light on the floor and on
// whatever swims there, the shafts that come down through the water, and the top of the water seen from below. So they all move together, the way they do in the sea.
//
// How the ripples are made (after Evan Wallace, "Rendering Realtime Caustics in WebGL"): a fine net is laid over the waves, every corner of it is bent
// by the water the way a ray of sun is, and drawn where that ray lands. Where the net bunches up there is more light, and where it folds over itself there is a bright line.
import * as THREE from './three.module.js';
const TAU = Math.PI * 2, V2 = THREE.Vector2, V3 = THREE.Vector3, V4 = THREE.Vector4;
export const TILE = 64; // metres the patch is across before it repeats
// each wave: whole turns across the patch both ways (so it repeats), and how steep it is
const K = [[2, 1, 0.052], [-1, 3, 0.050], [3, -2, 0.046], [4, 3, 0.044], [-5, 1, 0.042], [1, -6, 0.040], [6, 4, 0.036], [-4, 7, 0.036], [9, -2, 0.032], [3, 10, 0.030], [-11, -4, 0.028], [8, 11, 0.024], [-7, 14, 0.020], [17, 5, 0.016]];
const f = (x) => { const s = x.toFixed(5); return s.includes('.') ? s : s + '.'; };
// which way the water leans at p, on a clock t. fw is about how many metres a pixel covers, so waves finer than that are left out
export const WAVES = `vec2 wavs(vec2 p,float t,float fw){ vec2 g=vec2(0.); float a; ${K.map(([x, y, s]) => { const kx = x * TAU / TILE, ky = y * TAU / TILE, k = Math.hypot(kx, ky), w = Math.round(Math.sqrt(9.8 * k) * 0.62 * 600 / TAU) * TAU / 600; return `a=${f(s)}*(1.-smoothstep(${f(0.7 / k)},${f(2.4 / k)},fw))*cos(dot(p,vec2(${f(kx)},${f(ky)}))-t*${f(w)}); g+=vec2(${f(kx / k)},${f(ky / k)})*a;`; }).join(' ')} return g; }`;

// read by everything that includes HEAD. uUw: how far under the camera is, the water's top, how strong the shafts are, the clock. uUwE: how fast each colour is lost per metre, and how far a shaft lasts
// uUwC, uUwU: the water's own light looking level and looking up. uUwD: the way your lamp points and how bright it is
export const AQUAH = `uniform vec4 uUw,uUwE,uUwD; uniform vec3 uUwC,uUwU; uniform sampler2D uCau;
// how much sun lands at q on the way down, 1 on average. Two patches turned against each other, so it never shows that it repeats
float cauS(vec2 q,float lod){ float a=textureLod(uCau,q*.015625,lod).r, b=textureLod(uCau,mat2(.8,.6,-.6,.8)*q*.0113+.37,lod).r; return mix(a,b,smoothstep(.30,.70,ts(q*.0029).g)); }
// the light the water itself sends you from a direction
vec3 watL(vec3 d){ float u=d.y; vec3 c=mix(uUwC*vec3(.05,.12,.20),uUwC,smoothstep(-.75,.10,u)); c=mix(c,uUwU,smoothstep(-.02,.72,u)); c+=uUwU*exp(-u*u*55.)*.16; float s=max(dot(d,uSun),0.); return c+uUwU*(s*s*s*.35+pow(s,14.)*.5); }
vec3 watF(vec3 c,vec3 d,float D){ vec3 t=exp(-D*uUwE.rgb); return c*t+watL(d)*(1.-exp(-D*mix(uUwE.rgb,uUwE.bbb,.6))); }
`;
export const aquaU = (v) => ({ uUw: v(new V4()), uUwE: v(new V4(0.03, 0.0095, 0.008, 0.02)), uUwC: v(new V3()), uUwU: v(new V3()), uUwD: v(new V4(0, 0, -1, 0)), uCau: v(null) });

const cauVS = `uniform float uT; varying vec2 vO; ${WAVES}
void main(){ vec2 p=position.xy*${f(TILE)}; vec2 g=wavs(p,uT,.05); vec3 r=refract(vec3(0.,0.,-1.),normalize(vec3(-g,1.)),.7502); vec2 q=p+r.xy/max(-r.z,.1)*26.; vO=p; gl_Position=vec4(q/${f(TILE)}*2.-1.,0.,1.); }`;
const cauFS = `varying vec2 vO; uniform float uTx; void main(){ vec2 a=dFdx(vO), b=dFdy(vO); float k=abs(a.x*b.y-a.y*b.x)/(uTx*uTx); gl_FragColor=vec4(min(k,14.)); }`;

// what hangs in the water between you and things: shafts of sun cut out by the waves over your head, the glow round every lamp, and your own beam
export const uwFS = (HEAD, UNDER) => `${HEAD}${UNDER}varying vec2 v; uniform sampler2D dep; uniform mat4 uInv; uniform vec3 uCam; uniform float uSteps,uJ;
float glow(vec3 o,vec3 rd,float D,float r){ float b=dot(o,rd), a=sqrt(max(dot(o,o)-b*b,0.)+r*r); return (atan((D-b)/a)+atan(b/a))/a; } // a small lamp's light, gathered all along the ray
void main(){ float z=textureLod(dep,v,0.).r; vec4 w=uInv*vec4(v*2.-1.,z*2.-1.,1.); vec3 rd=w.xyz/w.w-uCam; float D=length(rd); rd/=D; if(z>=.99999) D=9000.;
  float j=fract(52.9829189*fract(dot(gl_FragCoord.xy+uJ*vec2(47.,17.),vec2(.06711056,.00583715)))), mu=dot(rd,uSun), L=uUw.y; vec3 col=vec3(0.);
  float R=min(D,150.); if(rd.y>.001) R=min(R,max(L-uCam.y,0.)/rd.y); vec2 sl=uSun.xz/max(uSun.y,.2)*vec2(1.,-1.);
  float a=0.,pt=0.,cn=0.; bool lamp=uUwD.w>.01; vec3 so=uDeepS.xyz-uCam;
  for(float i=0.;i<uSteps;i++){ float u=(i+j)/uSteps, t=R*u*(.35+.65*u), dt=t-pt; pt=t; vec3 p=uCam+rd*t; float dp=L-p.y; if(uUw.z>.004){ vec2 q=vec2(p.x,-p.z)+sl*dp; float c=cauS(q,max(2.6+dp*.012,log2(max(dt,.01)*8.)-.6)); c=max(c-.92,0.); c*=c*1.5; a+=c*exp(-t*uUwE.g*1.1-max(dp-(L-uCam.y),-60.)*uUwE.w)*smoothstep(1.,9.,t)*dt; }
    if(lamp){ vec3 l=p-uDeepS.xyz; float e=length(l), ca=dot(l,uUwD.xyz)/max(e,.1); if(ca>.9) cn+=smoothstep(.90,1.,ca)*smoothstep(.90,1.,ca)*1.5*exp(-e*.016)/(1.+e*e*.0009)*smoothstep(1.,7.,e)*(.45+1.1*ts(vec2(p.x+p.y*.7,p.z-p.y*.5)*.013+uTime*.004).r)*dt; } }
  col+=uSunC*mix(uWat.rgb,vec3(1.),.35)*min(a,18.)*uUw.z*(.16+.62*pow(max(mu,0.),2.)+1.2*pow(max(mu,0.),12.));
  if(lamp){ vec3 lc=mix(uDeepC,vec3(.55,.85,1.),.6); float ax=smoothstep(.80,.985,dot(rd,uUwD.xyz)); col+=lc*uUwD.w*(cn*.0050*mix(1.,.16,ax)+glow(so,rd,D,3.5)*.0011); }
  for(int i=0;i<4;i++){ vec4 o=uDeepP[i]; if(o.w<=0.) continue; vec3 q=o.xyz-uCam; col+=uDeepQ[i]*exp(-length(q)*uUwE.rgb*.8)*glow(q,rd,D,3.4)*o.w*.055; }
  gl_FragColor=vec4(min(col,vec3(12.))*uUw.x,1.); }`;

// round shapes get round shading. Every corner that sits in the same place shares one direction, unless the fold there is sharp
export function soften(g, fold = 0.35) {
  const q = g.index ? g.toNonIndexed() : g; q.computeVertexNormals(); const p = q.attributes.position.array, n = q.attributes.normal.array, m = new Map(), N = p.length / 3, ks = new Array(N); for (let i = 0; i < N; i++) { const k = ks[i] = `${Math.round(p[i * 3] * 500)},${Math.round(p[i * 3 + 1] * 500)},${Math.round(p[i * 3 + 2] * 500)}`; let l = m.get(k); if (!l) m.set(k, l = []); l.push(i); }
  const o = new Float32Array(n.length); for (let i = 0; i < N; i++) { let x = 0, y = 0, z = 0; const a = n[i * 3], b = n[i * 3 + 1], c = n[i * 3 + 2]; for (const j of m.get(ks[i])) { const e = n[j * 3], f = n[j * 3 + 1], h = n[j * 3 + 2]; if (a * e + b * f + c * h > fold) { x += e; y += f; z += h; } } const l = Math.hypot(x, y, z) || 1; o[i * 3] = x / l; o[i * 3 + 1] = y / l; o[i * 3 + 2] = z / l; } n.set(o); return q;
}
export class Aqua {
  constructor(V) {
    this.V = V; this.t = 0; const n = 140, P = [], I = [], a = -0.14, b = 1.14; for (let y = 0; y <= n; y++) for (let x = 0; x <= n; x++) P.push(a + (b - a) * x / n, a + (b - a) * y / n, 0); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = y * (n + 1) + x; I.push(i, i + 1, i + n + 1, i + 1, i + n + 2, i + n + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); const N = this.n = 512;
    this.rt = new THREE.WebGLRenderTarget(N, N, { type: THREE.HalfFloatType, format: THREE.RGBAFormat, depthBuffer: false, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter });
    this.m = new THREE.ShaderMaterial({ vertexShader: cauVS, fragmentShader: cauFS, uniforms: { uT: { value: 0 }, uTx: { value: TILE / N } }, depthTest: false, depthWrite: false, side: THREE.DoubleSide, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor });
    this.sc = new THREE.Scene(); const q = new THREE.Mesh(g, this.m); q.frustumCulled = false; this.sc.add(q); V.U.uCau.value = this.rt.texture; this.on = 0;
  }
  // the ripples, only while there is water to see them in
  draw(dt, need) { const V = this.V; this.t = (this.t + dt * Math.max(0.35, V.U.uWat2.value.y)) % 600; V.U.uUw.value.w = this.t; if (this.on && (!need || (this.n2 = (this.n2 || 0) + 1) & 1)) return; this.on = 1; /* every second frame is plenty */ const r = V.r; this.m.uniforms.uT.value = this.t; r.setRenderTarget(this.rt); r.setClearColor(0x000000, 0); r.clear(true, false, false); r.render(this.sc, V.pc); }
}
