// The land. One set of waves drives both the physics (CPU) and the picture (GLSL),
// so the droplet always touches exactly the ground you see.
// Every world has its own mix, see `land` in worlds.js: dunes, broad hills, long swells, mountains, mesas,
// the ranges to either side, how much the canyons pinch, how deep the great descents go, and open sea, which is the one that moves.
const T = Math.PI * 2;
import { CUT, cutAt, CUTG } from './cut.js'; // ravines, cut out of whatever the land is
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
// fine crests: only ever carved downward, so they never clip the droplet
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
const iW0 = reg(T / 1730, 1.1), iW1 = reg(T / 690, 0), iC = reg(T / 2350, 0.6), iD = REG.length;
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
export function rise(x, s) { const k = water(s); if (!k) return 0; let h = 0; for (const w of SEA) { const q = w[0] * x + w[1] * s - w[3] * sea.t; h -= w[2] * w[3] * SK * Math.cos(q) * Math.exp(SK * (Math.sin(q) - 1)) * SN; } return h * k; }
export function height(x, s) {
  const Q = amp.sec && amp.sec(s), t = Q ? 0 : ss((s - amp.s0) / amp.w), A = Q || amp.a, B = Q || amp.b, K = (i) => A[i] + (B[i] - A[i]) * t; let h = 0;
  for (const w of WAVES) { const k = K(w[0]); if (k) h += k * w[1] * sin(w[2] * x + w[3] * s + w[7] + w[4] * sin(w[5] * x + w[6] * s + w[8])); }
  const cn = canyon(s) * K(CANYON), W = SIDE - 200 * cn, e = 1 - Math.exp(-(x * x) / (W * W)), r = RANGE, mt = K(MOUNT), me = K(MESA);
  const m = 0.55 + 0.45 * sin(r[0] * x + r[1] * s + r[2] + 1.1 * sin(r[3] * x + r[4] * s));
  h = h * wild(s) + e * (m + (0.75 - m) * cn) * K(RNG) * (1 + 0.55 * cn) - K(FALLS) * descent(s);
  if (mt) h += mt * mountain(x, s); if (me) h += me * mesa(x, s); if (Q) h -= Q[11]; // a part of a made level can sit deep under its water
  if (CUT.L.length) h -= cutAt(x, s); // a ravine, see cut.js
  const w8 = (A[8] || 0) + ((B[8] || 0) - (A[8] || 0)) * t; if (w8) h += w8 * swell(x, s);
  return h;
}
// how far the drawn sand dips under the solid ground. Feet have to know
export function crest(x, s) { let d = 0; for (const c of CREST) d -= c[0] * Math.abs(sin(c[1] * x + c[2] * s + c[6] + c[3] * sin(c[4] * x + c[5] * s + c[7]))); return d; }
// the ground as it is drawn: the solid land less the fine crests. Anything that stands on the land is put on this, not on height()
export const ground = (x, s) => height(x, s) + crest(x, s);
// the lowest drawn ground under something R wide, round its middle, so no side of it hangs in the air on a slope
export function groundLow(x, s, R, n = 8) { let m = ground(x, s); if (R > 0.05) for (let k = 0; k < n; k++) { const a = k * 6.2832 / n; m = Math.min(m, ground(x + Math.cos(a) * R, s + Math.sin(a) * R)); } return m; }
export const E = 0.5;
export function slope(x, s) { return [(height(x + E, s) - height(x - E, s)) / (2 * E), (height(x, s + E) - height(x, s - E)) / (2 * E)]; }

