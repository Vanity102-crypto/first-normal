// The things that are out to get you. Never many, never hidden, and none of them come after you: each one waits where it is and shows you what it is about to do.
// A mouth in the sand that snaps shut on anything skimming over it, a cloud in Crown that sits on the rising air and holds it down, a row of glass fins
// on the Tide sea that comes up with every swell, embers in Cinder that flare and burst as you pass, and ice in Hush that cracks under you.
// Where they go and what they do to you lives here, how they look is in foebody.js and foefx.js. Like everything else, where one is is a matter of time.
import { height, slope, swell, ground } from './terrain.js';
import { toss, slide } from './sim.js';
import { rng, pathX } from './course.js';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ss = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
// which world gets what, and how many. Chill mode gets the second number
export const WHO = { Shelf: { maw: [4, 2] }, Crown: { holder: [3, 1] }, Tide: { fin: [4, 2] }, Cinder: { ember: [3, 1] }, Hush: { ice: [4, 2] } };
// the mouth: the ring its plates are hinged on, how long a plate is, and so how high the jaws reach when they meet
export const MAW = { R: 6.5, L: 13, shut: 1.05, open: 3.0, snap: 0.14 }; MAW.H = MAW.L * Math.sin(MAW.shut) - 0.6;
// the cloud: how big, how long it holds the air and how long it lets go of it
export const HOLD = { R: 10, hold: 3.4, out: 1.8 }; HOLD.T = HOLD.hold + HOLD.out;
export const FIN = { n: 9, gap: 8.5, H: 13 };
export const EMB = { R: 3.2, near: 26, fuse: 0.32, blast: 8.5, graze: 17 };

