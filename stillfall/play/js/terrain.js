// The land. One set of waves drives both the physics (CPU) and the picture (GLSL),
// so the droplet always touches exactly the ground you see.
// Every world has its own mix, see `land` in worlds.js: dunes, broad hills, long swells, mountains, mesas,
// the ranges to either side, how much the canyons pinch, how deep the great descents go, and open sea, which is the one that moves.
const T = Math.PI * 2;
import { CUT, cutAt, CUTG } from './cut.js'; import { LN, lineAt, LING } from './lines.js'; // lines made for speed, and ravines, cut out of whatever the land is
import { S as SOUL, soulH, soulV, SOLAND } from './soulland.js'; // the soul stage has a ground of its own
// every wave that moves with s gets a slot here, so its phase can be taken at a floating origin
const REG = [], reg = (f, p) => { REG.push([f, p]); return REG.length - 1; };
// group (0 dune, 1 broad, 2 swell), share, x freq, s freq, warp size, warp x freq, warp s freq, phases
const WAVES = [
  [0, 0.60, 0, T / 178, 0.95, T / 430, 0, 0.0, 0.4],
  [0, 0.24, T / 900, T / 287, 0.6, T / 350, 0, 1.3, 1.1],
  [0, 0.07, -T / 520, T / 101, 0.5, T / 210, 0, 2.1, 0.2],
  [1, 0.42, T / 820, T / 1900, 0.8, T / 1300, T / 2700, 0.7, 2.2],
  [1, 0.20, T / 330, T / 2300, 0.7, T / 900, T / 1700, 3.9, 0.9],
  [2, 0.78, T / 1900, T / 430, 0.55, T / 820, T / 2900, 0.5, 1.7],
  [2, 0.22, -T / 760, T / 263, 0.5, T / 540, T / 1900, 2.6, 0.3],
].map((w) => [...w, reg(w[3], w[7]), reg(w[6], w[8])]);
// fine crests, on any land with hills to it. They are part of the ground like everything else: what is drawn, what you touch and what things stand on is one height
const CREST = [
  [2.5, T / 2 / 150, T / 2 / 74, 1.5, T / 260, T / 390, 0.3, 1.9],
  [0.9, -T / 2 / 96, T / 2 / 43, 1.2, T / 140, T / 200, 1.7, 0.6],
].map((w) => [...w, reg(w[2], w[6]), reg(w[5], w[7])]);
// great ranges that rise to either side of the path
const RANGE = [T / 1450, T / 1010, 1.2, T / 620, T / 2100], iR0 = reg(RANGE[1], RANGE[2]), iR1 = reg(RANGE[4], 0);
// mountains: sharp ridge lines right across the path, with passes in them, and spurs running off
const MT = { x: T / 2 / 1700, s: T / 2 / 640, w: 0.75, wx: T / 880, ws: T / 2500, px: T / 610, ps: T / 1850, qx: T / 2 / 370, qs: T / 2 / 1250 };
const iM0 = reg(MT.s, 0.9), iM1 = reg(MT.ws, 2.0), iM2 = reg(MT.ps, 0.4), iM3 = reg(MT.qs, 1.1);
// mesas: flat tops in two storeys, with an edge to fly off
const ME = { x: T / 980, s: T / 690, w: 0.9, wx: T / 560, ws: T / 1600, qx: T / 430, qs: -T / 1240 };
const iE0 = reg(ME.s, 2.2), iE1 = reg(ME.ws, 0.5), iE2 = reg(ME.qs, 1.6);
// the sea. Real waves, long ones quicker than short ones, with sharp tops and wide troughs. wave length, heading, share, speed
const SEA = [[390, 0.10, 0.60, -0.9], [214, -0.42, 0.24, -1], [118, 0.62, 0.095, 1.25], [71, 2.75, 0.045, 1.25], [41, -0.9, 0.02, 1.25]].map(([l, a, k, v]) => { const n = T / l; return [n * Math.sin(a), n * Math.cos(a), k, Math.sqrt(9.8 * n) * v]; }), SK = 0.95, S0 = Math.exp(-2 * SK), SN = 2 / (1 - S0);
export const sea = { t: 0 }, NSEA = SEA.length;
// how choppy the sea is: the short waves grow and the long ones calm a little. x is what each wave is multiplied by, for the picture
const SEA0 = SEA.map((w) => w[2]); sea.x = new Float32Array(SEA.length).fill(1);
export function chop(c) { const m = [1 - 0.15 * c, 1 + 0.7 * c, 1 + 1.7 * c, 1 + 2.5 * c, 1 + 3.4 * c]; SEA.forEach((w, i) => { w[2] = SEA0[i] * m[i]; sea.x[i] = m[i]; }); }
const iW0 = reg(T / 1730, 1.1), iW1 = reg(T / 690, 0), iC = reg(T / 2350, 0.6);
// relief: what wind and water have done to the big shapes. Four amounts, after the nine in `land`:
// spurs (sharp ridge lines with gullies run down between them), washes (winding cuts the rain left), ledges (how much the high ground breaks into steps of rock, 0 to 1), and crags (how tall the bare outcrops stand, well off to the sides). The small rise and fall close up goes with the spurs.
// It is gentle along the way you fly and at its full size off to the sides, so a run stays as fair as it was and the land round it is never flat
const RL = { a: [T / 2 / 1500, T / 2 / 230, 0.9, T / 610, T / 1300, 0.35, T / 190, T / 900], b: [T / 2 / 260, T / 2 / 83, 1.1, T / 170, T / 520], k: [T / 700, -T / 1100, 1.3], w: [-T / 2 / 420, T / 2 / 310, 1.2, T / 380, T / 760], l: [T / 47, 0.9, T / 83, T / 39, 1.1, T / 71, T / 23, T / 29, T / 51], t: [T / 330, T / 410], S: 13, c: [T / 900, T / 610, 0.7, T / 520, T / 1450, 1.3, T / 97, T / 131, T / 760, T / 1130] };
const iR = [[RL.a[1], 0], [RL.a[4], 0], [RL.a[7], 2], [RL.b[1], 0], [RL.b[4], 0.4], [RL.k[1], RL.k[2]], [RL.w[1], 0], [RL.w[4], 0.7], [RL.l[2], 0], [RL.l[3], 0], [RL.l[7], 0], [RL.t[1], 0], [1 / 830, 0], [1 / 337, 1], [RL.c[1], 0.5], [RL.c[4], 0], [RL.c[7], 0], [RL.c[9], 0.9]].map(([f, q]) => reg(f, q));
const iD = REG.length;
export const SIDE = 440;
export const DUNE = 0, BROAD = 1, SWELL = 2, MOUNT = 3, MESA = 4, RNG = 5, CANYON = 6, FALLS = 7, WATER = 8;
export const amp = { a: [17, 17, 0, 0, 0, 90, 1, 70], b: [17, 17, 0, 0, 0, 90, 1, 70], s0: 0, w: 900 };
const ss = (x) => { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };
const frac = (v) => v - Math.floor(v), sin = Math.sin;
export const wild = (s) => 1 + 0.30 * sin(T * s / 1730 + 1.1) + 0.12 * sin(T * s / 690);
export const canyon = (s) => ss((sin(T * s / 2350 + 0.6) - 0.3) / 0.5);
export const descent = (s) => { const u = frac(s / 2600 + 0.62); return u < 0.1 ? ss(u / 0.1) : 1 - ss((u - 0.1) / 0.9); };
export function mountain(x, s) {
  const a = sin(MT.x * x + MT.s * s + 0.9 + MT.w * sin(MT.wx * x + MT.ws * s + 2.0)), r = 1 - Math.sqrt(a * a + 0.012);
  const q = sin(MT.qx * x + MT.qs * s + 1.1), k = 1 - Math.sqrt(q * q + 0.05);
  return r * r * (0.78 + 0.34 * sin(MT.px * x + MT.ps * s + 0.4)) + 0.30 * r * k * k;
}
export function mesa(x, s) {
  const f = 0.5 + 0.32 * sin(ME.x * x + ME.s * s + 2.2 + ME.w * sin(ME.wx * x + ME.ws * s + 0.5)) + 0.18 * sin(ME.qx * x + ME.qs * s + 1.6);
  return 0.55 * ss((f - 0.46) / 0.17) + 0.45 * ss((f - 0.70) / 0.17);
}
export function swell(x, s) { let h = 0; for (const w of SEA) h += w[2] * ((Math.exp(SK * (Math.sin(w[0] * x + w[1] * s - w[3] * sea.t) - 1)) - S0) * SN - 1); return h; }
// how much sea there is here, and how fast its surface is coming up at you
export const water = (s) => { if (amp.sec) return amp.sec(s)[8]; const a = amp.a[8] || 0, b = amp.b[8] || 0; return a === b ? a : a + (b - a) * ss((s - amp.s0) / amp.w); };
// somewhere the ground is not land at all but the back of something alive (roost.js): it says how high it is, and how fast it is coming up
export const over = { h: null, v: null };
export function rise(x, s) { if (SOUL.on) { const v = soulV(x, s); if (v) return v; } if (over.v) { const v = over.v(x, s); if (v != null) return v; } const k = water(s); if (!k) return 0; let h = 0; for (const w of SEA) { const q = w[0] * x + w[1] * s - w[3] * sea.t; h -= w[2] * w[3] * SK * Math.cos(q) * Math.exp(SK * (Math.sin(q) - 1)) * SN; } return h * k; }
// land without its own four gets some from how big its hills are, so a level somebody made is not flat either
export const relOf = (l) => l.length > 12 ? l.slice(9, 13) : [Math.min(16, 0.09 * (l[5] || 0) + 0.10 * (l[3] || 0) + 0.12 * (l[1] || 0)), Math.min(6, 0.03 * (l[5] || 0) + 0.05 * (l[0] || 0)), l[4] > 0 ? 0.5 : l[5] > 60 ? 0.25 : 0, Math.min(50, 0.25 * (l[5] || 0) + 0.2 * (l[3] || 0) - 8 > 0 ? 0.25 * (l[5] || 0) + 0.2 * (l[3] || 0) - 8 : 0)];
export function relief(x, s, h, r0, r1, r2, r3) {
  const { a, b, k, w, l, t, c: C, S } = RL, d = Math.abs(x - 92 * sin(s / 830) - 38 * sin(s / 337 + 1)), m = 0.18 + 0.82 * ss((d - 30) / 150), lu = Math.min(0.7, r0 * 0.032);
  if (r0) { const u = sin(a[0] * x + a[1] * s + a[2] * sin(a[3] * x + a[4] * s) + a[5] * sin(a[6] * x + a[7] * s + 2)), v = sin(b[0] * x + b[1] * s + b[2] * sin(b[3] * x + b[4] * s + 0.4)), r = 1 - Math.sqrt(u * u + 0.012), q = 1 - Math.sqrt(v * v + 0.03);
    h += r0 * m * (r * (r * 1.2 * (0.62 + 0.38 * sin(k[0] * x + k[1] * s + k[2])) + 0.42 * q * m) - 0.22); }
  if (r1) { const c = sin(w[0] * x + w[1] * s + w[2] * sin(w[3] * x + w[4] * s + 0.7)) * 7; if (c < 3 && c > -3) h -= r1 * m * Math.exp(-c * c); }
  if (r0) h += lu * m * (sin(l[0] * x + l[1] * sin(l[2] * s)) * sin(l[3] * s + l[4] * sin(l[5] * x + 1)) + 0.45 * sin(l[6] * x + l[7] * s + sin(l[8] * x)));
  if (r3) { const f = ss((d - 110) / 130); if (f > 0) { const e = 0.24 * sin(C[6] * x + C[7] * s), u = Math.abs(sin(C[0] * x + C[1] * s + 0.5 + C[2] * sin(T / 340 * x)) * sin(C[3] * x + C[5] * sin(C[4] * s) + e)) + 0.05 * e;
    if (u > 0.5) h += r3 * f * (0.62 + 0.38 * sin(C[8] * x + C[9] * s + 0.9)) * (0.62 * ss((u - 0.5) / 0.19) + 0.38 * ss((u - 0.74) / 0.15)); } }
  if (r2) { const f = ss((d - 70) / 170); if (f > 0) { const y = (h + 6 * sin(t[0] * x + t[1] * s)) / S, q = frac(y); h += r2 * f * S * (ss((q - 0.34) / 0.32) - q); } }
  return h;
}
export function height(x, s) {
  if (SOUL.on) { const h = soulH(x, s); if (h != null) return h; }
  if (over.h) { const h = over.h(x, s); if (h != null) return h; }
  const Q = amp.sec && amp.sec(s), t = Q ? 0 : ss((s - amp.s0) / amp.w), A = Q || amp.a, B = Q || amp.b, K = (i) => A[i] + (B[i] - A[i]) * t; let h = 0;
  for (const w of WAVES) { const k = K(w[0]); if (k) h += k * w[1] * sin(w[2] * x + w[3] * s + w[7] + w[4] * sin(w[5] * x + w[6] * s + w[8])); }
  const cn = canyon(s) * K(CANYON), W = SIDE - 200 * cn, e = 1 - Math.exp(-(x * x) / (W * W)), r = RANGE, mt = K(MOUNT), me = K(MESA);
  const m = 0.55 + 0.45 * sin(r[0] * x + r[1] * s + r[2] + 1.1 * sin(r[3] * x + r[4] * s));
  h = h * wild(s) + e * (m + (0.75 - m) * cn) * K(RNG) * (1 + 0.55 * cn) - K(FALLS) * descent(s);
  if (mt) h += mt * mountain(x, s); if (me) h += me * mesa(x, s); if (Q) h -= Q[11]; // a part of a made level can sit deep under its water
  // open sea is level apart from its waves. No hill lifts it, no valley or ravine opens it: water fills whatever is under it
  const w8 = (A[8] || 0) + ((B[8] || 0) - (A[8] || 0)) * t, wk = Math.max(0, 1 - w8 / 4);
  if (wk <= 0) return w8 * swell(x, s);
  { const i = Q ? 15 : 9, R = (j) => (A[i + j] || 0) + ((B[i + j] || 0) - (A[i + j] || 0)) * t, a = R(0), b = R(1), c = R(2), d = R(3); if (a || b || c || d) h = relief(x, s, h, a, b, c, d); }
  if (LN.L.length) h += lineAt(x, s); // rollers, half-pipes and spines, see lines.js
  if (CUT.L.length) h -= cutAt(x, s); // a ravine, see cut.js
  const ck = Math.min(1, (K(DUNE) + K(BROAD) + K(SWELL) + mt + me) / 10); if (ck > 0) h += ck * crests(x, s);
  if (w8) h = h * wk + w8 * swell(x, s);
  return h;
}
function crests(x, s) { let d = 0; for (const c of CREST) d -= c[0] * Math.abs(sin(c[1] * x + c[2] * s + c[6] + c[3] * sin(c[4] * x + c[5] * s + c[7]))); return d; }
// there used to be a gap between the ground as it is drawn and the ground you touch, and this was it. It is all in height() now
export const crest = () => 0;
// the ground as it is drawn. The same as height()
export const floorAt = height;
// whatever stands on the land stands on this: the ground as it is drawn, which is height() itself now
export const ground = height;
// the lowest ground under something R wide, round its middle, so no side of it hangs in the air on a slope
export function groundLow(x, s, R, n = 8) { let m = height(x, s); if (R > 0.05) for (let k = 0; k < n; k++) { const a = k * 6.2832 / n; m = Math.min(m, height(x + Math.cos(a) * R, s + Math.sin(a) * R)); } return m; }
export const E = 0.5;
const edge = (v) => (SOUL.on ? Math.max(-1.7, Math.min(1.7, v)) : v); // down there floors break off, and the edge of one is no slope to be thrown by
export function slope(x, s) { return [edge((height(x + E, s) - height(x - E, s)) / (2 * E)), edge((height(x, s + E) - height(x, s - E)) / (2 * E))]; }

