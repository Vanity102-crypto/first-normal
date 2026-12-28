// The flight. Suspended, the droplet floats. Drop suspension and it falls; a fall down a slope becomes speed.
import { height, slope, crest, ground, rise, sea, water } from './terrain.js';
import { LN, carry } from './lines.js'; // wind along the ground, and currents
import { meet } from './wild.js'; // the ones that do not walk in herds
import { meet as being, onDeck } from './being.js'; // the beings from Callum's drawings, and the one you can ride down
import { meet as foe } from './foes.js'; // the ones that are out to get you
export const FLOAT_G = 19, FALL_G = 64, R0 = 1.5, DT = 1 / 120;
// water you can not go through, and water that moves (tide.js fills these in). f: the top of the water where you are, if it is a floor to you now. after: once a step. h, no, hz: for the autopilot
export const lid = { f: null, after: null, h: null, no: null, must: null, hz: 0 };
// the landmarks, in the shape you see them in (solids.js fills this in, where there are shapes)
export const solid = { touch: null };
export function newState(s = 0) { return { x: 0, y: height(0, s) + 14, s, vx: 0, vy: 0, vs: 52, air: 0, grounded: false, fall: false, flow: 0, best: 0, boost: 0, inv: 0, water: 0.35, jet: 0, jetK: 0, bounce: 0, score: 0, clean: 0, perfect: 0, top: 0, hi: 0, maxAir: 0, vio: 0, sup: 0, ride: null, rideV: 0, rideY: 0, roof: 0, touch: -9, worms: [], k: amps([]), chill: false, dead: false, t: 0, lastS: s, was: false, held: 0, roll: 0, rollD: 0, rollCd: 0, lift: 0 }; }
// what you can bring along, two at a time
export const AMPS = [
  ['speed', 'Speed', '25% faster, all the time'], ['high', 'Height', '25% higher off everything'], ['spring', 'Spring', 'Creatures throw you much harder'], ['well', 'Well', 'The orb fills twice as fast'],
  ['violet', 'Violet', 'Turns purple in half the time'], ['glide', 'Glide', 'You float down a lot slower'], ['skim', 'Skim', 'Flying low pushes you along'], ['tough', 'Tough', 'Crashing costs you nothing'],
];
export function amps(l) { const h = (n) => l.includes(n); return { v: h('speed') ? 1.16 : 1, h: h('high') ? 1.25 : 1, b: h('spring') ? 2.4 : 1, w: h('well') ? 2 : 1, u: h('violet') ? 2 : 1, g: h('glide') ? 0.62 : 1, s: h('skim') ? 1 : 0, t: h('tough') ? 1 : 0 }; }
const top = (a, v) => Math.max(a, v), one = (v) => Math.min(1, v);
// The animals. Where one stands is only a matter of what time it is, so a course plays the same for everybody.
// r: how wide, ry: half as tall, y: middle of the body above the ground, L: how much longer than wide, go: how far it wanders, sp: how fast
const PAD = 2.8; // the drop is 1.4 across. The rest is for near enough
export const BEASTS = {
  strider: { r: 6.4, ry: 4.6, y: 18.5, L: 1.35, go: 46, sp: 0.10, gait: 0.42, hh: 18.8, am: 0.32 },
  grazer: { r: 3.6, ry: 3.3, y: 5.4, L: 1.7, go: 24, sp: 0.09, gait: 1.0, hh: 5.0, am: 0.36 },
  puff: { lie: 2.4, r: 3.2, ry: 3.0, y: 2.9, L: 1, go: 26, sp: 0.16, gait: 0, hop: 5 },
  ram: { r: 3.0, ry: 2.9, y: 4.6, L: 1.5, go: 22, sp: 0.12, gait: 1.2, hh: 4.4, am: 0.42 },
  crawler: { lie: 4.5, r: 5.4, ry: 3.2, y: 2.6, L: 1.25, go: 24, sp: 0.08, gait: 1.6, hh: 1.6, am: 0.24 },
  turtle: { lie: 5, r: 6.2, ry: 2.9, y: 0.9, L: 1.2, go: 40, sp: 0.07, gait: 0.5 },
  serpent: { r: 4.2, ry: 4.4, y: 0.6, L: 1, go: 70, sp: 0.09, gait: 0, long: 5, seg: 'serpent', head: 'serpentHead', tail: 'serpent', amp: 3.2 },
  pip: { r: 1.7, ry: 2.3, y: 2.5, L: 1, go: 9, sp: 0.06, gait: 1.4, wave: 1 },
  moa: { r: 2.7, ry: 2.6, y: 8.4, L: 1.4, go: 58, sp: 0.11, gait: 0.9, hh: 7.6, am: 0.6 },
  jelly: { r: 4.0, ry: 3.2, y: 0, L: 1, go: 20, sp: 0.06, gait: 0, fly: [13, 58] },
  snail: { lie: 3.6, r: 4.2, ry: 4.4, y: 4.8, L: 1.3, go: 8, sp: 0.02, gait: 0.45 },
  // and the ones you are small next to
  // legs: [x, z, how thick, step], from this high up, swinging this much. neck: [y, z, how thick], turning about this z
  titan: { r: 7.6, ry: 6.2, y: 22.5, L: 1.55, go: 72, sp: 0.048, gait: 0.5, big: 1, hip: 21, sw: 0.2, hh: 21, am: 0.2, legs: [[6.2, -8, 2, 0], [-6.2, -8, 2, 3.14], [7, 0, 2, 3.4], [-7, 0, 2, 0.3], [6, 8.2, 2, 0.6], [-6, 8.2, 2, 3.7]], nz: -12, neck: [[20, -16.5, 2.4], [15.2, -24, 3]] },
  longneck: { r: 4.9, ry: 4.6, y: 17.4, L: 1.7, go: 50, sp: 0.042, gait: 0.5, big: 1, hip: 16.5, sw: 0.2, hh: 16.5, am: 0.2, legs: [[3.1, -5.2, 1.5, 0], [-3.1, -5.2, 1.5, 3.14], [3.3, 5, 1.5, 3.14], [-3.3, 5, 1.5, 0]], nz: -7, neck: [[22.5, -10, 2.4], [26, -12.3, 2.1], [29.5, -13.4, 2], [33, -14, 1.9], [36.5, -14.3, 1.9], [40, -14.7, 1.9], [44.2, -17.6, 2.6]] },
  skywhale: { r: 6.4, ry: 5, y: 0, L: 2.5, go: 90, sp: 0.025, gait: 0, fly: [105, 190], big: 1 },
};
// legs that keep pace with the ground. A foot that is down goes back exactly as fast as the body goes on, so nothing slides, and the slow ones take slow steps. Turns are eased, the big ones come round slowly
function stride(o, B, t, hd, G) {
  if (!B.hh) { o.hd = hd; o.gt = o.ph + t * B.gait * (2 + G * B.sp * 1.7) / Math.sqrt(o.z); return; }
  if (o.gT == null || t < o.gT - 2) { o.gT = t; o.hd = hd; o.gt = o.ph * 2.3; return; } const dt = Math.min(Math.max(t - o.gT, 0), 0.5); if (t > o.gT) o.gT = t; // the sim and the picture both ask, never count the same moment twice
  const d = Math.atan2(Math.sin(hd - o.hd), Math.cos(hd - o.hd)); const tm = (B.big ? 0.6 : 2.6) * dt; o.hd += Math.max(-tm, Math.min(tm, d * (1 - Math.exp(-dt * (B.big ? 0.8 : 2.8)))));
  o.gt += dt * Math.PI * Math.max(o.v * Math.max(0.2, Math.cos(d)), G * B.sp * 0.6) / (2 * o.z * B.hh * B.am); }
