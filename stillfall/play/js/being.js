// Where the beings from Callum's drawings stand, and what they are to the droplet: plain numbers, no drawing. How they look is in beings.js.
// Egel (Hush): stands off to one side with a finger to his lips. Round him there is no sound and no wind.
// The Dozer (Amber): a gate that has nodded off across the path. It opens its eyes when you come, and the way through it gives you a push.
// The Sleeper (Lull): its beak hangs over the path. Fly under it, or let its breath carry you over its head and ride its hood of feathers down.
import { height } from './terrain.js';
import { slide } from './sim.js';
import { pathX } from './course.js';
import { RUN, midZ, topZ, halfZ, cross } from './beingride.js';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ss = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
export const EGEL = { K: 3.7, base: 6, R: 208, off: 352 }; // metres to one of his units, how many of them are under the snow, how wide he is at the snow
export const ORDERS = { Amber: ['dozer'], Hush: ['egel'], Lull: ['sleeper'] }, DOZ = { K: 3.1 };
export function beings(world, s0, L, seed, add) {
  if (world.made || L < 4000) return; for (const k of ORDERS[world.name] || []) {
    if (k === 'egel') { const s = s0 + L * 0.535, sd = seed % 2 ? -1 : 1, x = pathX(s) + sd * EGEL.off; add({ t: 'being', k, x, s, y: height(x, s), r: EGEL.R, h: 900, ph: 0, sd }); }
    else if (k === 'dozer') { let best = null; for (let q = s0 + 520; q < s0 + 930; q += 10) { const c = pathX(q), at = (d, e = 0) => height(c + d, q + e), foot = [-52, -42, 44, 54].map((d) => Math.min(at(d, -14), at(d, 14))), mid = Math.max(at(0), at(-20), at(20), at(0, -20)), lo = Math.min(...foot), hi = Math.max(...foot); let block = 0; for (let e = 60; e <= 260; e += 40) block = Math.max(block, at(0, -e) - lo - 34); /* it has to be seen from a way back, over the dune before it */ const v = (hi - lo) + Math.max(0, mid - lo - 8) * 1.5 + block * 1.2; if (!best || v < best[2]) best = [q, c, v, (lo * 2 + hi) / 3]; } const [s, x, , y] = best; add({ t: 'being', k, x, s, y: y - 4, r: 75, h: 140 }); }
    else sleeperAt(s0 + L * 0.79, add);
  } }
// the Sleeper, lying along the path from s, with its breath before it and rings along its feathers
export function sleeperAt(s, add) {
  const x = pathX(s + 260) - 92, y = Math.min(height(x, s), height(x, s + 80), height(x + 80, s + 80)) - 62; /* its chin is on the ground: you see a hill with a face in it */ const o = add({ t: 'being', k: 'sleeper', x, s, y, r: 210, h: 260 });
      // its breath: two slow columns of warm air in front of the beak, and rings along the feathers
      for (const [d, top, v] of [[-520, 120, 56], [-370, 215, 69], [-225, 290, 74]]) { const q = s + d, X = d < -300 ? pathX(q) : o.x + 14; add({ t: 'lift', x: X, y: height(X, q), s: q, r: 50, top, v, breath: 1 }); }
      for (const Z of [90, 190, 290]) { const X = o.x + midZ(Z) * SK; add({ t: 'gate', x: X, y: o.y + topZ(Z) * SK + 15, s: s + Z * SK, r: 14, being: 1 }); }
}
// nothing else stands inside them
export function clearBeings(list) { const B = list.filter((o) => o.t === 'being'); if (!B.length) return list; for (let i = list.length - 1; i >= 0; i--) { const o = list[i]; if (o.t === 'being' || o.t === 'portal' || o.breath || o.being || o.t === 'cipher' || o.t === 'worm') continue; for (const b of B) { const dx = o.x - b.x, ds = o.s - b.s; if (b.k === 'egel' ? Math.hypot(dx, ds) < b.r + 60 + (o.r || 0) : b.k === 'dozer' ? (o.t === 'gate' || o.t === 'mote' ? Math.abs(ds) < 40 && Math.abs(dx) < 80 : Math.abs(ds) < 110 && Math.abs(dx) < 95 + (o.r || 0)) : ds > -520 && ds < RUN * SK + 40 && Math.abs(dx - midZ(Math.max(0, ds / SK)) * SK) < (o.t === 'ruin' ? 230 + o.r : 125)) { list.splice(i, 1); break; } } } return list; }