// ---- GLSL twin. Phases are taken at a floating origin on the CPU so nothing shimmers far from the start.
export const NPH = REG.length + 1;
export function phases(s0) { const m = (v) => ((v % T) + T) % T, o = REG.map(([f, p]) => m(f * s0 + p)); o.push(frac(s0 / 2600 + 0.62)); return o; }
const f = (n) => n.toFixed(8);
export function seaPh(s0) { return SEA.map((w) => { const v = w[1] * s0 - w[3] * sea.t; return ((v % T) + T) % T; }); }
// a made level in parts (sections.js). Each part's land, water and sea melt into the next over uSecW metres. uSecS: where each part starts, from the floating origin
export const SECG = `uniform float uSecN,uSecW; uniform float uSecS[8]; uniform vec4 uSecL[24];
void secK(float y,out vec4 a,out vec4 b,out vec4 c){ a=uSecL[0]; b=uSecL[1]; c=uSecL[2]; for(int i=1;i<8;i++){ if(float(i)>=uSecN) break; float t=smoothstep(0.,1.,(y-uSecS[i])/uSecW+.5); if(t<=0.) break; a=mix(a,uSecL[i*3],t); b=mix(b,uSecL[i*3+1],t); c=mix(c,uSecL[i*3+2],t); } }
`;
// x height, yz slope, w how sharp the top is right here
export function seaGlsl() { let H = ''; SEA.forEach((w, i) => { H += `q=${f(w[0])}*p.x+${f(w[1])}*p.y+uSeaP[${i}]; e=exp(${f(SK)}*(sin(q)-1.)); r.x+=${f(w[2])}*uSeaX[${i}]*((e-${f(S0)})*${f(SN)}-1.); d=${f(w[2] * SK * SN)}*uSeaX[${i}]*cos(q)*e; r.y+=d*${f(w[0])}; r.z+=d*${f(w[1])}; r.w+=${f(w[2])}*min(uSeaX[${i}],1.25)*e*e*e;\n`; });
  return `uniform float uSeaP[${NSEA}]; uniform vec4 uSeaA; uniform float uSeaX[${NSEA}]; ${SECG} vec4 seaF(vec2 p){ float k=clamp((p.y-uSeaA.z)/uSeaA.w,0.,1.); k=mix(uSeaA.x,uSeaA.y,k*k*(3.-2.*k)); if(uSecN>.5){ vec4 a,b,c; secK(p.y,a,b,c); k=c.x; } vec4 r=vec4(0.); if(k<.01) return r; float q,e,d; ${H} return vec4(r.xyz*k,r.w); }\n`; }
export function glsl() {
  const arg = (x, i, s = REG[i][0]) => `${f(x)}*p.x+${f(s)}*p.y+uPh[${i}]`; let H = '', C = '';
  for (const w of WAVES) H += `r+=${['ka.x', 'ka.y', 'ka.z'][w[0]]}*${f(w[1])}*sin(${arg(w[2], w[9])}+${f(w[4])}*sin(${arg(w[5], w[10])}));\n`;
  for (const w of CREST) C += `r-=${f(w[0])}*abs(sin(${arg(w[1], w[8])}+${f(w[3])}*sin(${arg(w[4], w[9])})));\n`;
  return `uniform float uPh[${NPH}]; uniform vec2 uAmp; uniform vec4 uLa,uLb,uLc,uLd; float sst(float x){ x=clamp(x,0.,1.); return x*x*(3.-2.*x); }
  ${CUTG}  float smoothH(vec2 p){ float r=0., t=sst((p.y-uAmp.x)/uAmp.y); vec4 ka=mix(uLa,uLc,t), kb=mix(uLb,uLd,t); vec4 kc=vec4(0.); if(uSecN>.5) secK(p.y,ka,kb,kc); ${H} r*=1.+.30*sin(${arg(0, iW0)})+.12*sin(${arg(0, iW1)});
    float cn=sst((sin(${arg(0, iC)})-.3)/.5)*kb.z, W=${f(SIDE)}-200.*cn, e=1.-exp(-p.x*p.x/(W*W));
    float m=.55+.45*sin(${arg(RANGE[0], iR0)}+1.1*sin(${arg(RANGE[3], iR1)})); r+=e*mix(m,.75,cn)*kb.y*(1.+.55*cn);
    if(ka.w>.01){ float a=sin(${arg(MT.x, iM0)}+${f(MT.w)}*sin(${arg(MT.wx, iM1)})), q=1.-sqrt(a*a+.012), b=sin(${arg(MT.qx, iM3)}), k=1.-sqrt(b*b+.05); r+=ka.w*(q*q*(.78+.34*sin(${arg(MT.px, iM2)}))+.30*q*k*k); }
    if(kb.x>.01){ float g=.5+.32*sin(${arg(ME.x, iE0)}+${f(ME.w)}*sin(${arg(ME.wx, iE1)}))+.18*sin(${arg(ME.qx, iE2)}); r+=kb.x*(.55*sst((g-.46)/.17)+.45*sst((g-.70)/.17)); }
    float u=fract(p.y/2600.+uPh[${iD}]); return r-kb.w*(u<.1?sst(u*10.):1.-sst((u-.1)/.9))-kc.w-cutH(p); }
  float terrF(vec2 p, float dk){ float r=0.; ${C} return smoothH(p)+r*dk; }
  float terrH(vec2 p){ return smoothH(p)-1.6; }
  `;
}
