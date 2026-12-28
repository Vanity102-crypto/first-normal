// What Callum's drawn beings are made of (beings.js puts them in the world). Each one is built in a worker, in its own file (egel.js and so on),
// out of clay (sculpt.js), cloth, feathers and plates, and tied to a few bones, so it bends in one piece. This file has the tools for that, and the one shader they all wear.
import * as THREE from './three.module.js';
import { sculpt } from './sculpt.js';
import { HEAD, GROUND, UNDER } from './shaders.js';
export const TAU = Math.PI * 2, NB = 20, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, bump = (x, m, w) => Math.exp(-(((x - m) / w) ** 2));
export const rand = (q) => () => (q = (q * 16807) % 2147483647) / 2147483647, both = (f) => [1, -1].flatMap(f);
// what a part is made of. The shader goes by these
export const SKIN = 0, SHELL = 1, CLOTH = 2, EYE = 3, LID = 4, FEATHER = 5, FUR = 6, GLOW = 7, STONE = 8;
// a smooth line through points, and its own frame (which way it goes, and two directions across) that never twists suddenly
export const curve = (pts, t = 0.5) => new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, 'catmullrom', t);
export const pick = (a, u) => { const k = clamp(u, 0, 1) * (a.length - 1), i = Math.min(a.length - 2, Math.floor(k)), f = k - i, g = f * f * (3 - 2 * f); return a[i] + (a[i + 1] - a[i]) * g; };
// a skin over a grid: f(u, v) gives the point. wrap: v goes all the way round. The normals are smooth over the seam
export function sheet(n, m, f, wrap = false, flip = false) {
  const W = wrap ? m : m + 1, P = new Float32Array((n + 1) * W * 3), T = new Float32Array((n + 1) * W * 4), A = new Float32Array((n + 1) * W).fill(1), I = [];
  for (let i = 0; i <= n; i++) for (let j = 0; j < W; j++) { const q = f(i / n, j / m), k = i * W + j; P.set([q[0], q[1], q[2]], k * 3); if (q[3]) T.set(q[3], k * 4); if (q[4] != null) A[k] = q[4]; }
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * W + j, b = i * W + (j + 1) % W, c = a + W, d = b + W; if (flip) I.push(a, c, b, b, c, d); else I.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return { P, N: g.attributes.normal.array, I: new Uint32Array(I), T, A, n, W };
}
// a strand, a horn, a finger: a tube along a line, r(u) thick, squashed by sq across
export function strand(pts, r, n = 12, m = 7, o = {}) {
  const c = curve(pts, o.t ?? 0.5), R = typeof r === 'function' ? r : (u) => r * (1 - u * 0.96), S = [], up = new THREE.Vector3(...(o.up || [0, 0, 1])); let X = null;
  for (let i = 0; i <= n; i++) { const u = i / n, p = c.getPoint(u), t = c.getTangent(u); const x = X ? X.clone().addScaledVector(t, -X.dot(t)) : up.clone().addScaledVector(t, -up.dot(t)); if (x.lengthSq() < 1e-6) x.set(1, 0, 0).addScaledVector(t, -t.x); x.normalize(); X = x; S.push([p, x, new THREE.Vector3().crossVectors(t, x)]); }
  const sq = o.sq ?? 1, rd = o.rnd ?? 0; return sheet(n, m, (u, v) => { const [p, x, y] = S[Math.round(u * n)], a = v * TAU, q = R(u), ca = Math.cos(a) * q * sq, sa = Math.sin(a) * q; return [p.x + x.x * ca + y.x * sa, p.y + x.y * ca + y.y * sa, p.z + x.z * ca + y.z * sa, [u, v, rd, 0], o.ao ? o.ao(u) : 1]; }, true, true);
}
export class Body {
  constructor() { this.L = []; }
  // clay. prims carry b (which bone), k, c [r, g, b, 1]. kd: what it is made of, tau: how softly one bone runs into the next
  clay(prims, h, kd = SKIN, tau = 1.1, tf = null) {
    const B = sculpt(prims, h, null), V = B.P.length / 3, Bi = new Float32Array(V * 4), Bw = new Float32Array(V * 4), C = new Float32Array(V * 4), T = new Float32Array(V * 4), bs = [...new Set(prims.map((p) => p.b || 0))], w = new Float64Array(NB), by = bs.map((b) => prims.filter((p) => (p.b || 0) === b));
    for (let v = 0; v < V; v++) { const x = B.P[v * 3], y = B.P[v * 3 + 1], z = B.P[v * 3 + 2];
      if (bs.length === 1) { Bi[v * 4] = bs[0]; Bw[v * 4] = 1; } else { let best = 1e9; bs.forEach((b, i) => { let m = 1e9; for (const p of by[i]) { const X = p.box; if (x < X[0] - 12 * tau || y < X[1] - 12 * tau || z < X[2] - 12 * tau || x > X[3] + 12 * tau || y > X[4] + 12 * tau || z > X[5] + 12 * tau) continue; m = Math.min(m, p.d(x, y, z)); } w[i] = m; best = Math.min(best, m); });
        const o = bs.map((b, i) => [b, Math.exp(-(w[i] - best) / tau)]).filter((q) => q[1] > 0.004).sort((a, b) => b[1] - a[1]).slice(0, 4), s = o.reduce((a, b) => a + b[1], 0); o.forEach(([b, k], j) => { Bi[v * 4 + j] = b; Bw[v * 4 + j] = k / s; }); }
      C.set([B.C[v * 4], B.C[v * 4 + 1], B.C[v * 4 + 2], kd + clamp(B.X[v * 4 + 2], 0, 0.998) * 0.5], v * 4); if (tf) T.set(tf(x, y, z), v * 4); }
    this.L.push({ P: B.P instanceof Float32Array ? B.P : new Float32Array(B.P), N: B.N, C, T, Bi, Bw, I: B.I }); return this; }
  // a sheet or a strand. b: a bone, or (x, y, z, t) => [[bone, how much], ...]. c: a colour, or (x, y, z, t, n) => colour. ao: over the sheet's own
  skin(g, b, kd, c, ao = null) {
    const V = g.P.length / 3, Bi = new Float32Array(V * 4), Bw = new Float32Array(V * 4), C = new Float32Array(V * 4); const T = g.T || new Float32Array(V * 4);
    for (let v = 0; v < V; v++) { const x = g.P[v * 3], y = g.P[v * 3 + 1], z = g.P[v * 3 + 2], t = T.subarray(v * 4, v * 4 + 4); if (typeof b === 'number') { Bi[v * 4] = b; Bw[v * 4] = 1; } else { const o = b(x, y, z, t).filter((q) => q[1] > 0.003).slice(0, 4), s = o.reduce((a, q) => a + q[1], 0); o.forEach(([i, k], j) => { Bi[v * 4 + j] = i; Bw[v * 4 + j] = k / s; }); }
      const q = typeof c === 'function' ? c(x, y, z, t, g.N.subarray(v * 3, v * 3 + 3)) : c, a = (g.A ? g.A[v] : 1) * (ao ? ao(x, y, z, t) : 1); C.set([q[0], q[1], q[2], kd + clamp(a, 0, 0.998) * 0.5], v * 4); }
    this.L.push({ P: g.P, N: g.N, C, T, Bi, Bw, I: g.I }); return this; }
  // a three.js shape
  shape(g, b, kd, c, tf = null, ao = null) { const P = g.attributes.position.array, N = g.attributes.normal.array, V = P.length / 3, T = new Float32Array(V * 4); if (tf) for (let v = 0; v < V; v++) T.set(tf(P[v * 3], P[v * 3 + 1], P[v * 3 + 2], g.attributes.uv?.getX(v), g.attributes.uv?.getY(v)), v * 4); return this.skin({ P, N, T, I: g.index ? g.index.array : Uint32Array.from({ length: V }, (_, i) => i) }, b, kd, c, ao); }
  done() { let nV = 0, nI = 0; for (const a of this.L) { nV += a.P.length / 3; nI += a.I.length; } const o = { position: new Float32Array(nV * 3), normal: new Float32Array(nV * 3), aC: new Float32Array(nV * 4), aT: new Float32Array(nV * 4), aBi: new Uint8Array(nV * 4), aBw: new Float32Array(nV * 4), I: new Uint32Array(nI) }; let v = 0, i = 0;
    for (const a of this.L) { o.position.set(a.P, v * 3); o.normal.set(a.N, v * 3); o.aC.set(a.C, v * 4); o.aT.set(a.T, v * 4); o.aBi.set(a.Bi, v * 4); o.aBw.set(a.Bw, v * 4); for (let j = 0; j < a.I.length; j++) o.I[i + j] = a.I[j] + v; v += a.P.length / 3; i += a.I.length; } return o; }
}
export function geometry(o) { const g = new THREE.BufferGeometry(); for (const [n, k] of [['position', 3], ['normal', 3], ['aC', 4], ['aT', 4], ['aBi', 4], ['aBw', 4]]) g.setAttribute(n, new THREE.BufferAttribute(o[n], k)); g.setIndex(new THREE.BufferAttribute(o.I, 1)); return g; }