// ---- GLSL twin. Phases are taken at a floating origin on the CPU so nothing shimmers far from the start.
export const NPH = REG.length + 1;
export function phases(s0) { const m = (v) => ((v % T) + T) % T, o = REG.map(([f, p]) => m(f * s0 + p)); o.push(frac(s0 / 2600 + 0.62)); return o; }
const f = (n) => n.toFixed(8);
export function seaPh(s0) { return SEA.map((w) => { const v = w[1] * s0 - w[3] * sea.t; return ((v % T) + T) % T; }); }
// a made level in parts (sections.js). Each part's land, water and sea melt into the next over uSecW metres. uSecS: where each part starts, from the floating origin
export const SECG = `uniform float uSecN,uSecW; uniform float uSecS[8]; uniform vec4 uSecL[24],uSecR[8];
vec4 secR(float y){ vec4 a=uSecR[0]; for(int i=1;i<8;i++){ if(float(i)>=uSecN) break; float t=smoothstep(0.,1.,(y-uSecS[i])/uSecW+.5); if(t<=0.) break; a=mix(a,uSecR[i],t); } return a; }
void secK(float y,out vec4 a,out vec4 b,out vec4 c){ a=uSecL[0]; b=uSecL[1]; c=uSecL[2]; for(int i=1;i<8;i++){ if(float(i)>=uSecN) break; float t=smoothstep(0.,1.,(y-uSecS[i])/uSecW+.5); if(t<=0.) break; a=mix(a,uSecL[i*3],t); b=mix(b,uSecL[i*3+1],t); c=mix(c,uSecL[i*3+2],t); } }
`;
// x height, yz slope, w how sharp the top is right here
export function seaGlsl() { let H = ''; SEA.forEach((w, i) => { H += `q=${f(w[0])}*p.x+${f(w[1])}*p.y+uSeaP[${i}]; e=exp(${f(SK)}*(sin(q)-1.)); r.x+=${f(w[2])}*uSeaX[${i}]*((e-${f(S0)})*${f(SN)}-1.); d=${f(w[2] * SK * SN)}*uSeaX[${i}]*cos(q)*e; r.y+=d*${f(w[0])}; r.z+=d*${f(w[1])}; r.w+=${f(w[2])}*min(uSeaX[${i}],1.25)*e*e*e;\n`; });
  return `uniform float uSeaP[${NSEA}]; uniform vec4 uSeaA; uniform float uSeaX[${NSEA}]; ${SECG} vec4 seaF(vec2 p){ float k=clamp((p.y-uSeaA.z)/uSeaA.w,0.,1.); k=mix(uSeaA.x,uSeaA.y,k*k*(3.-2.*k)); if(uSecN>.5){ vec4 a,b,c; secK(p.y,a,b,c); k=c.x; } vec4 r=vec4(0.); if(k<.01) return r; float q,e,d; ${H} return vec4(r.xyz*k,r.w); }\n`; }
