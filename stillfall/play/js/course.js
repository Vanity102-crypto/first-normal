// What stands on the dunes, laid out from a seed so every run of a world is the same course.
import { height, slope, sea, water, ground } from './terrain.js';
import { BEASTS } from './sim.js';
import { KIT } from './levels.js';
import { SKIT } from './spacekit.js'; // what is out in space is spacelay.js's, not a thing on the way
import { settle, settling } from './settle.js';
import { wilds } from './wild.js';
import { beings, clearBeings, sleeperAt, EGEL } from './being.js'; // the beings from Callum's drawings
import { foes, clearFoes, MAW, FIN } from './foes.js'; // the things out to get you
import { KITW, tides } from './tide.js'; // water that moves: whirlpools, wave pools and tidal waves
import { lines, linesClear, lineRings } from './lines.js'; // ground and wind made for speed
import { ravines, ravFill } from './ravine.js'; // the ground opening under you
import { seated, budFill } from './buddha.js'; // the one sitting in Hush
export function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const LEN = 5200, INTRO = 260, long = (w) => w.len || LEN;
export const pathX = (s) => 92 * Math.sin(s / 830) + 38 * Math.sin(s / 337 + 1);
const FG = 17; // floating gravity, must match sim
// everything is laid out on the sea as it lies at rest time, then floats from there
export function build(world, s0, seed, chill = false) { const now = sea.t; sea.t = 0; try { const g = lay(world, s0, seed, chill); let r; do r = g.next(); while (!r.done); return r.value; } finally { sea.t = now; } }
// the same course, laid a few milliseconds at a time while you fly. Call what it gives back once a frame: null until it is done, then the course. Every yield below is a place where it may stop for the frame, and the course comes out the same
export function builder(world, s0, seed, chill = false) { const g = lay(world, s0, seed, chill); let out = null; return (ms = 1e9) => { if (out) return out; const now = sea.t, T = performance.now() + ms; sea.t = 0; try { do { const r = g.next(); if (r.done) return out = r.value; } while (performance.now() < T); return null; } finally { sea.t = now; } }; }
function* lay(world, s0, seed, chill) {
  const L = long(world), R = rng(seed), r = (a, b) => a + (b - a) * R(), out = [], add = (o) => { o.id = out.length; out.push(o); return o; };
  const end = s0 + L, first = s0 + INTRO, G = world.gates || 0.15, big = world.land[3];
  lines(world, s0, L, seed); // the lines made for speed change the ground too, so they go in with the ravines (lines.js)
  yield; const cuts = ravines(world, s0, L, seed); // the ravines go in first, so everything else stands on the ground with them already cut (ravine.js)
  if (world.bare) { add({ t: 'portal', x: 0, y: height(0, end), s: end, r: 400, on: true }); return out; } // nothing on it but the way out, see soul.js
  // crests along the path
  const crests = []; let p = height(pathX(s0), s0), q = height(pathX(s0 + 4), s0 + 4);
  for (let s = s0 + 8; s < end - 260; s += 4) { const h = height(pathX(s), s); if (q > p && q >= h) crests.push(s - 4); p = q; q = h; if ((s - s0) % 128 === 0) yield; }
  let cipher = 0, lastStr = first - 400, lastBeam = s0;
  const cipherAt = [0.24, 0.52, 0.82];
  for (const [i, sc] of crests.entries()) {
    if (sc < first - 120) continue; yield;
    const t = (sc - s0) / L, x0 = pathX(sc) + r(-20, 20), next = crests[i + 1] || sc + 180;
    // the launch point is on the rise, before the crest
    const sl = sc - 34, hl = height(x0, sl), m = Math.max(0.12, slope(x0, sl)[1]), v = r(62, 88), c = 1 / Math.hypot(1, m);
    const vs = v * c, vy = v * m * c, bend = r(-16, 16);
    const at = (tt) => { const s = sl + vs * tt; return [x0 + bend * tt * 0.6, hl + 2 + vy * tt - 0.5 * FG * tt * tt, s]; };
    const apex = vy / FG, kind = R();
    if (cipher < 3 && t > cipherAt[cipher]) {
      const a = at(apex * 0.95); a[1] = Math.max(a[1] + 6, height(a[0], a[2]) + 20); add({ t: 'cipher', n: cipher++, x: a[0], y: a[1], s: a[2], r: 9 });
      for (let k = 1; k < 7; k++) { const b = at(apex * k / 7); add({ t: 'mote', x: b[0], y: Math.max(b[1], height(b[0], b[2]) + 2.6), s: b[2] }); }
    } else if (kind < 0.42 - G * 0.6) {
      for (let k = 1; k <= 10; k++) { const b = at(apex * 1.9 * k / 10); const g = height(b[0], b[2]) + 2.6; if (b[1] < g && k > 5) break; add({ t: 'mote', x: b[0], y: Math.max(b[1], g), s: b[2] }); }
    } else if (kind < 0.62 + G * 0.3) {
      const b = at(apex * r(0.7, 1)); add({ t: 'gate', x: b[0], y: Math.max(b[1], height(b[0], b[2]) + 13), s: b[2], r: 13 });
      for (let k = 1; k < 5; k++) { const e = at(apex * 0.7 * k / 5); add({ t: 'mote', x: e[0], y: Math.max(e[1], height(e[0], e[2]) + 2.6), s: e[2] }); }
    } else if (kind < 0.78 + G * 0.3 && sc - lastStr > 500) { add({ t: 'node', x: x0, y: height(x0, sc), s: sc, r: 17 }); lastStr = sc; }
    // the clear line down the far face. Nothing is drawn on it, but nothing is ever put in its way either
    const nD = 6 + Math.floor(R() * 4), dx = r(-14, 14), xs = kind < 0.5 ? x0 + r(-34, 34) : x0;
    for (let k = 0; k < nD; k++) { const s = sc + 26 + k * 8.5, x = xs + dx * k / nD; add({ t: 'mote', x, y: height(x, s) + 2.4, s }); }
    // trouble
    const d = world.danger * (chill ? 0.35 : 1);
    if (t > 0.05 && R() < 0.35 + d * 0.5) { const n = 1 + Math.floor(R() * (1 + d * 2.4)); for (let k = 0; k < n; k++) { const side = R() < 0.5 ? -1 : 1, x = x0 + side * r(24, 78), s = sc + r(-60, next - sc - 30); add({ t: 'spire', x, y: height(x, s), s, r: r(3.4, 6.2), h: r(26, 72), a: r(0, 6.28), k: Math.floor(r(0, 3)) }); } }
    if (world.stones && t > 0.08 && R() < world.stones * (chill ? 0.4 : 1)) { const n = 1 + Math.floor(R() * 2.6); for (let k = 0; k < n; k++) { const x = x0 + (R() < 0.5 ? -1 : 1) * r(18, 70), s = sc + r(10, 130); add({ t: 'stone', x, y: height(x, s) + r(13, 44), s, r: r(3.5, 8), a: r(0, 6.28) }); } }
    if (world.beams && !chill && sc - lastBeam > 420 && R() < world.beams) { lastBeam = sc; add({ t: 'beam', x: x0 + r(-10, 10), y: 0, s: sc + r(30, 90), r: 15 }); }
  }
  add({ t: 'portal', x: 0, y: height(0, end), s: end, r: 400 });
  // three places worth leaving the path for, each with a string of light that leads out to it and back
  const mote = (x, s, up = 2.6) => add({ t: 'mote', x, y: height(x, s) + up, s }), homes = [];
  for (const [n, t] of [0.16, 0.47, 0.77].entries()) { yield;
    let s = s0 + L * t + r(-120, 120), x; const side = (n + seed) % 2 ? 1 : -1; x = pathX(s) + side * r(165, 225);
    // the place itself wants ground about as flat as it is wide: the gentlest spot a little further out or along
    { let best = 1e9, bx = x, bs = s; for (let dx = 0; dx <= 75; dx += 25) for (let ds = -60; ds <= 60; ds += 30) { const X = x + side * dx, S = s + ds; let lo = 1e9, hi = -1e9; for (let k = 0; k < 10; k++) { const a = k * 0.6283, h = ground(X + Math.cos(a) * 45, S + Math.sin(a) * 45); lo = Math.min(lo, h); hi = Math.max(hi, h); } const q = hi - lo + (dx + Math.abs(ds)) * 0.05; if (q < best) { best = q; bx = X; bs = S; } } x = bx; s = bs; }
    homes.push([x, s]);
    add({ t: 'echo', n, w: (seed - 1000) % 7919 / 77 | 0, x, y: height(x, s), s, r: 62, a: r(-0.3, 0.3) });
    for (let k = 0; k < 15; k++) { const u = k / 15, e = u * u * (3 - 2 * u), q = s - 400 + u * 380; mote(pathX(q) * (1 - e) + x * e, q); }
    for (let k = 1; k < 10; k++) { const u = k / 10, e = u * u * (3 - 2 * u), q = s + 30 + u * 330; mote(x * (1 - e) + pathX(q) * e, q); }
  }
  // rising air, with rings strung out along the glide after it
  const lifts = [], lift = (s, x, climb, side) => { const y = height(x, s), o = add({ t: 'lift', x, y, s, r: climb ? 42 : 28, top: climb ? climb + 95 : 135, v: climb ? Math.min(96, 40 + Math.sqrt(2 * 17 * climb) * 0.8) : 0 }); lifts.push(o); if (side) return;
    const over = climb ? 1 : 0; let q = s + (over ? 60 : 0), yy = y + (over ? climb + 30 : 96); for (let k = 0; k < 16; k++) { q += 27; yy -= 0.5 + k * 0.34; const xx = x + Math.sin(k * 0.42) * (over ? 18 : 34); if (k === 4 || k === 9 || k === 14) add({ t: 'gate', x: xx, y: Math.max(yy, height(xx, q) + 13), s: q, r: 14 }); } };
  if (big > 40) { // mountains: one column at the foot of every climb, and more on both sides so there is always one to steer for
    for (let s = first; s < end - 420; s += 12) { yield; const x = pathX(s), h = height(x, s); let hi = 0; for (let d = 40; d < 330; d += 20) hi = Math.max(hi, height(pathX(s + d), s + d) - h); const here = (height(x, s + 40) - h) / 40; if (hi > big * 0.30 && here > 0.06) { lift(s, x + r(-8, 8), hi); for (const d of [-1, 1]) { const xs = x + d * r(88, 120); let hs = 0; for (let e = 40; e < 330; e += 30) hs = Math.max(hs, height(xs, s + e) - height(xs, s)); lift(s + r(-20, 25), xs, Math.max(30, hs), 1); } s += 170; } }
  } else (world.land[4] ? [0.1, 0.19, 0.28, 0.37, 0.46, 0.55, 0.64, 0.73, 0.82, 0.92] : [0.17, 0.33, 0.49, 0.66, 0.82, 0.92]).forEach((t) => { const s = s0 + L * t; lift(s, pathX(s) + r(-26, 26), 0); });
  // the last one: wind you can ride, stacked one above the other so there is always another one over your head
  if (world.sky) {
    const top = (s, x) => { let g = -1e9; for (let d = 0; d <= 440; d += 55) g = Math.max(g, height(x, s + d)); return g; };
    for (let k = 0; k < 7; k++) for (let s = s0 + 420 + k * 260; s < end - 900; s += k ? r(620, 900) : r(560, 760)) { yield;
      const D = r(360, 480), x = pathX(s) + r(-70, 70) * (k ? 1.5 : 1), x1 = pathX(s + D) + r(-60, 60), g = top(s, x), y = k ? g + k * 235 + r(-40, 40) : height(x, s) + 15, y1 = Math.max(y + r(120, 190), k ? 0 : g + 60); add({ t: 'tunnel', x, y, s, x1, y1, D, r: 29 });
      for (let i = 1; i < 4; i++) add({ t: 'gate', x: x1 + (x1 - x) * i * 0.12 + r(-16, 16), y: y1 + 52 * i - 7 * i * i, s: s + D + 110 * i, r: 18, up: 1 });
    }
    for (let s = s0 + 650; s < end - 700; s += r(420, 600)) { const x = pathX(s) + (R() < 0.5 ? -1 : 1) * r(40, 150); lifts.push(add({ t: 'lift', x, y: height(x, s), s, r: 44, top: 20000, v: 92 })); }
  }
  yield; lineRings(s0, L, add, height); yield; // rings on the high spines, the slots and the quick water (lines.js)
  // the animals, in herds, most of them where you can reach
  (world.herds || []).forEach(([k, n, m], h) => { for (let i = 0; i < m; i++) { const s = s0 + 330 + (L - 620) * (i + 0.15 + 0.7 * R()) / m, x = pathX(s) + (i % 3 === 2 ? (R() < 0.5 ? -1 : 1) * r(80, 210) : r(-38, 38)); for (let j = 0; j < n; j++) add({ t: 'beast', k, x: x + (j ? r(-46, 46) : 0), y: 0, s: s + (j ? r(-52, 52) : 0), z: j % 3 === 1 && n > 2 ? r(0.5, 0.68) : r(0.9, 1.25), r: 8, h: 26, ph: r(0, 6.28) + h, hg: h * 100 + i }); } });
  // the giants. The path goes under them, or close enough
  (world.giants || []).forEach(([k, n], h) => { for (let i = 0; i < n; i++) { const B = BEASTS[k], s = s0 + 420 + (L - 900) * (i + 0.2 + 0.6 * R()) / n, z = { titan: r(5.2, 8.5), longneck: r(3.6, 5.4), skywhale: r(3.4, 6.2) }[k], sd = R() < 0.5 ? -1 : 1, x = pathX(s) + (B.fly ? r(-60, 60) : i % 2 ? sd * r(110, 230) : r(-30, 30)); add({ t: 'beast', k, x, y: 0, s, z, r: B.r * z, h: 40 * z, big: true, ph: r(0, 6.28) + h, hg: 9000 + h * 100 + i }); } });
  if (world.worm) { const [n, H, Rr, rr, open, fins, belly, glow, mouth, eye] = world.worm; for (let i = 0; i < n; i++) { const cs = s0 + 1330 + (L - 1900) * (i + 0.5 * R()) / n, sd = (i + seed) % 2 ? 1 : -1, a = r(-0.5, 0.5), k = r(0.85, 1.12); const o = add({ t: 'worm', wait: 1.2, s: Math.max(s0 + 60, cs - 1120), cs, x: pathX(cs) + r(-30, 30), y: 0, dx: sd * Math.cos(a), ds: Math.sin(a), H: H * k, R: Rr * k, r: rr * r(0.85, 1.15), len: 2.5, rate: chill ? 0.22 : 0.30, sea: world.wet > 0.5 ? 1 : 0, st: [open, fins, belly, glow, mouth, eye] });
    if (!i) { o.cs = s0 + 1900; o.s = o.cs - 1300; o.x = pathX(o.cs); o.H = 250; o.R *= 1.1; o.r *= 1.4; } else if (cs < s0 + 2600) { o.cs = s0 + 2600 + i * 40; o.s = o.cs - 1120; o.x = pathX(o.cs); } } } // the first one comes early, low and thick, right across the way ahead
  // the great serpents: a few very big ones close to the path. Their own dice, so nothing else moves
  if (world.snakes) { const [n, z0, z1] = world.snakes, D = rng(seed ^ 0x5e7a), d = (a, b) => a + (b - a) * D(); for (let i = 0; i < n; i++) { const s = s0 + 760 + (L - 1500) * (i + 0.3 * D()) / n, z = d(z0, z1); add({ t: 'beast', k: 'serpent', x: pathX(s) + (i % 2 ? 1 : -1) * d(20, 55), y: 0, s, z, r: 8 * z, h: 26 * z, ph: d(0, 6.28), hg: 8000 + i }); } }
  yield; wilds(world, s0, L, seed, add, chill, out); // on the cliffs, in the air, and under the ground. See wild.js
  yield; yield* foes(world, s0, L, seed, add, chill, out); // and the few that are out to get you. See foes.js
  yield; tides(world, s0, L, add, pathX); // the one big wave in Tide and in Squall. See tide.js
  yield; beings(world, s0, L, seed, add); // Egel, the Sleeper (being.js)
  yield; seated(world, s0, L, seed, add); // and the mountain that sits and strikes (buddha.js)
  // scenery, each world with its own kit, and a few giants on the horizon
  const kit = world.kit, solid = { ruin0: 1, ruin3: 1, tree: 1 };
  for (let s = s0 + 100; s < end; s += r(60, 150)) { yield; const side = R() < 0.5 ? -1 : 1, x = pathX(s) + side * (95 + 480 * Math.pow(R(), 1.4)), k = kit[Math.floor(R() * kit.length)]; if (homes.some(([a, b]) => Math.hypot(a - x, b - s) < 130)) continue; add({ t: 'ruin', x, y: height(x, s), s, r: r(7, 19), h: r(40, 170) * (0.6 + Math.abs(x) / 500), a: r(0, 6.28), k, solid: !!solid[k] }); }
  for (let i = 0; i < 9; i++) { const s = s0 + 300 + (L - 300) * (i + R()) / 9, x = (R() < 0.5 ? -1 : 1) * r(680, 1250); add({ t: 'ruin', x, y: height(x, s) - 10, s, r: r(40, 70), h: r(330, 620), a: r(0, 6.28), k: kit[i % kit.length], big: true }); }
  if (world.sec || water(s0 + L * 0.5) > 0) { seaKind(out); for (const o of out) { if (world.sec && !(water(o.s) > 0)) continue; /* a level in parts: only what is out on the sea rides it */ if (o.t === 'stone') { o.hy = o.r * 0.22; o.y = height(o.x, o.s) + o.hy; } /* a rock out here floats, most of it under */ else if ('gate node cipher lift mote'.includes(o.t)) o.hy = o.y - height(o.x, o.s); else if (o.t === 'ruin' || o.t === 'spire') { const d = o.y + water(o.s) + 14; o.y -= d; o.h += d; } /* rooted below the lowest trough, so its foot never shows */ else if (o.t === 'echo') o.y -= 8; } }
  // keep hazards off the lights
  const motes = out.filter((o) => o.t === 'mote' || o.t === 'gate' || o.t === 'cipher');
  const keep = out.filter((o) => { if (o.t !== 'spire' && o.t !== 'stone') return true; return !homes.some(([a, b]) => Math.hypot(a - o.x, b - o.s) < 70) && !lifts.some((l) => Math.hypot(l.x - o.x, l.s - o.s) < l.r + 16) && !motes.some((m) => Math.abs(m.s - o.s) < 26 && Math.abs(m.x - o.x) < o.r + 9 && (o.t === 'spire' || Math.abs(m.y - o.y) < o.r + 8)); });
  yield; yield* settling(keep, seed); yield;
  clearFoes(keep); clearBeings(keep);
  if (world.made) return finish(ravFill(cuts, budFill(made(world, s0, keep, R).concat(keep.filter((o) => o.t === 'buddha'))), 1));
  const full = budFill(keep); yield; const cut = ravFill(cuts, full); yield; const free = linesClear(cut, s0, L); yield; return tidy(yield* clearing(free));
}
// what may be out on the open sea: whatever swims or flies, and of the ruins the ones that could stand drowned. Nothing walks on the waves, and no stairs or trees grow out of them
const AFLOAT = (k) => k === 'turtle' || !!BEASTS[k]?.fly || !!BEASTS[k]?.long, DROWN = { steps: 'ruin3', dish: 'ruin0', tree: 'ruin3', barrels: 'ruin0', rings: 'ruin2' };
function seaKind(l) { for (let i = l.length - 1; i >= 0; i--) { const o = l[i]; if (!(water(o.s) > 0)) continue; if (o.t === 'beast' && BEASTS[o.k] && !AFLOAT(o.k)) l.splice(i, 1); else if (o.t === 'ruin' && DROWN[o.k]) o.k = DROWN[o.k]; } }
const finish = (l) => tidy(ringsClear(l)), tidy = (l) => l.filter((o) => o.t !== 'mote').sort((a, b) => a.s - b.s).map((o, i) => { o.id = i; o.on = true; return o; });
// a ring is never half in the ground (view.js draws a gate 36 wide, from 11 under its middle to 20 over it). A ring that cuts into a slope or
// the wall of a ravine first slides sideways along it to where it is clear, and only if there is no such place nearby goes up until it is
const gateLow = (x, s, k) => { let g = -1e9; for (let d = -18; d <= 18; d += 4.5) g = Math.max(g, ground(x + d * k, s)); return g + 11.6 * k; };
const ringsClear = (l) => { for (const _ of clearing(l)); return l; };
function* clearing(l) {
  for (const o of l) { if (o.t !== 'gate' || o.mine != null || o.hy != null || water(o.s) > 0) continue; const k = o.sz || 1; yield; if (o.y >= gateLow(o.x, o.s, k)) continue;
    let bx = null; for (let d = 4; d <= 40 && bx == null; d += 4) for (const sd of [1, -1]) if (o.y >= gateLow(o.x + sd * d, o.s, k)) { bx = o.x + sd * d; break; }
    if (bx != null) o.x = bx; else o.y = gateLow(o.x, o.s, k); }
  return l; }