// ---------- the shader. uK: metres to one of its own. uGy: the height of the ground it stands on. uLook: how much it has noticed you. uX: four numbers each being uses its own way
export const beingVS = `${HEAD}attribute vec4 aC,aT,aBi,aBw; uniform mat4 uB[${NB}]; uniform vec4 uX,uSway; varying vec3 vP,vN,vL,vM; varying vec4 vC,vT;
void main(){ mat4 S=uB[int(aBi.x+.1)]*aBw.x; if(aBw.y>0.) S+=uB[int(aBi.y+.1)]*aBw.y; if(aBw.z>0.) S+=uB[int(aBi.z+.1)]*aBw.z; if(aBw.w>0.) S+=uB[int(aBi.w+.1)]*aBw.w;
  vec3 p=position; float kd=floor(aC.a+.001); if(kd>1.5&&kd<2.5&&uSway.x>0.){ float k=smoothstep(uSway.y,uSway.z,p.y); k*=k; vec2 d=normalize(p.xz+.001); float w=sin(uTime*.55+p.x*.09+p.z*.05)*.6+sin(uTime*1.03-p.x*.13+p.y*.05)*.3+sin(uTime*1.7+p.z*.21+p.y*.11)*.12; p.xz+=(d*w+vec2(.5,.1)*w)*uSway.x*k; }
  if(kd>5.5&&kd<6.5) p.xz+=vec2(sin(uTime*1.1+aT.z*20.+aT.x*2.),cos(uTime*.8+aT.z*31.))*aT.x*aT.x*uSway.w;
  vec4 q=modelMatrix*(S*vec4(p,1.)); vN=mat3(modelMatrix)*(mat3(S)*normal); vL=position; vM=normal; vC=aC; vT=aT; vP=q.xyz; gl_Position=projectionMatrix*viewMatrix*q; }`;
