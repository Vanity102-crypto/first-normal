// The things the later shapes of the droplet ask for (medals.js FORMS), counted as you fly and kept in save.st.
// Only flights you fly yourself count, never the autopilot on the title screen. Every number only ever goes up, so nothing earned is lost.
//   km       how far you have flown, all told
//   bounce   most creatures bounced off in one run
//   endless  longest single flight in endless
//   ride     longest time on one sky whale
//   deep     deepest you have been in Fathom, in metres under the top of the water
//   rolls    most rings in a row you rolled through. A ring you flew through without rolling, or flew past close by, starts it again
//   air      worlds flown from their start to their end without touching the ground once. airF: the most of one you managed
//   wolf     fewest times you were hit in a fight with the Cinder wolf that you won
import { WORLDS, DEEP } from './worlds.js';
const WARD = WORLDS.findIndex((w) => w.name === 'Cinder'); // where the wolf is
export class Feats {
  // g() hands over the game as it is now: { p, world, mode, auto, drift, run, s0, len, items, cur }
  constructor(save, store, medals, g) { this.save = save; this.store = store; this.medals = medals; this.g = g; save.st ||= {}; this.streak = 0; this.seen = new Set(); this.rideT = 0; this.endT = 0; this.run = null; this.dirty = 0; this.wdHit = 0; this.leg = null; }
  live() { const g = this.g(); return g.mode === 'play' && !g.auto && g.p ? g : null; }
  up(k, v) { const st = this.save.st; if (v > (st[k] || 0)) { st[k] = v; this.dirty = 1; } }
  // a new world starts under you: by launching into it, or crossing into it through a portal
  enter(w) { const g = this.g(); this.seen.clear(); if (w === WARD) this.wdHit = 0; this.leg = g.p ? { w, s: g.p.s, full: g.p.s - g.s0 < 80, touch: false } : null; }
  // the end of a world you flew all of. done comes before the next one starts
  done(w) { const g = this.live(), L = this.leg; if (!g || !L || L.w !== w) return; if (L.full && !L.touch) { this.save.st.air = (this.save.st.air || 0) + 1; this.up('airF', 1); this.dirty = 1; } this.flush(); }
  // a fight or a place, won
  won(k) { if (k !== 'warden' || !this.live()) return; const st = this.save.st; st.wolf = Math.min(st.wolf ?? 99, this.wdHit); this.dirty = 1; if (this.wdHit === 0) this.medals.earn('unhurt'); this.flush(); }
  // the same reports main.js gets
  on(n, d) {
    const g = this.live(); if (!g) return; const p = g.p;
    if ((n === 'slap' || n === 'hurt') && g.world === WARD) this.wdHit++;
    if (n === 'gate' && d) { this.seen.add(d); if (p.roll > 0) { this.streak++; this.up('rolls', this.streak); } else this.streak = 0; }
  }
  tick(dt) {
    const g = this.live(); if (!g) { this.rideT = 0; return; } const p = g.p, st = this.save.st;
    if (g.run !== this.run) { this.run = g.run; this.endT = 0; }
    const k0 = Math.floor(st.km || 0); st.km = (st.km || 0) + Math.max(0, p.vs || 0) * dt / 1000; if (Math.floor(st.km) > k0) this.dirty = 1;
    if (g.run) this.up('bounce', g.run.bounce || 0);
    if (g.drift) { this.endT += dt; this.up('endless', Math.floor(this.endT)); }
    this.rideT = p.ride ? this.rideT + dt : 0; this.up('ride', Math.floor(this.rideT * 10) / 10);
    if (g.world === DEEP && p.y < 0) this.up('deep', Math.floor(-p.y));
    const L = this.leg; if (L && L.w === g.world && !L.touch) { if (p.grounded) { L.touch = true; if (L.full) this.up('airF', Math.min(0.99, (p.s - L.s) / Math.max(1, g.len))); } }
    // rings you flew past close by without going through break the run of rolls
    const it = g.items; for (let i = Math.max(0, (g.cur?.i || 0) - 40); i < it.length; i++) { const o = it[i]; if (o.s > p.s - 4) break; if (o.t !== 'gate' || this.seen.has(o)) continue; this.seen.add(o); if (o.on && Math.abs(o.x - p.x) < 60 && p.s - o.s < 60) this.streak = 0; }
    if (this.dirty && (this.t = (this.t || 0) + dt) > 5) this.flush();
  }
  flush() { this.t = 0; if (!this.dirty) return; this.dirty = 0; this.store(); }
}
