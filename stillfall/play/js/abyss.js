// What lives in the deep, and the light down there. deep.js draws the water itself and calls in here after it.
// In any water: snow falling through it, and the droplet's own glow, which is most of the light once the sun has gone.
// In Fathom (fathom.js) only: schools of fish going round their own spot, glowing lures on the floor that open when you pass, vents with their heat going up,
// two great jellies far off in the dark, beating slowly, and the currents shown by what they carry. None of them follows you.
import * as THREE from './three.module.js';
import { HEAD, UNDER, SURGE } from './shaders.js';
import { amp, height } from './terrain.js';
import { pathX, rng } from './course.js';
import { WORLDS, DEEP } from './worlds.js';
import { BASE, currents, vents } from './fathom.js';
import { soften } from './aqua.js';
import { Big } from './abyssbig.js'; // the big shapes in the dark
import { DeepSound } from './deepsnd.js';

const V3 = THREE.Vector3, V4 = THREE.Vector4, TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ss = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
const col = (h, k = 1) => { const c = new THREE.Color(h); return new V3(c.r * k, c.g * k, c.b * k); };
const W = WORLDS[DEEP];
// what the schools are: [body, glow] in the sun, the twilight and the dark
const SCH = [['#cfe4f2', '#bff4ff'], ['#1c3c78', '#4af0ff'], ['#2a1240', '#ff4ad2']];
// what the lures glow: cold green, blue, and a violet one now and then
const LURE = ['#5affc8', '#4ab8ff', '#c47aff'], LC = LURE.map((c) => col(c));

