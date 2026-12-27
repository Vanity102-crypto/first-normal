// A level made in parts. Each part has its own land, sky, water and weather, and flying from one into the next they melt together over MELT metres.
// This is the part the ground and the droplet both read, so it stays plain numbers. deep.js does the picture.
import { amp, sea } from './terrain.js';
export const MELT = 520, NONE = -320, MAXP = 8;
const ss = (x) => { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };
// how far into each melt a place is. k[i] is how much of part i there is at s, once the parts before it are mixed in
export function weights(P, y, k, W = MELT) { k.length = P.length; k[0] = 1; for (let i = 1; i < P.length; i++) { const t = ss((y - P[i].at) / W + 0.5); k[i] = t; if (t > 0) for (let j = 0; j < i; j++) k[j] *= 1 - t; } return k; }
// the land under a part, as 9 numbers, then the water level, how much water there is (1 a lake, 0 dry), and how far the floor sinks under it. One shared answer, so asking costs nothing
// W: how long each melt is. at: where the level starts, if it is always the same place (a world of its own, see fathom.js), or the start of the flight if not
export function profile(P, W = MELT, at = null) {
  const Q = new Float64Array(12), L = P.map((p) => [...p.q.land, p.wat, p.lake ? 1 : 0, p.lake ? p.q.dep : 0]); let last = NaN, base = NaN;
  const f = (s) => { const s0 = at ?? amp.s0; if (s === last && s0 === base) return Q; last = s; base = s0; const y = s - s0, a = L[0]; for (let k = 0; k < 12; k++) Q[k] = a[k];
    for (let i = 1; i < L.length; i++) { const t = ss((y - P[i].at) / W + 0.5); if (t <= 0) break; const b = L[i]; for (let k = 0; k < 12; k++) Q[k] += (b[k] - Q[k]) * t; } return Q; };
  f.L = L; f.P = P; f.W = W; f.at = at; return f;
}
// the water level at s, or NONE when there is no clear water there
export const level = (s) => { if (!amp.sec) return NONE; const Q = amp.sec(s); return Q[10] > 0.5 ? Q[9] : NONE; };
// the sea keeps its own clock, so it can run faster or slower without jumping. sea.k is how fast, sea.warp is on in a level that changes it
{ let u = 0, raw = 0; sea.k = 1; sea.warp = false; Object.defineProperty(sea, 't', { get: () => u, set(v) { if (!sea.warp) { u = raw = v; return; } const d = v - raw; raw = v; u = Math.abs(d) > 30 ? v * sea.k : u + d * sea.k; }, enumerable: true }); }