// ---------- laid out with the course, from a seed of its own so nothing else moves. The course is all there by now: lights, rings, rising air, herds and wild ones
// yield: the course may stop here for this frame (builder in course.js)
export function* foes(world, s0, L, seed, add, chill, out) {
  const w = WHO[world.name]; if (!w || world.made || world.boss) return; const R = rng(seed * 31 + 9001), r = (a, b) => a + (b - a) * R();
  // where the clear lines and the rings are, and everything else that something should not sit on top of
  const lights = out.filter((o) => o.t === 'mote' || o.t === 'gate' || o.t === 'cipher'), solid = out.filter((o) => o.t === 'spire' || o.t === 'stone' || o.t === 'node' || o.t === 'echo' || o.t === 'lift' || o.t === 'beam' || o.t === 'tunnel' || o.t === 'keeper' || o.t === 'twins' || o.t === 'flock' || o.t === 'climber'),
    herd = out.filter((o) => o.t === 'beast'), worm = out.filter((o) => o.t === 'worm' || o.t === 'delver'), mine = [];
  const room = (x, s, rad, air = 0) => !solid.some((o) => Math.hypot(o.x - x, o.s - s) < (o.t === 'echo' ? 90 : o.t === 'lift' ? o.r + 18 : o.t === 'flock' ? 80 : o.t === 'climber' ? 50 : (o.r || 10) + 14) + rad)
    && !herd.some((o) => (o.big || !air) && Math.hypot(o.x - x, o.s - s) < (o.big ? (air ? 10 : 40) + o.r : 22) + rad) && !worm.some((o) => Math.abs((o.cs ?? o.s) - s) < (air ? 90 : 140)) && !mine.some((o) => Math.abs(o.s - s) < 520);
  const clear = (x, s, rad, up = 1e9) => !lights.some((o) => Math.abs(o.s - s) < rad + 6 && Math.abs(o.x - x) < rad + 6 && (o.y == null || o.y - height(o.x, o.s) < up));
  // the crests along the path: you come off one and land on its far face, so nothing goes just after one, or just before the next
  const cr = []; { let a = height(pathX(s0), s0), b = height(pathX(s0 + 4), s0 + 4); for (let s = s0 + 8; s < s0 + L; s += 4) { const h = height(pathX(s), s); if (b > a && b >= h && b - height(pathX(s + 50), s + 50) > 6) cr.push(s - 4); a = b; b = h; if ((s - s0) % 256 === 0) yield; } }
  const landing = (s) => cr.some((c) => s - c > -20 && s - c < 80);
  // can you see it coming: a clear line to it from the path behind, from a little over the ground
  const seen = (x, s, y, back) => { for (const B of back) { const q = s - B, bx = pathX(q), by = height(bx, q) + 9; for (let k = 1; k < 12; k++) { const u = k / 12, gx = bx + (x - bx) * u, gs = q + (s - q) * u; if (height(gx, gs) > by + (y - by) * u + 0.4) return false; } } return true; };
  const n = (w.maw || w.holder || w.fin || w.ember || w.ice)[chill ? 1 : 0];
  // ---------- the mouths go in the low ground between crests, on the line you are flying, in sand flat enough to lie open on
  if (w.maw) for (let i = 0; i < n; i++) { let best = null; const a = s0 + 700 + (L - 1400) * i / n, b = s0 + 700 + (L - 1400) * (i + 1) / n;
    for (let k = 0; k < 560 / n; k++) { if (k % 16 === 0) yield; const s = r(a, b), off = r(-22, 22), x = pathX(s) + off, z = r(1, 1.22), gy = height(x, s), [gx, gs] = slope(x, s), g = Math.hypot(gx, gs), rad = (MAW.R + MAW.L) * z;
      if (g > 0.65 || landing(s) || !room(x, s, rad * 0.5) || !clear(x, s, rad * 0.8, 30)) continue; let lo = 0; for (let e = 0; e < 8; e++) { const t = e * 0.785; lo = Math.max(lo, Math.abs(height(x + Math.cos(t) * rad, s + Math.sin(t) * rad) - gy - (gx * Math.cos(t) + gs * Math.sin(t)) * rad)); } if (lo > 7 * z) continue;
      const v = -g * 10 - lo - Math.abs(off) * 0.08 + R(); if (best && v < best.v) continue; if (!seen(x, s, gy + 1, [130, 210])) continue; best = { x, s, gy, z, v }; }
    if (best) mine.push(add({ t: 'maw', foe: 1, x: best.x, s: best.s, gy: ground(best.x, best.s), z: best.z, y: best.gy, r: (MAW.R + MAW.L) * best.z, ph: r(0, 6.28), st: 0 })); }
  // ---------- the clouds sit on the columns of rising air that carry you up a mountain, never the first, and there is always another column beside it
  if (w.holder) { const cols = out.filter((o) => o.t === 'lift' && o.top > 100 && o.top < 9000 && Math.abs(o.x - pathX(o.s)) < 26 && o.s > s0 + 900 && o.s < s0 + L - 600);
    const side = (c) => out.some((o) => o.t === 'lift' && o !== c && Math.abs(o.s - c.s) < 80 && Math.abs(o.x - c.x) > 60);
    for (const c of cols) { if (mine.length >= n) break; if (!side(c) || mine.some((o) => Math.abs(o.s - c.s) < 900) || R() < 0.25) continue; const y = c.y + Math.min(c.top * 0.5, 75) + 22;
      mine.push(add({ t: 'holder', foe: 1, x: c.x, s: c.s, y, cx: c.x, cs: c.s, cr: c.r, cy: c.y, cv: c.v || 52, z: r(1, 1.15), ph: r(0, HOLD.T), r: HOLD.R * 1.6 })); } }
  // ---------- the fins lie across the way in a line, where the sea is open and nothing else is near
  if (w.fin) for (let i = 0; i < n; i++) { let best = null; const a = s0 + 600 + (L - 1200) * i / n, b = s0 + 600 + (L - 1200) * (i + 1) / n;
    for (let k = 0; k < 240 / n; k++) { if (k % 16 === 0) yield; const s = r(a, b), x = pathX(s) + r(-12, 12), an = r(-0.5, 0.5) + (R() < 0.5 ? 0 : 0.15), len = FIN.n * FIN.gap; if (!room(x, s, len * 0.4) || !clear(x, s, len * 0.5, 18)) continue; const v = R() - Math.abs(an); if (!best || v > best.v) best = { x, s, an, v }; }
    if (best) mine.push(add({ t: 'fin', foe: 1, x: best.x, s: best.s, a: best.an, z: r(1.05, 1.25), y: 0, ph: r(0, 6.28), r: FIN.n * FIN.gap * 0.5 })); }
  // ---------- the embers drift in loose handfuls in the air over the low ground, off to one side of the line, never across a ring
  if (w.ember) for (let i = 0; i < n; i++) { let best = null; const E0 = world.name === 'Cinder' ? 2500 : 1500, a = s0 + 800 + (L - E0) * i / n, b = s0 + 800 + (L - E0) * (i + 1) / n; // and well clear of the end of Cinder, where the warden is
    for (let k = 0; k < 360 / n; k++) { if (k % 16 === 0) yield; const s = r(a, b), x = pathX(s) + r(-30, 30), gy = height(x, s), y = gy + r(12, 26); if (!room(x, s, 14, 1) || !clear(x, s, 30)) continue; if (!seen(x, s, y, [180])) continue; const v = R(); if (!best || v > best.v) best = { x, s, y, gy, v }; }
    if (best) { const m = 5 + (R() * 3 | 0), E = []; for (let j = 0; j < m; j++) { const an = j / m * 6.283 + r(-0.4, 0.4), rr = r(5, 16); E.push({ x: Math.cos(an) * rr, y: r(-5, 5), s: Math.sin(an) * rr * 1.3, ph: r(0, 6.28), z: r(0.8, 1.2), f: null, gone: 0 }); }
      mine.push(add({ t: 'embers', foe: 1, x: best.x, s: best.s, y: best.y, gy: best.gy, e: E, ph: r(0, 6.28), r: 24 })); } }
  // ---------- the ice lies flat in the valleys, on ground nearly level, on the way you would skim
  if (w.ice) for (let i = 0; i < n; i++) { let best = null; const a = s0 + 600 + (L - 1200) * i / n, b = s0 + 600 + (L - 1200) * (i + 1) / n;
    for (let k = 0; k < 560 / n; k++) { if (k % 16 === 0) yield; const s = r(a, b), x = pathX(s) + r(-30, 30), A = r(22, 30), B = A * r(1.05, 1.35), an = r(-0.35, 0.35), gy = height(x, s), [gx, gs] = slope(x, s); if (Math.hypot(gx, gs) > 0.42 || !room(x, s, B * 0.6) || landing(s - B) || landing(s) || !clear(x, s, B * 0.7, 20)) continue;
      let lo = 0; for (let e = 0; e < 10; e++) { const t = e * 0.628, ex = x + Math.cos(t) * A * Math.cos(an) - Math.sin(t) * B * Math.sin(an), es = s + Math.cos(t) * A * Math.sin(an) + Math.sin(t) * B * Math.cos(an); lo = Math.max(lo, Math.abs(height(ex, es) - gy - (gx * (ex - x) + gs * (es - s)))); } if (lo > 6) continue;
      const v = -lo - Math.hypot(gx, gs) * 12 + R(); if (best && v < best.v) continue; if (!seen(x, s - B * 0.5, gy + 0.5, [150])) continue; best = { x, s, A, B, an, gy, v }; }
    if (best) mine.push(add({ t: 'ice', foe: 1, x: best.x, s: best.s, gy: best.gy, A: best.A, B: best.B, a: best.an, r: best.B, cr: [], st: 0 })); }
}
// once the herds have settled, any mouth or ice a herd wandered onto goes, so nothing is stood on top of one
export function clearFoes(list) { const herd = list.filter((o) => o.t === 'beast'); for (let i = list.length - 1; i >= 0; i--) { const o = list[i]; if ((o.t === 'maw' || o.t === 'ice') && herd.some((b) => Math.hypot(b.x - o.x, b.s - o.s) < (b.go || 20) + (b.big ? 40 : 10) + o.r)) list.splice(i, 1); } return list; }

