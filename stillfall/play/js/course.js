// What stands on the dunes, laid out from a seed so every run of a world is the same course.
import { height, slope, sea, water, crest } from './terrain.js';
import { BEASTS, streets } from './sim.js';
export function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const LEN = 5200, INTRO = 260;
export const pathX = (s) => 92 * Math.sin(s / 830) + 38 * Math.sin(s / 337 + 1);
// which blocks of the city are parks. Same sums as h21 in the shaders
export const isPark = (a, b) => { let n = Math.imul(a + 65536, 1597334677) ^ Math.imul((b % 4096) + 65536, 3812015801 | 0); n = Math.imul(n ^ (n >>> 15), 2246822519 | 0); n = Math.imul(n ^ (n >>> 13), 3266489917 | 0); n ^= n >>> 16; return (n >>> 8) / 16777216 > 0.86; };
const FG = 17; // floating gravity, must match sim
// everything is laid out on the sea as it lies at rest time, then floats from there
export function build(world, s0, seed, chill = false) { const now = sea.t; sea.t = 0; try { return lay(world, s0, seed, chill); } finally { sea.t = now; } }
function lay(world, s0, seed, chill) {
  const R = rng(seed), r = (a, b) => a + (b - a) * R(), out = [], add = (o) => { o.id = out.length; out.push(o); return o; };
  const end = s0 + LEN, first = s0 + INTRO, G = world.gates || 0.15, big = world.land[3];
  // crests along the path
  const crests = []; let p = height(pathX(s0), s0), q = height(pathX(s0 + 4), s0 + 4);
  for (let s = s0 + 8; s < end - 260; s += 4) { const h = height(pathX(s), s); if (q > p && q >= h) crests.push(s - 4); p = q; q = h; }
  let cipher = 0, lastStr = first - 400, lastBeam = s0;
  const cipherAt = [0.24, 0.52, 0.82];
  crests.forEach((sc, i) => {
    if (sc < first - 120) return;
    const t = (sc - s0) / LEN, x0 = pathX(sc) + r(-20, 20), next = crests[i + 1] || sc + 180;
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
  });
  add({ t: 'portal', x: 0, y: height(0, end), s: end, r: 400 });
  // three places worth leaving the path for, each with a string of light that leads out to it and back
  const mote = (x, s, up = 2.6) => add({ t: 'mote', x, y: height(x, s) + up, s }), homes = [];
  [0.16, 0.47, 0.77].forEach((t, n) => {
    const s = s0 + LEN * t + r(-120, 120), side = (n + seed) % 2 ? 1 : -1, x = pathX(s) + side * r(165, 225); homes.push([x, s]);
    add({ t: 'echo', n, w: (seed - 1000) % 7919 / 77 | 0, x, y: height(x, s), s, r: 62, a: r(-0.3, 0.3) + (world.city ? Math.PI : 0) });
    for (let k = 0; k < 15; k++) { const u = k / 15, e = u * u * (3 - 2 * u), q = s - 400 + u * 380; mote(pathX(q) * (1 - e) + x * e, q); }
    for (let k = 1; k < 10; k++) { const u = k / 10, e = u * u * (3 - 2 * u), q = s + 30 + u * 330; mote(x * (1 - e) + pathX(q) * e, q); }
  });
  // rising air, with rings strung out along the glide after it
  const lifts = [], lift = (s, x, climb, side) => { const y = height(x, s), o = add({ t: 'lift', x, y, s, r: climb ? 42 : 28, top: climb ? climb + 95 : 135, v: climb ? Math.min(96, 40 + Math.sqrt(2 * 17 * climb) * 0.8) : 0 }); lifts.push(o); if (side) return;
    const over = climb ? 1 : 0; let q = s + (over ? 60 : 0), yy = y + (over ? climb + 30 : 96); for (let k = 0; k < 16; k++) { q += 27; yy -= 0.5 + k * 0.34; const xx = x + Math.sin(k * 0.42) * (over ? 18 : 34); if (k === 4 || k === 9 || k === 14) add({ t: 'gate', x: xx, y: Math.max(yy, height(xx, q) + 13), s: q, r: 14 }); } };
  if (big > 40) { // mountains: one column at the foot of every climb, and more on both sides so there is always one to steer for
    for (let s = first; s < end - 420; s += 12) { const x = pathX(s), h = height(x, s); let hi = 0; for (let d = 40; d < 330; d += 20) hi = Math.max(hi, height(pathX(s + d), s + d) - h); const here = (height(x, s + 40) - h) / 40; if (hi > big * 0.30 && here > 0.06) { lift(s, x + r(-8, 8), hi); for (const d of [-1, 1]) { const xs = x + d * r(88, 120); let hs = 0; for (let e = 40; e < 330; e += 30) hs = Math.max(hs, height(xs, s + e) - height(xs, s)); lift(s + r(-20, 25), xs, Math.max(30, hs), 1); } s += 170; } }
  } else (world.land[4] ? [0.1, 0.19, 0.28, 0.37, 0.46, 0.55, 0.64, 0.73, 0.82, 0.92] : [0.17, 0.33, 0.49, 0.66, 0.82, 0.92]).forEach((t) => { const s = s0 + LEN * t; lift(s, pathX(s) + r(-26, 26), 0); });
  // the animals, in herds, most of them where you can reach
  (world.herds || []).forEach(([k, n, m], h) => { for (let i = 0; i < m; i++) { const s = s0 + 330 + (LEN - 620) * (i + 0.15 + 0.7 * R()) / m, x = pathX(s) + (i % 3 === 2 ? (R() < 0.5 ? -1 : 1) * r(80, 210) : r(-38, 38)); for (let j = 0; j < n; j++) add({ t: 'beast', k, x: x + (j ? r(-46, 46) : 0), y: 0, s: s + (j ? r(-52, 52) : 0), z: BEASTS[k].road ? r(1.5, 1.75) : j % 3 === 1 && n > 2 ? r(0.5, 0.68) : r(0.9, 1.25), r: 8, h: 26, ph: r(0, 6.28) + h, lane: !world.city ? undefined : (R() < 0.5 ? -1 : 1) * (R() < 0.22 && !j ? r(82, 84.5) : r(18.5, 23.5)) }); } });
  if (world.city) { const cars = [], lo = s0 + 120, len = LEN - 420; for (const lane of [-11.6, -4.8, 4.8, 11.6]) { const out = Math.abs(lane) > 8, n = Math.floor(len / 105); for (let i = 0; i < n; i++) { const k = out && R() < 0.3 ? 'bus' : 'car'; cars.push({ t: 'beast', k, lane, lo, len, u0: (i + 0.2 + R() * 0.5) * len / n, v0: out ? 24 : 34, x: 0, s: 0, y: 0, z: k === 'bus' ? 1.45 : r(1.5, 1.75), r: 8, h: 10, ph: r(0, 6.28), on: true }); } } const i = streets.findIndex((q) => q.lo === lo); if (i >= 0) streets.splice(i, 1); streets.push({ lo, len, cars }); if (streets.length > 3) streets.shift(); }
  // the giants. The path goes under them, or close enough
  (world.giants || []).forEach(([k, n], h) => { for (let i = 0; i < n; i++) { const B = BEASTS[k], s = s0 + 420 + (LEN - 900) * (i + 0.2 + 0.6 * R()) / n, z = { titan: r(5.2, 8.5), longneck: r(3.6, 5.4), hexbig: r(6.5, 8), coo: r(6, 7.5), skywhale: r(3.4, 6.2) }[k], sd = R() < 0.5 ? -1 : 1, x = pathX(s) + (world.city ? sd * 92 : B.fly ? r(-60, 60) : i % 2 ? sd * r(110, 230) : r(-30, 30)); add({ t: 'beast', k, x, y: 0, s, z, r: B.r * z, h: 40 * z, big: true, ph: r(0, 6.28) + h, lane: world.city ? sd * 92 : undefined }); } });
  if (world.worm) { const [n, H, Rr, rr, open, fins, belly, glow, mouth, eye] = world.worm; for (let i = 0; i < n; i++) { const cs = s0 + 1330 + (LEN - 1900) * (i + 0.5 * R()) / n, sd = (i + seed) % 2 ? 1 : -1, a = r(-0.5, 0.5), k = r(0.85, 1.12); add({ t: 'worm', s: Math.max(s0 + 60, cs - 1120), cs, x: pathX(cs) + r(-30, 30), y: 0, dx: sd * Math.cos(a), ds: Math.sin(a), H: H * k, R: Rr * k, r: rr * r(0.85, 1.15), len: 2.5, rate: chill ? 0.22 : 0.30, sea: world.wet > 0.5 ? 1 : 0, st: [open, fins, belly, glow, mouth, eye] }); } }
  // the city. The path is the main street, and everything else is laid out square to it. See uCity in the ground shader, it paints the same plan
  if (world.city) {
    const put = (k, s, u, o) => { const x = pathX(s) + u; if (homes.some(([a, b]) => Math.hypot(a - x, b - s) < 92 + Math.max(o.w || 0, o.wz || 0)) || o.box && lifts.some((l) => Math.hypot(l.x - x, l.s - s) < l.r + o.w * 1.1)) return null; const t = Math.atan((pathX(s + 1) - pathX(s - 1)) / 2); return add({ t: 'ruin', k, x, s, y: height(x, s) + crest(x, s) * 0.9, a: -t, r: 9, h: 20, ...o }); };
    const down = (s) => { const u = (s - s0) / LEN; return Math.exp(-(((u - 0.34) / 0.10) ** 2)) + Math.exp(-(((u - 0.72) / 0.12) ** 2)); };
    for (let b = Math.ceil((s0 + 60) / 128); b * 128 < end - 130; b++) for (const sd of [-1, 1]) for (let col = 0; col < 3; col++) {
      const S0 = b * 128 + 24, U0 = 25 + col * 84, park = isPark(sd * (col + 1), b); if (park) { for (let i = 0; i < 9; i++) put('tre', S0 + r(6, 92), sd * (U0 + r(5, 51)), { h: r(9, 16), sc: 1 }); continue; }
      for (let row = 0; row < 2; row++) for (let l = 0; l < 4; l++) { if (R() < 0.05) continue; const wide = l < 3 && R() < 0.22, s = S0 + 1 + 12 + l * 24 + (wide ? 12 : 0), u = sd * (U0 + 14 + row * 26), D = down(s), w = 11.4 - R() * 1.2, wz = wide ? 23.2 : 11.6; let h = (col || row ? r(24, 58) + col * 14 : r(15, 40)) * (1 + D * r(0.5, 2.6) * (row || col ? 1 : 0.55)); const k = h > 78 ? (R() < 0.6 ? 'bT' : 'bD') : h > 40 ? (R() < 0.5 ? 'bO' : 'bA') : R() < 0.75 ? 'bA' : 'bO';
        const x = pathX(s) + u, lo = Math.min(...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, e]) => height(x + a * w, s + e * wz))) - 2; const o = put(k, s, u, { w, wz, h: h + 6, r: Math.max(w, wz) / 0.62, box: [w, wz], solid: true, y: lo }); if (o && col < 2 && k === 'bA' && R() < 0.45) add({ t: 'ruin', k: 'tank', x: x + r(-5, 5), s: s + r(-5, 5), y: lo + o.h - 0.3, a: r(0, 3), r: 3, h: 9, sc: 1, up: 1 }); if (wide) l++; }
    }
    for (let s = Math.ceil((s0 + 60) / 32) * 32; s < end - 130; s += 32) for (const sd of [-1, 1]) { if ((s % 128 + 128) % 128 < 24) { if ((s % 128 + 128) % 128 < 1) put('sig', s - 7, sd * 19.5, { h: 8, sc: 1, sd }); continue; } put('lamp', s, sd * 19, { h: 11, sc: 1, sd }); put('tre', s + 14, sd * 20.5, { h: r(7, 10.5), sc: 1 }); if (R() < 0.5) put('lamp', s + 10, sd * 105, { h: 11, sc: 1, sd }); if (R() < 0.25) put('stop', s + 6, sd * 22.4, { h: 4, sc: 1, sd }); if (R() < 0.13) put('bill', s + 4, sd * 26, { h: 16, sc: 1, sd }); }
  }
  // scenery, each world with its own kit, and a few giants on the horizon
  const kit = world.kit, solid = { ruin0: 1, ruin3: 1, tree: 1 };
  if (!world.city) for (let s = s0 + 100; s < end; s += r(60, 150)) { const side = R() < 0.5 ? -1 : 1, x = pathX(s) + side * (95 + 480 * Math.pow(R(), 1.4)), k = kit[Math.floor(R() * kit.length)]; if (homes.some(([a, b]) => Math.hypot(a - x, b - s) < 130)) continue; add({ t: 'ruin', x, y: height(x, s), s, r: r(7, 19), h: r(40, 170) * (0.6 + Math.abs(x) / 500), a: r(0, 6.28), k, solid: !!solid[k] }); }
  for (let i = 0; i < 9; i++) { const s = s0 + 300 + (LEN - 300) * (i + R()) / 9, x = (R() < 0.5 ? -1 : 1) * r(680, 1250); add({ t: 'ruin', x, y: height(x, s) - 10, s, r: r(40, 70), h: r(330, 620) * (world.city ? 0.55 : 1), a: r(0, 6.28), k: kit[i % kit.length], big: true, ...(world.city ? { w: r(26, 40), wz: r(26, 40) } : {}) }); }
  if (water(s0 + LEN * 0.5) > 0) for (const o of out) { if ('gate stone node cipher lift mote'.includes(o.t)) o.hy = o.y - height(o.x, o.s); else if (o.t === 'ruin' || o.t === 'spire') { o.y -= 26; o.h += 26; } else if (o.t === 'echo') o.y -= 8; }
  // keep hazards off the lights
  const motes = out.filter((o) => o.t === 'mote' || o.t === 'gate' || o.t === 'cipher');
  const keep = out.filter((o) => { if (o.t !== 'spire' && o.t !== 'stone') return true; return !homes.some(([a, b]) => Math.hypot(a - o.x, b - o.s) < 70) && !lifts.some((l) => Math.hypot(l.x - o.x, l.s - o.s) < l.r + 16) && !motes.some((m) => Math.abs(m.s - o.s) < 26 && Math.abs(m.x - o.x) < o.r + 9 && (o.t === 'spire' || Math.abs(m.y - o.y) < o.r + 8)); });
  return keep.filter((o) => o.t !== 'mote').sort((a, b) => a.s - b.s).map((o, i) => { o.id = i; o.on = true; return o; });
}
