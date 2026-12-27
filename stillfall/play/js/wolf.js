// The wolf at the end of Cinder: the fight (warden.js draws him, wolfbody.js is his body).
// He is three heads on one great black body, and he is chained. Three chains run from the iron on his necks to three burning rings
// that stand on the ground in front of him, on your line. Fly through a ring and it bursts, its chain whips back at him, and the head it fed goes dark.
// That is the whole of how you beat him: he never has to be touched. He knows it, so he keeps you off: fire from his mouths, balls of fire
// that come down where you will be, his forepaws brought down to send the lava rolling at you, a chain brought down along your line, and the lunge.
// Each of those shows itself before it can hurt you, for longer than it takes to steer clear: where it will land is lit on the ground.
// When you get too near he bounds back, and drags his rings after him. Break all three and the chain to his gate pulls him down into the lava.
import { height } from './terrain.js';
import { pathX } from './course.js';
export const WARD = 3; // Cinder
// K: his size, model units to world metres. He sleeps by his gate and wakes when you are AWAKE short of where he lies
export const K = 2;
const AWAKE = 1700, SEEN = 4300, BACK = 540; // BACK: how far his gate stands behind him
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k, ease = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); }, ex = (dt, r) => 1 - Math.exp(-dt * r), rnd = (a, b) => a + (b - a) * Math.random();
// the rings: how far in front of him each stands, and to which side of his line. Ring 0 feeds his left head, 1 the right, 2 the middle
export const RING = { d: [650, 550, 450], dx: [0, -40, 40], R: 30, H: 25, head: [0, 2, 1] }; // H: how high its middle stands. It is sunk into the ground a little, so you can skim through it
// how far ahead of you he likes to stand when he lands, by how many rings are left
const AHEAD = [1050, 980, 900];
// each move: how long its warning lasts. Never under 0.8 s, so a 0.25 s reaction still leaves time to steer at full speed
const TELL = { orbs: 0.85, breath: 1.0, lash: 1.05, slam: 1.15, lunge: 1.05 };

