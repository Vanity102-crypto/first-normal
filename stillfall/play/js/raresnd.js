// What the rare ones sound like (rare.js). There are no words for any of them, so this is half of how you understand them.
// While one is there the world's own music stops and leaves room. The players are the ones made for the Bakunawa and the bird (baksnd.js, pengsnd.js).
import { PengSnd } from './pengsnd.js';
const hz = (m) => 440 * 2 ** ((m - 69) / 12), rnd = Math.random;
export class RareSnd extends PengSnd {
  tick(rare, on) {
    const S = this.S, a = S.a; if (!a || a.state !== 'running') return; const f = on ? rare.on : null, m = f ? f.constructor.id : null; this.f = f; if (m === this.mode) return; const was = this.mode; this.mode = m; if (m == null) { S.over = null; S.next = a.currentTime + 1.2; S.step = 0; return; } S.over = () => this.sched(); this.n = 0; this.next = a.currentTime + 0.05; }
  play(t) { this[this.mode]?.(t, this.f, this.n++); }
  // ---- the Fetch. Your heart, and its. One low note under everything, and the same three notes you hear when you land well, very slow and five octaves down
  fetch(t, f, n) {
    const q = 60 / 50 / 2, R = 33, p = n % 8; if (!f || f.st === 'off') { this.next += q; return; } const w = f.st, near = w === 'come' ? Math.min(1, f.T / 5) : 1;
    if (w === 'broken') { if (n % 8 === 0 && f.Tb > 0.8) { this.pad(t, [R + 12, R + 19, R + 28, R + 31], q * 9, 0.040, 300, 2200); this.choir(t, [R + 36, R + 43, R + 40], q * 9, 0.020); } if (f.Tb > 1.2) this.pluck(t, R + 36 + [0, 7, 12, 16, 19, 24, 28, 31][Math.floor(rnd() * 8)], 0.018 + 0.02 * rnd()); this.next += q; return; }
    if (p === 0 || p === 1) this.drum(t, (p ? 0.12 : 0.22) * near, 40); // the heart
    if (p === 0) { this.sub(t, R - 12, q * 9, 0.13 * near); this.pad(t, [R, R + 1, R + 7], q * 9, 0.026 * near, 90, 260 + 300 * f.dark); }
    if (w === 'echo' && n % 16 === 10) this.erhu(t, [R + 15, R + 13, R + 12, R + 8][(n >> 4) % 4], q * 5, 0.022); if (f.dec === 1) { this.drum(t + q * 0.5, 0.10, 54); if (p % 2 === 0) this.bow(t, R + 12 + (p >> 1), q * 1.8, 0.035); }
    this.next += q; }
  ev(n, d, p) {
    const S = this.S; if (!S.a || S.a.state !== 'running') return; const t = S.a.currentTime + 0.01;
    if (n === 'xr_come') { S.swell('sine', 25, 47, t, 3.0, 8, 0.40, 80, 160); S.swell('sawtooth', 31, 40, t, 3.2, 7, 0.07, 60, 420); this.rush(t, 3.1, 0.50, 70, 620, 4.0); this.boom(t + 3.0, 0.35, 40); }
    else if (n === 'xr_settle') this.voice(t, 27, 5, 0.09, 0.8);
    // what you just heard yourself do, five octaves down
    else if (n === 'xr_fall') { this.rush(t, d.t, 0.42, 110, 900, 0.2); S.swell('sine', 80, 30, t, d.t, d.t + 0.6, 0.30, 220, 90); }
    else if (n === 'xr_slam') { const at = t + Math.min(0.55, d.d / 1500); this.boom(at, 0.95 * d.k, 52); S.hit(at, 0.5 * d.k, 90, 0.5, 5, 'lowpass'); S.hit(at + 0.1, 0.16, 1300, 0.5, 2.6); for (const [i, k] of [[0, 0], [1, 4], [2, 9]]) for (const dt of [0, 5]) S.osc('sine', hz(33 + k), at + 0.05 + i * 0.32, 0.03, 5, 0.10, [S.fx, S.rev], dt); for (let i = 0; i < 10; i++) S.hit(at + 0.3 + rnd() * 2.6, 0.10 * rnd(), 200 + rnd() * 900, 3, 0.25); }
    else if (n === 'xr_jet') { S.breath(t, 0.30 + 0.2 * d.k, 45, 260, 4.2, 0.24, 0.45); S.deep(t, 0.36, 24, 36, 3.6, 0.3); } else if (n === 'xr_roll') { this.rush(t, 0.8, 0.40, 90, 520, 1.1); S.swell('sine', 52, 34, t, 0.8, 1.9, 0.24, 160, 90); }
    else if (n === 'xr_line') { if (d.on) S.swell('triangle', 55, 110, t, 4.6, 5, 0.10, 200, 2400); }
    else if (n === 'xr_break') { this.shatter(t, 0.75, true); S.knock(t, 60, 0.8, 0.8, 1200); S.hit(t, 0.7, 5000, 0.4, 2.8, 'highpass'); S.hit(t + 0.05, 0.5, 700, 0.5, 2.2); this.boom(t + 0.03, 1.0, 66); for (let i = 0; i < 60; i++) S.osc('sine', 900 + rnd() * 5200, t + 0.2 + rnd() ** 0.7 * 7, 0.001, 0.2 + rnd() * 0.9, 0.022 * rnd(), [S.fx, S.rev]); this.voice(t + 0.1, 41, 5, 0.12, 0.5); for (let i = 0; i < 8; i++) S.hit(t + 4 + rnd() * 5, 0.22 * rnd(), 240 + rnd() * 500, 1, 0.8); }
    else if (n === 'xr_thru') { S.breath(t, 0.34, 160, 1500, 3.6, 0.22, 0.4); S.glow(t, [0, 4, 7, 11, 14], 0.045, 4.5, 0.22, 0.05); } else if (n === 'xr_knock') { S.knock(t, 90, 0.5, 0.4, 900); S.hit(t, 0.3, 300, 0.6, 0.5, 'lowpass'); } else if (n === 'xr_leave') this.voice(t, 30, 8, 0.12, 1.4); }
}