function reliefG() { const { a, b, k, w, l, t, c, S } = RL, P = (x, i) => `${f(x)}*p.x+${f(REG[iR[i]][0])}*p.y+uPh[${iR[i]}]`;
  return `float reliefH(vec2 p,float h,vec4 R){ if(dot(R,vec4(1.))<=0.) return h; float d=abs(p.x-92.*sin(${P(0, 12)})-38.*sin(${P(0, 13)})), m=.18+.82*sst((d-30.)/150.), lu=min(.7,R.x*.032);
  if(R.x>0.){ float u=sin(${P(a[0], 0)}+${f(a[2])}*sin(${P(a[3], 1)})+${f(a[5])}*sin(${P(a[6], 2)})), v=sin(${P(b[0], 3)}+${f(b[2])}*sin(${P(b[3], 4)})), r=1.-sqrt(u*u+.012), q=1.-sqrt(v*v+.03); h+=R.x*m*(r*(r*1.2*(.62+.38*sin(${P(k[0], 5)}))+.42*q*m)-.22); }
  if(R.y>0.){ float c=sin(${P(w[0], 6)}+${f(w[2])}*sin(${P(w[3], 7)}))*7.; if(abs(c)<3.) h-=R.y*m*exp(-c*c); }
  if(R.x>0.) h+=lu*m*(sin(${f(l[0])}*p.x+${f(l[1])}*sin(${P(0, 8)}))*sin(${P(0, 9)}+${f(l[4])}*sin(${f(l[5])}*p.x+1.))+.45*sin(${P(l[6], 10)}+sin(${f(l[8])}*p.x)));
  if(R.w>0.){ float g=sst((d-110.)/130.); if(g>0.){ float e=.24*sin(${P(c[6], 16)}), u=abs(sin(${P(c[0], 14)}+${f(c[2])}*sin(${f(T / 340)}*p.x))*sin(${f(c[3])}*p.x+${f(c[5])}*sin(${P(0, 15)})+e))+.05*e; h+=R.w*g*(.62+.38*sin(${P(c[8], 17)}))*(.62*sst((u-.5)/.19)+.38*sst((u-.74)/.15)); } }
  if(R.z>0.){ float g=sst((d-70.)/170.); if(g>0.){ float y=(h+6.*sin(${P(t[0], 11)}))/${f(S)}, q=fract(y); h+=R.z*g*${f(S)}*(sst((q-.34)/.32)-q); } }
  return h; }
`; }
export function glsl() {
  const arg = (x, i, s = REG[i][0]) => `${f(x)}*p.x+${f(s)}*p.y+uPh[${i}]`; let H = '', C = '';
  for (const w of WAVES) H += `r+=${['ka.x', 'ka.y', 'ka.z'][w[0]]}*${f(w[1])}*sin(${arg(w[2], w[9])}+${f(w[4])}*sin(${arg(w[5], w[10])}));\n`;
  for (const w of CREST) C += `cr-=${f(w[0])}*abs(sin(${arg(w[1], w[8])}+${f(w[3])}*sin(${arg(w[4], w[9])})));\n`;
  return `uniform float uPh[${NPH}]; uniform vec2 uAmp; uniform vec4 uLa,uLb,uLc,uLd,uLe,uLf; float sst(float x){ x=clamp(x,0.,1.); return x*x*(3.-2.*x); }
  ${reliefG()}  ${CUTG}${LING}  ${SOLAND}float smoothH(vec2 p){ if(soulIn(p)) return soulLand(p); float r=0., t=sst((p.y-uAmp.x)/uAmp.y); vec4 ka=mix(uLa,uLc,t), kb=mix(uLb,uLd,t); vec4 kc=vec4(0.); if(uSecN>.5) secK(p.y,ka,kb,kc); ${H} r*=1.+.30*sin(${arg(0, iW0)})+.12*sin(${arg(0, iW1)});
    float cn=sst((sin(${arg(0, iC)})-.3)/.5)*kb.z, W=${f(SIDE)}-200.*cn, e=1.-exp(-p.x*p.x/(W*W));
    float m=.55+.45*sin(${arg(RANGE[0], iR0)}+1.1*sin(${arg(RANGE[3], iR1)})); r+=e*mix(m,.75,cn)*kb.y*(1.+.55*cn);
    if(ka.w>.01){ float a=sin(${arg(MT.x, iM0)}+${f(MT.w)}*sin(${arg(MT.wx, iM1)})), q=1.-sqrt(a*a+.012), b=sin(${arg(MT.qx, iM3)}), k=1.-sqrt(b*b+.05); r+=ka.w*(q*q*(.78+.34*sin(${arg(MT.px, iM2)}))+.30*q*k*k); }
    if(kb.x>.01){ float g=.5+.32*sin(${arg(ME.x, iE0)}+${f(ME.w)}*sin(${arg(ME.wx, iE1)}))+.18*sin(${arg(ME.qx, iE2)}); r+=kb.x*(.55*sst((g-.46)/.17)+.45*sst((g-.70)/.17)); }
    float u=fract(p.y/2600.+uPh[${iD}]); r=r-kb.w*(u<.1?sst(u*10.):1.-sst((u-.1)/.9))-kc.w; float w8=uSecN>.5?kc.x:mix(uSeaA.x,uSeaA.y,sst((p.y-uSeaA.z)/uSeaA.w)), ck=min(1.,(ka.x+ka.y+ka.z+ka.w+kb.x)/10.), cr=0.; if(ck>0.){ ${C} } return (reliefH(p,r,uSecN>.5?secR(p.y):mix(uLe,uLf,t))-cutH(p)+lineH(p)+cr*ck)*max(0.,1.-w8/4.); }
  float terrF(vec2 p, float dk){ return smoothH(p); }
  `;
}