// what hunts in Shelf, Tide, Cinder and Hush, put down one at a time (foes.js says what each does)
const HUNT = { m: (x, s, z, a, ph, g) => ({ t: 'maw', foe: 1, x, s, gy: ground(x, s), z, y: g, r: (MAW.R + MAW.L) * z, ph, st: 0 }), f: (x, s, z, a, ph) => ({ t: 'fin', foe: 1, x, s, a: a / 300 * 6.283, z, y: 0, ph, r: FIN.n * FIN.gap * 0.5 }),
  e: (x, s, z, a, ph, g, up) => ({ t: 'embers', foe: 1, x, s, y: g + up, gy: g, e: Array.from({ length: Math.round(6 * z) }, (_, j, m = Math.round(6 * z)) => { const an = j / m * 6.283 + Math.sin(ph + j * 5) * 0.4, rr = 5 + 11 * Math.abs(Math.sin(ph * 3 + j * 2.4)); return { x: Math.cos(an) * rr, y: Math.sin(ph + j * 1.7) * 5, s: Math.sin(an) * rr * 1.3, ph: j * 1.9, z: 0.8 + 0.4 * Math.abs(Math.sin(j * 3.1 + ph)), f: null, gone: 0 }; }), ph, r: 24 }), i: (x, s, z, a, ph, g) => ({ t: 'ice', foe: 1, x, s, gy: g, A: 26 * z, B: 31 * z, a: a / 300 * 6.283, r: 31 * z, cr: [], st: 0 }) };