export function beastAt(o, t) { // fills in where it is now
  if (o.ts) t *= o.ts; /* a pace of its own, from the maker */ const B = BEASTS[o.k], G = o.go ?? B.go, w = o.wp ?? o.ph, a = w + t * B.sp * 2.2, b = w * 1.7 + t * B.sp * 1.5; o.bx = o.x + Math.sin(a) * G; o.bs = o.s + Math.sin(b) * G * 0.55;
  if (o.j) { o.bx += Math.sin(o.ph * 3 + t * 0.37) * o.j; o.bs += Math.cos(o.ph * 2 + t * 0.29) * o.j; } // a herd walks together, each one a little on its own inside it
  const vx = Math.cos(a) * G * B.sp * 2.2, vs = Math.cos(b) * G * 0.55 * B.sp * 1.5; o.v = Math.hypot(vx, vs); stride(o, B, t, Math.atan2(vx, vs), G);
  if (B.fly) { if (o.g0 == null || water(o.s)) { o.g0 = height(o.x, o.s); if (!B.big && !water(o.s)) for (let k = 0; k < 6; k++) o.g0 = Math.max(o.g0, height(o.x + Math.cos(k * 1.047) * G, o.s + Math.sin(k * 1.047) * G * 0.55)); if (B.big || B.long) for (let d = -240; d <= 240; d += 60) o.g0 = Math.max(o.g0, height(o.x, o.s + d), height(o.x + d * 0.5, o.s)); if (B.big && !water(o.s)) for (let k = 0; k < 16; k++) for (const e of [40, 130, 230]) o.g0 = Math.max(o.g0, height(o.x + Math.cos(k * 0.3927) * (G + e), o.s + Math.sin(k * 0.3927) * (G * 0.55 + e)) - 20 * B.big); } /* over the highest ground anywhere on its round, so it never swims into a mountain */ const u = o.ph * 7.77; o.by = o.g0 + B.fly[0] + (u - Math.floor(u)) * (B.fly[1] - B.fly[0]) + Math.sin(t * 0.6 + o.ph) * (B.big ? 9 : 2.5); }
  else if (B.legs) { const c = Math.cos(o.hd), q = Math.sin(o.hd); let h = 0; for (const l of B.legs) { const al = -l[1] * o.z, ac = l[0] * o.z; h += ground(o.bx + al * q + ac * c, o.bs + al * c - ac * q); } o.by = h / B.legs.length; } // the big ones stand on their feet, not on the middle of them, and each leg reaches its own ground (beastVS)
  else o.by = ground(o.bx, o.bs);
  if (B.hop) { const h = t * 1.15 + o.ph * 3; o.up = Math.abs(Math.sin(h)); o.by += o.up * B.hop * o.z; } return B; }
