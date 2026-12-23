// The dunes. One table of waves drives both the physics (CPU) and the picture (GLSL),
// so the droplet always touches exactly the sand you see.
const T = Math.PI * 2;
// amplitude (share of world amp), x freq, s freq, warp size, warp x freq, warp s freq, phases
export const WAVES = [
  [0.60, 0, T / 178, 0.95, T / 430, 0, 0.0, 0.4],
  [0.24, T / 900, T / 287, 0.6, T / 350, 0, 1.3, 1.1],
  [0.07, -T / 520, T / 101, 0.5, T / 210, 0, 2.1, 0.2],
  [0.42, T / 820, T / 1900, 0.8, T / 1300, T / 2700, 0.7, 2.2],
  [0.20, T / 330, T / 2300, 0.7, T / 900, T / 1700, 3.9, 0.9],
];
// great ranges that rise to either side of the path
const RANGE = [T / 1450, T / 1010, 1.2, T / 620, T / 2100];
// fine crests: only ever carved downward, so they never clip the droplet
export const CREST = [
  [2.5, T / 2 / 150, T / 2 / 74, 1.5, T / 260, T / 390, 0.3, 1.9],
  [0.9, -T / 2 / 96, T / 2 / 43, 1.2, T / 140, T / 200, 1.7, 0.6],
];
export const SIDE = 440;
export const amp = { a: 17, b: 17, s0: 0, w: 900, ma: 90, mb: 90 };
const ss = (x) => { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };
export function ampAt(s) { return amp.a + (amp.b - amp.a) * ss((s - amp.s0) / amp.w); }
// the land has a shape of its own: calm and wild stretches, canyons you can ride like a pipe, and great descents
const frac = (v) => v - Math.floor(v), DROP = 70;
export const wild = (s) => 1 + 0.30 * Math.sin(T * s / 1730 + 1.1) + 0.12 * Math.sin(T * s / 690);
export const canyon = (s) => ss((Math.sin(T * s / 2350 + 0.6) - 0.3) / 0.5);
export const descent = (s) => { const u = frac(s / 2600 + 0.62); return u < 0.1 ? ss(u / 0.1) : 1 - ss((u - 0.1) / 0.9); };
function rangeAt(s) { return amp.ma + (amp.mb - amp.ma) * ss((s - amp.s0) / amp.w); }
export function height(x, s) {
  let h = 0;
  for (const w of WAVES) h += w[0] * Math.sin(w[1] * x + w[2] * s + w[6] + w[3] * Math.sin(w[4] * x + w[5] * s + w[7]));
  const cn = canyon(s), W = SIDE - 200 * cn, e = 1 - Math.exp(-(x * x) / (W * W)), r = RANGE;
  const m = 0.55 + 0.45 * Math.sin(r[0] * x + r[1] * s + r[2] + 1.1 * Math.sin(r[3] * x + r[4] * s));
  return h * ampAt(s) * wild(s) + e * (m + (0.75 - m) * cn) * rangeAt(s) * (1 + 0.55 * cn) - DROP * descent(s);
}
export function crest(x, s) { let d = 0; for (const c of CREST) d -= c[0] * Math.abs(Math.sin(c[1] * x + c[2] * s + c[6] + c[3] * Math.sin(c[4] * x + c[5] * s + c[7]))); return d; }
export const E = 0.5;
export function slope(x, s) { return [(height(x + E, s) - height(x - E, s)) / (2 * E), (height(x, s + E) - height(x, s - E)) / (2 * E)]; }

// ---- GLSL twin. Phases are taken at a floating origin on the CPU so nothing shimmers far from the start.
export function phases(s0) {
  const m = (v) => ((v % T) + T) % T, o = [];
  for (const w of WAVES) o.push(m(w[2] * s0 + w[6]), m(w[5] * s0 + w[7]));
  for (const c of CREST) o.push(m(c[2] * s0 + c[6]), m(c[5] * s0 + c[7]));
  o.push(m(RANGE[1] * s0 + RANGE[2]), m(RANGE[4] * s0));
  o.push(m(T * s0 / 1730 + 1.1), m(T * s0 / 690), m(T * s0 / 2350 + 0.6), frac(s0 / 2600 + 0.62));
  return o;
}
export const NPH = (WAVES.length + CREST.length + 1) * 2 + 4;
const f = (n) => n.toFixed(8);
export function glsl() {
  let i = 0, H = '', C = '';
  for (const w of WAVES) { H += `r+=${f(w[0])}*sin(${f(w[1])}*p.x+${f(w[2])}*p.y+uPh[${i}]+${f(w[3])}*sin(${f(w[4])}*p.x+${f(w[5])}*p.y+uPh[${i + 1}]));\n`; i += 2; }
  for (const w of CREST) { C += `r-=${f(w[0])}*abs(sin(${f(w[1])}*p.x+${f(w[2])}*p.y+uPh[${i}]+${f(w[3])}*sin(${f(w[4])}*p.x+${f(w[5])}*p.y+uPh[${i + 1}])));\n`; i += 2; }
  const R = RANGE, k = i + 2;
  return `uniform float uPh[${NPH}]; uniform vec4 uAmp; uniform vec2 uRange;
  float smoothH(vec2 p){ float r=0.; ${H} float t=smoothstep(uAmp.z,uAmp.z+uAmp.w,p.y); r*=mix(uAmp.x,uAmp.y,t)*(1.+.30*sin(${f(T / 1730)}*p.y+uPh[${k}])+.12*sin(${f(T / 690)}*p.y+uPh[${k + 1}]));
    float cn=smoothstep(0.,1.,(sin(${f(T / 2350)}*p.y+uPh[${k + 2}])-.3)/.5), W=${f(SIDE)}-200.*cn, e=1.-exp(-p.x*p.x/(W*W));
    float m=.55+.45*sin(${f(R[0])}*p.x+${f(R[1])}*p.y+uPh[${i}]+1.1*sin(${f(R[3])}*p.x+${f(R[4])}*p.y+uPh[${i + 1}])); r+=e*mix(m,.75,cn)*mix(uRange.x,uRange.y,t)*(1.+.55*cn);
    float u=fract(p.y/2600.+uPh[${k + 3}]); return r-${f(DROP)}*(u<.1?smoothstep(0.,.1,u):1.-smoothstep(.1,1.,u)); }
  float terrF(vec2 p, float dk){ float r=0.; ${C} return smoothH(p)+r*dk; }
  float terrH(vec2 p){ return smoothH(p)-1.6; }
  `;
}
