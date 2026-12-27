// Ravines: cuts deep into the ground that you can drop into and fly along. Each one is a stretch of the path with the land taken out under it,
// a long dive in at the start and a long ramp out at the end. The ground (terrain.js) and the picture (the same sum in GLSL) both take it away, so you
// touch exactly what you see. Plain numbers only, nothing imported, because the ground reads it.
// a: where the lip is, b: where the ramp out ends, off: how far off the path its middle runs, D: how deep, F: half the floor, W: how wide the wall is
export const CUT = { L: [] };
export const RIN = 190, ROUT = 330, CH = 2.4; // CH: how deep the stream's bed is in the middle of the floor // how long the dive in and the ramp out are
const ss = (x) => { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); }, T = Math.PI * 2, md = (v) => ((v % T) + T) % T;
// the same line as course.js pathX, measured from the lip so the picture can do it with small numbers
export const midX = (o, u) => o.off + 92 * Math.sin(u / 830 + o.p1) + 38 * Math.sin(u / 337 + o.p2);
// how wide the floor is along the way: it narrows and opens again, so the walls come in at you and back
export const floorW = (o, u) => o.F * (1 + 0.24 * Math.sin(u / 157 + o.q) + 0.10 * Math.sin(u / 61 + o.q * 2.3));
// put one in. Asking twice for the same one changes nothing
export function addCut(a, len, off, D, F, W = 11, q = 0) {
  if (CUT.L.some((o) => Math.abs(o.a - a) < 1)) return CUT.L.find((o) => Math.abs(o.a - a) < 1);
  const o = { a, b: a + len, off, D, F, W, q: q % T, p1: md(a / 830), p2: md(a / 337 + 1) }; CUT.L.push(o); CUT.L.sort((x, y) => x.a - y.a); return o;
}
// anything well behind where flying starts from can go
export function trimCuts(s) { CUT.L = CUT.L.filter((o) => o.b > s - 9000 && o.a < s + 40000); }
// how far down along the way: 0 before the lip, the dive in, all the way down, then the long ramp out
export const depthK = (o, u) => ss(u / RIN) * (1 - ss((u - (o.b - o.a - ROUT)) / ROUT));
// how much ground goes at x, s. k: how far in from the wall, 1 on the floor
export function cutAt(x, s) {
  const L = CUT.L; let h = 0; for (let i = 0; i < L.length; i++) { const o = L[i]; if (s < o.a || s > o.b) continue; const u = s - o.a, e = Math.abs(x - midX(o, u)) - floorW(o, u), W = o.W * (1 + 0.35 * Math.sin(u / 23 + o.q * 3.1));
    if (e > W) continue; const k = depthK(o, u), f = floorW(o, u); h += o.D * k * (1 - ss(e / W)) + CH * k * (1 - ss((e + f) / (f * 0.3))); } return h;
}
// how deep in a ravine a point is, 0 out on the land, and which one
export function inCut(x, s) { for (const o of CUT.L) { if (s < o.a || s > o.b) continue; const u = s - o.a, e = Math.abs(x - midX(o, u)) - floorW(o, u); if (e < o.W) return { o, u, e, k: depthK(o, u) }; } return null; }
// ---- the same, for the picture. uCutA: a and b from the floating origin, off, D. uCutB: F, W, the two phases of the path. uCutC: q
export const NCUT = 4;
export const CUTG = `uniform vec4 uCutA[${NCUT}],uCutB[${NCUT}]; uniform float uCutQ[${NCUT}];
float cutH(vec2 p){ float h=0.; for(int i=0;i<${NCUT};i++){ vec4 A=uCutA[i]; if(A.w<=0.||p.y<A.x||p.y>A.y) continue; vec4 B=uCutB[i]; float q=uCutQ[i], u=p.y-A.x, L=A.y-A.x;
  float c=A.z+92.*sin(u/830.+B.z)+38.*sin(u/337.+B.w), f=B.x*(1.+.24*sin(u/157.+q)+.10*sin(u/61.+q*2.3)), W=B.y*(1.+.35*sin(u/23.+q*3.1)), e=abs(p.x-c)-f; if(e>W) continue;
  float k=smoothstep(0.,1.,u/${RIN}.)*(1.-smoothstep(0.,1.,(u-(L-${ROUT}.))/${ROUT}.)); h+=A.w*k*(1.-smoothstep(0.,1.,e/W))+${CH}*k*(1.-smoothstep(0.,1.,(e+f)/(f*.3))); } return h; }
// the same, and more: x how much ground went, y how deep the floor is here, z how far out from the floor (under 0 on it), w how wide the wall is. y 0 out on the land
vec4 cutI(vec2 p){ for(int i=0;i<${NCUT};i++){ vec4 A=uCutA[i]; if(A.w<=0.||p.y<A.x||p.y>A.y) continue; vec4 B=uCutB[i]; float q=uCutQ[i], u=p.y-A.x, L=A.y-A.x;
  float c=A.z+92.*sin(u/830.+B.z)+38.*sin(u/337.+B.w), f=B.x*(1.+.24*sin(u/157.+q)+.10*sin(u/61.+q*2.3)), W=B.y*(1.+.35*sin(u/23.+q*3.1)), e=abs(p.x-c)-f; if(e>W) continue;
  float k=smoothstep(0.,1.,u/${RIN}.)*(1.-smoothstep(0.,1.,(u-(L-${ROUT}.))/${ROUT}.)); return vec4(A.w*k*(1.-smoothstep(0.,1.,e/W)),A.w*k,e,W); } return vec4(0.); }
`;
// how a ravine looks from inside, for the ground's own shader: rock laid down in layers, rain run down it, moss low down where it stays damp,
// grass hanging on at the lip, and less and less sky the further down you go. Changes alb and N in place
export const CUTS = `void ravS(inout vec3 alb,inout vec3 N,vec3 P,vec2 p,float D,vec3 sB){ vec4 q=cutI(p); if(q.y<2.) return; float dp=clamp(q.x/q.y,0.,1.), wl=smoothstep(-3.,1.5,q.z)*(1.-smoothstep(q.w*.80,q.w*1.02,q.z));
  float y=P.y+(tx(p*.0113).r-.5)*7.+(tx(vec2(p.y*.0037+.2,P.y*.0021)).g-.5)*16., L1=tx(vec2(y*.031,p.y*.0006+.3)).r, L2=tx(vec2(y*.13,p.y*.0021+.7)).g, L3=tx(vec2((y+.5)*.13,p.y*.0021+.7)).g, run=tx(vec2(p.y*.083+p.x*.02,y*.0045)).b;
  vec3 rk=mix(vec3(.38,.34,.29),vec3(.62,.57,.48),smoothstep(.2,.8,L1*.75+L2*.25))*mix(vec3(1.),uStone*1.5,.25); rk*=mix(1.,.62,smoothstep(.48,.78,run)); float jt=smoothstep(.035,.0,abs(fract(p.y*.061+tx(vec2(p.y*.013,y*.017)).r*1.3)-.5)-.455)*smoothstep(.3,.6,tx(vec2(p.y*.02,y*.05)).b); rk*=1.-.5*jt; rk=mix(rk,rk*vec3(.80,.86,.72),smoothstep(.55,.9,L2));
  float ms=smoothstep(.45,.95,dp)*smoothstep(.35,.7,tx(p*.047+y*.013).g+N.y*.35)*(.55+.45*smoothstep(.2,.6,L2)); rk=mix(rk,sB*vec3(.55,.75,.45)*.85,ms*.8);
  float lip=smoothstep(.16,.04,dp)*smoothstep(.3,.65,tx(p*.09+y*.05).r+.25); alb=mix(alb,rk,wl*(1.-lip)*.92);
  if(q.z<0.){ float fl=smoothstep(0.,-6.,q.z); alb=mix(alb,mix(alb,sB*.62,.55)*(.8+.4*tx(p*.21).b),fl*dp); }
  alb*=mix(1.,.50,pow(dp,1.4))*mix(1.,.85,wl*(1.-dp)); N=normalize(N+vec3(0.,(L3-L2)*4.*wl*smoothstep(300.,30.,D),0.)); }
`;
// fill the uniforms with the ones nearest s, from the floating origin O
export function cutU(U, s, O) { const A = U.uCutA.value, B = U.uCutB.value, Q = U.uCutQ.value; let n = 0; for (const o of CUT.L) { if (o.b < s - 900 || o.a > s + 4800) continue; if (n >= NCUT) break; A[n].set(o.a - O, o.b - O, o.off, o.D); B[n].set(o.F, o.W, o.p1, o.p2); Q[n] = o.q; n++; } for (let i = n; i < NCUT; i++) A[i].set(0, 0, 0, 0); }
export const cutUni = (v, V4) => ({ uCutA: v(Array.from({ length: NCUT }, () => new V4())), uCutB: v(Array.from({ length: NCUT }, () => new V4())), uCutQ: v(new Float32Array(NCUT)) });