// it threw you: up if you came down on it, aside if you flew into its flank
export function toss(p, up, side, soft = 1) {
  const F = p.k.v; p.vs += 11 * p.k.b * F; p.boost = Math.max(p.boost, 0.28 * p.k.b); if (p.water >= 1) p.vio = one(p.vio + 0.12 * p.k.u);
  p.air = Math.max(p.air, 0.36); p.grounded = false; p.bounce = 1; p.water = one(p.water + 0.3); p.flow++; p.best = top(p.best, p.flow);
  if (up) { p.vy = Math.max(26, Math.min(66, -p.vy * 0.85 + 22)) * soft * (p.k.b > 1 ? 1.22 : 1); } else { p.vx = side * Math.max(26, Math.abs(p.vx) * 0.7); p.vy = Math.max(p.vy, 17); }
}
// something solid. You are pushed out along its skin, a step at a time, and whatever way you were going bends round it
export function slide(p, nx, ny, ns, pen, sd, keep = 1, kick = 6) {
  const v = Math.hypot(p.vx, p.vy, p.vs), out = Math.min(pen, 0.25 + v * DT * 1.5); p.x += nx * out; p.y += ny * out; p.s += ns * out;
  const vn = p.vx * nx + p.vy * ny + p.vs * ns; if (vn >= 0) return 0; let x = p.vx - vn * nx, y = p.vy - vn * ny, s = p.vs - vn * ns, l = Math.hypot(x, y, s);
  if (l < v * 0.55) { const k = v * 0.7 - l; x += sd * k; y += k * (ny < -0.3 ? -0.3 : 0.4); const q = x * nx + y * ny + s * ns; x -= q * nx; y -= q * ny; s -= q * ns; l = Math.hypot(x, y, s) || 1; } // dead on: go round it, on the side you are nearest
  const m = v * keep / l; p.vx = Math.max(-75, Math.min(75, x * m)) + nx * kick; p.vy = y * m + ny * kick; p.vs = Math.max(14, s * m); return -vn; }
// the orb. It fills on its own, and once it is full it starts to turn
function fill(p, dt, lo) { p.water = one(p.water + dt * p.k.w * (1 / 15 + lo)); if (p.water >= 1) { const was = p.vio; p.vio = one(p.vio + dt * p.k.u / 10); if (was < 1 && p.vio >= 1) return true; } else p.vio = Math.max(0, p.vio - dt * 0.5); return false; }
// all the water goes at once, along the way you are already going. If it had gone purple all the way, hold on
function jet(p, ev) { const k = p.water, sup = p.vio >= 1, F = p.k.v, v1 = Math.hypot(p.vs, p.vy) || 1, d = (sup ? 92 : 7 + 33 * k + 22 * p.vio) * F; p.vs += d * Math.max(0.55, p.vs / v1); p.vy += d * Math.max(-0.3, Math.min(0.5, p.vy / v1)) + (p.fall ? 0 : (sup ? 24 : 3 + 9 * k) * Math.sqrt(p.k.h)); if (p.grounded && !p.fall) { p.y += 0.6; p.grounded = false; } if (sup) { p.sup = 3; p.boost = Math.max(p.boost, 2.2); } p.water = 0; p.vio = 0; p.jet = (sup ? 1.8 : 0.35 + 0.65 * k); p.jetK = k; ev('jet', { k, sup }); }
// the long ones: an arch over the path, and something enormous sliding along it
export const wormHead = (o, t) => Math.max(-0.5, -0.12 + (t - o.t0) * o.rate); // it waits under the ground until then
export function wormAt(o, a) { return [o.x - Math.cos(a) * o.R * o.dx, o.y + Math.sin(a) * o.H, o.cs - Math.cos(a) * o.R * o.ds]; }
function worms(p, ev) { for (const o of p.worms) { const h = wormHead(o, p.t); if (!o.felt && p.t > o.t0 - 1.2) { o.felt = 1; ev('worm', o); } // the ground shakes first
     if (h - o.len > 3.5) { o.done = 1; continue; } if (!o.up && h > 0.02) { o.up = 1; ev('wormup', o); } if (!o.down && h > 3.12) { o.down = 1; ev('wormdown', o); } if (Math.abs(p.s - o.cs) > o.R + 60 ) continue;
    for (let a = Math.max(0, h - o.len); a < Math.min(3.14, h); a += 0.035) { const [x, y, s] = wormAt(o, a), X = p.x - x, Y = p.y - y, S = p.s - s, r = o.r * Math.pow(Math.max(0, 1 - (h - a) / o.len), 0.42) + 3; if (X * X + Y * Y + S * S < r * r) { // the way out is straight away from the middle of it
      let tx = Math.sin(a) * o.R * o.dx, ty = Math.cos(a) * o.H, ts = Math.sin(a) * o.R * o.ds; const tl = Math.hypot(tx, ty, ts) || 1, q = (X * tx + Y * ty + S * ts) / tl; let nx = X - tx / tl * q, ny = Y - ty / tl * q, ns = S - ts / tl * q; const d = Math.hypot(nx, ny, ns) || 1; nx /= d; ny /= d; ns /= d; if (d >= r) continue;
      const fresh = o.hit == null || p.t - o.hit > 0.7; if (ny > 0.4 && fresh && !p.ride) toss(p, true, 0, 1.1); else slide(p, nx, ny, ns, r - d, X >= 0 ? 1 : -1, fresh ? 0.94 : 1); if (fresh) ev('bounce', { k: 'worm', big: 1, ph: 0, bx: p.x, bs: p.s, sea: o.sea, side: ny <= 0.4 }); o.hit = p.t; break; } } }
  if (p.worms.some((o) => o.done)) p.worms = p.worms.filter((o) => !o.done); }