const TOOLS = `uniform float uK,uGy,uLook,uSnow,uWetK; uniform vec4 uX,uSway; uniform vec3 uEyeC,uGlowC; uniform vec4 uPLt[2]; uniform vec3 uPLc[2]; varying vec3 vP,vN,vL,vM; varying vec4 vC,vT;
vec3 bumq(vec3 N,vec3 P,vec2 dh,float k){ vec3 a=dFdx(P),b=dFdy(P),r=cross(b,N),t=cross(N,a); float d=dot(a,r); vec3 g=sign(d)*(dh.x*r+dh.y*t); float l=length(g), m=abs(d)*.62; if(m<1e-12) return N; g*=min(1.,m/max(l*k,1e-9)); return normalize(abs(d)*N-g*k); }
vec3 w3(vec3 n){ vec3 w=pow(abs(n)+.001,vec3(4.)); return w/(w.x+w.y+w.z); }
float nz(vec3 p,vec3 w){ return tx(p.zy).r*w.x+tx(p.xz+.37).g*w.y+tx(p.xy+.71).b*w.z; }
float nb(vec3 p,vec3 w){ return texture2D(uTex,p.zy,2.).r*w.x+texture2D(uTex,p.xz+.37,2.).g*w.y+texture2D(uTex,p.xy+.71,2.).b*w.z; }
#define DS(h) vec2(dFdx(h),dFdy(h))
`;
export const beingFS = (own = '') => `${HEAD}${GROUND}${UNDER}${TOOLS}
void main(){ vec3 rp=vP-cameraPosition; float D=length(rp); vec3 V=-rp/D, N=normalize(vN), M=normalize(vM), W=w3(M);
  { float k=smoothstep(3.,14.,D); if(k<.999&&fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>k) discard; }
  float kd=floor(vC.a+.001), ao=clamp(fract(vC.a)*2.,0.,1.); vec3 al=pow(vC.rgb,vec3(2.2)); if((kd>1.5&&kd<2.5||kd>4.5&&kd<6.5)&&dot(N,V)<0.) N=-N;
  float sp=.05, sh=20., sss=0., fw=length(fwidth(vL)), near=smoothstep(1.4,.3,fw), fine=smoothstep(.4,.1,fw), h=0.; vec3 em=vec3(0.);
  if(kd<.5||kd>3.5&&kd<4.5){ // old skin: mottled, folded, darker in every crease
    float m1=nz(vL*.021,W), m2=nb(vL*.083,W), m3=nb(vL*.37,W); al*=.76+.48*m1; al=mix(al,al*vec3(.84,.80,.86),smoothstep(.5,.78,m2)*.6); al*=mix(vec3(.34,.30,.38),vec3(1.),pow(ao,.85));
    float w1=1.-abs(nb(vL*vec3(.030,.11,.030)+m1*.12,W)*2.-1.), w2=1.-abs(nb(vL*vec3(.10,.38,.10)+m1*.2,W)*2.-1.), wr=(pow(w1,7.)*near+pow(w2,8.)*fine*.4)*(1.-uX.x); al*=1.-wr*.28; h=(m2-.5)*.26+(m3-.5)*.05*fine-pow(w1,3.)*.05*near; sp=.10; sh=14.; sss=.30;
  } else if(kd<1.5){ // shell and horn: growth lines along it, chips, a hard shine on the edges
    float m=nb(vL*.05,W), g=nb(vL*.23,W), r=.5+.5*sin(vT.x*vT.w*40.+m*7.); al*=(.62+.7*m)*(.84+.3*r*near); al*=mix(vec3(.22,.16,.18),vec3(1.),pow(ao,.8)); h=r*.05*near+(g-.5)*.16*near; al=mix(al,al*1.7+.03,smoothstep(.62,.9,g)*.35*near); sp=.42; sh=46.;
  } else if(kd<2.5){ // heavy wool: worn along the folds, the weave close up
    float m=nb(vL*.045,W), w=nb(vL*vec3(.42,.09,.42),W), f=vT.z; al*=(.66+.62*m)*(.82+.36*w)*mix(.60,1.22,f); al*=mix(1.,.90+.10*sin(vL.y*11.+w*3.)*sin((vL.x+vL.z)*9.),fine); al*=mix(.45,1.,ao); h=(w-.5)*.34*near+(m-.5)*.5; sp=.02; sh=8.;
  } else if(kd<3.5){ @EYE@
  } else if(kd<5.5){ // feathers: vT.x along it, vT.y across, vT.z which one, vT.w how lit its edge is
    float x=abs(vT.y), q=vT.x, st=exp(-x*x*420.), bb=tx(vec2(vT.y*.9+q*2.6*sign(vT.y),q*.35+vT.z*7.)).r, b2=tx(vec2(vT.y*3.1+q*8.*sign(vT.y),q*.8+vT.z*3.)).g; al*=(.66+.5*bb*mix(.5,1.,near)+.25*(b2-.5)*fine)*(.80+.42*fract(vT.z*7.13)); al*=1.-.30*smoothstep(.6,1.,x); al=mix(al,al*1.8+.05,st*near); al=mix(al,al*.45,smoothstep(.25,.0,q)); al*=mix(.40,1.,ao); h=(bb-.5)*.22*near+st*.12; sp=.12; sh=16.; sss=.25;
  } else if(kd<6.5){ // fur and long hair, light at the tips
    float g=tx(vec2(vT.y*1.7+vT.z*9.,vT.x*.6)).r; al*=(.55+.75*g)*mix(.5,1.35,vT.x)*mix(.45,1.,ao); sp=.08; sh=12.; sss=.35;
  } else if(kd<7.5){ em=al*uGlowC*vT.x; al*=.2; }
  else { // old stone: laid down in layers, stained where rain has run down it, cracked, sand lying on whatever faces up
    float m=nz(vL*.017,W), g=nb(vL*.09,W), p=nb(vL*.33,W), st=tx(vec2(vL.y*.045+m*.25,.3)).r, run=tx(vec2((vL.x+vL.z)*.05,vL.y*.004)).b, ck=pow(1.-abs(nb(vL*.028+m*.2,W)*2.-1.),22.)*step(.45,m); al*=(.62+.55*m)*(.74+.5*st)*(.8+.4*g); al*=1.-.42*smoothstep(.5,.8,run)*(1.-abs(M.y)); al*=1.-.65*ck*near; al*=mix(vec3(.26,.22,.26),vec3(1.),pow(ao,.8)); h=(g-.5)*.42*near+(p-.5)*.12*near-ck*.12+(st-.5)*.22; sp=.05; sh=12.;
    al=mix(al,mix(uSandA,vec3(.5),.15)*.9,smoothstep(.55,.95,N.y+(g-.5)*.5)*.8); }
  @OWN@
  N=bumq(N,vP,DS(h*uK),1.);
  float gy=vP.y-uGy, wet=uWetK*smoothstep(0.,-1.,(vP.y-uX.w)/max(uK*4.,.01)); 
  if(uSnow>0.&&!(kd>2.5&&kd<3.5)&&kd<6.5){ float n=nb(vL*.07,W)*.6+nz(vP*.045,w3(N))*.4, s=smoothstep(.30,.62,N.y+(n-.5)*.9-(1.-uSnow)*.9-(kd<.5||kd>3.5&&kd<4.5?.42:0.))*mix(.55,1.,ao); al=mix(al,vec3(.80,.85,.95),s); sp=mix(sp,.05,s); sss=mix(sss,.4,s); }
  float NL=dot(N,uSun), csh=mix(.25,1.,cloudSh(vP)), nl=smoothstep(-.22,.9,NL)*csh;
  vec3 c=al*(uSunC*nl*.95*mix(1.,ao,.5)+(uAmb*(.72+.35*N.y)+uHor*.12)*mix(.28,1.,ao)+mix(uSandA,uSandB,front(vec2(vP.x,-vP.z)))*uSunC*.12*max(-N.y,0.));
  c+=al*uSunC*vec3(1.,.55,.40)*sss*.5*pow(max(dot(-V,uSun),0.),2.)*smoothstep(-.9,.3,NL)*csh+al*uSunC*vec3(.30,.10,.07)*sss*smoothstep(-.5,.05,NL)*smoothstep(.45,-.05,NL)*ao;
  if(kd>7.5) c+=al*mix(uSandA,uSandB,front(vec2(vP.x,-vP.z)))*uSunC*(.24-.16*N.y)*mix(.3,1.,ao); // the lit sand all round throws light up it
  float NV=max(dot(N,V),0.), rim=pow(1.-NV,3.); c+=(uSunC*.42*pow(max(dot(-V,uSun),0.),2.)+uHor*.32+uMid*.12)*rim*(al+.10)*ao;
  c+=uSunC*pow(max(dot(N,normalize(V+uSun)),0.),sh)*sp*nl+min(skyBase(reflect(-V,N)),vec3(4.))*(.04+.96*pow(1.-NV,5.))*sp*.9*ao;
  { float lum=dot(uSunC*.35+uAmb,vec3(.3,.6,.1)), ng=smoothstep(.45,.06,lum); c+=al*vec3(.10,.13,.20)*ng*max(dot(N,normalize(vec3(-.35,.7,.62))),0.)*ao+(al+.05)*vec3(.16,.24,.36)*pow(1.-NV,2.6)*ng*.7*ao; }
  for(int i=0;i<2;i++){ vec4 L=uPLt[i]; if(L.w<=0.) continue; vec3 q=L.xyz-vP; float d2=dot(q,q); c+=al*uPLc[i]*max(dot(N,q*inversesqrt(d2+1.))*.85+.15,0.)/(1.+d2/(L.w*L.w)); }
  c+=al*boltL(vP,N)*1.6; { vec3 q=uShip.xyz-vP; float l=dot(q,q); if(l<30000.) c+=(al+.02)*uShipL*5./(1.+l*.012)*max(.2,dot(N,q/sqrt(l+.01))); }
  { float w=front(vec2(vP.x,-vP.z)); vec3 sd=mix(uSandA,uSandB,w)*(uSunC*smoothstep(-.1,.7,N.y)*nl*.6+uAmb*.8); float g=vP.y-land(vec2(vP.x,-vP.z)).x, n=tx(vP.xz*.021).r*10.+tx(vP.xz*.11).g*3.; c=mix(mix(sd,c,.12),c,mix(1.,smoothstep(0.,9.,g+n-6.),uX.z)); }
  c=underL(c,vP,N,al); c+=em; gl_FragColor=vec4(fogged(c,rp,vP.y+30.),0.); }`.replace('@OWN@', own.own || '').replace('@EYE@', own.eye || EYEG);
