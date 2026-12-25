// The flight. Suspended, the droplet floats. Drop suspension and it falls; a fall down a slope becomes speed.
import { height, slope, crest } from './terrain.js';
export const FLOAT_G = 19, FALL_G = 64, R0 = 1.5, DT = 1 / 120;
export function newState(s = 0) { return { x: 0, y: height(0, s) + 14, s, vx: 0, vy: 0, vs: 52, air: 0, grounded: false, fall: false, flow: 0, best: 0, boost: 0, inv: 0, water: 0.35, jet: 0, jetK: 0, bounce: 0, score: 0, clean: 0, perfect: 0, top: 0, maxAir: 0, dead: false, t: 0, lastS: s, was: false, held: 0, roll: 0, rollD: 0, rollCd: 0, lift: 0 }; }
const top = (a, v) => Math.max(a, v), one = (v) => Math.min(1, v);
// The animals. Where one stands is only a matter of what time it is, so a course plays the same for everybody.
// r: how wide, ry: half as tall, y: middle of the body above the ground, L: how much longer than wide, go: how far it wanders, sp: how fast
const PAD = 2.8; // the drop is 1.4 across. The rest is for near enough
export const BEASTS = {
  strider: { r: 6.4, ry: 4.6, y: 18.5, L: 1.35, go: 46, sp: 0.10, gait: 0.42 },
  grazer: { r: 3.6, ry: 3.3, y: 5.4, L: 1.7, go: 24, sp: 0.09, gait: 1.0 },
  puff: { r: 3.2, ry: 3.0, y: 2.9, L: 1, go: 26, sp: 0.16, gait: 0, hop: 5 },
  ram: { r: 3.0, ry: 2.9, y: 4.6, L: 1.5, go: 22, sp: 0.12, gait: 1.2 },
  crawler: { r: 5.4, ry: 3.2, y: 2.6, L: 1.25, go: 24, sp: 0.08, gait: 1.6 },
  turtle: { r: 6.2, ry: 2.9, y: 0.9, L: 1.2, go: 40, sp: 0.07, gait: 0.5 },
  serpent: { r: 4.2, ry: 4.4, y: 0.6, L: 1, go: 70, sp: 0.09, gait: 0, long: 5 },
};
export function beastAt(o, t) { // fills in where it is now
  const B = BEASTS[o.k], a = o.ph + t * B.sp * 2.2, b = o.ph * 1.7 + t * B.sp * 1.5; o.bx = o.x + Math.sin(a) * B.go; o.bs = o.s + Math.sin(b) * B.go * 0.55;
  const vx = Math.cos(a) * B.go * B.sp * 2.2, vs = Math.cos(b) * B.go * 0.55 * B.sp * 1.5; o.hd = Math.atan2(vx, vs); o.v = Math.hypot(vx, vs); o.by = height(o.bx, o.bs) + crest(o.bx, o.bs) * 0.9;
  if (B.hop) { const h = t * 1.15 + o.ph * 3; o.up = Math.abs(Math.sin(h)); o.by += o.up * B.hop * o.z; } return B; }
