// The flight. Suspended, the droplet floats. Drop suspension and it falls; a fall down a slope becomes speed.
import { height, slope } from './terrain.js';
export const FLOAT_G = 19, FALL_G = 64, R0 = 1.5, DT = 1 / 120;
export function newState(s = 0) { return { x: 0, y: height(0, s) + 14, s, vx: 0, vy: 0, vs: 52, air: 0, grounded: false, fall: false, light: 1, flow: 0, best: 0, boost: 0, inv: 0, score: 0, motes: 0, clean: 0, perfect: 0, chain: 0, chainT: 0, top: 0, maxAir: 0, dead: false, t: 0, lastS: s, was: false, held: 0, roll: 0, rollD: 0, rollCd: 0, lift: 0 }; }
// input: {fall:boolean, steer:-1..1}; ev(name, data) reports what happened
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
  const v = Math.hypot(p.vs, p.vy);
  let a = -0.00068 * v * v; if (p.vs < 56) a += (56 - p.vs) * 0.9;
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
          p.boost = Math.max(p.boost, perfect ? 0.55 : 0.3); p.light = Math.min(1, p.light + (perfect ? 0.06 : 0.035)); p.score += (perfect ? 100 : 50) * Math.min(10, p.flow);
          ev('clean', { perfect, hit, air: p.air });
        } else if (hit > 0.6) { p.flow = 0; ev('thud', { hit }); } else ev('land', { hit });
      }
      if (p.air > p.maxAir) p.maxAir = p.air;
    }
    p.grounded = true; p.air = 0;
  } else { if (p.y > gh + 0.35) { p.grounded = false; p.air += dt; } }
  if (p.vs > p.top) p.top = p.vs;
  p.inv = Math.max(0, p.inv - dt); if (p.chainT > 0) { p.chainT -= dt; if (p.chainT <= 0) p.chain = 0; }
  p.score += (p.s - p.lastS) * 0.2; p.lastS = p.s;
  if (!opt.zen) p.light -= dt * opt.drain;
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
    if (o.t === 'lift') { const d2 = dx * dx + ds * ds; if (d2 < o.r * o.r && !p.fall && p.y < o.y + 135) { p.lift = 1; p.vy += (52 - p.vy) * dt * 3.2; p.light = Math.min(1, p.light + dt * 0.12); if (!o.used) { o.used = true; ev('lift', o); } } continue; }
    if (o.t === 'echo') { if (dx * dx + ds * ds < o.r * o.r) { o.on = false; p.light = Math.min(1, p.light + 0.25); p.score += 800; ev('echo', o); } continue; }
    if (ds > 40 || ds < -40) { continue; }
    const dy = o.y - p.y;
    if (o.t === 'mote') {
      const d2 = dx * dx + dy * dy + ds * ds, pull = 11 + Math.min(6, p.flow);
      if (d2 < pull * pull) { o.on = false; p.motes++; p.chain = p.chainT > 0 ? p.chain + 1 : 1; p.chainT = 1.1; p.light = Math.min(1, p.light + 0.0065); p.score += 10 * Math.min(10, 1 + p.flow); ev('mote', o); }
    } else if (o.t === 'gate') {
      if (o.ps != null && o.ps > 0 && ds <= 0) { const hit = dx * dx + dy * dy < o.r * o.r; if (hit) { o.on = false; p.boost = 1.0; p.light = Math.min(1, p.light + 0.16); p.score += 250; ev('gate', o); } }
      o.ps = ds;
    } else if (o.t === 'cipher') { if (dx * dx + dy * dy + ds * ds < 13 * 13) { o.on = false; p.light = Math.min(1, p.light + 0.2); p.score += 1000; ev('cipher', o); } }
    else if (o.t === 'node') { if (dx * dx + ds * ds < o.r * o.r && dy > -30) { o.on = false; p.light = Math.min(1, p.light + 0.12); p.score += 200; ev('node', o); } }
    else if (o.t === 'spire') { const up = (p.y - o.y) / o.h; if (up < 0.95) { const rr = o.r * (1 - up * 0.75) + 1.2; if (dx * dx + ds * ds < rr * rr) hurt(p, ev, o, dx); } }
    else if (o.t === 'ruin') { if (o.solid && !(p.y > o.y + o.h * 0.9)) { const rr = o.r * 0.62 * (1 - Math.max(0, p.y - o.y) / o.h * 0.6) + 1; if (dx * dx + ds * ds < rr * rr) hurt(p, ev, o, dx); } }
    else if (o.t === 'stone') { const rr = o.r * 0.92 + 1.1; if (dx * dx + dy * dy + ds * ds < rr * rr) hurt(p, ev, o, dx); }
    else if (o.t === 'portal') { if (ds <= 0) { o.on = false; p.boost = 1.6; p.light = Math.min(1, p.light + 0.5); ev('portal', o); } }
  }
  if (p.light <= 0 && !p.dead) { p.light = 0; p.dead = true; ev('dark', null); }
}
function hurt(p, ev, o, dx) {
  if (p.inv > 0) return; p.inv = 1.6; p.light -= 0.2; p.flow = 0; p.vs *= 0.6; p.vx = dx > 0 ? -34 : 34; p.boost = 0; ev('hurt', o);
}

// Looks a couple of seconds ahead and decides whether to fall now. Flies the title screen and the balance tests.
export function pilot(p) {
  let best = -1e9, act = false; const h = 1 / 30;
  for (let mode = 0; mode < 2; mode++) for (let sw = mode ? 0.07 : 0; sw < 1.9; sw += 0.2) {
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