// the eye. vT.xyz: where on the ball, with -z straight out. A pale old stone with a small pupil in a thin ring; it lights a little when it sees you
const EYEG = `vec3 e=normalize(vT.xyz); float th=acos(clamp(-e.z,-1.,1.)), an=atan(e.y,e.x), fib=tx(vec2(an*.95,th*1.7)).r*.6+tx(vec2(an*2.3,th*3.)).g*.4, pu=.115*(1.+.2*uLook), ir=pu*2.3, vein=smoothstep(.60,.68,tx(vec2(an*1.3,th*.8)+.3).r)*smoothstep(.5,1.3,th);
    al=pow(mix(uEyeC,uEyeC*vec3(.72,.62,.70),vein*.5+smoothstep(.6,1.5,th)*.6),vec3(2.2)); float iri=smoothstep(ir+.03,ir-.03,th), pup=smoothstep(pu+.02,pu-.015,th); al=mix(al,al*mix(vec3(.45,.55,.75),vec3(.9,1.,1.1),fib),iri); al*=1.-exp(-pow((th-ir)/.04,2.))*.6; al=mix(al,vec3(.002,.002,.004),pup);
    al*=mix(.30,1.,ao); em=pow(uEyeC,vec3(2.2))*uGlowC*(1.-pup)*(.18+.9*uLook)*mix(.7,1.5,iri*fib)*ao; sp=.9; sh=220.; `;