// it threw you: up if you came down on it, aside if you flew into its flank
export function toss(p, up, side, soft = 1) {
  p.air = Math.max(p.air, 0.36); p.grounded = false; p.bounce = 1; p.water = one(p.water + 0.3); p.flow++; p.best = top(p.best, p.flow); p.score += 100 * Math.min(10, p.flow);
  if (up) { p.vy = Math.max(26, Math.min(66, -p.vy * 0.85 + 22)) * soft; p.vs += 7; } else { p.vx = side * Math.max(26, Math.abs(p.vx) * 0.7); p.vy = Math.max(p.vy, 17); p.vs *= 0.95; }
}
// input: {fall:boolean, steer:-1..1, boost:boolean}; ev(name, data) reports what happened
export function step(p, input, items, cursor, ev, opt) {
  const dt = DT; p.t += dt; p.fall = !!input.fall;
  const v0 = Math.hypot(p.vs, p.vy), g = p.fall ? FALL_G : FLOAT_G - Math.max(0, Math.min(7, (v0 - 60) * 0.11)); // speed is lift
  if (p.fall) { if (!p.was && !p.grounded) p.vy -= 8; p.held += dt; } // the drop bites at once
  else { if (p.was && p.grounded && p.held > 0.12) { const up = slope(p.x, p.s)[1]; if (up > 0.06) { p.vy = p.vs * up + 5 + p.vs * 0.07; p.y += 0.5; p.grounded = false; ev('pop', null); } } p.held = 0; }
  p.was = p.fall;
  if (p.rollCd > 0) p.rollCd -= dt; if (p.roll > 0) p.roll = Math.max(0, p.roll - dt / 0.5);
  if (input.dash && p.rollCd <= 0) { p.rollD = input.dash; p.roll = 1; p.rollCd = 0.85; p.vx += 44 * input.dash; p.inv = Math.max(p.inv, 0.3); ev('roll', null); } input.dash = 0;
  const lim = 430, over = Math.abs(p.x) > lim ? (Math.abs(p.x) - lim) * Math.sign(p.x) : 0;
  const want = input.steer * (22 + p.vs * 0.5) - over * 1.2, act = Math.abs(input.steer) > 0.05 || over;
  // quick to answer, slow to let go: on sand it keeps sliding the way it was thrown
  p.vx += (want - p.vx) * (1 - Math.exp(-dt * (p.roll > 0 ? 1.6 : act ? (p.grounded ? 5.4 : 6.6) : (p.grounded ? 1.7 : 2.8))));
  p.vy -= g * dt;
  // all the water goes at once, along the way you are already going
  if (input.boost && p.water > 0.08) { const k = p.water, v1 = Math.hypot(p.vs, p.vy) || 1, d = 7 + 33 * k; p.vs += d * p.vs / v1; p.vy += d * Math.max(-0.3, p.vy / v1) + (p.fall ? 0 : 3 + 9 * k); if (p.grounded && !p.fall) { p.y += 0.6; p.grounded = false; } p.water = 0; p.jet = 0.35 + 0.65 * k; p.jetK = k; ev('jet', { k }); } input.boost = false; if (p.jet > 0) p.jet = Math.max(0, p.jet - dt); if (p.bounce > 0) p.bounce = Math.max(0, p.bounce - dt * 2.5);
  const v = Math.hypot(p.vs, p.vy);
  let a = -0.00068 * v * v; if (p.vs < 56) a += (56 - p.vs) * 0.9; if (p.grounded && p.vs < 36) a += (36 - p.vs) * 2.4; // a hill slows you down, it never stops you
  if (v > 135) a -= (v - 135) * 0.32;
  if (p.boost > 0) { p.boost -= dt; a += 46; }
  p.vs += a * dt; if (p.vs < 12) p.vs = 12;
  p.x += p.vx * dt; p.y += p.vy * dt; p.s += p.vs * dt;
  const gh = height(p.x, p.s) + R0;
  if (p.y <= gh) {
    const [mx, ms] = slope(p.x, p.s), n = 1 / Math.hypot(ms, 1), vn = (p.vy - p.vs * ms) * n;
    const sp = Math.hypot(p.vs, p.vy);
    if (vn < 0) p.vs += vn * ms * n * (p.grounded ? 1 : 0.6); // the suspension core takes some of the blow
    p.vy = p.vs * ms; p.y = gh; p.vx -= mx * g * 0.42 * dt;
    if (!p.grounded) {
      const hit = -vn / sp;
      if (p.air > 0.35) {
        if (ms < -0.06 && hit < 0.34) {
          const perfect = hit < 0.15; p.flow++; p.best = Math.max(p.best, p.flow); p.clean++; if (perfect) p.perfect++;
          p.boost = Math.max(p.boost, perfect ? 0.55 : 0.3); p.water = one(p.water + (perfect ? 0.2 : 0.12)); p.score += (perfect ? 100 : 50) * Math.min(10, p.flow);
          ev('clean', { perfect, hit, air: p.air });
        } else if (hit > 0.6) { p.flow = 0; ev('thud', { hit }); } else ev('land', { hit });
      }
      if (p.air > p.maxAir) p.maxAir = p.air;
    }
    p.grounded = true; p.air = 0;
  } else { if (p.y > gh + 0.35) { p.grounded = false; p.air += dt; } }
  if (p.vs > p.top) p.top = p.vs;
  // the orb fills on its own, and a lot quicker if you skim
  { const lo = p.grounded ? (opt.wet ? 0.6 : 0.15) : Math.max(0, 1 - (p.y - gh) / 9); p.water = one(p.water + dt * (1 / 15 + (p.vs > 50 ? lo * 0.11 : 0))); }
  p.inv = Math.max(0, p.inv - dt);
  p.score += (p.s - p.lastS) * 0.2; p.lastS = p.s;
  p.lift = 0;
  // things on the way
  while (cursor.i < items.length && items[cursor.i].s < p.s - 60) cursor.i++;
  for (let i = cursor.i; i < items.length; i++) {
    const o = items[i]; if (o.s > p.s + 520) break; if (!o.on) continue;
    const dx = o.x - p.x, ds = o.s - p.s;
    if (o.t === 'beam') {
      if (o.fire == null) { if (ds < 430 && ds > 0) { o.fire = 0; ev('aim', o); } }
      else { const was = o.fire; o.fire += dt; if (was < 2.1 && o.fire >= 2.1) ev('beam', o); if (o.fire > 2.1 && o.fire < 3.5 && dx * dx + ds * ds < o.r * o.r) hurt(p, ev, o, dx); if (o.fire > 4) o.on = false; }
      continue;
    }
    if (o.t === 'lift') { const d2 = dx * dx + ds * ds; if (d2 < o.r * o.r && !p.fall && p.y < o.y + (o.top || 135)) { p.lift = 1; p.vy += ((o.v || 52) - p.vy) * dt * (o.v ? 5 : 3.2); p.water = one(p.water + dt * 0.2); if (!o.used) { o.used = true; ev('lift', o); } } continue; }
    if (o.t === 'echo') { if (dx * dx + ds * ds < o.r * o.r) { o.on = false; p.water = 1; p.score += 800; ev('echo', o); } continue; }
    if (o.t === 'beast') { if (ds > 75 || ds < -75 || Math.abs(dx) > 90) continue; const B = beastAt(o, p.t), n = B.long || 1; if (o.hit != null && p.t - o.hit < 0.5) continue;
      for (let j = 0; j < n; j++) { const back = (j - (n - 1) / 2) * 8.5 * o.z, cx = o.bx - Math.sin(o.hd) * back, cs = o.bs - Math.cos(o.hd) * back, cy = o.by + B.y * o.z + (n > 1 ? Math.sin(j * 1.25 - p.t * 1.6 + o.ph) * 3.2 * o.z : 0), X = p.x - cx, S = p.s - cs, Y = p.y - cy, c = Math.cos(o.hd), q = Math.sin(o.hd), al = (X * q + S * c) / (B.r * o.z * B.L + PAD), ac = (X * c - S * q) / (B.r * o.z + PAD), ay = Y / (B.ry * o.z + PAD);
        if (al * al + ac * ac + ay * ay < 1) { const up = ay > 0.12 || p.vy < -14; o.hit = p.t; if (up) p.y = Math.max(p.y, cy + (B.ry * o.z + PAD) * Math.sqrt(Math.max(0, 1 - al * al - ac * ac))); toss(p, up, X >= 0 ? 1 : -1); ev('bounce', o); break; } } continue; }
    if (ds > 40 || ds < -40) { continue; }
    const dy = o.y - p.y;
    if (o.t === 'gate') {
      if (o.ps != null && o.ps > 0 && ds <= 0) { const hit = dx * dx + dy * dy < o.r * o.r; if (hit) { o.on = false; p.boost = 1.0; p.water = one(p.water + 0.3); p.score += 250; ev('gate', o); } }
      o.ps = ds;
    } else if (o.t === 'cipher') { if (dx * dx + dy * dy + ds * ds < 13 * 13) { o.on = false; p.water = 1; p.score += 1000; ev('cipher', o); } }
    else if (o.t === 'node') { if (dx * dx + ds * ds < o.r * o.r && dy > -30) { o.on = false; p.water = one(p.water + 0.25); p.score += 200; ev('node', o); } }
    else if (o.t === 'spire') { const up = (p.y - o.y) / o.h; if (up < 0.95) { const rr = o.r * (1 - up * 0.75) + 1.2; if (dx * dx + ds * ds < rr * rr) hurt(p, ev, o, dx); } }
    else if (o.t === 'ruin') { if (o.solid && !(p.y > o.y + o.h * 0.9)) { const rr = o.r * 0.62 * (1 - Math.max(0, p.y - o.y) / o.h * 0.6) + 1; if (dx * dx + ds * ds < rr * rr) hurt(p, ev, o, dx); } }
    else if (o.t === 'stone') { const rr = o.r * 0.92 + 1.1; if (dx * dx + dy * dy + ds * ds < rr * rr) hurt(p, ev, o, dx); }
    else if (o.t === 'portal') { if (ds <= 0) { o.on = false; p.boost = 1.6; p.water = 1; ev('portal', o); } }
  }
}
function hurt(p, ev, o, dx) {
  if (p.inv > 0) return; p.inv = 1.6; p.water *= 0.4; p.flow = 0; p.vs *= 0.6; p.vx = dx > 0 ? -34 : 34; p.boost = 0; ev('hurt', o);
}