// a giant out of its own world (being.js): Egel beside the path on whichever side you put him, the Sleeper along it, with its breath and its rings, and the Drowsy Gate where you put it
function giant(c, x, s, s0, out, n) {
  const X = pathX(s), L = []; if (c === 'S') { const sd = x >= X ? 1 : -1, ex = X + sd * Math.max(EGEL.off, Math.min(600, Math.abs(x - X))); L.push({ t: 'being', k: 'egel', x: ex, s, y: height(ex, s), r: EGEL.R, h: 900, ph: 0, sd }); }
  else if (c === 'P') { const F = [-52, -42, 44, 54].map((d) => Math.min(height(x + d, s - 14), height(x + d, s + 14))); L.push({ t: 'being', k: 'dozer', x, s, y: (Math.min(...F) * 2 + Math.max(...F)) / 3 - 4, r: 75, h: 140 }); }
  else sleeperAt(s, (o) => { L.push(o); return o; }); for (const o of L) o.mine = n; const old = out.filter((o) => o.mine == null), keep = new Set(clearBeings(old.concat(L[0]))); for (let i = out.length - 1; i >= 0; i--) if (out[i].mine == null && !keep.has(out[i])) out.splice(i, 1); for (let i = 1; i < L.length; i++) delete L[i].mine; out.push(...L); }
