// Mooring, the grounds of the fight with Klin (worlds.js MOORING), as plain numbers the droplet rides and the picture draws: the very same ground for both.
// Two of them, one at a time. Outside it is a river of stars, one arm of a galaxy, with long swells running down it. Inside a world, or inside him, it is the bottom of a round shaft, and the ground
// is the wall of that shaft and nothing else: one surface, so nothing can ever cut through anything.
// terrain.js asks here first (over) for as long as you are on it. x across, s along.
import { over } from './terrain.js';
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ss = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
export const NRG = 4; // how many swells at once
export const S = { on: false, lim: 1e12, in: 0, ring: [], q: 0, qv: 0 }; // in: 0 the river, 1 inside a world, 2 inside him
export function reset() { Object.assign(S, { on: false, lim: 1e12, in: 0, ring: [], q: 0, qv: 0 }); over.h = null; over.v = null; }
// the folds, across the way you fly: [how high, how long, how much it slants, where it starts]. Every length fits 4096
const W = [[17, 512, 0.0012, 0.6], [6, 4096 / 19, -0.0050, 2.2], [1.6, 4096 / 43, 0.0090, 0.4]], WI = [[12, 409.6, 0, 1.2], [2.6, 4096 / 25, 0.0030, 0.2]];
export const HALL = 520; // how far it is from the bottom of a shaft to the middle of it
export const EDGE = 312; // how far to either side of the middle a shaft is open. Past that the city stands
const FAR = 452; // from here out the wall goes on straight, so no number is ever missing
const fold = (L, q, x) => { let h = 0; for (const w of L) h += w[0] * Math.sin(TAU * q / w[1] + w[2] * x + w[3]); return h; };
export function floor(x, s) {
  const a = Math.abs(x), q = s % 4096; let h;
  if (S.in) h = (a < FAR ? HALL - Math.sqrt(HALL * HALL - a * a) : HALL - Math.sqrt(HALL * HALL - FAR * FAR) + (a - FAR) * 1.7) + fold(WI, q, x) * (1 - ss((a - 170) / 190));
  else h = 66 * ss((a - 130) / 330) + fold(W, q, x) * (1 - 0.4 * ss(a / 420));
  for (const r of S.ring) { const d = (Math.hypot(x - r.x, s - r.s) - r.r) / r.w; if (d > -3 && d < 3) h += r.a * Math.exp(-d * d); }
  return h + S.q;
}
// how fast the ground is coming up under you
export function lift(x, s) { let v = S.qv; for (const r of S.ring) { const d = (Math.hypot(x - r.x, s - r.s) - r.r) / r.w; if (d > -3 && d < 3) v += r.a * Math.exp(-d * d) * 2 * d * r.v / r.w; } return clamp(v, -40, 40); }
export function on() { S.on = true; over.h = (x, s) => (s < S.lim ? floor(x, s) : null); over.v = (x, s) => (s < S.lim ? lift(x, s) : null); }
// ---- the same for the shaders. p: x, and s from the floating origin (which only ever moves by 4096, and everything here fits that)
const f = (n) => n.toFixed(6), foldG = (L) => L.map((w) => `${f(w[0])}*sin(${f(TAU / w[1])}*q+${f(w[2])}*p.x+${f(w[3])})`).join('+'), YF = HALL - Math.sqrt(HALL * HALL - FAR * FAR);
export const FLOOR = `uniform vec4 uRgs[${NRG}]; uniform float uRw[${NRG}]; uniform vec2 uMr; // uMr: over 0 in a shaft, and how the ground shakes
float mooring(vec2 p){ float a=abs(p.x), q=mod(p.y,4096.), h; if(uMr.x>.5) h=(a<${f(FAR)}?${f(HALL)}-sqrt(${f(HALL * HALL)}-a*a):${f(YF)}+(a-${f(FAR)})*1.7)+(${foldG(WI)})*(1.-smoothstep(0.,1.,(a-170.)/190.));
  else h=66.*smoothstep(0.,1.,(a-130.)/330.)+(${foldG(W)})*(1.-.4*smoothstep(0.,420.,a));
  for(int i=0;i<${NRG};i++){ vec4 b=uRgs[i]; if(b.w==0.) continue; float k=(length(p-b.xy)-b.z)/uRw[i]; if(abs(k)<3.) h+=b.w*exp(-k*k); } return h+uMr.y; }
vec3 mooringN(vec2 p,float e){ float a=mooring(p+vec2(e,0.))-mooring(p-vec2(e,0.)), b=mooring(p+vec2(0.,e))-mooring(p-vec2(0.,e)); return normalize(vec3(-a,2.*e,b)); }
`;
export const uni = (v, V4, V2) => ({ uRgs: v(Array.from({ length: NRG }, () => new V4())), uRw: v(new Float32Array(NRG).fill(1)), uMr: v(new V2()) });
export function push(U, O) { U.uMr.value.set(S.in, S.q); for (let i = 0; i < NRG; i++) { const b = S.ring[i]; if (b) { U.uRgs.value[i].set(b.x, b.s - O, b.r, b.a); U.uRw.value[i] = b.w; } else U.uRgs.value[i].w = 0; } }
