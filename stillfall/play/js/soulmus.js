// The music of the soul stage, made as it plays. Every stretch of the way down has its own: a held breath on the lake, a run of bells down the stair, drums in the ravine,
// voices under the bearers, strings that race on the high river, a clock in the hall that folds, one heart on the giant's lake, and all of it together on the climb.
// It takes the place of the world's own music while you are down there (audio.js sched() asks S.over first). The players are the wolf's (wolfmus.js).
import { WolfMusic } from './wolfmus.js';
import { AT } from './soulland.js';
const hz = (m) => 440 * 2 ** ((m - 69) / 12), R = 46; // B flat, the same as the choir far off
const CH = [[0, 7, 10, 14, 15], [-4, 3, 7, 10, 12], [-7, 0, 5, 8, 15], [-5, 2, 5, 10, 14]]; // four bars, in half steps over the root
const PART = { lake: 58, falls: 84, stair: 92, ravine: 118, drop: 126, bearers: 76, river: 134, house: 100, giant: 54, rise: 122 }; // how fast
const RUNS = [0, 2, 4, 3, 1, 3, 2, 4]; // which note of the chord the bells and strings take
const AK = Object.keys(PART);
export class SoulMusic extends WolfMusic {
  // every frame. u: how far down the way, or null when you are not on it
  tick(u) {
    const S = this.S, a = S.a; if (!a) return; if (u == null) { if (this.mode != null) { this.mode = null; if (S.over === this.fn) { S.over = null; S.next = a.currentTime + 0.2; S.step = 0; } } return; }
    let k = 'lake'; for (const n of AK) if (AT[n] <= u) k = n; this.want = k; this.k = Math.max(0, Math.min(1, (u - AT.rise) / 1500));
    if (this.mode != null) return; if (S.over && S.over !== this.fn) return; this.mode = k; this.n = 0; this.next = a.currentTime + 0.1; this.fn ||= () => this.sched(); S.over = this.fn;
  }
  play(t) {
    const S = this.S, s = this.n++, p = s % 16, bar = (s >> 4); if (p === 0 && this.want && this.want !== this.mode) { this.mode = this.want; if (this.mode !== 'giant' && this.mode !== 'bearers') { this.drum(t, 0.4, 44); S.hit(t, 0.05, 5200, 0.4, 2.0, 'highpass', this.r); } }
    const m = this.mode, q = 60 / PART[m] / 4, C = CH[(bar >> (m === 'ravine' || m === 'river' || m === 'rise' ? 1 : 0)) % 4], n = C.map((x) => R + x), L = q * 16, big = p === 0, bell = (i, v, up = 24) => S.pluck(n[i] + up, t, v, [this.m, this.r], 1.6);
    if (m === 'lake') { if (big) { this.pad(t, [n[0], n[1], n[3]], L * 1.05, 0.030, 260, 900); this.sub(t, n[0] - 12, L, 0.10); } if (p === 6 || p === 11 && bar % 2) bell(p === 6 ? 4 : 2, 0.035); }
    else if (m === 'falls') { if (big) { this.pad(t, [n[0], n[1], n[2]], L, 0.05, 300, 2200); this.sub(t, n[0] - 12, L, 0.13); } if (p % 2 === 0) bell(4 - (p >> 1) % 5, 0.03, 36); if (p % 8 === 0) this.drum(t, 0.26, 50); }
    else if (m === 'stair') { if (big) { this.pad(t, [n[0], n[1], n[3]], L * 1.02, 0.026, 300, 1100); this.sub(t, n[0] - 12, L, 0.12); } if (p % 2 === 0) bell(RUNS[(p >> 1) % 8], p % 8 ? 0.030 : 0.044); if (p === 0 || p === 10) this.drum(t, 0.20, 54); if (p === 8) this.rim(t, 0.03); if (bar % 2 && p % 4 === 2) bell(RUNS[(bar + (p >> 2)) % 8], 0.020, 36); }
    else if (m === 'ravine' || m === 'drop') { const d = m === 'drop'; if ((d ? [0, 3, 6, 8, 11, 14] : [0, 6, 10]).includes(p)) this.drum(t, big ? 0.46 : 0.26, big ? 46 : p % 4 ? 70 : 58); if (p % 2) this.rim(t, d ? 0.03 : 0.018); this.bow(t, n[0] - 12 + (p % 8 === 6 ? 7 : p % 8 === 3 ? 12 : 0), q * 0.95, p % 4 ? 0.045 : 0.075, d ? 2 : 1); if (big) { this.sub(t, n[0] - 12, L, 0.12); this.horn(t, [n[0], n[1]], q * 12, 0.030, d ? 1700 : 1100); } if (d && p === 12) this.iron(t, 0.03); }
    else if (m === 'bearers') { if (big) { this.choir(t, [n[0] + 12, n[1] + 12, n[3] + 12], L * 1.05, 0.036); this.sub(t, n[0] - 12, L, 0.15); } if (p === 0 || p === 8) this.drum(t, p ? 0.16 : 0.30, 42); if (p === 4 || p === 9 || p === 14) bell((p + bar) % 5, 0.024); }
    else if (m === 'river') { this.bow(t, n[RUNS[(p + bar) % 8]] + 12, q * 0.85, p % 4 ? 0.026 : 0.040, 2); if (big) { this.pad(t, [n[0], n[1], n[4]], L, 0.034, 500, 2600); this.sub(t, n[0] - 12, L, 0.12); this.horn(t, [n[4] + 12], q * 14, 0.026, 2200); } if (p % 4 === 0) this.drum(t, big ? 0.42 : 0.24, big ? 46 : 60); if (p % 4 === 2) S.hit(t, 0.016, 7000, 0.8, 0.05, 'bandpass', this.m); if (p % 2 === 0) bell(RUNS[(p >> 1) % 8], 0.022, 36); }
    else if (m === 'house') { if (p % 4 === 0) { S.hit(t, 0.05, p % 8 ? 1700 : 2300, 9, 0.06, 'bandpass', this.m); S.hit(t, 0.03, 700, 5, 0.09, 'bandpass', this.r); } if (big) { this.pad(t, [n[0], n[2], n[3]], L, 0.030, 300, 1000); this.sub(t, n[0] - 12, L, 0.12); } if ([0, 3, 6, 9, 12].includes(p)) bell(RUNS[(s * 3) % 8], 0.034, 24); if (p === 0 || p === 6) this.bow(t, n[0], q * 4, 0.05, 0); }
    else if (m === 'giant') { if (p === 0 || p === 2) this.drum(t, p ? 0.22 : 0.42, 38); if (big) { this.sub(t, R - 12, L, 0.16); if (bar % 2 === 0) this.choir(t, [R + 12, R + 19, R + (bar % 4 ? 20 : 22)], L * 2, 0.026); } if (p === 10) bell(bar % 5, 0.022, 36); }
    else { const k = this.k; if (p % 2 === 0) bell(RUNS[(p >> 1) % 8], 0.030 + 0.014 * k, 24 + (p % 4 ? 12 : 0)); this.bow(t, n[RUNS[p % 8]], q * 0.9, 0.028 + 0.02 * k, 1 + k); if (p % 4 === 0) this.drum(t, big ? 0.46 : 0.26, big ? 46 : 58); if (k > 0.4 && p % 2) this.rim(t, 0.022); if (big) { this.sub(t, n[0] - 12, L, 0.14); this.choir(t, [n[0] + 12, n[1] + 12, n[4] + 12], L, 0.022 + 0.022 * k); this.horn(t, [n[0], n[1], n[3]], q * 15, 0.026 + 0.018 * k, 1200 + 1400 * k); } if (k > 0.6 && p === 14 && bar % 2) for (let i = 0; i < 4; i++) this.drum(t + i * q / 2, 0.14 + i * 0.04, 80 - i * 6); }
    this.next += q;
  }
}