// ---------- the mouth. Where each plate is, from how far shut it is: 0 lying open on the sand to 1 shut
export const mawAng = (u) => MAW.open + (MAW.shut - MAW.open) * u;
export function mawShut(o, t) { // how far shut it is now, and what it is doing. Lies open, lifts its plates as you come, snaps, holds, opens again
  if (o.ts == null) return (o.w || 0) * (0.12 + 0.03 * Math.sin(t * 31 + o.ph));
  const T = t - o.ts; if (T < MAW.snap) { const u = T / MAW.snap; return 0.15 + 0.85 * u * u; } if (T < MAW.snap + 1.5) return 1 - 0.06 * Math.exp(-(T - MAW.snap) * 9) * Math.sin((T - MAW.snap) * 40); return Math.max(0, 1 - (T - MAW.snap - 1.5) / 1.6);
}
// ---------- the cloud. 0 while it holds the air down, rising to 1 as it lets go. ready is how close it is to letting go (the tell)
export function holdAt(o, t) { const T = ((t + o.ph) % HOLD.T + HOLD.T) % HOLD.T; return { out: T > HOLD.hold ? 1 : 0, ready: ss(HOLD.hold - 1.1, HOLD.hold, T), k: T > HOLD.hold ? Math.sin(Math.PI * (T - HOLD.hold) / HOLD.out) : 0, T }; }
// ---------- the fins. Each one rides the sea where it is, and stands up out of it when the swell lifts it
export function finAt(o, i, q = [0, 0, 0, 0]) { const u = i - (FIN.n - 1) / 2, c = Math.cos(o.a), sn = Math.sin(o.a), x = o.x + c * u * FIN.gap * o.z, s = o.s + sn * u * FIN.gap * o.z;
  q[0] = x; q[1] = height(x, s); q[2] = s; q[3] = ss(-0.05, 0.5, swell(x, s) + Math.sin(o.ph + i * 0.7) * 0.05); return q; }
