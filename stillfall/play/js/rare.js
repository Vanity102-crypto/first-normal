// The rare ones: a few enormous things that are only sometimes there. Not bosses. Each one is here for a reason nothing else in the game has,
// and most of them can not be beaten, only met. This file decides whether you meet one, and when. What each one is lives in its own file.
// Rules: at most one in a world and never two worlds running late without one, never in a fight or on top of anything hard, never on a clock you could learn.
// Room for it is made when the course is laid out (lay), long before you get there. It comes once the flight has gone quiet, somewhere in a stretch, not at a spot.
// There is never a word on screen about any of this. They say what they are with sound, light and the way they move.
import { rng } from './course.js';
import { Fetch } from './fetch.js';

export const WHO = [Fetch]; // each: .id .world .span (how long it needs) .at (where its end may be, in metres into the world) .room(o, ctx) (true: this thing on the course must not be there)
const LOUD = { gate: 1, bounce: 1, hurt: 1, worm: 1, wormup: 1, tunnel: 1, cipher: 1, echo: 1, node: 1, aim: 1, beam: 1, jet: 0.5, clean: 0.35, lift: 0.5 }; // what makes it not quiet, and how much

export class Rare {
  constructor(save) { this.save = save; this.kinds = Object.fromEntries(WHO.map((K) => [K.id, new K()])); this.force = null; this.reset(); }
  reset() { this.on?.stop?.(); this.on = null; this.plans = []; this.busy = 0; this.ran = false; }
  // how likely: something you have never met comes most of the time, and is certain if the last world that could have had one had none. After that, now and then
  want(K) { const S = (this.save().rare ||= {}); if (this.force) return this.force === K.id; const met = S[K.id] || 0, p = met ? 0.22 : (S.dry || 0) >= 1 ? 1 : 0.7; const yes = Math.random() < p; S.dry = yes ? 0 : met ? S.dry || 0 : (S.dry || 0) + 1; return yes; }
  // called with every course as it is laid out. Gives it back with room made in it
  lay(items, world, s0, L, seed, o = {}) {
    this.plans = this.plans.filter((q) => q.s0 !== s0 && q.end > (o.from ?? -1e9)); if (o.not) return items; const R = rng(seed * 17 + 4242 + (Math.random() * 1e6 | 0));
    for (const id in this.kinds) { const k = this.kinds[id], K = k.constructor; if (K.world !== world || !this.want(K)) continue; const plan = k.plan(s0, L, R, items, o); if (!plan) continue; plan.k = k; plan.s0 = s0; this.plans.push(plan); return items.filter((q) => !K.room(q, plan)); }
    return items; }
  // everything that happens in the flight is told here first, so a quiet stretch can be told from a busy one
  hear(n, d, p) { const w = LOUD[n]; if (w) this.busy = Math.max(this.busy, 4.2 * w); this.on?.hear?.(n, d, p); }
  step(dt, c) {
    const p = c.p; this.busy = Math.max(0, this.busy - dt); c.save = this.save; const on = this.on; if (on) { on.step(dt, c); if (on.st === 'off') this.on = null; return; }
    if (!c.live) return; const q = this.plans[0]; if (!q || q.done) return; const s = p.s; if (s < q.from) { if (q.near) q.k.idle?.(dt, c, q); return; } if (s > q.last) { q.done = 1; q.k.missed?.(); return; }
    const hard = p.inv > 0.4 || p.ride || p.wind > 0 || p.worms?.length; if (hard || (this.busy > 0 && s < q.must)) return;
    q.done = 1; this.on = q.k; q.k.start(c, q); const S = this.save().rare; S[q.k.constructor.id] = (S[q.k.constructor.id] || 0) + 1; c.keep?.(); }
}