// a tunnel of wind. It bends the way it was blown, and it lets go of you pointing up
export const windAt = (o, u) => { const e = u * u * (3 - 2 * u); return [o.x + (o.x1 - o.x) * e, o.y + (o.y1 - o.y) * Math.pow(u, 1.6)]; };
function ridden(p, o, dt, ev, steer) {
  if (p.calm) return; const u = (p.s - o.s) / o.D; if (u < 0 || u > 1) return; const [cx, cy] = windAt(o, u), X = p.x - cx, Y = p.y - cy; if (X * X + Y * Y > (o.r + 3) ** 2) return;
  const a = (o.x1 - o.x) * 6 * u * (1 - u) / o.D, b = (o.y1 - o.y) * 1.6 * Math.pow(Math.max(u, 0.001), 0.6) / o.D, k = Math.abs(steer) > 0.3 ? 0.35 : 1; p.vs += (238 * p.k.v - p.vs) * dt * 2.4; p.vx += (a * p.vs - X * 3 - p.vx) * dt * 5 * k; p.vy += (b * p.vs - Y * 3 - p.vy) * dt * (p.fall ? 1.5 : 8); p.water = one(p.water + dt * 0.3); p.grounded = false; p.air = Math.max(p.air, 0.4); p.wind = 0.15; if (!o.used) { o.used = true; ev('tunnel', o); }
}
// input: {fall:boolean, steer:-1..1, boost:boolean}; ev(name, data) reports what happened
export function step(p, input, items, cursor, ev, opt) {
  const dt = DT, K = p.k, F = K.v; p.t += dt; sea.t = p.t; p.fall = !!input.fall; if (p.sup > 0) p.sup = Math.max(0, p.sup - dt);
  if (p.ride) { // sat on a glider. You steer it the way you steer yourself. It keeps the speed and the height you landed with, and boost lets go
    if (input.boost) { p.vs = p.rideV; p.vy = 15; p.ride = null; p.fall = false; p.air = 0.4; p.grounded = false; input.boost = false; }
    else { p.fall = p.was = false; p.grounded = false; p.air = 0; p.held = 0; if (p.rollCd > 0) p.rollCd -= dt; if (input.dash && p.rollCd <= 0) { p.rollCd = 0.85; p.vx += 44 * input.dash; } input.dash = 0;
      const over = Math.abs(p.x) > 430 ? p.x - 430 * Math.sign(p.x) : 0, act = Math.abs(input.steer) > 0.05 || over; p.vx += (input.steer * (22 + p.rideV * 0.5) - over * 1.2 - p.vx) * (1 - Math.exp(-dt * (act ? 6.6 : 2.8)));
      p.vs = p.rideV; p.vy = 0; p.x += p.vx * dt; p.s += p.vs * dt; let g = height(p.x, p.s) + 14; for (let d = 1; d < 6; d++) g = Math.max(g, height(p.x + p.vx / p.vs * d * 55, p.s + d * 55) + 16); if (g > p.rideY) p.rideY += (g - p.rideY) * (1 - Math.exp(-dt * 1.7)); p.rideY = Math.max(p.rideY, height(p.x, p.s) + 5); p.y = p.rideY; // only a mountain in the way can lift it
      if (fill(p, dt, 0.03)) ev('violet', null); p.inv = Math.max(0, p.inv - dt); p.lastS = p.s; p.lift = 0; if (p.worms.length) worms(p, ev); things(p, items, cursor, ev); if (p.ride) { p.vs = p.rideV; p.vy = 0; p.rideY = p.y; p.boost = 0; } return; } }
  const v0 = Math.hypot(p.vs, p.vy), aim = p.fall && !p.grounded ? Math.max(-1, Math.min(1, input.aim || 0)) : 0, g = p.fall ? FALL_G * (aim < 0 ? 1 - 0.9 * aim : 1 - 0.55 * aim) : (FLOAT_G - Math.max(0, Math.min(7, (v0 / F - 60) * 0.11))) / K.h * (p.vy < 0 && !p.grounded ? K.g : 1); // speed is lift
  p.gNow = g; // what pulled you this step, so space can lighten exactly that
  if (p.fall) { if (!p.was && !p.grounded) p.vy -= 8 * (aim < 0 ? 1 - aim : 1 - 0.75 * aim); p.held += dt; } // the drop bites at once
  else { if (p.was && p.grounded && p.held > 0.12) { const up = slope(p.x, p.s)[1]; if (up > 0.06) { p.vy = p.vs * up + rise(p.x, p.s) + 5 + p.vs * 0.07; p.y += 0.5; p.grounded = false; ev('pop', null); } } p.held = 0; }
  p.was = p.fall;
  if (p.rollCd > 0) p.rollCd -= dt; if (p.roll > 0) p.roll = Math.max(0, p.roll - dt / 0.5);
  if (input.dash && p.rollCd <= 0) { p.rollD = input.dash; p.roll = 1; p.rollCd = 0.85; p.vx += 44 * input.dash; p.inv = Math.max(p.inv, p.sky ? 0.45 : 0.3); ev('roll', null); } input.dash = 0;
  const lim = 430, over = Math.abs(p.x) > lim ? (Math.abs(p.x) - lim) * Math.sign(p.x) : 0;
  const want = input.steer * (22 + p.vs * 0.5) - over * 1.2, act = Math.abs(input.steer) > 0.05 || over;
  // quick to answer, slow to let go: on sand it keeps sliding the way it was thrown
  p.vx += (want - p.vx) * (1 - Math.exp(-dt * (p.roll > 0 ? 1.6 : act ? (p.grounded ? 5.4 : 6.6) : (p.grounded ? 1.7 : 2.8))));
  p.vy -= g * dt;
  // where you aim is how hard you fall: up is a slow sink, the middle is a proper drop, down is a dive
  if (p.fall && !p.grounded) { const sink = aim > 0 ? 95 - 86 * Math.pow(aim, 0.55) : 95 - 55 * aim; if (p.vy < -sink) p.vy += (-sink - p.vy) * (1 - Math.exp(-dt * (aim > 0 ? 1 + 5 * aim : 1))); }
  if (input.boost && p.water > 0.08) jet(p, ev); input.boost = false; if (p.jet > 0) p.jet = Math.max(0, p.jet - dt); if (p.bounce > 0) p.bounce = Math.max(0, p.bounce - dt * 2.5);
  const v = Math.hypot(p.vs, p.vy);
  const Z = p.sky ? 1.5 : 1; if (p.wind > 0) p.wind -= dt; // up here everything is quicker
  let a = -0.00068 * v * v / (F * F * Z * Z); if (p.vs < 56 * F * Z) a += (56 * F * Z - p.vs) * 0.9; if (p.grounded && p.vs < 36) a += (36 - p.vs) * 2.4; // a hill slows you down, it never stops you
  const cap = (135 + 80 * Math.min(1, p.sup)) * F * Z; if (v > cap) a -= (v - cap) * 0.32;
  if (p.boost > 0) { p.boost -= dt; a += (p.sup > 0 ? 62 : 46) * F; }
  p.vs += a * dt; if (p.vs < 12) p.vs = 12;
  p.x += p.vx * dt; p.y += p.vy * dt; p.s += p.vs * dt;
  const Lw = onDeck(p) || (lid.f ? lid.f(p, items) : null), gh = (Lw ? Lw[2] : height(p.x, p.s)) + R0; // on water you can not go through, its top is the ground
  if (p.y <= gh) {
    const [mx, ms] = Lw || slope(p.x, p.s), up = Lw ? Lw[3] : rise(p.x, p.s), n = 1 / Math.hypot(ms, 1), vn = (p.vy - up - p.vs * ms) * n;
    const sp = Math.hypot(p.vs, p.vy);
    if (vn < 0) p.vs += vn * ms * n * (p.grounded ? 1 : 0.6); // the suspension core takes some of the blow
    p.vy = p.vs * ms + up; p.y = gh; p.vx -= mx * g * 0.42 * dt;
    if (!p.grounded) {
      const hit = -vn / sp;
      if (p.air > 0.35) {
        if (ms < -0.06 && hit < 0.34) {
          const perfect = hit < 0.15; p.flow++; p.best = Math.max(p.best, p.flow); p.clean++; if (perfect) p.perfect++;
          p.boost = Math.max(p.boost, perfect ? 0.55 : 0.3); p.water = one(p.water + (perfect ? 0.2 : 0.12));
          ev('clean', { perfect, hit, air: p.air });
        } else if (hit > 0.6) { p.flow = 0; ev('thud', { hit }); } else ev('land', { hit });
      }
      if (p.air > p.maxAir) p.maxAir = p.air;
    }
    p.grounded = true; p.air = 0;
  } else { if (p.y > gh + 0.35) { p.grounded = false; p.air += dt; } }
  if (v > p.top) p.top = v; if (p.y - gh > p.hi) p.hi = p.y - gh;
  // skimming fills it a lot quicker
  { const lo = p.grounded ? (opt.wet ? 0.6 : 0.15) : Math.max(0, 1 - (p.y - gh) / 9); if (K.s && lo > 0.1) p.vs += lo * 15 * dt; if (fill(p, dt, p.vs > 50 ? lo * 0.11 : 0)) ev('violet', null); }
  p.inv = Math.max(0, p.inv - dt);
  p.lastS = p.s; if (p.worms.length) worms(p, ev);
  if (LN.S.length) carry(p, dt, input.steer, gh - R0, ev);
  p.lift = 0; things(p, items, cursor, ev, input.steer);
  if (lid.after) lid.after(p, items, ev);
}
// things on the way
// have you run into this animal, and which way is out if you have
// how much higher or lower the ground is under one part of a long animal than under its middle
export const bend = (o, B, x, s) => B.fly ? 0 : height(x, s) + crest(x, s) * 0.9 - o.by;
function touch(p, o, B, ev, ride) {
  if (B.long && Math.abs(p.s - o.bs) > 40 * o.z) return;
  const n = B.long || 1, fresh = o.hit == null || p.t - o.hit > 0.6;
  for (let j = 0; j < n; j++) { const back = (j - (n - 1) / 2) * 8.5 * o.z, cx = o.bx - Math.sin(o.hd) * back, cs = o.bs - Math.cos(o.hd) * back, cy = o.by + B.y * o.z + (n > 1 ? bend(o, B, cx, cs) + Math.sin(j * 1.25 - p.t * 1.6 + o.ph) * B.amp * o.z : 0), X = p.x - cx, S = p.s - cs, Y = p.y - cy, c = Math.cos(o.hd), q = Math.sin(o.hd), al = (X * q + S * c) / (B.r * o.z * B.L + PAD), ac = (X * c - S * q) / (B.r * o.z + PAD), ay = Y / (B.ry * o.z + PAD);
    const f = Math.sqrt(al * al + ac * ac + ay * ay); if (f < 1) { // which way is out from here
      const gl = al / (B.r * o.z * B.L + PAD), gc = ac / (B.r * o.z + PAD), gy = ay / (B.ry * o.z + PAD), G = Math.hypot(gl, gc, gy) || 1e-6, nx = (gl * q + gc * c) / G, ny = gy / G, ns = (gl * c - gc * q) / G, pen = f > 0.01 ? (1 - f) * f / G : 1, sd = X >= 0 ? 1 : -1;
      if (!B.big) { if (fresh) { toss(p, ay > 0.12 || p.vy < -14, sd, 1); o.hit = p.t; ev('bounce', o); } break; }
      if (ny > 0.42 && fresh && !ride) { const vx = p.vx; toss(p, true, sd, 1.15); p.vx = vx + nx * 18; } else slide(p, nx, ny, ns, pen, sd, fresh ? 0.94 : 1); if (fresh) ev('bounce', { ...o, side: ny <= 0.42 }); o.hit = p.t; break; } }
}
function things(p, items, cursor, ev, steer = 0) {
  const dt = DT, K = p.k, ride = !!p.ride;
  while (cursor.i < items.length && items[cursor.i].s < p.s - (p.far || (p.sky ? 540 : 170))) cursor.i++;
  for (let i = cursor.i; i < items.length; i++) {
    const o = items[i]; if (o.s > p.s + 520) break; if (solid.touch && !ride && !o.big && (o.t === 'ruin' || o.t === 'spire' || o.t === 'echo') && Math.abs(o.s - p.s) < 200 && Math.abs(o.x - p.x) < 200) { const h = solid.touch(p, o); if (h) bump(p, o, h, ev); } if (!o.on) continue; if (o.hy != null) o.y = height(o.x, o.s) + o.hy;
    const dx = o.x - p.x, ds = o.s - p.s;
    if (o.wild) { meet(p, o, ev, dt, ride); continue; }
    if (o.t === 'being') { being(p, o); continue; }
    if (o.foe) { foe(p, o, ev, dt, ride); continue; }
    if (o.t === 'worm') { if (ds <= 0) wake(p, o, ev); continue; }
    if (o.t === 'beam') {
      if (o.fire == null) { if (ds < 430 && ds > 0) { o.fire = 0; ev('aim', o); } }
      else { const was = o.fire; o.fire += dt; if (was < 2.1 && o.fire >= 2.1) ev('beam', o); if (o.fire > 2.1 && o.fire < 3.5 && dx * dx + ds * ds < o.r * o.r) hurt(p, ev, o, dx); if (o.fire > 4) o.on = false; }
      continue;
    }
    if (o.t === 'tunnel') { if (!ride) ridden(p, o, dt, ev, steer); continue; }
    if (o.t === 'lift') { if (ride) continue; const d2 = dx * dx + ds * ds; if (d2 < o.r * o.r && !p.fall && p.y < o.y + (o.top || 135) * K.h) { p.lift = 1; p.vy += ((o.v || 52) * Math.sqrt(K.h) - p.vy) * dt * (o.v ? 5 : 3.2); p.water = one(p.water + dt * 0.2); if (!o.used) { o.used = true; ev('lift', o); } } continue; }
    if (o.t === 'echo') { if (dx * dx + ds * ds < o.r * o.r) { o.on = false; p.water = 1; ev('echo', o); } continue; }
    if (o.t === 'beast') { const Z = BEASTS[o.k], far = 40 + Z.go + Z.r * o.z * Z.L; if (ds > far || ds < -far || Math.abs(dx) > far) continue; const B = beastAt(o, p.t); const fresh = o.hit == null || p.t - o.hit > 0.6; if (ride && !B.big) continue;
      if (B.legs && limbs(p, o, B, ev, fresh)) continue;
      touch(p, o, B, ev, ride); continue; }
    if (ds > 40 || ds < -40) { continue; }
    const dy = o.y - p.y;
    if (o.t === 'gate') {
      if (o.ps != null && o.ps > 0 && ds <= 0) { const hit = dx * dx + dy * dy < o.r * o.r; if (hit) { o.on = false; p.boost = 1.0; p.water = one(p.water + 0.3); if (o.up) { p.boost = 1.4; p.vs += 30; p.vy = Math.max(p.vy, 40); } ev('gate', o); } }
      o.ps = ds;
    } else if (o.t === 'cipher') { if (dx * dx + dy * dy + ds * ds < 13 * 13) { o.on = false; p.water = 1; ev('cipher', o); } }
    else if (o.t === 'node') { if (dx * dx + ds * ds < o.r * o.r && dy > -30) { o.on = false; p.water = one(p.water + 0.25); ev('node', o); } }
    else if (ride && (o.t === 'spire' || o.t === 'stone')) continue;
    else if (solid.touch && (o.t === 'spire' || o.t === 'ruin')) continue;
    else if (o.t === 'spire') { const up = (p.y - o.y) / o.h; if (up < 0.95) { const rr = o.r * (1 - up * 0.75) + 1.2; if (dx * dx + ds * ds < rr * rr) hurt(p, ev, o, dx); } }
    else if (o.t === 'ruin') { if (ride) continue; if (o.solid && !(p.y > o.y + o.h * 0.9)) { const rr = o.r * 0.62 * (1 - Math.max(0, p.y - o.y) / o.h * 0.6) + 1; if (dx * dx + ds * ds < rr * rr) hurt(p, ev, o, dx); } }
    else if (o.t === 'stone') { const rr = o.r * 0.92 + 1.1; const d = Math.hypot(dx, dy, ds) || 1; if (d < rr) { hurt(p, ev, o, dx); slide(p, -dx / d, -dy / d, -ds / d, rr - d, dx <= 0 ? 1 : -1, 1, 2); } }
    else if (o.t === 'portal') { if (ds <= 0) { o.on = false; p.boost = 1.6; p.water = 1; ev('portal', o); } }
  }
}
// a landmark. Towers and trees hurt, as they always have. Everything else turns you aside, and costs a little speed the moment you hit it
function bump(p, o, h, ev) { const fresh = o.hit == null || p.t - o.hit > 0.7; if (fresh) o.side = Math.abs(h[0]) > 0.25 ? Math.sign(h[0]) : p.x >= o.x ? 1 : -1; const sd = o.side; /* one way round, kept until you are clear of it */ if (o.t === 'spire' || o.solid) hurt(p, ev, o, o.x - p.x); const vn = slide(p, h[0], h[1], h[2], h[3], sd, fresh ? 0.92 : 1, 3); if (fresh && vn > 12 && !(o.t === 'spire' || o.solid)) { p.flow = 0; ev('nudge', o); } o.hit = p.t; }
// legs, necks and heads of the ones you are small next to. They are where you see them
function limbs(p, o, B, ev, fresh) {
  const z = o.z, c = Math.cos(o.hd), q = Math.sin(o.hd), X = p.x - o.bx, S = p.s - o.bs, al = X * q + S * c, ac = X * c - S * q, y = (p.y - o.by) / z; let hit = null;
  if (y < B.hip) for (const [lx, lz, r, ph] of B.legs) { const a = Math.sin(o.gt + ph) * B.sw, f = -lz + Math.sin(a) * (B.hip - Math.max(0, y)), da = al - f * z, dc = ac - lx * z, R = r * z + 1.6, d = Math.hypot(da, dc); if (d < R) { hit = [da / d, dc / d, 0, R - d, dc]; break; } }
  if (!hit && B.neck) { const lk = o.lk || 0; for (const [ny, nz, r] of B.neck) { const e = B.nz - nz, f = -B.nz + Math.cos(lk) * e, da = al - f * z, dc = ac - Math.sin(lk) * e * z, dy = (y - ny) * z, R = r * z + 2, d = Math.hypot(da, dc, dy); if (d < R) { hit = [da / d, dc / d, dy / d, R - d, dc]; break; } } }
  if (!hit) return false; const [a, b, n, pen, dc] = hit, nx = a * q + b * c, ns = a * c - b * q; if (n > 0.5 && fresh && !p.ride) toss(p, true, 0, 1); else slide(p, nx, n, ns, pen, dc * c >= 0 ? 1 : -1, fresh ? 0.94 : 1);
  if (fresh) ev('bounce', { ...o, side: n <= 0.5 }); o.hit = p.t; return true; }
