// What Klin sounds like, and the music you fight him to. The players are the Bakunawa's (baksnd.js) with an organ and a rack of clock bells added.
// It is a sea song in twelve to the bar, sung by people a very long way from any sea: a stamp, a haul, and a tune that climbs. Each world you break adds a player.
// Inside a world everything falls away but the heart and the clock, and the clock runs faster the further you have got. When the face comes apart the tune comes back in the major, slow, with everyone in it.
// The sounds do the telling: a lamp or a core calls to you, faster the nearer you are, and everything that can hurt you rises until the moment it does.
import { BakSnd } from './baksnd.js';
const hz = (m) => 440 * 2 ** ((m - 69) / 12), R = 37, rnd = Math.random; // C sharp
const CH = [[0, 7, 12, 15], [-2, 5, 10, 14], [-4, 3, 8, 12], [-5, 2, 7, 11]], CM = [[0, 7, 12, 16], [-3, 4, 9, 12], [5, 12, 17, 21], [-5, 2, 7, 11]];
// the tune: [how far over the root, how many twelfths of a bar]
const TUNE = [[12, 3], [12, 2], [14, 1], [15, 3], [12, 3], [17, 3], [15, 2], [14, 1], [10, 6], [12, 3], [15, 2], [17, 1], [19, 3], [20, 3], [19, 6], [14, 3], [11, 3]], LEN = TUNE.reduce((x, y) => x + y[1], 0), MAJ = { 15: 16, 20: 21, 10: 11 };
const DR = [[0, 6], [0, 5, 6], [0, 3, 5, 6, 9, 11], [0, 2, 3, 5, 6, 8, 9, 11]], BELL = [24, 31, 27, 36, 31, 27, 26, 31, 29, 34, 31, 26];
export class KlinSnd extends BakSnd {
  tick(b, on) {
    const S = this.S, a = S.a; if (!a || a.state !== 'running') return; this.b = b; const m = !on || b.over ? null : { rise: 'rise', war: 'war', cut: 'war', world: 'heart', burst: b.T < 0.9 ? 'heart' : 'war', dive: 'fall', eye: 'heart' }[b.st] ?? (b.st === 'free' && b.T < 26 ? 'free' : null), t = a.currentTime + 0.05;
    // the lock calls
    if (on && !b.over) { let g = b.Q.on && b.Q.s > b.p.s ? b.Q : null; for (const o of b.nodes) if (!o.hit && o.s > b.p.s && (!g || o.s < g.s)) g = o; const D = g ? g.s - b.p.s : 1e9; if (D < 700 && t > (this.call || 0)) { const k = 1 - D / 700; this.call = t + 0.62 - 0.46 * k; for (const [n, v] of [[73, 1], [80, 0.5], [85, 0.25]]) S.osc('sine', hz(n), t, 0.003, 0.30, (0.030 + 0.055 * k) * v, [S.fx, S.rev]); } }
    if (b.rung !== this.rung) { if (this.mode === 'war' && b.rung > (this.rung || 0)) this.crash(t + 0.02, 0.07); this.rung = b.rung; } if (m === this.mode) return; const was = this.mode; this.mode = m; if (m == null) { S.over = null; S.next = a.currentTime + 0.3; S.step = 0; return; }
    S.over = () => this.sched(); this.n = 0; this.next = t + (m === 'free' ? 0.3 : 0.02); if (m === 'war' && was === 'rise') this.crash(t, 0.12); }
  organ(t, ns, d, v) { const S = this.S, a = S.a, g = this.env(t, 0.05, d * 0.9, 0.25, v, [this.m, this.r]); for (const n of ns) for (const [k, w] of [[0.5, 0.5], [1, 1], [2, 0.6], [3, 0.28], [4, 0.24], [6, 0.10], [8, 0.08]]) { const f = hz(n) * k; if (f > 6000) continue; const o = a.createOscillator(), x = a.createGain(); o.frequency.value = f; o.detune.value = (rnd() - 0.5) * 7; x.gain.value = w * 0.34; o.connect(x); x.connect(g); o.start(t); o.stop(t + d + 0.5); } }
  tune(t, s, q, v, maj, two) { let k = s % LEN, i = 0; while (k >= TUNE[i][1]) k -= TUNE[i++][1]; if (k) return; let n = TUNE[i][0]; if (maj) n = MAJ[n] ?? n; this.horn(t, [R + n + 12], q * TUNE[i][1] * 1.0, v, 1900, two ? R + n : null); }
  play(t) {
    const m = this.mode, s = this.n++, b = this.b, p = s % 12, bar = Math.floor(s / 12);
    if (m === 'rise') { const q = 60 / 80 / 3, k = Math.min(1, b.T / 16); if (p === 0) { this.sub(t, R - 12, q * 12, 0.09 + 0.07 * k); this.organ(t, [R, R + 7, ...(k > 0.45 ? [R + 12] : []), ...(k > 0.6 ? [R + (bar % 2 ? 14 : 15)] : [])], q * 11.6, 0.03 + 0.05 * k); } if (DR[Math.min(3, Math.floor(k * 3.6))].includes(p)) this.drum(t, 0.10 + 0.32 * k, p ? 60 : 44); if (b.T > 9) this.bronze(t, R + BELL[p], 0.012 + 0.016 * k); if (b.T > 11 && p === 0) this.choir(t, CH[bar % 4].map((x) => R + x + 12), q * 12, 0.016 + 0.022 * k); if (b.T > 13) this.tune(t, s, q, 0.036, false, true); this.next += q; return; }
    if (m === 'fall') { const q = 60 / 116 / 3; if (p % 3 === 0) this.drum(t, 0.2 + 0.03 * p, 44 + b.T * 6); if (p === 0) this.organ(t, [0, 3, 6, 9].map((x) => R + x + Math.round(b.T)), q * 12, 0.055); this.bronze(t, R + 24 + (s % 36), 0.022); this.next += q; return; }
    if (m === 'heart') { const hurt = b.rung, q = 60 / (100 + 9 * hurt) / 3, C = CH[(bar + 2) % 4]; if (p === 0 || p === 6) { this.drum(t, 0.42, 42); this.drum(t + q * 1.4, 0.26, 38); } this.bronze(t, R + BELL[p] + (C[0] % 12 === 0 ? 0 : 0), p % 3 ? 0.014 : 0.030); if (p % 3 === 0) this.S.hit(t, 0.05, 5200, 3, 0.03, 'bandpass', this.m); if (p === 0) { this.organ(t, C.map((x) => R + x), q * 11, 0.036 + 0.006 * hurt); this.sub(t, R + C[0] - 12, q * 11, 0.10); } if (hurt || bar > 3) { this.bow(t, R + C[0] - 12 + (p % 2 ? 12 : 0), q * 0.9, 0.036); this.tune(t, s, q, 0.040, false, true); } this.next += q; return; }
    if (m === 'free') { if (b.T < 2.6) { if (p === 0) this.pad(t, [R - 12, R - 5, R + 2], 3, 0.06, 120, 1700); this.next += 0.12; return; } const q = 60 / 72 / 3, C = CM[bar % 4]; if (p === 0) { this.drum(t, 0.36, 42); this.organ(t, C.map((x) => R + x + 12), q * 12, 0.050); this.choir(t, C.map((x) => R + x + 12), q * 13, 0.040); this.sub(t, R + C[0] - 12, q * 12, 0.11); if (bar % 4 === 0) this.crash(t, 0.08); } if (p === 6) this.agung(t, R + C[0], 0.10); this.bronze(t, R + 12 + C[[0, 1, 2, 3, 2, 1][p % 6]] + (p > 5 ? 12 : 0), 0.026); this.tune(t, s, q, 0.046, true, true); this.next += q; return; }
    // the fight: 1 a stamp and the organ, 2 bells, 3 the haul in the low strings, 4 the tune, 5 voices and horns under it
    const L = 2 + b.rung, q = 60 / (102 + L * 6) / 3, C = CH[bar % 4], root = R + C[0], D = DR[Math.min(3, Math.floor((L + 1) / 1.5))]; if (D.includes(p)) this.drum(t, p === 0 ? 0.46 : p === 6 ? 0.34 : 0.17 + 0.02 * L, p === 0 ? 44 : p === 6 ? 52 : 78); if (bar % 4 === 3 && p > 8) this.drum(t, 0.14 + (p - 8) * 0.05, 92 - p * 3); if (p === 0) { this.sub(t, root - 12, q * 11, 0.10); if (bar % 2 === 0) this.agung(t, root, 0.11); }
    if (p === 0 || p === 6) this.organ(t, p ? [root, root + 7] : C.map((x) => R + x), q * (p ? 3 : 5), 0.034 + 0.004 * L); if (L > 1) this.bronze(t, R + BELL[p] + (C[0] === 0 ? 0 : 0), p % 3 ? 0.016 : 0.030); if (L > 2 || b.st === 'cut') this.bow(t, root - 12 + [0, 0, 12, 0, 7, 12, 0, 0, 12, 0, 10, 7][p], q * 0.95, p % 3 ? 0.032 : 0.054); if (L > 2 || bar % 8 > 3) this.tune(t, s, q, 0.040, false, L > 3); if (L > 3 && p === 0) this.choir(t, C.map((x) => R + x + 12), q * 12, 0.028); if (p === 0 && bar % 4 === 0 && L > 2) this.crash(t, 0.05); this.next += q; }
  // timber the size of a hill, leaning
  groan(t, v, f = 52, d = 2.6) { const S = this.S; for (const [k, w, dt] of [[1, 1, 0], [1.5, 0.5, 11], [2.67, 0.3, -9]]) { const o = S.swell('sawtooth', f * k, f * k * 1.22, t, d * 0.4, d, v * w * 0.4, 180, 760, dt); o?.frequency?.exponentialRampToValueAtTime?.(f * k * 0.86, t + d); } for (let i = 0; i < 9; i++) S.hit(t + rnd() * d * 0.8, v * 0.35, 300 + rnd() * 700, 9, 0.05); }
  rattle(t, v, d, n = 18) { const S = this.S; for (let i = 0; i < n; i++) { const u = t + d * (i + rnd() * 0.6) / n; S.hit(u, v * (0.5 + rnd() * 0.5), 1700 + rnd() * 2600, 5, 0.06); if (i % 3 === 0) S.osc('triangle', 520 + rnd() * 900, u, 0.001, 0.14, v * 0.22, [S.fx, S.rev]); } }
  // his voice: every hull of the fleet sounding at once
  call(t, v, f = 34, d = 4.5, up = 1.3) { this.voice(t, f, d, v, up); this.groan(t + 0.1, v * 0.9, f * 1.5, d * 0.9); for (const k of [2, 3, 4.02]) this.S.swell('triangle', f * k, f * k * up, t, d * 0.3, d, v * 0.18, 300, 1500); }
  ev(n, d, p) {
    const S = this.S; if (!S.a || S.a.state !== 'running') return; const t = S.a.currentTime + 0.01, D = d && d.s != null ? Math.hypot((d.x ?? p.x) - p.x, d.s - p.s) : 0, k = Math.max(0.12, 1 - D / 2600), T = d?.tell || 3, chord = (ns, v, w = 0) => ns.forEach((x, i) => S.osc('triangle', hz(R + x), t + w + i * 0.06, 0.003, 1.1, v, [S.fx, S.rev]));
    switch (n) {
      case 'kl_dark': S.swell('sine', 65, 24, t, 0.4, 5, 0.34, 220, 70); this.rush(t, 4, 0.26, 1500, 90, 2); break; // the light goes
      case 'kl_salvo': for (let i = 0; i < 5; i++) { this.boom(t + 0.12 * i, 0.30, 58 + 3 * i); S.hit(t + 0.12 * i, 0.16, 700, 1, 0.3); } for (let i = 0; i < 4; i++) S.swell('sine', 1900 - 160 * i, 420, t + 0.5 + i * 0.35, 0.5, 1.6, 0.030, 3000, 700); break; // the guns, and then the whistle
      case 'kl_shell': this.boom(t, 0.55 * k, 58 + rnd() * 16); S.hit(t, 0.34 * k, 1300 + rnd() * 900, 0.6, 0.35); break;
      case 'kl_raise': this.rush(t, T, d.big ? 0.4 : 0.22, 300, 2600, 0.3); S.swell('sawtooth', 55, d.big ? 165 : 220, t, T, T + 0.05, 0.06, 120, 2600); break;
      case 'kl_line': S.swell('triangle', 440, 1760, t, T, T + 0.03, 0.045, 700, 6000); S.osc('triangle', hz(R + 31), t, 0.002, 0.3, 0.07, [S.fx, S.rev]); this.rush(t + T * 0.6, T * 0.38, 0.34, 500, 3800, 0.1); break;
      case 'kl_slam': this.boom(t, 0.95, 62); this.rush(t, 0.08, 0.6, 1400, 4200, 0.8); S.osc('sawtooth', 73, t, 0.01, 1.0, 0.09, [S.fx, S.rev]); S.hit(t, 0.5, 5600, 0.5, 0.7, 'highpass'); for (const n of [36, 43, 50]) S.osc('triangle', hz(R + n), t, 0.001, 1.3, 0.035, [S.fx, S.rev]); break;
      case 'kl_cleave': this.boom(t, 1.2, 44); this.boom(t + 0.18, 0.9, 34); this.rush(t, 0.1, 0.8, 300, 5200, 3); this.big(t, R - 12, 0.4); this.groan(t + 0.3, 0.4, 26, 5); this.rattle(t + 0.4, 0.2, 3, 40); break;
      case 'kl_haul': this.groan(t, d.big ? 0.34 : 0.2, d.big ? 24 : 34, d.big ? 5 : 3.4); break;
      case 'kl_land': this.boom(t, 0.95 * Math.max(0.4, k), 40); S.knock(t, 52, 0.6 * k, 0.9, 700); this.rush(t, 2.4, 0.28 * k, 90, 500, 1); break;
      case 'kl_pass': case 'kl_graze': this.rush(t, 0.12, 0.44, 200, 1400, 0.7); if (n === 'kl_graze') chord([24, 28, 31], 0.05); break;
      case 'kl_row': if (d.iris) S.swell('sine', 80, 130, t, 2, 3.2, 0.08, 160, 700); else for (let i = 0; i < 8; i++) S.knock(t + 1.4 + i * 0.16, 140 + i * 18, 0.10 + 0.02 * i, 0.12, 2000); break;
      case 'kl_chip': this.boom(t, 0.7, 76); S.hit(t, 0.5, 3600, 0.6, 0.3); this.big(t, R + 12, 0.18); this.call(t + 0.1, 0.16, 46, 1.8, 1.4); break;
      case 'kl_missq': S.swell('sine', 220, 130, t, 0.05, 0.7, 0.07, 400, 700); break;
      case 'kl_burst': this.boom(t, 1.3, 40); this.boom(t + 0.3, 1.0, 30); this.rush(t, 0.1, 0.8, 3600, 120, 5); this.big(t + 0.05, R, 0.5); this.rattle(t + 0.2, 0.2, 3.5, 50); this.crash(t + 0.02, 0.12); this.call(t + 1.0, 0.4, 30, 4, 1.5); break;
      case 'kl_him': this.rush(t, 4.5, 0.36, 260, 1300, 3); for (let i = 0; i < 26; i++) S.hit(t + 0.5 + rnd() * 5, 0.10, 500 + rnd() * 1800, 4, 0.18); this.groan(t + 1.5, 0.22, 44, 4); break;
      case 'kl_eyes': this.boom(t, 0.9, 58); chord([12, 19, 24, 31], 0.10); break;
      case 'kl_shout': this.call(t, 0.40, 31, 4.6, 1.35); break;
      case 'kl_near': this.rush(t, 3, 0.20, 200, 1100, 1); S.swell('sine', 65, 98, t, 3, 5, 0.10, 150, 500); break;
      case 'kl_strike': this.boom(t, 1.0, 76); this.big(t, R + (d.last ? 0 : 7), 0.40); S.hit(t, 0.6, 4200, 0.5, 0.6, 'highpass'); for (let i = 0; i < 24; i++) S.osc('sine', 1500 + rnd() * 4200, t + rnd() * rnd() * 0.9, 0.001, 0.12 + rnd() * 0.4, 0.035 * rnd(), [S.fx, S.rev]); this.call(t + 0.2, 0.34, d.last ? 28 : 42, 3.4, 1.8); break;
      case 'kl_fall': this.rush(t, 5.2, 0.5, 120, 2200, 0.6); this.groan(t, 0.32, 28, 5.4); S.swell('sine', 40, 160, t, 5, 5.6, 0.18, 90, 700); break;
      case 'kl_in': this.boom(t, 0.8, 54); this.big(t, R - 12, 0.22); break;
      case 'kl_free': this.boom(t, 1.0, 60); this.rush(t, 0.4, 0.6, 300, 2600, 2.6); break;
      case 'kl_draw': this.rush(t, 5.2, 0.46, 200, 1800, 0.5); this.call(t + 1.0, 0.36, 36, 4.5, 0.7); this.rattle(t + 1, 0.14, 4, 40); break;
      case 'kl_shut': this.boom(t, 1.1, 64); S.knock(t, 48, 0.9, 1.1, 800); this.big(t + 0.05, R + 12, 0.34); break;
      case 'kl_beat': S.osc('sine', 52, t, 0.006, 0.28, 0.20 * d.k, [S.fx]); S.osc('sine', 44, t + 0.17, 0.006, 0.34, 0.15 * d.k, [S.fx]); break;
      case 'kl_through': this.rush(t, 0.10, 0.28, 900, 2600, 0.4); break;
      case 'kl_knock': S.hit(t, 0.34, 900, 1.2, 0.25); S.osc('triangle', 830, t, 0.002, 0.4, 0.08, [S.fx, S.rev]); break;
      case 'kl_stand': S.knock(t, 72, 0.6 * k, 0.6, 1500); this.boom(t, 0.35 * k, 74); break;
    }
  }
}