// ---- shapes. Every corner knows what it is (aK), how far along it is (aH), and one number for its part (aA)
function mk(list) {
  const P = [], N = [], K = [], H = [], A = [];
  for (const [g0, k, h, a = 0] of list) { const g = soften(g0); const p = g.attributes.position.array, n = g.attributes.normal.array; for (let i = 0; i < p.length; i += 3) { P.push(p[i], p[i + 1], p[i + 2]); N.push(n[i], n[i + 1], n[i + 2]); K.push(k); H.push(typeof h === 'function' ? h(p[i], p[i + 1], p[i + 2]) : h); A.push(a); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('aK', new THREE.Float32BufferAttribute(K, 1)); g.setAttribute('aH', new THREE.Float32BufferAttribute(H, 1)); g.setAttribute('aA', new THREE.Float32BufferAttribute(A, 1)); return g;
}
const tube = (pts, r0, r1, n = 16, rs = 5) => { const c = new THREE.CatmullRomCurve3(pts), g = new THREE.TubeGeometry(c, n, 1, rs, false), p = g.attributes.position, L = pts.length; for (let i = 0; i <= n; i++) { const t = i / n, o = c.getPointAt(t), r = r0 + (r1 - r0) * t; for (let j = 0; j <= rs; j++) { const k = i * (rs + 1) + j; p.setXYZ(k, o.x + (p.getX(k) - o.x) * r, o.y + (p.getY(k) - o.y) * r, o.z + (p.getZ(k) - o.z) * r); } } return g; };
function glint() { // a fish, nose to +z and a little over one long: a deep flat body, a forked tail, fins above and below and at its sides, and eyes that sit in its head
  const n = 14, m = 10, P = [], I = [], hi = (t) => 0.185 * Math.sin(Math.PI * Math.min(1, t ** 0.62 * 0.93 + 0.02)) ** 0.85 + 0.012, mid = (t) => 0.02 * Math.sin(t * 3) - 0.012;
  for (let i = 0; i <= n; i++) { const t = i / n, h = hi(t), w = h * (0.46 - 0.16 * t); for (let j = 0; j <= m; j++) { const a = j / m * TAU, y = Math.cos(a); P.push(Math.sin(a) * w, y * h * (y < 0 ? 1.12 : 0.95) + mid(t), 0.52 - t * 0.96); if (i < n && j < m) { const v = i * (m + 1) + j; I.push(v, v + m + 1, v + 1, v + 1, v + m + 1, v + m + 2); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); const at = (x, y, z) => clamp((0.52 - z) / 1.3, 0, 1), out = [[g, 0, at]];
  const fin = (pts, tri, k) => { const f = new THREE.BufferGeometry(); f.setAttribute('position', new THREE.Float32BufferAttribute(pts.flat(), 3)); f.setIndex(tri); f.computeVertexNormals(); out.push([f, 2, at, k]); };
  fin([[0, 0, -0.40], [0, 0.07, -0.52], [0, 0.27, -0.78], [0, 0.06, -0.62], [0, -0.07, -0.52], [0, -0.27, -0.78], [0, -0.06, -0.62]], [0, 1, 3, 1, 2, 3, 0, 6, 4, 4, 6, 5, 0, 3, 6], 0);
  fin([[0, hi(0.3) * 0.9, 0.22], [0, 0.30, 0.02], [0, 0.24, -0.10], [0, hi(0.7) * 0.8, -0.16]], [0, 1, 2, 0, 2, 3], 0); fin([[0, -hi(0.55) * 1.0, -0.02], [0, -0.27, -0.16], [0, -hi(0.8) * 0.9, -0.24]], [0, 1, 2], 0);
  for (const d of [-1, 1]) { fin([[d * 0.06, -0.05, 0.20], [d * 0.20, -0.12, 0.05], [d * 0.17, -0.15, 0.00], [d * 0.055, -0.10, 0.12]], [0, 1, 2, 0, 2, 3], d); out.push([new THREE.SphereGeometry(0.036, 9, 7).translate(d * 0.052, 0.035, 0.365), 1, 0, d]); }
  return mk(out);
}
function lure() { // a dome on the floor with petals closed over its top, and a stalk with a lamp on it. Up is +y, it leans to +x
  const out = [[new THREE.SphereGeometry(1.4, 28, 12, 0, TAU, 0, Math.PI / 2).scale(1, 0.72, 1), 0, (x, y) => y]];
  for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + 0.2, g = new THREE.PlaneGeometry(1.35, 2.1, 6, 12), p = g.attributes.position; for (let j = 0; j < p.count; j++) { const y = p.getY(j) + 1.05, x = p.getX(j), t = y / 2.1; p.setXYZ(j, x * (0.55 + 0.75 * t - 1.22 * t * t * t) , y + Math.cos(x * 5) * 0.05 * t, -0.42 * t * t - 0.55 * x * x * (0.4 + t) + Math.sin(x * 11) * 0.03 * t); } g.rotateX(-0.55).rotateY(Math.PI / 2 - a).translate(Math.cos(a) * 1.2, 0.32, Math.sin(a) * 1.2); out.push([g, 3, (x, y) => clamp((y - 0.3) / 2, 0, 1), a]); }
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, g = new THREE.ConeGeometry(0.1, 0.55, 5).rotateZ(-0.5).rotateY(-a).translate(Math.cos(a) * 0.85, 0.75, Math.sin(a) * 0.85); out.push([g, 4, 0.5]); }
  out.push([tube([new V3(0, 0.7, 0), new V3(0.25, 3, 0.1), new V3(1.1, 5.6, 0.3), new V3(1.9, 7.3, 0.2), new V3(1.75, 8.1, 0.1)], 0.17, 0.05, 40, 9), 2, (x, y) => clamp(y / 8.1, 0, 1)]);
  out.push([new THREE.SphereGeometry(0.46, 24, 18).scale(0.86, 1.16, 0.86).translate(1.75, 8.45, 0.1), 1, 1]); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU, c = Math.cos(a), s = Math.sin(a); out.push([tube([new V3(1.75, 7.95, 0.1), new V3(1.75 + c * 0.42, 8.15, 0.1 + s * 0.42), new V3(1.75 + c * 0.5, 8.6, 0.1 + s * 0.5), new V3(1.75 + c * 0.24, 9.02, 0.1 + s * 0.24)], 0.05, 0.02, 14, 6), 2, 1]); } // the lamp hangs in a cage of five fingers
  return mk(out);
}
function vent() { // a chimney of black rock, one unit high and one across, a mouth of heat on top and a ring of worms round its foot
  const R = rng(91), out = []; const st = [[0, 0.32, 1.0, 0.82], [0.3, 0.57, 0.86, 0.62], [0.55, 0.81, 0.68, 0.5], [0.79, 1.0, 0.54, 0.42]];
  for (const [a, b, r0, r1] of st) { const g = new THREE.CylinderGeometry(r1, r0, b - a, 26, 7, true), p = g.attributes.position; for (let j = 0; j < p.count; j++) { const x = p.getX(j), z = p.getZ(j), y = p.getY(j), an = Math.atan2(z, x), k = 1 + 0.13 * Math.sin(an * 3 + y * 9 + a * 20) * Math.sin(y * 17 + a * 7) + 0.09 * Math.sin(an * 7 - y * 13 + a * 31) + 0.05 * Math.sin(an * 13 + y * 37); p.setX(j, x * k); p.setZ(j, z * k); } g.translate((R() - 0.5) * 0.1, (a + b) / 2, (R() - 0.5) * 0.1); out.push([g, 0, (x, y) => y]); }
  out.push([new THREE.TorusGeometry(0.44, 0.1, 5, 14).rotateX(Math.PI / 2).translate(0, 1, 0), 1, 1], [new THREE.CircleGeometry(0.42, 12).rotateX(-Math.PI / 2).translate(0, 0.97, 0), 1, 1.2]);
  for (let i = 0; i < 6; i++) { const a = R() * TAU, g = new THREE.IcosahedronGeometry(0.3 + R() * 0.35, 2).translate(Math.cos(a) * 1.1, 0.05, Math.sin(a) * 1.1); out.push([g, 6, 0]); }
  for (let i = 0; i < 16; i++) { const a = R() * TAU, k = 1.15 + R() * 1.2, h = 0.8 + R() * 1.8, g = new THREE.CylinderGeometry(0.06, 0.09, h, 8, 3, true).translate(Math.cos(a) * k, h / 2, Math.sin(a) * k); out.push([g, 2, (x, y) => y / h]); out.push([new THREE.SphereGeometry(0.15, 10, 8).scale(1, 1.5, 1).translate(Math.cos(a) * k, h + 0.08, Math.sin(a) * k), 5, 1]); }
  return mk(out);
}
function drifter() { // the great jelly: a bell with ribs in it that beats, a hem of lamps, four frilled arms down the middle and a skirt of long threads. Up is +y, about one unit across and six long
  const out = [], n = 26, m = 64, P = [], I = [], H = [], prof = (t) => { const a = t * 1.72; return [0.60 * Math.sin(a) ** 0.86 * (1 - 0.10 * Math.max(0, a - 1.35)), 0.62 * Math.cos(a) + 0.42]; };
  const bell = (k, lo) => { const p = [], ix = []; for (let i = 0; i <= n; i++) { const t = i / n, [r, y] = prof(t); for (let j = 0; j <= m; j++) { const a = j / m * TAU, sc = t > 0.9 ? 1 + (t - 0.9) * 0.5 * Math.cos(a * 16) : 1; p.push(Math.cos(a) * r * k * sc, lo + y * k, Math.sin(a) * r * k * sc); if (i < n && j < m) { const v = i * (m + 1) + j; ix.push(v, v + 1, v + m + 1, v + 1, v + m + 2, v + m + 1); } } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); return g; };
  const down = (x, y) => clamp((1.04 - y) / 0.72, 0, 1); out.push([bell(1, 0), 0, down, 0], [bell(0.80, 0.03), 0, down, 1]);
  const [er, ey] = prof(1); for (let k = 0; k < 32; k++) { const a = k / 32 * TAU; out.push([new THREE.SphereGeometry(0.0085 + 0.004 * (k % 2), 8, 6).translate(Math.cos(a) * er * 1.03, ey - 0.005, Math.sin(a) * er * 1.03), 1, 1, k]); }
  for (let k = 0; k < 4; k++) { const a = k / 4 * TAU + 0.4; out.push([new THREE.TorusGeometry(0.105, 0.030, 8, 26).scale(1, 0.8, 1).rotateX(Math.PI / 2).rotateY(-a).translate(Math.cos(a) * 0.2, 0.66, Math.sin(a) * 0.2), 4, 0.5, k]); }
  for (let k = 0; k < 40; k++) { const a = k / 40 * TAU, L = 2.6 + 2.8 * Math.abs(Math.sin(k * 2.4)), c = Math.cos(a) * er, d = Math.sin(a) * er; out.push([tube([new V3(c, ey, d), new V3(c * 1.03, ey - L * 0.3, d * 1.03), new V3(c * 0.98, ey - L * 0.65, d * 0.98), new V3(c * 0.9, ey - L, d * 0.9)], 0.0075, 0.0012, 30, 4), 2, (x, y) => clamp((ey - y) / 5.4, 0, 1), k]); }
  for (let k = 0; k < 4; k++) { const a = k / 4 * TAU + 0.4, L = 3.3 + 0.5 * (k % 3), g = new THREE.PlaneGeometry(1, L, 8, 90), p = g.attributes.position; for (let j = 0; j < p.count; j++) { const t = clamp((L / 2 - p.getY(j)) / L, 0, 1), u = p.getX(j) * 2, w = 0.15 * (1 - t) ** 0.8 * (0.55 + 0.45 * Math.min(1, t * 6)), fr = u * u; p.setXYZ(j, u * w * (1 + 0.25 * Math.sin(t * 60 + k)), 0.62 - t * L, fr * w * 0.75 * Math.sin(t * 74 + u * 2 + k * 2) + 0.03 * Math.sin(t * 9 + k)); } g.computeVertexNormals(); g.rotateY(-a + 0.6).translate(Math.cos(a) * 0.09, 0, Math.sin(a) * 0.09); out.push([g, 3, (x, y) => clamp((0.62 - y) / L, 0, 1), k]); }
  return mk(out);
}

// ---- shaders
const glintVS = `${HEAD}${UNDER}attribute vec4 iA,iB; attribute float aK,aH,aA; varying vec3 vP,vN; varying float vK,vH; varying vec4 vB; varying vec3 vL;
void main(){ vL=position; float a=iA.w+uTime*iB.y, r=iB.x; vec3 c=iA.xyz+vec3(cos(a)*r,sin(a*2.+iA.w*3.)*r*.16,-sin(a)*r*.62);
  vec3 f=normalize(vec3(-sin(a)*r,cos(a*2.+iA.w*3.)*r*.32,-cos(a)*r*.62)*sign(iB.y));
  vec3 d=c-uDeepS.xyz; float l=length(d); c+=d/max(l,.01)*max(0.,15.-l)*.9; // they give you room
  vec3 sd=normalize(cross(vec3(0.,1.,0.),f)), up=cross(f,sd); vec3 p=position*iB.z;
  float t=uTime*(5.+abs(iB.y)*4.)+iA.w*7.; p.x+=sin(t*1.7-aH*3.4)*(.02+aH*aH*.17)*iB.z; if(aK>1.5&&abs(aA)>.5) p.y+=sin(t*1.1)*.05*iB.z*(abs(position.x)-.05)*6.; // it swims from its tail
  vP=c+sd*p.x+up*p.y+f*p.z; vN=sd*normal.x+up*normal.y+f*normal.z; vK=aK; vH=aH; vB=iB; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`;
const glintFS = `${HEAD}${UNDER}uniform vec3 uGa[3],uGb[3]; varying vec3 vP,vN,vL; varying float vK,vH; varying vec4 vB;
void main(){ vec3 rp=vP-cameraPosition, V=-normalize(rp), N=normalize(vN); if(!gl_FrontFacing) N=-N; int i=int(floor(vB.w+.02)); vec3 a=uGa[i], b=uGb[i];
  // dark along the back, bright on the belly, a stripe down the side and small scales that catch the light; the deep ones carry a row of lamps along the belly
  float px=length(fwidth(vL)), y=vL.y*5.2, sc=.5+.5*sin(vL.z*95.+sin(vL.y*95.)*1.6), fine=smoothstep(.02,.004,px); vec3 al=mix(mix(a*1.05,vec3(.86,.90,.92),i==0?.55:.12),a*(i==0?vec3(.20,.30,.36):vec3(.35)),smoothstep(-.12,.42,y)); al*=1.-.35*smoothstep(.10,.03,abs(y-.10))*step(vK,.5); al*=mix(1.,.80+.4*sc,fine*step(vK,.5));
  if(vK>1.5) al*=.75+.35*sin(vL.y*150.+vL.z*60.)*fine; float gill=smoothstep(.012,.0,abs(vL.z-.27+vL.y*vL.y*1.6))*step(vK,.5)*fine; al*=1.-.5*gill;
  float nl=max(dot(N,uSun),0.)*.7+.3, fr=pow(1.-abs(dot(N,V)),3.); vec3 H=normalize(V+uSun); vec3 c=al*(uSunC*nl*.6+uAmb*1.1)+uSunC*pow(max(dot(N,H),0.),30.)*(i==0?.55:.2)*step(vK,.5)*(.4+.6*sc)*uDeep.x; c=underL(c,vP,N,al)+uUwU*(al+.02)*(max(N.y,0.)*.8+.25+fr*1.4);
  if(vK>.5&&vK<1.5){ float r=length(vL.yz-vec2(.035,.365)); c=r<.017?vec3(.004):mix(al*.3,vec3(.75,.72,.50)*(uAmb+uSunC*.4),smoothstep(.034,.026,r)); c+=pow(max(dot(N,H),0.),120.)*uSunC*uDeep.x; }
  if(i>0){ vec2 q=vec2(vL.z*15.,vL.y+.095+.05*smoothstep(-.1,-.45,vL.z)); float d=length(vec2(fract(q.x)-.5,q.y*15.)); c+=b*step(vK,.5)*smoothstep(.34,.10,d)*step(-.36,vL.z)*step(vL.z,.30)*(1.6+.9*sin(uTime*2.+vL.z*8.)); c+=b*fr*.05+a*uDeep.y*.10*(.6+.4*N.y); }
  gl_FragColor=vec4(fogged(c,rp,vP.y+30.),0.); }`;
const lureVS = `${HEAD}${UNDER}attribute vec4 iP,iS; attribute float aK,aH,aA; varying vec3 vP,vN,vL; varying float vK,vH; varying vec4 vS;
void main(){ vec3 p=position, n=normal; float rx=iS.y, t=uTime*.7+iS.z;
  if(aK>2.5&&aK<3.5){ vec3 r=vec3(cos(aA),0.,sin(aA)), h=r*1.2+vec3(0.,.32,0.); vec3 v=p-h; float vr=dot(v,r), vy=v.y, th=rx*1.15+sin(t*1.3+aA)*.04; float c=cos(th), s=sin(th); vec3 tg=v-r*vr-vec3(0.,vy,0.);
    p=h+tg+r*(vr*c+vy*s)+vec3(0.,vy*c-vr*s,0.); float nr=dot(n,r), ny=n.y; n=n-r*nr-vec3(0.,ny,0.)+r*(nr*c+ny*s)+vec3(0.,ny*c-nr*s,0.); } // the petals open
  if(aK>.5&&aK<2.5){ float k=aK<1.5?1.:aH*aH; p.x+=(sin(t)*.5-rx*1.6)*k; p.z+=cos(t*.8)*.35*k; p.y-=rx*.8*k; } // the stalk sways, and pulls back when it opens
  float cy=cos(iP.w), sy=sin(iP.w); p*=iS.x; p.xz=mat2(cy,-sy,sy,cy)*p.xz; n.xz=mat2(cy,-sy,sy,cy)*n.xz;
  vP=iP.xyz+p; vN=n; vL=position; vK=aK; vH=aH; vS=iS; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`;
const lureFS = `${HEAD}${UNDER}uniform sampler2D uHid; uniform vec3 uLc[3]; varying vec3 vP,vN,vL; varying float vK,vH; varying vec4 vS;
float h3(vec3 p){ return fract(sin(dot(floor(p),vec3(12.9898,78.233,37.719)))*43758.5453); }
void main(){ vec3 rp=vP-cameraPosition, V=-normalize(rp), N=normalize(vN); if(!gl_FrontFacing) N=-N; vec3 L=uLc[int(floor(vS.w+.02))]; float rx=vS.y, br=.55+.45*sin(uTime*1.7+vS.z*5.);
  vec3 al=vK<.5?vec3(.16,.05,.09):vK>2.5&&vK<3.5?mix(vec3(.30,.07,.12),vec3(.75,.32,.4),vH):vK>4.5?vec3(.5,.1,.1):vec3(.12,.08,.1);
  float nl=max(dot(N,uSun),0.)*.7+.3; float gr=tx(vL.xy*.31+vL.z*.27).r*.6+tx(vL.zx*.9).g*.4; al*=.55+.9*gr; vec3 c=al*(uSunC*nl*.6+uAmb*1.1)*mix(.5,1.,clamp(vL.y*.6,0.,1.)); c=underL(c,vP,N,al); float rm=pow(1.-abs(dot(N,V)),2.5); c+=(al*1.4+L*.05)*rm*(uUwU*.8+L*.22*br+uDeepC*uDeep.y*.05);
  vec4 pt=texture2D(uHid,vK<.5?vec2(atan(vL.z,vL.x)*.32,vL.y*.21):vec2(vL.x+vL.z,vL.y)*.16); float dots=vK<.5||vK>2.5&&vK<3.5?smoothstep(.16,.50,pt.r)*smoothstep(.70,.80,pt.g)*(.35+.65*pow(.5+.5*sin(uTime*1.6+pt.g*40.),2.))*.8:0.; // little lights all over it, slow
  if(vK>.5&&vK<1.5) { float f=max(dot(N,V),0.); c+=mix(L,vec3(1.),.35*f*f*f)*(.22+1.9*f*f*(.75+.5*tx(vL.xy*.7+vL.z*.5).g))*(1.+1.5*rx)*br*(1.+4.*rx); }
  c+=L*dots*(.25+1.6*rx); if(vK>3.5&&vK<4.5) c+=L*rx*2.6; if(vK>2.5&&vK<3.5) c+=L*rx*rx*(1.-vH)*.9*pow(max(dot(N,V),0.),.5);
  gl_FragColor=vec4(fogged(c,rp,vP.y+30.),0.); }`;
const ventVS = `${HEAD}${UNDER}attribute vec4 iP,iS; attribute float aK,aH,aA; varying vec3 vP,vN,vL; varying float vK,vH; varying vec4 vS;
void main(){ vec3 p=position, n=normal; if(aK>1.5){ p.xz*=iS.y; if(aK<2.5){ p.x+=sin(uTime*1.3+p.z*3.+iS.w)*aH*aH*.12; } else p.x+=sin(uTime*1.3+p.z*3.+iS.w)*.12; } else { p.xz*=iS.y; p.y*=iS.x; n=normalize(n*vec3(iS.x,iS.y,iS.x)); }
  float cy=cos(iP.w), sy=sin(iP.w); p.xz=mat2(cy,-sy,sy,cy)*p.xz; n.xz=mat2(cy,-sy,sy,cy)*n.xz; vP=iP.xyz+p; vN=n; vL=p; vK=aK; vH=aH; vS=iS; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`;
const ventFS = `${HEAD}${UNDER}varying vec3 vP,vN,vL; varying float vK,vH; varying vec4 vS;
void main(){ vec3 rp=vP-cameraPosition, N=normalize(vN); if(!gl_FrontFacing) N=-N; float hot=vS.z, fl=.75+.25*sin(uTime*7.+vS.w*9.+vL.y*.4)*sin(uTime*3.1+vS.w);
  float g=tx(vec2(atan(vL.z,vL.x)*.3,vL.y*.05)+vS.w).r; vec3 al=vK<.5||vK>5.5?mix(vec3(.05,.045,.05),vec3(.16,.12,.1),g):vK>1.5&&vK<2.5?vec3(.85,.8,.72):vec3(.2,.05,.04);
  { vec3 q=vL*.42; vec2 u=vec2(atan(vL.z,vL.x)*1.3,vL.y*.16+vS.w); float a=tx(u).r, b=tx(u*3.1+.3).g, e=tx(u*7.7).b; if(vK<.5||vK>5.5){ vec3 Tn=normalize(cross(vec3(0.,1.,.01),N)); N=normalize(N+Tn*((a-tx(u+vec2(.02,0.)).r)*5.+(b-tx(u*3.1+.3+vec2(.03,0.)).g)*2.2)+vec3(0.,1.,0.)*((a-tx(u+vec2(0.,.02)).r)*4.+(e-.5)*.35)); al*=.45+1.1*b*e+.35*a; al=mix(al,vec3(.42,.30,.10),smoothstep(.58,.78,a*.6+e*.5)*.55); } } // crusted rock, with sulphur in the hollows
  vec3 c=al*(uSunC*(max(dot(N,uSun),0.)*.6+.3)+uAmb); c=underL(c,vP,N,al);
  vec3 heat=vec3(1.,.36,.08); if(vK<.5) { float ck=smoothstep(.07,.0,abs(tx(vec2(atan(vL.z,vL.x)*.55,vL.y*.11)+vS.w).g-.5)); c+=heat*(pow(vH,5.)*.9*smoothstep(.62,.4,g)+ck*(.10+pow(vH,2.)*2.2))*hot*fl; } // the heat shows in the cracks near the top
  if(vK>.5&&vK<1.5) c+=heat*hot*fl*(vH>1.1?5.:2.2); if(vK>4.5&&vK<5.5) c+=vec3(1.,.15,.12)*(.8+.4*sin(uTime*2.+vL.x*9.))*.9; // the mouth, and red tips on the worms
  gl_FragColor=vec4(fogged(c,rp,vP.y+30.),0.); }`;
// these glow by themselves and add up, so they need no light. How much of them the water lets through, by distance
const FADE = `float seen(vec3 rp){ float D=length(rp); return exp(-pow(D*uFog,1.35))*exp(-D*.0011*uMist*.5); }`;
const driftVS = `${HEAD}attribute vec4 iP,iS; attribute float aK,aH,aA; varying vec3 vP,vN,vL; varying float vK,vH,vA; varying vec4 vS;
void main(){ vL=position; vec3 p=position, n=normal; float t=uTime*.6+iS.y;
  float be=sin(t*1.5), beat=be*(.75-.25*be); // the bell beats: it draws in quickly and opens slowly, and everything that hangs from it follows a little later
  if(aK<1.5||aK>3.5){ float k=aK<1.5&&aK>.5?1.:aK>3.5?.15:aH; p.xz*=1.-beat*.13*k*k; p.y+=beat*.055*(1.-k*.4)-abs(beat)*.02*k; }
  else { float hm=aK<2.5?1.:.25, lag=sin(t*1.5-aH*5.), w=aH; p.xz*=1.-lag*(.75-.25*lag)*.13*hm*(1.-w*.6); p.y+=beat*.04; p.x+=(sin(t*.55-w*5.+aA*.35)*.42+sin(t*1.1-w*11.+aA)*.07)*w; p.z+=(cos(t*.47-w*4.2+aA*.3)*.36+cos(t*.9-w*9.+aA*1.7)*.07)*w; }
  float cy=cos(iP.w), sy=sin(iP.w); p.xz=mat2(cy,-sy,sy,cy)*p.xz; n.xz=mat2(cy,-sy,sy,cy)*n.xz;
  vP=iP.xyz+p*iS.x; vN=n; vK=aK; vH=aH; vA=aA; vS=iS; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`;
const driftFS = `${HEAD}${FADE}
#define TWO_PI 6.2831853
uniform vec3 uDa,uDb; varying vec3 vP,vN,vL; varying float vK,vH,vA; varying vec4 vS;
void main(){ vec3 rp=vP-cameraPosition, V=-normalize(rp), N=normalize(vN); float fr=pow(1.-abs(dot(N,V)),2.2), t=uTime*.6+vS.y;
  float an=atan(vL.z,vL.x), wave=pow(.5+.5*sin(vH*7.-t*2.4),6.), ribs=pow(.5+.5*cos(an*16.),18.), net=smoothstep(.62,.80,tx(vec2(an*.9,vH*.8)).r)*smoothstep(.15,.5,vH); vec3 c;
  if(vK<.5) c=uDa*(fr*.55+.035)*(vA>.5?.5:1.)+(uDa*.35+uDb*wave*1.1)*ribs*smoothstep(.06,.3,vH)*(vA>.5?.6:.45)+uDa*net*.10+uDb*smoothstep(.93,1.,vH)*.35;
  else if(vK<1.5) c=uDb*(.9+2.6*pow(.5+.5*sin(vA*.7854-t*3.),4.));
  else if(vK<2.5) c=(uDa*.30+uDb*pow(.5+.5*sin(vH*26.-t*3.+vA),10.)*1.3)*(1.-vH*.75);
  else if(vK<3.5) c=(uDa*(fr*.30+.05)+uDb*(wave*.22+.05)*(.5+.5*fr))*(1.-vH*.7)*(.7+.6*tx(vec2(vH*6.,vA*.3+vL.x)).g);
  else c=mix(uDa,vec3(.95,.55,1.),.65)*(fr*.5+.20)*(.8+.2*sin(t*1.5));
  gl_FragColor=vec4(c*seen(rp)*vS.z,0.); }`;
// points of light that add up: snow, the droplet's halo, what the currents carry, the vents' smoke
const snowVS = `${HEAD}${UNDER}${SURGE}attribute vec4 iR; uniform vec4 uB; varying vec2 vU; varying float vA,vL;
void main(){ vU=position.xy; vec3 B=vec3(70.,46.,70.), cm=uB.xyz; float t=uTime; vec3 o=iR.xyz*B+vec3(sin(t*.3+iR.w*40.)*1.5,-t*(.35+iR.w*.5),cos(t*.23+iR.w*30.)*1.5);
  vec3 P=cm+(fract((o-cm)/B)-.5)*B; P+=surge(P,uB.w-P.y)*1.6; /* it rocks with the waves, and shows best where a shaft of sun goes through it */ vec3 d=(P-cm)/(B*.5); float edge=1.-smoothstep(.6,1.,max(abs(d.x),max(abs(d.y),abs(d.z)))); vA=edge*step(P.y,uB.w-.5)*smoothstep(1.5,5.,length(P-cameraPosition));
  float l=length(P-uDeepS.xyz); vL=uDeep.y*exp(-l*.07)*3.+uDeep.x*(.03+.16*max(cauS(vec2(P.x,-P.z)+vec2(uSun.x,-uSun.z)/max(uSun.y,.25)*(uB.w-P.y),2.4)-.95,0.)); vec4 v=viewMatrix*vec4(P,1.); v.xy+=position.xy*(.022+iR.w*.04); gl_Position=projectionMatrix*v; }`;
const snowFS = `${HEAD}uniform vec3 uCol; varying vec2 vU; varying float vA,vL; void main(){ float r=length(vU); if(r>1.) discard; float a=smoothstep(1.,.2,r); gl_FragColor=vec4(mix(uCol*.6,vec3(.9,.95,1.),.4)*a*vA*vL,0.); }`;
const haloVS = `${HEAD}${UNDER}varying vec2 vU; void main(){ vU=position.xy; vec4 v=viewMatrix*vec4(uDeepS.xyz,1.); v.xy+=position.xy*(2.5+uDeep.y*3.5); v.z+=1.; gl_Position=projectionMatrix*v; }`;
const haloFS = `${HEAD}${UNDER}varying vec2 vU; void main(){ float r=length(vU); float a=exp(-r*r*4.5)*.5+exp(-r*r*30.)*.25; gl_FragColor=vec4(mix(uDeepC,vec3(.5,.85,1.),.5)*a*uDeep.y*.22*smoothstep(1.,.7,r),0.); }`;
const streakVS = `${HEAD}${FADE}attribute vec4 iP,iD; varying vec2 vU; varying float vA;
void main(){ vU=position.xy; vec3 P=iP.xyz, d=iD.xyz; vec3 rp=P-cameraPosition; vec3 s=normalize(cross(d,rp)); vec3 Q=P+d*position.y*iD.w+s*position.x*.16; vA=iP.w*seen(rp); gl_Position=projectionMatrix*viewMatrix*vec4(Q,1.); }`;
const streakFS = `uniform vec3 uCol; varying vec2 vU; varying float vA; void main(){ float a=(1.-abs(vU.x))*(1.-vU.y*vU.y); gl_FragColor=vec4(uCol*a*vA,0.); }`;
const smokeVS = `${HEAD}${FADE}${UNDER}attribute vec4 iV,iR; varying vec2 vU; varying float vA,vT,vL;
void main(){ vU=position.xy; float t=fract(uTime*(.05+.04*iR.x)+iR.y), H=70.+iR.z*60.; vec3 P=iV.xyz+vec3((iR.z-.5)*2.+sin(uTime*.4+iR.w*20.)*t*7.,t*H,(iR.w-.5)*2.+cos(uTime*.3+iR.x*20.)*t*7.);
  vT=t; vec3 rp=P-cameraPosition; vA=iV.w*smoothstep(0.,.05,t)*(1.-t)*seen(rp); float l=length(P-uDeepS.xyz); vL=uDeep.y*exp(-l*.05)*2.; vec4 v=viewMatrix*vec4(P,1.); v.xy+=position.xy*(.6+t*7.); gl_Position=projectionMatrix*v; }`;
const smokeFS = `varying vec2 vU; varying float vA,vT,vL; void main(){ float r=length(vU); if(r>1.) discard; float a=pow(1.-r,2.); vec3 c=mix(vec3(1.,.4,.1)*2.2,vec3(.1,.12,.16),smoothstep(.0,.22,vT))+vec3(.35,.5,.6)*vL; gl_FragColor=vec4(c*a*vA*.22,0.); }`;

// a soft light: the lures' lamps, the vents' mouths, and the seeds of the schools, so they show from far off across the dark
const sprVS = `${HEAD}${FADE}attribute vec4 iP,iC; varying vec2 vU; varying vec4 vC; void main(){ vU=position.xy; vec3 rp=iP.xyz-cameraPosition; vC=vec4(iC.rgb*iC.a*seen(rp),0.); vec4 v=viewMatrix*vec4(iP.xyz,1.); v.xy+=position.xy*iP.w; gl_Position=projectionMatrix*v; }`;
const sprFS = `varying vec2 vU; varying vec4 vC; void main(){ float r=length(vU); if(r>1.) discard; float e=1.-r*r, a=(exp(-r*r*7.)*.42+exp(-r*r*44.)*.6)*e*e; gl_FragColor=vec4(vC.rgb*a,0.); }`;
const seedVS = `${HEAD}${FADE}${UNDER}attribute vec4 iA,iB; uniform vec3 uGb[3]; varying vec2 vU; varying vec4 vC;
void main(){ vU=position.xy; float a=iA.w+uTime*iB.y, r=iB.x; vec3 c=iA.xyz+vec3(cos(a)*r,sin(a*2.+iA.w*3.)*r*.16,-sin(a)*r*.62); vec3 d=c-uDeepS.xyz; float l=length(d); c+=d/max(l,.01)*max(0.,15.-l)*.9;
  vec3 f=normalize(vec3(-sin(a)*r,cos(a*2.+iA.w*3.)*r*.32,-cos(a)*r*.62)*sign(iB.y)); c+=f*.2*iB.z; int i=int(iB.w); vC=vec4(uGb[i]*(i==0?0.:.45)*smoothstep(50.,220.,length(c-cameraPosition))*seen(c-cameraPosition)*(.7+.3*sin(uTime*2.+iA.w*9.)),0.);
  vec4 v=viewMatrix*vec4(c,1.); v.xy+=position.xy*iB.z*.9; gl_Position=projectionMatrix*v; }`;
const quad = () => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0], 3)); g.setIndex([0, 1, 2, 1, 3, 2]); return g; };
const inst = (geo, n, attrs) => { const g = new THREE.InstancedBufferGeometry(); for (const k in geo.attributes) g.setAttribute(k, geo.attributes[k]); if (geo.index) g.setIndex(geo.index); const A = {}; for (const [k, w] of attrs) { A[k] = new THREE.InstancedBufferAttribute(new Float32Array(n * w), w).setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, A[k]); } g.instanceCount = 0; return [g, A]; };