export function hurt(p, ev, o, dx) {
  if (p.inv > 0) return; if (p.k.t || p.chill) { p.inv = 0.8; p.vx = dx > 0 ? -30 : 30; if (!p.k.t) p.vs *= 0.85; ev('nudge', o); return; } p.vio = 0; p.inv = 1.6; p.water *= 0.4; p.flow = 0; p.vs *= 0.6; p.vx = dx > 0 ? -34 : 34; p.boost = 0; ev('hurt', o);
}

function wake(p, o, ev) { o.on = false; const e = 0.98; o.felt = 0; o.t0 = p.t + (o.wait ? Math.max(o.wait, Math.min(12, (o.cs - p.s) / Math.max(p.vs, 45) - 9.5)) : 0); /* timed by how fast you fly, so its back is high just before you reach it */ o.y = Math.min(height(o.x - o.R * o.dx * e, o.cs - o.R * o.ds * e), height(o.x + o.R * o.dx * e, o.cs + o.R * o.ds * e)) - 12; p.worms = p.worms.concat(o); }

// Looks a couple of seconds ahead and decides whether to fall now. Flies the title screen and the balance tests.
export function pilot(p) {
  const now = sea.t; try { return look(p, now); } finally { sea.t = now; }
}
function look(p, now) {
  if (lid.must && lid.must(p)) return true; if (lid.no && lid.no(p)) return false; const wet = water(p.s) > 0, lw = !!lid.h;
  let best = -1e9, act = false; const h = 1 / 20;
  for (let mode = 0; mode < 2; mode++) for (let sw = mode ? 0.07 : 0; sw < 1.9; sw += 0.3) {
    let y = p.y, s = p.s, vy = p.vy, vs = p.vs, air = p.grounded ? 0 : p.air + 0.01, val = 0;
    for (let t = 0; t < 2.8; t += h) {
      const f = mode ? t < sw : t >= sw; if (wet) sea.t = now + t; vy -= (f ? FALL_G : FLOAT_G) * h; vs -= 0.00068 * (vs * vs + vy * vy) * h; if (vs < 56) vs += (56 - vs) * 0.9 * h; y += vy * h; s += vs * h;
      let g = height(p.x, s) + R0, m = null, r = null; if (lw) { const w = lid.h(p, p.x, s, t) + R0; if (w > g) { g = w; m = (lid.h(p, p.x, s + 0.5, t) - lid.h(p, p.x, s - 0.5, t)); r = (lid.h(p, p.x, s, t + 0.02) + R0 - g) / 0.02; if (air > 0.3 && y <= g && (lid.h(p, p.x, s, t), lid.hz)) val -= 60; } } // water it can not go through is ground too, and the face of a wave coming is no place to come down
      if (y <= g) { m ??= slope(p.x, s)[1]; const n = 1 / Math.hypot(m, 1); r ??= wet ? rise(p.x, s) : 0; const vn = (vy - r - vs * m) * n; if (air > 0.35) { const q = -vn / Math.hypot(vs, vy); val += m < -0.06 && q < 0.34 ? 14 + (q < 0.15 ? 8 : 0) : q > 0.55 ? -10 : 0; } if (vn < 0) vs += vn * m * n * (air ? 0.6 : 1); vy = vs * m + r; y = g; air = 0; } else if (y > g + 0.35) air += h;
    }
    val += Math.sqrt(vs * vs + vy * vy + 2 * 30 * (y - height(p.x, s))) + (s - p.s) * 0.12;
    if (val > best) { best = val; act = !!mode; }
  }
  return act;
}