// how high a fin stands over the water, from how far up the swell has it
export const finTop = (up, z) => (1 + (FIN.H - 1) * up) * z;
// ---------- an ember. Where it drifts, round where it was put
export function emberAt(o, e, t, q = [0, 0, 0]) { q[0] = o.x + e.x + Math.sin(t * 0.31 + e.ph) * 2.2; q[1] = o.y + e.y + Math.sin(t * 0.47 + e.ph * 2) * 1.6; q[2] = o.s + e.s + Math.cos(t * 0.27 + e.ph) * 2.2; return q; }
// ---------- the ice: where on it you are, 0 in the middle, 1 at its edge
export function onIce(o, x, s) { const c = Math.cos(o.a), sn = Math.sin(o.a), dx = x - o.x, ds = s - o.s, u = (dx * c + ds * sn) / o.A, v = (-dx * sn + ds * c) / o.B; return Math.hypot(u, v); }

// ---------- what each one does to you. It got you: knocked about, slowed, some of the water gone. Soft in chill mode and with Tough
function cost(p, k, ev, d) { const soft = p.chill || p.k.t; p.inv = Math.max(p.inv, 0.9); p.boost = 0;
  if (soft) { p.vs *= 1 - k.slow * 0.3; p.water = Math.max(0, p.water - k.water * 0.3); } else { p.vs *= 1 - k.slow; p.water = Math.max(0, p.water - k.water); p.vio = 0; if (k.flow) p.flow = 0; }
  if (p.vs < 26) p.vs = 26; ev(k.ev, { ...d, soft: soft ? 1 : 0 }); }
