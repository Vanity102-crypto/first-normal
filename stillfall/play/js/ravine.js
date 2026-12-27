// Where the ravines go, what is in them, and the one thing in them that can hurt you: the old bridge across.
// The cut itself is in cut.js (the ground reads it), how it all looks is in ravfx.js.
// One ravine in Lull, about halfway: the flat grass just opens, and the way you are flying goes down into it. Inside, a stream at the bottom,
// roots hanging off the lips, light coming down from the gap overhead, rings strung along the floor, an old stone bridge high across it,
// and at the far end the floor rises into a long ramp that throws you back out over the grass.
import { CUT, addCut, trimCuts, inCut, midX, floorW, depthK, RIN, ROUT } from './cut.js';
import { height } from './terrain.js';
import { BEASTS } from './sim.js';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// which worlds have one: how far along (0 to 1), how long, how deep, half the floor, the wall
export const RAV = { Lull: { at: 0.37, len: 1560, D: 76, F: 22, W: 13 } };
export const BRIDGE = { u: 0.47, up: 0.80, half: 3.6, th: 4.2 }; // how far along it the bridge is, how high up the walls, how thick its deck is along the way and up and down
let seedR = 0; const R1 = (n) => { const x = Math.sin(n * 127.1 + seedR * 311.7) * 43758.5453; return x - Math.floor(x); };
// put the cuts in before anything else is laid out, so everything after stands on the ground with the ravine already in it
export function ravines(world, s0, L, seed) {
  trimCuts(s0); seedR = seed % 997; const r = RAV[world.name], out = [];
  if (world.made) { const n = CUT.L.length; CUT.L = CUT.L.filter((o) => o.a < s0 - 1 || o.a > s0 + (world.len || 5200) + 1); if (CUT.L.length !== n) CUT.v = (CUT.v || 0) + 1; } // a level being made: the ravines it had a moment ago go
  if (r && !world.made) out.push(addCut(s0 + L * (r.at + (R1(1) - 0.5) * 0.04), r.len, (R1(2) - 0.5) * 10, r.D, r.F, r.W, R1(3) * 6.283));
  // a level out of the maker: [V, x off the path, where, -, size, how long]
  if (world.made) for (const [c, x, at, , z, a] of world.made.things) if (c === 'V' && at < (world.len || 5200)) { out.push(addCut(s0 + at, 700 + a * 7, x, 76 * z, 22 * Math.sqrt(z), 13 * z, (at * 0.37) % 6.283)); CUT.v = (CUT.v || 0) + 1; }
  return out;
}
// how high the floor is in the middle, and the lip on either side of it
export const floorY = (o, s) => height(midX(o, s - o.a), s);
export const lipY = (o, s) => { const u = s - o.a, c = midX(o, u), f = floorW(o, u) + o.W * 1.4; return Math.min(height(c - f, s), height(c + f, s)); };
// where the bridge is, once the ravine is in
export function bridgeOf(o) { if (o.br !== undefined) return o.br; const L = o.b - o.a; if (L < RIN + ROUT + 300) return (o.br = null); const u = RIN + (L - RIN - ROUT) * BRIDGE.u, s = o.a + u, c = midX(o, u), f = floorW(o, u) + o.W * 0.7, y0 = floorY(o, s), y1 = lipY(o, s);
  return (o.br = { s, x: c, half: f, y: y0 + (y1 - y0) * BRIDGE.up, fl: y0, lip: y1 }); }