// a level out of the maker: what you asked to have filled in, and then everything you put down yourself, exactly where you put it
function made(world, s0, all, R) {
  const f = world.made.fill, on = { gate: f.r, node: f.r, spire: f.t, stone: f.t, beam: f.t, beast: f.a, lift: f.w, tunnel: f.w, ruin: f.s, portal: 1 }, out = all.filter((o) => on[o.t]), sea0 = water(s0 + 1) > 0, giants = []; let sea_ = sea0;
  world.made.things.forEach(([c, x, at, up, z, a, sp = 100, ro = 100], n) => { const K = KIT[c], s = s0 + at, g = height(x, s), k = K[6], ph = (n * 2.399) % 6.283; let o; if (at > long(world)) return; if ('qha'.includes(c)) return; /* moments (moments.js) */ if (c === 'S' || c === 'R' || c === 'P') { giants.push([c, x, s, n]); return; } if (c === 'V' || c === 'X') return; /* a ravine or the seated giant, laid out by ravine.js and buddha.js */ if (world.sec) sea_ = water(s) > 0; /* in a level in parts, each thing goes by the part it is in */
    if (c === 'g') o = { t: 'gate', x, y: g + up, s, r: 13 * z, sz: z }; else if (c === 'u') o = { t: 'gate', x, y: g + up, s, r: 14 * z, sz: z, up: 1 }; else if (c === 'l') { const T = 40 + a * 2.6; o = { t: 'lift', x, y: g, s, r: 28 * z, top: T, v: Math.min(96, 34 + Math.sqrt(34 * T) * 0.55) }; }
    else if (c === 't') { const D = 420 * z, x1 = x + (pathX(s + D) - pathX(s)) * 0.8; let y1 = g + up + a * 1.6; for (let d = 0.5; d <= 1; d += 0.1) y1 = Math.max(y1, height(x + (x1 - x) * d, s + D * d) + 24); o = { t: 'tunnel', x, y: g + Math.max(up, 12), s, x1, y1, D, r: 29 }; }
    else if (c === 'n') o = { t: 'node', x, y: g, s, r: 17 * z }; else if (c === 's') o = { t: 'spire', x, y: g, s, r: 4.8 * z, h: 50 * z, a: ph, k: n % 3 }; else if (c === 'r') o = { t: 'stone', x, y: g + up, s, r: 6 * z, a: ph }; else if (c === 'b') o = { t: 'beam', x, y: 0, s, r: 15 * z };
    else if (c === 'w') { const sd = n % 2 ? 1 : -1; o = { t: 'worm', s: Math.max(s0 + 60, s - 1120), cs: s, x, y: 0, dx: sd * 0.94, ds: 0.34, H: 500 * z, R: 300 * z, r: 36 * z, len: 2.5, rate: 0.30 * sp / 100, sea: sea_ ? 1 : 0, st: [1, 0.2, 1, 0.5, 1, 0] }; }
    else if (HUNT[c]) o = HUNT[c](x, s, z, a, ph, g, up);
    else if (KITW[c]) o = KITW[c](x, s, z, a, n); // moving water (tide.js)
    else if (BEASTS[k]) { const Q = BEASTS[k]; o = { t: 'beast', k, x, y: 0, s, z, r: Q.r * z, h: 26 * z, ph: ph + 0.3, big: Q.big ? true : undefined, hg: 'm' + n, pin: 1 }; if (sp !== 100) o.ts = sp / 100; if (ro !== 100) o.go = Q.go * ro / 100; } else o = { t: 'ruin', x, y: g, s, r: 13 * z, h: 100 * z, a: a / 300 * 6.283, k, solid: { ruin0: 1, ruin3: 1, tree: 1 }[k] };
    if (sea_) { if (o.t === 'beast' && !AFLOAT(o.k)) { o.k = 'turtle'; o.big = undefined; o.r = BEASTS.turtle.r * z; } if (o.t === 'ruin') o.k = DROWN[o.k] || o.k; if ('gate stone node lift'.includes(o.t)) o.hy = o.y - g; else if (o.t === 'ruin' || o.t === 'spire') { const d = o.y + water(o.s) + 14; o.y -= d; o.h += d; } } o.mine = n; out.push(o); });
  for (const [c, x, s, n] of giants) giant(c, x, s, s0, out, n);
  for (let i = out.length - 1; i >= 0; i--) if (out[i].mine != null && SKIT[world.made.things[out[i].mine]?.[0]]) out.splice(i, 1);
  settle(out.filter((o) => o.t !== 'beast' || o.pin), 4000 + world.seed); // yours stay where you put them, only they keep out of the scenery when they wander, and what you put down sits into the slope
  return out;
}
