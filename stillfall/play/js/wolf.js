// The wolf at the end of Cinder: the fight (warden.js draws him, wolfbody.js is his body).
// He is three heads on one black body as tall as a mountain, and he stands over the gate. You see him lying on the horizon from the first moment of Cinder.
// Three chains run from the iron on his necks to three burning rings that stand on the ground between you and him, on your line. Fly through a ring and it bursts,
// its chain whips back at him, and the head it fed goes out. That is the whole of how you beat him: he never has to be touched, and you are always flying toward him,
// so he only ever gets bigger. He keeps you off: fire from three mouths, balls of fire that come down where you will be, his forepaws brought down
// to send the lava rolling at you, a chain brought down along your line, and at the last he leaves the ground and comes down on you himself.
// Each of those shows itself before it can hurt you, for longer than it takes to steer clear: where it will land is lit on the ground.
// Miss a ring and it goes down and comes up again ahead of you, and if there is no more room before him he bounds back a kilometre to make some.
import { height, ground } from './terrain.js';
import { pathX } from './course.js';
export const WARD = 3; // Cinder
// K: his size, model units to world metres. He is about 225 units to the tips of his horns, so this makes him about 2,200 metres tall, and you can fly between his legs
export const K = 10;
const HOME = 5200, WAKE = 700, NEAR = 2400; // how far past the end of Cinder he lies, how far before its end he wakes, and how close you may get while a ring still stands
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k, ease = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); }, ex = (dt, r) => 1 - Math.exp(-dt * r), rnd = (a, b) => a + (b - a) * Math.random();
// the rings: how far in front of him each stands, and to which side of his line. Ring 0 feeds his left head, 1 the right, 2 the middle
export const LINKS = 3; // how many times each head's chain has to be broken before the head goes to sleep
export const RING = { d: [4700, 3750, 2800], dx: [0, -50, 50], R: 50, H: 42, head: [0, 2, 1] }; // H: how high its middle stands. It is sunk into the ground a little, so you can skim through it
// where his feet stand, in metres from the middle of him: to the side, in front and behind
export const FEET = { x: 27 * 1.32 * K, f: 58 * K, h: 74 * K };
// each move: how long its warning lasts. A thing his size takes its time, so they are all well over a second
const TELL = { orbs: 1.2, breath: 2.1, tri: 2.2, one: 1.9, lash: 2.0, slam: 1.9, pounce: 2.2, chest: 3 }, WAVE = 4.6, REACT = 0.7; // WAVE: how long the lava from his paws takes to reach you. REACT: how long anyone is given to see a warning before they move

