// What happens as you pass a place in a level somebody made: the light turns into the light it ends with, a clap of thunder, or other music.
// Nothing stands there and nothing is written. main.js asks once a frame. Starting partway in, whatever changed the light or the music before that has already happened.
const KEEP = { q: 1, a: 1 };
export class Moments {
  constructor() { this.w = null; }
  reset(w, s) { this.w = w; this.L = (w.made?.things || []).filter((t) => 'qha'.includes(t[0])).map((t) => ({ k: t[0], x: t[1], s: t[2], z: t[4], a: t[5], done: false })).sort((a, b) => a.s - b.s); this.turn = this.L.some((o) => o.k === 'q') ? 0 : null; this.tune = null; this.claps = []; for (const o of this.L) if (o.s < s - 1) { o.done = true; if (KEEP[o.k]) this.go(o, null); if (o.k === 'q') this.turn = 1; } }
  go(o, c) { if (o.k === 'a') this.tune = Math.min(10, Math.floor(o.a / 27.3)); else if (o.k === 'h' && c) for (let i = 0; i < Math.round(2 + 2 * o.z); i++) this.claps.push([i * (0.16 + 0.32 * Math.random()), o]); }
  // c: { w, at: how far along you are, p, dt, V, live }
  step(c) {
    if (c.w !== this.w || c.at < (this.last ?? 0) - 400) this.reset(c.w, c.at); this.last = c.at; let on = false;
    for (const o of this.L) { if (!o.done && c.live && c.at >= o.s) { o.done = true; this.go(o, c); } if (o.k === 'q' && o.done) on = true; }
    if (this.turn != null && on) this.turn = Math.min(1, this.turn + c.dt / 7);
    for (const q of this.claps) { q[0] -= c.dt; if (q[0] <= 0) { const p = c.p, s = p.s + 220 + Math.random() * 420, x = p.x + (Math.random() - 0.5) * 420 * q[1].z, V = c.V; V.strike(x, s, 640, c.soft ?? 1); V.onFlash?.(s - p.s, x, s); q[0] = null; } } if (this.claps.length) this.claps = this.claps.filter((q) => q[0] != null);
    return this.turn == null ? null : 0.22 + 0.56 * this.turn; } // what V.render takes for how far along the light is
}