// ---------- riding down the Sleeper's hood
export const SK = 1.2; // how much bigger it stands than it is drawn in sleeper.js
export function deckAt(o, x, s) { const Z = (s - o.s) / SK; if (Z < -34 || Z > RUN + 20) return null; const W = halfZ(Z), e = ((x - o.x) / SK - midZ(Z)) / W; if (Math.abs(e) > 1.02) return null; return o.y + (topZ(Z) + cross(Z, e) + 0.8) * SK; }
// the top of a being under you, if you are over it. Like water you can not go through: [slope across, slope along, height, how fast it rises]
export const deck = { L: [] };
export function onDeck(p) {
  for (const o of deck.L) { if (p.s < o.s - 60 || p.s > o.s + (RUN + 40) * SK) continue; const h = deckAt(o, p.x, p.s); if (h == null || p.y < h - 9 || h < height(p.x, p.s)) continue; const e = 0.5, g = (a) => a ?? h; if (p.y <= h + 1.7) { if (!o.rode) o.rode = 1; if (p.s > o.s + 40) p.boost = Math.max(p.boost, 0.15); } /* its feathers all lie the way you are going */ return [g(deckAt(o, p.x + e, p.s)) - g(deckAt(o, p.x - e, p.s)), g(deckAt(o, p.x, p.s + e)) - g(deckAt(o, p.x, p.s - e)), h, 0]; }
  return null; }
export function meet(p, o) {
  const dx = p.x - o.x, ds = p.s - o.s;
  if (o.k === 'egel') { const R = o.r * (1 - clamp((p.y - o.y) / 900, 0, 0.6)) + 6, d = Math.hypot(dx, ds); if (d < R) slide(p, dx / d, 0, ds / d, R - d, dx >= 0 ? 1 : -1, 0.97); return; }
  if (o.k === 'dozer') { const K = DOZ.K, X = -dx / K, y = (p.y - o.y) / K + 0.0, Z = ds / K, hw = 6.6; if (Math.abs(Z) > hw + 2) return; // it faces you, so its left is your right
    for (const [cx, w, y0, y1] of [[17.4, 6.4, -9, 21], [-15.2, 5.8, -9, 22], [0, 17, 23, 43]]) { const ex = Math.abs(X - cx) - w - 0.6, ey = Math.max(y0 - y, y - y1) - 0.6, ez = Math.abs(Z) - hw; if (ex > 0 || ey > 0 || ez > 0) continue; const m = Math.max(ex, ey, ez); if (m === ex) slide(p, -Math.sign(X - cx) || 1, 0, 0, -ex * K, -Math.sign(X - cx) || 1, 0.97, 2); else if (m === ey) slide(p, 0, y > (y0 + y1) / 2 ? 1 : -1, 0, -ey * K, dx >= 0 ? 1 : -1, 0.98, 2); else slide(p, cx ? -Math.sign(X - cx) : 0, cx ? 0 : y < 30 ? -0.9 : 0.9, cx ? 0 : -0.3, 2, cx > 0 ? 1 : -1, 0.97, 5); return; }
    if (!o.thru && Math.abs(X - 1) < 11 && y < 23 && Z > -1) { o.thru = 1; p.boost = Math.max(p.boost, 1.2); p.water = Math.min(1, p.water + 0.35); } return; }
  if (o.k === 'sleeper') { // the flanks and the neck are solid from below, and the head is a round thing you slide over
    const Z = ds / SK, X = dx / SK, y = (p.y - o.y) / SK, away = (nx, ny, ns, pen) => slide(p, nx, ny, ns, pen * SK, nx >= 0 ? 1 : -1, 0.98, 2);
    if (Z > 0 && Z < RUN - 60) { const e = X - midZ(Z), W = halfZ(Z) * 0.95 + 2; if (Math.abs(e) < W && y < topZ(Z) - 7) away(Math.sign(e) || 1, 0, 0, W - Math.abs(e)); }
    else if (Z > -70 && Z <= 0) { const Y = y - 122, d = Math.hypot(X, Z, Y); if (d < 57) away(X / d, Y / d, Z / d, 57 - d); else { const q = Math.hypot(X - 22, Z - 20); if (q < 27 && Y < 0) away((X - 22) / q, 0, (Z - 20) / q, 27 - q); } } } }
