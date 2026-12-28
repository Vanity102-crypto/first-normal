// Roost, the back of the bird (worlds.js ROOST), as plain numbers the droplet rides and the picture draws: the very same ground for both.
// The land here is not land. It is the hollow between the shoulders of something asleep, and once it is awake it moves: it breathes, its wings heave it,
// it leans over, and a ripple runs out from anything that hits it. terrain.js asks here first (over) for as long as you are on it.
// x across, s along. The bird lies head to the far end: you come in over its tail and fly up its back.
import { over } from './terrain.js';
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ss = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
export const NRG = 4; // how many ripples at once
export const S = { on: false, lim: 1e12, k: 1, A: 0, ph: 0, br: 0, tilt: 0, nk: 1e12, ring: [], hump: { x: 0, s: 0, r: 1, h: 0 }, bk: null, t: 0, v: 0 };
export function reset() { Object.assign(S, { on: false, lim: 1e12, k: 1, A: 0, ph: 0, br: 0, tilt: 0, nk: 1e12, ring: [], hump: { x: 0, s: 0, r: 1, h: 0 }, bk: null, t: 0, v: 0 }); over.h = null; over.v = null; }
export const TR = 310, BL = 1024; // from the middle to the top of a shoulder, and how long the wave of a wing beat is
// the folds of it, across the way you fly. [how high, how long, how much it slants, where it starts]
const W = [[17, 409.6, 0.0011, 0.4], [5.2, 186.2, -0.0062, 1.9], [1.6, 97.5, 0.0094, 3.1]];
export function floor(x, s) {
  const a = Math.abs(x), e = 1 - 0.55 * ss(a / 420); let h = 76 * ss(a / TR); if (a > 350) h -= 0.00105 * (a - 350) * (a - 350);
  let f = 0; for (const w of W) f += w[0] * Math.sin(TAU * (s % 4096) / w[1] + w[2] * x + w[3]); h += f * e * S.k;
  h += (S.A * Math.sin(TAU * (s % 4096) / BL - S.ph) + S.br) * (1 + 0.3 * a / TR); // the wings, and its breath
  h += S.tilt * clamp(x, -700, 700);
  for (const r of S.ring) { const d = Math.hypot(x - r.x, s - r.s) - r.r, q = d / r.w; if (q > -3 && q < 3) h += r.a * Math.exp(-q * q); }
  const u = s - S.nk; if (u > 0) h -= u * u * 0.00012; // past its shoulders it falls away
  const m = S.hump; if (m.h > 0.1) { const d = ((x - m.x) ** 2 + (s - m.s) ** 2) / (m.r * m.r); if (d < 6) h += m.h * Math.exp(-d * 1.6); }
  const b = S.bk; if (b) { const k = b.at(x, s); if (k > h) h = k; } // its beak, stuck in its own back
  return h;
}
// how fast the ground is coming up under you
export function lift(x, s) { let v = (S.v - S.A * Math.cos(TAU * (s % 4096) / BL - S.ph) * S.om) * (1 + 0.3 * Math.abs(x) / TR); for (const r of S.ring) { const d = Math.hypot(x - r.x, s - r.s) - r.r, q = d / r.w; if (q > -3 && q < 3) v += r.a * Math.exp(-q * q) * 2 * q * r.v / r.w; } if (S.bk && S.bk.at(x, s) > floorBase(x, s) - 0.01) return 0; return clamp(v, -45, 45); }
const floorBase = (x, s) => { const b = S.bk; S.bk = null; const h = floor(x, s); S.bk = b; return h; };
export function on() { S.on = true; S.om = 1.5; over.h = (x, s) => (s < S.lim ? floor(x, s) : null); over.v = (x, s) => (s < S.lim ? lift(x, s) : null); }
// ---- the same for the shaders. p: x, and s from the floating origin (which only ever moves by 4096, and every wave here fits that)
const f = (n) => n.toFixed(6);
export const FLOOR = `uniform vec4 uFl,uFl2,uHmp,uRgs[${NRG}]; uniform float uRw[${NRG}]; // uFl: folds, beat, where the beat is, breath. uFl2: lean, where the neck starts
float roost(vec2 p){ float a=abs(p.x), e=1.-.55*smoothstep(0.,420.,a), h=76.*smoothstep(0.,${f(TR)},a); if(a>350.) h-=.00105*(a-350.)*(a-350.); float q=mod(p.y,4096.);
  h+=(${W.map((w) => `${f(w[0])}*sin(${f(TAU / w[1])}*q+${f(w[2])}*p.x+${f(w[3])})`).join('+')})*e*uFl.x; h+=(uFl.y*sin(${f(TAU / BL)}*q-uFl.z)+uFl.w)*(1.+.3*a/${f(TR)}); h+=uFl2.x*clamp(p.x,-700.,700.);
  for(int i=0;i<${NRG};i++){ vec4 b=uRgs[i]; if(b.w==0.) continue; float k=(length(p-b.xy)-b.z)/uRw[i]; if(abs(k)<3.) h+=b.w*exp(-k*k); } float u=p.y-uFl2.y; if(u>0.) h-=u*u*.00012;
  if(uHmp.w>.1){ vec2 d=p-uHmp.xy; float k=dot(d,d)/(uHmp.z*uHmp.z); if(k<6.) h+=uHmp.w*exp(-k*1.6); } return h; }
vec3 roostN(vec2 p,float e){ float a=roost(p+vec2(e,0.))-roost(p-vec2(e,0.)), b=roost(p+vec2(0.,e))-roost(p-vec2(0.,e)); return normalize(vec3(-a,2.*e,b)); }
`;
export const uni = (v, V4) => ({ uFl: v(new V4(1, 0, 0, 0)), uFl2: v(new V4(0, 1e7, 0, 0)), uHmp: v(new V4()), uRgs: v(Array.from({ length: NRG }, () => new V4())), uRw: v(new Float32Array(NRG).fill(1)) });
export function push(U, O) { U.uFl.value.set(S.k, S.A, S.ph % TAU, S.br); U.uFl2.value.set(S.tilt, Math.min(S.nk - O, 1e6), 0, 0); U.uHmp.value.set(S.hump.x, S.hump.s - O, S.hump.r, S.hump.h); for (let i = 0; i < NRG; i++) { const b = S.ring[i]; if (b) { U.uRgs.value[i].set(b.x, b.s - O, b.r, b.a); U.uRw.value[i] = b.w; } else U.uRgs.value[i].w = 0; } }
