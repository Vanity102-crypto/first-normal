// Ebb, the Bakunawa's sea (worlds.js EBB), as plain numbers the ground, the droplet and the picture all read. Laid out in parts like Fathom (fathom.js),
// but here the parts and the sea move: the fight takes as long as it takes, so the floor ahead is put where the fight wants it, always far past where you can see,
// and the whole sea goes up and down as the beast drags it about. On top of its level the sea has a shape: swells pushed up by what is moving under it,
// rings running out from whatever falls in, and the funnel of the whirlpool. What you see is what you ride: bakview.js draws the very same numbers.
import { WORLDS, EBB, ORDER } from './worlds.js';
import { profile } from './sections.js';
import { LEN } from './course.js';
import { amp, sea } from './terrain.js';
const W = WORLDS[EBB], clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ss = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
export const BASE = EBB * LEN, END = W.len, MW = 700, NEXT = ORDER[ORDER.indexOf(EBB) + 1];
const FAR = 1e7;
// each part: where it starts, its land, how deep the floor sinks, water colour, how clear, reef, weed
const PARTS = [
  [0, [4, 9, 0, 0, 0, 34, 0, 0, 0, 9, 4, 0.3, 8], 34, '#123c5a', 0.86, 0.6, 0.5], // the shallows, with the boats
  [2500, [8, 26, 0, 0, 0, 120, 0, 0, 0], 1300, '#0a2a50', 0.92, 0, 0], // the deep, where it lives
  [FAR, [5, 12, 0, 0, 14, 40, 0, 0, 0, 11, 5, 0.4, 12], 46, '#143a58', 0.90, 0.3, 0], // the shoal the moon falls on
  [FAR + 9000, [8, 26, 0, 0, 0, 120, 0, 0, 0], 1300, '#0a2a50', 0.92, 0, 0], // the deep again, with the whirlpool
  [FAR + 18000, [4, 9, 0, 0, 0, 30, 0, 0, 0, 9, 4, 0.3, 8], 38, '#164a6a', 0.88, 0.7, 0.4], // home
];
W.parts = PARTS.map(([at, land, dep, wc, cl, cor, kelp]) => ({ at, lake: true, wat: 0, wc, band: 0, w: W, q: { land, kind: 3, dep, sw: 0.42, wv: 1, ch: 0.1, cl, fish: 0, cor, kelp, grav: 1, rk: 0, pl: 0, st: 0, day: 0, band: 0 } }));
{ const n = WORLDS[NEXT], nine = (l) => [...l, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0].slice(0, 13); W.parts.push({ at: END + MW * 0.5 + 60, lake: false, wat: 0, wc: '#164a6a', band: -1, w: n, q: { land: nine(n.land), kind: 0, dep: 0, wv: 1, ch: 0, cl: 0.7, fish: 0, cor: 0, kelp: 0, grav: 1, rk: 0, pl: 0, st: 0, day: 2, band: -1 } }); }
W.sec = profile(W.parts, MW, BASE); W.sec.own = W;
export const P = { shallow: 0, deep: 1, shoal: 2, deep2: 3, home: 4, out: 5 };

// ---- the sea now. lv: its level. Everything else is how it is bent
export const S = { lv: 0, on: false, bul: [], ring: [], wh: { x: 0, s: 0, R: 1, D: 0, k: 0 }, tilt: 0, ts: 0 };
export const NBUL = 10, NRING = 6;
export function reset() { S.lv = 0; S.on = false; S.bul = []; S.ring = []; S.wh = { x: 0, s: 0, R: 1, D: 0, k: 0 }; PARTS.forEach((p, i) => { W.parts[i].at = p[0]; }); W.parts[P.out].at = END + MW * 0.5 + 60; level(0); }
export function level(y) { S.lv = y; for (let i = 0; i < PARTS.length; i++) W.sec.L[i][9] = y; }
// put a part of the floor at s from here on (metres from the start of the world). Never where you could see it move
export function put(i, at) { W.parts[i].at = at; }
export const here = () => amp.sec === W.sec;
// how the top of the sea is bent at x, s, over its level and its swell
export function shape(x, s) {
  let h = 0; for (const b of S.bul) { const dx = x - b.x, ds = s - b.s, d = (dx * dx + ds * ds) / (b.r * b.r); if (d < 9) h += b.h * Math.exp(-d * 1.4); }
  for (const r of S.ring) { const d = Math.hypot(x - r.x, s - r.s) - r.r, q = d / r.w; if (q > -3 && q < 3) h += r.a * Math.exp(-q * q) * (1 - 0.35 * q); }
  const w = S.wh; if (w.D > 0.5) { const d = Math.hypot(x - w.x, s - w.s) / w.R; if (d < 1) h -= w.D * Math.pow(1 - d, 2.2); }
  return h;
}
// the same for the shaders
export const SHAPE = `uniform vec4 uBul[${NBUL}]; uniform vec4 uRng[${NRING}]; uniform vec4 uRgw; uniform vec4 uWhl; uniform float uRgW[${NRING}];
vec3 shapeF(vec2 p){ vec3 o=vec3(0.); for(int i=0;i<${NBUL};i++){ vec4 b=uBul[i]; if(b.w==0.) continue; vec2 d=p-b.xy; float q=dot(d,d)/(b.z*b.z); if(q>9.) continue; float h=b.w*exp(-q*1.4); o.x+=h; o.yz+=-2.8*d/(b.z*b.z)*h; }
  for(int i=0;i<${NRING};i++){ vec4 b=uRng[i]; if(b.w==0.) continue; vec2 d=p-b.xy; float l=length(d)+.01, q=(l-b.z)/uRgW[i]; if(abs(q)>3.) continue; float e=b.w*exp(-q*q); o.x+=e*(1.-.35*q); o.yz+=d/l*(e*(-2.*q*(1.-.35*q)-.35))/uRgW[i]; }
  if(uWhl.w>.5){ vec2 d=p-uWhl.xy; float l=length(d)+.01, u=1.-l/uWhl.z; if(u>0.){ o.x-=uWhl.w*pow(u,2.2); o.yz+=d/l*uWhl.w*2.2*pow(u,1.2)/uWhl.z; } } return o; }
`;
export function push(U, O) {
  for (let i = 0; i < NBUL; i++) { const b = S.bul[i]; if (b) U.uBul.value[i].set(b.x, b.s - O, b.r, b.h); else U.uBul.value[i].w = 0; }
  for (let i = 0; i < NRING; i++) { const b = S.ring[i]; if (b) { U.uRng.value[i].set(b.x, b.s - O, b.r, b.a); U.uRgW.value[i] = b.w; } else U.uRng.value[i].w = 0; }
  const w = S.wh; U.uWhl.value.set(w.x, w.s - O, w.R, w.D);
}
sea.up = (x, s) => (S.on && here() ? shape(x, s) : 0);
