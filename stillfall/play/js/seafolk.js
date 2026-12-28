// The beings of the water. None of them is a fish, a jellyfish or anything else from our own seas: they are kin of what walks the land here (strange.js), made of the
// same few things, a crescent, a held light, a mask, silk and thread. Shapes and shaders only. abyss.js and reef.js put them in the water and move them about.
// What they have in common: every light is held by something, every ribbon is tied to something, and they move in long slow waves.
import * as THREE from './three.module.js';
import { loft, turn, vane, tube, ball, TAU, ss } from './clay.js';
import { HEAD, UNDER, SURGE } from './shaders.js';

// put parts together. Each part: a shape, and a function that says what the shader has to know about each point (x, y, z, u, v)
function gather(parts, names) {
  const P = [], N = [], X = names.map(() => []), I = [];
  for (const [g, f] of parts) { const o = P.length / 3, p = g.attributes.position, uv = g.attributes.uv; if (!g.attributes.normal) g.computeVertexNormals(); const n = g.attributes.normal;
    for (let i = 0; i < p.count; i++) { const q = [p.getX(i), p.getY(i), p.getZ(i)]; P.push(...q); N.push(n.getX(i), n.getY(i), n.getZ(i)); const e = f(...q, uv ? uv.getX(i) : 0, uv ? uv.getY(i) : 0); names.forEach(([k], j) => X[j].push(...[].concat(e[k]))); }
    if (g.index) for (const i of g.index.array) I.push(i + o); else for (let i = 0; i < p.count; i++) I.push(i + o); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); names.forEach(([k, w], j) => g.setAttribute(k, new THREE.Float32BufferAttribute(X[j], w))); g.setIndex(I); return g;
}
// a strip of silk: at(u) is its middle, side(u) which way it is wide, w(u) half as wide. uv.x runs along it, uv.y across
const silk = (at, side, w, n = 24, m = 3) => { const P = [], U = [], I = []; for (let i = 0; i <= n; i++) { const u = i / n, c = at(u), s = side(u), k = w(u); for (let j = 0; j <= m; j++) { const v = j / m * 2 - 1; P.push(c[0] + s[0] * k * v, c[1] + s[1] * k * v, c[2] + s[2] * k * v); U.push(u, v); if (i < n && j < m) { const a = i * (m + 1) + j; I.push(a, a + m + 1, a + 1, a + 1, a + m + 1, a + m + 2); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g; };
// a crescent lying flat, its horns to +z, drawn out to points. R how big, th how thick at the back, open how far round it goes from the middle of its back
const crescent = (R, th, open, tall = 0.62, n = 30, m = 9) => turn(loft(n, m, (u, a) => { const f = (u * 2 - 1) * open, k = th * Math.max(0.02, Math.cos(f / open * Math.PI / 2)) ** 0.8, r = R + Math.cos(a) * k * (1 + 0.3 * Math.cos(f)), y = Math.sin(a) * k * tall; return [Math.sin(f) * r, y, -Math.cos(f) * r]; }));

// ---- the moonwicks, that go about in companies: a crescent with a small light held between its horns, and three ribbons behind. Nose to +z, a little over one long with the ribbons
export function wick() {
  const o = [[crescent(0.36, 0.115, 2.25), (x, y, z) => ({ aK: 0, aH: Math.min(1, Math.abs(x) / 0.4), aA: 0 })], [turn(loft(16, 14, (u, a) => { const r = 0.088 * Math.sin(Math.min(1, 0.05 + u ** 0.62 * 0.93) * Math.PI) ** 0.9; return [Math.cos(a) * r, Math.sin(a) * r, -0.20 + u * 0.44]; })), (x, y, z) => ({ aK: 1, aH: (z + 0.20) / 0.44, aA: 0 })], [tube([[0, 0, -0.33], [0, 0.0, -0.24], [0, 0, -0.16]], (u) => 0.055 * (1 - u * 0.4), 6, 7), () => ({ aK: 0, aH: 0, aA: 0 })]];
  for (const [d, l, w] of [[0, 1.95, 0.048], [1, 1.30, 0.030], [-1, 1.30, 0.030]]) o.push([silk((u) => [d * (0.30 + 0.10 * u), 0, -0.36 + Math.abs(d) * 0.16 - u * l], (u) => [Math.cos(u * 1.4 * (d || 1)), Math.sin(u * 1.4 * (d || 1)), 0], (u) => w * (0.35 + 0.65 * Math.sin(Math.min(1, u * 1.15 + 0.1) * Math.PI / 2)) * (1 - ss(0.72, 1, u) * 0.93), 18, 2), (x, y, z, u, v) => ({ aK: 2, aH: u, aA: d * 2 + v * 0.5 })]);
  return gather(o, [['aK', 1], ['aH', 1], ['aA', 1]]);
}
export const wickVS = `${HEAD}${UNDER}attribute vec4 iA,iB; attribute float aK,aH,aA; varying vec3 vP,vN,vL; varying float vK,vH,vA; varying vec4 vB;
void main(){ vL=position; float a=iA.w+uTime*iB.y, r=iB.x; vec3 c=iA.xyz+vec3(cos(a)*r,sin(a*2.+iA.w*3.)*r*.16,-sin(a)*r*.62);
  vec3 f=normalize(vec3(-sin(a)*r,cos(a*2.+iA.w*3.)*r*.32,-cos(a)*r*.62)*sign(iB.y));
  vec3 d=c-uDeepS.xyz; float l=length(d); c+=d/max(l,.01)*max(0.,15.-l)*.9; // they give you room
  float t=uTime*1.7+iA.w*7.; vec3 sd=normalize(cross(vec3(0.,1.,0.),f)), up=cross(f,sd); float ro=sin(t*.6)*.45+sign(iB.y)*.25, cr=cos(ro), sr=sin(ro); vec3 s2=sd*cr+up*sr, u2=up*cr-sd*sr; // it leans over as it turns, like something hung on a thread
  c+=up*sin(t*1.3)*.10*iB.z; vec3 p=position, n=normal; if(aK<.5) p.y+=(sin(t*1.3-.9)*.10)*aH*aH; // the horns nod after it
  if(aK>1.5){ float w=aH*aH*.5+aH*.12; p.x+=sin(t*1.5-aH*5.+aA*.6)*w*.42; p.y+=(cos(t*1.2-aH*4.2+aA*.9)*.42-aH*.10)*w; }
  p*=iB.z; vP=c+s2*p.x+u2*p.y+f*p.z; vN=s2*n.x+u2*n.y+f*n.z; vK=aK; vH=aH; vA=aA; vB=iB; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`;
export const wickFS = `${HEAD}${UNDER}uniform vec3 uGa[3],uGb[3]; varying vec3 vP,vN,vL; varying float vK,vH,vA; varying vec4 vB;
void main(){ vec3 rp=vP-cameraPosition, V=-normalize(rp), N=normalize(vN); if(!gl_FrontFacing) N=-N; int i=int(floor(vB.w+.02)); vec3 a=uGa[i], b=uGb[i]; float nl=max(dot(N,uSun),0.)*.7+.3, fr=pow(1.-abs(dot(N,V)),2.6), near1=smoothstep(.03,.008,length(fwidth(vL))), pu=.8+.2*sin(uTime*1.7+vB.x*9.); vec3 al=a, gl=vec3(0.);
  if(vK<.5){ float an=atan(vL.x,-vL.z), cut=smoothstep(.10,.0,abs(fract(an*5.1+.5)-.5)*step(abs(vL.y),.05)); al=a*(.75+.35*vN.y); al*=1.-.55*cut*near1; gl=b*(cut*near1*.5+fr*.35+smoothstep(.80,1.,vH)*.5+.25*smoothstep(.2,.0,length(vL.xz-vec2(0.,-.18)))); } // carved with short strokes that let the light through
  else if(vK<1.5){ float f=pow(max(dot(N,V),0.),1.4), tip=smoothstep(.45,1.,vH); al=b*.35; gl=mix(b,vec3(1.,.96,.86),f*(1.-tip)*.85)*(.7+2.1*f*(1.-tip*.55))*(.82+.18*sin(uTime*5.+vB.x*9.+vH*6.))*pu; } // a drop of flame, whitest in the middle and drawn out to a point
  else { float v=abs(vA-floor(vA*.5+.5)*2.)*2., q=fract(vH*9.)-.5, dia=smoothstep(.36,.26,abs(q)*1.15+v*.55), e=smoothstep(.70,.92,v), run=pow(.5+.5*sin(vH*14.-uTime*3.+vB.x*7.),4.), nr=smoothstep(.10,.03,length(fwidth(vL))); al=mix(a*.55,b*.55,max(e,dia*nr)*.8); al=mix(al,b*.45,vH*.35); gl=b*(.05+dia*nr*(.16+run*.75)+e*.16+run*.10)*(1.-vH*.7); } // woven with small diamonds, and a light that goes down them
  vec3 c=al*(uSunC*nl*.6+uAmb*1.1)+uSunC*pow(max(dot(N,normalize(V+uSun)),0.),40.)*.35*step(vK,.5)*uDeep.x; c=underL(c,vP,N,al)+uUwU*(al+.02)*(max(N.y,0.)*.8+.25+fr*1.4); c+=gl*(i==0?.45:.95);
  gl_FragColor=vec4(fogged(c,rp,vP.y+30.),0.); }`;

// ---- the great lantern far off in the dark: a lotus hung upside down over a flame, three rings below it, each one hanging from the one above by threads, with small
// lamps under them, and long banners. The whole of it twists slowly and lets go again. Up is +y, about one across and six long
export function lantern() {
  const o = [], K = (k, h, a = 0) => (x, y, z, u, v) => ({ aK: k, aH: typeof h === 'function' ? h(x, y, z, u, v) : h, aA: a });
  // two rows of petals that come up over the crown, out and down, and turn up at the tip
  for (const [n, L, w, off, y0, id] of [[9, 1, 0.25, 0, 1.02, 0], [7, 0.72, 0.21, 0.35, 0.94, 1]]) for (let i = 0; i < n; i++) { const a = i / n * TAU + off, c = Math.cos(a), s = Math.sin(a), at = (u) => { const q = u * 1.95, r = 0.62 * L * Math.sin(Math.min(q, 1.75)) + Math.max(0, u - 0.86) * 0.65; return [r, y0 - (1 - Math.cos(q)) * 0.58 * L + Math.max(0, u - 0.88) * 0.9]; };
    o.push([silk((u) => { const [r, y] = at(u); return [c * r, y, s * r]; }, () => [-s, 0, c], (u) => w * Math.sin(Math.min(1, 0.06 + u * 0.94) * Math.PI) ** 0.62 * (0.6 + 0.6 * u), 26, 8), (x, y, z, u, v) => ({ aK: 0, aH: u, aA: id * 4 + v })]); }
  o.push([ball(0.075, 0.075, 0.075, 0, 1.05, 0, 14, 10), K(4, 0.2, 1)], [tube([[0, 1.05, 0], [0, 1.25, 0], [0.05, 1.42, 0], [0.12, 1.46, 0], [0.16, 1.40, 0]], (u) => 0.022 * (1 - u * 0.7), 18, 7), K(4, 0.2, 1)]);
  // the flame, on a stem from the crown
  o.push([tube([[0, 1.02, 0], [0, 0.72, 0]], 0.012, 4, 6), K(2, 0)], [turn(loft(18, 18, (u, a) => { const r = 0.115 * Math.sin(Math.min(1, u * 0.9 + 0.08) * Math.PI) ** 0.8 * (1 - 0.35 * u); return [Math.cos(a) * r, 0.36 + u * 0.42, Math.sin(a) * r]; })), K(1, 0, 20)]);
  // three rings. Each is a pair of thin hoops with a carved band between them
  const RG = [[0.56, 0.02, 9], [0.42, -0.95, 7], [0.28, -1.80, 5]]; let up = [0.60, 0.40];
  RG.forEach(([R, y, n], i) => { const band = new THREE.CylinderGeometry(R, R, 0.085, 72, 1, true).translate(0, y, 0); o.push([band, (x, yy, z, u) => ({ aK: 5, aH: u, aA: i })]); for (const d of [1, -1]) o.push([new THREE.TorusGeometry(R, 0.0105, 6, 72).rotateX(Math.PI / 2).translate(0, y + d * 0.045, 0), K(4, 0.5, i)]);
    for (let k = 0; k < n; k++) { const a = k / n * TAU + i * 0.5, c = Math.cos(a), s = Math.sin(a); o.push([tube([[c * up[0], up[1], s * up[0]], [c * (up[0] * 0.5 + R * 0.5) * 0.97, (up[1] + y) / 2, s * (up[0] * 0.5 + R * 0.5) * 0.97], [c * R, y + 0.04, s * R]], 0.0045, 10, 4), K(2, (x, yy) => (up[1] - yy) / 2.4, k)]); // the threads it hangs by
      const l = 0.16 + 0.10 * (k % 3); o.push([tube([[c * R, y - 0.04, s * R], [c * R, y - 0.04 - l, s * R]], 0.0035, 3, 4), K(2, 0.3, k)], [turn(loft(8, 8, (u, b) => { const r = 0.030 * Math.sin(Math.min(1, u * 0.92 + 0.06) * Math.PI) ** 0.7; return [c * R + Math.cos(b) * r, y - 0.04 - l - 0.10 + u * 0.11, s * R + Math.sin(b) * r]; })), K(1, 0, k + i * 3)]); }
    up = [R, y - 0.04]; });
  // banners: five long ones from the last ring, and a narrow one from every second petal
  for (let k = 0; k < 5; k++) { const a = k / 5 * TAU + 1.0, c = Math.cos(a), s = Math.sin(a), L = 3.3 + 0.35 * (k % 3); o.push([silk((u) => [c * (0.28 - u * 0.05), -1.84 - u * L, s * (0.28 - u * 0.05)], (u) => { const q = a + 1.57 + u * 2.2; return [Math.cos(q), 0, Math.sin(q)]; }, (u) => 0.085 * (0.55 + 0.45 * Math.sin(Math.min(1, u * 4) * 1.57)) * (1 - ss(0.80, 1, u) * 0.95), 60, 4), (x, y, z, u, v) => ({ aK: 3, aH: (-1.84 - y) / 4.2 + 0.35, aA: k * 4 + v })]); }
  for (let k = 0; k < 9; k++) { const a = k / 9 * TAU, c = Math.cos(a), s = Math.sin(a), L = 1.7 + 0.9 * (k % 2), R = 0.66; o.push([silk((u) => [c * R, 0.36 - u * L, s * R], () => [-s, 0, c], (u) => 0.020 * (1 - u * 0.8), 34, 1), (x, y, z, u, v) => ({ aK: 3, aH: u * L / 4.2, aA: 20 + k * 4 + v })]); }
  return gather(o, [['aK', 1], ['aH', 1], ['aA', 1]]);
}
const FADE = `float seen(vec3 rp){ float D=length(rp); return exp(-pow(D*uFog,1.35))*exp(-D*.0011*uMist*.5); }`;
export const lanternVS = `${HEAD}attribute vec4 iP,iS; attribute float aK,aH,aA; varying vec3 vP,vN,vL; varying float vK,vH,vA; varying vec4 vS;
void main(){ vL=position; vec3 p=position, n=normal; float t=uTime*.6+iS.y, dn=max(0.,1.02-p.y);
  float be=sin(t*1.1), br=be*(.8-.2*be); if(aK<.5){ float k=aH*aH; p.xz*=1.+br*.16*k; p.y+=br*.17*k; } // the petals draw in slowly and open again
  if(aK>2.5&&aK<3.5){ float w=aH; p.x+=(sin(t*.9-w*7.+aA*.15)*.30+sin(t*1.7-w*13.+aA*.3)*.05)*w; p.z+=(cos(t*.8-w*6.+aA*.13)*.28+cos(t*1.5-w*11.+aA*.4)*.05)*w; if(aA>19.){ p.xz*=1.+br*.16*(1.-w); p.y+=br*.17*(1.-w); } }
  p.y+=br*.05*min(dn,1.6); float tw=sin(t*.42-dn*.55)*(.25+dn*.32), ct=cos(tw), st=sin(tw); p.xz=mat2(ct,-st,st,ct)*p.xz; n.xz=mat2(ct,-st,st,ct)*n.xz; p.x+=sin(t*.5-dn*.6)*.05*dn*dn; // all of it turns on its thread and turns back
  float cy=cos(iP.w), sy=sin(iP.w); p.xz=mat2(cy,-sy,sy,cy)*p.xz; n.xz=mat2(cy,-sy,sy,cy)*n.xz;
  vP=iP.xyz+p*iS.x; vN=n; vK=aK; vH=aH; vA=aA; vS=iS; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`;
export const lanternFS = `${HEAD}${FADE}
uniform vec3 uDa,uDb; varying vec3 vP,vN,vL; varying float vK,vH,vA; varying vec4 vS;
void main(){ vec3 rp=vP-cameraPosition, V=-normalize(rp), N=normalize(vN); float fr=pow(1.-abs(dot(N,V)),2.), t=uTime*.6+vS.y, br=.5+.5*sin(t*1.1); vec3 G=vec3(1.,.72,.36), c;
  if(vK<.5){ float id=floor(vA/4.+.5), v=abs(vA-id*4.), ed=smoothstep(.80,.97,v), mid=smoothstep(.05,.0,v), ve=smoothstep(.12,.0,abs(fract(vH*9.-v*1.6)-.5))*smoothstep(.95,.3,v), lit=exp(-pow((vH-.42)*2.4,2.)); // veins, a lit edge, and the flame shining through from behind
    c=uDa*(.045+fr*.22)+(uDa*.6+uDb*.5)*(ed*.75*smoothstep(.02,.25,vH)+mid*.35+ve*.16)+G*lit*(.16+.10*br)*(id>.5?1.3:.8); c*=id>.5?.7:1.; }
  else if(vK<1.5){ float f=pow(abs(dot(N,V)),1.5); c=vA>19.?mix(G,vec3(1.,.95,.85),f)*(.8+2.4*f)*(.85+.15*sin(uTime*5.+vL.y*9.)):mix(uDb,G,.35)*(.7+1.6*f)*(.7+.5*sin(t*2.+vA*1.7)); }
  else if(vK<2.5) c=(uDa*.35+uDb*pow(.5+.5*sin(vH*22.-t*3.+vA),8.)*1.1)*.8;
  else if(vK<3.5){ float v=abs(vA-floor(vA/4.+.5)*4.), ed=smoothstep(.66,.92,v), q=fract(vH*11.), dia=smoothstep(.34,.24,abs(q-.5)+v*.42), run=pow(.5+.5*sin(vH*9.-t*2.2+floor(vA/4.+.5)),4.); c=vA>19.?uDa*.4+uDb*run*.8:uDa*(.06+fr*.08)+(uDa*.5+uDb*.3)*ed*.6+mix(uDb,G,.25)*dia*(.10+run*.75); c*=1.-smoothstep(.55,1.2,vH)*.9; } // woven with a row of diamonds, and a light that goes down them
  else if(vK<4.5) c=(uDa*.5+uDb*.35)*(.55+fr*.7);
  else { float an=vH*TW, m=smoothstep(.06,.0,abs(fract(vH*24.)-.5)-.30)*step(abs(fract(vH*24.)-.5),.44), wv=pow(.5+.5*sin(vH*6.2832*3.-t*2.*(vA<.5||vA>1.5?1.:-1.)),6.); c=uDa*.10+(uDb*.35+G*.25)*(1.-m)*.35+uDb*wv*.9*(1.-m); }
  gl_FragColor=vec4(c*seen(rp)*vS.z,0.); }`.replace('float an=vH*TW, ', 'float ');

// ---- in the shallows (reef.js). aM: x what it is, 0..1 how far out on the cloak, 2 the mask, 3 the eye in it, 4 the horns, 5..6 along a ribbon. y how loose it is
// the mantle: a cloak that goes about by itself over the floor, with a mask at the front of the hood. Its hem runs in waves. Nose to +z
export function mantle() {
  const o = [], n = 26, m = 96, P = [], U = [], I = [];
  for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const u = i / n, a = j / m * TAU, bk = 0.5 - 0.5 * Math.cos(a), R = 0.72 + 0.55 * Math.abs(Math.sin(a)) ** 1.3 + 0.95 * bk ** 1.6, pt = 1 + 0.13 * ss(0.65, 1, u) * (Math.abs(Math.cos(a * 5.5)) ** 0.7 * 2 - 1) * (0.3 + bk), r = u ** 0.9 * R * pt, pl = Math.sin(a * 22) * 0.028 * ss(0.12, 0.7, u) * (1 - 0.35 * u), y = 0.66 * Math.exp(-((u * (1.9 - 0.45 * bk)) ** 2) * 1.35) + 0.03 + pl - 0.05 * u * u;
    P.push(Math.sin(a) * r, y, Math.cos(a) * r + 0.22 - 0.05 * u); U.push(u, a); if (i < n && j < m) { const q = i * (m + 1) + j; I.push(q, q + m + 1, q + 1, q + 1, q + m + 1, q + m + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); o.push([g, (x, y, z, u, v) => ({ aM: [u, u * u * (0.35 + 0.65 * Math.min(1, Math.hypot(x, z - 0.6))), v] })]);
  // the mask: a long pale shield, bent round a little, with a brow
  const tilt = (q) => q.rotateX(-0.42).translate(0, 0.43, 0.80), mask = turn(loft(16, 26, (u, a) => { const y = 0.34 - u * 0.72, w = 0.215 * Math.sin(Math.min(1, 0.10 + (1 - u) * 0.62) * Math.PI) ** 0.75 * (u > 0.97 ? 0.2 : 1) * (u < 0.02 ? 0.3 : 1), c = Math.cos(a), s = Math.sin(a); return [c * w, y, s * w * 0.42 - c * c * 0.05 + 0.03 * Math.exp(-(((y - 0.13) * 9) ** 2)) * Math.max(0, s)]; })); o.push([tilt(mask), () => ({ aM: [2, 0, 0] })]);
  o.push([tilt(ball(0.052, 0.155, 0.045, 0, 0.01, 0.075, 14, 12)), () => ({ aM: [3, 0, 0] })]); for (const d of [1, -1]) o.push([tilt(ball(0.022, 0.062, 0.022, d * 0.105, -0.02, 0.055, 10, 8)), () => ({ aM: [3, 0, 0] })]);
  const hn = crescent(0.30, 0.062, 2.0, 0.8, 26, 8).rotateX(-Math.PI / 2 + 0.25).translate(0, 0.80, 0.70); o.push([hn, (x) => ({ aM: [4, 0, Math.abs(x)] })]);
  for (const [d, l, w] of [[0, 2.5, 0.085], [0.42, 1.9, 0.055], [-0.42, 1.9, 0.055]]) o.push([silk((u) => [d * (1 + u * 0.5), 0.04, -1.25 + Math.abs(d) * 0.35 - u * l], (u) => [Math.cos(u * 2), Math.sin(u * 2) * 0.8, 0], (u) => w * (1 - ss(0.75, 1, u) * 0.92) * (0.6 + 0.4 * u), 30, 2), (x, y, z, u, v) => ({ aM: [5 + u, 0.6 + u * 0.6, v] })]);
  return gather(o, [['aM', 3]]);
}
const NEAR = `float near(vec3 P,float r){ return smoothstep(r,r*.3,length(P-uDeepS.xyz)); }`;
export const mantleVS = `${HEAD}${UNDER}${NEAR}attribute vec4 iP,iS; attribute vec3 aM; varying vec3 vP,vN,vL; varying float vH; varying vec2 vC; varying vec3 vU;
void main(){ float t=uTime, ph=iS.z, sz=iS.x, R=6.+fract(ph*3.1)*8., w=.07+fract(ph*1.7)*.05, g=t*w+ph; vec3 o=iP.xyz+vec3(cos(g)*R,0.,sin(g)*R); // round its own patch, slowly
  float k=near(o+vec3(0.,1.,0.),16.*sz), lo=aM.y, tl=aM.x>4.5?aM.x-5.:0., bob=sin(t*.9+ph)*.05; vec3 p=position, n=normal; vL=position;
  float an=atan(p.x,p.z-.2), wv=abs(an)*3.2+aM.x*3.4-t*(2.0+k*1.2)+ph; if(aM.x<1.5){ p.y+=lo*(sin(wv)*.13+k*.22); n.y+=0.; n.xz+=normalize(p.xz+.001)*cos(wv)*lo*.5; p.xz*=1.+lo*.05*sin(t*.9+ph+1.); } // the hem runs in waves from the mask to the back
  if(aM.x>4.5){ p.x+=sin(t*1.5-tl*5.+ph)*(.05+tl*tl*.42); p.y+=.10+sin(t*1.2-tl*4.+ph*2.)*(.04+tl*.20)+tl*.12; }
  if(aM.x>1.5&&aM.x<4.5){ float nd=sin(t*.7+ph*2.)*.10-k*.30, c1=cos(nd), s1=sin(nd); p.yz-=vec2(.4,.6); p.yz=mat2(c1,s1,-s1,c1)*p.yz; p.yz+=vec2(.4,.6); n.yz=mat2(c1,s1,-s1,c1)*n.yz; } // it lifts its face to you
  p.y+=bob; float c=cos(g), s=-sin(g); vec3 q=p*sz; q.xz=mat2(c,-s,s,c)*q.xz; n.xz=mat2(c,-s,s,c)*n.xz; vP=vec3(o.x,0.,o.z)+q; vP.y+=iP.w+(.30+k*1.0)*sz; vN=n; vH=lo; vC=vec2(iS.y,k); vU=aM; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`;
export const mantleBody = `float br=.75+.25*sin(uTime*1.3+vC.x*2.); if(vU.x<1.5){ float u=vU.x, an=vU.z, fd=smoothstep(.9,-.9,sin(an*22.)); al=a*(.55+.75*fd*smoothstep(.1,.6,u)); float hem=smoothstep(.90,.94,u)*smoothstep(1.,.975,u), b2=smoothstep(.012,.004,abs(u-.80)), z=fract(an*28./6.2832*1.)-.5, dia=smoothstep(.36,.28,abs(z)+abs(u-.86)*9.), ey=smoothstep(.30,.22,length(vec2((fract(an*9./6.2832)-.5)*1.9,(u-.58)*7.)))-smoothstep(.17,.10,length(vec2((fract(an*9./6.2832)-.5)*1.9,(u-.58)*7.)));
    al=mix(al,b*.55,max(hem,b2)*.85); gl=b*(dia*.55+b2*.25+hem*.35+ey*.40)*br*(.55+vC.y*1.1); al*=gl_FrontFacing?1.:.45; if(!gl_FrontFacing) gl*=.35; al*=.85+.3*tx(vL.xz*2.3).g; }
  else if(vU.x<2.5){ al=vec3(.80,.76,.66)*(.80+.30*tx(vL.xy*2.1).r); al*=1.-.45*smoothstep(.03,.0,abs(abs(vL.x)-.055-.16*max(0.,.38-vL.y)))*step(vL.y,.36); }
  else if(vU.x<3.5){ al=b*.4; gl=mix(b,vec3(1.),.25)*(1.0+1.6*vC.y)*br*1.6; }
  else if(vU.x<4.5){ al=mix(vec3(.62,.52,.34),vec3(.92,.86,.70),smoothstep(.05,.30,vU.z)); }
  else { float r=pow(.5+.5*sin(vU.x*16.-uTime*3.),5.); al=mix(a,b,.3); gl=b*(.10+r*.55+smoothstep(.6,.9,abs(vU.z))*.25)*(1.2-(vU.x-5.)); }`;

// the coil: a length of silk with a moon for a head, that swims in rings in the middle of the water, turning over and over as it goes.
// aU: x along it (0 at the head, under zero the head itself), y across it. The shader finds where it is
export function coil() {
  const n = 110, m = 6, P = [], U = [], I = []; for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { P.push(0, 0, 0); U.push(i / n, j / m * 2 - 1); if (i < n && j < m) { const a = i * (m + 1) + j; I.push(a, a + m + 1, a + 1, a + 1, a + m + 1, a + m + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(new Float32Array(P.length), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I);
  const o = [[g, (x, y, z, u, v) => ({ aU: [u, v] })], [crescent(0.34, 0.115, 2.2, 0.7), (x) => ({ aU: [-1, Math.abs(x)] })], [ball(0.125, 0.16, 0.14, 0, 0, -0.07, 16, 12), () => ({ aU: [-2, 0] })], [ball(0.11, 0.09, 0.13, 0, 0, -0.22, 10, 8), () => ({ aU: [-1, 0] })]];
  for (const d of [1, -1]) o.push([tube([[d * 0.16, 0.02, -0.32], [d * 0.42, 0.16, -0.62], [d * 0.50, 0.30, -1.05], [d * 0.42, 0.34, -1.50]], (u) => 0.026 * (1 - u) + 0.004, 20, 6), (x, y, z) => ({ aU: [-3, Math.min(1, (-0.32 - z) / 1.2)] })]); // two long threads back from the brow
  return gather(o, [['aU', 2]]);
}
export const coilVS = `${HEAD}${UNDER}${NEAR}attribute vec4 iP,iS; attribute vec2 aU; varying vec3 vP,vN,vL; varying float vH; varying vec2 vC,vU;
vec3 way(float u,float k){ float t=uTime, ph=iS.z, sz=iS.x, sg=fract(ph*2.7)<.5?-1.:1., R=(4.5+fract(ph*5.3)*3.5)*sz, g=sg*(t*1.25*sz/R-u*7.5*sz/R)+ph, w=u*15.-t*1.7+ph, am=sz*(.25+.75*u)*.62; // rings, with a slow corkscrew in them
  return iP.xyz+vec3(cos(g)*(R+cos(w)*am),sin(g*2.+ph)*1.2*sz+sin(w)*am+k*3.*sz*(1.-u*.5),sin(g)*(R+cos(w)*am)); }
void main(){ float sz=iS.x, k=near(iP.xyz,20.*sz), u=max(aU.x,0.), t=uTime; vL=position; vec3 c=way(u,k), tg=normalize(way(u-.008,k)-way(u+.008,k)), s0=normalize(cross(tg,vec3(0.,1.,0.))), u0=cross(s0,tg); float ro=aU.x<0.?sin(t*.8+iS.z)*.35:u*7.-t*1.1+iS.z, cr=cos(ro), sr=sin(ro); vec3 sd=s0*cr+u0*sr, up=u0*cr-s0*sr; if(aU.x<0.){ up=normalize(cross(sd,tg)); }
  if(aU.x>=0.){ float w=.44*sz*(.28+.72*smoothstep(0.,.10,u))*(1.-smoothstep(.55,1.,u)*.93)*(1.+.10*sin(u*46.)); float cup=(aU.y*aU.y-.4)*.18*sz*smoothstep(0.,.1,u)*(1.-u); vP=c+sd*aU.y*w+up*cup; vN=normalize(up-sd*aU.y*.45); }
  else { vec3 p=position; if(aU.x<-2.5){ p.x+=sin(t*1.6-aU.y*4.+iS.z)*aU.y*aU.y*.22; p.y+=cos(t*1.3-aU.y*3.5)*aU.y*aU.y*.18; } p*=sz*1.25; vP=c+sd*p.x+up*p.y+tg*(p.z+.40*sz); vN=sd*normal.x+up*normal.y+tg*normal.z; }
  vH=u; vC=vec2(iS.y,k); vU=aU; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`;
export const coilBody = `float br=.8+.2*sin(uTime*1.7+vC.x*2.); if(vU.x>=0.){ float v=abs(vU.y), ed=smoothstep(.80,.86,v)*smoothstep(1.,.95,v), q=fract(vH*17.)-.5, run=pow(.5+.5*sin(vH*20.-uTime*3.),4.), dia=smoothstep(.42,.36,abs(q)*1.1+v*.62), hol=smoothstep(.20,.14,abs(q)*1.1+v*.62); al=mix(a,a*1.6,.5+.5*sin(vH*60.)*.3); al*=gl_FrontFacing?1.:.6; al=mix(al,b*.6,ed); gl=b*(ed*.22+(dia-hol)*(.16+run*.9))*(1.-vH*.6); al=mix(al,a*.45,hol); }
  else if(vU.x>-1.5){ al=mix(vec3(.66,.56,.38),vec3(.94,.88,.74),smoothstep(.05,.34,vU.y)); al*=.85+.25*tx(vL.xz*2.).r; gl=b*.12*smoothstep(.2,.0,length(vL.xz-vec2(0.,-.10))); }
  else if(vU.x>-2.5){ float sl=smoothstep(.034,.018,abs(vL.x))*smoothstep(.12,.09,abs(vL.y))*step(-.06,vL.z); al=b*.4; gl=mix(b,vec3(1.),.3)*(1.1+1.2*pow(max(dot(N,V),0.),2.))*br*(1.-.97*sl)*1.4; }
  else { al=vec3(.7,.6,.42); gl=b*vU.y*.5; }`;

// the cup: a carved chalice on the floor with a flame standing in it, and a ring of curled fronds that fold in over the flame when you go by.
// aA: x the angle round it, y how far along, z 0, w what it is: 0 the chalice, 1 a frond, 2 the flame
export function cup() {
  const o = [], pr = [[0.40, 0], [0.38, 0.05], [0.24, 0.12], [0.15, 0.24], [0.145, 0.36], [0.24, 0.46], [0.40, 0.58], [0.50, 0.74], [0.52, 0.86], [0.47, 0.86], [0.43, 0.74], [0.30, 0.62], [0.02, 0.56]], C = new THREE.LatheGeometry(new THREE.SplineCurve(pr.map((q) => new THREE.Vector2(...q))).getPoints(44), 64), p = C.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), hi = ss(0.45, 0.86, y), k = 1 + 0.06 * Math.cos(a * 9) * (0.4 + hi) * (y > 0.02 ? 1 : 0); p.setXYZ(i, x * k, y + 0.07 * hi * hi * Math.cos(a * 9), z * k); } C.computeVertexNormals(); o.push([C, (x, y) => ({ aA: [0, y, 0, 0] })]);
  // the fronds, rolled at the tip like a fern before it opens
  for (const [n, r0, L, off] of [[9, 0.47, 1, 0], [6, 0.34, 0.72, 0.3]]) for (let i = 0; i < n; i++) { const a = i / n * TAU + off, pts = [], c = Math.cos(a), s = Math.sin(a); let r = r0, y = 0.80, f = 1.25; const N = 34; for (let j = 0; j <= N; j++) { pts.push([c * r, y, s * r]); const u = j / N, st = L * (0.062 - 0.040 * u); f -= (0.015 + 0.40 * ss(0.35, 1, u)) * 1.0; r += Math.cos(f) * st; y += Math.sin(f) * st; }
    const sd = [-s, 0, c], g = tube(pts, (u) => (0.040 - 0.018 * u) * (0.8 + 0.2 * L), 40, 7); o.push([g, (x, yy, z, u) => ({ aA: [a, u, r0, 1] })]);
    o.push([silk((u) => { const q = Math.min(N, u * N * 0.72), j = Math.floor(q), e = Math.min(N, j + 1), h = q - j; return [0, 1, 2].map((m) => pts[j][m] + (pts[e][m] - pts[j][m]) * h); }, () => sd, (u) => 0.105 * L * Math.sin(Math.min(1, 0.05 + u) * Math.PI) ** 0.7 * (0.82 + 0.18 * Math.cos(u * 40)), 28, 4), (x, yy, z, u) => ({ aA: [a, u * 0.72, r0, 1] })]); }
  o.push([turn(loft(14, 12, (u, a) => { const r = 0.135 * Math.sin(Math.min(1, u * 0.9 + 0.09) * Math.PI) ** 0.85 * (1 - 0.4 * u); return [Math.cos(a) * r, 0.58 + u * 0.78, Math.sin(a) * r]; })), (x, y) => ({ aA: [0, (y - 0.58) / 0.78, 0, 2] })]);
  return gather(o, [['aA', 4]]);
}
export const cupVS = `${HEAD}${UNDER}${SURGE}${NEAR}attribute vec4 iP,iS; attribute vec4 aA; varying vec3 vP,vN,vL; varying float vH; varying vec2 vC; varying vec4 vU;
void main(){ float t=uTime, sz=iS.x, k=near(iP.xyz+vec3(0.,1.4*sz,0.),13.*sz); vec3 p=position, n=normal; vL=position;
  if(aA.w>.5&&aA.w<1.5){ vec3 r=vec3(cos(aA.x),0.,sin(aA.x)), h=r*aA.z+vec3(0.,.80,0.), q=p-h; float vr=dot(q,r), vy=q.y, th=-k*1.02+sin(t*1.1+aA.x*2.+iS.z-aA.y*1.6)*.10*aA.y+.10*sin(t*.7+iS.z), c=cos(th), s=sin(th); vec3 tg=q-r*vr-vec3(0.,vy,0.); p=h+tg+r*(vr*c+vy*s)+vec3(0.,vy*c-vr*s,0.); float nr=dot(n,r); n=n-r*nr-vec3(0.,normal.y,0.)+r*(nr*c+normal.y*s)+vec3(0.,normal.y*c-nr*s,0.); } // they lean in over the flame, each a little after the last
  if(aA.w>1.5){ p.y=.58+(p.y-.58)*(1.-.45*k+.08*sin(t*3.+iS.z)); p.x+=sin(t*2.3-aA.y*4.+iS.z)*.10*aA.y; p.z+=cos(t*1.9-aA.y*3.+iS.z)*.09*aA.y; }
  float c=cos(iP.w), s=sin(iP.w); p.xz=mat2(c,-s,s,c)*p.xz; n.xz=mat2(c,-s,s,c)*n.xz; vP=iP.xyz+p*sz; float hh=aA.w>.5&&aA.w<1.5?aA.y:0.; vP.xz+=surge(vP,iS.w).xz*hh*hh*.5*sz; vN=n; vH=aA.y; vC=vec2(iS.y,k); vU=aA; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`;
export const cupBody = `float fl=.85+.15*sin(uTime*4.+vP.x*3.); if(vU.w<.5){ float an=atan(vL.z,vL.x), st=smoothstep(.10,.0,abs(fract(an*9./6.2832)-.5)-.02)*smoothstep(.42,.5,vH), bd=smoothstep(.012,.004,abs(vH-.14))+smoothstep(.012,.004,abs(vH-.40)), in1=1.-smoothstep(.36,.50,length(vL.xz))*1.; al=mix(vec3(.42,.38,.36),a*.8,smoothstep(.40,.75,vH))*(.70+.55*tx(vec2(an*.9,vH*1.7)).r); al=mix(al,b*.6,clamp(bd,0.,1.)*.6); gl=b*(st*.22+bd*.12)*fl; if(vH>.54&&in1>.2) gl+=mix(b,vec3(1.,.8,.5),.4)*in1*.7*fl; }
  else if(vU.w<1.5){ al=mix(a*.7,mix(a,b,.55),smoothstep(.1,.9,vH)); al*=.85+.3*tx(vL.xz*2.+vL.y).r; gl=b*(smoothstep(.55,1.,vH)*.34*(1.-vC.y*.5)+.10*smoothstep(.25,.0,vH)); }
  else { al=b*.4; gl=mix(b,vec3(1.,.93,.8),.55)*(1.0+1.1*pow(max(dot(N,V),0.),1.5))*fl*(1.-.35*vC.y); }`;