export class Warden {
  constructor() { this.see = false; this.force = false; this.reset(); }
  reset() { this.st = 'off'; this.T = 0; this.ext = 0; this.hold = false; this.done = false; this.hits = 0; this.stage = 0; this.wound = 0; this.over = false; this.gate = null; this.b = null; this.act = null; this.next = 0; this.rings = []; this.orbs = []; this.flood = null; this.zones = []; this.sl = [1, 1, 1]; this.slT = [1, 1, 1]; this.aw = [0, 0, 0]; this.life = 0.25; this.hitT = 0; this.roar = 9; this.rage = 0; this.pp = null; this.its = null; this.po = null; this.hop = null; this.anim = 'sleep'; this.aT = 0; this.jaw = [0, 0, 0]; this.heat = [0, 0, 0]; this.sink = 0; this.pit = 0; this.taut = 0; this.slam = 0; this.lift = 0; this.crouch = 0; this.rear = 0; this.shed = 0; this.cut = 0; this.leapt = 0; this.sea = null; this.open = 0; this.poured = 0; this.veil = 0; this.tear = 0; this.ax = null; this.seeA = this.seeA || 0; this.log = []; }
  // where to come back to after three hits: a little before he wakes, if he was already awake
  back() { return (this.st === 'wake' || this.st === 'fight' || this.st === 'beaten' && !this.done) && this.base ? this.base - WAKE - 420 : undefined; }
  // a point a little above his back, for sounds and flashes
  mark(y = 90) { const B = this.b; return B ? { x: B.x, y: B.g + B.h + y * K, s: B.s } : { x: 0, y: 0, s: 0 }; }
  e(n, d) { if (this.quiet) this.quiet.push([n, d]); else this.ev?.(n, d); }
  // near the edge of the path the outer side is no place to hide, so what lands there covers it, and the open side is always the inner one
  rim(x, r) { return Math.abs(x) > 424 - 2 * r ? Math.sign(x) * (432 - r) : x; }
  // is there a way out? From where you are, with a slow hand (REACT) and the least you can steer, at your speed and slower: every place you could be at each tenth of a second,
  // less whatever is burning there then. He never begins a blow that would leave none, so whatever is coming, there is always somewhere to go
  way(p) { const H = [], a = this.act, f = this.flood; for (const z of this.zones) { if (z.dead || z.t0 >= z.life) continue; if (z.k === 'orb') H.push({ x: z.x, r: z.r + 5, s0: z.s - z.r - 8, s1: z.s + z.r + 8, a: z.life - z.t0 - 0.08, b: z.life - z.t0 + 0.08 }); else if (z.k === 'fire') H.push({ x: z.x, r: z.r + 4, s0: z.s - z.ls - 6, s1: z.s + z.ls + 6, a: z.warm - z.t0 - 0.05, b: z.warm - z.t0 + 1.6 }); else if (z.k === 'line') H.push({ x: z.x, r: z.r + 4, s0: z.s - 25, s1: z.s1 + 5, a: z.warm - z.t0 - 0.05, b: z.warm - z.t0 + 0.8 }); else if (z.k === 'paw') H.push({ x: z.x, r: z.r + 5, s0: z.s - z.r - 5, s1: z.s + z.r + 5, a: z.warm - z.t0 - 0.05, b: z.warm - z.t0 + 0.3 }); else if (z.k === 'way' && !f) H.push({ x: z.x, r: z.r + 4, s0: -1e9, s1: 1e9, a: z.warm - z.t0 + WAVE - 0.3, b: z.warm - z.t0 + WAVE + 0.3 }); }
    if (f && !f.by && !f.cut) { const t = Math.max(0, (f.f - p.s) / (f.v + Math.max(p.vs, 40))); H.push({ x: f.x, r: f.W + 4, s0: -1e9, s1: 1e9, a: t - 0.25, b: t + 0.25 }); } if (!H.length) return true;
    const E = Math.min(7, Math.max(...H.map((h) => h.b))), N = 109, X = (i) => (i - 54) * 8; for (const vs of [Math.max(40, p.vs), Math.max(40, p.vs * 0.75)]) { const V = (22 + vs * 0.5) * 0.75; let m = new Uint8Array(N), c = 0; const lo = clamp(Math.min(p.x, p.x + p.vx * 0.5), -430, 430), hi = clamp(Math.max(p.x, p.x + p.vx * 0.5), -430, 430); for (let i = 0; i < N; i++) m[i] = X(i) >= lo - 4 && X(i) <= hi + 4 ? 1 : 0;
      for (let t = 0; t <= E; t += 0.1) { if (t > REACT + 0.16) { c += V * 0.1; if (c >= 8) { c -= 8; const o = new Uint8Array(N); for (let i = 0; i < N; i++) o[i] = m[i] | (m[i - 1] || 0) | (m[i + 1] || 0); m = o; } } const s = p.s + vs * t; let any = 0; for (let i = 0; i < N; i++) { if (!m[i]) continue; const x = X(i); for (const h of H) if (t >= h.a && t <= h.b && s > h.s0 && s < h.s1 && Math.abs(x - h.x) < h.r) { m[i] = 0; break; } any |= m[i]; } if (!any) return false; } }
    return true; }
  // begin a move, unless it would leave you no way out: then he holds it back a moment
  begin(k, p) { const n = this.zones.length, was = [this.anim, this.aT]; this.quiet = []; this['s' + k](p); const q = this.quiet; this.quiet = null; if (this.way(p)) { for (const [a, b] of q) this.ev?.(a, b); return true; } this.zones.length = n; this.act = null; [this.anim, this.aT] = was; if (k === 'pounce') this.leapt = 0; this.next = 0.15; return false; }
  step(dt, w) {
    const p = w.p; this.ev = w.ev; this.chill = w.chill;
    if (!w.live && !this.force) { if (this.st !== 'off') this.reset(); this.hold = false; return; } this.pre = true; // his body can start being built
    this.hold = !this.done; this.base = w.base; this.s0 = w.s0;
    if (this.its !== w.items) { this.its = w.items; if (!this.po || !w.items.includes(this.po)) { this.po = null; let m = Infinity; for (const o of w.items) if (o.t === 'portal' && o.s >= w.s0 + w.base - 1 && o.s < m) { m = o.s; this.po = o; } } } // keep his own gate once the next world's is in the list too
    const po = this.po, d = p.s - w.s0;
    if (this.st === 'off') { this.st = 'sleep'; const gs = w.s0 + w.base + HOME, q = this.perch(gs, pathX(gs) * 0.4, 260, 260); this.b = { x: q.x, s: q.s, g: this.gnd(q.x, q.s), h: 0, yaw: 0, vs: 0, vx: 0, air: 0 }; this.gate = { s: q.s + 40, x: q.x, bars: 0, bv: 0, want: 0, hold: false };
      // his ground is bare: nothing stands between you and him, and it is so from the start, before you can see it
      for (let i = w.items.length - 1; i >= 0; i--) { const o = w.items[i], e = w.s0 + w.base; if (o.s > e - 1000 && (['beast', 'spire', 'lift', 'beam', 'stone', 'tunnel', 'delver', 'gate', 'worm'].includes(o.t) || o.t === 'ruin' && Math.abs(o.x) < 420) || o.t === 'worm' && (o.cs ?? o.s) > e - 1700) w.items.splice(i, 1); }
      this.rings = [0, 1, 2].map((i) => this.ringAt(i, true)); }
    const G = this.gate, B = this.b; this.airs(dt, d - w.base); this.T += dt; this.aT += dt; this.hitT = Math.max(0, this.hitT - dt * 1.4); this.roar += dt; this.slam = Math.max(0, this.slam - dt * 2);
    if (this.st === 'sleep' && d >= w.base - WAKE) { this.st = 'wake'; this.T = 0; G.want = 1; this.e('wd_wake', this.mark()); }
    // the gate's bars: they fall like a weight and come up slowly
    if (G.want > G.bars) { G.bv += 10 * dt; G.bars += G.bv * dt; if (G.bars >= 1) { G.bars = 1; if (G.bv > 0.6) { this.e('wd_lock', { x: G.x, s: G.s, y: height(G.x, G.s) }); G.bv = -G.bv * 0.10; } else G.bv = 0; } } else if (G.want < G.bars) { G.bv = 0; G.bars = Math.max(G.want, G.bars - dt / 2.8); } else if (G.bv < 0) { G.bars += G.bv * dt; G.bv += 10 * dt; if (G.bars >= 1) { G.bars = 1; G.bv = 0; } }
    if (this.st === 'sleep') { this.anim = 'sleep'; this.life = 0.25; }
    else if (this.st === 'wake') this.waking(p, dt);
    else if (this.st === 'fight') this.fight(p, dt);
    else if (this.st === 'beaten') this.beaten(p, dt);
    for (let i = 0; i < 3; i++) this.sl[i] += (this.slT[i] - this.sl[i]) * ex(dt, 2.2);
    this.pace(p, dt); this.body(p, dt); this.ringStep(p, dt); this.orbStep(p, dt); this.spread(p, dt); this.seaStep(p, dt); this.zoneStep(p, dt); this.near(p);
    // his gate stands between his feet and goes where he goes, and the world goes on as far as it
    if (!this.done && this.st !== 'sleep' && this.st !== 'beaten') { G.s += (B.s + 40 - G.s) * ex(dt, B.air ? 2.2 : 4); G.x += ((this.ax ?? B.x) - G.x) * ex(dt, 3); }
    if (po) { po.s = G.s; po.x = G.x; po.y = height(G.x, G.s); po.on = true; }
    this.cut += ((this.st === 'wake' && this.T > 0.8 && this.T < 5 ? 1 : this.st === 'beaten' && this.T < 6 ? 1 : this.st === 'fight' ? 0.42 : 0) - this.cut) * ex(dt, this.st === 'fight' ? 1.2 : 3); this.ext = Math.max(0, G.s - (w.s0 + w.base)); this.pp = { x: p.x, y: p.y, s: p.s };
  }
  // the air round him. veil: how thick the cloud lies over him (it gathers as you come to him), tear: how far it has been torn open (0 to 1, by his roar)
  airs(dt, d) { const s = this.st; if (s === 'sleep') { this.veil = ease((d + WAKE + 1500) / 1300); this.tear = 0; } else if (s === 'wake') { this.veil = 1; if (this.T > 3.9) this.tear = Math.min(1, this.tear + dt / 2.6); } else { this.tear = Math.min(1, this.tear + dt / 1.2); if (this.tear >= 1) this.veil = 0; } }
  // how clear the sky over his ground is kept: 1 all through the fight, and it closes again behind you once he is gone
  clear() { return this.st === 'sleep' || this.st === 'off' ? 0 : this.done ? clamp(1 - (this.T - 8) / 10, 0, 1) : ease(this.tear * 7); }
  ringAt(i, down) { const B = this.b, s = B.s - RING.d[i], x = lerp(B.x, pathX(s), 0.6) + RING.dx[i]; return { i, x, s, g: height(x, s), up: down ? 0 : 1, on: true, k: 0, v: 0, gone: 0, burst: 0, miss: 0 }; }
  // the best place to stand near s: up on a crest, where the ground is fairly even under all four feet, so you see all of him against the sky
  perch(s0, x0, a = 300, b = 300) { let bs = s0, bx = x0, bv = -1e9; for (let s = s0 - a; s <= s0 + b; s += 60) for (let dx = -120; dx <= 120; dx += 60) { const x = clamp(x0 + dx, -160, 160), g = this.gnd(x, s), sl = Math.abs(height(x, s + FEET.h) - height(x, s - FEET.f)), sd = Math.abs(height(x + FEET.x, s) - height(x - FEET.x, s)), v = g - sl * 0.45 - sd * 0.7 - Math.abs(s - s0) * 0.03 - Math.abs(x) * 0.1; if (v > bv) { bv = v; bs = s; bx = x; } } return { s: bs, x: bx }; }
  // the ground under him is the ground under his four feet, not the one spot below his middle
  gnd(x, s) { const f = FEET; return (ground(x - f.x, s - f.f) + ground(x + f.x, s - f.f) + ground(x - f.x, s + f.h) + ground(x + f.x, s + f.h)) / 4; }
  // the body on the ground, or in the air on a bound. He always turns to face you
  body(p, dt) {
    const B = this.b, h = this.hop;
    if (h) { h.t += dt; const u = clamp(h.t / h.T, 0, 1), e = h.lunge ? u * u * (3 - 2 * u) : u; B.s = lerp(h.s0, h.s1, e); B.x = lerp(h.x0, h.x1, e); B.g = lerp(h.g0, this.gnd(h.x1, h.s1), e); B.h = 4 * h.H * u * (1 - u); B.air = 1;
      if (u >= 1) { this.hop = null; B.air = 0; B.h = 0; B.g = this.gnd(B.x, B.s); this.slam = 1; this.anim = 'land'; this.aT = 0; this.e('wd_boom', { x: B.x, y: B.g, s: B.s, d: Math.hypot(B.x - p.x, B.s - p.s), land: 1 }); if (this.st === 'fight') this.next = Math.max(this.next, 0.5); if (h.then) h.then(); } }
    else { B.air = 0; B.h += (0 - B.h) * ex(dt, 8); B.g += (this.gnd(B.x, B.s) - B.g) * ex(dt, 6); }
    if (this.st === 'sleep') return; const want = Math.atan2(p.x - B.x, B.s - p.s); let dy = want - B.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); B.yaw = clamp(B.yaw + dy * ex(dt, h ? 0.8 : 0.5), -0.55, 0.55);
  }
  // a bound: from where he is to s1, x1, over hop H high, taking T. then: what to do on landing
  bound(s1, x1, T, H, then, lunge) { const B = this.b; this.hop = { t: 0, T, H, s0: B.s, x0: B.x, g0: B.g, s1, x1, then, lunge }; this.anim = lunge ? 'lunge' : 'bound'; this.aT = 0; this.e(lunge ? 'wd_lunge' : 'wd_leap', this.mark()); }
  // between blows he paces from side to side before his gate, one heavy paw after another, and stops square to you when he means something
  pace(p, dt) { const B = this.b, free = this.st === 'fight' && !this.hop && !this.see && (!this.act || this.act.k === 'orbs' || this.act.k === 'snap') && this.anim !== 'brace'; if (this.st !== 'fight' || this.hop) { this.ax = null; this.pv = 0; return; } if (this.ax == null) { this.ax = B.x; this.pd = Math.random() < 0.5 ? -1 : 1; this.pv = 0; }
    const off = B.x - this.ax; if (off * this.pd > 17 * K) this.pd *= -1; this.pv += ((free ? this.pd * 5.2 * K : 0) - this.pv) * ex(dt, 0.9); B.x += this.pv * dt; }
  // back, to make room: one bound a kilometre and more long. The rings that are left come up again ahead of you
  retreat(p, far) { const n = this.rings.filter((r) => r.on).length, v = Math.max(p.vs, 60), T = 3; let k = 0; this.act = null; this.crouch = this.rear = 0; this.zones.forEach((z) => { if (z.k !== 'orb') { z.on = 0; z.dead = 1; } });
    const q = this.perch(Math.max(far || 0, p.s + v * T + 850 + Math.max(0, n - 1) * 1000 + RING.d[2]), pathX(p.s + 2600) * 0.4); this.bound(q.s, q.x, T, 900);
    for (const r of this.rings) if (r.on) { r.s = p.s + v * T + 850 + 1000 * k; r.x = clamp(pathX(r.s) * 0.8 + RING.dx[r.i], -300, 300); r.g = height(r.x, r.s); r.up = 0; r.late = T * 0.45 + k * 0.4; k++; } }
  // the gate slams, his heads come up one by one, he gets up and the rings stand up out of the ground
  waking(p, dt) {
    const t = this.T; this.anim = 'wake'; this.life = lerp(0.25, 1, ease((t - 0.7) / 2));
    for (let i = 0; i < 3; i++) { const at = 0.7 + [0, 0.7, 1.4][i]; if (t >= at && this.slT[i] > 0) { this.slT[i] = 0; this.e('wd_eye', { i, ...this.mark(140) }); } this.aw[i] += ((t >= at ? 1 : 0) - this.aw[i]) * ex(dt, 2.4); }
    for (const r of this.rings) { const k = ease((t - 3 - r.i * 0.3) / 1.1); if (k > 0 && r.up === 0) this.e('wd_rise', { x: r.x, y: r.g, s: r.s, i: r.i }); r.up = Math.max(r.up, k); }
    if (t > 3.9 && this.roar > 6) { this.roar = 0; this.e('wd_roar', this.mark(140)); this.e('wd_tear', this.mark(140)); }
    if (t > 6.6) { this.st = 'fight'; this.next = this.see ? 1e9 : 0.5; this.anim = 'stand'; this.aT = 0; }
  }
  fight(p, dt) {
    const B = this.b; if (this.hop) return; const a = this.act, dw = B.s - p.s, r = this.rings.find((o) => o.on), rd = r ? r.s - p.s : 1e9;
    if (!this.see && dw < NEAR && (!a || a.ph === 0 || dw < 900) && !(a && a.k === 'pounce')) { this.retreat(p); return; }
    if (a) { if (this['u' + a.k](a, p, dt) === true) { this.act = null; this.anim = 'stand'; this.aT = 0; this.next = [0.7, 0.4, 0.2][this.stage] * (this.chill ? 1.6 : 1); } return; }
    if (this.see || this.over) return; this.next -= dt; if (this.next > 0) return;
    if (rd < 330 && rd > -40) { this.next = 0.2; this.anim = 'brace'; return; } // the last stretch to a ring is yours: he braces on his chains and the ring burns brighter
    if (this.stage > 0 && !this.poured) { this.schest(p); return; } // the first thing he does when you have hurt him: he opens his chest
    const can = ['orbs', 'breath', 'slam', 'tri']; if (this.stage > 0) can.push('lash'); if (this.stage === 2) { can.push('tri'); if (!this.leapt && rd > 480) can.splice(0, 9, 'pounce'); } // with one head left the first thing he does is come for you himself
    const last = this.lastK; let k = can[Math.floor(Math.random() * can.length)]; if (k === last && can.length > 1) k = can.find((x) => x !== last); if (this.begin(k, p)) this.lastK = k;
  }
  // ---- the moves. Each has ph 0 (the warning), then 1 (it comes), then it ends
  lead(p, T) { return { x: clamp(p.x + p.vx * T * 0.35, -420, 420), s: p.s + Math.max(p.vs, 40) * T }; }
  // fire balls lobbed high, each coming down on a ring of light already on the ground where it will land
  sorbs(p) { const n = this.chill ? 2 : [3, 4, 5][this.stage]; this.act = { k: 'orbs', t: 0, ph: 0, n, i: 0, W: TELL.orbs }; this.anim = 'orbs'; this.aT = 0; this.e('wd_charge', { T: TELL.orbs, ...this.mark(140) }); }
  uorbs(a, p, dt) { a.t += dt; const lit = this.heads(); for (const i of lit) this.heat[i] = Math.max(this.heat[i], ease(a.t / a.W));
    if (a.ph === 0) { if (a.t >= a.W) { a.ph = 1; a.t0 = a.t; } return false; }
    // each one is lobbed at where you are when it leaves, so you are clear of it as long as you keep moving
    const gap = [0.5, 0.44, 0.38][this.stage]; while (a.i < a.n && a.t - a.t0 >= a.i * gap) { const h = lit[a.i % lit.length], T = (this.chill ? 2.8 : 2.4) - 0.05 * this.stage, tx = clamp(p.x + (a.i ? 0 : rnd(-4, 4)), -430, 430), ts = p.s + Math.max(p.vs, 40) * T + rnd(-15, 15);
      const o = { h, t: 0, T, x: tx, s: ts, g: height(tx, ts), R: this.chill ? 24 : 30, boom: 0, px0: p.x }; a.i++; this.zones.push({ k: 'orb', x: tx, s: ts, r: o.R, t0: 0, life: T, o }); if (!this.see && !this.way(p)) { this.zones.pop(); continue; } this.orbs.push(o); this.jaw[h] = 1; this.e('wd_fire', { ...this.mark(140), i: a.i, h }); }
    return a.i >= a.n && a.t - a.t0 > a.n * gap + 0.6; }
  // breath: one head drops, its throat lights, the ground where the fire will fall lights, then it pours out for a while
  sbreath(p) { const lit = this.heads(), h = lit[Math.floor(Math.random() * lit.length)], W = TELL.breath * (this.chill ? 1.3 : 1), v = Math.max(p.vs, 40), L = this.lead(p, W + 1.2), z = { k: 'fire', x: this.rim(L.x, this.chill ? 30 : 38), s: L.s, r: this.chill ? 30 : 38, ls: Math.min(150, v * 0.6), on: 0, t0: 0, life: W + 1.6, warm: W }; this.zones.push(z); this.act = { k: 'breath', t: 0, ph: 0, h, W, z }; this.anim = 'breath'; this.aT = 0; this.bh = h; this.e('wd_rear', { ...this.mark(140), W }); }
  ubreath(a, p, dt) { a.z.s = Math.max(a.z.s, a.ph ? a.z.s : 0); a.t += dt; this.heat[a.h] = Math.max(this.heat[a.h], ease(a.t / a.W)); this.jaw[a.h] = a.ph ? 1 : 0.25 * ease(a.t / a.W); if (a.ph === 0) { if (a.t >= a.W) { a.ph = 1; a.z.on = 1; this.e('wd_breath', { ...this.mark(140), h: a.h, x: a.z.x, s: a.z.s }); } return false; } if (a.t > a.W + 1.5) { a.z.on = 0; return true; } return false; }
  // all the heads he has left at once: each lights a lane of ground from him to you, then rakes it with fire. Between two lanes you are clear.
  // When there is only one head it does it three times running, each time where you will be
  lane(p, x, W, h) { const z = { k: 'line', fire: 1, h, x: this.rim(clamp(x, -430, 430), 19), s: p.s + Math.max(p.vs, 40) * 0.35, s1: Math.min(this.b.s - FEET.f - 200, p.s + 1500), r: 19, on: 0, t0: 0, life: W + 0.75, warm: W }; this.zones.push(z); return z; }
  stri(p) { const lit = this.heads(), W = (lit.length > 1 ? TELL.tri : TELL.one) * (this.chill ? 1.3 : 1), L = this.lead(p, W), sd = Math.random() < 0.5 ? -1 : 1, D = 96; this.act = { k: 'tri', t: 0, ph: 0, W, n: lit.length > 1 ? 1 : 3, i: 1, h: lit[0], zs: lit.length > 1 ? [...lit].sort((a, b) => a - b).map((h, i, l) => this.lane(p, L.x + (l.length === 3 ? (i - 1) * D : i ? D * sd * (l[0] < l[1] ? 1 : -1) : 0), W, h)) : [this.lane(p, L.x, W, lit[0])] };
    this.anim = 'tri'; this.aT = 0; this.e('wd_tri', { ...this.mark(140), W }); }
  utri(a, p, dt) { a.t += dt; if (a.i < a.n && a.t >= a.i * 1.7 + (a.late || 0)) { const z = this.lane(p, this.lead(p, a.W).x, a.W, a.h); if (!this.see && !this.way(p)) { this.zones.pop(); a.late = (a.late || 0) + 0.15; if (a.late > 1.5) a.n = a.i; return false; } a.i++; a.zs.push(z); this.e('wd_rear', { ...this.mark(140), W: a.W }); }
    let live = a.i < a.n; for (const z of a.zs) { if (z.t0 < z.warm) { this.heat[z.h] = Math.max(this.heat[z.h], ease(z.t0 / z.warm)); live = true; } else if (z.t0 < z.warm + 0.6) { if (!z.lit) { z.lit = 1; z.on = 1; a.ph = 1; if (z === a.zs[0] || a.n > 1) this.e('wd_breath', { ...this.mark(140), h: z.h, x: z.x, s: z.s }); } this.heat[z.h] = 1; this.jaw[z.h] = 1; live = true; } else z.on = 0; } return !live && a.t > a.W + 0.9; }
  // the chain: lifted and brought down along your line. Where it will fall glows first
  slash(p) { const lit = this.heads(), h = lit[Math.floor(Math.random() * lit.length)], W = TELL.lash * (this.chill ? 1.3 : 1), L = this.lead(p, W), z = { k: 'line', x: this.rim(L.x, 18), s: p.s + Math.max(p.vs, 40) * 0.5, s1: Math.min(this.b.s - FEET.f - 200, p.s + 1500), r: 18, on: 0, t0: 0, life: W + 0.9, warm: W }; this.zones.push(z); this.act = { k: 'lash', t: 0, ph: 0, h, W, z }; this.anim = 'lash'; this.aT = 0; this.e('wd_warn', this.mark(140)); }
  ulash(a, p, dt) { a.t += dt; this.taut = Math.max(this.taut, ease(a.t / a.W)); if (a.ph === 0) { if (a.t >= a.W) { a.ph = 1; a.z.on = 1; this.e('wd_lash', { x: a.z.x, s: (a.z.s + a.z.s1) / 2, y: height(a.z.x, a.z.s), len: a.z.s1 - a.z.s }); } return false; } if (a.t > a.W + 0.7) { a.z.on = 0; return true; } return false; }
  // up on his hind legs, forepaws lit, then down: the ground breaks and lava rolls at you. It is only so wide, and only so tall
  // where it will run is lit from the moment he sinks back to rise, and one end of it is always near you
  sslam(p) { const W = TELL.slam * (this.chill ? 1.3 : 1), r = this.chill ? 120 : 150, c = p.x + p.vx * 0.5, sd = Math.abs(c) > 200 ? Math.sign(c) : Math.random() < 0.5 ? -1 : 1, z = { k: 'way', x: clamp(c + sd * rnd(45, 80), -470, 470), s: p.s + Math.max(p.vs, 40) * 2, s1: Math.min(this.b.s - FEET.f - 40, p.s + 1500), r, on: 0, t0: 0, warm: W, life: W + 7 }; this.zones.push(z); this.act = { k: 'slam', t: 0, ph: 0, W, z }; this.anim = 'rear'; this.aT = 0; this.e('wd_warn', this.mark(140)); }
  uslam(a, p, dt) { a.t += dt; const B = this.b; if (a.ph === 0) { { const u = a.t / a.W; this.rear = ease((u - 0.2) / 0.55) * (0.92 + 0.08 * ease((u - 0.75) / 0.25)); this.coil = ease(u / 0.16) * (1 - ease((u - 0.16) / 0.2)); } if (a.t >= a.W) { a.ph = 1; this.rear = 0; this.slam = 1; this.anim = 'slam'; this.aT = 0; const s = B.s - FEET.f - 40, H = this.chill ? 22 : 30 + 3 * this.stage, TT = this.chill ? WAVE + 0.6 : WAVE; this.flood = { x: a.z.x, src: s, f: s, w: 100, W: a.z.r, z: a.z, v: Math.max(160, (s - p.s) / TT - p.vs), H, t: 0, k: 1, cut: 0, by: false }; this.e('wd_slam', { x: B.x, s, y: height(B.x, s) }); } return false; } return a.t > a.W + 2.6; }
  // the pounce: he crouches, his shadow falls over you, and the whole of him leaves the ground and comes down with you under him. One forepaw is meant for you: where each will
  // land is lit. Then he goes on over your head to stand in front of you again, and you fly out between his legs
  spounce(p) { const W = TELL.pounce * (this.chill ? 1.25 : 1), F = 2.1, L = this.lead(p, W + F), sd = Math.abs(L.x) > 180 ? -Math.sign(L.x) : Math.random() < 0.5 ? -1 : 1, x = L.x + sd * (FEET.x - 55), zs = [-1, 1].map((k) => { const z = { k: 'paw', x: x + k * FEET.x, s: L.s + 30, r: 110, on: 0, t0: 0, life: W + F + 0.3, warm: W + F }; this.zones.push(z); return z; });
    this.leapt = 1; this.act = { k: 'pounce', t: 0, ph: 0, W, F, x, s: L.s + 30 + FEET.f, zs }; this.anim = 'crouch'; this.aT = 0; this.e('wd_crouch', { ...this.mark(140), W }); }
  upounce(a, p, dt) { a.t += dt; this.crouch = ease(a.t / a.W); if (a.ph === 0) { if (a.t >= a.W) { a.ph = 1; this.crouch = 0; this.bound(a.s, a.x, a.F, 1000, () => { for (const z of a.zs) { z.on = 1; this.e('wd_crash', { x: z.x, s: z.s, y: height(z.x, z.s) }); } a.ph = 2; a.t2 = 0; }, true); } return false; }
    if (a.ph === 2) { a.t2 += dt; if (a.t2 > 0.2) for (const z of a.zs) z.on = 0; if (a.t2 > 0.75) { this.retreat(p); return false; } } return false; }
  // his chest: the pelt parts, the bars of the furnace behind it drop like an old gate, and lava pours out of him and floods the land between you.
  // It fills the low ground and runs round the high. The heat runs ahead of it and holds you up: stay off the dive, or keep to the crests, and it passes under you
  schest(p) { const W = TELL.chest * (this.chill ? 1.25 : 1); this.poured = 1; this.act = { k: 'chest', t: 0, ph: 0, W }; this.anim = 'chest'; this.aT = 0; this.e('wd_chest', { ...this.mark(80), W }); }
  uchest(a, p, dt) { a.t += dt; const B = this.b; this.openT = a.t < a.W + 5.8 ? ease(a.t / (a.W * 0.9)) : 0; if (a.ph === 0 && a.t >= a.W) { a.ph = 1; this.e('wd_pour', { x: B.x, s: B.s - FEET.f - 90, y: B.g }); } if (a.ph === 1 && !a.ran) { if (a.t >= a.W + 1.5) { a.ran = 1; const src = B.s - FEET.f - 90, v = Math.max(260, (src - p.s) / (this.chill ? 4 : 3.4) - p.vs), n = 150, sA = src - 40 * n, m = new Float32Array(n + 8);
        for (let i = 0; i < m.length; i++) { let h = 0, c = 0; for (let x = -240; x <= 240; x += 80) for (let d = -160; d <= 160; d += 80) { h += height(x, sA + i * 40 + d); c++; } m[i] = h / c; }
        this.sea = { t: 0, src, f: src, v, m, sA, n, cool: 0, k: 1, end: Math.min(p.s - 900, src - 2500), out: 0 }; } return false; } return a.t > a.W + 6.6; }
  // where the top of the lava is at s, or far below everything where there is none
  lava(s) { const L = this.sea; if (!L || s > L.src + 60 || s < L.f) return -1e4; const u = clamp((s - L.sA) / 40, 0, L.n + 6), i = Math.floor(u), m = L.m[i] + (L.m[Math.min(L.n + 7, i + 1)] - L.m[i]) * (u - i), since = (s - L.f) / L.v; return m + 4 - 75 * (1 - ease(since / 1.5)) - 95 * ease(L.out); }
  seaStep(p, dt) { this.open += ((this.openT || 0) - this.open) * ex(dt, 3.4); if (this.st !== 'fight') this.openT = 0; const L = this.sea; if (!L) return; L.t += dt; if (L.f > L.end) L.f = Math.max(L.end, L.f - L.v * dt); if (this.stage > 1 || this.st !== 'fight') L.t = Math.max(L.t, 6.8);
    L.cool = clamp((L.t - 6.2) / 2.6, 0, 1); L.out = clamp((L.t - 7.4) / 4, 0, 1); if (L.t > 11.6) { this.sea = null; return; } if (this.see || this.over) return;
    const y = this.lava(p.s), near = this.lava(p.s + 260), hot = L.cool < 0.6; if (!hot) return; const top = Math.max(y, near, height(p.x, p.s) - 20);
    // the heat: it reaches ahead of the lava, and it bears you up unless you are diving
    if (near > -9e3 && p.y < top + 34 && !p.fall) { p.vy += (Math.min(46, top + 40 - p.y) * 1.5 - p.vy * 0.6) * Math.min(1, dt * 5) + 26 * dt; if (p.grounded && p.vy > 6) { p.grounded = false; p.y += 0.6; } }
    if (y > height(p.x, p.s) - 1 && p.y < y + 2.5) { this.strike(p, 'lava', p.x - 1); p.y = Math.max(p.y, y + 2.5); p.vy = Math.max(p.vy, 26); p.grounded = false; } }
  // a ring has gone: he staggers and roars, the bar loses a third, and he is angrier for it
  ssnap(p, r) { this.zones.forEach((z) => { z.on = 0; z.dead = 1; }); this.flood && (this.flood.cut = 1); this.orbs.forEach((o) => { o.boom = o.boom || 0.001; o.quiet = 1; }); this.roar = 0; this.act = { k: 'snap', t: 0, ph: 0, r }; this.anim = 'reel'; this.aT = 0; }
  usnap(a, p, dt) { a.t += dt; if (a.t > 1.1 && a.ph === 0) { a.ph = 1; this.anim = 'roar'; this.aT = 0; this.roar = 0; this.e('wd_roar', this.mark(140)); } return a.t > 3; }
  heads() { const o = [0, 1, 2].filter((i) => this.slT[i] < 0.5); return o.length ? o : [1]; }
  // the rings: up on the ground, burning. Dragged after him on their chains when he bounds. Fly through one and it bursts
  ringStep(p, dt) {
    const B = this.b; if (!B) return; const pp = this.pp;
    for (const r of this.rings) { if (!r.on) { r.gone += dt; continue; } if (r.late > 0) { r.late -= dt; if (r.late <= 0) this.e('wd_rise', { x: r.x, y: r.g, s: r.s, i: r.i }); } else if (this.st === 'fight') r.up = Math.min(1, r.up + dt / 1.1);
      r.v *= Math.exp(-dt * 4); r.g += (Math.max(height(r.x, r.s), this.lava(r.s) + 4) - r.g) * ex(dt, 6); r.k += ((this.st === 'fight' || this.st === 'wake' ? 1 : 0.3) - r.k) * ex(dt, 2);
      if (this.st !== 'fight' || !pp || this.see) continue; const cy = r.g + RING.H;
      if (pp.s < r.s && p.s >= r.s) { const dx = p.x - r.x, dy = p.y - cy; if (dx * dx + dy * dy < (RING.R - 4) ** 2 * (this.chill ? 1.5 : 1)) { this.burst(r, p); break; } else { r.miss++; this.e('wd_miss', { x: r.x, s: r.s, y: cy }); this.again(p); break; } }
      // the ring draws you a little, the way a gate does, once you are lined up with it
      const ds = r.s - p.s; if (ds > 0 && ds < 260 && Math.abs(p.x - r.x) < 110 && !p.ride) { const k = 1 - ds / 260; p.vx += clamp(r.x - p.x, -40, 40) * 1.6 * k * dt; const need = (cy - p.y) / Math.max(0.5, ds / Math.max(60, p.vs)); if (Math.abs(need) > 3) { p.vy += clamp(need - p.vy, -60, 60) * 2.2 * k * dt; if (p.grounded && need > 6) { p.grounded = false; p.y += 0.5; } } } }
  }
  // you went by a ring: it goes down behind you and they all come up again ahead, and he makes room if he has to
  again(p) { let k = 0; const on = this.rings.filter((o) => o.on), need = p.s + 1000 + 1000 * (on.length - 1) + RING.d[2]; if (need > this.b.s + 60) { this.retreat(p, need); return; } for (const o of on) { o.s = Math.max(p.s + 1000 + 1000 * k, this.b.s - RING.d[o.i]); o.x = clamp(pathX(o.s) * 0.8 + RING.dx[o.i], -300, 300); o.g = height(o.x, o.s); o.up = 0; o.late = 0.3 + 0.4 * k; k++; } }
  // the first times, the chain only cracks: he staggers, and the ring comes up out of the ground again further on, with him awake and angrier
  crack(r, p) { r.n = (r.n || 0) + 1; this.hitT = 0.75; this.rage = Math.min(3, this.hits + r.n * 0.3); p.inv = Math.max(p.inv, 1.0); p.boost = Math.max(p.boost || 0, 0.8); p.water = Math.min(1, (p.water || 0) + 0.3); this.e('wd_crack', { n: r.n, x: r.x, y: r.g + RING.H, s: r.s, h: RING.head[r.i] }); this.next = Math.min(this.next, 0.3); this.again(p); }
  burst(r, p, now) { if (!now && (r.n || 0) + 1 < (this.chill ? 2 : LINKS)) { this.crack(r, p); return; } if (this.wound > 0) this.wound--; r.on = false; r.burst = 1; const h = RING.head[r.i]; this.hits++; this.stage = Math.min(2, this.hits); this.slT[h] = 1; this.hitT = 1; this.rage = this.hits; p.inv = Math.max(p.inv, 1.6); p.boost = Math.max(p.boost || 0, 1.2); p.water = Math.min(1, (p.water || 0) + 0.4);
    this.e('wd_hit', { n: this.hits, x: r.x, y: r.g + RING.H, s: r.s, h }); this.log.push(['ring', r.i, +p.t?.toFixed?.(2)]); if (this.hits >= 3) this.win(p); else this.ssnap(p, r); }
  // three rings gone: the last head goes dark, and the chain to his gate drags him down into the ground, which opens under him
  win(p) { this.st = 'beaten'; this.T = this.see ? 0 : -0.6; this.act = null; this.hop = null; this.wait = null; this.orbs.forEach((o) => { o.boom = o.boom || 0.001; }); if (this.flood) this.flood.cut = 1; this.zones.forEach((z) => { z.on = 0; z.dead = 1; }); this.slT = [0, 0, 0]; this.sl = [0, 0, 0]; this.aw = [1, 1, 1]; this.anim = this.see ? 'fall' : 'reel'; this.aT = 0; this.e('wd_sleep', this.mark(140)); }
  beaten(p, dt) { const t = this.T, B = this.b, G = this.gate; if (t < 0) return; if (t - dt < 0) { this.anim = 'fall'; this.aT = 0; } this.life += (0.1 - this.life) * ex(dt, 0.8); if (t > 4) this.aw = this.aw.map((v) => v * Math.exp(-dt * 1.1)); this.pit = ease((t - 2.2) / 1.6); this.taut = t > 2.4 && t < 8 ? 1 : Math.max(0, this.taut - dt); this.shed = clamp((t - 3.2) / 5.2, 0, 1); if (t > 0.35 && t - dt <= 0.35) { this.roar = 0; this.e('wd_howl', this.mark(140)); }
    if (t > 3.5 && !this.see && p.s < G.s - 60) { p.boost = Math.max(p.boost, 0.3); if (p.vs < 190) p.vs += 34 * dt; } /* the wind of his fall carries you on to the gate */
    if (t > 3) { this.sink = ease((t - 3) / 5.4); if (t - dt <= 3) this.e('wd_drag', this.mark()); }
    if (t > 8 && !this.done) { this.done = true; G.want = 0; G.hold = true; this.e('wd_open', { x: G.x, s: G.s, y: height(G.x, G.s) }); }
    if (t > 8.4 && this.see) { /* the viewer keeps him under */ } }
  // fire balls in flight. Each lands on its own ring of light
  orbStep(p, dt) { this.orbs = this.orbs.filter((o) => { if (o.boom) { o.boom += dt; return o.boom < 1.3; } o.t += dt; if (o.t >= o.T) { o.boom = 0.001; const dx = p.x - o.x, ds = p.s - o.s, hit = dx * dx + ds * ds < o.R * o.R && p.y - o.g < 60; this.e('wd_boom', { x: o.x, y: o.g, s: o.s, d: Math.hypot(dx, ds), near: hit ? 1 : 0 }); if (hit) this.strike(p, 'orb', o.x, o); } return true; }); }
  // the lava from his forepaws. It runs at you along the ground; over it or round its ends and you are clear
  spread(p, dt) { const f = this.flood; if (!f) return; f.t += dt; const was = f.f; f.f -= f.v * dt; f.w = Math.min(f.W, f.w + dt * 260); if (f.cut || f.f < p.s - 700 || f.t > 9) f.k = Math.max(0, f.k - dt * (f.cut ? 0.6 : 0.7)); if (f.k <= 0) { this.flood = null; return; }
    if (!f.by && was > p.s && f.f <= p.s) { f.by = true; if (f.z) f.z.life = f.z.t0; const low = p.y - height(p.x, p.s) < f.H, inside = Math.abs(p.x - f.x) < f.w * 0.95; this.e('wd_wave', { x: f.x, s: p.s, y: p.y, near: inside }); if (low && inside && f.k > 0.5) this.strike(p, 'flood', f.x); } }
  // lit ground: fire, the chain's line, the lunge's shadow. Each hurts only while it is on, and only low down
  zoneStep(p, dt) { for (const z of this.zones) { if (z.px0 == null) z.px0 = p.x; z.t0 += dt; if (!z.on || this.see) continue; const dx = p.x - z.x, up = p.y - height(p.x, p.s);
      if (z.k === 'fire') { const ds = (p.s - z.s) / z.ls; if (dx * dx / (z.r * z.r) + ds * ds < 1 && up < 48) this.strike(p, 'breath', z.x, z); }
      else if (z.k === 'line') { if (Math.abs(dx) < z.r && p.s > z.s - 20 && p.s < z.s1 && up < 40) this.strike(p, 'chain', z.x, z); }
      else if (z.k === 'paw') { const ds = p.s - z.s; if (dx * dx + ds * ds < z.r * z.r && up < 400) this.strike(p, 'lunge', z.x, z); } }
    this.zones = this.zones.filter((z) => z.t0 < z.life + 0.8); }
  // flying into him: his legs are as solid as towers. Between them there is all the room in the world
  near(p) { const B = this.b; if (!B || this.st !== 'fight' || this.see || B.air || this.hop || this.act?.k === 'pounce') return; const f = FEET; for (const [x, s] of [[-f.x, -f.f], [f.x, -f.f], [-f.x, f.h], [f.x, f.h]]) { const dx = p.x - B.x - x, ds = p.s - B.s - s; if (dx * dx + ds * ds < (9.5 * K) ** 2 && p.y - B.g < 60 * K) { this.strike(p, 'body', B.x + x); if (p.inv > 0) p.vx += (dx >= 0 ? 1 : -1) * 60; } } }
  strike(p, k, x, z) { if (this.see || p.inv > 0 || this.over) return; const c = this.chill; this.wound = c ? Math.min(2, this.wound + 1) : this.wound + 1; p.inv = c ? 2.6 : 1.9; p.ride = null; p.flow = 0; p.boost = 0; p.water *= 0.5; p.vio = 0; p.vs *= 0.85; p.vx += (p.x >= x ? 1 : -1) * 46; p.vy = Math.max(p.vy, 18); if (this.wound >= 3) { this.over = true; this.act = null; } this.log.push(['hit', k, +(p.t || 0).toFixed(2), z ? { dx: Math.round(p.x - z.x), r: z.r, age: +(z.t0 ?? z.t ?? 0).toFixed(2), x0: z.px0 != null ? Math.round(z.px0 - z.x) : null } : null]); this.e('slap', { n: this.wound, over: this.over, k }); }
  // what a pilot sees: every lit warning on the ground, where it is and how wide. For the autopilot and the tests
  danger() { const o = []; for (const z of this.zones) if (!z.dead && z.t0 < z.life) o.push(z); if (this.flood && this.flood.k > 0.5 && !this.flood.by) o.push({ k: 'wave', x: this.flood.x, s: this.flood.f, r: this.flood.w, v: this.flood.v }); for (const b of this.orbs) if (!b.boom) o.push({ k: 'orb', x: b.x, s: b.s, r: b.R }); return o; }
  // for the page that shows him on his own
  cmd(k, p) { if (this.st === 'off') return; if (this.st === 'sleep') { if (k !== 'sleep') { this.st = 'wake'; this.T = 0; this.gate.want = 1; this.e('wd_wake', this.mark()); } return; }
    if (k === 'lock') { this.gate.want = 1; this.gate.bv = 0; this.gate.bars = Math.min(this.gate.bars, 0.02); return; } if (k === 'open') { this.gate.want = 0; this.e('wd_open', { x: this.gate.x, s: this.gate.s, y: 0 }); return; }
    if (k === 'sleep') { if (this.st !== 'beaten') this.win(p); return; }
    if (this.st === 'beaten') { this.st = 'fight'; this.slT = [0, 0, 0]; this.aw = [1, 1, 1]; this.life = 1; this.sink = 0; this.pit = 0; this.shed = 0; this.poured = 0; this.leapt = 0; this.sea = null; this.done = false; this.gate.want = 1; this.rings = [0, 1, 2].map((i) => this.ringAt(i)); this.hits = 0; this.stage = 0; }
    if (this.st !== 'fight') return; this.act = null; this.hop = null; this.wait = null; this.crouch = this.rear = 0;
    if (k === 'snap') { const r = this.rings.find((o) => o.on); if (r) this.burst(r, p, 1); return; } if (k === 'bound') { const B = this.b, s = B.s; this.bound(s + 1100, B.x, 2.6, 420, () => this.bound(s, B.x, 2.6, 420)); return; }
    if (k === 'chest') this.sea = null; if (this['s' + k]) this['s' + k](p); }
  // a slow orbit round him, for the page that shows him on his own
  look(cam, dt) { if (!this.b) return; this.seeA += dt * 0.11; const B = this.b, c = { x: B.x, y: B.g + B.h + 84 * K, s: B.s }, a = this.seeA, y = Math.sin(a) * 1.1, d = (this.seeD || 3300) + 500 * Math.sin(a * 0.63), F = this.seeCam;
    if (F) { const yw = F.a + B.yaw; cam.x = c.x + Math.sin(yw) * F.d * Math.cos(F.e); cam.s = c.s - Math.cos(yw) * F.d * Math.cos(F.e); cam.y = Math.max(c.y + Math.sin(F.e) * F.d + (F.h || 0), height(cam.x, cam.s) + 6); cam.tx = c.x; cam.ty = c.y + (F.ty || 0); cam.ts = c.s; cam.roll = 0; cam.fov = F.fov || 40; return; } // a fixed view, for pictures
    cam.x = c.x + Math.sin(y) * d; cam.s = c.s - Math.cos(y) * d; cam.y = height(cam.x, cam.s) + 60 + 40 * Math.sin(a * 0.41) + (this.seeH || 0); cam.tx = c.x; cam.ty = c.y + 60; cam.ts = c.s; cam.roll = 0; cam.fov = 58; }
}