export class Warden {
  constructor() { this.see = false; this.force = false; this.reset(); }
  reset() { this.st = 'off'; this.T = 0; this.ext = 0; this.hold = false; this.done = false; this.hits = 0; this.stage = 0; this.wound = 0; this.over = false; this.gate = null; this.b = null; this.act = null; this.next = 0; this.rings = []; this.orbs = []; this.flood = null; this.zones = []; this.sl = [1, 1, 1]; this.slT = [1, 1, 1]; this.aw = [0, 0, 0]; this.life = 0.25; this.hitT = 0; this.roar = 9; this.rage = 0; this.pp = null; this.its = null; this.po = null; this.hop = null; this.anim = 'sleep'; this.aT = 0; this.jaw = [0, 0, 0]; this.heat = [0, 0, 0]; this.sink = 0; this.pit = 0; this.taut = 0; this.slam = 0; this.lift = 0; this.crouch = 0; this.rear = 0; this.shed = 0; this.cut = 0; this.seeA = this.seeA || 0; this.log = []; }
  // where to come back to after three hits: a little before he wakes, if he was already awake
  back() { return (this.st === 'wake' || this.st === 'fight' || this.st === 'beaten' && !this.done) && this.base ? this.base - BACK - AWAKE - 260 : undefined; }
  // a point a little above his back, for sounds and flashes
  mark(y = 90) { const B = this.b; return B ? { x: B.x, y: B.g + B.h + y * K, s: B.s } : { x: 0, y: 0, s: 0 }; }
  e(n, d) { this.ev?.(n, d); }
  step(dt, w) {
    const p = w.p; this.ev = w.ev; this.chill = w.chill;
    if (!w.live && !this.force) { if (this.st !== 'off') this.reset(); this.hold = false; return; } this.pre = true; // his body can start being built
    this.hold = !this.done; this.base = w.base; this.s0 = w.s0;
    if (this.its !== w.items) { this.its = w.items; if (!this.po || !w.items.includes(this.po)) { this.po = null; let m = Infinity; for (const o of w.items) if (o.t === 'portal' && o.s >= w.s0 + w.base - 1 && o.s < m) { m = o.s; this.po = o; } } } // keep his own gate once the next world's is in the list too
    const po = this.po, d = p.s - w.s0;
    if (this.st === 'off') { if (d < w.base - BACK - SEEN && !this.see) return; this.st = 'sleep'; const gs = w.s0 + w.base, gx = po ? po.x : pathX(gs); this.gate = { s: gs, x: gx, bars: 0, bv: 0, want: 0, hold: false }; const q = this.perch(gs - BACK, gx, 200, 0), s = q.s; for (let i = w.items.length - 1; i >= 0; i--) { const o = w.items[i]; if (o.s > gs - BACK - AWAKE + 100 && (['beast', 'spire', 'lift', 'beam', 'stone', 'tunnel', 'delver', 'gate'].includes(o.t) || o.t === 'ruin' && Math.abs(o.x - gx) < 420)) w.items.splice(i, 1); } for (let i = w.items.length - 1; i >= 0; i--) if (w.items[i].t === 'worm' && (w.items[i].cs ?? w.items[i].s) > gs - BACK - AWAKE - 900) w.items.splice(i, 1); if (p.worms) p.worms = p.worms.filter((o) => o.cs < gs - BACK - AWAKE - 900); /* his ground is bare: nothing stands between you and him, and it is so before you can see it */ this.b = { x: q.x, s, g: this.gnd(q.x, s), h: 0, yaw: 0, vs: 0, vx: 0, air: 0 }; this.rings = [0, 1, 2].map((i) => this.ringAt(i, true)); }
    const G = this.gate, B = this.b; this.T += dt; this.aT += dt; this.hitT = Math.max(0, this.hitT - dt * 1.4); this.roar += dt; this.slam = Math.max(0, this.slam - dt * 2);
    if (this.st === 'sleep' && d >= w.base - BACK - AWAKE) { this.st = 'wake'; this.T = 0; G.want = 1; this.e('wd_wake', this.mark()); this.clear(w.items, p); }
    // the gate's bars: they fall like a weight and come up slowly
    if (G.want > G.bars) { G.bv += 10 * dt; G.bars += G.bv * dt; if (G.bars >= 1) { G.bars = 1; if (G.bv > 0.6) { this.e('wd_lock', { x: G.x, s: G.s, y: height(G.x, G.s) }); G.bv = -G.bv * 0.10; } else G.bv = 0; } } else if (G.want < G.bars) { G.bv = 0; G.bars = Math.max(G.want, G.bars - dt / 2.8); } else if (G.bv < 0) { G.bars += G.bv * dt; G.bv += 10 * dt; if (G.bars >= 1) { G.bars = 1; G.bv = 0; } }
    if (this.st === 'sleep') { this.anim = 'sleep'; this.life = 0.25; }
    else if (this.st === 'wake') this.waking(p, dt);
    else if (this.st === 'fight') this.fight(p, dt);
    else if (this.st === 'beaten') this.beaten(p, dt);
    for (let i = 0; i < 3; i++) this.sl[i] += (this.slT[i] - this.sl[i]) * ex(dt, 2.2);
    this.body(p, dt); this.ringStep(p, dt); this.orbStep(p, dt); this.spread(p, dt); this.zoneStep(p, dt); this.near(p);
    // his gate stays behind him, and the world goes on as far as it
    if (!this.done && this.st !== 'sleep') { const gs = Math.max(G.s, B.s + BACK); G.s += (gs - G.s) * ex(dt, 3); G.x += (B.x - G.x) * ex(dt, 1.5); }
    if (po) { po.s = G.s; po.x = G.x; po.y = height(G.x, G.s); po.on = true; }
    this.cut += ((this.st === 'wake' && this.T > 1.0 && this.T < 4.1 ? 1 : this.st === 'beaten' && this.T < 2.6 ? 0.75 : this.st === 'fight' ? 0.22 : 0) - this.cut) * ex(dt, this.st === 'fight' ? 1.2 : 2.2); this.ext = this.st === 'sleep' ? 0 : Math.max(0, G.s - (w.s0 + w.base)); this.pp = { x: p.x, y: p.y, s: p.s };
  }
  // nothing else in the way once he is awake: no spires, stones or beams between you and him
  clear(items, p) { for (let i = items.length - 1; i >= 0; i--) { const o = items[i]; if (o.s > p.s + 80 && (o.t === 'spire' || o.t === 'stone' || o.t === 'beam' || o.t === 'lift' || o.t === 'tunnel')) items.splice(i, 1); } }
  ringAt(i, down) { const B = this.b, s = B.s - RING.d[i], x = lerp(B.x, pathX(s), 0.6) + RING.dx[i]; return { i, x, s, g: height(x, s), up: down ? 0 : 1, on: true, k: 0, v: 0, gone: 0, burst: 0, miss: 0 }; }
  // the best place to stand near s: up on a crest, where the ground is fairly even under all four feet, so you see all of him against the sky
  perch(s0, x0, a = 140, b = 220) { let bs = s0, bx = x0, bv = -1e9; for (let s = s0 - a; s <= s0 + b; s += 20) for (let dx = -60; dx <= 60; dx += 30) { const x = clamp(x0 + dx, -400, 400), g = height(x, s), sl = Math.abs(height(x, s + 100) - height(x, s - 100)), sd = Math.abs(height(x + 55, s) - height(x - 55, s)), fr = Math.max(height(x, s - 180), height(x, s - 300)), v = g - sl * 0.45 - sd * 0.7 - Math.max(0, fr - g) * 1.2 - Math.abs(s - s0) * 0.05 - Math.abs(dx) * 0.12; if (v > bv) { bv = v; bs = s; bx = x; } } return { s: bs, x: bx }; }
  // the ground under him is the ground under his four feet, not the one spot below his middle
  gnd(x, s) { return (height(x - 55, s - 90) + height(x + 55, s - 90) + height(x - 55, s + 120) + height(x + 55, s + 120)) / 4; }
  // the body on the ground, or in the air on a bound. He always turns to face you
  body(p, dt) {
    const B = this.b, h = this.hop;
    if (h) { h.t += dt; const u = clamp(h.t / h.T, 0, 1), e = h.lunge ? u * u * (3 - 2 * u) : u; B.s = lerp(h.s0, h.s1, e); B.x = lerp(h.x0, h.x1, e); B.g = lerp(h.g0, this.gnd(h.x1, h.s1), e); B.h = 4 * h.H * u * (1 - u); B.air = 1;
      if (u >= 1) { this.hop = null; B.air = 0; B.h = 0; B.g = this.gnd(B.x, B.s); this.slam = 1; this.anim = 'land'; this.aT = 0; this.e('wd_boom', { x: B.x, y: B.g, s: B.s, d: Math.hypot(B.x - p.x, B.s - p.s), land: 1 }); if (this.st === 'fight') this.next = Math.min(this.next, 0.35); if (h.then) h.then(); } }
    else { B.air = 0; B.h += (0 - B.h) * ex(dt, 8); B.g += (this.gnd(B.x, B.s) - B.g) * ex(dt, 6); }
    if (this.st === 'sleep') return; const want = Math.atan2(p.x - B.x, B.s - p.s); let dy = want - B.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); B.yaw += dy * ex(dt, h ? 3 : 1.6);
  }
  // a bound: from where he is to s1, x1, over hop H high, taking T. then: what to do on landing
  bound(s1, x1, T, H, then, lunge) { const B = this.b; this.hop = { t: 0, T, H, s0: B.s, x0: B.x, g0: B.g, s1, x1, then, lunge }; this.anim = lunge ? 'lunge' : 'bound'; this.aT = 0; this.e(lunge ? 'wd_lunge' : 'wd_leap', this.mark()); }
  // back, out of your reach: one bound or two, to stand AHEAD of where you will be
  retreat(p, done) { const B = this.b, j = this.rings.findIndex((r) => r.on), far0 = (j < 0 ? 700 : [700, 660, 620][this.stage] + RING.d[j]), v = Math.max(p.vs, 60), n = B.s - p.s > 900 ? 1 : 2, T = 1.25, aim0 = p.s + v * (T * n + 0.18 * (n - 1)) + far0, q = this.perch(aim0, lerp(pathX(aim0), B.x, 0.3)), aim = q.s, far = aim - B.s;
    const x1 = q.x, go = (k) => { const s1 = k === n ? aim : B.s + far / n; this.bound(s1, k === n ? x1 : lerp(B.x, x1, 0.5), T, clamp(far / n * 0.2, 60, 160), k < n ? () => { this.wait = { t: 0.18, k: k + 1, go }; } : done); };
    this.act = null; this.crouch = this.rear = 0; go(1); }
  // the gate slams, his heads come up one by one, he gets up and the rings stand up out of the ground
  waking(p, dt) {
    const t = this.T; this.anim = 'wake'; this.life = lerp(0.25, 1, ease((t - 0.9) / 1.6));
    for (let i = 0; i < 3; i++) { const at = 0.9 + [0, 0.6, 1.2][i]; if (t >= at && this.slT[i] > 0) { this.slT[i] = 0; this.e('wd_eye', { i, ...this.mark(140) }); } this.aw[i] += ((t >= at ? 1 : 0) - this.aw[i]) * ex(dt, 3); }
    for (const r of this.rings) { const k = ease((t - 2.4 - r.i * 0.25) / 0.9); if (k > 0 && r.up === 0) this.e('wd_rise', { x: r.x, y: r.g, s: r.s, i: r.i }); r.up = Math.max(r.up, k); }
    if (t > 2.6 && this.roar > 5) { this.roar = 0; this.e('wd_roar', this.mark(140)); }
    if (t > 4.4) { this.st = 'fight'; this.next = this.see ? 1e9 : 0.8; this.anim = 'stand'; this.aT = 0; if (!this.see) this.retreat(p); } // and away he bounds, dragging the rings: come and get them
  }
  fight(p, dt) {
    const B = this.b; if (this.wait) { this.wait.t -= dt; if (this.wait.t <= 0) { const k = this.wait.k, go = this.wait.go; this.wait = null; go(k); } }
    if (this.hop || this.wait) return;
    const a = this.act, dw = B.s - p.s;
    // too near, or you are past him: away he goes, unless he is in the middle of bringing something down
    const nr = this.rings.find((o) => o.on && o.s > p.s - 5), lim = nr ? 390 : 520; if (!this.see && (dw < lim && (!a || a.ph === 0 || a.k === 'snap') || dw < 300)) { this.zones.forEach((z) => { if (z.k !== 'orb') { z.on = 0; z.dead = 1; } }); this.retreat(p); return; }
    if (a) { if (this['u' + a.k](a, p, dt) === true) { this.act = null; this.anim = 'stand'; this.aT = 0; this.next = [0.9, 0.6, 0.4][this.stage] * (this.chill ? 1.6 : 1); } return; }
    if (this.see || this.over) return; this.next -= dt; if (this.next > 0) return;
    // what he can reach you with from here
    const r = this.rings.find((o) => o.on), rd = r ? r.s - p.s : 1e9, can = [];
    if (dw > 520 && dw < 1900) can.push('orbs'); if (dw > 380 && dw < 1500) can.push('breath'); if (dw > 450 && dw < 1500) can.push('slam', 'tri'); if (this.stage === 2 && dw > 450 && dw < 1500) can.push('tri'); if (dw > 300 && dw < 1200 && this.stage > 0) can.push('lash'); if (dw > 420 && dw < 1150 && rd > 470 && this.stage > 0) can.push('lunge');
    if (rd < 320 && rd > -40) { this.next = 0.2; this.anim = 'brace'; return; } // the last stretch to a ring is yours: he braces on his chains and the ring burns brighter
    if (!can.length) { this.next = 0.2; return; } const last = this.lastK; let k = can[Math.floor(Math.random() * can.length)]; if (k === last && can.length > 1) k = can.find((x) => x !== last); this.lastK = k; this['s' + k](p);
  }
  // ---- the moves. Each has ph 0 (the warning), then 1 (it comes), then it ends
  lead(p, T) { return { x: clamp(p.x + p.vx * T * 0.35, -420, 420), s: p.s + Math.max(p.vs, 40) * T }; }
  // fire balls lobbed high, each coming down on a ring of light already on the ground where it will land
  sorbs(p) { const n = this.chill ? 2 : [3, 4, 5][this.stage]; this.act = { k: 'orbs', t: 0, ph: 0, n, i: 0, W: TELL.orbs }; this.anim = 'orbs'; this.aT = 0; this.e('wd_charge', { T: TELL.orbs, ...this.mark(140) }); }
  uorbs(a, p, dt) { a.t += dt; const lit = this.heads(); for (const i of lit) this.heat[i] = Math.max(this.heat[i], ease(a.t / a.W));
    if (a.ph === 0) { if (a.t >= a.W) { a.ph = 1; a.t0 = a.t; } return false; }
    // each one is lobbed at where you are when it leaves, so you are clear of it as long as you keep moving
    const gap = [0.34, 0.3, 0.26][this.stage]; while (a.i < a.n && a.t - a.t0 >= a.i * gap) { const h = lit[a.i % lit.length], T = (this.chill ? 1.75 : 1.5) - 0.04 * this.stage, tx = clamp(p.x + (a.i ? 0 : rnd(-4, 4)), -430, 430), ts = p.s + Math.max(p.vs, 40) * T + rnd(-15, 15);
      const o = { h, t: 0, T, x: tx, s: ts, g: height(tx, ts), R: this.chill ? 17 : 20, boom: 0, px0: p.x }; this.orbs.push(o); this.zones.push({ k: 'orb', x: tx, s: ts, r: o.R, t0: 0, life: T, o }); a.i++; this.jaw[h] = 1; this.e('wd_fire', { ...this.mark(140), i: a.i, h }); }
    return a.i >= a.n && a.t - a.t0 > a.n * gap + 0.6; }
  // breath: one head drops, its throat lights, the ground where the fire will fall lights, then it pours out for a while
  sbreath(p) { const lit = this.heads(), h = lit[Math.floor(Math.random() * lit.length)], W = TELL.breath * (this.chill ? 1.3 : 1), v = Math.max(p.vs, 40), L = this.lead(p, W + 1.2), z = { k: 'fire', x: L.x, s: L.s, r: this.chill ? 20 : 24, ls: Math.min(110, v * 0.5), on: 0, t0: 0, life: W + 1.6, warm: W }; this.zones.push(z); this.act = { k: 'breath', t: 0, ph: 0, h, W, z }; this.anim = 'breath'; this.aT = 0; this.bh = h; this.e('wd_rear', { ...this.mark(140), W }); }
  ubreath(a, p, dt) { a.z.s = Math.max(a.z.s, a.ph ? a.z.s : 0); a.t += dt; this.heat[a.h] = Math.max(this.heat[a.h], ease(a.t / a.W)); this.jaw[a.h] = a.ph ? 1 : 0.25 * ease(a.t / a.W); if (a.ph === 0) { if (a.t >= a.W) { a.ph = 1; a.z.on = 1; this.e('wd_breath', { ...this.mark(140), h: a.h, x: a.z.x, s: a.z.s }); } return false; } if (a.t > a.W + 1.5) { a.z.on = 0; return true; } return false; }
  // all the heads he has left at once: each lights a lane of ground from him to you, then rakes it with fire. Between two lanes you are clear.
  // When there is only one head it does it three times running, each time where you will be
  lane(p, x, W, h) { const z = { k: 'line', fire: 1, h, x: clamp(x, -430, 430), s: p.s + Math.max(p.vs, 40) * 0.35, s1: this.b.s - 120, r: 12, on: 0, t0: 0, life: W + 0.75, warm: W }; this.zones.push(z); return z; }
  stri(p) { const lit = this.heads(), W = (lit.length > 1 ? 1.25 : 1.1) * (this.chill ? 1.3 : 1), L = this.lead(p, W), sd = Math.random() < 0.5 ? -1 : 1, D = 66; this.act = { k: 'tri', t: 0, ph: 0, W, n: lit.length > 1 ? 1 : 3, i: 1, h: lit[0], zs: lit.length > 1 ? [...lit].sort((a, b) => a - b).map((h, i, l) => this.lane(p, L.x + (l.length === 3 ? (i - 1) * D : i ? D * sd * (l[0] < l[1] ? 1 : -1) : 0), W, h)) : [this.lane(p, L.x, W, lit[0])] };
    this.anim = 'tri'; this.aT = 0; this.e('wd_tri', { ...this.mark(140), W }); }
  utri(a, p, dt) { a.t += dt; if (a.i < a.n && a.t >= a.i * 0.95) { a.i++; a.zs.push(this.lane(p, this.lead(p, a.W).x, a.W, a.h)); this.e('wd_rear', { ...this.mark(140), W: a.W }); }
    let live = a.i < a.n; for (const z of a.zs) { if (z.t0 < z.warm) { this.heat[z.h] = Math.max(this.heat[z.h], ease(z.t0 / z.warm)); live = true; } else if (z.t0 < z.warm + 0.6) { if (!z.lit) { z.lit = 1; z.on = 1; a.ph = 1; if (z === a.zs[0] || a.n > 1) this.e('wd_breath', { ...this.mark(140), h: z.h, x: z.x, s: z.s }); } this.heat[z.h] = 1; this.jaw[z.h] = 1; live = true; } else z.on = 0; } return !live && a.t > a.W + 0.9; }
  // the chain: lifted and brought down along your line. Where it will fall glows first
  slash(p) { const lit = this.heads(), h = lit[Math.floor(Math.random() * lit.length)], W = TELL.lash * (this.chill ? 1.3 : 1), L = this.lead(p, W), z = { k: 'line', x: L.x, s: p.s + Math.max(p.vs, 40) * 0.5, s1: this.b.s - 60, r: 11, on: 0, t0: 0, life: W + 0.9, warm: W }; this.zones.push(z); this.act = { k: 'lash', t: 0, ph: 0, h, W, z }; this.anim = 'lash'; this.aT = 0; this.e('wd_warn', this.mark(140)); }
  ulash(a, p, dt) { a.t += dt; this.taut = Math.max(this.taut, ease(a.t / a.W)); if (a.ph === 0) { if (a.t >= a.W) { a.ph = 1; a.z.on = 1; this.e('wd_lash', { x: a.z.x, s: (a.z.s + a.z.s1) / 2, y: height(a.z.x, a.z.s), len: a.z.s1 - a.z.s }); } return false; } if (a.t > a.W + 0.7) { a.z.on = 0; return true; } return false; }
  // up on his hind legs, forepaws lit, then down: the ground breaks and lava rolls at you. It is only so wide, and only so tall
  sslam(p) { const W = TELL.slam * (this.chill ? 1.3 : 1); this.act = { k: 'slam', t: 0, ph: 0, W }; this.anim = 'rear'; this.aT = 0; this.e('wd_warn', this.mark(140)); }
  uslam(a, p, dt) { a.t += dt; const B = this.b; if (a.ph === 0) { this.rear = ease(a.t / a.W); if (a.t >= a.W) { a.ph = 1; this.rear = 0; this.slam = 1; this.anim = 'slam'; this.aT = 0; const s = B.s - 70 * K, H = this.chill ? 15 : 21 + 3 * this.stage; this.flood = { x: B.x, src: s, f: s, w: 40, W: this.chill ? 90 : 112, v: (this.chill ? 130 : 165) + 15 * this.stage, H, t: 0, k: 1, cut: 0, by: false }; this.e('wd_slam', { x: B.x, s, y: height(B.x, s) }); } return false; } return a.t > a.W + 1.2; }
  // the lunge: he crouches, the ground where he will land goes dark under his shadow, then he comes. Out of the shadow and you are clear
  slunge(p) { const W = TELL.lunge * (this.chill ? 1.3 : 1), F = 0.9, L = this.lead(p, W + F), z = { k: 'paw', x: L.x, s: L.s, r: this.chill ? 46 : 52, on: 0, t0: 0, life: W + F + 0.2, warm: W + F }; this.zones.push(z); this.act = { k: 'lunge', t: 0, ph: 0, W, F, z }; this.anim = 'crouch'; this.aT = 0; this.e('wd_crouch', { ...this.mark(140), W }); }
  ulunge(a, p, dt) { a.t += dt; this.crouch = ease(a.t / a.W); if (a.ph === 0) { if (a.t >= a.W) { a.ph = 1; this.crouch = 0; const z = a.z; this.bound(z.s, z.x, a.F, 95, () => { z.on = 1; a.ph = 2; a.t2 = 0; this.e('wd_crash', { x: z.x, s: z.s, y: height(z.x, z.s) }); }, true); } return false; }
    if (a.ph === 2) { a.t2 += dt; if (a.t2 > 0.15) a.z.on = 0; if (a.t2 > 0.6) { this.retreat(p); return false; } } return false; }
  // a ring has gone: he rears and roars, the bar loses a third, and he is angrier for it
  ssnap(p, r) { this.zones.forEach((z) => { z.on = 0; z.dead = 1; }); this.flood && (this.flood.cut = 1); this.orbs.forEach((o) => { o.boom = o.boom || 0.001; o.quiet = 1; }); this.roar = 0; this.retreat(p, () => { this.act = { k: 'snap', t: 0, ph: 1, r }; this.anim = 'roar'; this.aT = 0; this.roar = 0; this.e('wd_roar', this.mark(140)); }); }
  usnap(a, p, dt) { a.t += dt; return a.t > 1.5; }
  heads() { const o = [0, 1, 2].filter((i) => this.slT[i] < 0.5); return o.length ? o : [1]; }
  // the rings: up on the ground, burning. Dragged after him on their chains when he bounds. Fly through one and it bursts
  ringStep(p, dt) {
    const B = this.b; if (!B) return; const pp = this.pp;
    for (const r of this.rings) { if (!r.on) { r.gone += dt; continue; } const tgS = B.s - RING.d[r.i] - (B.air && this.hop && !this.hop.lunge ? 0 : 0), tgX = lerp(B.x, pathX(tgS), 0.6) + RING.dx[r.i];
      // dragged: it only moves toward him, never back, and only when the chain is pulled
      if (!(this.hop && this.hop.lunge) && (tgS > r.s + 1 || r.drag)) { const was = r.s; r.drag = tgS - r.s > 4; r.s += (tgS - r.s) * ex(dt, B.air ? 2.6 : 3.6); r.x += (tgX - r.x) * ex(dt, 2.2); r.v = (r.s - was) / Math.max(dt, 1e-4); } else r.v *= Math.exp(-dt * 4);
      if (this.st === 'wake' && r.s < tgS - 2) r.s = tgS; r.g += (height(r.x, r.s) - r.g) * ex(dt, 10); r.k += ((this.st === 'fight' || this.st === 'wake' ? 1 : 0.3) - r.k) * ex(dt, 2);
      if (this.st !== 'fight' || !pp || this.see) continue; const cy = r.g + RING.H;
      if (pp.s < r.s && p.s >= r.s) { const dx = p.x - r.x, dy = p.y - cy; if (dx * dx + dy * dy < (RING.R - 2.5) ** 2 * (this.chill ? 1.5 : 1)) this.burst(r, p); else { r.miss++; this.e('wd_miss', { x: r.x, s: r.s, y: cy }); } }
      // the ring draws you a little, the way a gate does, once you are lined up with it
      const ds = r.s - p.s; if (ds > 0 && ds < 260 && Math.abs(p.x - r.x) < 110 && !p.ride) { const k = 1 - ds / 260; p.vx += clamp(r.x - p.x, -40, 40) * 1.6 * k * dt; const need = (cy - p.y) / Math.max(0.5, ds / Math.max(60, p.vs)); if (Math.abs(need) > 3) { p.vy += clamp(need - p.vy, -60, 60) * 2.2 * k * dt; if (p.grounded && need > 6) { p.grounded = false; p.y += 0.5; } } } }
  }
  burst(r, p) { r.on = false; r.burst = 1; const h = RING.head[r.i]; this.hits++; this.stage = Math.min(2, this.hits); this.slT[h] = 1; this.hitT = 1; this.rage = this.hits; p.inv = Math.max(p.inv, 1.6); p.boost = Math.max(p.boost || 0, 1.2); p.water = Math.min(1, (p.water || 0) + 0.4);
    this.e('wd_hit', { n: this.hits, x: r.x, y: r.g + RING.H, s: r.s, h }); this.log.push(['ring', r.i, +p.t?.toFixed?.(2)]); if (this.hits >= 3) this.win(p); else this.ssnap(p, r); }
  // three rings gone: the last head goes dark, and the chain to his gate drags him down into the ground, which opens under him
  // it throws him back first, far enough that you see the whole of what comes next
  win(p) { this.st = 'beaten'; this.T = this.see ? 0 : -1.25; this.act = null; this.hop = null; this.wait = null; if (!this.see) { const q = this.perch(p.s + Math.max(p.vs, 70) * 1.25 + 760, lerp(pathX(p.s + 900), this.b.x, 0.5)); this.bound(q.s, q.x, 1.2, 120); } this.orbs.forEach((o) => { o.boom = o.boom || 0.001; }); if (this.flood) this.flood.cut = 1; this.zones.forEach((z) => { z.on = 0; z.dead = 1; }); this.slT = [0, 0, 0]; this.sl = [0, 0, 0]; this.aw = [1, 1, 1]; if (this.see) { this.anim = 'fall'; this.aT = 0; } this.e('wd_sleep', this.mark(140)); }
  beaten(p, dt) { const t = this.T, B = this.b, G = this.gate; if (t < 0) return; if (t - dt < 0) { this.anim = 'fall'; this.aT = 0; } this.life += (0.1 - this.life) * ex(dt, 0.8); if (t > 2.4) this.aw = this.aw.map((v) => v * Math.exp(-dt * 1.1)); this.pit = ease((t - 1.3) / 1.2); this.taut = t > 1.5 && t < 5 ? 1 : Math.max(0, this.taut - dt); this.shed = clamp((t - 2.1) / 3.4, 0, 1); if (t > 0.35 && t - dt <= 0.35) { this.roar = 0; this.e('wd_howl', this.mark(140)); }
    if (t > 2) { this.sink = ease((t - 2) / 3.4); B.s += (G.s - 160 - B.s) * ex(dt, 0.45) * (t < 4.4 ? 1 : 0); if (t - dt <= 2) this.e('wd_drag', this.mark()); }
    if (t > 5.2 && !this.done) { this.done = true; G.want = 0; G.hold = true; this.e('wd_open', { x: G.x, s: G.s, y: height(G.x, G.s) }); }
    if (t > 5.4 && this.see) { /* the viewer keeps him under */ } }
  // fire balls in flight. Each lands on its own ring of light
  orbStep(p, dt) { this.orbs = this.orbs.filter((o) => { if (o.boom) { o.boom += dt; return o.boom < 1.3; } o.t += dt; if (o.t >= o.T) { o.boom = 0.001; const dx = p.x - o.x, ds = p.s - o.s, hit = dx * dx + ds * ds < o.R * o.R && p.y - o.g < 45; this.e('wd_boom', { x: o.x, y: o.g, s: o.s, d: Math.hypot(dx, ds), near: hit ? 1 : 0 }); if (hit) this.strike(p, 'orb', o.x, o); } return true; }); }
  // the lava from his forepaws. It runs at you along the ground; over it or round its ends and you are clear
  spread(p, dt) { const f = this.flood; if (!f) return; f.t += dt; const was = f.f; f.f -= f.v * dt; f.w = Math.min(f.W, f.w + dt * 260); if (f.cut || f.f < p.s - 500 || f.t > 7) f.k = Math.max(0, f.k - dt * (f.cut ? 0.6 : 0.7)); if (f.k <= 0) { this.flood = null; return; }
    if (!f.by && was > p.s && f.f <= p.s) { f.by = true; const low = p.y - height(p.x, p.s) < f.H, inside = Math.abs(p.x - f.x) < f.w * 0.95; this.e('wd_wave', { x: f.x, s: p.s, y: p.y, near: inside }); if (low && inside && f.k > 0.5) this.strike(p, 'flood', f.x); } }
  // lit ground: fire, the chain's line, the lunge's shadow. Each hurts only while it is on, and only low down
  zoneStep(p, dt) { for (const z of this.zones) { if (z.px0 == null) z.px0 = p.x; z.t0 += dt; if (!z.on || this.see) continue; const dx = p.x - z.x, up = p.y - height(p.x, p.s);
      if (z.k === 'fire') { const ds = (p.s - z.s) / z.ls; if (dx * dx / (z.r * z.r) + ds * ds < 1 && up < 48) this.strike(p, 'breath', z.x, z); }
      else if (z.k === 'line') { if (Math.abs(dx) < z.r && p.s > z.s - 20 && p.s < z.s1 && up < 40) this.strike(p, 'chain', z.x, z); }
      else if (z.k === 'paw') { const ds = p.s - z.s; if (dx * dx + ds * ds < z.r * z.r && up < 130) this.strike(p, 'lunge', z.x, z); } }
    this.zones = this.zones.filter((z) => z.t0 < z.life + 0.8); }
  // flying into him: his body is big, and solid
  near(p) { const B = this.b; if (!B || this.st !== 'fight' || this.see || B.air || this.hop) return; const ds = p.s - B.s, dx = p.x - B.x, c = Math.cos(B.yaw), s = Math.sin(B.yaw), along = dx * s - ds * c, side = dx * c + ds * s, up = p.y - (B.g + B.h); if (Math.abs(along) < 120 * K && Math.abs(side) < 34 * K && up < 128 * K && up > -10) { this.strike(p, 'body', B.x); if (p.inv > 0) { p.vx += (side >= 0 ? 1 : -1) * 60; } } }
  strike(p, k, x, z) { if (this.see || p.inv > 0 || this.over) return; const c = this.chill; this.wound = c ? Math.min(2, this.wound + 1) : this.wound + 1; p.inv = c ? 2.6 : 1.9; p.ride = null; p.flow = 0; p.boost = 0; p.water *= 0.5; p.vio = 0; p.vs *= 0.85; p.vx += (p.x >= x ? 1 : -1) * 46; p.vy = Math.max(p.vy, 18); if (this.wound >= 3) { this.over = true; this.act = null; } this.log.push(['hit', k, +(p.t || 0).toFixed(2), z ? { dx: Math.round(p.x - z.x), r: z.r, age: +(z.t0 ?? z.t ?? 0).toFixed(2), x0: z.px0 != null ? Math.round(z.px0 - z.x) : null } : null]); this.e('slap', { n: this.wound, over: this.over, k }); }
  // what a pilot sees: every lit warning on the ground, where it is and how wide. For the autopilot and the tests
  danger() { const o = []; for (const z of this.zones) if (!z.dead && z.t0 < z.life) o.push(z); if (this.flood && this.flood.k > 0.5) o.push({ k: 'wave', x: this.flood.x, s: this.flood.f, r: this.flood.w, v: this.flood.v }); for (const b of this.orbs) if (!b.boom) o.push({ k: 'orb', x: b.x, s: b.s, r: b.R }); return o; }
  // for the page that shows him on his own
  cmd(k, p) { if (this.st === 'off') return; if (this.st === 'sleep') { if (k !== 'sleep') { this.st = 'wake'; this.T = 0; this.gate.want = 1; this.e('wd_wake', this.mark()); } return; }
    if (k === 'lock') { this.gate.want = 1; this.gate.bv = 0; this.gate.bars = Math.min(this.gate.bars, 0.02); return; } if (k === 'open') { this.gate.want = 0; this.e('wd_open', { x: this.gate.x, s: this.gate.s, y: 0 }); return; }
    if (k === 'sleep') { if (this.st !== 'beaten') this.win(p); return; }
    if (this.st === 'beaten') { this.st = 'fight'; this.slT = [0, 0, 0]; this.aw = [1, 1, 1]; this.life = 1; this.sink = 0; this.pit = 0; this.shed = 0; this.done = false; this.gate.want = 1; this.rings = [0, 1, 2].map((i) => this.ringAt(i)); this.hits = 0; this.stage = 0; }
    if (this.st !== 'fight') return; this.act = null; this.hop = null; this.wait = null; this.crouch = this.rear = 0;
    if (k === 'snap') { const r = this.rings.find((o) => o.on); if (r) this.burst(r, p); return; } if (k === 'bound') { const B = this.b, s = B.s; this.bound(s + 400, B.x, 1.25, 110, () => this.bound(s, B.x, 1.25, 110)); return; }
    if (this['s' + k]) this['s' + k](p); }
  // a slow orbit round him, for the page that shows him on his own
  look(cam, dt) { if (!this.b) return; this.seeA += dt * 0.11; const B = this.b, c = { x: B.x, y: B.g + B.h + 84 * K, s: B.s }, a = this.seeA, y = Math.sin(a) * 1.1, d = (this.seeD || 900) + 90 * Math.sin(a * 0.63), F = this.seeCam;
    if (F) { const yw = F.a + B.yaw; cam.x = c.x + Math.sin(yw) * F.d * Math.cos(F.e); cam.s = c.s - Math.cos(yw) * F.d * Math.cos(F.e); cam.y = Math.max(c.y + Math.sin(F.e) * F.d + (F.h || 0), height(cam.x, cam.s) + 6); cam.tx = c.x; cam.ty = c.y + (F.ty || 0); cam.ts = c.s; cam.roll = 0; cam.fov = F.fov || 40; return; } // a fixed view, for pictures
    cam.x = c.x + Math.sin(y) * d; cam.s = c.s - Math.cos(y) * d; cam.y = Math.max(c.y - 20 + 50 * Math.sin(a * 0.41) + (this.seeH || 0), height(cam.x, cam.s) + 10); cam.tx = c.x; cam.ty = c.y + 10; cam.ts = c.s; cam.roll = 0; cam.fov = 50; }
}