// Looks a couple of seconds ahead and decides whether to fall now. Flies the title screen and the balance tests.
export function pilot(p) {
  let best = -1e9, act = false; const h = 1 / 20;
  for (let mode = 0; mode < 2; mode++) for (let sw = mode ? 0.07 : 0; sw < 1.9; sw += 0.3) {
    let y = p.y, s = p.s, vy = p.vy, vs = p.vs, air = p.grounded ? 0 : p.air + 0.01, val = 0;
    for (let t = 0; t < 2.8; t += h) {
      const f = mode ? t < sw : t >= sw; vy -= (f ? FALL_G : FLOAT_G) * h; vs -= 0.00068 * (vs * vs + vy * vy) * h; if (vs < 56) vs += (56 - vs) * 0.9 * h; y += vy * h; s += vs * h;
      const g = height(p.x, s) + R0; if (y <= g) { const m = slope(p.x, s)[1], n = 1 / Math.hypot(m, 1), vn = (vy - vs * m) * n; if (air > 0.35) { const q = -vn / Math.hypot(vs, vy); val += m < -0.06 && q < 0.34 ? 14 + (q < 0.15 ? 8 : 0) : q > 0.55 ? -10 : 0; } if (vn < 0) vs += vn * m * n * (air ? 0.6 : 1); vy = vs * m; y = g; air = 0; } else if (y > g + 0.35) air += h;
    }
    val += Math.sqrt(vs * vs + vy * vy + 2 * 30 * (y - height(p.x, s))) + (s - p.s) * 0.12;
    if (val > best) { best = val; act = !!mode; }
  }
  return act;
}
