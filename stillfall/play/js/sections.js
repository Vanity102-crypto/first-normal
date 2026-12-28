// A level made in parts. Each part has its own land, sky, water and weather, and flying from one into the next they melt together over MELT metres.
// This is the part the ground and the droplet both read, so it stays plain numbers. deep.js does the picture.
import { amp, sea, relOf } from './terrain.js';
export const MELT = 520, NONE = -320, MAXP = 8;
const ss = (x) => { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };
// how far into each melt a place is. k[i] is how much of part i there is at s, once the parts before it are mixed in
export function weights(P, y, k, W = MELT) { k.length = P.length; k[0] = 1; for (let i = 1; i < P.length; i++) { const t = ss((y - P[i].at) / W + 0.5); k[i] = t; if (t > 0) for (let j = 0; j < i; j++) k[j] *= 1 - t; } return k; }
// the land under a part, as 9 numbers, then the water level, how much water there is (1 a lake, 0 dry), and how far the floor sinks under it. One shared answer, so asking costs nothing
// W: how long each melt is. at: where the level starts, if it is always the same place (a world of its own, see fathom.js), or the start of the flight if not
// past those twelve: 12 can you go under it (1) or is it a floor you bounce on (0), 13 can you see into it (1) or is it murky (0), 14 how high the slow swell on it is, 15 to 18 the relief on the land (terrain.js)
export function profile(P, W = MELT, at = null) {
  const N = 19, Q = new Float64Array(N), L = P.map((p) => { const w = wet(p.q, p.lake); return [...[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => p.q.land[i] || 0), p.wat, p.lake ? 1 : 0, p.lake ? p.q.dep : 0, w.under, w.see, w.lake ? swellH(p.q) : 0, ...relOf(p.q.land)]; }); let last = NaN, base = NaN;
  const f = (s) => { const s0 = at ?? amp.s0; if (s === last && s0 === base) return Q; last = s; base = s0; const y = s - s0, a = L[0]; for (let k = 0; k < N; k++) Q[k] = a[k];
    for (let i = 1; i < L.length; i++) { const t = ss((y - P[i].at) / W + 0.5); if (t <= 0) break; const b = L[i]; for (let k = 0; k < N; k++) Q[k] += (b[k] - Q[k]) * t; } return Q; };
  f.L = L; f.P = P; f.W = W; f.at = at; return f;
}
// the water level at s, or NONE when there is no clear water there
export const level = (s) => { if (!amp.sec) return NONE; const Q = amp.sec(s); return Q[10] > 0.5 ? Q[9] : NONE; };
// the sea keeps its own clock, so it can run faster or slower without jumping. sea.k is how fast, sea.warp is on in a level that changes it
{ let u = 0, raw = 0; sea.k = 1; sea.warp = false; Object.defineProperty(sea, 't', { get: () => u, set(v) { if (!sea.warp) { u = raw = v; return; } const d = v - raw; raw = v; u = Math.abs(d) > 30 ? v * sea.k : u + d * sea.k; }, enumerable: true }); }

// ---- water. One kind, with two switches: see (you can see down into it) and under (hold to dive into it, let go and it lifts you back out).
// Without under it is a floor of water you bounce and skim on like any sea. Parts from before the switches were clear water (2) or under the sea (3): both could be seen into and dived
export const lakeOf = (q) => !!q && (q.kind === 2 || q.kind === 3 || q.kind === 1 && !!(q.see || q.under));
export function wet(q, lake = lakeOf(q)) { if (!lake) return { lake: false, see: 0, under: 0 }; const old = q.kind === 2 || q.kind === 3; return { lake: true, see: q.see ?? (old ? 1 : 0), under: q.under ?? (old ? 1 : 0) }; }
// the slow swell on open water, in metres. Old parts had a little one you could only see
export const swellH = (q) => 0.35 + 3.65 * (q.sw ?? 0);
// three long waves crossing. [x, s, how fast, how much of it]. The water's picture uses the same ones (deep.js), so what you see is what you ride
export const SWELL = [[0.031, 0.017, 0.9, 0.55], [-0.013, 0.041, 1.25, 0.35], [0.06, -0.045, 1.9, 0.15]];
const SW4 = [0, 0, 0, 0];
// height of the swell at x, s at time t, and how it leans: [height, along x, along s, how fast it rises]
export function swell(x, s, t, A) { let h = 0, gx = 0, gs = 0, r = 0; for (const [a, b, w, k] of SWELL) { const q = a * x + b * s + w * t, c = Math.cos(q) * k * A; h += Math.sin(q) * k * A; gx += a * c; gs += b * c; r += w * c; } SW4[0] = h; SW4[1] = gx; SW4[2] = gs; SW4[3] = r; return SW4; }