export class Abyss {
  constructor(D, V, put) {
    this.D = D; this.V = V; const U = V.U, mat = V.mat, v = (x) => ({ value: x }); this.snd = new DeepSound();
    const add = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor };
    const hide = (m) => { m.visible = false; return m; };
    // snow and the halo, in any water
    { const n = 1100, g = new THREE.InstancedBufferGeometry(), b = quad(); g.setAttribute('position', b.attributes.position); g.setIndex(b.index); g.setAttribute('iR', new THREE.InstancedBufferAttribute(Float32Array.from({ length: n * 4 }, Math.random), 4)); g.instanceCount = 0; this.snowU = { uB: v(new V4()), uCol: v(new V3(0.6, 0.8, 0.9)) }; this.snow = hide(put(new THREE.Mesh(g, mat(snowVS, snowFS, add, this.snowU)), 12)); }
    this.halo = hide(put(new THREE.Mesh(quad(), mat(haloVS, haloFS, add)), 13));
    // the deep's own
    { const [g, A] = inst(glint(), 900, [['iA', 4], ['iB', 4]]); this.gl = { g, A, m: hide(put(new THREE.Mesh(g, mat(glintVS, glintFS, { side: THREE.DoubleSide }, { uGa: v(SCH.map((c) => col(c[0]))), uGb: v(SCH.map((c) => col(c[1]))) })), 1)) }; }
    { const [g, A] = inst(lure(), 90, [['iP', 4], ['iS', 4]]); this.lu = { g, A, m: hide(put(new THREE.Mesh(g, mat(lureVS, lureFS, { side: THREE.DoubleSide }, { uLc: v(LURE.map((c) => col(c))) })), 1)) }; }
    { const [g, A] = inst(vent(), 40, [['iP', 4], ['iS', 4]]); this.ve = { g, A, m: hide(put(new THREE.Mesh(g, mat(ventVS, ventFS, { side: THREE.DoubleSide })), 1)) }; }
    { const [g, A] = inst(drifter(), 2, [['iP', 4], ['iS', 4]]); this.dr = { g, A, m: hide(put(new THREE.Mesh(g, mat(driftVS, driftFS, { ...add, side: THREE.DoubleSide }, { uDa: v(col('#7fb8ff')), uDb: v(col('#6affe6')) })), 11)) }; g.instanceCount = 2; }
    { const n = this.sn = 220, g = new THREE.InstancedBufferGeometry(), b = quad(); g.setAttribute('position', b.attributes.position); g.setIndex(b.index); this.stP = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4).setUsage(THREE.DynamicDrawUsage); this.stD = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4).setUsage(THREE.DynamicDrawUsage); g.setAttribute('iP', this.stP); g.setAttribute('iD', this.stD); g.instanceCount = 0; this.st = hide(put(new THREE.Mesh(g, mat(streakVS, streakFS, add, { uCol: v(new V3(0.9, 1.5, 1.7)) })), 12)); this.stG = g; this.sp = Array.from({ length: n }, (_, i) => ({ u: Math.random(), o: [Math.random() - 0.5, Math.random() - 0.5].map((x) => x * 1.4), l: i % 4 })); }
    { const per = 26, n = 40 * per, g = new THREE.InstancedBufferGeometry(), b = quad(); g.setAttribute('position', b.attributes.position); g.setIndex(b.index); this.smV = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); g.setAttribute('iV', this.smV); g.setAttribute('iR', new THREE.InstancedBufferAttribute(Float32Array.from({ length: n * 4 }, Math.random), 4)); g.instanceCount = 0; this.sm = hide(put(new THREE.Mesh(g, mat(smokeVS, smokeFS, add)), 12)); this.smG = g; this.per = per; }
    { const n = 160, g = new THREE.InstancedBufferGeometry(), b = quad(); g.setAttribute('position', b.attributes.position); g.setIndex(b.index); this.spP = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4).setUsage(THREE.DynamicDrawUsage); this.spC = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4).setUsage(THREE.DynamicDrawUsage); g.setAttribute('iP', this.spP); g.setAttribute('iC', this.spC); g.instanceCount = 0; this.spG = g; this.spr = hide(put(new THREE.Mesh(g, mat(sprVS, sprFS, add)), 12)); }
    { const g = new THREE.InstancedBufferGeometry(), b = quad(); g.setAttribute('position', b.attributes.position); g.setIndex(b.index); g.setAttribute('iA', this.gl.A.iA); g.setAttribute('iB', this.gl.A.iB); g.instanceCount = 0; this.seed = hide(put(new THREE.Mesh(g, mat(seedVS, sprFS, add, { uGb: this.gl.m.material.uniforms.uGb })), 12)); }
    this.big = new Big(V, put); this.cell = null; this.lay = null; this.lit = []; this.t = 0; this.base = BASE;
  }
  // everywhere the deep's creatures are, laid out once, the same every time
  plan() {
    if (this.lay) return this.lay; if (amp.sec !== W.sec) return null; const R = rng(2027), sch = [], lur = [], ve = vents(), dr = [];
    for (let s = 250; s < 8450; s += 95 + R() * 130) { const off = (R() < 0.5 ? -1 : 1) * (10 + R() ** 1.5 * 210), x = pathX(BASE + s) + off, g = height(x, BASE + s), top = Math.min(-4, g + 340); if (top - g < 8) continue; const y = g + 6 + R() * (top - g - 8), k = -y < 120 ? 0 : -y < 430 ? 1 : 2;
      sch.push({ s, x, y, k, n: Math.round((k ? 14 : 22) + R() * 22), r: 3 + R() * 6, sp: (0.25 + R() * 0.35) * (R() < 0.5 ? -1 : 1), big: k === 2 ? 2.4 + R() * 1.6 : k ? 1.6 + R() * 1.2 : 1.3 + R() * 0.9, ph: R() * TAU }); }
    for (let s = 2950; s < 6950; s += 34 + R() * 70) { if (s > 4150 && s < 4480) continue; const off = (R() < 0.5 ? -1 : 1) * (4 + R() ** 1.6 * 160), x = pathX(BASE + s) + off, g = height(x, BASE + s); lur.push({ s, x, y: g - 0.3, yaw: R() * TAU, sc: 1.1 + R() * 1.4, c: R() < 0.15 ? 2 : R() < 0.5 ? 1 : 0, ph: R() * TAU, rx: 0, cd: 0 }); }
    // the two big ones: each goes slowly round its own spot, far enough off that you only ever see them across the dark
    dr.push({ s: 3550, x: pathX(BASE + 3550) - 380, y: -230, sc: 56, R: 140, T: 420, ph: 0.4 }, { s: 5750, x: pathX(BASE + 5750) + 340, y: -520, sc: 84, R: 120, T: 560, ph: 2.1 });
    return (this.lay = { sch, lur, ve, dr });
  }
  off() { this.big.off(); for (const m of [this.snow, this.halo, this.gl.m, this.lu.m, this.ve.m, this.dr.m, this.st, this.sm, this.spr, this.seed]) m.visible = false; this.lights(null); this.snd.off(); }
  // every frame, from deep.js while its water is on
  draw(st, dt) {
    const D = this.D, V = this.V, U = V.U, c = st.cam, p = st.p, O = V.O, q = V.q, sub = D.sub, own = D.w === W; this.t += dt;
    // snow, and your own light, in any water you are under
    const n = Math.round([60, 100, 150][q] * Math.min(1, sub * 2)); /* a few, not a blizzard */ this.snow.visible = n > 0; this.snow.geometry.instanceCount = n; this.snowU.uB.value.set(c.x, c.y, -(c.s - O), D.lv); this.snowU.uCol.value.copy(U.uWat.value);
    this.halo.visible = false; // the glow round you is drawn in the water itself now (aqua.js)
    this.snd.update(V, st, D, own, dt);
    if (!own) { for (const m of [this.gl.m, this.lu.m, this.ve.m, this.dr.m, this.st, this.sm, this.spr, this.seed]) m.visible = false; this.big.off(); this.lights(null); return; }
    this.big.draw(c, O, U.uTime.value, dt);
    const L = this.plan(); if (!L) return; const y = c.s - BASE;
    // the schools and lures near you, put in again only when you have gone a little way
    const key = Math.floor(y / 150) + ',' + O + ',' + q; if (key !== this.cell) { this.cell = key; this.fill(L, y, O, q); }
    this.lures(L, p, dt, O); this.drift(L, dt, O, y); this.streaks(dt, O, y); this.smoke(L, O, y);
    // whatever is glowing nearest lights the floor and everything round it
    const cand = []; for (const o of L.ve) { const d = Math.hypot(o.x - p.x, o.g + o.h - p.y, BASE + o.s - p.s); if (d < 160) cand.push([d / o.hot, o.x, o.g + o.h * 1.2 + 3, o.s, 1, 0.36, 0.08, o.hot * 1.6 * (0.85 + 0.15 * Math.sin(this.t * 7 + o.ph))]); }
    for (const o of L.lur) if (o.rx > 0.05) { const d = Math.hypot(o.x - p.x, o.y - p.y, BASE + o.s - p.s); const k = [[0.35, 1, 0.78], [0.29, 0.72, 1], [0.77, 0.48, 1]][o.c]; cand.push([d * 0.5, o.x + 1.7 * o.sc, o.y + 8 * o.sc, o.s, ...k, o.rx * 2.4]); }
    cand.sort((a, b) => a[0] - b[0]); this.lights(cand.slice(0, 4), O);
  }
  lights(list, O) { const P = this.V.U.uDeepP.value, Q = this.V.U.uDeepQ.value; for (let i = 0; i < 4; i++) { const o = list?.[i]; if (!o) { P[i].w = 0; continue; } P[i].set(o[1], o[2], -(BASE + o[3] - O), o[7]); Q[i].set(o[4], o[5], o[6]); } }
  fill(L, y, O, q) {
    const cap = [380, 640, 900][q], A = this.gl.A; let n = 0; for (const o of L.sch) { if (o.s < y - 300 || o.s > y + 1700) continue; const R = rng(Math.round(o.s * 7)); for (let f = 0; f < o.n && n < cap; f++, n++) { A.iA.array.set([o.x + (R() - 0.5) * 3, o.y + (R() - 0.5) * o.r * 0.5, -(BASE + o.s - O) + (R() - 0.5) * 3, o.ph + R() * TAU], n * 4); A.iB.array.set([o.r * (0.55 + R() * 0.6), o.sp * (0.9 + R() * 0.2), o.big * (0.8 + R() * 0.4), o.k], n * 4); } }
    this.gl.g.instanceCount = this.seed.geometry.instanceCount = n; A.iA.needsUpdate = A.iB.needsUpdate = true; this.gl.m.visible = this.seed.visible = n > 0;
    const B = this.ve.A; let m = 0; for (const o of L.ve) { if (o.s < y - 400 || o.s > y + 1800) continue; B.iP.array.set([o.x, o.g - 0.4, -(BASE + o.s - O), o.ph], m * 4); B.iS.array.set([o.h, o.r, o.hot, o.ph], m * 4); m++; } this.ve.g.instanceCount = m; B.iP.needsUpdate = B.iS.needsUpdate = true; this.ve.m.visible = m > 0;
  }
  // the lures: each one opens when you come close, lights up the floor round it, lets go of a cloud of sparks, then closes again slowly
  lures(L, p, dt, O) {
    const A = this.lu.A, y = p.s - BASE, V = this.V, T = V.U.uTime.value; let n = 0, m = 0;
    for (const o of L.lur) { if (o.s < y - 260 || o.s > y + 1300) { o.rx = Math.max(0, o.rx - dt * 0.4); continue; } if (n >= 90) break;
      const bx = o.x + 1.75 * o.sc, by = o.y + 8.4 * o.sc, d = Math.hypot(bx - p.x, by - p.y, BASE + o.s - p.s); o.cd = Math.max(0, o.cd - dt);
      if (d < 26 + 6 * o.sc && o.cd <= 0 && o.rx < 0.3) { o.cd = 7; o.go = 1; const k = col(LURE[o.c]); V.burst(bx, by, BASE + o.s, 26, 7, k.multiplyScalar(1.6), 0, 0.5, 2.4, 0, -1.5); V.burst(o.x, o.y + 1.5 * o.sc, BASE + o.s, 14, 4, new V3(0.7, 0.85, 1), 0, 0.3, 2.2, 0, -5); this.snd.lure(o.c, d); }
      if (o.go) { o.rx += (1 - o.rx) * (1 - Math.exp(-dt * 9)); if (o.rx > 0.97) o.go = 0; } else o.rx = Math.max(0, o.rx - dt * 0.28);
      A.iP.array.set([o.x, o.y, -(BASE + o.s - O), o.yaw], n * 4); A.iS.array.set([o.sc, o.rx, o.ph, o.c], n * 4); n++;
      // its lamp as a light that carries: where the shader puts the bulb, swaying the same way
      const t = T * 0.7 + o.ph, lx = (1.75 + Math.sin(t) * 0.5 - o.rx * 1.6) * o.sc, lz = (0.1 + Math.cos(t * 0.8) * 0.35) * o.sc, cy = Math.cos(o.yaw), sy = Math.sin(o.yaw), k = LC[o.c], br = (0.7 + 0.3 * Math.sin(T * 1.7 + o.ph * 5)) * (1 + 3 * o.rx);
      if (m < 160) { this.spP.array.set([o.x + cy * lx + sy * lz, o.y + (8.45 - o.rx * 0.8) * o.sc, -(BASE + o.s - O) - sy * lx + cy * lz, (2.2 + o.rx * 5) * o.sc], m * 4); this.spC.array.set([k.x, k.y, k.z, 1.1 * br], m * 4); m++; } }
    this.lu.g.instanceCount = n; A.iP.needsUpdate = A.iS.needsUpdate = true; this.lu.m.visible = n > 0;
    for (const o of L.ve) { if (m >= 160 || o.s < y - 400 || o.s > y + 1800) continue; this.spP.array.set([o.x, o.g + o.h + 0.6, -(BASE + o.s - O), 7 + o.r * 2], m * 4); this.spC.array.set([1, 0.38, 0.1, 0.55 * o.hot * (0.85 + 0.15 * Math.sin(T * 7 + o.ph))], m * 4); m++; }
    this.spG.instanceCount = m; this.spP.needsUpdate = this.spC.needsUpdate = true; this.spr.visible = m > 0;
  }
  // the two big ones, going round slowly, and the sparks coming off their veils
  drift(L, dt, O, y) {
    const A = this.dr.A, V = this.V, T = this.V.time; let any = false;
    L.dr.forEach((o, i) => { const a = o.ph + T * TAU / o.T, x = o.x + Math.cos(a) * o.R, s = o.s + Math.sin(a) * o.R * 0.7, yy = o.y + Math.sin(a * 2) * 20, near = Math.abs(s - y) < 2600; any ||= near; o.at = [x, yy, s];
      A.iP.array.set([x, yy, -(BASE + s - O), -a], i * 4); A.iS.array.set([o.sc, o.ph * 3, (near ? ss((2600 - Math.abs(s - y)) / 600) : 0) * this.D.sub, 0], i * 4);
      if (near && Math.random() < dt * 9) { const r = o.sc * 0.4, b = Math.random() * TAU, h = Math.random() * o.sc * 4; V.part(x + Math.cos(b) * r, yy - h, BASE + s + Math.sin(b) * r, (Math.random() - 0.5) * 0.6, 0.4 + Math.random(), (Math.random() - 0.5) * 0.6, new V3(0.4, 1.2, 1.1), 0, 1.4 + Math.random() * 2, 5 + Math.random() * 4, -0.05, 0.3); } });
    A.iP.needsUpdate = A.iS.needsUpdate = true; this.dr.m.visible = any;
  }
  // what the currents carry: specks of light going along them, so you can see where they are and which way they go
  streaks(dt, O, y) {
    const C = currents(), A = this.stP.array, B = this.stD.array; let n = 0;
    for (const o of this.sp) { const Lc = C[o.l], P = Lc.pts, a = P[0][0], b = P.at(-1)[0]; if (y < a - 1400 || y > b + 300) continue; const len = b - a; o.u += dt * Lc.v / len * (0.7 + 0.5 * Math.abs(o.o[0])); if (o.u > 1) { o.u -= 1; o.o = [Math.random() - 0.5, Math.random() - 0.5].map((x) => x * 1.4); }
      const sAt = a + o.u * len; let j = 0; while (j + 2 < P.length && P[j + 1][0] < sAt) j++; const [p0, p1] = [P[j], P[j + 1]], t = clamp((sAt - p0[0]) / (p1[0] - p0[0]), 0, 1); const s = sAt, x = pathX(BASE + s) + p0[1] + (p1[1] - p0[1]) * t, yy = p0[2] + (p1[2] - p0[2]) * t;
      const dx = (pathX(BASE + p1[0]) + p1[1]) - (pathX(BASE + p0[0]) + p0[1]), dy = p1[2] - p0[2], ds = p1[0] - p0[0], l = Math.hypot(dx, dy, ds) || 1, r = Lc.r * 0.7, fade = ss(o.u * 8) * ss((1 - o.u) * 6) * (0.4 + 0.6 * Math.abs(Math.sin(o.u * 40 + o.o[1] * 9)));
      A.set([x + o.o[0] * r, yy + o.o[1] * r, -(BASE + s - O), fade], n * 4); B.set([dx / l, dy / l, -ds / l, 2.5 + Lc.v * 0.1], n * 4); n++; }
    this.stG.instanceCount = n; this.stP.needsUpdate = this.stD.needsUpdate = true; this.st.visible = n > 0;
  }
  smoke(L, O, y) { const A = this.smV.array; let n = 0; for (const o of L.ve) { if (o.s < y - 500 || o.s > y + 1800) continue; for (let k = 0; k < this.per; k++, n++) A.set([o.x, o.g + o.h, -(BASE + o.s - O), o.hot], n * 4); } this.smG.instanceCount = n; this.smV.needsUpdate = true; this.sm.visible = n > 0; }
}