// a close pass: it went off right beside you and missed. That is worth something
function graze(p, ev, d, k = 1) { p.boost = Math.max(p.boost, 0.55 * k); p.water = Math.min(1, p.water + 0.18 * k); p.flow++; p.best = Math.max(p.best, p.flow); ev('fo_graze', d); }
const Q = [0, 0, 0, 0];
export function meet(p, o, ev, dt, ride) {
  const t = p.t, X = p.x - o.x, S = p.s - o.s;
  if (o.t === 'maw') { if (ride) return; const z = o.z, R = MAW.R * z, H = MAW.H * z, h = p.y - o.gy, r = Math.hypot(X, S);
    // it wakes as you come in low along its way, and lifts its plates
    const ahead = -S, near = ahead > -20 && ahead < 170 && Math.abs(X) < 70 && h < 34; o.w = clamp((o.w || 0) + (near ? dt / 0.5 : -dt / 1.5), 0, 1); if (near && !o.woke) { o.woke = 1; ev('fo_wake', { x: o.x, s: o.s, k: 'maw' }); }
    if (o.ts != null && t - o.ts > MAW.snap + 3.2) { o.ts = null; o.caught = o.gr = 0; }
    if (o.ts == null) { if (o.w < 0.4) return; const vx = p.vx, vs = p.vs, v2 = vx * vx + vs * vs || 1, tc = (-X * vx - S * vs) / v2, mx = X + vx * tc, ms = S + vs * tc, rm = Math.hypot(mx, ms), hp = h + p.vy * tc - 9 * tc * tc;
      // it goes for you a moment before you get there, so if you keep coming low and straight you are inside it when it shuts
      if ((tc > 0 && tc < MAW.snap * 0.92 && rm < R + 12 && hp < H + 12) || (r < R + 3 && h < H)) { o.ts = t; o.caught = 0; o.gr = 0; ev('fo_snap', { x: o.x, s: o.s, y: o.gy, z }); } return; }
    const T = t - o.ts; if (T >= MAW.snap * 0.9 && !o.caught && !o.gr) { if (r < R + 2.6 && h < H + 1.5 && h > -3) { o.caught = 1; p.vy = Math.max(p.vy, 38); p.vx *= 0.3; p.y = Math.max(p.y, o.gy + H * 0.6); cost(p, { slow: 0.3, water: 0.35, flow: 1, ev: 'fo_bite' }, ev, { x: o.x, s: o.s, y: o.gy + H * 0.6, k: 'maw', z }); }
      else { o.gr = 1; if (r < R + 13 && h < H + 11 && p.inv <= 0) graze(p, ev, { x: o.x, s: o.s, y: o.gy + H * 0.8, k: 'maw' }); } }
    // shut, it is just a lump like anything else alive, and it throws you if you come down on it
    if (T > MAW.snap && T < MAW.snap + 1.6 && !o.caught) { const cy = o.gy + H * 0.45, Y = p.y - cy, d = Math.hypot(X, Y * 1.4, S), RR = R + 1.5; if (d < RR) { const fresh = o.hit == null || t - o.hit > 0.6; if (Y > 0.3 * d && fresh) { toss(p, true, X >= 0 ? 1 : -1, 1); ev('bounce', { k: 'maw', bx: o.x, bs: o.s }); } else slide(p, X / d, Y / d, S / d, RR - d, X >= 0 ? 1 : -1, 1); if (fresh) o.hit = t; } }
    return; }
  if (o.t === 'holder') { const st = holdAt(o, t); if (st.out !== o.was) { o.was = st.out; if (Math.abs(S) < 900) ev(st.out ? 'fo_out' : 'fo_hold', { x: o.x, s: o.s, y: o.y, d: Math.hypot(X, S) }); }
    if (st.ready > 0 && !o.rd && st.out === 0) { o.rd = 1; if (Math.abs(S) < 600) ev('fo_ready', { x: o.x, s: o.s, y: o.y, d: Math.hypot(X, S) }); } if (st.out) o.rd = 0; if (ride) return;
    // in the column under it. While it holds, the air does not rise: whatever the column gives you, it takes, and a little more
    const cx = p.x - o.cx, cs = p.s - o.cs, inCol = cx * cx + cs * cs < o.cr * o.cr && p.y < o.y && !p.fall;
    if (inCol) { const lv = o.cv * Math.sqrt(p.k.h); if (!st.out) { const k = ss(o.cy - 10, o.y - 20, p.y) * 0.6 + 0.4; p.vy -= (lv - p.vy) * dt * 5 * k; p.vy += (-12 - p.vy) * dt * 2.2 * k; } else p.vy += (lv * 1.6 - p.vy) * dt * 4 * st.k; }
    // its body. Into it while it holds and it soaks up your speed. Through it as it lets go and it throws you up high
    const z = o.z, Y = p.y - o.y, d = Math.hypot(X, Y * 1.25, S), RR = HOLD.R * z + 2; if (d < RR && (o.in == null || t - o.in > 1.2)) { o.in = t;
      if (st.out) { p.vy = Math.max(p.vy, 64); p.vs += 18; graze(p, ev, { x: o.x, s: o.s, y: o.y, k: 'holder' }, 1.4); ev('fo_lift', { x: o.x, s: o.s, y: o.y }); }
      else if (p.inv <= 0) cost(p, { slow: 0.28, water: 0.12, flow: 0, ev: 'fo_damp' }, ev, { x: p.x, s: p.s, y: p.y, k: 'holder' }); }
    return; }
  if (o.t === 'fin') { if (Math.abs(S) > FIN.n * FIN.gap * o.z * 0.6 + 10) { o.ps = null; return; } const c = Math.cos(o.a), sn = Math.sin(o.a), side = X * -sn + S * c, along = X * c + S * sn, half = FIN.n * FIN.gap * o.z * 0.5;
    // which fin you are crossing at, and how high it stands
    const i = clamp(Math.round(along / (FIN.gap * o.z) + (FIN.n - 1) / 2), 0, FIN.n - 1), q = finAt(o, i, Q), top = q[1] + finTop(q[3], o.z);
    if (o.ps != null && Math.sign(side) !== Math.sign(o.ps) && Math.abs(along) < half + 2 && !ride) { const fresh = o.hit == null || t - o.hit > 0.8;
      if (p.y < top - 0.5 && p.y > q[1] - 3 && q[3] > 0.25 && fresh && !(o.bk && o.bk[i])) { o.hit = t; // into the fins: the one you hit breaks, and it costs you speed and water
        (o.bk || (o.bk = []))[i] = t; p.vy = Math.max(p.vy, 12); cost(p, { slow: 0.3, water: 0.3, flow: 1, ev: 'fo_fin' }, ev, { x: q[0], s: q[2], y: p.y, k: 'fin', i, a: o.a, top }); o.ps = side; return; }
      if (p.y >= top - 0.5 && p.y < top + 5 && q[3] > 0.45 && fresh && p.inv <= 0) { o.hit = t; if (p.vy < -6) { toss(p, true, 0, 1); ev('bounce', { k: 'fin', bx: q[0], bs: q[2] }); } else graze(p, ev, { x: p.x, s: p.s, y: top, k: 'fin' }); } }
    // the tell: it rings as the swell starts to lift it
    { const m = finAt(o, (FIN.n - 1) >> 1, Q), lo = m[3] > 0.2; if (lo !== o.lo) { o.lo = lo; if (lo && S < 0) ev('fo_rise', { x: o.x, s: o.s, d: Math.hypot(X, S) }); } }
    o.ps = side; return; }
  if (o.t === 'embers') { for (const e of o.e) { if (e.gone) continue; const q = emberAt(o, e, t, Q), ex = p.x - q[0], ey = p.y - q[1], es = p.s - q[2], d = Math.hypot(ex, ey, es);
      // it flares when you come near, and goes off a moment later. Fly fast and it goes off behind you
      if (e.f == null && !o.wm && d < EMB.near * e.z * 3.4) { o.wm = 1; ev('fo_warm', { x: q[0], y: q[1], s: q[2] }); } // the handful starts to glow and tick as you come, a long moment before any of it can go off
      if (e.f == null) { if (d < EMB.near * e.z) { e.f = t; ev('fo_flare', { x: q[0], y: q[1], s: q[2] }); } continue; }
      if (t - e.f < EMB.fuse) continue; e.gone = t; e.at = [q[0], q[1], q[2]]; ev('fo_pop', { x: q[0], y: q[1], s: q[2], d });
      if (d < EMB.blast * e.z && !ride && p.inv <= 0) { const k = 1 / (d || 1); p.vx += ex * k * 30; p.vy = Math.max(p.vy, 14 + ey * k * 20); cost(p, { slow: 0.22, water: 0.25, flow: 1, ev: 'fo_burn' }, ev, { x: q[0], y: q[1], s: q[2], k: 'ember' }); }
      else if (d < EMB.graze * e.z && !ride && !o.gz) { o.gz = 1; graze(p, ev, { x: q[0], y: q[1], s: q[2], k: 'ember' }, 0.8); }
      // one going off lights the ones next to it
      for (const f of o.e) if (!f.gone && f.f == null) { const w = emberAt(o, f, t, [0, 0, 0]); if (Math.hypot(w[0] - q[0], w[1] - q[1], w[2] - q[2]) < 13) f.f = t - EMB.fuse * 0.3; } }
    return; }
  if (o.t === 'ice') { if (o.st === 2 || ride) return; const u = onIce(o, p.x, p.s), h = p.y - height(p.x, p.s); const on = u < 0.97 && h < 2.6;
    if (on) { if (!o.st) { o.st = 1; o.in = t; o.ss = 0; ev('fo_ice', { x: p.x, s: p.s }); } // on the ice: nothing holds you back, but it does not like the weight
      p.vs += 16 * dt; o.ss += dt * (p.grounded ? 1 : 0.55) * clamp(100 / p.vs, 0.6, 2); if (p.grounded && o.air > 0.3) { o.ss += 0.35; ev('fo_crack', { x: p.x, s: p.s, hard: 1 }); } o.air = p.air;
      const lc = o.cr[o.cr.length - 1]; if (!lc || Math.hypot(lc[0] - p.x, lc[1] - p.s) > 9) { o.cr.push([p.x, p.s, t, o.ss]); if (o.cr.length > 24) o.cr.shift(); ev('fo_crack', { x: p.x, s: p.s, k: o.ss }); }
      if (o.ss > 0.75) { o.st = 2; o.br = t; o.bx = p.x; o.bs = p.s; p.vy = Math.max(p.vy, 16); cost(p, { slow: 0.4, water: 0.3, flow: 1, ev: 'fo_break' }, ev, { x: p.x, s: p.s, y: p.y, k: 'ice' }); } return; }
    o.air = p.air; if (o.st === 1 && (u >= 0.97 || h > 6)) { o.st = 0; if (u >= 0.97 && t - o.in > 0.3 && !o.got) { o.got = 1; graze(p, ev, { x: p.x, s: p.s, y: p.y, k: 'ice' }, 1.1); } } }
}