// how low the underside of the arch comes at x
export const archY = (b, x) => { const d = clamp((x - b.x) / b.half, -1, 1); return b.y - BRIDGE.th - (b.y - b.fl) * 0.30 * d * d * d * d; };
// once the course is laid out: nothing stands on the walls or in the way down, and rings go along the floor to show the way through
export function ravFill(cuts, keep, made) {
  if (!cuts.length) return keep; const ground = { spire: 1, stone: 1, ruin: 1, echo: 1, node: 1, beast: 1 };
  keep = keep.filter((o) => { if (o.t === 'lift') { const q = inCut(o.x, o.s); return !q || q.e < -8 || q.k < 0.2; } if (!ground[o.t]) return true; const B = o.t === 'beast' ? BEASTS[o.k] : null; if (B && B.fly && !B.big) return true;
    const m = B ? (o.go ?? B.go) + B.r * o.z * (B.L || 1) + (B.big ? 60 : 6) : o.t === 'echo' ? 90 : (o.r || 10) * 1.4 + (o.t === 'ruin' ? (o.h || 40) * 0.3 : 0) + 6;
    for (const c of cuts) { if (o.s < c.a - m || o.s > c.b + m) continue; const u = clamp(o.s - c.a, 0, c.b - c.a), e = Math.abs(o.x - midX(c, u)) - floorW(c, u); if (e < c.W + m) return false; } return true; });
  for (const c of cuts) { keep.push({ t: 'ravine', x: c.off, y: 0, s: c.a, cut: c, r: 0 }); const L = c.b - c.a, br = bridgeOf(c); if (made) continue;
    // the rings along the floor: low, following the bend, one just under the bridge and the last at the top of the ramp out
    for (let u = RIN + 140; u < L - ROUT - 60; u += 150) { const s = c.a + u; if (br && Math.abs(s - br.s) < 40) continue; const x = midX(c, u) + Math.sin(u * 0.013 + c.q) * floorW(c, u) * 0.35; keep.push({ t: 'gate', x, y: height(x, s) + 11, s, r: 13 }); }
    if (br) keep.push({ t: 'gate', x: br.x, y: br.fl + 12, s: br.s + 26, r: 13 }); { const s = c.b - ROUT * 0.35, x = midX(c, s - c.a); keep.push({ t: 'gate', x, y: height(x, s) + 15, s, r: 14, up: 1 }); } }
  return keep;
}
// the bridge is stone. Fly into its deck or its arch and it hurts like anything else that is solid. hurt is sim.js hurt
export function ravStep(p, items, cur, ev, hurt) {
  for (const c of CUT.L) { if (p.s < c.a - 20 || p.s > c.b + 20) continue; const k = ravIn(p.x, p.y, p.s), u = p.s - c.a, L = c.b - c.a;
    // what you hear: the walls closing round you, the water under you, and the way out
    if (k > 0.35 && !c.inS) { c.inS = 1; ev('rv_in', { x: p.x, y: p.y, s: p.s }); } if (c.inS === 1 && u > L - ROUT * 0.5 && p.y > lipY(c, p.s) - 4) { c.inS = 2; ev('rv_out', { x: p.x, y: p.y, s: p.s }); }
    if (k > 0.8 && u > RIN && u < L - ROUT * 0.55) { const x = midX(c, u); if (Math.abs(p.x - x) < floorW(c, u) * 0.2 && p.y - height(x, p.s) < 5 && (c.wT = (c.wT || 0) - 1) <= 0) { c.wT = 14; ev('rv_water', { x: p.x, y: p.y, s: p.s, k: 1 }); } }
    const b = bridgeOf(c); if (!b) continue; if (!c.ub && p.s > b.s - 6 && p.s < b.s + 20 && p.y < b.y && Math.abs(p.x - b.x) < b.half) { c.ub = 1; ev('rv_under', { x: p.x, y: b.y, s: b.s }); } if (Math.abs(p.s - b.s) > BRIDGE.half + 1.4) { c.near = Math.abs(p.s - b.s) < 260 && p.s < b.s; continue; }
    const dx = p.x - b.x; if (Math.abs(dx) > b.half + 3) continue; const top = b.y + 1.4, und = archY(b, p.x) - 1.2; if (p.y < top && p.y > und) hurt(p, ev, { t: 'bridge', x: b.x, y: p.y, s: b.s }, dx); }
}
// how deep in one you are right now, 0 to 1, for the picture and the sound
export function ravIn(x, y, s) { const q = inCut(x, s); if (!q || q.e > 0) return 0; const lip = q.o.D * q.k; if (lip < 8) return 0; const f = height(x, s); return clamp(1 - (y - f) / lip, 0, 1) * clamp(-q.e / 6, 0, 1); }
export { CUT, midX, floorW, depthK, RIN, ROUT };
